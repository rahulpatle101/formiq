// Film check: plays /demo/ at 1920 × 1080 and captures a frame per beat. Usage: node scripts/browser/film.mjs <url> <outdir>
import { launch } from './cdp.mjs';
const [url = 'http://localhost:5196/demo/', out = 'screens/film'] = process.argv.slice(2);
const b = await launch(out + '/.chrome', 9481);
await b.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await b.send('Page.navigate', { url }); await b.sleep(5000);
await b.shot(`${out}/00-landing.png`);
await b.ev(`[...document.querySelectorAll('button')].find(x => x.textContent.startsWith('Watch')).click()`);
const t0 = Date.now();
const beats = [0.9, 1.9, 2.9, 6.6, 9.0, 12.5, 17.2, 19.0, 21.0, 24.0, 27.5, 31.5, 36.5, 39.0, 42.2, 44.2, 46.5];
for (const t of beats) {
  await b.sleep(Math.max(0, t * 1000 - (Date.now() - t0) - 150)); // small lead for the RAF frame of the screenshot
  await b.shot(`${out}/t${String(t).replace('.', '_').padStart(4, '0')}.png`);
}
console.log('errors:', JSON.stringify(b.errors.filter((e) => !/THREE\.Clock/.test(e))));
b.close();
