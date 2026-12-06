// Which arrival this page load gets, decided once before the first render (so hidden content never flashes).
//   full     first visit: the branded sequence (C1 · Blocky builds it, approved 2026-12-06)
//   short    returning visit (same browser session: reload, back, reopen in the tab), or no WebGL: the hero staggers
//            in, about 0.6 s, no brand sequence. The only thing stored is sessionStorage formiq.arrival.v1 = "1":
//            no identifier, nothing the visitor typed, gone when the session ends.
//   reduced  prefers-reduced-motion: one 200 ms fade, nothing moves
//   none     ?arrival=off (browser tests): the page as it was before the arrival existed
// ?arrival=replay forces the full sequence (recording); ?arrival=demo does the same and tags analytics as demo.
// Journey steps never remount the shell, so moving between scenes never replays anything.
import { prefersReducedMotion } from '@/motion/reduced';

export type ArrivalVariant = 'full' | 'short' | 'reduced' | 'none';
export type Visit = 'first' | 'returning';

const KEY = 'formiq.arrival.v1';
const qs = typeof window === 'undefined' ? new URLSearchParams() : new URLSearchParams(window.location.search);
const param = qs.get('arrival');

function seen(): boolean {
  try { return window.sessionStorage.getItem(KEY) !== null; } catch { return false; }
}
function webgl(): boolean {
  if (qs.has('no3d')) return false;
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export const visit: Visit = typeof window !== 'undefined' && seen() ? 'returning' : 'first';
export const demoPlayback = param === 'demo';

export const variant: ArrivalVariant = (() => {
  if (typeof window === 'undefined' || param === 'off') return 'none';
  if (prefersReducedMotion()) return 'reduced';
  if (param === 'replay' || param === 'demo') return webgl() ? 'full' : 'short';
  if (visit === 'returning' || !webgl()) return 'short';
  return 'full';
})();

/** Remember the visit once the sequence starts, so a reload mid-intro gets the short version. Demo replays don't count. */
export function markSeen() {
  if (param === 'replay' || demoPlayback) return;
  try { window.sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked: every visit is a first visit */ }
}
