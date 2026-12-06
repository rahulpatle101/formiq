// The spatial layer: a procedural, illustrative warehouse in an orthographic isometric view. Built entirely from
// boxes (no model assets). Racks come from scene/layout.ts — the same geometry as the 2D plan and the verify checks.
//
// Art direction (references/): a night "digital twin". Frosted-glass racks with crisp edges on a navy floor, glowing
// amber forklift paths with traffic dashes, and — only for what the assistant mentions — a blue glow rising from the
// base plus sparse white light beams. Blue glow = "the assistant did this"; amber = flow; nothing else is coloured.
//
// Motion (after the reference clip): construction first, then mass. A thin outline draws onto the floor, the rack
// drops in with weight (gravity, a small bounce, a squash on contact, its shadow tightening as it lands) row by row.
// Racks that stay glide to their new spot (critically damped); racks that go lift and shrink away. When the assistant
// points at something, a thin ring and footprint draw around it before the camera settles.
// prefers-reduced-motion → everything appears in its final state, no traffic, no beams growing.
// Loaded lazily so the first paint never waits on three.js.
import { Suspense, memo, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { CameraControls, Grid, createInstances } from '@react-three/drei';
import * as THREE from 'three';
import { BAY, BUILDING, CANT, LANE, RACK_LIMIT, STAGE_D, planLayout, rackKey, type Rack } from './layout';
import type { Line, RackRef, SceneTarget } from '@/state/types';
import { registerSnapshot } from './snapshot';
import { sceneGate } from '@/arrival/gate';

export type View = 'iso' | 'top';
/** showcase: the finished sample, slowly orbiting · plan: empty planning canvas · zones: the building's areas · racks: the scenario. */
export type SceneMode = 'showcase' | 'plan' | 'zones' | 'racks';

const [SteelSet, Steel] = createInstances();
const [LoadSet, Load] = createInstances();

// FORMIQ studio model: matte graphite floor, brushed steel, chalk pallets. Signal blue only where the assistant acted.
export const COLOR = {
  floor: '#1a1a1a',
  grid: '#242424',
  gridSection: '#2f2f2f',
  outline: '#6b717b',
  steel: '#b4b8bf',
  steelUsed: '#b59d7a',
  load: '#d9dade',
  loadUsed: '#d9c9ab',
  edge: '#8c929c',
  edgeUsed: '#a8936f',
  glow: '#4630ff',
  beam: '#e2deff',
  amber: '#9aa0aa',   // forklift paths: neutral steel now, so colour stays reserved for the assistant
  select: '#ffffff',
};

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// World coordinates: building centred on the origin, plan y → world z.
const wx = (x: number) => x - BUILDING.w / 2;
const wz = (y: number) => y - BUILDING.d / 2;

// ── Materials ───────────────────────────────────────────────────────────────────────────────────────────────────────
// Vertical fade on a unit box: bright at the base, gone at the top. Used for the assistant's glow and light beams.
const fadeVert = /* glsl */ `varying float vH; void main() { vH = position.y + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const fadeFrag = /* glsl */ `uniform vec3 uColor; uniform float uOpacity; uniform float uPow; varying float vH;
  void main() { float a = pow(clamp(1.0 - vH, 0.0, 1.0), uPow) * uOpacity; gl_FragColor = vec4(uColor * (1.0 + a), a); }`;
function makeFade(color: string, opacity: number, pow: number) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uPow: { value: pow } },
    vertexShader: fadeVert, fragmentShader: fadeFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

// Glowing path on a flat strip: hot core, soft halo, dashes travelling along it (u runs the strip's length).
const pathVert = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const pathFrag = /* glsl */ `uniform vec3 uColor; uniform float uTime; uniform float uLen; uniform float uOpacity; varying vec2 vUv;
  void main() {
    float d = abs(vUv.y - 0.5) * 2.0;
    float core = smoothstep(0.2, 0.0, d);
    float halo = pow(1.0 - d, 3.0) * 0.32;
    float dash = smoothstep(0.82, 0.9, fract(vUv.x * uLen / 7.0 - uTime * 0.35)) * smoothstep(0.35, 0.0, d);
    float a = (core * 0.75 + halo + dash * 0.9) * uOpacity;
    gl_FragColor = vec4(mix(uColor, vec3(0.91, 0.91, 0.89), dash * 0.5), a);
  }`;

const GLOW = makeFade(COLOR.glow, 0.3, 1.9);
const GLOW_SELECTED = makeFade(COLOR.beam, 0.45, 2.2);
const BEAM = makeFade(COLOR.beam, 0.9, 1.4);

const lineMat = (color: string, opacity: number) => new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
const polyline = (pts: [number, number][], y: number) => new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, y, z)));

const boxEdges = new Map<string, THREE.EdgesGeometry>();
function edgesFor(w: number, h: number, d: number) {
  const k = `${w}|${h}|${d}`;
  let g = boxEdges.get(k);
  if (!g) { g = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)); g.translate(w / 2, h / 2, d / 2); boxEdges.set(k, g); }
  return g;
}
const unitBox = new THREE.BoxGeometry(1, 1, 1);
const footprint = new Map<string, THREE.BufferGeometry>();
function footprintFor(w: number, d: number) {
  const k = `${w}|${d}`;
  let g = footprint.get(k);
  if (!g) {
    g = new THREE.BufferGeometry().setFromPoints([[0, 0], [w, 0], [w, d], [0, d], [0, 0]].map(([x, z]) => new THREE.Vector3(x - w / 2, 0, z - d / 2)));
    footprint.set(k, g);
  }
  return g;
}

/** Where light beams go when the assistant lights a rack type: sparse, like markers, never on every rack. */
const beamSlot = (r: Rack) => (r.kind === 'sel' ? r.index % 10 === 4 : r.kind === 'lane' ? r.index % 4 === 1 : r.index === 0);

// ── Rack ────────────────────────────────────────────────────────────────────────────────────────────────────────────
interface RackProps { r: Rack; delay: number; lit: boolean; selected: boolean; leaving?: boolean; onSelect: (r: RackRef) => void }

const RackModel = memo(function RackModel({ r, delay, lit, selected, leaving, onSelect }: RackProps) {
  const root = useRef<THREE.Group>(null);   // x/z position (glides)
  const body = useRef<THREE.Group>(null);   // y drop + squash
  const outlineObj = useMemo(() => new THREE.Line(footprintFor(r.w + 0.6, r.d + 0.6), lineMat(COLOR.beam, 0)), [r.w, r.d]);
  const outline = useRef(outlineObj.material as THREE.LineBasicMaterial);
  const shadow = useRef<THREE.MeshBasicMaterial>(null);
  const shadowObj = useRef<THREE.Mesh>(null);
  const beam = useRef<THREE.Group>(null);
  const instant = useRef(reduced());
  const m = useRef({ born: performance.now() + delay, y: instant.current ? 0 : 16, vy: 0, squash: 0, landed: instant.current, landedAt: 0, x: wx(r.x), z: wz(r.y), vx: 0, vz: 0, leaveAt: 0, beam: instant.current ? 1 : 0 });
  useEffect(() => () => { (outlineObj.material as THREE.Material).dispose(); }, [outlineObj]);

  useEffect(() => { if (leaving) m.current.leaveAt = performance.now(); }, [leaving]);

  useFrame((_, rawDt) => {
    const s = m.current, o = root.current, b = body.current;
    if (!o || !b) return;
    const dt = Math.min(rawDt, 1 / 30), now = performance.now();
    const tx = wx(r.x), tz = wz(r.y);

    if (instant.current) {
      o.position.set(tx, 0, tz); b.position.y = 0; b.scale.set(1, 1, 1);
      if (outline.current) outline.current.opacity = 0.12;
      if (shadow.current) shadow.current.opacity = 0.4;
      if (beam.current) beam.current.scale.y = 1;
      return;
    }

    // Glide: critically damped spring on x/z (no overshoot), so a moved rack slides from where it is.
    const w = 11;
    s.vx += (-2 * w * s.vx - w * w * (s.x - tx)) * dt; s.x += s.vx * dt;
    s.vz += (-2 * w * s.vz - w * w * (s.z - tz)) * dt; s.z += s.vz * dt;
    o.position.set(s.x, 0, s.z);

    // Leaving: lift and shrink away.
    if (s.leaveAt) {
      const t = Math.min(1, (now - s.leaveAt) / 420);
      b.position.y = t * t * 12;
      const k = Math.max(0.001, 1 - t);
      b.scale.set(k, k, k);
      if (outline.current) outline.current.opacity = 0.5 * (1 - t);
      if (shadow.current) shadow.current.opacity = 0.4 * (1 - t);
      return;
    }

    // The arrival can hold the first drop until its hand-off (sceneGate); later drops are never held.
    const pre = now - Math.max(s.born, sceneGate.holdUntil + delay); // ms relative to the drop starting
    // Construction outline draws first (from 260 ms before the drop), shrinking onto the footprint.
    if (outline.current) {
      const t = THREE.MathUtils.clamp((pre + 260) / 260, 0, 1);
      const settle = s.landed ? Math.min(1, (now - s.landedAt) / 600) : 0;
      outline.current.opacity = t * 0.8 * (1 - settle) + 0.12 * settle;
      const sc = 1 + (1 - t) * 0.35;
      outlineObj.scale.set(sc, 1, sc);
    }
    // Instanced parts ignore `visible`, so a waiting rack also collapses to nothing (the drop sets its scale each frame).
    if (pre < 0) { b.visible = false; b.scale.setScalar(0.0001); return; }
    b.visible = true;

    // Drop with weight: gravity, a small bounce, squash on contact.
    if (!s.landed) {
      s.vy -= 190 * dt; s.y += s.vy * dt;
      if (s.y <= 0) {
        s.y = 0;
        const impact = Math.abs(s.vy);
        s.squash = Math.max(s.squash, Math.min(0.1, impact / 520));
        if (impact > 9) s.vy = impact * 0.26; else { s.vy = 0; s.landed = true; s.landedAt = now; }
      }
    }
    s.squash *= Math.exp(-dt * 13);
    b.position.y = s.y;
    b.scale.set(1 + s.squash * 0.45, 1 - s.squash, 1 + s.squash * 0.45);

    // Shadow tightens and darkens as the rack nears the floor.
    const near = 1 - Math.min(1, s.y / 16);
    if (shadow.current && shadowObj.current) {
      shadow.current.opacity = 0.42 * near * near;
      const sc = 1 + (1 - near) * 0.7;
      shadowObj.current.scale.set(sc, 1, sc);
    }
    // Beam grows up after landing.
    if (beam.current) {
      s.beam += ((s.landed ? 1 : 0) - s.beam) * (1 - Math.exp(-dt * 5));
      beam.current.scale.y = Math.max(0.001, s.beam);
    }
  });

  const used = r.used;
  const steel = used ? COLOR.steelUsed : COLOR.steel;
  const load = used ? COLOR.loadUsed : COLOR.load;
  const parts: { p: [number, number, number]; s: [number, number, number]; c: string; load?: boolean }[] = [];

  if (r.kind === 'sel') {
    for (const [x, z] of [[0, 0], [r.w, 0], [0, r.d], [r.w, r.d]]) parts.push({ p: [x, r.h / 2, z], s: [0.24, r.h, 0.24], c: steel });
    for (const lv of BAY.levels.slice(1)) for (const z of [0, r.d]) parts.push({ p: [r.w / 2, lv, z], s: [r.w, 0.32, 0.14], c: steel });
    for (const lv of BAY.levels) for (const i of [0, 1]) parts.push({ p: [1.95 + i * 4.1, lv + 0.25 + 2.1, r.d / 2], s: [3.4, 4.2, 3.2], c: load, load: true });
  } else if (r.kind === 'lane') {
    for (let k = 0; k <= 4; k++) for (const x of [0, r.w]) parts.push({ p: [x, r.h / 2, (k * r.d) / 4], s: [0.24, r.h, 0.24], c: steel });
    for (const lv of LANE.levels.slice(1)) for (const x of [0.15, r.w - 0.15]) parts.push({ p: [x, lv, r.d / 2], s: [0.26, 0.2, r.d], c: steel });
    for (const lv of LANE.levels) for (let k = 0; k < LANE.deep; k++) parts.push({ p: [r.w / 2, lv + 0.25 + 1.6, 0.4 + k * 4.15 + 1.7], s: [3.4, 3.2, 3.4], c: load, load: true });
    parts.push({ p: [r.w / 2, r.h, r.d / 2], s: [r.w, 0.26, 0.26], c: steel });
  } else {
    parts.push({ p: [r.w / 2, CANT.h / 2, r.d / 2], s: [0.5, CANT.h, r.d * 0.9], c: steel });
    for (const lv of [3, 6.5, 10]) parts.push({ p: [r.w / 2 + 1.2, lv, r.d / 2], s: [2.6, 0.3, r.d * 0.9], c: steel });
  }

  const edgeColor = selected ? COLOR.select : lit ? '#a99fff' : used ? COLOR.edgeUsed : COLOR.edge;
  const edgeOpacity = selected ? 1 : lit ? 0.95 : 0.5;
  const showBeam = selected || (lit && beamSlot(r));

  return (
    <group ref={root} position={[wx(r.x), 0, wz(r.y)]}>
      {/* Floor layer (not affected by the drop): construction outline + contact shadow + assistant glow pool */}
      <primitive object={outlineObj} position={[r.w / 2, 0.04, r.d / 2]} />
      <mesh ref={shadowObj} rotation-x={-Math.PI / 2} position={[r.w / 2, 0.02, r.d / 2]}>
        <planeGeometry args={[r.w + 1.2, r.d + 1.2]} />
        <meshBasicMaterial ref={shadow} color="#000" transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={body} visible={instant.current}
        onClick={(e) => { e.stopPropagation(); if (!leaving) onSelect({ kind: r.kind, index: r.index }); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = ''; }}>
        {parts.map((pt, i) => (pt.load
          ? <Load key={i} position={pt.p} scale={pt.s} color={pt.c} />
          : <Steel key={i} position={pt.p} scale={pt.s} color={pt.c} />))}
        <lineSegments geometry={edgesFor(r.w, r.h, r.d)} renderOrder={2}>
          <lineBasicMaterial color={edgeColor} transparent opacity={edgeOpacity} depthWrite={false} />
        </lineSegments>
        {(lit || selected) && (
          <mesh geometry={unitBox} material={selected ? GLOW_SELECTED : GLOW} position={[r.w / 2, r.h * 0.3, r.d / 2]} scale={[r.w + 0.4, r.h * 0.6, r.d + 0.4]} renderOrder={3} />
        )}
      </group>
      {showBeam && (
        <group ref={beam} position={[r.w / 2, r.h, r.d / 2]} scale={[1, instant.current ? 1 : 0.001, 1]}>
          <mesh geometry={unitBox} material={BEAM} scale={[0.16, 34, 0.16]} position={[0, 17, 0]} renderOrder={4} />
        </group>
      )}
    </group>
  );
});

// ── Building ────────────────────────────────────────────────────────────────────────────────────────────────────────
function useStripes() {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 4; c.height = 1;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#c9ccd2'; ctx.fillRect(0, 0, 1, 1);
    const t = new THREE.CanvasTexture(c);
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }, []);
}

function Building() {
  const stripes = useStripes();
  stripes.repeat.set(BUILDING.w / 1.2, 1);
  const W = BUILDING.w, D = BUILDING.d;
  const outline = useMemo(() => new THREE.Line(polyline([[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2], [-W / 2, -D / 2]], 2.4), lineMat(COLOR.outline, 0.7)), [W, D]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} onClick={(e) => e.stopPropagation()}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial color={COLOR.floor} roughness={1} />
      </mesh>
      <Grid args={[W, D]} position={[0, 0.005, 0]} cellSize={5} sectionSize={25} cellColor={COLOR.grid} sectionColor={COLOR.gridSection} cellThickness={0.6} sectionThickness={0.9} fadeDistance={1000} />
      {/* Staging strip: a fine rod texture, like the charts */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, wz(RACK_LIMIT + STAGE_D / 2)]}>
        <planeGeometry args={[W, STAGE_D]} />
        <meshBasicMaterial map={stripes} transparent opacity={0.1} depthWrite={false} />
      </mesh>
      {/* Glass walls: a faint skin and a lit top edge */}
      {[[0, -D / 2, W, 0.3], [0, D / 2, W, 0.3], [-W / 2, 0, 0.3, D], [W / 2, 0, 0.3, D]].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 1.2, z]}><boxGeometry args={[w, 2.4, d]} /><meshBasicMaterial color={COLOR.outline} transparent opacity={0.08} depthWrite={false} /></mesh>
      ))}
      <primitive object={outline} />
      {[26, 42, 58, 74].map((x) => (
        <mesh key={x} position={[wx(x + 5), 0.06, D / 2 + 0.4]}><boxGeometry args={[10, 0.12, 0.6]} /><meshBasicMaterial color="#c9ccd2" /></mesh>
      ))}
      <group position={[wx(0), 0, wz(RACK_LIMIT + 6)]}>
        <mesh position={[8, 4.5, 7]}><boxGeometry args={[16, 9, 14]} /><meshStandardMaterial color="#242424" transparent opacity={0.7} depthWrite={false} /></mesh>
        <lineSegments geometry={edgesFor(16, 9, 14)}><lineBasicMaterial color={COLOR.edge} transparent opacity={0.55} /></lineSegments>
      </group>
    </group>
  );
}

/** Amber forklift paths: each aisle, a west spine, the staging run and spurs to the dock doors. */
function Paths({ aisles }: { aisles: { y: number; h: number }[] }) {
  const mats = useRef<THREE.ShaderMaterial[]>([]);
  const still = useRef(reduced());
  const segs = useMemo(() => {
    const s: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const runY = RACK_LIMIT + 4;
    for (const a of aisles) s.push({ x1: 3, y1: a.y + a.h / 2, x2: 96, y2: a.y + a.h / 2 });
    const top = aisles.length ? aisles[0].y + aisles[0].h / 2 : runY;
    s.push({ x1: 3, y1: top, x2: 3, y2: runY });
    s.push({ x1: 3, y1: runY, x2: 86, y2: runY });
    for (const x of [31, 47, 63, 79]) s.push({ x1: x, y1: runY, x2: x, y2: BUILDING.d - 0.5 });
    return s;
  }, [aisles]);

  mats.current.length = segs.length;
  useFrame(({ clock }) => { if (!still.current) for (const m of mats.current) if (m) m.uniforms.uTime.value = clock.elapsedTime; });

  return (
    <group>
      {segs.map((g, i) => {
        const len = Math.hypot(g.x2 - g.x1, g.y2 - g.y1);
        const ang = Math.atan2(g.y2 - g.y1, g.x2 - g.x1);
        return (
          <mesh key={`${g.x1}-${g.y1}-${g.x2}-${g.y2}`} position={[wx((g.x1 + g.x2) / 2), 0.03 + i * 0.001, wz((g.y1 + g.y2) / 2)]} rotation={[-Math.PI / 2, 0, -ang]} renderOrder={1}>
            <planeGeometry args={[len + 2.4, 2.6]} />
            <shaderMaterial ref={(m) => { if (m) mats.current[i] = m; }} vertexShader={pathVert} fragmentShader={pathFrag} transparent depthWrite={false} blending={THREE.AdditiveBlending}
              uniforms={{ uColor: { value: new THREE.Color(COLOR.amber) }, uTime: { value: i * 0.7 }, uLen: { value: len }, uOpacity: { value: 0.45 } }} />
          </mesh>
        );
      })}
    </group>
  );
}

// ── Camera ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const ISO = { azimuth: Math.PI / 4, polar: 0.98 };
const TOP = { azimuth: 0, polar: 0.0001 };

function boxFor(target: SceneTarget, racks: Rack[]) {
  const pick = (f: (r: Rack) => boolean) => racks.filter(f);
  const set = target === 'selective' ? pick((r) => r.kind === 'sel') : target === 'density' ? pick((r) => r.kind === 'lane') : target === 'both' ? pick((r) => r.kind !== 'cant') : [];
  if (target === 'staging') return new THREE.Box3(new THREE.Vector3(wx(0), 0, wz(RACK_LIMIT)), new THREE.Vector3(wx(BUILDING.w), 8, wz(BUILDING.d)));
  if (!set.length) return new THREE.Box3(new THREE.Vector3(-BUILDING.w / 2 - 4, 0, -BUILDING.d / 2 - 4), new THREE.Vector3(BUILDING.w / 2 + 4, 16, BUILDING.d / 2 + 8));
  const b = new THREE.Box3();
  for (const r of set) b.union(new THREE.Box3(new THREE.Vector3(wx(r.x), 0, wz(r.y)), new THREE.Vector3(wx(r.x + r.w), r.h, wz(r.y + r.d))));
  return b.expandByScalar(4);
}

function CameraRig({ view, focus, racks, resetToken, mode }: { view: View; focus: { target: SceneTarget; token: number } | null; racks: Rack[]; resetToken: number; mode: SceneMode }) {
  const ref = useRef<React.ComponentRef<typeof CameraControls>>(null);
  const { size } = useThree();
  const first = useRef(true);
  const handled = useRef(false); // the customer took the camera: stop the showcase orbit

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const take = () => { handled.current = true; };
    c.addEventListener('controlstart', take);
    return () => c.removeEventListener('controlstart', take);
  }, []);

  // Showcase: a slow architectural orbit until the customer touches the model.
  useFrame((_, dt) => {
    if (mode === 'showcase' && !handled.current && ref.current && !reduced() && performance.now() > sceneGate.holdUntil) ref.current.rotate(Math.min(dt, 0.05) * 0.045, 0, true);
  });
  const [target, setTarget] = useState<SceneTarget>('overview');

  useEffect(() => { if (focus) setTarget(focus.target); }, [focus]);
  useEffect(() => { setTarget('overview'); }, [resetToken]);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const reveal = first.current && mode === 'showcase' && !reduced() && !sceneGate.skipCameraReveal;
    const animate = (!first.current || reveal) && !reduced();
    first.current = false;
    const box = boxFor(target, racks);
    const center = box.getCenter(new THREE.Vector3());
    const a = view === 'top' ? TOP : ISO;
    // Project the box into the target view to find the zoom that frames it.
    const dir = new THREE.Vector3().setFromSphericalCoords(1, a.polar, a.azimuth);
    const cam = new THREE.Object3D();
    cam.position.copy(center).addScaledVector(dir, 300);
    cam.up.set(0, 1, 0);
    cam.lookAt(center);
    cam.updateMatrixWorld();
    const inv = cam.matrixWorld.clone().invert();
    // Frame inside the area the stage overlays leave free (caption and camera controls on top, legend below).
    const pad = size.width > 700 ? { l: 28, r: 28, t: 64, b: 56 } : { l: 10, r: 10, t: 52, b: 20 };
    const fit = (bx: THREE.Box3) => {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const x of [bx.min.x, bx.max.x]) for (const y of [bx.min.y, bx.max.y]) for (const z of [bx.min.z, bx.max.z]) {
        const p = new THREE.Vector3(x, y, z).applyMatrix4(inv);
        minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
      }
      return Math.min((size.width - pad.l - pad.r) / (maxX - minX), (size.height - pad.t - pad.b) / (maxY - minY)) * 0.94;
    };
    // Focusing on part of the plan moves closer, but never so close that the building drops out of view.
    const zoom = Math.min(fit(box), fit(boxFor('overview', racks)) * 1.3);
    // Cinematic reveal on arrival: start high and wide, then settle slowly into the model's view.
    if (reveal) {
      const high = new THREE.Vector3().setFromSphericalCoords(300, 0.32, a.azimuth - 0.7).add(center);
      c.setLookAt(high.x, high.y, high.z, center.x, center.y, center.z, false);
      c.zoomTo(zoom * 0.62, false);
      c.smoothTime = 1.15;
      window.setTimeout(() => { if (ref.current) ref.current.smoothTime = 0.35; }, 2800);
    }
    c.setLookAt(cam.position.x, cam.position.y, cam.position.z, center.x, center.y, center.z, animate);
    c.zoomTo(zoom, animate);
    c.setFocalOffset(-(pad.l - pad.r) / 2 / zoom, (pad.t - pad.b) / 2 / zoom, 0, animate);
  }, [target, view, racks, size.width, size.height, resetToken, mode]);

  return <CameraControls ref={ref} makeDefault minPolarAngle={0} maxPolarAngle={1.25} smoothTime={0.35} minZoom={2} maxZoom={60} dollyToCursor />;
}

/** Construction lines around whatever the assistant points at: a ring closes in, then the footprint draws. */
function FocusMarker({ focus, racks }: { focus: { target: SceneTarget; token: number } | null; racks: Rack[] }) {
  const ring = useRef<THREE.Mesh>(null);
  const ringMat = useRef<THREE.MeshBasicMaterial>(null);
  const rectMat = useRef<THREE.LineBasicMaterial | null>(null);
  const start = useRef(0);
  const geo = useMemo(() => {
    if (!focus || focus.target === 'overview') return null;
    const b = boxFor(focus.target, racks);
    const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    const rect = new THREE.Line(polyline([[b.min.x, b.min.z], [b.max.x, b.min.z], [b.max.x, b.max.z], [b.min.x, b.max.z], [b.min.x, b.min.z]], 0.08), lineMat(COLOR.beam, 0));
    rect.renderOrder = 5;
    return { c, r: Math.max(s.x, s.z) * 0.62, rect };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus?.token]);

  useEffect(() => { start.current = performance.now(); rectMat.current = (geo?.rect.material as THREE.LineBasicMaterial) ?? null; }, [geo]);

  useFrame(() => {
    if (!geo || !ring.current || !ringMat.current || !rectMat.current) return;
    const t = (performance.now() - start.current) / 1000;
    if (reduced()) { ringMat.current.opacity = 0; rectMat.current.opacity = t < 2.4 ? 0.6 : 0; return; }
    const close = Math.min(1, t / 0.55), e = 1 - Math.pow(1 - close, 3);
    const fade = t < 1.8 ? 1 : Math.max(0, 1 - (t - 1.8) / 0.8);
    ring.current.scale.setScalar(1.45 - 0.45 * e);
    ringMat.current.opacity = 0.75 * e * fade;
    rectMat.current.opacity = 0.7 * THREE.MathUtils.clamp((t - 0.25) / 0.3, 0, 1) * fade;
  });

  if (!geo) return null;
  return (
    <group key={focus!.token}>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[geo.c.x, 0.07, geo.c.z]} renderOrder={5}>
        <ringGeometry args={[geo.r, geo.r + 0.22, 128]} />
        <meshBasicMaterial ref={ringMat} color={COLOR.beam} transparent opacity={0} depthWrite={false} />
      </mesh>
      <primitive object={geo.rect} />
    </group>
  );
}

/** The building's areas, drawn as faint plates with dashed edges: what the customer's space is made of. */
const ZONES = [
  { id: 'storage', x: 1, y: 1, w: BUILDING.w - 2, d: RACK_LIMIT - 2 },
  { id: 'staging', x: 18, y: RACK_LIMIT + 1, w: BUILDING.w - 19, d: STAGE_D - 2 },
  { id: 'office', x: 1, y: RACK_LIMIT + 1, w: 16, d: STAGE_D - 2 },
] as const;

function Zones({ show }: { show: boolean }) {
  const mats = useRef<(THREE.MeshBasicMaterial | THREE.LineDashedMaterial)[]>([]);
  const k = useRef(0);
  const lines = useMemo(() => ZONES.map((z) => {
    const l = new THREE.Line(polyline([[wx(z.x), wz(z.y)], [wx(z.x + z.w), wz(z.y)], [wx(z.x + z.w), wz(z.y + z.d)], [wx(z.x), wz(z.y + z.d)], [wx(z.x), wz(z.y)]], 0.09),
      new THREE.LineDashedMaterial({ color: COLOR.beam, dashSize: 1.4, gapSize: 0.9, transparent: true, opacity: 0, depthWrite: false }));
    l.computeLineDistances();
    return l;
  }), []);
  useFrame((_, dt) => {
    k.current = reduced() ? (show ? 1 : 0) : THREE.MathUtils.damp(k.current, show ? 1 : 0, 5, dt);
    mats.current.forEach((m, i) => { if (m) m.opacity = (i % 2 ? 0.75 : 0.05) * k.current; });
    lines.forEach((l, i) => { (l.material as THREE.LineDashedMaterial).opacity = 0.7 * k.current; l.visible = k.current > 0.01; mats.current[i * 2] && (mats.current[i * 2].visible = k.current > 0.01); });
  });
  return (
    <group>
      {ZONES.map((z, i) => (
        <mesh key={z.id} rotation-x={-Math.PI / 2} position={[wx(z.x + z.w / 2), 0.05, wz(z.y + z.d / 2)]} renderOrder={2}>
          <planeGeometry args={[z.w, z.d]} />
          <meshBasicMaterial ref={(m) => { if (m) mats.current[i * 2] = m; }} color={COLOR.beam} transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {lines.map((l, i) => <primitive key={i} object={l} />)}
    </group>
  );
}

// ── Screen-space labels ─────────────────────────────────────────────────────────────────────────────────────────────
// Labels and the rack callout are ordinary DOM in the page's own React tree, positioned each frame from projected 3D
// anchors. (drei's <Html> mounts a separate React root per label, which races with React 19 on unmount.)
type Anchors = Map<string, { el: HTMLElement; pos: THREE.Vector3; flip?: boolean }>;

function Projector({ anchors }: { anchors: Anchors }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    // The renderer refreshes the camera matrices only when it draws, after this runs. Refresh them here so labels use
    // this frame's camera, not last frame's (that one-frame lag made labels wobble while the model rotated).
    camera.updateMatrixWorld();
    for (const { el, pos, flip } of anchors.values()) {
      v.copy(pos).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width, y = (-v.y * 0.5 + 0.5) * size.height;
      const left = flip && x > size.width - 260;
      // Keep the callout (about 200px tall, centred on its anchor) inside the stage.
      const yy = flip ? Math.min(Math.max(y, 112), size.height - 112) : y;
      // Sub-pixel positions: whole-pixel rounding made labels step 1px at a time against the smoothly moving model.
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${yy.toFixed(2)}px, 0)`;
      el.dataset.side = left ? 'left' : 'right';
      el.style.visibility = v.z > 1 ? 'hidden' : 'visible';
    }
  });
  return null;
}

