// Illustrative equipment catalogue for the fictional RACK demo.
// Every number here is a PLANNING ESTIMATE invented for a public prototype. None of it is a supplier price, stock
// level or load rating. Load capacity is deliberately absent: it must come from the manufacturer or a qualified
// engineer for the actual configuration.

export type CategoryId = 'selective' | 'driveIn' | 'cantilever' | 'decking' | 'accessories';
export type Condition = 'new' | 'used';

export interface Category {
  id: CategoryId;
  label: string;
  short: string;
}

export const CATEGORIES: Category[] = [
  { id: 'selective', label: 'Selective pallet racking', short: 'Selective' },
  { id: 'driveIn', label: 'Drive-in racking', short: 'Drive-in' },
  { id: 'cantilever', label: 'Cantilever racking', short: 'Cantilever' },
  { id: 'decking', label: 'Wire decking', short: 'Decking' },
  { id: 'accessories', label: 'Rack accessories', short: 'Accessories' },
];

export const categoryById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<CategoryId, Category>;

export interface EquipmentItem {
  id: string;
  sku: string;
  category: CategoryId;
  name: string;
  /** Plain-language configuration. Dimensions only — never a capacity. */
  spec: string;
  unit: string;
  unitCost: { new: number; used: number | null };
  /** Pallet positions one unit contributes (0 for non-storage items). */
  positionsPerUnit: number;
  /** Floor area one unit occupies including its share of the working aisle, sq ft. 0 if it rides on other racking. */
  footprintSqFt: number;
  /** Share of loads reachable without moving another load. */
  selectivity: number | null;
  /** How the item relates to other lines: quantity scales with a parent line. */
  perParent?: { itemId: string; ratio: number };
  attributes: string[];
}

export const ITEMS: EquipmentItem[] = [
  {
    id: 'sel-bay',
    sku: 'SR-9642-16',
    category: 'selective',
    name: 'Selective rack bay',
    spec: '96" beams · 42" frames · 16′ uprights · 2 beam levels + floor',
    unit: 'bay',
    unitCost: { new: 560, used: 420 },
    positionsPerUnit: 6,
    footprintSqFt: 76,
    selectivity: 1,
    attributes: ['Direct access to every pallet', 'FIFO or LIFO', 'Standard counterbalance forklifts'],
  },
  {
    id: 'sel-end',
    sku: 'SR-EF-42',
    category: 'selective',
    name: 'Row end frame',
    spec: '42" × 16′ frame + row spacers closing each run end',
    unit: 'frame',
    unitCost: { new: 400, used: 300 },
    positionsPerUnit: 0,
    footprintSqFt: 0,
    selectivity: null,
    attributes: ['One per selective row', 'Used frames need connector-pattern match'],
  },
  {
    id: 'drive-lane',
    sku: 'DI-L4-16',
    category: 'driveIn',
    name: 'Drive-in lane',
    spec: '4 pallets deep · 3 rail levels + floor · 16′ uprights',
    unit: 'lane',
    unitCost: { new: 1380, used: 1000 },
    positionsPerUnit: 16,
    footprintSqFt: 110,
    selectivity: 0.25,
    attributes: ['High density, fewer aisles', 'LIFO per lane', 'Suits many pallets of few SKUs'],
  },
  {
    id: 'cant-tower',
    sku: 'CL-SS-12',
    category: 'cantilever',
    name: 'Cantilever tower',
    spec: 'Single-sided · 12′ upright · 4 × 36" arms',
    unit: 'tower',
    unitCost: { new: 640, used: 420 },
    positionsPerUnit: 0,
    footprintSqFt: 60,
    selectivity: null,
    attributes: ['Long goods: pipe, lumber, bar stock', 'No front columns'],
  },
  {
    id: 'deck',
    sku: 'WD-4246',
    category: 'decking',
    name: 'Wire deck pair',
    spec: '2 × 42" × 46" panels · flared channel · one beam level',
    unit: 'pair',
    unitCost: { new: 85, used: 74 },
    positionsPerUnit: 0,
    footprintSqFt: 0,
    selectivity: null,
    perParent: { itemId: 'sel-bay', ratio: 2 },
    attributes: ['Supports cartons and partial pallets', 'Helps meet fire-code flue spaces (verify locally)'],
  },
  {
    id: 'kit',
    sku: 'AC-KIT-B',
    category: 'accessories',
    name: 'Bay accessory kit',
    spec: 'Row spacers · pallet supports · anchors · beam locks',
    unit: 'kit',
    unitCost: { new: 50, used: null },
    positionsPerUnit: 0,
    footprintSqFt: 0,
    selectivity: null,
    perParent: { itemId: 'sel-bay', ratio: 1 },
    attributes: ['Anchors are sold new only in this demo'],
  },
  {
    id: 'col-guard',
    sku: 'AC-CG-18',
    category: 'accessories',
    name: 'Column guard',
    spec: '18" bolt-down upright protector',
    unit: 'guard',
    unitCost: { new: 55, used: null },
    positionsPerUnit: 0,
    footprintSqFt: 0,
    selectivity: null,
    attributes: ['Aisle-facing uprights'],
  },
  {
    id: 'end-guard',
    sku: 'AC-EG-42',
    category: 'accessories',
    name: 'End-of-aisle guard',
    spec: '42" steel rail across row ends',
    unit: 'guard',
    unitCost: { new: 165, used: 140 },
    positionsPerUnit: 0,
    footprintSqFt: 0,
    selectivity: null,
    attributes: ['One per row end facing traffic'],
  },
];

export const itemById = Object.fromEntries(ITEMS.map((i) => [i.id, i])) as Record<string, EquipmentItem>;

/** Fictional sample project. */
export const SAMPLE_PROJECT = {
  name: 'Sample project · Distribution unit B',
  floorAreaSqFt: 10_000,
  /** Building footprint used by the illustrative scene (100 × 100 ft). */
  widthFt: 100,
  depthFt: 100,
  budgetUsd: 60_000,
  /** Planning assumption: share of the floor available to racking after docks, staging, offices and cross-aisles. */
  rackZoneShare: 0.55,
} as const;

export const ESTIMATE_NOTE = 'Illustrative estimate — not a quote, price list or stock check.';
export const LOAD_NOTE = 'Load rating requires manufacturer or qualified engineer verification.';
export const EXCLUSIONS = ['Freight', 'Installation', 'Permits & engineering', 'Sales tax'];
