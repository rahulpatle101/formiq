// RACK — the film. The live app (its own store, its own 3D scene, the same simulated assistant) runs underneath; a GSAP
// timeline plays the cue script into it and draws the editorial layers on top: the problem, captions and brand.
// Chapter jumps reset the app and replay earlier cues instantly, so every chapter starts from the right state.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Shell } from '@/app/App';
import { useStore } from '@/state/store';
import { prefersReducedMotion } from '@/motion/reduced';
import { Wordmark } from '@/brand/Wordmark';
import { CAPTIONS, CHAPTERS, CUES, DURATION, JARGON, PROBLEM_LINE, PROBLEM_WORDS, type Cue } from './script';

type Phase = 'landing' | 'film' | 'ended';
const frames = (n = 2) => new Promise<void>((r) => { let i = 0; const f = () => (++i >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const mmss = (t: number) => `00:${String(Math.floor(t)).padStart(2, '0')}`;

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
      case 'sheet': setSpot(null); s.setSheetOpen(c.open); return;
    }
  }, []);

  const resetApp = useCallback(async () => {
    const s = storeRef.current;
    s.clearConversation(); s.setDraft(null); s.setComposing(false);
    s.setSheetOpen(false);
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

    // 00–04 · Problem: the vocabulary piles up, then the line that names the problem, then the hero.
    t.set(q('.dm-problem'), { autoAlpha: 1 }, 0);
    t.fromTo(q('.dm-jargon span'), { autoAlpha: 0 }, { autoAlpha: 1, duration: R ? 0.01 : 1.6, stagger: R ? 0 : 0.06, ease: 'power1.out' }, 0.1);
    if (!R) t.fromTo(q('.dm-jargon'), { scale: 1.06 }, { scale: 1, duration: 4, ease: 'none' }, 0);
    q('.dm-word').forEach((w, i) => t.fromTo(w, { autoAlpha: 0, y: R ? 0 : 30, filter: R ? 'none' : 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: R ? 0.01 : 0.38, ease: 'power3.out' }, 0.15 + i * 0.42));
    t.to(q('.dm-words'), { autoAlpha: 0.04, filter: R ? 'none' : 'blur(6px)', duration: R ? 0.01 : 0.4, ease: 'power2.in' }, 2.05);
    t.to(q('.dm-jargon'), { autoAlpha: 0, duration: 0.4 }, 2.05);
    t.fromTo(q('.dm-problem-line'), { autoAlpha: 0, y: R ? 0 : 18 }, { autoAlpha: 1, y: 0, duration: R ? 0.01 : 0.55, ease: 'power3.out' }, 2.2);
    t.to(q('.dm-problem'), { autoAlpha: 0, duration: R ? 0.01 : 0.8, ease: 'power2.inOut' }, 3.4);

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

    // 41–45 · Brand.
    t.set(q('.dm-brand'), { autoAlpha: 0 }, 0);
    t.to(q('.dm-brand'), { autoAlpha: 1, duration: R ? 0.01 : 0.9, ease: 'power2.inOut' }, 41);
    // Pin-screen reveal: the rod bed rises, then the lit rods rise into the letters. Order is a fixed hash of the rod
    // index (not Math.random), so every play — and every seek — is identical.
    const order = (span: number) => (i: number) => (((i * 37) % 77) / 77) * span;
    t.fromTo(q('.dm-brand .fq-bed .fq-rod'), { scaleY: R ? 1 : 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: R ? 0.01 : 0.55, ease: 'power2.inOut', stagger: R ? 0 : order(0.35) }, 41.2);
    t.fromTo(q('.dm-brand .fq-on .fq-rod, .dm-brand .fq-acc .fq-rod'), { scaleY: R ? 1 : 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: R ? 0.01 : 0.85, ease: 'expo.out', stagger: R ? 0 : order(0.6) }, 41.6);
    t.fromTo(q('.dm-brand-line'), { autoAlpha: 0, y: R ? 0 : 14 }, { autoAlpha: 1, y: 0, duration: R ? 0.01 : 0.7, ease: 'power3.out' }, 42.5);
    t.fromTo(q('.dm-brand-meta'), { autoAlpha: 0 }, { autoAlpha: 1, duration: R ? 0.01 : 0.6 }, 43.3);
    tl.current = t;
    return t;
  }, [run]);

  /** Start (or jump) at time t0: reset the app, replay earlier cues instantly, then play from t0. */
  const startAt = useCallback(async (t0: number) => {
    if (busyJump.current) return;
    busyJump.current = true;
    tl.current?.pause();
    setPhase('film');
    await resetApp();
    for (const c of CUES.filter((x) => x.t < t0 && x.kind !== 'type')) {
      run(c, true);
      await frames(2);
      if (c.kind === 'ask') await wait(60);
    }
    const t = build();
    t.seek(t0, true);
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
    <div ref={root} className="demo-root" data-phase={phase} data-present={present} data-playing={playing} data-spot={spot ?? undefined} data-captions={captions}>
      <div className="demo-app" inert={phase !== 'landing' ? true : undefined} aria-hidden={phase !== 'landing'}>
        <Shell />
      </div>

      {/* Problem (00–04) */}
      <div className="dm-problem" aria-hidden>
        <div className="dm-jargon">{JARGON.map((j, i) => <span key={j} style={{ ['--i' as string]: i }}>{j}</span>)}</div>
        <div className="dm-words">{PROBLEM_WORDS.map((w) => <span key={w} className="dm-word">{w}</span>)}</div>
        <p className="dm-problem-line">{PROBLEM_LINE}</p>
      </div>

      <div className="dm-sheet-host" data-sheet-host />
      {/* Captions */}
      <div className="dm-caps" aria-live="polite">
        <div className="dm-cap-scrim" aria-hidden />
        {CAPTIONS.map((c, i) => (
          <p key={c.text} className={`dm-cap dm-cap-${i}`}>{c.text.split(' ').map((w, k) => <span key={k} className="w">{w} </span>)}</p>
        ))}
      </div>

      {/* Brand (41–45) */}
      <div className="dm-brand">
        <Wordmark className="dm-brand-mark" />
        <p className="dm-brand-line">Intelligence takes shape.</p>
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
