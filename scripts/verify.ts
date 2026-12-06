// Pure-function checks for RACK: data consistency, derivations, reducer invariants, intent routing, extraction and the
// assistant action gate. Run: npm run verify  (Node ≥ 23 strips types natively)
import { ITEMS, SAMPLE_PROJECT, itemById } from '../src/data/equipment.ts';
import { LAYOUTS, LAYOUT_IDS, presetLines } from '../src/state/scenarios.ts';
import { totals, categoryShares, conditionCompare, missingFields, QUOTE_FIELDS, rackZoneSqFt } from '../src/state/derive.ts';
import { planLayout } from '../src/scene/layout.ts';
import { initialState, reducer } from '../src/state/reducer.ts';
import { validateRequirementPatch } from '../src/state/validate.ts';
import { extractRequirements } from '../src/ai/extract.ts';
import { matchIntent, respondSync, SUGGESTED_QUESTIONS } from '../src/ai/simulated.ts';
import { toSteps } from '../src/ai/apply.ts';
import { INTAKE, fitFor, intakePatch } from '../src/journey/intake.ts';
import { stageFor } from '../src/journey/stages.ts';
import { buffer, configureAnalytics, resetAnalyticsSession, sanitize, track, remoteAdapter, type AnalyticsAdapter } from '../src/measure/record.ts';
import { EVENT_DEFS, MILESTONES, type AnalyticsEvent } from '../src/measure/catalog.ts';
import { buildBrief } from '../src/brief/model.ts';
import { buildLeadHandoff, isEmail } from '../src/lead/handoff.ts';

let fails = 0;
const check = (name: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) fails++;
};

// ── Data ────────────────────────────────────────────────────────────────────────────────────────────────────────────
check('item ids unique', new Set(ITEMS.map((i) => i.id)).size === ITEMS.length);
check('used price below new where offered', ITEMS.every((i) => i.unitCost.used === null || i.unitCost.used < i.unitCost.new));
check('no load ratings in catalogue', ITEMS.every((i) => !/\b(lb|lbs|kg|capacity)\b/i.test(i.spec)));
check('linked parents exist', ITEMS.every((i) => !i.perParent || itemById[i.perParent.itemId]));
check('every layout lists every item', LAYOUT_IDS.every((s) => ITEMS.every((i) => LAYOUTS[s].lines[i.id])));
check('layout linked lines follow ratio', LAYOUT_IDS.every((s) => ITEMS.every((i) => !i.perParent || LAYOUTS[s].lines[i.id].qty === LAYOUTS[s].lines[i.perParent.itemId].qty * i.perParent.ratio)));

// ── Derivations ─────────────────────────────────────────────────────────────────────────────────────────────────────
const base = totals(presetLines('selective', 'new')), used = totals(presetLines('selective', 'used'));
const dens = totals(presetLines('density', 'new')), densUsed = totals(presetLines('density', 'used'));
const cat = (t: typeof base) => ({ racks: t.byCategory.selective + t.byCategory.driveIn + t.byCategory.cantilever, deck: t.byCategory.decking, acc: t.byCategory.accessories });
const zone = rackZoneSqFt(initialState().requirements);
check('research anchor: selective new = 32,000 + 8,500 + 8,000 = $48,500', base.cost === 48_500 && JSON.stringify(cat(base)) === JSON.stringify({ racks: 32_000, deck: 8_500, acc: 8_000 }), JSON.stringify(cat(base)));
check('research anchor: selective used = 24,000 + 7,400 + 7,500 = $38,900', used.cost === 38_900 && JSON.stringify(cat(used)) === JSON.stringify({ racks: 24_000, deck: 7_400, acc: 7_500 }), JSON.stringify(cat(used)));
check('research anchor: budget left $11,500 / $21,100, difference $9,600', SAMPLE_PROJECT.budgetUsd - base.cost === 11_500 && SAMPLE_PROJECT.budgetUsd - used.cost === 21_100 && base.cost - used.cost === 9_600);
check('condition never changes geometry', base.positions === used.positions && dens.positions === densUsed.positions && base.footprint === used.footprint);
check('selective positions drawn', base.positions === 300, String(base.positions));
check('density adds positions', dens.positions > base.positions, `${dens.positions} vs ${base.positions}`);
check('density lowers selectivity', dens.selectivity < base.selectivity);
check('density within budget', dens.cost <= SAMPLE_PROJECT.budgetUsd, String(dens.cost));
check('all presets fit rack zone', [base, dens].every((t) => t.footprint <= zone), `zone ${zone}`);
check('conditionCompare matches presets', (() => { const c = conditionCompare(presetLines('selective', 'new')); return c.new.cost === 48_500 && c.used.cost === 38_900; })());

