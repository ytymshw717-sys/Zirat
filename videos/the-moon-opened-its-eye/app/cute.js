// Cute Indian romance shots: a chibi girl (kurta, dupatta, bindi, jhumkas) and boy (kurta), with sets drawn in code -
// festive street, close-ups, chai, monsoon umbrella, scooter at sunset, Diwali sparklers, terrace under fairy lights.
// Adds scenes to the same S registry as scenes.js. Units inside the rig: head radius = 100, head centre at (0,0).
import { W, H, TAU, clamp, lerp, sst, eo, eio, rng, vn, glowDot, specks, burst } from './lib.js';
import { S } from './scenes.js';

export const WHO = {
  G: { girl: true, skin: '#f3c29c', shade: '#dc9f7c', hair: '#1f1524', hi: '#5d4476', iris: '#a85c22', dress: '#ff5c8a', trim: '#ffd166', dup: '#ffb627', shoe: '#c2185b' },
  B: { girl: false, skin: '#e6ae84', shade: '#cd9069', hair: '#18121d', hi: '#463a5e', iris: '#6b3a17', dress: '#3f7fe0', trim: '#f4efe1', dup: null, shoe: '#5a3a22' },
};
const LASH = '#1a1016';
const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
const who = (id, o) => ({ ...WHO[id], ...(o.colors ?? {}) });

