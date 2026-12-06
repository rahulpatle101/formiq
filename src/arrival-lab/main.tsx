import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/fonts.css';
import './lab.css';
import { Lab } from './Lab';

createRoot(document.getElementById('root')!).render(<StrictMode><Lab /></StrictMode>);
