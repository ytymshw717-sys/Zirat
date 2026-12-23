// Beat / section / hit analyser: any song file -> beats.json (same schema track.mjs writes).
// Usage: node tools/beats.mjs <audio file> [--out=audio/beats.json] [--start=sec --dur=sec] [--bpm=N] [--no-wav]
// Also writes the (optionally trimmed) song as 48 kHz stereo audio/track.wav next to beats.json, which tools/build.mjs muxes into the video.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const arg = (k, d) => { const a = process.argv.find(s => s.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const FILE = process.argv.slice(2).find(a => !a.startsWith('--'));
if (!FILE) { console.error('usage: node tools/beats.mjs <audio file> [--out=audio/beats.json] [--start=sec --dur=sec]'); process.exit(1); }
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = arg('out') ? path.resolve(arg('out')) : path.join(ROOT, 'audio', 'beats.json');
const WAV = path.join(path.dirname(OUT), 'track.wav'), SAME = path.resolve(FILE).toLowerCase() === WAV.toLowerCase();
const START = arg('start'), LEN = arg('dur'), TRIM = START != null || LEN != null, cut = [...(START != null ? ['-ss', START] : []), ...(LEN != null ? ['-t', LEN] : [])];
const SR = 22050, NF = 1024, HOP = 128, FPS = SR / HOP, LAG = 4, LAT = +arg("lat", 0.006);   // LAT: flux peak lags the true onset by ~this many seconds
if (TRIM && SAME) { console.error('refusing to trim ' + FILE + ' in place: it is the track.wav this tool writes. Move the full song elsewhere first.'); process.exit(1); }
const WRITE_WAV = !SAME && !process.argv.includes('--no-wav');
const ff = (args, opt = {}) => { const r = spawnSync('ffmpeg', ['-v', 'error', ...args], { maxBuffer: 2 ** 31 - 1, ...opt }); if (r.status !== 0) { console.error(String(r.stderr || r.error)); process.exit(1); } return r.stdout; };

// ---- decode to mono float PCM ---------------------------------------------------------------------------------------
const raw = ff([...cut, '-i', FILE, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-']);
const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~3))), DUR = x.length / SR;
if (DUR < 2) { console.error('audio too short'); process.exit(1); }

