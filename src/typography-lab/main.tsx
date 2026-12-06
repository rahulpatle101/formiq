import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Baseline (current app) fonts, for side-by-side comparison only.
import '@fontsource-variable/hubot-sans/wdth.css';
import '@fontsource-variable/mona-sans/wdth.css';
import '@fontsource-variable/martian-mono/wdth.css';
import './fonts.css';
import './lab.css';
import { Lab } from './Lab';

createRoot(document.getElementById('root')!).render(<StrictMode><Lab /></StrictMode>);