// ── Scene geometry ──────────────────────────────────────────────────────────────────────────────────────────────────
for (const id of LAYOUT_IDS) {
  const lines = presetLines(id, 'new'), plan = planLayout(lines);
  check(`scene ${id}: pallets drawn equal derived positions`, plan.positionsDrawn === totals(lines).positions, `${plan.positionsDrawn} vs ${totals(lines).positions}`);
  check(`scene ${id}: fits the rack zone`, !plan.overflow);
  check(`scene ${id}: racks stay inside the building`, plan.racks.every((r) => r.x >= 0 && r.x + r.w <= 100 && r.y >= 0 && r.y + r.d <= 100));
  check(`scene ${id}: no two racks overlap`, plan.racks.every((a, i) => plan.racks.every((b, j) => j <= i || a.x + a.w <= b.x + 1e-6 || b.x + b.w <= a.x + 1e-6 || a.y + a.d <= b.y + 1e-6 || b.y + b.d <= a.y + 1e-6)));
}
check('scene: used changes finish, not geometry', JSON.stringify(planLayout(presetLines('selective', 'used')).racks.map((r) => [r.x, r.y])) === JSON.stringify(planLayout(presetLines('selective', 'new')).racks.map((r) => [r.x, r.y])) && planLayout(presetLines('selective', 'used')).racks.every((r) => r.used));
check('scene: oversized shortlist is flagged, not hidden', planLayout({ ...presetLines('selective', 'new'), 'sel-bay': { qty: 120, condition: 'new', included: true } }).overflow);
check('category sum equals total', Math.abs(Object.values(base.byCategory).reduce((a, b) => a + b, 0) - base.cost) < 1e-6);
check('shares sorted and sum to 1', (() => { const s = categoryShares(base); return s.every((c, i) => i === 0 || s[i - 1].value >= c.value) && Math.abs(s.reduce((a, c) => a + c.share, 0) - 1) < 1e-9; })());

// ── Reducer ─────────────────────────────────────────────────────────────────────────────────────────────────────────
let st = initialState();
check('initial unknowns are null', st.requirements.clearHeightFt === null && st.requirements.palletWeightLb === null);
check('initial missing count', missingFields(st.requirements).length === QUOTE_FIELDS.length - 3, String(missingFields(st.requirements).length));
st = reducer(st, { type: 'setQty', itemId: 'sel-bay', qty: 50 });
check('linked decks follow bays', st.lines.deck.qty === 100 && st.lines.kit.qty === 50, `${st.lines.deck.qty}/${st.lines.kit.qty}`);
st = reducer(st, { type: 'setQty', itemId: 'sel-bay', qty: 55 });
check('linked decks follow bays (up)', st.lines.deck.qty === 110, String(st.lines.deck.qty));
st = reducer(st, { type: 'setQty', itemId: 'deck', qty: 90 });
st = reducer(st, { type: 'setQty', itemId: 'sel-bay', qty: 40 });
check('diverged linked line stays put', st.lines.deck.qty === 90 && st.lines.kit.qty === 40);
check('qty clamped', reducer(st, { type: 'setQty', itemId: 'sel-bay', qty: 1e9 }).lines['sel-bay'].qty === 999 && reducer(st, { type: 'setQty', itemId: 'sel-bay', qty: -4 }).lines['sel-bay'].qty === 0);
check('NaN qty ignored', reducer(st, { type: 'setQty', itemId: 'sel-bay', qty: NaN }) === st);
check('qty 0 excludes line', reducer(st, { type: 'setQty', itemId: 'sel-bay', qty: 0 }).lines['sel-bay'].included === false);
check('used refused when not offered', reducer(st, { type: 'setCondition', itemId: 'kit', condition: 'used' }) === st);
check('editing marks lines as edited', st.edited === true);
check('reset restores sample', reducer(st, { type: 'reset' }).lines['sel-bay'].qty === 50);
{
  let s2 = reducer(initialState(), { type: 'setLayout', layout: 'density' });
  check('setLayout loads preset at current condition', s2.layout === 'density' && s2.lines['drive-lane'].qty === 12 && !s2.edited);
  s2 = reducer(s2, { type: 'setPresetCondition', condition: 'used' });
  check('preset condition: used where offered, anchors stay new', s2.lines['sel-bay'].condition === 'used' && s2.lines.kit.condition === 'new' && s2.condition === 'used');
  s2 = reducer(s2, { type: 'setLayout', layout: 'selective' });
  check('layout switch keeps condition', s2.lines['sel-bay'].condition === 'used' && totals(s2.lines).cost === 38_900);
  check('setLayout rejects unknown layout', reducer(s2, { type: 'setLayout', layout: 'mars' as never }) === s2);
}

