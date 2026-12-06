// The 45-second film as data: chapters, captions and timed cues. Every cue is an ordinary app action or a question to
// the same simulated assistant the live app uses, so the film can only show what the product actually does.
import type { Action } from '@/state/reducer';
import type { JourneyStage } from '@/state/types';
import { layoutSummaries } from '@/state/derive';
import { usd } from '@/lib/format';
import { COPY } from '@/content/copy';

// Opening (session 17): Blocky is on screen from the first frame, the buyer's vocabulary drifts in around it, the
// problem line rises, Blocky thinks and the approved C1 arrival builds the page. Everything after it is the session 11
// film, shifted by SHIFT, with a longer sheet view and a Blocky ending.
export const OPEN = { prelude: 3.9, thinkAt: 1.3 };  // passed to ArrivalIntro: Blocky holds, then thinks, then builds
const SHIFT = 2.5;                                      // the opening holds ~3 s on the problem line before Blocky builds
const at = (t: number) => +(t + SHIFT).toFixed(2);

/** Brand: the page goes dark, Blocky flies from its dock to centre and the wordmark rises beneath it. */
export const BRAND = at(42.6);
export const DURATION = +(BRAND + 4.6).toFixed(2);

export const Q1 = 'I need to equip a 10,000 sq. ft. warehouse with a $60,000 budget.';
export const Q2 = 'Can we reduce the cost with used equipment?';

export type Cue =
  | { t: number; kind: 'type'; text: string; dur: number }
  | { t: number; kind: 'ask'; text: string }
  | { t: number; kind: 'go'; stage: JourneyStage }
  | { t: number; kind: 'act'; action: Action }
  | { t: number; kind: 'spot'; target: string | null }
  | { t: number; kind: 'sheet'; open: boolean };

export const CUES: Cue[] = ([
  { t: 4.8, kind: 'type', text: Q1, dur: 2.9 },
  { t: 8.2, kind: 'ask', text: Q1 },                                   // answer lands ~1.3 s later → Understanding
  { t: 16.0, kind: 'go', stage: 'discovery' },                          // racks assemble
  { t: 19.6, kind: 'act', action: { type: 'setLayout', layout: 'density' } }, // the second possibility
  { t: 22.2, kind: 'act', action: { type: 'focusScene', target: 'density' } },
  { t: 25.0, kind: 'go', stage: 'refine' },
  { t: 25.9, kind: 'type', text: Q2, dur: 2.2 },
  { t: 28.4, kind: 'ask', text: Q2 },                                   // used steel: finish, chart, list change together
  { t: 34.0, kind: 'go', stage: 'brief' },                             // the project brief assembles
  { t: 35.6, kind: 'sheet', open: true },                               // the whole first sheet, held long enough to read
  { t: 40.6, kind: 'sheet', open: false },
  { t: 40.9, kind: 'spot', target: 'quote' },                           // the next step; nothing is submitted
] as Cue[]).map((c) => ({ ...c, t: at(c.t) }));

/** The film switches to used steel on the More spaces (density) layout, so the caption quotes that layout's saving,
 * computed from the sample data rather than typed in. */
const costOf = (c: 'new' | 'used') => layoutSummaries(c).find((s) => s.id === 'density')!.cost;
export const FILM_SAVING = usd(costOf('new') - costOf('used'));

export const PROBLEM_LINE = COPY.film.problem;

// The last caption belongs to the sheet: one line under it (`sheet`), not over the 3D pane.
const SLOTS: [number, number][] = [[4.3, 9.7], [10.2, 15.7], [16.3, 24.7], [25.3, 33.7], [36.0, 40.4]];
export const CAPTIONS = COPY.film.captions(FILM_SAVING).map((text, i) => ({ from: at(SLOTS[i][0]), to: at(SLOTS[i][1]), text, sheet: i === 4 }));

/** The film's cursor: it travels to each control the film uses and clicks it (accent ripple) as the cue fires.
 * `click: false` only points (the quote is never submitted). Times are the cue times above. */
export const CLICKS: { t: number; target: string; click: boolean }[] = ([
  { t: 4.8, target: '#ask', click: true },
  { t: 8.2, target: '.assistant button[type="submit"]', click: true },
  { t: 16.0, target: '[data-cta="explore"]', click: true },
  { t: 19.6, target: '[data-item="layout-density"]', click: true },
  { t: 25.0, target: '[data-cta="compare"]', click: true },
  { t: 25.9, target: '#ask', click: true },
  { t: 28.4, target: '.assistant button[type="submit"]', click: true },
  { t: 34.0, target: '[data-cta="review"]', click: true },
  { t: 35.6, target: '[data-cta="preview"]', click: true },
  { t: 37.0, target: '[data-cta="sheet-download"]', click: false }, // points: a copy is one click away
  { t: 40.6, target: '[data-sheet-close]', click: true },
  { t: 41.2, target: '[data-cta="quote"]', click: false },
]).map((c) => ({ ...c, t: at(c.t) }));

export const CHAPTERS = [
  { t: 0, label: 'Problem' },
  { t: at(4), label: 'Conversation' },
  { t: at(10), label: 'Understanding' },
  { t: at(16), label: 'Discovery' },
  { t: at(25), label: 'Refinement' },
  { t: at(34), label: 'Outcome' },
  { t: BRAND, label: 'FORMIQ' },
];

// The vocabulary a buyer meets before they can ask for a price: it drifts in around Blocky, then Blocky takes it in.
export const JARGON = ['Beam levels', 'Flue space', 'Drive-in lanes', 'Upright frames', '42 in frame depth', 'Wire decking', 'Row spacers', 'Load capacity', 'Anchors', 'Clear height', 'Selectivity', 'Teardrop connectors', 'Column guards', 'Aisle width', 'Seismic zone', 'Pallet overhang'];
