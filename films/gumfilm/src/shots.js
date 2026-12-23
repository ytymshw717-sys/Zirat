import * as THREE from 'three';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';
import { rng } from './textures.js';
import { DURATION, CAPTIONS, S, W } from './timeline.js';
import { makeGum, makeBoy, talk, blinkAt, flesh, ball, caps, std, noiseTex } from './cast.js';
export { DURATION, CAPTIONS };
export const FADES = [[DURATION - .35, DURATION - .02, DURATION, DURATION + 1]];
const TAU = Math.PI * 2, bump = (x, w) => Math.exp(-((x / w) ** 2));
const wob = (t, t0, f = 13, d = 4) => t < t0 ? 0 : Math.exp(-(t - t0) * d) * Math.cos((t - t0) * f);

// an inside-the-body stage: no sky or ground, warm lights
function inside(makeStage, { bg = 0x4a0d18, key = 26, rim = 0xff9a6a } = {}) {
  const s = makeStage({ sun: 0 }); s.userData.sky.visible = false; s.children.filter(c => c.material?.isShadowMaterial).forEach(c => c.visible = false);
  s.children.filter(c => c.isLight).forEach(c => { c.visible = false; c.castShadow = false; });
  s.background = new THREE.Color(bg); s.environmentIntensity = .55; s.fog = new THREE.Fog(bg, 9, 26);
  s.add(new THREE.HemisphereLight(0xffd9cf, 0x8a2030, 1.1));
  const k = new THREE.SpotLight(0xfff0e4, key * 14, 40, .75, .6, 2); k.position.set(-3.5, 6, 8); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -.0006; k.shadow.normalBias = .03; k.shadow.radius = 5; s.add(k, k.target);
  const r = new THREE.PointLight(rim, 40, 20, 2); r.position.set(3.5, 2, -3); s.add(r);
  s.userData.k = k; s.userData.r = r; return s;
}
// deformable grid: fn(u,v,out) sets a position
function grid(nu, nv, mat, uvRep = [1, 1]) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, uv = g.attributes.uv, m = new THREE.Mesh(g, mat), o = V(0, 0, 0), q = [0, 0];
  m.frustumCulled = false; m.receiveShadow = true;
  m.shape = (fn, uvf) => { for (let j = 0, i = 0; j <= nv; j++) for (let k = 0; k <= nu; k++, i++) { fn(k / nu, j / nv, o); p.setXYZ(i, o.x, o.y, o.z); if (uvf) { uvf(k / nu, j / nv, q); uv.setXY(i, q[0], q[1]); } } p.needsUpdate = true; if (uvf) uv.needsUpdate = true; g.computeVertexNormals(); };
  return m;
}
function drops(n, seed, mat, r = .07) {
  const g = new THREE.Group(), R = rng(seed), a = [];
  for (let i = 0; i < n; i++) { const m = ball(r * (.5 + R()), mat, [0, 0, 0], [1, 1, 1], 12); g.add(m); const an = R() * TAU; a.push([Math.cos(an) * (.6 + R() * 1.6), 2.5 + R() * 3.5, Math.sin(an) * (.4 + R() * 1.3)]); }
  g.at = (t, life = 1.1) => { g.visible = t > 0 && t < life; g.children.forEach((m, i) => { const v = a[i]; m.position.set(v[0] * t, v[1] * t - 5.5 * t * t, v[2] * t); m.scale.setScalar(clamp(1.2 - t / life)); }); };
  return g;
}

