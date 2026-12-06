// Rod-field fills (art direction: references/ — volume built from dense vertical rods). Each category is a fixed rod
// pitch, so identity follows the entity, never its rank; every chart that uses it also carries labels and a legend.
// Rods are lit from the top and fall off toward the base, so a bar reads as a block of rods rather than a flat fill.
// (File name kept from the earlier ordered-dither version so imports stay stable.)
import type { CategoryId } from '@/data/equipment';

const cache = new Map<string, string>();

/** One rod per `pitch` px: a 1px rod with a vertical light falloff. */
export function rodUrl(pitch: number, color = '#e9e8e3') {
  const key = `${pitch}|${color}`;
  let url = cache.get(key);
  if (!url) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pitch}" height="20" viewBox="0 0 ${pitch} 20" preserveAspectRatio="none" shape-rendering="crispEdges">`
      + `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="0.12" stop-color="${color}" stop-opacity="0.92"/><stop offset="1" stop-color="${color}" stop-opacity="0.28"/></linearGradient></defs>`
      + `<rect x="0" y="0" width="1" height="20" fill="url(#g)"/></svg>`;
    url = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    cache.set(key, url);
  }
  return url;
}

/** Category density as a 0–16 level (kept for callers); mapped to a rod pitch below. */
export const CATEGORY_LEVEL: Record<CategoryId, number> = {
  // Bar order is selective, drive-in, cantilever, decking, accessories: neighbours differ in pitch.
  selective: 16,
  driveIn: 10,
  cantilever: 5,
  decking: 12,
  accessories: 3,
};

const PITCH: Record<number, number> = { 16: 2, 12: 3, 10: 4, 5: 5, 3: 7 };
const pitchFor = (level: number) => PITCH[level] ?? Math.max(2, Math.round(2 + (16 - level) / 2.5));

/** Background style for a rod-filled element. `size` is ignored (rods always span the full height). */
export const ditherStyle = (level: number, _size = 6, color?: string) => ({
  backgroundImage: rodUrl(pitchFor(level), color),
  backgroundSize: `${pitchFor(level)}px 100%`,
  backgroundRepeat: 'repeat-x' as const,
});
