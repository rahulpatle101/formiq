// The assistant column: Blocky, the rod-block character, as the AI's body (a flat 2D rod face when WebGL is unavailable), the conversation, suggested questions and the composer.
// The orb's state is the conversation's state; nothing animates without a reason.
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { AIState } from '@/components/smoothui/ai-core';
import { RodBeing } from '@/components/character/RodBeing';
import { Being } from '@/components/character/Being2D';
import { SUGGESTED_QUESTIONS } from '@/ai/simulated';
import { useStore, type Message } from '@/state/store';
import { useReveal } from '@/motion/hooks';
import { prefersReducedMotion } from '@/motion/reduced';
import { useSheetDrag } from '@/motion/useSheetDrag';
import type { Panel } from '@/state/types';
import { COPY } from '@/content/copy';

function useNarrow(q = '(max-width: 860px)') {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

const STATE_LABEL: Record<AIState, string> = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  streaming: 'Responding',
  done: 'Done',
  error: 'Unavailable',
};

/** The assistant's body. Kept as `Orb` so call sites and tests stay stable; it is Blocky now (references/orb-vide-*.mov). */
export function Orb({ size, state }: { size: string; state: AIState }) {
  const px = parseInt(size, 10) || 44;
  const [webgl, setWebgl] = useState(true);
  const label = `FORMIQ assistant (simulated), ${STATE_LABEL[state].toLowerCase()}`;
  return (
    <span className="orb-body" data-state={state} data-kind={webgl ? 'blocky' : 'flat'}>
      {webgl
        ? <RodBeing form="block" state={state} size={px} label={label} onFail={() => setWebgl(false)} />
        : <Being variant="pinhead" state={state} size={px} label={label} />}
    </span>
  );
}

function AssistantMessage({ m, onShow }: { m: Message; onShow?: (p: Panel) => void }) {
  const { retry } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, `${m.revealed}-${m.trace.length}-${m.status}`);
  const r = m.response;
  const shown = r?.actions.reduce<Panel | null>((p, a) => (a.type === 'focus' ? a.panel : a.type === 'openEnquiry' ? 'enquiry' : p), null) ?? null;

  if (m.status === 'thinking') {
    return <div className="msg-ai"><p className="label flex items-center gap-2"><span className="chip-dot ai animate-pulse" /> Reading your project…</p></div>;
  }
  if (m.status === 'error') {
    return (
      <div className="msg-ai" role="alert">
        <p className="label !text-ink-2 mb-1.5">Assistant unavailable</p>
        <p className="text-ink-2">The simulated assistant didn't respond. Your project is unchanged.</p>
        <button type="button" className="btn btn-sm mt-1" onClick={() => m.question && retry(m.question)}>Try again</button>
      </div>
    );
  }
  if (m.status === 'cancelled' && !r) return <div className="msg-ai"><p className="label">Cancelled</p></div>;
  if (!r) return null;

  return (
    <div ref={ref} className="msg-ai">
      <div className="meta">
        <span className="label">{r.kind === 'guardrail' ? 'Needs a specialist' : r.kind === 'fallback' ? 'Outside demo scope' : r.intent}</span>
      </div>
      {r.noted && (
        <div className="noted" data-reveal aria-label="Noted from your message">
          {r.noted.map((n) => <span key={n} className="chip"><span className="chip-dot ai" />{n}</span>)}
        </div>
      )}
      {r.blocks.slice(0, m.revealed).map((b, i) => <p key={i} data-reveal>{b}</p>)}
      {m.status === 'done' && r.followUp && <p className="followup" data-reveal>{r.followUp}</p>}
      {m.trace.length > 0 && (
        <ul className="trace" aria-label="Dashboard changes">
          {m.trace.map((t, i) => <li key={i} data-reveal>{t}</li>)}
        </ul>
      )}
      {m.status === 'cancelled' && <p className="label mt-2">Stopped — later changes were not applied</p>}
      {onShow && m.status === 'done' && shown && (
        <button type="button" className="btn btn-sm mt-3" data-reveal onClick={() => onShow(shown)}>See it in your plan</button>
      )}
    </div>
  );
}

