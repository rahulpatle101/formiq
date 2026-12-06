// FORMIQ copy study, round 3 (art direction page, dev only). Three messaging directions, each written for a different
// buyer need, plus refinements that apply whichever one is chosen. Nothing here is wired into the app: the live
// strings stay in src/content/copy.ts until the founder approves a direction.
//
// Rules: buyer words (racking, quote, used, clear height); no AI-led claims; no invented prices, capacities, reply
// times or customers. Every figure is passed in from the sample data (see Round3.tsx); none is typed here.

export type DirId = 'quote' | 'tradeoff' | 'cost';
export type StageId = 'welcome' | 'intake' | 'summary' | 'options' | 'finetune' | 'brief' | 'contact' | 'sent';

/** Figures computed from the sample data by the page, never typed in. */
export interface Figures {
  stdNew: string; stdUsed: string; stdSave: string; stdLeft: string; stdSpaces: string;
  denNew: string; denSpaces: string; filmSave: string;
  known: number; open: number; total: number; budget: string; floor: string;
}

export interface Direction {
  id: DirId; n: string; name: string;
  /** Who it speaks to first, and the need it answers. */
  lens: string; need: string;
  /** What the buyer believes after five seconds. */
  promise: string;
  evidence: string[];
  risk: string;
  hero: { eyebrow: string; title: [string, string]; sub: string; primary: string; secondary: string; reassure: string };
  values: [string, string][];
  how: [string, string][];
  intakeTitle: string;
  chat: { starter: string; intro: (f: Figures) => string; noted: (f: Figures) => string; clarify: string; prompts: string[] };
  ctas: Record<StageId, [string, string | null]>;
  quote: { title: string; sub: (f: Figures) => string; primary: string; next: string; doneTitle: string; doneBody: string };
  film: { problem: string; captions: (f: Figures) => string[] };
}

export const STAGES: { id: StageId; label: string; screen: string }[] = [
  { id: 'welcome', label: '01 Welcome', screen: 'Landing' },
  { id: 'intake', label: '02 Intake', screen: 'Three questions' },
  { id: 'summary', label: '03 Summary', screen: 'What we know' },
  { id: 'options', label: '04 Options', screen: 'Two layouts in 3D' },
  { id: 'finetune', label: '05 Fine-tune', screen: 'New vs used' },
  { id: 'brief', label: '06 Brief', screen: 'Project brief' },
  { id: 'contact', label: 'Contact', screen: 'Demo-only fields' },
  { id: 'sent', label: 'Sent', screen: 'Simulated confirmation' },
];

/** The film's caption slots (seconds), matching src/demo/script.ts. */
export const FILM_SLOTS: { t: string; shot: string }[] = [
  { t: '0–4', shot: 'Problem: the jargon field' },
  { t: '4–10', shot: 'The request is typed' },
  { t: '10–16', shot: 'Facts land, unknowns flagged' },
  { t: '16–25', shot: 'Racks assemble, layout switches' },
  { t: '25–34', shot: 'Used steel: chart and list change' },
  { t: '34–41', shot: 'Brief assembles, quote button lit' },
  { t: '41–45', shot: 'End card' },
];
export const END_CARD = { word: 'FORMIQ', line: 'Intelligence takes shape.', alt: 'Plan the racking. Then request the quote.' };

const SAME_PROMPTS_NOTE = 'Prompts stay in intent order (fit more, compare, used, cost, missing) so each still matches the simulated assistant.';

