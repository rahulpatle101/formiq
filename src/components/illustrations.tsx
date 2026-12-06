// Line drawings of each equipment category, so a buyer sees what "cantilever" or "wire decking" actually is.
// Generic, illustrative shapes — not any manufacturer's product. Monochrome, drawn on a 120×84 canvas.
import type { CategoryId } from '@/data/equipment';

const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const Box = ({ x, y, w = 16, h = 11 }: { x: number; y: number; w?: number; h?: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={1} className="ill-load" />
    <path d={`M${x} ${y + h + 2.5}h${w}`} {...S} strokeWidth={1.8} />
  </g>
);

function Selective() {
  // Front view: two bays, three beam levels, a pallet load on most positions.
  return (
    <g>
      <path d="M14 8v70M60 8v70M106 8v70" {...S} />
      <path d="M14 30h92M14 54h92M14 77h92" {...S} strokeWidth={2} />
      {[[19, 15.5], [39, 15.5], [65, 15.5], [19, 39.5], [65, 39.5], [85, 39.5], [39, 62.5], [65, 62.5], [85, 62.5]].map(([x, y]) => <Box key={`${x}-${y}`} x={x} y={y} />)}
    </g>
  );
}

function DriveIn() {
  // Side/depth view: one lane, pallets four deep on rails; the forklift enters from the open end.
  return (
    <g>
      <path d="M10 10v68M110 10v68M10 10h100" {...S} />
      <path d="M10 42h100M10 74h100" {...S} strokeWidth={1} strokeDasharray="2 2.5" />
      {[14, 38, 62, 86].map((x) => <Box key={`a${x}`} x={x} y={27} w={20} />)}
      {[14, 38, 62, 86].map((x) => <Box key={`b${x}`} x={x} y={59} w={20} />)}
      <path d="M8 20l-6 0m0 0l3-3m-3 3l3 3" {...S} />
    </g>
  );
}

function Cantilever() {
  // A tower with arms reaching out both sides, carrying long items (pipe, lumber).
  return (
    <g>
      <path d="M60 6v70M42 78h36" {...S} strokeWidth={2.2} />
      {[20, 38, 56].map((y) => <path key={y} d={`M60 ${y}h-42v-3M60 ${y}h42v-3`} {...S} />)}
      {[20, 38, 56].map((y) => (
        <g key={`p${y}`}>
          {[24, 31, 38].map((x) => <circle key={x} cx={x} cy={y - 6} r={3.2} className="ill-load" />)}
          <rect x={72} y={y - 8} width={28} height={5} rx={1} className="ill-load" />
        </g>
      ))}
    </g>
  );
}

function Decking() {
  // A wire mesh panel sitting across two beams, in a shallow perspective.
  const xs = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <g>
      <path d="M8 56l34-26h70l-34 26z" {...S} />
      {xs.map((i) => <path key={i} d={`M${8 + i * 8.75} 56l34-26`} {...S} strokeWidth={0.8} />)}
      {[0.25, 0.5, 0.75].map((t) => <path key={t} d={`M${8 + 34 * t} ${56 - 26 * t}h70`} {...S} strokeWidth={0.8} />)}
      <path d="M8 60h70M42 34h70" {...S} strokeWidth={2.4} />
      <path d="M8 60v18M78 60v18" {...S} />
    </g>
  );
}

function Accessories() {
  // Safety and fittings: a column guard wrapped around an upright, an anchor bolt, a row-end guard rail.
  return (
    <g>
      <path d="M30 8v70" {...S} strokeWidth={2.2} />
      <path d="M22 56h16v22H22z" {...S} />
      <path d="M22 62h16M22 68h16" {...S} strokeWidth={0.8} />
      <path d="M58 30v40M54 70h8M55 36h6M55 42h6M55 48h6M55 54h6" {...S} />
      <path d="M78 52h34M78 64h34M82 52v26M108 52v26M78 78h34" {...S} />
    </g>
  );
}

const DRAW: Record<CategoryId, () => React.JSX.Element> = { selective: Selective, driveIn: DriveIn, cantilever: Cantilever, decking: Decking, accessories: Accessories };

export function EquipmentIllustration({ id, className }: { id: CategoryId; className?: string }) {
  const D = DRAW[id];
  return (
    <svg viewBox="0 0 120 84" className={className} aria-hidden>
      <D />
    </svg>
  );
}
