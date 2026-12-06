// FORMIQ — art direction study, round 2. Built from the founder's feedback on round 1:
//   kept   A's rod bar chart + studio lighting · B's "F cut like boxes and aisles" · C's buttons + wireframe/dot visuals
//   fixed  generic type (Geist / Manrope / Instrument Serif / Space Grotesk) and generic logos
//   rules  free fonts only (OFL) · wide / technical letters · custom-drawn wordmark · accent colour open
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CATEGORIES } from '@/data/equipment';
import { LAYOUTS } from '@/state/scenarios';
import { ditherStyle, CATEGORY_LEVEL } from '@/charts/dither';
import { usd, int, pct } from '@/lib/format';
import { ParticleOrb } from '@/components/ParticleOrb';
import { prefersReducedMotion } from '@/motion/reduced';
import { useData, PlanDrawing, contrast } from './ArtApp';
import { WORD2, SYM2, WordE, WordF, type Dir2 } from './marks2';
import { Model } from './Model';

const DIRS: Dir2[] = ['D', 'E', 'F'];
const BUDGET = 60000;

const META: Record<Dir2, { name: string; idea: string; display: string; ui: string; mono: string; acc: string; accName: string; why: string; risk: string; kept: string }> = {
  D: {
    name: 'Aisle', idea: 'The plan is the brand. Every letter is a block with an aisle cut through it — the way racks and aisles divide a floor.',
    display: 'Archivo Expanded', ui: 'Archivo', mono: 'Azeret Mono', acc: '#F2A93B', accName: 'Safety amber',
    why: 'Archivo is a grotesk drawn for technical and industrial settings, with a real width axis — at 125% it reads engineered, not trendy. Azeret Mono is wide and square-shouldered, so numbers look measured.',
    risk: 'Amber shares the warehouse-floor vocabulary but also reads as “warning” — it must never sit on an error.',
    kept: 'B’s slotted F becomes the whole wordmark · A’s rod chart and studio light',
  },
  E: {
    name: 'Pin-screen', idea: 'Intelligence takes shape, literally. Thousands of rods rise to different heights and a form appears — from your rod reference.',
    display: 'Hubot Sans Expanded', ui: 'Mona Sans', mono: 'Martian Mono', acc: '#5B7CFF', accName: 'Signal blue',
    why: 'Hubot Sans is the mechanical, robotic sibling of Mona Sans: squared curves, flat terminals, a 125% width. Martian Mono is a wide engineering mono with a width axis of its own.',
    risk: 'The rod texture is the identity — overuse turns it into wallpaper. Rods appear only where something takes shape.',
    kept: 'A’s rod chart becomes the brand texture · A’s studio light, rod-textured steel',
  },
  F: {
    name: 'Drafting', idea: 'A drawing sheet, not a dashboard. Single-stroke technical lettering, dimension lines and a title block — the language of the people who build warehouses.',
    display: 'Science Gothic (wide)', ui: 'Science Gothic', mono: 'Fragment Mono', acc: '#B4A4F4', accName: 'Intelligence lavender',
    why: 'Science Gothic is a 2025 open-source revival of the engineering gothics used on drawings and instruments, with widths up to 200%. Fragment Mono is a neutral grotesk mono that stays out of its way.',
    risk: 'Drawing-sheet details (title blocks, dimensions) are beautiful in the hero but must thin out in the working screens.',
    kept: 'C’s bracket buttons + wireframe/dot visuals · lavender from the brief',
  },
};

