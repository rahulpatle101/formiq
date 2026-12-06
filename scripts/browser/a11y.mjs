// Accessibility audit. Usage: node scripts/browser/a11y.mjs <url>
// Runs axe-core (WCAG 2.0/2.1/2.2 A + AA rules) on every journey state, on desktop and mobile, then adds the checks a
// rule engine can't do: keyboard reach, visible focus, dialog focus trap, reflow at 320px and reduced motion.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { launch } from './cdp.mjs';

const [url = 'http://localhost:5196/'] = process.argv.slice(2);
const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const VERBOSE = process.argv.includes('--verbose');

const b = await launch('screens/.chrome-a11y', 9471);
let pass = 0, fail = 0;
const ok = (n, c, d = '') => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}  ${n}${d ? ' — ' + d : ''}`); };
const click = async (sel, wait = 500) => { await b.ev(`document.querySelector(${JSON.stringify(sel)}).click()`); await b.sleep(wait); };
const cta = (name, wait) => click(`[data-cta="${name}"]`, wait);
const stage = () => b.ev(`document.querySelector('.shell')?.dataset.stage`);
const findings = new Map(); // rule id → { impact, help, states:Set, nodes:Set }

async function axe(state, context = 'document') {
  await b.ev(`window.axe || (0, eval)(${JSON.stringify(AXE)})`);
  const r = await b.ev(`axe.run(${context}, { runOnly: { type: 'tag', values: ${JSON.stringify(TAGS)} }, resultTypes: ['violations'] })
    .then(r => r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map(n => ({ t: n.target.join(' '), s: n.failureSummary })) })))`);
  for (const v of r) {
    const f = findings.get(v.id) ?? { impact: v.impact, help: v.help, states: new Set(), nodes: new Map() };
    f.states.add(state); v.nodes.forEach((n) => f.nodes.set(n.t, n.s)); findings.set(v.id, f);
  }
  ok(`axe: ${state}`, r.length === 0, r.map((v) => `${v.id} ×${v.nodes.length}`).join(', '));
}

async function journey(label) {
  await b.send('Page.navigate', { url }); await b.sleep(2500);
  await axe(`${label} 01 arrival`);
  await cta('plan', 900); await axe(`${label} 02 intake`);
  await click('[data-option=store-bulk]', 700); await click('[data-option=access-some]', 700); await click('[data-option=condition-used]', 1000);
  ok(`${label}: reached 03`, (await stage()) === 'understanding');
  await axe(`${label} 03 understanding`);
  await cta('edit', 500); await axe(`${label} 03 understanding · editing`);
  await cta('explore', 1500); await axe(`${label} 04 options`);
  await cta('compare', 1200); await axe(`${label} 05 fine-tune`);
  await cta('review', 1500); await axe(`${label} 06 project brief`);
  await cta('email', 400); await b.ev(`(() => { const i = document.querySelector('.keep input[type=email]'); i && (i.value = 'not-an-email'); })()`);
  await cta('email-send', 300); await axe(`${label} 06 brief · email form with error`);
  await cta('preview', 900); await axe(`${label} 06 sheet preview dialog`); await b.key('Escape'); await b.sleep(400);
  await cta('quote', 700); await axe(`${label} 06 quote step`);
  await cta('send', 500); await axe(`${label} 06 quote step · validation errors`);
}

// ── Desktop ─────────────────────────────────────────────────────────────────────────────────────────────────────────
await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await journey('desktop');

// Assistant panel with a conversation in it
await b.send('Page.navigate', { url }); await b.sleep(2500);
await b.ev(`(() => { const t = document.getElementById('ask'); const s = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; s.call(t, 'How can I maximize storage in my warehouse?'); t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); })()`);
await b.key('Enter'); await b.sleep(5000);
await axe('desktop assistant conversation');

// ── Keyboard and focus ──────────────────────────────────────────────────────────────────────────────────────────────
await b.send('Page.navigate', { url }); await b.sleep(2500);
await b.ev('document.activeElement?.blur()');
const tabbed = []; let noRing = [];
for (let i = 0; i < 80; i++) {
  await b.key('Tab');
  const info = await b.ev(`(() => { const a = document.activeElement; if (!a || a === document.body) return null;
    const s = getComputedStyle(a.id === 'ask' ? a.closest('.input-wrap') : a); const ring = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== 'none');
    const r = a.getBoundingClientRect();
    return { k: a.dataset.cta || a.id || a.getAttribute('aria-label') || a.textContent.trim().slice(0, 30) || a.tagName, ring, vis: r.width > 0 && r.height > 0 }; })()`);
  if (!info) continue;
  if (tabbed.length && tabbed[0] === info.k && i > 3) break;
  tabbed.push(info.k); if (!info.ring || !info.vis) noRing.push(info.k);
}
ok('keyboard: Tab reaches skip/primary/composer', tabbed.includes('plan') && tabbed.includes('ask'), `${tabbed.length} stops`);
ok('focus: every Tab stop is visible and shows a focus ring', noRing.length === 0, noRing.slice(0, 6).join(' | '));
// Primary action works from the keyboard
await b.ev(`document.querySelector('[data-cta=plan]').focus()`); await b.key('Enter'); await b.sleep(900);
ok('keyboard: Enter on the primary CTA advances, focus moves to the scene heading', (await stage()) === 'intake' && await b.ev(`document.activeElement?.hasAttribute('data-scene-title')`));

// Sheet preview dialog: focus in, trapped, Escape returns
await b.send('Page.navigate', { url }); await b.sleep(2500);
await cta('example', 1500); await cta('compare', 1200); await cta('review', 1500);
await b.ev(`document.querySelector('[data-cta=preview]').focus()`); await b.key('Enter'); await b.sleep(900);
ok('dialog: focus moves into the sheet preview', await b.ev(`!!document.activeElement?.closest('.sheets-root')`));
let escaped = false; for (let i = 0; i < 12; i++) { await b.key('Tab'); escaped ||= await b.ev(`!document.activeElement?.closest('.sheets-root')`); }
ok('dialog: Tab stays inside the preview', !escaped);
await b.key('Escape'); await b.sleep(400);
ok('dialog: Escape closes and returns focus', await b.ev(`document.activeElement?.dataset.cta === 'preview' && document.querySelector('.sheets-root')?.dataset.open !== 'true'`));
ok('dialog: closed preview is hidden from screen readers', await b.ev(`document.querySelector('.sheets-root')?.getAttribute('aria-hidden') === 'true'`));

// Form errors are announced and tied to their fields
await cta('quote', 700); await cta('send', 500);
ok('forms: quote errors are announced (role=alert)', await b.ev(`document.querySelectorAll('.field-err[role=alert], [role=alert] .field-err').length > 0 || !!document.querySelector('[role=alert]')`));
ok('forms: invalid fields marked aria-invalid', await b.ev(`document.querySelectorAll('[aria-invalid=true]').length > 0`));

// ── Reflow, zoom and mobile ─────────────────────────────────────────────────────────────────────────────────────────
await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await journey('mobile');
await b.send('Emulation.setDeviceMetricsOverride', { width: 320, height: 640, deviceScaleFactor: 1, mobile: true });
for (const [name, steps] of [['01 arrival', []], ['06 brief', ['example', 'compare', 'review']]]) {
  await b.send('Page.navigate', { url }); await b.sleep(2500);
  for (const s of steps) await cta(s, 1300);
  ok(`reflow 320px: ${name} has no horizontal scroll`, await b.ev(`document.documentElement.scrollWidth <= innerWidth + 1`), String(await b.ev('document.documentElement.scrollWidth')));
}
ok('zoom: viewport allows pinch-zoom', await b.ev(`!/user-scalable\\s*=\\s*no|maximum-scale\\s*=\\s*1(\\.0)?\\b/.test(document.querySelector('meta[name=viewport]')?.content ?? '')`));

// ── Reduced motion ──────────────────────────────────────────────────────────────────────────────────────────────────
await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await b.send('Page.navigate', { url }); await b.sleep(2000);
const long = await b.ev(`[...document.querySelectorAll('*')].filter(e => { const s = getComputedStyle(e);
  const d = (v) => Math.max(...v.split(',').map(x => parseFloat(x) * (x.includes('ms') ? 1 : 1000)));
  return (s.animationName !== 'none' && s.animationIterationCount === 'infinite' && d(s.animationDuration) > 10) || d(s.transitionDuration) > 300; }).map(e => e.className?.baseVal ?? e.className).slice(0, 5)`);
ok('reduced motion: no looping animation or long transitions', long.length === 0, JSON.stringify(long));
await axe('reduced motion 01 arrival');
await b.send('Emulation.setEmulatedMedia', { features: [] });

// ── Film (/demo/) ───────────────────────────────────────────────────────────────────────────────────────────────────
await b.send('Page.navigate', { url: new URL('demo/', url).href }); await b.sleep(3000);
await axe('film /demo/ start');

// ── Report ──────────────────────────────────────────────────────────────────────────────────────────────────────────
if (findings.size) {
  console.log('\nViolations by rule:');
  for (const [id, f] of [...findings].sort((a, z) => ['critical', 'serious', 'moderate', 'minor'].indexOf(a[1].impact) - ['critical', 'serious', 'moderate', 'minor'].indexOf(z[1].impact))) {
    console.log(`\n[${f.impact}] ${id}: ${f.help}\n  states: ${[...f.states].join('; ')}`);
    [...f.nodes].slice(0, VERBOSE ? 99 : 6).forEach(([t, s]) => console.log(`  - ${t}${VERBOSE ? '\n      ' + s.replace(/\n/g, '\n      ') : ''}`));
  }
}
const errs = b.errors.filter((e) => /^(EXC|error)/.test(e));
ok('no console errors during the audit', errs.length === 0, errs.slice(0, 2).join(' | '));
console.log(`\n${pass} passed, ${fail} failed`);
b.close(); process.exit(fail ? 1 : 0);
