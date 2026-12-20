#!/usr/bin/env node
// Zirat perf probe: measures what CAN be measured headless and marks the rest NOT ASSESSED.
// Usage: node tools/perf.js [--modes survive,team] [--out perf-out] [--compare perf-before/perf.json] [--hero 0]
// Honest limits: SwiftShader (CPU rendering), so real FPS on a phone is NOT measured here.
// Counters that do not depend on the GPU (draw calls, triangles, WebGL contexts, heap, sim cost, file weight) are stable
// enough to compare one version with the next.
const path = require('path'), fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('playwright missing'); process.exit(2); }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const MODES = arg('modes', 'survive,team').split(',');
const HERO = +arg('hero', 0);
const OUT = path.resolve(arg('out', 'perf-out'));
const CMP = arg('compare', null);
const HTML = path.resolve(__dirname, '..', 'index.html');
const FILE = 'file://' + HTML;
fs.mkdirSync(OUT, { recursive: true });

// ---- 1. file weight (static) ----
function fileWeight() {
  const s = fs.readFileSync(HTML, 'utf8');
  const total = Buffer.byteLength(s);
  const byMime = {}; let b64 = 0;
  for (const m of s.matchAll(/data:([a-z0-9.+\/-]+);base64,([A-Za-z0-9+\/=]+)/g)) {
    const n = m[2].length; b64 += n; byMime[m[1]] = (byMime[m[1]] || 0) + n;
  }
  let script = 0; for (const m of s.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) script += m[1].length;
  return { total_mb: +(total / 1048576).toFixed(2), base64_mb: +(b64 / 1048576).toFixed(2), script_mb: +(script / 1048576).toFixed(2),
    base64_by_type_mb: Object.fromEntries(Object.entries(byMime).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / 1048576).toFixed(2)])) };
}

// Injected before the page runs: counts WebGL contexts and draw calls per animation frame.
const PROBE = () => {
  const P = window.__perf = { ctx: 0, draws: 0, tris: 0, frames: [], long: [], rec: false };
  const gc = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (t, o) { const c = gc.call(this, t, o); if (c && /webgl/.test(t) && !this.__pc) { this.__pc = 1; P.ctx++; } return c; };
  const wrap = (C) => { if (!C) return; const de = C.prototype.drawElements, da = C.prototype.drawArrays;
    const dei = C.prototype.drawElementsInstanced, dai = C.prototype.drawArraysInstanced;
    C.prototype.drawElements = function (m, n, t, o) { P.draws++; if (m === 4) P.tris += n / 3; return de.apply(this, arguments); };
    C.prototype.drawArrays = function (m, f, n) { P.draws++; if (m === 4) P.tris += n / 3; return da.apply(this, arguments); };
    if (dei) C.prototype.drawElementsInstanced = function (m, n, t, o, k) { P.draws++; if (m === 4) P.tris += n / 3 * k; return dei.apply(this, arguments); };
    if (dai) C.prototype.drawArraysInstanced = function (m, f, n, k) { P.draws++; if (m === 4) P.tris += n / 3 * k; return dai.apply(this, arguments); }; };
  wrap(window.WebGLRenderingContext); wrap(window.WebGL2RenderingContext);
  const tick = () => { if (P.rec) { P.frames.push([P.draws, Math.round(P.tris)]); } P.draws = 0; P.tris = 0; requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  try { new PerformanceObserver(l => l.getEntries().forEach(e => P.long.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); } catch (e) {}
};

const click = (pg, a) => pg.evaluate(a => { const e = document.querySelector('[data-a="' + a + '"]'); if (e) e.click(); return !!e; }, a);
const stats = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return { avg: Math.round(a.reduce((p, c) => p + c, 0) / a.length), p95: s[Math.floor(s.length * .95)], max: s[s.length - 1] }; };

async function sample(pg, ms) {
  await pg.evaluate(() => { window.__perf.frames = []; window.__perf.rec = true; });
  await pg.waitForTimeout(ms);
  return pg.evaluate(() => { const P = window.__perf; P.rec = false; const f = P.frames.filter(x => x[0] > 0);
    return { frames: f.length, draws: f.map(x => x[0]), tris: f.map(x => x[1]), ctx: P.ctx,
      heap_mb: performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) : null }; });
}

