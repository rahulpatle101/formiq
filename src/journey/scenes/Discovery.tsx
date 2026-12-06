// Scene 04 — Discovery. Delight: two illustrative layouts assemble in 3D. Each card says, in plain words, what you
// gain and what you give up; the one that matches the customer's answers carries a "Matches your answers" badge.
import { useMemo } from 'react';
import { useStore } from '@/state/store';
import { CATEGORIES } from '@/data/equipment';
import { LAYOUTS, LAYOUT_IDS } from '@/state/scenarios';
import { layoutSummaries, totals } from '@/state/derive';
import { RodField } from '@/charts/RodField';
import { CATEGORY_LEVEL, ditherStyle } from '@/charts/dither';
import { int, pct, usd } from '@/lib/format';
import { fitFor } from '../intake';
import { COPY } from '@/content/copy';
import { CtaBar, SceneHead } from '../ui';

const C = COPY.discovery;

const TRADE: Record<string, { gain: string; give: string }> = {
  selective: { gain: 'Every pallet can be reached directly. Best for many different products.', give: 'Aisles take floor space, so fewer spaces fit.' },
  density: { gain: 'More pallet spaces from the same floor.', give: 'Some pallets sit behind others. Best for a few products in bulk.' },
};

export function ScenarioCards() {
  const { state, dispatch } = useStore();
  const summaries = useMemo(() => layoutSummaries(state.condition), [state.condition]);
  const fit = fitFor(state.intake.answers);
  return (
    <div className="scenarios" role="group" aria-label="Layout options" data-panel="scene">
      {LAYOUT_IDS.map((id) => {
        const s = summaries.find((x) => x.id === id)!;
        const on = state.layout === id && !state.edited;
        return (
          <button key={id} type="button" className="scenario" aria-pressed={on} data-item={`layout-${id}`} data-reveal onClick={() => dispatch({ type: 'setLayout', layout: id })}>
            <span className="scenario-top">
              <span className="radio" aria-hidden />
              <span className="scenario-name">{LAYOUTS[id].plain}<span className="sr-only">, </span><span className="pick-tech">{LAYOUTS[id].label}</span></span>
              {fit === id && <span className="fit-badge"><span className="sr-only">, </span><span className="chip-dot ai" />{C.match}</span>}
            </span>
            <span className="scenario-nums">
              <span className="sr-only">, </span><span><b className="num">{int(s.positions)}</b> {C.spaces}</span>
              <span className="sr-only">, </span><span><b className="num">{pct(s.selectivity)}</b> reachable</span>
              <span className="sr-only">, </span><span><b className="num">{usd(s.cost)}</b> {state.condition}</span>
            </span>
            <span className="scenario-trade"><span className="sr-only">, </span><span>+ {TRADE[id].gain}</span> <span>− {TRADE[id].give}</span></span>
          </button>
        );
      })}
    </div>
  );
}

export function Discovery() {
  const { state, dispatch } = useStore();
  const t = useMemo(() => totals(state.lines), [state.lines]);
  const cats = CATEGORIES.filter((c) => t.byCategory[c.id] > 0);
  return (
    <>
      <div className="scene-body">
        <SceneHead stage="discovery" id="disc-title" title={C.title}
          sub={<>{C.sub}{state.requirements.floorAreaSqFt && state.requirements.floorAreaSqFt !== 10_000 ? C.yourArea(int(state.requirements.floorAreaSqFt)) : ''}{C.pick}</>} />
        <ScenarioCards />

        <section className="block" aria-label="Pallet spaces" data-reveal>
          <RodField positions={t.positions} selectivity={t.selectivity} />
        </section>

        <section className="block" aria-labelledby="kit-h" data-panel="equipment">
          <h3 id="kit-h" className="label" data-reveal><b>What it's made of</b> · illustrative, {state.condition} equipment</h3>
          <ul className="kit-list" data-reveal>
            {cats.map((c) => (
              <li key={c.id} data-emph={state.highlight?.categories?.includes(c.id) ?? false}>
                <span className="kit-sw" style={ditherStyle(CATEGORY_LEVEL[c.id], 4)} aria-hidden />
                <span className="kit-l">{c.label}</span>
                <span className="num">{usd(t.byCategory[c.id])}</span>
              </li>
            ))}
            <li className="kit-total"><span /><span className="kit-l">Illustrative total</span><span className="num">{usd(t.cost)}</span></li>
          </ul>
          <p className="fineprint" data-reveal>Spaces are counted from the sketch, not a capacity. A supplier confirms aisles, clearances, load ratings and fire code.</p>
        </section>
      </div>
      <CtaBar
        secondary={{ label: C.secondary, onClick: () => dispatch({ type: 'goStage', stage: 'understanding' }), item: 'change' }}
        primary={{ label: C.primary, onClick: () => dispatch({ type: 'goStage', stage: 'refine' }), item: 'compare' }}
      />
    </>
  );
}
