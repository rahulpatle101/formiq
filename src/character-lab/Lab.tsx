// FORMIQ — assistant character study (temporary, dev-only page). Three bodies for the pin-screen being, one
// personality (friendly guide), every state, at the sizes the app uses, plus a simulated conversation to feel timing.
import { useEffect, useRef, useState } from 'react';
import type { AIState } from '@/components/smoothui/ai-core';
import { Being, type Variant } from '@/components/character/Being2D';
import { RodBeing, type Form } from '@/components/character/RodBeing';

const STATES: { id: AIState; label: string; what: string }[] = [
  { id: 'idle', label: 'Idle', what: 'Breathes, blinks, follows your cursor with its eyes.' },
  { id: 'listening', label: 'Listening', what: 'Eyes widen and it leans toward you while you type.' },
  { id: 'thinking', label: 'Thinking', what: 'Glances up and away; a scan runs across its rods.' },
  { id: 'streaming', label: 'Responding', what: 'Mouth and rods move in a talking rhythm.' },
  { id: 'done', label: 'Done', what: 'Happy eyes, a smile and a small hop of delight.' },
  { id: 'error', label: 'Error', what: 'Sinks and dims, a little sheepish. Never alarming.' },
];
const VARIANTS: { id: Variant; name: string; idea: string; plus: string; minus: string }[] = [
  { id: 'pinhead', name: 'A · Pin-head', idea: 'A round field of rods. Eyes and smile are gaps in the rods, the way the wordmark\'s letters are rods that are lit.', plus: 'Closest to the wordmark; the face still reads at 40px.', minus: 'Flat: more an icon than a creature.' },
  { id: 'totem', name: 'B · Totem', idea: 'Seven rods, the rod symbol come alive. Eyes are notches; it hops rod by rod when pleased.', plus: 'Calmest and lightest to draw; the rod symbol come alive.', minus: 'Hardest face to read at 40–44px.' },
  { id: 'relief', name: 'C · Relief', idea: 'A pin-screen toy seen in isometric. The pins push up into a face, like a hand pressed into the real thing.', plus: 'Most character: at 84px it reads as a real little face.', minus: 'Heaviest to draw (a few hundred pins); grainy at 40px.' },
];
const FORMS: { id: Form; name: string; idea: string }[] = [
  { id: 'head', name: 'Round head', idea: 'A\'s round face, built as a thick disc of rods. Closest to round 1 A.' },
  { id: 'block', name: 'Block', idea: 'The cube of rods from orb-vide-2. Most architectural, most like racking.' },
  { id: 'bubble', name: 'Soft', idea: 'A wobbling rod sphere (orb-vide-1, -3). Softest and most alive; settles when done.' },
];
const SCRIPT: [AIState, number][] = [['thinking', 1700], ['streaming', 2300], ['done', 1900], ['idle', 0]];

export function Lab() {
  const [state, setState] = useState<AIState>('idle');
  const [form, setForm] = useState<Form>('head');
  const [text, setText] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  useEffect(() => clear, []);

  const play = (q: string) => {
    clear();
    setLog((l) => [...l.slice(-3), `You: ${q}`]);
    let at = 0;
    SCRIPT.forEach(([s, ms]) => {
      timers.current.push(window.setTimeout(() => {
        setState(s);
        if (s === 'streaming') setLog((l) => [...l.slice(-3), 'Assistant (simulated): Let\'s explore storage configurations based on your space.']);
      }, at));
      at += ms;
    });
  };

  return (
    <div className="cl">
      <header className="cl-head">
        <div>
          <h1>Assistant character · pin-screen being</h1>
          <p>Temporary study page, not in the build. One personality, the <b>friendly guide</b>, in three bodies, all made of the brand's vertical rods. Move your cursor: they look at you. Nothing here is a live AI; the conversation is scripted.</p>
        </div>
        <div className="cl-states" role="group" aria-label="State">
          {STATES.map((s) => <button key={s.id} type="button" aria-pressed={state === s.id} onClick={() => { clear(); setState(s.id); }}>{s.label}</button>)}
        </div>
        <p className="cl-what" aria-live="polite"><b>{STATES.find((s) => s.id === state)!.label}</b> — {STATES.find((s) => s.id === state)!.what}</p>
      </header>

      <section className="cl-r2" aria-labelledby="r2-title">
        <div className="cl-r2-intro">
          <h2 id="r2-title">Round 2 · Rod block — Block chosen (“Blocky”)</h2>
          <p>A's face on the front, C's ripple on top. A block of vertical rods seen slightly from above: the front rods have the eyes and smile cut out of them, so the darker rods behind show through as shadow. While it thinks, a ripple runs through the rod tops (orb-vide-2) and signal-blue light glows in the gaps (orb-vide-3). When it's done, the rods settle into a tight block (orb-vide-1). Below 60px it turns to face you, so it reads like A.</p>
          <div className="cl-states" role="group" aria-label="Body shape">
            {FORMS.map((f) => <button key={f.id} type="button" aria-pressed={form === f.id} onClick={() => setForm(f.id)}>{f.name}</button>)}
          </div>
          <p className="cl-what">{FORMS.find((f) => f.id === form)!.idea}</p>
        </div>
        <div className="cl-r2-main">
          <div className="cl-stage cl-r2-hero"><RodBeing form={form} state={state} size={360} /></div>
          <div className="cl-sizes" aria-label="At app sizes">
            {[84, 44, 40].map((s) => <figure key={s}><RodBeing form={form} state={state} size={s} /><figcaption>{s}px</figcaption></figure>)}
          </div>
        </div>
        <div className="cl-r2-compare" aria-label="All three shapes">
          {FORMS.map((f) => <figure key={f.id}><RodBeing form={f.id} state={state} size={150} /><figcaption>{f.name}</figcaption></figure>)}
        </div>
      </section>

      <h2 className="cl-round">Round 1 · three bodies (for comparison)</h2>
      <section className="cl-grid">
        {VARIANTS.map((v) => (
          <article key={v.id} className="cl-card">
            <div className="cl-stage"><Being variant={v.id} state={state} size={240} /></div>
            <h2>{v.name}</h2>
            <p>{v.idea}</p>
            <p className="cl-pm"><span>+ {v.plus}</span><span>− {v.minus}</span></p>
            <div className="cl-sizes" aria-label="At app sizes">
              {[84, 44, 40].map((s) => <figure key={s}><Being variant={v.id} state={state} size={s} /><figcaption>{s}px</figcaption></figure>)}
            </div>
          </article>
        ))}
      </section>

      <section className="cl-convo" aria-label="Simulated conversation">
        <h2>Feel the timing</h2>
        <p>Type to make them listen; press Enter to run a scripted reply: thinking → responding → done.</p>
        <div className="cl-convo-row">
          <RodBeing form={form} state={state} size={64} />
          {VARIANTS.filter((v) => v.id !== 'totem').map((v) => <Being key={v.id} variant={v.id} state={state} size={64} />)}
          <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { play(text.trim()); setText(''); } }}>
            <input value={text} placeholder="e.g. I need to equip a 10,000 sq ft warehouse"
              aria-label="Message (simulated)"
              onChange={(e) => { setText(e.target.value); if (!timers.current.length) setState(e.target.value ? 'listening' : 'idle'); }} />
            <button type="submit">Send</button>
          </form>
        </div>
        <ul className="cl-log">{log.map((l, i) => <li key={i}>{l}</li>)}</ul>
      </section>
    </div>
  );
}
