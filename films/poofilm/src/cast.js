import * as THREE from 'three';
import { clamp, lerp, V } from './anim.js';
import { rng } from './textures.js';
import { ENV, ENVN } from './timeline.js';

const tk = A => T => { const x = clamp(T * 50, 0, A.length - 2), i = Math.floor(x); return clamp(lerp(A[i], A[i + 1], x - i) * 1.15); };
export const talk = tk(ENV), talkN = tk(ENVN);
export const blinkAt = (t, s = 0) => { const p = (t + s) % 2.7; return p < .16 ? Math.sin(p / .16 * Math.PI) : 0; };

export function noiseTex(seed = 1, n = 256, blobs = 900, rx = 3, ry = 9, rep = [4, 4]) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = '#808080'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < blobs; i++) {
    const R = rx + r() * (ry - rx), v = r() > .5 ? 255 : 0, x = r() * n, y = r() * n;
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
      const X = x + ox, Y = y + oy; if (X < -R || Y < -R || X > n + R || Y > n + R) continue;
      const gr = g.createRadialGradient(X, Y, 0, X, Y, R); gr.addColorStop(0, `rgba(${v},${v},${v},.3)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.fillRect(X - R, Y - R, 2 * R, 2 * R);
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}
export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, ...o });
export function flesh(color = 0xd8525f, o = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .75, clearcoatRoughness: .22, side: THREE.DoubleSide, emissive: 0x6a1020, emissiveIntensity: .35, bumpMap: noiseTex(4), bumpScale: 2.2, envMapIntensity: .45, ...o });
}
export function ball(r, mat, p = [0, 0, 0], s = [1, 1, 1], seg = 32) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * .75)), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = m.receiveShadow = true; return m;
}
export function caps(r, l, mat) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 20), mat); m.position.y = -l / 2; m.castShadow = m.receiveShadow = true; return m; }

const white = std(0xffffff, { roughness: .12 }), black = std(0x0c0608, { roughness: .1 }), shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
function eye(r, lidMat, irisCol) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(ball(r, white, [0, 0, 0], [1, 1.12, .8]), b);
  const iris = ball(r * .56, std(irisCol, { roughness: .15 }), [0, 0, r * .52], [1, 1, .5]), pup = ball(r * .34, black, [0, 0, r * .74], [1, 1, .3]);
  b.add(iris, pup, ball(r * .13, shine, [-r * .2, r * .24, r * .86], [1, 1, .4], 12), ball(r * .07, shine, [r * .18, -r * .16, r * .84], [1, 1, .4], 12));
  const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidMat); 
  const lg = new THREE.Group(); lg.add(lid); lg.scale.set(1, 1.12, .84); g.add(lg);
  return { g, set(look, close) { b.rotation.set(-look[1] * .5, look[0] * .5, 0); lid.rotation.x = lerp(-.75, 1.0, close); } , b };
}
function mouthRig(w, lineMat) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(1, 40, 24), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) * .3);
  geo.computeVertexNormals();
  const hole = new THREE.Mesh(geo, std(0x4a0714, { roughness: .6 })), tongue = ball(1, std(0xff6f86, { roughness: .3 }));
  const teeth = ball(1, white), line = new THREE.Mesh(new THREE.TorusGeometry(w * .8, w * .1, 10, 30, Math.PI * .7), lineMat);
  g.add(hole, tongue, teeth, line);
  return { g, set(o, mood = 1) {
    const op = o > .07; hole.visible = tongue.visible = op; teeth.visible = op && o > .2; line.visible = !op;
    g.rotation.z = 0; const s = mood >= 0 ? 1 : -1;
    line.rotation.z = s > 0 ? -Math.PI * .85 : Math.PI * .15; line.position.set(0, s * w * .62, w * .3); line.scale.y = .75;
    const W = w * lerp(.85, 1.1, o), H = w * lerp(.12, 1.25, o); hole.scale.set(W, s * H, w * .28); hole.position.y = s * H * .35;
    tongue.scale.set(W * .6, H * .32, w * .16); tongue.position.set(0, s > 0 ? -H * .3 : -H * .05 - H*.3, w * .16);
    teeth.scale.set(W * .62, H * .12, w * .12); teeth.position.set(0, s > 0 ? H * .46 : H * .42, w * .17);
  } };
}

// ---------- the gum ----------
export function makeGum({ bite = true, limbs = true } = {}) {
  const root = new THREE.Group(), sq = new THREE.Group(); root.add(sq);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xff6fae, roughness: .34, clearcoat: .7, clearcoatRoughness: .18, sheen: .6, sheenColor: 0xffb7d8, emissive: 0xc02468, emissiveIntensity: .2, vertexColors: true, bumpMap: noiseTex(9, 256, 260, 10, 34, [2, 1]), bumpScale: 1.6, envMapIntensity: .8 });
  const plain = mat.clone(); plain.vertexColors = false;
  const geo = new THREE.SphereGeometry(1, 160, 110), p = geo.attributes.position, col = new Float32Array(p.count * 3), v = V(0, 0, 0), d = V(0, 0, 0);
  const cs = [[-.86, .5, .3, .27], [-.68, .74, .34, .27], [-.42, .93, .28, .25]].map(c => [V(c[0], c[1], c[2]), c[3]]);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); d.copy(v); let cut = 0;
    if (bite) for (const [c, r] of cs) {
      const oc = v.clone().sub(c), b = oc.dot(d), k = oc.lengthSq() - r * r; // ray v - s d
      const disc = b * b - k; if (k < 0 && disc > 0) cut = Math.max(cut, b + Math.sqrt(disc));
    }
    v.addScaledVector(d, -cut + .018 * Math.sin(d.x * 5 + 1) * Math.sin(d.y * 4 + 2)); p.setXYZ(i, v.x, v.y, v.z);
    const k = cut > .01 ? .74 : 1; col[i * 3] = k; col[i * 3 + 1] = k * (cut > .01 ? .82 : 1); col[i * 3 + 2] = k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const body = new THREE.Mesh(geo, mat); body.castShadow = body.receiveShadow = true; sq.add(body);
  const dark = std(0x8c1547, { roughness: .4 }), eyes = [], brows = [], arms = [], feet = [];
  for (const s of [-1, 1]) {
    const e = eye(.29, plain, 0x3a8fd0); e.g.position.set(s * .33, .26, .82); e.g.rotation.y = s * .18; sq.add(e.g); eyes.push(e);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(.036, .2, 6, 12), dark); b.position.set(s * .34, .68, .82); sq.add(b); brows.push(b);
    sq.add(ball(.14, std(0xff4f92, { roughness: .6 }), [s * .62, -.14, .745], [1, .62, .22]));
    if (limbs) {
      const a = new THREE.Group(); a.position.set(s * .9, -.2, .2); a.add(caps(.085, .42, plain), ball(.17, plain, [0, -.55, 0]), ball(.07, plain, [-s * .13, -.47, .09])); root.add(a); arms.push(a);
      const f = ball(.24, plain, [s * .36, -.98, .2], [1, .55, 1.35]); root.add(f); feet.push(f);
    }
  }
  const m = mouthRig(.25, dark); m.g.position.set(0, -.27, .93); m.g.rotation.x = .12; sq.add(m.g);
  return { root, sq, body, set({ mouth = 0, blink = 0, wink = 0, look = [0, 0], mood = 1, squash = [1, 1, 1], arms: A = [.5, .5], fwd = [0, 0], brow = 0, worry = 0 } = {}) {
    m.set(mouth, mood); eyes[0].set(look, Math.max(blink, 0)); eyes[1].set(look, Math.max(blink, wink));
    sq.scale.set(...squash);
    [-1, 1].forEach((s, i) => {
      brows[i].rotation.z = Math.PI / 2 + s * (-.08 - worry * .5); brows[i].position.y = .68 + brow * .12 + Math.abs(worry) * .02;
      if (limbs) { arms[i].rotation.set(-fwd[i], 0, s * A[i]); arms[i].position.set(s * .88 * squash[0], -.2 * squash[1], .2); feet[i].position.set(s * .36 * squash[0], -.98 * squash[1], .2); }
    });
  } };
}

// ---------- the boy ----------
export function makeBoy() {
  const root = new THREE.Group(), head = new THREE.Group(); root.add(head);
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xffc49a, roughness: .5, sheen: .5, sheenColor: 0xff9a7a, emissive: 0x7a2a12, emissiveIntensity: .12 });
  const hair = std(0x4a2716, { roughness: .5, bumpMap: noiseTex(3, 128, 200, 2, 6, [10, 2]), bumpScale: 2 }), shirt = std(0x2fae62, { roughness: .85 }), blush = std(0xffa184, { roughness: .8 });
  const kg = new THREE.SphereGeometry(1, 96, 72), kp = kg.attributes.position;
  for (let i = 0; i < kp.count; i++) { const y = kp.getY(i), q = Math.exp(-(((y + .4) / .38) ** 2)); kp.setXYZ(i, kp.getX(i) * (1 + .07 * q), y * 1.02, kp.getZ(i) * (.95 + .05 * q)); } kg.computeVertexNormals();
  const skull = new THREE.Mesh(kg, skin); skull.castShadow = skull.receiveShadow = true; head.add(skull);
  const hg = new THREE.SphereGeometry(1, 180, 130), hp = hg.attributes.position, d = V(0, 0, 0), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  for (let i = 0; i < hp.count; i++) {
    d.fromBufferAttribute(hp, i); const az = Math.atan2(d.x, d.z), A = Math.abs(az), tri = Math.abs(((az * 1.5 + 10.2) % 1) - .5) * 2;
    const line = lerp(lerp(.5 + .2 * tri, .02, sm(.95, 1.25, A)), -.55, sm(1.6, 2.1, A)), k = sm(line - .02, line + .07, d.y);
    const r = lerp(.9, 1.1 + .035 * Math.sin(az * 9 + d.y * 6) + .2 * Math.exp(-(((d.x - .12) / .5) ** 2) - (((d.y - .82) / .22) ** 2)) * (d.z > -.2 ? 1 : .4), k); hp.setXYZ(i, d.x * r, d.y * r * 1.03, d.z * r);
  }
  hg.computeVertexNormals(); const h = new THREE.Mesh(hg, hair); h.castShadow = true; head.add(h);
  const eyes = [], brows = [], arms = [];
  for (const s of [-1, 1]) {
    head.add(ball(.23, skin, [s * 1.0, -.08, -.02], [.45, 1, .75]), ball(.15, blush, [s * .6, -.32, .745], [1, .6, .2]));
    const e = eye(.235, skin, 0x5b3416); e.g.position.set(s * .36, .03, .8); e.g.rotation.y = s * .2; head.add(e.g); eyes.push(e);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(.042, .24, 6, 12), hair); b.position.set(s * .37, .42, .86); head.add(b); brows.push(b);
    const a = new THREE.Group(); a.position.set(s * .78, -1.62, 0); a.add(ball(.34, shirt), caps(.29, .45, shirt)); const l = caps(.17, .9, skin); l.position.y = -.9; a.add(l, ball(.24, skin, [0, -1.5, .02])); root.add(a); arms.push(a);
  }
  head.add(ball(.13, skin, [0, -.16, .98], [1, .85, .9]));
  const m = mouthRig(.25, std(0x9c3a2e)); m.g.position.set(0, -.5, .86); m.g.rotation.x = .2; head.add(m.g);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.3, .36, .6, 32), skin); neck.position.y = -1.15; neck.castShadow = neck.receiveShadow = true; root.add(neck);
  const pr = [[0, .1], [.36, .08], [.62, -.02], [.8, -.25], [.84, -.8], [.88, -1.6], [.9, -2.4]].map(q => new THREE.Vector2(q[0], q[1]));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40), 48), shirt); shirt.side = THREE.DoubleSide; torso.position.y = -1.32; torso.scale.z = .72; torso.castShadow = torso.receiveShadow = true; root.add(torso);
  const lump = ball(.2, skin, [0, -1, .2]); root.add(lump);
  return { root, head, set({ mouth = 0, mood = 1, blink = 0, look = [0, 0], brow = 0, worry = 0, arms: A = [.15, .15], fwd = [0, 0], gulp = -1 } = {}) {
    m.set(mouth, mood); eyes.forEach(e => e.set(look, blink));
    [-1, 1].forEach((s, i) => { brows[i].rotation.z = Math.PI / 2 + s * (-.08 - worry * .45); brows[i].position.y = .42 + brow * .14; arms[i].rotation.set(-fwd[i], 0, s * A[i]); });
    lump.visible = gulp >= 0; lump.position.set(0, lerp(-.95, -1.38, gulp), .2); 
  } };
}

// ---------- generic face + limbs, used by every new character ----------
export function face(parent, lidMat, { ex = .33, ey = .26, ez = .82, er = .29, by = .68, bz = .84, my = -.27, mz = .93, mw = .25, iris = 0x3a8fd0, dark = 0x3a160c, blush = 0xff7f7a, cx = .62, cy = -.14, cz = .745, bang = -.08, lash = false } = {}) {
  const dk = std(dark, { roughness: .4 }), eyes = [], brows = [];
  for (const s of [-1, 1]) {
    const e = eye(er, lidMat, iris); e.g.position.set(s * ex, ey, ez); e.g.rotation.y = s * .16; parent.add(e.g); eyes.push(e);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(er * .13, er * .75, 6, 12), dk); b.position.set(s * ex * 1.04, by, bz); parent.add(b); brows.push(b);
    if (blush) parent.add(ball(er * .48, std(blush, { roughness: .7 }), [s * cx, cy, cz], [1, .6, .22]));
    if (lash) for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(er * .055, er * .3, 4, 8), dk), a = s * (.55 + i * .32); l.position.set(s * ex + Math.sin(a) * er * 1.12, ey + Math.cos(a) * er * 1.26, ez + er * .25); l.rotation.z = -a; parent.add(l); }
  }
  const m = mouthRig(mw, dk); m.g.position.set(0, my, mz); m.g.rotation.x = .08; parent.add(m.g);
  return ({ mouth = 0, blink = 0, wink = 0, look = [0, 0], mood = 1, brow = 0, worry = 0 } = {}) => {
    m.set(mouth, mood); eyes[0].set(look, blink); eyes[1].set(look, Math.max(blink, wink));
    [-1, 1].forEach((s, i) => { brows[i].rotation.z = Math.PI / 2 + s * (bang - worry * .5); brows[i].position.y = by + brow * er * .42; });
  };
}
function limbs(root, mat, { ax = .85, ay = -.2, az = .2, len = .42, r = .085, hand = .17, fx = .36, fy = -.98, fz = .2, foot = .24 } = {}) {
  const arms = [], feet = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * ax, ay, az); a.add(caps(r, len, mat), ball(hand, mat, [0, -len - hand * .75, 0]), ball(hand * .42, mat, [-s * hand * .75, -len - hand * .3, hand * .5])); root.add(a); arms.push(a); const f = ball(foot, mat, [s * fx, fy, fz], [1, .55, 1.35]); root.add(f); feet.push(f); }
  return (A = [.5, .5], fwd = [0, 0], sq = [1, 1, 1], step = 0) => [-1, 1].forEach((s, i) => { arms[i].rotation.set(-fwd[i], 0, s * A[i]); arms[i].position.set(s * ax * sq[0], ay * sq[1], az); feet[i].position.set(s * fx * sq[0], fy * sq[1] + Math.max(0, Math.sin(step + i * Math.PI)) * .2, fz); });
}
function creature(build) {
  const root = new THREE.Group(), sq = new THREE.Group(); root.add(sq); const { f, l } = build(sq, root);
  return { root, sq, set(o = {}) { sq.scale.set(...(o.squash || [1, 1, 1])); f(o); l && l(o.arms, o.fwd, o.squash, o.step); } };
}
export const makePoop = () => creature((sq, root) => {
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x9a5a30, roughness: .36, clearcoat: .7, clearcoatRoughness: .22, emissive: 0x5a2408, emissiveIntensity: .3, bumpMap: noiseTex(9, 256, 260, 10, 34, [6, 1]), bumpScale: 1.4, envMapIntensity: .8 });
  const NU = 420, NV = 36, turns = 3.15, g = new THREE.PlaneGeometry(1, 1, NU, NV), p = g.attributes.position;
  const R = s => .66 * (1 - s) ** .92, r = s => lerp(.45, .1, s ** .85) * (s > .93 ? Math.sqrt(Math.max(0, 1 - ((s - .93) / .07) ** 2)) : 1) * (s < .03 ? Math.sqrt(1 - ((.03 - s) / .03) ** 2) : 1), Y = s => -.66 + 1.72 * s ** .92;
  for (let j = 0, i = 0; j <= NV; j++) for (let k = 0; k <= NU; k++, i++) { const s = k / NU, a = s * Math.PI * 2 * turns + 2.6, b = j / NV * Math.PI * 2, q = R(s) + Math.cos(b) * r(s), tip = Math.max(0, s - .82) / .18; p.setXYZ(i, Math.cos(a) * q + tip * tip * .16, Y(s) + Math.sin(b) * r(s) * .86, Math.sin(a) * q); }
  g.computeVertexNormals(); mat.side = THREE.DoubleSide; const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; sq.add(m);
  const pr = []; for (let i = 0; i <= 40; i++) { const s = i / 40 * .9; pr.push(new THREE.Vector2(R(s) + r(s) * .84, Y(s) + .02)); } pr.push(new THREE.Vector2(0, Y(.9) + .06)); pr.unshift(new THREE.Vector2(0, -.98), new THREE.Vector2(.8, -.96)); const co = new THREE.Mesh(new THREE.LatheGeometry(pr, 64), mat); co.castShadow = true; sq.add(co);
  const ba = new THREE.Mesh(new THREE.TorusGeometry(.62, .43, 28, 80), mat); ba.rotation.x = Math.PI / 2; ba.scale.z = .84; ba.position.y = -.64; ba.castShadow = ba.receiveShadow = true; sq.add(ba, ball(.75, mat, [0, -.7, 0], [1, .4, 1]));
  const lm = new THREE.MeshPhysicalMaterial({ color: 0x9a5a30, roughness: .4, clearcoat: .5, emissive: 0x5a2408, emissiveIntensity: .3 });
  return { f: face(sq, lm, { ex: .29, ey: .08, ez: .7, er: .27, by: .5, bz: .66, my: -.42, mz: 1.0, mw: .25, iris: 0x46a35a, cx: .66, cy: -.32, cz: .84, blush: 0xe8705a }), l: limbs(root, lm, { ax: .98, ay: -.42 }) };
});
export const makePaper = () => {
  const w = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .85, sheen: 1, sheenColor: 0xffffff, emissive: 0x8890a8, emissiveIntensity: .16, side: THREE.DoubleSide, bumpMap: noiseTex(6, 256, 420, 6, 15, [4, 2]), bumpScale: 4 }), lm = std(0xf4f6ff, { roughness: .7, emissive: 0x8890a8, emissiveIntensity: .14 });
  let strip; const c = creature((sq, root) => {
    const pr = [[.3, .78], [.7, .8], [.8, .74], [.84, .6], [.84, -.6], [.8, -.76], [.7, -.8], [0, -.8]].map(q => new THREE.Vector2(...q)), b = new THREE.Mesh(new THREE.LatheGeometry(pr, 72), w); b.castShadow = b.receiveShadow = true; sq.add(b);
    const k = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .9, 40, 1, true), std(0xb98a5a, { side: THREE.DoubleSide, roughness: .9 })); k.position.y = .4; sq.add(k);
    for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.42 + i * .12, .008, 6, 60), std(0xc9cfe0)); t.rotation.x = Math.PI / 2; t.position.y = .797; sq.add(t); }
    strip = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 24, 10), w); strip.castShadow = true; sq.add(strip);
    return { f: face(sq, lm, { ex: .28, ey: .14, ez: .7, er: .25, by: .55, bz: .82, my: -.3, mz: .84, mw: .21, iris: 0x9b59d0, dark: 0x4a3560, cx: .56, cy: -.16, cz: .64, blush: 0xff9ab8, lash: true }), l: limbs(root, lm, { ax: .84, ay: -.15, fy: -.86, fx: .32, foot: .2 }) };
  });
  const set = c.set; c.set = (o = {}) => { set(o); const t = o.t || 0, p = strip.geometry.attributes.position; for (let j = 0, i = 0; j <= 10; j++) for (let k = 0; k <= 24; k++, i++) { const u = k / 24, v = j / 10 - .5; p.setXYZ(i, .55 + u * 1.15, v * 1.35 - u * u * .55 + .1 * Math.sin(u * 5 - t * 5) * u, -.66 - .1 * u + .2 * Math.sin(u * 6 - t * 6 + v) * u); } p.needsUpdate = true; strip.geometry.computeVertexNormals(); }; return c;
};
export const makeWipe = () => {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xb9d3c8, roughness: .75, sheen: .6, side: THREE.DoubleSide, bumpMap: noiseTex(6, 256, 1500, 1, 4, [6, 5]), bumpScale: 3 }); let g;
  const c = creature(sq => { g = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 120, 60), m); g.castShadow = g.receiveShadow = true; g.frustumCulled = false; sq.add(g); return { f: face(sq, m, { ex: .36, ey: .5, ez: .86, er: .3, by: .9, bz: .98, my: -.12, mz: 1.02, mw: .3, iris: 0xd0582a, dark: 0x2c4038, blush: null }) }; });
  const set = c.set; c.set = (o = {}) => { set(o); const t = o.t || 0, p = g.geometry.attributes.position; for (let j = 0, i = 0; j <= 60; j++) for (let k = 0; k <= 120; k++, i++) { const a = k / 120 * Math.PI * 2, v = j / 60, th = v * 1.75; let r = v < .55 ? Math.sin(Math.min(1, v / .5) * Math.PI / 2) * .95 : .95 + (v - .55) * 1.15; const y = 1.25 - (v < .5 ? 1 - Math.cos(v / .5 * Math.PI / 2) : 1 + (v - .5) * 3.4) * .95, fo = Math.max(0, v - .4) * .5; r *= 1 + fo * Math.sin(a * 9 + 1.5 * Math.sin(t * 2 + v * 4)) + fo * .4 * Math.sin(a * 5 - t * 3); p.setXYZ(i, Math.sin(a) * r, y + fo * .3 * Math.sin(a * 4 + t * 2), Math.cos(a) * r * .95); } p.needsUpdate = true; g.geometry.computeVertexNormals(); }; return c;
};
export const makeGerm = (col, iris) => {
  const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: .25, clearcoat: 1, emissive: col, emissiveIntensity: .22, bumpMap: noiseTex(9, 256, 260, 8, 20, [2, 2]), bumpScale: 1 }); const h = [];
  const c = creature(sq => { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.72, .7, 24, 48), m); b.castShadow = true; sq.add(b); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = -.9 + (i / 25) * 1.8, rr = Math.abs(y) > .35 ? Math.sqrt(Math.max(.02, .52 - (Math.abs(y) - .35) ** 2)) : .72; if (Math.sin(a) > .55 && y > -.6) continue; const q = new THREE.Mesh(new THREE.CapsuleGeometry(.035, .24, 4, 8), m); q.position.set(Math.cos(a) * (rr + .08), y, Math.sin(a) * (rr + .08)); q.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.cos(a), y * .8, Math.sin(a)).normalize()); sq.add(q); h.push(q); } return { f: face(sq, m, { ex: .27, ey: .3, ez: .58, er: .25, by: .7, bz: .6, my: -.24, mz: .72, mw: .27, iris, cx: .52, cy: -.08, cz: .5, blush: null }) }; }); return c;
};
export const makeDrop = (col = 0x4cc4ff, iris = 0x1d5fb0) => {
  const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: .08, clearcoat: 1, emissive: col, emissiveIntensity: .25 });
  return creature((sq, root) => { const g = new THREE.SphereGeometry(.9, 64, 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / .9, k = y > 0 ? (1 - y) ** .35 * Math.sqrt(1 - y * .35) * 1.0 : 1, s = y > 0 ? Math.min(1, k * 1.0) : 1; p.setXYZ(i, p.getX(i) * s, y > 0 ? y * 1.45 : y * .9, p.getZ(i) * s); } g.computeVertexNormals(); const b = new THREE.Mesh(g, m); b.castShadow = true; sq.add(b); return { f: face(sq, m, { ex: .27, ey: .08, ez: .7, er: .24, by: .44, bz: .7, my: -.34, mz: .8, mw: .21, iris, cx: .52, cy: -.2, cz: .64, blush: 0xffa0b0 }), l: limbs(root, m, { ax: .82, ay: -.25, fy: -.88, foot: .19 }) }; });
};
