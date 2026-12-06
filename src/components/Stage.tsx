// The visual workspace: the 3D warehouse filling the right of the hero. Its mode follows the journey (showcase, empty
// planning canvas, zones, racks). The 3D scene loads lazily and falls back to the 2D sketch (same geometry) when WebGL
// is missing or fails. Every visual has a DOM equivalent: a keyboard rack picker, a callout and a live text summary.
import { Component, lazy, Suspense, useMemo, useState, type ReactNode } from 'react';
import { itemById } from '@/data/equipment';
import { totals, unitCostFor } from '@/state/derive';
import { useStore } from '@/state/store';
import { int, pct, usd } from '@/lib/format';
import { planLayout, rackKey, type Rack } from '@/scene/layout';
import type { SceneMode, View } from '@/scene/WarehouseScene';
import { FloorPlan } from './FloorPlan';
import { track } from '@/measure/record';

const loadScene = () => import('@/scene/WarehouseScene');
const WarehouseScene = lazy(loadScene);

let glCache: boolean | undefined;
function webglAvailable() {
  if (glCache !== undefined) return glCache;
  return (glCache = detectWebgl());
}
function detectWebgl() {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(window.location.search).has('no3d')) return false; // test hook: force the fallback
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

// Start fetching the 3D scene as soon as this module loads (not when the stage first renders), so it is usually
// ready by the time the stage is on screen.
if (typeof window !== 'undefined' && webglAvailable()) void loadScene();

/** While the 3D chunk loads: the empty night stage, not the 2D sketch (which would visibly swap to 3D). */
function SceneLoading() {
  return (
    <div className="stage-loading" role="status">
      <span className="stage-loading-dot" aria-hidden />
      <span className="label">Loading 3D view…</span>
    </div>
  );
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { track('asset_load_failed', { asset: 'scene', fallback: '2d' }); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

const CAPTION: Record<SceneMode, string> = {
  showcase: 'Sample warehouse · 100 × 100 ft',
  plan: 'Planning canvas · sample 100 × 100 ft building',
  zones: 'Your space, by area · sample building',
  racks: 'Illustrative layout · sample 100 × 100 ft',
};

export function Stage({ mode }: { mode: SceneMode }) {
  const { state, dispatch } = useStore();
  const [view, setView] = useState<View>('iso');
  const [resetToken, setResetToken] = useState(0);
  const [gl] = useState(webglAvailable);
  const showRacks = mode === 'showcase' || mode === 'racks';
  // Planning canvas and zones show the empty building: the same lines with nothing placed, so racks lift away.
  const lines = useMemo(() => (showRacks ? state.lines : Object.fromEntries(Object.entries(state.lines).map(([k, l]) => [k, { ...l, qty: 0 }]))), [showRacks, state.lines]);
  const plan = useMemo(() => planLayout(lines), [lines]);
  const t = useMemo(() => totals(state.lines), [state.lines]);
  const highlight = showRacks ? state.highlight?.itemIds ?? [] : [];
  const selected = showRacks ? state.selected : null;
  const sel = selected ? plan.racks.find((r) => rackKey(r) === rackKey(selected)) : undefined;
  const fallback = <FloorPlan lines={lines} highlight={highlight} />;

  const callout = (r: Rack) => {
    const item = itemById[r.itemId], line = state.lines[r.itemId];
    return (
      <div className="callout" role="dialog" aria-label={`${r.label}: ${item.name}`}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="label">{r.label}</p>
            <p className="callout-name">{item.name}</p>
          </div>
          <button type="button" className="callout-x" aria-label="Close rack details" onClick={() => dispatch({ type: 'select', rack: null })}>×</button>
        </div>
        <p className="callout-spec">{item.spec}</p>
        <dl className="callout-dl">
          <div><dt>Condition</dt><dd>{line.condition === 'used' ? 'Used' : 'New'}</dd></div>
          <div><dt>Est. unit cost</dt><dd className="num">{usd(unitCostFor(item, line))}</dd></div>
          {r.pallets > 0 && <div><dt>Pallets drawn</dt><dd className="num">{r.pallets}</dd></div>}
          <div><dt>Load rating</dt><dd>Verify with supplier</dd></div>
        </dl>
      </div>
    );
  };

  return (
    <div className="stage" data-view={view} data-mode={mode} aria-label="Warehouse visualisation" role="region">
      <div className="stage-canvas">
        {gl ? (
          <SceneBoundary fallback={fallback}>
            <Suspense fallback={<SceneLoading />}>
              <WarehouseScene lines={lines} highlight={highlight} selected={selected} onSelect={(rack) => dispatch({ type: 'select', rack })}
                focus={state.sceneFocus} view={view} resetToken={resetToken} renderCallout={callout} mode={mode} />
            </Suspense>
          </SceneBoundary>
        ) : fallback}
      </div>

      <p className="stage-caption"><span className="chip-dot" />{CAPTION[mode]}{mode === 'racks' && state.edited ? ' · custom mix' : ''}</p>

      {gl && (
        <div className="stage-view" role="group" aria-label="Camera">
          <div className="seg-mini">
            {(['iso', 'top'] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>{v === 'iso' ? '3D' : 'Top'}</button>
            ))}
          </div>
          <button type="button" className="icon-btn" aria-label="Reset view" title="Reset view" onClick={() => { setView('iso'); setResetToken((n) => n + 1); }}>⟲</button>
        </div>
      )}

      {showRacks && (
        <div className="stage-legend" aria-hidden>
          <span><i className="lg lg-steel" /> New steel</span>
          <span><i className="lg lg-steel-used" /> Used steel</span>
          <span><i className="lg lg-path" /> Forklift path</span>
          {highlight.length > 0 && <span><i className="lg lg-lit" /> Mentioned by assistant</span>}
        </div>
      )}
      {!gl && sel && <div className="stage-callout-2d">{callout(sel)}</div>}

      {mode === 'racks' && (
        <label className="inspect stage-inspect">
          <span className="sr-only">Inspect a rack</span>
          <select value={selected ? rackKey(selected) : ''} onChange={(e) => {
            const r = plan.racks.find((x) => x.key === e.target.value);
            dispatch({ type: 'select', rack: r ? { kind: r.kind, index: r.index } : null });
          }}>
            <option value="">Inspect a rack…</option>
            {plan.racks.map((r) => <option key={r.key} value={r.key}>{r.label} — {itemById[r.itemId].name}</option>)}
          </select>
        </label>
      )}
      <p className="sr-only" aria-live="polite">
        {showRacks ? `About ${int(t.positions)} pallet spaces drawn, ${pct(t.selectivity)} directly reachable. A sketch from sample numbers, not a layout design or capacity.` : CAPTION[mode]}
      </p>
    </div>
  );
}
