// Arrival motion study (temporary, dev only — not in the build). Four working studies of the first-visit arrival,
// each played inside a 960 × 600 copy of the desktop hero with the real wordmark, symbol and copy:
//   A  Structural Assembly    — a point, a pin bed, six rods build the F, the wordmark lights, the lockup docks.
//   B  Typographic Architecture — a baseline draws, the wordmark rises from it, the baseline becomes the top rule.
//   C  Spatial Continuity     — the F stands up on an isometric floor and its rods become the warehouse racks.
//   AC Recommended            — A's flat identity moment, then C's tilt: the F becomes the warehouse, the wordmark the nav.
// The ruler under each frame is real elapsed time against the brief's phase bands; the blue tick is when the primary
// CTA becomes clickable. Motion here is timeline-only: the real arrival will gate on actual readiness, never on delay.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { Symbol, Wordmark } from '@/brand/Wordmark';
import { COPY } from '@/content/copy';
import { RodBeing } from '@/components/character/RodBeing';
import type { AIState } from '@/components/smoothui/ai-core';

const C = COPY.arrival;
const FW = 960;
const SIGNATURE = 'Intelligence takes shape.';

type Id = 'A' | 'B' | 'C' | 'AC' | 'C1' | 'C2' | 'C3';
const BLOCKY: Id[] = ['C1', 'C2', 'C3'];
const C_FAMILY: Id[] = ['C', 'C1', 'C2', 'C3'];
interface Lock { wm: number; left: number; top: number; symHidden?: boolean }

// Lockup geometry. The topbar lockup is the same element scaled, so the dock is one transform, not a swap.
const lockDims = (wm: number) => { const sym = (17 * wm) / 78, gap = (5.5 * wm) / 78, wmH = (wm * 16.5) / 85.4; return { sym, gap, wmH, h: Math.max(sym, wmH) }; };
const centred = (wm: number, cy: number, symHidden = false): Lock => {
  const d = lockDims(wm);
  const left = symHidden ? 480 - d.sym - d.gap - wm / 2 : 480 - (d.sym + d.gap + wm) / 2;
  return { wm, left, top: cy - d.h / 2, symHidden };
};
const heroPose = (l: Lock) => { const s = 78 / l.wm, d = lockDims(l.wm); return { x: 20 - l.left, y: 22 - (d.h * s) / 2 - l.top, scale: s }; };

const LOCK: Record<Id, Lock> = {
  A: centred(260, 280),
  B: centred(420, 290, true),
  C: centred(260, 280, true),
  AC: centred(240, 322, true),
  C1: centred(260, 280, true),
  C2: centred(260, 280, true),
  C3: centred(260, 280, true),
};

// The six rods of the symbol (24-unit grid) → the six rack runs of the warehouse (300 px floor).
const K = 12.5;
const FRODS = [[2, 2, 20], [6, 2, 20], [10, 2, 4], [14, 2, 4], [10, 10, 4], [18, 2, 4]] as const;
const COL = [0, 1, 2, 4, 3, 5]; // rod → rack column, ordered by x so nothing crosses
const fPose = (i: number) => ({ left: FRODS[i][0] * K, top: FRODS[i][1] * K, width: 2.6 * K, height: FRODS[i][2] * K });
const rackPose = (i: number) => ({ left: 30 + COL[i] * 44, top: 26, width: 20, height: 248 });
const WH_FINAL = { x: 0, y: 0, rotationX: 60, scale: 1.05 };

const PHASES = [
  { from: 0, to: 0.3, label: 'intent' },
  { from: 0.3, to: 0.7, label: 'structure' },
  { from: 0.7, to: 1.1, label: 'identity' },
  { from: 1.1, to: 1.5, label: 'transition' },
  { from: 1.3, to: 1.8, label: 'hero' },
];

