// The real illustrative layout (planLayout of the Standard preset), rendered in three material treatments so the
// directions can be compared on the same geometry. Static (frameloop="demand"): no cost while idle.
import { useLayoutEffect, useMemo } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';
import { planLayout, BUILDING, STAGE_D } from '@/scene/layout';
import { presetLines } from '@/state/scenarios';

const IQ = '#B4A4F4';

interface Look {
  floor: string; floorRough: number; plinth: boolean; rack: string; rackMetal: number; rackRough: number; edge: string; edgeOpacity: number;
  solid: boolean; hemi: [string, string, number]; key: [string, number]; shadows: boolean; bg: string;
  hot?: string; hotFill?: string; rods?: boolean; dots?: boolean;
}
const LOOK: Record<string, Look> = {
  // Studio: matte graphite floor, brushed-steel frames, soft key light, real shadows.
  A: { floor: '#1d1f23', floorRough: 0.96, plinth: false, rack: '#8d939c', rackMetal: 0.55, rackRough: 0.42, edge: '#d6d8dc', edgeOpacity: 0.35,
       solid: true, hemi: ['#e9e8e3', '#101113', 0.75], key: ['#ffffff', 1.6], shadows: true, bg: '#101113' },
  // Maquette: a chalk-white architectural scale model on a plinth, warm raking light.
  B: { floor: '#d9d7d0', floorRough: 1, plinth: true, rack: '#efede8', rackMetal: 0, rackRough: 1, edge: '#9a978e', edgeOpacity: 0.5,
       solid: true, hemi: ['#fff6ea', '#2a2622', 0.7], key: ['#fff1de', 1.9], shadows: true, bg: '#101113' },
  // Wireframe: structure only — steel edges on carbon, a dot lattice for the floor.
  C: { floor: '#101113', floorRough: 1, plinth: false, rack: '#000000', rackMetal: 0, rackRough: 1, edge: '#7b818b', edgeOpacity: 0.9,
       solid: false, hemi: ['#ffffff', '#000000', 0.4], key: ['#ffffff', 0.5], shadows: false, bg: '#101113' },
  // Round 2 — D: A's studio graphite, the assistant's run marked in safety amber.
  D: { floor: '#1b1c1f', floorRough: 0.95, plinth: false, rack: '#7f858e', rackMetal: 0.6, rackRough: 0.4, edge: '#d9dbde', edgeOpacity: 0.3,
       solid: true, hemi: ['#e9e8e3', '#0d0e10', 0.7], key: ['#fff8ee', 1.7], shadows: true, bg: '#0e0f11', hot: '#F2A93B', hotFill: '#8a6a3c' },
  // E: brushed steel faces textured with vertical rods (the rod reference), signal-blue run.
  E: { floor: '#16171a', floorRough: 1, plinth: false, rack: '#c9ccd1', rackMetal: 0.35, rackRough: 0.55, edge: '#ffffff', edgeOpacity: 0.12,
       solid: true, hemi: ['#f2f3f5', '#0a0b0c', 0.85], key: ['#ffffff', 1.5], shadows: true, bg: '#0e0f11', hot: '#5B7CFF', hotFill: '#5B7CFF', rods: true },
  // F: C's structure-only wireframe on a dot lattice, lavender run.
  F: { floor: '#101113', floorRough: 1, plinth: false, rack: '#000000', rackMetal: 0, rackRough: 1, edge: '#8a909a', edgeOpacity: 0.85,
       solid: false, hemi: ['#ffffff', '#000000', 0.4], key: ['#ffffff', 0.5], shadows: false, bg: '#101113', dots: true },
};

/** Vertical rods: a 1px-on/1px-off stripe with a top-lit falloff, repeated across each face. */
function rodTexture() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#3a3d42'; g.fillRect(0, 0, 8, 64);
  const grad = g.createLinearGradient(0, 0, 0, 64); grad.addColorStop(0, '#ffffff'); grad.addColorStop(1, '#8d9199');
  g.fillStyle = grad; g.fillRect(1, 0, 4, 64);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function Frame({ zoomK }: { zoomK: number }) {
  const { camera, size, invalidate } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.OrthographicCamera;
    cam.position.set(BUILDING.w / 2 + 110, 105, BUILDING.d / 2 + 110);
    cam.lookAt(BUILDING.w / 2, 0, BUILDING.d / 2 - 4);
    cam.zoom = (Math.min(size.width, size.height * 1.6) / 158) * zoomK;
    cam.updateProjectionMatrix();
    invalidate();
  }, [camera, size, zoomK, invalidate]);
  return null;
}