// ── Validation ──────────────────────────────────────────────────────────────────────────────────────────────────────
const v = validateRequirementPatch({ clearHeightFt: 9999, budgetUsd: 'lots', location: '<script>x</script> NJ', hacked: 1, condition: 'maybe', palletWeightLb: 2500 });
check('validation drops out-of-range / bad types / unknown keys', !('clearHeightFt' in v) && !('budgetUsd' in v) && !('hacked' in v) && !('condition' in v));
check('validation strips markup', v.location === 'scriptx/script NJ', String(v.location));
check('validation keeps valid values', v.palletWeightLb === 2500);
check('explicit null clears', validateRequirementPatch({ timeline: null }).timeline === null);

// ── Extraction ──────────────────────────────────────────────────────────────────────────────────────────────────────
const ex = extractRequirements('Our warehouse is in Columbus, OH. 24 ft clear, 48x40 pallets up to 2,200 lbs, budget of $45k, need it installed within 8 weeks.');
check('extracts location', ex.location === 'Columbus, OH', String(ex.location));
check('extracts clear height', ex.clearHeightFt === 24, String(ex.clearHeightFt));
check('extracts pallet size', ex.palletSize === '48×40 in', String(ex.palletSize));
check('extracts pallet weight', ex.palletWeightLb === 2200, String(ex.palletWeightLb));
check('extracts budget k', ex.budgetUsd === 45_000, String(ex.budgetUsd));
check('extracts install + timeline', ex.freightInstall === 'required' && ex.timeline === 'Within 8 weeks', `${ex.freightInstall} / ${ex.timeline}`);
check('pallet size is not a position count', extractRequirements('We use 48x40 pallets and 48 by 40 pallets').positionsTarget === undefined);
check('position count still extracted', extractRequirements('We need about 600 pallet positions').positionsTarget === 600);
check('lane depth is not a position count', extractRequirements('lanes 4 pallets deep').positionsTarget === undefined);
check('question about used is not a preference', extractRequirements('Can I reduce my budget by buying used equipment?').condition === undefined);
check('stated preference is captured', extractRequirements("We'd prefer used to keep costs down").condition === 'used');
check('suggested questions extract nothing', SUGGESTED_QUESTIONS.every((q) => Object.keys(extractRequirements(q)).length === 0));

