// The pin-screen being: FORMIQ's assistant as a character built from the brand's vertical rods. One engine, three
// bodies. Personality: friendly guide — it looks at you, blinks, leans in when you type, scans while it thinks, talks
// in rhythm, and gives a small hop of delight when something is done. Canvas 2D, one rAF per instance, sleeps
// offscreen; under reduced motion it draws one settled pose per state (no blink, no hop, no gaze).
import { useEffect, useRef } from 'react';
import type { AIState } from '@/components/smoothui/ai-core';
import { prefersReducedMotion } from '@/motion/reduced';

export type Variant = 'pinhead' | 'totem' | 'relief';
interface P { open: number; happy: number; energy: number; sink: number; scan: number; talk: number; tint: number; listen: number }

/** Expression targets per state. Values are eased toward, never jumped to. */
const POSE: Record<AIState, P> = {
  idle:      { open: 1,    happy: 0.3,  energy: 0.2,  sink: 0, scan: 0, talk: 0, tint: 0.25, listen: 0 },
  listening: { open: 1.15, happy: 0.45, energy: 0.45, sink: 0, scan: 0, talk: 0, tint: 0.5,  listen: 1 },
  thinking:  { open: 0.6,  happy: 0.05, energy: 0.7,  sink: 0, scan: 1, talk: 0, tint: 0.8,  listen: 0 },
  streaming: { open: 0.95, happy: 0.45, energy: 0.8,  sink: 0, scan: 0, talk: 1, tint: 0.7,  listen: 0 },
  done:      { open: 0.28, happy: 1,    energy: 0.5,  sink: 0, scan: 0, talk: 0, tint: 0.6,  listen: 0 },
  error:     { open: 0.4,  happy: -0.6, energy: 0.05, sink: 1, scan: 0, talk: 0, tint: 0,    listen: 0 },
};

const INK = [233, 232, 227], ACC = [91, 124, 255], BED = [42, 44, 49];
const mix = (a: number[], b: number[], k: number, alpha = 1) => `rgba(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')},${alpha})`;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

interface Frame { S: number; p: P; t: number; look: { x: number; y: number }; blink: number; hop: number }
type Gap = [center: number, half: number];

/** A rod from top to bottom with gaps cut out of it (eyes and mouth are negative space, like the wordmark). */
function rod(g: CanvasRenderingContext2D, x: number, top: number, bottom: number, w: number, gaps: Gap[]) {
  let y = top;
  for (const [c, h] of gaps.filter(([, h]) => h > 0.15).sort((a, b) => a[0] - b[0])) {
    const a = c - h, b = c + h;
    if (b <= y || a >= bottom) continue;
    if (a > y) g.fillRect(x - w / 2, y, w, a - y);
    y = Math.max(y, b);
  }
  if (bottom > y) g.fillRect(x - w / 2, y, w, bottom - y);
}

/* ── A · Pin-head: a round field of rods; eyes and smile are gaps in the rods ─────────────────────────────────── */
function pinhead(g: CanvasRenderingContext2D, { S, p, t, look, blink, hop }: Frame) {
  const N = S < 60 ? 11 : 17, R = S * 0.4, pitch = (2 * R) / (N - 1), w = Math.max(1, pitch * 0.46);
  const cy = S / 2 + p.sink * S * 0.05 - Math.sin(Math.PI * clamp(hop, 0, 1)) * S * 0.06;
  const scanPos = ((t * 0.65) % 1.4) - 0.2;
  const ex = R * 0.2, eyeY = -R * 0.14 + look.y * R * 0.1, eyeH = ex * 1.15 * p.open * (1 - blink);
  for (let i = 0; i < N; i++) {
    const x = -R + i * pitch, f = i / (N - 1);
    let hh = Math.sqrt(Math.max(0, R * R - x * x)) * (1 + 0.025 * Math.sin(t * 1.3)) * (1 - 0.22 * p.sink);
    hh += p.talk * Math.sin(t * 10 + i * 0.9) * R * 0.035;
    const wave = p.scan * Math.exp(-((f - scanPos) ** 2) / 0.008);
    const gaps: Gap[] = [];
    for (const side of [-1, 1]) {
      const dx = x - (side * R * 0.36 + look.x * R * 0.14);
      if (Math.abs(dx) < ex) {
        const k = Math.sqrt(1 - (dx / ex) ** 2);
        gaps.push([cy + eyeY + p.happy * ex * 0.7 * (dx / ex) ** 2 * (p.open < 0.6 ? 1 : 0.2), Math.max(eyeH * k, p.happy > 0.6 ? R * 0.045 : 0)]);
      }
    }
    const mw = R * 0.38, mdx = x - look.x * R * 0.08;
    if (Math.abs(mdx) < mw) {
      const k = 1 - (mdx / mw) ** 2;
      const mouthOpen = p.talk * (0.5 + 0.5 * Math.sin(t * 12)) * R * 0.07;
      gaps.push([cy + R * 0.34 + look.y * R * 0.05 + p.happy * R * 0.14 * k, R * 0.045 + mouthOpen * k]);
    }
    g.fillStyle = mix(INK, ACC, clamp(p.tint * 0.35 + wave * 0.9, 0, 1), 0.92 - p.sink * 0.35);
    rod(g, S / 2 + x, cy - hh - wave * R * 0.06, cy + hh, w, gaps);
  }
}

