// Structured quotation enquiry. Assembles from the shared state, stays editable, and "sends" only in simulation:
// nothing is transmitted, and the confirmation says so.
import { useEffect, useRef, useState } from 'react';
import { ITEMS, categoryById, EXCLUSIONS, SAMPLE_PROJECT } from '@/data/equipment';
import { QUOTE_FIELDS, missingFields, totals, unitCostFor } from '@/state/derive';
import type { RequirementKey, Requirements } from '@/state/types';
import { useStore } from '@/state/store';
import { useReveal } from '@/motion/hooks';
import { int, usd } from '@/lib/format';

type FieldDef = { key: RequirementKey; kind: 'number' | 'text' | 'select'; suffix?: string; options?: string[]; placeholder?: string };

const GROUPS: { title: string; fields: FieldDef[] }[] = [
  { title: 'Site', fields: [
    { key: 'floorAreaSqFt', kind: 'number', suffix: 'sq ft' },
    { key: 'clearHeightFt', kind: 'number', suffix: 'ft', placeholder: 'Underside of sprinklers' },
    { key: 'location', kind: 'text', placeholder: 'City, state' },
  ] },
  { title: 'Storage', fields: [
    { key: 'application', kind: 'text', placeholder: 'e.g. palletised dry goods' },
    { key: 'palletSize', kind: 'text', placeholder: 'e.g. 48×40 in' },
    { key: 'palletWeightLb', kind: 'number', suffix: 'lb', placeholder: 'Heaviest expected' },
    { key: 'positionsTarget', kind: 'number', placeholder: 'Pallet positions' },
  ] },
  { title: 'Preferences', fields: [
    { key: 'intent', kind: 'select', options: ['buy', 'sell', 'service'] },
    { key: 'condition', kind: 'select', options: ['new', 'used', 'either'] },
    { key: 'existingManufacturer', kind: 'text', placeholder: 'If adding to existing rack' },
    { key: 'freightInstall', kind: 'select', options: ['required', 'not required', 'unsure'] },
  ] },
  { title: 'Commercial', fields: [
    { key: 'budgetUsd', kind: 'number', suffix: 'USD' },
    { key: 'timeline', kind: 'text', placeholder: 'e.g. within 8 weeks' },
  ] },
];

const LABEL = Object.fromEntries(QUOTE_FIELDS.map((f) => [f.key, f])) as Record<RequirementKey, (typeof QUOTE_FIELDS)[number]>;

function Field({ f }: { f: FieldDef }) {
  const { state, dispatch } = useStore();
  const v = state.requirements[f.key];
  const missing = v === null;
  const id = `enq-${f.key}`;
  const commit = (raw: string) => {
    const value = raw.trim() === '' ? null : f.kind === 'number' ? Number(raw) : raw;
    dispatch({ type: 'patchRequirements', patch: { [f.key]: value } as Partial<Requirements>, source: 'user' });
  };
  return (
    <div className="field" data-missing={missing} data-reveal>
      <label htmlFor={id}>{LABEL[f.key].label}{f.suffix ? ` · ${f.suffix}` : ''}</label>
      {f.kind === 'select' ? (
        <select id={id} name={f.key} value={v === null ? '' : String(v)} onChange={(e) => commit(e.target.value)}>
          <option value="">Unknown</option>
          {f.options!.map((o) => <option key={o} value={o}>{o[0].toUpperCase() + o.slice(1)}</option>)}
        </select>
      ) : (
        // Uncontrolled + commit on blur/Enter: typing never fights validation, and invalid input simply isn't stored.
        <input id={id} name={f.key} autoComplete="off" key={`${f.key}-${String(v)}`} type={f.kind === 'number' ? 'number' : 'text'} inputMode={f.kind === 'number' ? 'numeric' : undefined}
          defaultValue={v === null ? '' : String(v)} placeholder={f.placeholder ?? 'Unknown'}
          onBlur={(e) => { if (e.target.value !== (v === null ? '' : String(v))) commit(e.target.value); }}
          onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} />
      )}
      {missing && <span className="hint">{LABEL[f.key].why}</span>}
    </div>
  );
}