// ── Intents ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const expected = ['maximize', 'compare', 'used', 'cost', 'missing'];
SUGGESTED_QUESTIONS.forEach((q, i) => check(`intent: ${expected[i]}`, matchIntent(q) === expected[i], String(matchIntent(q))));
check('guardrail beats cost', matchIntent('What load capacity do these beams have and what do they cost?') === 'guardrail');
check('guardrail: is it safe', matchIntent('Is it safe to stack 3 high?') === 'guardrail');
['Will these beams hold 3000 lbs safely?', 'Can the frames support 2,500 lb pallets?', 'How heavy can each level be?', 'Can I use used racks without a safety inspection?'].forEach((q) => check(`guardrail: ${q}`, matchIntent(q) === 'guardrail', String(matchIntent(q))));
check('cost question is not a guardrail', matchIntent('Which equipment categories are contributing most to my estimated costs?') === 'cost');
check('unrelated → fallback', respondSync('What is the weather in Boston?', initialState()).kind === 'fallback');
check('facts-only → answer, not fallback', respondSync('We have 26 ft clear height.', initialState()).kind === 'answer');
check('deterministic', JSON.stringify(respondSync(SUGGESTED_QUESTIONS[3], initialState())) === JSON.stringify(respondSync(SUGGESTED_QUESTIONS[3], initialState())));
check('every supported intent changes the UI', SUGGESTED_QUESTIONS.every((q) => toSteps(respondSync(q, initialState()).actions).some((s) => s.action || s.openEnquiry)));
check('answers never state a load rating', SUGGESTED_QUESTIONS.every((q) => !/\d[\d,]*\s*(lb|lbs|kg)\b/i.test(respondSync(q, initialState()).blocks.join(' '))));
check('cost answer matches derive', respondSync(SUGGESTED_QUESTIONS[3], initialState()).blocks[0].includes('$32,000'));
check('used answer cites research figures', (() => { const b = respondSync(SUGGESTED_QUESTIONS[2], initialState()).blocks[0]; return b.includes('$48,500') && b.includes('$38,900') && b.includes('$9,600') && b.includes('$21,100'); })());
check('maximize answer frames counts as a sketch, not capacity', respondSync(SUGGESTED_QUESTIONS[0], initialState()).blocks.join(' ').includes('not a capacity'));

// ── Action gate ─────────────────────────────────────────────────────────────────────────────────────────────────────
const gated = toSteps([{ type: 'eval', code: 'x' }, { type: 'highlight', itemIds: ['nope', 'sel-bay'], reason: 'r' }, { type: 'setLayout', layout: 'mars' }, { type: 'focusScene', target: 'roof' }, { type: 'flagMissing', fields: ['clearHeightFt', 'password'] }, { type: 'patchRequirements', patch: { budgetUsd: -5 } }]);
check('gate drops unknown actions and ids', gated.length === 2 && gated[0].action?.type === 'highlight' && (gated[0].action as { itemIds: string[] }).itemIds.length === 1, JSON.stringify(gated.map((g) => g.action?.type)));
check('gate tolerates garbage', toSteps('nonsense').length === 0 && toSteps(null).length === 0);

