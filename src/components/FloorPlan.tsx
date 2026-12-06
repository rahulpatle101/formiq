// 2D top-down sketch — the fallback when WebGL is unavailable (and while the 3D chunk loads). Same geometry as the
// 3D scene (scene/layout.ts), so both views always agree.
import type { Line } from '@/state/types';
import { cn } from '@/lib/utils';
import { BUILDING, RACK_LIMIT, STAGE_D, planLayout } from '@/scene/layout';

const W = BUILDING.w, H = BUILDING.d;

export function FloorPlan({ lines, highlight }: { lines: Record<string, Line>; highlight: string[] }) {
  const { racks, aisles, overflow } = planLayout(lines);
  const sel = racks.filter((r) => r.kind === 'sel').length, lanes = racks.filter((r) => r.kind === 'lane').length, cant = racks.filter((r) => r.kind === 'cant').length;

  return (
    <figure className="plan m-0">
      <svg viewBox={`-2 -2 ${W + 4} ${H + 9}`} className="plan-svg" role="img"
        aria-label={`Top-down sketch: ${sel} selective rack bays${lanes ? `, ${lanes} drive-in lanes` : ''}${cant ? `, ${cant} cantilever towers` : ''}, with loading and staging along the dock wall.${overflow ? ' Some racks run past the planning zone.' : ''}`}>
        <rect x={0} y={0} width={W} height={H} className="plan-wall" />
        <rect x={0} y={RACK_LIMIT} width={W} height={STAGE_D} className="plan-stage" />
        <rect x={0} y={RACK_LIMIT + 6} width={16} height={STAGE_D - 6} className="plan-office" />
        <text x={8} y={RACK_LIMIT + 14} className="plan-text" textAnchor="middle">Office</text>
        <text x={W / 2 + 6} y={RACK_LIMIT + 9} className="plan-text" textAnchor="middle">Loading &amp; staging</text>
        {[26, 42, 58, 74].map((x) => <rect key={x} x={x} y={H - 0.6} width={10} height={2.2} className="plan-door" />)}
        <text x={W / 2 + 6} y={H + 6} className="plan-text" textAnchor="middle">Dock doors</text>
        <line x1={0} x2={W} y1={RACK_LIMIT} y2={RACK_LIMIT} className="plan-zone" />
        {aisles.map((a) => <line key={`p${a.y}`} x1={3} x2={96} y1={a.y + a.h / 2} y2={a.y + a.h / 2} className="plan-path" />)}
        {aisles.length > 0 && <line x1={3} x2={3} y1={aisles[0].y + aisles[0].h / 2} y2={RACK_LIMIT + 4} className="plan-path" />}
        <line x1={3} x2={86} y1={RACK_LIMIT + 4} y2={RACK_LIMIT + 4} className="plan-path" />
        {aisles.map((a) => <text key={a.y} x={7} y={a.y + a.h / 2 - 1.3} className="plan-text plan-aisle">Forklift aisle</text>)}
        {racks.map((r, i) => (
          <g key={r.key} className={cn('plan-rack', `is-${r.kind}`, r.used && 'is-used', r.over && 'is-over', highlight.includes(r.itemId) && 'is-lit')}
            style={{ transform: `translate(${r.x}px, ${r.y}px)`, ['--i' as string]: Math.min(i, 60) }}>
            <g className="plan-rack-body">
              <rect width={r.w} height={r.d} className="plan-frame" />
              {r.kind === 'sel' && [0, 1].map((s) => <rect key={s} x={0.5 + s * 3.9} y={0.45} width={3.1} height={2.6} className="plan-pallet" />)}
              {r.kind === 'lane' && [0, 1, 2, 3].map((s) => <rect key={s} x={0.6} y={0.6 + s * 4.1} width={3.3} height={3.5} className="plan-pallet" />)}
              {r.kind === 'cant' && <path d={`M2 0v${r.d}M0 1.5h4M0 4h4M0 6.5h4`} className="plan-arm" />}
            </g>
          </g>
        ))}
        <g transform={`translate(${W - 22}, ${H + 3.5})`}>
          <path d="M0 0h10M0 -1v2M10 -1v2" className="plan-scale" />
          <text x={12} y={1.2} className="plan-text">10 ft</text>
        </g>
      </svg>
    </figure>
  );
}
