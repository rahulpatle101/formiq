// FORMIQ typography lab — registry, pairings and scoring.
// Facts (designer, cuts, classification, licence) come from each font's UNCUT.wtf page and the licence file shipped in
// its source repository. Axes, OpenType feature tags, x-height and file size were read from the font files themselves
// (fvar / GSUB / OS/2 tables). Personality, strengths and limitations are design observations made in this lab.

export type Cls = 'Sans Serif' | 'Serif' | 'Monospace' | 'Display';
export type Role = 'display' | 'ui' | 'tech';
export interface Axis { tag: string; min: number; max: number; def: number; label: string }
export interface Font {
  id: string; name: string; family: string; designer: string; cls: Cls;
  uncut: string; source: string; licence: string; licenceFile: string;
  cuts: string; files: { file: string; kb: number }[];
  /** Weight range for variable fonts, or the exact static weights available. */
  weights: { range?: [number, number]; list?: number[] };
  /** Non-weight variation axes exactly as declared in the file's fvar table. */
  axes: Axis[];
  features: string[]; xh: number;
  personality: string; numerals: string; roles: Role[]; strengths: string; limits: string;
  baseline?: boolean;
}

const U = 'https://uncut.wtf';
export const FONTS: Font[] = [
  {
    id: 'uncut-sans', name: 'Uncut Sans', family: 'Lab Uncut Sans', designer: 'Kasper Nordkvist (UNCUT.wtf)', cls: 'Sans Serif',
    uncut: `${U}/sans-serif/uncut-sans/`, source: 'https://github.com/kaspernordkvist/uncut_sans', licence: 'SIL OFL 1.1', licenceFile: 'uncut-sans/LICENSE.txt',
    cuts: '12 cuts incl. variable', files: [{ file: 'UncutSans-VF.woff2', kb: 76 }], weights: { range: [300, 700] },
    axes: [{ tag: 'ital', min: 0, max: 11, def: 0, label: 'Italic (0–11, as declared)' }],
    features: ['case', 'frac', 'sups', 'subs', 'pnum', 'ss01–ss07'], xh: 0.5,
    personality: 'Calm, slightly wide grotesk with squared-off curves; engineered rather than friendly.',
    numerals: 'Lining; ships pnum (so the default figures are measured below), sups, frac.',
    roles: ['display', 'ui'], strengths: 'Even colour at UI sizes, holds together at 120px, wide stance suits the brand brief.', limits: 'Weight range stops at 700; the italic axis is a slant only.',
  },
  {
    id: 'uncut-plan8', name: 'Uncut Plan8', family: 'Lab Uncut Plan8', designer: 'Kasper Nordkvist (UNCUT.wtf)', cls: 'Monospace',
    uncut: `${U}/monospace/uncut-plan8/`, source: 'https://github.com/kaspernordkvist/uncut_plan8', licence: 'SIL OFL 1.1', licenceFile: 'uncut-plan8/LICENSE.txt',
    cuts: '2 cuts incl. variable', files: [{ file: 'UncutPlan8-VF.woff2', kb: 22 }], weights: { list: [400] },
    axes: [{ tag: 'slnt', min: 0, max: 8, def: 0, label: 'Slant (0–8)' }],
    features: ['case', 'frac', 'sups', 'subs', 'ordn'], xh: 0.5,
    personality: 'Wide, plotted, almost architectural-drawing mono. One weight.',
    numerals: 'Monospaced, therefore always tabular. Has sups for ft².',
    roles: ['tech', 'display'], strengths: 'Tiny (22 KB), very wide — reads like drawing annotation. Pairs natively with Uncut Sans.', limits: 'Single weight: no hierarchy by weight. Variable axis is slant only, not weight.',
  },
  {
    id: 'tasa', name: 'TASA Orbiter', family: 'Lab TASA Orbiter', designer: 'Local Remote', cls: 'Sans Serif',
    uncut: `${U}/sans-serif/tasa-orbiter/`, source: 'https://github.com/localremotetw/TASA-Typeface-Collection', licence: 'SIL OFL 1.1', licenceFile: 'tasa-orbiter/OFL.txt',
    cuts: '13 cuts incl. variable', files: [{ file: 'TASAOrbiter-VF.woff2', kb: 51 }], weights: { range: [400, 800] },
    axes: [], features: ['case', 'tnum', 'pnum', 'zero', 'frac', 'sups', 'subs', 'ss01'], xh: 0.5,
    personality: 'Technical grotesk with squared terminals; precise without being cold.',
    numerals: 'Real tnum and slashed-zero features — the only sans here with both.',
    roles: ['display', 'ui'], strengths: 'Best data-figure support of the sans faces; strong at heavy weights for headlines.', limits: 'Lightest weight is 400 — no light display cut.',
  },
  {
    id: 'aspekta', name: 'Aspekta', family: 'Lab Aspekta', designer: 'Ivo Dolenc', cls: 'Sans Serif',
    uncut: `${U}/sans-serif/aspekta/`, source: 'https://github.com/ivodolenc/aspekta', licence: 'SIL OFL 1.1', licenceFile: 'aspekta/LICENSE.txt',
    cuts: '10 cuts incl. variable', files: [{ file: 'Aspekta-VF.woff2', kb: 30 }], weights: { range: [100, 900] },
    axes: [], features: ['case', 'ss01–ss14'], xh: 0.52,
    personality: 'Clean geometric-neutral; generous apertures. Quiet.',
    numerals: 'Lining; no tnum feature in the file (default spacing measured below).',
    roles: ['display', 'ui'], strengths: 'Full 100–900 range in 30 KB; elegant at hairline display weights.', limits: 'Close in feel to the "default geometric" fonts the brief warns against.',
  },
  {
    id: 'overused', name: 'Overused Grotesk', family: 'Lab Overused Grotesk', designer: 'RandomMaerks (Bao Nguyen)', cls: 'Sans Serif',
    uncut: `${U}/sans-serif/overused-grotesk/`, source: 'https://github.com/RandomMaerks/Overused-Grotesk', licence: 'SIL OFL 1.1', licenceFile: 'overused-grotesk/LICENSE.txt',
    cuts: '16 cuts incl. variable', files: [{ file: 'OverusedGrotesk-VF.woff2', kb: 190 }], weights: { range: [200, 900] },
    axes: [], features: ['frac', 'numr', 'dnom', 'cv01–cv05', 'ss01–ss08'], xh: 0.5,
    personality: 'Workhorse grotesk with real weight at 800–900; a touch of Akzidenz grit.',
    numerals: 'Lining; no tnum feature (default spacing measured below).',
    roles: ['ui', 'display'], strengths: 'Heavy weights are genuinely heavy — good industrial headlines.', limits: '190 KB — largest woff2 here; needs subsetting for production.',
  },
  {
    id: 'miedinger', name: 'Miedinger*', family: 'Lab Miedinger', designer: 'Owen Earl (indestructible type*)', cls: 'Sans Serif',
    uncut: `${U}/sans-serif/miedinger/`, source: 'https://github.com/indestructible-type/Miedinger', licence: 'SIL OFL 1.1', licenceFile: 'miedinger/LICENSE.md',
    cuts: '4 cuts', files: [{ file: 'Miedinger-Book.otf', kb: 2394 }, { file: 'Miedinger-Bold.otf', kb: 423 }], weights: { list: [400, 700] },
    axes: [], features: ['frac', 'pnum', 'liga', 'Devanagari shaping'], xh: 0.525,
    personality: 'Neo-grotesk revival in the Swiss tradition; tight, rational.',
    numerals: 'Lining; ships pnum (default figures measured below).',
    roles: ['display', 'ui'], strengths: 'The most "Swiss" texture in the set.', limits: 'Source is OTF with a large Devanagari character set — 2.8 MB as shipped; must be subset and converted to WOFF2. Only Book + Bold here.',
  },
  {
    id: 'hedvig-serif', name: 'Hedvig Letters Serif', family: 'Lab Hedvig Serif', designer: 'Kanon Foundry', cls: 'Serif',
    uncut: `${U}/serif/hedvig-letters-serif/`, source: 'https://github.com/KanonFoundry/HedvigLetters', licence: 'SIL OFL 1.1', licenceFile: 'hedvig-serif/OFL.txt',
    cuts: '5 cuts incl. variable', files: [{ file: 'HedvigLettersSerif-VF.woff2', kb: 47 }], weights: { list: [400] },
    axes: [{ tag: 'opsz', min: 12, max: 24, def: 12, label: 'Optical size (12–24)' }],
    features: ['case', 'frac', 'sups', 'subs', 'liga', 'ss01'], xh: 0.52,
    personality: 'Sharp, contemporary wedge serif; architectural-monograph rather than bookish.',
    numerals: 'Lining; no tnum (serif is for headlines, not data).',
    roles: ['display'], strengths: 'Optical-size axis sharpens it for large display; distinctive without being decorative.', limits: 'One weight (400) — the variable axis is optical size, not weight.',
  },
  {
    id: 'hedvig-sans', name: 'Hedvig Letters Sans', family: 'Lab Hedvig Sans', designer: 'Kanon Foundry', cls: 'Sans Serif',
    uncut: `${U}/sans-serif/hedvig-letters-sans/`, source: 'https://github.com/KanonFoundry/HedvigLetters', licence: 'SIL OFL 1.1', licenceFile: 'hedvig-sans/OFL.txt',
    cuts: '1 cut', files: [{ file: 'HedvigLettersSans-Regular.woff2', kb: 31 }], weights: { list: [400] },
    axes: [], features: ['case', 'frac', 'sups', 'subs', 'liga', 'ss01'], xh: 0.52,
    personality: 'Warm grotesk drawn as the serif\'s sibling.',
    numerals: 'Lining; no tnum.',
    roles: ['ui'], strengths: 'Superfamily harmony with the serif.', limits: 'Single weight — buttons and labels cannot step up in weight.',
  },
  {
    id: 'opening-hours', name: 'Opening Hours Sans', family: 'Lab Opening Hours Sans', designer: 'Opening Hours Studio', cls: 'Sans Serif',
    uncut: `${U}/sans-serif/opening-hours-sans/`, source: 'https://github.com/opening-hours-studio/opening-hours-sans', licence: 'SIL OFL 1.1', licenceFile: 'opening-hours-sans/LICENSE.md',
    cuts: '1 cut', files: [{ file: 'OpeningHoursSans-Regular.woff2', kb: 14 }], weights: { list: [400] },
    axes: [], features: ['liga', 'dlig', 'ss01'], xh: 0.52,
    personality: 'Soft humanist grotesk; gentle, hospitable.',
    numerals: 'Lining; no tnum, no sups.',
    roles: ['ui'], strengths: '14 KB; very readable body text.', limits: 'Single weight; no superscript feature for ft².',
  },
  {
    id: 'redaction', name: 'Redaction', family: 'Lab Redaction', designer: 'Jeremy Mickel, Forest Young', cls: 'Serif',
    uncut: `${U}/serif/redaction/`, source: 'https://github.com/jeremymickel/Redaction', licence: 'SIL OFL 1.1', licenceFile: 'redaction/OFL.txt',
    cuts: '21 cuts (degradation levels)', files: [{ file: 'Redaction-Regular.woff2', kb: 25 }, { file: 'Redaction-Italic.woff2', kb: 26 }, { file: 'Redaction20-Regular.woff2', kb: 13 }, { file: 'Redaction50-Regular.woff2', kb: 10 }],
    weights: { list: [400] }, axes: [], features: ['frac', 'numr', 'sups'], xh: 0.47,
    personality: 'A serif shipped in pixel-degraded levels (Redaction 10…100) plus a clean master.',
    numerals: 'Lining; no tnum.',
    roles: ['display'], strengths: 'Unique concept fit: the degraded cuts resolving into the clean one *is* "intelligence takes shape".', limits: 'Separate files per level (no axis), so the resolve is a cross-fade, not a smooth interpolation.',
  },
  {
    id: 'le-murmure', name: 'Le Murmure', family: 'Lab Le Murmure', designer: 'Jérémy Landes, Alex Slobzheninov, George Triantafyllakos', cls: 'Display',
    uncut: `${U}/display/le-murmure/`, source: 'https://gitlab.com/velvetyne/murmure', licence: 'SIL OFL 1.1', licenceFile: 'le-murmure/LICENSE.txt',
    cuts: '1 cut', files: [{ file: 'LeMurmure-Regular.woff2', kb: 42 }], weights: { list: [400] },
    axes: [], features: ['lnum', 'onum', 'salt', 'ss01–ss10', 'dlig'], xh: 0.667,
    personality: 'Ultra-condensed, tall, stencil-sharp display with many alternates.',
    numerals: 'Has both lining and old-style figures.',
    roles: ['display'], strengths: 'Huge cinematic presence; packs long lines into vertical formats.', limits: 'Display only — unreadable below ~32px.',
  },
  {
    id: 'handjet', name: 'Handjet', family: 'Lab Handjet', designer: 'David Březina (Rosetta)', cls: 'Display',
    uncut: `${U}/display/handjet/`, source: 'https://github.com/rosettatype/handjet', licence: 'SIL OFL 1.1', licenceFile: 'handjet/OFL.txt',
    cuts: '9 cuts incl. variable', files: [{ file: 'Handjet-VF.woff2', kb: 58 }], weights: { range: [100, 900] },
    axes: [{ tag: 'ELSH', min: 0, max: 16, def: 0, label: 'Element shape (0–16)' }, { tag: 'ELGR', min: 1, max: 2, def: 1, label: 'Element grid (1–2)' }],
    features: ['case', 'frac', 'liga', 'dlig'], xh: 0.471,
    personality: 'Letters built from a grid of modular elements — dot-matrix that can become squares, diamonds, rods.',
    numerals: 'Lining; element-built.',
    roles: ['display'], strengths: 'The element axis can literally turn letters into rod modules — a direct echo of the pin-screen brand.', limits: 'Display only; risk of reading as "retro LED" if pushed.',
  },
  {
    id: 'commit-mono', name: 'Commit Mono', family: 'Lab Commit Mono', designer: 'Eigil Nikolajsen', cls: 'Monospace',
    uncut: `${U}/monospace/commit-mono/`, source: 'https://github.com/eigilnikolajsen/commit-mono', licence: 'SIL OFL 1.1 (font) · MIT (code)', licenceFile: 'commit-mono/LICENSE-FONT.txt',
    cuts: '4 cuts on UNCUT; the repo also ships a variable file', files: [{ file: 'CommitMono-VF.woff2', kb: 85 }], weights: { range: [200, 700] },
    axes: [{ tag: 'ital', min: 0, max: 1, def: 0, label: 'Italic (0–1)' }], features: ['cv01–cv11', 'ss01–ss05'], xh: 0.54,
    personality: 'Neutral, carefully spaced coding mono; anonymous in a good way.',
    numerals: 'Monospaced, always tabular.',
    roles: ['tech'], strengths: 'Weight range lets data labels step from 300 to 600.', limits: 'Neutrality means it adds little character on its own.',
  },
  {
    id: 'fragment-mono', name: 'Fragment Mono', family: 'Lab Fragment Mono', designer: 'Wei Huang', cls: 'Monospace',
    uncut: `${U}/monospace/fragment-mono/`, source: 'https://github.com/weiweihuanghuang/fragment-mono', licence: 'SIL OFL 1.1', licenceFile: 'fragment-mono/OFL.txt',
    cuts: '2 cuts (regular + italic)', files: [{ file: 'FragmentMono-Regular.woff2', kb: 55 }], weights: { list: [400] },
    axes: [], features: ['case', 'frac', 'sinf', 'smcp', 'c2sc', 'ss01–ss07'], xh: 0.524,
    personality: 'A monospaced neo-grotesk — Helvetica drawn on a fixed grid.',
    numerals: 'Monospaced, always tabular; true small caps.',
    roles: ['tech'], strengths: 'Grotesk DNA makes it sit with any of the sans faces.', limits: 'Single weight.',
  },
  {
    id: 'necto-mono', name: 'Necto Mono', family: 'Lab Necto Mono', designer: 'Marco Condello (Collletttivo)', cls: 'Monospace',
    uncut: `${U}/monospace/necto-mono/`, source: 'https://github.com/collletttivo/necto-mono', licence: 'SIL OFL 1.1', licenceFile: 'necto-mono/LICENSE.txt',
    cuts: '1 cut', files: [{ file: 'NectoMono-Regular.woff2', kb: 23 }], weights: { list: [400] },
    axes: [], features: ['case', 'frac', 'sups', 'subs'], xh: 0.47,
    personality: 'Characterful mono with idiosyncratic numerals (look at the 7).',
    numerals: 'Monospaced, always tabular; distinctive figures.',
    roles: ['tech'], strengths: 'Gives labels an industrial-stamp feel; 23 KB.', limits: 'Single weight; personality can fight a busy display face.',
  },
  {
    id: 'sligoil', name: 'Sligoil', family: 'Lab Sligoil', designer: 'Ariel Martín Pérez (Velvetyne)', cls: 'Monospace',
    uncut: `${U}/monospace/sligoil/`, source: 'https://gitlab.com/velvetyne/sligoil', licence: 'SIL OFL 1.1', licenceFile: 'sligoil/LICENSE.txt',
    cuts: '1 cut (variable file)', files: [{ file: 'Sligoil-VF.woff2', kb: 51 }], weights: { range: [90, 120] },
    axes: [], features: ['calt', 'salt', 'ss01–ss04', 'dlig'], xh: 0.54,
    personality: 'Micro-serif mono with stamped, slightly mechanical texture.',
    numerals: 'Monospaced, always tabular.',
    roles: ['tech'], strengths: 'Distinctive at small sizes; reads like plate stamping.', limits: 'Narrow weight axis (90–120 in its own units) — weight changes are barely visible.',
  },
  // Baseline: the system currently in the app (approved direction E). Shown for comparison, not part of the UNCUT set.
  {
    id: 'hubot', name: 'Hubot Sans (current)', family: 'Hubot Sans Variable', designer: 'GitHub', cls: 'Sans Serif', baseline: true,
    uncut: '', source: 'https://github.com/github/hubot-sans', licence: 'SIL OFL 1.1', licenceFile: '@fontsource-variable/hubot-sans', cuts: 'variable',
    files: [{ file: 'fontsource latin wdth+wght', kb: 0 }], weights: { range: [200, 900] }, axes: [{ tag: 'wdth', min: 75, max: 125, def: 100, label: 'Width (75–125)' }],
    features: [], xh: 0, personality: 'Current display face (Expanded, 125%).', numerals: '—', roles: ['display'], strengths: 'Already shipped.', limits: 'Baseline only.',
  },
  {
    id: 'mona', name: 'Mona Sans (current)', family: 'Mona Sans Variable', designer: 'GitHub', cls: 'Sans Serif', baseline: true,
    uncut: '', source: 'https://github.com/github/mona-sans', licence: 'SIL OFL 1.1', licenceFile: '@fontsource-variable/mona-sans', cuts: 'variable',
    files: [{ file: 'fontsource latin wdth+wght', kb: 0 }], weights: { range: [200, 900] }, axes: [{ tag: 'wdth', min: 75, max: 125, def: 100, label: 'Width (75–125)' }],
    features: [], xh: 0, personality: 'Current UI face.', numerals: '—', roles: ['ui'], strengths: 'Already shipped.', limits: 'Baseline only.',
  },
  {
    id: 'martian', name: 'Martian Mono (current)', family: 'Martian Mono Variable', designer: 'Evil Martians', cls: 'Monospace', baseline: true,
    uncut: '', source: 'https://github.com/evilmartians/mono', licence: 'SIL OFL 1.1', licenceFile: '@fontsource-variable/martian-mono', cuts: 'variable',
    files: [{ file: 'fontsource latin wdth+wght', kb: 0 }], weights: { range: [100, 800] }, axes: [{ tag: 'wdth', min: 75, max: 112.5, def: 100, label: 'Width (75–112.5)' }],
    features: [], xh: 0, personality: 'Current data face.', numerals: 'Monospaced.', roles: ['tech'], strengths: 'Already shipped.', limits: 'Baseline only.',
  },
];
export const FONT = Object.fromEntries(FONTS.map((f) => [f.id, f])) as Record<string, Font>;
export const fontKb = (id: string) => FONT[id].files.reduce((s, f) => s + f.kb, 0);

