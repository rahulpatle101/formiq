// Browser interaction checks for the six-scene journey. Usage: node scripts/browser/interaction.mjs <url>
import { launch } from './cdp.mjs';
const [url = 'http://localhost:5196/'] = process.argv.slice(2);
// The journey runs on the 2D fallback (?no3d) so rack assertions read DOM; the WebGL stage is checked separately below.
const url2d = url + (url.includes('?') ? '&' : '?') + 'no3d';
const b = await launch('screens/.chrome-int', 9462);
let pass = 0, fail = 0;
const ok = (n, c, d = '') => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}  ${n}${d ? ' — ' + d : ''}`); };
const type = (q) => b.ev(`(() => { const t = document.getElementById('ask'); const s = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; s.call(t, ${JSON.stringify(q)}); t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); })()`);
const ask = async (q, wait = 4200) => { await type(q); await b.key('Enter'); await b.sleep(wait); };
const text = (sel) => b.ev(`document.querySelector(${JSON.stringify(sel)})?.textContent ?? ''`);
const click = async (sel, wait = 500) => { await b.ev(`document.querySelector(${JSON.stringify(sel)}).click()`); await b.sleep(wait); };
const cta = (name, wait) => click(`[data-cta="${name}"]`, wait);
const stage = () => b.ev(`document.querySelector('.shell').dataset.stage`);
const pressed = (sel) => b.ev(`document.querySelector(${JSON.stringify(sel)})?.getAttribute('aria-pressed')`);
const orbLabel = () => b.ev(`document.querySelector('.orb-state b').textContent`);
const lastAi = () => b.ev(`[...document.querySelectorAll('.msg-ai')].pop()?.textContent ?? ''`);
const racks = (cls = '') => b.ev(`document.querySelectorAll('.plan-rack${cls}').length`);
const setField = async (id, v) => { await b.ev(`(() => { const i = document.getElementById(${JSON.stringify(id)}); i.focus(); i.value = ${JSON.stringify(v)}; })()`); await b.key('Enter'); await b.sleep(200); };

await b.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
await b.send('Page.navigate', { url: url2d }); await b.sleep(2000);

// ── 01 Arrival ──────────────────────────────────────────────────────────────────────────────────────────────────────
ok('arrival: starts at scene 01', (await stage()) === 'arrival');
ok('arrival: fictional + simulated labels visible', (await b.ev('document.body.innerText')).includes('Sample data') && (await text('.orb-state')).includes('Simulated assistant'));
ok('arrival: one h1, the promise', (await b.ev(`document.querySelectorAll('h1').length`)) === 1 && (await text('h1')).includes('Get a racking quote') && (await text('h1')).includes('without the back-and-forth.'));
ok('arrival: proof strip reads the sample', /\d+ pallet spaces/i.test(await text('.arrival-proof')) && (await text('.arrival-proof')).includes('$'));
ok('arrival: one primary CTA', (await b.ev(`document.querySelectorAll('.context .btn-primary').length`)) === 1 && (await text('.cta-primary')).includes('Start my brief'));
ok('arrival: no contact fields requested', (await b.ev(`document.querySelectorAll('input[type=email], #c-name').length`)) === 0);
ok('arrival: later scenes locked in progress', await b.ev(`document.querySelector('[data-stage-btn=understanding]').disabled && !document.querySelector('[data-stage-btn=intake]').disabled`));
ok('arrival: sample warehouse shown', (await racks()) > 0, String(await racks()));

// ── 02 Intake ───────────────────────────────────────────────────────────────────────────────────────────────────────
await cta('plan', 700);
ok('intake: scene 02 with heading focused', (await stage()) === 'intake' && (await b.ev(`document.activeElement?.hasAttribute('data-scene-title')`)));
ok('intake: racks lift away to an empty canvas', (await racks()) === 0, String(await racks()));
ok('intake: one question with a "not sure" answer', (await b.ev(`document.querySelectorAll('.option').length`)) === 3 && (await text('.options')).includes('Not sure'));
await click('[data-option=store-bulk]', 700);
ok('intake: answer lands in "So far"', (await text('.so-far-list')).includes('A few products, in bulk'));
ok('intake: next question shown', (await text('.intake-question')).includes('reachable'));
await cta('secondary', 400);
ok('intake: previous question keeps the answer', (await pressed('[data-option=store-bulk]')) === 'true');
await click('[data-option=store-bulk]', 600);
await click('[data-option=access-some]', 600);
await click('[data-option=condition-used]', 900);

// ── 03 Understanding ────────────────────────────────────────────────────────────────────────────────────────────────
ok('understanding: last answer moves on', (await stage()) === 'understanding');
ok('understanding: answers became known facts', await b.ev(`!!document.querySelector('[data-known=application]') && document.querySelector('[data-known=condition]').textContent.includes('Used')`));
ok('understanding: unknowns listed with why, not guessed', (await text('.need-list')).includes('Clear height') && !(await b.ev(`!!document.querySelector('[data-known=clearHeightFt]')`)));
ok('understanding: fit suggestion from answers', (await text('.fit-note')).includes('More spaces'));
ok('understanding: building shown empty (zones)', (await racks()) === 0);
await cta('edit', 500);
await setField('und-palletWeightLb', '2200');
await setField('und-palletWeightLb', '999999');
ok('understanding: edit stored, out-of-range value rejected', (await text('[data-known=palletWeightLb]')).includes('2,200 lb'), await text('[data-known=palletWeightLb]'));

// ── 04 Discovery ────────────────────────────────────────────────────────────────────────────────────────────────────
await cta('explore', 900);
ok('discovery: scene 04', (await stage()) === 'discovery');
ok('discovery: the fitting layout is preselected', (await pressed('[data-item=layout-density]')) === 'true' && (await text('[data-item=layout-density]')).includes('Matches your answers'));
ok('discovery: racks drop in (drive-in lanes)', (await racks('.is-lane')) === 12 && (await racks('.is-sel')) === 30);
ok('discovery: priced used, geometry unchanged', (await text('[data-item=layout-density]')).includes('$36,220') && (await racks('.is-used')) > 0);
ok('discovery: trade-offs in plain words', (await text('[data-item=layout-selective]')).includes('Every pallet can be reached directly'));
ok('discovery: counts framed as a sketch', (await b.ev('document.querySelector(".context").innerText')).includes('not a capacity'));

// ── 05 Refine ───────────────────────────────────────────────────────────────────────────────────────────────────────
await cta('compare', 700);
ok('refine: scene 05 with new/used chart', (await stage()) === 'refine' && (await pressed('[data-item=cond-used]')) === 'true');
await click('[data-item=cond-new]', 500);
ok('refine: change listed', (await text('.changes')).includes('Priced with new equipment'));
await cta('undo', 500);
ok('refine: undo restores used pricing', (await pressed('[data-item=cond-used]')) === 'true' && (await text('.changes-undid')).includes('Undid'));
await click('.seg-row [data-item=layout-selective]', 900);
ok('refine: layout switch redraws the plan', (await racks('.is-lane')) === 0 && (await racks('.is-sel')) > 30, String(await racks('.is-sel')));
await b.ev(`(() => { const s = document.querySelector('.stage-inspect select'); s.value = 'sel-4'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`); await b.sleep(300);
ok('refine: inspect → callout says verify load rating', (await text('.callout')).includes('Verify with supplier'), await text('.callout'));
await click('.callout-x', 200);
await b.ev(`(() => { const x = document.querySelector('[aria-controls="d-items"]'); if (x.getAttribute('aria-expanded') !== 'true') x.click(); })()`); await b.sleep(200);
await b.ev(`document.querySelector('button[aria-label="Increase Selective rack bay"]').focus()`); const q0 = await b.ev(`+document.querySelector('[aria-label^="Selective rack bay quantity"]').value`);
await b.key('Enter'); await b.sleep(150);
ok('keyboard: stepper increments', (await b.ev(`+document.querySelector('[aria-label^="Selective rack bay quantity"]').value`)) === q0 + 1);
await b.ev(`document.querySelector('[aria-label="Include Column guard"]').focus()`); await b.key(' '); await b.sleep(150);
ok('keyboard: include toggle', !(await b.ev(`document.querySelector('[aria-label="Include Column guard"]').checked`)));
ok('edits mark the plan as a custom mix', (await text('.stage-caption')).includes('custom mix'));

// Orb states while asking
await type('Which equipment categories are contributing most to my estimated costs?'); await b.sleep(150);
ok('orb: listening while composing', (await orbLabel()) === 'Listening', await orbLabel());
await b.key('Enter'); await b.sleep(300);
ok('orb: thinking', (await orbLabel()) === 'Thinking', await orbLabel());
await b.sleep(1700);
ok('orb: responding', (await orbLabel()) === 'Responding', await orbLabel());
await b.sleep(1200);
ok('orb: done', (await orbLabel()) === 'Done', await orbLabel());
await b.sleep(2000);
ok('orb: back to ready', (await orbLabel()) === 'Ready', await orbLabel());
ok('cost answer cites top category + trace', (await lastAi()).includes('Selective pallet racking leads') && (await b.ev(`document.querySelectorAll('.trace li').length`)) >= 1);

await ask('What is the difference between selective and drive-in racks?');
ok('compare → compare panel opens', (await b.ev(`document.querySelector('[aria-controls="d-compare"]').getAttribute('aria-expanded')`)) === 'true');
ok('assistant change listed as the assistant\'s', await b.ev(`[...document.querySelectorAll('.changes li')].some(l => l.dataset.source === 'ai')`));

await ask('Will these beams hold 3000 lbs safely?');
ok('guardrail → orb unavailable, no rating given', (await orbLabel()) === 'Unavailable' && (await lastAi()).includes("can't give load ratings"));
ok('guardrail → stays on the current scene', (await stage()) === 'refine');
await b.sleep(2800);
await ask('Tell me a joke about forklifts');
ok('fallback → explains scope', (await lastAi()).includes('outside what this simulated assistant covers'));
await b.sleep(2800);

await type('What information am I missing before requesting a quote?'); await b.key('Enter'); await b.sleep(300);
await b.key('Escape'); await b.sleep(300);
ok('Esc cancels a pending answer (no scene jump)', (await lastAi()).includes('Cancelled') && (await stage()) === 'refine');

await b.ev(`[...document.querySelectorAll('label')].find(l => l.textContent.includes('Outage')).querySelector('input').click()`);
await ask('How can I maximize storage in my warehouse?', 2400);
ok('outage → error message + orb unavailable', (await b.ev(`!!document.querySelector('[role=alert]')`)) && (await orbLabel()) === 'Unavailable');
await b.ev(`[...document.querySelectorAll('label')].find(l => l.textContent.includes('Outage')).querySelector('input').click()`);
const before = await b.ev(`document.querySelectorAll('.msg-user').length`);
await b.ev(`document.querySelector('[role=alert] button').click()`); await b.sleep(4200);
ok('retry recovers without duplicating the question', !(await b.ev(`!!document.querySelector('[role=alert]')`)) && (await b.ev(`document.querySelectorAll('.msg-user').length`)) === before);

// ── 06 Brief ────────────────────────────────────────────────────────────────────────────────────────────────────────
await cta('review', 900);
ok('brief: scene 06 assembles the project', (await stage()) === 'brief' && (await text('.context')).includes('Open questions for the supplier') && (await text('.context')).includes('Illustrative estimate'));
ok('brief: no contact fields until asked', (await b.ev(`document.querySelectorAll('#c-name').length`)) === 0);
// (the guardrail question "hold 3000 lbs" is extracted as the pallet weight, replacing the earlier 2,200 lb edit)
ok('brief: stated facts carried through', (await text('.context')).includes('3,000 lb'), (await text('.context')).match(/weight[^l]*lb/i)?.[0]);
ok('brief: one dominant CTA (personalized quote)', (await b.ev(`document.querySelectorAll('.context .btn-primary').length`)) === 1 && (await text('.cta-primary')).includes('Request a personalized quote'));
ok('brief: scenario comparison + next steps shown', (await text('.context')).includes('Your options side by side') && (await text('.context')).includes('Recommended next steps') && (await b.ev(`document.querySelectorAll('.brief-table tbody tr').length`)) >= 4);

// Keep a copy: download (print dialog stubbed), preview, email (simulated), optional feedback
await b.ev(`window.print = () => { window.__printed = (window.__printed || 0) + 1; }`);
await cta('download', 500);
ok('brief: Download PDF opens the print dialog, no email asked', (await b.ev('window.__printed')) === 1 && (await b.ev(`document.querySelectorAll('#copy-email, #c-email').length`)) === 0);
ok('brief: two landscape sheets ready for print', await b.ev(`document.querySelectorAll('.sheets-root .sheet').length === 2`));
await cta('preview', 800);
ok('brief: sheet preview is a dialog, focus on Close', await b.ev(`document.querySelector('.sheets-root').dataset.open === 'true' && document.querySelector('.sheets-root').getAttribute('role') === 'dialog' && document.activeElement?.hasAttribute('data-sheet-close')`));
ok('brief: sheets carry the app state (stated weight, open items, estimate)', await b.ev(`(() => { const t = document.querySelector('.sheets-root').textContent; return t.includes('3,000 lb') && t.includes('Open') && t.includes('Illustrative estimate') && t.includes('not a quotation'); })()`));
await b.key('Escape'); await b.sleep(400);
ok('brief: Escape closes the preview, focus returns', await b.ev(`document.querySelector('.sheets-root').dataset.open === 'false' && document.activeElement?.dataset.cta === 'preview'`));
await cta('email', 300);
ok('brief: email copy asks only for an address', await b.ev(`document.activeElement?.id === 'copy-email' && document.querySelectorAll('.keep-email input').length === 1 && !document.querySelector('.keep-email input[type=checkbox]')`));
await cta('email-send', 200);
ok('brief: invalid address → inline error', (await text('.keep-email')).includes('Enter an email address'));
await b.ev(`(() => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const i = document.getElementById('copy-email'); s.call(i, 'copy@example.com'); i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
await cta('email-send', 300);
ok('brief: email copy is labelled a demo; nothing sent', (await text('.keep-done')).includes('no email was sent'));
await click('[data-feedback="somewhat_clearer"]', 300);
ok('brief: optional feedback acknowledged', (await text('.feedback')).includes('Thanks'));

await cta('quote', 600);
ok('brief: contact step is demo-labelled and focused', (await text('.contact')).includes('not stored or sent') && (await b.ev(`document.activeElement?.id`)) === 'c-name');
await b.ev(`(() => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const i = document.getElementById('c-email'); s.call(i, 'test@example.com'); i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
await cta('cancel', 300);
ok('brief: cancel returns to review', (await b.ev(`document.querySelectorAll('#c-name').length`)) === 0);
await cta('quote', 400);
ok('brief: quote step explains what is shared and what happens next', (await text('.contact')).includes('What the supplier receives') && (await text('.contact')).includes('What happens next'));
await cta('send', 400);
ok('brief: no consent → not sent, inline prompt', (await stage()) === 'brief' && (await text('.contact')).includes('Tick the box') && (await b.ev(`document.activeElement?.id`)) === 'c-consent');
await click('#c-consent', 200);
await cta('send', 1700);
ok('brief: simulated send → explicit "nothing was sent"', (await text('.context')).includes('Nothing was sent') && (await text('.context')).includes('DEMO-'));
// The only storage allowed is the arrival's "intro seen this session" flag (src/arrival/plan.ts): no data the buyer entered.
ok('brief: nothing persisted in the browser', await b.ev(`localStorage.length === 0 && Object.keys(sessionStorage).every((k) => k === 'formiq.arrival.v1' && sessionStorage.getItem(k) === '1') && !document.body.innerHTML.includes('test@example.com')`));
const evs = await b.ev(`window.__formiqEvents.map((e) => e.name)`);
const MILESTONES = ['experience_viewed', 'conversation_started', 'requirements_completed', 'configuration_viewed', 'scenario_compared', 'brief_generated', 'quote_request_started', 'experience_feedback'];
ok('analytics: journey milestones recorded, each once', MILESTONES.every((n) => evs.filter((x) => x === n).length === 1), JSON.stringify(evs));
ok('analytics: download + email request recorded; simulated sends never "sent"/"submitted"', evs.includes('brief_downloaded') && evs.includes('email_brief_requested') && !evs.some((n) => ['email_brief_sent', 'quote_request_submitted', 'lead_qualified'].includes(n)));
ok('analytics: no personal info or project details in events', await b.ev(`!/@|example\.com|Columbus|3,?000|test/i.test(JSON.stringify(window.__formiqEvents))`));
ok('analytics: dev session is "internal", one anonymous session id', await b.ev(`(() => { const e = window.__formiqEvents; return e.every((x) => x.mode === 'internal' && x.session === e[0].session) && /^[0-9a-f-]{36}$/.test(e[0].session); })()`));
await cta('keep', 600);
ok('brief: keep exploring → back to fine-tune', (await stage()) === 'refine');

// Going back keeps progress; the assistant can jump ahead
await click('[data-stage-btn=arrival]', 500);
ok('progress: back to 01 keeps later scenes reachable', (await stage()) === 'arrival' && !(await b.ev(`document.querySelector('[data-stage-btn=brief]').disabled`)));
await ask('What information am I missing before requesting a quote?', 4500);
ok('assistant: missing-info question opens the brief', (await stage()) === 'brief');

// Reset
await cta('reset', 1000);
ok('reset → arrival, conversation cleared, progress locked', (await stage()) === 'arrival' && (await b.ev(`document.querySelectorAll('.msg-user').length`)) === 0 && (await b.ev(`document.querySelector('[data-stage-btn=understanding]').disabled`)));
await ask('How can I maximize storage in my warehouse?', 4500);
ok('assistant from arrival: jumps to options with the denser layout', (await stage()) === 'discovery' && (await pressed('.scenarios [data-item=layout-density]')) === 'true');
await cta('reset', 900);
await cta('example', 900);
ok('example: straight to options, labelled facts', (await stage()) === 'discovery' && (await racks()) > 0);

// Keyboard: Tab reaches the primary CTA and the composer
await cta('reset', 900);
await b.ev('document.body.focus()'); let seenCta = false, reached = false;
for (let i = 0; i < 60 && !reached; i++) { await b.key('Tab'); seenCta ||= await b.ev(`document.activeElement?.dataset.cta === 'plan'`); reached = await b.ev(`document.activeElement?.id === 'ask'`); }
ok('keyboard: Tab reaches the primary CTA, then the composer', seenCta && reached);

// Reduced motion: answers appear in full immediately; scenes switch without staging
await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await b.send('Page.navigate', { url: url2d }); await b.sleep(1500);
await cta('plan', 50);
ok('reduced motion: scene switches instantly', (await stage()) === 'intake' && (await b.ev(`getComputedStyle(document.querySelector('.intake-question')).opacity`)) === '1');
await type('Which equipment categories are contributing most to my estimated costs?'); await b.key('Enter'); await b.sleep(1800);
ok('reduced motion: full answer + trace without staging', (await b.ev(`[...document.querySelectorAll('.msg-ai p')].length`)) >= 3 && (await b.ev(`document.querySelectorAll('.trace li').length`)) >= 1);

// ── 3D stage (WebGL) ────────────────────────────────────────────────────────────────────────────────────────────────
await b.send('Emulation.setEmulatedMedia', { features: [] });
await b.send('Page.navigate', { url }); await b.sleep(3500);
const hasGL = await b.ev(`!!document.querySelector('.stage canvas')`);
ok('3D: WebGL canvas mounted (else 2D fallback)', hasGL || await b.ev(`!!document.querySelector('.stage .plan-svg')`), hasGL ? 'webgl' : 'fallback');
if (hasGL) {
  ok('3D: view controls present', await b.ev(`document.querySelectorAll('.stage-view .seg-mini button').length`) === 2);
  ok('3D: floor labels are DOM, not separate roots', await b.ev(`document.querySelectorAll('.scene-overlay .scene-label').length`) >= 2);
  await cta('plan', 600); await cta('skip', 1200);
  ok('3D: understanding labels the building\'s areas', await b.ev(`[...document.querySelectorAll('.scene-label')].some(x => x.textContent.includes('Storage area'))`));
  await cta('explore', 1500);
  await ask('How can I maximize storage in my warehouse?');
  await b.ev(`(() => { const s = document.querySelector('.stage-inspect select'); s.value = 'lane-2'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`); await b.sleep(500);
  ok('3D: callout anchored over the scene', (await text('.scene-overlay .callout')).includes('Drive-in lane 3'));
  await b.ev(`document.querySelector('.stage-view .seg-mini button:last-child').click()`); await b.sleep(900);
  ok('3D: top view shows aisle labels', await b.ev(`[...document.querySelectorAll('.scene-label')].some(x => x.textContent.includes('Forklift aisle'))`));
  await click('.scenarios [data-item=layout-selective]', 1200);
  ok('3D: layout switch survives without errors', !b.errors.some((e) => /^(EXC|error)/.test(e) && !/THREE\.Clock/.test(e)), JSON.stringify(b.errors.slice(0, 2)));
}

// ── Mobile ──────────────────────────────────────────────────────────────────────────────────────────────────────────
await b.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await b.send('Page.navigate', { url }); await b.sleep(2000);
ok('mobile: no horizontal page overflow', await b.ev(`document.documentElement.scrollWidth <= window.innerWidth`), `${await b.ev('document.documentElement.scrollWidth')}`);
ok('mobile: compact progress shown', (await text('.progress-sm')).includes('01 / 06'));
ok('mobile: CTA bar visible without scrolling', await b.ev(`(() => { const r = document.querySelector('.cta-primary').getBoundingClientRect(); return r.bottom <= innerHeight && r.top > 0; })()`));
await click('.orb-fab', 600);
ok('mobile: sheet opens with composer focused', (await b.ev(`document.querySelector('.assistant').dataset.open`)) === 'true' && (await b.ev(`document.activeElement?.id`)) === 'ask');
ok('sheet: scrim shown + page inert', (await b.ev(`document.querySelector('.sheet-scrim').dataset.open`)) === 'true' && await b.ev(`document.querySelector('.hero-grid').inert`));
await click('.starters button', 4500);
ok('mobile: "See it in your plan" offered', await b.ev(`[...document.querySelectorAll('button')].some(x => x.textContent === 'See it in your plan')`));
await b.ev(`[...document.querySelectorAll('button')].find(x => x.textContent === 'See it in your plan').click()`); await b.sleep(900);
ok('mobile: sheet closes onto the scene the answer moved to', (await b.ev(`document.querySelector('.assistant').dataset.open`)) === 'false' && (await stage()) !== 'arrival');
await click('.orb-fab', 600);
await click('.sheet-scrim', 600);
ok('sheet: scrim tap closes', (await b.ev(`document.querySelector('.assistant').dataset.open`)) === 'false');
await click('.orb-fab', 700);
const hb = await b.ev(`(() => { const r = document.querySelector('.sheet-handle').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
const mouse = (t, y) => b.send('Input.dispatchMouseEvent', { type: t, x: hb[0], y, button: 'left', buttons: t === 'mouseReleased' ? 0 : 1, clickCount: 1 });
await mouse('mousePressed', hb[1]);
for (let i = 1; i <= 6; i++) { await mouse('mouseMoved', hb[1] + i * 22); await b.sleep(16); }
ok('sheet: follows the finger 1:1 while dragging', (await b.ev(`getComputedStyle(document.querySelector('.assistant')).transform`)).includes('132'));
await mouse('mouseReleased', hb[1] + 132); await b.sleep(700);
ok('sheet: flick down dismisses (momentum projection)', (await b.ev(`document.querySelector('.assistant').dataset.open`)) === 'false');

console.log(`\n${pass} passed, ${fail} failed · console errors: ${JSON.stringify(b.errors.filter((e) => !/THREE\.Clock/.test(e)))}`);
b.close();
process.exit(fail ? 1 : 0);
