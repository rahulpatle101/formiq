// Drag-to-dismiss for the mobile assistant sheet, after Apple's fluid-interface rules:
//  · 1:1 tracking from the grab point (pointer capture, no snapping to the handle's centre)
//  · rubber-band resistance when dragged up past the open position
//  · momentum projection: decide close vs. stay from where the flick is *going*, not where it was released
//  · on release, the sheet's CSS transition takes over from the live on-screen position (interruptible)
// Tap the handle (no movement) to close — the keyboard/click alternative is the Close button.
import { useRef, type PointerEvent } from 'react';

const rubberband = (over: number, dim: number, c = 0.55) => (over * dim * c) / (dim + c * Math.abs(over));
const project = (v: number, d = 0.998) => ((v / 1000) * d) / (1 - d);

export function useSheetDrag(onClose: () => void) {
  const s = useRef<{ y0: number; samples: { y: number; t: number }[]; el: HTMLElement; moved: boolean } | null>(null);

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget.closest<HTMLElement>('.assistant');
    if (!el) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* synthetic pointers can't be captured */ }
    s.current = { y0: e.clientY, samples: [{ y: e.clientY, t: e.timeStamp }], el, moved: false };
    el.style.transition = 'none';
  };

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = s.current;
    if (!d) return;
    const dy = e.clientY - d.y0;
    if (Math.abs(dy) > 6) d.moved = true;
    const h = d.el.offsetHeight;
    const y = dy < 0 ? rubberband(dy, h) : dy;
    d.el.style.transform = `translateY(${y}px)`;
    d.samples.push({ y: e.clientY, t: e.timeStamp });
    if (d.samples.length > 5) d.samples.shift();
  };

  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    const d = s.current;
    if (!d) return;
    s.current = null;
    const first = d.samples[0], last = d.samples[d.samples.length - 1];
    const v = last.t > first.t ? ((last.y - first.y) / (last.t - first.t)) * 1000 : 0; // px/s
    const dy = e.clientY - d.y0;
    const landing = dy + project(v);
    // Hand back to CSS from the live position: clearing inline styles lets the transition start where the sheet is.
    d.el.style.transition = '';
    d.el.style.transform = '';
    if (!d.moved || landing > d.el.offsetHeight * 0.35) onClose();
  };

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp };
}
