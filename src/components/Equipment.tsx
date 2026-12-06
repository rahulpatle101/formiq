// "What you're buying": the budget bar says how the money splits; the tiles under it say what each slice actually
// is — a drawing, a plain name, one line of explanation, and the number. The tiles double as the bar's table view.
import { CATEGORIES, ITEMS, type CategoryId } from '@/data/equipment';
import type { Line } from '@/state/types';
import type { Totals } from '@/state/derive';
import { int, pct, usd } from '@/lib/format';
import { CATEGORY_LEVEL, ditherStyle } from '@/charts/dither';
import { EquipmentIllustration } from './illustrations';

const PLAIN: Record<CategoryId, { name: string; what: string }> = {
  selective: { name: 'Standard pallet racks', what: 'Shelving for pallets. Every pallet can be picked directly.' },
  driveIn: { name: 'Drive-in racks', what: 'Forklifts drive in; pallets stack several deep.' },
  cantilever: { name: 'Long-item racks', what: 'Arms with no front posts, for pipe, lumber or sheet.' },
  decking: { name: 'Wire shelf decks', what: 'Mesh panels across the beams so loads can’t fall through.' },
  accessories: { name: 'Safety & fittings', what: 'Post guards, end guards, anchors and spacers.' },
};

// What you'd count on the floor for each category (decks and fittings are counted by their own unit).
function countFor(cat: CategoryId, lines: Record<string, Line>) {
  const items = ITEMS.filter((i) => i.category === cat && lines[i.id]?.included && lines[i.id].qty > 0);
  if (!items.length) return null;
  const main = items[0];
  const qty = items.filter((i) => i.unit === main.unit).reduce((n, i) => n + lines[i.id].qty, 0);
  return `${int(qty)} ${main.unit}${qty === 1 ? '' : 's'}${items.length > 1 && cat !== 'accessories' ? ' + extras' : ''}`;
}

export function Equipment({ t, budget, lines, emphasis }: { t: Totals; budget: number | null; lines: Record<string, Line>; emphasis: CategoryId[] }) {
  const left = budget !== null ? budget - t.cost : null;
  const over = left !== null && left < 0;
  const scale = Math.max(budget ?? 0, t.cost) || 1;
  const parts = CATEGORIES.map((c) => ({ ...c, value: t.byCategory[c.id] }));
  const anyEmphasis = emphasis.length > 0;

  return (
    <div>
      <div className="section-head">
        <div>
          <h2 className="h2">What you’re buying</h2>
          <p className="sub">Where the {usd(t.cost)} goes, and what each part is.</p>
        </div>
        <p className="label hide-sm">{budget ? (over ? `${usd(-left!)} over budget` : `${usd(left!)} left of ${usd(budget)}`) : 'No budget'}</p>
      </div>

      <div className="relative" role="img" aria-label={`Estimated ${usd(t.cost)} split across categories${budget ? ` against a ${usd(budget)} budget` : ''}.`}>
        <div className="flex h-5 gap-[2px]">
          {parts.filter((p) => p.value > 0).map((p) => (
            <div key={p.id} title={`${p.label}: ${usd(p.value)}`} className="budget-seg h-full rounded-[2px] transition-[flex-grow,opacity] duration-700 ease-[var(--ease-out)]"
              style={{ flexGrow: p.value / scale, flexBasis: 0, ...ditherStyle(CATEGORY_LEVEL[p.id], 4), opacity: anyEmphasis && !emphasis.includes(p.id) ? 0.3 : 1 }} />
          ))}
          {left !== null && left > 0 && <div title={`Unallocated: ${usd(left)}`} className="h-full rounded-[2px] border border-line-2 transition-[flex-grow] duration-700" style={{ flexGrow: left / scale, flexBasis: 0 }} />}
        </div>
      </div>

      <ul className="kit-grid">
        {parts.map((p) => {
          const on = emphasis.includes(p.id);
          const count = countFor(p.id, lines);
          return (
            <li key={p.id} className="kit" data-empty={p.value === 0} data-on={on} data-dim={anyEmphasis && !on}>
              <div className="kit-art">
                <EquipmentIllustration id={p.id} className="kit-svg" />
                <span className="kit-swatch" style={ditherStyle(CATEGORY_LEVEL[p.id], 4)} aria-hidden />
                {on && <span className="chip-dot ai absolute right-2.5 top-2.5" title="Highlighted by the assistant" />}
              </div>
              <p className="kit-name">{PLAIN[p.id].name}</p>
              <p className="kit-what">{PLAIN[p.id].what}</p>
              <p className="kit-nums">
                {p.value > 0 ? <><span className="num">{usd(p.value)}</span><span className="text-ink-3">{count} · {pct(p.value / t.cost)}</span></> : <span className="text-ink-3">Not in this layout</span>}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="plan-note">Illustrative prices for equipment only. Freight, installation, permits and tax are extra. Load ratings come from the manufacturer or an engineer.</p>
    </div>
  );
}