function useAnchor(anchors: Anchors, id: string, pos: [number, number, number], flip = false) {
  const [x, y, z] = pos;
  return (el: HTMLElement | null) => {
    if (el) anchors.set(id, { el, pos: new THREE.Vector3(x, y, z), flip });
    else anchors.delete(id);
  };
}

function Label({ anchors, id, pos, aisle, children }: { anchors: Anchors; id: string; pos: [number, number, number]; aisle?: boolean; children: React.ReactNode }) {
  const ref = useAnchor(anchors, id, pos);
  return <span ref={ref} className={`scene-anchor scene-label${aisle ? ' is-aisle' : ''}`} aria-hidden><span>{children}</span></span>;
}

/** Aspect (w/h) of the 3D picture box on brief sheet 01 (.sh-plate). */
const SNAPSHOT_ASPECT = 1.3;

/**
 * Lets the project brief take a still of the 3D view (see snapshot.ts). The workspace camera is framed around the
 * on-screen panels and may be zoomed or orbited, so the still uses its own camera: the standard 3D angle, the whole
 * building centred and fitted to the sheet's picture box, then cropped to that box. The live view is untouched.
 */
function Snapshotter() {
  const { gl, scene, camera, size } = useThree();
  useEffect(() => {
    registerSnapshot(() => {
      const box = boxFor('overview', []);
      const center = box.getCenter(new THREE.Vector3());
      const cam = camera.clone() as THREE.OrthographicCamera;
      cam.position.copy(center).addScaledVector(new THREE.Vector3().setFromSphericalCoords(1, ISO.polar, ISO.azimuth), 300);
      cam.up.set(0, 1, 0);
      cam.lookAt(center);
      cam.updateMatrixWorld();
      const inv = cam.matrixWorld.clone().invert();
      let w = 0, h = 0;
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
        const p = new THREE.Vector3(x, y, z).sub(center).applyMatrix4(new THREE.Matrix4().extractRotation(inv));
        w = Math.max(w, Math.abs(p.x) * 2); h = Math.max(h, Math.abs(p.y) * 2);
      }
      // The crop: the largest box of the sheet's aspect that fits the canvas, centred.
      const cw = Math.min(size.width, size.height * SNAPSHOT_ASPECT), ch = cw / SNAPSHOT_ASPECT;
      cam.zoom = Math.min(cw / w, ch / h) * 0.94;
      cam.updateProjectionMatrix();
      gl.render(scene, cam);
      const src = gl.domElement, k = src.width / size.width;
      const out = document.createElement('canvas');
      out.width = Math.round(cw * k); out.height = Math.round(ch * k);
      out.getContext('2d')?.drawImage(src, (src.width - out.width) / 2, (src.height - out.height) / 2, out.width, out.height, 0, 0, out.width, out.height);
      gl.render(scene, camera);
      return out.toDataURL('image/png');
    });
    return () => registerSnapshot(null);
  }, [gl, scene, camera, size.width, size.height]);
  return null;
}

