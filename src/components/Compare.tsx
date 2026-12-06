// Side-by-side comparison of two catalogue items. The assistant can set the pair; the user can change either side.
import { ITEMS, itemById, categoryById, LOAD_NOTE, type EquipmentItem } from '@/data/equipment';
import { useStore } from '@/state/store';
import { usd } from '@/lib/format';
import { CATEGORY_LEVEL, ditherStyle } from '@/charts/dither';

const COMPARABLE = ITEMS.filter((i) => i.positionsPerUnit > 0 || i.category === 'cantilever');

function Metric({ k, v, sub }: { k: string; v: string; sub?: string }) {
  return (
    <div className="py-2.5 border-b border-line flex items-baseline justify-between gap-3">
      <dt className="text-[12px] text-ink-3">{k}</dt>
      <dd className="m-0 text-right"><span className="num text-[13px]">{v}</span>{sub && <span className="block text-[11px] text-ink-3">{sub}</span>}</dd>
    </div>
  );
}

function Side({ item, side, other }: { item: EquipmentItem; side: 0 | 1; other: string }) {
  const { state, dispatch } = useStore();
  const per = item.positionsPerUnit ? item.unitCost.new / item.positionsPerUnit : null;
  const area = item.positionsPerUnit ? item.footprintSqFt / item.positionsPerUnit : null;
  const set = (id: string) => dispatch({ type: 'compare', itemIds: side === 0 ? [id, other] : [other, id] });
  const ai = state.highlight?.itemIds.includes(item.id);
  return (
    <article className="card p-4 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-6 w-6 rounded-[3px]" style={ditherStyle(CATEGORY_LEVEL[item.category], 6)} aria-hidden />
          <span className="label">{categoryById[item.category].label}</span>
        </span>
        {ai && <span className="chip-dot ai" title="Selected by the assistant" />}
      </div>
      <label className="sr-only" htmlFor={`cmp-${side}`}>Compare item {side + 1}</label>
      <select id={`cmp-${side}`} value={item.id} onChange={(e) => set(e.target.value)}
        className="mt-3 w-full bg-transparent text-[16px] font-semibold tracking-tight text-ink border-0 border-b border-line-2 pb-1.5 cursor-pointer">
        {COMPARABLE.map((i) => <option key={i.id} value={i.id} disabled={i.id === other} className="bg-s1">{i.name}</option>)}
      </select>
      <p className="mt-2 text-[12px] text-ink-3 min-h-[2.5em]">{item.spec}</p>
      <dl className="m-0 mt-1">
        <Metric k="Est. unit cost" v={`${usd(item.unitCost.new)} new`} sub={item.unitCost.used !== null ? `${usd(item.unitCost.used)} used` : 'New only'} />
        <Metric k="Positions per unit" v={item.positionsPerUnit ? String(item.positionsPerUnit) : 'Long goods'} />
        <Metric k="Cost per position" v={per ? usd(per) : '—'} />
        <Metric k="Floor per position" v={area ? `${area.toFixed(1)} sq ft` : '—'} sub="incl. aisle share" />
        <Metric k="Direct access" v={item.selectivity !== null ? `${Math.round(item.selectivity * 100)}%` : 'Per arm'} />
        <Metric k="Load rating" v="Verify" sub="Supplier / engineer" />
      </dl>
      <ul className="m-0 mt-3 p-0 list-none grid gap-1">
        {item.attributes.map((a) => <li key={a} className="text-[12px] text-ink-2 flex gap-2"><span className="text-ink-4" aria-hidden>—</span>{a}</li>)}
      </ul>
    </article>
  );
}

export function Compare() {
  const { state } = useStore();
  const [a, b] = state.compare;
  return (
    <div>
      <p className="mb-3 text-[12px] text-ink-3">{LOAD_NOTE}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Side item={itemById[a]} side={0} other={b} />
        <Side item={itemById[b]} side={1} other={a} />
      </div>
    </div>
  );
}
