// Editable equipment shortlist. Native inputs throughout (number field, radio group, checkbox) so it's fully keyboard
// operable; the assistant's highlights pulse rows via data-item.
import { useRef } from 'react';
import { ITEMS, categoryById, ESTIMATE_NOTE, type EquipmentItem } from '@/data/equipment';
import { lineCost, unitCostFor } from '@/state/derive';
import { useStore } from '@/state/store';
import { useHighlightPulse } from '@/motion/hooks';
import { usd } from '@/lib/format';
import { CATEGORY_LEVEL, ditherStyle } from '@/charts/dither';

function Qty({ item }: { item: EquipmentItem }) {
  const { state, dispatch } = useStore();
  const line = state.lines[item.id];
  const set = (qty: number) => dispatch({ type: 'setQty', itemId: item.id, qty });
  return (
    <div className="stepper">
      <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => set(line.qty - 1)}>−</button>
      <input
        type="number" inputMode="numeric" min={0} max={999} value={line.qty}
        aria-label={`${item.name} quantity (${item.unit}s)`}
        onChange={(e) => set(e.target.value === '' ? 0 : Number(e.target.value))}
      />
      <button type="button" aria-label={`Increase ${item.name}`} onClick={() => set(line.qty + 1)}>+</button>
    </div>
  );
}

export function Shortlist() {
  const { state, dispatch } = useStore();
  const ref = useRef<HTMLTableSectionElement>(null);
  const hl = state.highlight;
  useHighlightPulse(ref, hl?.itemIds, hl?.token);

  return (
    <div>
      <div className="overflow-x-auto -mx-1 px-1">
        <table className="table min-w-[680px]">
          <caption className="sr-only">Equipment shortlist. {ESTIMATE_NOTE}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-8"><span className="sr-only">Included</span></th>
              <th scope="col">Item</th>
              <th scope="col" className="w-[116px]">Qty</th>
              <th scope="col" className="w-[112px]">Condition</th>
              <th scope="col" className="text-right w-[108px]">Unit</th>
              <th scope="col" className="text-right w-[84px]">Line est.</th>
            </tr>
          </thead>
          <tbody ref={ref}>
            {ITEMS.map((item) => {
              const line = state.lines[item.id];
              const on = hl?.itemIds.includes(item.id);
              const hasUsed = item.unitCost.used !== null;
              return (
                <tr key={item.id} data-item={item.id} className="row" data-excluded={!line.included || line.qty === 0}>
                  <td className="relative">
                    <span className="row-mark" style={{ transform: on ? 'scaleY(1)' : 'scaleY(0)' }} aria-hidden />
                    <input type="checkbox" className="check" checked={line.included} onChange={() => dispatch({ type: 'toggleIncluded', itemId: item.id })} aria-label={`Include ${item.name}`} />
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="inline-block h-2.5 w-2.5 rounded-[2px] border border-line-2 flex-none" style={ditherStyle(CATEGORY_LEVEL[item.category], 4)} aria-hidden />
                      <span className="label !text-[10px]">{categoryById[item.category].short} · {item.sku}</span>
                      {on && <span className="label !text-ink-2 flex items-center gap-1.5"><span className="chip-dot ai" />{hl?.reason}</span>}
                    </div>
                    <div className="mt-1 text-[13.5px] text-ink">{item.name}</div>
                    <div className="text-[12px] text-ink-3">{item.spec}</div>
                    {item.perParent && <div className="mono text-[10.5px] text-ink-3 mt-0.5">Follows bays × {item.perParent.ratio} unless edited</div>}
                  </td>
                  <td><Qty item={item} /></td>
                  <td>
                    <fieldset className="seg border-0 m-0" aria-label={`${item.name} condition`}>
                      {(['new', 'used'] as const).map((c) => (
                        <label key={c}>
                          <input type="radio" name={`cond-${item.id}`} value={c} checked={line.condition === c} disabled={c === 'used' && !hasUsed}
                            onChange={() => dispatch({ type: 'setCondition', itemId: item.id, condition: c })} />
                          <span>{c === 'new' ? 'New' : 'Used'}</span>
                        </label>
                      ))}
                    </fieldset>
                  </td>
                  <td className="num text-right text-[12.5px] text-ink-2 whitespace-nowrap">{usd(unitCostFor(item, line))}<span className="text-ink-3">/{item.unit}</span></td>
                  <td className="num text-right text-[13px] whitespace-nowrap">{usd(lineCost(item, line))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
