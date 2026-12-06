// Copy study data (dev-only, typography lab "Copy" view). Three messaging directions, the recommended system and the
// current production copy, each written for the same five surfaces so copy can be judged in the approved type and
// layout. Figures are the app's own sample-data outputs (derive.ts), not prices, quotes or capacities.
// Source and rationale: docs/COPY_DIRECTION.md.

export type DirId = 'now' | 'A' | 'B' | 'C' | 'R';

export interface Direction {
  id: DirId;
  name: string;
  angle: string;
  hero: { eyebrow: string; title: [string, string]; sub: string; primary: string; secondary: string; reassure: string };
  values: [string, string][];
  how: [string, string][];
  final: { line: string; cta: string };
  chat: { title: string; intro: string; user: string; reply: string; follow: string; prompts: string[]; placeholder: string; send: string };
  ws: { title: string; sub: string; cta: string; secondary: string };
  summary: { title: string; sub: string; cta: string; secondary: string; reassure: string };
  film: { problem: string; captions: string[] };
  /** 1–5 on the evaluation criteria in COPY_DIRECTION.md §15, in order. */
  scores?: number[];
  flags: string[];
}

export const CRITERIA = ['Relevance', 'Clarity', 'Specificity', 'Credibility', 'Distinctive', 'Conversion', 'Accuracy', 'Tone', 'Readability', 'Fits design'];

/** Sample figures the mock-ups use: identical to the app's derive.ts output for the sample project. */
export const FIG = {
  std: { name: 'Standard', tech: 'Selective', spaces: '~300', reach: '100%', cost: '$48,500', used: '$38,900' },
  dense: { name: 'More spaces', tech: 'High-density', spaces: '~372', reach: '61%', cost: '$46,540', used: '$36,220' },
  saving: '$9,600',
};

const SHARED_PROMPTS = ['How do I fit more pallets in?', 'Selective or drive-in?', 'Can used racking save money?', 'What’s driving the cost?', 'What’s missing for a quote?'];

