// Shot library. Every scene is S.<name>(c, s, u, d, k): c = 2D context in 1080x1920 design space, s = the shot,
// u = seconds since the shot started (already stepped to the drawing rate), d = shot length, k = beat pulse 0..1.
import { W, H, TAU, D, clamp, lerp, sst, eo, ei, eio, rng, vn, pal, bgGrad, glowDot, figure, rimFigure, POSES, runPose, mixPose,
  waterRibbon, flameRibbon, pathPts, bolt, speedLines, streaks, specks, burst, ridge } from './lib.js';

export const S = {};
const FONT = 'Anton';

// ---- calm: a figure on a cliff under a big sky --------------------------------------------------------------------
function cloud(c, x, y, sc, seed, light, shade) {
  const r = rng(seed), bl = []; let cx = -180;
  while (cx < 180) { const rad = 40 + r() * 46; bl.push([cx, -rad * 0.55 - r() * 26, rad]); cx += rad * 0.9; }
  c.save(); c.translate(x, y); c.scale(sc, sc);
  for (const [col, dy, k] of [[shade, 0, 1], [light, -16, 0.9]]) { c.fillStyle = col; c.beginPath(); for (const [bx, by, br] of bl) { c.moveTo(bx + br * k, by + dy); c.arc(bx, by + dy, br * k, 0, TAU); } c.fill(); }
  c.fillStyle = shade; c.fillRect(-230, -4, 460, 30); c.beginPath(); c.ellipse(0, 22, 250, 22, 0, 0, TAU); c.fill();
  c.restore();
}
S.sky = (c, s, u, d) => {
  const p = pal(s), hz = 1260;
  const g = c.createLinearGradient(0, 0, 0, hz + 200); g.addColorStop(0, p.bg0); g.addColorStop(0.55, p.deep); g.addColorStop(1, p.bg1); c.fillStyle = g; c.fillRect(0, 0, W, H);
  glowDot(c, 700, hz - 40, 900, p.glow, 0.9); glowDot(c, 700, hz - 40, 300, p.white, 0.95);
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.07; c.fillStyle = p.hi;
  for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.34 + Math.sin(u * 0.3 + i) * 0.02; c.beginPath(); c.moveTo(700, hz - 40); c.lineTo(700 + Math.cos(a) * 2200, hz - 40 + Math.sin(a) * 2200); c.lineTo(700 + Math.cos(a + 0.12) * 2200, hz - 40 + Math.sin(a + 0.12) * 2200); c.fill(); }
  c.restore();
  const r = rng(s.seed + 3);
  for (let i = 0; i < 9; i++) { const y = 180 + r() * 900, sc = 0.7 + r() * 1.5, sp = 12 + 20 * sc, x = ((r() * 1500 + u * sp) % 1700) - 300; cloud(c, x, y, sc, s.seed * 13 + i, y > 700 ? p.hi : p.mid, y > 700 ? p.mid : p.deep); }
  ridge(c, hz - 30, 90, s.seed + 1, p.deep, 0.003); ridge(c, hz + 70, 70, s.seed + 2, '#3a2c55', 0.005, u * 6);
  // birds
  c.strokeStyle = p.ink; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const bx = 250 + i * 70 + u * 30, by = 520 + Math.sin(i * 2.1) * 70 - u * 10, fl = Math.sin(u * 9 + i) * 10; c.beginPath(); c.moveTo(bx - 16, by - fl); c.quadraticCurveTo(bx - 6, by - 6, bx, by); c.quadraticCurveTo(bx + 6, by - 6, bx + 16, by - fl); c.stroke(); }
  // cliff + figure from behind
  c.fillStyle = p.ink; c.beginPath(); c.moveTo(0, 1500); c.bezierCurveTo(240, 1470, 420, 1480, 560, 1530); c.bezierCurveTo(640, 1560, 660, 1640, 700, 1760); c.lineTo(760, H); c.lineTo(0, H); c.fill();
  for (let i = 0; i < 40; i++) { const gx = r() * 600, gy = 1496 + gx * 0.05 + (gx > 420 ? (gx - 420) * 0.25 : 0), gh = 20 + r() * 40, sw = Math.sin(u * 3 + i) * 8; c.beginPath(); c.moveTo(gx - 5, gy + 6); c.lineTo(gx + sw + 10, gy - gh); c.lineTo(gx + 6, gy + 6); c.fill(); }
  figure(c, 400, 1492, 0.92, 'stand', { t: u, color: p.ink, wind: 0.7 });
  specks(c, s.seed, 26, u, [p.white, p.hi], { vx: 60, vy: -30, size: 5, petal: true });
};

