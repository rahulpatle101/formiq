// FORMIQ — art direction study, round 3: copy. Three messaging directions set in the approved identity (E · Pin-screen,
// type pairing D1: Handjet / TASA Orbiter / Uncut Plan8) on the surfaces the founder asked to judge together: landing,
// conversation, CTA progression, data labels, quotation journey and film captions. Dev-only; nothing here touches the
// app. Every figure is computed from the sample data by the app's own functions.
import { useEffect, useMemo, useState } from 'react';
import { usd, int, pct } from '@/lib/format';
import { layoutSummaries, missingFields, QUOTE_FIELDS } from '@/state/derive';
import { INITIAL_REQUIREMENTS } from '@/state/reducer';
import { EXAMPLE_ANSWERS, EXAMPLE_FACTS, intakePatch } from '@/journey/intake';
import { EXCLUSIONS } from '@/data/equipment';
import { prefersReducedMotion } from '@/motion/reduced';
import { useData } from './ArtApp';
import { WordE, SymE } from './marks2';
import { Model } from './Model';
import { AUDIT, CONVERSATION, CRITERIA, DIRECTIONS, END_CARD, FILM_SLOTS, LABELS, LIVE, SCORES, STAGES, type DirId, type Direction, type Figures } from './copy3';

const BUDGET = INITIAL_REQUIREMENTS.budgetUsd!;

function useFigures(): Figures & { denUsed: string; stdCost: number; denCost: number; stdSel: number; denSel: number } {
  const { std, den, cmp } = useData();
  return useMemo(() => {
    const dNew = layoutSummaries('new').find((s) => s.id === 'density')!;
    const dUsed = layoutSummaries('used').find((s) => s.id === 'density')!;
    // The example project (Maria's answers + facts) is what the brief shows in the live app's "See an example".
    const example = { ...INITIAL_REQUIREMENTS, ...intakePatch(EXAMPLE_ANSWERS), ...EXAMPLE_FACTS };
    const open = missingFields(example).length;
    return {
      stdNew: usd(cmp.new.cost), stdUsed: usd(cmp.used.cost), stdSave: usd(cmp.new.cost - cmp.used.cost),
      stdLeft: usd(BUDGET - cmp.new.cost), stdSpaces: int(std.positions),
      denNew: usd(dNew.cost), denUsed: usd(dUsed.cost), denSpaces: int(den.positions), filmSave: usd(dNew.cost - dUsed.cost),
      known: QUOTE_FIELDS.length - missingFields(INITIAL_REQUIREMENTS).length, total: QUOTE_FIELDS.length,
      open, budget: usd(BUDGET), floor: `${int(INITIAL_REQUIREMENTS.floorAreaSqFt!)} sq ft`,
      stdCost: std.cost, denCost: den.cost, stdSel: std.selectivity, denSel: den.selectivity,
    };
  }, [std, den, cmp]);
}
/** In the brief the example project is used, so "known" is total − open there. */
const briefFigures = (f: Figures): Figures => ({ ...f, known: f.total - f.open });

/* ── Shared bits ─────────────────────────────────────────────────────────────────────────────────────────────────── */
function Btn({ kind = 'p', children, small = false }: { kind?: 'p' | 's'; children: React.ReactNode; small?: boolean }) {
  return <span className={`r3-btn r3-btn-${kind}${small ? ' r3-btn-sm' : ''}`}>{children}</span>;
}
const Lock = ({ uid }: { uid: string }) => <span className="r3-lock"><SymE size={16} /><WordE uid={uid} className="r3-lw" /></span>;

