// The arrival: C1 · "Blocky builds it" (approved 2026-12-06, studied in /arrival-lab/).
//
//   Intent      Blocky appears alone and thinks. While it thinks it is also the loading indicator: if the fonts are not
//               ready yet the sequence holds here (up to 900 ms), and never for anything else.
//   Structure   A pin field spreads beneath it; the F draws itself on an isometric floor and stands up.
//   Identity    Blocky smiles at what it made; "Intelligence takes shape." rises once.
//   Transition  The floor flies to the visual pane, into the exact pose of the real 3D camera. The F's rods lie down and
//               slide onto the sample layout's rack rows, and the real racks drop onto those footprints (sceneGate).
//   Hero        Blocky flies into its dock, the rod lockup builds in the top bar, the headline, CTA and assistant follow.
//
// The page underneath is the real page from the first frame (hidden with opacity, so nothing shifts). The overlay
// never takes pointer events or focus; any click, scroll, Escape or the "Skip intro" button finishes it at once.
// Blocky here is a temporary large instance (the docked one is small and clipped by its panel); it lands exactly on
// the docked Blocky, hands over and is disposed. No second warehouse renderer: the warehouse is CSS until the hand-off.
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { RodBeing } from '@/components/character/RodBeing';
import type { AIState } from '@/components/smoothui/ai-core';
import { useStore } from '@/state/store';
import { BUILDING, planLayout } from '@/scene/layout';
import { track as trackEvent } from '@/measure/record';
import { COPY } from '@/content/copy';
import { sceneGate } from './gate';
import { markSeen, variant, visit, type ArrivalVariant } from './plan';

const BK = 132;                        // intro Blocky canvas (px); scaled, never upscaled past 1
const FT = 3;                          // CSS px per foot on the intro floor
const FW = BUILDING.w * FT, FD = BUILDING.d * FT;
const POLAR = 0.98;                    // the scene's ISO camera (WarehouseScene ISO.polar), from vertical
const TILT = (POLAR * 180) / Math.PI;  // CSS rotateX that foreshortens the floor the same way
const RACK_H = 16 * FT;

// Timing (session 16). Blocky needs ~0.4 s to settle into its thinking pose and ~1 s per ripple, so "thinking" lasts
// 1.35 s: one settled ripple cycle plus most of a scan sweep, long enough to read as work (the labour illusion) without
// becoming a wait. Everything after it is the approved C1 choreography, shifted by INTENT.
const THINK_AT = 0.3, DONE_AT = 1.65;
const INTENT = 0.75;                   // added to the original C1 timings
// Blocky's scan band enters its body ~0.15 s after thinking starts (RodBeing: crest = (t·0.55 mod 1.6) − 0.3).
const BK_PHASE = 0.3 / 0.55 - (THINK_AT + 0.15) + 1.6 / 0.55;

type SkipMethod = 'button' | 'key' | 'pointer' | 'scroll' | 'timeout';

// The six rods of the symbol (24-unit grid), laid on the floor so they read as an F from the iso camera.
const FRODS = [[2, 2, 20], [6, 2, 20], [10, 2, 4], [14, 2, 4], [10, 10, 4], [18, 2, 4]] as const;
function fPose(i: number) {
  const k = (FW / 24) * 1, [x, y, h] = FRODS[i];
  const l = { left: x * k, top: y * k, width: 2.6 * k, height: h * k };
  // Rotate a quarter turn (the scene's azimuth is +45°, the study's floor was −45°) so the F keeps its reading.
  return { left: l.top, top: FD - l.left - l.width, width: l.height, height: l.width };
}