// ---------- kitchen ----------
function kitchen(makeStage) {
  const s = makeStage({ shadowSize: 6, sunDir: [-4, 7, 7], sun: 2.6 }); s.children.filter(c => c.material?.isShadowMaterial).forEach(c => c.visible = false);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), std(0xffdf9e, { roughness: .9 })); wall.position.z = -5; wall.receiveShadow = true; s.add(wall);
  const tile = new THREE.Group(), tm = [std(0x9fe0dc, { roughness: .25 }), std(0xc9f0ec, { roughness: .25 })];
  for (let i = -8; i <= 8; i++) for (let j = 0; j < 3; j++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.94, .94, .1), tm[(i + j + 20) % 2]); b.position.set(i, -3.4 + j, -4.95); b.receiveShadow = true; tile.add(b); } s.add(tile);
  const fr = std(0xffffff, { roughness: .4 }), sky = new THREE.Mesh(new THREE.PlaneGeometry(3, 3.6), new THREE.MeshBasicMaterial({ color: 0x9ed8ff })); sky.position.set(-2.6, 2.1, -4.9); s.add(sky);
  for (const [x, y, w, h] of [[-2.6, 3.95, 3.4, .22], [-2.6, .25, 3.6, .28], [-4.2, 2.1, .22, 3.8], [-1, 2.1, .22, 3.8], [-2.6, 2.1, .12, 3.6], [-2.6, 2.1, 3.2, .12]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .25), fr); b.position.set(x, y, -4.8); b.castShadow = true; s.add(b); }
  const hill = ball(1.4, new THREE.MeshBasicMaterial({ color: 0x7ed07a }), [-2.2, -.2, -4.88], [1.3, 1, .01]); s.add(hill);
  const sh = new THREE.Mesh(new THREE.BoxGeometry(3.6, .16, .9), std(0xb87a45)); sh.position.set(2.4, 1.6, -4.5); sh.castShadow = true; s.add(sh);
  [[1.3, 0xef5a5a, .8], [2.2, 0x4d8fe0, 1.05], [3.1, 0xf6b93b, .7]].forEach(([x, c, h]) => { const j = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, h, 32), std(c, { roughness: .25 })); j.position.set(x, 1.68 + h / 2, -4.4); j.castShadow = true; const l = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .14, 32), fr); l.position.set(x, 1.75 + h, -4.4); s.add(j, l); });
  return s;
}
function shotBoy({ makeStage }) {
  const s = kitchen(makeStage), boy = makeBoy(); boy.root.position.set(0, .15, 0); s.add(boy.root); const c = cam(32);
  const bub = ball(1, new THREE.MeshPhysicalMaterial({ color: 0xff7db8, roughness: .12, clearcoat: 1, transparent: true, opacity: .86, emissive: 0xd03a80, emissiveIntensity: .2 }), [0, 0, 0], [1, 1, 1], 64); boy.head.add(bub);
  const bits = drops(14, 3, std(0xff6fae, { roughness: .3 }), .09); bits.position.set(0, -.5, 1.4); s.add(bits);
  return { scene: s, camera: c, update(t) {
    const POP = .85, r = t < POP ? lerp(.12, .8, easeOut(t / POP)) + Math.sin(t * 20) * .012 : 0; bub.visible = r > 0; bub.scale.setScalar(r || .01); bub.position.set(0, -.5, .92 + r * .92);
    bits.at((t - POP) * 1.1, .7);
    const sh = smooth(range(t, POP, POP + .1)), g = range(t, 1.08, 1.5);
    boy.set({ mouth: t < POP ? .16 : kf(t, [[POP, .25], [POP + .1, .75], [1.05, .7], [1.12, 0]]), mood: t > 1.05 ? -1 : 1, look: [0, t < POP ? -.7 : t > 1.1 ? -.2 : .1], brow: sh * 1.2, worry: sh * .9, blink: t > 1.08 && t < 1.3 ? .95 : 0, gulp: g > 0 && g < 1 ? g : -1, arms: [.15 + sh * .3, .15 + sh * .3] });
    boy.head.rotation.x = -sh * .1 + (g > 0 ? Math.sin(g * Math.PI) * .13 : 0); boy.root.scale.setScalar(1); boy.head.position.y = (t > POP ? .1 * wob(t, POP, 18, 7) : 0);
    const k = easeInOut(range(t, 0, 1.7)); place(c, [lerp(.7, .15, k), lerp(-.1, -.35, k), lerp(8.4, 6.7, k)], [0, lerp(-.2, -.5, k), 0]);
    return { dof: { focus: c.position.z - .8, aperture: .0012, maxblur: .008 }, exposure: 1.12 };
  } };
}
// ---------- inside the mouth ----------
function shotMouth({ makeStage }) {
  const s = inside(makeStage, { bg: 0x5a1420 }), c = cam(46), gum = makeGum(); s.add(gum.root); s.userData.k.position.set(-2, 4.5, 7);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(12, 9), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, fog: false })); glow.position.set(0, .4, -9); s.add(glow);
  const back = new THREE.PointLight(0xcfeaff, 90, 18, 2); back.position.set(0, .8, -7); s.add(back);
  const pal = grid(90, 60, flesh(0xe0606c)); s.add(pal);
  pal.shape((u, v, o) => { const a = u * TAU, z = lerp(-7.2, 9, v), n = 1 - .28 * smooth(range(z, 2, 8)), ridge = Math.sin(a) > 0 ? .1 * Math.sin(z * 3.2) * Math.sin(a) : 0; o.set(Math.cos(a) * 4.1 * n, .5 + Math.sin(a) * (3.6 * n - ridge), z); });
  const tm = flesh(0xf0707e, { bumpMap: noiseTex(8, 256, 2400, 1, 4, [5, 9]), bumpScale: 3 }), tongue = grid(60, 80, tm); s.add(tongue);
  const ty = (x, z) => -1.75 + .35 * Math.cos(x * .5) - .28 * bump(x, .5) - .05 * (z - 1) ** 2 * .5 - (z > 4 ? (z - 4) ** 2 * .3 : 0);
  const tw = new THREE.MeshPhysicalMaterial({ color: 0xfffaf0, roughness: .15, clearcoat: 1 });
  for (const up of [1, -1]) for (let i = 0; i < 14; i++) { const a = Math.PI * (i + .5) / 14, x = Math.cos(a) * 3.35, z = -2.6 - Math.sin(a) * 4.1, w = i > 3 && i < 10 ? 1 : 1.15; const b = ball(.52, tw, [x, .5 + up * (up > 0 ? 2.05 : 2.25), z], [w, 1.25, .8]); b.rotation.y = a - Math.PI / 2; s.add(b); }
  const uv = ball(.42, flesh(0xe8606e), [0, 2.5, 5.2], [.8, 1.7, .8]); 
  const E = S[1] - W[0][0] + (W[0][0] - 1.7);
  return { scene: s, camera: c, update(t, T) {
    const out = easeIn(range(t, 4.35, 5.36)), z = kf(t, [[0, -3.2], [.8, -1.2], [2.4, .2], [4.35, .9]]) + out * 7, w = .12 * Math.sin(t * 9);
    tongue.shape((u, v, o) => { const x = lerp(-2.6, 2.6, u), zz = lerp(-6, 8, v); const e = Math.abs(x) / 2.6; o.set(x, ty(x, zz) - e ** 6 * 1.2 + .12 * Math.sin(zz * 1.1 - t * 5) - .22 * bump(Math.hypot(x, zz - z), 1), zz); });
    gum.root.position.set(.25 * Math.sin(t * 3.1), ty(0, z) + 1.12 + .08 * Math.sin(t * 6) + (t < .3 ? (1 - t / .3) * 1.2 : 0), z); gum.root.rotation.set(-.12 - out * .5, w * .8, w);
    const st = out * .35, L = .06 * wob(t, .3);
    gum.set({ mouth: talk(T), mood: t < 2.8 ? -1 : -1, worry: 1, brow: .9, look: [Math.sin(t * 2.2) * .5, t > 2.9 && t < 4 ? .5 : 0], blink: blinkAt(t, 1), arms: [2.1 + .5 * Math.sin(t * 13), 2.1 + .5 * Math.sin(t * 13 + 2)], squash: [1 - st * .4 + L, 1 - st * .3 - L, 1 + st] });
    const h = shake(t, 5); place(c, [h[0], .55 + h[1], 7.3], [0, -.25, 0]);
    return { exposure: 1.02, bloom: .5 };
  } };
}
// ---------- down the food pipe ----------
function shotPipe({ makeStage }) {
  const s = inside(makeStage, { bg: 0x70202c }), c = cam(38), gum = makeGum(); s.add(gum.root); s.fog = null;
  const inn = flesh(0xe2616e, { bumpMap: noiseTex(4, 256, 900, 3, 9, [1, 1]) }), wall = grid(56, 150, inn), rimL = grid(4, 150, flesh(0xf6a6a0)), rimR = grid(4, 150, flesh(0xf6a6a0)); s.add(wall, rimL, rimR);
  const bk = grid(40, 60, flesh(0x9c2f3d, { bumpMap: noiseTex(4, 256, 900, 3, 9, [1, 1]), clearcoat: .2 })); s.add(bk);
  return { scene: s, camera: c, update(t, T) {
    const y = -t * 3.4 - .9 * Math.sin(t * 2.2), pin = 1.95 + .12 * Math.sin(t * 6);
    const rad = yy => { const d = yy - y; return 1.18 - .3 * smooth(range(d, -1, -3)) - .72 * bump(d - pin, .75) - .2 * smooth(range(d, 2.4, 4)) - .3 * bump(d - 5.2, .8) + .055 * Math.sin(yy * 5.2) + .02 * Math.sin(yy * 11); };
    const Y = v => y + lerp(-7.5, 7.5, v), A = u => lerp(-.12, Math.PI + .12, u);
    wall.shape((u, v, o) => { const yy = Y(v), a = A(u), r = rad(yy) + .035 * Math.sin(a * 11 + yy * .4); o.set(Math.cos(a) * r, yy, -Math.sin(a) * r); }, (u, v, q) => { q[0] = u * 2; q[1] = Y(v) * .35; });
    [[rimL, Math.PI + .12], [rimR, -.12]].forEach(([m, a]) => m.shape((u, v, o) => { const yy = Y(v), r = rad(yy) + u * .42; o.set(Math.cos(a) * r, yy, -Math.sin(a) * r + .1 * Math.sin(u * Math.PI)); }, (u, v, q) => { q[0] = u; q[1] = Y(v) * .35; }));
    bk.shape((u, v, o) => { const x = lerp(-7, 7, u), yy = Y(v) * 1; o.set(x, yy, -2.4 + .3 * Math.sin(yy * 1.3 + x * .6)); }, (u, v, q) => { q[0] = u * 4; q[1] = Y(v) * .3; });
    const k = bump(Math.sin(t * 3), .5) * .06; gum.root.position.set(0, y, .12); gum.root.rotation.set(0, .22 * Math.sin(t * 1.7), .16 * Math.sin(t * 2.3));
    gum.set({ mouth: talk(T), mood: 1, blink: blinkAt(t), look: [.4 * Math.sin(t * 1.4), t > 2.8 ? -.5 : 0], brow: .3, arms: [2.75 + .15 * Math.sin(t * 9), t > 1.9 && t < 3.4 ? 1.9 + .35 * Math.sin(t * 10) : 2.75 - .15 * Math.sin(t * 9)], fwd: [0, 0], squash: [.98 - k, 1.05 + k * 1.4, .98] });
    s.userData.k.position.set(-3, y + 5, 9); s.userData.k.target.position.set(0, y, 0); s.userData.r.position.set(2.4, y - 2, 3);
    const h = shake(t, 5); place(c, [lerp(1.1, -.6, smooth(range(t, 0, 5))) + h[0], y + .5 + h[1], 8.2], [0, y - .1, 0]); return { bloom: .4 };
  } };
}
// ---------- stomach ----------
function stomachRoom(s, mat) {
  const m = grid(130, 90, mat); s.add(m);
  m.go = t => m.shape((u, v, o) => { const a = u * TAU, b = lerp(-1.5, 1.5, v), sq = 1 + .035 * Math.sin(t * 2.6 + b * 2), f = .24 * Math.sin(a * 13 + 1.3 * Math.sin(b * 5)) * Math.cos(b) + .1 * Math.sin(b * 16 + a * 3); const R = 6.2 * sq - f; o.set(Math.cos(a) * Math.cos(b) * R * .95, 1.2 + Math.sin(b) * R * .82, Math.sin(a) * Math.cos(b) * R * 1.35 + 3.4); });
  return m;
}
function breadSlice() {
  const h = new THREE.Shape(); h.moveTo(-.75, -.9); h.lineTo(.75, -.9); h.quadraticCurveTo(.92, -.9, .9, -.7); h.lineTo(.86, .25); h.bezierCurveTo(1.25, .5, 1.05, 1, .6, .98); h.bezierCurveTo(.3, 1.1, -.3, 1.1, -.6, .98); h.bezierCurveTo(-1.05, 1, -1.25, .5, -.86, .25); h.lineTo(-.9, -.7); h.quadraticCurveTo(-.92, -.9, -.75, -.9);
  const g = new THREE.Group(), cr = new THREE.Mesh(new THREE.ExtrudeGeometry(h, { depth: .34, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, curveSegments: 20 }), std(0xb5702f, { roughness: .8 }));
  const cm = new THREE.Mesh(new THREE.ExtrudeGeometry(h, { depth: .42, bevelEnabled: true, bevelSize: .03, bevelThickness: .04, curveSegments: 20 }), std(0xffe6b3, { roughness: .95, bumpMap: noiseTex(12, 256, 700, 2, 7, [1.4, 1.4]), bumpScale: 5 })); cm.scale.set(.88, .88, 1); cm.position.z = -.005; cr.castShadow = cm.castShadow = true; g.add(cr, cm); return g;
}
const mushMat = () => new THREE.MeshPhysicalMaterial({ color: 0xd9a55a, roughness: .5, clearcoat: .6, bumpMap: noiseTex(12, 256, 700, 3, 9, [2, 2]), bumpScale: 5 });
function mush(n, seed, spread = 1) { const g = new THREE.Group(), R = rng(seed), m = mushMat(); for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * spread; g.add(ball(.3 + R() * .32, m, [Math.cos(a) * r, R() * .25, Math.sin(a) * r * .7], [1.2, .62, 1.1], 24)); } return g; }
function shotStomach({ makeStage }) {
  const s = inside(makeStage, { bg: 0x5a1420, key: 34 }), c = cam(40), gum = makeGum(), room = stomachRoom(s, flesh(0xdc5a62, { bumpMap: noiseTex(4, 256, 900, 3, 9, [10, 6]) })); s.add(gum.root); s.fog = null;
  const acid = grid(70, 70, new THREE.MeshPhysicalMaterial({ color: 0xc6d84a, roughness: .08, side: THREE.DoubleSide, transparent: true, opacity: .8, clearcoat: 1, emissive: 0x6a7a10, emissiveIntensity: .35 })); s.add(acid);
  const br = breadSlice(), mu = mush(16, 4, .95); s.add(br, mu); const sp = drops(18, 6, acid.material, .1); s.add(sp);
  const R = rng(8), bb = []; for (let i = 0; i < 22; i++) { const b = ball(.08 + R() * .1, acid.material, [0, 0, 0], [1, 1, 1], 14); s.add(b); bb.push([b, (R() - .5) * 5, (R() - .5) * 4, R() * 2, .8 + R()]); }
  return { scene: s, camera: c, update(t, T) {
    room.go(t); const LAND = .42, fall = easeIn(range(t, 0, LAND)), wave = (x, z) => -1.0 + .06 * Math.sin(x * 2 + t * 3) + .05 * Math.sin(z * 2.6 - t * 2.4) + .2 * Math.exp(-Math.abs(t - LAND) * 2) * Math.cos(Math.hypot(x + .95, z) * 3 - (t - LAND) * 12) * (t > LAND ? 1 : 0);
    acid.shape((u, v, o) => { const x = lerp(-6, 6, u), z = lerp(-7, 11, v); o.set(x, wave(x, z), z); });
    const bo = .16 * wob(t, LAND, 11, 3), gy = lerp(6, -.35, fall) + bo * 1.5 + .05 * Math.sin(t * 2.4); gum.root.position.set(-.85, gy, .3); gum.root.rotation.set(0, .3 - .15 * Math.sin(t), .05 * Math.sin(t * 2.4)); sp.position.set(-1, -.8, .5); sp.at(t - LAND, 1.2);
    const pt = t > W[2][3] - S[2] && t < 4.6 ? 1 : 0, pe = smooth(range(t, 2.6, 2.95)) * (1 - smooth(range(t, 4.7, 5.1)));
    gum.set({ mouth: talk(T), blink: blinkAt(t, .8), mood: 1, look: [pe * .9, t < .5 ? .5 : -.1 * pe], brow: .4 + pe * .4, worry: pe * .5, arms: [.6 + .3 * Math.sin(t * 4) * (1 - pe), lerp(.6, 1.45, pe)], squash: [1 - bo * .6, 1 + bo, 1 - bo * .6] });
    const k = smooth(range(t, .9, 4.3)), p = Math.abs(Math.sin(t * 3.2)) * (1 - k) * .12; br.visible = k < .985; br.position.set(1.05, lerp(-.15, -1.15, k), .1); br.rotation.set(-.1 - k * .5, -.35, .12 + .05 * Math.sin(t * 2.4) - k * .2); br.scale.set(.92 + p + k * .15, .92 * (1 - k * .72) - p, .92 + k * .5);
    br.children[1].material.color.setHex(0xffe6b3).lerp(new THREE.Color(0xd9a55a), k); br.children[0].material.color.setHex(0xb5702f).lerp(new THREE.Color(0xc08a45), k);
    mu.position.set(1.0, -1.18 + .18 * k + .03 * Math.sin(t * 3), .3); mu.children.forEach((m, i) => { const q = smooth(range(k, .25 + i * .03, .6 + i * .025)); m.visible = q > .01; m.scale.set(1.2 * q, .62 * q * (1 + .12 * Math.sin(t * 5 + i)), 1.1 * q); });
    bb.forEach(([b, x, z, o, sp2]) => { const q = ((t * sp2 + o) % 1.3) / 1.3; b.position.set(x, -1.05 + .1 * q, z); b.scale.setScalar(.01 + Math.sin(q * Math.PI)); });
    const h = shake(t, 6 + 20 * Math.exp(-Math.abs(t - LAND) * 6)), z = easeInOut(range(t, 0, 5.4)); place(c, [lerp(-.4, .35, z) + h[0], lerp(1.5, .9, z) + h[1], lerp(11.4, 9.8, z)], [0.05, lerp(-.1, -.55, z), 0]); return { bloom: .45 };
  } };
}
function shotSquash({ makeStage }) {
  const s = inside(makeStage, { bg: 0x5a1420, key: 24 }), c = cam(36), gum = makeGum(), room = stomachRoom(s, flesh(0xdc5a62, { bumpMap: noiseTex(4, 256, 900, 3, 9, [10, 6]) })); s.add(gum.root); s.fog = null; room.go(0);
  const mk = () => grid(80, 50, flesh(0xea6a72, { bumpMap: noiseTex(4, 256, 900, 3, 9, [4, 4]) })), top = mk(), bot = mk(); s.add(top, bot); const lo = new THREE.PointLight(0xffe0d0, 60, 16, 1.7); lo.position.set(1.2, -.3, 6); s.add(lo);
  return { scene: s, camera: c, update(t, T) {
    const A = W[3][4] - S[3] - .1, B = A + .75, C = B + .75, q = smooth(range(t, A, B)) * (1 - easeOut(range(t, C, C + .14))), w = wob(t, C + .1, 15, 3.2) * .3, H = lerp(1, .42, q) + w, X = lerp(1, 1.22, q) - w * .5, floor = -1.1;
    const gy = floor + .02 + H; gum.root.position.set(0, gy, 0); gum.root.rotation.set(0, .12 * Math.sin(t * 1.5), 0);
    const surf = (sg, y0) => (u, v, o) => { const x = lerp(-5, 5, u), z = lerp(-5, 3.2, v), e = 1 - smooth(range(Math.abs(z + .2), 1.6, 3.4)); o.set(x, y0 + sg * (.14 * Math.sin(x * 3.1 + z) * Math.sin(z * 2.2 + 1) + (1 - e) * 1.6 + .05 * Math.sin(t * 3 + x)), z); };
    const ty = lerp(4.6, floor + 2 * H + .2, smooth(range(t, A - .55, A)) * (1 - easeOut(range(t, C, C + .5)))); top.shape(surf(1, t < A || q === 0 ? Math.max(ty, floor + 2.25) : floor + 2 * H + .1)); bot.shape(surf(-1, floor - .08));
    gum.set({ mouth: q > .5 ? talk(T) * .5 : talk(T), mood: q > .15 ? -1 : 1, look: [q > .1 ? 0 : .35 * Math.sin(t * 2), q > .1 ? .5 : t > A - .6 && t < A ? .9 : 0], blink: Math.max(blinkAt(t, 1.2), q * .45), brow: .5, worry: q, arms: [lerp(.7, 1.5, q) + (t > C ? .9 + .1 * Math.sin(t * 8) : 0) * smooth(range(t, C, C + .2)), t < .9 ? 1.2 : lerp(.7, 1.5, q) + (t > C ? .9 : 0) * smooth(range(t, C, C + .2))], fwd: [0, t < 1.4 ? .7 * smooth(range(t, .1, .35)) : 0], squash: [X, H, X] });
    const h = shake(t, 5 + q * 14); place(c, [h[0], .35 + h[1], lerp(8.6, 7.7, smooth(range(t, 0, 4)))], [0, .02, 0]); return { bloom: .4 };
  } };
}
function shotExit({ makeStage }) {
  const s = inside(makeStage, { bg: 0x3c0a14, key: 26 }), c = cam(40), gum = makeGum(); s.add(gum.root); s.fog = null;
  const wall = grid(120, 90, flesh(0xdf5d67, { bumpMap: noiseTex(4, 256, 900, 3, 9, [10, 5]) })); s.add(wall);
  const glow = new THREE.PointLight(0xffc27a, 0, 14, 1.6); s.add(glow); const end = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.MeshBasicMaterial({ color: 0xffb070 })); end.position.z = -13; s.add(end);
  const mu = mush(12, 9, 1); s.add(mu); const cx = .25, cy = .25;
  return { scene: s, camera: c, update(t, T) {
    const op = W[4][3] - S[4], o1 = easeInOut(range(t, op, op + .7)), g = easeInOut(range(t, W[4][5] - S[4] - .1, 5.5)), z = lerp(1.6, -7.5, g), R0 = lerp(.12, .86, o1);
    const rad = zz => R0 + .32 * bump(zz - z, 1.3) * smooth(range(z, .5, -1.5)) - .4 * o1 * bump(zz - z - 2.3, .9) * smooth(range(z, -1.5, -3.5));
    wall.shape((u, v, o) => { const a = u * TAU, k = 1 - v; let r, zz; if (k < .55) { const q = k / .55; zz = lerp(-13, -2.6, q); r = Math.max(.05, rad(zz)) + (.05 * Math.sin(zz * 5)); } else { const q = (k - .55) / .45; const f = q * q; zz = -2.6 + 1.1 * Math.sin(Math.min(1, q * 3) * Math.PI) * .55 + f * 8.5; r = Math.max(.05, rad(-2.6)) + q * 1.1 + f * 4.6; } const fd = 1 + (.09 + .1 * (1 - o1)) * Math.sin(a * 11 + zz * .3) * smooth(range(k, .3, .75)); o.set(cx + Math.cos(a) * r * fd, cy + Math.sin(a) * r * fd * 1.15, zz); });
    const st = smooth(range(z, 0, -2)) * (1 - .4 * smooth(range(z, -5, -7))), w = Math.sin(t * 9) * .03 * st, y = lerp(-.55, cy, smooth(range(g, .02, .3))), x = lerp(-.55, cx, smooth(range(g, .02, .3)));
    gum.root.position.set(x, y + .05 * Math.abs(Math.sin(t * 4)) * (1 - g), z); gum.root.rotation.set(0, lerp(.25, 0, g), 0);
    gum.set({ mouth: talk(T), mood: t < op ? -1 : 1, worry: t < op ? .9 : 0, brow: t > op ? .8 : .3, blink: blinkAt(t, .4), look: [t < op ? .4 * Math.sin(t * 3) : 0, t < op ? .2 : 0], arms: t < op ? [1.1, 1.1] : [lerp(2.2, 2.8, g), lerp(2.2, 2.8, g)], fwd: [0, 0], squash: [1 - .2 * st + w, 1 - .16 * st - w, 1 + .5 * st] });
    mu.position.set(lerp(1.35, cx, smooth(range(g, .1, .4))), lerp(-1.3, cy - .5, smooth(range(g, .1, .4))), z + lerp(.2, -1.5, smooth(range(g, 0, .3)))); mu.scale.setScalar(lerp(.95, .5, smooth(range(g, .1, .45)))); 
    glow.position.set(cx, cy, -4.2); glow.intensity = 6 * o1; end.visible = o1 > .05;
    const h = shake(t, 5), d = easeInOut(range(t, W[4][5] - S[4], 5.6)); place(c, [lerp(.0, cx, d) + h[0], lerp(.3, cy, d) + h[1], lerp(9.6, 3.6, d)], [lerp(0, cx, d), lerp(-.55, cy, d), -3]); return { bloom: .5 };
  } };
}
// ---------- intestine ----------
function shotGut({ makeStage }) {
  const s = inside(makeStage, { bg: 0x7a2430, key: 22 }), c = cam(48), gum = makeGum(); s.add(gum.root); s.fog = new THREE.Fog(0x7a2430, 8, 22);
  const tube = grid(80, 150, flesh(0xe8747a, { bumpMap: noiseTex(4, 256, 900, 3, 9, [1, 1]) })); s.add(tube);
  const N = 4200, vil = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.055, .2, 3, 8), flesh(0xec7f82, { bumpMap: null }), N), R = rng(3), vs = []; vil.frustumCulled = false; for (let i = 0; i < N; i++) vs.push([R() * TAU, R(), .7 + R() * .6]); s.add(vil);
  const mu = [0, 1, 2, 3, 4].map(i => { const m = ball(.32 + .1 * (i % 2), i % 2 ? mushMat() : std(0x7cb84a, { roughness: .4 }), [0, 0, 0], [1.2, .8, 1]); s.add(m); return m; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = V(0, 1, 0), n = V(0, 0, 0), P = V(0, 0, 0), SC = V(1, 1, 1);
  const cxy = z => [.9 * Math.sin(z * .22), .5 * Math.sin(z * .17 + 1)];
  return { scene: s, camera: c, update(t, T) {
    const gz = t * 3.6 + .55 * Math.sin(t * 4.2), rad = z => { const d = z - gz; return 1.95 - .5 * smooth(range(d, -.6, -2)) - .85 * bump(d + 2.5, .75) - .7 * bump(d + 5.4, .8) - .6 * bump(d + 8.3, .8) + .12 * Math.abs(Math.sin(z * 1.6)); };
    const Z = v => gz + lerp(-16, 9, v);
    tube.shape((u, v, o) => { const z = Z(v), q = cxy(z), a = u * TAU, r = rad(z) + .05 * Math.sin(a * 9 + z); o.set(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, z); }, (u, v, q) => { q[0] = u * 4; q[1] = Z(v) * .3; });
    vs.forEach(([a, f, k], i) => { const span = 22; let z = f * span; z += Math.floor((gz - 14 - z) / span + 1) * span; const r = rad(z) - .05, q = cxy(z); n.set(-Math.cos(a), -Math.sin(a), .35 * Math.sin(t * 5 + z)).normalize(); P.set(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, z); Q.setFromUnitVectors(up, n); SC.setScalar(k); M.compose(P, Q, SC); vil.setMatrixAt(i, M); }); vil.instanceMatrix.needsUpdate = true;
    const p = cxy(gz), k = .07 * Math.sin(t * 8.4); gum.root.position.set(p[0], p[1] - .35, gz); gum.root.rotation.set(-.05, .2 * Math.sin(t * 1.3), .14 * Math.sin(t * 2.1));
    gum.set({ mouth: talk(T), blink: blinkAt(t, 2), brow: .6, look: [.3 * Math.sin(t * 1.8), 0], arms: [2 + .5 * Math.sin(t * 6), 2 - .5 * Math.sin(t * 6)], squash: [1 - k, 1 - k * .5, 1 + k] });
    mu.forEach((m, i) => { const z = gz - 1.1 + .25 * i + .15 * Math.sin(t * 3 + i), q = cxy(z), a = [2.6, .5, 4.2, 5.5, 1.5][i]; m.position.set(q[0] + Math.cos(a) * 1.42, q[1] + Math.sin(a) * 1.3, z); m.rotation.set(t * 2 + i, t, 0); });
    const cz = gz + 5.9, cq = cxy(cz), h = shake(t, 5); s.userData.k.position.set(cq[0] - .6, cq[1] + .9, cz + .4); s.userData.k.target.position.copy(gum.root.position); s.userData.k.intensity = 170; s.userData.r.position.set(p[0] + .6, p[1] + .8, gz - 1.6); s.userData.r.intensity = 14;
    place(c, [cq[0] * .8 + p[0] * .2 + h[0], cq[1] + .2 + h[1], cz], [p[0], p[1] - .3, gz]); return { bloom: .4 };
  } };
}
// ---------- bathroom ----------
function shotDoor({ makeStage }) {
  const s = makeStage({ shadowSize: 5, sunDir: [-3, 6, 8], sun: 2.4 }), c = cam(36); s.userData.sky.visible = false; s.background = new THREE.Color(0x8fd3e6);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), std(0x8fd3e6, { roughness: .9 })); wall.position.set(0, 4, -.2); wall.receiveShadow = true; s.add(wall);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), std(0xf3e7d2, { roughness: .5 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .01, 5); fl.receiveShadow = true; s.add(fl);
  const fr = std(0xffffff, { roughness: .4 }), d = new THREE.Group(); s.add(d);
  const bx = (w, h, z, x, y, dp, m, p = s) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; p.add(b); return b; };
  bx(.3, 5.6, 0, -1.55, 2.8, .35, fr); bx(.3, 5.6, 0, 1.55, 2.8, .35, fr); bx(3.4, .3, 0, 0, 5.7, .35, fr);
  const dm = std(0xff9d5c, { roughness: .5 }), d2 = std(0xf08443, { roughness: .5 }); bx(2.8, 5.4, 0, 0, 2.75, .22, dm, d); bx(2, 1.7, .1, 0, 1.25, .08, d2, d);
  d.add(ball(.14, std(0xffe08a, { metalness: .9, roughness: .2 }), [1.1, 2.6, .28]));
  const sign = new THREE.Group(), blue = std(0x2f6fe0, { roughness: .35 }); sign.position.set(0, 3.95, .14); const pl = new THREE.Mesh(new THREE.CylinderGeometry(.72, .72, .06, 48), blue); pl.rotation.x = Math.PI / 2; sign.add(pl); // toilet icon
  bx(.2, .52, .06, -.28, .16, .06, fr, sign); sign.add(ball(.3, fr, [.08, -.08, .06], [1, .42, .2]), ball(.2, fr, [.02, -.25, .06], [.8, .9, .2])); bx(.3, .1, .06, 0, -.42, .06, fr, sign); d.add(sign);
  const bulb = new THREE.PointLight(0xfff0c0, 12, 8, 2); bulb.position.set(0, 5, 2.4); s.add(bulb);
  const mat = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, .08, 48), std(0xff6fae, { roughness: 1 })); mat.scale.z = .55; mat.position.set(0, .06, 1.3); mat.receiveShadow = true; s.add(mat);
  return { scene: s, camera: c, update(t) { const k = Math.exp(-(((t % .55) - .1) ** 2) * 180) * (t > .25 ? 1 : 0); d.position.set(.03 * Math.sin(t * 60) * k, 0, .05 * k); d.scale.set(1 + .025 * k, 1 - .012 * k, 1); sign.rotation.z = .12 * Math.sin(t * 34) * k; const h = shake(t, 3 + k * 6), z = smooth(range(t, 0, 1.6)); place(c, [lerp(-.7, 0, z) + h[0], 3 + h[1], lerp(13, 9.5, z)], [0, lerp(2.6, 2.9, z), 0]); return { bloom: .3, exposure: .95 }; } };
}
function shotBowl({ makeStage }) {
  const s = makeStage({ shadowSize: 6, sunDir: [-3, 9, 5], sun: 2.6 }), c = cam(40), gum = makeGum(); s.userData.sky.visible = false; s.background = new THREE.Color(0xbfe7f2); s.children.filter(q => q.material?.isShadowMaterial).forEach(q => q.visible = false);
  const por = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .12, clearcoat: 1, side: THREE.DoubleSide }), pr = [[.9, -3], [1.8, -2.4], [2.7, -1.2], [3.25, .2], [3.45, 1.2], [3.7, 1.55], [4.1, 1.6], [4.35, 1.3], [4.3, .6]].map(q => new THREE.Vector2(...q));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(60), 80), por); bowl.scale.z = 1.15; bowl.receiveShadow = true; s.add(bowl);
  const seat = new THREE.Mesh(new THREE.TorusGeometry(3.95, .34, 20, 80), std(0x54b8e0, { roughness: .25 })); seat.rotation.x = Math.PI / 2; seat.scale.set(1, 1.15, .6); seat.position.y = 1.75; seat.castShadow = seat.receiveShadow = true; s.add(seat);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40, 1, 1), std(0x8fd3e6, { roughness: .4 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -4; fl.receiveShadow = true; s.add(fl);
  const wm = new THREE.MeshPhysicalMaterial({ color: 0x37b6ee, side: THREE.DoubleSide, roughness: .06, transparent: true, opacity: .82, clearcoat: 1 }), wat = grid(60, 40, wm); s.add(wat);
  const sp = drops(34, 5, wm, .15); s.add(sp); s.add(gum.root);
  const ring = new THREE.Group(); for (let i = 0; i < 10; i++) { const q = new THREE.Mesh(new THREE.TorusGeometry(1.08, .3, 18, 12, TAU / 10), std(i % 2 ? 0xffffff : 0xffc933, { roughness: .3 })); q.rotation.z = i * TAU / 10; q.castShadow = q.receiveShadow = true; ring.add(q); } ring.rotation.x = Math.PI / 2; s.add(ring);
  return { scene: s, camera: c, update(t, T) {
    const L = .16, f = easeIn(range(t, -.1, L)), b = .5 * wob(t, L, 7, 1.7), fl2 = smooth(range(t, 3.3, 3.8));
    wat.shape((u, v, o) => { const a = u * TAU, r = v * 3.05; o.set(Math.cos(a) * r, -.35 + .05 * Math.sin(r * 4 - t * 5) + .3 * Math.exp(-Math.max(0, t - L) * 1.6) * (t > L ? 1 : 0) * Math.cos(r * 3.4 - (t - L) * 11) * bump(r, 3), Math.sin(a) * r * 1.13); });
    const y = lerp(5, .25, f) - b * .8 + .06 * Math.sin(t * 2.5); gum.root.position.set(0, y, 0); gum.root.rotation.set(-.32, .3 * Math.sin(t * 1.1), .1 * Math.sin(t * 2)); sp.position.set(0, -.2, .3); sp.at((t - L) * 1, 1.4);
    ring.visible = t > L + .5; ring.scale.setScalar(easeOut(range(t, L + .5, L + .8)) * 1.02 + .001); ring.position.set(0, y - .42, 0); ring.rotation.set(Math.PI / 2 - .12, .1 * Math.sin(t * 2), 0);
    const no = smooth(range(t, W[6][4] - 33.8 - .1, W[6][4] - 33.8 + .2)); gum.set({ mouth: Math.max(talk(T), t < .9 && t > L ? .3 : 0), blink: blinkAt(t, 1.9), brow: .7, look: [0, .35], arms: [lerp(2.3 + .3 * Math.sin(t * 7), 1.2, no), lerp(2.3 - .3 * Math.sin(t * 7), 2.2 + .45 * Math.sin(t * 11), no)], squash: [1 + b * .25, 1 - b * .35, 1 + b * .25] });
    const h = shake(t, 5 + 30 * Math.exp(-Math.abs(t - L) * 7)), z = smooth(range(t, 0, 5)); place(c, [lerp(-.9, .4, z) + h[0], lerp(6.6, 5.2, z) + h[1], lerp(10, 7.6, z)], [0, lerp(.1, -.1, z), 0]); return { bloom: .3, exposure: .88 };
  } };
}
// ---------- finale ----------
function shotEnd({ makeStage }) {
  const s = kitchen(makeStage), c = cam(36), gum = makeGum(), boy = makeBoy(); boy.root.position.set(-.5, 2.2, -2.9); boy.root.scale.setScalar(1.05); s.add(gum.root, boy.root);
  const ct = new THREE.Mesh(new THREE.BoxGeometry(16, .5, 5), std(0xf7f2ea, { roughness: .25 })); ct.position.set(0, -1.32, .3); ct.receiveShadow = true; s.add(ct); const fc = new THREE.Mesh(new THREE.BoxGeometry(16, 4, 4.8), std(0xc98a52)); fc.position.set(0, -3.5, .3); s.add(fc);
  const pals = [[-1.6, .5, .5, .55], [-1.05, -1, 1, .5], [1.35, -.9, .2, .6], [-2.0, -.6, .8, .45], [.3, -1.5, .4, .5]].map(([x, z, d, r], i) => { const g = makeGum({ bite: false, limbs: false }); g.root.scale.setScalar(r); s.add(g.root); return { g, x, z, d, r }; });
  const bin = new THREE.Group(); s.add(bin); const bm = std(0x3f7ff0, { roughness: .35, side: THREE.DoubleSide }), bo = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.78, 0], [1.08, 1.7], [1.2, 1.72], [1.2, 1.86], [1.02, 1.86], [.72, .1], [0, .1]].map(q => new THREE.Vector2(...q)), 56), bm); bo.castShadow = bo.receiveShadow = true; bin.add(bo); bin.position.set(1.05, -1.07, .9); bin.scale.setScalar(.88);
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = new THREE.Mesh(new THREE.CapsuleGeometry(.045, 1.05, 4, 8), std(0x2a5fc8)); r.position.set(Math.cos(a) * .955, .88, Math.sin(a) * .955); r.rotation.set(Math.sin(a) * .17, 0, -Math.cos(a) * .17); bin.add(r); }
  const pg = new THREE.SphereGeometry(1.16, 40, 20, 0, TAU, Math.PI * .66, Math.PI * .34), pp = pg.attributes.position, R = rng(2), nz = Array.from({ length: 41 }, () => R()); for (let i = 0; i < pp.count; i++) { const a = Math.atan2(pp.getZ(i), pp.getX(i)), k = 1 + .09 * Math.sin(a * 9) + .05 * Math.sin(a * 17 + pp.getY(i) * 6); pp.setXYZ(i, pp.getX(i) * k, pp.getY(i) + (pp.getY(i) > -.75 ? .12 * Math.sin(a * 7) : 0), pp.getZ(i) * k); } pg.computeVertexNormals();
  const paper = new THREE.Mesh(pg, std(0xfffdf5, { roughness: .7, side: THREE.DoubleSide, flatShading: true })); paper.castShadow = true; gum.root.add(paper);
  return { scene: s, camera: c, update(t, T) {
    const J = W[7][10] - S[7], a = range(t, J - .35, J + .45), hop = easeInOut(a), many = W[7][3] - S[7], sad = W[7][5] - S[7];
    const x = lerp(-.45, 1.05, hop), y = lerp(0, .98, hop) + Math.sin(a * Math.PI) * .9 + (a >= 1 ? .14 * wob(t, J + .45, 14, 5) : 0) - (a === 0 ? .0 : 0), z = lerp(1.3, .9, hop), w = Math.max(smooth(range(t, J + .75, J + .9)) - smooth(range(t, J + 1.35, J + 1.5)), 0), sc = lerp(.95, .76, hop);
    gum.root.position.set(x, y, z); gum.root.scale.setScalar(sc); gum.root.rotation.set(0, lerp(.12, -.12, hop), -Math.sin(a * Math.PI) * .5);
    paper.visible = t > J - .6; paper.scale.setScalar((.6 + .4 * easeOut(range(t, J - .6, J - .35))) * lerp(1, .86, hop));
    gum.set({ mouth: Math.max(talk(T), w * .35), wink: w, blink: a > 0 ? 0 : blinkAt(t, .5), mood: 1, worry: t > sad && t < J - .4 ? .6 : 0, brow: .4 + w * .3, look: [t > many && t < many + 1 ? -.7 : t > J - .6 && t < J ? .8 : 0, 0], arms: t < many ? [.8, 1.9 + .4 * Math.sin(t * 12)] : a > 0 ? [2.5, 2.5 - .5 * w] : [1.2, 1.2], squash: [1, 1 + .12 * Math.sin(a * TAU), 1] });
    pals.forEach(({ g, x, z, d, r }, i) => { const p = t - many + .15 - i * .13, k = p < 0 ? 0 : easeOut(range(p, 0, .22)) + .25 * wob(p, .2, 16, 6); g.root.visible = k > .01; g.root.scale.setScalar(r * Math.max(k, .01)); g.root.position.set(x, -1.07 + r * .98 + .12 * Math.abs(Math.sin(t * 5 + i)) , z); g.root.rotation.y = .25 * Math.sin(t * 2 + i); g.set({ blink: blinkAt(t, i * .7), mouth: .25 + .2 * Math.sin(t * 9 + i * 2), look: [t > J - .4 ? .8 : -x * .3, .1] }); });
    boy.set({ mouth: t > J ? .45 : 0, blink: blinkAt(t, 1.4), look: [.3, -.8], brow: t > J ? .8 : .2 }); boy.head.rotation.set(.22, .1, .05 * Math.sin(t * 2));
    const h = shake(t, 4), q = easeInOut(range(t, J - .3, J + .7)); place(c, [lerp(-.3, .5, q) + h[0], lerp(1.1, 1.3, q) + h[1], lerp(9.4, 9.2, q)], [lerp(-.2, .4, q), lerp(.45, .6, q), 0]); return { dof: { focus: c.position.z - 1.6, aperture: .0014, maxblur: .008 }, exposure: 1.1 };
  } };
}
export const SHOTS = [
  [1.7, shotBoy], [S[1] - .02, shotMouth], [S[2] - .02, shotPipe], [S[3] - .02, shotStomach], [S[4] - .02, shotSquash], [S[5] - .02, shotExit], [S[6] - .02, shotGut], [33.8, shotDoor], [S[7] - .02, shotBowl], [DURATION, shotEnd],
].map(([end, build], i, a) => ({ start: i ? a[i - 1][0] : 0, end, build }));
