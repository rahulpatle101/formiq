import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/app.css';
import './arrival/arrival.css';
import { App } from './app/App';
import { buffer, configureAnalytics, consoleAdapter, type AnalyticsAdapter } from './measure/record';
import { optedOut, posthogAdapter, type PostHogRegion } from './measure/posthog';
import { demoPlayback, variant } from './arrival/plan';
import { sceneGate } from './arrival/gate';

// Analytics mode: dev builds and ?internal are internal testing; everything else is a customer session. The console
// logger is on in development (or with ?analytics). PostHog receives customer sessions only, and only when the build
// has VITE_POSTHOG_KEY (see measure/posthog.ts and vercel.json); demo and internal sessions never reach it.
const qs = new URLSearchParams(location.search);
const internal = import.meta.env.DEV || qs.has('internal');
const adapters: AnalyticsAdapter[] = [];
if (import.meta.env.DEV || qs.has('analytics')) adapters.push(consoleAdapter);
const phKey = import.meta.env.VITE_POSTHOG_KEY as string | undefined;
if (phKey && !optedOut()) adapters.push(posthogAdapter(phKey, (import.meta.env.VITE_POSTHOG_REGION === 'eu' ? 'eu' : 'us') as PostHogRegion));
configureAnalytics({ mode: demoPlayback ? 'demo' : internal ? 'internal' : 'customer', adapters });
if (internal) (window as unknown as { __formiqEvents: typeof buffer }).__formiqEvents = buffer;

// Arrival (src/arrival/): decided before the first render so hidden content never flashes. The full sequence holds the
// 3D scene's own construction until its hand-off. ?arrival=replay replays it; ?arrival=demo also tags analytics as demo.
if (variant !== 'none') document.documentElement.dataset.arrival = variant;
if (variant === 'full') { sceneGate.holdUntil = Infinity; sceneGate.skipCameraReveal = true; }
if (internal) (window as unknown as { __formiqReplayArrival: () => void }).__formiqReplayArrival = () => { location.search = '?arrival=replay'; };

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
