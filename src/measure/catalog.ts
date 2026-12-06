// The event vocabulary. Each event's props are the ONLY fields it may carry: enums, counts and flags. No names, emails,
// free text, conversation content or project figures (budget, weights, location) ever appear here. The trigger and
// success condition for each event live beside it so the definition and the code cannot drift (docs/METRICS.md
// summarises them for the founder).
import type { JourneyStage, LayoutId } from '../state/types.ts';

/** Who generated the session. Only `customer` counts towards product metrics. */
export type AnalyticsMode = 'customer' | 'internal' | 'demo';

export interface EventProps {
  experience_viewed: { entry: 'app' | 'demo' };
  conversation_started: { method: 'typed' | 'guided' };
  requirements_completed: { known: number; open: number; via: 'guided' | 'example' | 'assistant' };
  configuration_viewed: { layout: LayoutId };
  scenario_compared: { compared: 'layout' | 'condition' };
  budget_adjusted: { source: 'ai' | 'user' };
  brief_generated: { known: number; open: number; lines: number };
  brief_downloaded: { method: 'print_dialog' };
  email_brief_requested: { delivery: 'simulated' | 'live' };
  /** Only a real delivery service can confirm this. The type admits no simulated value. */
  email_brief_sent: { delivery: 'live' };
  quote_request_started: { open: number };
  /** Only a real submission endpoint can confirm this. The type admits no simulated value. */
  quote_request_submitted: { delivery: 'live'; open: number };
  /** Recorded by the supplier's side when a person reviews the enquiry — never by the browser. */
  lead_qualified: { by: 'supplier'; accepted: boolean };
  experience_feedback: { clarity: 'much_clearer' | 'somewhat_clearer' | 'not_yet' };
  // Arrival (src/arrival/). `ms` is real elapsed time: since arrival_started, or since navigation start for hero_interactive.
  arrival_started: { variant: ArrivalKind; visit: Visit };
  arrival_completed: { variant: ArrivalKind; visit: Visit; ms: number };
  arrival_skipped: { variant: ArrivalKind; visit: Visit; ms: number; method: 'button' | 'key' | 'pointer' | 'scroll' | 'timeout' };
  hero_interactive: { variant: ArrivalKind; visit: Visit; ms: number };
  /** A non-essential asset failed and the page carried on without it. */
  asset_load_failed: { asset: 'fonts' | 'scene' | 'assistant'; fallback: 'system' | '2d' | 'static' };
}
type ArrivalKind = 'full' | 'short' | 'reduced';
type Visit = 'first' | 'returning';
export type EventName = keyof EventProps;

export interface AnalyticsEvent<N extends EventName = EventName> {
  v: 1;
  name: N;
  props: EventProps[N];
  /** Anonymous, random, in memory for one page load. Never stored, never derived from the person. */
  session: string;
  ts: string;
  /** Milliseconds since experience_viewed in this session. */
  elapsedMs: number;
  stage: JourneyStage;
  /** Layout + pricing preset, e.g. "density_used" or "selective_new_edited". */
  scenario: string;
  mode: AnalyticsMode;
  /** The assistant is a deterministic simulation in this build. */
  assistant: 'simulated' | 'live';
}

/** Session milestones: recorded once per session, however many times the trigger fires. */
export const MILESTONES = new Set<EventName>([
  'experience_viewed', 'conversation_started', 'requirements_completed', 'configuration_viewed', 'scenario_compared',
  'brief_generated', 'email_brief_sent', 'quote_request_started', 'quote_request_submitted', 'lead_qualified', 'experience_feedback',
  'arrival_started', 'arrival_completed', 'arrival_skipped', 'hero_interactive',
]);

/** Trigger and success condition per event, in plain words. Emitted where the comment says, nowhere else. */
export const EVENT_DEFS: Record<EventName, { trigger: string; success: string; emittedBy: 'browser' | 'server' | 'supplier' }> = {
  experience_viewed: { trigger: 'The app or film mounts.', success: 'First render of the journey shell.', emittedBy: 'browser' },
  conversation_started: { trigger: 'First message sent to the assistant, or first guided-intake answer.', success: 'The customer has expressed a need in their own words or answers.', emittedBy: 'browser' },
  requirements_completed: { trigger: 'The journey first reaches the Summary scene (intake answered, skipped to summary by the assistant, or example loaded).', success: 'A requirement summary is on screen; props count known vs open fields.', emittedBy: 'browser' },
  configuration_viewed: { trigger: 'The journey first reaches the Options scene.', success: 'A 3D configuration is shown for the stated needs.', emittedBy: 'browser' },
  scenario_compared: { trigger: 'After Options is reached, the layout or new/used pricing changes to a different value.', success: 'The customer has seen at least two scenarios.', emittedBy: 'browser' },
  budget_adjusted: { trigger: 'The budget requirement changes (typed, edited or extracted from a message). Repeats; the amount is never sent.', success: 'Budget value differs from the previous state.', emittedBy: 'browser' },
  brief_generated: { trigger: 'The journey first reaches the Project brief scene.', success: 'The brief is assembled from current state and on screen.', emittedBy: 'browser' },
  brief_downloaded: { trigger: '"Download PDF" opens the print dialog. Repeats.', success: 'Print dialog opened. Whether a file was saved cannot be observed.', emittedBy: 'browser' },
  email_brief_requested: { trigger: 'A valid address is submitted in "Email me a copy". Repeats. The address is never sent to analytics.', success: 'Request accepted by the form; delivery says simulated or live.', emittedBy: 'browser' },
  email_brief_sent: { trigger: 'The email service confirms delivery.', success: 'Provider acknowledgement. Never emitted in the public prototype.', emittedBy: 'server' },
  quote_request_started: { trigger: '"Request a personalised quote" opens the contact step.', success: 'Contact step shown.', emittedBy: 'browser' },
  quote_request_submitted: { trigger: 'The submission endpoint accepts the enquiry.', success: 'Server acknowledgement with a reference. Never emitted in the public prototype.', emittedBy: 'server' },
  lead_qualified: { trigger: 'A supplier reviews the enquiry and accepts or rejects it.', success: 'Supplier decision recorded. Never inferred from downloads or email addresses.', emittedBy: 'supplier' },
  experience_feedback: { trigger: 'The customer answers the optional clarity question.', success: 'One of three answers chosen.', emittedBy: 'browser' },
  arrival_started: { trigger: 'The page mounts and an arrival plays (full first visit, short returning visit, or reduced-motion fade). Not sent with ?arrival=off.', success: 'Variant and first/returning visit recorded.', emittedBy: 'browser' },
  arrival_completed: { trigger: 'The arrival finishes on its own.', success: 'Real elapsed ms from start to the page being fully shown.', emittedBy: 'browser' },
  arrival_skipped: { trigger: 'The visitor ends the arrival early: Skip intro, Escape, a click/tap, a scroll, or the 6 s safety timeout.', success: 'Elapsed ms and how it was skipped.', emittedBy: 'browser' },
  hero_interactive: { trigger: 'The primary CTA is on screen (during the arrival, or at once with reduced motion).', success: 'ms since navigation start: the real time-to-usable for the landing page.', emittedBy: 'browser' },
  asset_load_failed: { trigger: 'A non-essential asset fails: display fonts, the 3D scene chunk/WebGL, or the assistant character.', success: 'The page carried on with the named fallback. Repeats per asset.', emittedBy: 'browser' },
};
