import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  // Two pages: the live app (/) and the film (/demo/). Each has its own store, so the demo never touches a live session.
  build: { rolldownOptions: { input: { main: fileURLToPath(new URL('./index.html', import.meta.url)), demo: fileURLToPath(new URL('./demo/index.html', import.meta.url)) } } },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Private business knowledge must never be served or bundled.
  server: { fs: { deny: ['docs/**', 'MISSION.md', 'CLAUDE.md', 'RACK_RESEARCH.md'] } },
});
