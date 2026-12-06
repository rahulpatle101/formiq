// Pure derivations from project state. The charts, KPIs, shortlist, comparison cards and the simulated assistant all
// read from these functions, so they can never disagree with each other.
import { CATEGORIES, ITEMS, SAMPLE_PROJECT, itemById, type CategoryId, type EquipmentItem } from '../data/equipment.ts';
import { LAYOUTS, LAYOUT_IDS, presetLines } from './scenarios.ts';
import type { LayoutId, Line, RequirementKey, Requirements } from './types.ts';
import { int, usd } from '../lib/format.ts';

export const unitCostFor = (item: EquipmentItem, line: Line) =>
  line.condition === 'used' && item.unitCost.used !== null ? item.unitCost.used : item.unitCost.new;

export const lineCost = (item: EquipmentItem, line: Line | undefined) =>
  line && line.included ? unitCostFor(item, line) * line.qty : 0;

export interface Totals {
  cost: number;
  positions: number;
  footprint: number;
  /** Position-weighted share of pallets reachable without moving another. */
  selectivity: number;
  byCategory: Record<CategoryId, number>;
  usedSavingsAvailable: number;
}

export function totals(lines: Record<string, Line>): Totals {
  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])) as Record<CategoryId, number>;
  let cost = 0, positions = 0, footprint = 0, reachable = 0, usedSavingsAvailable = 0;
  for (const item of ITEMS) {
    const line = lines[item.id];
    if (!line || !line.included || line.qty <= 0) continue;
    const c = lineCost(item, line);
    cost += c;
    byCategory[item.category] += c;
    const p = item.positionsPerUnit * line.qty;
    positions += p;
    reachable += p * (item.selectivity ?? 0);
    footprint += item.footprintSqFt * line.qty;
    if (line.condition === 'new' && item.unitCost.used !== null) usedSavingsAvailable += (item.unitCost.new - item.unitCost.used) * line.qty;
  }
  return { cost, positions, footprint, selectivity: positions ? reachable / positions : 0, byCategory, usedSavingsAvailable };
}

export const rackZoneSqFt = (r: Requirements) => Math.round((r.floorAreaSqFt ?? SAMPLE_PROJECT.floorAreaSqFt) * SAMPLE_PROJECT.rackZoneShare);

export const utilisation = (cost: number, budget: number | null) => (budget && budget > 0 ? cost / budget : null);

export const costPerPosition = (cost: number, positions: number) => (positions > 0 ? cost / positions : null);

/** Category shares, largest first, for the cost-breakdown chart and the "what costs most" answer. */
export function categoryShares(t: Totals) {
  return CATEGORIES.map((c) => ({ ...c, value: t.byCategory[c.id], share: t.cost ? t.byCategory[c.id] / t.cost : 0 }))
    .sort((a, b) => b.value - a.value);
}

/** Each layout at a given condition — for the layout picker. */
export function layoutSummaries(condition: Line['condition']) {
  return LAYOUT_IDS.map((id: LayoutId) => ({ id, label: LAYOUTS[id].label, ...totals(presetLines(id, condition)) }));
}

/** The current lines priced new vs used — for the budget comparison chart. Geometry is identical by construction. */
export function conditionCompare(lines: Record<string, Line>) {
  const flip = (c: Line['condition']) => Object.fromEntries(Object.entries(lines).map(([k, l]) => [k, { ...l, condition: c === 'used' && itemById[k]?.unitCost.used !== null ? 'used' : 'new' } as Line]));
  return { new: totals(flip('new')), used: totals(flip('used')) };
}

/** Requirement fields a supplier needs before a quotation, in the order the assistant asks for them. */
export const QUOTE_FIELDS: { key: RequirementKey; label: string; why: string }[] = [
  { key: 'location', label: 'Site location', why: 'Freight cost and local permit rules' },
  { key: 'clearHeightFt', label: 'Clear height', why: 'Sets upright height and beam levels' },
  { key: 'palletSize', label: 'Pallet size', why: 'Sets beam length and frame depth' },
  { key: 'palletWeightLb', label: 'Max pallet weight', why: 'A supplier or engineer must size beams and frames' },
  { key: 'positionsTarget', label: 'Pallet positions needed', why: 'Defines the scope of the layout' },
  { key: 'application', label: 'What is being stored', why: 'Drives rack type and accessories' },
  { key: 'condition', label: 'New or used', why: 'Changes price and lead time' },
  { key: 'existingManufacturer', label: 'Existing rack brand', why: 'Used or add-on steel must match connectors' },
  { key: 'freightInstall', label: 'Freight & installation', why: 'Scope of the quotation' },
  { key: 'timeline', label: 'Timeline', why: 'Stock and installation scheduling' },
  { key: 'budgetUsd', label: 'Budget', why: 'Frames new/used and scope options' },
  { key: 'floorAreaSqFt', label: 'Floor area', why: 'Bounds the rack zone' },
  { key: 'intent', label: 'Buy, sell or service', why: 'Routes the enquiry' },
];

export const missingFields = (r: Requirements) => QUOTE_FIELDS.filter((f) => r[f.key] === null || r[f.key] === '');

export const completeness = (r: Requirements) => 1 - missingFields(r).length / QUOTE_FIELDS.length;

export const isLinked = (itemId: string) => Boolean(itemById[itemId]?.perParent);

/** A requirement value in plain words, or null when it is unknown (never a guess). */
export const formatReq = (k: RequirementKey, v: Requirements[RequirementKey]) => {
  if (v === null || v === '') return null;
  switch (k) {
    case 'floorAreaSqFt': return `${int(v as number)} sq ft`;
    case 'clearHeightFt': return `${v} ft`;
    case 'palletWeightLb': return `${int(v as number)} lb`;
    case 'budgetUsd': return usd(v as number);
    case 'positionsTarget': return int(v as number);
    default: return String(v).replace(/^\w/, (c) => c.toUpperCase());
  }
};
