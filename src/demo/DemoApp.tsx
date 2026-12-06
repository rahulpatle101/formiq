// RACK — the film. The live app (its own store, its own 3D scene, the same simulated assistant) runs underneath; a GSAP
// timeline plays the cue script into it and draws the editorial layers on top: the problem, captions and brand.
// Chapter jumps reset the app and replay earlier cues instantly, so every chapter starts from the right state.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Shell } from '@/app/App';
import { useStore } from '@/state/store';
import { prefersReducedMotion } from '@/motion/reduced';
import { Wordmark } from '@/brand/Wordmark';
import { ArrivalIntro } from '@/arrival/ArrivalIntro';
import { sceneGate } from '@/arrival/gate';
import { RodBeing } from '@/components/character/RodBeing';
import type { AIState } from '@/components/smoothui/ai-core';
import { COPY } from '@/content/copy';
import { BRAND, CAPTIONS, CHAPTERS, CLICKS, CUES, DURATION, JARGON, OPEN, PROBLEM_LINE, type Cue } from './script';

const EXIT_BK = 168; // the ending's Blocky (px)

type Phase = 'landing' | 'film' | 'ended';
const frames = (n = 2) => new Promise<void>((r) => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const mmss = (t: number) => `00:${String(Math.floor(t)).padStart(2, '0')}`;
/** Where the docked Blocky is on screen (the ending's Blocky leaves from there). */
const dockRect = () => document.querySelector('.assistant .orb-stage .orb-body')?.getBoundingClientRect() ?? null;

export function DemoApp() {
  const store = useStore();
  const storeRef = useRef(store);
  storeRef.current = store;

  const [phase, setPhase] = useState<Phase>('landing');
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [captions, setCaptions] = useState(true);
  const [present, setPresent] = useState(() => new URLSearchParams(location.search).has('present'));
  const [spot, setSpot] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [arrivalRun, setArrivalRun] = useState(0);   // > 0: the arrival is playing (the key restarts it)
  const [exitBk, setExitBk] = useState<AIState | null>(null);
  const reduced = useRef(prefersReducedMotion());

  const tl = useRef<gsap.core.Timeline | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const busyJump = useRef(false);

  // ── Cues → app actions ───────────────────────────────────────────────────────────────────────────────────────────
  const run = useCallback((c: Cue, instant = false) => {
    const s = storeRef.current;
    switch (c.kind) {
      case 'type': if (!instant) s.setComposing(true); return;
      case 'ask': s.setDraft(null); s.setComposing(false); (instant ? s.askInstant : s.ask)(c.text); return;
      case 'go': s.dispatch({ type: 'goStage', stage: c.stage, source: 'ai' }); return;
      case 'act': s.dispatch(c.action); return;
      case 'spot': setSpot(c.target); return;
      case 'sheet': setSpot(null); setSheet(c.open); s.setSheetOpen(c.open); return;
    }
  }, []);

  const resetApp = useCallback(async () => {
    const s = storeRef.current;
    s.clearConversation(); s.setDraft(null); s.setComposing(false);
    s.setSheetOpen(false); setSheet(false);
    setArrivalRun(0); setExitBk(null);
    s.dispatch({ type: 'reset' });
    s.dispatch({ type: 'focusScene', target: 'overview' }); // the camera returns to the whole building
    setSpot(null);
    await frames(2);
  }, []);

  // ── The timeline ────────────────────────────────────────────────────────────────────────────────────────────────
  const build = useCallback(() => {
    tl.current?.kill();
    const q = gsap.utils.selector(root);
    const t = gsap.timeline({
      paused: true,
      onUpdate() {
        const time = t.time();
        if (bar.current) bar.current.style.transform = `scaleX(${time / DURATION})`;
        if (clock.current) clock.current.textContent = mmss(time);
        const ch = CHAPTERS.findLastIndex((c) => c.t <= time + 0.01);
        setChapter((p) => (p === ch ? p : ch));
      },
      onComplete() { setPlaying(false); setPhase('ended'); },
    });
    t.set({}, {}, DURATION);
    const R = reduced.current;

    // 00–05 · Opening. Blocky (the arrival's own overlay, above this layer) is there from the first frame. The jargon
    // drifts in around it, the problem line rises under it; when Blocky starts thinking it takes the jargon in, and the
    // arrival builds the page. With reduced motion there is no arrival: the words appear, then the page.
    const W = window.innerWidth, H = window.innerHeight;
    t.set(q('.dm-problem'), { autoAlpha: 1 }, 0);
    t.fromTo(q('.dm-jargon span'), { autoAlpha: 0 }, { autoAlpha: 1, duration: R ? 0.01 : 0.9, stagger: R ? 0 : { each: 0.07, from: 'random' }, ease: 'power1.out' }, 0.1);
    if (!R) t.fromTo(q('.dm-jargon'), { scale: 1.05 }, { scale: 1, duration: 2.6, ease: 'none' }, 0);
    t.fromTo(q('.dm-problem-line'), { autoAlpha: 0, y: R ? 0 : 18 }, { autoAlpha: 1, y: 0, duration: R ? 0.01 : 0.6, ease: 'power3.out' }, 0.7);
    if (!R) {
      // Pulled into Blocky (top centre), shrinking as they go: the questions become its work.
      const bk = { x: W / 2, y: H / 2 - 104 * Math.max(0.6, Math.min(1.4, Math.min(W / 960, H / 600))) };
      t.to(q('.dm-jargon span'), {
        x: (_: number, el: Element) => { const r = el.getBoundingClientRect(); return bk.x - (r.left + r.width / 2); },
        y: (_: number, el: Element) => { const r = el.getBoundingClientRect(); return bk.y - (r.top + r.height / 2); },
        scale: 0.2, autoAlpha: 0, duration: 0.85, ease: 'power2.in', stagger: { each: 0.035, from: 'edges' },
      }, OPEN.prelude - 1.2);
      t.to(q('.dm-problem-line'), { autoAlpha: 0, y: -10, duration: 0.4, ease: 'power2.in' }, OPEN.prelude - 0.2);
    }
    t.to(q('.dm-problem'), { autoAlpha: 0, duration: R ? 0.6 : 0.2 }, R ? OPEN.prelude + 1.5 : OPEN.prelude + 0.3);

    // The cursor: glides to each control, presses, and an accent ripple marks the click as the app reacts.
    const cur = q('.dm-cursor')[0], ring = q('.dm-cursor-ring')[0];
    const aim = (sel: string, axis: 'x' | 'y') => () => {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      if (!r || !r.width) return gsap.getProperty(cur, axis) as number;
      return axis === 'x' ? r.left + Math.min(r.width * 0.5, 120) : r.top + r.height * 0.55;
    };
    t.set(cur, { autoAlpha: 0, x: W * 0.62, y: H * 0.86 }, 0);
    t.to(cur, { autoAlpha: 1, duration: R ? 0.01 : 0.3 }, CLICKS[0].t - 1.0);
    for (const c of CLICKS) {
      t.to(cur, { x: aim(c.target, 'x'), y: aim(c.target, 'y'), duration: R ? 0.01 : 0.6, ease: 'power3.inOut' }, c.t - 0.75);
      if (!c.click) continue;
      if (!R) t.to(q('.dm-cursor-arrow'), { scale: 0.82, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.out' }, c.t - 0.1);
      t.fromTo(ring, { scale: 0.2, autoAlpha: 1 }, { scale: R ? 1 : 1.6, autoAlpha: 0, duration: R ? 0.4 : 0.55, ease: 'power2.out' }, c.t - 0.05);
    }
    t.to(cur, { autoAlpha: 0, duration: R ? 0.01 : 0.3 }, BRAND - 0.2);

    // Captions: words rise in, line leaves upward.
    CAPTIONS.forEach((c, i) => {
      const words = q(`.dm-cap-${i} .w`);
      t.set(q(`.dm-cap-${i}`), { autoAlpha: 1 }, c.from);
      t.fromTo(words, { autoAlpha: 0, y: R ? 0 : 26, filter: R ? 'none' : 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: R ? 0.01 : 0.7, stagger: R ? 0 : 0.07, ease: 'power3.out' }, c.from);
      t.to(q(`.dm-cap-${i}`), { autoAlpha: 0, y: R ? 0 : -14, duration: R ? 0.01 : 0.45, ease: 'power2.in' }, c.to - 0.45);
      t.set(q(`.dm-cap-${i}`), { y: 0 }, c.to);
    });

    // Typing and app cues.
    for (const c of CUES) {
      if (c.kind === 'type') {
        const o = { n: 0 };
        t.call(() => run(c), [], c.t);
        t.to(o, { n: c.text.length, duration: R ? 0.01 : c.dur, ease: 'none', onUpdate: () => storeRef.current.setDraft(c.text.slice(0, Math.round(o.n))) }, c.t);
      } else t.call(() => run(c), [], c.t);
    }

    // Brand. The page goes dark, Blocky leaves its dock for centre stage, the wordmark rises beneath it and Blocky
    // smiles at it: the arrival in reverse, ending on the character and the name.
    t.call(() => setExitBk('idle'), [], BRAND - 0.5);   // mount early so its first frame is drawn before it shows
    t.set(q('.dm-brand'), { autoAlpha: 0 }, 0);
    t.set(q('.dm-exit-bk'), { autoAlpha: 0 }, 0);
    t.set(q('.dm-brand'), { autoAlpha: 1 }, BRAND);
    t.fromTo(q('.dm-brand-bg'), { autoAlpha: 0 }, { autoAlpha: 1, duration: R ? 0.01 : 0.8, ease: 'power2.inOut' }, BRAND);
    t.set(q('.assistant .orb-stage .orb-body'), { visibility: 'hidden' }, BRAND);
    if (R) t.fromTo(q('.dm-exit-bk'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, BRAND);
    else {
      const from = (axis: 'x' | 'y') => (_: number, el: Element) => {
        const d = dockRect(), r = el.getBoundingClientRect();
        if (!d) return 0;
        return axis === 'x' ? d.left + d.width / 2 - (r.left + r.width / 2) : d.top + d.height / 2 - (r.top + r.height / 2);
      };
      t.fromTo(q('.dm-exit-bk'), { autoAlpha: 1, x: from('x'), y: from('y'), scale: () => (dockRect()?.width ?? 40) / EXIT_BK },
        { x: 0, y: 0, scale: 1, duration: 1.0, ease: 'power3.inOut', immediateRender: false }, BRAND + 0.05);
      t.call(() => setExitBk('thinking'), [], BRAND + 0.05);
    }
    const order = (span: number) => (i: number) => (((i * 37) % 77) / 77) * span;
    t.fromTo(q('.dm-brand .fq-bed .fq-rod'), { scaleY: R ? 1 : 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: R ? 0.01 : 0.55, ease: 'power2.inOut', stagger: R ? 0 : order(0.35) }, BRAND + 0.7);
    t.fromTo(q('.dm-brand .fq-on .fq-rod, .dm-brand .fq-acc .fq-rod'), { scaleY: R ? 1 : 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: R ? 0.01 : 0.85, ease: 'expo.out', stagger: R ? 0 : order(0.6) }, BRAND + 1.05);
    t.call(() => setExitBk('done'), [], BRAND + 1.75);   // the smile and hop, as the letters land
    t.fromTo(q('.dm-brand-line'), { autoAlpha: 0, y: R ? 0 : 14 }, { autoAlpha: 1, y: 0, duration: R ? 0.01 : 0.7, ease: 'power3.out' }, BRAND + 2.0);
    t.fromTo(q('.dm-brand-meta, .dm-brand-fine'), { autoAlpha: 0 }, { autoAlpha: 1, duration: R ? 0.01 : 0.6 }, BRAND + 2.7);
    tl.current = t;
    return t;
  }, [run]);

  /** Start (or jump) at time t0: reset the app, replay earlier cues instantly, then play from t0. */
  const startAt = useCallback(async (t0: number) => {
    if (busyJump.current) return;
    busyJump.current = true;
    tl.current?.pause();
    // From the start the arrival owns the first frame: hold the page back now, before React drops the landing.
    if (t0 === 0 && !reduced.current) document.documentElement.dataset.arrival = 'full';
    setPhase('film');
    await resetApp();
    for (const c of CUES.filter((x) => x.t < t0 && x.kind !== 'type')) {
      run(c, true);
      await frames(2);
      if (c.kind === 'ask') await wait(60);
    }
    const t = build();
    t.seek(t0, true);
    if (t0 === 0 && !reduced.current) setArrivalRun((n) => n + 1);
    else { document.documentElement.removeAttribute('data-arrival'); sceneGate.holdUntil = Math.min(sceneGate.holdUntil, performance.now()); }
    t.play();
    setPlaying(true);
    busyJump.current = false;
  }, [build, resetApp, run]);

  const toggle = useCallback(() => {
    const t = tl.current;
    if (phase !== 'film' || !t) return void startAt(0);
    if (t.paused()) { t.play(); setPlaying(true); } else { t.pause(); setPlaying(false); }
  }, [phase, startAt]);

  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input, textarea, select')) return;
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); toggle(); }
      else if (e.key === 'r') void startAt(0);
      else if (e.key === 'f') void fullscreen();
      else if (e.key === 'c') setCaptions((c) => !c);
      else if (e.key === 'h') setPresent((p) => !p);
      else if (e.key === 'ArrowRight' && phase === 'film') void startAt(CHAPTERS[Math.min(chapter + 1, CHAPTERS.length - 1)].t);
      else if (e.key === 'ArrowLeft' && phase === 'film') void startAt(CHAPTERS[Math.max(chapter - 1, 0)].t);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, startAt, phase, chapter]);

  useEffect(() => () => { tl.current?.kill(); }, []);
  // Overlays start hidden until the film builds them (avoids a flash of the problem layer on the landing).
  useLayoutEffect(() => { gsap.set(root.current!.querySelectorAll('.dm-problem, .dm-brand, .dm-cap'), { autoAlpha: 0 }); }, []);

  const seekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const t = ((e.clientX - r.left) / r.width) * DURATION;
    void startAt(CHAPTERS[CHAPTERS.findLastIndex((c) => c.t <= t)].t);
  };

  return (
    <div ref={root} className="demo-root" data-phase={phase} data-present={present} data-playing={playing} data-spot={spot ?? undefined} data-captions={captions} data-sheet={sheet}>
      <div className="demo-app" inert={phase !== 'landing' ? true : undefined} aria-hidden={phase !== 'landing'}>
        <Shell arrival={false} />
      </div>
      {arrivalRun > 0 && <ArrivalIntro key={arrivalRun} film={OPEN} />}

      {/* Opening (00–05): around and under the arrival's Blocky */}
      <div className="dm-problem" aria-hidden>
        <div className="dm-jargon">{JARGON.map((j, i) => <span key={j} style={{ ['--i' as string]: i }}>{j}</span>)}</div>
        <p className="dm-problem-line">{PROBLEM_LINE}</p>
      </div>

      <div className="dm-sheet-host" data-sheet-host />
      {/* The film's cursor (presentation only; the real pointer is hidden while recording) */}
      <div className="dm-cursor" aria-hidden>
        <span className="dm-cursor-ring" />
        <svg className="dm-cursor-arrow" width="26" height="30" viewBox="0 0 26 30"><path d="M2 2 L2 24 L8 18.5 L12.5 28 L16.5 26.2 L12.2 17 L20 17 Z" /></svg>
      </div>
      {/* Captions */}
      <div className="dm-caps" aria-live="polite">
        <div className="dm-cap-scrim" aria-hidden />
        {CAPTIONS.map((c, i) => !c.sheet && (
          <p key={c.text} className={`dm-cap dm-cap-${i}`}>{c.text.split(' ').map((w, k) => <span key={k} className="w">{w} </span>)}</p>
        ))}
      </div>
      {/* The sheet's caption: one line under the whole sheet */}
      <div className="dm-caps-sheet" aria-live="polite">
        {CAPTIONS.map((c, i) => c.sheet && (
          <p key={c.text} className={`dm-cap dm-cap-${i}`}>{c.text.split(' ').map((w, k) => <span key={k} className="w">{w} </span>)}</p>
        ))}
      </div>

      {/* Brand (41–45) */}
      <div className="dm-brand">
        <div className="dm-brand-bg" aria-hidden />
        <div className="dm-exit-bk" aria-hidden>{exitBk && <RodBeing form="block" state={exitBk} size={EXIT_BK} label="Blocky" />}</div>
        <Wordmark className="dm-brand-mark" />
        <p className="dm-brand-line">{COPY.brand.signature}</p>
        <p className="dm-brand-meta">Day 006 — 100 Days of Digital Craft</p>
        <p className="dm-brand-fine">Concept prototype · sample data · simulated assistant</p>
        {phase === 'ended' && !present && (
          <div className="dm-end-ctas">
            <button type="button" className="btn btn-primary dm-cta" onClick={() => void startAt(0)}>Replay</button>
            <a className="btn dm-cta" href="../">Explore live</a>
          </div>
        )}
      </div>

      {/* Landing */}
      {phase === 'landing' && (
        <section className="dm-landing" aria-labelledby="dm-title">
          <p className="label">Day 006 · 100 Days of Digital Craft</p>
          <h1 id="dm-title" className="dm-landing-mark"><Wordmark title="FORMIQ" /></h1>
          <p className="dm-landing-line">Describe your warehouse.<br />See it take shape.<br /><span>Leave with a plan.</span></p>
          <p className="dm-landing-sub">Conversational, spatial equipment discovery, in a 45-second film.</p>
          <div className="dm-landing-ctas">
            <button type="button" className="btn btn-primary dm-cta" onClick={() => void startAt(0)}>Watch the experience <span aria-hidden>▶</span></button>
            <a className="btn dm-cta" href="../">Explore live</a>
          </div>
          <p className="dm-landing-fine">Fictional prototype · sample data · simulated assistant · no sound</p>
        </section>
      )}

      {/* Controls (hidden in presentation mode) */}
      {phase !== 'landing' && !present && (
        <div className="dm-controls" role="group" aria-label="Film controls">
          <button type="button" className="dm-btn" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
          <button type="button" className="dm-btn" onClick={() => void startAt(0)} aria-label="Replay">↺</button>
          <span ref={clock} className="dm-time num">00:00</span>
          <div className="dm-track" onClick={seekClick} role="presentation">
            <div ref={bar} className="dm-bar" />
            {CHAPTERS.map((c, i) => (
              <button key={c.label} type="button" className="dm-chap" style={{ left: `${(c.t / DURATION) * 100}%` }} data-on={i === chapter}
                onClick={(e) => { e.stopPropagation(); void startAt(c.t); }} aria-label={`Chapter: ${c.label}`}>
                <span>{c.label}</span>
              </button>
            ))}
          </div>
          <span className="dm-time num">00:{DURATION}</span>
          <button type="button" className="dm-btn" onClick={() => setCaptions((c) => !c)} aria-pressed={captions} aria-label="Captions">CC</button>
          <button type="button" className="dm-btn" onClick={() => void fullscreen()} aria-label="Fullscreen">⛶</button>
          <button type="button" className="dm-btn" onClick={() => setPresent(true)} aria-label="Hide controls for recording (press H to show)" title="Presentation mode (H)">◱</button>
          <a className="dm-btn dm-exit" href="../">Exit to live app</a>
        </div>
      )}
    </div>
  );
}
