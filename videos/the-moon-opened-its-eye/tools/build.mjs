#!/usr/bin/env node
// Full render of an edit with its song, a phone copy in deliver/, and a loudness check.
//   node tools/build.mjs <edit> [--fps=30] [--cq=19] [--audio=track.wav] [--name=<deliver file name>]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { RENDER, CODEC, root, arg, readJson } from './common.mjs';

const id = process.argv[2]; if (!id || id.startsWith('--')) { console.error('usage: node tools/build.mjs <edit> [--fps=30] [--cq=19] [--audio=track.wav] [--name=..]'); process.exit(1); }
const edit = readJson(path.join(root, 'app', 'edits', `${id}.json`)), beats = readJson(path.join(root, 'audio', edit.beats ?? 'beats.json'));
const B = beats.beats, step = (B[B.length - 1] - B[0]) / (B.length - 1);
const at = v => typeof v === 'string' && v.endsWith('s') ? parseFloat(v) : (v >= B.length - 1 ? B[B.length - 1] + (v - (B.length - 1)) * step : B[Math.floor(v)] + (v - Math.floor(v)) * step);
const dur = edit.end != null ? at(edit.end) : beats.duration, fps = +arg('fps', 30), frames = Math.round(dur * fps);
const audio = path.join(root, 'audio', arg('audio', edit.audio ?? 'track.wav')), out = path.join(root, 'out', `${id}.mp4`);
if (!fs.existsSync(audio)) { console.error('song not found: ' + audio); process.exit(1); }
console.log(`${id}: ${edit.shots.length} shots, ${dur.toFixed(2)} s, ${frames} frames`);
let r = spawnSync('node', [RENDER, `--page=${path.join(root, 'app', 'amv.html')}?edit=${id}`, '--mode=video', '--flip=0', '--w=1080', '--h=1920', `--fps=${fps}`, `--frames=${frames}`, `--cq=${arg('cq', 19)}`, `--audio=${audio}`, `--mount=/audio=${path.join(root, 'audio')}`, `--out=${out}`], { stdio: 'inherit' });
if (r.status) { console.error('render failed'); process.exit(r.status); }
const deliver = path.join(root, 'deliver'); fs.mkdirSync(deliver, { recursive: true });
const dst = path.join(deliver, `${arg('name', edit.deliver ?? id)}.mp4`);
// phone copy: the master keeps every grain speck (about 2 MB/s); this one is small enough to send
const enc = CODEC === 'h264_nvenc' ? ['-c:v', 'h264_nvenc', '-preset', 'p7', '-rc', 'vbr', '-b:v', '5M', '-maxrate', '8M', '-bufsize', '16M'] : ['-c:v', CODEC, '-preset', 'slow', '-b:v', '5M', '-maxrate', '8M', '-bufsize', '16M'];
r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', out, ...enc, '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', dst], { stdio: 'inherit' });
if (r.status) { console.error('phone-copy encode failed, copying the master instead'); fs.copyFileSync(out, dst); }
r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', dst, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' });
const I = /I:\s+(-?[\d.]+) LUFS/g, P = /Peak:\s+(-?[\d.]+) dBFS/g; let m, lufs, peak; while ((m = I.exec(r.stderr))) lufs = m[1]; while ((m = P.exec(r.stderr))) peak = m[1];
console.log(`deliver: ${dst}  ${(fs.statSync(dst).size / 1e6).toFixed(1)} MB  loudness ${lufs} LUFS, true peak ${peak} dBTP (aim -14 / under -1)`);