function backHair(c, P, o) {
  if (!P.girl) return;
  const w = o.wind ?? 0, sw = Math.sin((o.t ?? 0) * 2.2) * 8 + w * 70; c.fillStyle = P.hair; c.beginPath(); c.moveTo(-112, -10);
  c.bezierCurveTo(-140, 100, -128 + w * 30, 180, -100 + sw, 230);
  for (let i = 0; i < 4; i++) { const x0 = -100 + i * 50 + sw, x1 = x0 + 50; c.quadraticCurveTo((x0 + x1) / 2, 254 + (i % 2 ? 8 : -4), x1, 230); }
  c.bezierCurveTo(128 + w * 30, 180, 140, 100, 112, -10); c.arc(0, 0, 112, 0, Math.PI, true); c.fill();
}
function eyeDraw(c, P, sx, o) {
  const ex = sx * 44, ey = 24, e = o.expr ?? 'smile'; c.lineCap = 'round'; c.lineJoin = 'round';
  if (e === 'happy') { c.strokeStyle = LASH; c.lineWidth = 9; c.beginPath(); c.moveTo(ex - 28, ey + 12); c.quadraticCurveTo(ex, ey - 26, ex + 28, ey + 12); c.stroke(); return; }
  if (e === 'closed') { c.strokeStyle = LASH; c.lineWidth = 8; c.beginPath(); c.moveTo(ex - 28, ey + 2); c.quadraticCurveTo(ex, ey + 26, ex + 28, ey + 2); c.stroke(); if (P.girl) { c.lineWidth = 4; for (let i = 0; i < 3; i++) { const lx = ex + sx * (8 + i * 9), ly = ey + 17 - i * 5; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + sx * 6, ly + 9); c.stroke(); } } return; }
  const open = e === 'shy' ? 0.62 : e === 'wide' ? 1.14 : 1, hh = Math.max(2, 40 * open * (1 - (o.blink ?? 0) * 0.94)), ww = 31 * (e === 'wide' ? 1.06 : 1);
  c.save(); c.beginPath(); c.ellipse(ex, ey, ww, hh, 0, 0, TAU); c.fillStyle = '#fffaf5'; c.fill(); c.clip();
  const ix = ex + (o.look?.[0] ?? 0) * 9, iy = ey + (o.look?.[1] ?? 0) * 8 + 3, g = c.createLinearGradient(0, iy - 30, 0, iy + 32);
  g.addColorStop(0, '#24100a'); g.addColorStop(0.55, P.iris); g.addColorStop(1, '#f3b06a'); c.fillStyle = g; ell(c, ix, iy, 24, 31);
  c.fillStyle = '#140805'; ell(c, ix, iy - 2, 10, 14);
  c.fillStyle = 'rgba(40,15,30,0.28)'; c.fillRect(ex - 40, ey - hh - 2, 80, 15);
  c.fillStyle = '#fff'; ell(c, ix - 9, iy - 15, e === 'wide' ? 11 : 9, e === 'wide' ? 11 : 9); ell(c, ix + 10, iy + 13, 4.5, 4.5);
  if (o.sparkle) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 2.5 : 8; c.lineTo(ix + 11 + Math.cos(a) * r, iy - 6 + Math.sin(a) * r); } c.fill(); }
  c.restore();
  c.strokeStyle = LASH; c.lineWidth = P.girl ? 10 : 8; c.beginPath(); c.ellipse(ex, ey, ww + 1, hh + 1, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  if (P.girl) { const a = sx > 0 ? Math.PI * 1.92 : Math.PI * 1.08, px = ex + Math.cos(a) * (ww + 1), py = ey + Math.sin(a) * (hh + 1); c.lineWidth = 6; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sx * 15, py - 9); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(px - sx * 3, py + 3); c.lineTo(px + sx * 13, py + 2); c.stroke(); }
  c.globalAlpha = 0.45; c.lineWidth = 3; c.beginPath(); c.ellipse(ex, ey, ww, hh, 0, Math.PI * 0.25, Math.PI * 0.75); c.stroke(); c.globalAlpha = 1;
}
function face(c, P, o) {
  const t = o.t ?? 0, e = o.expr ?? 'smile', w = o.wind ?? 0, sw = Math.sin(t * 2.6) * 6 + w * 26;
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = P.shade; ell(c, -98, 24, 16, 24); ell(c, 98, 24, 16, 24);
  if (P.girl) for (const sx of [-1, 1]) { // jhumkas
    const a = Math.sin(t * 3.2 + sx) * 0.22 + w * 0.3; c.save(); c.translate(sx * 102, 46); c.rotate(a); c.fillStyle = '#f5c542'; c.strokeStyle = '#b8860b'; c.lineWidth = 2.5;
    ell(c, 0, 0, 7, 7); c.beginPath(); c.arc(0, 26, 17, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.fillRect(-1.5, 6, 3, 6); for (let i = -1; i <= 1; i++) ell(c, i * 11, 32, 4.5, 4.5); c.fillStyle = '#e63946'; ell(c, 0, 18, 4, 4); c.restore();
  }
  const facePath = () => { c.beginPath(); c.moveTo(-100, 0); c.bezierCurveTo(-100, 72, -52, 108, 0, 108); c.bezierCurveTo(52, 108, 100, 72, 100, 0); c.arc(0, 0, 100, 0, Math.PI, true); c.closePath(); };
  facePath(); c.fillStyle = P.skin; c.fill();
  c.save(); facePath(); c.clip(); c.fillStyle = P.shade; c.globalAlpha = 0.45; ell(c, 0, -74, 120, 56); c.globalAlpha = 1; c.restore();
  // blush
  const bl = o.blush ?? 0.5; if (bl > 0.02) for (const sx of [-1, 1]) { c.fillStyle = '#ff6f8f'; c.globalAlpha = 0.5 * bl; ell(c, sx * 60, 66, 27, 15); c.globalAlpha = 0.8 * bl; c.strokeStyle = '#e0486e'; c.lineWidth = 3; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(sx * 60 + i * 11 - 4, 72); c.lineTo(sx * 60 + i * 11 + 4, 60); c.stroke(); } c.globalAlpha = 1; }
  eyeDraw(c, P, -1, o); eyeDraw(c, P, 1, o);
  // brows
  c.strokeStyle = P.hair; c.lineWidth = P.girl ? 5 : 8;
  for (const sx of [-1, 1]) { const ex = sx * 44, by = e === 'wide' ? -40 : -32, yi = by + (e === 'shy' ? -8 : e === 'happy' ? -2 : 2), yo = by + (e === 'shy' ? 6 : 0); c.beginPath(); c.moveTo(ex - sx * 24, yi); c.quadraticCurveTo(ex, by - 9, ex + sx * 28, yo); c.stroke(); }
  // nose, mouth
  c.strokeStyle = '#b5704f'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-3, 54); c.quadraticCurveTo(2, 58, 5, 53); c.stroke();
  const m = o.mouth ?? (e === 'happy' ? 'open' : e === 'wide' ? 'o' : e === 'shy' ? 'small' : 'smile'); c.strokeStyle = '#7a2e2a'; c.lineWidth = 5;
  if (m === 'open') { c.fillStyle = '#8a2b2f'; c.beginPath(); c.moveTo(-17, 72); c.quadraticCurveTo(0, 102, 17, 72); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ff8fa3'; ell(c, 0, 86, 8, 5); }
  else if (m === 'o') { c.fillStyle = '#8a2b2f'; ell(c, 0, 80, 7, 9); }
  else if (m === 'small') { c.beginPath(); c.moveTo(-8, 80); c.quadraticCurveTo(0, 84, 8, 79); c.stroke(); }
  else { c.beginPath(); c.moveTo(-16, 74); c.quadraticCurveTo(0, 90, 16, 74); c.stroke(); }
  // front hair
  c.fillStyle = P.hair;
  if (P.girl) {
    c.beginPath(); c.moveTo(-109, 44); c.bezierCurveTo(-120, -40, -92, -114, 0, -114); c.bezierCurveTo(92, -114, 120, -40, 109, 44); c.lineTo(88, -6); c.quadraticCurveTo(70, -58, 6, -72); c.lineTo(0, -64); c.lineTo(-6, -72); c.quadraticCurveTo(-70, -58, -88, -6); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-106, 0); c.quadraticCurveTo(-120 + sw, 76, -100 + sw * 1.6, 138); c.quadraticCurveTo(-90, 70, -86, 0); c.fill();
    c.beginPath(); c.moveTo(106, 0); c.quadraticCurveTo(120 + sw, 76, 100 + sw * 1.6, 138); c.quadraticCurveTo(90, 70, 86, 0); c.fill();
    c.fillStyle = '#c2183c'; ell(c, 0, -22, 7.5, 7.5); // bindi
    if (o.flower !== false) { c.save(); c.translate(-92, -44); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; c.fillStyle = '#fff7fb'; ell(c, Math.cos(a) * 11, Math.sin(a) * 11, 9, 9); } c.fillStyle = '#ffd166'; ell(c, 0, 0, 6, 6); c.restore(); }
  } else {
    c.beginPath(); c.moveTo(-107, 22); c.bezierCurveTo(-120, -44, -92, -114, 0, -114); c.bezierCurveTo(92, -114, 120, -44, 107, 22);
    for (const [x, y] of [[94, -18], [72, -44], [58, -4], [34, -50], [18, -8], [-8, -54], [-30, -12], [-52, -52], [-70, -18], [-90, -40]]) c.lineTo(x + sw * 0.3, y);
    c.closePath(); c.fill(); c.beginPath(); c.moveTo(6, -108); c.lineTo(34 + sw, -146); c.lineTo(42, -104); c.fill();
  }
  c.strokeStyle = P.hi; c.globalAlpha = 0.6; c.lineWidth = 8; c.beginPath(); c.arc(0, -2, 92, Math.PI * 1.16, Math.PI * 1.4); c.stroke(); c.beginPath(); c.arc(0, -2, 92, Math.PI * 1.6, Math.PI * 1.84); c.stroke(); c.globalAlpha = 1;
}
function arm(c, P, sx, hand, sleeve = 0.5) {
  const sh = [sx * 50, 116], mid = [(sh[0] + hand[0]) / 2 + sx * 14, (sh[1] + hand[1]) / 2 + 8], q = k => [(1 - k) ** 2 * sh[0] + 2 * (1 - k) * k * mid[0] + k * k * hand[0], (1 - k) ** 2 * sh[1] + 2 * (1 - k) * k * mid[1] + k * k * hand[1]];
  c.lineCap = 'round'; c.strokeStyle = P.skin; c.lineWidth = 22; c.beginPath(); c.moveTo(sh[0], sh[1]); c.quadraticCurveTo(mid[0], mid[1], hand[0], hand[1]); c.stroke();
  c.strokeStyle = P.dress; c.lineWidth = 28; c.beginPath(); c.moveTo(sh[0], sh[1]); for (let k = 0.1; k <= sleeve + 1e-6; k += 0.1) { const p = q(k); c.lineTo(p[0], p[1]); } c.stroke();
  c.fillStyle = P.skin; ell(c, hand[0], hand[1], 14, 14);
  if (P.girl) for (const [k, col] of [[0.8, '#2ec4b6'], [0.87, '#ffd166'], [0.94, '#e63946']]) { const p = q(k), p2 = q(k + 0.02), dx = p2[0] - p[0], dy = p2[1] - p[1], m = Math.hypot(dx, dy) || 1; c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(p[0] - dy / m * 12, p[1] + dx / m * 12); c.lineTo(p[0] + dy / m * 12, p[1] - dx / m * 12); c.stroke(); }
}
function body(c, P, o) {
  const t = o.t ?? 0, w = o.wind ?? 0, st = o.step ?? null, fy = sx => 268 - (st == null ? 0 : Math.max(0, Math.sin(st + (sx > 0 ? Math.PI : 0))) * 12);
  const hL = o.handL ?? [-70, 204], hR = o.handR ?? [70, 204];
  if (P.girl && P.dup) { // dupatta tail flying behind the shoulder
    c.fillStyle = P.dup; c.globalAlpha = 0.92; const N = 9, len = 170 + Math.abs(w) * 130, dx = w >= 0 ? 1 : -1, x0 = dx * 44, up = [], dn = [];
    for (let i = 0; i <= N; i++) { const k = i / N, x = x0 + dx * k * len * (0.35 + Math.abs(w) * 0.65), y = 108 + k * len * (1 - Math.abs(w) * 0.75) + Math.sin(t * 5 - i * 0.8) * 14 * k, wd = 20 + 22 * k; up.push([x + 4, y - wd]); dn.push([x - 4, y + wd]); }
    c.beginPath(); up.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); dn.reverse().forEach(p => c.lineTo(p[0], p[1])); c.fill(); c.globalAlpha = 1;
  }
  arm(c, P, -1, hL, P.girl ? 0.4 : 0.85);
  // legs and feet
  if (!P.girl) { c.fillStyle = '#f4efe1'; c.fillRect(-40, 226, 32, 38); c.fillRect(8, 226, 32, 38); }
  c.fillStyle = P.shoe; ell(c, -26, fy(-1), 22, 11); ell(c, 26, fy(1), 22, 11);
  c.fillStyle = P.dress; c.beginPath();
  if (P.girl) { c.moveTo(-54, 102); c.lineTo(54, 102); c.quadraticCurveTo(70, 180, 96, 248); for (let i = 0; i < 4; i++) { const x0 = 96 - i * 48, x1 = x0 - 48; c.quadraticCurveTo((x0 + x1) / 2, 262, x1, 248); } c.quadraticCurveTo(-70, 180, -54, 102); c.fill(); c.strokeStyle = P.trim; c.lineWidth = 9; c.beginPath(); c.moveTo(94, 240); for (let i = 0; i < 4; i++) { const x0 = 94 - i * 47, x1 = x0 - 47; c.quadraticCurveTo((x0 + x1) / 2, 254, x1, 240); } c.stroke(); }
  else { c.moveTo(-56, 102); c.lineTo(56, 102); c.lineTo(62, 238); c.lineTo(-62, 238); c.closePath(); c.fill(); c.strokeStyle = P.trim; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 112); c.lineTo(0, 178); c.stroke(); c.fillStyle = P.trim; for (let i = 0; i < 3; i++) ell(c, 0, 126 + i * 20, 4, 4); }
  c.fillStyle = P.skin; c.beginPath(); c.moveTo(-18, 98); c.lineTo(18, 98); c.lineTo(0, 124); c.fill();
  if (P.girl && P.dup) { c.fillStyle = P.dup; c.globalAlpha = 0.94; c.beginPath(); c.moveTo(-56, 100); c.lineTo(-22, 100); c.lineTo(88, 196); c.lineTo(72, 222); c.closePath(); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff3c4'; c.lineWidth = 3; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(-30, 104); c.lineTo(80, 206); c.stroke(); c.setLineDash([]); }
  arm(c, P, 1, hR, P.girl ? 0.4 : 0.85);
}
// Full chibi, (x,y) = ground between the feet. About 384 units tall at sc=1.
export function chibi(c, x, y, sc, id, o = {}) {
  const P = who(id, o), tilt = o.tilt ?? 0; c.save(); c.translate(x, y); c.scale(sc * (o.flip ? -1 : 1), sc); c.translate(0, -272 - (o.bob ?? 0));
  const headIn = fn => { c.save(); c.translate(0, 96); c.rotate(tilt); c.translate(0, -96); fn(); c.restore(); };
  headIn(() => backHair(c, P, o)); if (o.body !== false) body(c, P, o); headIn(() => face(c, P, o)); c.restore();
}
// Seen from behind, sitting. (x,y) = the seat.
function chibiBack(c, x, y, sc, id, o = {}) {
  const P = who(id, o), t = o.t ?? 0; c.save(); c.translate(x, y); c.scale(sc, sc);
  c.fillStyle = P.dress; c.beginPath(); c.moveTo(-58, -150); c.quadraticCurveTo(0, -164, 58, -150); c.lineTo(74, 0); c.lineTo(-74, 0); c.closePath(); c.fill();
  if (P.girl) { c.fillStyle = P.dup; c.globalAlpha = 0.92; c.beginPath(); c.moveTo(-58, -150); c.lineTo(-22, -156); c.lineTo(-30 + Math.sin(t * 2) * 6, 10); c.lineTo(-76, 10); c.closePath(); c.fill(); c.globalAlpha = 1; }
  c.save(); c.translate(0, -150); c.rotate(o.tilt ?? 0); c.translate(0, -88);
  c.fillStyle = P.skin; c.fillRect(-16, 70, 32, 30); c.fillStyle = P.shade; ell(c, -100, 18, 14, 22); ell(c, 100, 18, 14, 22);
  c.fillStyle = P.hair; ell(c, 0, 0, 108, 104);
  if (P.girl) { const sw = Math.sin(t * 2) * 8; c.beginPath(); c.moveTo(-108, 0); c.bezierCurveTo(-124, 100, -96 + sw, 170, -64 + sw, 196); c.quadraticCurveTo(0, 214, 64 + sw, 196); c.bezierCurveTo(96 + sw, 170, 124, 100, 108, 0); c.fill(); for (let i = -3; i <= 3; i++) { c.fillStyle = '#fff7fb'; ell(c, i * 22, 62 + Math.abs(i) * 4, 10, 10); } }
  else { c.beginPath(); c.moveTo(-40, -100); c.lineTo(-10, -138); c.lineTo(10, -104); c.lineTo(34, -132); c.lineTo(48, -96); c.fill(); }
  c.strokeStyle = P.hi; c.globalAlpha = 0.5; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 90, Math.PI * 1.2, Math.PI * 1.75); c.stroke(); c.globalAlpha = 1;
  c.restore(); c.restore();
}