/** Where the real 3D camera will show the building: the same framing maths as WarehouseScene's CameraRig. */
function sceneFrame(el: Element) {
  const r = el.getBoundingClientRect();
  const pad = r.width > 700 ? { l: 28, r: 28, t: 64, b: 56 } : { l: 10, r: 10, t: 52, b: 20 };
  const c = Math.cos(POLAR), s = Math.sin(POLAR), k = Math.SQRT1_2;
  const W = BUILDING.w / 2, D = BUILDING.d / 2;
  const box = { x0: -W - 4, x1: W + 4, y0: 0, y1: 16, z0: -D - 4, z1: D + 8 };
  const sx = (x: number, z: number) => (x - z) * k;
  const sy = (x: number, y: number, z: number) => -c * (x + z) * k + s * y; // screen up
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const x of [box.x0, box.x1]) for (const y of [box.y0, box.y1]) for (const z of [box.z0, box.z1]) {
    x0 = Math.min(x0, sx(x, z)); x1 = Math.max(x1, sx(x, z)); y0 = Math.min(y0, sy(x, y, z)); y1 = Math.max(y1, sy(x, y, z));
  }
  const zoom = Math.min((r.width - pad.l - pad.r) / (x1 - x0), (r.height - pad.t - pad.b) / (y1 - y0)) * 0.94;
  const bc = { x: (box.x0 + box.x1) / 2, y: (box.y0 + box.y1) / 2, z: (box.z0 + box.z1) / 2 };
  return {
    cx: r.left + r.width / 2 + (sx(0, 0) - sx(bc.x, bc.z)) * zoom,
    cy: r.top + r.height / 2 + (sy(bc.x, bc.y, bc.z) - sy(0, 0, 0)) * zoom - (pad.t - pad.b) / 2,
    zoom,
  };
}

const visible = (el: Element | null): el is HTMLElement => !!el && (el as HTMLElement).getClientRects().length > 0 && getComputedStyle(el).display !== 'none';

/** `film`: the launch film plays the full sequence on cue (src/demo/). Blocky appears at once and holds for `prelude`
 * seconds (the film's opening plays around it), starts thinking at `thinkAt`, then the C1 choreography runs unchanged.
 * No analytics, no skip button, no skip-on-input and no visit memory: the film is a recording, not a visit. */
