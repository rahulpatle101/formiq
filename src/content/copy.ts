// Interface copy in one place: a plain typed object, no CMS. Approved 2026-12-05 (session 12): direction 1,
// "Quote-ready", from copy round 3 (docs/COPY_DIRECTION.md §13; preview at /art-direction/). It replaced direction A
// ("Find racking that fits your warehouse."), approved in session 11.
// Rules for anything added here: buyer words ("racking", "quote", "used", "clear height"), no AI-led claims, no invented
// prices, capacities, reply times or customers, and every figure must come from the sample data, never be typed in by hand.

export const COPY = {
  /** The approved brand signature (docs/COPY_DIRECTION.md: brand places only). Shown once, briefly, in the arrival. */
  brand: { signature: 'Your space, worked out.' },   // 2026-12-06: replaced "Intelligence takes shape." (founder)
  arrival: {
    eyebrow: 'Warehouse racking · new and used',
    // Round 4 angle 3, approved 2026-12-06: lead with the buyer's gain (a quote without follow-up rounds), not the work asked.
    title: ['Get a racking quote', 'without the back-and-forth.'] as const,
    sub: 'Answer what you know. See the layout, a rough cost and what’s still open, then send one brief.',
    /** Proof strip under the headline: reads the sample layout in the 3D view. Figures are computed, never typed. */
    proof: {
      label: 'Sample estimate',
      spaces: (n: string) => `${n} pallet spaces`,
      newCost: (c: string) => `New ${c}`,
      usedCost: (c: string) => `Used ${c}`,
    },
    how: ['Answer', 'See it priced', 'Send the brief'] as const,
    disclosure: 'A fictional demo with sample data and a simulated assistant. Nothing you enter leaves this browser.',
    primary: 'Start my brief',
    secondary: 'See an example brief',
  },
  /** Header chips. */
  chips: { sample: 'Sample data', simulated: 'Simulated assistant' },
  intake: {
    title: 'Start with what you know',
    sub: 'Three questions. Answer with a tap, or describe it in your own words below.',
    previous: 'Previous question',
    done: 'See what’s known',
    skip: 'Skip for now',
  },
  understanding: {
    primary: 'See layouts for this',
    edit: 'Edit details',
    closeEdit: 'Close editing',
  },
  discovery: {
    title: 'Two layouts for your space',
    /** Shown after the sample-building note when the customer gave a different floor area. */
    yourArea: (sqft: string) => ` You said ${sqft} sq ft; that goes in the brief.`,
    sub: 'Drawn on a sample 100 × 100 ft building.',
    pick: ' Pick one to see it in 3D.',
    spaces: 'spaces in sketch',
    /** Badge on the layout that matches the intake answers. Not "fits": physical fit is the supplier's to confirm. */
    match: 'Matches your answers',
    primary: 'Compare new and used',
    secondary: 'Edit details',
  },
  refine: {
    primary: 'Review my brief',
    secondary: 'Back to layouts',
  },
  brief: {
    title: 'Your project brief',
    sub: (known: number, open: number) =>
      open
        ? `${known} details known, ${open} still open. A supplier quotes from what’s known and asks about the rest. Edit anything; the plan updates.`
        : `All ${known} details known. A supplier still checks layout, capacity and site conditions. Edit anything; the plan updates.`,
    primary: 'Request a personalized quote',
    secondary: 'Keep refining',
    /** Short, so the one dominant CTA keeps its line; "what happens next" is spelled out in the quote step. */
    note: 'Demo · nothing is sent',
    send: 'Send request (demo)',
    sending: 'Preparing your brief…',
    sendNote: 'Demo · nothing is sent',
    doneTitle: 'Brief prepared. Nothing was sent.',
    doneSub: 'This is a demo; no details left this browser. In a real deployment, a person on the sales team would read the brief, go through the open questions with you and reply with a quote.',
    /** Secondary actions: keep a copy. Neither needs contact details to work except email, which needs only the address. */
    take: {
      label: 'Keep a copy',
      download: 'Download PDF',
      preview: 'Preview sheets',
      email: 'Email me a copy',
      hint: 'Two landscape sheets: the plan and the schedule. No email needed.',
      printHint: 'Your print dialog opens. Choose “Save as PDF”, landscape.',
    },
    email: {
      label: 'Email address',
      hint: 'Used only to send this brief, once. No newsletter, no account.',
      send: 'Send me a copy (demo)',
      cancel: 'Cancel',
      invalid: 'Enter an email address, like name@example.com.',
      doneTitle: 'Demo: no email was sent.',
      doneBody: 'In a live version the brief would arrive at that address once, and nothing else. To keep a copy now, use Download PDF.',
    },
    quote: {
      legend: 'Where should the quote go?',
      shareTitle: 'What the supplier receives',
      share: (open: number) => [
        'Your contact details from this form',
        'Your requirements, and what’s still unknown',
        'The layout and equipment you picked, with the sample estimate',
        'Your budget and timeline, if you gave them',
        `${open} open question${open === 1 ? '' : 's'} and your notes`,
      ],
      nextTitle: 'What happens next',
      next: [
        'A specialist reads the brief and the open questions.',
        'They contact you to confirm the details and your site.',
        'You receive a quotation with real pricing and availability.',
      ],
      consent: 'Share this brief and my contact details with the supplier so they can prepare a quote.',
      consentNote: 'Used for this enquiry only. You won’t be added to a mailing list.',
      needEmail: 'Add an email address so the quote has somewhere to go.',
      needConsent: 'Tick the box to share the brief with the supplier.',
    },
    nextStepsTitle: 'Recommended next steps',
    nextSteps: (open: number) => [
      ['Request a quote', 'A specialist reviews this brief and prices real equipment.'],
      open
        ? ['Answer the open questions', `${open} detail${open === 1 ? '' : 's'} still open. The supplier asks about each one.`]
        : ['Confirm the details', 'The supplier checks every detail against your site.'],
      ['Site check', 'Measurements, floor, columns, sprinklers and local permit rules.'],
      ['Engineered design', 'Load capacity, anchoring and code compliance, confirmed by a qualified specialist.'],
    ] as const,
    compareTitle: 'Your options side by side',
    breakdownTitle: 'Where the money goes',
    feedback: {
      question: 'Do you have a clearer idea of what equipment you need?',
      optional: 'Optional',
      options: [
        ['much_clearer', 'Yes, much clearer'],
        ['somewhat_clearer', 'Somewhat clearer'],
        ['not_yet', 'Not yet'],
      ] as const,
      thanks: 'Thanks. That helps us improve this.',
    },
    /** The downloadable sheets (drawing-set style, landscape). */
    sheet: {
      kicker: 'Project brief',
      titles: ['General arrangement', 'Schedule and next steps'] as const,
      stamp: 'Illustrative · not a quotation · not for construction',
      planView: 'Plan · sample 100 × 100 ft building',
      axoView: '3D view · as last shown',
      axoMissing: '3D view unavailable in this browser. The plan shows the same racks.',
      estimate: 'Illustrative estimate',
      estimateNote: 'Sample prices, equipment only.',
      /** The one general note on sheet 01. The stamp already says illustrative / not a quotation / not for construction. */
      note: (exclusions: string) =>
        `Simulated assistant, sample data, fictional building. Equipment-only prices, excluding ${exclusions}. Capacity, anchoring and code compliance must be confirmed by the supplier and a qualified specialist.`,
    },
  },
  assistant: {
    starterLabel: 'What do you know so far?',
    intro: 'Type anything you know. Rough numbers are fine; the rest stays open, not guessed.',
    placeholder: 'e.g. 24\u00a0ft clear height, 48×40 pallets…',
    send: 'Send',
    /** Heading of the question tray that opens above the input when it has focus. */
    trayLabel: 'Try asking',
    /** The one line under the input. The header already says "Simulated assistant". */
    footnote: 'Demo answers. Nothing you type is sent anywhere.',
    /** Reply when a message only states facts (the facts themselves are listed above it). */
    noted: (known: number, total: number) =>
      known >= total ? 'Noted. Your brief has every detail a supplier asks for.' : `Noted. That’s ${known} of the ${total} details a supplier asks for.`,
    /** The follow-up question after a fact-only message: the next open detail and why it matters. */
    next: (label: string, why: string) => `Most useful next: ${label.toLowerCase()}. ${why}. Do you know it, or should I mark it open?`,
  },
  /**
   * Starter questions, in intent order: maximize, compare, used, cost, missing (scripts/verify.ts checks the order).
   * Short and in the buyer's words; each must still match its intent in ai/simulated.ts.
   */
  prompts: [
    'How do I fit more pallets in?',
    'Selective or drive-in?',
    'Is used racking worth it?',
    'What’s driving the cost?',
    'What’s still missing for a quote?',
  ],
  film: {
    problem: 'Every racking quote asks the same questions.',
    /** Caption 4 takes the saving computed from the sample data (see demo/script.ts). */
    captions: (saving: string) => [
      'Start with what you know.',
      'What you said goes in the brief. What you didn’t stays open.',
      'Two layouts. Each one gives something up.',
      `Used steel: ${saving} less in this sample.`,
      'What’s known. What’s not. What it costs.',      // over the sheet, which shows exactly those three
    ],
  },
} as const;
