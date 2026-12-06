// One store, three concerns: project state (reducer), conversation state, and the orb's state machine. The assistant
// never touches project state directly — its response is gated by ai/apply.ts and replayed as ordinary reducer actions,
// one step at a time, so the user can watch cause and effect.
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import type { AIState } from '@/components/smoothui/ai-core';
import { createSimulatedAdapter, respondSync } from '@/ai/simulated';
import { toSteps } from '@/ai/apply';
import type { AssistantResponse, ConciergeAdapter } from '@/ai/types';
import { initialState, reducer, stageIndex, type Action } from './reducer';
import { analyticsMode, setAnalyticsContext, track } from '@/measure/record';
import { scenarioToken } from '@/brief/model';
import { missingFields, QUOTE_FIELDS } from './derive';
import { ITEMS } from '@/data/equipment';
import { stageFor } from '@/journey/stages';
import type { Panel, ProjectState } from './types';
import { prefersReducedMotion } from '@/motion/reduced';

export interface Message {
  id: number;
  role: 'user' | 'assistant';
  text?: string;
  response?: AssistantResponse;
  /** How many response blocks are visible (progressive reveal). */
  revealed: number;
  trace: string[];
  status: 'thinking' | 'streaming' | 'done' | 'error' | 'cancelled';
  question?: string;
}

interface Ctx {
  state: ProjectState;
  dispatch: (a: Action) => void;
  messages: Message[];
  orb: AIState;
  busy: boolean;
  ask: (q: string) => void;
  cancel: () => void;
  retry: (q: string) => void;
  setComposing: (b: boolean) => void;
  clearConversation: () => void;
  ping: { panel: Panel; token: number } | null;
  focusPanel: (p: Panel) => void;
  simulateOutage: boolean;
  setSimulateOutage: (b: boolean) => void;
  /** Text shown in the composer by a scripted demo (null = the customer's own typing). */
  draft: string | null;
  setDraft: (t: string | null) => void;
  /** Demo chapter jumps: answer immediately, with no latency or staging, from the same simulator. */
  askInstant: (q: string) => void;
  adapter: ConciergeAdapter;
  /** The downloadable brief's sheet preview (the film opens it too). */
  sheetOpen: boolean;
  setSheetOpen: (b: boolean) => void;
}

const StoreCtx = createContext<Ctx | null>(null);

export const useStore = () => {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside StoreProvider');
  return c;
};

