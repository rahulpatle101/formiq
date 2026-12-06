// The guided intake: three questions, asked one at a time, each answerable with a tap and each allowing "not sure".
// Answers become ordinary requirement fields (so the brief, readiness and enquiry all see them) plus a recommendation
// of which illustrative layout fits — never a capacity or engineering claim.
import type { LayoutId, Requirements } from '../state/types.ts';

export type IntakeId = 'store' | 'access' | 'condition';

export interface IntakeOption { id: string; label: string }
export interface IntakeQuestion { id: IntakeId; question: string; why: string; options: IntakeOption[] }

export const INTAKE: IntakeQuestion[] = [
  {
    id: 'store',
    question: 'What will you be storing?',
    why: 'Rough is fine. It decides which kind of racking makes sense.',
    options: [
      { id: 'mixed', label: 'Many different products' },
      { id: 'bulk', label: 'A few products, in bulk' },
      { id: 'unsure', label: 'Not sure yet' },
    ],
  },
  {
    id: 'access',
    question: 'Does every pallet need to be reachable directly?',
    why: 'Reaching every pallet costs floor space. Letting some sit behind others fits more in.',
    options: [
      { id: 'all', label: 'Yes, every pallet' },
      { id: 'some', label: 'Some can sit behind others' },
      { id: 'unsure', label: 'Not sure' },
    ],
  },
  {
    id: 'condition',
    question: 'New or used equipment?',
    why: 'Used steel can cost less. A supplier confirms its condition and fit.',
    options: [
      { id: 'new', label: 'New' },
      { id: 'used', label: 'Used, if it saves money' },
      { id: 'either', label: 'Open to either' },
    ],
  },
];

export type IntakeAnswers = Partial<Record<IntakeId, string>>;

const STORE: Record<string, string> = { mixed: 'Pallets of many different products', bulk: 'Pallets of a few products in bulk' };
const ACCESS: Record<string, string> = { all: 'every pallet reachable', some: 'some pallets can sit behind others' };

/** The requirement patch implied by the answers so far. "Not sure" leaves a field unknown (null), never guessed. */
export function intakePatch(a: IntakeAnswers): Partial<Requirements> {
  const parts = [a.store && STORE[a.store], a.access && ACCESS[a.access]].filter(Boolean) as string[];
  const patch: Partial<Requirements> = {};
  if (a.store || a.access) patch.application = parts.length ? parts.join('; ') : null;
  if (a.condition) patch.condition = a.condition === 'new' || a.condition === 'used' || a.condition === 'either' ? a.condition : null;
  return patch;
}

/** Which illustrative layout matches what the customer said, if anything does. */
export function fitFor(a: IntakeAnswers): LayoutId | null {
  if (a.access === 'all') return 'selective';
  if (a.access === 'some') return 'density';
  if (a.store === 'bulk') return 'density';
  if (a.store === 'mixed') return 'selective';
  return null;
}

/** "Explore an example": Maria's answers, clearly an example. */
export const EXAMPLE_ANSWERS: IntakeAnswers = { store: 'mixed', access: 'all', condition: 'either' };
export const EXAMPLE_FACTS: Partial<Requirements> = { clearHeightFt: 24, palletSize: '48×40 in', location: 'Columbus, OH' };