export function Enquiry() {
  const { state, dispatch } = useStore();
  const { status, notes } = state.enquiry;
  const ref = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const opener = useRef<Element | null>(null);
  const [ref_, setRef] = useState<string | null>(null);
  const t = totals(state.lines);
  const missing = missingFields(state.requirements);
  const lines = ITEMS.filter((i) => state.lines[i.id].included && state.lines[i.id].qty > 0);

  useReveal(ref, status, { y: 10, stagger: 0.035 });

  useEffect(() => {
    if (status === 'editing' && !opener.current) { opener.current = document.activeElement; headRef.current?.focus({ preventScroll: true }); }
  }, [status]);

  const close = () => {
    dispatch({ type: 'enquiry', status: 'closed' });
    const o = opener.current as HTMLElement | null;
    opener.current = null;
    o?.focus?.({ preventScroll: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && status === 'editing') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const send = () => {
    dispatch({ type: 'enquiry', status: 'sending' });
    window.setTimeout(() => {
      // Deterministic-looking reference; clearly a demo reference, not a ticket in any system.
      setRef(`DEMO-${String(Math.round(t.cost) % 9973).padStart(4, '0')}-${String(lines.length).padStart(2, '0')}`);
      dispatch({ type: 'enquiry', status: 'sent' });
    }, 1100);
  };

  if (status === 'closed') return null;

  if (status === 'sent') {
    return (
      <section className="enquiry" aria-labelledby="sent-title">
        <div ref={ref} className="max-w-[560px] mx-auto px-6 py-16">
          <p className="label" data-reveal>Simulation complete</p>
          <h2 id="sent-title" className="mt-3 text-[28px] font-semibold tracking-tight leading-tight" data-reveal tabIndex={-1}>Enquiry prepared — not sent.</h2>
          <p className="mt-4 text-ink-2" data-reveal>
            This is a demo. Nothing was transmitted, stored on a server or shared with any business. In a real deployment this is where the structured brief would be handed to a human sales team for review.
          </p>
          <dl className="mt-6 m-0" data-reveal>
            <div className="req"><dt>Demo reference</dt><dd>{ref_}</dd></div>
            <div className="req"><dt>Lines</dt><dd>{lines.length}</dd></div>
            <div className="req"><dt>Illustrative estimate</dt><dd>{usd(t.cost)}</dd></div>
            <div className="req"><dt>Details still unknown</dt><dd>{missing.length}</dd></div>
          </dl>
          <div className="mt-8 flex gap-2" data-reveal>
            <button type="button" className="btn" onClick={() => dispatch({ type: 'enquiry', status: 'editing' })}>Back to draft</button>
            <button type="button" className="btn btn-primary" onClick={close}>Return to dashboard</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="enquiry" aria-labelledby="enq-title" role="region">
      <div ref={ref} className="px-6 py-6 max-md:px-4">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-line">
          <div>
            <p className="label" data-reveal>06 / <b>Quotation enquiry</b> · draft</p>
            <h2 id="enq-title" ref={headRef} tabIndex={-1} className="mt-2 text-[22px] font-semibold tracking-tight outline-none" data-reveal>Review your project brief</h2>
            <p className="mt-1 text-[13px] text-ink-3 max-w-[60ch]" data-reveal>
              Fields left empty stay <span className="text-ink-2">Unknown</span> — they're listed for the supplier rather than guessed. Edits update the whole dashboard.
            </p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm flex-none" onClick={close} aria-label="Close enquiry (Esc)">Close</button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-8 mt-6">
          <div className="grid gap-7">
            {GROUPS.map((g) => (
              <fieldset key={g.title} className="border-0 p-0 m-0">
                <legend className="label mb-3" data-reveal><b>{g.title}</b></legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{g.fields.map((f) => <Field key={f.key} f={f} />)}</div>
              </fieldset>
            ))}
            <div className="field" data-reveal>
              <label htmlFor="enq-notes">Notes for the supplier</label>
              <textarea id="enq-notes" name="notes" autoComplete="off" value={notes} maxLength={1000} onChange={(e) => dispatch({ type: 'enquiryNotes', notes: e.target.value })} placeholder="Anything else: access constraints, forklift type, phasing…" />
            </div>
          </div>

          <aside className="grid gap-6 content-start">
            <div data-reveal>
              <p className="label mb-2"><b>Equipment preferences</b> · {lines.length} lines</p>
              <ul className="m-0 p-0 list-none">
                {lines.map((i) => (
                  <li key={i.id} className="req">
                    <dt>{state.lines[i.id].qty} × {i.name} <span className="text-ink-3">· {state.lines[i.id].condition}</span></dt>
                    <dd>{usd(unitCostFor(i, state.lines[i.id]) * state.lines[i.id].qty)}</dd>
                  </li>
                ))}
                <li className="req"><dt className="!text-ink">Illustrative estimate</dt><dd className="!text-[13px]">{usd(t.cost)}</dd></li>
              </ul>
              <p className="mt-2 text-[11.5px] text-ink-3">
                {int(t.positions)} positions · {categoryById.selective.short} and others · excl. {EXCLUSIONS.join(', ').toLowerCase()}. Sample project: {SAMPLE_PROJECT.name}.
              </p>
            </div>

            <div data-reveal>
              <p className="label mb-2"><b>Missing technical information</b> · {missing.length}</p>
              {missing.length === 0 ? (
                <p className="text-[13px] text-ink-2">Nothing flagged. A supplier will still verify layout, capacity and site conditions.</p>
              ) : (
                <ul className="m-0 p-0 list-none">
                  {missing.map((f) => (
                    <li key={f.key} className="req !grid-cols-1 !gap-0.5" data-flagged={state.flagged.includes(f.key)}>
                      <dt>{f.label}</dt>
                      <dd className="!text-left !font-sans !text-[11.5px] !text-ink-3">{f.why}</dd>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card p-4" data-reveal>
              <p className="text-[12px] text-ink-2">Prepared by a simulated assistant from sample data. Final specifications, load capacity and installation require verification by the supplier and a qualified specialist.</p>
              <div className="mt-4 flex gap-2">
                <button type="button" className="btn flex-1" onClick={close}>Cancel</button>
                <button type="button" className="btn btn-primary flex-[1.6]" onClick={send} disabled={status === 'sending'} aria-describedby="send-note">
                  {status === 'sending' ? 'Preparing…' : 'Simulate request'}
                </button>
              </div>
              <p id="send-note" className="mt-2 label !text-[9.5px]">Nothing is sent · demo only</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
