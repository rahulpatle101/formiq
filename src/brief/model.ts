// The project brief as data: one pure function over the project state. The in-app brief, the downloadable sheets and
// the supplier handoff all read from it, so they can never disagree with each other or with the workspace.
import { ITEMS, EXCLUSIONS, type EquipmentItem } from '../data/equipment.ts';
import { LAYOUTS, LAYOUT_IDS, presetLines } from '../state/scenarios.ts';
import { QUOTE_FIELDS, categoryShares, formatReq, missingFields, totals, unitCostFor, type Totals } from '../state/derive.ts';
import type { LayoutId, ProjectState, RequirementKey } from '../state/types.ts';

export interface BriefRequirement { key: RequirementKey; label: string; why: string; value: string | null }
export interface BriefLine { id: string; tag: string; item: EquipmentItem; qty: number; condition: 'new' | 'used'; unitCost: number; ext: number }
export interface BriefScenario { id: string; layout: LayoutId; condition: 'new' | 'used'; name: string; tech: string; cost: number; positions: number; selectivity: number; budgetDelta: number | null; current: boolean; edited?: boolean }

export interface BriefModel {
  reference: string;
  layout: LayoutId;
  layoutName: string;
  layoutTech: string;
  condition: 'new' | 'used';
  edited: boolean;
  totals: Totals;
  budget: number | null;
  budgetDelta: number | null;
  requirements: BriefRequirement[];
  known: BriefRequirement[];
  open: BriefRequirement[];
  lines: BriefLine[];
  breakdown: { id: string; label: string; value: number; share: number }[];
  scenarios: BriefScenario[];
  notes: string;
  exclusions: string;
  /** Raw stated clear height (ft) for the elevation drawing; null when unknown. */
  clearHeightFt: number | null;
}

/** Equipment schedule tags in drawing style: category letter + running number (S-01, D-01, A-02…). */
const TAG: Record<EquipmentItem['category'], string> = { selective: 'S', driveIn: 'D', cantilever: 'C', decking: 'W', accessories: 'A' };

/** A stable demo reference derived from the plan itself — clearly not a real enquiry number. */
export const briefReference = (cost: number, lineCount: number) =>
  `DEMO-${String(Math.round(cost) % 9973).padStart(4, '0')}-${String(lineCount).padStart(2, '0')}`;

export function buildBrief(state: ProjectState): BriefModel {
  const t = totals(state.lines);
  const budget = state.requirements.budgetUsd;
  const requirements = QUOTE_FIELDS.map((f) => ({ key: f.key, label: f.label, why: f.why, value: formatReq(f.key, state.requirements[f.key]) }));
  const openKeys = new Set(missingFields(state.requirements).map((f) => f.key));

  const counts: Record<string, number> = {};
  const lines: BriefLine[] = ITEMS.filter((i) => state.lines[i.id]?.included && state.lines[i.id].qty > 0).map((item) => {
    const l = state.lines[item.id];
    const n = (counts[item.category] = (counts[item.category] ?? 0) + 1);
    const unitCost = unitCostFor(item, l);
    return { id: item.id, tag: `${TAG[item.category]}-${String(n).padStart(2, '0')}`, item, qty: l.qty, condition: l.condition, unitCost, ext: unitCost * l.qty };
  });

  const scenarios: BriefScenario[] = LAYOUT_IDS.flatMap((layout) => (['new', 'used'] as const).map((condition) => {
    const s = totals(presetLines(layout, condition));
    return {
      id: `${layout}_${condition}`, layout, condition, name: LAYOUTS[layout].plain, tech: LAYOUTS[layout].label,
      cost: s.cost, positions: s.positions, selectivity: s.selectivity, budgetDelta: budget === null ? null : budget - s.cost,
      current: !state.edited && layout === state.layout && condition === state.condition,
    };
  }));
  if (state.edited) {
    scenarios.push({ id: 'edited', layout: state.layout, condition: state.condition, name: 'Your edited plan', tech: LAYOUTS[state.layout].label, cost: t.cost, positions: t.positions, selectivity: t.selectivity, budgetDelta: budget === null ? null : budget - t.cost, current: true, edited: true });
  }

  return {
    reference: briefReference(t.cost, lines.length),
    layout: state.layout,
    layoutName: LAYOUTS[state.layout].plain,
    layoutTech: LAYOUTS[state.layout].label,
    condition: state.condition,
    edited: state.edited,
    totals: t,
    budget,
    budgetDelta: budget === null ? null : budget - t.cost,
    requirements,
    known: requirements.filter((r) => !openKeys.has(r.key)),
    open: requirements.filter((r) => openKeys.has(r.key)),
    lines,
    breakdown: categoryShares(t).filter((c) => c.value > 0).map((c) => ({ id: c.id, label: c.label, value: c.value, share: c.share })),
    scenarios,
    notes: state.enquiry.notes.trim(),
    exclusions: EXCLUSIONS.join(', ').toLowerCase(),
    clearHeightFt: state.requirements.clearHeightFt,
  };
}

/** Analytics scenario token: layout + pricing preset, safe for the event allow-list. */
export const scenarioToken = (s: Pick<ProjectState, 'layout' | 'condition' | 'edited'>) => `${s.layout}_${s.condition}${s.edited ? '_edited' : ''}`;
