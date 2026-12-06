// Scene 06 — Conversion. Ownership: the project becomes a brief the customer can read, edit and take away. One dominant
// action (request a personalized quote); two quiet ones (download the landscape sheets, email a copy) that need
// nothing (download) or only an address (email). Contact details are asked for only after "Request a quote", with
// explicit consent, are marked demo, live only in this component's memory and are never stored or sent. Simulated
// sends never record a "sent"/"submitted" event (measure/catalog.ts).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Drawer } from '@lucasmarkes/hairline/react';
import { buildBrief } from '@/brief/model';
import { SheetPreview } from '@/brief/SheetPreview';
import { buildLeadHandoff, isEmail } from '@/lead/handoff';
import { analyticsMode, hasFired, track } from '@/measure/record';
import type { EventProps } from '@/measure/catalog';
import { takeSnapshot } from '@/scene/snapshot';
import { prefersReducedMotion } from '@/motion/reduced';
import { useStore } from '@/state/store';
import { int, pct, usd } from '@/lib/format';
import { FieldGroups } from '../fields';
import { COPY } from '@/content/copy';
import { CtaBar, SceneHead } from '../ui';

const C = COPY.brief;
const signed = (n: number) => `${n >= 0 ? '+' : '−'}${usd(Math.abs(n))}`;

/** Snapshot + sheets + download, shared by the review and "sent" states. */
function useSheets() {
  const { state, sheetOpen, setSheetOpen } = useStore();
  const b = useMemo(() => buildBrief(state), [state]);
  const [snapshot, setSnapshot] = useState<string | null>(null);
  const date = useMemo(() => new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }), []);
  const shoot = useCallback(() => { const s = takeSnapshot(); if (s) setSnapshot(s); }, []);

  // A still of the 3D view once the racks have settled, and again whenever the plan changes or the preview opens.
  useEffect(() => {
    const t = window.setTimeout(shoot, prefersReducedMotion() ? 60 : 1500);
    return () => window.clearTimeout(t);
  }, [state.lines, shoot]);
  useEffect(() => { if (sheetOpen) shoot(); }, [sheetOpen, shoot]);
  useEffect(() => () => setSheetOpen(false), [setSheetOpen]);

  const download = useCallback(() => {
    shoot();
    track('brief_downloaded', { method: 'print_dialog' });
    requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
  }, [shoot]);
  const close = useCallback(() => setSheetOpen(false), [setSheetOpen]);

  const preview = <SheetPreview open={sheetOpen} onClose={close} onDownload={download} b={b} lines={state.lines} snapshot={snapshot} date={date} />;
  return { b, download, openPreview: () => setSheetOpen(true), preview };
}

function KeepCopy({ download, openPreview }: { download: () => void; openPreview: () => void }) {
  const [mode, setMode] = useState<'closed' | 'open' | 'done'>('closed');
  const [email, setEmail] = useState('');
  const [error, setError] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (mode === 'open') input.current?.focus(); }, [mode]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) { setError(true); input.current?.focus(); return; }
    track('email_brief_requested', { delivery: 'simulated' }); // email_brief_sent is never recorded for a simulation
    setEmail(''); // forget it: nothing is kept
    setError(false);
    setMode('done');
  };

  return (
    <section className="keep" aria-labelledby="keep-h" data-reveal>
      <div className="keep-row">
        <h3 id="keep-h" className="label"><b>{C.take.label}</b></h3>
        <span className="flex-1" />
        <button type="button" className="btn btn-sm" data-cta="download" onClick={download}>{C.take.download}</button>
        <button type="button" className="btn btn-ghost btn-sm" data-cta="preview" onClick={openPreview}>{C.take.preview}</button>
        <button type="button" className="btn btn-ghost btn-sm" data-cta="email" aria-expanded={mode !== 'closed'} onClick={() => setMode((m) => (m === 'closed' ? 'open' : 'closed'))}>{C.take.email}</button>
      </div>
      <p className="fineprint">{C.take.hint}</p>
      {mode === 'open' && (
        <form className="keep-email" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="copy-email">{C.email.label} <span className="chip">Demo</span></label>
            <input ref={input} id="copy-email" name="demo-copy-email" type="email" autoComplete="off" spellCheck={false} value={email}
              aria-invalid={error || undefined} aria-describedby="copy-email-hint copy-email-err"
              onChange={(e) => { setEmail(e.target.value); if (error) setError(false); }} placeholder="name@example.com" />
            <p id="copy-email-hint" className="fineprint">{C.email.hint}</p>
            {error && <p id="copy-email-err" className="field-err" role="alert">{C.email.invalid}</p>}
          </div>
          <div className="keep-email-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setMode('closed'); setEmail(''); setError(false); }}>{C.email.cancel}</button>
            <button type="submit" className="btn btn-sm" data-cta="email-send">{C.email.send}</button>
          </div>
        </form>
      )}
      {mode === 'done' && (
        <p className="keep-done" role="status"><b>{C.email.doneTitle}</b> {C.email.doneBody}</p>
      )}
    </section>
  );
}

