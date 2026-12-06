// GSAP motion studies. Each tile animates *from* a hidden state, so the resting DOM is the final frame: with reduced
// motion the timelines are skipped and every tile simply shows its finished typography.
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { prefersReducedMotion } from '@/motion/reduced';
import { FONT, type System } from './data';

type Study = { id: string; title: string; note: string; body: (sys: System) => React.ReactNode; run: (q: (s: string) => Element[], sys: System) => gsap.core.Timeline | void };
const words = (s: string) => s.split(' ').map((w, i) => <span key={i} className="mw"><span className="mw-in">{w}</span></span>);

const STUDIES: Study[] = [
  {
    id: 'mask', title: 'Masked line reveal', note: 'Lines rise from behind their own baseline.',
    body: () => <h3 className="r-d ms-big"><span className="mm"><span className="mm-in">The physical world</span></span><span className="mm"><span className="mm-in">is complex.</span></span></h3>,
    run: (q) => gsap.timeline().from(q('.mm-in'), { yPercent: 115, duration: 1.1, ease: 'expo.out', stagger: 0.12 }),
  },
  {
    id: 'words', title: 'Word stagger', note: 'Words settle in reading order.',
    body: () => <p className="r-d ms-mid">{words('Discover, visualize and configure the right equipment.')}</p>,
    run: (q) => gsap.timeline().from(q('.mw-in'), { y: '0.45em', opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.06 }),
  },
  {
    id: 'label', title: 'Label emergence', note: 'A rule draws, then the label types on.',
    body: () => (
      <div className="ms-labels">
        {['01 / Selective storage', '02 / High-density storage', 'FIG. 001 — Spatial configuration'].map((l) => (
          <div key={l} className="ml"><span className="ml-rule" /><span className="r-t ml-t">{l.split('').map((c, i) => <span key={i} className="ml-c">{c}</span>)}</span></div>
        ))}
      </div>
    ),
    run: (q) => gsap.timeline()
      .from(q('.ml-rule'), { scaleX: 0, transformOrigin: '0 50%', duration: 0.6, ease: 'power2.inOut', stagger: 0.18 })
      .from(q('.ml-c'), { opacity: 0, duration: 0.01, stagger: 0.018 }, 0.3),
  },
  {
    id: 'num', title: 'Number interpolation', note: 'Figures count without the line jittering — only tabular figures hold still.',
    body: () => <div className="ms-nums"><span className="r-d ms-num" data-to="48500">$48,500</span><span className="r-t ms-num-s" data-to="9600">$9,600 difference</span></div>,
    run: (q) => {
      const tl = gsap.timeline();
      q('[data-to]').forEach((el, i) => {
        const to = +(el as HTMLElement).dataset.to!; const o = { v: i ? 0 : 38900 }; const tail = i ? ' difference' : '';
        tl.to(o, { v: to, duration: 1.8, ease: 'power2.inOut', onUpdate: () => { el.textContent = `$${Math.round(o.v).toLocaleString('en-US')}${tail}`; } }, i * 0.2);
      });
      return tl;
    },
  },
  {
    id: 'weight', title: 'Variable weight transition', note: 'Only possible when the display face has a weight axis.',
    body: (sys) => {
      const f = FONT[sys.display.font];
      return f.weights.range
        ? <h3 className="r-d ms-big ms-w" data-min={f.weights.range[0]} data-max={f.weights.range[1]}>Takes shape.</h3>
        : <div className="ms-na"><h3 className="r-d ms-big">Takes shape.</h3><span className="r-t">{f.name} is static ({f.weights.list!.join(' / ')}) — no weight axis to animate</span></div>;
    },
    run: (q, sys) => {
      const el = q('.ms-w')[0] as HTMLElement | undefined; if (!el) return;
      const min = +el.dataset.min!, max = +el.dataset.max!; const o = { w: min };
      return gsap.timeline({ repeat: 1, yoyo: true }).to(o, { w: max, duration: 1.4, ease: 'power2.inOut', onUpdate: () => { el.style.fontWeight = String(Math.round(o.w)); } })
        .eventCallback('onComplete', () => { el.style.fontWeight = String(sys.display.wght); });
    },
  },
  {
    id: 'mark', title: 'Wordmark reveal', note: 'Letters rise like rods lifting from the pin-bed; the full stop lands last, in signal blue.',
    body: () => <h3 className="r-d ms-word">{'formiq'.split('').map((c, i) => <span key={i} className="mm"><span className="mm-in mk">{c}</span></span>)}<span className="mm"><span className="mm-in mk-dot acc">.</span></span></h3>,
    run: (q) => gsap.timeline()
      .from(q('.mk'), { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: { each: 0.07, from: 'random' } })
      .from(q('.mk-dot'), { yPercent: -160, duration: 0.6, ease: 'bounce.out' }, '-=0.2'),
  },
  {
    id: 'title', title: 'Title transition', note: 'One card hands over to the next along the same path.',
    body: () => (
      <div className="ms-swap r-d">
        <span className="mm"><span className="mm-in mt-a">Start with a conversation.</span></span>
        <span className="mm"><span className="mm-in mt-b">Give your requirements form.</span></span>
      </div>
    ),
    run: (q) => gsap.timeline()
      .fromTo(q('.mt-a'), { yPercent: 115 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' })
      .to(q('.mt-a'), { yPercent: -115, duration: 0.7, ease: 'expo.in' }, '+=0.9')
      .fromTo(q('.mt-b'), { yPercent: 115 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, '-=0.15'),
  },
  {
    id: 'resolve', title: 'Resolve · Redaction concept (B2)', note: 'Redaction 50 → 20 → clean master: the letters literally take shape. Separate files, so it is a cross-fade, not an axis.',
    body: () => (
      <div className="ms-res">
        <span className="rs-l" style={{ fontFamily: "'Lab Redaction 50'" }}>Intelligence takes shape.</span>
        <span className="rs-l" style={{ fontFamily: "'Lab Redaction 20'" }}>Intelligence takes shape.</span>
        <span className="rs-l rs-final" style={{ fontFamily: "'Lab Redaction'" }}>Intelligence takes shape.</span>
      </div>
    ),
    run: (q) => {
      const [a, b, c] = q('.rs-l');
      return gsap.timeline()
        .set([b, c], { opacity: 0 }).set(a, { opacity: 1 })
        .to(a, { opacity: 0, duration: 0.25 }, 0.9).to(b, { opacity: 1, duration: 0.25 }, 0.9)
        .to(b, { opacity: 0, duration: 0.35 }, 1.8).to(c, { opacity: 1, duration: 0.35 }, 1.8);
    },
  },
];

function Tile({ s, sys }: { s: Study; sys: System }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const still = prefersReducedMotion();
  useLayoutEffect(() => {
    if (still) return;
    const ctx = gsap.context(() => { s.run(gsap.utils.selector(ref.current), sys); }, ref);
    return () => ctx.revert();
  }, [n, s, sys, still]);
  return (
    <article className={`ms-tile ms-${s.id}`}>
      <header><span className="r-t">{s.title}</span><button type="button" className="sp-btn r-u" onClick={() => setN(n + 1)} disabled={still} title={still ? 'Reduced motion is on: showing the final frame' : undefined}>Replay</button></header>
      <div className="ms-stage" ref={ref} key={n} data-still={still ? "1" : undefined}>{s.body(sys)}</div>
      <p className="r-u ms-note">{s.note}{still ? ' (Reduced motion: final frame shown.)' : ''}</p>
    </article>
  );
}

export function MotionStudies({ sys }: { sys: System }) {
  return <div className="sp sp-motion">{STUDIES.map((s) => <Tile key={s.id} s={s} sys={sys} />)}</div>;
}