/* ── B · Totem: seven rods, the brand symbol come alive; reads at 40px ───────────────────────────────────────── */
function totem(g: CanvasRenderingContext2D, { S, p, t, look, blink, hop }: Frame) {
  const prof = [0.42, 0.6, 0.7, 0.74, 0.7, 0.6, 0.42], pitch = S * 0.11, w = Math.max(1.5, pitch * 0.4);
  const x0 = S / 2 - pitch * 3, base = S / 2;
  const scanPos = ((t * 3.2) % 9) - 1;
  prof.forEach((pr, i) => {
    let h = S * pr * (1 + 0.03 * Math.sin(t * 1.3 + i * 0.4)) * (1 - 0.42 * p.sink);
    h += p.listen * look.x * (i - 3) * S * 0.012;
    h += p.talk * Math.sin(t * 11 + i * 1.7) * S * 0.035;
    const lift = p.scan * Math.exp(-((i - scanPos) ** 2) / 0.7) * S * 0.08;
    const hopY = hop > 0 && hop < 1 ? Math.max(0, Math.sin(hop * Math.PI * 2 - i * 0.45)) * S * 0.07 : 0;
    const top = base - h / 2 - lift - hopY + p.sink * S * 0.1, bot = base + h / 2 - lift - hopY + p.sink * S * 0.1;
    const gaps: Gap[] = [];
    if (i === 2 || i === 4) gaps.push([top + h * (0.3 + look.y * 0.05), Math.max(S * 0.032 * p.open * (1 - blink), p.happy > 0.6 ? 0.7 : 0)]);
    if (i >= 2 && i <= 4) {
      const mid = i === 3 ? 1 : 0;
      gaps.push([top + h * 0.66 + mid * p.happy * S * 0.025, S * 0.012 + (p.talk * (0.5 + 0.5 * Math.sin(t * 12)) * S * 0.03) * (mid ? 1 : 0.6)]);
    }
    const lit = clamp(p.tint * 0.3 + lift / (S * 0.08) * 0.9 + (i === 2 || i === 4 ? p.tint * 0.4 : 0), 0, 1);
    g.fillStyle = mix(INK, ACC, lit, 0.94 - p.sink * 0.35);
    rod(g, x0 + i * pitch + look.x * S * 0.012, top, bot, w, gaps);
  });
}

