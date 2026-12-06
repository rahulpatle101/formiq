// Visual pass: desktop + mobile screenshots of the six-scene journey. Usage: node scripts/browser/shots.mjs <url> <outdir>
import { launch } from './cdp.mjs';
const [url = 'http://localhost:5196/', out = 'screens'] = process.argv.slice(2);
const b = await launch(out + '/.chrome', 9461);
const click = (sel) => b.ev(`document.querySelector(${JSON.stringify(sel)}).click()`);
const ask = async (q, wait = 4200) => {
  await b.ev(`(() => { const t = document.getElementById('ask'); const s = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; s.call(t, ${JSON.stringify(q)}); t.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await b.ev(`document.getElementById('ask').focus()`); await b.key('Enter'); await b.sleep(wait);
};
const desk = () => b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

await desk();
await b.send('Page.navigate', { url }); await b.sleep(1400);
await b.shot(`${out}/01a-arrival-reveal.png`);
await b.sleep(3400);
await b.shot(`${out}/01-arrival.png`);
await click('[data-cta=plan]'); await b.sleep(1500);
await b.shot(`${out}/02-intake-q1.png`);
await click('[data-option=store-bulk]'); await b.sleep(300);
await b.shot(`${out}/02b-intake-flip.png`);
await b.sleep(700);
await click('[data-option=access-some]'); await b.sleep(900);
await b.shot(`${out}/02c-intake-q3.png`);
await click('[data-option=condition-used]'); await b.sleep(1800);
await b.shot(`${out}/03-understanding.png`);
await click('[data-cta=edit]'); await b.sleep(600);
await b.shot(`${out}/03b-understanding-edit.png`);
await click('[data-cta=explore]'); await b.sleep(2600);
await b.shot(`${out}/04-discovery.png`);
await click('[data-cta=compare]'); await b.sleep(1500);
await b.shot(`${out}/05-refine.png`);
await click('[data-item=cond-new]'); await b.sleep(500);
await click('[data-item=layout-selective]'); await b.sleep(2200);
await b.shot(`${out}/05b-refine-changes.png`);
await ask('Can I reduce my budget by buying used equipment?');
await b.shot(`${out}/05c-refine-ask.png`);
await click('[data-cta=review]'); await b.sleep(1500);
await b.shot(`${out}/06-brief.png`);
await click('[data-cta=quote]'); await b.sleep(900);
await b.shot(`${out}/06b-brief-contact.png`);
await click('[data-cta=send]'); await b.sleep(1800);
await b.shot(`${out}/06c-brief-sent.png`);

// Free text from arrival jumps the journey forward
await click('[data-cta=reset]'); await b.sleep(1500);
await ask('How can I maximize storage in my warehouse?', 5200);
await b.shot(`${out}/07-ask-from-arrival.png`);

await b.send('Page.navigate', { url: url + '?no3d' }); await b.sleep(1500);
await click('[data-cta=example]'); await b.sleep(1200);
await b.shot(`${out}/08-2d-fallback-discovery.png`);

await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await b.send('Page.navigate', { url }); await b.sleep(4000);
await b.shot(`${out}/09-mobile-arrival.png`);
await click('[data-cta=plan]'); await b.sleep(1500);
await b.shot(`${out}/09b-mobile-intake.png`);
await click('[data-cta=skip]'); await b.sleep(800);
await click('[data-cta=explore]'); await b.sleep(2500);
await b.shot(`${out}/09c-mobile-discovery.png`);
await click('.orb-fab'); await b.sleep(800);
await b.shot(`${out}/10-mobile-sheet.png`);
console.log('errors:', JSON.stringify(b.errors.filter((e) => !/THREE\.Clock/.test(e))));
b.close();