const STUDIES: { id: Id; tag: string; title: string; sub: string; notes: [string, string][]; rec?: boolean }[] = [
  { id: 'A', tag: 'A', title: 'Structural Assembly', sub: 'point → pin bed → F → wordmark → dock',
    notes: [['Strength', 'The clearest brand moment: you watch the mark get built.'], ['Weakness', 'The warehouse just appears afterwards, so the story stops at the logo.']] },
  { id: 'B', tag: 'B', title: 'Typographic Architecture', sub: 'baseline → wordmark rises → baseline becomes the rule',
    notes: [['Strength', 'Very calm, Swiss. The header line has a reason to exist.'], ['Weakness', 'Least spatial; the big wordmark reads more "fashion house" than "warehouse".']] },
  { id: 'C', tag: 'C', title: 'Spatial Continuity', sub: 'iso floor → F stands up → rods become racks',
    notes: [['Strength', 'Product-first: the logo literally turns into the 3D view.'], ['Weakness', 'No moment where the name is read, so the brand is easy to miss.']] },
  { id: 'AC', tag: 'A + C · REC', title: 'Assembly → Continuity', sub: 'F built flat → floor tilts → F becomes the warehouse', rec: true,
    notes: [['Why', 'Reads the name once (A), then proves it (C): the symbol becomes the layout, the wordmark becomes the nav.'], ['Cost', 'One extra transform layer over the existing scene; no second renderer, no new assets.']] },
  { id: 'C1', tag: 'C1 · BLOCKY', title: 'Blocky builds it', sub: 'Blocky thinks → the F grows beneath it → it smiles → docks', rec: true,
    notes: [['Story', 'The intelligence appears first, then the shape: "Intelligence takes shape" acted out, not written.'], ['Bonus', 'Its thinking pose can double as the honest loader: it holds only while something real is still loading.']] },
  { id: 'C2', tag: 'C2 · BLOCKY', title: 'Blocky rides along', sub: 'steps onto the floor → travels with it → hops into the dock',
    notes: [['Story', 'A small guide standing next to "your" warehouse, then hopping over to talk.'], ['Risk', 'Most personality, but the hop lands last, so the eye ends on Blocky instead of the headline.']] },
  { id: 'C3', tag: 'C3 · BLOCKY', title: 'Blocky cameo', sub: 'C unchanged → Blocky rises in its dock and smiles',
    notes: [['Story', 'The warehouse builds; Blocky arrives with the page, ready to talk.'], ['Cost', 'Cheapest and calmest; Blocky is a greeting, not part of the construction.']] },
];

// ── Hero mock ───────────────────────────────────────────────────────────────────────────────────────────────────────
function BlockyStill() {
  // Static stand-in for Blocky (the real one is a three.js character; one renderer per frame would be wasteful here).
  const rods = [0, 1, 2, 3, 4, 5, 6, 7];
  return (
    <svg className="h-blocky" width="44" height="44" viewBox="0 0 44 44" aria-hidden>
      {rods.map((i) => {
        const x = 6 + i * 4.4, eye = i === 2 || i === 5;
        return <g key={i}>
          <rect x={x} y={8} width="2.4" height={eye ? 8 : 28} fill="#a4a8b0" />
          {eye && <rect x={x} y={21} width="2.4" height={15} fill="#a4a8b0" />}
          <rect x={x} y={6} width="2.4" height="2" fill="#f2f1ec" />
        </g>;
      })}
    </svg>
  );
}

function Hero() {
  return (
    <>
      <div className="h-top">
        <span className="h-chip"><i />{COPY.chips.sample}</span>
        <span className="h-chip"><i className="ai" />{COPY.chips.simulated}</span>
        <span className="h-chip h-reset">Reset</span>
      </div>
      <div className="h-rule" />
      <div className="h-split" />
      <div className="h-ctx">
        <p className="h-eyebrow">{C.eyebrow}</p>
        <h2 className="h-title">
          <span className="h-mask"><span className="h-line">{C.title[0]}</span></span>
          <span className="h-mask"><span className="h-line dim">{C.title[1]}</span></span>
        </h2>
        <p className="h-sub">{C.sub}</p>
        <div className="h-ctas">
          <button type="button" className="h-btn h-primary" data-ready="true" tabIndex={-1}>{C.primary}</button>
          <button type="button" className="h-btn h-secondary" tabIndex={-1}>{C.secondary}</button>
        </div>
      </div>
      <div className="h-dock"><BlockyStill /><div className="h-composer">Describe your warehouse…</div></div>
      <span className="h-caption"><i />Sample warehouse · 100 × 100 ft</span>
    </>
  );
}