// ---- STFT (own radix-2 FFT) -> log-magnitude spectral flux in bands -------------------------------------------------
const cosT = new Float64Array(NF / 2), sinT = new Float64Array(NF / 2), win = new Float64Array(NF), rev = new Uint16Array(NF);
for (let i = 0; i < NF / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / NF); sinT[i] = -Math.sin(2 * Math.PI * i / NF); }
for (let i = 0; i < NF; i++) { win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / NF); let r = 0; for (let b = 0, v = i; b < Math.log2(NF); b++, v >>= 1) r = (r << 1) | (v & 1); rev[i] = r; }
function fft(re, im) {
  for (let i = 0; i < NF; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let size = 2; size <= NF; size <<= 1) { const h = size >> 1, step = NF / size; for (let s = 0; s < NF; s += size) for (let k = 0; k < h; k++) { const c = cosT[k * step], sn = sinT[k * step], a = s + k, b = a + h, tr = re[b] * c - im[b] * sn, ti = re[b] * sn + im[b] * c; re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti; } }
}
const bin = f => Math.round(f * NF / SR), F = Math.floor(x.length / HOP) + 1, K = NF / 2;
const M0 = bin(1000), M1 = bin(5000), H0 = bin(6000), H1 = bin(10000), LOW = bin(150);
const fAll = new Float32Array(F), fLow = new Float32Array(F), fKick = new Float32Array(F), fMid = new Float32Array(F), eLow = new Float32Array(F);
{
  const re = new Float64Array(NF), im = new Float64Array(NF), hist = Array.from({ length: LAG + 1 }, () => new Float32Array(K)), mag = Array.from({ length: LAG + 1 }, () => new Float32Array(K));
  for (let f = 0; f < F; f++) {                                              // frame f is centred on sample f*HOP
    const o = f * HOP - NF / 2; for (let i = 0; i < NF; i++) { const j = o + i; re[i] = j >= 0 && j < x.length ? x[j] * win[i] : 0; im[i] = 0; }
    fft(re, im);
    const cur = hist[f % (LAG + 1)], old = hist[(f + 1) % (LAG + 1)], cm = mag[f % (LAG + 1)], om = mag[(f + 1) % (LAG + 1)]; let a = 0, l = 0, el = 0;   // cur/old: log magnitude (beat tracking), cm/om: linear magnitude (hits)
    for (let k = 1; k < K; k++) { const p = re[k] * re[k] + im[k] * im[k]; cm[k] = Math.sqrt(p); cur[k] = Math.log1p(cm[k]); if (k <= bin(200)) el += p; }
    if (f >= LAG) { for (let k = 1; k < K; k++) { const d = cur[k] - old[k]; if (d > 0) { a += d; if (k <= LOW) l += d; } }
      const d = Float32Array.from({ length: M1 - M0 }, (_, i) => Math.max(0, cm[M0 + i] - om[M0 + i])).sort(); let ms = 0, hs = 0; for (const v of d) ms += v; for (let k = H0; k < H1; k++) hs += Math.max(0, cm[k] - om[k]);
      fMid[f] = d[Math.floor(d.length * 0.4)] * (ms / d.length) / (ms / d.length + hs / (H1 - H0) + 1e-9); }   // noise bursts lift nearly every mid bin, notes only their harmonics; hats sit above 6 kHz
    fAll[f] = a; fLow[f] = l; eLow[f] = Math.sqrt(el);
  }
}
// kick onsets need better time resolution than a 46 ms FFT frame: low-pass the waveform at 150 Hz and take the rise of its peak envelope
{
  const w = 2 * Math.PI * 150 / SR, al = Math.sin(w) / 1.414, c = Math.cos(w), a0 = 1 + al, b0 = (1 - c) / 2 / a0, b1 = (1 - c) / a0, a1 = -2 * c / a0, a2 = (1 - al) / a0; let y = x;
  for (let pass = 0; pass < 2; pass++) { const o = new Float32Array(y.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < y.length; i++) { const v = b0 * y[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = y[i]; y2 = y1; y1 = v; o[i] = v; } y = o; }
  const env = new Float32Array(F); for (let f = 0; f < F; f++) { let m = 0; for (let i = Math.max(0, (f - 1) * HOP); i < Math.min(y.length, (f + 1) * HOP); i++) m = Math.max(m, Math.abs(y[i])); env[f] = m; }
  for (let f = 3; f < F; f++) fKick[f] = Math.max(0, env[f] - env[f - 3]);
}
const pct = (a, p) => { const s = Float32Array.from(a).sort(); return s[Math.min(s.length - 1, Math.floor(p * s.length))] || 1e-9; };
const norm = a => { const m = pct(a, 0.99); return a.map(v => Math.min(1.5, v / m)); };
const boxMean = (a, w) => { const c = new Float64Array(a.length + 1), o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) c[i + 1] = c[i] + a[i]; for (let i = 0; i < a.length; i++) { const lo = Math.max(0, i - w), hi = Math.min(a.length, i + w + 1); o[i] = (c[hi] - c[lo]) / (hi - lo); } return o; };
const detrend = (a, sec = 0.25) => { const m = boxMean(a, Math.round(sec * FPS)); return a.map((v, i) => Math.max(0, v - m[i])); };
const oAll = detrend(norm(fAll)), oLow = detrend(norm(fLow)), oKick = detrend(norm(fKick));
const oMid = detrend(fMid);                                                           // broadband mid bursts (snare / clap)
const oBeat = boxMean(oAll.map((v, i) => v + 2 * oLow[i]), 2);                               // beat-tracking envelope, kick-weighted