export const DIRECTIONS: Direction[] = [
  {
    id: 'quote', n: '1', name: 'Quote-ready',
    lens: 'Whoever has to get the price: owner, ops lead or buyer',
    need: 'Get an accurate quote without rounds of follow-up questions.',
    promise: 'I’ll know what the supplier is going to ask, and which answers I still need to find.',
    evidence: [
      'Supplier quote forms ask for the same core details: pallet size and weight, clear height, how many pallets, forklift type (Steel King form, Cisco-Eagle estimator and FAQ).',
      'One supplier’s form offers “Budgetary numbers – just looking”, so suppliers expect buyers who can’t fill in every field yet (supplier page reviewed).',
      'Buyer guides tell buyers to give every supplier identical specs so quotes can be compared (SJF, AK Material Handling).',
    ],
    risk: 'The headline is the longest of the three. In the 40% panel it sets on three lines, so “Answer them here first.” must stay dimmed and short.',
    hero: {
      eyebrow: 'Warehouse racking · new and used',
      title: ['Every racking quote starts with the same questions.', 'Answer them here first.'],
      sub: 'Clear height, pallet size, heaviest load, how many pallets. Answer what you know, see two layouts priced in 3D, and leave with a brief that shows what’s known and what’s still open.',
      primary: 'Start my brief',
      secondary: 'See an example brief',
      reassure: '“Not sure” is a fine answer. No sign-up.',
    },
    values: [
      ['The questions suppliers ask', 'Clear height, pallet size, heaviest load: the details on every racking quote form, asked one at a time.'],
      ['Gaps stay visible', 'Anything you don’t know is marked unknown, with the reason a supplier needs it. Nothing is filled in for you.'],
      ['One brief, ready to send', 'Requirements, your preferred layout and the open questions on one page, so the quote starts from facts.'],
    ],
    how: [['Answer what you know', 'Three questions, then any detail you have.'], ['See it priced', 'Two layouts in 3D, new and used.'], ['Send the brief', 'Edit anything, then request a quote.']],
    intakeTitle: 'Start with what you know',
    chat: {
      starter: 'What do you know so far?',
      intro: () => 'Floor area, budget, pallet size, anything. Rough numbers are fine. What you don’t know goes on the open list, not into a guess.',
      noted: (f) => `Noted: ${f.floor} and ${f.budget}. That’s ${f.known} of the ${f.total} details a supplier asks for.`,
      clarify: 'Most useful next: clear height, from the floor to the lowest sprinkler or beam. It sets how tall the uprights can be. Do you know it, or should I mark it open?',
      prompts: ['How do I fit more pallets in?', 'Selective or drive-in?', 'Is used racking worth it?', 'What’s driving the cost?', 'What’s still missing for a quote?'],
    },
    ctas: {
      welcome: ['Start my brief', 'See an example brief'],
      intake: ['See what’s known', 'Skip for now'],
      summary: ['See layouts for this', 'Edit details'],
      options: ['Compare new and used', 'Edit details'],
      finetune: ['Review my brief', 'Back to layouts'],
      brief: ['Request a quote', 'Keep exploring'],
      contact: ['Send request (demo)', 'Cancel'],
      sent: ['Keep exploring', 'Start over'],
    },
    quote: {
      title: 'Your quote brief',
      sub: (f) => `${f.known} details known, ${f.open} still open. A supplier quotes from what’s known and asks about the rest. Edit anything; the plan updates.`,
      primary: 'Request a quote',
      next: 'A specialist checks the brief and replies with pricing and availability. In this demo, nothing is sent.',
      doneTitle: 'Brief prepared. Nothing was sent.',
      doneBody: 'This is a demo; no details left this browser. In a real deployment, a person on the sales team would read the brief, go through the open questions with you and reply with a quote.',
    },
    film: {
      problem: 'Every racking quote asks the same questions.',
      captions: (f) => [
        'Start with what you know.',
        'What you said goes in the brief. What you didn’t stays open.',
        'Two layouts. Each one gives something up.',
        `Used steel: ${f.filmSave} less in this sample.`,
        'The answers and the open questions, in one brief.',
      ],
    },
  },
  {
    id: 'tradeoff', n: '2', name: 'Trade-off',
    lens: 'Operations: the person who has to make the floor work',
    need: 'Fit the space without boxing in day-to-day picking.',
    promise: 'I’ll see the choice that shapes my layout, and what each side costs me.',
    evidence: [
      '“Selective or drive-in?” and “will used fit?” are the questions supplier FAQ pages answer first (MH-USA, Steel King, supplier pages reviewed).',
      'Supplier estimators start from “how many pallets to store” or “store as many as will fit” (Cisco-Eagle).',
      'Drive-in lead times run longer than selective, 6–10 weeks against 24 hours–6 weeks in one supplier’s guide (Cisco-Eagle). Not used in copy; a reason the trade-off matters.',
    ],
    risk: 'A question headline doesn’t say “racking” on its own; the eyebrow has to. Some first-time buyers won’t know they face this choice until they read the sub.',
    hero: {
      eyebrow: 'Warehouse racking · layout and cost',
      title: ['Reach every pallet,', 'or fit more in?'],
      sub: 'See both on a sample warehouse floor: what each layout gives up, and what it costs in new or used steel. Then turn the one you prefer into a quote request.',
      primary: 'Plan my floor',
      secondary: 'See an example layout',
      reassure: 'Three questions. No sign-up.',
    },
    values: [
      ['Two layouts, side by side', 'Every pallet within reach, or more pallets in the same floor. Drawn in 3D on a sample building.'],
      ['The catch, in plain words', 'Each layout says what it gives up: floor space to aisles, or pallets that sit behind others.'],
      ['Priced both ways', 'New and used steel against your budget. Spaces are counted from the sketch, not promised.'],
    ],
    how: [['Tell us what you store', 'Many products, or a few in bulk.'], ['Pick a layout', 'See the trade-off in 3D.'], ['Request a quote', 'With your choice and what’s still open.']],
    intakeTitle: 'Tell us about your floor',
    chat: {
      starter: 'What are you storing, and on how much floor?',
      intro: () => 'Rough is fine. The mix of products decides whether every pallet needs to be within reach.',
      noted: (f) => `Got it: ${f.floor} and ${f.budget}. With every pallet reachable, the sample sketch draws ${f.stdSpaces} spaces.`,
      clarify: 'This decides the layout: do you store many different products, or a few products in bulk?',
      prompts: ['How do I fit more pallets in?', 'Selective or drive-in?', 'Can used racking save money?', 'What’s driving the cost?', 'What’s missing for a quote?'],
    },
    ctas: {
      welcome: ['Plan my floor', 'See an example layout'],
      intake: ['See what we know', 'Skip for now'],
      summary: ['Show me the layouts', 'Edit details'],
      options: ['Price it new and used', 'Edit details'],
      finetune: ['Review my plan', 'Back to layouts'],
      brief: ['Request a quote for this layout', 'Keep exploring'],
      contact: ['Send request (demo)', 'Cancel'],
      sent: ['Keep exploring', 'Start over'],
    },
    quote: {
      title: 'Your layout, ready to quote',
      sub: (f) => `Standard layout. ${f.known} details known, ${f.open} still open. Edit anything; the plan updates.`,
      primary: 'Request a quote for this layout',
      next: 'A specialist checks the layout against your building and replies with a quote. In this demo, nothing is sent.',
      doneTitle: 'Plan prepared. Nothing was sent.',
      doneBody: 'This is a demo; no details left this browser. In a real deployment, a specialist would check the layout against your building, forklifts and local code, then reply with a quote.',
    },
    film: {
      problem: 'Every pallet within reach, or more pallets in the space?',
      captions: (f) => [
        'Start with the floor you have.',
        'Floor area and budget are in. What you store is still open.',
        'Reach everything, or fit more. See both.',
        `Used steel: ${f.filmSave} less in this sample.`,
        'Pick your trade-off. Then ask for the quote.',
      ],
    },
  },
  {
    id: 'cost', n: '3', name: 'Whole cost',
    lens: 'The owner: the person who signs off the spend',
    need: 'Spend wisely, with no costs turning up after the order.',
    promise: 'I’ll see where the money goes, and what an equipment price leaves out.',
    evidence: [
      'Buyer guides warn that opening quotes often exclude freight, installation, permits, layout and engineering (MH-USA, AK Material Handling).',
      'Vendors put installation at roughly 15–25% of material cost and warn it can cancel out a cheaper rack (AK Material Handling). Not used in copy: vendor estimate.',
      'Permits for racking take 3–7 weeks in one supplier’s guide, and many cities require them for taller racks (supplier planning guide; Brea, Boise, Fresno city pages).',
    ],
    risk: 'Leads with money while every price is sample data. The sub must say “sample” early, and the headline can’t imply a real total.',
    hero: {
      eyebrow: 'Warehouse racking · new and used',
      title: ['See what your racking costs,', 'and what the price leaves out.'],
      sub: 'Compare new and used steel against your budget, layout by layout. Freight, installation and permits are named on every estimate, so you can ask about them up front.',
      primary: 'Plan within my budget',
      secondary: 'See an example estimate',
      reassure: 'Sample prices, equipment only. No sign-up.',
    },
    values: [
      ['Your budget, line by line', 'Racks, decking and guards, each set against your budget, for the layout you’re looking at.'],
      ['What used saves, and what to check', 'The sample difference between new and used steel, and what a supplier inspects before it goes up.'],
      ['What’s not in the price', 'Freight, installation, permits and tax are listed, not left off, so they go into your quote request.'],
    ],
    how: [['Share your budget', 'And three things about your space.'], ['Compare costs', 'Two layouts, new and used.'], ['Request a quote', 'With the open costs listed.']],
    intakeTitle: 'Tell us about your space',
    chat: {
      starter: 'What’s your budget, and what space is it for?',
      intro: () => 'Rough numbers are fine. I’ll show where the money goes and what an equipment estimate doesn’t cover.',
      noted: (f) => `Got it: ${f.budget} for ${f.floor}. A standard layout is ${f.stdNew} new in this sample, leaving ${f.stdLeft} before freight and installation.`,
      clarify: 'Should the quote include delivery and installation? Neither is in this estimate, and suppliers price them separately.',
      prompts: ['How do I fit more pallets in?', 'Selective or drive-in?', 'How much does used save?', 'What’s driving the cost?', 'What’s missing for a quote?'],
    },
    ctas: {
      welcome: ['Plan within my budget', 'See an example estimate'],
      intake: ['See what we know', 'Skip for now'],
      summary: ['See costs by layout', 'Edit details'],
      options: ['Compare new and used', 'Edit details'],
      finetune: ['Review my estimate', 'Back to layouts'],
      brief: ['Request a quote', 'Keep exploring'],
      contact: ['Send request (demo)', 'Cancel'],
      sent: ['Keep exploring', 'Start over'],
    },
    quote: {
      title: 'Your brief and estimate',
      sub: (f) => `${f.known} details known, ${f.open} open. Equipment estimate ${f.stdNew}, sample prices. Freight, installation, permits and tax to be quoted.`,
      primary: 'Request a quote',
      next: 'A specialist prices the equipment, delivery and installation from this brief. In this demo, nothing is sent.',
      doneTitle: 'Request prepared. Nothing was sent.',
      doneBody: 'This is a demo; no details left this browser. In a real deployment, a person on the sales team would price the equipment, freight and installation from this brief and reply.',
    },
    film: {
      problem: 'The racking price isn’t the whole cost.',
      captions: (f) => [
        'Start with your budget.',
        'Budget and floor are in. Unknowns stay marked.',
        'Two layouts, each priced against it.',
        `Used steel: ${f.filmSave} less in this sample.`,
        'Freight, installation and permits, listed for the quote.',
      ],
    },
  },
];

