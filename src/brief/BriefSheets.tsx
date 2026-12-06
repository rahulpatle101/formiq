// The downloadable project brief: two landscape sheets drawn like a drawing set. Sheet 01 is the general arrangement
// (plan, 3D still, headline, options); sheet 02 is the schedule (requirements with what's open, equipment, the
// illustrative estimate, next steps). Everything is read from buildBrief(), so the sheets always match the workspace.
// Printing hides the app and prints only these sheets (sheets.css); "Download PDF" is the browser's Save as PDF.
import type { ReactNode } from 'react';
import { SAMPLE_PROJECT } from '@/data/equipment';
import { AISLE, BAY, BUILDING, RACK_LIMIT, STAGE_D, planLayout } from '@/scene/layout';
import type { Line } from '@/state/types';
import { Wordmark } from '@/brand/Wordmark';
import { COPY } from '@/content/copy';
import { int, pct, usd } from '@/lib/format';
import type { BriefModel } from './model';

const S = COPY.brief.sheet;
const signed = (n: number) => `${n >= 0 ? '+' : '−'}${usd(Math.abs(n))}`;
const ZX = ['1', '2', '3', '4', '5', '6', '7', '8'];
const ZY = ['A', 'B', 'C', 'D', 'E', 'F'];

function ViewTitle({ n, title, note }: { n: number; title: string; note?: string }) {
  return (
    <p className="sh-view">
      <span className="sh-bubble">{n}</span>
      <b>{title}</b>
      {note && <span className="sh-view-note">{note}</span>}
    </p>
  );
}

function TitleBlock({ b, sheet, date }: { b: BriefModel; sheet: 1 | 2; date: string }) {
  return (
    <div className="sh-tb">
      <div className="sh-tb-brand"><Wordmark bed={false} className="sh-tb-word" /></div>
      <div className="sh-tb-cell sh-tb-wide"><span>Project</span><b>{SAMPLE_PROJECT.name}</b></div>
      <div className="sh-tb-cell sh-tb-wide"><span>Drawing</span><b>{S.titles[sheet - 1]}</b></div>
      <div className="sh-tb-cell"><span>Sheet</span><b className="num">0{sheet} / 02</b></div>
      <div className="sh-tb-cell"><span>Reference</span><b className="num">{b.reference}</b></div>
      <div className="sh-tb-cell"><span>Date</span><b className="num">{date}</b></div>
      <div className="sh-tb-cell"><span>Status</span><b>Illustrative</b></div>
    </div>
  );
}

function Frame({ children, n }: { children: ReactNode; n: 1 | 2 }) {
  return (
    <section className="sheet" aria-label={`Project brief, sheet ${n} of 2: ${S.titles[n - 1]}`}>
      <div className="sh-border">
        <div className="sh-zx sh-top" aria-hidden>{ZX.map((z) => <span key={z}>{z}</span>)}</div>
        <div className="sh-zx sh-bot" aria-hidden>{ZX.map((z) => <span key={z}>{z}</span>)}</div>
        <div className="sh-zy sh-left" aria-hidden>{ZY.map((z) => <span key={z}>{z}</span>)}</div>
        <div className="sh-zy sh-right" aria-hidden>{ZY.map((z) => <span key={z}>{z}</span>)}</div>
        <div className={`sh-inner sh-${n}`}>{children}</div>
      </div>
    </section>
  );
}

function Head({ n }: { n: 1 | 2 }) {
  return (
    <header className="sh-head">
      <p className="sh-kicker"><b>{S.kicker}</b><span>0{n} · {S.titles[n - 1]}</span></p>
      <p className="sh-stamp">{S.stamp}</p>
    </header>
  );
}

