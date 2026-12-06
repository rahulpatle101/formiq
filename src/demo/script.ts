// The 45-second film as data: chapters, captions and timed cues. Every cue is an ordinary app action or a question to
// the same simulated assistant the live app uses, so the film can only show what the product actually does.
import type { Action } from '@/state/reducer';
import type { JourneyStage } from '@/state/types';
import { layoutSummaries } from '@/state/derive';
import { usd } from '@/lib/format';
import { COPY } from '@/content/copy';

export const DURATION = 45;

export const Q1 = 'I need to equip a 10,000 sq. ft. warehouse with a $60,000 budget.';
export const Q2 = 'Can we reduce the cost with used equipment?';

export type Cue =
  | { t: number; kind: 'type'; text: string; dur: number }
  | { t: number; kind: 'ask'; text: string }
  | { t: number; kind: 'go'; stage: JourneyStage }
  | { t: number; kind: 'act'; action: Action }
  | { t: number; kind: 'spot'; target: string | null }
  | { t: number; kind: 'sheet'; open: boolean };

export const CUES: Cue[] = [
  { t: 4.8, kind: 'type', text: Q1, dur: 2.9 },
  { t: 8.2, kind: 'ask', text: Q1 },                                   // answer lands ~9.5 s → Understanding
  { t: 16.0, kind: 'go', stage: 'discovery' },                          // racks assemble
  { t: 19.6, kind: 'act', action: { type: 'setLayout', layout: 'density' } }, // the second possibility
  { t: 22.2, kind: 'act', action: { type: 'focusScene', target: 'density' } },
  { t: 25.0, kind: 'go', stage: 'refine' },
  { t: 25.9, kind: 'type', text: Q2, dur: 2.2 },
  { t: 28.4, kind: 'ask', text: Q2 },                                   // used steel: finish, chart, list change together
  { t: 34.0, kind: 'go', stage: 'brief' },                             // the project brief assembles
  { t: 35.2, kind: 'spot', target: 'download' },                        // keep a copy: no email needed
  { t: 35.9, kind: 'sheet', open: true },                               // the landscape sheets
  { t: 38.7, kind: 'sheet', open: false },
  { t: 39.1, kind: 'spot', target: 'quote' },                           // the next step; nothing is submitted
];

/** The film switches to used steel on the More spaces (density) layout, so the caption quotes that layout's saving,
 * computed from the sample data rather than typed in. */
const costOf = (c: 'new' | 'used') => layoutSummaries(c).find((s) => s.id === 'density')!.cost;
export const FILM_SAVING = usd(costOf('new') - costOf('used'));

export const PROBLEM_LINE = COPY.film.problem;

const SLOTS: [number, number][] = [[4.3, 9.7], [10.2, 15.7], [16.3, 24.7], [25.3, 33.7], [34.3, 40.6]];
export const CAPTIONS = COPY.film.captions(FILM_SAVING).map((text, i) => ({ from: SLOTS[i][0], to: SLOTS[i][1], text }));

export const CHAPTERS = [
  { t: 0, label: 'Problem' },
  { t: 4, label: 'Conversation' },
  { t: 10, label: 'Understanding' },
  { t: 16, label: 'Discovery' },
  { t: 25, label: 'Refinement' },
  { t: 34, label: 'Outcome' },
  { t: 41, label: 'FORMIQ' },
];

export const PROBLEM_WORDS = ['Equipment.', 'Dimensions.', 'Costs.', 'Compatibility.'];
// The vocabulary a buyer meets before they can ask for a price (a faint field behind the problem words).
export const JARGON = ['Beam levels', 'Flue space', 'Drive-in lanes', 'Upright frames', '42 in frame depth', 'Wire decking', 'Row spacers', 'Load capacity', 'Anchors', 'Clear height', 'Selectivity', 'Teardrop connectors', 'Column guards', 'Aisle width', 'Seismic zone', 'Pallet overhang'];
