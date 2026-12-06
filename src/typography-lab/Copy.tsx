// Copy view: the five surfaces (hero, conversation, workspace, summary, title cards) re-set with each messaging
// direction's words, inside the same frame, type roles and layout as the other specimens, so copy is judged on its own.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Model } from '@/art/Model';
import { PlanDrawing, useData } from '@/art/ArtApp';
import { ParticleOrb } from '@/components/ParticleOrb';
import { Symbol } from '@/brand/Wordmark';
import { prefersReducedMotion } from '@/motion/reduced';
import { Scaled } from './Specimens';
import { CRITERIA, DIRECTIONS, FIG, type Direction, type SurfaceId } from './copyData';

const SAMPLE = <span className="r-t sp-sample">Sample data · simulated assistant · copy study</span>;
export const dirOf = (id: string) => DIRECTIONS.find((d) => d.id === id) ?? DIRECTIONS[0];

export function CopySurface({ d, surface, theme }: { d: Direction; surface: SurfaceId; theme: string }) {
  if (surface === 'hero') return <CopyHero d={d} theme={theme} />;
  if (surface === 'chat') return <CopyChat d={d} />;
  if (surface === 'ws') return <CopyWorkspace d={d} />;
  if (surface === 'sum') return <CopySummary d={d} />;
  return <CopyFilm d={d} />;
}

function CopyHero({ d, theme }: { d: Direction; theme: string }) {
  const h = d.hero;
  return (
    <div className="sp sp-hero cp-hero">
      <nav className="sh-nav" aria-label="Specimen navigation">
        <span className="sh-brand"><Symbol size={18} /><span className="r-d sh-brand-w">formiq</span></span>
        <span className="sh-links r-u"><span>How it works</span><span>Film</span></span>
        <span className="r-t sh-tag">Concept</span>
      </nav>
      <div className="sh-grid">
        <div className="sh-copy">
          <span className="r-t sh-eyebrow">{h.eyebrow}</span>
          <h2 className="r-d sh-title cp-title"><span>{h.title[0]}</span> <span className="cp-dim">{h.title[1]}</span></h2>
          <p className="r-u sh-sub">{h.sub}</p>
          <div className="sh-ctas">
            <button type="button" className="sp-btn is-primary r-u">{h.primary}</button>
            <button type="button" className="sp-btn r-u">{h.secondary}</button>
          </div>
          <p className="r-u cp-reassure">{h.reassure}</p>
        </div>
        <div className="sh-model">
          <Model d="E" zoom={1.05} label="Illustrative 3D warehouse layout (sample)" />
          <span className="r-t sh-fig">Sample 100 × 100 ft building · illustrative</span>
          {theme === 'light' && <span className="sh-note r-t">3D stays on studio graphite in both themes</span>}
        </div>
      </div>
      {d.values.length > 0 && (
        <div className="cp-values">
          {d.values.map(([t, s]) => <div key={t}><h3 className="r-u cp-vt">{t}</h3><p className="r-u cp-vd">{s}</p></div>)}
        </div>
      )}
      <div className="cp-how">
        <span className="r-t cp-k">How it works</span>
        <ol>{d.how.map(([t, s], i) => <li key={t}><span className="r-t cp-n">{String(i + 1).padStart(2, '0')}</span><span className="r-u"><b>{t}</b> {s}</span></li>)}</ol>
      </div>
      <div className="cp-final">
        <p className="r-d cp-final-line">{d.final.line}</p>
        <button type="button" className="sp-btn is-primary r-u">{d.final.cta}</button>
      </div>
    </div>
  );
}

function CopyChat({ d }: { d: Direction }) {
  const c = d.chat;
  const [orbOk, setOrbOk] = useState(true);
  return (
    <div className="sp sp-chat">
      <div className="sc-head">
        {orbOk ? <div className="sc-orb"><ParticleOrb size="100%" state="idle" amp={0.25} onFail={() => setOrbOk(false)} /></div> : <div className="sc-orb is-flat" aria-hidden />}
        <div><span className="r-u sc-name">{d.id === 'now' ? 'Assistant' : 'FORMIQ Guide'}</span><span className="r-t sc-state">Simulated · ready</span></div>
      </div>
      <div>
        <h3 className="r-d sc-q">{c.title}</h3>
        <p className="r-u cp-intro">{c.intro}</p>
      </div>
      <div className="sc-chips" role="group" aria-label="Suggested prompts">
        {c.prompts.map((p) => <button key={p} type="button" className="sp-chip r-u">{p}</button>)}
      </div>
      <div className="sc-log">
        <div className="sc-msg is-user"><span className="r-t sc-who">You</span><p className="r-u">{c.user}</p></div>
        <div className="sc-msg"><span className="r-t sc-who">{d.id === 'now' ? 'Assistant' : 'Guide'} · simulated</span><p className="r-u">{c.reply}</p>
          <div className="sc-facts"><span className="r-t">Floor area <b>10,000 ft²</b></span><span className="r-t">Budget <b>$60,000</b></span><span className="r-t">Clear height <b className="is-unk">Unknown</b></span></div>
          <p className="r-u cp-follow">{c.follow}</p>
        </div>
      </div>
      <form className="sc-composer" onSubmit={(e) => e.preventDefault()}>
        <input className="r-u" placeholder={c.placeholder} aria-label="Message (specimen)" />
        <button type="submit" className="sp-btn is-primary r-u">{c.send}</button>
      </form>
      {SAMPLE}
    </div>
  );
}