/** Schematic plan: the same geometry as the 3D scene (scene/layout.ts), drawn as a plan with dimensions and row tags. */
export function SchematicPlan({ lines }: { lines: Record<string, Line> }) {
  const { racks, aisles, overflow } = planLayout(lines);
  const W = BUILDING.w, D = BUILDING.d;
  // First rack of each run (Map keeps the first insertion order, so only set a key once).
  const firstOf = (list: typeof racks, key: (r: (typeof racks)[number]) => number) => { const m = new Map<number, (typeof racks)[number]>(); for (const r of list) if (!m.has(key(r))) m.set(key(r), r); return [...m.values()]; };
  const rows = firstOf(racks.filter((r) => r.kind === 'sel'), (r) => Math.round(r.y * 10));
  const laneRows = firstOf(racks.filter((r) => r.kind === 'lane'), (r) => Math.round(r.y));
  const tick = (x: number, y: number) => <path d={`M${x - 1.2} ${y + 1.2}L${x + 1.2} ${y - 1.2}`} className="sp-tick" />;
  const firstAisle = aisles[0];
  return (
    <svg viewBox="-17 -15 136 134" className="sp" role="img"
      aria-label={`Schematic plan of the sample 100 by 100 foot building: ${rows.length} selective rack runs${laneRows.length ? `, ${laneRows.length} drive-in block` : ''}, loading and staging along the dock wall.`}>
      <defs>
        <pattern id="sp-hatch" width="2.2" height="2.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="2.2" className="sp-hatch" />
        </pattern>
      </defs>
      {/* Walls (double line) */}
      <rect x={-0.9} y={-0.9} width={W + 1.8} height={D + 1.8} className="sp-wall-o" />
      <rect x={0} y={0} width={W} height={D} className="sp-wall-i" />
      {/* Staging zone, office, docks */}
      <rect x={0} y={RACK_LIMIT} width={W} height={STAGE_D} fill="url(#sp-hatch)" className="sp-stage" />
      <rect x={0} y={RACK_LIMIT + 6} width={16} height={STAGE_D - 6} className="sp-office" />
      <text x={8} y={RACK_LIMIT + 14} className="sp-t sp-t-sm" textAnchor="middle">OFFICE</text>
      <text x={W / 2 + 8} y={RACK_LIMIT + 9.5} className="sp-t sp-t-zone" textAnchor="middle">LOADING &amp; STAGING</text>
      {[26, 42, 58, 74].map((x, i) => (
        <g key={x}>
          <rect x={x} y={D - 0.9} width={10} height={1.8} className="sp-door" />
          <text x={x + 5} y={D + 4.6} className="sp-t sp-t-sm" textAnchor="middle">DOCK {i + 1}</text>
        </g>
      ))}
      <line x1={0} x2={W} y1={RACK_LIMIT} y2={RACK_LIMIT} className="sp-zone" />
      {/* Aisles: forklift centre line */}
      {aisles.map((a) => <line key={a.y} x1={2} x2={W - 14} y1={a.y + a.h / 2} y2={a.y + a.h / 2} className="sp-path" />)}
      {/* Racks */}
      {racks.map((r) => (
        <g key={r.key} transform={`translate(${r.x} ${r.y})`} className={`sp-rack is-${r.kind}${r.used ? ' is-used' : ''}${r.over ? ' is-over' : ''}`}>
          <rect width={r.w} height={r.d} className="sp-frame" />
          {r.kind === 'sel' && [0, 1].map((s) => <rect key={s} x={0.55 + s * 3.9} y={0.5} width={3.0} height={2.5} className="sp-pallet" />)}
          {r.kind === 'lane' && <path d={`M0 0L${r.w} ${r.d}M${r.w} 0L0 ${r.d}`} className="sp-x" />}
          {r.kind === 'cant' && <path d={`M${r.w / 2} 0V${r.d}M0 1.5H${r.w}M0 4H${r.w}M0 6.5H${r.w}`} className="sp-x" />}
        </g>
      ))}
      {/* Row tags (location codes): a bubble per run, A-01 at its first bay */}
      {rows.map((r) => {
        const letter = r.label.match(/Row (\S+)/)?.[1] ?? '';
        return (
          <g key={r.key}>
            <line x1={r.x - 0.2} x2={r.x - 2.2} y1={r.y + r.d / 2} y2={r.y + r.d / 2} className="sp-leader" />
            <circle cx={r.x - 3.8} cy={r.y + r.d / 2} r={1.6} className="sp-tag" />
            <text x={r.x - 3.8} y={r.y + r.d / 2 + 0.95} className="sp-t sp-t-tag" textAnchor="middle">{letter}</text>
          </g>
        );
      })}
      {laneRows.map((r, i) => (
        <g key={r.key}>
          <circle cx={r.x - 3.8} cy={r.y + r.d / 2} r={1.6} className="sp-tag" />
          <text x={r.x - 3.8} y={r.y + r.d / 2 + 0.95} className="sp-t sp-t-tag" textAnchor="middle">D{i + 1}</text>
        </g>
      ))}
      {/* Dimensions */}
      <g className="sp-dim">
        <line x1={0} x2={W} y1={-7} y2={-7} /><line x1={0} x2={0} y1={-9} y2={-2} /><line x1={W} x2={W} y1={-9} y2={-2} />
        {tick(0, -7)}{tick(W, -7)}
        <text x={W / 2} y={-8.4} className="sp-t sp-t-dim" textAnchor="middle">100′-0″</text>
        <line x1={-11} x2={-11} y1={0} y2={D} /><line x1={-13} x2={-2} y1={0} y2={0} /><line x1={-13} x2={-2} y1={D} y2={D} />
        {tick(-11, 0)}{tick(-11, D)}
        <text x={-12.4} y={D / 2} className="sp-t sp-t-dim" textAnchor="middle" transform={`rotate(-90 -12.4 ${D / 2})`}>100′-0″</text>
        <line x1={W + 6} x2={W + 6} y1={0} y2={D} /><line x1={W + 2} x2={W + 8} y1={RACK_LIMIT} y2={RACK_LIMIT} />
        <line x1={W + 2} x2={W + 8} y1={0} y2={0} /><line x1={W + 2} x2={W + 8} y1={D} y2={D} />
        {tick(W + 6, 0)}{tick(W + 6, RACK_LIMIT)}{tick(W + 6, D)}
        <text x={W + 8.6} y={RACK_LIMIT / 2} className="sp-t sp-t-dim" textAnchor="middle" transform={`rotate(90 ${W + 8.6} ${RACK_LIMIT / 2})`}>80′-0″ RACK ZONE</text>
        <text x={W + 8.6} y={RACK_LIMIT + STAGE_D / 2} className="sp-t sp-t-dim" textAnchor="middle" transform={`rotate(90 ${W + 8.6} ${RACK_LIMIT + STAGE_D / 2})`}>20′-0″</text>
        {firstAisle && (
          <g>
            <line x1={W - 3} x2={W - 3} y1={firstAisle.y} y2={firstAisle.y + firstAisle.h} />
            {tick(W - 3, firstAisle.y)}{tick(W - 3, firstAisle.y + firstAisle.h)}
            <text x={W - 4.4} y={firstAisle.y + firstAisle.h / 2 - 1.2} className="sp-t sp-t-dim" textAnchor="end">{AISLE}′-0″ AISLE</text>
          </g>
        )}
      </g>
      {/* Scale bar + north */}
      <g transform={`translate(0 ${D + 10})`} className="sp-scale">
        {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 5} y={0} width={5} height={1.4} className={i % 2 ? 'sp-scale-b' : 'sp-scale-a'} />)}
        <text x={0} y={4.6} className="sp-t sp-t-sm">0</text><text x={10} y={4.6} className="sp-t sp-t-sm" textAnchor="middle">10</text><text x={20} y={4.6} className="sp-t sp-t-sm" textAnchor="middle">20 FT</text>
      </g>
      <g transform={`translate(${W - 1} ${D + 10.5})`} className="sp-north">
        <circle r={3} className="sp-tag" /><path d="M0 -2.4L1.3 1.6L0 0.8L-1.3 1.6Z" className="sp-north-a" />
        <text x={-4.6} y={1.1} className="sp-t sp-t-sm" textAnchor="end">N</text>
      </g>
      {overflow && <text x={W / 2} y={D + 13} className="sp-t sp-t-warn" textAnchor="middle">SOME RACKS RUN PAST THE RACK ZONE</text>}
    </svg>
  );
}

