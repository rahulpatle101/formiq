// Scene 01 — Arrival. Curiosity: a finished warehouse turning slowly beside one promise and one clear next step.
// Nothing is asked of the customer yet, least of all contact details.
import { useMemo } from 'react';
import { useStore } from '@/state/store';
import { COPY } from '@/content/copy';
import { conditionCompare, totals } from '@/state/derive';
import { int, usdK } from '@/lib/format';
import { CtaBar } from '../ui';

const C = COPY.arrival;
const PROOF = C.proof;

/** One line that reads the sample layout in the 3D view, so the value is shown, not claimed. Every figure is computed. */
function ProofStrip() {
  const { state } = useStore();
  const f = useMemo(() => {
    const t = totals(state.lines);
    const cmp = conditionCompare(state.lines);
    return { spaces: int(t.positions), newCost: usdK(cmp.new.cost), usedCost: usdK(cmp.used.cost) };
  }, [state.lines]);
  return (
    <p className="arrival-proof" data-reveal>
      <span className="arrival-proof-k">{PROOF.label}</span>
      <span>{PROOF.spaces(f.spaces)}</span>
      <span>{PROOF.newCost(f.newCost)}</span>
      <span>{PROOF.usedCost(f.usedCost)}</span>
    </p>
  );
}

export function Arrival() {
  const { dispatch } = useStore();
  return (
    <>
      <div className="scene-body">
        <p className="label" data-reveal>{C.eyebrow}</p>
        <h1 className="arrival-title" tabIndex={-1} data-scene-title>
          <span data-reveal>{C.title[0]}</span>
          <span data-reveal className="arrival-dim">{C.title[1]}</span>
        </h1>
        <p className="arrival-sub" data-reveal>{C.sub}</p>
        <ProofStrip />
        <ol className="how" aria-label="How it works" data-reveal>
          {C.how.map((t, i) => (
            <li key={t}>
              <span className="how-n num">{String(i + 1).padStart(2, '0')}</span>
              <b>{t}</b>
            </li>
          ))}
        </ol>
        <p className="fineprint" data-reveal>{C.disclosure}</p>
      </div>
      <CtaBar
        primary={{ label: C.primary, onClick: () => dispatch({ type: 'goStage', stage: 'intake' }), item: 'plan' }}
        secondary={{ label: C.secondary, onClick: () => dispatch({ type: 'loadExample' }), item: 'example' }}
      />
    </>
  );
}
