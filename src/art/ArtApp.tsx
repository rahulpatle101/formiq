// FORMIQ — art direction study (temporary, dev-only page). Three directions side by side on the same copy, the same
// real illustrative data (preset layouts priced by the app's own derive functions) and the same rack geometry.
import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { CATEGORIES } from '@/data/equipment';
import { totals, conditionCompare } from '@/state/derive';
import { presetLines, LAYOUTS } from '@/state/scenarios';
import { planLayout, BUILDING, STAGE_D } from '@/scene/layout';
import { ditherStyle, CATEGORY_LEVEL } from '@/charts/dither';
import { usd, int, pct } from '@/lib/format';
import { ParticleOrb } from '@/components/ParticleOrb';
import { prefersReducedMotion } from '@/motion/reduced';
import { MARK, Wordmark, Lockup, type Dir } from './marks';
import { Model } from './Model';

const DIRS: Dir[] = ['A', 'B', 'C'];
const NAME: Record<Dir, string> = { A: 'Swiss Precision', B: 'Architectural Editorial', C: 'Computational Modernism' };
const FONTS: Record<Dir, string> = { A: 'Geist · IBM Plex Mono', B: 'Instrument Serif · Manrope', C: 'Space Grotesk · Space Mono' };
const MARK_NAME: Record<Dir, string> = { A: 'Modular spatial symbol', B: 'Abstract F monogram', C: 'Generative structural mark' };
const BUDGET = 60000;

export function useData() {
  return useMemo(() => {
    const std = totals(presetLines('selective', 'new'));
    const den = totals(presetLines('density', 'new'));
    const cmp = conditionCompare(presetLines('selective', 'new'));
    const plan = planLayout(presetLines('selective', 'new'));
    return { std, den, cmp, plan };
  }, []);
}

