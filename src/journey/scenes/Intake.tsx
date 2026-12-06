// Scene 02 — Engagement. Reassurance: one question at a time, tap to answer, "not sure" always allowed. Each answer
// flies into "So far", so the customer sees their words becoming the plan. The composer below takes free text too.
import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useStore } from '@/state/store';
import { INTAKE, type IntakeId } from '../intake';
import { prefersReducedMotion } from '@/motion/reduced';
import { COPY } from '@/content/copy';
import { CtaBar, SceneHead } from '../ui';

export function Intake() {
  const { state, dispatch } = useStore();
  const { step, answers } = state.intake;
  const q = INTAKE[Math.min(step, INTAKE.length - 1)];
  const from = useRef<{ id: IntakeId; rect: DOMRect } | null>(null);
  const soFar = useRef<HTMLUListElement>(null);
  const qRef = useRef<HTMLDivElement>(null);

  const answer = (id: IntakeId, option: string, el: HTMLElement) => {
    from.current = { id, rect: el.getBoundingClientRect() };
    dispatch({ type: 'answerIntake', id, option });
  };

  // FLIP: the chosen answer travels from the option into the "So far" list; the next question rises in.
  useLayoutEffect(() => {
    const f = from.current;
    from.current = null;
    if (!f || prefersReducedMotion()) return;
    const chip = soFar.current?.querySelector<HTMLElement>(`[data-answer="${f.id}"]`);
    const tl = gsap.timeline();
    if (chip) {
      const to = chip.getBoundingClientRect();
      tl.from(chip, { x: f.rect.left - to.left, y: f.rect.top - to.top, scale: Math.min(1.25, f.rect.width / Math.max(1, to.width)), transformOrigin: 'left top', duration: 0.55, ease: 'power3.out', clearProps: 'transform' }, 0);
    }
    if (qRef.current) tl.from(qRef.current.children, { y: 14, opacity: 0, duration: 0.45, ease: 'power3.out', stagger: 0.05, clearProps: 'transform,opacity' }, 0.12);
    return () => { tl.progress(1); };
  }, [step, answers]);

  const answered = INTAKE.filter((x) => answers[x.id]);
  return (
    <>
      <div className="scene-body">
        <SceneHead stage="intake" id="intake-title" title={COPY.intake.title} sub={COPY.intake.sub} />

        <div ref={qRef} className="intake-q" key={q.id} role="group" aria-labelledby={`q-${q.id}`}>
          <p className="label num">Question {INTAKE.indexOf(q) + 1} of {INTAKE.length}</p>
          <h3 id={`q-${q.id}`} className="intake-question">{q.question}</h3>
          <p className="intake-why">{q.why}</p>
          <div className="options">
            {q.options.map((o) => (
              <button key={o.id} type="button" className="option" aria-pressed={answers[q.id] === o.id} data-option={`${q.id}-${o.id}`}
                onClick={(e) => answer(q.id, o.id, e.currentTarget)}>
                <span className="option-dot" aria-hidden />{o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="so-far" aria-live="polite">
          <p className="label">So far</p>
          {answered.length === 0 ? <p className="so-far-empty">Your answers will appear here.</p> : (
            <ul ref={soFar} className="so-far-list">
              {answered.map((x) => (
                <li key={x.id} data-answer={x.id}>
                  <button type="button" className="chip chip-btn" onClick={() => dispatch({ type: 'intakeStep', step: INTAKE.indexOf(x) })} aria-label={`${x.question} ${x.options.find((o) => o.id === answers[x.id])?.label}. Change this answer.`}>
                    <span className="chip-dot" />{x.options.find((o) => o.id === answers[x.id])?.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {answered.length === 0 && <ul ref={soFar} className="so-far-list" />}
        </div>
      </div>
      <CtaBar
        secondary={step > 0
          ? { label: COPY.intake.previous, onClick: () => dispatch({ type: 'intakeStep', step: step - 1 }) }
          : { label: 'Back', onClick: () => dispatch({ type: 'goStage', stage: 'arrival' }) }}
        primary={answered.length === INTAKE.length
          ? { label: COPY.intake.done, onClick: () => dispatch({ type: 'goStage', stage: 'understanding' }), item: 'summary' }
          : { label: COPY.intake.skip, onClick: () => dispatch({ type: 'skipIntake' }), item: 'skip', quiet: true }}
      />
    </>
  );
}