// ---- set pieces ----------------------------------------------------------------------------------------------------------
const grad = (c, stops, y0 = 0, y1 = H) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); c.fillStyle = g; c.fillRect(0, 0, W, H); };
function bokeh(c, seed, n, cols, t, rmin = 30, rmax = 110) { const r = rng(seed); c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const x = r() * W + Math.sin(t * 0.5 + i) * 20, y = r() * H + Math.cos(t * 0.4 + i * 2) * 20, rad = rmin + r() * (rmax - rmin), g = c.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, cols[i % cols.length]); g.addColorStop(0.7, cols[i % cols.length]); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.1 + 0.16 * r() + 0.08 * Math.sin(t * 2 + i); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } c.restore(); }
function heart(c, x, y, s, col, a = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); c.moveTo(0, 30); c.bezierCurveTo(-60, -14, -34, -62, 0, -30); c.bezierCurveTo(34, -62, 60, -14, 0, 30); c.fill(); c.restore(); }
function hearts(c, seed, n, t, x, y, spread, col = '#ff5c8a') { const r = rng(seed); for (let i = 0; i < n; i++) { const ph = r(), age = (t * 0.45 + ph) % 1, hx = x + (r() - 0.5) * spread + Math.sin(t * 2 + i) * 24, hy = y - age * 620, s = (0.5 + r() * 0.9) * Math.sin(age * Math.PI); heart(c, hx, hy, s, i % 3 ? col : '#ffd166', 0.9); } }
function lights(c, x0, y0, x1, y1, sag, n, t, k = 0) { // string of fairy lights
  c.strokeStyle = 'rgba(30,20,40,0.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); c.stroke();
  const cols = ['#ffd166', '#ff8fa3', '#7ae7ff', '#fff3c4'];
  for (let i = 1; i < n; i++) { const u = i / n, x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * (x0 + x1) / 2 + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * ((y0 + y1) / 2 + sag * 2) + u * u * y1 + 14, tw = 0.6 + 0.4 * Math.sin(t * 4 + i * 1.7) + k * 0.5; glowDot(c, x, y, 46, cols[i % 4], 0.7 * tw); c.fillStyle = cols[i % 4]; ell(c, x, y, 9, 11); }
}
function skyline(c, y, seed, col, lit, t) { const r = rng(seed); let x = -20; c.fillStyle = col; while (x < W) { const w = 70 + r() * 120, h = 90 + r() * 260, kind = r(); c.fillStyle = col; c.fillRect(x, y - h, w, h + 400);
    if (kind < 0.18) { c.beginPath(); c.moveTo(x + w * 0.2, y - h); c.quadraticCurveTo(x + w * 0.5, y - h - w * 1.3, x + w * 0.8, y - h); c.fill(); c.fillRect(x + w * 0.5 - 2, y - h - w * 0.9, 4, 30); } // shikhara
    else if (kind < 0.34) { c.beginPath(); c.arc(x + w / 2, y - h, w * 0.36, Math.PI, 0); c.fill(); c.fillRect(x + w / 2 - 2, y - h - w * 0.36 - 24, 4, 26); } // dome
    else if (kind < 0.6) { c.fillRect(x + w * 0.2, y - h - 34, w * 0.34, 34); c.fillRect(x + w * 0.24, y - h - 8, 5, 10); } // water tank
    if (lit) for (let wy = y - h + 24; wy < y - 10; wy += 44) for (let wx = x + 14; wx < x + w - 22; wx += 34) if (r() < 0.36) { c.fillStyle = r() < 0.7 ? '#ffd98a' : '#ffb3c7'; c.globalAlpha = 0.55 + 0.3 * Math.sin(t + wx); c.fillRect(wx, wy, 16, 22); c.globalAlpha = 1; }
    x += w + 6; } }