/* ── Rows ────────────────────────────────────────────────────────────────────────────────────────────────────────── */
function HeroCell({ d }: { d: Direction }) {
  const h = d.hero;
  return (
    <div className="r3-frame r3-hero">
      <header className="r3-top"><Lock uid={`h-${d.id}`} /><span className="r3-chip">Sample data · Simulated assistant</span></header>
      <div className="r3-hero-vis"><Model d="E" zoom={1.05} label="Illustrative warehouse model on the sample 100 × 100 ft building" /></div>
      <div className="r3-hero-copy">
        <p className="r3-eye">{h.eyebrow}</p>
        <h3 className="r3-title">{h.title[0]} <span>{h.title[1]}</span></h3>
        <p className="r3-sub">{h.sub}</p>
        <div className="r3-ctas"><Btn>{h.primary}</Btn><Btn kind="s">{h.secondary}</Btn></div>
        <p className="r3-reassure">{h.reassure}</p>
      </div>
      <p className="r3-fig">Fig. 01 — sample 100 × 100 ft, illustrative</p>
    </div>
  );
}

function ValueCell({ d }: { d: Direction }) {
  return (
    <div className="r3-frame r3-pad">
      <ul className="r3-values">
        {d.values.map(([t, b], i) => <li key={t}><span className="r3-code">V-0{i + 1}</span><b>{t}</b><p>{b}</p></li>)}
      </ul>
      <p className="r3-k">How it works</p>
      <ol className="r3-how">{d.how.map(([t, b], i) => <li key={t}><span className="r3-num">0{i + 1}</span><b>{t}</b><span>{b}</span></li>)}</ol>
      <p className="r3-k r3-mt">Why buyers would believe it</p>
      <ul className="r3-ev">{d.evidence.map((e) => <li key={e}>{e}</li>)}</ul>
    </div>
  );
}

function ChatCell({ d, f }: { d: Direction; f: Figures }) {
  return (
    <div className="r3-frame r3-chat">
      <header className="r3-chat-h"><span className="r3-orb" aria-hidden />Assistant <em>simulated</em></header>
      <div className="r3-chat-body">
        <p className="r3-starter">{d.chat.starter}</p>
        <p className="r3-msg">{d.chat.intro(f)}</p>
        <p className="r3-user">I need to equip a 10,000 sq. ft. warehouse with a $60,000 budget.</p>
        <div className="r3-reply">
          <p className="r3-noted"><span>Added to brief</span>Floor area · {f.floor}<br />Budget · {f.budget}</p>
          <p className="r3-msg">{d.chat.noted(f)}</p>
          <p className="r3-msg r3-ask">{d.chat.clarify}</p>
        </div>
        <div className="r3-prompts">{d.chat.prompts.map((p) => <span key={p}>{p}</span>)}</div>
      </div>
      <div className="r3-composer"><span>e.g. 24 ft clear height…</span><Btn small>Send</Btn></div>
    </div>
  );
}

