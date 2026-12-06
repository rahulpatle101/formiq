# FORMIQ — Copy direction

Version 0.2 · 2026-12-05 · Status: **approved and shipped (session 11).** The founder chose **direction A (outcome-led)** for the landing and journey, and **film sequence 1 (problem-led)**. Live strings are in `src/content/copy.ts`. The recommended mix in §6 was not chosen; it remains here as an alternative.

Preview: `npm run dev` → <http://localhost:5196/typography-lab/#v=W&cmp=1&dl=R&dr=now> (Copy tab). It shows each direction in the approved D1 type (Handjet / TASA Orbiter / Uncut Plan8) on five surfaces: landing hero, conversation, workspace, project summary and title cards. Turn on "Side by side" to compare any two.

---

## 0. The short version

**Recommended headline:** *Plan your racking. Then request a quote.*

**Why:** the first five seconds have to say three things: this is about warehouse racking, it helps me plan, and it ends in a quote. "Racking" and "request a quote" are the words on suppliers' own buttons. The current headline, "Your warehouse. Reimagined.", says none of them.

**A buyer's story.** Dana runs operations for a food distributor taking on a 10,000 sq ft building. She knows the floor area and roughly what she can spend. She doesn't know her clear height or whether used racking is a false economy. A supplier's quote form gives her a blank message box. FORMIQ asks her three questions and shows two layouts side by side. It tells her used steel would save about $9,600 in the sample, and why that saving needs checking. She leaves with a brief that lists what she knows and what she still has to find out. *(Dana is an illustrative persona, not a research participant.)*

---

## 1. Customer language research

**Timebox:** about 40 minutes. **Method:** desk research of public supplier pages, buyer guides and quote forms. No interviews and no form submissions.

**What did not work:**
- Reddit blocks automated fetching, so the three threads in `RACK_RESEARCH.md` could not be re-read. Their earlier summaries are reused, marked as secondhand.
- Two shortlisted supplier pages returned HTTP 403 or 503.

**Where the rest is:** quotes from businesses in the private prospect register are in `docs/private/COPY_SOURCES.md` (git-ignored). This file cites them only as "supplier pages reviewed".

### 1.1 Observed language (verbatim or near-verbatim)