function rain(c, seed, n, t, a = 0.5, x0 = 0, x1 = W) { const r = rng(seed); c.save(); c.strokeStyle = '#cfe9ff'; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0 + 300) - 150, sp = 1700 + r() * 900, y = ((r() * H + t * sp) % (H + 200)) - 100, ln = 50 + r() * 70; c.globalAlpha = a * (0.3 + r() * 0.7); c.lineWidth = 2 + r() * 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - ln * 0.22, y + ln); c.stroke(); } c.restore(); }
function diya(c, x, y, s, t, i = 0) { const fl = 1 + 0.16 * Math.sin(t * 14 + i * 2) + 0.1 * vn(t * 9 + i, 3); glowDot(c, x, y - 44 * s, 150 * s, '#ffb347', 0.75); c.fillStyle = '#b5532a'; c.beginPath(); c.moveTo(x - 46 * s, y - 14 * s); c.quadraticCurveTo(x, y + 34 * s, x + 46 * s, y - 14 * s); c.quadraticCurveTo(x + 62 * s, y - 20 * s, x + 50 * s, y - 24 * s); c.lineTo(x - 46 * s, y - 24 * s); c.fill(); c.fillStyle = '#ffd166'; ell(c, x, y - 22 * s, 40 * s, 7 * s);
  c.fillStyle = '#ff9f1c'; c.beginPath(); c.moveTo(x - 13 * s, y - 26 * s); c.quadraticCurveTo(x - 16 * s, y - 56 * s * fl, x + Math.sin(t * 9 + i) * 4, y - 84 * s * fl); c.quadraticCurveTo(x + 16 * s, y - 56 * s * fl, x + 13 * s, y - 26 * s); c.fill(); c.fillStyle = '#fff3b0'; ell(c, x, y - 38 * s, 6 * s, 13 * s * fl); }

// ---- scenes ----------------------------------------------------------------------------------------------------------------
// close-up of one of them. act: notice | shy | smile | closed
S.cuteclose = (c, s, u, d, k) => {
  const id = s.who ?? 'G', bg = s.bg ?? (id === 'G' ? ['#ff9fbd', '#ffc9a3', '#ffe9b8'] : ['#7fd6ff', '#b4f0e0', '#fdf3c4']), p = u / d, act = s.act ?? 'smile';
  grad(c, bg); glowDot(c, 540, 820, 900, '#ffffff', 0.45); bokeh(c, s.seed, 18, ['#ffffff', '#fff3c4', id === 'G' ? '#ff8fa3' : '#9be7ff'], u);
  let expr = 'smile', look = [0, 0], blush = 0.5, sparkle = false, tilt = Math.sin(u * 1.4) * 0.03, mouth;
  if (act === 'notice') { const on = p > 0.3; expr = on ? 'wide' : 'smile'; look = on ? [0.3, 0] : [-0.9, 0.1]; blush = on ? 0.3 + 0.7 * eo((p - 0.3) / 0.3) : 0.2; sparkle = on; tilt += on ? 0.05 : -0.04; }
  else if (act === 'shy') { const on = p > 0.55; expr = on ? (p > 0.85 ? 'happy' : 'smile') : 'shy'; look = on ? [0, 0] : [0.95, 0.6]; blush = 0.6 + 0.4 * eo(p / 0.5); tilt += on ? -0.03 : 0.1; sparkle = on; }
  else if (act === 'closed') { expr = 'closed'; blush = 0.9; tilt += 0.06; }
  else { expr = p > 0.5 ? 'happy' : 'smile'; blush = 0.6 + 0.3 * p; sparkle = true; }
  const blinkAt = s.blink ?? d * 0.18, blink = expr === 'smile' || expr === 'shy' ? clamp(1 - Math.abs(u - blinkAt) / 0.07) : 0, sc = 3.3 * (1 + 0.04 * eo(u / 0.2)) * (1 + 0.012 * k);
  chibi(c, 540 + (s.dx ?? 0), 880 + 272 * sc, sc, id, { t: u, expr, look, blush, sparkle, tilt, blink, mouth, wind: (s.wind ?? 0.25) + Math.sin(u * 1.3) * 0.08, colors: s.colors });
  specks(c, s.seed + 4, 26, u, id === 'G' ? ['#ff5c8a', '#fff7fb', '#ffd166'] : ['#ffffff', '#ffd166'], { vx: 70, vy: 90, size: 9, petal: true, add: false });
  if (blush > 0.85 && act !== 'closed') hearts(c, s.seed, 5, u, 540, 700, 800);
};

