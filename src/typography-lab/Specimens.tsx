// Specimens A–F. Every element is set through the role classes (.r-d display, .r-u functional, .r-t technical), so
// the same markup re-sets itself for whichever pairing the frame carries. Figures are the brief's specimen copy and
// clearly labelled sample data — not prices, quotes or availability.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { Model } from '@/art/Model';
import { PlanDrawing, useData } from '@/art/ArtApp';
import { ParticleOrb } from '@/components/ParticleOrb';
import { Symbol, Wordmark } from '@/brand/Wordmark';
import { rodUrl } from '@/charts/dither';
import { prefersReducedMotion } from '@/motion/reduced';
import { FONT, type System } from './data';
import { measureFigures } from './measure';

const SAMPLE = <span className="r-t sp-sample">Sample data · simulated assistant</span>;

/* ── A · Brand ──────────────────────────────────────────────────────────────────────────────────────────────────── */
export function Brand() {
  return (
    <div className="sp sp-brand">
      <div className="sb-hero">
        <span className="r-d sb-word">formiq<span className="acc">.</span></span>
        <span className="r-d sb-line">Intelligence takes shape.</span>
      </div>
      <div className="sb-rows">
        <div><span className="r-t sb-k">Tagline</span><span className="r-d sb-m">Form follows intelligence.</span></div>
        <div><span className="r-t sb-k">Descriptor</span><span className="r-u sb-s">Spatial commerce intelligence.</span></div>
        <div><span className="r-t sb-k">Label</span><span className="r-t sb-l">Spatial commerce intelligence.</span></div>
      </div>
      <div className="sb-lock">
        <div className="sb-lock-a"><Symbol size={28} /><span className="r-d sb-lock-word">formiq</span></div>
        <div className="sb-lock-b"><Wordmark className="sb-rodmark" /><span className="r-t sb-k">Approved rod wordmark, for harmony check</span></div>
      </div>
    </div>
  );
}

/* ── B · Hero (with the real 3D warehouse) ──────────────────────────────────────────────────────────────────────── */
export function Hero({ theme }: { theme: string }) {
  return (
    <div className="sp sp-hero">
      <nav className="sh-nav" aria-label="Specimen navigation">
        <span className="sh-brand"><Symbol size={18} /><span className="r-d sh-brand-w">formiq</span></span>
        <span className="sh-links r-u"><span>Product</span><span>How it works</span><span>Film</span></span>
        <span className="r-t sh-tag">Concept</span>
      </nav>
      <div className="sh-grid">
        <div className="sh-copy">
          <span className="r-t sh-eyebrow">Spatial commerce intelligence</span>
          <h2 className="r-d sh-title">Intelligence takes shape.</h2>
          <p className="r-u sh-sub">Discover, visualize and configure the right equipment for your business. All through a conversation.</p>
          <div className="sh-ctas">
            <button type="button" className="sp-btn is-primary r-u">Plan my warehouse</button>
            <button type="button" className="sp-btn r-u">Watch the experience</button>
          </div>
        </div>
        <div className="sh-model">
          <Model d="E" zoom={1.05} label="Illustrative 3D warehouse layout (sample)" />
          <span className="r-t sh-fig">FIG. 001 — Spatial configuration</span>
          <span className="r-t sh-anno" style={{ left: '8%', top: '10%' }}>A-01 · Selective run</span>
          {theme === 'light' && <span className="sh-note r-t">3D stays on studio graphite in both themes</span>}
        </div>
      </div>
    </div>
  );
}