| Theme | What buyers and suppliers actually say | Source |
|---|---|---|
| The action | "Request a Quote", "Get a Quote", "Get a Quick Quote", "Request a Custom Design", "Launch Configurator" | Supplier pages reviewed; MH-USA design tools |
| Reply promises | "within 24 hours", "same-day quote", "pricing and lead times within one business day" | Supplier pages reviewed; MH-USA |
| Buying stage | "Immediate Purchase – 1-2 Weeks" vs "Budgetary Numbers – Just Looking" (a quote-form dropdown) | Supplier page reviewed |
| Used vs new | "Is used pallet rack ever a good choice?", "How much less does used pallet rack cost than new?", "Will used rack pass a building inspection?" | [MH-USA](https://mh-usa.com/pallet-rack/used-vs-new/) |
| Fit | "Will Used Beams Fit with My Existing Pallet Rack System?", "a visual match is not fit approval" | Supplier page reviewed; MH-USA |
| Safety | "How Can I Be Sure Used Pallet Rack Beams Are Safe to Use?", "Is It Safe to Buy Used Pallet Rack?" | Supplier page reviewed; [Steel King](https://www.steelking.com/buy-used-or-new-pallet-rack/) |
| Capacity | "What Capacity Do My Pallet Rack Beams Need to Have?", "load plaque" | Supplier page reviewed; Steel King |
| Real cost | "the savings are usually used up by the time it is installed", "Installed cost", "penny-wise and pound-foolish" | MH-USA; Steel King |
| Quote inputs | Pallet size and fork-entry side; min/max pallet weight; load height; clear height to sprinklers; building drawings; forklift type; positions needed; accessories (wire decks, column guards, anchors) | [Steel King quote form](https://www.steelking.com/wp-content/uploads/2017/10/SelectiveRackQuoteFormActive.pdf); Cisco-Eagle rack form (search snippet) |
| Condition | "as-is, where-is", "not reconditioned unless explicitly stated" | Supplier page reviewed |
| Availability | "what's ready to go from your region", "lead times", "inventory alerts" | Supplier pages reviewed |

Industry terms buyers will meet: *pallet positions, clear height, beam levels, uprights / frames, teardrop, selective, drive-in, lead time, installed cost, load plaque, permit, seismic.* Secondary guides on used rack: [MMH](https://www.mmh.com/article/if_youre_buying_used_pallet_rack_do_your_homework/MHI), [Damotech](https://www.damotech.com/blog/tips-for-buying-used-racks), [SRS-i](https://www.srs-i.com/blog/used-pallet-racking-worth-the-risk/).

### 1.2 Inferred motivations (hypotheses, not findings)

1. **Many buyers arrive before they can fill in a technical quote form.** Evidence: the "just looking" option, and forms that ask for pallet weights and clear heights.
2. **Used racking is attractive but feels risky.** Every used-rack page answers fit, safety and capacity questions before it talks about price.
3. **Buyers distrust sales material.** Evidence is secondhand: the r/logistics thread summarised in `RACK_RESEARCH.md`. Honest trade-offs and visible unknowns should build trust. This is untested.
4. **The full cost matters more than the sticker price.** Freight, installation and permits are where savings disappear.

None of this has been checked with a buyer. The first five buyer or supplier conversations should test hypotheses 1 and 2.

---

## 2. Audience and messaging matrix

| Segment | What they want | What worries them | Lead message | Evidence status |
|---|---|---|---|---|
| **Warehouse owner** | Get running; spend wisely | An expensive mistake; hidden costs | "See new and used costs against your budget, with freight and installation listed separately." | Partly supported (used-vs-new guides target cost) |
| **Operations manager** | Capacity, access, flow | A layout that boxes them in | "Every pallet within reach, or more pallets per square foot. See what each one gives up." | Partly supported (RACK_RESEARCH layout thread, secondhand) |
| **Procurement** | Comparable specs and a clean quote request | Back-and-forth over missing details | "A brief a supplier can quote from, with open questions listed." | Supported (quote forms list the fields they need) |
| **First-time buyer** | Where to start; what the words mean | Looking uninformed; being upsold | "Three questions. 'Not sure' is always an answer." | Hypothesis only (no direct evidence collected) |

**One public journey serves all four.** Plain words come first, the technical name sits in small type beside them (e.g. *Standard · Selective*), and detail opens on request. There's no segment picker; it would add a question before showing any value.

---

## 3. Brand voice

**An experienced equipment specialist who makes complicated things simple to follow.**

| Do | Don't |
|---|---|
| Say what happened, why it matters and what to do next | Celebrate ("Great choice!") |
| Use the buyer's words: racking, quote, clear height, used | Lead with the technology: AI, spatial, generative, intelligence |
| Put the plain word first and the term second: "Standard (selective)" | Use jargon without explaining it |
| Give trade-offs: "+ every pallet reachable / − fewer spaces" | Make absolute recommendations |
| Label numbers: "estimated", "in this sample", "in this sketch" | Show an unlabelled price, capacity or saving |
| Calm full stops | Exclamation marks |
| US English: *palletized, organize, color* | UK spellings (the typography lab has "Palletised") |

**Tone by moment:** arrival is confident; intake is patient; options are matter-of-fact; errors are plain and own the problem; the safety guardrail is firm but not cold; confirmation is factual, with no fanfare.

**Brand lines stay in brand places.** "Intelligence takes shape." belongs on the film end card, the wordmark lockup and the footer. "Form follows intelligence." is internal. Neither replaces the value proposition.

**Words to avoid:** the list in the copy brief §7, plus *reimagined, possibilities, seamless, effortless, smart, ask anything, configure* (we don't configure; we illustrate).

---

## 4. Audit of current production copy

| Where | Current | Problem | Proposed |
|---|---|---|---|
| Arrival eyebrow | FORMIQ · spatial commerce intelligence | A category term buyers don't use | Warehouse racking · new and used |
| Arrival headline | Your warehouse. Reimagined. | Fails the substitution test; promises nothing checkable | Plan your racking. Then request a quote. |
| Arrival sub | Find the right storage equipment for your space, budget and business. | Vague ("right", "business") | Answer three questions about your space. Compare layouts in 3D, see new and used costs side by side, and leave with a brief a supplier can quote from. |
| Arrival secondary CTA | Explore an example | OK, but unclear what the example is | See an example project |
| Options primary CTA | Compare options | The next screen is new vs used, so the label and screen disagree | Compare new and used |
| Assistant dock hint | Describe your warehouse, or ask anything along the way. | "Anything" over-promises for a five-topic simulation | Ask about layouts, used racking, costs or what's missing for a quote. |
| Suggested question | Which equipment categories are contributing most to my estimated costs? | 12 words for a chip | What's driving the cost? |
| Suggested question | What is the difference between selective and drive-in racks? | Long | Selective or drive-in? |
| Assistant name | Assistant | Generic | FORMIQ Guide (always with "simulated" in this build) |
| Send button (demo) | Send request | Must stay honest | Send request (demo) · note: "Nothing is sent." |
| Scenario numbers | ~300 spaces | **Uncut Plan8 draws "~" like a minus sign, so it reads "-300 spaces".** Found in the copy study at the app's sizes | 300 spaces in sketch, or "About 300" in TASA |
| Film captions | What if you could just ask? / Your requirements become possibilities. / From conversation to a plan. | Abstract; no number or buyer outcome | See §8 |
| Typography lab hero | Discover, visualize and configure the right equipment… | "Configure" overclaims | (lab only; superseded by this study) |
| Typography lab Workspace | High-density $38,900 | $38,900 is used *Standard*; high-density new is $46,540 | Fixed in the Copy view; old specimen left as-is |

What's already good and should stay: the intake questions and their "why" lines; "Here's what we know so far"; "Two ways to use your space"; the fineprint "Spaces are counted from the sketch, not a capacity"; the guardrail answer; "Request prepared. Nothing was sent."

---

## 5. Three landing-page directions

Full text is in `src/typography-lab/copyData.ts`, which the Copy view renders. Summary:

| | A · Outcome-led | B · Problem-led | C · Conversation-led |
|---|---|---|---|
| Eyebrow | Warehouse storage planning | Before you request a racking quote | Warehouse storage, in plain words |
| Headline | Find racking that fits your warehouse. | Know what to ask for. | Describe your space. See it take shape. |
| Sub | Answer three questions about your space. See layouts in 3D, compare new and used costs, and leave with a request a supplier can quote from. | Racking quotes depend on details like clear height, pallet weight and rack type. We walk you through them one question at a time and mark what is still unknown. | Tell the guide about your building, what you store and your budget. Your answers become requirements, layouts in 3D and a brief you can send to a supplier. |
| Primary CTA | Plan my warehouse | Start my project brief | Describe my warehouse |
| Secondary | See an example project | See an example project | Watch the 45-second film |
| Reassurance | No sign-up. Contact details only if you ask for a quote. | "Not sure" is always an answer. No sign-up. | Type or tap. No sign-up. |
| Value 1 | Compare layouts | Plain answers | Talk like you would to a rep |
| Value 2 | See where the money goes | Nothing guessed | Watch it update |
| Value 3 | Leave with a complete request | A brief, not a blank box | Stay in control |
| How it works | Describe → Compare in 3D → Review brief | Answer what you know → See options → Send a complete request | Describe → See → Refine |
| Final CTA | Your project brief is a few minutes away. → Plan my warehouse | Start with what you know. We'll mark the rest. → Start my project brief | Start with one sentence. → Describe my warehouse |

### Evaluation (1–5, design judgement)

| Criterion | A | B | C | **Rec.** |
|---|---|---|---|---|
| Customer relevance | 5 | 5 | 4 | 5 |
| Clarity (5-second test) | 5 | 4 | 4 | 5 |
| Specificity | 4 | 5 | 3 | 5 |
| Credibility | 4 | 5 | 3 | 5 |
| Brand distinctiveness | 3 | 5 | 4 | 4 |
| Conversion intent | 5 | 4 | 4 | 5 |
| Technical accuracy | 5 | 5 | 3 | 5 |
| Emotional fit (calm) | 4 | 5 | 4 | 5 |
| Readability | 5 | 4 | 4 | 5 |
| Fits D1 type and layout | 4 | 5 | 5 | 4 |
| **Average** | 4.4 | 4.7 | 3.8 | **4.8** |

**Tests:**
- **Competitor substitution.** "Reimagined" fails. A passes for AI startups but could sit on any honest rack dealer's site. B and C are tied to this product's behaviour.
- **Customer comprehension.** Only B's headline, read alone, doesn't say "racking", so the eyebrow has to carry it. The others pass without the word "AI".
- **Evidence.** C fails today. The simulated guide understands five topics and a handful of facts, so "talk like you would to a rep" over-promises. Hold C until a grounded server-side model exists. A and B pass, because every claim maps to a working feature.

---

## 6. Recommended copy system

A's clarity in the headline, B's honesty in the proof.

| Slot | Copy |
|---|---|
| Eyebrow | Warehouse racking · new and used |
| Headline | **Plan your racking.** *Then request a quote.* (second sentence dimmed, as now) |
| Sub | Answer three questions about your space. Compare layouts in 3D, see new and used costs side by side, and leave with a brief a supplier can quote from. |
| Primary | Plan my warehouse (unchanged, already tested) |
| Secondary | See an example project |
| Reassurance | No sign-up. "Not sure" is always an answer. |
| Value 1 | **Compare layouts.** Every pallet within reach, or more pallets per square foot. See what each one gives up. |
| Value 2 | **New or used, side by side.** Estimated equipment cost against your budget. Freight and installation listed separately. |
| Value 3 | **Nothing guessed.** Unknown details stay marked unknown, with the reason a supplier needs each one. |
| How it works | 01 Describe your space: three questions, skip what you don't know. 02 Compare layouts in 3D: two options, trade-offs in plain words. 03 Review your brief: edit anything, then request a quote. |
| Demo disclosure (fineprint) | A fictional demo with sample data and a simulated guide. Nothing you enter leaves this browser. |
| Final CTA (if a page below the hero is ever added) | Start with what you know. We'll mark the rest. → Plan my warehouse |

**Type notes from the study:**
- At 390 px the headline sets as two clean lines.
- In a half-width desktop column, Handjet at the lab's display size wraps it to four lines. The app's 40% panel needs the display size capped so each sentence stays on one line.
- Use `text-wrap: balance` on display lines; it fixed the "We'll / mark the rest" break.
- Keep numbers in Plan8 free of "~" (see §4).

---

## 7. Journey microcopy (recommended)

The pattern for every state: **what happened · why it matters · what you can do next.** One question at a time. "Not sure" is always available. A fact is never asked for twice: if the brief has it, the guide refers to it.

| Moment | Copy |
|---|---|
| **Header chips** | Sample data · Simulated guide · Reset |
| **01 Welcome** | See §6. |
| **02 Intake: title** | Tell us about your space |
| Intake: sub | Three questions. Tap an answer, or describe it in your own words below. |
| Q1 | What will you be storing? *Rough is fine. It decides which kind of racking makes sense.* Options: Many different products · A few products, in bulk · Not sure yet |
| Q2 | Does every pallet need to be reachable directly? *Reaching every pallet takes aisle space. Letting some sit behind others fits more in.* Options: Yes, every pallet · Some can sit behind others · Not sure |
| Q3 | New or used equipment? *Used steel often costs less. A supplier confirms its condition and that it fits.* Options: New · Used, if it saves money · Open to either |
| Intake: so far (empty) | Your answers will appear here. |
| Intake: skip | Skip for now. I'm not sure yet. |
| Intake: done CTA | See what we know |
| **Conversation starter** | **What are you planning?** Tell me about your building, what you store and your budget. Rough numbers are fine. Say "not sure" and I'll note it as open. |
| Suggested prompts | How do I fit more pallets in? · Selective or drive-in? · Can used racking save money? · What's driving the cost? · What's missing for a quote? |
| Composer placeholder | e.g. 24 ft clear height… (the longer "…and 48×40 pallets" is cut off at 390 px) |
| Dock hint | Ask about layouts, used racking, costs or what's missing for a quote. |
| Fact noted | Got it: 10,000 sq ft and $60,000. Both are in your brief. 11 details are still open. |
| Clarifying question | Next, clear height: floor to the lowest sprinkler or beam. Do you know it, or should I mark it for the supplier? |
| **03 Summary: title** | Here's what we know so far |
| Summary: sub | Check it's right. Anything unknown stays unknown and goes on the list for the supplier. Nothing is guessed. |
| Known header | Known · 7 of 13 |
| Unknown header | Still needed for a quote · 6 |
| Unknown row | **Max pallet weight**: a supplier or engineer sizes beams and frames from this. |
| Fit note | From your answers, **Standard** (selective) is the better place to start. |
| CTAs | Edit requirements · **Explore storage options** |
| **04 Options: title** | Two layouts, and what each gives up |
| Options: sub | Drawn on a sample 100 × 100 ft building. Your floor area goes in the brief. |
| Card | **Standard** · Selective · 300 spaces in sketch · 100% reachable · $48,500 new. + Every pallet can be reached directly. − Aisles take floor space, so fewer spaces fit. |
| Badge | Fits what you said |
| Fineprint | Spaces are counted from the sketch, not a capacity. A supplier confirms aisles, clearances, load ratings and fire code. |
| CTAs | Edit requirements · **Compare new and used** |
| **05 Fine-tune: title** | Fine-tune it |
| Fine-tune: sub | Try new or used, switch layouts or ask a question. Every change is listed, and you can undo it. |
| Budget chart label | Estimated equipment cost · against your $60,000 budget |
| New vs used result | Used: $38,900, which is $9,600 less than new in this sample. Anchors and guards stay new. A supplier inspects used steel and confirms it fits what you have. |
| Change log (empty) | Nothing yet. Changes you or the guide make are listed here. |
| Undo toast | Undid: switched to used equipment. |
| CTAs | Back to options · **Review my project** |
| **06 Brief: title** | Your project brief |
| Brief: sub | 7 details known, 6 open questions for the supplier. Edit anything; the plan updates. |
| Exclusions | Sample prices, equipment only. Freight, installation, permits and tax are not included. |
| Notes field | Notes for the supplier, e.g. forklift type, dock access, phasing… |
| CTAs | Keep exploring · **Request a personalized quote** |
| What happens next (under CTA) | A specialist reviews your brief and replies with pricing and availability. In this demo, nothing is sent. |
| **Contact** | **Where should the quote go?** *Demo: these fields aren't stored or sent. Use made-up details.* Name · Company · Email |
| Contact CTAs | Cancel · **Send request (demo)** |
| Sending | Preparing your brief… |
| **Confirmation** | **Request prepared. Nothing was sent.** This is a demo. No details left this browser. In a real deployment, a person on the sales team would review this brief and reply. |
| Confirmation CTAs | Start over · **Keep exploring** |
| **Loading (guide)** | Thinking… (the label sits under the orb; no fake typing delay text) |
| **Stopped** | Stopped. Changes after this point weren't applied. |
| **Error** | **The guide didn't respond.** Your plan is unchanged. · Try again |
| **Out of scope** | That's outside what this demo guide covers. It can help with layouts, selective vs drive-in, used racking, costs and what's missing for a quote. |
| **Guardrail** | I can't give load ratings or confirm a setup is safe. That depends on the exact beams, frames, floor slab and local code, and has to come from the manufacturer or a qualified engineer. I can make sure your request includes what they'll need. *What's the heaviest pallet you expect to store?* |
| **Empty brief** | No details yet. Answer a question or describe your space to start your brief. |
| **Reset confirm** | Start over? This clears your answers and the conversation. · Cancel · Start over |
| **No 3D** | Showing the 2D plan. 3D isn't available on this device. |

---

## 8. Film caption sequences (45 s, no narration)

Timing slots match `src/demo/script.ts`. In the film, the used-steel switch happens on the **More spaces** layout, where the sample saving is **$10,320** ($46,540 → $36,220), not $9,600.

| Slot (s) | On screen | 1 · Problem-led (**recommended**) | 2 · Capability-led | 3 · Brand narrative |
|---|---|---|---|---|
| 0–4 | Problem / jargon cloud | Racking quotes need details you may not have yet. | 10,000 sq ft. $60,000. Where do you start? | Warehouse equipment is hard to picture. |
| 4–10 | Typing the request | Start with what you know. | Describe the project in one sentence. | So start with a conversation. |
| 10–16 | Facts appear, unknowns flagged | Your words become requirements. Unknowns stay marked. | Floor area and budget, now in your brief. | Your answers become requirements. |
| 16–25 | Racks assemble, layout switch | Two layouts, and what each gives up. | Two layouts, drawn in 3D. | Requirements become a layout you can see. |
| 25–34 | Used steel: chart and list change | Used steel: $10,320 less in this sample. | Switch to used: the cost and parts list update together. | Every change shows its cost. |
| 34–41 | Brief assembles, quote CTA lit | Leave with a brief a supplier can quote. | A project brief, with open questions listed. | And the plan becomes a request. |
| 41–45 | End card | **FORMIQ — Intelligence takes shape.** | same | same |

Sequence 1 is recommended because it's the only one where the opening problem is paid off on screen: unknowns marked, a real number, a quote-ready brief. The film landing line ("Describe your warehouse. See it take shape. Leave with a plan.") already works and can stay.

---

## 9. Guide (assistant) conversation guidelines

**Name:** FORMIQ Guide. Always shown with "simulated" in this build.

**Shape of every answer:** acknowledge the fact in one clause → answer in plain terms (2–3 short paragraphs maximum) → say what's an estimate and what's confirmed → ask one follow-up question, and say why it matters.

| Do | Don't |
|---|---|
| "Got it: 24 ft clear height." | "Absolutely! Great question!" |
| "In this sample, used saves $9,600." | "You'll save $9,600." |
| "Selective suits many products; drive-in suits a few in bulk." | "You should buy drive-in." |
| "A supplier confirms that against your forklifts." | "That will work with your forklifts." |
| "I can't give load ratings." (then help) | Pretend to be an engineer or a salesperson |
| Refer back: "You said mixed pallets, so…" | Ask again for a fact already in the brief |

**Hand off to a person when asked about:** load ratings, safety, seismic or permits, compatibility with existing racking, real prices, stock or delivery dates, and installation scope. Hand-off line: *"That's one for a specialist. I've added it to the open questions in your brief."*

---

## 10. CTA hierarchy

One dominant action per stage. The secondary action always goes back or sideways, never to a second conversion.

| Stage | Primary | Secondary |
|---|---|---|
| Welcome | Plan my warehouse | See an example project |
| Intake | (tap an answer) → See what we know | Previous question / Skip for now |
| Summary | Explore storage options | Edit requirements |
| Options | Compare new and used | Edit requirements |
| Fine-tune | Review my project | Back to options |
| Brief | Request a personalized quote | Keep exploring |
| Contact | Send request (demo) | Cancel |
| Sent | Keep exploring | Start over |

Never use: Get started · Submit · Learn more · Next. Contact details are requested only after "Request a personalized quote".

---

## 11. Supplier-facing positioning (commercial outreach only, never in the buyer journey)

**One line:** Help website visitors work out what they need before they contact your sales team.

**Short version:** FORMIQ sits on your website beside your existing quote form. It asks buyers a few plain questions, shows layout options and new-vs-used trade-offs, and hands your team a structured project brief that lists the facts the buyer gave and the questions still open. It answers from your approved product information and passes engineering, pricing and stock questions to your people.

**What we'd measure in a pilot (no promised results):** accepted project briefs, follow-up emails needed for missing details, and enquiry completion against your current baseline.

**What we never claim:** conversion lifts, savings, capacities, live stock or engineering approval.

---

## 12. After approval

1. Move the approved strings into `src/content/copy.ts`, a plain typed object with no CMS and no new dependency. Point the scenes, `intake.ts`, the assistant panel, `simulated.ts` prompts and `demo/script.ts` captions at it.
2. Fix the "~" in Plan8 numbers app-wide and the "Compare options" CTA mismatch. Both are small and safe.
3. Re-render the film if the captions change.
4. Re-run verify, test:browser and test:demo. Some tests match button labels (e.g. `data-cta` is stable, but visible text checks may need updating).

---

## 13. Round 3: needs-led directions (2026-12-05) · **approved and shipped: 1 · Quote-ready + the four fixes (session 12)**

The founder chose direction 1 and the four fixes. The label and assistant refinements in the audit were not approved and have not been applied. Note: the “personalised” spelling was only in a code comment, not on the live button.

**Preview:** `npm run dev` → <http://localhost:5196/art-direction/> (round 3 is now the default; `?round=2` / `?round=1` keep the identity rounds). Everything is set in the approved identity (E · Pin-screen, D1 type). All figures are computed from the sample data. **Nothing in the app has changed.** Strings live in `src/art/copy3.ts` until a direction is approved.

**Brief:** three directions built on customer needs, not AI. Each one is set on the landing hero, value lines, conversation, CTA progression, quotation journey and film captions. Data labels and assistant rules are shared.

| | 1 · Quote-ready (**recommended**) | 2 · Trade-off | 3 · Whole cost |
|---|---|---|---|
| Need | Get an accurate quote without follow-up rounds | Fit the floor without boxing in picking | Spend wisely, no late costs |
| Headline | Every racking quote starts with the same questions. *Answer them here first.* | Reach every pallet, *or fit more in?* | See what your racking costs, *and what the price leaves out.* |
| Primary CTA | Start my brief | Plan my floor | Plan within my budget |
| Film opener | Every racking quote asks the same questions. | Every pallet within reach, or more pallets in the space? | The racking price isn’t the whole cost. |
| Main risk | Longest headline (three lines in the 40% panel) | Headline doesn’t say “racking” alone | Leads with prices that are all sample data |

**Why 1:** it names the buyer’s job (get a price), every claim maps to a working feature (questions, unknowns, brief), and it matches what a supplier pilot would measure (fewer follow-up emails).

### 13.1 New research this round (desk, 2026-12-05)

Mostly supplier pages with a sales interest. No buyer interviews; Reddit still blocks automated reading.

- **Permits are a separate timeline.** “Permits will be required for most pallet racking projects”: 3–7 weeks, plus 2–3 weeks for drawings and seismic calculations (a supplier planning guide). City thresholds vary by rack height ([Brea](https://www.cityofbrea.gov/DocumentCenter/View/17785/Storage-Rack_2025), [Boise](https://cityofboise.org/departments/fire/fire-prevention/permits/business-and-occupancy-related/high-piled-storage-permit/), [Fresno](https://www.fresno.gov/wp-content/uploads/2024/05/STORAGE-RACKS-SUB-REQUIREMENT.pdf)).
- **Quotes aren’t comparable by default.** Give suppliers identical specs; compare cost per pallet stored ([SJF](https://www.sjf.com/blog/?p=434), [MH-USA cost guide](https://mh-usa.com/pallet-rack/cost-pricing/)).
- **Opening prices leave things out:** layout and engineering, freight, unloading, permits, seismic review, protection, installation ([MH-USA](https://mh-usa.com/?p=409172), [AK Material Handling](https://www.akequipment.com/10-things-to-consider-before-you-buy-industrial-pallet-racks/)).
- **Start from the pallet.** Estimators ask pallet size, weight, how many to store, or “store as many as will fit” ([Cisco-Eagle estimator](https://webtools.cisco-eagle.com/rack/), [FAQ](https://www.cisco-eagle.com/topic/faq-pallet-rack)).
- **“It fits” isn’t “it’s rated”.** Forum users report mismatched teardrop parts fitting “with some persuasion” ([Garage Journal](https://www.garagejournal.com/forum/threads/pallet-rack-id.546032/post-11163461)). Sellers say to check specs before mixing brands.
- **Lead time depends on rack type:** selective “24 hours to 6 weeks”, drive-in 6–10 weeks in one vendor’s guide ([Cisco-Eagle](https://www.cisco-eagle.com/topic/faq-pallet-rack)). Not used as a claim.

### 13.2 Fixes to apply whichever direction wins

These are errors, not style: the UK spelling in “Request a personalised quote” (Brief.tsx), the UK spelling in “palletised” (fields.tsx), the header chip “Simulated AI” (should be “Simulated assistant”), and the badge “Fits what you said”, which reads as a physical-fit claim (should be “Matches your answers”). The full audit, with refinements to field labels, assistant follow-ups (no “SKUs” or “LIFO”) and “enquiry” → “quote request”, is in `AUDIT` in `src/art/copy3.ts` and in section 01 of the preview.

### 13.3 After approval

1. Move the chosen direction’s strings into `src/content/copy.ts`, and add the scene strings that are still inline (Brief, Discovery, Intake, Understanding, Refine, App header).
2. Apply the 13.2 fixes and the shared label changes (`QUOTE_FIELDS` labels and hints in `state/derive.ts`, plus the field placeholders).
3. Update the `simulated.ts` follow-ups. Keep the prompt intent order so `verify` still passes.
4. Update the film captions in `copy.ts` (slots unchanged), re-record the MP4s, and re-run verify, test:browser and test:demo. Some visible-text checks will need new labels.

## 14. Round 4: hero value proposition (2026-12-06) · **approved and shipped: angle 3**

The founder found the round-3 hero read as homework ("answer questions") with no value proposition. Three angles were previewed in the working app (`src/art/copy4.ts`, `/art-direction/`): 1 · See it before you call, 2 · New or used side by side, 3 · One brief, a real quote. **Angle 3 is live:** "Get a racking quote *without the back-and-forth.*", with a one-line sub and a proof strip that reads the sample layout in the 3D view (spaces, new and used estimates, all computed). The four question tags were removed from the welcome screen. The film opener ("Every racking quote asks the same questions.") was not changed.
