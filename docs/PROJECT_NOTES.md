# FORMIQ — full project notes

The detailed write-up that used to live in the README: brand, demo walkthrough, film beats, architecture, motion, test results and known limitations.

**Spatial commerce intelligence. Intelligence takes shape.** (Formerly *RACK*.) A landing-page hero that turns into a planning workspace for warehouse storage equipment. A customer arrives at a slowly turning 3D warehouse, answers three quick questions (or just describes their space), sees two illustrative layouts assemble, fine-tunes new versus used, and leaves with a project brief they can send. Everything happens in one screen: the scene on the left, the warehouse on the right, the assistant docked underneath.

> **Fictional prototype.** FORMIQ is a concept, not a real company. The equipment, prices, quantities and project details are illustrative sample data, not supplier information. The assistant is a **deterministic simulation**, not a live AI model. Nothing you type leaves the browser, and the quotation request is never sent anywhere. The pallet counts come from an illustrative sketch. They are not a storage capacity or a layout design.

## Brand (direction E · Pin-screen)

From `docs/ART_DIRECTION.md` and two rounds of studies (`/art-direction/`, dev only):

- **Wordmark:** capital FORMIQ drawn from vertical rods that exist only where letters are lit, over a faint bed of unlit rods; the *I* is the accent. **Symbol:** six rods whose heights draw an F (`src/brand/Wordmark.tsx`, `public/favicon.svg`).
- **Type (pairing D1, all SIL OFL, local WOFF2 in `src/assets/fonts/`, 131 KB total):** Handjet for headlines (weight 300, element shape 2: letters built from modular rods), TASA Orbiter for the interface (real tabular figures), Uncut Plan8 for data and labels. Licences ship in `public/fonts/licenses/`. Chosen in `/typography-lab/` (dev only), which compares 16 licence-verified UNCUT.wtf fonts in ten pairings; research and scores in `docs/TYPOGRAPHY_RESEARCH.md`.
- **Colour:** carbon `#101113`, graphite `#202226`, steel `#555A63`, chalk `#E9E8E3`, and one accent, signal blue `#5B7CFF`, used only for the assistant, selection and changes the assistant made. Tokens live at the top of `src/styles/app.css`.
- **3D:** a studio model of matte graphite floor, brushed steel and chalk pallets; blue only where the assistant acted. Forklift paths are neutral.
- **Motion:** Intent → Structure → Form. The film ends with a pin-screen reveal: rods rise in a fixed order, so every play is identical.

## The idea

Preparing a quote for warehouse racking is hard for buyers. You need clear height, pallet sizes, loads, layout and budget, and most buyers don't know which of those matter until a salesperson asks. FORMIQ tests one hypothesis: **conversation can gradually assemble a discovery workspace and a structured enquiry.** Each answer is text plus a visible set of changes.

It combines three layers:
1. **Conversation.** A particle orb shows the assistant's state: listening, thinking, responding, done or unavailable. It's built in raw WebGL, and the SmoothUI Siri Orb is the fallback when WebGL isn't available.
2. **Data.** Rod-field charts show where the budget goes and what new versus used equipment costs.
3. **Space.** A procedural Three.js warehouse (React Three Fiber + Drei) uses an orthographic camera, two illustrative layouts and racks you can select.

This is a design hypothesis. It is not a measured conversion improvement.

## Run it

```bash
npm install
npm run dev          # http://localhost:5196
npm run build        # typecheck + production build → dist/
npm run verify       # 123 pure-function checks (Node ≥ 23)
npm run test:browser # 98 browser interaction checks (needs dev server + Google Chrome)
npm run test:a11y    # accessibility audit: axe-core WCAG 2.2 AA + keyboard/focus/reflow (needs dev server)
npm run shots        # desktop + mobile screenshots → screens/
```

Add `?no3d` to the URL to force the 2D fallback sketch.

**Arrival (first visit).** A first visit opens on a 2.6-second branded arrival (see *Motion* below). A reload in the same tab gets a short 0.6-second version. URL switches:

| URL | What you get |
|---|---|
| `?arrival=replay` | the full arrival again, for recording (doesn't mark the visit as seen) |
| `?arrival=demo` | the same, with analytics tagged `demo` so it never counts as a customer session |
| `?arrival=off` | no arrival at all (useful for scripted checks) |

`/arrival-lab/` (dev server only) holds the motion studies it was chosen from: A, B, C, A+C and the three Blocky variants.

### Deploy to Vercel (with PostHog analytics)

1. Create a free PostHog project and copy its **project API key** (starts with `phc_`; it's public by design). Note the region you picked (US or EU).
2. In Vercel → Project → Settings → Environment Variables, add `VITE_POSTHOG_KEY` = that key and `VITE_POSTHOG_REGION` = `us` or `eu`. They're read at **build** time, so redeploy after adding or changing them.
3. Deploy (Git import or `npx vercel`). `vercel.json` sets the Vite build and relays `/ingest/us/*` and `/ingest/eu/*` to PostHog on the app's own address, so ad blockers that block posthog.com don't drop events. Works on the free `*.vercel.app` address; no custom domain needed. `.vercelignore` keeps private docs and local media out of the upload.
4. Check: open the deployed site in a normal tab (no `?internal`), click through to the brief, press Download PDF and Email me a copy, then look at PostHog → Activity. Events appear within about a minute.

Without the key nothing is sent. Only customer sessions reach PostHog: `?internal`, `?arrival=demo`, the film and dev builds never do, and browsers sending Global Privacy Control are skipped. No cookies or storage are used, events are anonymous (no person profiles), and the address typed into "Email me a copy" never reaches analytics.

### Demo mode (a 2-minute walkthrough)

1. **01 Welcome.** The sample warehouse settles in from a high angle and slowly orbits. Click **Plan my warehouse**. (Or **Explore an example** to jump straight to the options.)
2. **02 Your needs.** The racks lift away, leaving an empty planning canvas. Answer three questions with a tap: *A few products, in bulk* → *Some can sit behind others* → *Used, if it saves money*. Each answer flies into "So far". *Skip — I'm not sure yet* is always there.
3. **03 Summary.** Your answers come back as facts you can click to edit; what's still unknown is listed with the reason a supplier needs it. The building shows its areas: storage, loading and staging, office, dock doors. It suggests the *More spaces* layout because of what you said.
4. **04 Options.** Click **Explore storage options**. The racks drop in, row by row. Two cards compare *Standard* and *More spaces* in plain words, and the one that matches your answers says **Fits what you said**.
5. **05 Fine-tune.** Click **Compare options**. Switch new/used on the chart, switch layouts, and watch **What changed** list each change; **Undo** reverses the last one. Ask one of the questions, e.g. *Can I reduce my budget by buying used equipment?*
6. **06 Project brief.** Click **Review my project**. The brief assembles: the plan, your requirements (editable), equipment and illustrative cost, open questions. **Request a personalized quote** reveals demo-labelled contact fields; **Send request** confirms that nothing was sent.

At any point you can type into the assistant instead. *"How can I maximize storage?"* from the first screen jumps straight to the options, with the denser layout drawn. *"Will these beams hold 3000 lbs?"* is refused and flagged for a specialist.

## The film (`/demo/`)

A 50-second, problem–solution launch film that plays the real app: **http://localhost:5196/demo/**

| Time | Beat | What actually happens in the app |
|---|---|---|
| 0–6.5 s | *Every racking quote asks the same questions.* | Blocky appears and thinks while racking jargon drifts in around it and the line holds (~3 s). Blocky takes the jargon in, and the approved arrival (C1) builds the F ("Your space, worked out."), flies the floor into the 3D view and docks Blocky as the page appears |
| 6.5–12.5 s | *Start with what you know.* | The cursor clicks the assistant box; the customer's sentence types in; the cursor clicks Send |
| 12.5–18.5 s | *What you said goes in the brief. What you didn't stays open.* | The simulator extracts floor area and budget; Summary shows the building's areas; the cursor clicks *See layouts for this* |
| 18.5–27.5 s | *Two layouts. Each one gives something up.* | Racks assemble; the cursor picks *More spaces*; the camera moves in; the cursor clicks *Compare new and used* |
| 27.5–36.5 s | *Used steel: $10,320 less in this sample.* | "Can we reduce the cost with used equipment?": steel, chart and list update together; the cursor clicks *Review my brief* |
| 36.5–44 s | *What's known. What's not. What it costs.* | The cursor clicks *Preview sheets*; the whole first sheet fills the screen (slow push-in, caption on one line beneath it); the cursor points at *Download PDF*, clicks *Close*, then points at the quote button (nothing is submitted) |
| 45–50 s | *Your space, worked out.* | The page goes dark, Blocky flies from its dock to centre, the FORMIQ wordmark rises beneath it and Blocky smiles |

- **The cursor** is drawn by the film (signal-blue arrow, accent ripple on each click); it only goes to controls the app really has. The real pointer stays hidden in presentation mode.
- Every beat is a real app action or a question to the same simulated assistant (`src/demo/script.ts`). Nothing in the film is a feature the app doesn't have.
- The film runs on its own page with its own store, so it never touches a live session. Nothing is stored or sent.
- **Controls:** play/pause (Space), replay (R), chapters (click a dot, or ← →), captions (C), fullscreen (F), hide controls (H), exit to the live app. Jumping to a chapter resets the app and replays earlier steps instantly, so each chapter starts from the right state.
- **Recording:** open `/demo/?present` (no controls, hidden cursor) in a 1920 × 1080 browser window or fullscreen, start macOS screen recording (Cmd+Shift+5), then click *Watch the experience*.
- **Rendered video:** `node scripts/browser/record.mjs "http://localhost:5196/demo/?present" screens/formiq-film-1920x1080.mp4 1920 1080` (vertical: `… screens/formiq-film-1080x1920.mp4 540 960 2`). Plays the film in headless Chrome and encodes a 30 fps MP4 with ffmpeg. Capture runs in real time, so close heavy apps first: with a DAW open it captured ~8 fps and looked jerky; with it closed, ~38 fps. The film keeps wall-clock time (GSAP lag smoothing is off), so a slow machine drops frames rather than stretching the film.
- `npm run test:demo` (19 checks, including the arrival opening and the sheet caption sitting below the sheet) covers chapters, replay, pause, presentation mode, the brief sheets in the final scene and demo-only analytics; `npm run film` saves a frame per beat to `screens/film/`.

## What's in it

### The story

Maria leased an empty warehouse, about 100 × 100 ft, and has around $60k for pallet racking. She doesn't know what to buy, or the 13 things a supplier will ask before quoting. The hero walks her from curiosity to a brief she can send:

| Scene | How she feels | What she does | What the warehouse does |
|---|---|---|---|
| **01 Welcome** | Curious | Reads one promise, clicks *Plan my warehouse* | A finished sample warehouse slowly turns |
| **02 Your needs** | Reassured | Three tap-to-answer questions, "not sure" allowed | Racks lift away to an empty canvas |
| **03 Summary** | Recognised | Checks what we understood, edits it, sees what's missing and why | The building's areas light up |
| **04 Options** | Delighted | Compares two layouts in plain words | Racks drop in, row by row |
| **05 Fine-tune** | In control | Tries new vs used, switches layout, asks questions, undoes | Steel changes finish, racks glide and swap |
| **06 Project brief** | Confident | Reviews and edits the brief, compares options, downloads it or emails a copy (simulated), then requests a quote (simulated) | Holds the final plan; a still of it goes on the brief |

One bright button per scene; the alternative is always quieter. Contact details are asked for only after she chooses to request a quote, and they are never stored or sent.

### The project brief (scene 06)

The outcome of the journey is a brief the buyer owns, whether or not they ask for a quote.

- **In the app:** the plan, requirements (editable), equipment with an illustrative cost breakdown, the four options side by side (plus your edited plan), open questions, notes, recommended next steps and an optional clarity question.
- **Download PDF:** two landscape sheets (11 × 8.5 in) drawn like a drawing set: framed border with zone references, numbered views and a title block. Sheet 01 has a schematic plan with dimensions and row tags, a still of the 3D view, the headline and the options table. Sheet 02 has the requirements (what's open and why), the equipment schedule, the illustrative estimate, a typical bay elevation and next steps. **Preview sheets** shows them in the app. *Download PDF* opens the browser's print dialog; choose *Save as PDF*. No email is needed, and no library was added.
- **Email me a copy:** asks only for an address, with no marketing opt-in. In this demo it is labelled a simulation and nothing is sent.
- **Request a personalized quote:** one dominant button. The contact step shows what the supplier would receive and what happens next, and needs an email and an explicit consent tick. The send is simulated; nothing leaves the browser.
- Every figure is marked *illustrative, not a quotation*, and engineering items (capacity, anchoring, code) are referred to a qualified specialist.

### Measurement

A small typed analytics layer (`src/measure/`) records 14 journey events with an anonymous in-memory session ID. Properties are limited to enums, counts and flags, and an allow-list strips anything else. Demo playback and internal testing are tagged separately and can't reach a customer destination. Simulated email and quote sends are never recorded as "sent" or "submitted". In development, events print to the console (or add `?analytics`). Metrics, triggers and the go-live checklist are in [docs/METRICS.md](docs/METRICS.md).

### Supported conversations

| Question | 3D | Shortlist and brief | Charts |
|---|---|---|---|
| Maximise storage | Switches to *More spaces*, frames the drive-in block, lights up selective and drive-in racks | Highlights both rows, flags clear height and SKU profile | Headline and both chart rows update |
| Selective vs drive-in | Frames both rack types | Opens the compare cards, flags the application | — |
| Buying used | Changes the steel finish (geometry stays the same), returns to the overview | Eligible lines switch to used and are highlighted | Chart moves to the *used* row |
| Cost contributors | — | Highlights the top two categories | Their equipment tiles are emphasised |
| Missing information | — | Flags every unknown field and opens the enquiry | — |
| *Load or safety questions* | — | Guardrail: no rating is given and specialist fields are flagged | — |
| *Facts in any message* | — | Extracted into the brief (stated facts only) | — |

## How it's built

React 19 · TypeScript · Vite 8 · Tailwind 4 · GSAP · motion · **three 0.187 · @react-three/fiber 9 · @react-three/drei 10** (all MIT).

```
src/data/equipment.ts      Illustrative catalogue + sample project (no load ratings, by design)
src/state/                 types · reducer · scenarios (layout × condition) · derive (pure maths) · validate · store
src/scene/layout.ts        Pure, deterministic rack geometry; shared by the 3D scene, the 2D fallback and verify
src/scene/WarehouseScene   Three.js scene (lazy-loaded): instanced racks, ortho camera rig, DOM label projector
src/ai/                    ConciergeAdapter · simulated responses · extraction · apply (action gate)
src/charts/                Rod fills + BudgetCompare (new vs used) + RodField
src/journey/               intake (3 questions) · stages (which scene an answer belongs in) · fields · ui (heading + CTA bar)
src/journey/scenes/        Arrival · Intake · Understanding · Discovery · Refine · Brief
src/app/App.tsx            The hero shell: header + progress 01–06, context panel, visual workspace, docked assistant
src/components/            Stage (+ FloorPlan fallback) · Details · Shortlist · Compare · Assistant · ParticleOrb
src/components/smoothui/   Siri Orb, installed from the SmoothUI registry (MIT)
scripts/verify.ts          Pure-function checks
scripts/browser/           CDP-driven interaction tests and screenshots
```

**Two presets, kept apart.** *Layout* (selective or high-density) decides the geometry. *Condition* (new or used) decides only the price and the finish. Verify checks that changing the condition never moves a rack.

**One journey state.** The current scene, how far the customer has reached, their intake answers and an undo history live in the same store as everything else. The customer can go back to any scene and forward one at a time; the assistant only ever moves them forward, to the scene where its answer is visible. Changes to the plan are undoable; moving between scenes isn't a change.

**One source of truth.** Rack geometry comes from `scene/layout.ts`. Numbers come from `state/derive.ts`. The 3D scene, the 2D sketch, the charts, the headline *and the assistant's sentences* all read from those two places, so nothing can disagree.

**The 3D layer:**
- **Procedural geometry.** The scene uses only boxes. Steel and pallets are two instanced meshes, so the high-density layout's racks and roughly 370 pallets render in a handful of draw calls.
- **Camera.** It's orthographic, with an isometric and a top view. Zoom is computed by projecting the target's bounding box; focusing on part of the plan never zooms past 1.3× the whole building.
- **Modes follow the journey.** *Showcase* (the sample, slowly orbiting until you touch it), *plan* (empty canvas), *zones* (storage, staging, office and docks as dashed plates with labels) and *racks*.
- **Labels and the rack callout** are ordinary DOM. A small projector positions them each frame. Drei's `<Html>` was dropped because it mounts a separate React root per label, which crashed on unmount with React 19.
- **Loading and fallback.** The scene loads lazily. An error boundary, a WebGL check and the Suspense fallback all show the same geometry as a 2D SVG sketch.

**Connecting a real LLM later.** Implement `ConciergeAdapter.respond()` on a server and return the same `AssistantResponse` JSON. That JSON holds the text blocks plus actions such as `setLayout`, `setCondition`, `focusScene` and `highlight`. `ai/apply.ts` drops any unknown action, layout, scene target, item or field. The model can only *describe* UI changes from a closed vocabulary. It never generates geometry.

### Art direction

The references in `references/` set the visual and motion language:

- **Night digital twin** (the city still):
  - a navy world with frosted-glass racks and crisp light edges;
  - glowing **amber forklift paths** with small dashes travelling along them;
  - a **blue glow rising from the base** and sparse **white light beams** on the racks the assistant mentions.
  - Colour has exactly two jobs: blue glow means *the assistant did this*, and amber means *flow*. Everything else is glass and steel.
- **Rod field** (the rod still): volume is built from vertical rods.
  - The hero shows the pallet spaces as rods, one rod for about 3 spaces. Tall bright rods are pallets a forklift can reach directly; short blue rods sit behind another pallet.
  - Chart bars and category swatches are filled with rods at a fixed spacing per category, lit from the top.
- **Motion clip**: outlines come first, then the solid pieces arrive.
- **Orb clips** (`orb-motion*.mov`): the assistant is a cloud of about 9,000 particles. Each state is a different arrangement of the same particles:
  - **Ready:** blue-violet ribbons stream and fold inside a sphere.
  - **Listening:** the ribbons breathe.
  - **Thinking:** the grains agitate like sand on a vibrating plate.
  - **Responding:** the sand settles into a 12-point star lattice.
  - **Unavailable:** the particles grey and sink like ink settling.
  - Particles arrive at staggered moments, so a change looks like matter settling rather than a crossfade. Particle count and brightness scale with the orb's size.
- **Ink texture**: a fine film grain moves over the 3D stage and the orb panel. It's turned off with reduced motion or reduced transparency.

### Motion

- **Arrival (first visit): "Blocky builds it".** Blocky appears alone and thinks for 1.35 s, long enough to settle into its thinking pose and show a full ripple and most of a scan sweep (the sweep is phase-locked so it always starts at Blocky's edge). A pin field spreads beneath it, the FORMIQ "F" draws itself on an isometric floor and stands up, and Blocky smiles at it while *Intelligence takes shape.* rises once. The floor then flies to the visual pane and lands in exactly the pose of the real 3D camera. The F's rods lie down onto the sample layout's rack rows, and the real racks drop onto those footprints. Blocky flies into its dock, the rod lockup builds in the top bar, and the headline and **Start my brief** follow. About 2.6 s in total, with the CTA on screen at about 2.3 s after navigation (production build, headless Chrome). Session 16 lengthened only the thinking phase (+0.75 s); see HANDOFF for the research behind the number.
  - **Real loading only.** It waits for nothing but the fonts (Blocky "thinking" is the indicator, capped at 900 ms). The 3D scene loads in parallel; if it's late or fails, the page is already usable and the 3D view arrives on its own.
  - **Never in the way.** The page underneath is the real page from the first frame (opacity only, so no layout shift). The overlay takes no pointer events and no focus. **Skip intro** is the first Tab stop. Escape, any click or tap, or a scroll ends it at once; a click on the CTA skips *and* acts. A 6-second watchdog guarantees the page is never left hidden.
  - **Returning visits** (same browser session) get a 0.6-second stagger with no brand sequence. Moving between journey steps never replays anything. The only thing stored is `sessionStorage formiq.arrival.v1 = "1"`.
  - **Reduced motion:** one 200 ms fade, nothing moves.
  - Code: `src/arrival/` (plan, gate, intro, CSS). The 3D scene reads one tiny gate (`sceneGate`) so it holds its own construction until the hand-off.
- **Scenes.** Each scene's content rises in with a short stagger. An intake answer flies from the option into "So far" (FLIP). Facts that just changed pop once.
- **Assembly.** On load or a layout change, thin outlines draw onto the floor and shrink into place. Then each rack **drops in with weight**, row by row. Gravity pulls it down, it bounces slightly, squashes on contact, and its shadow tightens as it lands.
- **Change.** Racks that stay glide to their new position on a critically damped spring. Racks that go lift and shrink away. Light beams grow upward once a rack has landed.
- **Focus.** When the assistant points at something, a thin ring closes in around it and its footprint draws, while the camera eases over. Any drag or zoom takes over immediately.
- **Data.** Rods rise from their baseline in a stagger, bars grow one segment after another, and money and pallet figures count up. Each answer replays its actions one at a time in the trace.

Under `prefers-reduced-motion`, everything appears in its final state: no drops, no moving dashes, no growing rods. Answers and numbers appear instantly.

## Tested

- `npm run build`: typecheck and production build pass. The 3D chunk is split out and loads lazily.
- `npm run verify`: **123/123 pass** (session 15 updated the event count to 19 and added a check for the arrival events) (session 13 added 21 checks for the brief model, the supplier handoff's consent gate and the analytics allow-list, deduplication and mode isolation). On top of the research figures, geometry, reducer, extraction, routing and action-gate checks, 20 journey checks cover:
  - stage rules (can't skip ahead, can go back, the assistant never moves you backwards);
  - intake answers becoming requirement fields, "not sure" staying unknown, the used answer pricing used steel without moving a rack;
  - the fitting layout being preselected on first entering Options;
  - the example shortcut, skip, and undo (one step, two steps, nothing to undo);
  - every suggested question landing on a later scene.
- `npm run test:browser`: **98/98 pass** (session 15: the storage check now allows only the arrival's session flag) (session 13: download/preview/email/feedback, the consent-gated quote step and the event stream) in headless Chrome, on both the dev server and the production build (`vite preview`), with zero console errors.
  - **Journey (2D fallback):** all six scenes end to end, the intake with Previous question, editing and validation, the preselected fit, undo, keyboard stepper and toggle, inspect, orb states, the five conversations, guardrail, fallback, cancel, outage and retry, the contact step (cancel, send, nothing persisted), going back, the assistant jumping ahead, reset and the example.
  - **3D stage (WebGL):** canvas, DOM labels, the zones labels, the callout, top view, layout switches.
  - **Reduced motion, keyboard and mobile:** Tab reaches the primary button and the composer; mobile has no overflow, a visible CTA bar, and the sheet (scrim, inert page, drag, flick).
- `npm run test:a11y`: **41/41 pass** (session 14). axe-core 4.14 runs the WCAG 2.0/2.1/2.2 A + AA rules on 25 states (every scene, editing, email and quote errors, the sheet preview, the conversation, the film) on desktop and mobile, plus keyboard reach, a visible focus ring on every Tab stop, the sheet dialog's focus trap and Escape, form errors announced, reflow at 320px, pinch-zoom allowed and reduced motion. Automated checks find roughly a third to a half of real issues: a screen-reader pass (VoiceOver) by a person is still needed.
- Visual review of every scene at 1440 px and 390 px, plus the `?no3d` fallback.

## Known limitations

- **Not a layout tool.** The sketch models no clearances, flue spaces, column grids, sprinklers, structural rules, collisions or forklift paths. Pallet counts are counted from the drawing and are not a capacity.
- **The assistant is simulated.** It uses keyword and regular-expression matching. Paraphrases outside its patterns get the fallback answer.
- **Charts.** The Dither Charts and Mono Charts site returned HTTP 429 on every attempt, so the rod-field charts are hand-built behind `src/charts/` (`dither.ts` keeps its name so imports stay stable).
- **Reference material.** `references/` holds third-party images and a video, used only as art direction. Keep it out of any public repository or deploy unless you have the rights.
- **Dev-only console notice.** three.js logs a deprecation for `THREE.Clock`, which comes from inside React Three Fiber. It's harmless.
- **Sample building.** The size the customer gives goes into the brief, but the 3D sketch stays the labelled 100 × 100 ft sample.
- **Contact fields are demo-only.** They live in memory until "Send request" and are then cleared; nothing is stored or transmitted. The email-a-copy address is cleared on submit.
- **Download is the print dialog.** "Download PDF" relies on the browser's *Save as PDF* (Chrome, Edge and Safari all offer it). The sheets are sized for 11 × 8.5 in landscape. On A4 the browser scales them to fit. Checked in headless Chrome (`Page.printToPDF`) only.
- **3D still.** The brief's 3D image is whatever the camera showed last. Without WebGL the sheet says so, and the plan carries the same racks.
- **Analytics goes to PostHog only when configured.** With `VITE_POSTHOG_KEY` set, customer sessions are sent through the `/ingest` relay; otherwise events reach only the console and an in-memory buffer. The session ID lasts one page load, so a reload counts as a new visitor. "Download PDF" counts the print dialog opening, not a saved file. The email copy is still simulated: `email_brief_requested` is recorded, but no email is sent and there is no spam protection yet (needed before switching it to real delivery).
- **Arrival hand-off is aligned by maths, not by reading the camera.** The intro floor uses the same framing formula as the 3D camera rig, so it lands on the real building to within a few pixels at 1440 × 900 and 390 × 844. If the camera framing code changes, `sceneFrame()` in `src/arrival/ArrivalIntro.tsx` must change with it. The slow showcase orbit is held until the hand-off for the same reason.
- **Arrival Blocky is a temporary second character renderer.** The docked Blocky is small and clipped by its panel, so the intro draws its own large Blocky for about 2 s, lands it exactly on the docked one and disposes it. There is no second warehouse renderer.
- **Not tested:** screen readers, Safari, Firefox, physical touch devices, and low-end GPUs. Testing used headless Chrome only.

## Reusable for the AI Concierge business

These parts are reusable:
- the `ConciergeAdapter` contract and its action gate;
- extraction with explicit unknowns;
- the quote-readiness model;
- the safety guardrail;
- the simulated enquiry handoff;
- the causality trace;
- the layout × condition split (geometry presets versus price presets);
- the pure geometry function with a 2D fallback;
- the DOM label projector for any R3F scene.

The 3D warehouse is the Day 006 creative layer. A client deployment would reuse the assistant and enquiry inside the client's own website, and add a sketch only if they want one.