function Warehouse() {
  return (
    <div className="wh">
      <div className="wh-z">
        <div className="wh-floor" />
        <div className="wh-pins" />
        {FRODS.map((_, i) => (
          <div key={i} className="rk" data-i={i} style={rackPose(i)}>
            <div className="rk-plan" />
            {i === 4 && <div className="rk-acc" />}
            <div className="rk-f rk-l" /><div className="rk-f rk-r" /><div className="rk-f rk-n" /><div className="rk-f rk-s" />
            <div className="rk-cap" />
          </div>
        ))}
      </div>
    </div>
  );
}

function Lockup({ l }: { l: Lock }) {
  const d = lockDims(l.wm);
  return (
    <div className="lk" style={{ left: l.left, top: l.top, height: d.h, gap: d.gap }}>
      <Symbol size={d.sym} />
      <div style={{ width: l.wm }}><Wordmark /></div>
    </div>
  );
}

// ── Timelines ───────────────────────────────────────────────────────────────────────────────────────────────────────
/** Everything in its resting hero state: what reduced motion shows, and what every timeline animates towards. */
function setFinal(id: Id) {
  gsap.set('.lk', heroPose(LOCK[id]));
  gsap.set('.lk .fq-bed', { opacity: 0 });
  gsap.set('.wh', WH_FINAL);
  gsap.set('.wh-z', { rotation: -45 });
  gsap.set('.wh-pins', { opacity: 0 });
  gsap.set('.rk', { '--s': 1 });
  gsap.set('.rk-plan', { opacity: 0.1 });
  gsap.set('.rk-f, .rk-cap', { opacity: 1 });
  if (BLOCKY.includes(id)) gsap.set('.bk', { x: 0, y: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' });
}

/** The landing page itself: hierarchy first (headline), then support, then the CTA as early as it can be. */
function heroIn(tl: gsap.core.Timeline, t: number, opts: { rule?: boolean } = {}) {
  if (opts.rule !== false) tl.from('.h-rule', { scaleX: 0, duration: 0.6, ease: 'expo.out' }, t - 0.1);
  tl.from('.h-split', { scaleY: 0, duration: 0.6, ease: 'expo.out' }, t - 0.05);
  tl.from('.h-eyebrow', { opacity: 0, y: 8, duration: 0.4, ease: 'power3.out' }, t);
  tl.from('.h-line', { yPercent: 105, duration: 0.6, ease: 'power3.out', stagger: 0.07 }, t + 0.03);
  tl.from('.h-sub', { opacity: 0, y: 10, duration: 0.5, ease: 'power3.out' }, t + 0.14);
  tl.from('.h-primary', { opacity: 0, y: 8, duration: 0.4, ease: 'power3.out' }, t + 0.2);
  tl.set('.h-primary', { attr: { 'data-ready': 'true' } }, t + 0.2);
  tl.addLabel('cta', t + 0.2);
  tl.from('.h-secondary', { opacity: 0, duration: 0.35, ease: 'power2.out' }, t + 0.26);
  tl.from('.h-chip', { opacity: 0, y: -4, duration: 0.35, ease: 'power3.out', stagger: 0.04 }, t + 0.1);
  tl.from('.h-dock', { opacity: 0, y: 12, duration: 0.45, ease: 'power3.out' }, t + 0.18);
  tl.from('.h-blocky rect', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.3, ease: 'power3.out', stagger: { amount: 0.12, from: 'center' } }, t + 0.22);
  tl.from('.h-caption', { opacity: 0, duration: 0.3 }, t + 0.24);
}

/** The warehouse arriving on its own (A, B): floor settles, racks rise like the app's construction reveal. */
function warehouseIn(tl: gsap.core.Timeline, t: number) {
  tl.from('.wh', { opacity: 0, y: 24, duration: 0.6, ease: 'power3.out' }, t);
  tl.from('.rk', { '--s': 0.001, duration: 0.4, ease: 'power3.out', stagger: 0.04 }, t + 0.1);
  tl.from('.rk-f, .rk-cap', { opacity: 0, duration: 0.2, stagger: 0.01 }, t + 0.12);
}

const litRods = (tl: gsap.core.Timeline, t: number, opts: { amount?: number; from?: 'start' | 'center' } = {}) => {
  tl.from('.lk .fq-on .fq-rod', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.32, ease: 'power3.out', stagger: { amount: opts.amount ?? 0.3, from: opts.from ?? 'start' } }, t);
  tl.from('.lk .fq-acc .fq-rod', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.28, ease: 'power3.out', stagger: { amount: 0.06 } }, t + (opts.amount ?? 0.3) + 0.04);
};
const symbolRods = (tl: gsap.core.Timeline, t: number) =>
  tl.from('.lk .fq-sym rect', { scaleY: 0, transformOrigin: '50% 0%', duration: 0.4, ease: 'power2.inOut', stagger: 0.04 }, t);