// ── Journey ─────────────────────────────────────────────────────────────────────────────────────────────────────────
{
  const run = (actions: Parameters<typeof reducer>[1][], from = initialState()) => actions.reduce(reducer, from);
  const s0 = initialState();
  check('journey starts at arrival', s0.journey.stage === 'arrival' && s0.history.length === 0);
  check('customer cannot skip ahead', run([{ type: 'goStage', stage: 'refine' }]).journey.stage === 'arrival');
  check('customer can go one step forward', run([{ type: 'goStage', stage: 'intake' }]).journey.stage === 'intake');
  const back = run([{ type: 'goStage', stage: 'intake' }, { type: 'goStage', stage: 'arrival' }]);
  check('going back keeps how far they reached', back.journey.stage === 'arrival' && back.journey.reached === 'intake');
  check('assistant never moves backwards', run([{ type: 'goStage', stage: 'refine', source: 'ai' }, { type: 'goStage', stage: 'intake', source: 'ai' }]).journey.stage === 'refine');
  const answered = run([{ type: 'goStage', stage: 'intake' }, { type: 'answerIntake', id: 'store', option: 'bulk' }, { type: 'answerIntake', id: 'access', option: 'some' }, { type: 'answerIntake', id: 'condition', option: 'used' }]);
  check('three answers land on Understanding', answered.journey.stage === 'understanding', answered.journey.stage);
  check('answers become requirement fields', answered.requirements.application?.includes('bulk') === true && answered.requirements.condition === 'used', String(answered.requirements.application));
  check('used answer prices with used steel, geometry unchanged', answered.condition === 'used' && totals(answered.lines).positions === base.positions);
  check('unknown answer stays unknown', intakePatch({ store: 'unsure', access: 'unsure' }).application === null && fitFor({ store: 'unsure', access: 'unsure' }) === null);
  check('invalid intake option ignored', run([{ type: 'answerIntake', id: 'store', option: 'rockets' }], s0) === s0);
  const disc = run([{ type: 'goStage', stage: 'discovery', source: 'ai' }], answered);
  check('discovery shows the layout that fits', disc.layout === 'density' && totals(disc.lines).positions === dens.positions);
  const ex = run([{ type: 'loadExample' }]);
  check('example jumps to discovery with answers', ex.journey.stage === 'discovery' && ex.journey.example && ex.intake.step === INTAKE.length && ex.requirements.clearHeightFt === 24);
  check('skip intake goes to understanding, fields unknown', (() => { const k = run([{ type: 'goStage', stage: 'intake' }, { type: 'skipIntake' }]); return k.journey.stage === 'understanding' && k.requirements.application === s0.requirements.application; })());
  const edits = run([{ type: 'setLayout', layout: 'density' }, { type: 'setPresetCondition', condition: 'used' }]);
  check('changes recorded for undo', edits.history.length === 2, String(edits.history.length));
  const undone = run([{ type: 'undo' }], edits);
  check('undo restores previous price, keeps layout', undone.condition === 'new' && undone.layout === 'density' && undone.history.length === 1 && undone.lastChange?.summary.startsWith('Undid') === true);
  check('undo twice returns to the start', JSON.stringify(run([{ type: 'undo' }], undone).lines) === JSON.stringify(s0.lines));
  check('undo with no history is a no-op', run([{ type: 'undo' }], s0) === s0);
  check('every suggested question lands on a later scene from arrival', SUGGESTED_QUESTIONS.every((q) => stageFor(toSteps(respondSync(q, s0).actions), 'arrival') !== null));
  check('stage navigation is not undoable', run([{ type: 'goStage', stage: 'intake' }]).history.length === 0);
  check('assistant answers move the journey forward', stageFor([{ action: { type: 'setCondition' } }], 'arrival') === 'refine' && stageFor([{ action: { type: 'compare' } }, { focus: 'scene' }], 'arrival') === 'discovery' && stageFor([{ openEnquiry: true }], 'refine') === 'brief' && stageFor([{ action: { type: 'setLayout' } }], 'brief') === null);
}

