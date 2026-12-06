import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/fonts.css';
import './styles/app.css';
import { App } from './app/App';
import { buffer, configureAnalytics, consoleAdapter } from './measure/record';

// Analytics mode: dev builds and ?internal are internal testing; everything else is a customer session. The console
// logger is on in development (or with ?analytics). No remote destination is wired: see measure/record.ts.
const qs = new URLSearchParams(location.search);
const internal = import.meta.env.DEV || qs.has('internal');
configureAnalytics({ mode: internal ? 'internal' : 'customer', adapters: import.meta.env.DEV || qs.has('analytics') ? [consoleAdapter] : [] });
if (internal) (window as unknown as { __formiqEvents: typeof buffer }).__formiqEvents = buffer;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
