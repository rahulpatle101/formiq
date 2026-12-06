import { ITEMS, SAMPLE_PROJECT, itemById } from '../data/equipment.ts';
import { LAYOUTS, cloneLines, presetLines, withCondition } from './scenarios.ts';
import { validateRequirementPatch } from './validate.ts';
import { STAGES, type JourneyStage, type LayoutId, type Line, type ProjectState, type RackRef, type RequirementKey, type Requirements, type SceneTarget } from './types.ts';
import { EXAMPLE_ANSWERS, EXAMPLE_FACTS, INTAKE, fitFor, intakePatch, type IntakeId } from '../journey/intake.ts';

export const INITIAL_REQUIREMENTS: Requirements = {
  intent: 'buy',
  floorAreaSqFt: SAMPLE_PROJECT.floorAreaSqFt,
  clearHeightFt: null,
  location: null,
  application: null,
  palletSize: null,
  palletWeightLb: null,
  positionsTarget: null,
  condition: null,
  existingManufacturer: null,
  budgetUsd: SAMPLE_PROJECT.budgetUsd,
  freightInstall: null,
  timeline: null,
};

export const initialState = (): ProjectState => ({
  requirements: { ...INITIAL_REQUIREMENTS },
  lines: cloneLines(presetLines('selective', 'new')),
  layout: 'selective',
  condition: 'new',
  edited: false,
  selected: null,
  sceneFocus: null,
  highlight: null,
  compare: ['sel-bay', 'drive-lane'],
  flagged: [],
  enquiry: { status: 'closed', notes: '' },
  lastChange: null,
  touched: [],
  journey: { stage: 'arrival', reached: 'arrival', example: false },
  intake: { step: 0, answers: {} },
  history: [],
});

export const stageIndex = (s: JourneyStage) => STAGES.indexOf(s);
const later = (a: JourneyStage, b: JourneyStage) => (stageIndex(a) >= stageIndex(b) ? a : b);

export type Action =
  | { type: 'reset' }
  | { type: 'setLayout'; layout: LayoutId; source?: 'ai' | 'user' }
  | { type: 'setPresetCondition'; condition: Line['condition']; source?: 'ai' | 'user' }
  | { type: 'select'; rack: RackRef | null }
  | { type: 'focusScene'; target: SceneTarget }
  | { type: 'setQty'; itemId: string; qty: number }
  | { type: 'setCondition'; itemId: string; condition: Line['condition'] }
  | { type: 'setConditions'; itemIds: string[]; condition: Line['condition']; source: 'ai' | 'user' }
  | { type: 'toggleIncluded'; itemId: string }
  | { type: 'highlight'; itemIds: string[]; reason: string }
  | { type: 'clearHighlight' }
  | { type: 'compare'; itemIds: [string, string] }
  | { type: 'flagMissing'; fields: RequirementKey[] }
  | { type: 'patchRequirements'; patch: Partial<Requirements>; source: 'ai' | 'user' }
  | { type: 'enquiry'; status: ProjectState['enquiry']['status'] }
  | { type: 'enquiryNotes'; notes: string }
  | { type: 'goStage'; stage: JourneyStage; source?: 'ai' | 'user' }
  | { type: 'answerIntake'; id: IntakeId; option: string }
  | { type: 'skipIntake' }
  | { type: 'intakeStep'; step: number }
  | { type: 'loadExample' }
  | { type: 'undo' };

let token = 0;
const next = () => ++token;
const MAX_QTY = 999;

const change = (source: 'ai' | 'user', summary: string) => ({ source, summary, token: next() });

/** Entering a scene. The customer can go back anywhere and forward one step; the assistant may jump ahead. */
function goStage(state: ProjectState, stage: JourneyStage, source: 'ai' | 'user'): ProjectState {
  if (!STAGES.includes(stage) || stage === state.journey.stage) return state;
  if (source === 'user' && stageIndex(stage) > stageIndex(state.journey.reached) + 1) return state;
  // The assistant only ever moves the customer forward; going back is the customer's choice.
  if (source === 'ai' && stageIndex(stage) < stageIndex(state.journey.stage)) return state;
  let next: ProjectState = { ...state, journey: { ...state.journey, stage, reached: later(state.journey.reached, stage) } };
  // First arrival at Discovery: show the layout that fits what they said (unless they've already shaped the mix).
  if (stage === 'discovery' && stageIndex(state.journey.reached) < stageIndex('discovery') && !state.edited) {
    const fit = fitFor(state.intake.answers);
    if (fit && fit !== state.layout) next = { ...next, layout: fit, lines: cloneLines(presetLines(fit, state.condition)), selected: null };
  }
  if (stage === 'brief' && next.enquiry.status !== 'sent') next = { ...next, enquiry: { ...next.enquiry, status: 'closed' } };
  return next;
}