// ── Scene ───────────────────────────────────────────────────────────────────────────────────────────────────────────
export interface SceneProps {
  lines: Record<string, Line>;
  highlight: string[];
  selected: RackRef | null;
  onSelect: (r: RackRef | null) => void;
  focus: { target: SceneTarget; token: number } | null;
  view: View;
  resetToken: number;
  renderCallout: (r: Rack) => React.ReactNode;
  mode?: SceneMode;
}

/** Drop order: row by row (north → south), a light west → east ripple inside each row. */
function dropDelays(racks: Rack[], fresh: Set<string>) {
  const rows = [...new Set(racks.filter((r) => fresh.has(r.key)).map((r) => Math.round(r.y)))].sort((a, b) => a - b);
  const d = new Map<string, number>();
  for (const r of racks) if (fresh.has(r.key)) d.set(r.key, 120 + rows.indexOf(Math.round(r.y)) * 110 + (r.x / BUILDING.w) * 160);
  return d;
}

export default function WarehouseScene({ lines, highlight, selected, onSelect, focus, view, resetToken, renderCallout, mode = 'racks' }: SceneProps) {
  const plan = useMemo(() => planLayout(lines), [lines]);
  const sel = selected ? plan.racks.find((r) => rackKey(r) === rackKey(selected)) : undefined;
  const limit = 4000;

  // Which racks are new this render (they drop in) and which just left (they lift away).
  const prev = useRef<Rack[]>([]);
  const [leaving, setLeaving] = useState<Rack[]>([]);
  const delays = useMemo(() => {
    const had = new Set(prev.current.map((r) => r.key));
    return dropDelays(plan.racks, new Set(plan.racks.filter((r) => !had.has(r.key)).map((r) => r.key)));
  }, [plan.racks]);
  useEffect(() => {
    const keys = new Set(plan.racks.map((r) => r.key));
    const gone = reduced() ? [] : prev.current.filter((r) => !keys.has(r.key));
    prev.current = plan.racks;
    setLeaving((l) => [...l.filter((r) => !keys.has(r.key)), ...gone]);
    if (gone.length) window.setTimeout(() => setLeaving((l) => l.filter((r) => !gone.includes(r))), 520);
  }, [plan.racks]);

  const anchors = useMemo<Anchors>(() => new Map(), []);
  const W = BUILDING.w, D = BUILDING.d;
  const calloutRef = useAnchor(anchors, 'callout', sel ? [wx(sel.x + sel.w / 2), sel.h + 1, wz(sel.y + sel.d / 2)] : [0, 0, 0], true);

  return (
    <div className="scene-wrap">
      <Canvas orthographic dpr={[1, 2]} camera={{ position: [150, 150, 150], zoom: 5, near: -1000, far: 3000 }} onPointerMissed={() => onSelect(null)}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }} className="scene-canvas">
        <hemisphereLight args={['#f2f3f5', '#0b0c0e', 0.8]} />
        <directionalLight position={[-60, 120, -40]} intensity={1.45} color="#ffffff" />
        <directionalLight position={[80, 60, 90]} intensity={0.25} color="#dfe3ea" />
        <Suspense fallback={null}>
          <Building />
          {(mode === 'racks' || mode === 'showcase') && <Paths aisles={plan.aisles} />}
          <SteelSet limit={limit} range={limit}>
            <boxGeometry />
            <meshStandardMaterial roughness={0.42} metalness={0.55} />
            <LoadSet limit={limit} range={limit}>
              <boxGeometry />
              <meshStandardMaterial roughness={0.9} metalness={0} transparent opacity={0.42} depthWrite={false} />
              {plan.racks.map((r) => (
                <RackModel key={r.key} r={r} delay={delays.get(r.key) ?? 0} lit={highlight.includes(r.itemId)} selected={!!sel && rackKey(sel) === r.key} onSelect={onSelect} />
              ))}
              {leaving.map((r) => <RackModel key={`out-${r.key}`} r={r} delay={0} lit={false} selected={false} leaving onSelect={onSelect} />)}
            </LoadSet>
          </SteelSet>
          <Zones show={mode === 'zones'} />
          <FocusMarker focus={focus} racks={plan.racks} />
        </Suspense>
        <CameraRig view={view} focus={focus} racks={plan.racks} resetToken={resetToken} mode={mode} />
        <Projector anchors={anchors} />
        <Snapshotter />
      </Canvas>
      <div className="scene-overlay">
        <Label anchors={anchors} id="office" pos={[wx(8), 10, wz(RACK_LIMIT + 13)]}>Office</Label>
        <Label anchors={anchors} id="staging" pos={[wx(58), 0.5, wz(RACK_LIMIT + 12)]}>Loading &amp; staging</Label>
        {/* Floor-level labels only from above: in 3D they would show through the racks */}
        {(view === 'top' || mode === 'zones') && <Label anchors={anchors} id="docks" pos={[wx(52), 0.5, D / 2 + 9]}>Dock doors</Label>}
        {mode === 'zones' && <Label anchors={anchors} id="storage" pos={[0, 0.5, wz(RACK_LIMIT / 2)]}>Storage area</Label>}
        {view === 'top' && plan.aisles.slice(0, 4).map((a) => (
          <Label key={`aisle-${a.y}`} anchors={anchors} id={`aisle-${a.y}`} pos={[wx(W * 0.52), 0.3, wz(a.y + a.h / 2) - 2.2]} aisle>Forklift aisle</Label>
        ))}
        {sel && <div key={sel.key} ref={calloutRef} className="scene-anchor scene-callout-anchor">{renderCallout(sel)}</div>}
      </div>
    </div>
  );
}