function CopyWorkspace({ d }: { d: Direction }) {
  const { plan } = useData();
  const w = d.ws;
  const cards = [
    { f: FIG.std, gain: 'Every pallet can be reached directly. Best for many different products.', give: 'Aisles take floor space, so fewer spaces fit.', fit: true },
    { f: FIG.dense, gain: 'More pallet spaces from the same floor.', give: 'Some pallets sit behind others. Best for a few products in bulk.', fit: false },
  ];
  return (
    <div className="sp cp-ws">
      <div className="cp-panel">
        <span className="r-t cp-k">04 / <b>Options</b></span>
        <h3 className="r-d cp-scene-title">{w.title}</h3>
        <p className="r-u cp-scene-sub">{w.sub}</p>
        <div className="cp-cards">
          {cards.map(({ f, gain, give, fit }) => (
            <div key={f.name} className={`cp-card ${fit ? 'is-on' : ''}`}>
              <div className="cp-card-top"><span className="r-u cp-card-name">{f.name}</span><span className="r-t cp-k">{f.tech}</span>{fit && <span className="r-t cp-fit">Fits what you said</span>}</div>
              <div className="cp-card-nums r-t">{/* Uncut Plan8 draws “~” like a minus sign, so the current copy reads “-300”; the directions use words instead. */}
                <span><b>{d.id === 'now' ? f.spaces : f.spaces.replace('~', '')}</b> {d.id === 'now' ? 'spaces' : 'spaces in sketch'}</span><span><b>{f.reach}</b> reachable</span><span><b>{f.cost}</b> new</span></div>
              <p className="r-u cp-trade">+ {gain}</p><p className="r-u cp-trade">− {give}</p>
            </div>
          ))}
        </div>
        <p className="r-u cp-fine">Spaces are counted from the sketch, not a capacity. A supplier confirms aisles, clearances, load ratings and fire code.</p>
        <div className="cp-ctabar">
          <button type="button" className="sp-btn r-u">{w.secondary}</button>
          <button type="button" className="sp-btn is-primary r-u">{w.cta}</button>
        </div>
      </div>
      <div className="cp-visual"><PlanDrawing d="E" plan={plan} /><span className="r-t sw-fig">Sample 100 × 100 ft building · illustrative</span></div>
    </div>
  );
}

function CopySummary({ d }: { d: Direction }) {
  const s = d.summary;
  const known = [['Floor area', '10,000 sq ft'], ['Budget', '$60,000'], ['What is being stored', 'Pallets of many different products'], ['New or used', 'Open to either'], ['Clear height', '24 ft'], ['Pallet size', '48×40 in'], ['Site location', 'Columbus, OH']];
  const open = [['Max pallet weight', 'A supplier or engineer must size beams and frames'], ['Pallet positions needed', 'Defines the scope of the layout'], ['Freight & installation', 'Scope of the quotation'], ['Timeline', 'Stock and installation scheduling']];
  return (
    <div className="sp cp-sum">
      <div>
        <span className="r-t cp-k">06 / <b>Project brief</b></span>
        <h3 className="r-d cp-scene-title">{s.title}</h3>
        <p className="r-u cp-scene-sub">{s.sub}</p>
      </div>
      <section className="cp-brief">
        <span className="r-t cp-k">The plan</span>
        <p className="r-u cp-lead">{FIG.std.name} layout · {d.id === 'now' ? FIG.std.spaces : `About ${FIG.std.spaces.replace('~', '')}`} spaces in this sketch · {FIG.std.reach} reachable · {FIG.std.cost} estimated, new</p>
      </section>
      <section className="cp-brief">
        <span className="r-t cp-k">Known · 7</span>
        <dl className="cp-dl">{known.map(([k, v]) => <div key={k}><dt className="r-u">{k}</dt><dd className="r-u">{v}</dd></div>)}</dl>
      </section>
      <section className="cp-brief">
        <span className="r-t cp-k">Open questions for the supplier · 6</span>
        <ul className="cp-open">{open.map(([k, v]) => <li key={k} className="r-u"><b>{k}</b><span>{v}</span></li>)}<li className="r-u cp-more">And 2 more</li></ul>
      </section>
      <div className="cp-ctabar">
        <button type="button" className="sp-btn r-u">{s.secondary}</button>
        <button type="button" className="sp-btn is-primary r-u">{s.cta}</button>
      </div>
      <p className="r-u cp-fine">{s.reassure}</p>
      {SAMPLE}
    </div>
  );
}

