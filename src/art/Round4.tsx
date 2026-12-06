// FORMIQ — art direction study, round 4: the hero value proposition. Angle 3 was approved (2026-12-06) and is live;
// the frame is the real app (dev server), so the 3D, proof strip and assistant are working. The other angles stay as text.
import { useEffect, useRef, useState } from 'react';
import { APPROVED, HERO_ANGLES } from './copy4';
import './art4.css';

const W = 1440, H = 900, LEFT = 576; // the app at a laptop size; the context panel is 40% of it
type View = 'side' | 'full';

function Frame({ view }: { view: View }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const crop = view === 'side' ? LEFT : W;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / crop));
    ro.observe(el);
    return () => ro.disconnect();
  }, [crop]);
  return (
    <div ref={box} className="r4-frame" style={{ height: H * scale }}>
      <iframe title="The live app with the approved hero" src="/" loading="lazy" width={W} height={H} style={{ transform: `scale(${scale})` }} />
    </div>
  );
}

export function Round4() {
  const [view, setView] = useState<View>('side');
  return (
    <div className="art r4">
      <header className="art-top">
        <span className="art-brand">FORMIQ <i>Hero value proposition · round 4 · angle 3 approved</i></span>
        <nav className="art-nav" aria-label="View">
          <button type="button" aria-pressed={view === 'side'} onClick={() => setView('side')}>Left panel</button>
          <button type="button" aria-pressed={view === 'full'} onClick={() => setView('full')}>Full page</button>
          <a className="art-r1" href="?round=3">Round 3</a>
        </nav>
      </header>
      <p className="r4-intro">
        The frame is the working app with the approved hero. The proof strip reads the sample layout in the 3D view, so its figures are computed, not typed.
      </p>
      <div className="r4-grid" data-view={view}>
        <section className="r4-col r4-live" aria-label="Approved, live">
          <Frame view={view} />
        </section>
        <div className="r4-list">
          {Object.values(HERO_ANGLES).map((a) => (
            <section key={a.id} className="r4-h" data-approved={a.id === APPROVED} aria-labelledby={`r4-${a.id}`}>
              <h2 id={`r4-${a.id}`}><span>{a.id}</span>{a.name}{a.id === APPROVED && <em>Approved · live</em>}</h2>
              <p className="r4-title">{a.title[0]} <span>{a.title[1]}</span></p>
              <p>{a.sub}</p>
              <p><b>Leads with:</b> {a.need}</p>
              <p><b>Risk:</b> {a.risk}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