// ---- extreme close-up eye ---------------------------------------------------------------------------------------
export function drawEye(c, o) {
  // o: ap aperture 0..1, col {a,b,c}, pupil 0..1, glow 0..1, look [-1..1], slit, skin, shade, lash
  const ap = clamp(o.ap ?? 1, 0.02, 1), lx = (o.look ?? 0) * 60, iy = 975, ix = 540 + lx, R = 232;
  const upper = () => { c.moveTo(96, 1040); c.bezierCurveTo(250, 1010 - 290 * ap, 700, 950 - 330 * ap, 1000, 930); };
  const lower = () => { c.bezierCurveTo(820, 1010 + 190 * ap, 380, 1060 + 170 * ap, 96, 1040); };
  c.save();
  c.beginPath(); upper(); lower(); c.closePath(); c.save(); c.clip();
  const sg = c.createLinearGradient(0, 700, 0, 1250); sg.addColorStop(0, o.shade ?? '#7f8fb0'); sg.addColorStop(0.45, '#eef2f8'); sg.addColorStop(1, '#cfd6e4'); c.fillStyle = sg; c.fillRect(0, 500, W, 900);
  // iris
  const ig = c.createRadialGradient(ix, iy + 50, 20, ix, iy, R); ig.addColorStop(0, o.col.c); ig.addColorStop(0.55, o.col.b); ig.addColorStop(1, o.col.a); c.fillStyle = ig; c.beginPath(); c.arc(ix, iy, R, 0, TAU); c.fill();
  const r = rng(o.seed ?? 5); c.lineCap = 'round';
  for (let i = 0; i < 120; i++) { const a = i / 120 * TAU + r() * 0.05, r0 = R * (0.36 + r() * 0.1), r1 = R * (0.62 + r() * 0.34); c.strokeStyle = i % 3 ? o.col.c : o.col.a; c.globalAlpha = 0.25 + r() * 0.45; c.lineWidth = 2 + r() * 4; c.beginPath(); c.moveTo(ix + Math.cos(a) * r0, iy + Math.sin(a) * r0); c.lineTo(ix + Math.cos(a) * r1, iy + Math.sin(a) * r1); c.stroke(); }
  c.globalAlpha = 1; c.strokeStyle = o.col.a; c.lineWidth = 7; c.beginPath(); c.arc(ix, iy, R * 0.62, 0, TAU); c.stroke();
  if (o.mark) { c.fillStyle = '#05060c'; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + (o.spin ?? 0); c.beginPath(); c.moveTo(ix + Math.cos(a) * R * 0.86, iy + Math.sin(a) * R * 0.86); c.lineTo(ix + Math.cos(a + 0.2) * R * 0.5, iy + Math.sin(a + 0.2) * R * 0.5); c.lineTo(ix + Math.cos(a + 0.75) * R * 0.62, iy + Math.sin(a + 0.75) * R * 0.62); c.fill(); } }
  c.strokeStyle = '#05060c'; c.lineWidth = 18; c.beginPath(); c.arc(ix, iy, R - 6, 0, TAU); c.stroke();
  const pr = R * lerp(0.44, 0.2, o.pupil ?? 0); c.fillStyle = '#04050a'; c.beginPath(); if (o.slit) c.ellipse(ix, iy, pr * 0.34, pr * 1.9, 0, 0, TAU); else c.arc(ix, iy, pr, 0, TAU); c.fill();
  if (o.glow) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.glow; const gg = c.createRadialGradient(ix, iy, pr, ix, iy, R * 1.05); gg.addColorStop(0, o.col.c); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.fillRect(ix - R * 1.1, iy - R * 1.1, R * 2.2, R * 2.2); c.restore(); }
  // lid shadow over the top of the eyeball
  const lg = c.createLinearGradient(0, 960 - 300 * ap, 0, 960 - 300 * ap + 260); lg.addColorStop(0, 'rgba(8,10,28,0.85)'); lg.addColorStop(1, 'rgba(8,10,28,0)'); c.fillStyle = lg; c.fillRect(0, 500, W, 700);
  // highlights
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(ix - 86, iy - 70, 54, 40, -0.5, 0, TAU); c.fill(); c.beginPath(); c.arc(ix + 84, iy + 92, 20, 0, TAU); c.fill();
  c.restore();
  // lashes: thick upper line with a wing, thin lower line
  const lash = o.lash ?? '#0b0812';
  c.fillStyle = lash; c.beginPath(); upper(); c.lineTo(1062, 884); c.bezierCurveTo(960, 880, 720, 905 - 330 * ap - 40, 520, 940 - 300 * ap - 34); c.bezierCurveTo(330, 975 - 280 * ap - 20, 180, 1000, 96, 1040); c.fill();
  for (let i = 0; i < 4; i++) { const bx = 880 + i * 38, by = 912 - i * 7 + (1 - ap) * 20; c.beginPath(); c.moveTo(bx - 20, by + 12); c.lineTo(bx + 62, by - 56 + i * 8); c.lineTo(bx + 18, by + 14); c.fill(); }
  c.strokeStyle = lash; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(1000, 930); c.bezierCurveTo(820, 1010 + 190 * ap, 520, 1050 + 180 * ap, 330, 1052 + 100 * ap); c.stroke();
  // crease
  c.strokeStyle = o.crease ?? 'rgba(60,30,40,0.55)'; c.lineWidth = 7; c.beginPath(); c.moveTo(210, 930 - 150 * ap); c.bezierCurveTo(400, 800 - 200 * ap, 760, 760 - 200 * ap, 990, 850 - 60 * ap); c.stroke();
  c.restore();
}
const EYES = {
  moon: { a: '#0b2f7a', b: '#1f8fff', c: '#9fe8ff' }, ember: { a: '#7a1500', b: '#ff5a0a', c: '#ffd866' }, blood: { a: '#4a0010', b: '#e0102e', c: '#ff9aa6' },
  storm: { a: '#2a1480', b: '#8a63ff', c: '#e2d6ff' }, dawn: { a: '#7a3a12', b: '#e08a2a', c: '#ffe2a0' }, jade: { a: '#03402e', b: '#12c48c', c: '#b6ffe4' },
};
S.eye = (c, s, u, d, k) => {
  const p = pal(s), col = EYES[s.eyes ?? s.pal] ?? EYES.moon, skin = s.skin ?? '#f1c7a6', shade = s.skinShade ?? '#b9826b';
  c.fillStyle = skin; c.fillRect(0, 0, W, H);
  // cel shadow under the brow and down the nose side
  c.fillStyle = shade; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, 560); c.bezierCurveTo(800, 700, 420, 720, 0, 900); c.fill();
  const ap = s.open === 'opens' ? eo((u - d * 0.25) / 0.16) : s.open === 'closes' ? 1 - ei(u / d) : s.open === 'narrow' ? 0.5 : 1;
  const wide = s.wide ? 1 + 0.12 * eo(u / 0.12) : 1;
  c.save(); if (s.flip) { c.translate(W, 0); c.scale(-1, 1); }
  c.translate(540, 975); c.scale(wide, wide * (s.angry ? 0.92 : 1)); c.translate(-540, -975);
  drawEye(c, { ap, col, pupil: clamp((s.shrink ? eo(u / 0.2) : 0) + k * 0.5), glow: (s.glow ?? 0) * (0.6 + 0.4 * k) + (s.ignite ? eo((u - d * 0.4) / 0.2) : 0), look: s.look ?? 0, slit: s.slit, mark: s.mark, spin: u * 2.4, seed: s.seed, shade: '#7f8fb0' });
  // brow
  c.fillStyle = s.hair ?? '#141019'; c.beginPath(); const by = s.angry ? 60 : 0;
  c.moveTo(130, 640 + by * 1.6); c.bezierCurveTo(360, 500 + by, 760, 470, 1050, 560 - by); c.bezierCurveTo(800, 540, 400, 590 + by, 150, 700 + by * 1.6); c.fill();
  c.restore();
  // hair locks falling across
  const hr = rng(s.seed + 11), hc = s.hair ?? '#141019';
  for (let i = 0; i < 6; i++) {
    const x = -60 + i * 215 + hr() * 60, w = 120 + hr() * 110, ln = 420 + hr() * 420 + (i === 1 || i === 4 ? 420 : 0), sw = Math.sin(u * 2.4 + i * 1.3) * 16 + vn(u * 1.5 + i, 4) * 10;
    c.fillStyle = hc; c.beginPath(); c.moveTo(x - 20, -10); c.bezierCurveTo(x - 30, ln * 0.5, x + w * 0.2 + sw, ln * 0.8, x + w * 0.45 + sw * 2, ln); c.bezierCurveTo(x + w * 0.7 + sw, ln * 0.7, x + w * 0.95, ln * 0.4, x + w + 20, -10); c.fill();
    c.strokeStyle = p.hi; c.globalAlpha = 0.5; c.lineWidth = 6; c.beginPath(); c.moveTo(x + w * 0.62, 30); c.bezierCurveTo(x + w * 0.66, ln * 0.4, x + w * 0.6 + sw, ln * 0.65, x + w * 0.5 + sw * 1.6, ln * 0.9); c.stroke(); c.globalAlpha = 1;
  }
  // night tint so skin sits in the palette
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = s.tint ?? 0.42; const tg = c.createLinearGradient(0, 0, W, H); tg.addColorStop(0, p.bg1); tg.addColorStop(1, p.mid); c.fillStyle = tg; c.fillRect(0, 0, W, H); c.restore();
  if (s.glow || s.ignite) glowDot(c, 540 + (s.flip ? -1 : 1) * (s.look ?? 0) * 60, 975, 620, p.glow, 0.35 * (s.ignite ? eo((u - d * 0.4) / 0.2) : s.glow) * (0.7 + 0.3 * k));
};