const tagIn = (tl: gsap.core.Timeline, t: number) => {
  tl.set('.tag', { opacity: 1 }, t);
  tl.from('.tag-in', { yPercent: 110, duration: 0.4, ease: 'power3.out' }, t);
  tl.to('.tag-in', { yPercent: -110, opacity: 0, duration: 0.22, ease: 'power2.in' }, t + 0.32);
};
const dock = (tl: gsap.core.Timeline, id: Id, t: number) => {
  tl.fromTo('.lk', { x: 0, y: 0, scale: 1 }, { ...heroPose(LOCK[id]), duration: 0.55, ease: 'power3.inOut' }, t);
  tl.fromTo('.lk .fq-bed', { opacity: 1 }, { opacity: 0, duration: 0.3, ease: 'power2.in' }, t);
};

function build(id: Id, bk: (s: AIState) => void = () => {}): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true });
  const L = LOCK[id];
  if (id === 'A') {
    const cx = 480, cy = 280;
    tl.fromTo('.dot', { left: cx, top: cy, opacity: 1, scale: 0 }, { scale: 1, duration: 0.18, ease: 'power3.out' }, 0);
    tl.fromTo('.bed', { left: cx - 280, top: cy - 140, width: 560, height: 280, opacity: 1, clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(70% at 50% 50%)', duration: 0.5, ease: 'power2.out' }, 0.08);
    tl.to('.dot', { opacity: 0, duration: 0.15 }, 0.3);
    symbolRods(tl, 0.26);
    tl.from('.lk .fq-bed .fq-rod', { opacity: 0, duration: 0.3, stagger: { amount: 0.2 } }, 0.5);
    litRods(tl, 0.58);
    tl.set('.tag', { top: L.top + lockDims(L.wm).h + 22 }, 0);
    tagIn(tl, 0.8);
    dock(tl, id, 1.08);
    tl.to('.bed', { scale: 1.8, opacity: 0, duration: 0.5, ease: 'power2.in' }, 1.02);
    heroIn(tl, 1.3);
    warehouseIn(tl, 1.25);
  }
  if (id === 'B') {
    const d = lockDims(L.wm), base = L.top + (d.h - d.wmH) / 2 + (13.5 / 16.5) * d.wmH;
    tl.fromTo('.dot', { left: 480, top: base, opacity: 1, scale: 0 }, { scale: 1, duration: 0.14, ease: 'power3.out' }, 0);
    tl.fromTo('.base', { top: base, opacity: 0.9, scaleX: 0 }, { scaleX: 1, duration: 0.42, ease: 'power2.inOut' }, 0.1);
    tl.to('.dot', { opacity: 0, duration: 0.1 }, 0.2);
    tl.from('.lk .fq-bed .fq-rod', { scaleY: 0, transformOrigin: '50% 100%', duration: 0.35, ease: 'power3.out', stagger: { amount: 0.3, from: 'center' } }, 0.28);
    litRods(tl, 0.45, { amount: 0.32 });
    tl.set('.lk .fq-sym', { opacity: 0 }, 0);
    tl.set('.tag', { top: base + 22 }, 0);
    tl.set('.tag', { opacity: 1 }, 0.78);
    tl.from('.tag .w', { yPercent: 110, duration: 0.4, ease: 'power3.out', stagger: 0.06 }, 0.78);
    tl.to('.tag .w', { yPercent: -110, duration: 0.28, ease: 'power2.in', stagger: 0.03 }, 1.12);
    // The baseline climbs to become the topbar rule; the wordmark docks above it.
    tl.to('.base', { top: 44, backgroundColor: '#2f2f2f', opacity: 1, duration: 0.55, ease: 'power3.inOut' }, 1.1);
    tl.set('.base', { opacity: 0 }, 1.66);
    tl.set('.h-rule', { opacity: 0 }, 0);
    tl.set('.h-rule', { opacity: 1 }, 1.65);
    dock(tl, id, 1.1);
    tl.set('.lk .fq-sym', { opacity: 1 }, 1.5);
    symbolRods(tl, 1.5);
    heroIn(tl, 1.32, { rule: false });
    warehouseIn(tl, 1.3);
  }
  if (id === 'AC') {
    const fx = 480, fy = 228;
    // The floor starts where the brand is, at brand size; it ends as the warehouse in the visual pane.
    tl.set('.wh', { x: fx - 690, y: fy - 330, rotationX: 0, scale: 0.42 }, 0);
    tl.set('.wh-z', { rotation: 0 }, 0);
    floorStart(tl);
    tl.fromTo('.dot', { left: fx, top: fy, opacity: 1, scale: 0 }, { scale: 1, duration: 0.18, ease: 'power3.out' }, 0);
    tl.fromTo('.wh-pins', { opacity: 1, clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(60% at 50% 50%)', duration: 0.5, ease: 'power2.out' }, 0.08);
    tl.to('.dot', { opacity: 0, duration: 0.15 }, 0.28);
    tl.from('.rk-plan', { scaleY: 0, duration: 0.4, ease: 'power2.inOut', stagger: 0.04 }, 0.26);
    // A: the identity moment, read flat and still.
    tl.from('.lk .fq-bed .fq-rod', { opacity: 0, duration: 0.3, stagger: { amount: 0.2 } }, 0.5);
    litRods(tl, 0.58);
    tl.set('.tag', { top: L.top + lockDims(L.wm).h + 20 }, 0);
    tagIn(tl, 0.76);
    dock(tl, id, 1.05);
    // C: the floor tilts into the warehouse and travels to the visual pane; the F's rods become the rack runs.
    tl.to('.wh', { ...WH_FINAL, duration: 0.75, ease: 'expo.inOut' }, 0.98);
    tl.to('.wh-z', { rotation: -45, duration: 0.75, ease: 'expo.inOut' }, 0.98);
    tl.to('.wh-pins', { opacity: 0, duration: 0.4 }, 1.2);
    tl.to('.wh-floor', { opacity: 1, duration: 0.4 }, 1.25);
    FRODS.forEach((_, i) => tl.to(`.rk[data-i="${i}"]`, { ...rackPose(i), duration: 0.5, ease: 'power2.inOut' }, 1.12 + i * 0.015));
    tl.to('.rk', { '--s': 1, duration: 0.4, ease: 'power3.out', stagger: 0.03 }, 1.32);
    tl.to('.rk-f, .rk-cap', { opacity: 1, duration: 0.2 }, 1.32);
    tl.to('.rk-plan', { opacity: 0.1, duration: 0.3 }, 1.4);
    tl.to('.rk-acc', { opacity: 0, duration: 0.4 }, 1.5); // blue is the assistant's colour, so the accent rod goes steel
    tl.set('.lk .fq-sym', { opacity: 1 }, 1.3);
    symbolRods(tl, 1.3);
    heroIn(tl, 1.25);
  }
  if (id === 'C') spatial(tl, L, { fy: 300, t0: 0, dot: true });
  if (id === 'C1') {
    // Blocky builds it: it appears first and thinks; the floor and the F grow beneath it; it smiles at the result,
    // then everything goes to its place: the warehouse to the visual pane, Blocky to the dock.
    tl.call(() => bk('idle'), [], 0);
    tl.fromTo('.bk', { ...bkAt(480, 196, 1.45), clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.32, ease: 'power3.out' }, 0);
    tl.call(() => bk('thinking'), [], 0.16);
    spatial(tl, L, { fy: 372, t0: 0.14, dot: false, tag: false });
    tl.call(() => bk('done'), [], 0.74);
    tl.to('.bk', { x: 0, y: 0, scale: 1, duration: 0.62, ease: 'power3.inOut' }, 1.0);
    tl.call(() => bk('idle'), [], 1.7);
  }
  if (id === 'C2') {
    // Blocky rides along: it steps onto the floor beside the F, travels with the warehouse, then hops off into the dock.
    spatial(tl, L, { fy: 300, t0: 0, dot: true });
    const a = feet(480, 300, 0.7, 0.8), b = feet(690, 330, WH_FINAL.scale, 0.8);
    tl.call(() => bk('idle'), [], 0);
    tl.fromTo('.bk', { ...a, clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.3, ease: 'power3.out' }, 0.5);
    tl.call(() => bk('listening'), [], 0.62);
    tl.to('.bk', { x: b.x, y: b.y, duration: 0.7, ease: 'expo.inOut' }, 0.85); // same curve as the floor, so it rides
    // The hop: x eases across, y arcs up then lands.
    tl.to('.bk', { x: 0, scale: 1, duration: 0.5, ease: 'power2.inOut' }, 1.3);
    tl.to('.bk', { keyframes: [{ y: b.y - 70, duration: 0.2, ease: 'power2.out' }, { y: 0, duration: 0.3, ease: 'power2.in' }] }, 1.3);
    tl.call(() => bk('done'), [], 1.78);
    tl.call(() => bk('idle'), [], 2.3);
  }
  if (id === 'C3') {
    // Cameo: the C sequence unchanged; Blocky rises in its dock last and greets with a smile.
    spatial(tl, L, { fy: 300, t0: 0, dot: true });
    tl.call(() => bk('idle'), [], 0);
    tl.fromTo('.bk', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.35, ease: 'power3.out' }, 1.28);
    tl.call(() => bk('done'), [], 1.45);
    tl.call(() => bk('idle'), [], 2.3);
  }
  return tl;
}

function floorStart(tl: gsap.core.Timeline) {
  tl.set('.wh-floor', { opacity: 0 }, 0);
  FRODS.forEach((_, i) => tl.set(`.rk[data-i="${i}"]`, { ...fPose(i), '--s': 0.001 }, 0));
  tl.set('.rk-plan', { opacity: 1 }, 0);
  tl.set('.rk-acc', { opacity: 1 }, 0);
  tl.set('.rk-f, .rk-cap', { opacity: 0 }, 0);
  tl.set('.lk .fq-sym', { opacity: 0 }, 0);
}

/** C: no flat moment — the F stands up on an isometric floor, then the view flies to its pane and the rods become racks. */
function spatial(tl: gsap.core.Timeline, L: Lock, o: { fy: number; t0: number; dot: boolean; tag?: boolean }) {
  const { fy } = o, T = (t: number) => t + o.t0;
  tl.set('.wh', { x: 480 - 690, y: fy - 330, rotationX: 60, scale: 0.7 }, 0);
  tl.set('.wh-z', { rotation: -45 }, 0);
  floorStart(tl);
  if (o.dot) {
    tl.fromTo('.dot', { left: 480, top: fy, opacity: 1, scale: 0 }, { scale: 1, duration: 0.18, ease: 'power3.out' }, T(0));
    tl.to('.dot', { opacity: 0, duration: 0.15 }, T(0.28));
  }
  tl.fromTo('.wh-pins', { opacity: 1, clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(60% at 50% 50%)', duration: 0.5, ease: 'power2.out' }, T(0.08));
  tl.from('.rk-plan', { scaleY: 0, duration: 0.4, ease: 'power2.inOut', stagger: 0.04 }, T(0.26));
  tl.to('.rk', { '--s': 0.55, duration: 0.4, ease: 'power2.inOut', stagger: 0.03 }, T(0.45));
  tl.to('.rk-f, .rk-cap', { opacity: 1, duration: 0.2 }, T(0.45));
  tl.to('.rk-plan', { opacity: 0.1, duration: 0.3 }, T(0.5));
  if (o.tag !== false) { tl.set('.tag', { top: fy + 110 }, 0); tagIn(tl, T(0.62)); }
  else { tl.set('.tag', { top: fy + 104 }, 0); tagIn(tl, T(0.6)); }
  tl.to('.wh', { ...WH_FINAL, duration: 0.7, ease: 'expo.inOut' }, T(0.85));
  tl.to('.wh-pins', { opacity: 0, duration: 0.4 }, T(0.9));
  tl.to('.wh-floor', { opacity: 1, duration: 0.4 }, T(0.95));
  FRODS.forEach((_, i) => tl.to(`.rk[data-i="${i}"]`, { ...rackPose(i), duration: 0.5, ease: 'power2.inOut' }, T(0.95) + i * 0.015));
  tl.to('.rk', { '--s': 1, duration: 0.4, ease: 'power3.out', stagger: 0.04 }, T(1.2));
  tl.to('.rk-acc', { opacity: 0, duration: 0.4 }, T(1.3));
  tl.set('.lk', heroPose(L), 0);
  tl.set('.lk .fq-bed', { opacity: 0 }, 0);
  tl.set('.lk .fq-sym', { opacity: 1 }, T(1.0));
  symbolRods(tl, T(1.0));
  litRods(tl, T(1.05), { amount: 0.2 });
  heroIn(tl, T(1.1));
}

// Blocky lives in the dock (84 px, the size the app shows on arrival). Intro poses are transforms of that same element.
const BK = { cx: 20 + 42, cy: 500 + 42 };
const bkAt = (cx: number, cy: number, scale: number) => ({ x: cx - BK.cx, y: cy - BK.cy, scale });
/** Blocky standing on a fixed point of the floor (local offset 60, 175 from its centre) for a given floor pose. */
function feet(cx: number, cy: number, floorScale: number, scale: number) {
  const dx = 60, dy = 175, sx = ((dx + dy) / Math.SQRT2) * floorScale, sy = ((dy - dx) / Math.SQRT2) * 0.5 * floorScale;
  return bkAt(cx + sx, cy + sy - 34 * scale, scale);
}

// ── Panel ───────────────────────────────────────────────────────────────────────────────────────────────────────────
const MAX_T = 2.4;

/** The real Blocky (three.js rod character), docked; the timeline moves this one instance and drives its state. */
function Blocky({ api }: { api: React.MutableRefObject<(s: AIState) => void> }) {
  const [st, setSt] = useState<AIState>('idle');
  useLayoutEffect(() => { api.current = setSt; }, [api]);
  return <div className="bk"><RodBeing form="block" state={st} size={84} label={`Blocky (simulated assistant), ${st}`} /></div>;
}

function Panel({ s, token, speed, reduced, onSolo }: { s: (typeof STUDIES)[number]; token: number; speed: number; reduced: boolean; onSolo: () => void }) {
  const fit = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const [k, setK] = useState(0.5);
  const [cta, setCta] = useState<number | null>(null);
  const [local, setLocal] = useState(0);
  const bk = useRef<(st: AIState) => void>(() => {});
  const hasBk = BLOCKY.includes(s.id);

  useLayoutEffect(() => {
    const el = fit.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / FW));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      setFinal(s.id);
      if (reduced) {
        // Reduced motion: no intro. The page is simply there, after one short fade.
        gsap.from('.fr-in', { opacity: 0, duration: 0.2, ease: 'power1.out' });
        bk.current('idle');
        setCta(0);
        if (time.current) time.current.textContent = 'reduced motion · 200 ms fade, no intro';
        if (head.current) head.current.style.left = '0%';
        return;
      }
      const tl = build(s.id, (st) => bk.current(st));
      const ctaAt = tl.labels.cta ?? null;
      setCta(ctaAt);
      tl.eventCallback('onUpdate', () => {
        const t = tl.time();
        if (head.current) head.current.style.left = `${(t / MAX_T) * 100}%`;
        if (time.current) time.current.textContent = `${Math.round(t * 1000)} ms / ${Math.round(tl.duration() * 1000)} ms`;
      });
      const seek = new URLSearchParams(location.search).get('t'); // ?t=0.8 freezes every frame at 800 ms (stills)
      if (seek !== null) {
        // Stills skip timeline callbacks, so set Blocky's state for that moment by hand.
        const t = Number(seek);
        tl.pause(t);
        bk.current(t < 0.16 ? 'idle' : t < 0.74 ? 'thinking' : t < 1.7 ? 'done' : 'idle');
      } else tl.timeScale(speed).play(0);
    }, root);
    return () => ctx.revert();
  }, [s.id, token, local, speed, reduced]);

  return (
    <section className="panel" data-rec={!!s.rec} aria-label={s.title}>
      <div className="panel-top">
        <span className="panel-tag">{s.tag}</span>
        <button type="button" className="panel-title" onClick={onSolo} title="Show this study alone">{s.title}</button>
        <span className="panel-sub">{s.sub}</span>
      </div>
      <div ref={fit} className="fit" onClick={() => setLocal((n) => n + 1)} title="Click to replay">
        <div ref={root} className="fr" style={{ transform: `scale(${k})` } as CSSProperties}>
          <div className="fr-in" data-bk={hasBk}>
            <Hero />
            <Warehouse />
            <div className="bed" />
            <div className="base" />
            <Lockup l={LOCK[s.id]} />
            <div className={`tag${s.id === 'B' ? ' big' : ''}`} aria-hidden>
              <span className="tag-in">{s.id === 'B' ? SIGNATURE.split(' ').map((w, i) => <span key={i} className="w">{w}{i < 2 ? ' ' : ''}</span>) : SIGNATURE}</span>
            </div>
            <div className="dot" />
            {hasBk && <Blocky api={bk} />}
          </div>
        </div>
      </div>
      <div className="ruler" aria-hidden>
        {PHASES.map((p) => (
          <div key={p.label} className="ruler-band" style={{ left: `${(p.from / MAX_T) * 100}%`, width: `${((p.to - p.from) / MAX_T) * 100 - 0.4}%`, top: p.label === 'hero' ? 18 : 0 }}>
            {p.label !== 'hero' && <span>{p.label}</span>}
          </div>
        ))}
        {cta !== null && <div className="ruler-cta" style={{ left: `${(cta / MAX_T) * 100}%` }} title="Primary CTA clickable" />}
        <div ref={head} className="ruler-head" />
        <span ref={time} className="ruler-t" />
      </div>
      <ul className="panel-notes">
        {s.notes.map(([k2, v]) => <li key={k2}><b>{k2}.</b> {v}</li>)}
        {cta !== null && !reduced && <li><b>CTA ready</b> at {Math.round(cta * 1000)} ms (blue tick).</li>}
      </ul>
    </section>
  );
}

