# FORMIQ (formerly RACK) — Session handoff

Update at the end of every session. The format mirrors the business PROGRESS.md handoff so the founder can merge it.
This file never edits `docs/business/` directly.

---

## Session 18 · 2026-12-06 · Film soundtrack + sharper render for social

**Asked:** add music and sound effects to the landscape film before posting it on social (X first). Founder can produce in Ableton (Live 11) and wanted references, sample-pack direction, and timing to match, then went with a Suno track instead.

**Done:**
- **Direction:** minimal electronic with detailed UI sound design (references for feel: Max Cooper, Ryoji Ikeda / Alva Noto, Rival Consoles / Kiasmos, Jon Hopkins, Apple/Linear/Stripe launch films). Use minimal or microhouse, glitch/IDM, ambient and UI/foley packs. Avoid trap, EDM drops, lofi and epic orchestral. 120 BPM, D minor; Blocky gets a signature "blip".
- **Ableton kit** in `screens/audio-kit/`: five MIDI layers (pad, drums, bass, build arp, FX one-shots), one multitrack file `00-FORMIQ-all-parts.mid` with a cue-guide track and markers, a guide click WAV, a preview MP4, and a README with the FX Drum Rack pad map. Generator: `screens/audio-kit/tools/make_kit.py`.
- **Suno prompts:** full style, exclude and section prompts with a vibe, instruments and timestamps for each section. The founder generated "D Minor Resolve" (saved as `screens/audio-kit/suno-d-minor-resolve.mp3`, 52.0 s, -14.3 LUFS).
- **Sharper render:** captions looked soft because the film is recorded at 1× DPR with JPEG frames. Re-recorded at 2× (3840×2160 capture), downscaled to 1080p, JPEG quality 100, CRF 14 → `screens/formiq-film-1920x1080-2x.mp4` (37.9 fps captured, 0 console errors). Recorder copy: `screens/audio-kit/tools/record2x.mjs`. The repo's `scripts/browser/record.mjs` is unchanged. The improvement is modest (cleaner small text, fewer JPEG specks); see `screens/audio-kit/caption-compare.png`.
- **Final file to post:** `screens/formiq-film-1920x1080-2x-music.mp4`. 1920×1080, 30 fps, H.264 + AAC 320k, 53.6 s, -14.8 LUFS, true peak -1.2 dB. The Suno track is delayed 1.3 s. Measured sync: hero 5.67 → hit 5.70 · paper brief 38.23 → 38.20 · app brief 42.93 → 42.95 · logo 45.13 → 45.45.

**Watch out:**
- The cue times in the Ableton kit, its README and the Suno prompts were measured on the **pre-round-2 cut** (session 17 round 1). The round-2 film runs about **1.3 s later** throughout. Current cuts: 5.7 hero · 11.7 · 18.2 · 24.7 · 32.0 blue rods · **38.2 paper brief** · 42.9 · 45.1 logo. Shift the kit by +1.3 s (or regenerate with `make_kit.py`) before using it again.
- `screens/formiq-film-1920x1080-music.mp4` (1×, music not delayed) is **1.3 s out of sync. Don't post it.**
- The first 1.3 s of the final file is silent, because the music starts with the intro visuals. Trim the start if sound from frame one is wanted.
- The Suno prompt title uses the old signature "Intelligence Takes Shape". The signature is now "Your space, worked out."
- Posting Suno music commercially needs a paid Suno plan. `screens/` is git-ignored, so all of this is local only.

**Open:** founder review of the final MP4 with sound; optional start trim; a vertical or square cut with music (the vertical film still predates the session 17 re-cut).

---

## Session 17 · 2026-12-06 · Film re-cut (landscape)

**Asked:** re-record the demo video; founder feedback on the landscape cut: the word-stack opening had no subject, use the Blocky arrival as the entry, captions too narrow (wrapping after ~3 words), the sheet caption covered the sheet, end with Blocky as well as FORMIQ. Vertical out of scope.

**Done:** opening rebuilt around Blocky (jargon drifts in, problem line, Blocky thinks and takes the jargon in, then the approved C1 arrival plays via `ArrivalIntro film` mode; `Shell arrival={false}` on the film page). Captions 15ch → 27ch. Sheet beat: the whole first sheet with a slow push-in, its caption on one line beneath it, held ~5 s. Ending: Blocky flies from the dock to centre, wordmark rises beneath, Blocky smiles. Film is now ~48 s. GSAP lag smoothing off in the film (it was stretching recordings). Rendered `screens/formiq-film-1920x1080.mp4` (52 s incl. end hold, ~38 fps captured).

**Checks:** typecheck ✅ · verify ALL PASS · test:browser 98/98 · test:demo 19/19 · 0 console errors.

