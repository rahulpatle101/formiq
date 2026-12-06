# FORMIQ — Typographic research & art direction

Status: **approved 2026-12-05 — pairing D1 (Handjet / TASA Orbiter / Uncut Plan8)**, chosen by the founder over the scored recommendation (D2). Implemented in the app and film; only these three fonts are in the production bundle. Sections 5–6 record the shortlist as it was presented.

Lab: `npm run dev`, then open `/typography-lab/`. It's dev only and not a build input, like `/art-direction/`. Views are linkable through the hash, for example `#v=D&l=D2&r=A1&cmp=1`.

---

## 1. Method

- **Source:** the UNCUT.wtf catalogue (`uncut.wtf/fonts.json`, 163 families across Sans Serif, Serif, Monospace and Display). 28 candidates were screenshotted and read in full on their UNCUT pages.
- **Licence check:** every font's licence was verified against the licence file in its own source repository, not only against the UNCUT label. A font was excluded when no source or licence file could be found.
- **Measured facts:** axes, OpenType features, x-height and file size were read from the downloaded font files (`fvar`, `GSUB` and `OS/2` tables) by a small no-dependency parser.
- **Figure behaviour:** whether a font's default figures are tabular is measured live in the browser, in the lab's Research tab.
- **Copies:** fonts live in `typography-lab/fonts/<family>/`, each next to its licence text.
- **Judgement:** personality, strengths, limitations and every score except web performance are design judgements made by looking at the fonts in the lab. They aren't facts about the fonts.

## 2. Typeface research (20 evaluated, 16 downloaded and tested)

Licence for every font: SIL Open Font License 1.1. Commit Mono's code is also MIT.

### Sans serif

