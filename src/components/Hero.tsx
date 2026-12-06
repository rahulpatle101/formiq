// Tier 1 — the answer. One sentence the buyer came for ("how much storage does my budget get me?"), built from live
// state, with the budget bar underneath as its proof. This is the thing the assistant visibly moves.
import { SAMPLE_PROJECT } from '@/data/equipment';
import type { Totals } from '@/state/derive';
import { useCountUp } from '@/motion/hooks';
import { int, pct, usd } from '@/lib/format';
import { RodField } from '@/charts/RodField';

function Num({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const shown = useCountUp(value);
  return <span className={`kpi-value ${className ?? ''}`}>{format(shown)}</span>;
}

export function Hero({ t, budget, ready, onReadiness }: { t: Totals; budget: number | null; ready: { done: number; total: number; flagged: number }; onReadiness: () => void }) {
  const left = budget !== null ? budget - t.cost : null;
  const over = left !== null && left < 0;

  return (
    <div className="hero">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p className="eyebrow">
          {SAMPLE_PROJECT.name} · {int(SAMPLE_PROJECT.floorAreaSqFt)} sq ft<span className="only-sm"> · Fictional data · Simulated AI</span>
        </p>
        <button type="button" className="ready-pill" onClick={onReadiness} aria-label={`Quote readiness: ${ready.done} of ${ready.total} details known${ready.flagged ? `, ${ready.flagged} flagged by the assistant` : ''}. Jump to quote readiness.`}>
          <span className="ready-ring" style={{ ['--p' as string]: ready.done / ready.total }} aria-hidden />
          Ready to quote <b className="num">{ready.done}/{ready.total}</b>
          {ready.flagged > 0 && <span className="inline-flex items-center gap-1.5 text-ink-2"><span className="chip-dot ai" />{ready.flagged} flagged</span>}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">About {int(t.positions)} pallet spaces in the sketch, for {usd(t.cost)}</p>
      <h1 className="hero-title">
        <span className="hero-approx">~</span><Num value={t.positions} format={int} /> pallet spaces
        <span className="hero-for"> for <Num value={t.cost} format={usd} /></span>
      </h1>
      <p className="hero-sub">
        {left === null ? 'Budget unknown' : over
          ? <><b>{usd(-left)}</b> over your {usd(budget!)} budget</>
          : <><b>{usd(left)}</b> under your {usd(budget!)} budget</>}
        <span className="sep" aria-hidden>·</span>{t.selectivity >= 0.999 ? 'every pallet within reach' : `${pct(t.selectivity)} of pallets within reach`}
        <span className="sep" aria-hidden>·</span>spaces counted from the sketch, not a capacity
      </p>
      <RodField positions={t.positions} selectivity={t.selectivity} />
    </div>
  );
}
