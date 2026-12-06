// The few signature motions. Everything else in RACK is still.
//   1. Count-up: numbers travel to their new value, so a change reads as a change, not a swap.
//   2. Causality pulse: rows the assistant touched flash once and get the orb-coloured edge mark.
//   3. Reveal: assistant paragraphs and enquiry fields assemble in a short stagger.
// All of it collapses to an instant set under prefers-reduced-motion.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from './reduced';

export function useCountUp(value: number, duration = 0.7) {
  const [shown, setShown] = useState(value);
  const obj = useRef({ v: value });
  useEffect(() => {
    if (prefersReducedMotion()) { obj.current.v = value; setShown(value); return; }
    const tw = gsap.to(obj.current, { v: value, duration, ease: 'power3.out', onUpdate: () => setShown(obj.current.v) });
    return () => { tw.kill(); };
  }, [value, duration]);
  return shown;
}

/** Pulse every `[data-item]` element inside `root` whose id is in `ids`, whenever `token` changes. */
export function useHighlightPulse(root: RefObject<HTMLElement | null>, ids: string[] | undefined, token: number | undefined) {
  useEffect(() => {
    const el = root.current;
    if (!el || !ids?.length || token === undefined) return;
    const rows = ids.map((id) => el.querySelector<HTMLElement>(`[data-item="${id}"]`)).filter(Boolean) as HTMLElement[];
    if (!rows.length) return;
    const marks = rows.map((r) => r.querySelector<HTMLElement>('.row-mark')).filter(Boolean);
    if (prefersReducedMotion()) { gsap.set(marks, { scaleY: 1 }); return; }
    const tl = gsap.timeline();
    tl.fromTo(rows, { backgroundColor: 'rgba(236,235,230,0.09)' }, { backgroundColor: 'rgba(236,235,230,0)', duration: 1.4, ease: 'power2.out', stagger: 0.08, clearProps: 'backgroundColor' }, 0);
    tl.fromTo(marks, { scaleY: 0, transformOrigin: 'top' }, { scaleY: 1, duration: 0.45, ease: 'power3.out', stagger: 0.08 }, 0);
    return () => { tl.kill(); };
  }, [root, token]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Stagger children marked `[data-reveal]` in when `key` changes. */
export function useReveal(root: RefObject<HTMLElement | null>, key: unknown, opts: { y?: number; stagger?: number } = {}) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const items = el.querySelectorAll('[data-reveal]:not([data-revealed])');
    if (!items.length) return;
    items.forEach((i) => i.setAttribute('data-revealed', ''));
    const tw = gsap.from(items, { y: opts.y ?? 6, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: opts.stagger ?? 0.06, clearProps: 'transform,opacity' });
    return () => { tw.progress(1); };
  }, [root, key]); // eslint-disable-line react-hooks/exhaustive-deps
}