// festive street at dusk, she walks through it
S.walk = (c, s, u, d, k) => {
  grad(c, ['#4b3f8f', '#c86a9a', '#ff9e6d', '#ffd9a0'], 0, 1500); glowDot(c, 760, 1180, 800, '#fff0c0', 0.8);
  const r = rng(s.seed), sx = u * 90, cols = ['#ffb3a7', '#ffe0a3', '#a7e8d6', '#c9b6ff', '#ff9fbd'];
  for (let i = 0; i < 7; i++) { // shop fronts
    const x = ((i * 300 - sx) % 2100 + 2100) % 2100 - 320, h = 560 + r() * 240, col = cols[i % 5]; c.fillStyle = col; c.fillRect(x, 1500 - h, 284, h);
    c.fillStyle = 'rgba(60,30,70,0.25)'; c.fillRect(x + 30, 1500 - h + 60, 90, 120); c.fillRect(x + 160, 1500 - h + 60, 90, 120); c.fillStyle = '#ffe9a8'; c.globalAlpha = 0.85; c.fillRect(x + 36, 1500 - h + 66, 78, 108); c.globalAlpha = 1;
    c.fillStyle = '#6d4a7a'; c.fillRect(x + 40, 1240, 204, 260); for (let j = 0; j < 6; j++) { c.fillStyle = j % 2 ? '#ff6b6b' : '#fff7ea'; c.beginPath(); c.moveTo(x + 20 + j * 41, 1180); c.lineTo(x + 61 + j * 41, 1180); c.lineTo(x + 55 + j * 41, 1246); c.lineTo(x + 14 + j * 41, 1246); c.fill(); }
  }
  for (let j = 0; j < 2; j++) { // bunting
    const y0 = 250 + j * 230; c.strokeStyle = '#4a2f5a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, y0); c.quadraticCurveTo(540, y0 + 190, 1100, y0 - 20); c.stroke();
    for (let i = 0; i < 13; i++) { const q = (i + 0.5) / 13, x = -20 + q * 1120, y = (1 - q) ** 2 * y0 + 2 * (1 - q) * q * (y0 + 190) + q * q * (y0 - 20), sw = Math.sin(u * 3 + i) * 6; c.fillStyle = ['#ff5c8a', '#ffd166', '#2ec4b6', '#ff9f1c', '#c77dff'][(i + j) % 5]; c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x + 30, y); c.lineTo(x + sw, y + 74); c.fill(); }
  }
  for (let i = 0; i < 28; i++) { const x = i * 42 - 10, y = 60 + Math.abs(Math.sin(i * 0.52)) * 70; c.fillStyle = i % 2 ? '#ff9f1c' : '#ffd166'; ell(c, x, y, 22, 22); } // marigold garland
  lights(c, -20, 620, 1100, 560, 60, 14, u, k);
  c.fillStyle = '#5a3f66'; c.fillRect(0, 1500, W, 420); c.fillStyle = '#6f5080'; for (let i = 0; i < 8; i++) { const x = ((i * 190 - sx * 2.2) % 1500 + 1500) % 1500 - 200; c.fillRect(x, 1700, 110, 12); }
  const ph = u * 7.5; chibi(c, 500, 1700, 1.75, 'G', { t: u, expr: u / d > 0.7 ? 'happy' : 'smile', look: [0.7, 0], blush: 0.45, wind: -0.8, step: ph, bob: Math.abs(Math.sin(ph)) * 7, handL: [-78 + Math.sin(ph) * 12, 196], handR: [74 - Math.sin(ph) * 12, 198], blink: clamp(1 - Math.abs(u - d * 0.4) / 0.07) });
  specks(c, s.seed, 30, u, ['#ff9f1c', '#ffd166', '#ff5c8a'], { vx: -80, vy: 60, size: 8, petal: true, add: false });
};

