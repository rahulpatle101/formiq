// Deterministic requirement extraction: pulls only facts the user *stated* about their own project.
// A question ("can I buy used?") is not a preference; nothing is inferred or defaulted.
import type { Requirements } from '../state/types.ts';
import { validateRequirementPatch } from '../state/validate.ts';

const n = (s: string) => Number(s.replace(/,/g, ''));

const MANUFACTURERS = ['interlake', 'unarco', 'frazier', 'ridg-u-rak', 'steel king', 'mecalux', 'husky', 'speedrack', 'republic'];

export function extractRequirements(text: string): Partial<Requirements> {
  const t = text.toLowerCase();
  const out: Record<string, unknown> = {};
  let m: RegExpMatchArray | null;

  if ((m = t.match(/(\d[\d,]{2,})\s*(?:sq\.?\s*ft|sqft|square\s*feet|square\s*foot|sf|ft2)\b/))) out.floorAreaSqFt = n(m[1]);

  if ((m = t.match(/clear\s*height\s*(?:is|of|:)?\s*(?:about|around|~)?\s*(\d{1,3})/)) ||
      (m = t.match(/(\d{1,3})\s*(?:ft|feet|foot|'|′)\s*(?:clear|ceilings?|to the (?:sprinklers?|ceiling)|high ceilings?|tall)/)) ||
      (m = t.match(/ceilings?\s*(?:are|is|of)?\s*(?:about|around)?\s*(\d{1,3})\s*(?:ft|feet|'|′)/))) out.clearHeightFt = n(m[1]);

  if ((m = t.match(/(?:budget|spend|afford)[^$\d]{0,20}\$?\s*(\d[\d,.]*)\s*(k|thousand)?/)) ||
      (m = t.match(/\$\s*(\d[\d,.]*)\s*(k|thousand)?\s*(?:budget|max|maximum|to spend)/))) {
    const v = Number(m[1].replace(/,/g, ''));
    out.budgetUsd = m[2] ? v * 1000 : v;
  }

  if ((m = t.match(/\b(\d{2})\s*(?:"|in(?:ch(?:es)?)?)?\s*[x×by]{1,2}\s*(\d{2})\s*(?:"|in(?:ch(?:es)?)?)?\s*(?:pallets?)?/))) {
    const a = Number(m[1]), b = Number(m[2]);
    if (a >= 24 && a <= 72 && b >= 24 && b <= 72) out.palletSize = `${a}×${b} in`;
  }

  if ((m = t.match(/(\d[\d,]*)\s*(?:lb|lbs|pounds)\b/))) out.palletWeightLb = n(m[1]);

  // Not the second half of a pallet size ("48x40 pallets") and not a lane depth ("4 pallets deep").
  if ((m = t.match(/(?<![\d.,]|[x×]\s?|by\s)(\d[\d,]*)\s*(?:pallet\s*positions|positions|pallet\s*spaces|pallets)\b(?!\s*deep)/)))
    out.positionsTarget = n(m[1]);

  if (/\b(?:prefer|only|want|happy with|go with|we(?:'re| are) buying)\s+used\b|\bused (?:is|equipment is|steel is) (?:fine|ok|okay|preferred)/.test(t)) out.condition = 'used';
  else if (/\bnew or used\b|\bused or new\b|\bopen to used\b|\beither new or used\b/.test(t)) out.condition = 'either';
  else if (/\b(?:new only|only new|prefer new|want new|brand new)\b/.test(t)) out.condition = 'new';

  if ((m = text.match(/\b(?:located in|based in|site (?:is )?in|warehouse (?:is )?in)\s+([A-Z][A-Za-z.\- ]{1,30}?(?:,\s*[A-Z]{2})?)(?=[.,;!?]|\s+(?:and|with|but)\b|$)/))) out.location = m[1].trim();

  if ((m = t.match(/\b(?:within|in|by|over the next)\s+(\d{1,2})\s*(weeks?|months?)\b/))) out.timeline = `Within ${m[1]} ${m[2]}`;
  else if ((m = t.match(/\bby\s+(q[1-4](?:\s*\d{4})?|january|february|march|april|may|june|july|august|september|october|november|december)\b/)))
    out.timeline = `By ${m[1].replace(/^q/, 'Q').replace(/^\w/, (c) => c.toUpperCase())}`;

  const brand = MANUFACTURERS.find((b) => t.includes(b));
  if (brand && /\b(?:existing|current|our|we have|already)\b/.test(t)) out.existingManufacturer = brand.replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());

  if (/\b(?:need|want|require)s?\s+(?:it\s+)?install(?:ed|ation)?\b|\binstallation (?:is )?(?:required|needed)\b/.test(t)) out.freightInstall = 'required';
  else if (/\b(?:we(?:'ll| will) install|self[- ]install|no installation|install (?:it )?ourselves)\b/.test(t)) out.freightInstall = 'not required';

  if ((m = t.match(/\b(?:storing|we store|to store|for storing)\s+([a-z][a-z ,&-]{2,60}?)(?=[.;!?]|\s+(?:and need|in a|at|with)\b|$)/))) out.application = m[1].trim().replace(/^\w/, (c) => c.toUpperCase());

  return validateRequirementPatch(out);
}
