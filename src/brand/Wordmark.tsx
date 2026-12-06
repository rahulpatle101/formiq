// FORMIQ identity (direction E · Pin-screen). The wordmark is drawn, not typeset: wide capitals that exist only where
// rods are lit, over a faint bed of unlit rods — "intelligence takes shape". The I is the accent. The symbol is six rods
// whose heights draw an F, so it survives 16px.
import { useId } from 'react';

const W = 84.4;
const PITCH = 1.1;
const RODS = Array.from({ length: Math.floor(W / PITCH) + 1 }, (_, i) => +(i * PITCH).toFixed(2));

function Letters() {
  return (
    <g fill="#fff">
      <path d="M0 0H10V3H3V4.6H8.6V7.5H3V12H0Z" />
      <rect x="12.4" y="0" width="15" height="12" rx="5.4" /><rect x="15.4" y="3" width="9" height="6" rx="2.4" fill="#000" />
      <path d="M29.8 0H37.6A4 4 0 0 1 37.6 8H36.4L41.8 12H37.6L32.8 8.2V12H29.8ZM32.8 3V5.2H37.4A1.1 1.1 0 0 0 37.4 3Z" fillRule="evenodd" />
      <path d="M44.2 0H47.6L52.7 6.6L57.8 0H61.2V12H58.2V5L52.7 11.4L47.2 5V12H44.2Z" />
      <rect x="69.4" y="0" width="15" height="12" rx="5.4" /><rect x="72.4" y="3" width="9" height="6" rx="2.4" fill="#000" />
      <path d="M78.6 8.4H81.8L84.6 13.6H81.4Z" />
    </g>
  );
}

/** The wordmark. `bed` draws the unlit rods; `mono` drops the accent. Rods carry .fq-rod for the reveal animation. */
export function Wordmark({ className = '', bed = true, mono = false, title = 'FORMIQ' }: { className?: string; bed?: boolean; mono?: boolean; title?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg className={`fq-word ${className}`} viewBox={`-0.5 -1.5 ${W + 1} 16.5`} role="img" aria-label={title}>
      <defs>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="-1" y="-2" width={W + 2} height="18"><Letters /></mask>
        <mask id={`${id}i`} maskUnits="userSpaceOnUse" x="-1" y="-2" width={W + 2} height="18"><rect x="63.6" y="0" width="3.4" height="12" fill="#fff" /></mask>
      </defs>
      {bed && <g className="fq-bed" aria-hidden>{RODS.map((x) => <rect key={x} className="fq-rod" x={x} y={-1} width={0.5} height={15} />)}</g>}
      <g mask={`url(#${id}m)`} className="fq-on">{RODS.map((x) => <rect key={x} className="fq-rod" x={x} y={-1} width={0.62} height={15.5} fill="currentColor" />)}</g>
      <g mask={`url(#${id}i)`} className="fq-acc">{RODS.map((x) => <rect key={x} className="fq-rod" x={x} y={-1} width={0.62} height={15.5} fill={mono ? 'currentColor' : 'var(--acc)'} />)}</g>
    </svg>
  );
}

export function Symbol({ size = 20, mono = false, className = '' }: { size?: number; mono?: boolean; className?: string }) {
  const rods = [[2, 2, 20], [6, 2, 20], [10, 2, 4], [14, 2, 4], [10, 10, 4], [18, 2, 4]] as const;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={`fq-sym ${className}`}>
      {rods.map(([x, y, h], i) => <rect key={i} x={x} y={y} width="2.6" height={h} fill={!mono && i === 4 ? 'var(--acc)' : 'currentColor'} />)}
    </svg>
  );
}

/** Horizontal lockup used in headers. */
export function Lockup({ className = '' }: { className?: string }) {
  return <span className={`fq-lockup ${className}`}><Symbol size={18} /><Wordmark bed={false} /></span>;
}