const UNDOABLE = new Set<Action['type']>(['setLayout', 'setPresetCondition', 'setQty', 'setCondition', 'setConditions', 'toggleIncluded', 'patchRequirements']);

/** Every undoable change records what it replaced, so "What changed" can list it and Undo can restore it. */
export function reducer(state: ProjectState, action: Action): ProjectState {
  const next = core(state, action);
  if (next === state || !UNDOABLE.has(action.type)) return next;
  if (next.lines === state.lines && next.layout === state.layout && next.condition === state.condition && next.requirements === state.requirements) return next;
  const { lines, layout, condition, edited, requirements } = state;
  const snap = { lines, layout, condition, edited, requirements, label: next.lastChange?.summary ?? 'Change', source: next.lastChange?.source ?? 'user' };
  return { ...next, history: [...state.history.slice(-19), snap] };
}

function core(state: ProjectState, action: Action): ProjectState {
  switch (action.type) {
    case 'goStage':
      return goStage(state, action.stage, action.source ?? 'user');

    case 'answerIntake': {
      const q = INTAKE.find((x) => x.id === action.id);
      if (!q || !q.options.some((o) => o.id === action.option)) return state;
      const answers = { ...state.intake.answers, [action.id]: action.option };
      const patch = validateRequirementPatch(intakePatch(answers));
      const step = Math.max(state.intake.step, INTAKE.indexOf(q) + 1);
      let next: ProjectState = {
        ...state,
        intake: { step, answers },
        requirements: { ...state.requirements, ...patch },
        touched: Object.keys(patch) as RequirementKey[],
        lastChange: change('user', `${q.question} ${q.options.find((o) => o.id === action.option)!.label}`),
      };
      // Used preference → price the sketch with used steel (geometry unchanged).
      if (action.id === 'condition') {
        const c = action.option === 'used' ? 'used' : 'new';
        if (c !== state.condition) next = { ...next, condition: c, lines: withCondition(state.lines, c) };
      }
      return step >= INTAKE.length ? goStage(next, 'understanding', 'user') : next;
    }

    case 'intakeStep':
      return { ...state, intake: { ...state.intake, step: Math.max(0, Math.min(INTAKE.length - 1, Math.round(action.step) || 0)) } };

    case 'skipIntake':
      return goStage({ ...state, intake: { ...state.intake, step: INTAKE.length } }, 'understanding', 'ai');

    case 'loadExample': {
      const answers = { ...EXAMPLE_ANSWERS };
      const patch = validateRequirementPatch({ ...intakePatch(answers), ...EXAMPLE_FACTS });
      const base: ProjectState = {
        ...state,
        intake: { step: INTAKE.length, answers },
        requirements: { ...state.requirements, ...patch },
        journey: { ...state.journey, example: true },
        lastChange: change('user', 'Loaded the example project'),
      };
      return goStage(base, 'discovery', 'ai');
    }

    case 'undo': {
      const snap = state.history[state.history.length - 1];
      if (!snap) return state;
      const { label, source: _s, ...restore } = snap;
      return { ...state, ...restore, selected: null, history: state.history.slice(0, -1), lastChange: change('user', `Undid: ${label}`) };
    }

    case 'reset':
      return { ...initialState(), lastChange: change('user', 'Project reset to sample') };


    case 'setLayout':
      if (!(action.layout in LAYOUTS)) return state;
      return {
        ...state,
        lines: cloneLines(presetLines(action.layout, state.condition)),
        layout: action.layout,
        edited: false,
        selected: null,
        lastChange: change(action.source ?? 'user', `${LAYOUTS[action.layout].plain} layout (${LAYOUTS[action.layout].label})`),
      };

    case 'setPresetCondition':
      // Condition applies to the current lines (edits survive); geometry is untouched.
      return { ...state, lines: withCondition(state.lines, action.condition), condition: action.condition, lastChange: change(action.source ?? 'user', `Priced with ${action.condition} equipment`) };

    case 'select':
      return { ...state, selected: action.rack };

    case 'focusScene':
      return { ...state, sceneFocus: { target: action.target, token: next() } };

    case 'setQty': {
      const item = itemById[action.itemId];
      const prev = state.lines[action.itemId];
      if (!item || !prev || !Number.isFinite(action.qty)) return state;
      const qty = Math.max(0, Math.min(MAX_QTY, Math.round(action.qty)));
      const lines = { ...state.lines, [action.itemId]: { ...prev, qty, included: qty > 0 && (prev.included || prev.qty === 0) } };
      // Lines that scale with this one follow it, but only while the user hasn't diverged from the ratio.
      for (const child of ITEMS) {
        if (child.perParent?.itemId !== action.itemId) continue;
        const c = lines[child.id];
        if (c && c.qty === prev.qty * child.perParent.ratio) lines[child.id] = { ...c, qty: qty * child.perParent.ratio };
      }
      return { ...state, lines, edited: true, lastChange: change('user', `${item.name}: ${qty} ${item.unit}${qty === 1 ? '' : 's'}`) };
    }

    case 'setCondition': {
      const item = itemById[action.itemId];
      const prev = state.lines[action.itemId];
      if (!item || !prev) return state;
      if (action.condition === 'used' && item.unitCost.used === null) return state;
      return { ...state, lines: { ...state.lines, [action.itemId]: { ...prev, condition: action.condition } }, edited: true, lastChange: change('user', `${item.name}: ${action.condition}`) };
    }

    case 'setConditions': {
      const lines = { ...state.lines };
      let n = 0;
      for (const id of action.itemIds) {
        const item = itemById[id];
        if (!item || !lines[id] || (action.condition === 'used' && item.unitCost.used === null)) continue;
        lines[id] = { ...lines[id], condition: action.condition };
        n++;
      }
      if (!n) return state;
      return { ...state, lines, edited: true, lastChange: change(action.source, `${n} line${n > 1 ? 's' : ''} set to ${action.condition}`) };
    }

    case 'toggleIncluded': {
      const prev = state.lines[action.itemId];
      if (!prev) return state;
      const included = !prev.included;
      return {
        ...state,
        lines: { ...state.lines, [action.itemId]: { ...prev, included, qty: included && prev.qty === 0 ? 1 : prev.qty } },
        edited: true,
        lastChange: change('user', `${itemById[action.itemId]?.name} ${included ? 'added' : 'removed'}`),
      };
    }

    case 'highlight': {
      const ids = action.itemIds.filter((id) => itemById[id]);
      return { ...state, highlight: { itemIds: ids, categories: [...new Set(ids.map((id) => itemById[id].category))], reason: action.reason, token: next() } };
    }
    case 'clearHighlight':
      return { ...state, highlight: null };

    case 'compare': {
      const [a, b] = action.itemIds;
      if (!itemById[a] || !itemById[b] || a === b) return state;
      return { ...state, compare: [a, b] };
    }

    case 'flagMissing':
      return { ...state, flagged: [...new Set([...state.flagged, ...action.fields])] };

    case 'patchRequirements': {
      const patch = validateRequirementPatch(action.patch);
      const keys = Object.keys(patch) as RequirementKey[];
      if (!keys.length) return state;
      return {
        ...state,
        requirements: { ...state.requirements, ...patch },
        touched: keys,
        flagged: state.flagged.filter((k) => !keys.includes(k) || patch[k] === null),
        lastChange: change(action.source, `Updated ${keys.length} requirement${keys.length > 1 ? 's' : ''}`),
      };
    }

    case 'enquiry':
      return { ...state, enquiry: { ...state.enquiry, status: action.status } };
    case 'enquiryNotes':
      return { ...state, enquiry: { ...state.enquiry, notes: action.notes.slice(0, 1000) } };
  }
}
