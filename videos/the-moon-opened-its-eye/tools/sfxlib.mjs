// Reusable synthesized instruments and effects (same sounds as the first film, now shared).
import { SR, gen, noise, adsr, lp, hp, bp, mul, sum, fadeEnds, osc, rng, mtof } from './dsp.mjs';
const TAU = Math.PI * 2;
let seedN = 1;
const rs = () => (seedN = (seedN * 1103515245 + 12345) & 0x7fffffff);

export const bell = (f, dur = 1.4, bright = 1, amp = 1) => {
  const parts = [[1, 1, 2.4], [2.76, 0.45 * bright, 4.5], [5.4, 0.22 * bright, 8], [8.93, 0.1 * bright, 13]];
  return gen(dur, t => { let s = 0; for (const [r, a, d] of parts) s += a * Math.sin(TAU * f * r * t) * Math.exp(-t * d * (1.2 / dur + 0.4)); return s * amp * 0.35; });
};
export const pluck = (f, dur, decay = 0.997, seed = 1, gain = 1) => {
  const P = Math.max(2, Math.round(SR / f)), buf = new Float32Array(P), r = rng(seed); for (let i = 0; i < P; i++) buf[i] = r() * 2 - 1;
  const n = Math.round(dur * SR), y = new Float32Array(n); let idx = 0;
  for (let i = 0; i < n; i++) { const nx = (idx + 1) % P; y[i] = buf[idx] * gain; buf[idx] = (buf[idx] + buf[nx]) * 0.5 * decay; idx = nx; }
  return fadeEnds(lp(y, 6500), 0.001, 0.03);
};
export const mallet = (f, dur = 0.35, decay = 9, amp = 1) => fadeEnds(gen(dur, t => (Math.sin(TAU * f * t) + 0.35 * Math.sin(TAU * f * 4 * t) * Math.exp(-t * 35) + 0.12 * Math.sin(TAU * f * 9.2 * t) * Math.exp(-t * 70)) * Math.exp(-t * decay) * amp * 0.6), 0.001, 0.02);
export const brass = (f, dur, amp = 1, bright = 1) => {
  const x = osc(dur, t => f * (1 + 0.004 * Math.sin(TAU * 5.2 * t) * Math.min(1, t * 4)), 'saw', t => adsr(t, dur, 0.03, 0.12));
  return lp(mul(x, amp * 0.3), f * (3 + 3 * bright), 0.9);
};
export const kick = (amp = 1) => gen(0.5, t => Math.sin(TAU * (45 + 90 * Math.exp(-t * 30)) * t) * Math.exp(-t * 7) * amp);
export const boom = (amp = 1) => sum(gen(1.4, t => Math.sin(TAU * (32 + 80 * Math.exp(-t * 9)) * t) * Math.exp(-t * 2.8) * amp), mul(lp(noise(0.6, 3), 400), amp * 0.6).map((v, i) => v * Math.exp(-i / SR * 6)));
export const cymbal = (dur = 2.2, amp = 1, seed = 4) => mul(hp(noise(dur, seed), 6000), amp * 0.5).map((v, i) => v * Math.exp(-i / SR * (3.2 / dur * 2)) * Math.min(1, i / (0.003 * SR)));
export const hat = (open = false, amp = 1) => mul(hp(noise(open ? 0.22 : 0.05, rs() % 997), 7500), amp * 0.5).map((v, i) => v * Math.exp(-i / SR * (open ? 14 : 80)));
export const clap = (amp = 1) => { const a = mul(bp(noise(0.22, rs() % 997), 1700, 0.9), amp); return a.map((v, i) => v * (Math.exp(-i / SR * 28) + 0.6 * Math.exp(-Math.max(0, i - 0.012 * SR) / SR * 40) * (i > 0.012 * SR ? 1 : 0) + 0.5 * Math.exp(-Math.max(0, i - 0.024 * SR) / SR * 40) * (i > 0.024 * SR ? 1 : 0))); };
export const snare = (amp = 1) => sum(mul(bp(noise(0.25, 8), 2000, 0.7), amp).map((v, i) => v * Math.exp(-i / SR * 22)), gen(0.2, t => Math.sin(TAU * 190 * t) * Math.exp(-t * 28) * amp * 0.6));
export const tom = (f0, f1, amp = 1) => gen(0.5, t => Math.sin(TAU * (f1 + (f0 - f1) * Math.exp(-t * 14)) * t) * Math.exp(-t * 11) * amp);
export const whoosh = (dur, f0, f1, amp = 1, seed = 5) => { const x = noise(dur, seed); const y = bp(x, f0, 1.4, t => f0 * Math.pow(f1 / f0, t / dur)); return y.map((v, i) => { const u = i / y.length; return v * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.05)), 1.6) * amp * 1.6; }); };
export const boing = (f0 = 260, dur = 0.7, amp = 1) => osc(dur, t => f0 * (1 + 0.55 * Math.exp(-t * 4) * Math.sin(TAU * 11 * t) + 0.5 * Math.exp(-t * 6)), 'sine', t => Math.exp(-t * 5) * amp * 0.7);
export const pop = (amp = 1, f0 = 900) => osc(0.12, t => 200 + (f0 - 200) * Math.exp(-t * 55), 'sine', t => Math.exp(-t * 40) * amp * 0.8);
export const click = () => sum(mul(hp(noise(0.012, 7), 2500), 0.8).map((v, i) => v * Math.exp(-i / SR * 400)), gen(0.05, t => Math.sin(TAU * 190 * t) * Math.exp(-t * 90) * 0.5));
export const thump = (amp = 1) => sum(mul(lp(noise(0.15, 14), 500), amp * 0.8).map((v, i) => v * Math.exp(-i / SR * 24)), gen(0.15, t => Math.sin(TAU * 105 * t) * Math.exp(-t * 26) * amp * 0.7));
export const riser = (dur, f0 = 200, f1 = 3000, amp = 1) => { const n = noise(dur, 17); return bp(n, f0, 1.2, t => f0 * Math.pow(f1 / f0, t / dur)).map((v, i, a) => v * Math.pow(i / a.length, 1.6) * amp * 2); };
export const coinClink = (f = 3200, amp = 1) => sum(bell(f, 0.5, 1.6, amp * 0.9), bell(f * 1.5, 0.35, 1.4, amp * 0.5));
export const bass = (f, dur, amp = 1) => lp(osc(dur, () => f, 'saw', t => adsr(t, dur, 0.005, 0.06) * amp * 0.5), 420, 0.9);
export const pad = (notes, dur, amp = 1) => { const out = new Float32Array(Math.round(dur * SR)); for (const m of notes) { const x = lp(osc(dur, () => mtof(m), 'tri', t => adsr(t, dur, 0.25, 0.4) * 0.09 * amp), 1800); for (let i = 0; i < x.length; i++) out[i] += x[i]; } return out; };
export const fanfare = (amp = 1) => { const out = new Float32Array(Math.round(1.6 * SR)); [[0, 0.16, 60], [0.18, 0.16, 64], [0.36, 0.16, 67], [0.54, 0.9, 72]].forEach(([t, d, m]) => { const b = brass(mtof(m), d, amp, 1.4); const o = Math.round(t * SR); for (let i = 0; i < b.length && o + i < out.length; i++) out[o + i] += b[i]; }); return out; };
export const jingle = (amp = 1, seed = 3) => { const r = rng(seed), out = new Float32Array(Math.round(0.6 * SR)); for (let k = 0; k < 8; k++) { const t0 = Math.round(r() * 0.42 * SR), b = bell(3000 + r() * 3500, 0.22, 1.4, 0.9 * (0.5 + r())); for (let i = 0; i < b.length && t0 + i < out.length; i++) out[t0 + i] += b[i] * amp * 0.4; } return out; };
