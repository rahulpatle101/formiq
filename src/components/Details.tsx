// Tier 4 — the working detail: line items, compare, cost table, assumptions. Collapsed by default so the page leads with
// answers. Content stays mounted (just hidden) so highlights and pulses keep their targets; when the assistant points
// at a panel inside, that panel opens, and any panel the assistant touched carries the AI dot in its summary.
import { useEffect, useState, type ReactNode } from 'react';
import { itemById } from '@/data/equipment';
import { useStore } from '@/state/store';
import { Shortlist } from './Shortlist';
import { Compare } from './Compare';

export type DetailId = 'items' | 'compare';

function Disclosure({ id, title, summary, ai, open, onToggle, children }: { id: DetailId; title: string; summary: ReactNode; ai?: boolean; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <div className="disclosure" data-open={open} data-detail={id}>
      <h3 className="m-0">
        <button type="button" className="disclosure-btn" aria-expanded={open} aria-controls={`d-${id}`} onClick={onToggle}>
          <span className="disclosure-title">{title}{ai && <span className="chip-dot ai" title="Changed by the assistant" />}</span>
          <span className="disclosure-sum">{summary}</span>
          <span className="chev" aria-hidden />
        </button>
      </h3>
      <div id={`d-${id}`} className="disclosure-body" inert={!open} aria-hidden={!open}>
        <div className="disclosure-inner">{children}</div>
      </div>
    </div>
  );
}

export function Details() {
  const { state, ping } = useStore();
  const [open, setOpen] = useState<Record<DetailId, boolean>>({ items: false, compare: false });
  const toggle = (id: DetailId) => setOpen((o) => ({ ...o, [id]: !o[id] }));
  const hl = state.highlight;

  // The assistant pointing at a detail panel opens it.
  useEffect(() => {
    if (ping?.panel === 'shortlist') setOpen((o) => ({ ...o, items: true }));
    if (ping?.panel === 'compare') setOpen((o) => ({ ...o, compare: true }));
  }, [ping]);

  const included = Object.values(state.lines).filter((l) => l.included && l.qty > 0).length;
  const used = Object.values(state.lines).filter((l) => l.included && l.qty > 0 && l.condition === 'used').length;
  const [a, b] = state.compare;

  return (
    <div className="disclosures">
      <Disclosure id="items" title="Edit the equipment list" open={open.items} onToggle={() => toggle('items')} ai={!!hl?.itemIds.length}
        summary={<>{included} of {Object.keys(state.lines).length} included{used ? ` · ${used} used` : ''}{state.edited ? ' · edited' : ''}</>}>
        <Shortlist />
      </Disclosure>
      <Disclosure id="compare" title="Compare two rack types" open={open.compare} onToggle={() => toggle('compare')} ai={!!hl && (hl.itemIds.includes(a) || hl.itemIds.includes(b))}
        summary={<>{itemById[a].name} vs {itemById[b].name}</>}>
        <Compare />
      </Disclosure>
    </div>
  );
}