// ---- tempo: autocorrelation comb with an 80-180 BPM preference, then a pulse-train fit for exact period + phase ----
const mean = oBeat.reduce((a, b) => a + b, 0) / F, z = oBeat.map(v => v - mean), maxLag = Math.min(F - 1, Math.ceil(4 * FPS * 60 / 60) + 2), ac = new Float64Array(maxLag + 1);
for (let l = 1; l <= maxLag; l++) { let s = 0; for (let i = l; i < F; i++) s += z[i] * z[i - l]; ac[l] = s / (F - l); }
const acAt = l => { const i = Math.floor(l); return i + 1 > maxLag ? 0 : ac[i] + (ac[i + 1] - ac[i]) * (l - i); };
let best = { s: -1e9, bpm: 120 };
const HINT = +arg('bpm', 0);                                                                // optional --bpm=N hint: only search within 8% of it
for (let bpm = HINT ? HINT * 0.92 : 60; bpm <= (HINT ? HINT * 1.08 : 200); bpm += 0.25) {
  const l = 60 / bpm * FPS, w = Math.exp(-0.5 * (Math.log2(bpm / 125) / 0.9) ** 2) * (bpm >= 80 && bpm <= 180 ? 1 : 0.7);
  const s = (acAt(l) + acAt(2 * l) + acAt(4 * l)) * w; if (s > best.s) best = { s, bpm };
}
const at = (a, i) => { if (i < 0 || i >= a.length - 1) return 0; const j = Math.floor(i); return a[j] + (a[j + 1] - a[j]) * (i - j); };
const fit = (P, ph0, ph1, dph) => { let b = { s: -1, P, ph: 0 }; for (let ph = ph0; ph < ph1; ph += dph) { let s = 0, n = 0; for (let t = ph; t < F; t += P) { if (t >= 0) { s += at(oBeat, t); n++; } } s /= Math.max(1, n); if (s > b.s) b = { s, P, ph }; } return b; };
const search = (P0, span, step, phFn) => { let b = { s: -1 }; for (let r = -span; r <= span + 1e-12; r += step) { const P = P0 * (1 + r), c = fit(P, ...phFn(P)); if (c.s > b.s) b = c; } return b; };
let g = search(60 / best.bpm * FPS, 0.03, 0.0005, P => [0, P, 1]);
g = search(g.P, 0.0008, 0.00004, () => [g.ph - 2, g.ph + 2, 0.25]);
let bpm = 60 * FPS / g.P; if (Math.abs(bpm - Math.round(bpm)) < Math.max(0.05, 3 / DUR)) { bpm = Math.round(bpm); g = fit(60 * FPS / bpm, g.ph - 2, g.ph + 2, 0.1); }
const T = 60 / bpm; let beat0 = g.ph / FPS - LAT; beat0 -= Math.floor(beat0 / T) * T; if (T - beat0 < 0.03) beat0 -= T;
const beats = []; for (let t = beat0; t < DUR - 0.05; t += T) beats.push(Math.max(0, t)); beat0 = beats[0];

// ---- energy envelope (30 Hz) and sections ------------------------------------------------------------------------------
const EHZ = 30, energy = Array.from({ length: Math.ceil(DUR * EHZ) }, (_, j) => { let s = 0; const a = Math.round(j / EHZ * SR), b = Math.min(x.length, Math.round((j + 1) / EHZ * SR)); for (let i = a; i < b; i++) s += x[i] * x[i]; return Math.sqrt(s / Math.max(1, b - a)); });
const avg = (a, rate, t0, t1) => { const i0 = Math.max(0, Math.round(t0 * rate)), i1 = Math.min(a.length, Math.round(t1 * rate)); let s = 0; for (let i = i0; i < i1; i++) s += a[i]; return i1 > i0 ? s / (i1 - i0) : 0; };
const E = (t0, t1) => avg(energy, EHZ, t0, t1), EL = (t0, t1) => avg(eLow, FPS, t0, t1), eMax = Math.max(...energy, 1e-9), lMax = pct(eLow, 0.95);
const win4 = Math.min(16 * T, DUR / 3), sus = beats.map(t => t + win4 / 2 <= DUR ? E(t, t + win4) : 0), susMax = Math.max(...sus, 1e-9);
const b0 = Math.max(0, sus.findIndex(s => s >= 0.7 * susMax));                                // first beat that opens a sustained loud stretch...
let dropI = b0, dj = -1e9;
for (let b = b0; b < Math.min(beats.length, b0 + 13); b++) {                                  // ...then the biggest full-band + low-band jump within 3 bars
  const t = beats[b], j = (E(t, t + 2 * T) - E(t - T, t)) / eMax + (EL(t, t + 2 * T) - EL(t - T, t)) / lMax; if (j > dj) { dj = j; dropI = b; }
}
const drop = dropI === 0 ? 0 : beats[dropI], lvl = E(drop, Math.min(DUR, drop + win4));
let lastLoud = dropI; for (let b = dropI; b < beats.length; b++) if (E(beats[b], beats[b] + T) >= 0.6 * lvl) lastLoud = b;
let outro = lastLoud + 1 < beats.length ? beats[lastLoud + 1] : DUR; if (outro > DUR - T) outro = Math.max(drop, DUR - 8 * T);   // no fall at the end: call the last 2 bars the outro
const build = Math.max(0, drop - 8 * T);

