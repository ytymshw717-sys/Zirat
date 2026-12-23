// Synthesises an original 16-bar AMV song (moody minor intro -> build -> hard drop -> outro) and its exact beats.json.
// Usage: node tools/track.mjs [--bpm=140] [--seed=1] [--out=audio/track]
import { SR, Stem, gen, noise, adsr, lp, hp, bp, mul, sum, fadeEnds, osc, rng, mtof, reverb } from './dsp.mjs';
import { pluck, boom, cymbal, pad, riser } from './sfxlib.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const a = process.argv.find(s => s.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const BPM = +arg('bpm', 140), SEED = +arg('seed', 1), ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = (arg('out') ? path.resolve(arg('out')) : path.join(ROOT, 'audio', 'track')).replace(/\.wav$/i, '');
const WAV = OUT + '.wav', JSON_OUT = path.basename(OUT) === 'track' ? path.join(path.dirname(OUT), 'beats.json') : OUT + '.beats.json';

const TAU = Math.PI * 2, dB = x => 20 * Math.log10(Math.max(x, 1e-9));
const B = 60 / BPM, BAR = 4 * B, S16 = B / 4, DUR = 16 * BAR, at = (bar, s16 = 0) => bar * BAR + s16 * S16;   // bars are 0-indexed here
const T_BUILD = at(4), T_CUT = at(5, 12), T_DROP = at(6), T_OUT = at(14);
const R = rng(SEED), sd = () => 1 + Math.floor(R() * 1e6), vel = (a = 0.18) => 1 - a * R();
const hits = [], hit = (t, s, kind) => hits.push({ t: +t.toFixed(3), s: +s.toFixed(2), kind });
const env = (x, k, a = 0.001) => x.map((v, i) => v * Math.exp(-i / SR * k) * Math.min(1, i / (a * SR)));

// ---- instruments ------------------------------------------------------------------------------------------------
const kickH = (amp = 1) => fadeEnds(sum(gen(0.34, t => Math.tanh(2.5 * Math.sin(TAU * (47 * t + 4.2 * (1 - Math.exp(-t * 40))))) * Math.exp(-t * 8) * amp), mul(env(hp(noise(0.012, 11), 3000), 300, 0.0002), 0.35 * amp)), 0.0005, 0.03);
const kickS = (amp = 1) => fadeEnds(lp(gen(0.4, t => Math.sin(TAU * (44 * t + 1.6 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 9) * amp), 170), 0.001, 0.03);
const snr = (amp = 1, pitch = 1) => sum(mul(env(bp(noise(0.22, sd()), 1900 * pitch, 0.7), 24), amp * 1.5), gen(0.16, t => Math.sin(TAU * 185 * pitch * t) * Math.exp(-t * 30) * amp * 0.55));
const clp = (amp = 1) => bp(noise(0.3, sd()), 1500, 0.8).map((v, i) => { const t = i / SR; let e = t >= 0.03 ? Math.exp(-(t - 0.03) * 20) : 0; for (const d of [0, 0.011, 0.022]) if (t >= d) e += 0.6 * Math.exp(-(t - d) * 80); return v * e * amp * 1.6; });
const hat = (open, amp = 1) => mul(env(hp(noise(open ? 0.25 : 0.05, sd()), 7500), open ? 16 : 90, 0.0005), amp);
const bass = (m, dur, amp = 1) => { const f = mtof(m), sub = gen(dur, t => Math.tanh(2.6 * Math.sin(TAU * f * t) * (0.6 + 0.4 * Math.exp(-t * 6)))); const reese = hp(lp(sum(osc(dur, () => f * 2.012, 'saw'), osc(dur, () => f * 1.988, 'saw')), 650, 1.1), 110); return fadeEnds(sum(mul(sub, 0.55 * amp), mul(reese, 0.17 * amp)), 0.004, 0.02); };
const lead = (m, dur, amp = 1) => { const f = mtof(m), x = sum(osc(dur, () => f * 1.004, 'saw'), osc(dur, () => f * 0.996, 'saw'), mul(osc(dur, () => f / 2, 'sq'), 0.5)); return fadeEnds(lp(x.map((v, i) => v * adsr(i / SR, dur, 0.004, 0.05) * Math.exp(-i / SR * 3) * amp * 0.2), 3800, 1.2), 0.002, 0.01); };
const keys = (m, dur, amp = 1) => { const f = mtof(m); return fadeEnds(sum(gen(dur, t => (Math.sin(TAU * f * t) + 0.5 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 3) + 0.25 * Math.sin(TAU * 3.01 * f * t) * Math.exp(-t * 6)) * Math.exp(-t * 2.2) * Math.min(1, t / 0.003) * amp * 0.3), pluck(f, dur, 0.996, sd(), amp * 0.22)), 0.001, 0.05); };

