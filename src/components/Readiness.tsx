// Tier 3 — "am I ready to ask for a quote?". What's known reads as progress (chips), what's missing reads as a short,
// prioritised to-do with the reason a supplier needs it. Flagged fields (assistant asked for them) rise to the top.
// The full 13-field brief stays one click away.
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { QUOTE_FIELDS, missingFields } from '@/state/derive';
import { useStore } from '@/state/store';
import { prefersReducedMotion } from '@/motion/reduced';
import { Requirements, formatReq } from './Requirements';

const TOP = 3;

export function Readiness() {
  const { state, dispatch, focusPanel } = useStore();
  const r = state.requirements;
  const [all, setAll] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const missing = missingFields(r);
  const known = QUOTE_FIELDS.filter((f) => !missing.includes(f)).reverse(); // intent, area, budget first
  const needed = [...missing].sort((a, b) => Number(state.flagged.includes(b.key)) - Number(state.flagged.includes(a.key)));
  const done = QUOTE_FIELDS.length - missing.length;

  // Newly known facts flash once as they land.
  useEffect(() => {
    if (!state.touched.length || !ref.current || prefersReducedMotion()) return;
    const els = state.touched.map((k) => ref.current!.querySelector(`[data-known="${k}"]`)).filter(Boolean);
    if (!els.length) return;
    const tw = gsap.fromTo(els, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)', stagger: 0.06, clearProps: 'transform,opacity' });
    return () => { tw.kill(); };
  }, [state.touched]);

  const open = () => { dispatch({ type: 'enquiry', status: 'editing' }); focusPanel('enquiry'); };

  return (
    <div ref={ref}>
      <div className="section-head">
        <div>
          <h2 className="h2">Get a quote</h2>
          <p className="sub">Tell the assistant about your site, or fill it in yourself. Then send it to a supplier.</p>
        </div>
        <p className="readiness-count"><span className="num">{done}</span><span className="text-ink-3"> / {QUOTE_FIELDS.length}</span></p>
      </div>
      <div className="steps" role="progressbar" aria-label="Quote readiness" aria-valuemin={0} aria-valuemax={QUOTE_FIELDS.length} aria-valuenow={done}>
        {QUOTE_FIELDS.map((f, i) => <i key={f.key} data-on={i < done} />)}
      </div>

      <div className="known-row">
        <span className="label">You’ve told us</span>
        <ul className="known">
          {known.map((f) => (
            <li key={f.key} data-known={f.key} className="chip"><span className="text-ink-3">{f.label}</span> {formatReq(f.key, r[f.key])}</li>
          ))}
        </ul>
      </div>
      <p className="label mt-6 mb-2.5">The supplier will ask next</p>
      {needed.length === 0 ? (
        <p className="text-ink-2 text-[13px]">Everything a supplier asks for is filled in.</p>
      ) : (
        <ol className="needed">
          {needed.slice(0, TOP).map((f) => (
            <li key={f.key} data-flagged={state.flagged.includes(f.key)}>
              <span className="needed-label">{f.label}</span>
              <span className="needed-why">{f.why}</span>
            </li>
          ))}
        </ol>
      )}
      {needed.length > TOP && <p className="mt-2.5 text-[12.5px] text-ink-3">+ {needed.length - TOP} more needed</p>}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-primary" onClick={open}>Prepare quote request</button>
        <button type="button" className="btn btn-ghost" aria-expanded={all} aria-controls="brief-all" onClick={() => setAll((v) => !v)}>
          {all ? 'Hide the full list' : `See all ${QUOTE_FIELDS.length}`}
        </button>
      </div>
      <div id="brief-all" hidden={!all} className="mt-4 max-w-[640px]"><Requirements compact /></div>
    </div>
  );
}