const BLOCK_MS = 420;
const STEP_MS = 260;
const SETTLE_MS = 1800;
/** User actions that change the plan, and how long the assistant visibly works on one. */
const WORK = new Set<Action['type']>(['answerIntake', 'loadExample', 'setLayout', 'setPresetCondition', 'setQty', 'setCondition', 'setConditions', 'toggleIncluded', 'patchRequirements']);
const WORK_MS = 650;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const [messages, setMessages] = useState<Message[]>([]);
  const [orb, setOrb] = useState<AIState>('idle');
  const [composing, setComposing] = useState(false);
  const [ping, setPing] = useState<Ctx['ping']>(null);
  const [simulateOutage, setSimulateOutage] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const outageRef = useRef(false);
  outageRef.current = simulateOutage;

  const adapter = useMemo(() => createSimulatedAdapter({ failNext: () => outageRef.current }), []);
  const run = useRef<{ abort: AbortController; timers: number[] } | null>(null);
  const idSeq = useRef(0);
  const busy = run.current !== null || messages.some((m) => m.status === 'thinking' || m.status === 'streaming');

  const later = (fn: () => void, ms: number) => {
    const t = window.setTimeout(fn, ms);
    run.current?.timers.push(t);
    return t;
  };

  const patchMsg = (id: number, fn: (m: Message) => Message) => setMessages((ms) => ms.map((m) => (m.id === id ? fn(m) : m)));

  const focusPanel = useCallback((panel: Panel) => setPing((p) => ({ panel, token: (p?.token ?? 0) + 1 })), []);

  const finish = (kind: 'done' | 'error') => {
    run.current = null;
    setOrb(kind);
    window.setTimeout(() => setOrb((o) => (o === kind ? 'idle' : o)), kind === 'error' ? 2600 : SETTLE_MS);
  };

  const play = (id: number, res: AssistantResponse, instant = false) => {
    const reduced = instant || prefersReducedMotion();
    const steps = toSteps(res.actions);
    setOrb('streaming');
    patchMsg(id, (m) => ({ ...m, response: res, status: 'streaming', revealed: reduced ? res.blocks.length : 1 }));

    // Facts the user stated land first, so the brief visibly assembles as the answer begins.
    const blockMs = reduced ? 0 : BLOCK_MS;
    const stepMs = reduced ? 0 : STEP_MS;
    // The answer moves the journey to the scene where its changes make sense (never backwards).
    const stage = stageFor(steps, stateRef.current.journey.stage);
    if (stage) dispatch({ type: 'goStage', stage, source: 'ai' });
    for (let b = 2; b <= res.blocks.length; b++) later(() => patchMsg(id, (m) => ({ ...m, revealed: b })), blockMs * (b - 1));
    steps.forEach((s, i) => {
      later(() => {
        if (s.action) dispatch(s.action);
        if (s.focus) focusPanel(s.focus);
        if (s.openEnquiry) { dispatch({ type: 'goStage', stage: 'brief', source: 'ai' }); focusPanel('enquiry'); }
        if (s.trace) patchMsg(id, (m) => ({ ...m, trace: [...m.trace, s.trace] }));
      }, (reduced ? 0 : 160) + stepMs * i);
    });
    const end = Math.max(blockMs * (res.blocks.length - 1), stepMs * steps.length) + (reduced ? 0 : 200);
    later(() => {
      patchMsg(id, (m) => ({ ...m, status: 'done', revealed: res.blocks.length }));
      finish(res.kind === 'answer' ? 'done' : 'error');
    }, end);
  };

  const ask = useCallback((raw: string) => {
    const q = raw.trim().slice(0, 600);
    if (!q || run.current) return;
    const userId = ++idSeq.current, aiId = ++idSeq.current;
    setMessages((ms) => [
      ...ms,
      { id: userId, role: 'user', text: q, revealed: 0, trace: [], status: 'done' },
      { id: aiId, role: 'assistant', revealed: 0, trace: [], status: 'thinking', question: q },
    ]);
    setOrb('thinking');
    track('conversation_started', { method: 'typed' });
    const abort = new AbortController();
    run.current = { abort, timers: [] };
    adapter
      .respond({ question: q, snapshot: stateRef.current }, abort.signal)
      .then((res) => { if (!abort.signal.aborted) play(aiId, res); })
      .catch((err: unknown) => {
        if (abort.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) return;
        patchMsg(aiId, (m) => ({ ...m, status: 'error' }));
        finish('error');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adapter]);

  const askInstant = useCallback((raw: string) => {
    const q = raw.trim().slice(0, 600);
    if (!q || run.current) return;
    const userId = ++idSeq.current, aiId = ++idSeq.current;
    setMessages((ms) => [
      ...ms,
      { id: userId, role: 'user', text: q, revealed: 0, trace: [], status: 'done' },
      { id: aiId, role: 'assistant', revealed: 0, trace: [], status: 'thinking', question: q },
    ]);
    track('conversation_started', { method: 'typed' });
    run.current = { abort: new AbortController(), timers: [] };
    play(aiId, respondSync(q, stateRef.current), true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancel = useCallback(() => {
    const r = run.current;
    if (!r) return;
    r.abort.abort();
    r.timers.forEach(clearTimeout);
    run.current = null;
    setMessages((ms) => ms.map((m) => (m.status === 'thinking' || m.status === 'streaming' ? { ...m, status: 'cancelled' } : m)));
    setOrb('idle');
  }, []);

  // Drop the failed exchange (question + error) and ask again, so the log doesn't show the question twice.
  const retry = useCallback((q: string) => {
    setMessages((ms) => {
      const i = ms.findLastIndex((m) => m.status === 'error');
      return i > 0 && ms[i - 1].role === 'user' ? [...ms.slice(0, i - 1), ...ms.slice(i + 1)] : ms;
    });
    ask(q);
  }, [ask]);

  const clearConversation = useCallback(() => { cancel(); setMessages([]); setOrb('idle'); }, [cancel]);

  // "Listening" while the user is composing and nothing else is happening.
  useEffect(() => {
    setOrb((o) => (composing && (o === 'idle' || o === 'done' || (o === 'thinking' && !run.current)) ? 'listening' : !composing && o === 'listening' ? 'idle' : o));
  }, [composing, orb]);

  useEffect(() => () => run.current?.timers.forEach(clearTimeout), []);

  // The assistant visibly works whenever the plan changes because of you — not only when you type to it. Answers,
  // layout picks and plan edits get a short "thinking → done" beat; the (simulated) quote request holds "thinking"
  // until the brief is prepared. The conversation always wins: nothing here interrupts a reply in progress.
  const pulse = useRef<number[]>([]);
  const userDispatch = useCallback((a: Action) => {
    dispatch(a);
    if (run.current) return;
    const clear = () => { pulse.current.forEach(clearTimeout); pulse.current = []; };
    const later = (fn: () => void, ms: number) => pulse.current.push(window.setTimeout(() => { if (!run.current) fn(); }, ms)); // a reply in progress owns the orb
    const settle = () => { setOrb((o) => (o === 'thinking' ? 'done' : o)); later(() => setOrb((o) => (o === 'done' ? 'idle' : o)), SETTLE_MS); };
    if (a.type === 'enquiry' && a.status === 'sending') { clear(); setOrb('thinking'); return; }
    if (a.type === 'enquiry' && a.status === 'sent') { clear(); settle(); return; }
    if (a.type === 'enquiry' && a.status === 'closed') { clear(); setOrb((o) => (o === 'thinking' ? 'idle' : o)); return; }
    if (WORK.has(a.type)) { clear(); setOrb('thinking'); later(settle, prefersReducedMotion() ? 0 : WORK_MS); }
  }, []);

  // ── Analytics: journey milestones, read from state transitions (so assistant- and user-driven changes count alike).
  // Only enums and counts leave here; see measure/catalog.ts for each trigger. Duplicates are dropped in track().
  useEffect(() => {
    setAnalyticsContext(() => ({ stage: stateRef.current.journey.stage, scenario: scenarioToken(stateRef.current) }));
    track('experience_viewed', { entry: analyticsMode() === 'demo' ? 'demo' : 'app' });
  }, []);
  const prevState = useRef(state);
  useEffect(() => {
    const p = prevState.current;
    prevState.current = state;
    if (p === state) return;
    const was = stageIndex(p.journey.reached), now = stageIndex(state.journey.reached);
    const crossed = (s: Parameters<typeof stageIndex>[0]) => was < stageIndex(s) && now >= stageIndex(s);
    const reset = state.lastChange?.summary === 'Project reset to sample';
    const exampleLoaded = !p.journey.example && state.journey.example;
    const open = missingFields(state.requirements).length;
    if (!exampleLoaded && Object.keys(state.intake.answers).length > Object.keys(p.intake.answers).length) track('conversation_started', { method: 'guided' });
    if (crossed('understanding')) track('requirements_completed', { known: QUOTE_FIELDS.length - open, open, via: state.journey.example ? 'example' : Object.keys(state.intake.answers).length ? 'guided' : 'assistant' });
    if (crossed('discovery')) track('configuration_viewed', { layout: state.layout });
    if (crossed('brief')) track('brief_generated', { known: QUOTE_FIELDS.length - open, open, lines: ITEMS.filter((i) => state.lines[i.id]?.included && state.lines[i.id].qty > 0).length });
    if (!reset && was >= stageIndex('discovery') && now >= stageIndex('discovery') && (p.layout !== state.layout || p.condition !== state.condition)) track('scenario_compared', { compared: p.layout !== state.layout ? 'layout' : 'condition' });
    if (!reset && p.requirements.budgetUsd !== state.requirements.budgetUsd) track('budget_adjusted', { source: state.lastChange?.source ?? 'user' });
  }, [state]);

  const value: Ctx = {
    state, dispatch: userDispatch, messages, orb, busy, ask, cancel, retry, setComposing, clearConversation,
    ping, focusPanel, simulateOutage, setSimulateOutage, adapter, draft, setDraft, askInstant, sheetOpen, setSheetOpen,
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