(async () => {
  const rep = { when: new Date().toISOString(), netver: null, file: fileWeight(), load: {}, menu: {}, modes: {}, not_assessed: [
    'FPS and frame time on a real phone (GPU): headless uses SwiftShader',
    'Battery, heat, memory pressure on iOS/Android', 'Network latency online'] };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'] });
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const pg = await c.newPage(); const errs = [];
  pg.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await pg.addInitScript(PROBE);
  await pg.addInitScript(h => localStorage.setItem('heroes_arena_save', JSON.stringify({ best: 0, quests: 0, gold: 100, owned: [0,1,2,3,4,5,6,7,8,9,10], lv: {}, stars: {}, tr: {}, xp: 0, cl: {}, dm: 30, sk: {}, so: {}, ui: { s: [h], m: 'survive', mp: 0, d: 1 } })), HERO);

  const t0 = Date.now();
  await pg.goto(FILE, { waitUntil: 'load' });
  rep.load.load_event_ms = Date.now() - t0;
  await pg.waitForFunction(() => document.querySelector('[data-a="legal"],[data-a="menu"]'), null, { timeout: 60000 }).catch(() => {});
  rep.load.first_button_ms = Date.now() - t0;
  const nav = await pg.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return n ? { dcl_ms: Math.round(n.domContentLoadedEventEnd), parse_ms: Math.round(n.domInteractive) } : {}; });
  Object.assign(rep.load, nav);
  rep.netver = await pg.evaluate(() => window.__NETVER || null);
  await pg.waitForTimeout(2500);
  for (const a of ['legal', 'menu']) { await click(pg, a); await pg.waitForTimeout(450); }
  const m0 = await sample(pg, 3000);
  rep.menu = { webgl_contexts: m0.ctx, heap_mb: m0.heap_mb, draws: stats(m0.draws), tris: stats(m0.tris), frames_sampled: m0.frames };
  await c.close();

  for (const m of MODES) {
    const cc = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    const p = await cc.newPage(); p.on('pageerror', e => errs.push(m + ': ' + String(e).slice(0, 160)));
    await p.addInitScript(PROBE);
    await p.addInitScript(h => localStorage.setItem('heroes_arena_save', JSON.stringify({ best: 0, quests: 0, gold: 100, owned: [0,1,2,3,4,5,6,7,8,9,10], lv: {}, stars: {}, tr: {}, xp: 0, cl: {}, dm: 30, sk: {}, so: {}, ui: { s: [h], m: 'survive', mp: 0, d: 1 } })), HERO);
    const r = {};
    try {
      await p.goto(FILE); await p.waitForTimeout(3500);
      for (const a of ['legal', 'menu', 'cat:md', 'sm:' + m]) { await click(p, a); await p.waitForTimeout(450); }
      const tp = Date.now(); await click(p, 'play');
      await p.waitForFunction(() => window.__arena && window.__arena().state === 'play', null, { timeout: 45000 });
      r.enter_battle_ms = Date.now() - tp;
      await p.waitForTimeout(1000);
      const s1 = await sample(p, 3000);
      // sim cost: pure game logic per frame, no rendering. Relative number: compare versions on the same machine.
      const sim = await p.evaluate(() => { const t = performance.now(); window.__arena().sim(300, 1 / 30); const ms = performance.now() - t; const q = window.__arena(); return { ms_per_frame: +(ms / 300).toFixed(3), state: q.state, enemies: q.enemies.length, parts: q.parts.length }; });
      const s2 = await sample(p, 3000);
      Object.assign(r, { webgl_contexts: s2.ctx, heap_mb_start: s1.heap_mb, heap_mb_after_10s: s2.heap_mb,
        draws: stats(s1.draws.concat(s2.draws)), tris: stats(s1.tris.concat(s2.tris)), sim, frames_sampled: s1.frames + s2.frames });
    } catch (e) { r.error = String(e).slice(0, 200); }
    rep.modes[m] = r; await cc.close();
  }
  await b.close();
  rep.js_errors = [...new Set(errs)].slice(0, 8);
  fs.writeFileSync(path.join(OUT, 'perf.json'), JSON.stringify(rep, null, 1));

  // ---- report ----
  let old = null; if (CMP && fs.existsSync(CMP)) old = JSON.parse(fs.readFileSync(CMP, 'utf8'));
  const d = (now, was) => (was == null || now == null) ? '' : ` (was ${was}${now > was * 1.1 ? ' ▲' : now < was * 0.9 ? ' ▼' : ''})`;
  const L = ['# Zirat perf report', '', `NETVER ${rep.netver} · ${rep.when}`, '',
    '## File', `- total ${rep.file.total_mb}MB${d(rep.file.total_mb, old && old.file.total_mb)}, base64 assets ${rep.file.base64_mb}MB, script ${rep.file.script_mb}MB`,
    `- base64 by type: ${Object.entries(rep.file.base64_by_type_mb).map(([k, v]) => k + ' ' + v + 'MB').join(', ')}`, '',
    '## Load (desktop CPU, file://; a phone is slower)', `- load event ${rep.load.load_event_ms}ms${d(rep.load.load_event_ms, old && old.load.load_event_ms)}, first button ${rep.load.first_button_ms}ms`, '',
    '## Menu', `- WebGL contexts ${rep.menu.webgl_contexts}${d(rep.menu.webgl_contexts, old && old.menu.webgl_contexts)}, heap ${rep.menu.heap_mb}MB, draw calls/frame avg ${rep.menu.draws && rep.menu.draws.avg}${d(rep.menu.draws && rep.menu.draws.avg, old && old.menu.draws && old.menu.draws.avg)}`, '',
    '## Battle', '| mode | contexts | draws avg/p95 | tris avg | heap start→10s MB | sim ms/frame | enter ms |', '|---|---|---|---|---|---|---|'];
  for (const [m, r] of Object.entries(rep.modes)) {
    if (r.error) { L.push(`| ${m} | error: ${r.error} |||||| `); continue; }
    const o = old && old.modes && old.modes[m];
    L.push(`| ${m} | ${r.webgl_contexts} | ${r.draws && r.draws.avg}/${r.draws && r.draws.p95}${d(r.draws && r.draws.avg, o && o.draws && o.draws.avg)} | ${r.tris && r.tris.avg} | ${r.heap_mb_start}→${r.heap_mb_after_10s} | ${r.sim.ms_per_frame}${d(r.sim.ms_per_frame, o && o.sim && o.sim.ms_per_frame)} | ${r.enter_battle_ms} |`);
  }
  L.push('', '## NOT ASSESSED', ...rep.not_assessed.map(x => '- ' + x));
  if (rep.js_errors.length) L.push('', '## JS errors', ...rep.js_errors.map(x => '- ' + x));
  fs.writeFileSync(path.join(OUT, 'report.md'), L.join('\n'));
  console.log(L.join('\n'));
})();
