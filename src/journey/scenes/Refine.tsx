// Scene 05 — Refinement. Control: try new vs used and the other layout, ask the assistant, edit the list. Every change
// is listed in plain words with an Undo, so trying things costs nothing.
import { useMemo } from 'react';
import { useStore } from '@/state/store';
import { LAYOUTS, LAYOUT_IDS } from '@/state/scenarios';
import { conditionCompare } from '@/state/derive';
import { BudgetCompare } from '@/charts/BudgetCompare';
import { Details } from '@/components/Details';
import { SUGGESTED_QUESTIONS } from '@/ai/simulated';
import { CtaBar, SceneHead } from '../ui';
import { COPY } from '@/content/copy';

export function ChangeLog() {
  const { state, dispatch } = useStore();
  const recent = [...state.history].reverse().slice(0, 4);
  return (
    <section className="block" aria-labelledby="changes-h" data-reveal>
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="changes-h" className="label"><b>What changed</b></h3>
        <button type="button" className="btn btn-sm" data-cta="undo" disabled={!state.history.length} onClick={() => dispatch({ type: 'undo' })}
          aria-label={state.history.length ? `Undo: ${state.history[state.history.length - 1].label}` : 'Nothing to undo'}>Undo</button>
      </div>
      {state.lastChange?.summary.startsWith('Undid') && <p className="changes-undid" role="status">{state.lastChange.summary}</p>}
      {recent.length === 0 ? <p className="fineprint">Nothing yet. Changes you or the assistant make are listed here.</p> : (
        <ol className="changes" aria-live="polite">
          {recent.map((h, i) => (
            <li key={`${state.history.length - i}-${h.label}`} data-source={h.source}>
              <span className={`chip-dot ${h.source === 'ai' ? 'ai' : ''}`} aria-hidden />
              <span>{h.label}</span>
              <span className="changes-who">{h.source === 'ai' ? 'assistant' : 'you'}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export function Refine() {
  const { state, dispatch, ask, busy } = useStore();
  const cmp = useMemo(() => conditionCompare(state.lines), [state.lines]);
  return (
    <>
      <div className="scene-body">
        <SceneHead stage="refine" id="ref-title" title="Fine-tune it"
          sub="Try new or used equipment, switch layouts, or ask a question. Every change is listed, and you can undo it." />

        <div className="seg-row" role="group" aria-label="Layout" data-reveal>
          {LAYOUT_IDS.map((id) => (
            <button key={id} type="button" className="seg-btn" aria-pressed={state.layout === id && !state.edited} data-item={`layout-${id}`}
              onClick={() => dispatch({ type: 'setLayout', layout: id })}>{LAYOUTS[id].plain}<span className="pick-tech">{LAYOUTS[id].label}</span></button>
          ))}
        </div>

        <section className="block" data-panel="charts" data-reveal>
          <BudgetCompare cmp={cmp} budget={state.requirements.budgetUsd} active={state.condition} onSelect={(c) => dispatch({ type: 'setPresetCondition', condition: c })} />
        </section>

        <ChangeLog />

        <section className="block" aria-labelledby="ask-h" data-reveal>
          <h3 id="ask-h" className="label"><b>Ask about it</b></h3>
          <ul className="prompts">
            {SUGGESTED_QUESTIONS.map((q) => (
              <li key={q}><button type="button" disabled={busy} onClick={() => ask(q)}>{q}</button></li>
            ))}
          </ul>
        </section>

        <section className="block" data-panel="details" data-reveal>
          <Details />
        </section>
      </div>
      <CtaBar
        secondary={{ label: COPY.refine.secondary, onClick: () => dispatch({ type: 'goStage', stage: 'discovery' }) }}
        primary={{ label: COPY.refine.primary, onClick: () => dispatch({ type: 'goStage', stage: 'brief' }), item: 'review' }}
      />
    </>
  );
}
