// Boundary validation for anything that writes requirements — the enquiry form, and above all the assistant.
// A real LLM adapter's structured output passes through exactly this gate, so a malformed or overreaching response
// can only ever produce a smaller, well-typed patch.
import type { Requirements, RequirementKey } from './types.ts';

const clean = (v: unknown, max = 80) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max) || null : null;

const num = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? Math.round(v) : null;

const oneOf = <T extends string>(v: unknown, opts: readonly T[]) => (opts.includes(v as T) ? (v as T) : null);

const RULES: { [K in RequirementKey]: (v: unknown) => Requirements[K] } = {
  intent: (v) => oneOf(v, ['buy', 'sell', 'service'] as const),
  floorAreaSqFt: (v) => num(v, 500, 1_000_000),
  clearHeightFt: (v) => num(v, 8, 120),
  location: (v) => clean(v, 60),
  application: (v) => clean(v, 120),
  palletSize: (v) => clean(v, 30),
  palletWeightLb: (v) => num(v, 50, 10_000),
  positionsTarget: (v) => num(v, 1, 100_000),
  condition: (v) => oneOf(v, ['new', 'used', 'either'] as const),
  existingManufacturer: (v) => clean(v, 60),
  budgetUsd: (v) => num(v, 1_000, 50_000_000),
  freightInstall: (v) => oneOf(v, ['required', 'not required', 'unsure'] as const),
  timeline: (v) => clean(v, 60),
};

/**
 * Keeps only known keys with valid values. An explicit `null` is allowed through (the user cleared a field); an
 * invalid value is dropped rather than coerced, so a bad write never overwrites a good one.
 */
export function validateRequirementPatch(patch: unknown): Partial<Requirements> {
  if (!patch || typeof patch !== 'object') return {};
  const out: Partial<Record<RequirementKey, unknown>> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (!(k in RULES)) continue;
    const key = k as RequirementKey;
    if (v === null || v === '') { out[key] = null; continue; }
    const valid = RULES[key](v);
    if (valid !== null) out[key] = valid;
  }
  return out as Partial<Requirements>;
}
