// "The Moon Opened Its Eye": scenes made for this film. Same signature as scenes.js.
import { S } from './scenes.js';
import { W, H, TAU, D, clamp, lerp, sst, eo, ei, eio, rng, vn, pal, PAL, bgGrad, glowDot, figure, rimFigure, POSES, runPose, mixPose, speedLines, specks, bolt } from './lib.js';
import { city, project } from './city3d.js';

const COL = {
  moon: { disc: ['#f4fbff', '#a9dcff', '#4f9fe6'], crater: '#3b86cf', halo: '#2f9bff', iris: ['#04285e', '#1287ff', '#a8f0ff'], ball: ['#0b1c3a', '#dfeeff'], sky: ['#02040f', '#0c2450'] },
  red: { disc: null, halo: '#ff1f2d', iris: ['#3d0006', '#f0152a', '#ffb25a'], ball: ['#1a0004', '#5a0710'], sky: ['#050002', '#3a040b'] },
};
const cache = {};
// surface of the moon, drawn once
function disc(R, C) {
  const key = 'd' + Math.round(R / 40) * 40; if (cache[key]) return cache[key];
  const n = Math.round(R / 40) * 40, cv = document.createElement('canvas'); cv.width = cv.height = n * 2; const x = cv.getContext('2d'); x.translate(n, n); const r = rng(9);
  const g = x.createRadialGradient(-n * .25, -n * .3, n * .1, 0, 0, n); g.addColorStop(0, C.disc[0]); g.addColorStop(.62, C.disc[1]); g.addColorStop(1, C.disc[2]); x.fillStyle = g; x.beginPath(); x.arc(0, 0, n - 1, 0, TAU); x.fill(); x.clip();
  for (let i = 0; i < 60; i++) { const a = r() * TAU, q = Math.sqrt(r()) * n, s = (i < 9 ? .12 + r() * .13 : .015 + r() * .05) * n, cx = Math.cos(a) * q, cy = Math.sin(a) * q; x.globalAlpha = i < 9 ? .16 : .3; x.fillStyle = C.crater; x.beginPath(); x.ellipse(cx, cy, s, s * .86, a, 0, TAU); x.fill(); if (i >= 9) { x.globalAlpha = .5; x.strokeStyle = '#fff'; x.lineWidth = n * .006; x.beginPath(); x.arc(cx + s * .12, cy + s * .14, s, .1, 1.9); x.stroke(); } }
  x.globalAlpha = 1; const sh = x.createRadialGradient(-n * .2, -n * .25, n * .55, 0, 0, n * 1.02); sh.addColorStop(0, 'rgba(4,18,60,0)'); sh.addColorStop(1, 'rgba(4,18,60,.62)'); x.fillStyle = sh; x.fillRect(-n, -n, n * 2, n * 2);
  return cache[key] = cv;
}
function iris(R, C, name) {
  const key = 'i' + name; if (cache[key]) return cache[key]; const n = 420, cv = document.createElement('canvas'); cv.width = cv.height = n * 2; const x = cv.getContext('2d'); x.translate(n, n); const r = rng(4);
  const g = x.createRadialGradient(0, n * .15, n * .1, 0, 0, n); g.addColorStop(0, C.iris[2]); g.addColorStop(.5, C.iris[1]); g.addColorStop(1, C.iris[0]); x.fillStyle = g; x.beginPath(); x.arc(0, 0, n - 2, 0, TAU); x.fill(); x.lineCap = 'round';
  for (let i = 0; i < 220; i++) { const a = i / 220 * TAU + r() * .03, r0 = n * (.34 + r() * .1), r1 = n * (.6 + r() * .36); x.strokeStyle = i % 3 ? C.iris[2] : C.iris[0]; x.globalAlpha = .2 + r() * .5; x.lineWidth = 2 + r() * 6; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.quadraticCurveTo(Math.cos(a + .05) * (r0 + r1) / 2, Math.sin(a + .05) * (r0 + r1) / 2, Math.cos(a) * r1, Math.sin(a) * r1); x.stroke(); }
  x.globalAlpha = .8; x.strokeStyle = C.iris[0]; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, n * .6, 0, TAU); x.stroke(); x.globalAlpha = 1; x.lineWidth = 34; x.strokeStyle = '#02030a'; x.beginPath(); x.arc(0, 0, n - 17, 0, TAU); x.stroke(); return cache[key] = cv;
}
// the eye itself. R = half width of the opening. o: open 0..1, lx/ly look -1..1, pupil size, slit, tear 0..1, sad 0..1, in(c,pr) draws inside the pupil
export function eyeball(c, x, y, R, name, o) {
  const C = COL[name], ap = clamp(o.open), up = R * (.74 * ap - .2 * (1 - ap)), dn = R * (.58 * ap + .2 * (1 - ap)), sad = (o.sad ?? 0) * R * .16;
  const path = () => { c.beginPath(); c.moveTo(-R, sad); c.bezierCurveTo(-R * .5, -up * 1.25, R * .5, -up * 1.25, R, sad); c.bezierCurveTo(R * .5, dn * 1.25, -R * .5, dn * 1.25, -R, sad); c.closePath(); };
  c.save(); c.translate(x, y);
  if (ap > .015) {
    c.save(); path(); c.clip(); const g = c.createRadialGradient(0, 0, R * .2, 0, 0, R * 1.05); g.addColorStop(0, C.ball[1]); g.addColorStop(1, C.ball[0]); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2);
    if (name === 'red') { const r = rng(6); c.strokeStyle = '#ff2a35'; for (let i = 0; i < 26; i++) { const a = r() * TAU; c.globalAlpha = .55; c.lineWidth = R * .008; c.beginPath(); let px = Math.cos(a) * R, py = Math.sin(a) * R * .8; c.moveTo(px, py); for (let k = 0; k < 5; k++) { px *= .86; py *= .86; c.lineTo(px + (r() - .5) * R * .1, py + (r() - .5) * R * .1); } c.stroke(); } c.globalAlpha = 1; }
    const ix = (o.lx ?? 0) * R * .34, iy = (o.ly ?? 0) * R * .22 - R * .02, ir = R * .56; c.drawImage(iris(ir, C, name), ix - ir, iy - ir, ir * 2, ir * 2);
    glowDot(c, ix, iy, ir * 1.5, C.iris[1], .35 + (o.glow ?? 0)); const pr = ir * (o.pupil ?? .42); c.fillStyle = '#010208'; c.beginPath(); if (o.slit) c.ellipse(ix, iy, pr * .32, pr * 1.9, 0, 0, TAU); else c.arc(ix, iy, pr, 0, TAU); c.fill();
    if (o.in) { c.save(); c.clip(); c.translate(ix, iy); o.in(c, pr); c.restore(); }
    const lg = c.createLinearGradient(0, -up, 0, -up * .1); lg.addColorStop(0, 'rgba(0,4,20,.88)'); lg.addColorStop(1, 'rgba(0,4,20,0)'); c.fillStyle = lg; c.fillRect(-R, -R, R * 2, R);
    if (!o.slit) { c.fillStyle = '#fff'; c.globalAlpha = .95; c.beginPath(); c.ellipse(ix - ir * .4, iy - ir * .34, ir * .17, ir * .12, -.5, 0, TAU); c.fill(); c.beginPath(); c.arc(ix + ir * .36, iy + ir * .4, ir * .06, 0, TAU); c.fill(); c.globalAlpha = 1; }
    if (o.tear) { c.globalCompositeOperation = 'lighter'; c.fillStyle = '#bfeaff'; c.globalAlpha = .55 * o.tear; c.beginPath(); c.moveTo(-R, sad); c.bezierCurveTo(-R * .5, dn * 1.25, R * .5, dn * 1.25, R, sad); c.bezierCurveTo(R * .5, dn * (1.0 - .35 * o.tear) , -R * .5, dn * (1.0 - .35 * o.tear), -R, sad); c.fill(); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
    c.restore();
  }
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = name === 'red' ? '#0a0002' : '#06142e'; c.lineWidth = R * (.05 + .03 * ap); path(); c.stroke();
  if (name === 'moon') { c.globalAlpha = .5; c.lineWidth = R * .02; c.strokeStyle = '#1c5a9c'; for (const k of [1.42, 1.75]) { c.beginPath(); c.moveTo(-R * .9, -R * .08 * k); c.bezierCurveTo(-R * .5, -up * k - R * .1, R * .5, -up * k - R * .12, R * .9, -R * .08 * k); c.stroke(); } c.globalAlpha = 1; }
  c.restore(); return { dn, up };
}
export function moonEye(c, x, y, R, o) { const C = COL.moon; glowDot(c, x, y, R * 2.5, C.halo, .75); const d = disc(R, C); c.drawImage(d, x - R, y - R, R * 2, R * 2); return eyeball(c, x, y + R * .02, R * .8, 'moon', o); }
function sky(c, C, u, seed = 1, n = 170) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.sky[0]); g.addColorStop(1, C.sky[1]); c.fillStyle = g; c.fillRect(-300, -300, W + 600, H + 600); const r = rng(seed); c.fillStyle = '#eaf8ff'; for (let i = 0; i < n; i++) { const x = r() * W, y = r() * 1500, q = r(), z = 2 + r() * 3.4; c.globalAlpha = (.35 + .65 * Math.abs(Math.sin(u * 2 + i))) * (.25 + q * .75); c.fillRect(x, y, z, z); } c.globalAlpha = 1; }
function clouds(c, u, y0, col, seed, n = 5, a = .7) { const r = rng(seed); c.fillStyle = col; for (let i = 0; i < n; i++) { const y = y0 + i * 120 + r() * 60, x = ((r() * 1700 + u * (40 + i * 18)) % 2100) - 500, w = 300 + r() * 260; c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, w, 20 + r() * 20, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + w * .3, y - 20, w * .5, 22, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; }
const at3 = (u, a, b) => a + (b - a) * u;
const v3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// a low rooftop with railings, AC box and antenna; returns the y of the edge
function roof(c, y, u) {
  c.fillStyle = '#02040c'; c.fillRect(-300, y, W + 600, H); c.fillRect(-300, y - 26, W + 600, 14); for (let x = -290; x < W + 300; x += 62) c.fillRect(x, y - 26, 7, 30);
  c.fillRect(800, y - 130, 190, 134); c.fillRect(842, y - 330, 10, 220); c.fillRect(806, y - 290, 82, 7); c.fillRect(818, y - 250, 58, 6); c.fillStyle = Math.floor(u * 1.4) % 2 ? '#ff3b4c' : '#4a0a14'; c.beginPath(); c.arc(847, y - 336, 9, 0, TAU); c.fill();
  c.strokeStyle = '#7fd4ff'; c.globalAlpha = .7; c.lineWidth = 4; c.beginPath(); c.moveTo(-300, y - 27); c.lineTo(W + 300, y - 27); c.moveTo(800, y - 131); c.lineTo(990, y - 131); c.stroke(); c.globalAlpha = 1;
}

// 1. the hook: the moon, close, and it opens
S.wake = (c, s, u, d, k) => {
  sky(c, COL.moon, u, 3); const t0 = s.t0open ?? .28, q = u - t0, op = q < 0 ? 0 : Math.min(1, eo(q / .2) * 1.06 - .06 * sst(.2, .4, q)), blink = 1 - .9 * Math.max(0, 1 - Math.abs(q - .95) / .08);
  const v = q + .28, l = v < .75 ? 0 : v < 1.05 ? -.7 : v < 1.3 ? .7 : 0, tr = q < 0 ? vn(u * 30, 3) * 12 : 0;
  moonEye(c, 540 + tr, 900, s.R ?? 500, { open: op * blink, lx: l, ly: v < 1.3 ? 0 : .25, pupil: lerp(.66, .3, eo((v - 1.3) / .16)), glow: .2 + .3 * k });
  clouds(c, u, 1360, '#050c22', 5, 4, .85); clouds(c, u + 9, 260, '#050c22', 8, 2, .6);
};
// 2. 3D city: the lights go out
S.blackout = (c, s, u, d, k) => {
  sky(c, COL.moon, u, 5); const q = eio(u / d), cv = city({ cam: v3([0, 34, 66], [0, 27, 40], q), look: v3([0, 25, -60], [0, 34, -60], q), wave: lerp(-5, 270, 1 - clamp((u - .25) / (d * .62))), t: u, rim: lerp(.45, 1.15, q) });
  const [mx, my] = project(0, 96, -190); moonEye(c, mx, my, 330, { open: 1, lx: Math.sin(u * 2.2) * .5, ly: .7, pupil: .34 }); c.drawImage(cv, 0, 0, W, H);
};
// 3. everybody runs
S.crowd = (c, s, u, d, k) => {
  sky(c, COL.moon, u, 7); moonEye(c, 540, 500, 400, { open: 1, lx: lerp(-.8, .8, u / d), ly: .8, pupil: .3 }); const r = rng(5);
  const g = c.createLinearGradient(0, 900, 0, 1700); g.addColorStop(0, 'rgba(47,155,255,0)'); g.addColorStop(1, 'rgba(47,155,255,.55)'); c.fillStyle = g; c.fillRect(0, 900, W, 1000);
  for (const [y, sc, n, col, sp] of [[1130, .46, 9, '#123a78', 330], [1240, .68, 7, '#0a214c', 520], [1410, 1.08, 5, '#02050f', 800]]) { for (let i = 0; i < n; i++) { const x = ((i / n * 1500 + r() * 130 + u * sp) % 1500) - 200, P = { ...runPose(u * 13 + r() * 6), sword: { sheath: 0, a: 0, hand: 'x' } }; figure(c, x, y, sc * (.86 + r() * .28), P, { t: u + i, color: col, cloak: false, sword: 'rgba(0,0,0,0)', hair: i % 2 === 0 }); } c.fillStyle = col; c.fillRect(-300, y - 3, W + 600, 700); }
};
// 4. except him: on the roof, under the eye
S.rooftop = (c, s, u, d, k) => {
  sky(c, COL.moon, u, 9); const R = s.R ?? 620, z = lerp(1.06, 1, eo(u / d)); moonEye(c, 540, 700, R * z, { open: s.close ? 1 - ei(u / d) : 1, lx: s.lx ?? -.12, ly: s.ly ?? .75, pupil: s.pupil ?? lerp(.5, .26, eo((u - .15) / .25)), sad: s.sad, tear: s.tear, glow: .15 * k });
  clouds(c, u + 4, 1050, '#071633', 4, 3, .75); const y = s.y ?? 1400; roof(c, y, u); figure(c, 420, y - 20, s.sc ?? 1.05, s.pose ?? 'stand', { t: u, color: '#02040c', wind: 1.1, facing: 1 });
};
// 5. ten years ago: a small boy pointing at a sleeping moon, grown-ups walk past
S.kid = (c, s, u, d, k) => {
  const C = COL.moon; sky(c, { sky: ['#171334', '#6d4a7c'] }, u, 11); glowDot(c, 640, 620, 900, '#ffcf9a', .5); moonEye(c, 640, 620, 330, { open: s.peek ? .16 * sst(d * .55, d * .7, u) : 0, ly: .5, lx: -.5 });
  clouds(c, u * .6, 820, '#3a2a55', 6, 4, .7); c.fillStyle = '#0c0a1a'; c.beginPath(); c.moveTo(-300, 1500); c.quadraticCurveTo(540, 1380, 1400, 1520); c.lineTo(1400, 2300); c.lineTo(-300, 2300); c.fill();
  const P = { lean: -4, legF: [8, 4], legB: [-9, 3], armF: [138 + Math.sin(u * 9) * 5, 8], armB: [-14, 16], cloak: [10, 90], sword: { sheath: 0, a: 0, hand: 'x' } }; figure(c, 330, 1440, .62, P, { t: u, color: '#0c0a1a', cloak: false, sword: 'rgba(0,0,0,0)' });
  const w = { ...runPose(u * 5), lean: 3 }; w.legF = [22 * Math.sin(u * 5), 14]; w.legB = [-22 * Math.sin(u * 5), 14]; w.armF = [-16 * Math.sin(u * 5), 10]; w.armB = [16 * Math.sin(u * 5), 10]; w.sword = { sheath: 0, a: 0, hand: 'x' };
  figure(c, 1050 - u * 130, 1462, 1.18, w, { t: u, color: '#0c0a1a', facing: -1, cloak: false, hair: false, sword: 'rgba(0,0,0,0)' }); figure(c, 1290 - u * 130, 1470, 1.08, w, { t: u, color: '#0c0a1a', facing: -1, cloak: false, sword: 'rgba(0,0,0,0)' });
};
// 6. they laughed: grins in the dark around him
S.laugh = (c, s, u, d, k) => {
  c.fillStyle = '#0a0612'; c.fillRect(-300, -300, W + 600, H + 600); glowDot(c, 540, 1230, 620, '#6d4a9c', .8); const r = rng(12), M = [[250, 330, 1.1], [800, 260, 1], [540, 610, 1.35], [180, 860, .95], [900, 850, 1.1], [150, 1200, .9], [940, 1190, .95]];
  M.forEach(([x, y, z], i) => { const t0 = i * .11, q = eo((u - t0) / .14); if (q <= 0) return; const op = .55 + .45 * Math.abs(Math.sin(u * 13 + i * 1.7)), w = 150 * z * q, h = 105 * z * q * op; c.save(); c.translate(x + vn(u * 9 + i, 2) * 10, y + vn(u * 9 + i, 5) * 10); c.rotate((r() - .5) * .35);
    c.fillStyle = '#fff'; for (const e of [-1, 1]) { c.beginPath(); c.moveTo(e * w * .75, -h * 1.05); c.quadraticCurveTo(e * w * .45, -h * 1.75, e * w * .16, -h * 1.05); c.quadraticCurveTo(e * w * .45, -h * 1.42, e * w * .75, -h * 1.05); c.fill(); }
    c.beginPath(); c.moveTo(-w, -h * .35); c.quadraticCurveTo(0, -h * .1, w, -h * .35); c.quadraticCurveTo(w * .7, h, 0, h); c.quadraticCurveTo(-w * .7, h, -w, -h * .35); c.fill(); c.clip(); c.fillStyle = '#b3122a'; c.beginPath(); c.ellipse(0, h * .9, w * .6, h * .55, 0, 0, TAU); c.fill(); c.strokeStyle = '#0a0612'; c.lineWidth = 5; for (let j = -4; j <= 4; j++) { c.beginPath(); c.moveTo(j * w * .22, -h); c.lineTo(j * w * .2, h * .3); c.stroke(); } c.beginPath(); c.moveTo(-w, h * .22); c.quadraticCurveTo(0, h * .42, w, h * .22); c.stroke(); c.restore(); });
  const P = { lean: 16, legF: [8, 4], legB: [-6, 3], armF: [-4, 12], armB: [-10, 10], cloak: [10, 90], sword: { sheath: 0, a: 0, hand: 'x' } }; figure(c, 540, 1390, .72, P, { t: u, color: '#000', cloak: false, sword: 'rgba(0,0,0,0)' });
};
// 7. the jump: the 3D city falls away under him
S.jump = (c, s, u, d, k) => {
  sky(c, COL.moon, u, 13); const q = eo(u / d), cv = city({ cam: v3([0, 9, 30], [0, 62, 10], q), look: v3([0, 34, -40], [0, 70, -70], q), roll: Math.sin(u * 3) * .1, wave: -5, t: u, fov: lerp(74, 56, q), rim: 1.3 }); const [mx, my] = project(0, 120, -180);
  moonEye(c, mx, my, lerp(300, 440, q), { open: 1, lx: 0, ly: .4, pupil: .24, glow: .2 }); c.drawImage(cv, 0, 0, W, H); c.save(); c.globalAlpha = .22; speedLines(c, 540, 700, s.seed + Math.floor(u * 12), '#bfeaff', 40, 560); c.restore();
  rimFigure(c, 540 + Math.sin(u * 2) * 20, lerp(1960, 1330, eo(u / .35)) - u * 40, lerp(1.7, 1.25, q), 'leap', { t: u, color: '#02040c', rim: '#7fd4ff', sword: '#fff', swordGlow: '#2f9bff' });
};
// a shadow creature: smoke body, claws, two red eyes
function shade(c, x, y, z, u, i, f = 1) {
  c.save(); c.translate(x, y); c.scale(z * f, z); c.fillStyle = '#04020a'; c.strokeStyle = '#ff2a45'; c.lineWidth = 4 / z; c.beginPath(); c.moveTo(-10, -150); for (let k = 0; k <= 8; k++) { const w = Math.sin(u * 8 + i + k) * 12; c.lineTo(60 + k * 9 + w * .4, -110 + k * 26); } for (let k = 0; k < 7; k++) c.lineTo(110 - k * 34, 110 + (k % 2 ? -10 : 90 + Math.sin(u * 10 + k + i) * 24)); for (let k = 8; k >= 0; k--) c.lineTo(-60 - k * 8 + Math.sin(u * 8 + i + k) * 5, -110 + k * 26); c.closePath(); c.save(); c.shadowColor = '#ff1f3d'; c.shadowBlur = 26; c.fill(); c.restore();
  const ga = c.globalAlpha; c.globalAlpha = ga * .75; c.stroke(); c.globalAlpha = ga; for (const s of [1, -1]) { c.fillStyle = '#04020a'; c.beginPath(); c.moveTo(s * 60, -70); c.quadraticCurveTo(s * 170, -90 + Math.sin(u * 7 + i) * 30, s * 178, 20); for (let k = 0; k < 3; k++) { c.lineTo(s * (190 - k * 26), 84); c.lineTo(s * (164 - k * 22), 26); } c.quadraticCurveTo(s * 120, -20, s * 60, 0); c.fill(); }
  c.fillStyle = '#ff2a3d'; c.shadowColor = '#ff2a3d'; c.shadowBlur = 24; for (const s of [1, -1]) { c.beginPath(); c.moveTo(s * 8, -92); c.lineTo(s * 44, -118); c.lineTo(s * 34, -88); c.fill(); } c.restore();
}
// 8. shadows pour out of the pupil
S.swarm = (c, s, u, d, k) => {
  sky(c, COL.moon, u, 15); moonEye(c, 540, 640, 470, { open: 1, ly: .1, pupil: .62, glow: .1 }); const r = rng(s.seed + 2), L = []; for (let i = 0; i < 46; i++) { const ph = (u * (.55 + r() * .3) + i / 46 * 1.2 + .25) % 1.2, a = (r() - .5) * 2.2, q = ph / 1.2; L.push([q, a, i]); } L.sort((a, b) => a[0] - b[0]);
  for (const [q, a, i] of L) { const e = q * q; shade(c, 540 + Math.sin(a) * e * 1250, 650 + e * 1250 * (.5 + .5 * Math.cos(a)), .06 + e * 1.25, u, i); }
  rimFigure(c, 540, 1790, .95, 'guard', { t: u, color: '#02040c', rim: '#7fd4ff', sword: '#fff', swordGlow: '#2f9bff' });
};
// 9. cutting through them: shadows split along a bright cut
S.cutdown = (c, s, u, d, k) => {
  const p = pal(s); bgGrad(c, p); glowDot(c, 540, 860, 1150, p.mid, .95); glowDot(c, 540, 860, 520, p.hi, .4); c.save(); c.globalAlpha = .4; speedLines(c, 540, 900, s.seed + Math.floor(u * 12), p.mid, 60, 560); c.restore(); const ang = s.angle ?? -.45, hit = .16, q = clamp((u - hit) / .5), r = rng(s.seed), nx = -Math.sin(ang), ny = Math.cos(ang);
  for (const side of [1, -1]) { c.save(); const o = eo(q) * 170 * side; c.translate(nx * o, ny * o); c.beginPath(); c.save(); c.translate(540, 860); c.rotate(ang); c.rect(-1600, side > 0 ? 0 : -2200, 3200, 2200); c.restore(); c.clip(); const r2 = rng(s.seed); c.globalAlpha = 1 - ei(q); for (let i = 0; i < 7; i++) shade(c, 130 + (i % 4) * 270 + r2() * 60, 520 + Math.floor(i / 4) * 420 + r2() * 160, 1.15 + r2() * .5, u, i, i % 2 ? 1 : -1); c.restore(); }
  if (u > hit - .05) { const pr = eo((u - hit + .05) / .1), th = lerp(46, 3, sst(.05, .5, u - hit)); c.save(); c.translate(540, 860); c.rotate(ang); c.globalCompositeOperation = 'lighter'; c.fillStyle = p.white; c.shadowColor = p.glow; c.shadowBlur = 60; c.beginPath(); c.moveTo(-900, 0); c.quadraticCurveTo(0, -th, -900 + 1800 * pr, 0); c.quadraticCurveTo(0, th, -900, 0); c.fill(); for (let j = 0; j < 40; j++) { const x = (r() - .5) * 1700, vy = (r() - .5) * 1100, z = 4 + r() * 11; c.globalAlpha = clamp(1 - q * 1.2); c.fillRect(x, vy * q, z * 2.6, z); } c.restore(); }
  rimFigure(c, 430, 1700, 1.2, mixPose(POSES.high, POSES.swing, eo((u - hit + .06) / .12)), { t: u, color: p.ink, rim: p.hi, sword: '#fff', swordGlow: p.glow });
};
// 10. him, sword up, tiny against the open eye
S.strike = (c, s, u, d, k) => {
  c.fillStyle = '#04102a'; c.fillRect(-300, -300, W + 600, H + 600); const z = lerp(900, 980, u / d); c.drawImage(disc(960, COL.moon), 540 - z * 1.25, 900 - z * 1.25, z * 2.5, z * 2.5); eyeball(c, 540, 900, z, 'moon', { open: 1, pupil: .5, glow: .1 + .2 * k });
  rimFigure(c, 540, 1230 - Math.sin(u * 2) * 14, 1.5, 'high', { t: u, color: '#010208', rim: '#bff0ff', sword: '#fff', swordGlow: '#9fe8ff', wind: .7 }); specks(c, 4, 40, u, ['#eaf8ff', '#7fd4ff'], { vx: 10, vy: 60, size: 5 });
};
// 11. the moon cries
S.weep = (c, s, u, d, k) => {
  sky(c, COL.moon, u, 21); const z = lerp(s.R ?? 560, (s.R ?? 560) * 1.07, u / d), tr = clamp(u / .7), y0 = 860; const e = moonEye(c, 540, y0, z, { open: .84 - .06 * Math.sin(u * 2), lx: Math.sin(u * 1.3) * .07, ly: .3, pupil: .54, sad: 1, tear: s.wet ?? tr, glow: .1 });
  const per = 1.5; for (let i = 0; i < 4; i++) { const q = u - .55 - i * per * .5 + (s.wet ? .55 : 0), x = 540 + [.12, -.3, .42, -.05][i] * z, ys = y0 + e.dn * .93; if (q < 0) continue; const y = q < .5 ? ys + sst(0, .5, q) * 40 : ys + 40 + (q - .5) ** 2 * 900 + (q - .5) * 120, w = 26 * clamp(q / .4); if (y > 2100) continue; c.save(); c.globalCompositeOperation = 'lighter'; glowDot(c, x, y, 150, '#7fd4ff', .8); c.globalCompositeOperation = 'source-over'; const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#5cc0ff'); g.addColorStop(.4, '#f4fcff'); g.addColorStop(1, '#4aa6ee'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - w * 2.5); c.bezierCurveTo(x + w * .4, y - w, x + w, y - w * .4, x + w, y + w * .2); c.arc(x, y + w * .2, w, 0, Math.PI); c.bezierCurveTo(x - w, y - w * .4, x - w * .4, y - w, x, y - w * 2.5); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - w * .35, y, w * .22, 0, TAU); c.fill(); c.restore(); }
  clouds(c, u, 1480, '#071633', 5, 3, .8);
};
// 12. in its pupil: his reflection, the city, and something opening behind him
S.mirror = (c, s, u, d, k) => {
  c.fillStyle = '#04102a'; c.fillRect(-300, -300, W + 600, H + 600); const z = lerp(960, 1750, eio(u / d)), q = u - d * (s.when ?? .5); c.drawImage(disc(960, COL.moon), 540 - z * 1.25, 900 - z * 1.25, z * 2.5, z * 2.5);
  eyeball(c, 540, 900, z, 'moon', { open: .95, pupil: .62, tear: .5, sad: .4, in: (x, pr) => { const g = x.createLinearGradient(0, -pr, 0, pr); g.addColorStop(0, '#03040c'); g.addColorStop(.75, '#102c58'); x.fillStyle = g; x.fillRect(-pr, -pr, pr * 2, pr * 2); const r = rng(8); if (q > -.05) { glowDot(x, 0, -pr * .22, pr * 1.1, '#ff1f2d', .6 * eo(q / .4)); eyeball(x, 0, -pr * .22, pr * .7, 'red', { open: eo(q / .5) * .9, slit: 1, pupil: .4, glow: .2 }); }
    x.fillStyle = q > 0 ? '#0b0106' : '#040b1a'; for (let i = 0; i < 26; i++) { const w = pr * .1, hh = pr * (.12 + r() * .42); x.fillRect(-pr + i * pr * .08, pr * .5 - hh, w, pr * 2); } x.fillRect(-pr, pr * .44, pr * 2, pr); rimFigure(x, 0, pr * .9, pr / 620, 'high', { t: u, color: '#000', rim: q > 0 ? '#ff5a4a' : '#7fd4ff', sword: '#fff', wind: .6 }); } });
};
// 13. behind him: the 3D city and the other eye
S.behind = (c, s, u, d, k) => {
  const C = COL.red; sky(c, C, u, 31, 60); const q = eo(u / d), op = eo((u - .12) / .3), cv = city({ cam: v3([0, 26, 60], [0, 31, 44], q), look: v3([0, 42, -60], [0, 46, -60], q), wave: -5, moon: '#ff3044', fog: '#7a0a16', t: u, rim: 1.25 * op, roll: vn(u * 6, 3) * .012 });
  glowDot(c, 540, 720, 1300, '#ff1f2d', .8 * op); eyeball(c, 540, 740 + vn(u * 14, 2) * 5, 690, 'red', { open: op, slit: 1, ly: .25, lx: vn(u * 3, 9) * .1, pupil: lerp(.7, .4, eo((u - .5) / .2)), glow: .25 + .2 * k }); c.drawImage(cv, 0, 0, W, H);
  for (let i = 0; i < 3; i++) if ((u * 5 + i * 1.7) % 3 < .5) bolt(c, 120 + i * 420, 0, 200 + i * 340, 900, Math.floor(u * 5) + i, PAL.blood, .8);
  roof(c, 1690, u); figure(c, 470, 1672, .95, 'guard', { t: u, color: '#040003', facing: 1 }); specks(c, 5, 60, u, ['#ff5a4a', '#ffb25a'], { vx: 30, vy: -160, size: 6 });
};
// 14. end card
S.endcard = (c, s, u, d, k) => {
  c.fillStyle = '#050002'; c.fillRect(-300, -300, W + 600, H + 600); glowDot(c, 540, 640, 900, '#a00a1a', .8); const bl = Math.max(0, 1 - Math.abs(u - (d - .75)) / .12); eyeball(c, 540, 620, 400, 'red', { open: 1 - bl, slit: 1, pupil: .42, glow: .2, lx: vn(u * 1.6, 3) * .4 });
  c.textAlign = 'center'; c.textBaseline = 'middle'; const a = eo(u / .2); c.save(); c.translate(540, 1110); c.scale(1.4 - .4 * a, 1.4 - .4 * a); c.globalAlpha = a; c.font = '250px Anton'; c.fillStyle = '#fff'; c.shadowColor = '#ff1f3d'; c.shadowBlur = 60; c.fillText('PART 2?', 0, 0); c.restore();
  const I = [['LIKE', 230], ['FOLLOW', 540], ['COMMENT', 850]]; I.forEach(([t, x], i) => { const q = eo((u - .35 - i * .14) / .2); if (q <= 0) return; c.save(); c.globalAlpha = q; c.translate(x, 1380 + (1 - q) * 60); c.fillStyle = '#ff2a3d'; c.strokeStyle = '#ff2a3d'; c.lineWidth = 14; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
    if (i === 0) { c.moveTo(0, 50); c.bezierCurveTo(-90, -10, -60, -70, 0, -26); c.bezierCurveTo(60, -70, 90, -10, 0, 50); c.fill(); } else if (i === 1) { c.moveTo(-44, 0); c.lineTo(44, 0); c.moveTo(0, -44); c.lineTo(0, 44); c.stroke(); } else { c.roundRect(-58, -48, 116, 78, 22); c.moveTo(-22, 26); c.lineTo(-30, 58); c.lineTo(12, 28); c.fill(); }
    c.fillStyle = '#fff'; c.font = '62px Anton'; c.fillText(t, 0, 116); c.restore(); });
};