// ---- face in shadow, one eye lit -----------------------------------------------------------------------------------
S.face = (c, s, u, d, k) => {
  const p = pal(s), col = EYES[s.eyes ?? s.pal] ?? EYES.moon, skin = s.skin ?? '#f1c7a6', shade = s.skinShade ?? '#a8705e', hc = s.hair ?? '#15111c', r = rng(s.seed + 2);
  bgGrad(c, p); c.save(); c.globalAlpha = 0.5; speedLines(c, 540, 900, s.seed + Math.floor(u * 12), p.mid, 40, 620); c.restore();
  const bob = Math.sin(u * 2) * 6; c.save(); c.translate(0, bob + (s.down ? 60 : 0));
  // neck, collar
  c.fillStyle = shade; c.fillRect(400, 1250, 280, 380);
  c.fillStyle = p.ink; c.beginPath(); c.moveTo(-40, H); c.lineTo(60, 1560); c.lineTo(400, 1420); c.lineTo(540, 1640); c.lineTo(680, 1420); c.lineTo(1020, 1560); c.lineTo(1120, H); c.fill();
  c.strokeStyle = p.mid; c.lineWidth = 16; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(400, 1420); c.lineTo(540, 1640); c.lineTo(680, 1420); c.stroke();
  // face
  const facePath = () => { c.beginPath(); c.moveTo(232, 620); c.bezierCurveTo(215, 900, 250, 1100, 380, 1250); c.bezierCurveTo(450, 1330, 500, 1362, 540, 1362); c.bezierCurveTo(580, 1362, 630, 1330, 700, 1250); c.bezierCurveTo(830, 1100, 865, 900, 848, 620); c.closePath(); };
  facePath(); c.fillStyle = skin; c.fill(); c.save(); c.clip();
  // shadow over the eyes with a jagged hair-shadow edge, plus side shadow
  c.fillStyle = shade; c.beginPath(); c.moveTo(200, 560);
  const ey = s.down ? 1085 : 1040; for (let i = 0; i <= 10; i++) c.lineTo(200 + i * 68, ey + (i % 2 ? 52 : 0) + r() * 26);
  c.lineTo(900, 560); c.fill();
  c.beginPath(); c.moveTo(200, 700); c.bezierCurveTo(330, 1000, 340, 1180, 470, 1370); c.lineTo(200, 1400); c.fill();
  c.globalCompositeOperation = 'multiply'; c.fillStyle = p.bg1; c.globalAlpha = 0.5; c.fillRect(0, 500, W, ey - 470); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  // eyes: small almond shapes; the lit one glows
  const eye = (ex, lit) => {
    c.save(); c.translate(ex, 930); if (ex < 540) c.scale(-1, 1); c.rotate(-0.1);
    c.fillStyle = lit ? '#f4f6fb' : '#59607a'; c.beginPath(); c.moveTo(-98, 14); c.bezierCurveTo(-50, -46, 50, -52, 104, -16); c.bezierCurveTo(60, 34, -40, 40, -98, 14); c.fill(); c.save(); c.clip();
    const ig = c.createRadialGradient(4, 4, 4, 4, 0, 46); ig.addColorStop(0, col.c); ig.addColorStop(0.6, col.b); ig.addColorStop(1, col.a); c.fillStyle = lit ? ig : col.a; c.beginPath(); c.arc(4, -2, 44, 0, TAU); c.fill();
    c.fillStyle = '#05060c'; c.beginPath(); c.arc(4, -2, lit ? 13 : 18, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-12, -18, 9, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#0b0812'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(-104, 18); c.bezierCurveTo(-50, -50, 50, -58, 122, -30); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.moveTo(96, -12); c.bezierCurveTo(60, 36, -30, 42, -70, 30); c.stroke();
    c.fillStyle = hc; c.beginPath(); c.moveTo(-130, -70); c.lineTo(130, -112); c.lineTo(134, -86); c.lineTo(-118, -40); c.fill();
    c.restore();
    if (lit) glowDot(c, ex, 930, 240, col.b, 0.75 * (0.6 + 0.4 * k));
  };
  eye(376, s.lit === 'both'); eye(704, true);
  // nose and mouth
  c.fillStyle = shade; c.beginPath(); c.moveTo(540, 1010); c.lineTo(566, 1120); c.lineTo(528, 1128); c.fill();
  c.strokeStyle = '#3a1a1c'; c.lineWidth = 8; c.lineCap = 'round';
  if (s.mouth === 'teeth') { c.fillStyle = '#f6f6f6'; c.beginPath(); c.moveTo(430, 1220); c.quadraticCurveTo(540, 1196, 650, 1220); c.quadraticCurveTo(540, 1290, 430, 1220); c.fill(); c.stroke(); c.lineWidth = 4; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(430 + i * 37, 1208); c.lineTo(430 + i * 37, 1262); c.stroke(); } c.beginPath(); c.moveTo(440, 1232); c.lineTo(640, 1232); c.stroke(); }
  else if (s.mouth === 'smirk') { c.beginPath(); c.moveTo(450, 1236); c.quadraticCurveTo(560, 1262, 660, 1196); c.stroke(); }
  else { c.beginPath(); c.moveTo(476, 1232); c.quadraticCurveTo(540, 1222, 604, 1232); c.stroke(); }
  if (s.scar) { c.strokeStyle = p.acc; c.lineWidth = 9; c.beginPath(); c.moveTo(740, 1010); c.lineTo(700, 1190); c.stroke(); }
  c.restore();
  // rim light down the right cheek
  c.save(); facePath(); c.clip(); c.strokeStyle = p.hi; c.lineWidth = 26; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(858, 600); c.bezierCurveTo(872, 900, 838, 1100, 708, 1252); c.stroke(); c.restore();
  // hair: back mass, crown spikes, bangs
  c.fillStyle = hc; c.beginPath(); c.ellipse(540, 600, 400, 330, 0, 0, TAU); c.fill();
  for (let i = 0; i < 13; i++) { const a = (-170 + i * 13.5 + r() * 6) * D, ln = 150 + r() * 190, sw = vn(u * 2 + i, 6) * 0.06; c.beginPath(); c.moveTo(540 + Math.cos(a - 0.16) * 360, 610 + Math.sin(a - 0.16) * 300); c.lineTo(540 + Math.cos(a + sw) * (380 + ln), 610 + Math.sin(a + sw) * (310 + ln)); c.lineTo(540 + Math.cos(a + 0.16) * 360, 610 + Math.sin(a + 0.16) * 300); c.fill(); }
  const bangs = [[150, 250, 1010], [250, 410, 1090], [380, 520, 960], [500, 600, 1120], [590, 700, 900], [690, 840, 860], [800, 940, 1040]];
  bangs.forEach(([x0, x1, y], i) => { const sw = Math.sin(u * 2.6 + i) * 10, tipx = (x0 + x1) / 2 + (i < 4 ? -30 : 40) + sw; c.fillStyle = hc; c.beginPath(); c.moveTo(x0 - 30, 520); c.bezierCurveTo(x0 - 10, y - 260, tipx - 30, y - 80, tipx, y); c.bezierCurveTo(tipx + 30, y - 120, x1 + 10, y - 280, x1 + 30, 520); c.fill(); });
  c.restore();
  specks(c, s.seed, 30, u, [p.hi, p.acc], { vx: 20, vy: -140, size: 5 });
};

