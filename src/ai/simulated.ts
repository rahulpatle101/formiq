// Deterministic simulated assistant. It is labelled as a simulation everywhere it appears.
// Same question + same project state → same answer, numbers computed from the live state at the moment of asking.
import { ITEMS, SAMPLE_PROJECT, itemById } from '../data/equipment.ts';
import { presetLines } from '../state/scenarios.ts';
import { categoryShares, conditionCompare, costPerPosition, missingFields, QUOTE_FIELDS, totals, utilisation } from '../state/derive.ts';
import type { ProjectState, RequirementKey, Requirements } from '../state/types.ts';
import { int, pct, usd } from '../lib/format.ts';
import { extractRequirements } from './extract.ts';
import { COPY } from '../content/copy.ts';
import { AssistantUnavailableError, type AssistantAction, type AssistantResponse, type ConciergeAdapter } from './types.ts';

export const SUGGESTED_QUESTIONS: readonly string[] = COPY.prompts;

type IntentId = 'maximize' | 'compare' | 'used' | 'cost' | 'missing' | 'guardrail';

const INTENTS: { id: IntentId; patterns: RegExp[] }[] = [
  { id: 'guardrail', patterns: [/load (?:rating|capacity|limit)/, /how (?:much|many) (?:weight|lbs?|pounds|kg)/, /\bsafe(?:ly|ty)?\b/, /\bseismic\b/, /\bcertif/, /\b(?:hold|support|carry|take)\b.{0,30}\b(?:\d[\d,]*\s*(?:lb|lbs|pounds|kg|tons?)|weight|load)\b/, /\bhow (?:heavy|much can)\b/, /\boverload/, /\bengineer(?:ing)? (?:approval|sign)/] },
  { id: 'missing', patterns: [/\bmissing\b/, /before (?:i |we )?(?:request|ask|get).{0,12}quot/, /what (?:info|information|details?) (?:do|does|should|would)/, /ready (?:for|to request) (?:a )?quot/, /need to (?:provide|tell|know)/] },
  { id: 'compare', patterns: [/selective.{0,40}drive.?in|drive.?in.{0,40}selective/, /\bdifference between\b/, /\bvs\.?\b|\bversus\b/] },
  { id: 'used', patterns: [/\bused\b/, /second.?hand/, /refurb/, /pre.?owned/, /reduce (?:my |the )?(?:budget|cost)/, /\bcheaper\b/, /save money|lower (?:the )?cost/] },
  { id: 'cost', patterns: [/contribut/, /cost(?:ing)? (?:the )?most/, /most expensive/, /biggest (?:cost|expense|share)/, /cost breakdown|break ?down (?:the )?cost/, /where (?:is|does) (?:the|my) (?:money|budget)/, /driv(?:es|ing) (?:the )?cost/] },
  { id: 'maximize', patterns: [/maximi[sz]e/, /more (?:storage|space|pallets?|positions?)/, /\bdensity\b|\bdenser\b/, /fit more/, /make the most/, /increase (?:storage|capacity)/, /optimi[sz]e (?:storage|space|layout)/] },
];

export function matchIntent(question: string): IntentId | null {
  const q = question.toLowerCase();
  let best: { id: IntentId; score: number } | null = null;
  for (const intent of INTENTS) {
    const score = intent.patterns.filter((p) => p.test(q)).length;
    // Earlier intents win ties: safety questions must never be answered as cost questions.
    if (score > 0 && (!best || score > best.score)) best = { id: intent.id, score };
  }
  return best?.id ?? null;
}


const LABEL = Object.fromEntries(QUOTE_FIELDS.map((f) => [f.key, f.label])) as Record<RequirementKey, string>;

function describePatch(p: Partial<Requirements>): string[] {
  return (Object.keys(p) as RequirementKey[]).map((k) => {
    const v = p[k];
    const shown = k === 'budgetUsd' ? usd(v as number) : k === 'floorAreaSqFt' ? `${int(v as number)} sq ft` : k === 'clearHeightFt' ? `${v} ft` : k === 'palletWeightLb' ? `${int(v as number)} lb` : String(v);
    return `${LABEL[k]}: ${shown}`;
  });
}

const missingAfter = (s: ProjectState, patch: Partial<Requirements>) => missingFields({ ...s.requirements, ...patch });

