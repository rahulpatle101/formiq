// Illustrative presets. Layout (which racks, where) and condition (new or used steel) are independent, as the
// research brief asks: switching condition changes price and appearance, never geometry. Every figure the UI shows
// is derived from these lines by derive.ts — never typed in by hand.
//
// Calibration anchors (fictional, equipment only), Selective layout:
//   new  = racks $32,000 + decking $8,500 + accessories $8,000 = $48,500  → $11,500 left of $60,000
//   used = racks $24,000 + decking $7,400 + accessories $7,500 = $38,900  → $21,100 left (difference $9,600)
import { itemById } from '../data/equipment.ts';
import type { Line, LayoutId } from './types.ts';

type Preset = Record<string, Line>;
export type Condition = Line['condition'];

const line = (qty: number, included = qty > 0): Line => ({ qty, condition: 'new', included });

export const LAYOUTS: Record<LayoutId, { label: string; plain: string; why: string; lines: Preset }> = {
  selective: {
    label: 'Selective',
    plain: 'Standard',
    why: 'Every pallet within reach',
    lines: {
      'sel-bay': line(50),
      'sel-end': line(10),
      'drive-lane': line(0),
      'cant-tower': line(0),
      deck: line(100),
      kit: line(50),
      'col-guard': line(40),
      'end-guard': line(20),
    },
  },
  density: {
    label: 'High-density',
    plain: 'More spaces',
    why: 'Drive-in lanes; some pallets sit behind others',
    lines: {
      'sel-bay': line(30),
      'sel-end': line(6),
      'drive-lane': line(12),
      'cant-tower': line(0),
      deck: line(60),
      kit: line(30),
      'col-guard': line(40),
      'end-guard': line(12),
    },
  },
};

export const LAYOUT_IDS = Object.keys(LAYOUTS) as LayoutId[];

/** Apply a condition to every line that can be bought that way; items sold new only stay new. */
export const withCondition = (lines: Preset, condition: Condition): Preset =>
  Object.fromEntries(Object.entries(lines).map(([id, l]) => [id, { ...l, condition: condition === 'used' && itemById[id]?.unitCost.used !== null ? 'used' : 'new' }]));

export const presetLines = (layout: LayoutId, condition: Condition): Preset => withCondition(LAYOUTS[layout].lines, condition);

export const cloneLines = (p: Preset): Preset => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, { ...v }]));
