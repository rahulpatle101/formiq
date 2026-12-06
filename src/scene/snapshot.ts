// A still of the 3D view for the project brief. The canvas keeps preserveDrawingBuffer off (faster); instead the
// scene registers a function that renders one frame and reads it back immediately, which is reliable without it.
type Capture = () => string | null;
let capture: Capture | null = null;

export const registerSnapshot = (fn: Capture | null) => { capture = fn; };

/** A PNG data URL of the current 3D view, or null when WebGL isn't running (the 2D plan is the fallback). */
export function takeSnapshot(): string | null {
  try { return capture?.() ?? null; } catch { return null; }
}