/* ── Brand reveal: Intent → Structure → Form ─────────────────────────────────────────────────────────────────────── */
function reveal(d: Dir, el: HTMLElement) {
  const q = gsap.utils.selector(el);
  const tl = gsap.timeline();
  const tag = q('.rv-tag');
  if (d === 'A') {
    gsap.set(q('.rv-mod'), { transformOrigin: '50% 100%', scale: 0, opacity: 0 });
    gsap.set(q('.rv-word'), { yPercent: 110 });
    gsap.set(tag, { opacity: 0, y: 8 });
    tl.to(q('.rv-mod'), { scale: 1, opacity: 1, duration: 0.7, ease: 'expo.out', stagger: { each: 0.07, from: 'start' } })
      .to(q('.rv-word'), { yPercent: 0, duration: 0.9, ease: 'power3.out' }, '-=0.35')
      .to(tag, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.5');
  } else if (d === 'B') {
    const stroke = q(".rv-stroke")[0] as unknown as SVGPathElement | undefined;
    const len = stroke?.getTotalLength() ?? 100;
    gsap.set(stroke ?? [], { strokeDasharray: len, strokeDashoffset: len, opacity: 1 });
    gsap.set(q('.rv-fill'), { opacity: 0 });
    gsap.set(q('.rv-iq'), { scaleX: 0, transformOrigin: '0 50%' });
    gsap.set(q('.rv-word'), { clipPath: 'inset(0 100% 0 0)' });
    gsap.set(tag, { opacity: 0 });
    tl.to(stroke ?? [], { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' })
      .to(q('.rv-fill'), { opacity: 1, duration: 0.6, ease: 'power2.inOut' }, '-=0.2')
      .to(q('.rv-iq'), { scaleX: 1, duration: 0.5, ease: 'expo.out' }, '-=0.2')
      .to(q('.rv-word'), { clipPath: 'inset(0 0% 0 0)', duration: 1.1, ease: 'power2.inOut' }, '-=0.6')
      .to(tag, { opacity: 1, duration: 0.8, ease: 'power2.inOut' }, '-=0.4');
  } else {
    gsap.set(q('.rv-cell'), { opacity: 0 });
    gsap.set(q('.rv-line'), { opacity: 0 });
    gsap.set(q('.rv-node'), { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
    gsap.set(q('.rv-ch'), { opacity: 0 });
    gsap.set(tag, { opacity: 0 });
    tl.to(q('.rv-cell'), { opacity: 1, duration: 0.05, stagger: { each: 0.008, from: 'random' } })
      .to(q('.rv-node'), { opacity: 1, scale: 1, duration: 0.35, ease: 'expo.out', stagger: 0.05 }, '-=0.1')
      .to(q('.rv-line'), { opacity: 1, duration: 0.4, ease: 'power2.inOut' }, '-=0.15')
      .to(q('.rv-cell'), { opacity: 0, duration: 0.4, ease: 'power2.inOut' }, '<')
      .to(q('.rv-ch'), { opacity: 1, duration: 0.01, stagger: 0.06, ease: 'none' }, '-=0.1')
      .to(tag, { opacity: 1, duration: 0.5, ease: 'power3.out' });
  }
  if (prefersReducedMotion()) tl.progress(1);
  return tl;
}

function Reveal({ d, big = false }: { d: Dir; big?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const play = () => { if (!ref.current) return; tl.current?.kill(); tl.current = reveal(d, ref.current); };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    const onReplay = () => play();
    window.addEventListener('art:replay', onReplay);
    return () => { io.disconnect(); window.removeEventListener('art:replay', onReplay); tl.current?.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d]);
  const M = MARK[d];
  return (
    <div ref={ref} className={`reveal reveal-${d} ${big ? 'is-big' : ''}`}>
      <div className="reveal-mark">
        {d === 'C' && (
          <div className="rv-grid" aria-hidden>{Array.from({ length: 49 }, (_, i) => <span key={i} className="rv-cell" />)}</div>
        )}
        <M size={big ? 96 : 64} />
      </div>
      <Wordmark d={d} className="reveal-word" />
      <p className="rv-tag">Intelligence takes shape.</p>
    </div>
  );
}

/* ── Plan drawing (workspace visual) ─────────────────────────────────────────────────────────────────────────────── */
export function PlanDrawing({ d, plan }: { d: string; plan: ReturnType<typeof planLayout> }) {
  const W = BUILDING.w, D = BUILDING.d;
  return (
    <svg className={`plan plan-${d}`} viewBox={`-14 -12 ${W + 28} ${D + 26}`} role="img" aria-label="Floor plan of the sample 100 by 100 ft building with the Standard layout">
      {d === 'C' && Array.from({ length: 21 }, (_, i) => Array.from({ length: 21 }, (_, j) => <circle key={`${i}-${j}`} cx={i * 5} cy={j * 5} r="0.35" className="plan-dot" />))}
      <rect x="0" y="0" width={W} height={D} className="plan-wall" />
      <line x1="0" y1={D - STAGE_D} x2={W} y2={D - STAGE_D} className="plan-stage" />
      <text x="2" y={D - STAGE_D + 6} className="plan-t">LOADING &amp; STAGING</text>
      {plan.racks.map((r) => (
        <rect key={r.key} x={r.x} y={r.y} width={r.w - 0.4} height={r.d - 0.2} className={`plan-rack ${r.kind === 'sel' && r.index < 10 ? 'is-iq' : ''}`} />
      ))}
      {/* Measurement line */}
      <g className="plan-dim">
        <line x1="0" y1="-6" x2={W} y2="-6" /><line x1="0" y1="-8.5" x2="0" y2="-3.5" /><line x1={W} y1="-8.5" x2={W} y2="-3.5" />
        <text x={W} y="-8" textAnchor="end" className="plan-t">100 FT</text>
      </g>
      <g className="plan-dim">
        <line x1="-6" y1="0" x2="-6" y2={D} /><line x1="-8.5" y1="0" x2="-3.5" y2="0" /><line x1="-8.5" y1={D} x2="-3.5" y2={D} />
      </g>
      {/* Crosshair on the highlighted run */}
      <g className="plan-cross"><line x1="46" y1="5.5" x2="54" y2="5.5" /><line x1="50" y1="1.5" x2="50" y2="9.5" /></g>
    </svg>
  );
}

/* ── Budget stack chart ──────────────────────────────────────────────────────────────────────────────────────────── */
function Budget({ d, t }: { d: Dir; t: ReturnType<typeof totals> }) {
  const scale = BUDGET * 1.02;
  const ink = d === 'B' ? '#E9E8E3' : d === 'C' ? '#B4A4F4' : '#E9E8E3';
  const cats = CATEGORIES.filter((c) => t.byCategory[c.id] > 0);
  return (
    <div className={`budget budget-${d}`}>
      <div className="budget-bar" role="img" aria-label={`Estimated ${usd(t.cost)} of a ${usd(BUDGET)} budget`}>
        {cats.map((c) => (
          <span key={c.id} className="budget-seg" style={{ width: `${(t.byCategory[c.id] / scale) * 100}%`, ...(d === 'B' ? {} : ditherStyle(CATEGORY_LEVEL[c.id], 4, ink)) }}
            data-level={CATEGORY_LEVEL[c.id]} />
        ))}
        <span className="budget-mark" style={{ left: `${(BUDGET / scale) * 100}%` }} />
      </div>
      <ul className="budget-legend">
        {cats.map((c, i) => (
          <li key={c.id}><span className="lg-k" style={d === 'B' ? { opacity: 1 - i * 0.17 } : ditherStyle(CATEGORY_LEVEL[c.id], 4, ink)} />{c.short}<b>{usd(t.byCategory[c.id])}</b></li>
        ))}
      </ul>
    </div>
  );
}

/* ── Rows ────────────────────────────────────────────────────────────────────────────────────────────────────────── */
function LogoCell({ d }: { d: Dir }) {
  const M = MARK[d];
  return (
    <div className="frame f-logo">
      <p className="f-cap">Fig. 02.{d} — {MARK_NAME[d]}</p>
      <div className="logo-hero"><M size={112} /></div>
      <div className="logo-row">
        <span className="logo-lock"><Lockup d={d} size={28} /></span>
        <span className="logo-wm"><Wordmark d={d} /></span>
      </div>
      <div className="logo-small">
        {[48, 32, 24, 16].map((s) => <span key={s} className="logo-s"><M size={s} /><i>{s}</i></span>)}
        <span className="logo-s fav"><span className="fav-tile"><M size={14} mono /></span><i>favicon</i></span>
        <span className="logo-s chalk"><M size={24} mono /><i>mono</i></span>
      </div>
    </div>
  );
}

const SPEC = [
  ['Display', 'd-display', 'Space becomes possibility.', '96–120'],
  ['Hero', 'd-hero', 'Your warehouse. Reimagined.', '56–80'],
  ['Section', 'd-section', 'Two ways to use your space', '32–48'],
  ['Component', 'd-comp', 'New or used?', '20–24'],
  ['Body', 'd-body', 'Find the right storage equipment for your space, budget and business.', '16–18'],
  ['Supporting', 'd-support', 'Anything unknown stays unknown and goes on the list for the supplier.', '14'],
  ['Label', 'd-label', 'Fig. 04 — Illustrative layout · Sample 100 × 100 ft', '11–12'],
] as const;

function TypeCell({ d, std }: { d: Dir; std: ReturnType<typeof totals> }) {
  return (
    <div className="frame f-type">
      <p className="f-cap">Fig. 03.{d} — {FONTS[d]}</p>
      {SPEC.map(([k, cls, txt, px]) => (
        <div key={k} className="spec">
          <span className="spec-k">{k}<i>{px}</i></span>
          <span className={cls}>{txt}</span>
        </div>
      ))}
      <div className="spec">
        <span className="spec-k">Data<i>24–48</i></span>
        <span className="d-data">{usd(std.cost)}<small> · {int(std.positions)} spaces · {pct(std.selectivity)}</small></span>
      </div>
    </div>
  );
}

function HeroCell({ d }: { d: Dir }) {
  const M = MARK[d];
  return (
    <div className={`frame f-hero hero-${d}`}>
      {d === 'A' && <div className="cols12" aria-hidden>{Array.from({ length: 12 }, (_, i) => <span key={i} />)}</div>}
      <header className="h-top">
        <Lockup d={d} size={18} />
        <span className="h-nav">{d === 'C' ? '[ CONCEPT · DAY 006 ]' : 'Concept · Day 006'}</span>
      </header>
      <div className="h-visual"><Model d={d} label={`Illustrative warehouse model, ${NAME[d]} treatment`} zoom={d === 'B' ? 0.95 : 1.05} /></div>
      <div className="h-copy">
        <p className="h-eyebrow">{d === 'C' ? '01 / SPATIAL COMMERCE INTELLIGENCE' : 'Spatial commerce intelligence'}</p>
        <h3 className="h-title">{d === 'B' ? <>Your warehouse. <em>Reimagined.</em></> : <>Your warehouse.<br />Reimagined.</>}</h3>
        <p className="h-sub">Find the right storage equipment for your space, budget and business.</p>
        <div className="h-cta">
          <button type="button" className="cta-p">{d === 'C' ? '[ Plan my warehouse ]' : 'Plan my warehouse'}<span aria-hidden>→</span></button>
          <button type="button" className="cta-s">Explore an example</button>
        </div>
      </div>
      <p className="h-note">{d === 'B' ? 'Fig. 1 — Sample building, 100 × 100 ft. Illustrative.' : 'FIG. 01 — SAMPLE 100 × 100 FT · ILLUSTRATIVE'}</p>
      {d === 'C' && <><span className="coord c-tl">X 000 · Y 000</span><span className="coord c-br">X 100 · Y 100</span></>}
      {d === 'B' && <span className="h-mark"><M size={14} /></span>}
    </div>
  );
}

function WorkspaceCell({ d, data }: { d: Dir; data: ReturnType<typeof useData> }) {
  const { std, den, cmp, plan } = data;
  const save = cmp.new.cost - cmp.used.cost;
  const opts = [
    { id: 'std', on: true, name: LAYOUTS.selective.plain, tag: LAYOUTS.selective.label, t: std },
    { id: 'den', on: false, name: LAYOUTS.density.plain, tag: LAYOUTS.density.label, t: den },
  ];
  return (
    <div className={`frame f-ws ws-${d}`}>
      <header className="ws-top">
        <Lockup d={d} size={14} />
        <ol className="ws-steps">{['Welcome', 'Intake', 'Summary', 'Options', 'Fine-tune', 'Brief'].map((s, i) => <li key={s} data-on={i === 3 || undefined}><span>0{i + 1}</span>{s}</li>)}</ol>
        <span className="ws-chip">Sample data · Simulated AI</span>
      </header>
      <section className="ws-ctx">
        <p className="ws-label">{d === 'B' ? 'Chapter 04 — Options' : '04 / OPTIONS'}</p>
        <h4 className="ws-h">Two ways to use your space</h4>
        <p className="ws-p">Both are drawn on a sample 100 × 100 ft building. Pick one to see it in 3D.</p>
        <div className="ws-opts">
          {opts.map((o) => (
            <div key={o.id} className="ws-opt" data-on={o.on || undefined}>
              <span className="ws-opt-n"><i className="ws-radio" />{o.name}<em>{o.tag}</em></span>
              <span className="ws-opt-v"><b>{usd(o.t.cost)}</b><span>~{int(o.t.positions)} spaces</span><span>{pct(o.t.selectivity)} reach</span></span>
            </div>
          ))}
        </div>
        <div className="ws-cta"><span className="cta-s">Change requirements</span><span className="cta-p">Compare options<span aria-hidden>→</span></span></div>
      </section>
      <section className="ws-vis">
        <PlanDrawing d={d} plan={plan} />
        <span className="ws-vis-l">{d === 'B' ? 'Fig. 4 — Standard layout, plan' : 'FIG. 04 · STANDARD · PLAN · ILLUSTRATIVE'}</span>
      </section>
      <section className="ws-ai">
        <span className="ws-orb"><ParticleOrb size="100%" state="done" amp={0} onFail={() => {}} /></span>
        <div>
          <p className="ws-ai-l">{d === 'C' ? 'ASSISTANT · SIMULATED' : 'Assistant · simulated'}</p>
          <p className="ws-ai-t">Used racking could save about <b>{usd(save)}</b> on this layout. A supplier confirms condition and availability.</p>
        </div>
      </section>
    </div>
  );
}

function DataCell({ d, data }: { d: Dir; data: ReturnType<typeof useData> }) {
  const { std } = data;
  return (
    <div className={`frame f-data data-${d}`}>
      <p className="f-cap">Fig. 05.{d} — Budget allocation · Standard · new</p>
      <div className="kpis">
        <div><span className="kpi-l">Estimate</span><span className="kpi-v">{usd(std.cost)}</span></div>
        <div><span className="kpi-l">Left of budget</span><span className="kpi-v">{usd(BUDGET - std.cost)}</span></div>
        <div><span className="kpi-l">Pallet spaces</span><span className="kpi-v">~{int(std.positions)}</span></div>
      </div>
      <Budget d={d} t={std} />
      <p className="f-foot">Illustrative, equipment only. Not a supplier quotation.</p>
    </div>
  );
}

function MaterialCell({ d }: { d: Dir }) {
  const NOTES: Record<Dir, string[]> = {
    A: ['Matte graphite floor, brushed-steel frames', 'Soft key + hemisphere, contact shadows', 'Lavender only on the run the assistant changed'],
    B: ['Chalk-white scale model on a plinth', 'Warm raking light, long soft shadows', 'Reads as an architect’s maquette'],
    C: ['Structure only: steel wireframe, no surfaces', 'Dot lattice floor at 5 ft pitch', 'Cheapest to render; least physical'],
  };
  return (
    <div className="frame f-mat">
      <p className="f-cap">Fig. 06.{d} — Material &amp; light</p>
      <div className="mat-vis"><Model d={d} zoom={1.3} label={`Close view, ${NAME[d]} materials`} /></div>
      <ul className="mat-notes">{NOTES[d].map((n) => <li key={n}>{n}</li>)}</ul>
    </div>
  );
}

function TitleCell({ d }: { d: Dir }) {
  return (
    <div className={`frame f-title title-${d}`}>
      <Reveal d={d} big />
      <p className="t-fine">Day 006 — 100 Days of Digital Craft</p>
      <p className="t-disc">Concept prototype · Sample data · Simulated assistant</p>
    </div>
  );
}

/* ── Palette (shared) ────────────────────────────────────────────────────────────────────────────────────────────── */
const PALETTE = [
  ['Carbon', '#101113', 65], ['Graphite', '#202226', 20], ['Steel', '#555A63', 0], ['Chalk', '#E9E8E3', 10], ['Intelligence', '#B4A4F4', 5],
] as const;
const SEMANTIC = [['Success', '#7BC7A0'], ['Warning', '#E2B867'], ['Error', '#EE8C80'], ['Disabled', '#6B707A']] as const;

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

function Palette() {
  return (
    <div className="palette">
      <div className="pal-prop" aria-label="Proportion guide: 65% carbon, 20% graphite, 10% chalk, 5% intelligence">
        {PALETTE.filter((p) => p[2]).map(([n, h, w]) => <span key={n} style={{ flexGrow: w, background: h }} title={`${n} ${w}%`} />)}
      </div>
      <div className="pal-sw">
        {PALETTE.map(([n, h, w]) => (
          <div key={n} className="sw">
            <span className="sw-c" style={{ background: h }} />
            <b>{n}</b><span className="mono">{h}</span>
            <span className="mono sw-r">{w ? `${w}%` : 'rules'} · {contrast(h, '#101113') > 1.5 ? `${contrast(h, '#101113').toFixed(1)}:1 on carbon` : '—'}</span>
          </div>
        ))}
      </div>
      <div className="pal-sem">
        {SEMANTIC.map(([n, h]) => (
          <span key={n} className="sem"><i style={{ background: h }} />{n}<span className="mono">{h} · {contrast(h, '#101113').toFixed(1)}:1</span></span>
        ))}
      </div>
      <p className="pal-note">Steel is {contrast('#555A63', '#101113').toFixed(1)}:1 on carbon — for rules and disabled fills only, never for text. Lavender is {contrast('#B4A4F4', '#101113').toFixed(1)}:1, so it can carry text, but it is reserved for the assistant, active selections and changes the assistant caused. Semantic colours are muted to sit with chalk, and always ship with an icon or label.</p>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────────────────────────────────────────────────── */
type Focus = 'all' | Dir;

function Row({ n, title, note, focus, children }: { n: string; title: string; note?: string; focus: Focus; children: (d: Dir) => React.ReactNode }) {
  return (
    <section className="row" aria-labelledby={`r-${n}`}>
      <header className="row-h">
        <span className="row-n">{n}</span>
        <h2 id={`r-${n}`}>{title}</h2>
        {note && <p>{note}</p>}
      </header>
      <div className="row-g" data-focus={focus}>
        {DIRS.map((d) => <div key={d} className={`col d-${d}`} data-d={d} hidden={focus !== 'all' && focus !== d}>{children(d)}</div>)}
      </div>
    </section>
  );
}

export function ArtApp() {
  const data = useData();
  const [focus, setFocus] = useState<Focus>('all');
  return (
    <div className="art">
      <header className="art-top">
        <span className="art-brand">FORMIQ <i>Art direction study · temporary</i></span>
        <nav className="art-nav" aria-label="View">
          {(['all', ...DIRS] as Focus[]).map((f) => (
            <button key={f} type="button" aria-pressed={focus === f} onClick={() => setFocus(f)}>{f === 'all' ? 'Compare' : `${f} · ${NAME[f]}`}</button>
          ))}
          <button type="button" className="art-replay" onClick={() => window.dispatchEvent(new Event('art:replay'))}>Replay reveals</button>
        </nav>
      </header>

      <section className="intro">
        <div>
          <p className="intro-k">01 — Brand philosophy</p>
          <h1>Form follows intelligence.</h1>
          <p className="intro-p">FORMIQ turns a complex physical purchase into something a customer can see, understand and act on. The Architect gives it structure; the Sage gives it calm. Every direction below is measured on the same copy, the same illustrative data and the same rack geometry from the working app — so the differences you see are the direction, not the content.</p>
        </div>
        <aside className="rec">
          <p className="intro-k">Recommendation</p>
          <p className="rec-h"><b>A — Swiss Precision</b>, borrowing B’s figure captions.</p>
          <ul>
            <li><b>Usability.</b> Geist holds up at 12–14px in a dense workspace; Instrument Serif doesn’t, and Space Grotesk’s quirks get noisy in tables.</li>
            <li><b>Credibility.</b> A reads as an established industrial-technology company. B reads as a magazine; C reads as a developer tool.</li>
            <li><b>Distinctiveness.</b> A’s weakness is that it’s quiet. The modular F, the 12-column edge alignment and the lavender module give it a signature without decoration.</li>
            <li><b>Fit.</b> IBM Plex Mono is already in the app; Geist replaces Inter Tight one-for-one. Lowest risk to the working journey.</li>
          </ul>
          <p className="rec-c">Where I’d challenge A: B’s chalk maquette is the most beautiful 3D treatment. Worth testing it in A’s workspace before deciding.</p>
        </aside>
      </section>

      <Row n="02" title="Logo & wordmark" note="Symbol, horizontal lockup, wordmark, small sizes, favicon and one-colour." focus={focus}>{(d) => <LogoCell d={d} />}</Row>
      <Row n="03" title="Typography hierarchy" note="Same copy, the semantic scale from the brief. Rendered at ~55% of desktop size." focus={focus}>{(d) => <TypeCell d={d} std={data.std} />}</Row>

      <section className="row" aria-labelledby="r-04">
        <header className="row-h"><span className="row-n">04</span><h2 id="r-04">Colour</h2><p>Shared across all three directions; they differ in how much chalk and lavender they spend.</p></header>
        <Palette />
      </section>

      <Row n="05" title="Hero composition" note="Customer-outcome headline stays (CTA principles); the brand tagline lives in the reveal and the film." focus={focus}>{(d) => <HeroCell d={d} />}</Row>
      <Row n="06" title="Product workspace" note="Scene 04 with real numbers from the app’s own pricing functions. Orb is the live ParticleOrb." focus={focus}>{(d) => <WorkspaceCell d={d} data={data} />}</Row>
      <Row n="07" title="Data & charts" note="Category identity by rod pitch (as in the app) — never colour alone." focus={focus}>{(d) => <DataCell d={d} data={data} />}</Row>
      <Row n="08" title="Three.js material & light" note="Same planLayout geometry, three treatments. Static render; no post-processing." focus={focus}>{(d) => <MaterialCell d={d} />}</Row>

      <section className="row" aria-labelledby="r-09">
        <header className="row-h"><span className="row-n">09</span><h2 id="r-09">Motion identity — Intent → Structure → Form</h2>
          <p>Each reveal plays the three beats in its own material. power3.out for entrances, power2.inOut for coordinated changes, expo.out for the one cinematic moment. Reduced motion shows the final frame.</p></header>
        <div className="motion-key">
          <span><b>Intent</b> a word, a line, a point — the customer’s request</span>
          <span><b>Structure</b> the grid and the modules arrive</span>
          <span><b>Form</b> the mark resolves; lavender lands last</span>
        </div>
      </section>
      <Row n="10" title="Film title card" note="The last frame of the 45-second film, 16:9." focus={focus}>{(d) => <TitleCell d={d} />}</Row>

      <footer className="art-foot">Temporary study page — dev only, not part of the build. FORMIQ is a concept; all figures are illustrative sample data, the assistant is a deterministic simulation. Fonts: Geist, Instrument Serif, Manrope, Space Grotesk, Space Mono (SIL OFL, via Google Fonts for this preview); IBM Plex Mono (bundled).</footer>
    </div>
  );
}