export const DIRECTIONS: Direction[] = [
  {
    id: 'now', name: 'Before A', angle: 'Production copy before direction A shipped (reference).',
    hero: {
      eyebrow: 'FORMIQ · spatial commerce intelligence',
      title: ['Your warehouse.', 'Reimagined.'],
      sub: 'Find the right storage equipment for your space, budget and business.',
      primary: 'Plan my warehouse', secondary: 'Explore an example',
      reassure: 'A fictional demo with sample data and a simulated assistant. Nothing you enter leaves this browser.',
    },
    values: [],
    how: [
      ['Tell us about your space', 'Three quick questions. “Not sure” is a fine answer.'],
      ['See options in 3D', 'Two illustrative layouts, with the trade-offs in plain words.'],
      ['Leave with a project brief', 'Everything a supplier needs to quote, and what is still unknown.'],
    ],
    final: { line: '—', cta: 'Plan my warehouse' },
    chat: {
      title: 'Start with a question', intro: 'Describe your warehouse, or ask anything along the way.',
      user: 'I need to equip a 10,000 sq ft warehouse with a $60,000 budget.',
      reply: 'Noted and added to your brief. 11 details still unknown.',
      follow: 'What about site location? Freight cost and local permit rules.',
      prompts: ['How can I maximize storage in my warehouse?', 'What is the difference between selective and drive-in racks?', 'Which equipment categories are contributing most to my estimated costs?'],
      placeholder: 'e.g. We have 24 ft clear height and 48×40 pallets…', send: 'Ask',
    },
    ws: { title: 'Two ways to use your space', sub: 'Both are drawn on a sample 100 × 100 ft building. Pick one to see it in 3D.', cta: 'Compare options', secondary: 'Change requirements' },
    summary: { title: 'Your project brief', sub: 'Everything a supplier needs to prepare a quote, including what is still unknown. Edit anything; it updates the whole plan.', cta: 'Request a personalized quote', secondary: 'Keep exploring', reassure: 'Demo · nothing is sent' },
    film: { problem: 'Buying equipment shouldn’t be this complicated.', captions: ['What if you could just ask?', 'Your words become requirements.', 'Your requirements become possibilities.', 'Every decision, made visible.', 'From conversation to a plan.'] },
    flags: [
      '“Reimagined” fails the substitution test: any startup could say it, and it promises nothing checkable.',
      'Eyebrow leads with a category term (“spatial commerce intelligence”) buyers do not use.',
      '“Compare options” leads to new-vs-used fine-tuning: the label and the next screen disagree.',
      '“Ask anything” over-promises for a simulated assistant with five topics.',
      'Film lines 1, 3 and 5 are abstract; none shows a number or a buyer outcome.',
    ],
  },
  {
    id: 'A', name: 'Outcome-led', angle: 'Lead with the result: storage that fits, a cost you can see, a request ready to send.',
    hero: {
      eyebrow: 'Warehouse storage planning',
      title: ['Find racking that', 'fits your warehouse.'],
      sub: 'Answer three questions about your space. See layouts in 3D, compare new and used costs, and leave with a request a supplier can quote from.',
      primary: 'Plan my warehouse', secondary: 'See an example project',
      reassure: 'No sign-up. Contact details only if you ask for a quote.',
    },
    values: [
      ['Compare layouts', 'Every pallet within reach, or more pallets per square foot. See what each one gives up.'],
      ['See where the money goes', 'Estimated equipment costs, new and used, against your budget.'],
      ['Leave with a complete request', 'Your requirements, your preferred layout and the details still to confirm.'],
    ],
    how: [['Describe your space', 'Three questions. “Not sure” is a fine answer.'], ['Compare layouts in 3D', 'Two options, with the trade-offs in plain words.'], ['Review your project brief', 'Edit anything, then request a quote.']],
    final: { line: 'Your project brief is a few minutes away.', cta: 'Plan my warehouse' },
    chat: {
      title: 'What are you planning?', intro: 'Tell me about your building, what you store and your budget. Rough numbers are fine.',
      user: 'I need to equip a 10,000 sq ft warehouse with a $60,000 budget.',
      reply: 'Got it: 10,000 sq ft and a $60,000 budget. Both are in your brief.',
      follow: 'Next, the clear height: floor to the lowest sprinkler or beam. It decides how many levels you can stack.',
      prompts: SHARED_PROMPTS.slice(0, 3), placeholder: 'e.g. 24 ft clear height…', send: 'Send',
    },
    ws: { title: 'Two layouts for your space', sub: 'Drawn on a sample 100 × 100 ft building. Your own floor area goes in the brief.', cta: 'Compare new and used', secondary: 'Edit requirements' },
    summary: { title: 'Your project brief', sub: 'What you need, the layout you prefer and what is still unknown. A supplier can quote from this.', cta: 'Request a personalized quote', secondary: 'Keep exploring', reassure: 'A specialist reviews it and replies. In this demo, nothing is sent.' },
    film: { problem: '10,000 sq ft. $60,000. Where do you start?', captions: ['Describe the project in one sentence.', 'Floor area and budget, now in your brief.', 'Two layouts, drawn in 3D.', 'Switch to used: the cost and parts list update together.', 'A project brief, with open questions listed.'] },
    scores: [5, 5, 4, 4, 3, 5, 5, 4, 5, 4],
    flags: ['Clearest of the three, and safest in a five-second test.', 'Least distinctive: any honest rack dealer could say it.', 'The two-line headline is long in Handjet at 390 px.'],
  },
  {
    id: 'B', name: 'Problem-led', angle: 'Name the real friction: quotes need details most buyers don’t have yet.',
    hero: {
      eyebrow: 'Before you request a racking quote',
      title: ['Know what to', 'ask for.'],
      sub: 'Racking quotes depend on details like clear height, pallet weight and rack type. We walk you through them one question at a time and mark what is still unknown.',
      primary: 'Start my project brief', secondary: 'See an example project',
      reassure: '“Not sure” is always an answer. No sign-up.',
    },
    values: [
      ['Plain answers', 'Selective or drive-in? New or used? Will used beams fit what you have?'],
      ['Nothing guessed', 'Unknown details stay marked unknown, with the reason a supplier needs each one.'],
      ['A brief, not a blank box', 'Send a structured request instead of a one-line message.'],
    ],
    how: [['Answer what you know', 'Skip what you don’t.'], ['See your options', 'Two layouts and their trade-offs.'], ['Send a complete request', 'With open questions listed for the supplier.']],
    final: { line: 'Start with what you know. We’ll mark the rest.', cta: 'Start my project brief' },
    chat: {
      title: 'What do you know so far?', intro: 'Start with anything: floor area, what you store, budget. Say “not sure” and I’ll note it as open.',
      user: 'I need to equip a 10,000 sq ft warehouse with a $60,000 budget.',
      reply: 'Noted: 10,000 sq ft and $60,000. 11 details are still open. None of them are guesses.',
      follow: 'The one that matters most next is clear height. Do you know it, or should I mark it for the supplier?',
      prompts: ['What’s missing for a quote?', 'Can used racking save money?', 'Will used beams fit my racks?'], placeholder: 'Type what you know…', send: 'Send',
    },
    ws: { title: 'Two options, and what each gives up', sub: 'Drawn on a sample 100 × 100 ft building. A supplier confirms aisles, clearances and load ratings.', cta: 'Compare new and used', secondary: 'Edit requirements' },
    summary: { title: 'Ready to request a quote', sub: '7 details known. 6 open questions are listed for the supplier, so nothing is guessed.', cta: 'Request a personalized quote', secondary: 'Fill in open questions', reassure: 'A specialist reviews it and replies. In this demo, nothing is sent.' },
    film: { problem: 'Racking quotes need details you may not have yet.', captions: ['Start with what you know.', 'Unknowns stay marked, never guessed.', 'See two layouts, and what each gives up.', 'Used steel: $10,320 less in this sample.', 'Leave with a brief a supplier can quote.'] },
    scores: [5, 4, 5, 5, 5, 4, 5, 5, 4, 5],
    flags: ['Most distinctive: names a real friction that suppliers’ own forms show.', 'The headline alone doesn’t say “racking”; the eyebrow has to carry it.', 'The short headline suits Handjet at every size.'],
  },
  {
    id: 'C', name: 'Conversation-led', angle: 'Lead with the interaction: say it in your words and watch the plan take shape.',
    hero: {
      eyebrow: 'Warehouse storage, in plain words',
      title: ['Describe your space.', 'See it take shape.'],
      sub: 'Tell the guide about your building, what you store and your budget. Your answers become requirements, layouts in 3D and a brief you can send to a supplier.',
      primary: 'Describe my warehouse', secondary: 'Watch the 45-second film',
      reassure: 'Type or tap. No sign-up.',
    },
    values: [
      ['Talk like you would to a rep', 'No forms or part numbers to start. Say “10,000 sq ft, mixed pallets, about $60k.”'],
      ['Watch it update', 'Each answer updates the requirements, the 3D layout and the estimate.'],
      ['Stay in control', 'Edit any detail, undo any change, see what is still unknown.'],
    ],
    how: [['Describe', 'In a sentence or with a tap.'], ['See', 'Layouts appear in 3D as you answer.'], ['Refine', 'Then review your brief.']],
    final: { line: 'Start with one sentence.', cta: 'Describe my warehouse' },
    chat: {
      title: 'Tell me about your warehouse.', intro: 'One sentence is enough to start. I’ll ask about anything that matters.',
      user: 'I need to equip a 10,000 sq ft warehouse with a $60,000 budget.',
      reply: 'Floor area and budget are on your plan. I’ve laid out a starting point on the right.',
      follow: 'Do all your pallets need to be reachable, or can some sit behind others?',
      prompts: ['10,000 sq ft, mixed pallets, $60k', 'We store a few products in bulk', 'Mostly used equipment, please'], placeholder: 'Describe your space, goods or budget…', send: 'Send',
    },
    ws: { title: 'Here’s what that could look like', sub: 'Two starting points on a sample 100 × 100 ft building. Ask to change either one.', cta: 'Compare new and used', secondary: 'Change my answers' },
    summary: { title: 'Your plan, written up', sub: 'Everything we talked about, ready for a supplier, with the open questions listed.', cta: 'Request a personalized quote', secondary: 'Keep refining', reassure: 'A specialist reviews it and replies. In this demo, nothing is sent.' },
    film: { problem: 'Warehouse equipment is hard to picture.', captions: ['So start with a conversation.', 'Your answers become requirements.', 'Requirements become a layout you can see.', 'Every change shows its cost.', 'And the plan becomes a request.'] },
    scores: [4, 4, 3, 3, 4, 4, 3, 4, 4, 5],
    flags: ['Over-promises today: the simulated guide understands five topics and a handful of facts, not free conversation.', 'Best match for the film and the signature line.', 'Hold it until a grounded server-side model exists.'],
  },
  {
    id: 'R', name: 'Recommended', angle: 'A’s clarity in the headline, B’s honesty in the proof. Buyer words throughout.',
    hero: {
      eyebrow: 'Warehouse racking · new and used',
      title: ['Plan your racking.', 'Then request a quote.'],
      sub: 'Answer three questions about your space. Compare layouts in 3D, see new and used costs side by side, and leave with a brief a supplier can quote from.',
      primary: 'Plan my warehouse', secondary: 'See an example project',
      reassure: 'No sign-up. “Not sure” is always an answer.',
    },
    values: [
      ['Compare layouts', 'Every pallet within reach, or more pallets per square foot. See what each one gives up.'],
      ['New or used, side by side', 'Estimated equipment cost against your budget. Freight and installation listed separately.'],
      ['Nothing guessed', 'Unknown details stay marked unknown, with the reason a supplier needs each one.'],
    ],
    how: [['Describe your space', 'Three questions. Skip what you don’t know.'], ['Compare layouts in 3D', 'Two options, trade-offs in plain words.'], ['Review your brief', 'Edit anything, then request a quote.']],
    final: { line: 'Start with what you know. We’ll mark the rest.', cta: 'Plan my warehouse' },
    chat: {
      title: 'What are you planning?', intro: 'Tell me about your building, what you store and your budget. Rough numbers are fine. Say “not sure” and I’ll note it as open.',
      user: 'I need to equip a 10,000 sq ft warehouse with a $60,000 budget.',
      reply: 'Got it: 10,000 sq ft and $60,000. Both are in your brief. 11 details are still open.',
      follow: 'Next, clear height: floor to the lowest sprinkler or beam. Do you know it, or should I mark it for the supplier?',
      prompts: SHARED_PROMPTS.slice(0, 3), placeholder: 'e.g. 24 ft clear height…', send: 'Send',
    },
    ws: { title: 'Two layouts, and what each gives up', sub: 'Drawn on a sample 100 × 100 ft building. Your floor area goes in the brief.', cta: 'Compare new and used', secondary: 'Edit requirements' },
    summary: { title: 'Your project brief', sub: '7 details known, 6 open questions for the supplier. Edit anything; the plan updates.', cta: 'Request a personalized quote', secondary: 'Keep exploring', reassure: 'A specialist reviews it and replies. In this demo, nothing is sent.' },
    film: { problem: 'Racking quotes need details you may not have yet.', captions: ['Start with what you know.', 'Your words become requirements. Unknowns stay marked.', 'Two layouts, and what each gives up.', 'Used steel: $10,320 less in this sample.', 'Leave with a brief a supplier can quote.'] },
    scores: [5, 5, 5, 5, 4, 5, 5, 5, 5, 4],
    flags: ['Says “racking” and “quote” in the first line: the words on suppliers’ own buttons.', 'Two-line display headline: check the 390 px break.', 'Keeps “Plan my warehouse” as the primary action already tested in the app.'],
  },
];

export const SURFACES = [
  { id: 'hero', label: 'Landing hero' }, { id: 'chat', label: 'Conversation' }, { id: 'ws', label: 'Workspace' },
  { id: 'sum', label: 'Project summary' }, { id: 'film', label: 'Title cards' },
] as const;
export type SurfaceId = (typeof SURFACES)[number]['id'];
