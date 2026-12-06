// The one thing the 3D scene needs to know about the arrival: while the intro is building the warehouse in CSS, hold
// the scene's own construction (rack drops, showcase orbit, high-and-wide camera reveal) until the hand-off moment,
// so the real racks drop onto the footprints the intro has just laid out. Plain module state: no React, no three.js.
export const sceneGate = {
  /** performance.now() before which racks wait to drop and the showcase orbit stays still. 0 = no hold. */
  holdUntil: 0,
  /** The intro already flew the warehouse in, so the camera starts in its resting view. */
  skipCameraReveal: false,
};
