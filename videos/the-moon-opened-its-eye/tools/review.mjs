#!/usr/bin/env node
// One frame per shot on contact sheets, to look at before a full render.
//   node tools/review.mjs <edit> [--at=0.5] [--cols=5] [--times=1.2,3.4]   (--at = how far into each shot, 0..1)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { RENDER, arg, root } from './common.mjs';

const id = process.argv[2]; if (!id) { console.error('usage: node tools/review.mjs <edit> [--at=0.5] [--cols=5] [--times=..]'); process.exit(1); }
const frac = arg('at', '0.5'), cols = +arg('cols', 5), times = arg('times', ''), out = path.join(root, 'out', 'review', id);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const a = [RENDER, `--page=${path.join(root, 'app', 'amv.html')}?edit=${id}`, '--mode=stills', '--flip=0', '--w=540', '--h=960', `--mount=/audio=${path.join(root, 'audio')}`, `--out=${out}`];
a.push(times ? `--stills=${times}` : '--stills=0'); if (!times) a.push(`--set.sheet=${frac}`);
const r = spawnSync('node', a, { stdio: 'inherit' }); if (r.status) process.exit(r.status);
const files = fs.readdirSync(out).filter(f => f.endsWith('.png')).sort((x, y) => parseFloat(x.split('_')[1]) - parseFloat(y.split('_')[1]));
files.forEach((f, i) => fs.renameSync(path.join(out, f), path.join(out, `f${String(i).padStart(3, '0')}.png`)));
const per = cols * 2, sheets = Math.ceil(files.length / per);
for (let s = 0; s < sheets; s++) {
  const dst = path.join(out, `sheet_${s + 1}.jpg`);
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-start_number', String(s * per), '-i', path.join(out, 'f%03d.png'), '-frames:v', '1', '-vf', `scale=432:-1,tile=${cols}x2:padding=6:color=0x202020`, '-q:v', '3', dst], { stdio: 'inherit' });
  console.log('sheet: ' + dst + `  (shots ${s * per + 1}-${Math.min(files.length, (s + 1) * per)})`);
}