function compose(id: IntentId | null, s: ProjectState, patch: Partial<Requirements>): Omit<AssistantResponse, 'noted'> {
  const t = totals(s.lines);
  const req = { ...s.requirements, ...patch };

  switch (id) {
    case 'maximize': {
      const d = totals(presetLines('density', s.condition));
      const gain = d.positions - t.positions;
      const already = s.layout === 'density' && !s.edited;
      return {
        kind: 'answer', intent: 'Maximize storage',
        blocks: [
          already
            ? `You're already looking at the high-density sketch: about ${int(t.positions)} pallet spaces drawn for ${usd(t.cost)}.`
            : `Your ${int(req.floorAreaSqFt ?? SAMPLE_PROJECT.floorAreaSqFt)} sq ft sketch currently draws about ${int(t.positions)} pallet spaces for ${usd(t.cost)}, every one directly reachable.`,
          `The high-density sketch keeps 30 selective bays and adds 12 drive-in lanes, four pallets deep: about ${int(d.positions)} spaces drawn (${gain >= 0 ? '+' : ''}${int(already ? 0 : gain)}) for ${usd(d.cost)}. Drive-in removes aisles, so about ${pct(1 - d.selectivity)} of pallets sit behind another — fine for deep stock of a few SKUs, poor for many SKUs.`,
          `These are counts from an illustrative sketch, not a capacity. The bigger lever is often clear height — an extra beam level — but that's for a supplier to check against sprinklers, forklift reach and frame design.`,
        ],
        actions: [
          { type: 'setLayout', layout: 'density' },
          { type: 'focusScene', target: 'density' },
          { type: 'highlight', itemIds: ['sel-bay', 'drive-lane'], reason: 'Layout trade-off' },
          { type: 'compare', itemIds: ['sel-bay', 'drive-lane'] },
          { type: 'flagMissing', fields: ['clearHeightFt', 'application', 'positionsTarget'] },
          { type: 'focus', panel: 'scene' },
        ],
        followUp: 'Do all your pallets need to be directly reachable, or do you keep deep stock of a few SKUs?',
      };
    }

    case 'compare': {
      const sel = itemById['sel-bay'], di = itemById['drive-lane'];
      const selPer = sel.unitCost.new / sel.positionsPerUnit, diPer = di.unitCost.new / di.positionsPerUnit;
      const selArea = sel.footprintSqFt / sel.positionsPerUnit, diArea = di.footprintSqFt / di.positionsPerUnit;
      return {
        kind: 'answer', intent: 'Selective vs drive-in',
        blocks: [
          `Selective racking gives every pallet its own face on an aisle: any load, any time, with standard forklifts. Drive-in stacks pallets several deep on rails, and the forklift drives into the lane — dense, but last-in, first-out per lane.`,
          `In this sample data, selective steel is about ${usd(selPer)} per position and needs about ${selArea.toFixed(1)} sq ft of floor per pallet. Drive-in is about ${usd(diPer)} per position but needs only about ${diArea.toFixed(1)} sq ft — ${pct(1 - diArea / selArea)} less floor.`,
          `Rule of thumb: many SKUs with few pallets each → selective. Few SKUs with many pallets each (and tolerance for LIFO) → drive-in. Drive-in also asks more of forklift operators; a supplier should confirm truck fit.`,
        ],
        actions: [
          ...(s.layout === 'density' ? [] : [{ type: 'setLayout', layout: 'density' } as AssistantAction]),
          { type: 'focusScene', target: 'both' },
          { type: 'compare', itemIds: ['sel-bay', 'drive-lane'] },
          { type: 'highlight', itemIds: ['sel-bay', 'drive-lane'], reason: 'Compared' },
          { type: 'flagMissing', fields: ['application'] },
          { type: 'focus', panel: 'compare' },
        ],
        followUp: 'Roughly how many SKUs do you store, and how many pallets of your busiest one?',
      };
    }

    case 'used': {
      const cmp = conditionCompare(s.lines);
      const saving = cmp.new.cost - cmp.used.cost;
      const left = req.budgetUsd !== null ? req.budgetUsd - cmp.used.cost : null;
      if (s.condition === 'used') {
        return {
          kind: 'answer', intent: 'Used equipment',
          blocks: [`You're already looking at used pricing: ${usd(cmp.used.cost)} against ${usd(cmp.new.cost)} new. Anchors and post guards stay new.`, `Before committing, a supplier should inspect used steel and confirm it matches any racking you already own.`],
          actions: [{ type: 'flagMissing', fields: ['existingManufacturer', 'palletWeightLb'] }, { type: 'focus', panel: 'charts' }],
        };
      }
      return {
        kind: 'answer', intent: 'Used equipment',
        blocks: [
          `In this illustrative estimate, used racks, decks and end guards bring the total from ${usd(cmp.new.cost)} to ${usd(cmp.used.cost)} — ${usd(saving)} less${left !== null ? `, leaving ${usd(left)} of your budget` : ''}. Same layout: only price and finish change. Anchors and post guards stay new.`,
          `Used steel needs care: inspect uprights for dents and twisting, beams for weld cracks, and check connectors match — beams and frames from different manufacturers often don't fit. Capacity labels on used parts can't be assumed; the supplier confirms them for your configuration.`,
          `Used stock changes week to week, so a quote confirms what's actually available.`,
        ],
        actions: [
          { type: 'setCondition', condition: 'used' },
          { type: 'focusScene', target: 'overview' },
          { type: 'highlight', itemIds: ITEMS.filter((i) => i.unitCost.used !== null && s.lines[i.id]?.included && s.lines[i.id].qty > 0).map((i) => i.id), reason: 'Priced used' },
          { type: 'flagMissing', fields: ['existingManufacturer', 'condition', 'palletWeightLb'] },
          { type: 'focus', panel: 'charts' },
        ],
        followUp: 'Do you already have racking on site? If so, which manufacturer?',
      };
    }

    case 'cost': {
      const shares = categoryShares(t).filter((c) => c.value > 0);
      const [a, b] = shares;
      const u = utilisation(t.cost, req.budgetUsd);
      const cpp = costPerPosition(t.cost, t.positions);
      const top = shares.slice(0, 2).map((c) => c.id);
      return {
        kind: 'answer', intent: 'Cost contributors',
        blocks: [
          a && b ? `${a.label} leads at ${usd(a.value)} (${pct(a.share)} of ${usd(t.cost)}), followed by ${b.label.toLowerCase()} at ${usd(b.value)} (${pct(b.share)}).` : `The estimate is ${usd(t.cost)}.`,
          `That's ${u === null ? 'against no stated budget' : `${pct(u)} of your ${usd(req.budgetUsd!)} budget`}${cpp ? `, or about ${usd(cpp)} per pallet position` : ''}.`,
          top.includes('decking') ? `Decking is a large line because every beam level needs a pair of panels. Some full-pallet layouts use pallet supports instead — whether that works depends on your loads and local fire code, so it's a supplier question.` : `Freight, installation and permits are excluded and can be significant — they belong in the quote request.`,
        ],
        actions: [
          { type: 'highlight', itemIds: ITEMS.filter((i) => top.includes(i.category) && s.lines[i.id]?.included).map((i) => i.id), reason: 'Largest cost share' },
          { type: 'focus', panel: 'charts' },
        ],
        followUp: 'Are you storing full pallets only, or cartons and loose items too?',
      };
    }

    case 'missing': {
      const miss = missingAfter(s, patch);
      const known = QUOTE_FIELDS.length - miss.length;
      return {
        kind: 'answer', intent: 'Quote readiness',
        blocks: miss.length
          ? [
              `Your brief has ${known} of ${QUOTE_FIELDS.length} details. A supplier will need these before quoting:`,
              miss.slice(0, 6).map((f) => `${f.label} — ${f.why.toLowerCase()}`).join('\n'),
              `I've drafted the enquiry with everything known so far. Unknown fields stay marked unknown — nothing is guessed.`,
            ]
          : [`Every field in the brief is filled. Review the draft enquiry — a supplier will still verify layout, capacity and site conditions.`],
        actions: [
          { type: 'flagMissing', fields: miss.map((f) => f.key) },
          { type: 'openEnquiry' },
        ],
        followUp: miss[0] ? `Shall we start with ${miss[0].label.toLowerCase()}?` : undefined,
      };
    }

    case 'guardrail':
      return {
        kind: 'guardrail', intent: 'Needs a specialist',
        blocks: [
          `I can't give load ratings or confirm that any configuration is safe. That depends on the exact beams, frames, connectors, floor slab and local codes, and must come from the manufacturer or a qualified engineer.`,
          `What I can do is make sure your enquiry carries the facts they'll need.`,
        ],
        actions: [
          { type: 'flagMissing', fields: ['palletWeightLb', 'palletSize', 'clearHeightFt', 'location'] },
          { type: 'focus', panel: 'enquiry' },
        ],
        followUp: 'What is the heaviest pallet you expect to store?',
      };

    default:
      return {
        kind: 'fallback', intent: 'Outside demo scope',
        blocks: [`That's outside what this simulated assistant covers. It can talk through storage density, selective vs drive-in, used equipment, cost drivers and quote readiness.`],
        actions: [],
        suggestions: SUGGESTED_QUESTIONS.slice(0, 3),
      };
  }
}