// two glasses of cutting chai
S.chai = (c, s, u, d, k) => {
  grad(c, ['#3a2440', '#8a4a3a', '#e89a55']); bokeh(c, s.seed, 22, ['#ffd166', '#ff9f1c', '#fff3c4'], u, 40, 150);
  const meet = eo(u / 0.22), bump = Math.sin(clamp((u - 0.22) / 0.25) * Math.PI) * 14, gap = lerp(330, 96, meet) + bump;
  const glass = (x, tiltA, sx) => { c.save(); c.translate(x, 1010); c.rotate(tiltA);
    c.fillStyle = '#c8763a'; c.beginPath(); c.moveTo(-84, -150); c.lineTo(84, -150); c.lineTo(64, 180); c.lineTo(-64, 180); c.fill(); c.fillStyle = '#e9b27a'; ell(c, 0, -150, 84, 16);
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-98, -230); c.lineTo(-66, 190); c.lineTo(66, 190); c.lineTo(98, -230); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.moveTo(-98, -230); c.lineTo(-66, 190); c.lineTo(66, 190); c.lineTo(98, -230); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-70, -200, 12, 300);
    // hand
    const P = sx < 0 ? WHO.G : WHO.B; c.fillStyle = P.skin; for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(sx * 40 - (sx < 0 ? 150 : -0), -70 + i * 52, 150, 44, 22); c.fill(); }
    c.fillRect(sx < 0 ? -700 : 150, -90, 560, 250); c.fillStyle = P.dress; c.fillRect(sx < 0 ? -900 : 330, -110, 580, 290);
    if (sx < 0) { ['#2ec4b6', '#ffd166', '#e63946', '#ffd166'].forEach((col, i) => { c.fillStyle = col; c.fillRect(-330 + i * 34, -100, 20, 270); }); } else { c.fillStyle = '#2b2b33'; c.fillRect(250, -100, 60, 270); c.fillStyle = '#e8e8f0'; ell(c, 280, 36, 44, 44); }
    c.restore(); };
  glass(540 - gap, 0.12 * meet, -1); glass(540 + gap, -0.12 * meet, 1);
  if (u > 0.2) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(1.2 - (u - 0.2) * 2.4); c.fillStyle = '#fff'; burst(c, 540, 800, 14, 130 + 120 * eo((u - 0.2) / 0.2), 8, s.seed, 0.2); c.fill(); c.restore(); }
  // steam curls into a heart
  const hp = eo((u - 0.3) / Math.max(0.6, d * 0.5)); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 16; c.lineCap = 'round';
  for (const sx of [-1, 1]) { c.beginPath(); const N = 40; for (let i = 0; i <= N * hp; i++) { const q = i / N, a = q * Math.PI, wob = Math.sin(u * 3 + q * 6) * 8, x = 540 + sx * (Math.sin(a) * 150 * (1 - q * 0.25) + wob), y = 760 - q * 330 + (q > 0.72 ? (q - 0.72) * 520 : 0) - Math.sin(a) * 40; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  if (hp > 0.9) heart(c, 540, 470, 1.2 + 0.2 * k, '#ff8fa3', 0.9);
  rain(c, s.seed + 2, 40, u, 0.18);
};

// monsoon evening, one umbrella
S.umbrella = (c, s, u, d, k) => {
  grad(c, ['#141a3c', '#24486e', '#3f7a8c']); skyline(c, 1380, s.seed + 1, '#101632', true, u); rain(c, s.seed, 120, u, 0.5);
  // street lamp
  c.fillStyle = '#0c1026'; c.fillRect(900, 520, 16, 1000); c.fillRect(790, 520, 126, 14); glowDot(c, 800, 560, 620, '#ffd98a', 0.9); c.fillStyle = '#fff3c4'; ell(c, 800, 548, 30, 18);
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.16; c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(770, 560); c.lineTo(830, 560); c.lineTo(1100, 1560); c.lineTo(360, 1560); c.fill(); c.restore();
  c.fillStyle = '#16203f'; c.fillRect(0, 1500, W, 420);
  const r = rng(s.seed + 7); c.strokeStyle = 'rgba(200,230,255,0.5)'; c.lineWidth = 3; for (let i = 0; i < 16; i++) { const age = (u * 1.6 + r()) % 1, x = r() * W, y = 1560 + r() * 300; c.globalAlpha = 1 - age; c.beginPath(); c.ellipse(x, y, 10 + age * 44, 3 + age * 12, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1;
  const lean = eo((u - d * 0.35) / 0.5), bob = Math.sin(u * 2.2) * 4, ux = 520, uy = 760 + bob;
  // reflection
  c.save(); c.globalAlpha = 0.16; c.translate(0, 3220); c.scale(1, -1); chibi(c, 360, 1610, 1.75, 'G', { t: u, expr: 'smile', body: true }); chibi(c, 700, 1610, 1.75, 'B', { t: u }); c.restore();
  chibi(c, 700, 1610, 1.75, 'B', { t: u, expr: lean > 0.6 ? 'happy' : 'shy', look: [-0.8 * lean, 0.2], blush: 0.3 + 0.7 * lean, tilt: -0.07 * lean, handL: [-98, 20], blink: clamp(1 - Math.abs(u - 0.5) / 0.07) });
  chibi(c, 350 + 24 * lean, 1610, 1.75, 'G', { t: u, expr: lean > 0.8 ? 'happy' : 'smile', look: [0.9, -0.5], blush: 0.5 + 0.5 * lean, tilt: 0.1 * lean, wind: 0.2, sparkle: true, handR: [58, 150] });
  // umbrella
  c.strokeStyle = '#2b1a1f'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(ux + 10, 1180); c.lineTo(ux, uy); c.stroke();
  c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(ux - 400, uy + 60); c.bezierCurveTo(ux - 380, uy - 270, ux + 380, uy - 270, ux + 400, uy + 60); for (let i = 0; i < 5; i++) { const x0 = ux + 400 - i * 160, x1 = x0 - 160; c.quadraticCurveTo((x0 + x1) / 2, uy + 10, x1, uy + 60); } c.fill();
  c.fillStyle = '#ff6b6b'; for (let i = 0; i < 5; i += 2) { c.beginPath(); const x0 = ux - 400 + i * 160; c.moveTo(ux, uy - 196); c.quadraticCurveTo(x0 + 30, uy - 120, x0, uy + 60); c.quadraticCurveTo(x0 + 80, uy + 10, x0 + 160, uy + 60); c.quadraticCurveTo(x0 + 130, uy - 120, ux, uy - 196); c.fill(); }
  c.fillStyle = '#2b1a1f'; c.fillRect(ux - 5, uy - 226, 10, 40);
  rain(c, s.seed + 3, 26, u, 0.6, -100, 80); rain(c, s.seed + 4, 26, u, 0.6, 980, 1200);
  if (lean > 0.7) hearts(c, s.seed, 4, u, 530, 900, 260);
};

// scooter ride at sunset
S.scooter = (c, s, u, d, k) => {
  grad(c, ['#5b3f9a', '#e0568a', '#ff9e5e', '#ffd98a'], 0, 1350); const sunY = 1080; glowDot(c, 540, sunY, 900, '#fff0b0', 0.9); c.fillStyle = '#fff6cf'; ell(c, 540, sunY, 230, 230);
  const r = rng(s.seed), sx = u * 700;
  c.fillStyle = '#7a3f7e'; for (let i = 0; i < 9; i++) { const x = ((i * 230 - sx * 0.25) % 2000 + 2000) % 2000 - 300, h = 120 + r() * 260; c.fillRect(x, 1350 - h, 150 + r() * 60, h); }
  for (let i = 0; i < 5; i++) { // palms
    const x = ((i * 520 - sx * 0.7) % 2400 + 2400) % 2400 - 400, top = 620 + r() * 160; c.strokeStyle = '#3a1f4a'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 1380); c.quadraticCurveTo(x + 40, 1000, x + 10, top); c.stroke();
    c.lineWidth = 18; for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j - 3) * 0.5 + Math.sin(u * 2 + j) * 0.04; c.beginPath(); c.moveTo(x + 10, top); c.quadraticCurveTo(x + 10 + Math.cos(a) * 150, top + Math.sin(a) * 150 - 40, x + 10 + Math.cos(a) * 250, top + Math.sin(a) * 180 + 70); c.stroke(); }
  }
  c.fillStyle = '#3d2a52'; c.fillRect(0, 1350, W, 570); c.fillStyle = '#ffd98a'; for (let i = 0; i < 6; i++) { const x = ((i * 300 - sx * 1.6) % 1800 + 1800) % 1800 - 300; c.fillRect(x, 1700, 160, 14); }
  const bx = 540 + Math.sin(u * 1.2) * 30, by = 1560 + Math.sin(u * 16) * 3;
  // riders behind the body of the scooter
  chibi(c, bx - 200, by - 150, 1.5, 'G', { t: u, expr: u / d > 0.5 ? 'happy' : 'smile', look: [0.5, -0.2], blush: 0.8, wind: -1, tilt: 0.08, sparkle: true, handR: [150, 150], handL: [-60, 190] });
  chibi(c, bx + 90, by - 150, 1.5, 'B', { t: u, expr: 'smile', look: [0.9, 0], blush: 0.6, tilt: -0.03, wind: -0.6, handR: [120, 150], handL: [96, 160] });
  // scooter
  const wheel = (x) => { c.fillStyle = '#1d1826'; ell(c, x, by, 70, 70); c.fillStyle = '#dfe6f0'; ell(c, x, by, 34, 34); c.strokeStyle = '#1d1826'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { const a = u * 22 + i * Math.PI / 4; c.beginPath(); c.moveTo(x - Math.cos(a) * 32, by - Math.sin(a) * 32); c.lineTo(x + Math.cos(a) * 32, by + Math.sin(a) * 32); c.stroke(); } };
  wheel(bx - 190); wheel(bx + 230);
  c.fillStyle = '#62d9c0'; c.beginPath(); c.moveTo(bx - 300, by - 60); c.quadraticCurveTo(bx - 310, by - 190, bx - 180, by - 200); c.lineTo(bx + 20, by - 190); c.quadraticCurveTo(bx + 60, by - 110, bx + 130, by - 100); c.lineTo(bx + 210, by - 290); c.lineTo(bx + 262, by - 290); c.lineTo(bx + 276, by - 60); c.quadraticCurveTo(bx + 230, by - 110, bx + 170, by - 40); c.lineTo(bx - 90, by - 30); c.quadraticCurveTo(bx - 190, by - 130, bx - 300, by - 60); c.fill();
  c.fillStyle = '#3d2a35'; c.beginPath(); c.roundRect(bx - 250, by - 232, 290, 44, 22); c.fill(); c.fillStyle = '#fff7ea'; c.fillRect(bx - 280, by - 150, 130, 16);
  c.strokeStyle = '#2b2230'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx + 236, by - 290); c.lineTo(bx + 200, by - 372); c.lineTo(bx + 150, by - 380); c.stroke();
  c.fillStyle = '#fff3c4'; ell(c, bx + 270, by - 250, 22, 30); glowDot(c, bx + 300, by - 250, 220, '#fff3c4', 0.8);
  c.save(); c.globalAlpha = 0.6; c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { const y = by - 60 - r() * 520, ln = 120 + r() * 260, x = bx - 380 - ((u * 900 + r() * 600) % 600); c.fillRect(x - ln, y, ln, 5); } c.restore();
  specks(c, s.seed, 24, u, ['#ff9f1c', '#ffd166', '#fff7fb'], { vx: -260, vy: 40, size: 8, petal: true, add: false });
  hearts(c, s.seed, 4, u, bx - 260, by - 420, 200);
};

