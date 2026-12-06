// The structured supplier handoff: what a quote request would deliver to a sales team. Built only after the customer
// asks for a quote and ticks consent. Qualification is never inferred here: it starts "unreviewed" and only a supplier
// decision can change it (tracked separately as lead_qualified). In the public prototype this object is shown to the
// customer as a preview and then discarded; nothing is transmitted.
import type { ProjectState } from '../state/types.ts';
import type { AnalyticsMode } from '../measure/catalog.ts';
import { buildBrief } from '../brief/model.ts';

export interface Contact { name: string; email: string; company: string }

export interface LeadHandoff {
  schema: 'formiq.lead.v1';
  reference: string;
  createdAt: string;
  consent: { shareWithSupplier: true; marketing: false; text: string };
  contact: { name: string | null; email: string; company: string | null };
  requirements: { field: string; label: string; value: string }[];
  equipment: { tag: string; sku: string; name: string; qty: number; condition: 'new' | 'used'; illustrativeCostUsd: number }[];
  budgetUsd: number | null;
  timeline: string | null;
  configuration: { layout: string; pricing: 'new' | 'used'; edited: boolean; positionsInSketch: number; reachableShare: number; illustrativeTotalUsd: number; priceBasis: 'illustrative sample data' };
  outstandingQuestions: { field: string; label: string; why: string }[];
  notes: string | null;
  qualification: { status: 'unreviewed'; supplierDecision: null };
  source: { channel: 'formiq_brief'; mode: AnalyticsMode; assistant: 'simulated' };
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());

/** Returns null unless there is an email address and explicit consent: no consent, no handoff. */
export function buildLeadHandoff(state: ProjectState, contact: Contact, consent: { shared: boolean; text: string }, mode: AnalyticsMode, now = new Date()): LeadHandoff | null {
  if (!consent.shared || !isEmail(contact.email)) return null;
  const b = buildBrief(state);
  const opt = (s: string) => (s.trim() ? s.trim() : null);
  return {
    schema: 'formiq.lead.v1',
    reference: b.reference,
    createdAt: now.toISOString(),
    consent: { shareWithSupplier: true, marketing: false, text: consent.text },
    contact: { name: opt(contact.name), email: contact.email.trim(), company: opt(contact.company) },
    requirements: b.known.map((r) => ({ field: r.key, label: r.label, value: r.value! })),
    equipment: b.lines.map((l) => ({ tag: l.tag, sku: l.item.sku, name: l.item.name, qty: l.qty, condition: l.condition, illustrativeCostUsd: l.ext })),
    budgetUsd: state.requirements.budgetUsd,
    timeline: state.requirements.timeline,
    configuration: { layout: b.layoutTech, pricing: b.condition, edited: b.edited, positionsInSketch: b.totals.positions, reachableShare: +b.totals.selectivity.toFixed(3), illustrativeTotalUsd: b.totals.cost, priceBasis: 'illustrative sample data' },
    outstandingQuestions: b.open.map((r) => ({ field: r.key, label: r.label, why: r.why })),
    notes: opt(state.enquiry.notes),
    qualification: { status: 'unreviewed', supplierDecision: null },
    source: { channel: 'formiq_brief', mode, assistant: 'simulated' },
  };
}