// ---- song: F minor, i-VI-III-VII (Fm Db Ab Eb), one chord per bar ---------------------------------------------------
const CH = [[29, [53, 56, 60]], [37, [49, 53, 56]], [32, [56, 60, 63]], [39, [51, 55, 58]]];           // [bass root, triad]
const arpOf = ([a, b, c]) => [a, c, a + 12, b + 12, c + 12, b + 12, a + 12, c];
const HOOK = [[72, , 68, 72, , 75, 72, ,], [73, , 68, 73, , 77, 73, 68], [75, , 72, 75, , 80, 75, 72], [75, , 70, 75, , 79, 77, 75]];   // 8th-note slots
const drums = new Stem(DUR), bassS = new Stem(DUR), mus = new Stem(DUR), send = new Stem(DUR), N = drums.N;
const note = (t, x, g = 1, pan = 0, wet = 0.5) => { mus.add(t, x, g, pan); send.add(t, x, g * wet, pan); };
const subOf = r => mtof(r < 33 ? r + 12 : r);

// intro (bars 1-4) + build harmony (bars 5-6): arpeggio, pad, sub, heartbeat kick
for (let bar = 0; bar < 6; bar++) {
  const [r, n] = CH[bar % 4], ap = arpOf(n);
  for (let i = 0; i < 8; i++) { if (bar < 2 && (i === 1 || i === 6)) continue; const t = at(bar, i * 2); if (t < T_CUT) note(t, keys(ap[i], 1.6, 0.85 * vel()), bar < 4 ? 0.5 : 0.62, i % 2 ? 0.3 : -0.3, 0.9); }
  note(at(bar), pad(n.concat(n[0] + 12), BAR * 1.05, 1.1 + bar * 0.2), bar < 4 ? 0.4 : 0.55, 0, 0.7);
  mus.add(at(bar), gen(BAR, t => Math.sin(TAU * subOf(r) * t) * adsr(t, BAR, 0.15, 0.3) * 0.09));
  if (bar < 4) { drums.add(at(bar), kickS(0.4)); hit(at(bar), 0.4, 'kick'); }
}
// build (bars 5-6): riser, rising tone, accelerating snare roll, last beat left empty
{
  const d = T_CUT - T_BUILD;
  note(T_BUILD, riser(d, 200, 6000, 0.3), 0.7, 0, 0.4);
  note(T_BUILD, lp(osc(d, (t, u) => mtof(53) * Math.pow(2, 2 * u), 'saw', (t, u) => u * u * 0.1), 5000), 0.7, 0, 0.5);
  for (const s of [0, 8, 16]) { drums.add(at(4, s), kickS(0.8)); hit(at(4, s), 0.5, 'kick'); }
  const k8 = [...Array(8).keys()], roll = [...k8.map(i => at(4, i * 2)), ...k8.map(i => at(5, i)), ...k8.map(i => at(5, 8 + i / 2))];   // 8ths -> 16ths -> 32nds
  roll.forEach((t, i) => { const u = i / (roll.length - 1), x = snr(0.22 + 0.5 * u, 1 + 0.5 * u); drums.add(t, x); send.add(t, x, 0.25); hit(t, 0.2 + 0.6 * u, 'snare'); });
}
// drop (bars 7-14): kick, 808/reese with sidechain, clap+snare on 2 and 4, hats, lead hook; bars 11-14 are the variation
const kicks = [];
for (let bar = 6; bar < 14; bar++) {
  const c = (bar - 6) % 4, [r, n] = CH[c], v = bar >= 10, t0 = at(bar);
  for (const s of bar % 2 ? [0, 4, 8, 12, 14] : [0, 4, 8, 12]) { const g = s === 14; drums.add(at(bar, s), kickH(g ? 0.7 : 1)); kicks.push(at(bar, s)); hit(at(bar, s), g ? 0.7 : 1, 'kick'); }
  for (const s of [4, 12]) { const x = sum(clp(0.7), snr(0.55)); drums.add(at(bar, s), x); send.add(at(bar, s), x, 0.3); hit(at(bar, s), 0.9, 'snare'); }
  if (bar === 13) [13, 14, 15].forEach((s, i) => { drums.add(at(bar, s), snr(0.35 + 0.1 * i, 1.1 + 0.1 * i)); hit(at(bar, s), 0.5 + 0.1 * i, 'snare'); });
  for (let s = 0; s < 16; s++) { const off = s % 4 === 2; if (off) drums.add(at(bar, s), hat(true, 0.45 * vel()), 1, 0.2); else if (v) drums.add(at(bar, s), hat(false, (s % 4 ? 0.3 : 0.18) * vel()), 1, s % 2 ? -0.3 : 0.3); }
  for (const [s, len, up] of [[0, 6, 0], [6, 2, 12], [8, 6, 0], [14, 2, 12]]) bassS.add(at(bar, s), bass(r + up, len * S16 * 0.97, up ? 0.8 : 1));
  HOOK[c].forEach((m, i) => { if (m == null) return; const len = (HOOK[c][i + 1] == null ? 2 : 1) * 2 * S16 * 0.92, t = at(bar, i * 2); note(t, lead(m, len, vel(0.1)), 2, -0.15, 0.45); if (v) note(t, lead(m + 12, len, 0.5), 2, 0.25, 0.6); });
  if (v) arpOf(n).forEach((m, i) => note(at(bar, i * 2 + 1), keys(m + 12, 0.4, 0.4), 1.4, i % 2 ? 0.5 : -0.5, 0.6));
  note(t0, pad(n.concat(n[0] + 12, n[1] + 12), BAR, 2.2), 1, 0, 0.6);
}
drums.add(T_DROP, boom(0.7)); drums.add(T_DROP, cymbal(2.6, 0.7, sd()), 1, 0.1); send.add(T_DROP, cymbal(1, 0.4, sd())); hit(T_DROP, 1, 'impact');
drums.add(at(10), cymbal(2, 0.5, sd()), 1, -0.1); drums.add(at(10), boom(0.45));
// outro (bars 15-16): one last impact, then the intro pluck dying into a long tail
drums.add(T_OUT, boom(0.75)); drums.add(T_OUT, cymbal(3, 0.5, sd())); send.add(T_OUT, boom(0.5)); hit(T_OUT, 0.85, 'impact');
arpOf(CH[0][1]).forEach((m, i) => note(at(14, i * 2 + 2), keys(m, 2.2, 0.8 - i * 0.06), 0.55, i % 2 ? 0.3 : -0.3, 1.3));
[53, 60, 65].forEach((m, i) => note(at(15, 2 + i * 4), keys(m, 3, 0.55 - i * 0.1), 0.55, 0, 1.5));
note(T_OUT, pad(CH[0][1], 2 * BAR, 1.2), 0.4, 0, 1);