// Diwali night: diyas, rangoli, sparklers
S.sparkler = (c, s, u, d, k) => {
  grad(c, ['#170b33', '#3a1458', '#7a2a5e']); const r = rng(s.seed);
  for (let i = 0; i < 90; i++) { c.fillStyle = '#fff'; c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(u * 2 + i)); c.fillRect(r() * W, r() * 900, 3, 3); } c.globalAlpha = 1;
  // fireworks, one per half second
  for (let j = 0; j < 3; j++) { const n = Math.floor(u * 1.4 + j * 0.37), age = (u * 1.4 + j * 0.37) % 1, rr = rng(s.seed * 7 + n * 13 + j), fx = 160 + rr() * 760, fy = 240 + rr() * 420, col = ['#ffd166', '#ff5c8a', '#7ae7ff', '#c77dff'][(n + j) % 4], R = 60 + eo(age) * 230; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(1.2 - age * 1.2);
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; c.fillStyle = col; ell(c, fx + Math.cos(a) * R, fy + Math.sin(a) * R + age * age * 50, 7, 7); c.fillStyle = '#fff'; ell(c, fx + Math.cos(a) * R * 0.6, fy + Math.sin(a) * R * 0.6, 4, 4); } c.restore(); glowDot(c, fx, fy, 320, col, 0.35 * (1 - age)); }
  lights(c, -20, 120, 1100, 90, 70, 16, u, k); lights(c, -20, 300, 1100, 260, 50, 13, u + 1, k);
  for (const [lx, col] of [[170, '#ff9f1c'], [900, '#ff5c8a']]) { const sw = Math.sin(u * 1.6 + lx) * 0.08; c.save(); c.translate(lx, 130); c.rotate(sw); c.strokeStyle = '#2b1a2f'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 150); c.stroke(); glowDot(c, 0, 230, 260, col, 0.8); c.fillStyle = col; c.beginPath(); c.moveTo(0, 150); c.lineTo(70, 220); c.lineTo(0, 300); c.lineTo(-70, 220); c.fill(); c.fillStyle = '#fff3c4'; c.beginPath(); c.moveTo(0, 180); c.lineTo(40, 220); c.lineTo(0, 268); c.lineTo(-40, 220); c.fill(); c.fillStyle = col; for (let i = -2; i <= 2; i++) c.fillRect(i * 16 - 3, 300, 6, 70); c.restore(); }
  c.fillStyle = '#2a1238'; c.fillRect(0, 1480, W, 440);
  // rangoli
  c.save(); c.translate(540, 1720); c.scale(1, 0.34); for (const [R, n, col] of [[330, 16, '#ff5c8a'], [250, 12, '#ffd166'], [170, 8, '#2ec4b6'], [90, 8, '#fff7fb']]) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * TAU + u * 0.1; c.beginPath(); c.ellipse(Math.cos(a) * R * 0.72, Math.sin(a) * R * 0.72, R * 0.3, R * 0.14, a, 0, TAU); c.fill(); } } c.fillStyle = '#ff9f1c'; ell(c, 0, 0, 40, 40); c.restore();
  const hop = Math.abs(Math.sin(u * 5)) * 10;
  const spark = (x, y, seed) => { const rr = rng(seed + Math.floor(u * 24)); c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#fff3b0'; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = rr() * TAU, l = 30 + rr() * 110; c.lineWidth = 2 + rr() * 3; c.globalAlpha = 0.5 + rr() * 0.5; c.beginPath(); c.moveTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); c.fillStyle = '#ffd166'; ell(c, x + Math.cos(a) * l * 1.2, y + Math.sin(a) * l * 1.2 + 10, 3, 3); } c.restore(); glowDot(c, x, y, 260, '#ffd98a', 0.9); };
  chibi(c, 350, 1620, 1.7, 'G', { t: u, expr: 'happy', blush: 0.8, wind: 0.2, bob: hop, tilt: 0.06, handR: [120, 80], colors: { dress: '#c2185b', dup: '#ffd166' } });
  chibi(c, 730, 1620, 1.7, 'B', { t: u, expr: u / d > 0.5 ? 'happy' : 'smile', look: [-0.8, 0], blush: 0.6, bob: Math.abs(Math.sin(u * 5 + 1)) * 10, tilt: -0.05, handL: [-120, 80], colors: { dress: '#f4a300', trim: '#7a2a5e' } });
  for (const [hx, col] of [[350 + 120 * 1.7, 0], [730 - 120 * 1.7, 1]]) { const hy = 1620 - (272 - 80) * 1.7 - (col ? Math.abs(Math.sin(u * 5 + 1)) * 17 : hop * 1.7); c.strokeStyle = '#8a8a96'; c.lineWidth = 5; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + (col ? -40 : 40), hy - 150); c.stroke(); spark(hx + (col ? -40 : 40), hy - 150, s.seed + col * 50); }
  for (let i = 0; i < 6; i++) diya(c, 90 + i * 180, 1860 - (i % 2) * 26, 1.1, u, i);
};