// ---- downbeats: strongest low-band beat phase mod 4, nudged toward the drop being a downbeat ---------------------------------
const near = (a, t) => { let m = 0; const c = Math.round((t + LAT) * FPS); for (let i = c - 3; i <= c + 3; i++) if (i >= 0 && i < F) m = Math.max(m, a[i]); return m; };
const phs = [0, 0, 0, 0], cnt = [0, 0, 0, 0]; beats.forEach((t, i) => { phs[i % 4] += near(oLow, t) + 0.5 * near(oAll, t); cnt[i % 4]++; });
const score = phs.map((s, p) => s / Math.max(1, cnt[p]) * (p === dropI % 4 ? 1.5 : 1)), ph4 = score.indexOf(Math.max(...score)), bars = beats.filter((_, i) => i % 4 === ph4);
{ const nb = bars.reduce((m, t) => Math.abs(t - outro) < Math.abs(m - outro) ? t : m, bars[0]); if (Math.abs(nb - outro) <= T * 1.01 && nb > drop) outro = nb; }   // the outro starts on a bar line if one is within a beat

// ---- hits: low-band peaks = kick, broadband mid peaks = snare, drop / outro downbeat = impact --------------------------------
function peaks(o, kind, thr) {                                                                // local maxima that stand out; strength is relative to the track's strong peaks
  const w = Math.round(0.045 * FPS), loc = boxMean(o, Math.round(0.4 * FPS)), out = [];
  for (let i = 0; i < F; i++) { const v = o[i]; if (v <= 0 || v < 2.5 * loc[i]) continue; let ok = true; for (let j = Math.max(0, i - w); j <= Math.min(F - 1, i + w) && ok; j++) if (o[j] > v || (o[j] === v && j < i)) ok = false; if (ok) out.push({ t: Math.max(0, i / FPS - LAT), s: v, kind }); }
  const top = pct(out.map(h => h.s), 0.9); return out.map(h => ({ ...h, s: Math.min(1, h.s / top) })).filter(h => h.s >= thr);
}
// kick = a broadband attack (accurate timing) backed by a low-band rise just after it; this also catches hard 808 note starts
const kTop = pct(oKick, 0.985), lTop = pct(oLow, 0.985), lowEv = t => { let m = 0; const c = Math.round((t + LAT) * FPS); for (let i = Math.max(0, c - 2); i <= Math.min(F - 1, c + 9); i++) m = Math.max(m, oKick[i] / kTop, oLow[i] / lTop); return Math.min(1, m); };
let hits = [...peaks(oAll, 'kick', 0.1).map(h => ({ ...h, s: lowEv(h.t) })).filter(h => h.s >= 0.45), ...peaks(oMid, 'snare', 0.25)];
for (const t of [drop, outro]) { if (t >= DUR) continue; const k = hits.find(h => h.kind === 'kick' && Math.abs(h.t - t) < 0.07); if (t === drop) { hits = hits.filter(h => h !== k); hits.push({ t, s: 1, kind: 'impact' }); } else if (k && k.s > 0.5) k.kind = 'impact'; }
const order = { impact: 0, kick: 1, snare: 2 }, r3 = v => +v.toFixed(3);
hits = hits.map(h => ({ t: r3(h.t), s: +h.s.toFixed(2), kind: h.kind })).sort((a, b) => a.t - b.t || order[a.kind] - order[b.kind]);

// ---- write ------------------------------------------------------------------------------------------------------------------
fs.mkdirSync(path.dirname(OUT), { recursive: true });
if (WRITE_WAV) ff(['-y', ...cut, '-i', FILE, '-vn', '-ac', '2', '-ar', '48000', '-c:a', 'pcm_s16le', WAV]);
const sec = (name, t0, t1) => ({ name, t0: r3(t0), t1: r3(t1) });
fs.writeFileSync(OUT, JSON.stringify({
  source: WRITE_WAV || SAME ? 'track.wav' : path.basename(FILE), bpm: +bpm.toFixed(2), duration: r3(DUR), beat0: r3(beat0),
  beats: beats.map(r3), bars: bars.map(r3),
  sections: [sec('intro', 0, build), sec('build', build, drop), sec('drop', drop, outro), sec('outro', outro, DUR)],
  hits, energyHz: EHZ, energy: energy.map(e => +(e / eMax).toFixed(3)),
}));
console.log(`${OUT}\nbpm ${+bpm.toFixed(2)}  beat0 ${r3(beat0)}  beats ${beats.length}  bars ${bars.length} (first ${r3(bars[0] ?? 0)})  duration ${r3(DUR)} s`);
console.log(`sections: intro 0-${r3(build)}  build ${r3(build)}-${r3(drop)}  drop ${r3(drop)}-${r3(outro)}  outro ${r3(outro)}-${r3(DUR)}`);
console.log(`hits: ${hits.filter(h => h.kind === 'kick').length} kick, ${hits.filter(h => h.kind === 'snare').length} snare, ${hits.filter(h => h.kind === 'impact').length} impact${WRITE_WAV ? '\nwrote ' + WAV : ''}`);
