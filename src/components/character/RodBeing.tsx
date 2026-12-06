// Blocky — FORMIQ's assistant character (chosen 2026-12-05: the Block form). Studied in /character-lab/ (Round 2).
// The rod block. A volume of vertical rods (FORMIQ's brand rod) seen slightly from above:
//   · the FRONT reads like A — eyes and smile are gaps cut into the front rods, and the darker rods behind show through;
//   · the TOP behaves like C — a pin field whose heights ripple (references/orb-vide-2: blocks sliding in and out);
//   · inside, signal-blue light leaks through the gaps while it thinks (references/orb-vide-3: inner life);
//   · when done, the rods settle into a tight block (references/orb-vide-1: cells packing).
// three.js (already a dependency), one InstancedMesh per character, sleeps offscreen, one still pose under reduced motion.
// Below 60px the camera turns face-on and the grid coarsens, so the small sizes read like A.
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { AIState } from '@/components/smoothui/ai-core';
import { prefersReducedMotion } from '@/motion/reduced';

export type Form = 'head' | 'block' | 'bubble';
interface P { open: number; happy: number; energy: number; sink: number; scan: number; talk: number; tint: number; listen: number; settle: number }

/** Expression targets per state; values are eased toward, never jumped to. */
const POSE: Record<AIState, P> = {
  idle:      { open: 1,    happy: 0.3,  energy: 0.2,  sink: 0, scan: 0, talk: 0, tint: 0, listen: 0, settle: 0 },
  listening: { open: 1.15, happy: 0.45, energy: 0.4,  sink: 0, scan: 0, talk: 0, tint: 0.15, listen: 1, settle: 0 },
  thinking:  { open: 0.6,  happy: 0.05, energy: 0.9,  sink: 0, scan: 1, talk: 0, tint: 1,    listen: 0, settle: 0 },
  streaming: { open: 0.95, happy: 0.45, energy: 0.55, sink: 0, scan: 0.25, talk: 1, tint: 0.55, listen: 0, settle: 0 },
  done:      { open: 0.28, happy: 1,    energy: 0.3,  sink: 0, scan: 0, talk: 0, tint: 0.35, listen: 0, settle: 1 },
  error:     { open: 0.4,  happy: -0.6, energy: 0.05, sink: 1, scan: 0, talk: 0, tint: 0,    listen: 0, settle: 0 },
};
const FORMS: Form[] = ['head', 'block', 'bubble'];
const ROD = new THREE.Color('#a4a8b0'), CAP = new THREE.Color('#f2f1ec'), ACC = new THREE.Color('#6450ff'), DEEP = new THREE.Color('#0d0e11');
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* Body forms. Every column of rods (same x) shares one front rod, so the face is cut into a flat-ish front and the
   front view is exactly A's silhouette; the depth behind it is what the top view and the light show. */
const DEPTH: Record<Form, number> = { head: 0.72, block: 0.9, bubble: 0.72 };
const wobble = (form: Form, u: number, t: number, settle: number) =>
  form === 'bubble' ? (1 - settle) * (0.06 * Math.sin(2.3 * u + t * 1.3) + 0.04 * Math.sin(t * 0.9 + u * 4.1)) : 0;
/** Depth of the body's front face at column x (how far toward the viewer the front rod stands). */
function frontZ(form: Form, x: number, t = 0, settle = 1) {
  if (form === 'block') return Math.abs(x) <= 1 ? DEPTH.block * (1 - Math.abs(x) ** 8 * 0.3) : 0;
  const r = 0.96 + wobble(form, x, t, settle);
  return Math.abs(x) < r ? DEPTH[form] * Math.sqrt(1 - (x / r) ** 2) : 0;
}
/** Half-height of the rod at (u, v) for each body form, in a unit volume. 0 = no rod. */
function halfHeight(form: Form, u: number, v: number, t: number, settle: number) {
  const f = frontZ(form, u, t, settle);
  if (f <= 0 || Math.abs(v) > f) return 0;
  const back = (v / f) ** 2;                               // 0 at the front and back faces' centre line, 1 at the faces
  if (form === 'block') return 0.84 * (1 - 0.04 * back);
  const r = 0.96 + wobble(form, u, t, settle);
  return r * Math.sqrt(Math.max(0, 1 - (u / r) ** 2)) * (1 - 0.1 * back * (v < 0 ? 1 : 0.4));
}

