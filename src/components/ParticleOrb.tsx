// The assistant's body: a particle orb (art direction: references/orb-motion*.mov). Raw WebGL, no three.js, so it is
// on screen with the first paint. Every particle carries fixed parameters; the vertex shader places it, and five
// uniforms move the whole cloud between states:
//
//   idle / listening   ribbons of particles stream around a sphere and slowly fold (orb-motion)   · listening breathes
//   thinking           the grains agitate like sand on a vibrating plate (orb-motion-2, the chaos)
//   streaming          the sand settles into a radial star-and-lattice pattern (orb-motion-2, the order)
//   done               the pattern relaxes back into ribbons
//   error              structure lost: the particles grey and sink like ink settling (orb-motion-3)
//
// Particles arrive at different moments (staggered by a per-particle hash), so transitions read as matter settling
// rather than a crossfade. prefers-reduced-motion → one still frame per state, no animation.
// Returns false from `onFail` when WebGL is unavailable so the caller can show the Siri Orb instead.
import { useEffect, useRef } from 'react';
import type { AIState } from '@/components/smoothui/ai-core';
import { prefersReducedMotion } from '@/motion/reduced';

const VERT = `
attribute vec4 aP;            // u (along ribbon), v (across ribbon), k (ribbon 0–4, 5 = dust), h (hash)
uniform float uT, uChaos, uOrder, uSink, uAmp, uSpin, uPx, uGain;
varying float vA, vH;

mat3 rx(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
mat3 ry(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
mat3 rz(float a) { float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }

void main() {
  float u = aP.x, v = aP.y, k = aP.z, h = aP.w;
  vec3 p;
  if (k < 4.5) {
    // A ribbon: a circle that streams along itself, with a width that pinches and swells, tilted per ribbon.
    float th = u * 6.2831853 + uT * (0.10 + 0.03 * k);
    float w = 0.04 + 0.3 * pow(0.5 + 0.5 * sin(3.0 * th + k * 1.7 + uT * 0.25), 2.0);
    p = normalize(vec3(cos(th), sin(th), (v - 0.5) * 2.0 * w)) * (0.84 + 0.12 * v);
    p = rz(k * 0.73 + uT * 0.03) * ry(k * 2.17 + uT * 0.04 * (k - 2.0)) * rx(k * 1.31 + uT * 0.05) * p;
  } else {
    // Dust on the shell, the faint sphere the ribbons live in.
    float z = v * 2.0 - 1.0, a = u * 6.2831853, r = sqrt(1.0 - z * z);
    p = vec3(r * cos(a), r * sin(a), z) * (0.93 + 0.07 * h);
  }
  p = ry(uSpin) * p;
  p *= 1.0 + uAmp * 0.12;

  // Thinking: sand on a vibrating plate — fast grain jitter plus a standing radial wave.
  p += uChaos * 0.07 * vec3(sin(uT * 9.0 + h * 61.0), sin(uT * 8.0 + h * 37.0), sin(uT * 10.0 + h * 17.0));
  p *= 1.0 + uChaos * 0.05 * sin(uT * 14.0 + length(p.xy) * 12.0);

  // Responding: the grains settle into a 12-fold star lattice facing the viewer.
  vec3 q;
  if (h < 0.42) {
    float ang = floor(u * 12.0) / 12.0 * 6.2831853 + uT * 0.12;
    float r = 0.14 + 0.82 * v;
    q = vec3(cos(ang) * r, sin(ang) * r, 0.0);
  } else if (h < 0.9) {
    float ring = floor(v * 3.0), ang = u * 6.2831853 + uT * 0.12 * (ring - 1.0);
    float r = (0.3 + ring * 0.3) * (1.0 + 0.13 * cos(12.0 * ang));
    q = vec3(cos(ang) * r, sin(ang) * r, 0.0);
  } else {
    float a = u * 6.2831853, r = 0.09 * sqrt(v);
    q = vec3(cos(a) * r, sin(a) * r, 0.0);
  }
  q.xy += (vec2(fract(h * 13.1), fract(h * 7.7)) - 0.5) * 0.03;
  float o = clamp(uOrder * 1.6 - h * 0.6, 0.0, 1.0);
  p = mix(p, q, o * o * (3.0 - 2.0 * o));

  // Unavailable: ink sinking and pooling at the bottom of the sphere.
  float f = clamp(uSink * 1.4 - h * 0.4, 0.0, 1.0);
  p.y -= f * f * (0.9 + 0.6 * h);
  p.x += f * 0.18 * sin(h * 40.0 + uT * 0.6);
  p.y = max(p.y, -0.98 - 0.06 * h);

  gl_Position = vec4(p.xy * 0.92, 0.0, 1.0);
  float depth = 0.5 + 0.5 * p.z;
  vA = uGain * (0.25 + 0.75 * depth) * (k > 4.5 ? 0.22 : 1.0) * (1.0 - 0.45 * uSink);
  gl_PointSize = uPx * (0.7 + 0.6 * h) * (1.0 + 0.7 * f);
  vH = h;
}`;