const ftIn = (ft: number) => `${Math.floor(ft)}′-${Math.round((ft % 1) * 12)}″`;

/** Typical selective bay, front elevation, drawn from the sample spec (scene/layout.ts BAY). Not an engineered design. */
export function BayElevation({ clearHeightFt }: { clearHeightFt: number | null }) {
  const top = Math.max(BAY.h, clearHeightFt ?? 0) + 2.5;
  const y = (ft: number) => top - ft; // feet above floor → SVG y
  const w = BAY.w, post = 0.28, load = 4.2;
  const levels = BAY.levels;
  return (
    <svg viewBox={`-7.5 -1 ${w + 16} ${top + 4.5}`} className="sp sp-elev" role="img"
      aria-label={`Front elevation of one sample selective bay: ${BAY.h} foot uprights, ${w} foot beams, pallets on the floor and ${levels.length - 1} beam levels.${clearHeightFt ? ` Your stated clear height, ${clearHeightFt} feet, is shown as a dashed line.` : ''}`}>
      <line x1={-6} x2={w + 4} y1={y(0)} y2={y(0)} className="sp-floor" />
      {clearHeightFt !== null && (
        <g>
          <line x1={-2} x2={w + 4} y1={y(clearHeightFt)} y2={y(clearHeightFt)} className="sp-clear" />
          <text x={w + 4} y={y(clearHeightFt) - 0.6} className="sp-t sp-t-acc" textAnchor="end">YOUR CLEAR HEIGHT {ftIn(clearHeightFt)}</text>
        </g>
      )}
      {/* Uprights */}
      {[0, w - post].map((x) => <rect key={x} x={x} y={y(BAY.h)} width={post} height={BAY.h} className="sp-post" />)}
      {/* Beams + loads */}
      {levels.map((lv, i) => (
        <g key={lv}>
          {i > 0 && <rect x={post} y={y(lv) - 0.0} width={w - 2 * post} height={0.42} className="sp-beam" />}
          {[0, 1].map((s) => <rect key={s} x={0.55 + s * 3.75} y={y(lv + (i ? 0.42 : 0) + load)} width={3.2} height={load} className="sp-load" />)}
          {[0, 1].map((s) => <rect key={`p${s}`} x={0.45 + s * 3.75} y={y(lv + (i ? 0.42 : 0) + 0.45)} width={3.4} height={0.45} className="sp-skid" />)}
          {/* Level marker */}
          <path d={`M${-1.6} ${y(lv)}l-0.9 -0.9h1.8z`} className="sp-lvl" />
          <line x1={-1.6} x2={-0.2} y1={y(lv)} y2={y(lv)} className="sp-lvl-l" />
          <text x={-2.8} y={y(lv) - 0.25} className="sp-t sp-t-sm" textAnchor="end">{lv === 0 ? 'FLOOR' : `+${ftIn(lv)}`}</text>
        </g>
      ))}
      {/* Dimensions: upright height, beam span */}
      <g className="sp-dim">
        <line x1={w + 2} x2={w + 2} y1={y(0)} y2={y(BAY.h)} /><line x1={w + 0.6} x2={w + 3} y1={y(BAY.h)} y2={y(BAY.h)} />
        <path d={`M${w + 0.8} ${y(0) + 1.2}L${w + 3.2} ${y(0) - 1.2}`} /><path d={`M${w + 0.8} ${y(BAY.h) + 1.2}L${w + 3.2} ${y(BAY.h) - 1.2}`} />
        <text x={w + 3.3} y={y(BAY.h / 2)} className="sp-t sp-t-dim" textAnchor="middle" transform={`rotate(90 ${w + 3.3} ${y(BAY.h / 2)})`}>{ftIn(BAY.h)} UPRIGHT</text>
        <line x1={0} x2={w} y1={y(0) + 2.2} y2={y(0) + 2.2} />
        <path d={`M${-1.2} ${y(0) + 3.4}L1.2 ${y(0) + 1}`} /><path d={`M${w - 1.2} ${y(0) + 3.4}L${w + 1.2} ${y(0) + 1}`} />
        <text x={w / 2} y={y(0) + 3.9} className="sp-t sp-t-dim" textAnchor="middle">96″ BEAM</text>
      </g>
    </svg>
  );
}