function Dots() {
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (let x = 0; x <= BUILDING.w; x += 5) for (let z = 0; z <= BUILDING.d; z += 5) pts.push(x, 0, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#555A63" size={1.6} sizeAttenuation={false} /></points>;
}

function Scene({ d }: { d: string }) {
  const L = LOOK[d];
  const rodMap = useMemo(() => { if (!L.rods) return null; const t = rodTexture(); t.repeat.set(5, 1); return t; }, [L.rods]);
  const racks = useMemo(() => planLayout(presetLines('selective', 'new')).racks, []);
  const W = BUILDING.w, D = BUILDING.d;
  return (
    <>
      <hemisphereLight args={L.hemi} />
      <directionalLight position={[-50, 120, 30]} intensity={L.key[1]} color={L.key[0]} castShadow={L.shadows}
        shadow-mapSize={[1024, 1024]} shadow-camera-left={-90} shadow-camera-right={90} shadow-camera-top={90} shadow-camera-bottom={-90} shadow-bias={-0.0005} />
      {/* Floor / plinth */}
      {L.plinth ? (
        <mesh position={[W / 2, -2, D / 2]} receiveShadow>
          <boxGeometry args={[W + 6, 4, D + 6]} />
          <meshStandardMaterial color={L.floor} roughness={1} />
        </mesh>
      ) : d === 'C' || L.dots ? <Dots /> : (
        <mesh rotation-x={-Math.PI / 2} position={[W / 2, 0, D / 2]} receiveShadow>
          <planeGeometry args={[W, D]} />
          <meshStandardMaterial color={L.floor} roughness={L.floorRough} />
        </mesh>
      )}
      {/* Building boundary + staging line */}
      <lineSegments position={[W / 2, 0.05, D / 2]}>
        <edgesGeometry args={[new THREE.BoxGeometry(W, 0.01, D)]} />
        <lineBasicMaterial color={d === 'B' ? '#8a877f' : '#555A63'} />
      </lineSegments>
      <mesh position={[W / 2, 0.06, D - STAGE_D]}><boxGeometry args={[W, 0.02, 0.25]} /><meshBasicMaterial color={d === 'B' ? '#a5a299' : '#3a3d43'} /></mesh>
      {/* Racks: the first run is the assistant's highlight — lavender only where intelligence acted. */}
      {racks.map((r) => {
        const hot = r.kind === 'sel' && r.index < 10;
        return (
          <mesh key={r.key} position={[r.x + r.w / 2, r.h / 2, r.y + r.d / 2]} castShadow={L.shadows} receiveShadow={L.shadows}>
            <boxGeometry args={[r.w - 0.5, r.h, r.d - 0.3]} />
            {L.solid
              ? <meshStandardMaterial color={hot && d !== 'B' ? (L.hotFill ?? '#9b93c4') : r.used ? '#8a7f6e' : L.rack} metalness={L.rackMetal} roughness={L.rackRough} map={rodMap} />
              : <meshBasicMaterial colorWrite={false} depthWrite={false} />}
            <Edges color={hot ? (L.hot ?? IQ) : L.edge} transparent opacity={hot ? 1 : L.edgeOpacity} />
          </mesh>
        );
      })}
    </>
  );
}

export function Model({ d, zoom = 1, label }: { d: string; zoom?: number; label: string }) {
  const L = LOOK[d];
  return (
    <div className="model" role="img" aria-label={label}>
      <Canvas orthographic frameloop="demand" shadows={L.shadows} dpr={[1, 2]} gl={{ antialias: true }}
        camera={{ near: -1000, far: 2000, zoom: 3 }} style={{ background: L.bg }}>
        <Frame zoomK={zoom} />
        <Scene d={d} />
      </Canvas>
    </div>
  );
}