/** The live copy today (direction A, approved session 11), shown as the baseline. */
export const LIVE = {
  name: 'Live today · A Outcome-led',
  hero: { eyebrow: 'Warehouse storage planning', title: ['Find racking that', 'fits your warehouse.'] as [string, string], sub: 'Answer three questions about your space. See layouts in 3D, compare new and used costs, and leave with a request a supplier can quote from.', primary: 'Plan my warehouse', secondary: 'See an example project' },
};

/** Scorecard (1–5, design judgement, not buyer testing). */
export const CRITERIA = ['Buyer relevance', 'Five-second clarity', 'Specificity', 'Credibility (claims map to features)', 'Distinct from supplier sites', 'Leads to a quote', 'Calm, not salesy', 'Fits Handjet + 40% panel'] as const;
export const SCORES: Record<DirId | 'live', number[]> = {
  live: [4, 5, 3, 4, 2, 4, 4, 5],
  quote: [5, 4, 5, 5, 4, 5, 5, 3],
  tradeoff: [4, 3, 4, 5, 5, 3, 5, 5],
  cost: [5, 4, 4, 3, 4, 4, 4, 3],
};

/** Audit of the copy that ships today (src/content/copy.ts, scenes, simulated assistant). */
export const AUDIT: { where: string; now: string; issue: string; fix: string; kind: 'fix' | 'refine' }[] = [
  { where: 'Brief · quote button', now: 'Request a personalised quote', issue: 'UK spelling in Brief.tsx; copy.ts says “personalized”. Two spellings of the main conversion button.', fix: 'Request a quote (one string, from copy.ts)', kind: 'fix' },
  { where: 'Edit fields · placeholder', now: 'e.g. palletised dry goods', issue: 'UK spelling.', fix: 'e.g. palletized dry goods', kind: 'fix' },
  { where: 'Header chip', now: 'Simulated AI', issue: 'The only place “AI” leads. The disclosure and assistant panel say “simulated assistant”.', fix: 'Simulated assistant', kind: 'fix' },
  { where: 'Options · badge', now: 'Fits what you said', issue: '“Fits” reads as a physical-fit claim, the one thing a supplier must confirm.', fix: 'Matches your answers', kind: 'fix' },
  { where: 'Intake · last button', now: 'See the summary', issue: 'Next screen is titled “Here’s what we know so far”; “summary” is our word.', fix: 'See what we know', kind: 'refine' },
  { where: 'Assistant follow-ups', now: '…deep stock of a few SKUs? / tolerance for LIFO', issue: 'Trade jargon in questions to a first-time buyer.', fix: '…a few products in bulk? / last in, first out', kind: 'refine' },
  { where: 'Assistant · quote readiness', now: 'I’ve drafted the enquiry…', issue: '“Enquiry” is UK; buyers and US suppliers say “quote request”.', fix: 'I’ve started your quote request…', kind: 'refine' },
  { where: 'Field label', now: 'Max pallet weight', issue: 'Spec-sheet register; the placeholder already says “heaviest expected”.', fix: 'Heaviest pallet · lb', kind: 'refine' },
  { where: 'Field label', now: 'Pallet positions needed', issue: 'Supplier term. Estimators ask “how many pallets to store”.', fix: 'Pallets to store', kind: 'refine' },
  { where: 'Field label', now: 'Buy, sell or service', issue: 'Routing jargon shown to the buyer.', fix: 'What you need', kind: 'refine' },
  { where: 'Field hint · existing rack', now: 'Used or add-on steel must match connectors', issue: 'True but misses the point buyers get wrong: parts can fit and still not be rated together.', fix: 'Used or add-on steel must match its connectors. Fitting isn’t the same as rated.', kind: 'refine' },
  { where: 'Field hint · timeline', now: 'Stock and installation scheduling', issue: 'Leaves out permits, which can take longer than the racking.', fix: 'Lead times vary by rack type, and permits run on their own schedule.', kind: 'refine' },
  { where: 'Landing', now: 'Three-step list only', issue: 'Direction A’s three value lines were approved but never placed.', fix: 'Place the chosen direction’s three value lines', kind: 'refine' },
  { where: 'Film MP4s', now: '“What if you could just ask?”', issue: 'Recorded before session 11; captions are stale.', fix: 'Re-record after this round', kind: 'fix' },
];