// terrace at night, seen from behind
S.terrace = (c, s, u, d, k) => {
  grad(c, ['#0a0f33', '#2a1f6a', '#7a3f8a', '#ff9a8a'], 0, 1500); const r = rng(s.seed);
  for (let i = 0; i < 130; i++) { c.fillStyle = '#fff'; c.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(u * 1.8 + i * 1.3)); const sz = 2 + r() * 3; c.fillRect(r() * W, r() * 1100, sz, sz); } c.globalAlpha = 1;
  glowDot(c, 770, 430, 620, '#fff3c4', 0.6); c.fillStyle = '#fff6d6'; ell(c, 770, 430, 170, 170); c.fillStyle = 'rgba(240,210,160,0.5)'; ell(c, 720, 400, 40, 34); ell(c, 820, 480, 26, 22); ell(c, 790, 360, 18, 16);
  skyline(c, 1330, s.seed + 2, '#1a1446', true, u); skyline(c, 1420, s.seed + 5, '#0e0a2a', true, u + 2);
  lights(c, -30, 520, 1110, 440, 110, 18, u, k); lights(c, -30, 700, 1110, 760, 60, 14, u + 2, k);
  // parapet
  c.fillStyle = '#3a2350'; c.fillRect(0, 1500, W, 420); c.fillStyle = '#56356e'; c.fillRect(0, 1480, W, 46);
  const lean = eio((u - d * 0.2) / (d * 0.5));
  chibiBack(c, 370 + 40 * lean, 1500, 1.7, 'G', { t: u, tilt: 0.2 * lean });
  chibiBack(c, 720 - 30 * lean, 1500, 1.7, 'B', { t: u, tilt: -0.14 * lean });
  // potted tulsi and a chai kettle on the wall
  c.fillStyle = '#c2552a'; c.beginPath(); c.moveTo(80, 1400); c.lineTo(200, 1400); c.lineTo(184, 1486); c.lineTo(96, 1486); c.fill(); c.fillStyle = '#2f9e6b'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.3 + Math.sin(u * 2 + i) * 0.04; c.beginPath(); c.ellipse(140 + Math.cos(a) * 70, 1400 + Math.sin(a) * 90, 20, 46, a + Math.PI / 2, 0, TAU); c.fill(); }
  if (lean > 0.75) { const a = eo((lean - 0.75) / 0.25); heart(c, 546, 960 - a * 40, 1.5 * a * (1 + 0.1 * k), '#ff5c8a', 0.95); hearts(c, s.seed, 5, u, 556, 1000, 300); }
  specks(c, s.seed, 20, u, ['#fff3c4', '#ffd166'], { vx: 14, vy: -30, size: 4 });
};

// the two of them, heads together; optional title
S.together = (c, s, u, d, k) => {
  grad(c, s.bg ?? ['#ff8fb1', '#ffb99a', '#ffe9b8']); glowDot(c, 540, 860, 1000, '#ffffff', 0.55); c.fillStyle = 'rgba(255,255,255,0.55)'; ell(c, 540, 820, 470 + 10 * k, 470 + 10 * k);
  bokeh(c, s.seed, 16, ['#ffffff', '#fff3c4', '#ff8fa3'], u);
  const a = eo(u / 0.5), close = eo((u - 0.3) / 0.6), sc = 2.25;
  chibi(c, 770 - 40 * close, 1560, sc, 'B', { t: u, expr: close > 0.8 ? 'closed' : 'smile', look: [-0.8, 0], blush: 0.5 + 0.5 * close, tilt: -0.12 * close, mouth: 'smile' });
  chibi(c, 310 + 40 * close, 1560, sc, 'G', { t: u, expr: close > 0.8 ? 'closed' : 'smile', look: [0.8, 0], blush: 0.6 + 0.4 * close, tilt: 0.12 * close, wind: 0.15, mouth: 'smile', sparkle: true });
  hearts(c, s.seed, 9, u, 540, 900, 900); specks(c, s.seed + 3, 34, u, ['#ff5c8a', '#fff7fb', '#ffd166', '#ff9f1c'], { vx: 40, vy: 110, size: 10, petal: true, add: false });
  if (s.big) { const ta = eo((u - (s.textAt ?? 0.9)) / 0.5); c.save(); c.globalAlpha = ta; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 700 ${s.size ?? 150}px Georgia, "Times New Roman", serif`; c.lineJoin = 'round'; c.lineWidth = 18; c.strokeStyle = '#fff7fb'; c.fillStyle = '#c2185b'; s.big.forEach((ln, i) => { const y = (s.textY ?? 1640) + i * (s.size ?? 150) * 1.05 + (1 - ta) * 40; c.strokeText(ln, 540, y); c.fillText(ln, 540, y); }); if (s.sub) { c.font = '600 50px "Segoe UI", sans-serif'; c.fillStyle = '#7a2a5e'; c.fillText(s.sub, 540, (s.textY ?? 1640) + s.big.length * (s.size ?? 150) * 1.05 + 10); } c.restore(); }
};