/* ── Reveals ─────────────────────────────────────────────────────────────────────────────────────────────────────── */
function reveal(d: Dir2, el: HTMLElement) {
  const q = gsap.utils.selector(el);
  const tl = gsap.timeline();
  const tag = q('.r2-tag');
  gsap.set(tag, { opacity: 0, y: 6 });
  if (d === 'D') {
    // Pallets onto racks: each block drops into its slot, the amber module lands last.
    gsap.set(q('.d-glyph'), { y: -6, opacity: 0 });
    gsap.set(q('.d-dot'), { y: -10, opacity: 0 });
    tl.to(q('.d-glyph'), { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.09 })
      .to(q('.d-dot'), { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, '+=0.05');
  } else if (d === 'E') {
    // Pin-screen: every rod rises from the floor at its own moment; the letters are where the rods are lit.
    const rods = q('.e-on .e-rod, .e-acc .e-rod');
    const bed = q('.e-bed .e-rod');
    gsap.set([...rods, ...bed], { scaleY: 0, transformOrigin: '50% 100%' });
    tl.to(bed, { scaleY: 1, duration: 0.6, ease: 'power2.inOut', stagger: { each: 0.004, from: 'random' } })
      .to(rods, { scaleY: 1, duration: 0.9, ease: 'expo.out', stagger: { each: 0.006, from: 'random' } }, '-=0.35');
  } else {
    // Plotter: guides, then the pen draws each letter, then the dot.
    gsap.set(q('.f-guide'), { scaleX: 0, transformOrigin: '0 50%' });
    gsap.set(q('.f-glyph'), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(q('.f-dot'), { scale: 0, transformOrigin: '50% 50%', transformBox: 'fill-box' });
    tl.to(q('.f-guide'), { scaleX: 1, duration: 0.6, ease: 'power2.inOut', stagger: 0.06 })
      .to(q('.f-glyph'), { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut', stagger: 0.14 }, '-=0.2')
      .to(q('.f-dot'), { scale: 1, duration: 0.4, ease: 'expo.out' })
      .to(q('.f-guide'), { opacity: 0.35, duration: 0.6 }, '<');
  }
  tl.to(tag, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.2');
  if (prefersReducedMotion()) tl.progress(1);
  return tl;
}

function Reveal({ d }: { d: Dir2 }) {
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const play = () => { tl.current?.kill(); tl.current = reveal(d, el); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    window.addEventListener('art:replay', play);
    return () => { io.disconnect(); window.removeEventListener('art:replay', play); tl.current?.kill(); };
  }, [d]);
  return (
    <div ref={ref} className={`r2-reveal r2-reveal-${d}`}>
      {d === 'D' && <WORD2.D className="r2-rv-word" />}
      {d === 'E' && <WordE className="r2-rv-word" uid="e-rv" />}
      {d === 'F' && <WordF className="r2-rv-word" guides />}
      <p className="r2-tag">Intelligence takes shape.</p>
    </div>
  );
}

/* ── Buttons (component language) ────────────────────────────────────────────────────────────────────────────────── */
function Btn({ d, kind = 'p', children }: { d: Dir2; kind?: 'p' | 's'; children: React.ReactNode }) {
  if (d === 'D') return <button type="button" className={`b2 b2-D b2-${kind}`}><span className="b2-l">{children}</span><span className="b2-a" aria-hidden>→</span></button>;
  if (d === 'E') return <button type="button" className={`b2 b2-E b2-${kind}`}><span className="b2-l">{children}</span><span className="b2-rods" aria-hidden /></button>;
  return <button type="button" className={`b2 b2-F b2-${kind}`}><i className="tk tl" /><i className="tk tr" /><i className="tk bl" /><i className="tk br" /><span className="b2-l">{children}</span></button>;
}

/* ── Cells ───────────────────────────────────────────────────────────────────────────────────────────────────────── */
function WordCell({ d }: { d: Dir2 }) {
  const W = WORD2[d], S = SYM2[d];
  const [g, setG] = useState(false);
  return (
    <div className="frame2 c-word">
      <div className="cw-top"><span className="cap2">Wordmark · custom-drawn</span>
        {d === 'F' && <button type="button" className="cw-tg" aria-pressed={g} onClick={() => setG(!g)}>Construction</button>}</div>
      <div className="cw-main">{d === 'F' ? <WordF guides={g} /> : d === 'E' ? <WordE uid="e-main" /> : <W />}</div>
      <p className="cw-idea">{META[d].idea}</p>
      <div className="cw-row">
        <span className="cw-lock"><S size={26} />{d === 'E' ? <WordE uid="e-lock" className="cw-lw" /> : d === 'F' ? <WordF className="cw-lw" /> : <W className="cw-lw" />}</span>
        <span className="cw-sizes">
          {[40, 24, 16].map((s) => <span key={s}><S size={s} /><i>{s}</i></span>)}
          <span><span className="fav2"><S size={14} mono /></span><i>favicon</i></span>
          <span className="cw-mono">{d === 'E' ? <WordE uid="e-mono" mono className="cw-mw" /> : d === 'F' ? <WordF mono className="cw-mw" /> : <W mono className="cw-mw" />}<i>one colour</i></span>
        </span>
      </div>
    </div>
  );
}

function TypeCell({ d, std }: { d: Dir2; std: ReturnType<typeof useData>['std'] }) {
  const m = META[d];
  return (
    <div className="frame2 c-type">
      <div className="ct-fonts">
        <span><b>{m.display}</b><i>Display</i></span><span><b>{m.ui}</b><i>Interface</i></span><span><b>{m.mono}</b><i>Data</i></span>
      </div>
      <p className="t-display">Space becomes possibility.</p>
      <p className="t-hero">Your warehouse. Reimagined.</p>
      <p className="t-section">Two ways to use your space</p>
      <p className="t-body">Find the right storage equipment for your space, budget and business. Anything unknown stays unknown and goes on the list for the supplier.</p>
      <div className="t-row">
        <span className="t-label">Fig. 04 — Standard layout · 100 × 100 ft · illustrative</span>
        <span className="t-data">{usd(std.cost)}</span>
      </div>
      <p className="t-glyphs">Aa Gg Rr Qq 0123456789 $ ft²</p>
      <p className="ct-why">{m.why}</p>
    </div>
  );
}

function ColourCell({ d }: { d: Dir2 }) {
  const m = META[d];
  const sw = [['Carbon', '#101113'], ['Graphite', '#202226'], ['Steel', '#555A63'], ['Chalk', '#E9E8E3'], [m.accName, m.acc]] as const;
  return (
    <div className="frame2 c-col">
      <div className="cc-bar">{sw.map(([n, h], i) => <span key={n} style={{ background: h, flexGrow: [62, 20, 4, 10, 4][i] }} />)}</div>
      <div className="cc-sw">{sw.map(([n, h]) => <span key={n}><i style={{ background: h }} /><b>{n}</b><em>{h} · {contrast(h, '#101113').toFixed(1)}:1</em></span>)}</div>
      <p className="cc-risk">{m.risk}</p>
    </div>
  );
}

function HeroCell({ d }: { d: Dir2 }) {
  const S = SYM2[d];
  const lock = <span className="h2-lock"><S size={16} />{d === 'E' ? <WordE uid="e-hero" className="h2-lw" /> : d === 'F' ? <WordF className="h2-lw" /> : <WORD2.D className="h2-lw" />}</span>;
  return (
    <div className={`frame2 c-hero hero2-${d}`}>
      <header className="h2-top">{lock}<span className="h2-nav">Concept · Day 006</span></header>
      <div className="h2-vis"><Model d={d} label={`Illustrative warehouse model, ${META[d].name} treatment`} zoom={d === 'D' ? 1 : 1.05} /></div>
      <div className="h2-copy">
        <p className="h2-eye">Spatial commerce intelligence</p>
        <h3 className="h2-title">Your warehouse.<br />Reimagined.</h3>
        <p className="h2-sub">Find the right storage equipment for your space, budget and business.</p>
        <div className="h2-cta"><Btn d={d}>Plan my warehouse</Btn><Btn d={d} kind="s">Explore an example</Btn></div>
      </div>
      {d === 'D' && (
        <ul className="h2-tags" aria-label="Sample project">
          <li><b>A-01</b><span>Floor</span><em>10,000 ft²</em></li>
          <li><b>A-02</b><span>Budget</span><em>$60,000</em></li>
          <li><b>A-03</b><span>Spaces</span><em>~300</em></li>
        </ul>
      )}
      {d === 'E' && <div className="h2-bed" aria-hidden>{Array.from({ length: 120 }, (_, i) => <span key={i} style={{ height: `${18 + 70 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11))}%` }} />)}</div>}
      {d === 'F' && (
        <>
          <svg className="h2-dims" viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden>
            <line x1="44" y1="9" x2="97" y2="9" /><line x1="44" y1="7.5" x2="44" y2="10.5" /><line x1="97" y1="7.5" x2="97" y2="10.5" />
          </svg>
          <span className="h2-dimt">100 FT · SAMPLE</span>
          <table className="h2-block" aria-label="Title block">
            <tbody>
              <tr><th>Project</th><td>Sample warehouse</td><th>Sheet</th><td>01 / 06</td></tr>
              <tr><th>Scale</th><td>Illustrative</td><th>Rev</th><td>A</td></tr>
            </tbody>
          </table>
        </>
      )}
      {d === 'D' && <p className="h2-note">FIG. 01 — SAMPLE 100 × 100 FT · ILLUSTRATIVE</p>}
      {d === 'E' && <p className="h2-note h2-note-e">Fig. 01 — sample 100 × 100 ft, illustrative</p>}
    </div>
  );
}

function WorkspaceCell({ d, data }: { d: Dir2; data: ReturnType<typeof useData> }) {
  const { std, den, cmp, plan } = data;
  const save = cmp.new.cost - cmp.used.cost;
  const S = SYM2[d];
  const opts = [
    { id: 'std', on: true, code: 'L-01', name: LAYOUTS.selective.plain, tag: LAYOUTS.selective.label, t: std },
    { id: 'den', on: false, code: 'L-02', name: LAYOUTS.density.plain, tag: LAYOUTS.density.label, t: den },
  ];
  return (
    <div className={`frame2 c-ws ws2-${d}`}>
      <header className="w2-top">
        <S size={16} />
        <ol className="w2-steps">{['Welcome', 'Intake', 'Summary', 'Options', 'Fine-tune', 'Brief'].map((s, i) => <li key={s} data-on={i === 3 || undefined}><span>0{i + 1}</span>{i === 3 ? s : ''}</li>)}</ol>
        <span className="w2-chip">Sample data · Simulated AI</span>
      </header>
      <section className="w2-ctx">
        <p className="w2-label">04 / Options</p>
        <h4 className="w2-h">Two ways to use your space</h4>
        <div className="w2-opts">
          {opts.map((o) => (
            <div key={o.id} className="w2-opt" data-on={o.on || undefined}>
              <span className="w2-code">{o.code}</span>
              <span className="w2-name">{o.name}<em>{o.tag}</em></span>
              <span className="w2-v"><b>{usd(o.t.cost)}</b><span>~{int(o.t.positions)} spaces · {pct(o.t.selectivity)} reach</span></span>
            </div>
          ))}
        </div>
        <div className="w2-cta"><Btn d={d} kind="s">Change</Btn><Btn d={d}>Compare options</Btn></div>
      </section>
      <section className="w2-vis"><PlanDrawing d={`r2-${d}`} plan={plan} /></section>
      <section className="w2-ai">
        <span className="w2-orb"><ParticleOrb size="100%" state="done" amp={0} onFail={() => {}} /></span>
        <p>Used racking could save about <b>{usd(save)}</b> on this layout. A supplier confirms condition and availability.</p>
      </section>
    </div>
  );
}

function DataCell({ d, std }: { d: Dir2; std: ReturnType<typeof useData>['std'] }) {
  const scale = BUDGET * 1.02;
  const cats = CATEGORIES.filter((c) => std.byCategory[c.id] > 0);
  const ink = '#E9E8E3';
  return (
    <div className={`frame2 c-data data2-${d}`}>
      <div className="d2-kpis">
        <span><i>Estimate</i><b>{usd(std.cost)}</b></span>
        <span><i>Left</i><b>{usd(BUDGET - std.cost)}</b></span>
        <span><i>Spaces</i><b>~{int(std.positions)}</b></span>
      </div>
      <div className="d2-bar" role="img" aria-label={`Estimated ${usd(std.cost)} of a ${usd(BUDGET)} budget`}>
        {cats.map((c) => (
          <span key={c.id} className="d2-seg" style={{ width: `${(std.byCategory[c.id] / scale) * 100}%`, ...(d === 'F' ? {} : ditherStyle(CATEGORY_LEVEL[c.id], 4, ink)) }}>
            {d === 'D' && <em>{c.short}</em>}
          </span>
        ))}
        <span className="d2-budget" style={{ left: `${(BUDGET / scale) * 100}%` }}><i>Budget {usd(BUDGET)}</i></span>
      </div>
      {d === 'F' && (
        <svg className="d2-dim" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden>
          <line x1="0" y1="3" x2={(std.cost / scale) * 100} y2="3" /><line x1="0" y1="1" x2="0" y2="5" /><line x1={(std.cost / scale) * 100} y1="1" x2={(std.cost / scale) * 100} y2="5" />
        </svg>
      )}
      <ul className="d2-legend">{cats.map((c) => <li key={c.id}><span className="d2-k" style={d === 'F' ? {} : ditherStyle(CATEGORY_LEVEL[c.id], 4, ink)} />{c.short}<b>{usd(std.byCategory[c.id])}</b></li>)}</ul>
      <p className="d2-foot">Illustrative, equipment only. Not a supplier quotation.</p>
    </div>
  );
}

function ComponentCell({ d }: { d: Dir2 }) {
  return (
    <div className={`frame2 c-comp comp2-${d}`}>
      <div className="cp-row"><Btn d={d}>Request a personalized quote</Btn><Btn d={d} kind="s">Keep exploring</Btn></div>
      <div className="cp-field"><span className="cp-in">We have 24 ft clear height and 48×40 pallets…</span><Btn d={d}>Ask</Btn></div>
      <div className="cp-chips">
        <span className="cp-chip"><i>Budget</i>$60,000</span><span className="cp-chip"><i>Floor</i>10,000 ft²</span><span className="cp-chip is-unk"><i>Clear height</i>Unknown</span>
      </div>
      <div className="cp-state"><span className="cp-dot" />Assistant changed 2 fields<span className="cp-undo">Undo</span></div>
    </div>
  );
}

function MaterialCell({ d }: { d: Dir2 }) {
  const NOTE: Record<Dir2, string> = {
    D: 'A’s studio graphite and soft key light, kept. The run the assistant changed is outlined in amber, like floor tape.',
    E: 'Steel faces carry a vertical rod texture — the rod reference at model scale. One canvas texture; no extra geometry.',
    F: 'C’s structure-only wireframe on a 5 ft dot lattice, kept. Cheapest to render, reads as a drawing.',
  };
  return (
    <div className="frame2 c-mat">
      <div className="m2-vis"><Model d={d} zoom={1.3} label={`Close view, ${META[d].name} materials`} /></div>
      <p className="m2-note">{NOTE[d]}</p>
    </div>
  );
}

function TitleCell({ d }: { d: Dir2 }) {
  return (
    <div className={`frame2 c-title title2-${d}`}>
      <Reveal d={d} />
      <p className="t2-fine">Day 006 — 100 Days of Digital Craft</p>
      <p className="t2-disc">Concept prototype · Sample data · Simulated assistant</p>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────────────────────────────────────────────────── */
type Focus = 'all' | Dir2;
function Row({ n, title, note, focus, children }: { n: string; title: string; note?: string; focus: Focus; children: (d: Dir2) => React.ReactNode }) {
  return (
    <section className="row" aria-labelledby={`r2-${n}`}>
      <header className="row-h"><span className="row-n">{n}</span><h2 id={`r2-${n}`}>{title}</h2>{note && <p>{note}</p>}</header>
      <div className="row-g" data-focus={focus}>
        {DIRS.map((d) => <div key={d} className={`col2 d2-${d}`} data-d={d} hidden={focus !== 'all' && focus !== d}>{children(d)}</div>)}
      </div>
    </section>
  );
}

export function Round2() {
  const data = useData();
  const [focus, setFocus] = useState<Focus>('all');
  return (
    <div className="art art2">
      <header className="art-top">
        <span className="art-brand">FORMIQ <i>Art direction · round 2 · temporary</i></span>
        <nav className="art-nav" aria-label="View">
          {(['all', ...DIRS] as Focus[]).map((f) => (
            <button key={f} type="button" aria-pressed={focus === f} onClick={() => setFocus(f)}>{f === 'all' ? 'Compare' : `${f} · ${META[f].name}`}</button>
          ))}
          <button type="button" className="art-replay" onClick={() => window.dispatchEvent(new Event('art:replay'))}>Replay reveals</button>
          <a className="art-r1" href="?round=1">Round 1</a>
        </nav>
      </header>

      <section className="intro2">
        <p className="intro-k">What changed since round 1</p>
        <div className="fb">
          <div><b>You said</b><p>A’s and C’s type is generic; B’s serif and sans are clichés. The logos are generic too.</p><em>→ All new type: free, wide, technical families nobody defaults to (Archivo Expanded, Hubot Sans, Science Gothic) with engineering monos. Every wordmark is drawn letter by letter — no font.</em></div>
          <div><b>You liked</b><p>B’s F cut like boxes and aisles · A’s rod bar chart and lighting · C’s buttons and wireframe/dot visuals.</p><em>→ D grows B’s cut into a whole alphabet. E turns A’s rods into the brand. F keeps C’s buttons and wireframe, and gives them a reason: technical drawing.</em></div>
          <div><b>You opened</b><p>The accent colour.</p><em>→ Each direction tests a different accent on the same carbon/chalk base: safety amber, signal blue, lavender.</em></div>
        </div>
        <div className="rec2">
          <h2>My pick: <b>E — Pin-screen</b>, with D’s location codes.</h2>
          <ul>
            <li><b>It’s the only one that is about something.</b> Rods rising into form is the tagline made visible, and it comes from your own reference — not from a font menu.</li>
            <li><b>One idea runs through everything.</b> The wordmark, the chart, the 3D steel and the buttons are all rods. That makes it recognisable without a logo on screen.</li>
            <li><b>The type is right but not loud.</b> Hubot Sans Expanded is mechanical and wide; Mona Sans keeps the working screens easy to read.</li>
            <li><b>Borrow from D:</b> the A-01 / L-01 location codes are warehouse language and make data feel like inventory. <b>Open question:</b> signal blue vs. the brief’s lavender — the rod system works with either.</li>
            <li><b>Watch-outs:</b> D is the boldest wordmark but heavy at small sizes; F is the most crafted but Science Gothic gets tiring in body text.</li>
          </ul>
        </div>
      </section>

      <Row n="01" title="Wordmark" note="Drawn from geometry. F has a construction toggle." focus={focus}>{(d) => <WordCell d={d} />}</Row>
      <Row n="02" title="Typography" note="All SIL Open Font License, free for commercial use." focus={focus}>{(d) => <TypeCell d={d} std={data.std} />}</Row>
      <Row n="03" title="Colour" note="Same base; one accent each. Ratios are against carbon." focus={focus}>{(d) => <ColourCell d={d} />}</Row>
      <Row n="04" title="Hero" focus={focus}>{(d) => <HeroCell d={d} />}</Row>
      <Row n="05" title="Components" note="Buttons, input, requirement chips, assistant change state." focus={focus}>{(d) => <ComponentCell d={d} />}</Row>
      <Row n="06" title="Product workspace" note="Scene 04, real numbers, live orb." focus={focus}>{(d) => <WorkspaceCell d={d} data={data} />}</Row>
      <Row n="07" title="Data" note="A’s rod bar carried into each direction." focus={focus}>{(d) => <DataCell d={d} std={data.std} />}</Row>
      <Row n="08" title="Three.js material & light" focus={focus}>{(d) => <MaterialCell d={d} />}</Row>
      <Row n="09" title="Brand reveal · film title card" note="Intent → Structure → Form, in each direction’s own material." focus={focus}>{(d) => <TitleCell d={d} />}</Row>

      <footer className="art-foot">Temporary study page — dev only, not part of the build. FORMIQ is a concept; all figures are illustrative sample data, the assistant is a deterministic simulation. Fonts (all SIL OFL): Archivo, Azeret Mono, Hubot Sans, Mona Sans, Martian Mono, Science Gothic, Fragment Mono — loaded from Google Fonts for this preview only.</footer>
    </div>
  );
}