/* ── Pairings ─────────────────────────────────────────────────────────────────────────────────────────────────── */
export interface RoleStyle { font: string; wght: number; size: number; ls: number; lh: number; axes: Record<string, number>; upper?: boolean }
export type System = Record<Role, RoleStyle>;
export type Criterion = 'dist' | 'read' | 'ind' | 'harm' | 'data' | 'cine';
export interface Pairing { id: string; territory: string; tName: string; name: string; sys: System; rationale: string; risk: string; scores?: Record<Criterion, number> }

export const WEIGHTS: Record<Criterion | 'perf', number> = { dist: 0.2, read: 0.2, ind: 0.15, harm: 0.15, data: 0.1, cine: 0.1, perf: 0.1 };
export const CRIT_LABEL: Record<Criterion | 'perf', string> = { dist: 'Distinctiveness', read: 'Readability', ind: 'Industrial credibility', harm: 'Harmony', data: 'Data legibility', cine: 'Cinematic presence', perf: 'Web performance' };

const r = (font: string, wght: number, size: number, ls: number, lh: number, axes: Record<string, number> = {}, upper?: boolean): RoleStyle => ({ font, wght, size, ls, lh, axes, upper });

export const PAIRINGS: Pairing[] = [
  {
    id: 'A1', territory: 'A', tName: 'Neo-Swiss Modernism', name: 'Uncut system',
    sys: { display: r('uncut-sans', 500, 1, -0.035, 0.98), ui: r('uncut-sans', 400, 1, -0.005, 1.5), tech: r('uncut-plan8', 400, 1, 0.02, 1.4, {}, true) },
    rationale: 'One foundry, one drawing logic. A slightly wide grotesk for everything readable, its wide plotted mono for every number and label — the grid does the talking.',
    risk: 'Could feel restrained next to the rod wordmark; relies on layout to be memorable.',
    scores: { dist: 3, read: 5, ind: 4, harm: 5, data: 4, cine: 3 },
  },
  {
    id: 'A2', territory: 'A', tName: 'Neo-Swiss Modernism', name: 'Miedinger × Fragment',
    sys: { display: r('miedinger', 700, 1, -0.04, 0.95), ui: r('miedinger', 400, 1, 0, 1.5), tech: r('fragment-mono', 400, 1, 0, 1.4, {}, true) },
    rationale: 'The purist reading: a neo-grotesk revival with a mono that is itself a grotesk on a grid. Maximum Swiss texture.',
    risk: 'Closest to "Helvetica again" — least ownable. Ships 2.8 MB of OTF until subset.',
    scores: { dist: 2, read: 5, ind: 4, harm: 4, data: 4, cine: 3 },
  },
  {
    id: 'B1', territory: 'B', tName: 'Architectural Editorial', name: 'Hedvig superfamily',
    sys: { display: r('hedvig-serif', 400, 1, -0.03, 1.02, { opsz: 24 }), ui: r('hedvig-sans', 400, 1, 0, 1.5), tech: r('fragment-mono', 400, 1, 0.01, 1.4, {}, true) },
    rationale: 'A sharp wedge serif set like a monograph title, its own sans for the interface, a grotesk mono for figures. Feels like an architect\'s practice, not a software company.',
    risk: 'Serif and sans are single-weight: hierarchy must come from size and space only.',
    scores: { dist: 4, read: 4, ind: 3, harm: 5, data: 3, cine: 4 },
  },
  {
    id: 'B2', territory: 'B', tName: 'Architectural Editorial', name: 'Redaction resolve',
    sys: { display: r('redaction', 400, 1, -0.025, 1.02), ui: r('overused', 400, 1, -0.005, 1.5), tech: r('commit-mono', 400, 1, 0, 1.4, {}, true) },
    rationale: 'Concept-led: Redaction\'s degraded cuts resolve into the clean master — literally "intelligence takes shape". A sturdy grotesk and a neutral mono keep the product calm.',
    risk: 'The resolve trick is strongest in film; in static UI it is just a nice serif. Overused is heavy (190 KB).',
    scores: { dist: 5, read: 4, ind: 3, harm: 3, data: 4, cine: 5 },
  },
  {
    id: 'C1', territory: 'C', tName: 'Industrial Brutalism', name: 'Murmure stencil',
    sys: { display: r('le-murmure', 400, 1.25, 0, 0.9, {}, true), ui: r('overused', 500, 1, -0.005, 1.45), tech: r('necto-mono', 400, 1, 0.02, 1.4, {}, true) },
    rationale: 'Tall condensed capitals like stencilled rack signage, a grotesk with real weight, a mono with stamped figures. Loud, physical, warehouse-native.',
    risk: 'Brutal can tip into "streetwear". Display face is unusable small, so it must stay in headlines.',
    scores: { dist: 5, read: 3, ind: 4, harm: 3, data: 4, cine: 5 },
  },
  {
    id: 'C2', territory: 'C', tName: 'Industrial Brutalism', name: 'Overused heavy × Sligoil',
    sys: { display: r('overused', 850, 1, -0.045, 0.92), ui: r('overused', 420, 1, -0.005, 1.5), tech: r('sligoil', 105, 1, 0, 1.45) },
    rationale: 'One grotesk pushed from 420 to 850 for blunt hierarchy; a micro-serif mono that reads like plate-stamped part numbers.',
    risk: 'Heavy grotesk headlines are common in SaaS; distinctiveness depends on Sligoil.',
    scores: { dist: 3, read: 4, ind: 4, harm: 4, data: 3, cine: 3 },
  },
  {
    id: 'D1', territory: 'D', tName: 'Computational Futurism', name: 'Handjet modules',
    sys: { display: r('handjet', 300, 1.15, 0.01, 0.95, { ELSH: 2, ELGR: 1 }), ui: r('tasa', 420, 1, -0.005, 1.5), tech: r('uncut-plan8', 400, 1, 0.02, 1.4, {}, true) },
    rationale: 'Letters assembled from modular elements whose shape is a variable axis — the type itself is built from units, like the pin-screen. Technical sans and a plotted mono hold the product.',
    risk: 'Pushed too far reads as LED signage; keep the element shape near rods/squares, never glowing dots.',
    scores: { dist: 5, read: 3, ind: 3, harm: 3, data: 4, cine: 5 },
  },
  {
    id: 'D2', territory: 'D', tName: 'Computational Futurism', name: 'TASA instrument',
    sys: { display: r('tasa', 700, 1, -0.035, 0.98), ui: r('tasa', 420, 1, -0.005, 1.5), tech: r('commit-mono', 400, 1, 0, 1.4, {}, true) },
    rationale: 'A grotesk drawn for a space agency, with real tabular and slashed-zero figures. Feels like instrumentation: exact, unhurried, no sci-fi costume.',
    risk: 'Less expressive display; the brand moments must come from the rod wordmark and motion.',
    scores: { dist: 3, read: 5, ind: 5, harm: 5, data: 5, cine: 3 },
  },
  {
    id: 'E1', territory: 'E', tName: 'Quiet Luxury', name: 'Hedvig × Opening Hours',
    sys: { display: r('hedvig-serif', 400, 0.9, -0.01, 1.08, { opsz: 12 }), ui: r('opening-hours', 400, 1, 0.005, 1.6), tech: r('fragment-mono', 400, 0.95, 0.06, 1.4, {}, true) },
    rationale: 'Smaller, calmer serif headlines with air around them; a soft humanist sans; widely tracked mono captions. Hospitality register.',
    risk: 'Soft for an industrial buyer; Opening Hours has no superscripts (ft² falls back).',
    scores: { dist: 4, read: 4, ind: 2, harm: 4, data: 3, cine: 4 },
  },
  {
    id: 'E2', territory: 'E', tName: 'Quiet Luxury', name: 'Aspekta hairline',
    sys: { display: r('aspekta', 250, 1.05, -0.02, 1.0), ui: r('aspekta', 420, 1, 0, 1.55), tech: r('commit-mono', 300, 0.95, 0.04, 1.4, {}, true) },
    rationale: 'Hairline display weight, lots of space, light mono. Expensive-feeling restraint in 115 KB.',
    risk: 'Geometric-neutral — the nearest of the ten to the "generic AI font" look you rejected.',
    scores: { dist: 2, read: 5, ind: 3, harm: 5, data: 3, cine: 3 },
  },
];
export const BASELINE: Pairing = {
  id: 'E0', territory: '—', tName: 'Current (approved E · Pin-screen)', name: 'Hubot × Mona × Martian',
  sys: { display: r('hubot', 500, 1, -0.02, 0.98, { wdth: 125 }), ui: r('mona', 400, 1, 0, 1.5), tech: r('martian', 400, 1, 0.02, 1.4, { wdth: 87.5 }, true) },
  rationale: 'What the app ships today. Shown so every new pairing is judged against it.', risk: '—',
};
export const ALL_SYSTEMS = [...PAIRINGS, BASELINE];

/** Web performance is computed, not judged: total font payload of the three roles. */
export function perfScore(p: Pairing) {
  const ids = [...new Set(Object.values(p.sys).map((s) => s.font))];
  const kb = ids.reduce((s, id) => s + fontKb(id), 0);
  return { kb, score: kb <= 120 ? 5 : kb <= 180 ? 4 : kb <= 300 ? 3 : kb <= 600 ? 2 : 1 };
}
export function total(p: Pairing) {
  if (!p.scores) return 0;
  const s = p.scores; const perf = perfScore(p).score;
  return +(Object.entries(s).reduce((a, [k, v]) => a + v * WEIGHTS[k as Criterion], 0) + perf * WEIGHTS.perf).toFixed(2);
}
export const RANKED = [...PAIRINGS].sort((a, b) => total(b) - total(a));
