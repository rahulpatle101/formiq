// Gate between assistant output and application state. Anything not in the action vocabulary, or referencing unknown
// items/fields, is dropped here. Returns reducer actions plus a human-readable trace of what changed (shown in chat,
// so the user always sees *why* the dashboard moved).
import { itemById } from '../data/equipment.ts';
import { LAYOUTS } from '../state/scenarios.ts';
import { QUOTE_FIELDS } from '../state/derive.ts';
import { validateRequirementPatch } from '../state/validate.ts';
import type { Action } from '../state/reducer.ts';
import type { Panel, RequirementKey, SceneTarget } from '../state/types.ts';
import type { AssistantAction } from './types.ts';

const FIELD_KEYS = new Set(QUOTE_FIELDS.map((f) => f.key));
const PANELS: Panel[] = ['overview', 'scene', 'charts', 'shortlist', 'compare', 'enquiry'];
const TARGETS: SceneTarget[] = ['overview', 'selective', 'density', 'both', 'staging'];

export interface AppliedStep {
  action?: Action;
  focus?: Panel;
  openEnquiry?: boolean;
  trace: string;
}

export function toSteps(actions: unknown): AppliedStep[] {
  if (!Array.isArray(actions)) return [];
  const steps: AppliedStep[] = [];
  for (const raw of actions.slice(0, 12) as AssistantAction[]) {
    if (!raw || typeof raw !== 'object') continue;
    switch (raw.type) {
      case 'highlight': {
        const ids = (Array.isArray(raw.itemIds) ? raw.itemIds : []).filter((id) => typeof id === 'string' && itemById[id]);
        if (ids.length) steps.push({ action: { type: 'highlight', itemIds: ids, reason: String(raw.reason ?? '').slice(0, 40) }, trace: `Highlighted ${ids.length} line${ids.length > 1 ? 's' : ''}` });
        break;
      }
      case 'setLayout':
        if (typeof raw.layout === 'string' && raw.layout in LAYOUTS) steps.push({ action: { type: 'setLayout', layout: raw.layout, source: 'ai' }, trace: `Layout → ${LAYOUTS[raw.layout].label}` });
        break;
      case 'setCondition':
        if (raw.condition === 'new' || raw.condition === 'used') steps.push({ action: { type: 'setPresetCondition', condition: raw.condition, source: 'ai' }, trace: `Equipment → ${raw.condition}` });
        break;
      case 'focusScene':
        if (TARGETS.includes(raw.target)) steps.push({ action: { type: 'focusScene', target: raw.target }, trace: '' });
        break;
      case 'compare': {
        const [a, b] = (Array.isArray(raw.itemIds) ? raw.itemIds : []) as (string | undefined)[];
        if (a && b && itemById[a] && itemById[b] && a !== b) steps.push({ action: { type: 'compare', itemIds: [a, b] }, trace: `Comparing ${itemById[a].name} / ${itemById[b].name}` });
        break;
      }
      case 'flagMissing': {
        const fields = (Array.isArray(raw.fields) ? raw.fields : []).filter((f): f is RequirementKey => FIELD_KEYS.has(f));
        if (fields.length) steps.push({ action: { type: 'flagMissing', fields }, trace: `Flagged ${fields.length} missing detail${fields.length > 1 ? 's' : ''}` });
        break;
      }
      case 'patchRequirements': {
        const patch = validateRequirementPatch(raw.patch);
        const n = Object.keys(patch).length;
        if (n) steps.push({ action: { type: 'patchRequirements', patch, source: 'ai' }, trace: `Brief updated (${n} field${n > 1 ? 's' : ''})` });
        break;
      }
      case 'focus':
        if (PANELS.includes(raw.panel)) steps.push({ focus: raw.panel, trace: '' });
        break;
      case 'openEnquiry':
        steps.push({ openEnquiry: true, trace: 'Enquiry draft prepared' });
        break;
    }
  }
  return steps;
}