export function Assistant({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { messages, orb, ask, cancel, busy, setComposing, adapter, clearConversation, simulateOutage, setSimulateOutage, focusPanel, state, draft } = useStore();
  const narrow = useNarrow();
  const docked = !narrow; // desktop: a dock under the context panel; mobile: the bottom sheet
  const compact = docked || messages.length > 0;
  const [logOpen, setLogOpen] = useState(true);
  useEffect(() => { if (messages.length) setLogOpen(true); }, [messages.length]);
  // The customer moving on to another scene tucks the conversation away so the scene has room (the assistant's own
  // scene changes happen while it is answering, and keep it open).
  const busyRef = useRef(busy);
  busyRef.current = busy;
  useEffect(() => { if (!busyRef.current) setLogOpen(false); }, [state.journey.stage]);
  const showLog = !docked || (messages.length > 0 && logOpen);
  const drag = useSheetDrag(onClose);
  const showOnDashboard = (p: Panel) => { onClose(); window.setTimeout(() => focusPanel(p), 250); };
  const [text, setText] = useState('');
  // The question tray: on desktop it opens above the input while the composer has focus and the input is empty.
  const [focusIn, setFocusIn] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lastFollowUp = [...messages].reverse().find((m) => m.response)?.response?.suggestions;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [messages]);

  useEffect(() => { if (open) inputRef.current?.focus({ preventScroll: true }); }, [open]);

  const submit = (q = text) => {
    if (!q.trim() || busy) return;
    ask(q);
    setText('');
    setComposing(false);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
    if (e.key === 'Escape') { if (busy) cancel(); else if (trayOpen) setFocusIn(false); else onClose(); }
  };

  const suggestions = lastFollowUp ?? (messages.length ? SUGGESTED_QUESTIONS.filter((q) => !messages.some((m) => m.text === q)) : SUGGESTED_QUESTIONS);
  const trayOpen = docked && focusIn && !busy && draft === null && !text.trim() && suggestions.length > 0;

  return (
    <div className="assistant-inner">
      <div className="sheet-handle" {...drag} aria-hidden><i /></div>
      <div className="orb-stage relative" data-compact={compact}>
        <button type="button" className="btn btn-ghost btn-sm absolute right-3 top-3 only-sm" onClick={onClose} aria-label="Close assistant">Close</button>
        <Orb size={compact ? (docked ? '40px' : '44px') : '84px'} state={orb} />
        <div className="orb-meta">
          <div className="orb-state" aria-live="polite">
            <span className="label"><b>{STATE_LABEL[orb]}</b></span>
            <span className="label">·</span>
            <span className="label">{adapter.label}</span>
          </div>
          {!compact && (
            <p className="mt-2.5 max-w-[30ch] text-center text-[13.5px] leading-snug text-ink-2">
              Describe your warehouse or ask a question. Each answer updates the plan, and you can see what changed.
            </p>
          )}
          {docked && messages.length === 0 && <p className="dock-hint">{COPY.assistant.intro}</p>}
        </div>
        {docked && messages.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm ml-auto" aria-expanded={logOpen} aria-controls="assistant-log" onClick={() => setLogOpen((o) => !o)}>
            {logOpen ? 'Hide conversation' : `Show conversation (${messages.filter((m) => m.role === 'user').length})`}
          </button>
        )}
      </div>

      <div ref={logRef} id="assistant-log" className="log" role="log" aria-label="Conversation" aria-live="polite" tabIndex={0} hidden={!showLog}>
        {messages.length === 0 && !docked && (
          <div>
            <p className="label mb-2">{COPY.assistant.starterLabel}</p>
            <ol className="starters">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <li key={q}><button type="button" onClick={() => submit(q)}><span className="n">{String(i + 1).padStart(2, '0')}</span>{q}</button></li>
              ))}
            </ol>
          </div>
        )}
        {messages.map((m) => (m.role === 'user' ? <div key={m.id} className="msg-user">{m.text}</div> : <AssistantMessage key={m.id} m={m} onShow={narrow ? showOnDashboard : undefined} />))}
      </div>

      <div
        className="composer"
        onFocus={() => setFocusIn(true)}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusIn(false); }}
      >
        {!docked && !busy && messages.length > 0 && suggestions.length > 0 && showLog && (
          <div className="suggest" role="group" aria-label="Suggested questions">
            {suggestions.map((q) => <button key={q} type="button" onClick={() => submit(q)}>{q}</button>)}
          </div>
        )}
        {docked && (
          <div className="tray" data-open={trayOpen} inert={!trayOpen}>
            <div className="tray-inner">
              <p className="label tray-label" id="tray-label">{COPY.assistant.trayLabel}</p>
              <ul className="tray-list" aria-labelledby="tray-label">
                {suggestions.map((q) => (
                  // mousedown keeps focus in the input, so the tray doesn't collapse before the click lands
                  <li key={q}><button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => submit(q)}>{q}</button></li>
                ))}
              </ul>
            </div>
          </div>
        )}
        <form className="input-wrap" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <label htmlFor="ask" className="sr-only">Ask the assistant</label>
          <textarea
            id="ask" name="question" autoComplete="off" ref={inputRef} rows={1} value={draft ?? text} readOnly={draft !== null} placeholder={COPY.assistant.placeholder}
            onChange={(e) => { setText(e.target.value); setComposing(e.target.value.length > 0); }}
            onFocus={() => text && setComposing(true)} onBlur={() => setComposing(false)} onKeyDown={onKey}
          />
          {busy ? (
            <button type="button" className="btn btn-sm" onClick={cancel}>Stop</button>
          ) : (
            <button type="submit" className="btn btn-primary btn-sm" disabled={!(draft ?? text).trim()}>{COPY.assistant.send}</button>
          )}
        </form>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <p className="composer-note">{COPY.assistant.footnote}</p>
          <div className="flex items-center gap-1">
            <label className="label !text-[9.5px] flex items-center gap-1.5 cursor-pointer" title="Demo: make the next answer fail to show the error state">
              <input type="checkbox" className="check !w-3 !h-3" checked={simulateOutage} onChange={(e) => setSimulateOutage(e.target.checked)} /> Outage
            </label>
            {messages.length > 0 && <button type="button" className="btn btn-ghost btn-sm !h-6 !text-[11px]" onClick={clearConversation}>Clear</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
