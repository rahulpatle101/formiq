import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '@fontsource-variable/inter-tight';
import './art.css';
import './art2.css';
import '../styles/fonts.css';
import './art3.css';
import { ArtApp } from './ArtApp';
import { Round2 } from './Round2';
import { Round3 } from './Round3';
import { Round4 } from './Round4';

// Round 4 (hero value proposition) is the open study, so it's the default; ?round=1/2/3 keep the earlier rounds.
const round = new URLSearchParams(location.search).get('round');
createRoot(document.getElementById('root')!).render(<StrictMode>{round === '1' ? <ArtApp /> : round === '2' ? <Round2 /> : round === '3' ? <Round3 /> : <Round4 />}</StrictMode>);