function CtaCell({ d }: { d: Direction }) {
  return (
    <div className="r3-frame r3-pad">
      <ol className="r3-flow">
        {STAGES.map((s) => {
          const [p, sec] = d.ctas[s.id];
          return (
            <li key={s.id}>
              <span className="r3-flow-s"><b>{s.label}</b><i>{s.screen}</i></span>
              <span className="r3-flow-b"><Btn small>{p}</Btn>{sec && <Btn small kind="s">{sec}</Btn>}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function QuoteCell({ d, f }: { d: Direction; f: Figures }) {
  const bf = briefFigures(f);
  const q = d.quote;
  return (
    <div className="r3-frame r3-quote">
      <section className="r3-q">
        <p className="r3-k">06 / Brief</p>
        <h4 className="r3-scene">{q.title}</h4>
        <p className="r3-qsub">{q.sub(bf)}</p>
        <p className="r3-excl"><span>ESTIMATE</span>Equipment only. Not included: {EXCLUSIONS.join(', ').toLowerCase()}.</p>
        <Btn>{q.primary}</Btn>
        <p className="r3-next">{q.next}</p>
      </section>
      <section className="r3-q">
        <p className="r3-k">Contact · demo</p>
        <h4 className="r3-h">Where should the quote go?</h4>
        <p className="r3-qsub">Demo: these fields aren’t stored or sent. Use made-up details.</p>
        <div className="r3-fields">{['Name', 'Company', 'Email'].map((x) => <span key={x}><i>{x}</i></span>)}</div>
        <div className="r3-ctas"><Btn small>Send request (demo)</Btn><Btn small kind="s">Cancel</Btn></div>
      </section>
      <section className="r3-q r3-done">
        <p className="r3-k">Sent · simulated</p>
        <h4 className="r3-h">{q.doneTitle}</h4>
        <p className="r3-qsub">{q.doneBody}</p>
      </section>
    </div>
  );
}

function FilmCell({ d, f }: { d: Direction; f: Figures }) {
  const lines = [d.film.problem, ...d.film.captions(f), `${END_CARD.word} — ${END_CARD.line}`];
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  useEffect(() => {
    if (!play) return;
    const id = setInterval(() => setI((n) => (n + 1) % lines.length), 2200);
    return () => clearInterval(id);
  }, [play, lines.length]);
  const reduced = prefersReducedMotion();
  return (
    <div className="r3-film">
      <div className="r3-frame r3-screen" aria-live="polite">
        <div className="r3-bed" aria-hidden>{Array.from({ length: 64 }, (_, k) => <span key={k} style={{ height: `${14 + 60 * Math.abs(Math.sin(k * 0.41 + i) * Math.cos(k * 0.13))}%` }} />)}</div>
        {i === lines.length - 1
          ? <div className="r3-end"><WordE uid={`end-${d.id}`} className="r3-endw" /><p>{END_CARD.line}</p></div>
          : <p key={i} className={`r3-cap${i === 0 ? ' r3-cap-big' : ''}${reduced ? '' : ' r3-cap-in'}`}>{lines[i]}</p>}
        <span className="r3-tc">{FILM_SLOTS[i].t} s</span>
      </div>
      <div className="r3-film-ctl">
        <button type="button" onClick={() => setPlay(!play)} aria-pressed={play}>{play ? 'Pause' : 'Play captions'}</button>
        <span>Static frame; the real film runs the app underneath.</span>
      </div>
      <ol className="r3-slots">
        {FILM_SLOTS.map((s, k) => (
          <li key={s.t} data-on={k === i || undefined}>
            <button type="button" onClick={() => { setPlay(false); setI(k); }}><span className="r3-num">{s.t}</span><b>{lines[k]}</b><i>{s.shot}</i></button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── Shared rows ─────────────────────────────────────────────────────────────────────────────────────────────────── */
function LabelsShared({ f }: { f: ReturnType<typeof useFigures> }) {
  const scale = BUDGET * 1.05;
  return (
    <div className="r3-shared">
      <div className="r3-frame r3-pad">
        <p className="r3-k">Option cards · scene 04</p>
        <div className="r3-opts">
          {[
            { code: 'L-01', name: 'Standard', term: 'selective', spaces: f.stdSpaces, reach: pct(f.stdSel), cost: f.stdNew, on: true, plus: 'Every pallet can be reached directly.', minus: 'Aisles take floor space, so fewer spaces fit.' },
            { code: 'L-02', name: 'More spaces', term: 'drive-in + selective', spaces: f.denSpaces, reach: pct(f.denSel), cost: f.denNew, on: false, plus: 'More pallet spaces from the same floor.', minus: 'Some pallets sit behind others.' },
          ].map((o) => (
            <div key={o.code} className="r3-opt" data-on={o.on || undefined}>
              <span className="r3-code">{o.code}</span>
              {o.on && <span className="r3-badge">Matches your answers</span>}
              <b className="r3-opt-n">{o.name} <em>({o.term})</em></b>
              <dl>
                <div><dt>Pallet spaces <i>SKETCH</i></dt><dd>{o.spaces}</dd></div>
                <div><dt>Reachable directly</dt><dd>{o.reach}</dd></div>
                <div><dt>Equipment, new <i>ESTIMATE</i></dt><dd>{o.cost}</dd></div>
              </dl>
              <p className="r3-pm"><span>+</span>{o.plus}</p><p className="r3-pm"><span>−</span>{o.minus}</p>
            </div>
          ))}
        </div>
        <p className="r3-fine">Spaces are counted from the sketch, not a capacity. A supplier confirms aisles, clearances, load ratings and fire code.</p>
      </div>
      <div className="r3-frame r3-pad">
        <p className="r3-k">Budget bar · scene 05</p>
        <div className="r3-kpis">
          <span><i>Equipment estimate</i><b>{f.stdNew}</b></span>
          <span><i>Left of budget</i><b>{f.stdLeft}</b></span>
          <span><i>Used, same layout</i><b>{f.stdUsed}</b></span>
        </div>
        <div className="r3-bar" role="img" aria-label={`Estimated ${f.stdNew} of a ${usd(BUDGET)} budget`}>
          <span style={{ width: `${(f.stdCost / scale) * 100}%` }} />
          <i style={{ left: `${(BUDGET / scale) * 100}%` }}>Budget {usd(BUDGET)}</i>
        </div>
        <p className="r3-fine">Sample prices, equipment only. Used saves {f.stdSave} on this layout in the sample; a supplier inspects used steel and confirms it matches.</p>
        <p className="r3-k r3-mt">Requirement fields · summary and brief</p>
        <div className="r3-reqs">
          {LABELS.fields.map((x) => (
            <div key={x.label} className="r3-req" data-unk={x.value === null || undefined}>
              <span className="r3-req-l">{x.label}</span>
              <span className="r3-req-v">{x.value ?? 'Unknown'}</span>
              {x.why && <span className="r3-req-w">{x.why}</span>}
            </div>
          ))}
        </div>
      </div>
      <div className="r3-frame r3-pad">
        <p className="r3-k">Label rules</p>
        <ul className="r3-rules">{LABELS.principles.map((p) => <li key={p}>{p}</li>)}</ul>
        <p className="r3-k r3-mt">Assistant: every answer</p>
        <ol className="r3-rules">{CONVERSATION.shape.map((p) => <li key={p}>{p}</li>)}</ol>
        <p className="r3-k r3-mt">Specialist questions (load, safety, permits, fit)</p>
        <p className="r3-guard">{CONVERSATION.guardrail} <b>{CONVERSATION.guardrailAsk}</b></p>
        <p className="r3-fine">Hand-off line: “{CONVERSATION.handoff}” · Add to the used answer: “{CONVERSATION.fitLine}”</p>
        <p className="r3-k r3-mt">Rewrites of today’s assistant lines</p>
        <ul className="r3-rw">{CONVERSATION.rewrites.map((r) => <li key={r.now}><s>{r.now}</s><span>{r.next}</span></li>)}</ul>
      </div>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────────────────────────────────────────────────── */
type Focus = 'all' | DirId;

function Row({ n, title, note, focus, children }: { n: string; title: string; note?: string; focus: Focus; children: (d: Direction) => React.ReactNode }) {
  return (
    <section className="row" aria-labelledby={`r3-${n}`}>
      <header className="row-h"><span className="row-n">{n}</span><h2 id={`r3-${n}`}>{title}</h2>{note && <p>{note}</p>}</header>
      <div className="row-g r3-g" data-focus={focus}>
        {DIRECTIONS.map((d) => (
          <div key={d.id} className="r3-col" hidden={focus !== 'all' && focus !== d.id}>
            <p className="r3-colh"><b>{d.n} · {d.name}</b> {d.lens}</p>
            {children(d)}
          </div>
        ))}
      </div>
    </section>
  );
}

export function Round3() {
  const f = useFigures();
  const [focus, setFocus] = useState<Focus>('all');
  const avg = (k: DirId | 'live') => (SCORES[k].reduce((a, b) => a + b, 0) / SCORES[k].length).toFixed(1);
  return (
    <div className="art r3">
      <header className="art-top">
        <span className="art-brand">FORMIQ <i>Copy · round 3 · for approval</i></span>
        <nav className="art-nav" aria-label="View">
          {(['all', ...DIRECTIONS.map((d) => d.id)] as Focus[]).map((k) => {
            const d = DIRECTIONS.find((x) => x.id === k);
            return <button key={k} type="button" aria-pressed={focus === k} onClick={() => setFocus(k)}>{d ? `${d.n} · ${d.name}` : 'Compare'}</button>;
          })}
          <a className="art-r1" href="?round=2">Round 2</a>
          <a className="art-r1" href="?round=1">Round 1</a>
        </nav>
      </header>

      <section className="r3-intro">
        <div className="r3-story">
          <p className="intro-k">The buyer, in one paragraph</p>
          <p>Dana runs operations for a food distributor moving into a 10,000 sq ft building. She has a budget of about $60,000. Every racking supplier’s form asks her for clear height, pallet weight and how many pallets, and she can answer two of the three. One guide warns her that freight and installation aren’t in the price; another says permits can take longer than the racking. She doesn’t need to hear about AI. She needs to know what to ask for, what it will cost, and what she’s still missing. <em>(Dana is an illustrative persona, not a research participant.)</em></p>
          <p className="intro-k r3-mt">Three needs, three directions</p>
          <ul className="r3-needs">
            {DIRECTIONS.map((d) => <li key={d.id}><b>{d.n} · {d.name}</b><span>{d.need}</span><em>“{d.promise}”</em></li>)}
          </ul>
        </div>
        <aside className="rec2 r3-rec">
          <h2>My pick: <b>1 · Quote-ready</b>.</h2>
          <ul>
            <li><b>It names the job.</b> Buyers come to a racking site to get a price. “Every racking quote starts with the same questions” is true, checkable against any supplier form, and says “racking” and “quote” in the first line.</li>
            <li><b>Every claim is a working feature.</b> The three questions, the unknowns list and the brief all exist today. Nothing promises a real price, capacity or reply time.</li>
            <li><b>It sells the pilot too.</b> A brief that arrives with the supplier’s questions answered is exactly what a supplier would measure (fewer follow-up emails). Buyer need and business case point the same way.</li>
            <li><b>Watch-out:</b> it’s the longest headline. In the app’s 40% panel it needs the display size capped at three lines. 2 · Trade-off sets best in Handjet and makes the best film; 3 · Whole cost has the strongest research behind it, but leads with prices that are all sample data.</li>
            <li><b>What doesn’t change:</b> screens, steps, buttons’ positions, the simulated assistant’s logic. Only words. The fixes in 01 apply whichever direction you pick.</li>
          </ul>
        </aside>
      </section>

      <section className="row" aria-labelledby="r3-01">
        <header className="row-h"><span className="row-n">01</span><h2 id="r3-01">Audit of today’s copy</h2><p>What ships now (direction A). “Fix” items are errors to correct whatever you choose.</p></header>
        <div className="r3-live">
          <span className="r3-code">LIVE</span>
          <p><b>{LIVE.hero.title.join(' ')}</b> {LIVE.hero.sub}</p>
          <span className="r3-btns"><Btn small>{LIVE.hero.primary}</Btn><Btn small kind="s">{LIVE.hero.secondary}</Btn></span>
        </div>
        <table className="r3-audit">
          <thead><tr><th>Where</th><th>Now</th><th>Problem</th><th>Proposed</th><th /></tr></thead>
          <tbody>{AUDIT.map((a) => <tr key={a.where + a.now}><td>{a.where}</td><td>{a.now}</td><td>{a.issue}</td><td>{a.fix}</td><td><span className={`r3-tag r3-tag-${a.kind}`}>{a.kind}</span></td></tr>)}</tbody>
        </table>
      </section>

      <section className="row" aria-labelledby="r3-02">
        <header className="row-h"><span className="row-n">02</span><h2 id="r3-02">What buyers and suppliers actually say</h2><p>Desk research, 2026-12-05. New this round; earlier findings are in docs/COPY_DIRECTION.md §1.</p></header>
        <div className="r3-research">
          {[
            ['Permits are the hidden timeline', '“Permits will be required for most pallet racking projects”, 3–7 weeks, plus 2–3 weeks for drawings and seismic calcs. Many cities set thresholds by rack height.', 'Supplier planning guide; Brea, Boise, Fresno city pages'],
            ['Quotes aren’t comparable by default', 'Give every supplier identical specs for “true apples-to-apples comparisons”. Compare “cost per pallet stored”.', 'SJF; MH-USA price guide'],
            ['The price leaves things out', 'Opening numbers often exclude layout and engineering, freight, unloading, permits, seismic review, column protection and installation.', 'MH-USA; AK Material Handling'],
            ['Start from the pallet', 'Buyers focus on beam length, “but the pallet itself is the better starting point”. Estimators ask pallet size, weight and how many to store.', 'MH-USA; Cisco-Eagle estimator'],
            ['“It fits” isn’t “it’s rated”', 'Forum buyers report mismatched teardrop parts fitting “with some persuasion”; sellers say check specs before mixing brands.', 'Garage Journal thread; used-rack sellers'],
            ['Lead time depends on the rack', 'Selective “24 hours to 6 weeks”, drive-in 6–10 weeks in one supplier’s guide.', 'Cisco-Eagle FAQ (vendor figure)'],
          ].map(([h, b, s]) => <div key={h} className="r3-find"><b>{h}</b><p>{b}</p><i>{s}</i></div>)}
        </div>
        <p className="r3-fine">Most sources are supplier pages with a sales interest; none is buyer interviews. Reddit still blocks automated reading. What this changes in copy: permits and freight become named open items, field labels move to buyer words, and nothing implies a used part “fits”.</p>
      </section>

      <Row n="03" title="Landing hero" note="Approved type at the app’s proportions. Second sentence dimmed, as in the live app." focus={focus}>{(d) => <HeroCell d={d} />}</Row>
      <Row n="04" title="Value lines & how it works" note="The three lines below the hero, which the live landing doesn’t show yet." focus={focus}>{(d) => <ValueCell d={d} />}</Row>
      <Row n="05" title="Conversation" note="Starter, the film’s first message, the reply and the next question. Figures computed from the sample." focus={focus}>{(d) => <ChatCell d={d} f={f} />}</Row>
      <Row n="06" title="CTA progression" note="One main action per screen; the second always goes back or sideways. Labels name the next screen." focus={focus}>{(d) => <CtaCell d={d} />}</Row>
      <Row n="07" title="Quotation journey" note="Brief → contact (demo only) → simulated confirmation. Brief figures use the example project." focus={focus}>{(d) => <QuoteCell d={d} f={f} />}</Row>
      <Row n="08" title="45-second film captions" note="Same timing slots as /demo/. The saving is the More spaces layout’s, as in the film." focus={focus}>{(d) => <FilmCell d={d} f={f} />}</Row>

      <section className="row" aria-labelledby="r3-09">
        <header className="row-h"><span className="row-n">09</span><h2 id="r3-09">Data labels & assistant rules · all directions</h2><p>One system whichever direction wins. Shown with today’s sample figures.</p></header>
        <LabelsShared f={f} />
      </section>

      <section className="row" aria-labelledby="r3-10">
        <header className="row-h"><span className="row-n">10</span><h2 id="r3-10">Scorecard</h2><p>1–5, my judgement, not buyer testing.</p></header>
        <table className="r3-audit r3-score">
          <thead><tr><th>Criterion</th><th>Live A</th>{DIRECTIONS.map((d) => <th key={d.id}>{d.n} · {d.name}</th>)}</tr></thead>
          <tbody>
            {CRITERIA.map((c, i) => <tr key={c}><td>{c}</td><td>{SCORES.live[i]}</td>{DIRECTIONS.map((d) => <td key={d.id}>{SCORES[d.id][i]}</td>)}</tr>)}
            <tr className="r3-avg"><td>Average</td><td>{avg('live')}</td>{DIRECTIONS.map((d) => <td key={d.id}>{avg(d.id)}</td>)}</tr>
          </tbody>
        </table>
        <div className="r3-risks">{DIRECTIONS.map((d) => <p key={d.id}><b>{d.n} · {d.name} risk.</b> {d.risk}</p>)}</div>
      </section>

      <footer className="art-foot">Temporary study page, dev only, not part of the build. FORMIQ is a concept: all figures are illustrative sample data computed by the app’s own functions; the assistant is a deterministic simulation. Nothing on this page is live in the app until approved.</footer>
    </div>
  );
}
