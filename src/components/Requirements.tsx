// The project brief: every quote-relevant field, known or explicitly unknown. Fields the assistant flagged carry the
// orb-coloured dot; fields that just changed flash once.
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { QUOTE_FIELDS, completeness } from '@/state/derive';
import type { RequirementKey } from '@/state/types';
import { pct } from '@/lib/format';
import { useStore } from '@/state/store';
import { prefersReducedMotion } from '@/motion/reduced';

export { formatReq } from '@/state/derive';
import { formatReq } from '@/state/derive';

const ORDER: RequirementKey[] = ['intent', 'floorAreaSqFt', 'budgetUsd', 'location', 'clearHeightFt', 'palletSize', 'palletWeightLb', 'positionsTarget', 'application', 'condition', 'existingManufacturer', 'freightInstall', 'timeline'];
const LABEL = Object.fromEntries(QUOTE_FIELDS.map((f) => [f.key, f.label])) as Record<RequirementKey, string>;

export function Requirements({ compact = false }: { compact?: boolean }) {
  const { state, dispatch, focusPanel } = useStore();
  const r = state.requirements;
  const c = completeness(r);
  const ref = useRef<HTMLDListElement>(null);

  useEffect(() => {
    if (!state.touched.length || !ref.current || prefersReducedMotion()) return;
    const els = state.touched.map((k) => ref.current!.querySelector(`[data-req="${k}"]`)).filter(Boolean);
    const tw = gsap.fromTo(els, { backgroundColor: 'rgba(236,235,230,0.10)' }, { backgroundColor: 'rgba(236,235,230,0)', duration: 1.6, ease: 'power2.out', stagger: 0.1, clearProps: 'backgroundColor' });
    return () => { tw.kill(); };
  }, [state.touched]);

  const list = (
    <dl ref={ref} className={`m-0 ${compact ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-8' : 'mt-3'}`}>
      {ORDER.map((k) => {
        const shown = formatReq(k, r[k]);
        return (
          <div key={k} className="req -mx-1.5 px-1.5 rounded-[3px]" data-req={k} data-flagged={state.flagged.includes(k) && shown === null}>
            <dt>{LABEL[k]}</dt>
            <dd className={shown === null ? 'unknown' : ''}>{shown ?? 'Unknown'}</dd>
          </div>
        );
      })}
    </dl>
  );
  if (compact) return list;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <p className="label">01 / <b>Project brief</b></p>
        <p className="num text-[11px] text-ink-3">{pct(c)} complete</p>
      </div>
      <div className="meter" role="progressbar" aria-label="Brief completeness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(c * 100)}>
        <i style={{ transform: `scaleX(${c})` }} />
      </div>
      {list}
      <div className="mt-4 flex gap-2">
        <button type="button" className="btn btn-sm flex-1" onClick={() => { dispatch({ type: 'enquiry', status: 'editing' }); focusPanel('enquiry'); }}>Edit brief</button>
      </div>
    </div>
  );
}
