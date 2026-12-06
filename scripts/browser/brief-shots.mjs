// Screenshots of the project brief and its sheets. Usage: node scripts/browser/brief-shots.mjs <url> <outdir>
import { launch } from './cdp.mjs';
const [url = 'http://localhost:5196/', out = 'screens/brief'] = process.argv.slice(2);
import { mkdirSync } from 'node:fs';
mkdirSync(out, { recursive: true });
const b = await launch('screens/.chrome-brief', 9471);
const click = async (sel, wait = 500) => { await b.ev(`document.querySelector(${JSON.stringify(sel)}).click()`); await b.sleep(wait); };
await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
await b.send('Page.navigate', { url }); await b.sleep(2500);
await click('[data-cta="example"]', 2500);
await b.ev(`document.querySelector('[data-stage-btn=refine]').click()`); await b.sleep(900);
await b.ev(`document.querySelector('[data-stage-btn=brief]').click()`); await b.sleep(2600);
await b.shot(`${out}/01-brief.png`);
await click('[data-cta="preview"]', 1400);
await b.shot(`${out}/02-preview.png`);
// Full-resolution sheets: render at 1:1 zoom and clip each.
await b.ev(`document.querySelector('.sheets-stack').style.zoom = 1`); await b.sleep(300);
const rects = await b.ev(`[...document.querySelectorAll('.sheet')].map((s) => { const r = s.getBoundingClientRect(); return [r.x, r.y + document.querySelector('.sheets-scroll').scrollTop, r.width, r.height]; })`);
for (const [i, [x, y, w, h]] of rects.entries()) {
  await b.ev(`document.querySelector('.sheets-scroll').scrollTop = ${y - 80}`); await b.sleep(250);
  const r = await b.ev(`(() => { const r = document.querySelectorAll('.sheet')[${i}].getBoundingClientRect(); return [r.x, r.y]; })()`);
  await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 2, mobile: false }); await b.sleep(250);
  const r2 = await b.ev(`(() => { const r = document.querySelectorAll('.sheet')[${i}].getBoundingClientRect(); return [r.x, r.y]; })()`);
  await b.shot(`${out}/0${3 + i}-sheet-${i + 1}.png`, { x: r2[0], y: r2[1], width: w, height: h });
}
// Print to PDF (what "Download PDF" produces).
const pdf = await b.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true });
const { writeFileSync } = await import('node:fs');
writeFileSync(`${out}/project-brief.pdf`, Buffer.from(pdf.data, 'base64'));
console.log('events:', JSON.stringify(await b.ev(`(window.__formiqEvents || []).map((e) => e.name + ':' + e.mode)`)));
await b.close?.();
process.exit(0);
