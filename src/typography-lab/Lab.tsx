// FORMIQ — Typography lab (temporary, dev-only page). Evaluates real, licence-verified UNCUT.wtf fonts inside the
// FORMIQ environment: the same tokens, the same rod wordmark, the same 3D warehouse and orb as the app.
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { FONTS, FONT, PAIRINGS, BASELINE, ALL_SYSTEMS, RANKED, CRIT_LABEL, WEIGHTS, perfScore, total, fontKb, type Role, type RoleStyle, type System, type Pairing, type Criterion } from './data';
import { Brand, Hero, Conversation, Technical, Workspace, TitleCards, Tester } from './Specimens';
import { MotionStudies } from './Motion';
import { CopySurface, CopyNotes, dirOf } from './Copy';
import { DIRECTIONS, SURFACES, type SurfaceId } from './copyData';
import { measureFigures } from './measure';

const ROLES: { id: Role; label: string; hint: string }[] = [
  { id: 'display', label: 'Display', hint: 'Headlines, brand, film' },
  { id: 'ui', label: 'Functional', hint: 'Interface, body, buttons' },
  { id: 'tech', label: 'Technical', hint: 'Numbers, labels, data' },
];
const VIEWS = [
  { id: 'pairings', label: 'Pairings' }, { id: 'A', label: 'A · Brand' }, { id: 'B', label: 'B · Hero' }, { id: 'C', label: 'C · Conversation' },
  { id: 'D', label: 'D · Data' }, { id: 'E', label: 'E · Workspace' }, { id: 'F', label: 'F · Title cards' }, { id: 'W', label: 'Copy' }, { id: 'M', label: 'Motion' },
  { id: 'T', label: 'Tester' }, { id: 'S', label: 'Scores' }, { id: 'R', label: 'Research' },
] as const;
type View = (typeof VIEWS)[number]['id'];
type Side = { pid: string; sys: System };

const clone = (s: System): System => JSON.parse(JSON.stringify(s));
const sysOf = (pid: string) => clone((ALL_SYSTEMS.find((p) => p.id === pid) ?? BASELINE).sys);
const pairOf = (pid: string) => ALL_SYSTEMS.find((p) => p.id === pid) ?? BASELINE;

/** Role styles become CSS custom properties on the frame; every specimen reads only these. */
export function vars(sys: System): CSSProperties {
  const v: Record<string, string> = {};
  (['display', 'ui', 'tech'] as Role[]).forEach((role) => {
    const s = sys[role]; const f = FONT[s.font]; const k = role[0];
    const axes = Object.entries(s.axes).filter(([tag]) => f.axes.some((a) => a.tag === tag));
    v[`--${k}-ff`] = `'${f.family}', ui-sans-serif, system-ui, sans-serif`;
    v[`--${k}-w`] = String(s.wght);
    v[`--${k}-k`] = String(s.size);
    v[`--${k}-ls`] = `${s.ls}em`;
    v[`--${k}-lh`] = String(s.lh);
    v[`--${k}-vs`] = axes.length ? axes.map(([t, n]) => `'${t}' ${n}`).join(', ') : 'normal';
    v[`--${k}-tt`] = s.upper ? 'uppercase' : 'none';
  });
  return v as CSSProperties;
}

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  const v = (p.get('v') as View) || 'pairings';
  return { view: v, l: p.get('l') || (v === 'W' ? 'D1' : 'D2'), dl: p.get('dl') || 'R', dr: p.get('dr') || 'now', s: (p.get('s') as SurfaceId) || 'hero', r: p.get('r') || 'E0', cmp: p.get('cmp') === '1', w: p.get('w') === 'm' ? 'm' : 'd', t: p.get('t') === 'light' ? 'light' : 'dark' } as const;
}