const FRAG = `
precision mediump float;
uniform vec3 uCol, uHot;
varying float vA, vH;
void main() {
  float r = length(gl_PointCoord - 0.5);
  if (r > 0.5) discard;
  float a = smoothstep(0.5, 0.05, r) * vA;
  gl_FragColor = vec4(mix(uCol, uHot, vH * vH) * a, a);
}`;

type Vec3 = [number, number, number];
interface Look { chaos: number; order: number; sink: number; speed: number; col: Vec3; hot: Vec3 }

const VIOLET: Vec3 = [0.39, 0.31, 1.0]; // FORMIQ signal blue #6450FF (prism ultramarine)
const LOOK: Record<AIState, Look> = {
  idle:      { chaos: 0,    order: 0,   sink: 0, speed: 0.22, col: VIOLET, hot: [0.82, 0.86, 1.0] },
  listening: { chaos: 0,    order: 0,   sink: 0, speed: 0.45, col: VIOLET, hot: [0.9, 0.92, 1.0] },
  thinking:  { chaos: 1,    order: 0,   sink: 0, speed: 1.1,  col: [0.7, 0.74, 1.0], hot: [0.95, 0.96, 1.0] },
  streaming: { chaos: 0.12, order: 1,   sink: 0, speed: 0.3,  col: [0.62, 0.68, 1.0], hot: [1.0, 1.0, 1.0] },
  done:      { chaos: 0,    order: 0.2, sink: 0, speed: 0.3,  col: VIOLET, hot: [0.86, 0.9, 1.0] },
  error:     { chaos: 0.25, order: 0,   sink: 1, speed: 0.08, col: [0.3, 0.32, 0.38], hot: [0.5, 0.52, 0.58] },
};
// Settling rates (1/s): sand settles slower than it agitates; ink sinks slowly.
const RATE = { chaos: 5, order: 2.6, sink: 1.3, speed: 3, col: 3 };

function compile(gl: WebGLRenderingContext) {
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link');
  return p;
}

function particles(n: number) {
  const a = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const dust = Math.random() < 0.1;
    const r = Math.random();
    // Ribbons are densest at their edges (the bright folded rims in the reference).
    const v = dust ? Math.random() : Math.random() < 0.6 ? (r < 0.5 ? 0.5 * Math.pow(r * 2, 3) : 1 - 0.5 * Math.pow((1 - r) * 2, 3)) : Math.random();
    a.set([Math.random(), v, dust ? 5 : Math.floor(Math.random() * 5), Math.random()], i * 4);
  }
  return a;
}

type Amp = number | { get(): number };

