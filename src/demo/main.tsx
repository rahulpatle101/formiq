import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/fonts.css';
import '../styles/app.css';
import './demo.css';
import { StoreProvider } from '@/state/store';
import { DemoApp } from './DemoApp';
import { buffer, configureAnalytics, consoleAdapter } from '@/measure/record';

// The film is always "demo": its events never reach a customer-metrics destination (remote adapters accept customer only).
configureAnalytics({ mode: 'demo', adapters: import.meta.env.DEV ? [consoleAdapter] : [] });
(window as unknown as { __formiqEvents: typeof buffer }).__formiqEvents = buffer;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <DemoApp />
    </StoreProvider>
  </StrictMode>,
);
