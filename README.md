# FORMIQ

**Day 006 / 100 of Digital Craft.** Planning warehouse racking is hard if you don't know what a supplier will ask. FORMIQ lets you describe your space, compare two layouts in 3D, and leave with a project brief you can send to a supplier.

https://github.com/user-attachments/assets/cb1bc003-5092-422f-9bdf-1bf4227ac1b9

> **Fictional prototype.** FORMIQ is a concept, not a real company. All equipment, prices and quantities are illustrative sample data. The assistant is a **deterministic simulation**, not a live AI model. Nothing you type leaves the browser.

## What it does

1. **Tell it about your space.** Answer three quick questions, or just type, for example: *"10,000 sq ft, $60k budget"*.
2. **See what it understood.** Your answers become editable facts. Anything you didn't say stays marked as unknown, with the reason a supplier needs it.
3. **Compare layouts.** Two illustrative rack layouts build in a 3D warehouse. Switch between new and used steel and watch the cost change.
4. **Get your brief.** Review it, download it as a two-sheet PDF, or request a quote. In this demo the request is simulated, so nothing is sent.

## Run it

```bash
npm install
npm run dev      # http://localhost:5196
```

| URL | What you get |
|---|---|
| `/` | The app |
| `/demo/` | The 50-second film, played live by the real app |
| `?no3d` | The 2D fallback, without WebGL |
| `?arrival=off` | Skips the opening animation |

Checks: `npm run build`, `npm run verify`, `npm run test:browser`, `npm run test:a11y` (the browser checks need the dev server and Google Chrome).

## Built with

React 19 · TypeScript · Vite · Three.js (React Three Fiber) · GSAP · Tailwind

## More

- [Full project notes](docs/PROJECT_NOTES.md): demo walkthrough, film beats, architecture, motion, test results and known limitations
- [Art direction](docs/ART_DIRECTION.md) · [Experience design](docs/EXPERIENCE_DESIGN.md) · [Metrics](docs/METRICS.md)