// ---- mix: sidechain, reverb, breath before the drop, saturation ---------------------------------------------------
const sc = new Float32Array(N).fill(1);
for (const tk of kicks) { const o = Math.round(tk * SR); for (let i = 0; i < 0.4 * SR && o + i < N; i++) { const t = i / SR; sc[o + i] = Math.min(sc[o + i], 1 - 0.92 * Math.min(1, t / 0.003) * Math.exp(-t / 0.085)); } }
for (let i = 0; i < N; i++) { const d = sc[i], m = 0.5 + 0.5 * d; bassS.L[i] *= d; bassS.R[i] *= d; mus.L[i] *= m; mus.R[i] *= m; send.L[i] *= m; send.R[i] *= m; }
const [wl, wr] = reverb(send.L, send.R, { room: 0.9, damp: 0.3, wet: 1.6 });
const L = new Float32Array(N), Rr = new Float32Array(N), iCut = Math.round(T_CUT * SR), iDrop = Math.round(T_DROP * SR), fade = 1.5 * BAR;
for (let i = 0; i < N; i++) {
  const t = i / SR; let g = 1;
  if (i >= iCut && i < iDrop) g = Math.max(0.012, 1 - (t - T_CUT) / 0.04);                                   // the breath before the drop
  if (t > DUR - fade) g *= 0.5 - 0.5 * Math.cos(Math.PI * (DUR - t) / fade);
  L[i] = (drums.L[i] + bassS.L[i] + mus.L[i] + wl[i]) * g; Rr[i] = (drums.R[i] + bassS.R[i] + mus.R[i] + wr[i]) * g;
}
let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(Rr[i]));
for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * 1.5 / pk); Rr[i] = Math.tanh(Rr[i] * 1.5 / pk); }   // glue / soft clip