// ---- blade drawn from the scabbard ----------------------------------------------------------------------------------
S.blade = (c, s, u, d, k) => {
  const p = pal(s); bgGrad(c, p);
  c.save(); c.translate(540, 960); c.rotate(-0.62); const out = eio(u / (d * 0.8)) * 760;
  // scabbard
  c.fillStyle = '#0a0a12'; c.fillRect(-1500, -78, 1140, 156); c.fillStyle = p.mid; c.fillRect(-420, -84, 60, 168);
  c.save(); c.translate(out - 900, 0);
  // blade
  const bg = c.createLinearGradient(0, -62, 0, 62); bg.addColorStop(0, '#39425a'); bg.addColorStop(0.42, '#8f9bb8'); bg.addColorStop(0.5, '#e9f1ff'); bg.addColorStop(1, '#ffffff'); c.fillStyle = bg;
  c.beginPath(); c.moveTo(540, -62); c.lineTo(1900, -62); c.lineTo(2080, 62); c.lineTo(540, 62); c.fill();
  c.strokeStyle = '#5d6a88'; c.lineWidth = 5; c.beginPath(); for (let x = 540; x < 2040; x += 16) { const y = 8 + Math.sin(x * 0.045) * 9 + Math.sin(x * 0.11) * 4; x === 540 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  c.fillStyle = '#20263a'; c.fillRect(540, -62, 1380, 16);
  // travelling gleam
  const gx = 540 + ((u * 1.5) % 1.4) * 1500; c.save(); c.globalCompositeOperation = 'lighter'; const gg = c.createLinearGradient(gx - 160, 0, gx + 160, 0); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(0.5, p.hi); gg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gg; c.beginPath(); c.moveTo(gx - 200, -62); c.lineTo(gx + 120, -62); c.lineTo(gx + 200, 62); c.lineTo(gx - 120, 62); c.fill(); c.restore();
  // guard + wrapped handle
  c.fillStyle = p.hi; c.fillRect(486, -120, 54, 240); c.fillStyle = '#0c0c14'; c.fillRect(-200, -58, 686, 116);
  c.fillStyle = p.mid; for (let x = -180; x < 470; x += 92) { c.beginPath(); c.moveTo(x, -58); c.lineTo(x + 46, 0); c.lineTo(x, 58); c.lineTo(x + 30, 58); c.lineTo(x + 76, 0); c.lineTo(x + 30, -58); c.fill(); }
  c.restore();
  // sparks at the mouth of the scabbard
  const r = rng(s.seed + Math.floor(u * 12)); c.globalCompositeOperation = 'lighter'; c.strokeStyle = p.white; c.lineCap = 'round';
  for (let i = 0; i < 22; i++) { const a = (r() - 0.5) * 2.6, l0 = 20 + r() * 120, l1 = l0 + 30 + r() * 180; c.lineWidth = 2 + r() * 5; c.globalAlpha = 0.4 + r() * 0.6; c.beginPath(); c.moveTo(-360 + Math.cos(a) * l0, Math.sin(a) * l0); c.lineTo(-360 + Math.cos(a) * l1, Math.sin(a) * l1); c.stroke(); }
  c.restore();
  glowDot(c, 540 - 290, 960 + 210, 500, p.glow, 0.5 + 0.4 * k);
  streaks(c, -0.62, s.seed + 4, p.hi, 14, 0.35);
};

// ---- silhouette against the moon -----------------------------------------------------------------------------------
S.moon = (c, s, u, d, k) => {
  const p = pal(s), r = rng(s.seed), mx = 540, my = 700, R = s.big ? 470 : 380;
  bgGrad(c, p, 0, 1500);
  for (let i = 0; i < 140; i++) { const x = r() * W, y = r() * 1300, tw = 0.4 + 0.6 * Math.abs(Math.sin(u * 2 + i)); c.fillStyle = p.white; c.globalAlpha = tw * (0.3 + r() * 0.7); c.fillRect(x, y, 2 + r() * 3, 2 + r() * 3); } c.globalAlpha = 1;
  glowDot(c, mx, my, R * 2.3, p.glow, 0.8);
  const mg = c.createRadialGradient(mx - R * 0.3, my - R * 0.3, R * 0.1, mx, my, R); mg.addColorStop(0, p.white); mg.addColorStop(0.7, p.hi); mg.addColorStop(1, p.glow); c.fillStyle = mg; c.beginPath(); c.arc(mx, my, R, 0, TAU); c.fill();
  c.save(); c.clip(); c.fillStyle = p.glow; c.globalAlpha = 0.28; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(mx + (r() - 0.5) * R * 1.5, my + (r() - 0.5) * R * 1.5, 30 + r() * 90, 24 + r() * 70, r() * 3, 0, TAU); c.fill(); } c.restore();
  // drifting cloud bands
  c.fillStyle = p.bg0; for (let i = 0; i < 5; i++) { const y = my - 260 + i * 150 + r() * 60, x = ((r() * 1600 + u * (30 + i * 14)) % 2000) - 500; c.globalAlpha = 0.6; c.beginPath(); c.ellipse(x, y, 420 + r() * 200, 26 + r() * 22, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  ridge(c, 1330, 90, s.seed + 5, p.deep, 0.003);
  // hill + grass
  c.fillStyle = p.ink; c.beginPath(); c.moveTo(0, 1560); c.bezierCurveTo(260, 1380, 420, 1300, 560, 1296); c.bezierCurveTo(760, 1300, 900, 1440, W, 1520); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  for (let i = 0; i < 70; i++) { const gx = r() * W, t0 = gx / W, gy = 1296 + Math.pow(Math.abs(gx - 560) / 560, 1.7) * 250, gh = 24 + r() * 50, sw = Math.sin(u * 3 + i) * 10; c.beginPath(); c.moveTo(gx - 6, gy + 10); c.lineTo(gx + sw + 12, gy - gh); c.lineTo(gx + 7, gy + 10); c.fill(); }
  if (s.duel) { figure(c, 330, 1340, 0.8, 'ready', { t: u, color: p.ink, facing: 1 }); figure(c, 780, 1350, 0.8, 'guard', { t: u + 3, color: p.ink, facing: -1, wind: -1 }); }
  else figure(c, 560, 1298, s.big ? 1.25 : 1.0, s.pose ?? 'stand', { t: u, color: p.ink, facing: s.facing ?? 1 });
  specks(c, s.seed, 40, u, [p.white, p.acc], { vx: 90, vy: -40, size: 6, petal: true, add: false });
};

// ---- sword slashes --------------------------------------------------------------------------------------------------
function slashArc(c, ang, pr, th, p, cy = 960, bend = 0.22) {
  c.save(); c.translate(540, cy); c.rotate(ang); const L = 2400, x0 = -L / 2, x1 = x0 + L * pr, B = L * bend;
  for (const [k, col, a, blur] of [[2.2, p.glow, 0.5, 40], [1.2, p.hi, 1, 16], [0.6, '#fff', 1, 0]]) {
    c.globalAlpha = a; c.fillStyle = col; c.shadowColor = p.glow; c.shadowBlur = blur; c.beginPath(); c.moveTo(x0, 0);
    c.quadraticCurveTo((x0 + x1) / 2, -B - th * k, x1, 0); c.quadraticCurveTo((x0 + x1) / 2, -B + th * k * 0.5, x0, 0); c.fill();
  }
  c.restore();
}
S.slash = (c, s, u, d, k) => {
  const p = pal(s), n = s.n ?? 1, r = rng(s.seed);
  const g = c.createRadialGradient(540, 960, 60, 540, 960, 1200); g.addColorStop(0, p.bg1); g.addColorStop(1, p.bg0); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = 0.35; speedLines(c, 540, 960, s.seed + Math.floor(u * 12), p.mid, 60, 560); c.restore();
  if (s.fig !== false) { const fy = 1500, pose = mixPose(POSES.high, POSES.swing, eo(u / 0.14)); rimFigure(c, 420, fy, 1.25, pose, { t: u, color: p.ink, rim: p.hi, sword: p.white, swordGlow: p.glow }); }
  for (let i = 0; i < n; i++) {
    const ang = (s.angle ?? -0.5) + (i ? (r() - 0.5) * 2.4 : 0), t0 = i * (s.gap ?? 0.07), uu = u - t0; if (uu < 0) continue;
    const pr = eo(uu / 0.1), th = lerp(150, 10, sst(0.08, 0.5, uu)) * (i ? 0.8 : 1), cy = 900 + (i ? (r() - 0.5) * 700 : 0);
    slashArc(c, ang, pr, th, p, cy, i % 2 ? -0.16 : 0.2);
    // sparks thrown off the cut
    c.save(); c.translate(540, cy); c.rotate(ang); c.globalCompositeOperation = 'lighter'; c.fillStyle = p.white;
    for (let j = 0; j < 26; j++) { const x = (r() - 0.5) * 1700, vy = (r() - 0.5) * 900, sz = 4 + r() * 12, yy = vy * uu * 2.2 - 200 * (1 - Math.abs(x) / 900); c.globalAlpha = clamp(1 - uu * 2.2); c.beginPath(); c.moveTo(x, yy - sz); c.lineTo(x + sz * 2.4, yy); c.lineTo(x, yy + sz); c.lineTo(x - sz * 2.4, yy); c.fill(); }
    c.restore();
  }
};

// ---- elemental ribbons: water and flame ----------------------------------------------------------------------------------
function ribbonScene(c, s, u, d, k, kind) {
  const p = pal(s), shape = s.shape ?? 'spiral', o = { cx: 540, cy: s.cy ?? 980, a0: (s.a0 ?? -1.2) + (shape === 'ring' ? u * 5 : u * 0.5), turns: s.turns, r0: s.r0, r1: s.r1 };
  const g = c.createRadialGradient(540, o.cy, 80, 540, o.cy, 1300); g.addColorStop(0, p.bg1); g.addColorStop(1, p.bg0); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = 0.22; speedLines(c, 540, o.cy, s.seed + Math.floor(u * 12), p.mid, 44, 700); c.restore();
  const head = shape === 'ring' ? 1 : clamp(0.34 + eo(u / Math.max(d, 0.6)) * 0.72), tail = shape === 'ring' ? 0.1 : Math.max(0, head - (s.len ?? 0.8));
  const draw = kind === 'water' ? waterRibbon : flameRibbon, w0 = (s.w ?? 92) * (1 + 0.12 * k);
  const pts = pathPts(shape, o, tail, head, 90), cut = Math.floor(pts.length * (s.behind ?? 0.45));
  // the part of the ribbon behind the figure, the figure, then the part in front
  if (s.fig !== false && shape !== 'rise' && shape !== 'wave') {
    draw(c, pts.slice(0, cut + 2), w0 * 0.8, p, u, s.seed);
    const pose = s.pose ?? (kind === 'water' ? 'swing' : 'high'), fy = o.cy + 250;
    rimFigure(c, 540 - 30, fy, s.figScale ?? 1.15, pose, { t: u, color: p.ink, rim: p.hi, sword: p.white, swordGlow: p.glow, facing: s.facing ?? 1 });
    draw(c, pts.slice(cut), w0, p, u, s.seed + 1);
  } else {
    draw(c, pts, w0, p, u, s.seed);
    if (s.second) draw(c, pathPts(shape, { ...o, a0: o.a0 + Math.PI, cx: o.cx }, tail, head, 90), w0 * 0.7, p, u + 1, s.seed + 5);
  }
  glowDot(c, 540, o.cy, 900, p.glow, 0.18 + 0.2 * k);
}
S.water = (c, s, u, d, k) => ribbonScene(c, { pal: 'moon', ...s }, u, d, k, 'water');
S.flame = (c, s, u, d, k) => ribbonScene(c, { pal: 'ember', ...s }, u, d, k, 'flame');

// ---- lightning --------------------------------------------------------------------------------------------------------
S.lightning = (c, s, u, d, k) => {
  const p = pal(s), fr = Math.floor(u * 12), r = rng(s.seed + fr), lit = true;
  bgGrad(c, lit ? { bg0: p.bg1, bg1: p.mid } : p);
  c.fillStyle = p.bg0; for (let i = 0; i < 8; i++) { c.globalAlpha = 0.75; c.beginPath(); c.ellipse(i * 160 - 40 + Math.sin(u + i) * 20, 120 + (i % 3) * 90, 260, 130, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
  const fx = 540, fy = 1480;
  if (lit) { bolt(c, 300 + r() * 500, -20, fx + (r() - 0.5) * 80, fy - 420, s.seed * 31 + fr, p, 1.3); if (r() < 0.7) bolt(c, r() * W, -20, r() * W, 900 + r() * 500, s.seed * 17 + fr, p, 0.8); }
  ridge(c, 1500, 40, s.seed + 2, p.ink, 0.006);
  // cracks of light on the ground
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = p.hi; c.lineWidth = 6; for (let i = 0; i < 7; i++) { const a = -0.3 - i * 0.42, ln = 200 + r() * 320; c.globalAlpha = 0.6; c.beginPath(); c.moveTo(fx, fy + 20); c.lineTo(fx + Math.cos(a) * ln * 0.5, fy + 20 + Math.abs(Math.sin(a)) * 30 + r() * 30); c.lineTo(fx + Math.cos(a) * ln, fy + 60 + r() * 60); c.stroke(); } c.restore();
  glowDot(c, fx, fy - 260, 620, p.glow, lit ? 0.9 : 0.4);
  const f = rimFigure(c, fx, fy, 1.3, s.pose ?? 'ready', { t: u, color: p.ink, rim: lit ? '#fff' : p.hi, rimBlur: 40, facing: s.facing ?? 1 });
  // arcs crawling around the body
  for (let i = 0; i < 5; i++) { const a = r() * TAU, a2 = a + 0.8 + r(), r0 = 150 + r() * 120; bolt(c, fx + Math.cos(a) * r0, fy - 280 + Math.sin(a) * r0 * 1.2, fx + Math.cos(a2) * r0, fy - 280 + Math.sin(a2) * r0 * 1.2, s.seed + fr * 5 + i, p, 0.35, 2); }
  if (fr === 0) { c.fillStyle = '#fff'; c.globalAlpha = 0.15; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
};

// ---- running through a forest ---------------------------------------------------------------------------------------------
S.run = (c, s, u, d, k) => {
  const p = pal(s), dirX = s.facing ?? 1; bgGrad(c, { bg0: p.bg1, bg1: p.mid });
  c.save(); if (dirX < 0) { c.translate(W, 0); c.scale(-1, 1); }
  glowDot(c, 880, 620, 1000, p.hi, 0.7);
  // light shafts
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = p.hi; for (let i = 0; i < 7; i++) { const x = ((i * 260 - u * 300) % 1800 + 1800) % 1800 - 300; c.globalAlpha = 0.1; c.beginPath(); c.moveTo(x + 420, 0); c.lineTo(x + 540, 0); c.lineTo(x + 120, H); c.lineTo(x - 60, H); c.fill(); } c.restore();
  const layer = (speed, col, wMin, wMax, n, seed, smear) => { const r = rng(seed); for (let i = 0; i < n; i++) { const span = 2600, x = ((r() * span - u * speed) % span + span) % span - 400, w = wMin + r() * (wMax - wMin); c.fillStyle = col; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w + smear + w * 0.2, 1620); c.lineTo(x - w * 0.2, 1620); c.fill(); } };
  layer(700, p.deep, 30, 70, 8, s.seed + 1, 30); layer(1500, p.bg0, 60, 120, 5, s.seed + 2, 70);
  c.fillStyle = p.ink; c.fillRect(0, 0, W, 170); for (let i = 0; i < 12; i++) { const x = ((i * 190 - u * 1500) % 2200 + 2200) % 2200 - 300; c.beginPath(); c.ellipse(x, 170, 220, 110, 0, 0, TAU); c.fill(); }
  c.fillStyle = p.ink; c.fillRect(0, 1560, W, 400); ridge(c, 1560, 16, s.seed, p.ink, 0.02, u * 1500);
  // sword light trail behind the runner
  const rx = 560, ry = 1566, bob = Math.abs(Math.sin(u * 14)) * 22;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [th, col, a] of [[70, p.glow, 0.5], [38, p.hi, 0.9], [14, '#fff', 1]]) { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.moveTo(rx - 40, ry - 250 - bob); c.quadraticCurveTo(rx - 500, ry - 250 - th - bob * 0.5, -200, ry - 180); c.quadraticCurveTo(rx - 500, ry - 250 + th, rx - 40, ry - 250 - bob); c.fill(); }
  c.restore();
  rimFigure(c, rx, ry - bob, 1.35, runPose(u * 14), { t: u, color: p.ink, rim: p.hi, wind: 1.6, sword: p.white, swordGlow: p.glow });
  // dust and near-camera streaks
  const r = rng(s.seed + 9); c.fillStyle = p.deep; for (let i = 0; i < 9; i++) { const age = (u * 2.2 + r()) % 1; c.globalAlpha = (1 - age) * 0.7; c.beginPath(); c.arc(rx - 60 - age * 520, ry - 10 - age * 60, 20 + age * 60, 0, TAU); c.fill(); } c.globalAlpha = 1;
  streaks(c, Math.PI, s.seed + Math.floor(u * 12), p.white, 22, 0.5);
  c.restore();
};

// ---- two blades meet ------------------------------------------------------------------------------------------------------
S.clash = (c, s, u, d, k) => {
  const p = pal(s), cx = 540, cy = 930, pr = eo(u / 0.12), fr = Math.floor(u * 12);
  const g = c.createRadialGradient(cx, cy, 30, cx, cy, 1300); g.addColorStop(0, p.mid); g.addColorStop(0.35, p.bg1); g.addColorStop(1, p.bg0); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = 0.6; speedLines(c, cx, cy, s.seed + fr, p.hi, 70, 380); c.restore();
  c.fillStyle = p.ink; c.fillRect(0, 1560, W, 400);
  const sep = lerp(520, 235, pr) + Math.sin(u * 40) * 4 * (1 - sst(0.2, 0.6, u));
  rimFigure(c, cx - sep, 1570, 1.2, mixPose(POSES.high, POSES.swing, pr), { t: u, color: p.ink, rim: p.hi, sword: p.white, swordGlow: p.glow, facing: 1 });
  rimFigure(c, cx + sep, 1570, 1.2, mixPose(POSES.high, POSES.swing, pr), { t: u + 2, color: p.ink, rim: p.acc, sword: p.white, swordGlow: p.acc, facing: -1 });
  if (u > 0.08) {
    const a = clamp(1.3 - (u - 0.08) * 1.6, 0.35, 1);
    c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = '#fff'; burst(c, cx, cy, 60 + k * 30, 420 + 260 * eo((u - 0.08) / 0.25), 11, s.seed + fr, 0.6); c.fill();
    c.strokeStyle = p.hi; c.lineWidth = lerp(40, 4, sst(0.08, 0.7, u)); c.globalAlpha = clamp(1 - (u - 0.08) * 1.5); c.beginPath(); c.arc(cx, cy, 80 + eo((u - 0.08) / 0.6) * 900, 0, TAU); c.stroke(); c.restore();
    glowDot(c, cx, cy, 700, p.white, 0.8 * a);
    const r = rng(s.seed + 3); c.fillStyle = p.white; c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) { const an = r() * TAU, sp = 300 + r() * 1400, dd = (u - 0.08) * sp, sz = 3 + r() * 8; c.globalAlpha = clamp(1 - (u - 0.08) * 1.4); c.beginPath(); c.arc(cx + Math.cos(an) * dd, cy + Math.sin(an) * dd + (u - 0.08) ** 2 * 500, sz, 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  }
};

// ---- impact frame: hard black and white with one accent ---------------------------------------------------------------------
S.impact = (c, s, u, d, k) => {
  const p = pal(s), fr = Math.floor(u * 15), inv = s.inv ?? false, A = inv ? '#000' : '#fff', B = inv ? '#fff' : '#000', cx = s.cx ?? 540, cy = s.cy ?? 900;
  c.fillStyle = A; c.fillRect(0, 0, W, H);
  c.fillStyle = B; burst(c, cx, cy, 360 + (fr % 3) * 30, 1700, 26, s.seed + fr, 0.5); c.fill('evenodd');
  c.fillStyle = A; burst(c, cx, cy, 250, 520, 15, s.seed + fr + 3, 0.4); c.fill();
  c.fillStyle = p.acc; burst(c, cx + 40, cy - 30, 40, 250, 9, s.seed + 5 + fr, 0.7); c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1;
  if (s.fig !== false) figure(c, cx - 40, cy + 330 + (s.pose === 'leap' ? -60 : 0), 1.25, s.pose ?? 'swing', { t: u, color: B, sword: B, facing: s.facing ?? 1 });
  c.fillStyle = B; const r = rng(s.seed + fr); for (let i = 0; i < 22; i++) { c.beginPath(); c.ellipse(r() * W, r() * H, 6 + r() * 40, 3 + r() * 10, r() * 3, 0, TAU); c.fill(); }
};

// ---- title card ------------------------------------------------------------------------------------------------------------
S.title = (c, s, u, d, k) => {
  const p = pal(s); bgGrad(c, p); glowDot(c, 540, 960, 900, p.glow, 0.25 + 0.15 * k);
  specks(c, s.seed, 60, u, [p.hi, p.acc, p.white], { vx: 20, vy: -120, size: 5 });
  const lines = s.big ?? ['DRAWN', 'IN CODE'], fs = s.size ?? 230, y0 = 960 - (lines.length - 1) * fs * 0.5;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((ln, i) => {
    const a = eo((u - i * 0.12) / 0.3), y = y0 + i * fs * 1.02; let f = fs; c.font = `${f}px ${FONT}`; const tw = c.measureText(ln).width; if (tw > 960) { f *= 960 / tw; c.font = `${f}px ${FONT}`; }
    c.save(); c.globalAlpha = a; c.translate(540, y + (1 - a) * 60); c.scale(1 + (1 - a) * 0.5, 1);
    c.shadowColor = p.glow; c.shadowBlur = 50; c.fillStyle = i % 2 ? p.hi : p.white; c.fillText(ln, 0, 0); c.restore();
  });
  const a2 = eo((u - 0.5) / 0.4); c.globalAlpha = a2; c.fillStyle = p.hi; c.fillRect(540 - 260 * a2, y0 + lines.length * fs * 1.02 - fs * 0.42, 520 * a2, 6);
  if (s.sub) { c.font = `600 54px "Segoe UI", sans-serif`; c.fillStyle = p.white; c.fillText(s.sub, 540, y0 + lines.length * fs * 1.02 - fs * 0.42 + 80); }
  c.globalAlpha = 1;
};
S.black = (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); };
