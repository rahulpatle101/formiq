// A small, typed analytics layer. `track()` builds an envelope, drops duplicate milestones, strips anything that is not
// a safe enum/count/flag, then hands the event to adapters. Adapters choose which modes they accept, so the film
// (mode "demo") and internal testing can never reach a customer-metrics destination. Nothing is persisted: the
// session ID lives in memory for one page load.
import { MILESTONES, type AnalyticsEvent, type AnalyticsMode, type EventName, type EventProps } from './catalog.ts';
import type { JourneyStage } from '../state/types.ts';

export interface AnalyticsAdapter {
  id: string;
  /** Which session modes this destination receives. A future product-analytics adapter accepts ['customer'] only. */
  accepts: AnalyticsMode[];
  send: (e: AnalyticsEvent) => void;
}

interface Context { stage: JourneyStage; scenario: string }

const SAFE_STRING = /^[a-z0-9_:-]{1,32}$/;

const rid = () => {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 10)).join('-');
};

let mode: AnalyticsMode = 'internal';
let session = rid();
let started = Date.now();
let adapters: AnalyticsAdapter[] = [];
let context: () => Context = () => ({ stage: 'arrival', scenario: 'unknown' });
const fired = new Set<EventName>();
/** Everything accepted this session, for the dev logger and browser tests. Memory only. */
export const buffer: AnalyticsEvent[] = [];

export function configureAnalytics(opts: { mode: AnalyticsMode; adapters: AnalyticsAdapter[] }) {
  mode = opts.mode;
  adapters = opts.adapters;
}
export const analyticsMode = () => mode;
export const setAnalyticsContext = (fn: () => Context) => { context = fn; };
export const hasFired = (name: EventName) => fired.has(name);

/** Keep only finite numbers, booleans and short lowercase tokens. Anything that could be free text is dropped. */
export function sanitize(props: Record<string, unknown>): { clean: Record<string, string | number | boolean>; dropped: string[] } {
  const clean: Record<string, string | number | boolean> = {};
  const dropped: string[] = [];
  for (const [k, v] of Object.entries(props)) {
    if ((typeof v === 'number' && Number.isFinite(v)) || typeof v === 'boolean' || (typeof v === 'string' && SAFE_STRING.test(v))) clean[k] = v;
    else dropped.push(k);
  }
  return { clean, dropped };
}

export function track<N extends EventName>(name: N, props: EventProps[N]): AnalyticsEvent<N> | null {
  if (MILESTONES.has(name)) {
    if (fired.has(name)) return null;
    fired.add(name);
  }
  const { clean, dropped } = sanitize(props as unknown as Record<string, unknown>);
  if (dropped.length) console.warn(`[analytics] dropped unsafe fields on ${name}:`, dropped.join(', '));
  const ctx = context();
  const e: AnalyticsEvent<N> = {
    v: 1,
    name,
    props: clean as unknown as EventProps[N],
    session,
    ts: new Date().toISOString(),
    elapsedMs: Date.now() - started,
    stage: ctx.stage,
    scenario: SAFE_STRING.test(ctx.scenario) ? ctx.scenario : 'unknown',
    mode,
    assistant: 'simulated',
  };
  buffer.push(e);
  for (const a of adapters) if (a.accepts.includes(mode)) a.send(e);
  return e;
}

/** For tests: a fresh session. */
export function resetAnalyticsSession() {
  session = rid();
  started = Date.now();
  fired.clear();
  buffer.length = 0;
}

// ── Adapters ────────────────────────────────────────────────────────────────────────────────────────────────────────

/** Local development logger: one console line per event, tagged with the mode. Accepts every mode. */
export const consoleAdapter: AnalyticsAdapter = {
  id: 'console',
  accepts: ['customer', 'internal', 'demo'],
  send: (e) => console.info(`%c[analytics:${e.mode}]%c ${e.name}`, 'color:#6450ff', 'color:inherit', { ...e.props, stage: e.stage, scenario: e.scenario, t: `${(e.elapsedMs / 1000).toFixed(1)}s` }),
};

/**
 * Where a real product-analytics destination plugs in later (approved vendor or first-party endpoint). It accepts
 * customer sessions only, so demo playback and internal testing never reach it. Not wired to anything today.
 */
export function remoteAdapter(send: (e: AnalyticsEvent) => void): AnalyticsAdapter {
  return { id: 'remote', accepts: ['customer'], send };
}