export function Lab() {
  const h = useMemo(readHash, []);
  const [view, setView] = useState<View>(h.view);
  const [L, setL] = useState<Side>({ pid: h.l, sys: sysOf(h.l) });
  const [R, setR] = useState<Side>({ pid: h.r, sys: sysOf(h.r) });
  const [active, setActive] = useState<'L' | 'R'>('L');
  const [cmp, setCmp] = useState<boolean>(h.cmp);
  const [width, setWidth] = useState<'d' | 'm'>(h.w);
  const [theme, setTheme] = useState<'dark' | 'light'>(h.t);
  const [panel, setPanel] = useState(() => window.innerWidth > 900 && h.view !== 'W');
  const [dir, setDir] = useState({ L: h.dl, R: h.dr });
  const [surface, setSurface] = useState<SurfaceId>(h.s);

  useEffect(() => {
    const p = new URLSearchParams({ v: view, l: L.pid, r: R.pid, ...(cmp ? { cmp: '1' } : {}), ...(width === 'm' ? { w: 'm' } : {}), ...(theme === 'light' ? { t: 'light' } : {}), ...(view === 'W' ? { dl: dir.L, dr: dir.R, s: surface } : {}) });
    history.replaceState(null, '', `#${p}`);
  }, [view, L.pid, R.pid, cmp, width, theme, dir, surface]);

  const side = active === 'R' && cmp ? R : L;
  const setSide = active === 'R' && cmp ? setR : setL;
  const load = (pid: string, which: 'L' | 'R' = active) => (which === 'R' ? setR : setL)({ pid, sys: sysOf(pid) });
  const setRole = (role: Role, patch: Partial<RoleStyle>) => setSide((s) => ({ ...s, sys: { ...s.sys, [role]: { ...s.sys[role], ...patch } } }));

  const frameView = !['pairings', 'S', 'R'].includes(view);
  return (
    <div className="tl" data-panel={panel ? 'open' : 'closed'}>
      <header className="tl-top">
        <div className="tl-id">
          <span className="tl-id-mark" aria-hidden>Aa</span>
          <div><strong>FORMIQ · Typography lab</strong><span>Temporary study · real UNCUT.wtf fonts · not in the build</span></div>
        </div>
        <nav className="tl-views" aria-label="Specimens">
          {VIEWS.map((v) => <button key={v.id} type="button" className={view === v.id ? 'is-on' : ''} aria-pressed={view === v.id} onClick={() => { setView(v.id); if (v.id === 'W') load('D1', 'L'); }}>{v.label}</button>)}
        </nav>
        <div className="tl-toggles">
          <Seg label="Compare" value={cmp ? 'on' : 'off'} opts={[['off', 'Single'], ['on', 'Side by side']]} onChange={(v) => setCmp(v === 'on')} />
          <Seg label="Width" value={width} opts={[['d', 'Desktop'], ['m', 'Mobile']]} onChange={(v) => setWidth(v as 'd' | 'm')} />
          <Seg label="Theme" value={theme} opts={[['dark', 'Dark'], ['light', 'Light']]} onChange={(v) => setTheme(v as 'dark' | 'light')} />
          <button type="button" className="tl-btn" aria-expanded={panel} onClick={() => setPanel(!panel)}>{panel ? 'Hide controls' : 'Show controls'}</button>
        </div>
      </header>

      <div className="tl-body">
        {panel && (
          <aside className="tl-panel" aria-label="Type controls">
            {cmp && (
              <div className="tl-which">
                <Seg label="Editing" value={active} opts={[['L', `Left · ${L.pid}`], ['R', `Right · ${R.pid}`]]} onChange={(v) => setActive(v as 'L' | 'R')} />
              </div>
            )}
            <label className="tl-field">
              <span>Pairing</span>
              <select value={side.pid} onChange={(e) => load(e.target.value, cmp ? active : 'L')}>
                {['A', 'B', 'C', 'D', 'E'].map((t) => (
                  <optgroup key={t} label={`${t} · ${PAIRINGS.find((p) => p.territory === t)!.tName}`}>
                    {PAIRINGS.filter((p) => p.territory === t).map((p) => <option key={p.id} value={p.id}>{p.id} — {p.name}</option>)}
                  </optgroup>
                ))}
                <optgroup label="Reference"><option value="E0">E0 — Current app (Hubot × Mona × Martian)</option></optgroup>
              </select>
            </label>
            <p className="tl-rationale">{pairOf(side.pid).rationale}</p>
            <button type="button" className="tl-btn tl-reset" onClick={() => load(side.pid, cmp ? active : 'L')}>Reset to pairing defaults</button>
            {ROLES.map((role) => <RoleControls key={role.id} role={role} s={side.sys[role.id]} onChange={(p) => setRole(role.id, p)} />)}
          </aside>
        )}

        <main className="tl-main" id="main">
          {view === 'pairings' && <PairingGrid theme={theme} onOpen={(pid) => { load(pid, 'L'); setView('A'); }} />}
          {view === 'S' && <Scores onOpen={(pid) => { load(pid, 'L'); setView('A'); }} />}
          {view === 'R' && <Research />}
          {view === 'W' && (
            <div className="cp-bar">
              <Seg label="Surface" value={surface} opts={SURFACES.map((x) => [x.id, x.label])} onChange={(v) => setSurface(v as SurfaceId)} />
              <span className="cp-bar-note">Set in {pairOf(L.pid).name}. Turn on “Side by side” to compare two directions. Docs: docs/COPY_DIRECTION.md</span>
            </div>
          )}
          {frameView && (
            <div className={`tl-stage ${cmp ? 'is-cmp' : ''} w-${width}`}>
              {(cmp ? [['L', L], ['R', R]] as const : [['L', L]] as const).map(([k, s]) => (
                <section key={k} className={`tl-col ${cmp && active === k ? 'is-active' : ''}`} aria-label={`${k === 'L' ? 'Left' : 'Right'} — ${pairOf(s.pid).name}`}>
                  <div className="tl-col-head">
                    <button type="button" className="tl-col-pick" onClick={() => setActive(k)} aria-pressed={active === k}>
                      <b>{s.pid}</b> {pairOf(s.pid).name}
                    </button>
                    <span>{fontsLine(s.sys)}</span>
                  </div>
                  {view === 'W' && <Seg label={`Copy direction, ${k === 'L' ? 'left' : 'right'}`} value={dir[k]} opts={DIRECTIONS.map((d) => [d.id, d.id === 'now' ? 'Current' : d.id === 'R' ? 'Recommended' : `${d.id} · ${d.name}`])} onChange={(v) => setDir((o) => ({ ...o, [k]: v }))} />}
                  <div className="tl-frame-wrap">
                    <div className="tl-frame" data-theme={theme} style={vars(s.sys)}>
                      {view === 'A' && <Brand />}
                      {view === 'B' && <Hero theme={theme} />}
                      {view === 'C' && <Conversation />}
                      {view === 'D' && <Technical sys={s.sys} />}
                      {view === 'E' && <Workspace />}
                      {view === 'F' && <TitleCards sys={s.sys} />}
                      {view === 'W' && <CopySurface d={dirOf(dir[k])} surface={surface} theme={theme} />}
                      {view === 'M' && <MotionStudies sys={s.sys} />}
                      {view === 'T' && <Tester sys={s.sys} />}
                    </div>
                  </div>
                  {view === 'W' && <CopyNotes d={dirOf(dir[k])} />}
                </section>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const fontsLine = (sys: System) => [...new Set(Object.values(sys).map((s) => FONT[s.font].name.replace(' (current)', '')))].join(' · ');

function Seg({ label, value, opts, onChange }: { label: string; value: string; opts: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="tl-seg" role="group" aria-label={label}>
      {opts.map(([v, t]) => <button key={v} type="button" aria-pressed={value === v} className={value === v ? 'is-on' : ''} onClick={() => onChange(v)}>{t}</button>)}
    </div>
  );
}

function Slider({ label, min, max, step, value, onChange, fmt = (n) => String(n) }: { label: string; min: number; max: number; step: number; value: number; onChange: (n: number) => void; fmt?: (n: number) => string }) {
  return (
    <label className="tl-slider">
      <span>{label}</span><output>{fmt(value)}</output>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}

function RoleControls({ role, s, onChange }: { role: (typeof ROLES)[number]; s: RoleStyle; onChange: (p: Partial<RoleStyle>) => void }) {
  const f = FONT[s.font];
  const pick = (id: string) => {
    const nf = FONT[id];
    const w = nf.weights.range ? Math.min(Math.max(s.wght, nf.weights.range[0]), nf.weights.range[1]) : nf.weights.list!.reduce((a, b) => (Math.abs(b - s.wght) < Math.abs(a - s.wght) ? b : a));
    onChange({ font: id, wght: w, axes: Object.fromEntries(nf.axes.map((a) => [a.tag, a.def])) });
  };
  return (
    <fieldset className="tl-role">
      <legend><b>{role.label}</b><span>{role.hint}</span></legend>
      <label className="tl-field">
        <span className="sr-only">{role.label} font</span>
        <select value={s.font} onChange={(e) => pick(e.target.value)}>
          {(['Sans Serif', 'Serif', 'Display', 'Monospace'] as const).map((c) => (
            <optgroup key={c} label={c}>{FONTS.filter((x) => x.cls === c).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>
          ))}
        </select>
      </label>
      <div className="tl-meta">{f.weights.range ? `wght ${f.weights.range[0]}–${f.weights.range[1]}` : `static ${f.weights.list!.join(' / ')}`}{f.axes.map((a) => ` · ${a.tag} ${a.min}–${a.max}`)}{f.baseline ? '' : ` · ${fontKb(f.id)} KB`}</div>
      {f.weights.range
        ? <Slider label="Weight" min={f.weights.range[0]} max={f.weights.range[1]} step={1} value={s.wght} onChange={(n) => onChange({ wght: n })} />
        : f.weights.list!.length > 1
          ? <div className="tl-slider"><span>Weight</span><Seg label={`${role.label} weight`} value={String(s.wght)} opts={f.weights.list!.map((w) => [String(w), String(w)])} onChange={(v) => onChange({ wght: +v })} /></div>
          : <div className="tl-slider is-static"><span>Weight</span><output>{s.wght} · only cut</output></div>}
      {f.axes.map((a) => (
        <Slider key={a.tag} label={a.label} min={a.min} max={a.max} step={a.max - a.min <= 2 ? 0.05 : 0.5} value={s.axes[a.tag] ?? a.def} onChange={(n) => onChange({ axes: { ...s.axes, [a.tag]: n } })} />
      ))}
      <Slider label="Size" min={0.6} max={1.6} step={0.01} value={s.size} onChange={(n) => onChange({ size: n })} fmt={(n) => `${Math.round(n * 100)}%`} />
      <Slider label="Tracking" min={-0.08} max={0.2} step={0.005} value={s.ls} onChange={(n) => onChange({ ls: n })} fmt={(n) => `${(n * 1000).toFixed(0)}/1000 em`} />
      <Slider label="Line height" min={0.8} max={2} step={0.01} value={s.lh} onChange={(n) => onChange({ lh: n })} fmt={(n) => n.toFixed(2)} />
      <label className="tl-check"><input type="checkbox" checked={!!s.upper} onChange={(e) => onChange({ upper: e.target.checked })} /> Uppercase</label>
    </fieldset>
  );
}

/* ── Overview: all ten pairings on the same three lines ─────────────────────────────────────────────────────────── */
function PairingGrid({ theme, onOpen }: { theme: string; onOpen: (pid: string) => void }) {
  return (
    <div className="tl-page">
      <div className="tl-page-head">
        <h1>Ten pairings, five territories</h1>
        <p>Each card is set in that pairing's actual fonts. Open one to see it across every specimen. Scores are on the Scores tab; the current app's system (E0) sits last for reference.</p>
      </div>
      <div className="tl-grid">
        {[...PAIRINGS, BASELINE].map((p) => (
          <button type="button" key={p.id} className="tl-card" onClick={() => onOpen(p.id)}>
            <div className="tl-frame tl-card-frame" data-theme={theme} style={vars(p.sys)}>
              <span className="r-t pc-eyebrow">{p.id} / {p.tName}</span>
              <span className="r-d pc-title">Intelligence takes shape.</span>
              <span className="r-u pc-body">Discover, visualize and configure the right equipment for your business. All through a conversation.</span>
              <span className="pc-data"><span className="r-t">10,000 FT²</span><span className="r-t">$48,500</span><span className="r-t">$38,900</span></span>
            </div>
            <div className="tl-card-foot"><b>{p.name}</b><span>{fontsLine(p.sys)}</span>{p.scores && <em>{total(p).toFixed(2)}</em>}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Scores ─────────────────────────────────────────────────────────────────────────────────────────────────────── */
const SHORT = RANKED.slice(0, 3).map((p) => p.id);
function Scores({ onOpen }: { onOpen: (pid: string) => void }) {
  const crits = Object.keys(WEIGHTS) as (Criterion | 'perf')[];
  return (
    <div className="tl-page">
      <div className="tl-page-head">
        <h1>Scores</h1>
        <p>1–5 per criterion, weighted. Web performance is computed from the real font payload (≤120 KB = 5, ≤180 = 4, ≤300 = 3, ≤600 = 2). Every other score is a design judgement made in this lab. Licence is pass/fail: every font here is SIL OFL 1.1, verified against the licence file in its source repository.</p>
      </div>
      <div className="tl-table-wrap">
        <table className="tl-table">
          <thead><tr><th scope="col">Pairing</th>{crits.map((c) => <th key={c} scope="col">{CRIT_LABEL[c]}<small>{Math.round(WEIGHTS[c] * 100)}%</small></th>)}<th scope="col">Payload</th><th scope="col">Licence</th><th scope="col">Total</th></tr></thead>
          <tbody>
            {RANKED.map((p) => {
              const perf = perfScore(p);
              return (
                <tr key={p.id} className={SHORT.includes(p.id) ? 'is-short' : ''}>
                  <th scope="row"><button type="button" className="tl-link" onClick={() => onOpen(p.id)}>{p.id} {p.name}</button><small>{p.tName}</small></th>
                  {crits.map((c) => <td key={c}>{c === 'perf' ? perf.score : p.scores![c]}</td>)}
                  <td>{perf.kb} KB</td><td>Pass</td><td><b>{total(p).toFixed(2)}</b></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Research: the registry with live figure measurements ───────────────────────────────────────────────────────── */
function Research() {
  const [fig, setFig] = useState<Record<string, string>>({});
  useEffect(() => {
    let on = true;
    (async () => {
      const out: Record<string, string> = {};
      for (const f of FONTS) out[f.id] = await measureFigures(f.family, f.weights.range ? 400 : f.weights.list![0]);
      if (on) setFig(out);
    })();
    return () => { on = false; };
  }, []);
  return (
    <div className="tl-page">
      <div className="tl-page-head">
        <h1>Research · {FONTS.filter((f) => !f.baseline).length} typefaces from UNCUT.wtf</h1>
        <p>Facts are from each font's UNCUT.wtf page and the licence file in its source repository; axes, features, x-height and size were read from the font files themselves. "Default figures" is measured live in this browser by comparing digit advance widths.</p>
      </div>
      <div className="tl-table-wrap">
        <table className="tl-table tl-research">
          <thead><tr><th scope="col">Typeface</th><th scope="col">Specimen</th><th scope="col">Class · cuts</th><th scope="col">Weights · axes</th><th scope="col">Default figures</th><th scope="col">Size</th><th scope="col">Licence</th><th scope="col">Roles</th><th scope="col">Personality · strengths · limits</th></tr></thead>
          <tbody>
            {FONTS.map((f) => (
              <tr key={f.id} className={f.baseline ? 'is-base' : ''}>
                <th scope="row"><b>{f.name}</b><small>{f.designer}</small>
                  <small>{f.uncut && <a href={f.uncut} target="_blank" rel="noreferrer">UNCUT</a>}{f.uncut && ' · '}<a href={f.source} target="_blank" rel="noreferrer">source</a></small></th>
                <td><span className="rs-spec" style={{ fontFamily: `'${f.family}'`, fontWeight: f.weights.range ? 400 : f.weights.list![0] }}>Formiq 10,000 ft² $48,500</span></td>
                <td>{f.cls}<small>{f.cuts}</small></td>
                <td>{f.weights.range ? `${f.weights.range[0]}–${f.weights.range[1]} variable` : f.weights.list!.join(', ')}{f.axes.map((a) => <small key={a.tag}>{a.tag} {a.min}–{a.max}</small>)}</td>
                <td>{fig[f.id] ?? '…'}<small>{f.numerals}</small></td>
                <td>{f.baseline ? '—' : `${fontKb(f.id)} KB`}{f.xh ? <small>x-height {f.xh}</small> : null}</td>
                <td>{f.licence}<small>{f.licenceFile}</small></td>
                <td>{f.roles.join(', ')}</td>
                <td><small>{f.personality}</small><small>+ {f.strengths}</small><small>− {f.limits}</small></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export type { Pairing };
