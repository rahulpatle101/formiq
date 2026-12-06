// Round 2 — three custom-drawn FORMIQ wordmarks. Every letter is constructed geometry (no font), so the name itself
// is the logo. The accent part (an i-dot / a rod column / a pen dot) is the only coloured element and can be dropped.

export type Dir2 = 'D' | 'E' | 'F';

/* ── D · AISLE — heavy blocks; every counter is a straight aisle. Evolves B's slotted monogram into the letters. ── */
// Units: ascender 0, x-height 4, baseline 14, descender 18. Stroke 3. Slots 1.4.
const D_GLYPHS: { x: number; d: string }[] = [
  { x: 0, d: 'M0 0H9V2.6H3V4H7V7H3V14H0Z' },                                  // f
  { x: 11.2, d: 'M0 4H14V14H0ZM3 7V11H11V7Z' },                               // o — the counter is an aisle
  { x: 27.4, d: 'M0 4H10V7H3V14H0Z' },                                        // r
  { x: 39.6, d: 'M0 4H20V14H17V7H11.5V14H8.5V7H3V14H0Z' },                    // m — two aisles open to the floor
  { x: 61.8, d: 'M0 4H3V14H0Z' },                                             // i (dot drawn separately)
  { x: 67, d: 'M0 4H14V18H11V14H0ZM3 7V11H11V7Z' },                           // q
];
export function WordD({ className = '', mono = false }: { className?: string; mono?: boolean }) {
  return (
    <svg className={`wm2 wm2-D ${className}`} viewBox="-0.5 -0.5 82 19" role="img" aria-label="formiq">
      {D_GLYPHS.map((g, i) => <path key={i} className="d-glyph" d={g.d} transform={`translate(${g.x} 0)`} fill="currentColor" fillRule="evenodd" />)}
      <rect className="d-dot" x={61.8} y={0} width={3} height={2.6} fill={mono ? 'currentColor' : 'var(--acc)'} />
    </svg>
  );
}
export function SymD({ size = 24, mono = false }: { size?: number; mono?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="sym2">
      <path d="M2 2H22V7H8V9.6H17V14.6H8V22H2Z" fill="currentColor" />
      <rect x="18.6" y="9.6" width="3.4" height="5" fill={mono ? 'currentColor' : 'var(--acc)'} />
    </svg>
  );
}

/* ── E · PIN-SCREEN — wide capitals filled with vertical rods; the rods rise into the letters (your rod reference). ── */
// Cap height 12. Letters are a mask; rods are drawn across the whole field so the name "emerges" from the pin-bed.
const E_W = 84.4;
const E_PITCH = 1.1;
function EMask({ id, only }: { id: string; only?: 'I' }) {
  return (
    <mask id={id} maskUnits="userSpaceOnUse" x="-1" y="-1" width={E_W + 2} height="16">
      {only === 'I' ? <rect x="63.6" y="0" width="3.4" height="12" fill="#fff" /> : (
        <g fill="#fff">
          {/* F */}<path d="M0 0H10V3H3V4.6H8.6V7.5H3V12H0Z" />
          {/* O */}<rect x="12.4" y="0" width="15" height="12" rx="5.4" /><rect x="15.4" y="3" width="9" height="6" rx="2.4" fill="#000" />
          {/* R */}<path d="M29.8 0H37.6A4 4 0 0 1 37.6 8H36.4L41.8 12H37.6L32.8 8.2V12H29.8ZM32.8 3V5.2H37.4A1.1 1.1 0 0 0 37.4 3Z" fillRule="evenodd" />
          {/* M */}<path d="M44.2 0H47.6L52.7 6.6L57.8 0H61.2V12H58.2V5L52.7 11.4L47.2 5V12H44.2Z" />
          {/* Q */}<rect x="69.4" y="0" width="15" height="12" rx="5.4" /><rect x="72.4" y="3" width="9" height="6" rx="2.4" fill="#000" />
          <path d="M78.6 8.4H81.8L84.6 13.6H81.4Z" />
        </g>
      )}
    </mask>
  );
}
const E_RODS = Array.from({ length: Math.floor(E_W / E_PITCH) + 1 }, (_, i) => i * E_PITCH);
export function WordE({ className = '', uid = 'e', mono = false }: { className?: string; uid?: string; mono?: boolean }) {
  return (
    <svg className={`wm2 wm2-E ${className}`} viewBox={`-0.5 -1.5 ${E_W + 1} 16.5`} role="img" aria-label="FORMIQ">
      <defs><EMask id={`${uid}-m`} /><EMask id={`${uid}-i`} only="I" /></defs>
      <g className="e-bed" aria-hidden>{E_RODS.map((x) => <rect key={x} className="e-rod" x={x} y={-1} width={0.5} height={15} />)}</g>
      <g mask={`url(#${uid}-m)`} className="e-on">{E_RODS.map((x) => <rect key={x} className="e-rod" x={x} y={-1} width={0.62} height={15.5} fill="currentColor" />)}</g>
      <g mask={`url(#${uid}-i)`} className="e-acc">{E_RODS.map((x) => <rect key={x} className="e-rod" x={x} y={-1} width={0.62} height={15.5} fill={mono ? 'currentColor' : 'var(--acc)'} />)}</g>
    </svg>
  );
}
export function SymE({ size = 24, mono = false }: { size?: number; mono?: boolean }) {
  // At ≤24px rods would vanish: the symbol uses 6 rods whose heights draw an F in silhouette.
  const rods = [[2, 2, 20], [6, 2, 20], [10, 2, 4], [14, 2, 4], [10, 10, 4], [18, 2, 4]] as const;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="sym2">
      {rods.map(([x, y, h], i) => <rect key={i} x={x} y={y} width="2.6" height={h} fill={!mono && i === 4 ? 'var(--acc)' : 'currentColor'} />)}
    </svg>
  );
}