type Gap = [center: number, half: number];

/** `phase` fixes the animation clock's start (seconds) so a choreographed entrance always sees the same scan sweep; omit it for a random start. */
export function RodBeing({ form, state, size, label, onFail, phase }: { form: Form; state: AIState; size: number; label?: string; onFail?: () => void; phase?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const stateRef = useRef(state), formRef = useRef(form);
  stateRef.current = state; formRef.current = form;
  const redraw = useRef<() => void>(() => {});
  useEffect(() => { redraw.current(); }, [state, form]);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
    catch { el.dataset.fallback = 'no-webgl'; onFail?.(); return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(size, size);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    let disposed = false;   // our own forceContextLoss() on cleanup must not count as a failure
    renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!disposed) onFail?.(); });
    el.appendChild(renderer.domElement);

    const small = size < 60, N = small ? 11 : 17, pitch = 2 / (N - 1), w = pitch * (small ? 0.62 : 0.56);
    const scene = new THREE.Scene();
    const F = small ? 1.12 : 1.55;   // small sizes have no debris or shadow, so frame tighter and let the face fill it
    const cam = new THREE.OrthographicCamera(-F, F, F, -F, 0.1, 20);
    const elev = small ? 0.05 : 0.36;
    cam.position.set(0, Math.sin(elev) * 8, Math.cos(elev) * 8); cam.lookAt(0, small ? 0 : -0.08, 0);

    scene.add(new THREE.HemisphereLight('#d8dbe6', '#0c0d10', 0.55));
    const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(-0.6, 5, 1.2); scene.add(key);
    const fill = new THREE.DirectionalLight('#e9e8e3', small ? 1.6 : 1.05); fill.position.set(0.4, 0.6, 5); scene.add(fill);
    const inner = new THREE.PointLight(ACC, 0, 3, 1.4); scene.add(inner);

    const body = new THREE.Group(); scene.add(body);
    const cap = N * N * 4;
    const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42, metalness: 0.25 });
    const rods = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, cap);
    rods.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    rods.setColorAt(0, ROD);
    body.add(rods);
    // Caps: the lit top of every uncut rod, so the top reads as C's pin field and catches the key light like orb-vide-2.
    const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, N * N);
    caps.instanceMatrix.setUsage(THREE.DynamicDrawUsage); caps.setColorAt(0, CAP); body.add(caps);

    // A few loose blocks hover at the edges while it thinks (orb-vide-2).
    const DEBRIS = small ? 0 : 9;
    const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#9a9ea6', roughness: 0.4, metalness: 0.25 }), Math.max(1, DEBRIS));
    bits.count = DEBRIS; scene.add(bits);
    const seeds = Array.from({ length: DEBRIS }, (_, i) => ({ a: (i / DEBRIS) * Math.PI * 2 + Math.random() * 0.4, y: (Math.random() - 0.5) * 1.4, r: 1.18 + Math.random() * 0.2, s: 0.4 + Math.random() * 0.6 }));

    // Soft floor shadow, tightening as it rises (the hop) — orb-vide-2's contact shadow.
    const sc = document.createElement('canvas'); sc.width = sc.height = 64;
    const sg = sc.getContext('2d')!, grad = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(0,0,0,0.75)'); grad.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = grad; sg.fillRect(0, 0, 64, 64);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.32; shadow.visible = !small; scene.add(shadow);

    const p: P = { ...POSE[stateRef.current] };
    const wForm: Record<Form, number> = { head: 0, block: 0, bubble: 0 }; wForm[formRef.current] = 1;
    const look = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(), col = new THREE.Color();
    let t = phase ?? Math.random() * 10, last = performance.now(), raf = 0, visible = true, nextBlink = 2 + Math.random() * 3, blinkT = -1, prev = stateRef.current, hopT = 9;

    const draw = (blink: number, hop: number) => {
      const fs = FORMS.filter((f) => wForm[f] > 0.001);
      const hh = (u: number, v: number) => fs.reduce((s, f) => s + wForm[f] * halfHeight(f, u, v, t, p.settle), 0);
      const fz = (x: number, _y: number) => fs.reduce((s, f) => s + wForm[f] * frontZ(f, x, t, p.settle), 0);
      const calm = 1 - p.settle;
      // Face, in front-view coordinates (x across, y up), carved from the front rods.
      const ex = small ? 0.25 : 0.2, eyeY = 0.16 + look.y * 0.08, eyeH = (small ? 0.24 : 0.2) * p.open * (1 - blink);
      const mw = 0.36, mouthOpen = p.talk * (0.5 + 0.5 * Math.sin(t * 12)) * 0.09;
      const crest = ((t * 0.55) % 1.6) - 0.3;           // thinking: a scan band sweeps across the top
      let n = 0, nc = 0;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const u = -1 + i * pitch, v = -1 + j * pitch;
        let h = hh(u, v) * (1 - 0.22 * p.sink);
        if (h < 0.04) continue;
        // Top and bottom breathe like orb-vide-2: idle wobble, a travelling ripple while thinking, a beat while talking.
        const band = p.scan * Math.exp(-(((u + 1) / 2 - crest) ** 2) / 0.012);
        const ripple = calm * (0.02 * Math.sin(t * 1.4 + u * 2.3 + v * 1.7)
          + p.scan * 0.07 * Math.sin(u * 4.2 + v * 2.6 - t * 6.5) + band * 0.12
          + p.talk * 0.03 * Math.sin(t * 10 + i * 0.9 + j * 0.4));
        const top = h + ripple, bot = -h - ripple * 0.5;
        // Gaps for this rod: eyes and mouth, cut only where the rod sits near the front surface.
        const gaps: Gap[] = [];
        for (const side of [-1, 1]) {
          const dx = u - (side * 0.36 + look.x * 0.12);
          if (Math.abs(dx) < ex) {
            const k = Math.sqrt(1 - (dx / ex) ** 2);
            const arc = p.happy * ex * 0.75 * (dx / ex) ** 2 * (p.open < 0.6 ? 1 : 0.2);
            gaps.push([eyeY - arc, Math.max(eyeH * k, p.happy > 0.6 ? 0.075 : 0)]);
          }
        }
        const mdx = u - look.x * 0.07;
        if (Math.abs(mdx) < mw) {
          const k = 1 - (mdx / mw) ** 2;
          gaps.push([-0.34 + look.y * 0.05 - p.happy * 0.14 * k, (small ? 0.075 : 0.05) + mouthOpen * k]);
        }
        const cuts = gaps.filter(([c, g]) => g > 0.02 && v >= fz(u, c) - 0.3).sort((a, b) => a[0] - b[0]);
        // Segment the rod around its cuts.
        const segs: [number, number][] = [];
        let y = bot;
        for (const [c, g] of cuts) { const a = c - g, b = c + g; if (b <= y || a >= top) continue; if (a > y) segs.push([y, a]); y = Math.max(y, b); }
        if (top > y) segs.push([y, top]);
        for (const [a, b] of segs) {
          if (b - a < 0.01 || n >= cap) continue;
          const mid = (a + b) / 2;
          // Depth shading: rods deep behind the front surface are dark, so the cut eyes read as shadow.
          const depth = clamp(fz(u, mid) - v, 0, 1);
          const lit = 1 - smooth(0.03, 0.3, depth) * 0.94;
          col.copy(DEEP).lerp(ROD, lit);
          const glow = clamp(p.tint * 0.12 * lit + band * 0.8 * lit + p.tint * p.energy * (1 - lit) * 0.75, 0, 1);
          col.lerp(ACC, glow).multiplyScalar(1 - p.sink * 0.45);
          pos.set(u, mid, v); scl.set(w, b - a, w); m.compose(pos, q.identity(), scl);
          rods.setMatrixAt(n, m); rods.setColorAt(n, col); n++;
          if (b === top) {
            col.copy(CAP).lerp(ACC, clamp(band * 0.9 + p.tint * 0.1, 0, 1)).multiplyScalar(1 - p.sink * 0.5);
            pos.set(u, top + 0.008, v); scl.set(w, 0.016, w); m.compose(pos, q.identity(), scl);
            caps.setMatrixAt(nc, m); caps.setColorAt(nc, col); nc++;
          }
        }
      }
      rods.count = n; rods.instanceMatrix.needsUpdate = true; if (rods.instanceColor) rods.instanceColor.needsUpdate = true;
      caps.count = nc; caps.instanceMatrix.needsUpdate = true; if (caps.instanceColor) caps.instanceColor.needsUpdate = true;

      inner.intensity = p.tint * p.energy * 6; inner.position.set(look.x * 0.2, 0.05, 0.1);
      const lift = Math.sin(Math.PI * clamp(hop, 0, 1)) * 0.16, squash = hop > 1 && hop < 1.35 ? Math.sin((hop - 1) / 0.35 * Math.PI) * 0.06 : 0;
      body.position.set(0, lift - p.sink * 0.08 + Math.sin(t * 1.2) * 0.015 * calm, p.listen * 0.12);
      body.scale.set(1 + squash, 1 - squash, 1 + squash);
      const turn = small ? 0.35 : 1;   // small sizes stay face-on so they read like A
      body.rotation.set((-look.y * 0.18 + p.listen * 0.14 + p.sink * 0.12) * turn, look.x * 0.32 * turn, 0);
      shadow.scale.setScalar(1 - lift * 1.2); (shadow.material as THREE.MeshBasicMaterial).opacity = 0.55 - lift;
      for (let k = 0; k < DEBRIS; k++) {
        const s = seeds[k], show = clamp(p.scan * 1.2 - 0.1, 0, 1) * s.s * 0.07;
        pos.set(Math.cos(s.a + t * 0.5) * s.r, s.y + Math.sin(t * 1.7 + k) * 0.08, Math.sin(s.a + t * 0.5) * s.r);
        scl.setScalar(show); m.compose(pos, q.identity(), scl); bits.setMatrixAt(k, m);
      }
      bits.instanceMatrix.needsUpdate = true;
      renderer.render(scene, cam);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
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
      const fe = 1 - Math.exp(-dt * 4);
      FORMS.forEach((f) => { wForm[f] += ((f === formRef.current ? 1 : 0) - wForm[f]) * fe; });
      // Gaze: a spring on pointer position (Hairline: k 100, c 18, m 1). Thinking glances up and away.
      const gx = s === 'thinking' ? 0.55 : look.tx, gy = s === 'thinking' ? -0.6 : look.ty;
      look.vx += (100 * (gx - look.x) - 18 * look.vx) * dt; look.x += look.vx * dt;
      look.vy += (100 * (gy - look.y) - 18 * look.vy) * dt; look.y += look.vy * dt;
      nextBlink -= dt;
      if (nextBlink < 0 && blinkT < 0 && s !== 'done') { blinkT = 0; nextBlink = 2.5 + Math.random() * 3.5; }
      let blink = 0;
      if (blinkT >= 0) { blinkT += dt; blink = Math.sin(Math.min(1, blinkT / 0.16) * Math.PI); if (blinkT > 0.16) blinkT = -1; }
      draw(blink, hopT);
      if (visible) raf = requestAnimationFrame(frame);
    };
    const settlePose = () => {
      Object.assign(p, POSE[stateRef.current]); FORMS.forEach((f) => { wForm[f] = f === formRef.current ? 1 : 0; });
      t = 0; look.x = 0.35; look.y = 0.3; draw(0, 9);   // a settled three-quarter pose, so the depth still shows
    };

    let io: IntersectionObserver | undefined;
    if (prefersReducedMotion()) { redraw.current = settlePose; settlePose(); }
    else {
      redraw.current = () => {};
      io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) { last = performance.now(); raf = requestAnimationFrame(frame); } });
      io.observe(el);
      window.addEventListener('pointermove', onMove, { passive: true });
    }
    return () => {
      disposed = true; cancelAnimationFrame(raf); io?.disconnect(); window.removeEventListener('pointermove', onMove);
      rods.geometry.dispose(); caps.geometry.dispose(); mat.dispose(); bits.geometry.dispose(); (bits.material as THREE.Material).dispose();
      shadow.geometry.dispose(); (shadow.material as THREE.MeshBasicMaterial).map?.dispose(); (shadow.material as THREE.Material).dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, [size]);

  return <div ref={host} className="rod-being" style={{ width: size, height: size }} role="img" aria-label={label ?? `Assistant character (simulated), ${state}`} />;
}