export function Lab() {
  const qs = new URLSearchParams(location.search);
  const [token, setToken] = useState(0);
  const [speed, setSpeed] = useState(Number(qs.get('speed')) || 1);
  const [reduced, setReduced] = useState(qs.has('reduced') || window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [solo, setSolo] = useState<Id | 'all' | 'cfam'>((qs.get('only') as Id) || 'cfam');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'r' && !e.metaKey && !e.ctrlKey) setToken((n) => n + 1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const shown = solo === 'all' ? STUDIES : solo === 'cfam' ? STUDIES.filter((s) => C_FAMILY.includes(s.id)) : STUDIES.filter((s) => s.id === solo);
  return (
    <main className="lab">
      <header className="lab-head">
        <div>
          <h1>Arrival · motion studies</h1>
          <p>Intent → Structure → Form, inside a 960 × 600 copy of the hero. Real wordmark, symbol and copy; the warehouse is a CSS stand-in for the three.js scene. Click a frame to replay it, press R to replay all. Timings are choreography only: the real arrival waits on nothing it doesn't need.</p>
        </div>
        <div className="ctrls">
          <button type="button" className="go" onClick={() => setToken((n) => n + 1)}>Replay all</button>
          <span className="grp" role="group" aria-label="Speed">
            {[1, 0.5, 0.25].map((v) => <button key={v} type="button" aria-pressed={speed === v} onClick={() => setSpeed(v)}>{v}×</button>)}
          </span>
          <span className="grp" role="group" aria-label="Motion">
            <button type="button" aria-pressed={!reduced} onClick={() => setReduced(false)}>Full motion</button>
            <button type="button" aria-pressed={reduced} onClick={() => setReduced(true)}>Reduced</button>
          </span>
          <span className="grp" role="group" aria-label="Layout">
            <button type="button" aria-pressed={solo === 'cfam'} onClick={() => setSolo('cfam')}>C + Blocky</button>
            <button type="button" aria-pressed={solo === 'all'} onClick={() => setSolo('all')}>All</button>
            {STUDIES.map((s) => <button key={s.id} type="button" aria-pressed={solo === s.id} onClick={() => setSolo(s.id)}>{s.id === 'AC' ? 'A+C' : s.id}</button>)}
          </span>
        </div>
      </header>
      <div className="grid" data-single={shown.length === 1}>
        {shown.map((s) => <Panel key={s.id} s={s} token={token} speed={speed} reduced={reduced} onSolo={() => setSolo(s.id)} />)}
      </div>
    </main>
  );
}