/* ── F · DRAFTING — single-stroke technical lettering (after ISO 3098 / CAD single-line), widened and plotted. ── */
// x-height 4–12, ascender 0, descender 15.5. Constant 1.5 pen, round caps — the same pen draws the dimension lines.
const F_GLYPHS: { x: number; d: string }[] = [
  { x: 0, d: 'M6.2 1.2H3.8A2.8 2.8 0 0 0 1 4V12M0 5H5' },
  { x: 7.6, d: 'M4 4H7A4 4 0 0 1 11 8A4 4 0 0 1 7 12H4A4 4 0 0 1 0 8A4 4 0 0 1 4 4Z' },
  { x: 21.2, d: 'M1 12V4M1 8A4 4 0 0 1 5 4H7.5' },
  { x: 31.2, d: 'M1 12V4M1 7.5A3.5 3.5 0 0 1 4.5 4A3.5 3.5 0 0 1 8 7.5V12M8 7.5A3.5 3.5 0 0 1 11.5 4A3.5 3.5 0 0 1 15 7.5V12' },
  { x: 48.8, d: 'M1 12V4' },
  { x: 53.4, d: 'M4 4H7A4 4 0 0 1 11 8A4 4 0 0 1 7 12H4A4 4 0 0 1 0 8A4 4 0 0 1 4 4ZM11 6.5V15.5M9.4 15.5H12.6' },
];
export function WordF({ className = '', guides = false, mono = false }: { className?: string; guides?: boolean; mono?: boolean }) {
  return (
    <svg className={`wm2 wm2-F ${className}`} viewBox="-1.5 -1 68 18" role="img" aria-label="formiq">
      {guides && (
        <g className="f-guides" aria-hidden>
          {[0, 4, 12, 15.5].map((y) => <line key={y} className="f-guide" x1="-1.5" x2="66.5" y1={y} y2={y} />)}
        </g>
      )}
      {F_GLYPHS.map((g, i) => (
        <path key={i} className="f-glyph" d={g.d} transform={`translate(${g.x} 0)`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
      ))}
      <rect className="f-dot" x={49} y={0.6} width={1.6} height={1.6} fill={mono ? 'currentColor' : 'var(--acc)'} />
    </svg>
  );
}
export function SymF({ size = 24, mono = false }: { size?: number; mono?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="sym2">
      <rect x="1.5" y="1.5" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M15 6H11.2A3 3 0 0 0 8.2 9V19M6 11.5H13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="15.4" y="15.4" width="3.2" height="3.2" fill={mono ? 'currentColor' : 'var(--acc)'} />
    </svg>
  );
}

export const WORD2 = { D: WordD, E: WordE, F: WordF } as const;
export const SYM2 = { D: SymD, E: SymE, F: SymF } as const;
