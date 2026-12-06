// Pure, deterministic geometry for the illustrative warehouse sketch. One function feeds the 3D scene, the 2D fallback
// plan and the verify checks, so every view draws the same racks. Units are feet; origin is the building's north-west
// corner, x runs east, y runs south (the 3D scene maps y → z).
//
// This is a picture of a trade-off, not a layout design: no clearances, flue spaces, column grids, sprinklers or
// structural rules are modelled. The caption in every view says so.
import { SAMPLE_PROJECT } from '../data/equipment.ts';
import type { Line, RackRef } from '../state/types.ts';

export const BUILDING = { w: SAMPLE_PROJECT.widthFt, d: SAMPLE_PROJECT.depthFt } as const;
export const STAGE_D = 20; // loading & staging strip along the dock wall (south)
export const RACK_LIMIT = BUILDING.d - STAGE_D;
export const BAY = { w: 8, d: 3.5, h: 16, levels: [0, 5.5, 11] } as const; // floor + 2 beam levels
export const LANE = { w: 4.5, d: 17, h: 16, deep: 4, levels: [0, 4, 8, 12] } as const;
export const CANT = { w: 4, d: 8, h: 12 } as const;
export const AISLE = 11;
const PER_RUN = 10, X0 = 6, Y0 = 4, LANES_PER_ROW = 16, CANT_X = 91;

export interface Rack extends RackRef {
  key: string;
  itemId: 'sel-bay' | 'drive-lane' | 'cant-tower';
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  used: boolean;
  /** Runs past the rack zone into staging. */
  over: boolean;
  /** Pallet positions drawn on this rack. */
  pallets: number;
  /** Row label for keyboard selection, e.g. "Row B · bay 4". */
  label: string;
}

export interface Plan {
  racks: Rack[];
  aisles: { y: number; h: number }[];
  positionsDrawn: number;
  overflow: boolean;
}

const ROW = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function planLayout(lines: Record<string, Line>): Plan {
  const q = (id: string) => (lines[id]?.included ? Math.max(0, lines[id].qty) : 0);
  const used = (id: string) => lines[id]?.condition === 'used';
  const racks: Rack[] = [];
  const aisles: Plan['aisles'] = [];

  // Selective: runs of 10 bays, paired back-to-back, then an aisle.
  const bays = Math.min(q('sel-bay'), 160);
  const pitch = BAY.d * 2 + AISLE;
  const pairs = Math.ceil(bays / (PER_RUN * 2));
  for (let i = 0; i < bays; i++) {
    const run = Math.floor(i / PER_RUN), inRun = i % PER_RUN;
    const pair = Math.floor(run / 2), back = run % 2;
    const y = Y0 + pair * pitch + back * BAY.d;
    racks.push({
      kind: 'sel', index: i, key: `sel-${i}`, itemId: 'sel-bay', x: X0 + inRun * BAY.w, y, w: BAY.w, d: BAY.d, h: BAY.h,
      used: used('sel-bay'), over: y + BAY.d > RACK_LIMIT, pallets: 2 * BAY.levels.length, label: `Row ${ROW[run] ?? run + 1} · bay ${inRun + 1}`,
    });
  }
  for (let p = 0; p < pairs; p++) aisles.push({ y: Y0 + p * pitch + BAY.d * 2, h: AISLE });
  let next = Y0 + pairs * pitch;

  // Drive-in: one block of lanes opening onto the aisle south of it.
  const lanes = Math.min(q('drive-lane'), 48);
  for (let i = 0; i < lanes; i++) {
    const row = Math.floor(i / LANES_PER_ROW), col = i % LANES_PER_ROW;
    const y = next + row * (LANE.d + AISLE);
    racks.push({
      kind: 'lane', index: i, key: `lane-${i}`, itemId: 'drive-lane', x: X0 + col * LANE.w, y, w: LANE.w, d: LANE.d, h: LANE.h,
      used: used('drive-lane'), over: y + LANE.d > RACK_LIMIT, pallets: LANE.deep * LANE.levels.length, label: `Drive-in lane ${i + 1}`,
    });
  }
  if (lanes) {
    const rows = Math.ceil(lanes / LANES_PER_ROW);
    for (let r = 0; r < rows; r++) aisles.push({ y: next + r * (LANE.d + AISLE) + LANE.d, h: AISLE });
    next += rows * (LANE.d + AISLE);
  }

  // Cantilever: towers along the east wall.
  const towers = Math.min(q('cant-tower'), 8);
  for (let i = 0; i < towers; i++) {
    const y = Y0 + i * (CANT.d + 1.5);
    racks.push({
      kind: 'cant', index: i, key: `cant-${i}`, itemId: 'cant-tower', x: CANT_X, y, w: CANT.w, d: CANT.d, h: CANT.h,
      used: used('cant-tower'), over: y + CANT.d > RACK_LIMIT, pallets: 0, label: `Cantilever tower ${i + 1}`,
    });
  }

  return {
    racks,
    aisles: aisles.filter((a) => a.y < RACK_LIMIT),
    positionsDrawn: racks.reduce((n, r) => n + r.pallets, 0),
    overflow: racks.some((r) => r.over),
  };
}

export const rackKey = (r: RackRef) => `${r.kind}-${r.index}`;