function Feedback() {
  const [answer, setAnswer] = useState<string | null>(() => (hasFired('experience_feedback') ? 'answered' : null));
  return (
    <section className="block feedback" aria-labelledby="fb-q" data-reveal>
      <p className="label"><b>{C.feedback.optional}</b></p>
      <p id="fb-q" className="feedback-q">{C.feedback.question}</p>
      {answer ? <p className="fineprint" role="status">{C.feedback.thanks}</p> : (
        <div className="feedback-opts" role="group" aria-labelledby="fb-q">
          {C.feedback.options.map(([id, label]) => (
            <button key={id} type="button" className="btn btn-ghost btn-sm" data-feedback={id}
              onClick={() => { track('experience_feedback', { clarity: id as EventProps['experience_feedback']['clarity'] }); setAnswer(id); }}>{label}</button>
          ))}
        </div>
      )}
    </section>
  );
}

export function Brief() {
  const { state, dispatch, clearConversation } = useStore();
  const { status, notes } = state.enquiry;
  const { b, download, openPreview, preview } = useSheets();
  const t = b.totals;
  const [editing, setEditing] = useState(false);
  const [contact, setContact] = useState({ name: '', email: '', company: '' });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<{ email?: boolean; consent?: boolean }>({});
  const [ref, setRef] = useState<string | null>(null);
  const contactRef = useRef<HTMLFieldSetElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (status === 'editing') contactRef.current?.querySelector('input')?.focus({ preventScroll: false });
  }, [status]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const startQuote = () => {
    track('quote_request_started', { open: b.open.length });
    dispatch({ type: 'enquiry', status: 'editing' });
  };

  const send = () => {
    const err = { email: !isEmail(contact.email), consent: !consent };
    setErrors(err);
    if (err.email || err.consent) {
      contactRef.current?.querySelector<HTMLElement>(err.email ? '#c-email' : '#c-consent')?.focus();
      return;
    }
    // The handoff a supplier would receive. In this prototype it is built, then discarded: nothing is transmitted,
    // so quote_request_submitted is NOT recorded (it needs a real endpoint's acknowledgement).
    const handoff = buildLeadHandoff(state, contact, { shared: consent, text: C.quote.consent }, analyticsMode());
    if (import.meta.env.DEV) console.info('[demo] supplier handoff built and discarded (not sent, not recorded as submitted):', handoff && { ...handoff, contact: '(redacted)' });
    dispatch({ type: 'enquiry', status: 'sending' });
    timer.current = window.setTimeout(() => {
      setRef(b.reference);
      setContact({ name: '', email: '', company: '' }); // forget it: nothing is kept
      setConsent(false);
      dispatch({ type: 'enquiry', status: 'sent' });
    }, 1100);
  };

  if (status === 'sent') {
    return (
      <>
        <div className="scene-body">
          <SceneHead stage="brief" id="sent-title" title={C.doneTitle} sub={C.doneSub} />
          <dl className="brief-dl" data-reveal>
            <div><dt>Demo reference</dt><dd className="num">{ref ?? 'DEMO'}</dd></div>
            <div><dt>Layout</dt><dd>{b.layoutName}{b.edited ? ' (edited)' : ''}</dd></div>
            <div><dt>Illustrative estimate</dt><dd className="num">{usd(t.cost)}</dd></div>
            <div><dt>Open questions for the supplier</dt><dd className="num">{b.open.length}</dd></div>
          </dl>
          {/* Hairline figure: a drawer, filed here — the brief stays in this browser, nothing was shipped. */}
          <figure className="hl-figure hl-filed" data-reveal>
            <Drawer theme="dark" play intensity={0.55} label="A filing cabinet: the brief is filed in this browser, not sent" />
            <figcaption className="label">Filed in this browser · not sent</figcaption>
          </figure>
          <KeepCopy download={download} openPreview={openPreview} />
          <Feedback />
        </div>
        <CtaBar
          secondary={{ label: 'Start over', onClick: () => { clearConversation(); dispatch({ type: 'reset' }); }, item: 'restart' }}
          primary={{ label: C.secondary, onClick: () => { dispatch({ type: 'enquiry', status: 'closed' }); dispatch({ type: 'goStage', stage: 'refine' }); }, item: 'keep' }}
        />
        {preview}
      </>
    );
  }

  const asking = status === 'editing' || status === 'sending';
  return (
    <>
      <div className="scene-body" data-panel="enquiry">
        <SceneHead stage="brief" id="brief-title" title={C.title} sub={C.sub(b.known.length, b.open.length)} />

        <KeepCopy download={download} openPreview={openPreview} />

        <section className="brief-card" aria-labelledby="b-plan" data-reveal>
          <h3 id="b-plan" className="label"><b>The plan</b></h3>
          <p className="brief-lead">
            {b.layoutName} layout{b.edited ? ', edited' : ''} · about {int(t.positions)} spaces in this sketch · {pct(t.selectivity)} reachable · {b.condition} equipment
          </p>
          <p className="fineprint">Drawn on a sample 100 × 100 ft building. Spaces are counted from the sketch, not a capacity.</p>
        </section>

        <section className="brief-card" aria-labelledby="b-req" data-reveal>
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="b-req" className="label"><b>Your requirements</b> · {b.known.length} known</h3>
            <button type="button" className="btn btn-ghost btn-sm" aria-expanded={editing} onClick={() => setEditing((e) => !e)}>{editing ? 'Done' : 'Edit'}</button>
          </div>
          {editing ? <div className="mt-3"><FieldGroups prefix="brief" /></div> : (
            <dl className="brief-dl">
              {b.known.map((r) => <div key={r.key}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}
            </dl>
          )}
        </section>

        <section className="brief-card" aria-labelledby="b-eq" data-reveal>
          <h3 id="b-eq" className="label"><b>Equipment preferences</b> · {b.lines.length} lines</h3>
          <dl className="brief-dl">
            {b.lines.map((l) => (
              <div key={l.id}><dt>{l.qty} × {l.item.name} <span className="text-ink-3">· {l.condition}</span></dt><dd className="num">{usd(l.ext)}</dd></div>
            ))}
            <div className="brief-total"><dt>Illustrative estimate</dt><dd className="num">{usd(t.cost)}</dd></div>
            {b.budget !== null && <div><dt>Against your {usd(b.budget)} budget</dt><dd className="num">{b.budgetDelta! >= 0 ? `${usd(b.budgetDelta!)} left` : `${usd(-b.budgetDelta!)} over`}</dd></div>}
          </dl>
          <h4 className="label brief-sub"><b>{C.breakdownTitle}</b></h4>
          <ul className="brief-break">
            {b.breakdown.map((c) => (
              <li key={c.id}><span>{c.label}</span><span className="brief-bar" style={{ ['--w' as string]: c.share }} aria-hidden /><span className="num">{pct(c.share)}</span></li>
            ))}
          </ul>
          <p className="fineprint">Sample prices, equipment only. Excludes {b.exclusions}. Not a quotation.</p>
        </section>

        <section className="brief-card" aria-labelledby="b-cmp" data-reveal>
          <h3 id="b-cmp" className="label"><b>{C.compareTitle}</b></h3>
          <table className="brief-table">
            <thead><tr><th scope="col">Option</th><th scope="col" className="r">Spaces</th><th scope="col" className="r">Estimate</th><th scope="col" className="r">Vs budget</th></tr></thead>
            <tbody>
              {b.scenarios.map((s) => (
                <tr key={s.id} data-current={s.current || undefined}>
                  <th scope="row">{s.name}{!s.edited && <span className="text-ink-3"> · {s.condition}</span>}{s.current && <span className="sr-only"> (your current choice)</span>}</th>
                  <td className="r num">{int(s.positions)}</td>
                  <td className="r num">{usd(s.cost)}</td>
                  <td className="r num">{s.budgetDelta === null ? '—' : signed(s.budgetDelta)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="fineprint">Same sample building and prices. Change layout or steel in Fine-tune.</p>
        </section>

        <section className="brief-card" aria-labelledby="b-open" data-reveal>
          <h3 id="b-open" className="label"><b>Open questions for the supplier</b> · {b.open.length}</h3>
          {b.open.length === 0 ? <p className="fineprint">None flagged. A supplier will still verify layout, capacity and site conditions.</p> : (
            <ul className="need-list">
              {b.open.map((f) => <li key={f.key} data-flagged={state.flagged.includes(f.key)}><div className="needed-btn"><b>{f.label}</b><span>{f.why}</span></div></li>)}
            </ul>
          )}
          <div className="field mt-4">
            <label htmlFor="brief-notes">Notes for the supplier</label>
            <textarea id="brief-notes" name="notes" autoComplete="off" value={notes} maxLength={1000} onChange={(e) => dispatch({ type: 'enquiryNotes', notes: e.target.value })} placeholder="Anything else: access, forklift type, phasing…" />
          </div>
        </section>

        <section className="brief-card" aria-labelledby="b-next" data-reveal>
          <h3 id="b-next" className="label"><b>{C.nextStepsTitle}</b></h3>
          <ol className="next-steps">
            {C.nextSteps(b.open.length).map(([h, d]) => <li key={h}><b>{h}</b><span>{d}</span></li>)}
          </ol>
        </section>

        {asking && (
          <fieldset ref={contactRef} className="brief-card contact" aria-describedby="contact-note" data-reveal>
            <legend className="label"><b>{C.quote.legend}</b></legend>
            <p id="contact-note" className="demo-note"><span className="chip">Demo</span> These fields are not stored or sent. Use made-up details.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
              <div className="field"><label htmlFor="c-name">Name <span className="text-ink-3">(optional)</span></label><input id="c-name" name="demo-name" autoComplete="off" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="e.g. Sam Rivera" /></div>
              <div className="field"><label htmlFor="c-company">Company <span className="text-ink-3">(optional)</span></label><input id="c-company" name="demo-company" autoComplete="off" value={contact.company} onChange={(e) => setContact({ ...contact, company: e.target.value })} placeholder="e.g. Example Foods" /></div>
              <div className="field sm:col-span-2">
                <label htmlFor="c-email">Email</label>
                <input id="c-email" name="demo-email" type="email" autoComplete="off" spellCheck={false} value={contact.email} aria-invalid={errors.email || undefined} aria-describedby={errors.email ? 'c-email-err' : undefined}
                  onChange={(e) => { setContact({ ...contact, email: e.target.value }); if (errors.email) setErrors({ ...errors, email: false }); }} placeholder="name@example.com" />
                {errors.email && <p id="c-email-err" className="field-err" role="alert">{C.quote.needEmail}</p>}
              </div>
            </div>
            <div className="quote-info">
              <div>
                <p className="label"><b>{C.quote.shareTitle}</b></p>
                <ul className="quote-list">{C.quote.share(b.open.length).map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
              <div>
                <p className="label"><b>{C.quote.nextTitle}</b></p>
                <ol className="quote-list is-num">{C.quote.next.map((s) => <li key={s}>{s}</li>)}</ol>
              </div>
            </div>
            <label className="consent" htmlFor="c-consent">
              <input id="c-consent" type="checkbox" checked={consent} aria-invalid={errors.consent || undefined} aria-describedby="c-consent-note"
                onChange={(e) => { setConsent(e.target.checked); if (errors.consent) setErrors({ ...errors, consent: false }); }} />
              <span>{C.quote.consent}<span id="c-consent-note" className="consent-note">{C.quote.consentNote}</span></span>
            </label>
            {errors.consent && <p className="field-err" role="alert">{C.quote.needConsent}</p>}
          </fieldset>
        )}
        {!asking && <Feedback />}
        <p className="fineprint" data-reveal>Prepared with a simulated assistant from sample data. Final specifications, load capacity and installation need a supplier and a qualified specialist.</p>
      </div>
      {asking ? (
        <CtaBar
          secondary={{ label: 'Cancel', onClick: () => { setErrors({}); dispatch({ type: 'enquiry', status: 'closed' }); }, disabled: status === 'sending', item: 'cancel' }}
          note={C.sendNote}
          primary={{ label: status === 'sending' ? C.sending : C.send, onClick: send, disabled: status === 'sending', item: 'send' }}
        />
      ) : (
        <CtaBar
          secondary={{ label: C.secondary, onClick: () => dispatch({ type: 'goStage', stage: 'refine' }), item: 'keep' }}
          note={C.note}
          primary={{ label: C.primary, onClick: startQuote, item: 'quote' }}
        />
      )}
      {preview}
    </>
  );
}