/** Data labels: one system for all three directions. Plain name first, unit in the label, a source tag on every figure. */
export const LABELS = {
  principles: [
    'Plain name first, trade term second: “Standard (selective)”.',
    'Unit in the label, not the value: “Clear height · ft”.',
    'Every figure carries its source: SAMPLE, SKETCH or ESTIMATE.',
    'Unknown is a value, not an empty box, and it always says why it matters.',
    'No “~” in Plan8; it draws like a minus. Say “in sketch” instead.',
  ],
  fields: [
    { label: 'Floor area · sq ft', value: '10,000', why: null },
    { label: 'Budget · USD', value: '60,000', why: null },
    { label: 'Clear height · ft', value: null, why: 'Floor to the lowest sprinkler or beam. Sets upright height.' },
    { label: 'Heaviest pallet · lb', value: null, why: 'A supplier or engineer sizes beams and frames from this.' },
    { label: 'Pallets to store', value: null, why: 'How many positions the layout has to hold.' },
    { label: 'Racking you already have', value: null, why: 'Used or add-on steel must match its connectors. Fitting isn’t the same as rated.' },
  ],
};

/** Conversation rules shared by every direction, with before/after rewrites of real simulated-assistant lines. */
export const CONVERSATION = {
  shape: ['Confirm the fact in one clause.', 'Answer in plain words, two or three short paragraphs at most.', 'Say what’s sample, sketch or estimate.', 'Ask one question, and say why it matters.'],
  rewrites: [
    { now: 'Do all your pallets need to be directly reachable, or do you keep deep stock of a few SKUs?', next: 'Do you need to reach every pallet directly, or do you keep a lot of a few products?' },
    { now: 'Few SKUs with many pallets each (and tolerance for LIFO) → drive-in.', next: 'A few products with many pallets each, where the last pallet in can be the first out, suits drive-in.' },
    { now: 'I’ve drafted the enquiry with everything known so far. Unknown fields stay marked unknown — nothing is guessed.', next: 'I’ve started your quote request with what we know. The rest stays marked unknown; nothing is guessed.' },
  ],
  handoff: 'That’s one for a specialist. I’ve added it to the open questions in your brief.',
  guardrail: 'I can’t give load ratings or confirm a setup is safe. That depends on the exact beams, frames, floor slab and local code, and has to come from the manufacturer or a qualified engineer. I can make sure your request includes what they’ll need.',
  guardrailAsk: 'What’s the heaviest pallet you expect to store?',
  /** One sentence to add to the existing used-equipment answer (research: buyers and forums treat "it fits" as "it's fine"). */
  fitLine: 'A beam that fits isn’t automatically rated for your frames; the supplier confirms the combination.',
  note: SAME_PROMPTS_NOTE,
};