**Round 2 (same session):** founder replaced the brand signature "Intelligence takes shape." with **"Your space, worked out."** (`COPY.brand.signature`: film end card and the live app's arrival) and the sheet caption with **"What's known. What's not. What it costs."**. The opening holds ~3 s on the problem line while Blocky thinks. A film-drawn cursor (signal blue, accent click ripple) now travels to every control the film uses. The sheet's own bar (Download PDF, Close) was hidden under the app's top bar in the film; it now shows. Re-rendered: 53.6 s file, ~56 fps captured. Checks: verify ALL PASS · test:browser 98/98 · test:demo 19/19 · 0 console errors. The dev study pages (`/art-direction/`, `/typography-lab/`, `/arrival-lab/`) still show the old line.

**Open:** vertical MP4 (`formiq-film-1080x1920.mp4`) is from earlier today, before this re-cut; the vertical layout has not been reviewed with the new opening/ending. The /demo/ landing now shows the empty sample building (racks drop during the film's arrival).

---

## Where things stand · updated 2026-12-05 (after session 12)

**Status:** working local prototype of FORMIQ (fictional brand, sample data, simulated assistant). Not deployed. The folder is a git repo with no commits yet (everything is untracked). Confirm git-ignores for `docs/business/` and `docs/private/` before the first commit.

**What a visitor can do today:** a six-scene journey (welcome → needs → summary → options in 3D → fine-tune → project brief) with a simulated assistant, plus a 45-second film at `/demo/`.

**Copy (approved, session 11):** direction A, outcome-led. Headline "Find racking that fits your warehouse." Film captions use sequence 1, problem-led. All interface copy lives in `src/content/copy.ts`; edit that file, not the scenes. Rationale and the alternatives are in `docs/COPY_DIRECTION.md`.

**Brand system (approved):**
- Identity: direction E · Pin-screen. Rod wordmark and rod symbol, signal blue `#5B7CFF` accent.
- Type: pairing D1 · Handjet (display) / TASA Orbiter (interface) / Uncut Plan8 (data). Local WOFF2, 131 KB total, licences shipped.
- Motion: Hairline rules for hover; GSAP for scenes; reduced motion respected throughout.

**Dev-only study pages** (not in the build):
- `/art-direction/`: identity rounds 1–2.
- `/typography-lab/`: 16 UNCUT fonts, ten pairings, plus a Copy tab comparing messaging directions.
- `/character-lab/`: assistant character options.

**Last checks (session 11):** typecheck ✅ · build ✅ · `verify` ALL PASS · `test:browser` 80/80 · `test:demo` 10/10 · 0 console errors · film stills re-captured in `screens/film/`.

**Copy round 3 (session 12): approved and live: direction 1 Quote-ready + four fixes.** Proposal was: three needs-led directions (1 Quote-ready, recommended; 2 Trade-off; 3 Whole cost) shown in the approved identity at `/art-direction/` (now the default page; `?round=2` / `?round=1` for the identity rounds). Strings are in `src/art/copy3.ts`; the rationale and research are in `docs/COPY_DIRECTION.md` §13. The app is unchanged. Four copy errors are listed for fixing whichever direction wins.

**Session 13 (2026-12-05): project brief, conversion actions, instrumentation.** Scene 06 is now **Your project brief**:
- **One dominant CTA,** "Request a personalized quote". The contact step shows what the supplier receives and what happens next, and needs an email and a consent tick. The send is simulated.
- **Two quiet actions:** *Download PDF* (two landscape drawing-set sheets through the browser's print dialog, no email needed) and *Email me a copy* (address only, simulated).
- **New in the brief:** options side by side, a cost breakdown, next steps and an optional clarity question.
- **Analytics:** a typed layer in `src/measure/` with 14 events, anonymous in-memory sessions, a PII allow-list, and modes `customer` / `internal` / `demo`. Simulated sends never count as sent or submitted. Spec: `docs/METRICS.md`.
- **Supplier handoff:** a structured object in `src/lead/handoff.ts`. It starts unreviewed and is never pre-qualified.
- **Film:** the final scene shows the sheets, ends on "Your requirements. Your options. Your next step." and keeps "Intelligence takes shape." on the brand.
- **Checks:** typecheck ✅ · build ✅ · verify 122/122 · test:browser 97/97 · test:demo 16/16 (one rerun after a flake; see below) · 0 console errors.

**Waiting on the founder:**
-1. Optional: apply round 3's shared label/assistant refinements (COPY_DIRECTION §13.2) and place the three value lines; re-record film MP4s (captions changed again).
0. ~~Approve a copy direction~~ Done in session 11: direction A and film sequence 1 are live (strings in `src/content/copy.ts`).
1. ~~Pick the assistant character~~ Done in session 12b: **Blocky** (the Block rod body) replaced the orb in the app, the mobile button and the film. Optional: show the name "Blocky" in the interface (copy change, needs approval). Retire ParticleOrb and the Siri Orb once the study pages stop using them.
2. Optional: tune Handjet's element shape if large headlines should read more like rods than dot-matrix.
3. Re-record the film MP4s? `screens/formiq-film-*.mp4` predate session 11, so they show the old captions ("What if you could just ask?"). The live `/demo/` page is current.
4. Older questions: delete unused old components? Git-ignore `references/`? Retire the study pages, then uninstall Inter Tight, IBM Plex, Hubot, Mona and Martian?

**Known gaps:**
- The film MP4s are out of date (see item 3 above).
- Direction A's three value-prop lines aren't on the landing yet; it keeps the three-step list.
- The art and type labs still show "Your warehouse. Reimagined." as specimens, and the unused `components/Hero.tsx` still has a "~".
- No font fallback-metric overrides yet, so there may be a small layout shift on first load.
- Location codes (A-01 / L-01) are only in the study pages, not the app.
- Body copy is 14.5px. The brief suggests 16–18px for long text.
- Tested in headless Chrome only (desktop, 390px mobile, reduced motion). Not tested: Safari, Firefox, screen readers, real touch devices.

---

## Session 1 · 2026-12-02

**Status:** working local prototype; first build pass complete. Not committed, not deployed.

| Slice | Scope | Status |
|---|---|---|
| 1 | Scaffold, data, state, derive, simulated AI, verify | ✅ |
| 2 | Layout + visual system | ✅ |
| 3 | Orb + conversation | ✅ |
| 4 | Shortlist + charts | ✅ (own dithered charts; library blocked) |
| 5 | Conversation-driven actions | ✅ |
| 6 | Enquiry | ✅ |
| 7 | Motion polish + QA | ✅ first pass |
| 8 | README + handoff | ✅ |

**Tests:** build ✅ · `verify` 61/61 ✅ · `test:browser` 44/44 ✅ (headless Chrome, desktop + 390 px mobile + reduced
motion). Not tested: screen readers, Safari, Firefox, real touch devices.

**What remains simulated:** the assistant (deterministic patterns), all equipment, prices and quantities, the planning
factors, and the quotation send (nothing is transmitted).

**New evidence:** none about the market. This is a fictional public build.

**Confirmed decisions:** see MEMORY.md → Decisions.

**Open questions**
1. Dither Charts: paste the install or usage snippet when the site loads, and I'll swap it in behind `src/charts/`.
2. Commit to git and/or deploy publicly? Neither has been done; both need your approval.
3. Demo recording or GIF for the Day 006 post?

**Suggested PROGRESS.md entry** (for the founder to paste; it adds no new business evidence):
> 2026-12-02 · Day 006 RACK: built a fictional public prototype of conversational equipment discovery (requirement
> extraction with explicit unknowns, quote-readiness model, safety guardrail, structured enquiry with simulated
> handoff). Reusable components identified for a future prospect demo. No prospect data used, no outreach, no
> deployment. Next business action unchanged: approve the primary prospect.

**Next action:** review the prototype in the browser (`npm run dev`), then decide on commit, deploy and the chart swap.

---

## Session 2 · 2026-12-02 · Hierarchy and visual craft

**Why:** founder review: "too info-heavy, lacks hierarchy." Diagnosis: four equal KPIs and no single answer; the layout decision was split across three sections with duplicate controls; 11 grey "Unknown" rows read as failure; an 8-row table was shown up front; the assistant's changes landed off-screen.

**What changed:** the page is rebuilt around the buyer's three questions.
1. **Answer.** The headline is "N pallet positions for $X", with the budget bar and a quote-readiness indicator.
2. **Decision.** Three layout cards replace the scenario chart, the shortlist tabs and the always-open compare.
3. **Readiness.** The card shows known facts as chips, the most-needed details with the reason for each, and Prepare enquiry. It replaces the left column.

The details (line items, compare, cost table, assumptions) are collapsed, and they open when the assistant points at them. The page now has two columns instead of three. The orb shrinks to a compact header once the conversation starts. A type scale is in place, with monospace used only for data.

**Tests:** build ✅ · `verify` 61/61 ✅ · `test:browser` 51/51 ✅. New checks cover the single h1, details collapsed by default, the readiness indicator and flagged count, the layout card as the scenario control, the compare panel opening on its own, and enquiry edits showing as Known.

**Removed:** `Kpis.tsx`, `charts/BudgetAllocation.tsx`, `charts/ScenarioCompare.tsx` (replaced by Hero, Layouts and the Details cost table).

**Open questions:** unchanged (Dither Charts swap, commit, deploy, demo recording).

---

## Session 2b · 2026-12-02 · Make it visual, make it simpler

**Founder feedback:** the story made sense once it was explained, but the page didn't show it. Make the layouts and equipment visual, and simplify.

**What changed**
- **Floor plan** (`FloorPlan.tsx`): a top-down SVG of the 10,000 sq ft building (racks, aisles, staging, office, dock doors, scale bar), generated from the live equipment list. Each rack keeps its key, so switching layout slides the racks to their new places. Used, drive-in, over-zone and assistant-highlighted racks each have their own look. It's captioned as a sketch, not a layout design.
- **Layout choices** renamed in plain words: Standard, More spaces, Save money.
- **What you're buying** (`Equipment.tsx` + `illustrations.tsx`): a line drawing per category, a plain name, one sentence on what it does, and the cost, count and share. This replaces the legend and the cost table.
- **Simpler page:** the hero is the headline only; "Get a quote" shows the top 3 next questions; only 2 collapsed sections remain; "positions" now reads "spaces" in the UI.

**Tests:** build ✅ · verify 61/61 ✅ · browser 56/56 ✅ (new checks: plan racks match the layout, highlighted racks lit, used racks shown, five drawings, tile emphasis). One floor-plan console error appeared in a run during hot reload; a clean rerun showed none.

---

## Session 2c · 2026-12-02 · Apple design pass + web-interface audit

**Motion:**
- **Floor plan:** racks travel in a left-to-right wave using a critically damped curve (`--ease-spring`). New racks grow from their own centre.
- **Collapsed sections:** animate open and closed, and stay interruptible.
- **Press feedback:** buttons and layout choices respond on press.

**Mobile sheet:**
- A translucent material with a grab handle.
- Drag tracks the finger 1:1, with rubber-band resistance if pulled up.
- A flick down projects the momentum and dismisses.
- A dimmed backdrop sits behind it and closes it on tap. The dashboard can't be focused while the sheet is open.
- Safe-area padding for phones with a notch.

**Accessibility:**
- Supports the reduced-transparency setting (solid surfaces) and the high-contrast setting (stronger borders and secondary text).
- Reduced motion swaps rack movement for a fade.
- Fewer accidental double-tap zooms on buttons, and a deliberate tap highlight.

**Typography:** headings use balanced line wrapping and body text avoids stranded single words. Tracking is now set per size.

**Audit fixes:**
- Form fields now have `name` and `autocomplete` attributes.
- The composer placeholder ends with "…".
- The compare dropdown has explicit colours for Windows dark mode.

**Not adopted:** keeping state in the URL (unnecessary for a single-page demo) and Title Case buttons (this page uses sentence case by design).

**Tests:** build ✅ · verify 61/61 ✅ · browser 61/61 ✅. New checks cover the scrim and inert page, the scrim closing the sheet, 1:1 drag, flick-to-dismiss, and a collapsed section opening when the assistant points at it.

## Session 3 · 2026-12-02 · Three layers: conversation, data, space

**Approved decisions:**
- Install three, @react-three/fiber and @react-three/drei (all MIT).
- Adopt the research anchors: 100 × 100 ft building, $48,500 new and $38,900 used.
- Show capacity as "~N pallet spaces in this sketch", counted from the geometry and labelled as not a capacity.
- Keep the in-house dithered charts, because Dither Charts still returns 429.
- Append the two approved lines to `docs/business/RESEARCH.md` and `PROGRESS.md`. Move the research file to `docs/private/`.
- Git-ignore CLAUDE.md, MISSION.md and RACK_RESEARCH.md.

**Built:**
- **State model.** The model is now *layout* (selective or high-density, which sets the geometry) × *condition* (new or used, which sets price and finish only). New actions: `setLayout`, `setCondition` and `focusScene`.
- **Geometry.** `scene/layout.ts` is pure, deterministic geometry shared by the 3D scene, the 2D fallback and verify.
- **3D stage.**
  - A lazy-loaded Three.js scene with instanced racks, an orthographic camera (3D and Top views), and racks that are selectable by click or keyboard.
  - The rack callout always shows "Load rating: Verify with supplier".
  - The camera frames whatever the assistant talks about.
- **New or used? chart.** It also works as the condition control.
- **Labels.** Drei `<Html>` was replaced by DOM labels positioned each frame. It crashed with React 19 ("synchronously unmount a root" and `removeChild`).

**Tests:**
- build ✅
- verify 81/81 ✅
- browser 73/73 ✅ on the dev server and on the production preview, with 0 console errors on preview
- One earlier dev-server run logged the root-unmount error once, after the `<Html>` fix. Five later runs were clean, including one on the production build.

**Still simulated:**
- the assistant;
- all prices and quantities;
- pallet counts (counted from the sketch);
- the quote send.

**Next:**
- screen-reader pass;
- Safari and Firefox;
- a low-end GPU check;
- consider a "show 2D" toggle for accessibility.

## Session 4 · 2026-12-04 · Art direction from references/

**Decision:** the founder chose the **dark city look**. The two stills set the visuals; the motion clip (red, blue and yellow shapes on paper) sets only the choreography, not the palette.

**Built:**
- **3D scene.**
  - Frosted-glass racks with light edges on a navy floor.
  - Amber forklift-path network with moving dashes.
  - Assistant highlights: a blue glow from the base plus sparse white light beams.
  - Glass walls and office.
- **Motion.**
  - Racks enter in two stages: outline first, then a weighted drop with bounce, squash and a tightening shadow.
  - Moved racks glide on a spring; departing racks lift away.
  - A focus ring and footprint draw around whatever the assistant points at.
- **Rod field.**
  - A hero rod skyline of pallet spaces (tall rods within reach, short rods behind another pallet).
  - Rod-filled chart bars that grow in.
  - An amber budget marker.
- **2D fallback** restyled to match, with flowing amber paths. Its sizing bug is fixed (the SVG needed an explicit height).

**Tests:**
- build ✅
- verify 81/81 ✅
- browser 73/73 ✅ on the dev server and the production preview, with 0 console errors on the preview

**Note:** `references/` holds third-party media. Git-ignore it before publishing.

## Session 4b · 2026-12-04 · Particle orb + grain (references/orb-motion*.mov)

**Decision:** the founder chose a custom particle orb, with the SmoothUI Siri Orb kept as the fallback.

**Built:** `src/components/ParticleOrb.tsx`.
- Raw WebGL: one buffer and one shader, no three.js, so the orb appears with the first paint.
- The states are blends between four shapes: ribbons (Ready and Listening), sand agitation (Thinking), a star lattice (Responding), and an ink-like sink (Unavailable).
- Particle count and brightness scale with size, so the 44 px orb stays crisp.
- It only animates while it's on screen.
- With reduced motion, it draws one still frame per state.
- If WebGL is unavailable or the context is lost, it falls back to the Siri Orb.
- An animated film-grain overlay sits on the stage and the orb panel.

**Tests:**
- build ✅
- verify 81/81 ✅
- browser 73/73 ✅, with 0 console errors

## Session 5 · 2026-12-04 · From dashboard to a six-scene hero journey

**Asked:** rebuild the page as a landing-page hero that turns into a conversational, spatial workspace (docs/EXPERIENCE_DESIGN.md), after a storyboard and plan were approved.

**Decisions (founder, this session):** particle orb stays · graphite page, night model (navy only inside the 3D) · the 3D stays the labelled 100 × 100 ft sample, the customer's size goes in the brief · contact = demo-labelled fields, never stored or sent.

**What changed**
- The long-scroll dashboard is gone. One viewport: header with progress 01–06; left 40%: the current scene with one primary button, the assistant docked underneath; right 60%: the 3D warehouse. Mobile: model on top, scene below, assistant in the existing sheet.
- Six scenes: Welcome → Your needs (3 tap questions, "not sure" allowed) → Summary (known/unknown, editable) → Options (two layouts, "Fits what you said") → Fine-tune (new vs used, What changed + Undo, questions, equipment list) → Project brief (assembled, editable, simulated quote request).
- State: journey stage + furthest reached, intake answers, undo history (20 steps), all in the one store. The assistant moves the journey forward to where its answer shows; never backwards.
- 3D modes: showcase (slow orbit, cinematic reveal), empty canvas, zones, racks. Glow toned down.

**Results:** build OK · verify 101/101 · browser 80/80 on dev and production preview, 0 console errors · screenshots of every scene at desktop and mobile reviewed.

**Known gaps / next**
- Unused old components remain in `src/components/` (Enquiry, Hero, Readiness, Equipment, illustrations) and their CSS. Safe to delete; left in place pending approval.
- The intake is three questions; a richer free-text intake needs a real model (server-side, behind the adapter).
- `references/` is still not git-ignored — decision outstanding.

**For PROGRESS.md (suggested line):** 2026-12-04 · RACK hero journey: six-scene flow from landing to simulated quote request, one screen, tested desktop/mobile/keyboard/reduced motion. Demo-ready for a walkthrough; not deployed.

## Session 6 · 2026-12-05 · The 45-second film (`/demo/`)

**Asked:** a lean, problem–solution launch film that plays the real app, recordable by screen capture (no Remotion).

**Built:** a second page `/demo/` (own store, so it's isolated from the live app) with a landing, a GSAP-timed cue script (`src/demo/script.ts`) that calls real app actions and asks the same simulated assistant, editorial captions, problem and brand sequences, chapter jumps that rebuild state, and a presentation mode (`?present`) for recording. Live-app changes: the store gained a scripted `draft` and an instant `askInstant` for chapter jumps; `Shell` is exported.

**Results:** build OK · verify 101/101 · live app 80/80 · film 10/10 on dev and production preview, 0 console errors · frames reviewed at 1920 × 1080.

**Known limits:** pausing stops the script but an answer already streaming finishes; jumping into a chapter shows racks assembling from that point rather than a frame-exact seek. No audio.

## Session 7 · 2026-12-05 · RACK → FORMIQ identity

**Asked:** apply docs/ART_DIRECTION.md — audit, compare directions in the browser, then rebrand after approval.

**Process:** `/art-direction/` (dev-only page, not in the build). Round 1: A Swiss / B Editorial / C Computational — founder found the type and logos generic, liked A's rod chart + lighting, B's slotted F, C's buttons + wireframe. Round 2 (free fonts only, wide/technical, custom wordmark, accent open): D Aisle / E Pin-screen / F Drafting. **Founder approved E**, with signal blue and the orb tinted to match.

**What changed**
- Brand component (`src/brand/Wordmark.tsx`): rod wordmark, rod symbol, lockup; SVG favicon.
- Tokens: carbon/graphite/steel/chalk + signal blue; semantic ok/warn/err; the multicolour "AI mark" is now the accent; square corners.
- Type: Hubot Sans (display, 125% width), Mona Sans (UI, 14.5px base), Martian Mono (data). Added `@fontsource-variable/hubot-sans`, `mona-sans`, `martian-mono` (OFL, approved).
- 3D: blue hologram → studio graphite and steel; forklift paths neutral; assistant glow in signal blue. Orb tinted to signal blue.
- Primary buttons end in rods. Film: captions in Hubot Sans; end card is the pin-screen reveal with "Intelligence takes shape."
- New videos: `screens/formiq-film-1920x1080.mp4`, `screens/formiq-film-1080x1920.mp4` (RACK versions kept).

**Results:** build OK, no private strings in dist · verify ALL PASS · live app 80/80 · film 10/10 · 0 console errors · desktop, mobile and film frames reviewed.

**Known gaps / next**
- Inter Tight and IBM Plex Mono are still installed — only the temporary study page uses them. Remove both with `/art-direction/` once it's no longer needed.
- The SmoothUI Siri Orb fallback (no-WebGL only) is still multicolour.
- The location codes idea (A-01 / L-01) from direction D isn't applied yet.
- Body copy is 14.5px; the brief suggests 16–18px for long text. The dense side panel would need a layout pass first.

**For PROGRESS.md (suggested line):** 2026-12-05 · Day 006 rebranded RACK → FORMIQ (fictional concept): custom rod wordmark, open-source type system, studio 3D, film re-rendered. Not deployed.

## Session 8 · 2026-12-05 · Typography research → D1

**Asked:** a new typographic art-direction study on its own URL without touching the app, using real UNCUT.wtf fonts; then apply the approved direction.

**Process:** `/typography-lab/` (dev only, not a build input). 20 UNCUT typefaces evaluated, 16 downloaded with licences verified against each source repo (3 excluded for unverifiable licence/source). Ten pairings in five territories, specimens A–F (brand, hero with 3D, conversation with orb, data, workspace, 16:9 + 9:16 title cards), eight GSAP motion studies, live figure-alignment checks, scores. Shortlist presented: D2 (recommended), A1, B1. **Founder approved D1 — Handjet / TASA Orbiter / Uncut Plan8.**

**What changed**
- Fonts: local WOFF2 in `src/assets/fonts/` via `src/styles/fonts.css` (131 KB total, no new dependencies); licences in `public/fonts/licenses/`. Fontsource Hubot/Mona/Martian imports removed from the app and film (packages still installed; the lab uses them as its baseline).
- Tokens: `--font-display/sans/mono`, plus `--display-axes` ("ELSH" 2, "ELGR" 1), `--display-weight` 300, `--display-tracking`; `font-synthesis: none`. Display sizes +15% for Handjet's small x-height; small headings and film captions at weight 400.
- Mobile CTA kept on one line (TASA sets wider than Mona).
- Film MP4s re-rendered with the new type.
- `docs/TYPOGRAPHY_RESEARCH.md`: research, pairings, scores, production plan.

**Results:** build OK, dist holds only the three approved fonts, no private strings · verify ALL PASS · live app 80/80 · film 10/10 · 0 console errors · desktop and mobile screens reviewed.

**Known gaps / next**
- Handjet at element shape 2 reads as a dot-matrix at large sizes; the element-shape axis (0–16) can be tuned in the lab if it should read more as rods.
- No fallback-metric overrides yet (size-adjust etc.), so a brief layout shift is possible on first load.
- Uninstall `@fontsource-variable/hubot-sans`, `mona-sans`, `martian-mono` once the lab and art study pages are retired.

**For PROGRESS.md (suggested line):** 2026-12-05 · Day 006 FORMIQ type system chosen from a 16-font open-source study (Handjet / TASA Orbiter / Uncut Plan8) and applied to app and film. Not deployed.

## Session 9 · 2026-12-05 · Hover motion, label jitter, assistant character

**Asked:**
- Use the Hairline skill (github.com/lucasmarkes/hairline) so items respond to hover with slight motion.
- Fix the 3D labels ("Loading & staging", "Office") jittering as the model rotates.
- Replace the generic orb with an AI character, and show it working when things are submitted or created.

**Founder decisions:**
- Hairline: install the package *and* apply its motion rules.
- Character: a pin-screen being with a friendly-guide personality. Explore it on a study page first.
- Triggers: chat messages, answers and choices, plan edits, and quote submission.

**What changed**
- **Label jitter fixed** (`src/scene/WarehouseScene.tsx`). Labels were placed using last frame's camera and snapped to whole pixels. Now they use this frame's camera (`camera.updateMatrixWorld()` before projecting) and sub-pixel positions. Measured during a 3D → Top move: 0 direction reversals across 89 frames.
- **Hairline** (`@lucasmarkes/hairline` 0.5.1, MIT, no dependencies):
  - A CSS motion layer at the end of `src/styles/app.css` applies its rules:
    - Hairline's 700ms front-loaded ease for movement; colour changes stay quick.
    - Cards and options lift 2px, with hit areas fixed at the rest pose so edges don't flicker.
    - Neighbouring items answer 40ms later.
    - List rows slide 4px.
    - Buttons and chips rise 1px, and the primary button's rods drift 3px.
  - Hover motion is for pointer devices only. Reduced motion keeps colour feedback only.
  - Two figures, dressed in FORMIQ tokens (chalk highlight; blue stays reserved for the assistant):
    - **Drawer** on the brief confirmation, captioned "Filed in this browser · not sent". It's honest about the simulated send.
    - **Query** (a question mark that turns toward the pointer) beside "Still needed for a quote".
- **The assistant reacts to more than chat** (`src/state/store.tsx`):
  - Intake answers, the example, layout picks and plan edits give a short thinking → done beat (650ms).
  - The simulated quote request holds "thinking" until the brief is prepared.
  - A reply in progress always owns the orb, and typing always switches it to listening. Two orb tests caught timing bugs in a first version; both are fixed.
- **Character study** at `/character-lab/` (dev only):
  - The pin-screen being in three bodies:
    - **A Pin-head:** a round rod field; eyes and smile are gaps, like the wordmark.
    - **B Totem:** seven rods, the rod logo come alive.
    - **C Relief:** a face-on pin-screen toy whose pins push out into a face.
  - All six states: idle, listening, thinking, responding, done (smile and hop), and error (dims).
  - Gaze follows the pointer on a spring (Hairline k 100 / c 18); it blinks; it sleeps offscreen; reduced motion shows settled poses.
  - Previews at the app's sizes (84 / 44 / 40px), plus a scripted conversation to feel the timing.
  - At app sizes: A reads best small, C has the most character at 84px, and B is hardest to read at 40px.

**Results:** build ✅ · `verify` ALL PASS · `test:browser` 80/80 (run twice) · `test:demo` 10/10 · 0 console errors. The character page and both study pages are excluded from `dist`.

**Next:** once the founder picks a character body, replace the particle orb and the Siri-orb fallback with it, keeping the "Simulated assistant" labels.

**For PROGRESS.md (suggested line):** 2026-12-05 · Day 006 FORMIQ: fixed 3D label jitter, added Hairline-based hover motion, made the assistant react to every plan change and the (simulated) quote request, and built three pin-screen character options for the founder to choose from. Not deployed.

## Session 10 · 2026-12-05 · Copy direction and brand voice

**Asked:** a customer-centred messaging system (research, voice, three landing directions, journey microcopy, guide guidelines, CTA hierarchy, film captions, supplier positioning), previewed in the existing lab. Production copy stays unchanged until the founder approves.

**Done**
- `docs/COPY_DIRECTION.md`: research, audience matrix, voice, audit of current copy, directions A/B/C with scores, the recommended system, full journey microcopy, three caption sequences, guide rules, CTA table and supplier positioning.
- `docs/private/COPY_SOURCES.md` (git-ignored): verbatim language from the prospect-register suppliers' public pages.
- Typography lab **Copy** tab (`src/typography-lab/Copy.tsx`, `copyData.ts`): five surfaces × {Current, A, B, C, Recommended}, side by side, desktop and 390 px, set in D1.

**Findings worth acting on regardless of direction**
- Uncut Plan8 draws "~" like a minus sign, so the app's "~300 spaces" reads "-300".
- The "Compare options" CTA leads to the new-vs-used screen (a mismatch).
- "Ask anything" over-promises for the simulated guide.
- The film's used-steel saving is $10,320 (More spaces layout), not $9,600.

**Limits:** desk research only, about 40 minutes. Reddit blocked fetching; two supplier pages returned 403/503. No buyer interviews. Every audience motivation is a hypothesis.

**Results:** typecheck ✅ · build ✅ (lab not in dist, no private names in public files) · verify ALL PASS · test:browser 80/80 · test:demo 10/10 · 0 console errors.

**For PROGRESS.md (suggested line):** 2026-12-05 · Day 006 FORMIQ copy direction proposed from public supplier and quote-form language (desk research, no interviews): outcome-led headline with honest-unknowns proof, journey microcopy, film captions and a separate supplier pitch. Awaiting approval; not deployed.

## Session 11 · 2026-12-05 · Copy direction A shipped

**Decision (founder):** landing direction **A, outcome-led** ("Find racking that fits your warehouse."), film captions **sequence 1, problem-led**, and fix the four bugs found in session 10.

**What changed**
- New `src/content/copy.ts`: a plain typed object with no CMS and no dependency. It holds the landing, intake, options and brief strings, the assistant's labels and fact-only reply, the five starter questions and the film captions. Arrival, Intake, Discovery, Brief, Assistant, `ai/simulated.ts`, `demo/script.ts` and `DemoApp.tsx` read from it. The page `<title>` is updated too.
- Starter questions are shorter and in buyer words ("How do I fit more pallets in?" etc.). They're still in intent order, and verify confirms each one still reaches its answer.
- The landing gains one reassurance line ("No sign-up. Contact details only if you ask for a quote."). The demo disclosure stays.

**Bugs fixed**
1. The "~" sign looked like a minus in the number font, so "~300 spaces" read as "-300". Cards now say "300 spaces in sketch", and the brief and assistant say "about".
2. "Compare options" now reads "Compare new and used", matching the screen it opens.
3. "Ask anything along the way" became "Tell me about your building, what you store and your budget. Rough numbers are fine."
4. The film's used-steel caption computes its saving from the sample data ($10,320 on the More spaces layout) instead of hard-coding it.
5. The landing headline is capped at clamp(40px, 3.9vw, 64px) with balanced wrapping. Each sentence stays on one line at 1440, 1280, 1024 and 390 px wide.

**Results:** typecheck OK · build OK · verify ALL PASS · test:browser 80/80 (the headline assertion was updated to the new copy) · test:demo 10/10 · film frames re-captured in `screens/film/` with no errors.

**Not done / limits:** the three value props from direction A aren't rendered: the landing keeps its existing three-step list to avoid crowding the 40% panel. `components/Hero.tsx` is unused and still has a "~"; I left it alone. The art and type labs still show the old headline as specimens.

**Suggested PROGRESS.md line:** 2026-12-05 · Copy direction A ("Find racking that fits your warehouse.") and the problem-led film captions shipped from one content file. Fixed the "-300 spaces" glyph bug and the "Compare options" label mismatch. All checks pass.


## Session 12b · 2026-12-05 · Character Round 2: the rod block (ran alongside the session 12 copy round)

**Asked:** keep A's expressiveness and C's 3D shape and loading motion, research further, and learn from three new motion clips (`references/orb-vide-1/2/3.mov`).

**Approach (founder approved):** A's face on the front, C's ripple on top. The character is a volume of vertical rods seen slightly from above:
- the eyes and smile are cut out of the front rods, so the dark rods behind read as shadow;
- the lit rod tops ripple while it thinks (clip 2);
- blue light glows through the holes while it thinks (clip 3);
- the rods settle into a tight block when it's done (clip 1).

The clips set motion only; the palette stays graphite, chalk and signal blue.

**Built:**
- `src/character-lab/RodBeing.tsx`: three.js, already installed, nothing new added.
- Round 2 section at the top of `/character-lab/`:
  - a toggle between Round head, Block and Soft;
  - all six states;
  - the 240-pixel hero plus 84, 44 and 40px versions;
  - a side-by-side row of the three shapes;
  - the rod block added to the scripted conversation.
- Round 1 stays below for comparison.
- Research and clip analysis: `docs/CHARACTER_RESEARCH.md`.

**Results:**
- build ✅, and the lab isn't in `dist`
- verify ALL PASS
- test:browser 80/80
- test:demo 10/10
- lab: 0 console errors; 8 live characters hold headless Chrome's 30 fps cap; no overflow at 390px; keyboard toggles work; the reduced-motion still pose was checked

**Not done / limits:**
- Not in the app yet.
- Only measured in headless Chrome. Not tested: 60 fps devices, low-end GPUs, Safari, Firefox.
- The no-WebGL fallback inside the lab is only a flag.

**Suggested PROGRESS.md line:** 2026-12-05 · FORMIQ assistant character Round 2: a 3D "rod block" combining the Round 1 favourites (A's cut-out face, C's pin-field ripple), informed by three motion references. Study page only; awaiting body-shape choice.

**Follow-up · Blocky ships (founder picked Block and named it "Blocky, the FORMIQ AI assistant"):**
- Moved to `src/components/character/RodBeing.tsx`; the Round 1 2D drawing moved to `src/components/character/Being2D.tsx`. The lab imports both from there.
- `Orb` in `Assistant.tsx` keeps its name, so call sites and tests stay stable. It now renders Blocky as a fixed Block at 84, 44 and 40px, plus 48px on the mobile button. If WebGL fails or its context is lost, it falls back to Round 1's flat 2D A. The film reuses `Orb`, so it shows Blocky too.
- Fixed: releasing the WebGL context on cleanup used to fire "context lost" and swap every instance to the 2D fallback (React's dev mode runs cleanup immediately). Now ignored while disposing.
- Small sizes frame tighter (no floating blocks or shadow), so the face fills a 40px space.
- The name "Blocky" is not shown in the interface. Labels still say "Simulated assistant".
- **Results:** typecheck ✅ · build ✅ · verify ALL PASS · test:demo 10/10 · test:browser 80/80. The first browser run crashed with "Illegal invocation" on the composer while the other session was editing `Requirements.tsx`; a re-run passed 80/80.
- **Live app with the 3D warehouse:** 3 WebGL canvases, holds headless Chrome's 30 fps cap, no errors. Two `THREE.Clock` deprecation warnings come from the warehouse's 3D library, not from Blocky.
- **Not done:** film MP4s not re-recorded; film frames not visually reviewed; not tested on 60 fps devices, low-end GPUs, Safari or Firefox.

---

## Session 13 · 2026-12-05 · Project brief, conversion and instrumentation

**Status:** working local prototype. Not committed, not deployed.

**Founder decisions this session:** the download is a designed **landscape sheet set** in schematic drawing style with editorial estimate typography, the scene is titled **"Project brief"**, and the film ending was left to my judgement (the new line is the final caption; the brand keeps "Intelligence takes shape.").

**Built**
- `src/brief/model.ts`: one pure brief model shared by the scene, the sheets and the handoff.
- `src/brief/BriefSheets.tsx` + `sheets.css`: two 11 × 8.5 in sheets with border zones, title block, a schematic plan (dimensions, row tags, scale, north), a 3D still, an options table, a requirements schedule (open items flagged with why), an equipment schedule, the illustrative estimate, a typical bay elevation and next steps. Print CSS prints only the sheets.
- `src/brief/SheetPreview.tsx`: the preview dialog (focus trap, Escape, focus return). The film has its own host for it so captions stay on top.
- `src/scene/snapshot.ts`: a 3D still without turning on `preserveDrawingBuffer`.
- `src/measure/` (catalog + record) and `src/lead/handoff.ts`: see `docs/METRICS.md`.
- Brief scene: Keep a copy (Download PDF / Preview sheets / Email me a copy), options side by side, cost breakdown, next steps, consent-gated quote step, optional feedback. The brief's CTA note was shortened to "Demo · nothing is sent" so the long button keeps its line. The same note hides when the action bar is narrow.
- `formatReq` moved to `state/derive.ts` (re-exported from `components/Requirements.tsx`) so plain-TS modules can use it.

**Tests:** typecheck ✅ · build ✅ (the existing >500 kB chunk warning is unchanged) · `verify` 122/122 · `test:browser` 97/97 · `test:demo` 16/16. One `test:demo` run straight after the browser suite failed "landing: 3D preview mounted" once. Two reruns passed, so I've recorded it as a WebGL timing flake. `node scripts/browser/brief-shots.mjs <url> <dir>` saves the brief, the preview, both sheets and the printed PDF.

**Known gaps:** PDF output checked in headless Chrome only (not Safari/Firefox print). A4 paper scales the Letter-size sheets. The 3D still is whatever the camera last showed. Session IDs reset on reload by design (nothing is stored). Film MP4s are out of date again (the final scene changed).

**Open questions**
1. Approve an analytics destination, or keep it console-only for now?
2. Re-record the film MP4s?
3. Should the sheet title block carry the customer's company name once contact details are real (with consent)?

**Suggested PROGRESS.md entry** (adds no market evidence):
> 2026-12-05 · Day 006 FORMIQ: the prototype journey now ends in a downloadable project brief (landscape drawing-set PDF), a consent-gated quote request (simulated) and email-a-copy (simulated). Added typed, PII-free event instrumentation with a brief-completion primary metric and a supplier-accepted-enquiries North Star (docs/METRICS.md). No live outreach, data collection or deployment. Commercial impact still needs a supplier baseline.

---

## Session 15 · 2026-12-06 · Cinematic arrival: "Blocky builds it"

**Status:** working local prototype. Not committed, not deployed.

**Founder decisions this session:** from four motion studies (A Structural Assembly, B Typographic Architecture, C Spatial Continuity, A+C) the founder chose **C**, then asked for Blocky to be part of it. Of three Blocky variants (C1 builds it, C2 rides along, C3 cameo) the founder chose **C1 · Blocky builds it**. Studies stay at `/arrival-lab/` (dev only).

**Built**
- `src/arrival/`: `plan.ts` (which arrival this load gets: full / short / reduced / none, plus `?arrival=replay|demo|off`), `gate.ts` (holds the 3D scene's own construction until the hand-off), `ArrivalIntro.tsx` (the sequence), `arrival.css`.
- The sequence: Blocky thinks → the F stands up on an iso floor → Blocky smiles, "Intelligence takes shape." → the floor lands in the real camera's pose, the F's rods lie down on the real rack rows, and the real racks drop onto them → Blocky docks, the lockup builds, the hero follows.
- Tied to real readiness: it waits only for fonts (max 900 ms, with Blocky thinking as the indicator). The 3D scene loads in parallel and never blocks.
- Skip intro (first Tab stop), Escape, click, tap or scroll all end it at once. A 5 s watchdog applies. No focus trap, no layout shift. Reduced motion gets one 200 ms fade.
- Returning visit (same session) gets a 0.6 s stagger. The only thing stored is `sessionStorage formiq.arrival.v1 = "1"`.
- Analytics: `arrival_started`, `arrival_completed`, `arrival_skipped`, `hero_interactive` and `asset_load_failed`, all with real elapsed ms (docs/METRICS.md). `?arrival=demo` tags the session `demo`.
- Scene fix found on the way: racks waiting to drop were still drawn (drei instances ignore `visible`). They now collapse to zero scale until they drop, which also tidies the existing reveal.
- `COPY.brand.signature` added (the approved brand line, used only in the arrival).

**Measured** (production build, headless Chrome, 1440 × 900, 5 first visits): CTA on screen at 1.5–1.7 s after navigation; arrival complete at 1.85–1.88 s.

**Tests:** typecheck ✅ · build ✅ (the existing >500 kB chunk warning is unchanged) · `verify` 123/123 · `test:browser` 98/98 · `test:demo` 16/16 · `test:a11y` 41/41 · 0 console errors. Arrival checked by hand in headless Chrome: desktop 1440 × 900 and mobile 390 × 844 (frozen frames at the hand-off), reduced motion, Escape, click-through on the CTA, and the production Tab order.

**Known gaps:** the hand-off is aligned by the camera's framing maths (within a few px at the two sizes checked). The intro Blocky is a temporary second character renderer for about 2 s. Not checked: Safari, Firefox, real phones, low-end GPUs. Whether the full arrival helps or hurts conversation starts is unknown until it has real traffic; METRICS.md says how to compare.

**Open questions**
1. Keep the full arrival as the first-visit default, or decide after a full-vs-short comparison?
2. Re-record the film MP4s? `/demo/` doesn't use the arrival.

**Suggested PROGRESS.md entry** (adds no market evidence):
> 2026-12-06 · Day 006 FORMIQ: added a 1.8 s first-visit arrival in which the assistant character "builds" the brand mark, which becomes the 3D warehouse. It is tied to real loading, skippable, reduced-motion safe and instrumented (start/complete/skip, time-to-CTA). No outreach, data collection or deployment.

---

## Session 16 · 2026-12-06 · Arrival timing: let Blocky think

**Founder feedback:** the arrival works but feels too fast; Blocky's loading animation isn't really seen.

**Diagnosis:** Blocky eases into a new pose over ~0.4 s, its thinking ripple repeats about once a second, and its scan band takes ~1.8 s to cross its body (from a random start). The arrival gave it only 0.58 s of thinking, so the pose barely formed before it switched to smiling.

**Research used**
- Nielsen's limits: about 1 s keeps the flow of thought; 10 s is the edge of attention.
- Loader minimums: 400–500 ms to avoid flicker (SAP Fiori, Firefox).
- Template preloader cap: 1.5 s (Framer).
- No reliable evidence that intros lower bounce rates.
- Labour illusion: visible work can raise perceived value (Buell & Norton 2011).

**Changed:** thinking lasts **1.35 s** (one settled ripple plus most of a scan sweep), and the sweep is phase-locked to start at Blocky's edge (new optional `phase` prop on `RodBeing`). Everything after it is the approved C1 choreography, shifted by +0.75 s. The accent tile now draws in with its rod (it showed on its own before). The watchdog is now 6 s.

**Measured** (production, 5 first visits): CTA on screen 2.25–2.47 s; complete 2.60–2.63 s. **Tests:** typecheck ✅ · build ✅ · verify 123/123 · test:browser 98/98 · test:demo 16/16 · test:a11y 41/41.

**Watch:** 2.6 s is longer than most preloader guidance. It's acceptable here because it plays on the first visit only, any input skips it, and the 3D scene loads during it. Compare `variant=full` vs `short` on conversation-start rate before keeping it (`INTENT` in `src/arrival/ArrivalIntro.tsx` is the one knob).
