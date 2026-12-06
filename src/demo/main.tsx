import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/fonts.css';
import '../styles/app.css';
import '../arrival/arrival.css';
import './demo.css';
import { StoreProvider } from '@/state/store';
import { DemoApp } from './DemoApp';
import { buffer, configureAnalytics, consoleAdapter } from '@/measure/record';
import { sceneGate } from '@/arrival/gate';
import { gsap } from 'gsap';

// The film is always "demo": its events never reach a customer-metrics destination (remote adapters accept customer only).
configureAnalytics({ mode: 'demo', adapters: import.meta.env.DEV ? [consoleAdapter] : [] });
(window as unknown as { __formiqEvents: typeof buffer }).__formiqEvents = buffer;
// The film opens with the arrival, which drops the racks and starts the orbit at its hand-off. Hold both from load so
// the landing shows the empty sample building in the camera's resting pose, exactly where the arrival lands.
sceneGate.holdUntil = Infinity;
sceneGate.skipCameraReveal = true;
// The film keeps wall-clock time: if a frame is slow (recording, a busy machine) GSAP skips ahead rather than slowing
// the timeline down, so captions stay in step with the 3D (which runs on performance.now) and the film stays its length.
gsap.ticker.lagSmoothing(0);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <DemoApp />
    </StoreProvider>
  </StrictMode>,
);
