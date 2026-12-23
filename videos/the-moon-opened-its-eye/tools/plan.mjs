#!/usr/bin/env node
// First-draft edit from the song: reads audio/beats.json and writes app/edits/<name>.json with a shot on every
// phrase - slow in the intro, faster through the build, impact frames and action on the drop, a title at the end.
// It is a starting point: open the JSON afterwards and direct it (order, palettes, poses, text).
//   node tools/plan.mjs <name> [--seed=1] [--title="DRAWN|IN CODE"] [--sub=2bft.in] [--pals=moon,ember,blood,storm] [--beats=beats.json]
import fs from 'node:fs';
import path from 'node:path';
import { root, arg, readJson } from './common.mjs';

const name = process.argv[2]; if (!name || name.startsWith('--')) { console.error('usage: node tools/plan.mjs <name> [--seed=1] [--title="A|B"] [--sub=text] [--pals=moon,ember,...]'); process.exit(1); }
const beatsFile = arg('beats', 'beats.json'), bj = readJson(path.join(root, 'audio', beatsFile)), B = bj.beats;
let a = (+arg('seed', 1) * 2654435761) >>> 0; const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = xs => xs[Math.floor(rnd() * xs.length)];
const pals = String(arg('pals', 'moon,ember,blood,storm,jade')).split(','), calmPal = pals[0];
const nearest = t => { let bi = 0; for (let i = 0; i < B.length; i++) if (Math.abs(B[i] - t) < Math.abs(B[bi] - t)) bi = i; return bi; };
const sec = n => bj.sections.find(s => s.name === n), range = n => { const s = sec(n); return s ? [nearest(s.t0), nearest(s.t1)] : null; };
const shots = [], add = (at, scene, o = {}) => shots.push({ at: +at.toFixed(2), scene, ...o });

// calm shots for the intro, 4 beats each
const CALM = [() => ['sky', { pal: 'dawn', smooth: true, cam: { z: [1.0, 1.12], y: [0, -30] } }], () => ['eye', { pal: calmPal, open: 'opens', cam: { z: [1.0, 1.06] } }],
  () => ['moon', { pal: calmPal, smooth: true, cam: { z: [1.14, 1.0], y: [40, 0] } }], () => ['face', { pal: calmPal, down: true, cam: { z: [1.0, 1.1] } }], () => ['blade', { pal: calmPal }]];
const TENSE = [p => ['blade', { pal: p, cam: { z: [1.05, 1.2] } }], p => ['eye', { pal: p, open: 'narrow', glow: 0.5, angry: true, flip: rnd() < 0.5 }], p => ['moon', { pal: p, pose: 'ready', big: true, cam: { z: [1.1, 1.3], y: [-80, -160] } }],
  p => ['face', { pal: p, mouth: 'teeth', lit: 'both', cam: { z: [1.25, 1.1] } }]];
const ACTION = [p => ['slash', { pal: p, angle: +(rnd() * 1.2 - 0.6).toFixed(2) }], p => ['slash', { pal: p, n: 4, fig: false }], () => ['water', { shape: pick(['spiral', 'ring', 'rise']), second: true }],
  () => ['flame', { shape: pick(['spiral', 'ring', 'rise']), second: true, pose: pick(['high', 'swing']) }], p => ['run', { pal: p, facing: rnd() < 0.5 ? 1 : -1 }], p => ['lightning', { pal: pick(['storm', 'jade', p]), pose: pick(['ready', 'high']) }], p => ['clash', { pal: p }]];
const CLOSE = [p => ['eye', { pal: p, glow: 0.8, wide: true, shrink: true, angry: true, mark: rnd() < 0.5, slit: rnd() < 0.3, flip: rnd() < 0.5 }], p => ['face', { pal: p, mouth: pick(['smirk', 'teeth', 'flat']), scar: rnd() < 0.4, cam: { z: [1.3, 1.15] } }]];
let last = ''; const fresh = pool => { let f, s; do { f = pick(pool); s = f(pick(pals)); } while (s[0] + (s[1].shape ?? '') === last && pool.length > 1); last = s[0] + (s[1].shape ?? ''); return s; };

const intro = range('intro'), build = range('build'), drop = range('drop'), outro = range('outro');
let b = 0;
if (intro) for (let i = 0; b < intro[1]; b += 4, i++) { const [sc, o] = CALM[i % CALM.length](); add(b, sc, i ? o : { ...o, in: 'dip', dip: 0.8 }); }
if (build) {
  b = build[0]; const half = build[0] + Math.floor((build[1] - build[0]) / 2), endB = build[1] - 1;
  for (; b < half; b += 2) { const [sc, o] = fresh(TENSE); add(b, sc, o); }
  for (; b < endB; b += 1) { const [sc, o] = fresh(b === endB - 1 ? [p => ['eye', { pal: p, ignite: true, shrink: true, wide: true, angry: true, mark: true, cam: { z: [1.0, 1.25] } }]] : TENSE); add(b, sc, o); }
  add(endB, 'black');
}
if (drop) for (b = drop[0], last = ''; b < drop[1]; b += 4) {
  const bar = (b - drop[0]) / 4, left = drop[1] - b, form = left < 4 ? 'C' : bar % 2 === 0 ? 'A' : pick(['B', 'C']);
  if (form === 'A') { add(b, 'impact', { pal: pick(pals), pose: pick(['leap', 'swing', 'high']), facing: rnd() < 0.5 ? 1 : -1 }); let [sc, o] = fresh(ACTION); add(b + 0.5, sc, o); [sc, o] = fresh(ACTION); add(b + 2, sc, { ...o, in: 'flash' }); }
  else if (form === 'B') { let [sc, o] = fresh(ACTION); add(b, sc, { ...o, in: 'impact' }); [sc, o] = fresh(CLOSE); add(b + 1, sc, { ...o, in: 'flash' }); [sc, o] = fresh(ACTION); add(b + 2, sc, { ...o, in: 'flash' }); }
  else { let [sc, o] = fresh(ACTION); add(b, sc, { ...o, in: 'flash' }); if (left >= 3) { [sc, o] = fresh(CLOSE); add(b + 2, sc, { ...o, in: 'flash' }); [sc, o] = fresh(ACTION); add(b + 3, sc, { ...o, in: 'impact' }); } }
}
const title = String(arg('title', 'DRAWN|IN CODE')).split('|'), sub = arg('sub', '');
if (outro) { const n = outro[1] - outro[0], endB = Math.max(outro[1], B.length - 1); add(outro[0], 'moon', { pal: calmPal, big: true, duel: true, in: 'flash', smooth: true, cam: { z: [1.2, 1.0] } }); if (n >= 4) add(outro[0] + Math.floor(n / 2), 'title', { pal: calmPal, big: title, ...(sub ? { sub } : {}), in: 'dip', smooth: true }); }
if (!shots.length) { console.error('beats.json has no intro/build/drop/outro sections to plan from'); process.exit(1); }

const out = path.join(root, 'app', 'edits', `${name}.json`); fs.mkdirSync(path.dirname(out), { recursive: true });
const body = '{\n  "title": ' + JSON.stringify(name) + ',\n  "beats": ' + JSON.stringify(beatsFile) + ',\n  "twos": 12,\n  "shots": [\n' + shots.map(s => '    ' + JSON.stringify(s)).join(',\n') + '\n  ]\n}\n';
fs.writeFileSync(out, body);
console.log(`${out}: ${shots.length} shots over ${bj.duration.toFixed(1)} s at ${bj.bpm} bpm`);
