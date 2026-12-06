// Three logo concepts for FORMIQ. Each is pure geometry on a 24-unit grid so it survives 16px and monochrome.
// Lavender (--iq) is a single accent part that can be dropped for one-colour use.

export type Dir = 'A' | 'B' | 'C';

/** A — Modular spatial symbol: an F assembled from six square modules on a 3×3 grid. Information → form. */
export function MarkA({ size = 24, mono = false }: { size?: number; mono?: boolean }) {
  // [col, row] cells; the last one (the F's middle arm) is the "intelligence" module.
  const cells: [number, number][] = [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [1, 1]];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="mark mark-a">
      {cells.map(([c, r], i) => (
        <rect key={i} className="rv-mod" x={c * 8 + 0.75} y={r * 8 + 0.75} width={6.5} height={6.5}
          fill={!mono && i === cells.length - 1 ? 'var(--iq)' : 'currentColor'} />
      ))}
    </svg>
  );
}

/** B — Abstract F monogram: a solid block with two slots cut from the right, like an architectural section. */
export function MarkB({ size = 24, mono = false }: { size?: number; mono?: boolean }) {
  const d = 'M2 2H22V8.5H9.5V12H18V17.5H9.5V22H2Z';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="mark mark-b">
      <path className="rv-fill" d={d} fill="currentColor" />
      <path className="rv-stroke" d={d} fill="none" stroke="currentColor" strokeWidth="0.6" />
      {!mono && <rect className="rv-iq" x="18.6" y="12" width="3.4" height="5.5" fill="var(--iq)" />}
    </svg>
  );
}

/** C — Generative structural mark: an isometric module (a single rack cell) drawn as a wireframe with its lattice
 *  nodes; the inner Y is the load path. Generated from 7 points, so it can be re-drawn at any density. */
const ISO = (() => {
  const c = 12, r = 10, a = Math.PI / 6;
  const p = (i: number) => [c + r * Math.cos(a + (i * Math.PI) / 3), c + r * Math.sin(a + (i * Math.PI) / 3)] as const;
  const hex = Array.from({ length: 6 }, (_, i) => p(i));
  return { c, hex };
})();
export function MarkC({ size = 24, mono = false }: { size?: number; mono?: boolean }) {
  const { c, hex } = ISO;
  const ring = hex.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const spokes = [1, 3, 5].map((i) => hex[i]);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="mark mark-c">
      <polygon className="rv-line" points={ring} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="miter" />
      {spokes.map(([x, y], i) => <line key={i} className="rv-line" x1={c} y1={c} x2={x} y2={y} stroke="currentColor" strokeWidth="1.6" />)}
      {hex.map(([x, y], i) => <rect key={i} className="rv-node" x={x - 1.4} y={y - 1.4} width="2.8" height="2.8" fill="currentColor" />)}
      <rect className="rv-node" x={c - 1.9} y={c - 1.9} width="3.8" height="3.8" fill={mono ? 'currentColor' : 'var(--iq)'} />
    </svg>
  );
}

export const MARK = { A: MarkA, B: MarkB, C: MarkC } as const;

export function Wordmark({ d, className = '' }: { d: Dir; className?: string }) {
  if (d === 'A') return <span className={`wm wm-a ${className}`}><span className="rv-mask"><span className="rv-word">formiq</span></span></span>;
  if (d === 'B') return <span className={`wm wm-b ${className}`}><span className="rv-mask"><span className="rv-word">Formiq</span></span></span>;
  return <span className={`wm wm-c ${className}`}>{'FORMIQ'.split('').map((ch, i) => <span key={i} className="rv-ch">{ch}</span>)}</span>;
}

export function Lockup({ d, size = 24 }: { d: Dir; size?: number }) {
  const M = MARK[d];
  return <span className={`lockup lockup-${d}`} aria-label="FORMIQ"><M size={size} /><Wordmark d={d} /></span>;
}
