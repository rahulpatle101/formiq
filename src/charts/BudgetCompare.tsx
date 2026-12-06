// Budget: new vs used, for the current layout. Two rows on one shared scale (the budget), each a dithered stack of the
// same categories, so the eye reads the difference as length. Rows are buttons: the chart is also the condition
// control. Values are printed beside every bar (no hover needed); the legend lives in "What you're buying".
import { CATEGORIES } from '@/data/equipment';
import type { Totals } from '@/state/derive';
import { usd } from '@/lib/format';
import { CATEGORY_LEVEL, ditherStyle } from './dither';

interface Props {
  cmp: { new: Totals; used: Totals };
  budget: number | null;
  active: 'new' | 'used';
  onSelect: (c: 'new' | 'used') => void;
}

export function BudgetCompare({ cmp, budget, active, onSelect }: Props) {
  const scale = Math.max(budget ?? 0, cmp.new.cost, cmp.used.cost) * 1.02 || 1;
  const diff = cmp.new.cost - cmp.used.cost;
  const rows = [
    { id: 'new' as const, label: 'New equipment', t: cmp.new },
    { id: 'used' as const, label: 'Used where possible', t: cmp.used },
  ];

  return (
    <figure className="m-0" aria-labelledby="bc-title">
      <div className="section-head">
        <div>
          <h2 id="bc-title" className="h2">New or used?</h2>
          <p className="sub">Same racks, same layout — only the price and finish change. {diff > 0 && <>Used saves about <b className="text-ink font-medium">{usd(diff)}</b> in this estimate.</>}</p>
        </div>
      </div>

      <div className="bc" role="group" aria-label="Equipment condition">
        {rows.map((r) => {
          const on = r.id === active;
          const left = budget !== null ? budget - r.t.cost : null;
          return (
            <button key={r.id} type="button" className="bc-row" aria-pressed={on} data-item={`cond-${r.id}`} onClick={() => onSelect(r.id)}
              aria-label={`${r.label}: ${usd(r.t.cost)}${left !== null ? `, ${usd(Math.abs(left))} ${left >= 0 ? 'left of' : 'over'} the ${usd(budget!)} budget` : ''}. ${on ? 'Selected.' : 'Price with this option.'}`}>
              <span className="bc-head">
                <span className="bc-label"><span className="radio" aria-hidden />{r.label}</span>
                <span className="bc-val num">{usd(r.t.cost)}<small>{left !== null ? (left >= 0 ? ` · ${usd(left)} left` : ` · ${usd(-left)} over`) : ''}</small></span>
              </span>
              <span className="bc-track" aria-hidden>
                <span className="bc-bar">
                  {CATEGORIES.filter((c) => r.t.byCategory[c.id] > 0).map((c) => (
                    <span key={c.id} className="bc-seg" style={{ width: `${(r.t.byCategory[c.id] / scale) * 100}%`, ...ditherStyle(CATEGORY_LEVEL[c.id], 4) }} title={`${c.label}: ${usd(r.t.byCategory[c.id])}`} />
                  ))}
                </span>
                {budget && <span className="bc-budget" style={{ left: `${(budget / scale) * 100}%` }} />}
              </span>
            </button>
          );
        })}
        {budget && <p className="label bc-axis"><span className="inline-block h-3 w-px bg-ink-2 align-middle mr-1.5" />Budget {usd(budget)}</p>}
      </div>
      <figcaption className="plan-note">Illustrative, equipment only. Used stock, condition and compatibility must be confirmed by the supplier; anchors and post guards stay new.</figcaption>
    </figure>
  );
}
