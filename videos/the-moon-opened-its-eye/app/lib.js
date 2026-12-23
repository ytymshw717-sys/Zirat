// Shared helpers for the code-drawn AMV engine: maths, seeded noise, palettes, the silhouette figure rig,
// ribbons (water / flame), bolts, speed lines and particles. Design space is 1080x1920, y down.
export const W = 1080, H = 1920, TAU = Math.PI * 2, D = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const eo = t => 1 - Math.pow(1 - clamp(t), 3);
export const ei = t => Math.pow(clamp(t), 3);
export const eio = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export function rng(seed) { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h1 = (i, seed) => { let x = Math.imul((i | 0) ^ (seed * 374761393), 668265263); x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
// smooth 1D value noise in -1..1
export const vn = (x, seed = 1) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(h1(i, seed), h1(i + 1, seed), u) * 2 - 1; };

// Palettes: bg0 top, bg1 bottom/horizon, mid body colour, hi light colour, glow, white, ink, acc accent.
export const PAL = {
  moon:  { bg0: '#030614', bg1: '#0e2a5c', mid: '#1b5fc4', hi: '#7fd4ff', glow: '#2f9bff', white: '#eaf8ff', ink: '#02040c', acc: '#ff3b5c', deep: '#06204a' },
  ember: { bg0: '#0b0302', bg1: '#4a1206', mid: '#ff5a0a', hi: '#ffc533', glow: '#ff7a18', white: '#fff4d0', ink: '#070201', acc: '#ffe9a8', deep: '#a31a06' },
  blood: { bg0: '#060102', bg1: '#33040b', mid: '#b3122a', hi: '#ff5a6e', glow: '#ff1f3d', white: '#ffecee', ink: '#040001', acc: '#ffffff', deep: '#5c0612' },
  storm: { bg0: '#04030e', bg1: '#20145a', mid: '#6a4cf0', hi: '#cdbdff', glow: '#8f6bff', white: '#f5f1ff', ink: '#020108', acc: '#ffe66d', deep: '#2a1a80' },
  dawn:  { bg0: '#27356f', bg1: '#f6a37c', mid: '#ffcfa4', hi: '#fff0cf', glow: '#ffb070', white: '#fffaf0', ink: '#0c0a1a', acc: '#ff6b6b', deep: '#7a5a9a' },
  jade:  { bg0: '#01100c', bg1: '#064a3a', mid: '#12b886', hi: '#8dffd6', glow: '#2fffb0', white: '#eafff7', ink: '#010806', acc: '#ffe66d', deep: '#04382c' },
};
export const pal = s => (typeof s.pal === 'object' ? s.pal : PAL[s.pal]) ?? PAL.moon;

export function bgGrad(c, p, y0 = 0, y1 = H) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, p.bg0); g.addColorStop(1, p.bg1); c.fillStyle = g; c.fillRect(0, 0, W, H); }
export function glowDot(c, x, y, r, col, a = 1) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }

