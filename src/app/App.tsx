// The hero workspace. One viewport, three persistent zones: the context panel (the current scene and its one primary
// action), the visual workspace (the 3D warehouse), and the assistant docked under the context. The journey stage in
// the shared store decides what each zone shows; nothing navigates away.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StoreProvider, useStore } from '@/state/store';
import { STAGES, type JourneyStage, type Panel } from '@/state/types';
import { Stage } from '@/components/Stage';
import { Assistant, Orb } from '@/components/Assistant';
import type { SceneMode } from '@/scene/WarehouseScene';
import { prefersReducedMotion } from '@/motion/reduced';
import { useReveal } from '@/motion/hooks';
import { STAGE_LABEL, stageNo } from '@/journey/ui';
import { Lockup } from '@/brand/Wordmark';
import { Arrival } from '@/journey/scenes/Arrival';
import { Intake } from '@/journey/scenes/Intake';
import { Understanding } from '@/journey/scenes/Understanding';
import { Discovery } from '@/journey/scenes/Discovery';
import { Refine } from '@/journey/scenes/Refine';
import { Brief } from '@/journey/scenes/Brief';
import { COPY } from '@/content/copy';
import { ArrivalIntro } from '@/arrival/ArrivalIntro';

const MODE: Record<JourneyStage, SceneMode> = {
  arrival: 'showcase',
  intake: 'plan',
  understanding: 'zones',
  discovery: 'racks',
  refine: 'racks',
  brief: 'racks',
};

const SCENE: Record<JourneyStage, () => React.ReactNode> = {
  arrival: Arrival,
  intake: Intake,
  understanding: Understanding,
  discovery: Discovery,
  refine: Refine,
  brief: Brief,
};

/** Where the assistant's "look here" lands in each scene. */
const PANEL_SELECTOR: Partial<Record<Panel, string>> = {
  overview: '[data-panel="readiness"], [data-scene-title]',
  scene: '[data-panel="scene"]',
  charts: '[data-panel="charts"]',
  shortlist: '[data-panel="details"]',
  compare: '[data-panel="details"]',
  enquiry: '[data-panel="enquiry"]',
};

function Progress() {
  const { state, dispatch } = useStore();
  const { stage, reached } = state.journey;
  const at = STAGES.indexOf(stage), max = STAGES.indexOf(reached);
  return (
    <nav className="progress" aria-label="Journey">
      <ol>
        {STAGES.map((s, i) => (
          <li key={s} data-state={i === at ? 'current' : i <= max ? 'done' : 'todo'}>
            <button type="button" disabled={i > max + 1 || i === at} aria-current={i === at ? 'step' : undefined} data-stage-btn={s}
              onClick={() => dispatch({ type: 'goStage', stage: s })}>
              <span className="num">{stageNo(s)}</span><span className="progress-l">{STAGE_LABEL[s]}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="progress-sm" aria-hidden><span className="num">{stageNo(stage)}</span> / 06 · {STAGE_LABEL[stage]}</p>
    </nav>
  );
}

function Header() {
  const { dispatch, clearConversation } = useStore();
  return (
    <header className="topbar">
      <Lockup className="wordmark" />
      <Progress />
      <span className="flex-1" />
      <span className="chip hide-md" title="All project, equipment and price data is fictional"><span className="chip-dot" />{COPY.chips.sample}</span>
      <span className="chip hide-md"><span className="chip-dot ai" />{COPY.chips.simulated}</span>
      <button type="button" className="btn btn-ghost btn-sm" data-cta="reset" onClick={() => { clearConversation(); dispatch({ type: 'reset' }); }}>Reset</button>
    </header>
  );
}

function ContextPanel() {
  const { state, ping } = useStore();
  const stage = state.journey.stage;
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const Scene = SCENE[stage];

  useReveal(ref, stage, { y: 12, stagger: 0.05 });

  // A new scene starts at its top, with focus on its heading (unless the customer is typing to the assistant).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = 0;
    if (first.current) { first.current = false; return; }
    if (window.matchMedia('(max-width: 860px)').matches) document.getElementById('context')?.scrollIntoView({ block: 'start' });
    const active = document.activeElement;
    if (active?.id === 'ask' || active?.closest('.assistant')) return;
    el.querySelector<HTMLElement>('[data-scene-title]')?.focus({ preventScroll: true });
  }, [stage]);

  // The assistant pointing at something: bring it into view and sweep it once.
  useEffect(() => {
    if (!ping) return;
    const sel = PANEL_SELECTOR[ping.panel];
    const target = sel ? ref.current?.querySelector<HTMLElement>(sel) : null;
    if (!target) return;
    target.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    target.dataset.pinged = 'false';
    requestAnimationFrame(() => { target.dataset.pinged = 'true'; });
    const tm = window.setTimeout(() => { target.dataset.pinged = 'false'; }, 1200);
    return () => clearTimeout(tm);
  }, [ping]);

  return (
    <div ref={ref} className="context-scroll" data-stage={stage} key={stage}>
      <Scene />
    </div>
  );
}

/** `arrival={false}`: the film (src/demo/) plays the arrival itself, on cue. */
export function Shell({ arrival = true }: { arrival?: boolean } = {}) {
  const { orb, state } = useStore();
  const [sheet, setSheet] = useState(false);
  const stage = state.journey.stage;
  return (
    <div className="shell" data-stage={stage}>
      {arrival && <ArrivalIntro />}
      <a href="#ask" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 btn btn-primary">Skip to assistant</a>
      <Header />
      <div className="hero-grid" inert={sheet}>
        <main id="context" className="context" aria-label={`${stageNo(stage)} ${STAGE_LABEL[stage]}`}>
          <ContextPanel />
        </main>
        <section className="visual" aria-label="Your warehouse">
          <Stage mode={MODE[stage]} />
        </section>
      </div>
      <aside className="assistant" aria-label="Assistant" data-open={sheet}>
        <Assistant open={sheet} onClose={() => setSheet(false)} />
      </aside>
      <div className="sheet-scrim" data-open={sheet} onClick={() => setSheet(false)} aria-hidden />
      {!sheet && (
        <button type="button" className="orb-fab" onClick={() => setSheet(true)} aria-label="Open assistant">
          <Orb size="48px" state={orb} />
        </button>
      )}
      <footer className="sr-only">
        FORMIQ is a fictional concept — Day 006 of 100 Days of Digital Craft. All equipment, prices, quantities and project details are illustrative sample data, not supplier information. The assistant is a deterministic simulation. Nothing you enter leaves this browser.
      </footer>
    </div>
  );
}

export function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