// ── Project brief, supplier handoff, analytics ──────────────────────────────────────────────────────────────────────
{
  const st = initialState();
  const b = buildBrief(st);
  check('brief: total equals sum of schedule lines', Math.abs(b.lines.reduce((a, l) => a + l.ext, 0) - b.totals.cost) < 1e-6 && b.totals.cost === 48_500);
  check('brief: known + open covers every quote field once', b.known.length + b.open.length === QUOTE_FIELDS.length && new Set([...b.known, ...b.open].map((r) => r.key)).size === QUOTE_FIELDS.length);
  check('brief: unknowns stay open (no guessed values)', b.open.every((r) => r.value === null) && b.open.some((r) => r.key === 'palletWeightLb'));
  check('brief: four scenarios, exactly one current, matching presets', b.scenarios.length === 4 && b.scenarios.filter((x) => x.current).length === 1 && b.scenarios.find((x) => x.id === 'selective_used')!.cost === 38_900);
  const edited = reducer(st, { type: 'setQty', itemId: 'sel-bay', qty: 40 });
  const be = buildBrief(edited);
  check('brief: edited plan adds its own current row', be.scenarios.length === 5 && be.scenarios.filter((x) => x.current).length === 1 && be.scenarios.at(-1)!.edited === true && be.scenarios.at(-1)!.cost === be.totals.cost);
  check('brief: schedule tags unique', new Set(b.lines.map((l) => l.tag)).size === b.lines.length);
  check('brief: breakdown shares sum to 1', Math.abs(b.breakdown.reduce((a, c) => a + c.share, 0) - 1) < 1e-9);

  const contact = { name: 'Sam', email: 'sam@example.com', company: '' };
  check('handoff: no consent → nothing built', buildLeadHandoff(st, contact, { shared: false, text: 'x' }, 'customer') === null);
  check('handoff: no valid email → nothing built', buildLeadHandoff(st, { ...contact, email: 'sam' }, { shared: true, text: 'x' }, 'customer') === null && !isEmail('a@b') && isEmail('a@b.co'));
  const h = buildLeadHandoff(st, contact, { shared: true, text: 'consent text' }, 'customer')!;
  check('handoff: never pre-qualified, never opted into marketing', h.qualification.status === 'unreviewed' && h.qualification.supplierDecision === null && h.consent.marketing === false);
  check('handoff: carries requirements, equipment, open questions, budget', h.requirements.length === b.known.length && h.equipment.length === b.lines.length && h.outstandingQuestions.length === b.open.length && h.budgetUsd === 60_000 && h.configuration.priceBasis === 'illustrative sample data');
  check('handoff: empty optional contact fields become null', h.contact.company === null && h.contact.name === 'Sam');

  // Analytics
  const got: Record<string, AnalyticsEvent[]> = { remote: [], all: [] };
  const all: AnalyticsAdapter = { id: 'all', accepts: ['customer', 'internal', 'demo'], send: (e) => got.all.push(e) };
  const remote = remoteAdapter((e) => got.remote.push(e));
  const warn = console.warn; console.warn = () => {};
  configureAnalytics({ mode: 'demo', adapters: [all, remote] });
  resetAnalyticsSession();
  track('brief_generated', { known: 3, open: 10, lines: 6 });
  check('analytics: demo playback never reaches a customer destination', got.remote.length === 0 && got.all.length === 1 && got.all[0].mode === 'demo');
  configureAnalytics({ mode: 'internal', adapters: [all, remote] });
  track('experience_feedback', { clarity: 'not_yet' });
  check('analytics: internal testing never reaches a customer destination', got.remote.length === 0);
  configureAnalytics({ mode: 'customer', adapters: [all, remote] });
  resetAnalyticsSession();
  track('conversation_started', { method: 'typed' });
  track('conversation_started', { method: 'guided' });
  check('analytics: customer events reach the remote adapter; milestones deduplicated', got.remote.length === 1 && got.remote[0].props && (got.remote[0].props as { method: string }).method === 'typed');
  track('brief_downloaded', { method: 'print_dialog' }); track('brief_downloaded', { method: 'print_dialog' });
  check('analytics: repeatable actions are not deduplicated', got.remote.filter((e) => e.name === 'brief_downloaded').length === 2);
  const evil = track('email_brief_requested', { delivery: 'simulated', email: 'sam@example.com', note: 'Hello there' } as never)!;
  check('analytics: free text / emails stripped by the allow-list', !('email' in evil.props) && !('note' in evil.props) && (evil.props as { delivery: string }).delivery === 'simulated');
  check('analytics: sanitize keeps only enums, counts and flags', JSON.stringify(sanitize({ a: 'ok_token', b: 3, c: true, d: 'Two words', e: 'x@y.z', f: NaN, g: { x: 1 } }).clean) === JSON.stringify({ a: 'ok_token', b: 3, c: true }));
  check('analytics: envelope has session, timestamp, stage, elapsed, scenario, mode', ['session', 'ts', 'stage', 'elapsedMs', 'scenario', 'mode', 'assistant'].every((k) => k in buffer[0]));
  check('analytics: every event has a trigger + success definition', Object.values(EVENT_DEFS).every((d) => d.trigger && d.success) && Object.keys(EVENT_DEFS).length === 19);
  check('analytics: arrival events are browser-side milestones (asset failures repeat)', ['arrival_started', 'arrival_completed', 'arrival_skipped', 'hero_interactive'].every((n) => MILESTONES.has(n as never) && EVENT_DEFS[n as keyof typeof EVENT_DEFS].emittedBy === 'browser') && !MILESTONES.has('asset_load_failed'));
  check('analytics: delivery/submission/qualification are not browser events', EVENT_DEFS.email_brief_sent.emittedBy === 'server' && EVENT_DEFS.quote_request_submitted.emittedBy === 'server' && EVENT_DEFS.lead_qualified.emittedBy === 'supplier' && MILESTONES.has('lead_qualified'));
  console.warn = warn;
  configureAnalytics({ mode: 'internal', adapters: [] });
}

console.log(`\n${fails ? `${fails} FAILED` : 'ALL PASS'}`);
process.exit(fails ? 1 : 0);