/** Horizontal bar of brand rods, one segment per category. */
function RodBar({ b }: { b: BriefModel }) {
  return (
    <div className="sh-rodbar" aria-hidden>
      {b.breakdown.map((c, i) => <span key={c.id} style={{ flexGrow: c.share, ['--o' as string]: 1 - i * 0.18 }} />)}
    </div>
  );
}

export function BriefSheets({ b, lines, snapshot, date }: { b: BriefModel; lines: Record<string, Line>; snapshot: string | null; date: string }) {
  const t = b.totals;
  const head = `${b.layoutName} layout${b.edited ? ', edited' : ''}, ${b.condition} equipment.`;
  const budgetLine = b.budget === null ? 'No budget given.' : b.budgetDelta! >= 0 ? `${usd(b.budgetDelta!)} under your ${usd(b.budget)} budget.` : `${usd(-b.budgetDelta!)} over your ${usd(b.budget)} budget.`;

  return (
    <>
      <Frame n={1}>
        <Head n={1} />
        <div className="sh-plan">
          <SchematicPlan lines={lines} />
          <ViewTitle n={1} title={S.planView} />
        </div>
        <div className="sh-side">
          <h3 className="sh-h">{head}</h3>
          <dl className="sh-figs">
            <div><dt>Spaces in sketch</dt><dd className="num">{int(t.positions)}</dd></div>
            <div><dt>Reachable</dt><dd className="num">{pct(t.selectivity)}</dd></div>
            <div><dt>{S.estimate}</dt><dd className="num">{usd(t.cost)}</dd></div>
            <div><dt>Vs budget</dt><dd className="num">{b.budgetDelta === null ? '—' : signed(b.budgetDelta)}</dd></div>
          </dl>
          <figure className="sh-plate">
            {snapshot ? <img src={snapshot} alt="The 3D view of the selected layout, as last shown in the workspace" /> : <p className="sh-plate-empty">{S.axoMissing}</p>}
          </figure>
          <ViewTitle n={2} title={S.axoView} />
          <table className="sh-table sh-options">
            <caption><ViewTitle n={3} title={COPY.brief.compareTitle} note="Same building, sample prices" /></caption>
            <thead><tr><th>Option</th><th>Steel</th><th className="r">Spaces</th><th className="r">Reach</th><th className="r">Estimate</th><th className="r">Vs budget</th></tr></thead>
            <tbody>
              {b.scenarios.map((s) => (
                <tr key={s.id} data-current={s.current || undefined}>
                  <td>{s.current && <><i className="sh-cur" aria-hidden /><span className="sr-only">Your current choice: </span></>}{s.name} <span className="sh-dim">{s.tech}</span></td>
                  <td>{s.condition}</td>
                  <td className="r num">{int(s.positions)}</td>
                  <td className="r num">{pct(s.selectivity)}</td>
                  <td className="r num">{usd(s.cost)}</td>
                  <td className="r num">{s.budgetDelta === null ? '—' : signed(s.budgetDelta)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="sh-notes">
          <p className="sh-label">Note</p>
          <p className="sh-note">{S.note(b.exclusions)}</p>
        </div>
        <TitleBlock b={b} sheet={1} date={date} />
      </Frame>

      <Frame n={2}>
        <Head n={2} />
        <div className="sh-req">
          <table className="sh-table">
            <caption><ViewTitle n={4} title="Requirements" note={`${b.known.length} known · ${b.open.length} open`} /></caption>
            <thead><tr><th className="sh-n">#</th><th>Detail</th><th>Value</th></tr></thead>
            <tbody>
              {[...b.known, ...b.open].map((r, i) => (
                <tr key={r.key} data-open={r.value === null || undefined}>
                  <td className="sh-n num">{String(i + 1).padStart(2, '0')}</td>
                  <td>{r.label}</td>
                  <td>{r.value ?? <span className="sh-open">Open</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {b.notes && (
            <div className="sh-memo">
              <p className="sh-label">Notes for the supplier</p>
              <p>{b.notes}</p>
            </div>
          )}
        </div>
        <div className="sh-eq">
          <table className="sh-table">
            <caption><ViewTitle n={5} title="Equipment schedule" note={`${b.lines.length} lines · ${b.condition === 'used' ? 'used where offered' : 'new'}`} /></caption>
            <thead><tr><th>Tag</th><th className="r">Qty</th><th>Item</th><th>Steel</th><th className="r">Unit</th><th className="r">Line</th></tr></thead>
            <tbody>
              {b.lines.map((l) => (
                <tr key={l.id}>
                  <td className="num">{l.tag}</td>
                  <td className="r num">{l.qty}</td>
                  <td>{l.item.name}</td>
                  <td>{l.condition}</td>
                  <td className="r num">{usd(l.unitCost)}</td>
                  <td className="r num">{usd(l.ext)}</td>
                </tr>
              ))}
              <tr className="sh-total"><td colSpan={5}>{S.estimate} · equipment only</td><td className="r num">{usd(t.cost)}</td></tr>
            </tbody>
          </table>
        </div>
        <div className="sh-est">
          <ViewTitle n={6} title={S.estimate} note={S.estimateNote} />
          <p className="sh-big">{usd(t.cost)}</p>
          <p className="sh-est-line">{budgetLine}</p>
          <RodBar b={b} />
          <p className="sh-legend">
            {b.breakdown.map((c, i) => <span key={c.id} style={{ ['--o' as string]: 1 - i * 0.18 }}><i aria-hidden />{c.label} <span className="num">{pct(c.share)}</span></span>)}
          </p>
        </div>
        <div className="sh-elev">
          <BayElevation clearHeightFt={b.clearHeightFt} />
          <ViewTitle n={7} title="Typical bay elevation" />
        </div>
        <div className="sh-next">
          <ViewTitle n={8} title={COPY.brief.nextStepsTitle} />
          <ol>
            {COPY.brief.nextSteps(b.open.length).map(([h]) => <li key={h}><b>{h}</b></li>)}
          </ol>
        </div>
        <TitleBlock b={b} sheet={2} date={date} />
      </Frame>
    </>
  );
}