export function ArrivalIntro({ film }: { film?: { prelude: number; thinkAt: number } } = {}) {
  const { state } = useStore();
  const mode: ArrivalVariant = film ? 'full' : variant;
  const [done, setDone] = useState(mode !== 'full');
  const [bk, setBk] = useState<AIState>('idle');
  const root = useRef<HTMLDivElement>(null);
  // The sample layout's rack rows: where the F's rods land, and where the real racks will drop.
  const rows = useMemo(() => {
    const by = new Map<number, { x0: number; x1: number; y: number; d: number }>();
    for (const r of planLayout(state.lines).racks) {
      const key = Math.round(r.y), row = by.get(key);
      if (row) { row.x0 = Math.min(row.x0, r.x); row.x1 = Math.max(row.x1, r.x + r.w); row.d = Math.max(row.d, r.d); }
      else by.set(key, { x0: r.x, x1: r.x + r.w, y: r.y, d: r.d });
    }
    const all = [...by.values()].sort((a, b) => a.y - b.y);
    if (!all.length) return FRODS.map((_, i) => ({ left: FW * 0.15, top: FD * (0.15 + i * 0.1), width: FW * 0.7, height: FT * 3 }));
    return FRODS.map((_, i) => {
      const row = all[Math.round((i * (all.length - 1)) / 5)];
      return { left: row.x0 * FT, top: row.y * FT, width: (row.x1 - row.x0) * FT, height: row.d * FT };
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- the arrival only ever shows the opening layout

  useLayoutEffect(() => {
    if (mode === 'none') return;
    const html = document.documentElement;
    const track: typeof trackEvent = film ? () => null : trackEvent;
    if (film) { html.dataset.arrival = 'full'; sceneGate.holdUntil = Infinity; sceneGate.skipCameraReveal = true; }
    const t0 = performance.now();
    let finished = false, heroSent = false;
    const props = { variant: mode as Exclude<ArrivalVariant, 'none'>, visit };
    const hero = () => { if (heroSent) return; heroSent = true; track('hero_interactive', { ...props, ms: Math.round(performance.now()) }); };
    track('arrival_started', props);

    if (mode === 'reduced') {
      // One CSS fade (arrival.css); the page is usable from the first frame.
      hero();
      const tm = window.setTimeout(() => { html.removeAttribute('data-arrival'); track('arrival_completed', { ...props, ms: Math.round(performance.now() - t0) }); }, 220);
      return () => clearTimeout(tm);
    }

    const ctx = gsap.context(() => {}); // unscoped: it animates the page as well as the overlay
    const finish = (how: 'completed' | SkipMethod) => {
      if (finished) return;
      finished = true;
      sceneGate.holdUntil = Math.min(sceneGate.holdUntil, performance.now()); // the real racks drop now if they haven't
      html.removeAttribute('data-arrival');
      ctx.revert();                                                             // every inline style the intro set
      const ms = Math.round(performance.now() - t0);
      hero();
      if (how === 'completed') track('arrival_completed', { ...props, ms });
      else track('arrival_skipped', { ...props, ms, method: how });
      setDone(true);
    };

    // ── Short: the hero alone, about 0.6 s ──
    if (mode === 'short') {
      ctx.add(() => {
        const tl = gsap.timeline({ onComplete: () => finish('completed') });
        tl.fromTo('.topbar', { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0);
        tl.set('.context', { opacity: 1 }, 0);
        tl.fromTo('.context [data-reveal]:not(.cta-bar)', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.04 }, 0.04);
        tl.fromTo('.context .cta-bar', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.12);
        tl.call(hero, [], 0.12);
        tl.fromTo('.visual', { opacity: 0 }, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0.05);
        tl.fromTo('.assistant, .orb-fab', { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 0.15);
      });
      return () => { finished = true; ctx.revert(); html.removeAttribute('data-arrival'); };
    }

    // ── Full: C1 ──
    if (!film) markSeen();
    const W = window.innerWidth, H = window.innerHeight;
    const u = Math.max(0.6, Math.min(1.4, Math.min(W / 960, H / 600)));
    const bkY = H / 2 - 104 * u, floorY = H / 2 + 72 * u;
    const canvas = document.querySelector('.stage-canvas') ?? document.querySelector('.visual');
    const frame = canvas ? sceneFrame(canvas) : { cx: W * 0.7, cy: H * 0.55, zoom: 4 };
    const dockOrb = [document.querySelector('.orb-fab .orb-body'), document.querySelector('.assistant .orb-stage .orb-body')].find(visible) ?? null;
    const dr = dockOrb?.getBoundingClientRect();
    const T = (t: number) => t + 0.14 + INTENT;

    let fontsReady = false, held = false;
    let tl: gsap.core.Timeline | null = null;
    void Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 900))]).then(() => {
      fontsReady = true;
      if (document.fonts && !document.fonts.check('300 16px Handjet')) track('asset_load_failed', { asset: 'fonts', fallback: 'system' });
      if (held && tl && !finished) { held = false; tl.play(); }
    });

    ctx.add(() => {
      tl = gsap.timeline({ onComplete: () => finish('completed') });
      const q = gsap.utils.selector(root);
      const racks = q('.arr-rk');

      // Intent: Blocky, thinking.
      tl.call(() => setBk('idle'), [], 0);
      tl.fromTo(q('.arr-bk'), { x: W / 2 - BK / 2, y: bkY - BK / 2, scale: (122 * u) / BK, clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power3.out' }, 0);
      tl.call(() => setBk('thinking'), [], THINK_AT);
      // The only real wait: fonts. If they're late, Blocky simply keeps thinking here (max 900 ms from mount).
      tl.call(() => { if (!fontsReady) { held = true; tl!.pause(); } }, [], T(0));

      // Structure: the floor and the F, at brand size, under Blocky.
      // Starting poses apply now (not on the first tick), so the overlay never shows a frame of its end state.
      gsap.set(q('.arr-wh'), { x: W / 2 - FW / 2, y: floorY - FD / 2, rotationX: TILT, scale: (0.7 * u * 300) / FW });
      gsap.set(q('.arr-z'), { rotation: 45 });
      gsap.set(q('.arr-floor'), { opacity: 0 });
      racks.forEach((el, i) => gsap.set(el, { ...fPose(i), '--s': 0.001 }));
      gsap.set(q('.arr-rk-f, .arr-rk-cap'), { opacity: 0 });
      tl.fromTo(q('.arr-pins'), { opacity: 1, clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(60% at 50% 50%)', duration: 0.5, ease: 'power2.out' }, T(0.08));
      tl.fromTo(q('.arr-rk-plan'), { scaleY: 0, opacity: 1 }, { scaleY: 1, duration: 0.4, ease: 'power2.inOut', stagger: 0.04 }, T(0.26));
      tl.fromTo(q('.arr-rk-acc'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: 'power2.inOut' }, T(0.26) + 4 * 0.04); // draws with its rod
      tl.to(racks, { '--s': 0.55, duration: 0.4, ease: 'power2.inOut', stagger: 0.03 }, T(0.45));
      tl.to(q('.arr-rk-f, .arr-rk-cap'), { opacity: 1, duration: 0.2 }, T(0.45));
      tl.to(q('.arr-rk-plan'), { opacity: 0.1, duration: 0.3 }, T(0.5));

      // Identity: Blocky smiles at it; the signature rises once.
      tl.call(() => setBk('done'), [], DONE_AT);
      gsap.set(q('.arr-tag'), { top: floorY + 104 * u, opacity: 1 });
      tl.fromTo(q('.arr-tag span'), { yPercent: 110 }, { yPercent: 0, duration: 0.4, ease: 'power3.out' }, T(0.6));
      tl.to(q('.arr-tag span'), { yPercent: -110, opacity: 0, duration: 0.22, ease: 'power2.in' }, T(0.92));

      // Transition: into the real camera's pose; the F's rods lie down onto the real rack rows.
      tl.to(q('.arr-wh'), { x: frame.cx - FW / 2, y: frame.cy - FD / 2, scale: frame.zoom / FT, duration: 0.7, ease: 'expo.inOut' }, T(0.85));
      tl.to(q('.arr-pins'), { opacity: 0, duration: 0.4 }, T(0.9));
      tl.to(q('.arr-floor'), { opacity: 1, duration: 0.4 }, T(0.95));
      racks.forEach((el, i) => tl!.to(el, { ...rows[i], duration: 0.5, ease: 'power2.inOut' }, T(0.95) + i * 0.015));
      tl.to(racks, { '--s': 0.001, duration: 0.45, ease: 'power2.inOut' }, T(0.95));
      tl.to(q('.arr-rk-f, .arr-rk-cap'), { opacity: 0, duration: 0.3 }, T(1.0));
      tl.to(q('.arr-rk-plan'), { opacity: 0.4, duration: 0.3 }, T(1.0));
      tl.to(q('.arr-rk-acc'), { opacity: 0, duration: 0.4 }, T(1.0)); // blue is the assistant's colour; the rod goes steel
      tl.fromTo('.visual', { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, T(1.05));
      tl.call(() => { sceneGate.holdUntil = performance.now(); }, [], T(1.1));       // the real racks start dropping
      tl.to(q('.arr-rk'), { opacity: 0, duration: 0.3, ease: 'power2.out' }, T(1.28));
      tl.to(q('.arr-wh'), { opacity: 0, duration: 0.3, ease: 'power2.out' }, T(1.4));

      // Hero: Blocky to its dock, the lockup builds, the content follows; the CTA as early as the hierarchy allows.
      if (dr) {
        const s = dr.width / BK;
        tl.to(q('.arr-bk'), { x: dr.left + dr.width / 2 - BK / 2, y: dr.top + dr.height / 2 - BK / 2, scale: s, duration: 0.62, ease: 'power3.inOut' }, 1.0 + INTENT);
        tl.set(dockOrb!.closest('.orb-fab') ?? dockOrb, { visibility: 'visible', opacity: 1 }, 1.6 + INTENT);
        tl.to(q('.arr-bk'), { opacity: 0, duration: 0.15 }, 1.6 + INTENT);
      } else {
        tl.to(q('.arr-bk'), { opacity: 0, scale: 0.4, duration: 0.4, ease: 'power2.in' }, 1.0 + INTENT);
      }
      tl.call(() => setBk('idle'), [], 1.55 + INTENT);
      tl.set('.topbar', { opacity: 1 }, T(1.0));
      tl.fromTo('.topbar .fq-sym rect', { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, duration: 0.4, ease: 'power2.inOut', stagger: 0.04 }, T(1.0));
      tl.fromTo('.topbar .fq-on .fq-rod', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.32, ease: 'power3.out', stagger: { amount: 0.2 } }, T(1.05));
      tl.fromTo('.topbar .fq-acc .fq-rod', { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.28, ease: 'power3.out', stagger: { amount: 0.06 } }, T(1.29));
      tl.fromTo('.topbar .progress, .topbar .chip, .topbar [data-cta="reset"]', { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out', stagger: 0.04 }, T(1.2));
      tl.set('.context', { opacity: 1 }, T(1.1));
      tl.fromTo('.context [data-reveal]:not(.cta-bar)', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', stagger: 0.035 }, T(1.1));
      tl.fromTo('.context .cta-bar', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out' }, T(1.3));
      tl.call(hero, [], T(1.3));
      tl.set('.assistant', { opacity: 1 }, T(1.25));
      tl.fromTo('.assistant-inner > *', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out', stagger: 0.03 }, T(1.22));
      tl.set('.orb-fab', { opacity: 1 }, T(1.25));
      // Once the page itself is showing, any tap ends the intro; the button would only cover the CTA on small screens.
      if (!film) tl.to('.arr-skip', { autoAlpha: 0, duration: 0.2 }, T(1.1));

      // Film: everything after Blocky's entrance waits for the prelude; Blocky starts thinking early, in the open.
      if (film) {
        tl.shiftChildren(film.prelude, false, THINK_AT - 0.01);
        tl.call(() => setBk('thinking'), [], film.thinkAt);
      }
    });

    if (film) {
      return () => {
        if (!finished) { finished = true; ctx.revert(); }
        html.removeAttribute('data-arrival');
        sceneGate.holdUntil = Math.min(sceneGate.holdUntil, performance.now());
      };
    }

    // Any intent to use the page ends the intro. Tab is not intent (it reaches the Skip button first).
    const onPointer = (e: Event) => finish((e.target as Element | null)?.closest?.('.arr-skip') ? 'button' : 'pointer');
    const onScroll = () => finish('scroll');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish('key'); };
    window.addEventListener('pointerdown', onPointer, { capture: true });
    window.addEventListener('wheel', onScroll, { passive: true });
    window.addEventListener('touchmove', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    const watchdog = window.setTimeout(() => finish('timeout'), 6000); // never leave the page hidden
    (window as unknown as { __formiqSkipArrival?: () => void }).__formiqSkipArrival = () => finish('button');
    // Internal builds only: freeze the timeline at a moment (seconds) for visual checks. Callbacks are skipped.
    if (import.meta.env.DEV || new URLSearchParams(location.search).has('internal')) {
      (window as unknown as { __formiqArrivalSeek?: (t: number) => void }).__formiqArrivalSeek = (t) => { clearTimeout(watchdog); tl?.pause(t); };
    }

    return () => {
      window.removeEventListener('pointerdown', onPointer, { capture: true });
      window.removeEventListener('wheel', onScroll);
      window.removeEventListener('touchmove', onScroll);
      window.removeEventListener('keydown', onKey);
      clearTimeout(watchdog);
      if (!finished) { finished = true; ctx.revert(); }   // StrictMode re-runs the effect: start clean
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (done) return null;
  return (
    <>
      <div ref={root} className="arrival" aria-hidden>
        <div className="arr-wh" style={{ width: FW, height: FD }}>
          <div className="arr-z">
            <div className="arr-floor" />
            <div className="arr-pins" />
            {FRODS.map((_, i) => (
              <div key={i} className="arr-rk" style={{ ...rows[i], ['--h' as string]: `${RACK_H}px` }}>
                <div className="arr-rk-plan" />
                {i === 4 && <div className="arr-rk-acc" />}
                <div className="arr-rk-f arr-rk-l" /><div className="arr-rk-f arr-rk-r" /><div className="arr-rk-f arr-rk-n" /><div className="arr-rk-f arr-rk-s" />
                <div className="arr-rk-cap" />
              </div>
            ))}
          </div>
        </div>
        <p className="arr-tag"><span>{COPY.brand.signature}</span></p>
        <div className="arr-bk">
          <RodBeing form="block" state={bk} size={BK} phase={BK_PHASE} label="Blocky" onFail={() => trackEvent('asset_load_failed', { asset: 'assistant', fallback: 'static' })} />
        </div>
      </div>
      {!film && <button type="button" className="arr-skip" onClick={() => (window as unknown as { __formiqSkipArrival?: () => void }).__formiqSkipArrival?.()}>
        Skip intro
      </button>}
    </>
  );
}