export function respondSync(question: string, snapshot: ProjectState): AssistantResponse {
  const patch = extractRequirements(question);
  const noted = describePatch(patch);
  const id = matchIntent(question);
  const pre: AssistantAction[] = noted.length ? [{ type: 'patchRequirements', patch }] : [];

  // A message that only states facts is an answer, not a fallback.
  if (!id && noted.length) {
    const miss = missingAfter(snapshot, patch);
    return {
      kind: 'answer', intent: 'Brief updated', noted,
      blocks: [COPY.assistant.noted(QUOTE_FIELDS.length - miss.length, QUOTE_FIELDS.length)],
      actions: [...pre, { type: 'focus', panel: 'overview' }],
      followUp: miss[0] ? COPY.assistant.next(miss[0].label, miss[0].why) : undefined,
    };
  }
  const r = compose(id, snapshot, patch);
  return { ...r, noted: noted.length ? noted : undefined, actions: [...pre, ...r.actions] };
}

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((res, rej) => {
    const t = setTimeout(res, ms);
    signal.addEventListener('abort', () => { clearTimeout(t); rej(new DOMException('Aborted', 'AbortError')); }, { once: true });
  });

export function createSimulatedAdapter(opts: { latencyMs?: number; failNext?: () => boolean } = {}): ConciergeAdapter {
  return {
    label: 'Simulated assistant',
    live: false,
    async respond({ question, snapshot }, signal) {
      // Latency scales a little with the question so "thinking" isn't a fixed metronome.
      await wait((opts.latencyMs ?? 900) + Math.min(question.length * 6, 500), signal);
      if (opts.failNext?.()) throw new AssistantUnavailableError('Simulated outage');
      return respondSync(question, snapshot);
    },
  };
}

