// Scene 03 — Understanding. Recognition: the customer's answers reflected back as editable facts, with what is still
// unknown and why it matters. On the right the empty building shows its areas: storage, staging, office, docks.
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Query } from '@lucasmarkes/hairline/react';
import { useStore } from '@/state/store';
import { QUOTE_FIELDS, missingFields } from '@/state/derive';
import { LAYOUTS } from '@/state/scenarios';
import { formatReq } from '@/components/Requirements';
import { prefersReducedMotion } from '@/motion/reduced';
import type { RequirementKey } from '@/state/types';
import { fitFor } from '../intake';
import { FieldGroups } from '../fields';
import { CtaBar, SceneHead } from '../ui';
import { COPY } from '@/content/copy';

export function Understanding() {
  const { state, dispatch } = useStore();
  const [editing, setEditing] = useState(false);
  const known = QUOTE_FIELDS.filter((f) => formatReq(f.key, state.requirements[f.key]) !== null);
  const missing = missingFields(state.requirements);
  const fit = fitFor(state.intake.answers);
  const listRef = useRef<HTMLUListElement>(null);
  const editRef = useRef<HTMLDivElement>(null);

  // Facts that just changed (from an answer, an edit or the assistant) pop once.
  useEffect(() => {
    if (!state.touched.length || !listRef.current || prefersReducedMotion()) return;
    const els = state.touched.map((k) => listRef.current!.querySelector(`[data-known="${k}"]`)).filter(Boolean);
    const tw = gsap.fromTo(els, { scale: 0.9, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.06, clearProps: 'transform,opacity' });
    return () => { tw.progress(1); };
  }, [state.touched]);

  const edit = (key?: RequirementKey) => {
    setEditing(true);
    requestAnimationFrame(() => {
      const el = key ? document.getElementById(`und-${key}`) : editRef.current?.querySelector<HTMLElement>('input, select');
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: 'center', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  };

  return (
    <>
      <div className="scene-body" data-panel="readiness">
        <SceneHead stage="understanding" id="und-title" title="Here's what we know so far"
          sub="Check it's right. Anything unknown stays unknown and goes on the list for the supplier, rather than being guessed." />

        <section aria-labelledby="known-h" className="block">
          <h3 id="known-h" className="label" data-reveal><b>Known</b> · {known.length} of {QUOTE_FIELDS.length}</h3>
          <ul ref={listRef} className="known-list" data-reveal>
            {known.map((f) => (
              <li key={f.key} data-known={f.key}>
                <button type="button" className="known" onClick={() => edit(f.key)} >
                  <span className="known-k">{f.label}</span><span className="sr-only">: </span>
                  <span className="known-v">{formatReq(f.key, state.requirements[f.key])}</span><span className="sr-only">. Edit</span>
                </button>
              </li>
            ))}
          </ul>
          {fit && (
            <p className="fit-note" data-reveal>
              <span className="chip-dot ai flex-none" aria-hidden /><span>From your answers, the <b>{LAYOUTS[fit].plain}</b> layout ({LAYOUTS[fit].label}) is the better place to start.</span>
            </p>
          )}
        </section>

        <section aria-labelledby="needed-h" className="block">
          <div className="needed-head" data-reveal>
            <h3 id="needed-h" className="label"><b>Still needed for a quote</b> · {missing.length}</h3>
            {/* Hairline figure: the question mark turns toward the pointer — open questions, not guesses. */}
            <Query className="hl-figure hl-query" theme="dark" intensity={0.6} label="A question mark that turns toward the pointer" />
          </div>
          <ul className="need-list" data-reveal>
            {missing.slice(0, 4).map((f) => (
              <li key={f.key} data-flagged={state.flagged.includes(f.key)}>
                <button type="button" className="needed-btn" onClick={() => edit(f.key)}>
                  <b>{f.label}</b><span>{f.why}</span>
                </button>
              </li>
            ))}
          </ul>
          {missing.length > 4 && <p className="fineprint" data-reveal>And {missing.length - 4} more, listed in your project brief. You can carry on without them.</p>}
        </section>

        {editing && (
          <section ref={editRef} aria-label="Edit requirements" className="block edit-block">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="label"><b>Edit requirements</b></h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Done</button>
            </div>
            <FieldGroups prefix="und" />
          </section>
        )}
      </div>
      <CtaBar
        secondary={{ label: editing ? COPY.understanding.closeEdit : COPY.understanding.edit, onClick: () => (editing ? setEditing(false) : edit()), item: 'edit' }}
        primary={{ label: COPY.understanding.primary, onClick: () => dispatch({ type: 'goStage', stage: 'discovery' }), item: 'explore' }}
      />
    </>
  );
}
