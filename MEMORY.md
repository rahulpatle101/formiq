# RACK — Working memory

Running log of decisions, facts and learnings for Day 006. Newest entries at the bottom of each section.
Public-safe: no prospect names, contacts or private research here (those live in `docs/business/`, git-ignored).

## Decisions (approved)
- 2026-12-02 · Plan approved by founder. Stack mirrors day-005: React 19 + TS + Vite 8 + Tailwind 4 + GSAP + motion.
- 2026-12-02 · Fictional brand **RACK**; all equipment, prices and project data are illustrative and labelled.
- 2026-12-02 · Assistant is a deterministic simulation behind `ConciergeAdapter`; labelled "Simulated assistant" everywhere.
- 2026-12-02 · Siri Orb installed from the official SmoothUI registry (`npx shadcn add @smoothui/siri-orb`, MIT).
- 2026-12-02 · Charts: Dither/Mono Charts site returned HTTP 429 on every attempt; built our own monochrome dithered SVG
  charts behind `src/charts/` so the library can be swapped in later (option c).
- 2026-12-02 · `docs/business/` git-ignored and denied in Vite `server.fs`; never imported by `src/`.

- 2026-12-02 · Session 2 · Hierarchy rebuilt around 3 buyer questions: Answer (hero) → Decision (layout cards) →
  Readiness (quote card) → collapsed Details. Hero user assumed = warehouse buyer on a supplier site.

- 2026-12-02 · Session 2b · Founder understood the use case once it was told as a story (Maria, empty warehouse, $60k).
  Lead with the story; visuals over cards: floor plan + equipment drawings; plain words (spaces, Standard/More
  spaces/Save money).

- 2026-12-02 · Session 3 · Three layers (orb · dithered charts · R3F warehouse). three/R3F/drei approved. Research
  anchors adopted (100×100 ft, $48,500 new / $38,900 used). Capacity shown only as "~N spaces in this sketch".
  CLAUDE.md, MISSION.md, RACK_RESEARCH.md git-ignored; research moved to docs/private/.

- 2026-12-04 · Session 4 · Art direction from references/: dark "night digital twin" chosen by the founder (glass racks,
  amber paths = flow, blue base glow + beams = assistant). Motion from the clip: outline first, then a weighted drop.
  Rod field replaces dither for charts plus a hero pallet-space rod skyline.

- 2026-12-04 · Session 4b · Custom particle orb (raw WebGL) from references/orb-motion*.mov. Siri Orb kept as fallback.
  Ribbons = ready, sand = thinking, star lattice = responding, ink sink = unavailable.

## Domain rules (do not break)
- `null` = unknown. Never default a requirement the user didn't state. Questions are not preferences.
- No load ratings, safety claims or availability promises. Guardrail intent routes these to a specialist.
- No real submission: the quotation action is simulated and says "Not sent".
- Every number the assistant says is computed by `src/state/derive.ts`, the same source as the charts.
- Condition changes price and finish, never geometry. No AI-generated geometry; no collision/structural/compliance checks.

## Sample-data anchors (keep consistent)
- 100 × 100 ft building, 20 ft staging strip; budget $60,000 (illustrative).
- Selective $48,500 new / $38,900 used / 300 spaces · High-density $46,540 / $36,220 / 372 spaces.

## Learnings
- Node type-stripping can't resolve the `@/` alias → core modules (data/state/ai/lib) use relative `.ts` imports so
  `scripts/verify.ts` runs them directly; UI components may use `@/`.
- `verify.ts` caught "Can I … buying used?" being extracted as a preference — extraction must ignore question phrasing.
- "48x40 pallets" was extracted as 40 positions → negative lookbehind for `x`/`×`/`by` before the count.
- Guardrail missed "Will *these* beams hold 3000 lbs *safely*?" → match `safe(ly|ty)` and hold/support + weight/load.
  Safety routing must err toward the guardrail; regression list lives in verify.ts.
- CDP `innerText` returns text-transformed (uppercase) text — assert with `textContent`.
- Mobile: the assistant sheet hides the changes it causes → "See it on the dashboard" closes the sheet and pings the
  panel. Honesty labels must stay visible on mobile (hero line), not only in the desktop header chips.
- Colour discipline: the orb palette appears only as "assistant did this" markers (trace dots, flagged fields, row
  edge, panel ping), so colour = AI causality everywhere.

- Hierarchy: one answer per tier; one control per decision (never duplicate scenario controls). Collapsed panels stay
  mounted (`hidden`) so assistant highlights keep targets, and open when the assistant pings them.
- Don't put `aria-live` on a count-up number — announce final values in a separate sr-only live region.
- "Unknown" × 11 reads as failure; show known facts as progress and the top missing items with *why*.

- Apple pass: one house curve `--ease-spring` (0.32,0.72,0,1), no bounce unless a flick preceded it. CSS transitions
  retarget from the live value, so they're interruptible; SVG entrance transforms need `transform-box: fill-box` on an
  inner <g> (outer <g> owns position). Sheet drag: rubber-band up, momentum projection (d=0.998) to decide dismiss.

- R3F + React 19: drei `<Html>` mounts a React root per label and crashed on unmount → render labels as DOM and
  position them from a `useFrame` projector. Browser tests run the journey on `?no3d` for deterministic DOM checks.
- Ortho framing: compute zoom by projecting the box into the view; use `setFocalOffset` to frame beside overlays.

- SVG is a replaced element: absolute top/bottom don't stretch it; give it an explicit height.
- Additive glow accumulates where racks overlap in iso; keep the base glow at ≤0.45 opacity and ≤60% of the rack's height.

- Additive particle orbs must scale count and gain with pixel size (gain ≈ 0.3·w²/n), or small orbs blow out to white.

## Test commands
- `npm run verify` (81 checks) · `npm run dev` then `npm run test:browser` (73 checks) · `npm run shots`.

## Open questions
- Swap in Dither Charts once its docs can be inspected.
- Real LLM adapter: server-side only, structured output through `ai/apply.ts` gate. Not approved.