| Typeface | Designer | Source | Cuts (UNCUT) | Weights / axes in file | Figures (measured) | Size (woff2) |
|---|---|---|---|---|---|---|
| Uncut Sans | Kasper Nordkvist (UNCUT.wtf) | [UNCUT](https://uncut.wtf/sans-serif/uncut-sans/) · [repo](https://github.com/kaspernordkvist/uncut_sans) | 12 incl. variable | wght 300–700, ital 0–11 | Proportional; no tnum | 76 KB |
| TASA Orbiter | Local Remote | [UNCUT](https://uncut.wtf/sans-serif/tasa-orbiter/) · [repo](https://github.com/localremotetw/TASA-Typeface-Collection) | 13 incl. variable | wght 400–800 | Proportional by default; **has tnum + zero** | 51 KB |
| Aspekta | Ivo Dolenc | [UNCUT](https://uncut.wtf/sans-serif/aspekta/) · [repo](https://github.com/ivodolenc/aspekta) | 10 incl. variable | wght 100–900 | Proportional; no tnum | 30 KB |
| Overused Grotesk | RandomMaerks (Bao Nguyen) | [UNCUT](https://uncut.wtf/sans-serif/overused-grotesk/) · [repo](https://github.com/RandomMaerks/Overused-Grotesk) | 16 incl. variable | wght 200–900 | Proportional; no tnum | 190 KB |
| Miedinger* | Owen Earl (indestructible type*) | [UNCUT](https://uncut.wtf/sans-serif/miedinger/) · [repo](https://github.com/indestructible-type/Miedinger) | 4 | Book 400, Bold 700 (static OTF) | Tabular by default | 2,817 KB as OTF (needs subsetting) |
| Hedvig Letters Sans | Kanon Foundry | [UNCUT](https://uncut.wtf/sans-serif/hedvig-letters-sans/) · [repo](https://github.com/KanonFoundry/HedvigLetters) | 1 | 400 only | Proportional | 31 KB |
| Opening Hours Sans | Opening Hours Studio | [UNCUT](https://uncut.wtf/sans-serif/opening-hours-sans/) · [repo](https://github.com/opening-hours-studio/opening-hours-sans) | 1 | 400 only | Proportional; no sups | 14 KB |

### Serif

| Typeface | Designer | Source | Cuts (UNCUT) | Weights / axes in file | Figures (measured) | Size (woff2) |
|---|---|---|---|---|---|---|
| Hedvig Letters Serif | Kanon Foundry | [UNCUT](https://uncut.wtf/serif/hedvig-letters-serif/) · [repo](https://github.com/KanonFoundry/HedvigLetters) | 5 incl. variable | 400; opsz 12–24 | Proportional | 47 KB |
| Redaction | Jeremy Mickel, Forest Young | [UNCUT](https://uncut.wtf/serif/redaction/) · [repo](https://github.com/jeremymickel/Redaction) | 21 (degradation levels) | 400 per level (Regular, Italic, 20, 50 tested) | Proportional | 25 KB per level (74 KB for the four tested files) |

### Display

| Typeface | Designer | Source | Cuts (UNCUT) | Weights / axes in file | Figures (measured) | Size (woff2) |
|---|---|---|---|---|---|---|
| Le Murmure | Jérémy Landes, Alex Slobzheninov, George Triantafyllakos | [UNCUT](https://uncut.wtf/display/le-murmure/) · [repo](https://gitlab.com/velvetyne/murmure) | 1 | 400 | Proportional; lnum + onum | 42 KB |
| Handjet | David Březina (Rosetta) | [UNCUT](https://uncut.wtf/display/handjet/) · [repo](https://github.com/rosettatype/handjet) | 9 incl. variable | wght 100–900, ELSH 0–16, ELGR 1–2 | Tabular | 58 KB |

### Monospace

| Typeface | Designer | Source | Cuts (UNCUT) | Weights / axes in file | Figures (measured) | Size (woff2) |
|---|---|---|---|---|---|---|
| Uncut Plan8 | Kasper Nordkvist (UNCUT.wtf) | [UNCUT](https://uncut.wtf/monospace/uncut-plan8/) · [repo](https://github.com/kaspernordkvist/uncut_plan8) | 2 incl. variable | 400 only; slnt 0–8 (no weight axis) | Tabular | 22 KB |
| Commit Mono | Eigil Nikolajsen | [UNCUT](https://uncut.wtf/monospace/commit-mono/) · [repo](https://github.com/eigilnikolajsen/commit-mono) | 4 on UNCUT; repo ships a variable file | wght 200–700, ital 0–1 | Tabular | 85 KB |
| Fragment Mono | Wei Huang | [UNCUT](https://uncut.wtf/monospace/fragment-mono/) · [repo](https://github.com/weiweihuanghuang/fragment-mono) | 2 (regular + italic) | 400 | Tabular; true small caps | 55 KB |
| Necto Mono | Marco Condello (Collletttivo) | [UNCUT](https://uncut.wtf/monospace/necto-mono/) · [repo](https://github.com/collletttivo/necto-mono) | 1 | 400 | Tabular | 23 KB |
| Sligoil | Ariel Martín Pérez (Velvetyne) | [UNCUT](https://uncut.wtf/monospace/sligoil/) · [repo](https://gitlab.com/velvetyne/sligoil) | 1 | wght 90–120 (narrow range) | Tabular | 51 KB |

### Character notes from the lab

- **Uncut Sans.** A calm, slightly wide grotesk with squared curves. Engineered rather than friendly.
- **TASA Orbiter.** A technical grotesk drawn for the Taiwan Space Agency. Of the sans faces tested, it's the only one with both tnum and a slashed zero. Lightest weight is 400.
- **Aspekta.** Clean geometric-neutral. It's the closest of the set to the "generic geometric" look rejected in round 1.
- **Overused Grotesk.** Its heavy weights are genuinely heavy. At 190 KB it needs subsetting.
- **Miedinger\*.** The most "Swiss" texture tested. It ships as OTF with a Devanagari character set, so it must be subset and converted.
- **Hedvig Letters Serif.** A sharp contemporary wedge serif. The optical-size axis sharpens it at display sizes. Single weight.
- **Redaction.** The degraded cuts resolving into the clean master are a literal picture of "intelligence takes shape". The levels are separate files, so the resolve is a cross-fade, not an interpolation.
- **Le Murmure.** Ultra-condensed stencil capitals with huge cinematic presence. Unreadable below about 32px. In uppercase its **T** reads close to **I** ("UNDERSTANDING IT" looks like "…II" on the title card).
- **Handjet.** Letters are built from modular elements, and the element-shape axis can turn them into square rods, a direct echo of the pin-screen wordmark. Pushed too far, it reads as LED signage.
- **Uncut Plan8.** A wide, plotted, drawing-annotation mono. One weight, and its only axis is slant.
- **Necto Mono.** Stamped, idiosyncratic figures.
- **Sligoil.** A micro-serif with a plate-stamp feel. Its weight axis is too narrow to create hierarchy.

### Evaluated but excluded

| Typeface | Reason |
|---|---|
| Breite Grotesk (Nicolas Franck Pauly) | No licence file in the source repository (`metapolator/Breite`). Can't verify, so excluded. |
| Tanklager (Ariel Martín Pérez) | No verifiable download source found from the UNCUT page. |
| Nyght Serif (Maksym Kobuzan) | No verifiable download source found from the UNCUT page. |
| BDO Grotesk (Deni Anggara, Fadhl Haqq) | Licence and source not checked within the timebox. A firm grotesk worth a later look. |
| Also reviewed, not taken forward | Gloock, Young Serif, GTL001, Gap Sans, Manifont Grotesk, Standard, Basically A Mono, Lab Mono. They were too decorative, too close to a chosen face, or single-weight with no distinct role. |

## 3. Territories and pairings

Ten pairings are each defined with display, functional and technical faces. Weight, tracking and line height are stored in `src/typography-lab/data.ts` and editable live in the lab. Size is a multiplier on each specimen's scale.

### A — Neo-Swiss Modernism

**A1 · Uncut system**
- Display: Uncut Sans 500 · −0.035em · 0.98
- Functional: Uncut Sans 400 · −0.005em · 1.5
- Technical: Uncut Plan8 400 · uppercase · +0.02em
- Rationale: one foundry and one drawing logic. A slightly wide grotesk carries everything readable, and the wide plotted mono carries every number.

**A2 · Miedinger × Fragment**
- Display: Miedinger 700 · −0.04em · 0.95
- Functional: Miedinger 400 · 1.5
- Technical: Fragment Mono 400 · uppercase
- Rationale: the purist reading. Closest to "Helvetica again".

### B — Architectural Editorial

**B1 · Hedvig superfamily**
- Display: Hedvig Serif 400 · opsz 24 · −0.03em · 1.02
- Functional: Hedvig Sans 400 · 1.5
- Technical: Fragment Mono · uppercase
- Rationale: reads like a monograph title, an architect's practice.

**B2 · Redaction resolve**
- Display: Redaction 400 · −0.025em · 1.02
- Functional: Overused Grotesk 400
- Technical: Commit Mono 400 · uppercase
- Rationale: the degraded cuts resolve into the clean one. Strongest in film.

### C — Industrial Brutalism

**C1 · Murmure stencil**
- Display: Le Murmure · uppercase · 125% scale · 0.9
- Functional: Overused Grotesk 500
- Technical: Necto Mono · uppercase
- Rationale: stencilled rack signage. Loud and physical.

**C2 · Overused heavy × Sligoil**
- Display: Overused 850 · −0.045em · 0.92
- Functional: Overused 420
- Technical: Sligoil 105
- Rationale: blunt weight hierarchy with plate-stamped part numbers.

### D — Computational Futurism

**D1 · Handjet modules**
- Display: Handjet 300 · ELSH 2 · ELGR 1
- Functional: TASA Orbiter 420
- Technical: Uncut Plan8 · uppercase
- Rationale: the type itself is built from units, like the pin-screen.

**D2 · TASA instrument**
- Display: TASA Orbiter 700 · −0.035em · 0.98
- Functional: TASA Orbiter 420 · 1.5
- Technical: Commit Mono 400 · uppercase
- Rationale: instrumentation. Exact, with no sci-fi costume.

### E — Quiet Luxury

**E1 · Hedvig × Opening Hours**
- Display: Hedvig Serif opsz 12 · 90% scale · 1.08
- Functional: Opening Hours Sans · 1.6
- Technical: Fragment Mono · +0.06em
- Rationale: a hospitality register. Soft for an industrial buyer.

**E2 · Aspekta hairline**
- Display: Aspekta 250
- Functional: Aspekta 420
- Technical: Commit Mono 300 · +0.04em
- Rationale: expensive-feeling restraint. The nearest to the generic look.

**E0 · Current app (reference only)**
- Hubot Sans Expanded 500 / Mona Sans 400 / Martian Mono 87.5%.

## 4. Scores

Each criterion is scored 1–5, weighted: distinctiveness 20%, readability 20%, industrial credibility 15%, harmony 15%, data legibility 10%, cinematic presence 10%, web performance 10%.

Web performance is computed from the total font payload (≤120 KB = 5, ≤180 KB = 4, ≤300 KB = 3, ≤600 KB = 2, otherwise 1). Licence is pass/fail, and all ten pass.

| Rank | Pairing | Dist | Read | Ind | Harm | Data | Cine | Perf | Payload | **Total** |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | D2 TASA instrument | 3 | 5 | 5 | 5 | 5 | 3 | 4 | 136 KB | **4.30** |
| 2 | A1 Uncut system | 3 | 5 | 4 | 5 | 4 | 3 | 5 | 98 KB | **4.15** |
| 3 | B1 Hedvig superfamily | 4 | 4 | 3 | 5 | 3 | 4 | 4 | 133 KB | **3.90** |
| 4 | C1 Murmure stencil | 5 | 3 | 4 | 3 | 4 | 5 | 3 | 255 KB | 3.85 |
| 5 | B2 Redaction resolve | 5 | 4 | 3 | 3 | 4 | 5 | 2 | 349 KB | 3.80 |
| 6 | D1 Handjet modules | 5 | 3 | 3 | 3 | 4 | 5 | 4 | 131 KB | 3.80 |
| 7 | E1 Hedvig × Opening Hours | 4 | 4 | 2 | 4 | 3 | 4 | 5 | 116 KB | 3.70 |
| 8 | E2 Aspekta hairline | 2 | 5 | 3 | 5 | 3 | 3 | 5 | 115 KB | 3.70 |
| 9 | C2 Overused heavy × Sligoil | 3 | 4 | 4 | 4 | 3 | 3 | 3 | 241 KB | 3.50 |
| 10 | A2 Miedinger × Fragment | 2 | 5 | 4 | 4 | 4 | 3 | 1 | 2,872 KB* | 3.40 |

\*Miedinger as shipped (OTF). Subsetting to Latin WOFF2 would move its performance score up. Every other score would stay the same.

## 5. Shortlist

| | Direction | What it feels like | Watch out for |
|---|---|---|---|
| **1** | **D2 · TASA instrument** | A precise instrument panel. It has the strongest numbers: real tabular figures and a slashed zero, so prices and areas line up without a mono. | Its display voice is quiet, so the brand moments must come from the rod wordmark and motion. |
| 2 | A1 · Uncut system | The closest match to the "wide / technical" brief. The wide mono reads like drawing annotation. Lightest payload (98 KB). | Uncut Sans has no tabular figures, so every number must be set in Plan8. Plan8 has a single weight. |
| 3 | B1 · Hedvig superfamily | An architect's monograph. It's the most distinctive of the three, and the most warmth. | Single weights, so hierarchy comes from size and space only. Weakest industrial credibility of the three. |

**Recommendation: D2 · TASA instrument.** It scores highest. It also solves the product's hardest typographic job, legible figures in comparisons and quotes, inside the UI face itself. And it sits well under the rod wordmark without competing with it.

If the wide stance from round 2 matters more than figure handling, A1 is the alternative. A1 is also the lightest bundle.

Two expressive pairings are worth keeping for film only, not the product. B2's Redaction resolve and C1's Murmure title cards both have the highest cinematic presence.

## 6. Cinematic title cards

The lab's **F · Title cards** view sets all six lines at 1920×1080 and 1080×1920 in whichever pairing is loaded:
1. The physical world is complex.
2. Understanding it shouldn't be.
3. Start with a conversation.
4. Give your requirements form.
5. See the impact of every decision.
6. FORMIQ — Intelligence takes shape.

The cards animate with a masked rise, and stay still under reduced motion.

The **Motion** view covers seven studies plus the Redaction resolve:
- masked line reveal
- word stagger
- label emergence
- number interpolation
- variable weight transition (honestly disabled for static faces)
- wordmark reveal
- title transition

## 7. Production plan (after approval only)

1. **Install only the approved fonts.** Copy the approved WOFF2 and licence files into `public/fonts/<family>/` (or `src/assets/fonts`), or use Fontsource if the family is published there. Remove Hubot, Mona and Martian only if they're replaced. Remove Inter Tight and Plex together with the art study page.
2. **Subset.** Subset to Latin plus the symbols the product uses (², ×, →, —, ·, $, €, £) with `pyftsubset` at build time, outside the client. Keep the `tnum`, `zero`, `case`, `sups` and `frac` features. This needs fontTools as a dev-only tool, which is a new dependency, so ask first.
3. **Semantic tokens** in `app.css` `@theme`:
   - Families: `--font-display`, `--font-sans`, `--font-mono`.
   - Roles: `--type-display-xl/l/m`, `--type-title`, `--type-body`, `--type-ui`, `--type-label`, `--type-figure`.
   - Each role sets size (clamp), line height, tracking and weight. Figures get `font-variant-numeric: tabular-nums slashed-zero`.
4. **Loading.**
   - Use `font-display: swap`, with `preload` for the display and UI WOFF2 only.
   - Declare variable fonts with weight ranges.
   - Set `font-synthesis: none` so no faked bold or italic ever appears.
5. **Fallback metrics.** Add `size-adjust`, `ascent-override` and `descent-override` on a local Arial/Helvetica fallback, tuned against the measured x-height and cap height, to remove layout shift.
6. **Licences.** Ship each family's OFL text next to its files and list them in the README credits. OFL forbids selling the fonts on their own, which doesn't apply here, and renaming a modified version (keep files unmodified apart from subsetting, which the OFL permits).
7. **Verify.**
   - Re-run `npm run verify`, `test:browser` and `test:demo`.
   - Re-render the film MP4s.
   - Check the `dist` font payload against the scored budget.

## 8. Limitations

- Scores other than performance are one designer's judgement and should be challenged in the lab.
- Only Regular, Italic, 20 and 50 of Redaction's 21 levels were downloaded.
- Miedinger was tested as its source OTF. Its size reflects that, not a production subset.
- The lab's 3D view and orb always render on studio graphite, even in the light theme.
- Fonts were evaluated on macOS Chrome only. Windows rendering (hinting) is untested.
