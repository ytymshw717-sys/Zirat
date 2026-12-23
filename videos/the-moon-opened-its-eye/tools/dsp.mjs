// Tiny offline DSP toolkit: oscillators, filters, envelopes, a Freeverb-style reverb and stem buffers.
export const SR = 48000;

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const TAU = Math.PI * 2;
export const hz = (note, base = 440) => base * Math.pow(2, note / 12);          // semitones from A4
export const mtof = m => 440 * Math.pow(2, (m - 69) / 12);                      // MIDI note -> Hz

export class Stem {
  constructor(seconds) { this.N = Math.ceil(seconds * SR); this.L = new Float32Array(this.N); this.R = new Float32Array(this.N); }
  // add a mono signal at time t with gain and pan (-1..1)
  add(t, x, gain = 1, pan = 0) {
    const o = Math.round(t * SR), a = (pan + 1) * Math.PI / 4, gl = gain * Math.cos(a), gr = gain * Math.sin(a);
    for (let i = 0; i < x.length; i++) { const j = o + i; if (j < 0 || j >= this.N) continue; this.L[j] += x[i] * gl; this.R[j] += x[i] * gr; }
    return this;
  }
  addStereo(t, l, r, gain = 1) { const o = Math.round(t * SR); for (let i = 0; i < l.length; i++) { const j = o + i; if (j < 0 || j >= this.N) continue; this.L[j] += l[i] * gain; this.R[j] += r[i] * gain; } return this; }
  peak() { let p = 0; for (let i = 0; i < this.N; i++) p = Math.max(p, Math.abs(this.L[i]), Math.abs(this.R[i])); return p; }
}

export const gen = (dur, fn) => { const n = Math.max(1, Math.round(dur * SR)), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = fn(i / SR, i / n, i); return o; };
export const noise = (dur, seed = 1) => { const r = rng(seed); return gen(dur, () => r() * 2 - 1); };

// smooth envelope: attack/release in seconds, optional hold; exponential-ish curves
export const adsr = (t, dur, a = 0.01, r = 0.1) => Math.min(1, t / Math.max(a, 1e-4)) * Math.min(1, Math.max(0, (dur - t) / Math.max(r, 1e-4)));

// RBJ biquad, applied to an array (optionally with a time-varying cutoff via fFn(t))
export function biquad(x, type, f, q = 0.707, fFn = null) {
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
  const coef = fc => {
    const w = TAU * Math.min(fc, SR * 0.45) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q); let B0, B1, B2, A0 = 1 + al, A1 = -2 * c, A2 = 1 - al;
    if (type === 'lp') { B0 = (1 - c) / 2; B1 = 1 - c; B2 = (1 - c) / 2; } else if (type === 'hp') { B0 = (1 + c) / 2; B1 = -(1 + c); B2 = (1 + c) / 2; } else { B0 = al; B1 = 0; B2 = -al; }
    b0 = B0 / A0; b1 = B1 / A0; b2 = B2 / A0; a1 = A1 / A0; a2 = A2 / A0;
  };
  coef(f);
  for (let i = 0; i < x.length; i++) {
    if (fFn && (i & 15) === 0) coef(fFn(i / SR));
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
export const lp = (x, f, q) => biquad(x, 'lp', f, q), hp = (x, f, q) => biquad(x, 'hp', f, q), bp = (x, f, q, fFn) => biquad(x, 'bp', f, q, fFn);
export const mul = (x, k) => { const y = new Float32Array(x.length); for (let i = 0; i < x.length; i++) y[i] = x[i] * k; return y; };
export const sum = (...xs) => { const n = Math.max(...xs.map(x => x.length)), y = new Float32Array(n); for (const x of xs) for (let i = 0; i < x.length; i++) y[i] += x[i]; return y; };
export const fadeEnds = (x, a = 0.005, r = 0.02) => { const na = Math.round(a * SR), nr = Math.round(r * SR); for (let i = 0; i < na && i < x.length; i++) x[i] *= i / na; for (let i = 0; i < nr && i < x.length; i++) x[x.length - 1 - i] *= i / nr; return x; };

// oscillators that integrate frequency so glides stay click-free
export function osc(dur, freqFn, shape = 'sine', ampFn = null) {
  const n = Math.round(dur * SR), y = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f = freqFn(t, i / n); ph += f / SR; if (ph > 1e6) ph -= 1e6; const p = ph - Math.floor(ph);
    let v; if (shape === 'sine') v = Math.sin(TAU * p); else if (shape === 'saw') v = 2 * p - 1; else if (shape === 'tri') v = 4 * Math.abs(p - 0.5) - 1; else if (shape === 'sq') v = p < 0.5 ? 1 : -1; else v = Math.sin(TAU * p);
    y[i] = v * (ampFn ? ampFn(t, i / n) : 1);
  }
  return y;
}

// ---- Freeverb-ish reverb (stereo in/out, returns wet only) ------------------------------------------------------
export function reverb(L, R, { room = 0.84, damp = 0.25, wet = 1, spread = 23 } = {}) {
  const k = SR / 44100, combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map(d => Math.round(d * k)), aps = [556, 441, 341, 225].map(d => Math.round(d * k));
  const run = (x, extra) => {
    const out = new Float32Array(x.length);
    const cb = combs.map(d => ({ buf: new Float32Array(d + extra), i: 0, st: 0, d: d + extra }));
    const ap = aps.map(d => ({ buf: new Float32Array(d + extra), i: 0, d: d + extra }));
    for (let n = 0; n < x.length; n++) {
      const inp = x[n] * 0.015; let s = 0;
      for (const c of cb) { const o = c.buf[c.i]; c.st = o * (1 - damp) + c.st * damp; c.buf[c.i] = inp + c.st * room; if (++c.i >= c.d) c.i = 0; s += o; }
      for (const a of ap) { const bo = a.buf[a.i]; const o = -s + bo; a.buf[a.i] = s + bo * 0.5; if (++a.i >= a.d) a.i = 0; s = o; }
      out[n] = s * wet;
    }
    return out;
  };
  return [run(L, 0), run(R, spread)];
}
