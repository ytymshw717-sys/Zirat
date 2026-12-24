#!/usr/bin/env node
// Motion contact sheets + numbers for the battle heroes: drives r3pose directly with a scripted path (deterministic, no game clock).
// Usage: node tools/motion/sheet.js [--file index.html] [--heroes 0,1,6] [--acts run,strafe,back,diag,idle,attack,stop,turn,death] [--out motion-out] [--cam game|side] [--n frames] [--every ticks]
const path = require('path'), fs = require('fs'), os = require('os'); const { chromium } = require('playwright');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const FILE = path.resolve(arg('file', path.join(__dirname, '..', '..', 'index.html'))), OUT = path.resolve(arg('out', 'motion-out')), CAM = arg('cam', 'side');
const HEROES = arg('heroes', '0,1,6').split(',').map(Number), ACTS = arg('acts', 'run,strafe,back,diag,idle,attack,stop,turn,death').split(',');
const NF = +arg('n', 10), EV = +arg('every', 0);
fs.mkdirSync(OUT, { recursive: true });
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'zmot-')), 'i.html'); let h = fs.readFileSync(FILE, 'utf8');
if (!h.includes('r3dbg:function(){return R3;}')) throw 'debug hook missing'; h = h.replace('r3dbg:function(){return R3;}', 'r3dbg:function(){return R3;},_h:r3hero,_p:r3pose'); fs.writeFileSync(tmp, h);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await b.newPage({ viewport: { width: 844, height: 390 } }), errs = [];
  pg.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  await pg.addInitScript(() => localStorage.setItem('heroes_arena_save', JSON.stringify({ best: 9, gold: 100, owned: [...Array(20).keys()], lv: {}, stars: {}, tr: {}, cl: {}, dm: 30, sk: {}, so: {}, ui: { s: [0], m: 'survive', mp: 0, d: 1 } })));
  await pg.goto('file://' + tmp); await pg.waitForTimeout(3500);
  for (const a of ['legal', 'menu', 'cat:md', 'sm:survive', 'play']) { await pg.evaluate(a => { const e = document.querySelector('[data-a="' + a + '"]'); e && e.click(); }, a); await pg.waitForTimeout(450); }
  await pg.waitForFunction(() => window.__arena().state === 'play' && G3.r3dbg() && G3.r3dbg().sc, null, { timeout: 60000 }); await pg.waitForTimeout(800);
  const rep = {};
  for (const i of HEROES) for (const act of ACTS) {
    const r = await pg.evaluate(({ i, act, CAM, NF, EV }) => {
      const W = 200, H = 230, N = NF, R3 = G3.r3dbg(); let S = window.__S;
      if (!S) { S = window.__S = {}; S.r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); S.r.setSize(W, H); S.sc = new THREE.Scene(); S.sc.background = new THREE.Color('#7f9bb5'); S.sc.add(new THREE.HemisphereLight('#ffffff', '#667788', .8)); const d = new THREE.DirectionalLight('#fff', .9); d.position.set(3, 6, 5); S.sc.add(d); S.fl = new THREE.GridHelper(40, 80, '#445', '#5b7389'); S.sc.add(S.fl); S.cam = new THREE.PerspectiveCamera(30, W / H, .1, 50); S.T = 1000; }
      const CH = window.__arena().CH, ch = Object.assign({}, CH[i]); ch.idx = i; ch.skn = 0;
      const pl = { x: 480, y: 270, r: 14, ch, fx: 1, fy: 0, dir: 1, walk: 0, hp: 100, mhp: 100, i: 9, atk: 0, shN: 0, sup: 0 };
      const key = { t: i + act + Math.random() }, e = G3._h(key, ch); S.sc.add(e.g); e.ring.visible = false;
      const c = document.createElement('canvas'); c.width = W * N; c.height = H; const x = c.getContext('2d'), dt = 1 / 60, sp = ch.sp; let k = 0, shots = 0;
      const V = new THREE.Vector3(), slide = [], jerk = [], last = [null, null]; let pa = null, va = null;
      const dirs = { run: [1, 0], strafe: [0, 1], strafeL: [0, -1], back: [-1, 0], diag: [.707, .707] };
      const T0 = dirs[act] ? 100 : act === 'idle' || act === 'attack' || act === 'death' ? 30 : 60, every = EV || { idle: 9, attack: 4, death: 6, stop: 4, turn: 5 }[act] || 4, moving = f => dirs[act] || (act === 'stop' ? (f < T0 + 8 ? [1, 0] : null) : act === 'turn' ? (f < T0 + 8 ? [1, 0] : [-1, 0]) : null);
      for (let f = 0; f < T0 + every * N; f++) {
        S.T += dt; const m = moving(f); if (m) { pl.x += m[0] * sp * dt; pl.y += m[1] * sp * dt; pl.walk += dt * 10; if (act === 'turn') { pl.fx = m[0]; pl.fy = m[1]; } }
        if (act === 'attack' && f === T0) { pl.atk = .15; pl.shN++; } if (pl.atk > 0) pl.atk -= dt; if (act === 'death' && f === T0) pl.hp = 0;
        G3._p(e, pl, S.T, false); e.ring.visible = e.aura.visible = e.shield.visible = e.spin.visible = false; e.g.updateMatrixWorld(true);
        if (f >= 40 && dirs[act]) { // sole points
          const bs = [0, 1].map(q => { const ft = e.v.foot && e.v.foot[q], kn = e.v.knee[q], ky = e.v.legs[q].position.y + kn.position.y; return ft ? ft.localToWorld(V.set(0, -(ky + ft.position.y) + .02, .06)).clone() : kn.localToWorld(V.set(0, -ky + .02, .06)).clone(); });
          const q = bs[0].y < bs[1].y ? 0 : 1; if (last[q]) slide.push([bs[q].y, Math.hypot(bs[q].x - last[q].x, bs[q].z - last[q].z) / dt / (sp / 40), (bs[q].x - last[q].x) / dt / (sp / 40), (bs[q].z - last[q].z) / dt / (sp / 40), q]); last[0] = bs[0]; last[1] = bs[1]; }
        if (f >= T0 && (f - T0) % every === 0 && k < N) { const px = e.g.position; S.fl.position.set(0, 0, 0);
          if (CAM === 'game') { S.cam.position.set(px.x, 6, px.z + 5); S.cam.lookAt(px.x, .7, px.z); } else { S.cam.position.set(px.x + 1.4, 1.5, px.z + 4.6); S.cam.lookAt(px.x, .78, px.z); }
          S.r.render(S.sc, S.cam); x.drawImage(S.r.domElement, k * W, 0); k++; }
      }
      S.sc.remove(e.g); R3.ents.delete(key); const gy = Math.min(...slide.map(q => q[0])), pl2 = slide.filter(q => q[0] < gy + .035).map(q => q[1]).sort((a, b) => a - b);   // only frames where the sole is on the floor
      return { img: c.toDataURL('image/jpeg', .9), slide: slide.length ? +pl2[pl2.length >> 1].toFixed(2) : null, dbg: slide.slice(0, 60).map(q => q.map(v => +v.toFixed(2)).join('/')), low: slide.length ? +gy.toFixed(3) : 0 };
    }, { i, act, CAM, NF, EV });
    fs.writeFileSync(path.join(OUT, `${act}_${i}.jpg`), Buffer.from(r.img.split(',')[1], 'base64')); if (process.env.DBG) console.log(i, act, r.dbg.join('  ')); if (r.slide != null) (rep[i] = rep[i] || {})[act] = r.slide + ' @y' + r.low;
  }
  console.log('foot slide while planted, as a share of body speed (0 = planted, 1 = skating):'); console.log(JSON.stringify(rep, null, 0)); console.log('errs', errs); await b.close(); process.exit(errs.length ? 1 : 0);
})();
