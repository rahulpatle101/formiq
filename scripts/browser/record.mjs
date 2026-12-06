// Render the film to MP4 without screen recording: headless Chrome plays /demo/?present at an exact viewport, every
// painted frame is captured with its timestamp, and ffmpeg resamples to a constant 30 fps.
// Usage: node scripts/browser/record.mjs <url> <out.mp4> <width> <height> [deviceScaleFactor] [seconds]
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { launch } from './cdp.mjs';
const [url = 'http://localhost:5196/demo/?present', out = 'screens/rack-film-1920x1080.mp4', w = '1920', h = '1080', dpr = '1', secs = '50'] = process.argv.slice(2);
const W = +w, H = +h, D = +dpr;
const tmp = resolve(dirname(out), `.frames-${W}x${H}`);
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

const b = await launch(resolve(dirname(out), '.chrome-rec'), 9501);
await b.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: W < H });
await b.send('Page.navigate', { url }); await b.sleep(6000); // fonts, 3D chunk and the orbit settle first

const frames = [];
b.on('Page.screencastFrame', (p) => {
  const file = join(tmp, `f${String(frames.length).padStart(5, '0')}.jpg`);
  writeFileSync(file, Buffer.from(p.data, 'base64'));
  frames.push({ file, t: p.metadata.timestamp });
  b.send('Page.screencastFrameAck', { sessionId: p.sessionId });
});
await b.send('Page.startScreencast', { format: 'jpeg', quality: 94, maxWidth: W * D, maxHeight: H * D, everyNthFrame: 1 });
await b.sleep(600);
await b.ev(`document.querySelector('.dm-landing .btn-primary').click()`);
const start = Date.now() / 1000;
await b.sleep(+secs * 1000); // the film (DURATION in src/demo/script.ts, ~48 s) + a held end frame
await b.send('Page.stopScreencast');
b.close();

// Drop the landing frames before the click; hold each frame for its real duration.
// The landing can stay painted for a few frames after the click (React resets the app first); the film's first
// 0.4 s is Blocky's clip-in on an empty page, so starting there loses nothing.
const kept = frames.filter((f) => f.t >= start + 0.4);
const lines = [];
kept.forEach((f, i) => { const d = (kept[i + 1]?.t ?? f.t + 1.2) - f.t; lines.push(`file '${f.file}'`, `duration ${Math.max(0.001, d).toFixed(4)}`); });
lines.push(`file '${kept.at(-1).file}'`);
writeFileSync(join(tmp, 'list.txt'), lines.join('\n'));
const span = kept.at(-1).t - kept[0].t;
console.log(`frames: ${kept.length} over ${span.toFixed(1)} s → avg ${(kept.length / span).toFixed(1)} fps captured`);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt'),
  '-vf', `scale=${W * D}:${H * D}:flags=lanczos,fps=30,format=yuv420p`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-movflags', '+faststart', out]);
console.log('wrote', out, 'errors:', JSON.stringify(b.errors.filter((e) => !/THREE\.Clock/.test(e))));