export function ParticleOrb({ size, state, amp, onFail }: { size: string; state: AIState; amp: Amp; onFail: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(LOOK[state]);
  const ampRef = useRef(amp);
  const redraw = useRef<() => void>(() => {});
  target.current = LOOK[state];
  ampRef.current = amp;

  // Reduced motion: draw one settled frame whenever the state changes.
  useEffect(() => { redraw.current(); }, [state]);

  useEffect(() => {
    const c = canvas.current!;
    const gl = (c.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true }) ?? null) as WebGLRenderingContext | null;
    if (!gl) { onFail(); return; }
    let prog: WebGLProgram;
    try { prog = compile(gl); } catch { onFail(); return; }

    const still = prefersReducedMotion();
    const px = () => c.clientWidth;
    const count = Math.round(Math.min(12000, Math.max(2500, px() * px() * 0.5)));
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, particles(count), gl.STATIC_DRAW);
    gl.useProgram(prog);
    const loc = gl.getAttribLocation(prog, 'aP');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['uT', 'uChaos', 'uOrder', 'uSink', 'uAmp', 'uSpin', 'uPx', 'uGain', 'uCol', 'uHot'].map((k) => [k, gl.getUniformLocation(prog, k)]));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE); // additive: dense folds glow, like the reference

    const cur = { ...LOOK.idle, col: [...LOOK.idle.col] as Vec3, hot: [...LOOK.idle.hot] as Vec3, spin: 0, t: Math.random() * 100 };
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(1, Math.round(c.clientWidth * dpr));
      if (c.width !== w) { c.width = w; c.height = w; }
      gl.viewport(0, 0, c.width, c.height);
    };

    const draw = () => {
      resize();
      const dpr = c.width / Math.max(1, c.clientWidth);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uT, cur.t);
      gl.uniform1f(U.uChaos, cur.chaos);
      gl.uniform1f(U.uOrder, cur.order);
      gl.uniform1f(U.uSink, cur.sink);
      const a = ampRef.current;
      gl.uniform1f(U.uAmp, still ? 0 : typeof a === 'number' ? a : a.get());
      gl.uniform1f(U.uSpin, cur.spin);
      // Size-aware density: a 44px orb draws fewer, finer particles than a 132px one, so it never blows out.
      const w = c.clientWidth, n = Math.min(count, Math.max(1200, Math.round(w * w * 0.5)));
      gl.uniform1f(U.uPx, Math.max(1, w / 110) * dpr);
      gl.uniform1f(U.uGain, Math.min(0.75, (0.3 * w * w) / n));
      gl.uniform3fv(U.uCol, cur.col);
      gl.uniform3fv(U.uHot, cur.hot);
      gl.drawArrays(gl.POINTS, 0, n);
    };

    const settle = (dt: number) => {
      const T = target.current, e = (r: number) => 1 - Math.exp(-dt * r);
      cur.chaos += (T.chaos - cur.chaos) * e(RATE.chaos);
      cur.order += (T.order - cur.order) * e(RATE.order);
      cur.sink += (T.sink - cur.sink) * e(RATE.sink);
      cur.speed += (T.speed - cur.speed) * e(RATE.speed);
      for (let i = 0; i < 3; i++) { cur.col[i] += (T.col[i] - cur.col[i]) * e(RATE.col); cur.hot[i] += (T.hot[i] - cur.hot[i]) * e(RATE.col); }
      cur.spin += dt * cur.speed;
      cur.t += dt * (0.6 + cur.speed);
    };

    if (still) {
      redraw.current = () => { const T = target.current; Object.assign(cur, { chaos: 0, order: T.order, sink: T.sink, col: [...T.col], hot: [...T.hot] }); draw(); };
      redraw.current();
      const ro = new ResizeObserver(() => redraw.current());
      ro.observe(c);
      return () => { ro.disconnect(); redraw.current = () => {}; };
    }

    // Animate only while on screen (the mobile button's orb is display:none on desktop, and vice versa).
    let raf = 0, last = performance.now(), visible = false;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      settle(dt); draw();
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(c);
    const vis = () => { cancelAnimationFrame(raf); if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    document.addEventListener('visibilitychange', vis);
    const lost = (ev: Event) => { ev.preventDefault(); cancelAnimationFrame(raf); onFail(); };
    c.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      document.removeEventListener('visibilitychange', vis);
      c.removeEventListener('webglcontextlost', lost);
      gl.deleteBuffer(buf); gl.deleteProgram(prog);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvas} className="particle-orb" style={{ width: size, height: size }} aria-hidden />;
}