// ---------------------------------------------------------------------------------------------------------------
// Silhouette figure. (x,y) is the ground point under the hips, height about 400 units at sc=1, facing +x.
// Limb angles are degrees from straight down, positive towards the facing side. knee/elbow are bends.
export const POSES = {
  stand: { lean: 2, legF: [7, 4], legB: [-9, 3], armF: [8, 14], armB: [-10, 10], cloak: [18, 190], sword: { sheath: 1 } },
  ready: { lean: 14, legF: [34, 46], legB: [-38, 14], armF: [38, 70], armB: [-20, 60], cloak: [40, 200], sword: { sheath: 1 }, hip: -34 },
  guard: { lean: 6, legF: [26, 30], legB: [-30, 10], armF: [58, 50], armB: [40, 80], cloak: [35, 190], sword: { a: 150, hand: 'F' }, hip: -18 },
  swing: { lean: 24, legF: [48, 52], legB: [-46, 8], armF: [80, 20], armB: [64, 40], cloak: [62, 210], sword: { a: 96, hand: 'F' }, hip: -40 },
  high:  { lean: 8, legF: [30, 38], legB: [-34, 12], armF: [150, 30], armB: [140, 40], cloak: [45, 200], sword: { a: 215, hand: 'F' }, hip: -22 },
  leap:  { lean: 26, legF: [72, 108], legB: [-28, 66], armF: [140, 40], armB: [120, 50], cloak: [70, 230], sword: { a: 232, hand: 'F' }, hip: 0 },
  land:  { lean: 38, legF: [62, 112], legB: [-18, 96], armF: [30, 20], armB: [-60, 30], cloak: [20, 200], sword: { a: 60, hand: 'F' }, hip: -150 },
};
export function runPose(ph) {
  const s = Math.sin(ph), c2 = Math.cos(ph);
  return { lean: 40, legF: [18 + 54 * s, 52 - 44 * c2], legB: [18 - 54 * s, 52 + 44 * c2], armF: [-64 + 8 * s, -22], armB: [-72 - 8 * s, -16], cloak: [80 + 5 * s, 250], sword: { a: -74, hand: 'B' }, hip: -30 + 8 * Math.abs(c2) };
}
export const mixPose = (a, b, k) => {
  const m = (x, y) => lerp(x, y, k), o = { lean: m(a.lean, b.lean), hip: m(a.hip ?? 0, b.hip ?? 0) };
  for (const key of ['legF', 'legB', 'armF', 'armB', 'cloak']) o[key] = [m(a[key][0], b[key][0]), m(a[key][1], b[key][1])];
  o.sword = (k < 0.5 ? a : b).sword.sheath ? (k < 0.5 ? a : b).sword : { hand: b.sword.hand ?? 'F', a: m(a.sword.a ?? b.sword.a, b.sword.a ?? a.sword.a) };
  return o;
};
const dir = a => [Math.sin(a * D), Math.cos(a * D)];
export function figure(c, x, y, sc, pose, o = {}) {
  const P = typeof pose === 'string' ? POSES[pose] : pose, t = o.t ?? 0, f = o.facing ?? 1, col = o.color ?? '#000';
  const TH = 104, SH = 108, UA = 72, FA = 70, TOR = 118;
  const leg = ([th, kb]) => { const a = dir(th), b = dir(th - kb); return { k: [a[0] * TH, a[1] * TH], f: [a[0] * TH + b[0] * SH, a[1] * TH + b[1] * SH], sa: th - kb }; };
  const LF = leg(P.legF), LB = leg(P.legB), hipY = -Math.max(LF.f[1], LB.f[1]) + (o.air ? 0 : 0) + (P.hip && o.useHip ? 0 : 0);
  const hip = [0, hipY], sp = dir(P.lean), neck = [hip[0] + sp[0] * TOR, hip[1] - sp[1] * TOR], head = [neck[0] + sp[0] * 34 + 6, neck[1] - sp[1] * 34];
  const arm = ([ua, eb]) => { const a = dir(ua), b = dir(ua + eb); return { e: [neck[0] + a[0] * UA, neck[1] + 10 + a[1] * UA], h: [neck[0] + a[0] * UA + b[0] * FA, neck[1] + 10 + a[1] * UA + b[1] * FA] }; };
  const AF = arm(P.armF), AB = arm(P.armB);
  c.save(); c.translate(x, y); c.scale(sc * f, sc); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  const seg = (a, b, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
  const limb = (L) => { const k = [hip[0] + L.k[0], hip[1] + L.k[1]], ft = [hip[0] + L.f[0], hip[1] + L.f[1]]; seg(hip, k, 40); seg(k, ft, 30); const d = dir(L.sa + 80); seg(ft, [ft[0] + d[0] * 26, ft[1] + d[1] * 26 - 2], 20); };
  const drawSword = () => {
    const S = P.sword; c.save(); c.strokeStyle = o.sword ?? col; if (o.swordGlow) { c.shadowColor = o.swordGlow; c.shadowBlur = 30; }
    if (S.sheath) { const a = [hip[0] + 14, hip[1] - 22], d = dir(-62); seg([a[0] - d[0] * 40, a[1] - d[1] * 40], [a[0] + d[0] * 190, a[1] + d[1] * 190], 9); }
    else { const hnd = S.hand === 'B' ? AB.h : AF.h, d = dir(S.a); seg([hnd[0] - d[0] * 26, hnd[1] - d[1] * 26], [hnd[0] + d[0] * 250, hnd[1] + d[1] * 250], 7); }
    c.restore();
  };
  // back arm, back leg
  seg([neck[0], neck[1] + 10], AB.e, 26); seg(AB.e, AB.h, 20); limb(LB);
  if (P.sword.hand === 'B') drawSword();
  // cloak: hangs from the shoulders, trails behind (-x) by cloak[0] degrees, flaps with time
  if (o.cloak !== false) {
    const [ca, cl] = P.cloak, d = dir(-ca), n = [d[1], -d[0]], N = 7, wind = o.wind ?? 1; c.beginPath(); c.moveTo(neck[0] + 16, neck[1] + 4);
    const up = [], dn = [];
    for (let i = 1; i <= N; i++) {
      const k = i / N, wob = Math.sin(t * 9 * wind - i * 0.95) * 22 * k * wind + vn(t * 3 + i, 7) * 14 * k, wd = 46 + 70 * k;
      const bx = neck[0] - 8 + d[0] * cl * k, by = neck[1] + 20 + d[1] * cl * k;
      up.push([bx + n[0] * (wd * 0.5 + wob), by + n[1] * (wd * 0.5 + wob)]); dn.push([bx - n[0] * (wd * 0.5 - wob * 0.6), by - n[1] * (wd * 0.5 - wob * 0.6)]);
    }
    for (const p of up) c.lineTo(p[0], p[1]);
    const tip = up[N - 1], tip2 = dn[N - 1]; c.lineTo((tip[0] + tip2[0]) / 2 + d[0] * 26, (tip[1] + tip2[1]) / 2 + d[1] * 26);
    for (let i = N - 1; i >= 0; i--) { c.lineTo(dn[i][0], dn[i][1]); if (i % 2 === 0 && i > 1) c.lineTo(dn[i][0] + d[0] * 26, dn[i][1] + d[1] * 26 + 10); }
    c.lineTo(hip[0] - 14, hip[1] - 20); c.closePath(); c.fill();
  }
  // torso, front leg
  seg([hip[0], hip[1] - 8], [neck[0], neck[1] + 18], 54); seg([neck[0] - 4, neck[1] + 12], [neck[0] + 8, neck[1] + 8], 44); limb(LF);
  // head and wind-blown hair
  c.beginPath(); c.arc(head[0], head[1], 31, 0, TAU); c.fill();
  if (o.hair !== false) for (let i = 0; i < 8; i++) {
    const a = (150 + i * 24 + vn(t * 5 + i * 3, 3) * 14) * D, ln = 30 + 34 * h1(i, 5) + (i < 5 ? 26 : 0) + Math.sin(t * 10 + i) * 6, b0 = a - 0.42, b1 = a + 0.42;
    c.beginPath(); c.moveTo(head[0] + Math.cos(b0) * 28, head[1] - Math.sin(b0) * 28); c.lineTo(head[0] + Math.cos(a) * (30 + ln) - ln * 0.35, head[1] - Math.sin(a) * (30 + ln) - 4); c.lineTo(head[0] + Math.cos(b1) * 28, head[1] - Math.sin(b1) * 28); c.fill();
  }
  // front arm, sword
  seg([neck[0], neck[1] + 10], AF.e, 26); seg(AF.e, AF.h, 20);
  if (P.sword.hand !== 'B') drawSword();
  c.restore();
  return { hip: [x + hip[0] * sc * f, y + hip[1] * sc], head: [x + head[0] * sc * f, y + head[1] * sc], hand: [x + AF.h[0] * sc * f, y + AF.h[1] * sc] };
}
// figure with a coloured rim light: draw the glow colour slightly offset, then the dark body on top
export function rimFigure(c, x, y, sc, pose, o = {}) {
  if (o.rim) { c.save(); c.shadowColor = o.rim; c.shadowBlur = o.rimBlur ?? 28; figure(c, x + (o.rimDx ?? 5) * (o.facing ?? 1), y - 3, sc, pose, { ...o, color: o.rim, sword: o.rim, swordGlow: null }); c.restore(); }
  return figure(c, x, y, sc, pose, o);
}

// ---------------------------------------------------------------------------------------------------------------
// Ribbons. pts = [[x,y]...] sampled along the path; wAt(k) = half-width at 0..1 along pts.
export function strip(c, pts, wAt, k = 1, off = 0) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m, w = wAt(i / (n - 1));
    L.push([pts[i][0] + nx * (w * k + off * w), pts[i][1] + ny * (w * k + off * w)]); R.push([pts[i][0] - nx * (w * k - off * w), pts[i][1] - ny * (w * k - off * w)]);
  }
  c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (const p of L) c.lineTo(p[0], p[1]); for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath();
  return { L, R };
}
export function offsetLine(c, pts, wAt, off) {
  const n = pts.length; c.beginPath();
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, w = wAt(i / (n - 1)) * off, x = pts[i][0] - dy / m * w, y = pts[i][1] + dx / m * w; i ? c.lineTo(x, y) : c.moveTo(x, y); }
}
const taper = k => Math.pow(clamp(k), 0.55) * (1 - Math.pow(clamp(k), 7) * 0.75);