/* ── C · Conversation ───────────────────────────────────────────────────────────────────────────────────────────── */
export function Conversation() {
  const [orbOk, setOrbOk] = useState(true);
  return (
    <div className="sp sp-chat">
      <div className="sc-head">
        {orbOk ? <div className="sc-orb"><ParticleOrb size="100%" state="idle" amp={0.25} onFail={() => setOrbOk(false)} /></div> : <div className="sc-orb is-flat" aria-hidden />}
        <div><span className="r-u sc-name">Assistant</span><span className="r-t sc-state">Simulated · listening</span></div>
      </div>
      <h3 className="r-d sc-q">Tell me about your space.</h3>
      <div className="sc-log">
        <div className="sc-msg is-user"><span className="r-t sc-who">You</span><p className="r-u">I need to equip a 10,000 sq. ft. warehouse with a $60,000 budget.</p></div>
        <div className="sc-msg"><span className="r-t sc-who">Assistant</span><p className="r-u">Let's explore storage configurations based on your space and requirements.</p>
          <div className="sc-facts"><span className="r-t">Floor area <b>10,000 ft²</b></span><span className="r-t">Budget <b>$60,000</b></span><span className="r-t">Clear height <b className="is-unk">Unknown</b></span></div>
        </div>
      </div>
      <div className="sc-chips" role="group" aria-label="Suggestions">
        {['Compare high-density', 'Add a mezzanine', 'What clear height do I need?'].map((c) => <button key={c} type="button" className="sp-chip r-u">{c}</button>)}
      </div>
      <form className="sc-composer" onSubmit={(e) => e.preventDefault()}>
        <input className="r-u" placeholder="Describe your space, goods or budget…" aria-label="Message (specimen)" />
        <button type="submit" className="sp-btn is-primary r-u">Send</button>
      </form>
      {SAMPLE}
    </div>
  );
}

/* ── D · Technical data ─────────────────────────────────────────────────────────────────────────────────────────── */
export function Technical({ sys }: { sys: System }) {
  const { plan } = useData();
  const [fig, setFig] = useState<Record<string, string>>({});
  useEffect(() => {
    let on = true;
    Promise.all((['display', 'ui', 'tech'] as const).map(async (r) => [r, await measureFigures(FONT[sys[r].font].family, sys[r].wght)] as const)).then((x) => on && setFig(Object.fromEntries(x)));
    return () => { on = false; };
  }, [sys]);
  return (
    <div className="sp sp-data">
      <div className="sd-kpis">
        <div><span className="r-t sd-k">Floor area</span><span className="r-d sd-big">10,000<span className="sd-unit">ft²</span></span></div>
        <div><span className="r-t sd-k">Budget</span><span className="r-d sd-big">$60,000</span></div>
        <div><span className="r-t sd-k">Difference</span><span className="r-d sd-big is-acc">$9,600</span></div>
      </div>
      <div className="sd-rows">
        <div className="sd-row"><span className="r-t">01 / Selective storage</span><span className="sd-bar" style={{ ['--v' as string]: 48500 / 60000, backgroundImage: rodUrl(3) }} /><span className="r-t sd-num">$48,500</span></div>
        <div className="sd-row"><span className="r-t">02 / High-density storage</span><span className="sd-bar" style={{ ['--v' as string]: 38900 / 60000, backgroundImage: rodUrl(3, '#5b7cff') }} /><span className="r-t sd-num">$38,900</span></div>
        <div className="sd-row is-total"><span className="r-t">Budget</span><span className="sd-bar is-line" /><span className="r-t sd-num">$60,000</span></div>
      </div>
      <figure className="sd-fig">
        <div className="sd-fig-plan"><PlanDrawing d="E" plan={plan} /></div>
        <figcaption className="r-t">FIG. 001 — Spatial configuration<br /><span>Illustrative layout · 100 × 100 ft sample building</span></figcaption>
      </figure>
      <div className="sd-tests">
        <h3 className="r-t sd-k">Figure tests</h3>
        {(['display', 'ui', 'tech'] as const).map((r) => (
          <div key={r} className="sd-test">
            <span className="r-t sd-k">{r === 'ui' ? 'functional' : r} · {FONT[sys[r].font].name} · {fig[r] ?? '…'}</span>
            <span className={`sd-col r-${r[0]}`}><span>$48,500</span><span>$38,900</span><span>$11,111</span><span>$9,600</span></span>
            <span className={`sd-col sd-tnum r-${r[0]}`}><span>$48,500</span><span>$38,900</span><span>$11,111</span><span>$9,600</span></span>
            <span className={`sd-sup r-${r[0]}`}>10,000 ft<sup>2</sup> · 10,000 ft² · 1/2</span>
          </div>
        ))}
        <p className="r-u sd-note">White: default figures. Blue: <code>tabular-nums</code> requested — only fonts with a tnum feature (or a monospace) will actually align. Superscript line: HTML &lt;sup&gt;, then the ² character, then a fraction.</p>
      </div>
      {SAMPLE}
    </div>
  );
}