function FilmCard({ d, i, vertical = false }: { d: Direction; i: number; vertical?: boolean }) {
  const lines = [d.film.problem, ...d.film.captions];
  const end = i >= lines.length;
  return (
    <div className={`fc ${vertical ? 'is-v' : ''} ${end ? 'is-end' : ''}`}>
      <span className="r-t fc-chap">{String(Math.min(i + 1, 7)).padStart(2, '0')} / 07</span>
      {end ? (
        <div className="fc-end"><span className="r-d fc-word">FORMIQ</span><span className="r-u fc-tag">Intelligence takes shape.</span></div>
      ) : (
        <h2 className="r-d fc-line"><span className="fc-mask"><span className="fc-in">{lines[i]}</span></span></h2>
      )}
      <span className="r-t fc-foot">Concept film · fictional brand · sample data</span>
    </div>
  );
}

function CopyFilm({ d }: { d: Direction }) {
  const N = d.film.captions.length + 2;
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(!prefersReducedMotion());
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!play) return; const t = setTimeout(() => setI((n) => (n + 1) % N), 2600); return () => clearTimeout(t); }, [i, play, N]);
  useEffect(() => { setI(0); }, [d.id]);
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => { gsap.from('.sf-pair .fc-in, .sf-pair .fc-word, .sf-pair .fc-tag', { yPercent: 110, duration: 1.0, ease: 'expo.out', stagger: 0.12 }); }, root);
    return () => ctx.revert();
  }, [i, d.id]);
  return (
    <div className="sp sp-film" ref={root}>
      <div className="sf-ctrl">
        <button type="button" className="sp-btn r-u" onClick={() => setI((n) => (n + N - 1) % N)}>Previous</button>
        <button type="button" className="sp-btn r-u" aria-pressed={play} onClick={() => setPlay(!play)}>{play ? 'Pause' : 'Play'}</button>
        <button type="button" className="sp-btn r-u" onClick={() => setI((n) => (n + 1) % N)}>Next</button>
        <span className="r-t">Card {i + 1} / {N}</span>
      </div>
      <div className="sf-pair">
        <Scaled w={1920} h={1080} className="sf-h"><FilmCard d={d} i={i} /></Scaled>
        <Scaled w={1080} h={1920} className="sf-v"><FilmCard d={d} i={i} vertical /></Scaled>
      </div>
      <ol className="cp-film-list">
        {[d.film.problem, ...d.film.captions, 'FORMIQ — Intelligence takes shape.'].map((l, n) => (
          <li key={n}><button type="button" className={`r-u ${n === i ? 'is-on' : ''}`} onClick={() => { setI(n); setPlay(false); }}><span className="r-t cp-n">{String(n + 1).padStart(2, '0')}</span>{l}</button></li>
        ))}
      </ol>
    </div>
  );
}

/** Notes under each frame: the direction's angle, its scores and what to watch for. */
export function CopyNotes({ d }: { d: Direction }) {
  const total = d.scores ? (d.scores.reduce((a, b) => a + b, 0) / d.scores.length).toFixed(1) : null;
  return (
    <div className="cp-notes">
      <p><b>{d.id === 'now' ? 'Current' : d.id} · {d.name}</b> — {d.angle}</p>
      {d.scores && (
        <ul className="cp-scores" aria-label="Scores, 1 to 5">
          {CRITERIA.map((c, n) => <li key={c}><span>{c}</span><b>{d.scores![n]}</b></li>)}
          <li className="is-total"><span>Average</span><b>{total}</b></li>
        </ul>
      )}
      <ul className="cp-flags">{d.flags.map((f) => <li key={f}>{f}</li>)}</ul>
    </div>
  );
}