export function waterRibbon(c, pts, w0, p, t, seed = 1) {
  const wAt = k => w0 * taper(k), n = pts.length, r = rng(seed);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.22; strip(c, pts, wAt, 1.7); c.fillStyle = p.glow; c.fill(); c.restore();
  strip(c, pts, wAt, 1.16); c.fillStyle = p.deep; c.fill();
  const E = strip(c, pts, wAt, 1); c.fillStyle = p.mid; c.fill();
  strip(c, pts, wAt, 0.5, 0.42); c.fillStyle = p.glow; c.fill();
  strip(c, pts, wAt, 0.2, 0.62); c.fillStyle = p.hi; c.fill();
  // flow streaks
  c.strokeStyle = p.white; c.setLineDash([70, 46]);
  [[-0.55, 5], [-0.1, 7], [0.3, 4]].forEach(([o, lw], i) => { c.lineWidth = lw; c.lineDashOffset = -t * 1100 - i * 37; offsetLine(c, pts, wAt, o); c.stroke(); });
  c.setLineDash([]);
  // foam scallops on the outer edge, bigger towards the head
  for (let i = 4; i < n; i += 3) {
    const k = i / (n - 1), e = E.L[i], rad = (10 + 20 * k) * (0.7 + 0.5 * r()) * (w0 / 90);
    c.fillStyle = p.white; c.beginPath(); c.arc(e[0], e[1], rad, 0, TAU); c.fill();
    if (i % 2) { c.fillStyle = p.hi; c.beginPath(); c.arc(e[0] + rad * 0.7, e[1] - rad * 0.5, rad * 0.55, 0, TAU); c.fill(); }
  }
  // claws of foam at the head
  const hd = pts[n - 1], pv = pts[n - 4] ?? pts[0], ang = Math.atan2(hd[1] - pv[1], hd[0] - pv[0]);
  c.strokeStyle = p.white; c.fillStyle = p.white;
  for (let i = -3; i <= 3; i++) { const a = ang + i * 0.36, ln = w0 * (1.0 - Math.abs(i) * 0.14); c.lineWidth = w0 * 0.2; c.beginPath(); c.moveTo(hd[0], hd[1]); c.quadraticCurveTo(hd[0] + Math.cos(a) * ln * 0.7, hd[1] + Math.sin(a) * ln * 0.7, hd[0] + Math.cos(a + 0.6) * ln, hd[1] + Math.sin(a + 0.6) * ln); c.stroke(); c.beginPath(); c.arc(hd[0] + Math.cos(a + 0.6) * ln, hd[1] + Math.sin(a + 0.6) * ln, w0 * 0.15, 0, TAU); c.fill(); }
  // spray
  for (let i = 0; i < 70; i++) {
    const k = 0.25 + 0.75 * r(), j = Math.floor(k * (n - 1)), e = r() < 0.5 ? E.L[j] : E.R[j], age = (t * 1.8 + r()) % 1, a = r() * TAU, d = age * (60 + 220 * r()), s = (1 - age) * (4 + 9 * r());
    c.fillStyle = r() < 0.6 ? p.white : p.hi; c.beginPath(); c.arc(e[0] + Math.cos(a) * d, e[1] + Math.sin(a) * d + age * age * 60, s, 0, TAU); c.fill();
  }
  c.restore();
}
export function flameRibbon(c, pts, w0, p, t, seed = 1) {
  const wAt = k => w0 * taper(k), n = pts.length, r = rng(seed);
  c.save(); c.lineJoin = 'round';
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.3; strip(c, pts, wAt, 2.0); c.fillStyle = p.glow; c.fill(); c.restore();
  const tongues = (k0, len, col, ph) => {
    const E = strip(c, pts, wAt, k0); c.fillStyle = col; c.fill();
    for (const [edge, sgn] of [[E.L, 1], [E.R, -1]]) for (let i = 2; i < n - 1; i += 2) {
      const k = i / (n - 1), a = edge[i - 2] ?? edge[0], b = edge[Math.min(n - 1, i + 1)], e = edge[i], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
      const ln = wAt(k) * len * (0.55 + 0.9 * Math.abs(vn(i * 0.9 + t * 7 + ph, seed + sgn))) , nx = -dy / m * sgn, ny = dx / m * sgn;
      const tx = e[0] + nx * ln - dx / m * ln * 1.25, ty = e[1] + ny * ln - dy / m * ln * 1.25;
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(e[0] + nx * ln * 0.5, e[1] + ny * ln * 0.5, tx, ty); c.quadraticCurveTo(e[0] - dx / m * ln * 0.3, e[1] - dy / m * ln * 0.3, b[0], b[1]); c.closePath(); c.fill();
    }
  };
  tongues(1.1, 1.1, p.deep, 0); tongues(0.86, 0.8, p.mid, 3); tongues(0.55, 0.55, p.hi, 6);
  strip(c, pts, wAt, 0.26); c.fillStyle = p.white; c.fill();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 60; i++) { const k = r(), j = Math.floor(k * (n - 1)), e = pts[j], age = (t * 1.3 + r()) % 1, a = r() * TAU, d = wAt(k) + age * (80 + 260 * r()), s = (1 - age) * (3 + 7 * r()); c.fillStyle = r() < 0.5 ? p.hi : p.mid; c.beginPath(); c.arc(e[0] + Math.cos(a) * d, e[1] + Math.sin(a) * d - age * 120, s, 0, TAU); c.fill(); }
  c.restore();
}
// path shapes for ribbons: returns points for the visible part [tail, head] of a 0..1 curve
export const SHAPES = {
  spiral: (s, o) => { const a = (o.a0 ?? -1.2) + s * TAU * (o.turns ?? 1.5), r = lerp(o.r0 ?? 560, o.r1 ?? 170, s); return [o.cx + Math.cos(a) * r, o.cy + Math.sin(a) * r * (o.sq ?? 0.82)]; },
  ring:   (s, o) => { const a = (o.a0 ?? 0) + s * TAU; return [o.cx + Math.cos(a) * (o.r0 ?? 380), o.cy + Math.sin(a) * (o.r0 ?? 380)]; },
  rise:   (s, o) => [o.cx + Math.sin(s * TAU * (o.turns ?? 2.2) + (o.a0 ?? 0)) * lerp(400, 150, s), lerp(H + 80, 260, s)],
  wave:   (s, o) => [lerp(-140, W + 140, s), o.cy + Math.sin(s * TAU * (o.turns ?? 1.3) + (o.a0 ?? 0)) * 300 - s * 420 + 200],
  dive:   (s, o) => [o.cx + Math.sin(s * 5 + (o.a0 ?? 0)) * lerp(420, 60, s), lerp(-100, o.cy + 240, s)],
};
export function pathPts(shape, o, tail, head, n = 70) { const f = SHAPES[shape] ?? SHAPES.spiral, out = []; for (let i = 0; i < n; i++) out.push(f(lerp(tail, head, i / (n - 1)), o)); return out; }