/* ── C · Relief: a pin-screen toy, face-on; pins push out toward you into a face ───────────────────────────── */
function relief(g: CanvasRenderingContext2D, { S, p, t, look, blink, hop }: Frame) {
  const G = S < 60 ? 5 : 9, a = (S * 0.66) / (G * 2), cx = S / 2 - S * 0.06, cy = S / 2 + S * 0.04, unit = S * 0.16;
  const ox = 0.62, oy = 0.42, w = Math.max(1, S / 140), head = Math.max(1.4, S / 70);
  const pins: { x: number; y: number; z: number }[] = [];
  for (let j = -G; j <= G; j++) for (let i = -G; i <= G; i++) {
    const u = (i / G) * 5, v = (j / G) * 5, d = Math.hypot(u, v * 0.92) / 5;
    if (d > 1) continue;
    let z = Math.sqrt(Math.max(0, 1 - d * d)) * 0.9;
    for (const side of [-1, 1]) z -= Math.exp(-((u - side * 1.75 - look.x * 0.8) ** 2 + (v + 1.1 - look.y * 0.6) ** 2) / 0.55) * 0.9 * clamp(p.open, 0, 1.2) * (1 - blink);
    if (p.happy > 0.6) for (const side of [-1, 1]) z -= Math.exp(-((u - side * 1.75) ** 2) / 0.6 - ((v + 0.8 + 0.5 * ((u - side * 1.75) ** 2)) ** 2) / 0.05) * 0.8 * (p.happy - 0.6) * 2.5;
    const mv = 1.75 + p.happy * 0.55 * (1 - (u / 2.3) ** 2);
    if (Math.abs(u) < 2.3) z -= Math.exp(-((v - mv) ** 2) / (0.1 + p.talk * 0.35 * (0.5 + 0.5 * Math.sin(t * 12)))) * 0.75 * (1 - (u / 2.3) ** 2);
    z += p.scan * 0.2 * Math.sin(u * 1.4 - t * 6) * (1 - d);
    z += p.listen * 0.25 * Math.exp(-((u - look.x * 4) ** 2 + (v - look.y * 4) ** 2) / 4);
    z += 0.03 * Math.sin(t * 1.3 + d * 3);
    z *= (1 - 0.6 * p.sink) * (1 + Math.sin(Math.PI * clamp(hop, 0, 1)) * 0.3);
    pins.push({ x: cx + i * a, y: cy + j * a, z: clamp(z, 0, 1.3) });
  }
  for (const { x, y, z } of pins) {            // shafts first, dim
    g.fillStyle = mix(BED, INK, 0.25 + z * 0.25, 1);
    const L = z * unit;
    for (let k = 0; k < L; k += w) g.fillRect(x + k * ox - w / 2, y - k * oy - w / 2, w, w);
  }
  for (const { x, y, z } of pins) {            // heads: brightness is depth, so the face reads as light and shadow
    const L = z * unit, k = clamp(z, 0, 1);
    g.fillStyle = mix(mix(BED, INK, 0.2 + k * 0.8).match(/\d+/g)!.slice(0, 3).map(Number), ACC, p.tint * k * 0.7, 1);
    g.fillRect(x + L * ox - head / 2, y - L * oy - head / 2, head, head);
  }
}

const DRAW: Record<Variant, (g: CanvasRenderingContext2D, f: Frame) => void> = { pinhead, totem, relief };

export function Being({ variant, state, size, label }: { variant: Variant; state: AIState; size: number; label?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const redraw = useRef<() => void>(() => {});
  useEffect(() => { redraw.current(); }, [state]);

  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = size * dpr; c.height = size * dpr; g.scale(dpr, dpr);
    const still = prefersReducedMotion();
    const p: P = { ...POSE[stateRef.current] };
    // Gaze: a spring on pointer position (Hairline rule 08 — k 100, c 18, m 1).
    const look = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    let t = Math.random() * 10, last = performance.now(), raf = 0, visible = true, nextBlink = 2 + Math.random() * 3, blinkT = -1;
    let prev = stateRef.current, hopT = 9;
    const onMove = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      look.tx = clamp((e.clientX - (r.left + r.width / 2)) / 400, -1, 1);
      look.ty = clamp((e.clientY - (r.top + r.height / 2)) / 400, -1, 1);
    };
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      const s = stateRef.current, target = POSE[s];
      if (s !== prev) { if (s === 'done') hopT = 0; prev = s; }
      hopT += dt * 1.6;
      const ease = 1 - Math.exp(-dt * 7);
      (Object.keys(p) as (keyof P)[]).forEach((k) => { p[k] += (target[k] - p[k]) * ease; });
      const gx = s === 'thinking' ? 0.55 : look.tx, gy = s === 'thinking' ? -0.6 : look.ty;
      look.vx += (100 * (gx - look.x) - 18 * look.vx) * dt; look.x += look.vx * dt;
      look.vy += (100 * (gy - look.y) - 18 * look.vy) * dt; look.y += look.vy * dt;
      nextBlink -= dt;
      if (nextBlink < 0 && blinkT < 0 && s !== 'done') { blinkT = 0; nextBlink = 2.5 + Math.random() * 3.5; }
      let blink = 0;
      if (blinkT >= 0) { blinkT += dt; blink = Math.sin(Math.min(1, blinkT / 0.16) * Math.PI); if (blinkT > 0.16) blinkT = -1; }
      g.clearRect(0, 0, size, size);
      DRAW[variant](g, { S: size, p, t, look, blink, hop: hopT });
      if (visible) raf = requestAnimationFrame(frame);
    };
    const settle = () => {
      Object.assign(p, POSE[stateRef.current]);
      g.clearRect(0, 0, size, size);
      DRAW[variant](g, { S: size, p, t: 0, look: { x: 0, y: 0 }, blink: 0, hop: 9 });
    };
    if (still) { redraw.current = settle; settle(); return; }
    redraw.current = () => {};
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    io.observe(c);
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('pointermove', onMove); };
  }, [variant, size]);

  return <canvas ref={ref} className="being" style={{ width: size, height: size }} role="img" aria-label={label ?? `Assistant character, ${state}`} />;
}