/* ── E · Product workspace ──────────────────────────────────────────────────────────────────────────────────────── */
export function Workspace() {
  const { plan } = useData();
  const cats = [
    ['01', 'Selective pallet racking', 'Every pallet directly accessible.'],
    ['02', 'Drive-in racking', 'Deep lanes, fewer aisles.'],
    ['03', 'Longspan shelving', 'Hand-loaded stock and cartons.'],
    ['04', 'Mezzanine floor', 'Needs a qualified structural assessment.'],
  ];
  return (
    <div className="sp sp-ws">
      <div className="sw-col sw-req">
        <h3 className="r-t sw-h">Requirements</h3>
        {[['Floor area', '10,000 ft²'], ['Budget', '$60,000'], ['Goods', 'Palletised'], ['Clear height', null], ['Forklift type', null]].map(([k, v]) => (
          <label key={k} className="sw-field"><span className="r-t">{k}</span><input className={`r-u ${v ? '' : 'is-unk'}`} defaultValue={v ?? ''} placeholder="Unknown" /></label>
        ))}
      </div>
      <div className="sw-col sw-mid">
        <div className="sw-plan">
          <PlanDrawing d="E" plan={plan} />
          <span className="r-t sw-anno" style={{ left: '22%', top: '3%' }}>A-01 · Selective run</span>
          <span className="r-t sw-anno" style={{ left: '58%', top: '62%' }}>L-01 · Staging</span>
          <span className="r-t sw-fig">FIG. 001 — Spatial configuration</span>
        </div>
        <div className="sw-cards">
          {cats.map(([n, t, d]) => (
            <article key={n} className="sw-card"><span className="r-t sw-n">{n}</span><h4 className="r-u sw-t">{t}</h4><p className="r-u sw-d">{d}</p><span className="r-t sw-tag">Illustrative category</span></article>
          ))}
        </div>
      </div>
      <div className="sw-col sw-side">
        <h3 className="r-t sw-h">Scenarios</h3>
        {[['01 / Selective', 48500, '#e9e8e3'], ['02 / High-density', 38900, '#5b7cff']].map(([k, v, c]) => (
          <div key={k as string} className="sw-scen">
            <div className="sw-scen-top"><span className="r-t">{k}</span><span className="r-d sw-scen-v">${(v as number).toLocaleString('en-US')}</span></div>
            <span className="sw-bar" style={{ ['--v' as string]: (v as number) / 60000, backgroundImage: rodUrl(3, c as string) }} />
          </div>
        ))}
        <div className="sw-sum">
          <span className="r-t">Summary</span>
          <p className="r-u">High-density saves <b className="r-t">$9,600</b> against selective, at the cost of direct access to every pallet.</p>
        </div>
        <button type="button" className="sp-btn is-primary r-u sw-cta">Review draft enquiry</button>
        {SAMPLE}
      </div>
    </div>
  );
}

/* ── F · Film title cards (1920×1080 and 1080×1920) ─────────────────────────────────────────────────────────────── */
export const CARDS = ['The physical world is complex.', 'Understanding it shouldn\'t be.', 'Start with a conversation.', 'Give your requirements form.', 'See the impact of every decision.'];

export function Scaled({ w, h, children, className = '' }: { w: number; h: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.3);
  useLayoutEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setK(el.clientWidth / w));
    ro.observe(el); return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} className={`scaled ${className}`} style={{ aspectRatio: `${w} / ${h}` }}>
      <div className="scaled-in" style={{ width: w, height: h, transform: `scale(${k})` }}>{children}</div>
    </div>
  );
}