// ---------------------------------------------------------------------------------------------------------------
export function bolt(c, x0, y0, x1, y1, seed, p, w = 1, depth = 0) {
  const r = rng(seed), pts = [[x0, y0]], N = 14, dx = x1 - x0, dy = y1 - y0, m = Math.hypot(dx, dy), nx = -dy / m, ny = dx / m;
  for (let i = 1; i < N; i++) { const k = i / N, j = (r() - 0.5) * m * 0.16 * Math.sin(k * Math.PI + 0.3); pts.push([x0 + dx * k + nx * j, y0 + dy * k + ny * j]); }
  pts.push([x1, y1]);
  c.save(); c.lineJoin = 'miter'; c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
  for (const [lw, col, a] of [[26 * w, p.glow, 0.3], [11 * w, p.hi, 0.8], [4.5 * w, '#fff', 1]]) { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
  c.restore();
  if (depth < 2) for (let i = 3; i < N - 2; i += 3 + depth) if (r() < 0.7) { const q = pts[i], a = Math.atan2(dy, dx) + (r() - 0.5) * 1.6, ln = m * (0.18 + 0.2 * r()); bolt(c, q[0], q[1], q[0] + Math.cos(a) * ln, q[1] + Math.sin(a) * ln, seed * 7 + i, p, w * 0.55, depth + 1); }
}
// radial speed lines converging on (fx,fy); n wedges, inner radius r0
export function speedLines(c, fx, fy, seed, col = '#fff', n = 46, r0 = 420, a = 1) {
  const r = rng(seed); c.save(); c.fillStyle = col; c.globalAlpha *= a;
  for (let i = 0; i < n; i++) { const ang = r() * TAU, wd = 0.004 + r() * 0.018, ri = r0 * (0.75 + r() * 0.7), ro = 1500; c.beginPath(); c.moveTo(fx + Math.cos(ang) * ri, fy + Math.sin(ang) * ri); c.lineTo(fx + Math.cos(ang - wd) * ro, fy + Math.sin(ang - wd) * ro); c.lineTo(fx + Math.cos(ang + wd) * ro, fy + Math.sin(ang + wd) * ro); c.fill(); }
  c.restore();
}
// straight streaks across the frame at angle ang (radians)
export function streaks(c, ang, seed, col, n = 30, a = 1) {
  const r = rng(seed); c.save(); c.translate(W / 2, H / 2); c.rotate(ang); c.fillStyle = col;
  for (let i = 0; i < n; i++) { const y = (r() - 0.5) * 2400, x = (r() - 0.5) * 2400, ln = 300 + r() * 900, th = 2 + r() * 7; c.globalAlpha = a * (0.25 + r() * 0.75); c.beginPath(); c.moveTo(x, y); c.lineTo(x + ln, y - th); c.lineTo(x + ln * 1.02, y); c.lineTo(x + ln, y + th); c.fill(); }
  c.restore();
}
// drifting specks (embers, petals, dust). vy<0 rises.
export function specks(c, seed, n, t, cols, { vx = 30, vy = -90, size = 6, add = true, petal = false } = {}) {
  const r = rng(seed); c.save(); if (add) c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x0 = r() * W, y0 = r() * H, sp = 0.4 + r() * 1.2, ph = r() * TAU, s = size * (0.4 + r());
    const x = ((x0 + vx * sp * t + Math.sin(t * 1.7 + ph) * 30) % W + W) % W, y = ((y0 + vy * sp * t) % H + H) % H;
    c.fillStyle = cols[i % cols.length]; c.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 3 + ph));
    c.beginPath(); if (petal) c.ellipse(x, y, s * 1.6, s * 0.7, t * 2 * sp + ph, 0, TAU); else c.arc(x, y, s, 0, TAU); c.fill();
  }
  c.restore();
}
// a jagged starburst polygon (impact frames, sparks)
export function burst(c, x, y, r0, r1, n, seed, jit = 0.35) {
  const r = rng(seed); c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, rad = i % 2 ? r0 * (1 - jit * r()) : r1 * (1 - jit * r()); i ? c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad) : c.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  c.closePath();
}
export function ridge(c, y, amp, seed, col, freq = 0.004, x0 = 0) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + vn((x + x0) * freq, seed) * amp + vn((x + x0) * freq * 3.1, seed + 9) * amp * 0.3); c.lineTo(W, H); c.fill(); }