// ---- master: gain + look-ahead limiter, iterated against ffmpeg's EBU R128 meter to -14 LUFS / <= -1 dBTP -----------
function limit(l, r, gain, ceil) {
  const g = new Float32Array(N), a = 1 / (0.004 * SR), rel = 1 / (0.12 * SR), ol = new Float32Array(N), or = new Float32Array(N);
  for (let i = 0; i < N; i++) { const p = Math.max(Math.abs(l[i]), Math.abs(r[i])) * gain; g[i] = p > ceil ? ceil / p : 1; }
  for (let i = N - 2; i >= 0; i--) g[i] = Math.min(g[i], g[i + 1] + a);
  for (let i = 1; i < N; i++) g[i] = Math.min(g[i], g[i - 1] + rel);
  for (let i = 0; i < N; i++) { ol[i] = l[i] * gain * g[i]; or[i] = r[i] * gain * g[i]; }
  return [ol, or];
}
function writeWav(file, l, r) {
  const n = l.length, b = Buffer.alloc(44 + n * 4), q = v => Math.round(Math.max(-1, Math.min(1, v)) * 32767);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) { b.writeInt16LE(q(l[i]), 44 + i * 4); b.writeInt16LE(q(r[i]), 46 + i * 4); }
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, b);
}
function meter(file) {
  const e = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '', s = e.slice(e.lastIndexOf('Summary:'));
  const I = +(s.match(/I:\s*(-?[\d.]+) LUFS/) || [])[1], TP = +(s.match(/Peak:\s*(-?[\d.]+) dBFS/) || [])[1];
  if (!isFinite(I) || !isFinite(TP)) throw new Error('ffmpeg ebur128 measurement failed:\n' + e.slice(-400));
  return { I, TP };
}
let gain = 0.5, ceil = -1.5, m, ML, MR;
for (let pass = 0; pass < 8; pass++) {
  [ML, MR] = limit(L, Rr, gain, Math.pow(10, ceil / 20)); writeWav(WAV, ML, MR); m = meter(WAV);
  if (Math.abs(m.I + 14) <= 0.1 && m.TP <= -1) break;
  gain *= Math.pow(10, (-14 - m.I) / 20); if (m.TP > -1) ceil -= m.TP + 1.1;
}

// ---- beats.json ---------------------------------------------------------------------------------------------------
const r3 = x => +x.toFixed(3), rms = (t0, t1) => { let s = 0; const a = Math.round(t0 * SR), b = Math.min(N, Math.round(t1 * SR)); for (let i = a; i < b; i++) s += (ML[i] * ML[i] + MR[i] * MR[i]) / 2; return Math.sqrt(s / Math.max(1, b - a)); };
const EHZ = 30, energy = Array.from({ length: Math.ceil(DUR * EHZ) }, (_, j) => rms(j / EHZ, (j + 1) / EHZ)), eMax = Math.max(...energy);
const sections = [['intro', 0, T_BUILD], ['build', T_BUILD, T_DROP], ['drop', T_DROP, T_OUT], ['outro', T_OUT, DUR]].map(([name, t0, t1]) => ({ name, t0: r3(t0), t1: r3(t1) }));
const order = { impact: 0, kick: 1, snare: 2 };
fs.writeFileSync(JSON_OUT, JSON.stringify({
  source: path.basename(WAV), bpm: BPM, duration: r3(DUR), beat0: 0,
  beats: Array.from({ length: 64 }, (_, i) => r3(i * B)), bars: Array.from({ length: 16 }, (_, i) => r3(i * BAR)),
  sections, hits: hits.sort((a, b) => a.t - b.t || order[a.kind] - order[b.kind]),
  energyHz: EHZ, energy: energy.map(e => +(e / eMax).toFixed(3)),
}));
console.log(`${WAV}\n${JSON_OUT}\nbpm ${BPM}  seed ${SEED}  duration ${(N / SR).toFixed(3)} s  integrated ${m.I} LUFS  true peak ${m.TP} dBTP  (${hits.length} hits)`);
for (const s of sections) console.log(`  ${s.name.padEnd(6)} ${String(s.t0).padStart(6)}-${String(s.t1).padEnd(6)} RMS ${dB(rms(s.t0, s.t1)).toFixed(1)} dBFS`);
console.log(`  breath ${r3(T_CUT)}-${r3(T_DROP)} (last beat before the drop) RMS ${dB(rms(T_CUT + 0.05, T_DROP)).toFixed(1)} dBFS`);