export function Card({ i, vertical = false }: { i: number; vertical?: boolean }) {
  const end = i >= CARDS.length;
  return (
    <div className={`fc ${vertical ? 'is-v' : ''} ${end ? 'is-end' : ''}`}>
      <span className="r-t fc-chap">{String(Math.min(i + 1, 6)).padStart(2, '0')} / 06</span>
      {end ? (
        <div className="fc-end"><span className="r-d fc-word">FORMIQ</span><span className="r-u fc-tag">Intelligence takes shape.</span></div>
      ) : (
        <h2 className="r-d fc-line"><span className="fc-mask"><span className="fc-in">{CARDS[i]}</span></span></h2>
      )}
      <span className="r-t fc-foot">Concept film · fictional brand</span>
    </div>
  );
}

export function TitleCards({ sys }: { sys: System }) {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(!prefersReducedMotion());
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!play) return; const t = setTimeout(() => setI((n) => (n + 1) % 6), 2600); return () => clearTimeout(t); }, [i, play]);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.fc-in, .fc-word, .fc-tag', { yPercent: 110, duration: 1.0, ease: 'expo.out', stagger: 0.12 });
      gsap.from('.fc-chap, .fc-foot', { opacity: 0, duration: 0.6, delay: 0.3 });
    }, root);
    return () => ctx.revert();
  }, [i, sys]);
  return (
    <div className="sp sp-film" ref={root}>
      <div className="sf-ctrl">
        <button type="button" className="sp-btn r-u" onClick={() => setI((n) => (n + 5) % 6)}>Previous</button>
        <button type="button" className="sp-btn r-u" aria-pressed={play} onClick={() => setPlay(!play)}>{play ? 'Pause' : 'Play'}</button>
        <button type="button" className="sp-btn r-u" onClick={() => setI((n) => (n + 1) % 6)}>Next</button>
        <span className="r-t">Card {i + 1} / 6 · 1920×1080 and 1080×1920</span>
      </div>
      <div className="sf-pair">
        <Scaled w={1920} h={1080} className="sf-h"><Card i={i} /></Scaled>
        <Scaled w={1080} h={1920} className="sf-v"><Card i={i} vertical /></Scaled>
      </div>
      <div className="sf-strip">
        {Array.from({ length: 6 }, (_, n) => (
          <button key={n} type="button" className={`sf-thumb ${n === i ? 'is-on' : ''}`} onClick={() => { setI(n); setPlay(false); }} aria-label={`Card ${n + 1}`}>
            <Scaled w={1920} h={1080}><Card i={n} /></Scaled>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Tester: editable lines at true pixel sizes ─────────────────────────────────────────────────────────────────── */
export function Tester({ sys }: { sys: System }) {
  const rows: [string, 'd' | 'u' | 't', number][] = [['Display 96', 'd', 96], ['Display 56', 'd', 56], ['Display 32', 'd', 32], ['Functional 18', 'u', 18], ['Functional 14.5', 'u', 14.5], ['Functional 12', 'u', 12], ['Technical 13', 't', 13], ['Technical 11', 't', 11]];
  const roleName = { d: 'display', u: 'ui', t: 'tech' } as const;
  return (
    <div className="sp sp-test">
      <p className="r-u st-note">Click any line to edit. Sizes are true pixels × the size control. Glyph line tests the characters FORMIQ needs.</p>
      {rows.map(([label, k, px]) => (
        <div key={label} className="st-row">
          <span className="r-t st-k">{label} · {FONT[sys[roleName[k]].font].name}</span>
          <div className={`r-${k} st-line`} style={{ fontSize: `calc(var(--${k}-k) * ${px}px)` }} contentEditable suppressContentEditableWarning spellCheck={false}>
            {k === 't' ? '01 / SELECTIVE STORAGE — 10,000 FT² · $48,500 · A-01 L-01 0O 1Il' : px > 40 ? 'Intelligence takes shape.' : 'Discover, visualize and configure the right equipment — 10,000 ft², $60,000.'}
          </div>
        </div>
      ))}
      <div className="st-row"><span className="r-t st-k">Glyphs</span><div className="r-u st-line st-glyph">ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 $ € £ ² ³ ½ × ÷ ± → ← ↑ ↓ / — – · • “” ‘’ &amp; @ # % ( ) [ ]</div></div>
    </div>
  );
}
