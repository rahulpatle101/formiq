// Live check: are a font's default figures tabular? Compares the advance width of 0–9 at 100px in this browser.
const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;

export async function measureFigures(family: string, weight: number) {
  if (!ctx) return 'n/a';
  const font = `${weight} 100px '${family}'`;
  try { await document.fonts.load(font, '0123456789'); } catch { return 'not loaded'; }
  if (!document.fonts.check(font, '0')) return 'not loaded';
  ctx.font = font;
  const w = '0123456789'.split('').map((d) => ctx.measureText(d).width);
  const spread = Math.max(...w) - Math.min(...w);
  return spread < 0.5 ? 'Tabular' : `Proportional (Δ${spread.toFixed(1)}px)`;
}
