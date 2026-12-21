#!/usr/bin/env node
// Zirat QA harness: plays every mode headless, checks for errors/NaN/stuck state, saves screenshots + report.
// v129 fix: the bot never attacked (e.team !== p.team is false when both are undefined), owned now holds all 20 heroes,
// and the bot keeps its distance by the hero's range.
// Usage: node tools/qa.js [--open] [--modes survive,team] [--views land,port,w320] [--steps 6] [--out qa-out] [--hero 0]
// Honest limits: SwiftShader (no GPU), simulated clock via __arena().sim, no real touch device, no real online peers.
const path = require('path'), fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('playwright missing: npm i playwright (or set NODE_PATH)'); process.exit(2); }

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ALL_MODES = ['survive', 'team', 'siege', 'boss', 'heist', 'gems', 'hot', 'ball', 'show'];
const MODES = arg('modes', ALL_MODES.join(',')).split(',');
const VIEWS = { land: { width: 844, height: 390 }, port: { width: 390, height: 844 }, w320: { width: 320, height: 640 } };
const VIEWNAMES = arg('views', 'land').split(',');
const STEPS = +arg('steps', 6);            // each step = 300 sim frames @30fps (10s game time)
const HERO = +arg('hero', 0);
const OPEN = process.argv.includes('--open');   // remove rocks/bushes after start: compares heroes without the bot's lack of pathfinding
const OUT = path.resolve(arg('out', 'qa-out'));
const FILE = 'file://' + path.resolve(__dirname, '..', 'index.html');
fs.mkdirSync(OUT, { recursive: true });

const click = (pg, a) => pg.evaluate(a => { const e = document.querySelector('[data-a="' + a + '"]'); if (e) e.click(); return !!e; }, a);

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const results = [];
  for (const vn of VIEWNAMES) for (const m of MODES) {
    const r = { view: vn, mode: m, ok: true, issues: [], steps: [] };
    const c = await b.newContext({ viewport: VIEWS[vn], hasTouch: true, isMobile: true });
    const pg = await c.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push('pageerror: ' + String(e).slice(0, 200)));
    pg.on('console', x => { if (x.type() === 'error' && !/manifest|favicon|ERR_FILE_NOT_FOUND|peerjs|Failed to load resource/i.test(x.text())) errs.push('console: ' + x.text().slice(0, 160)); });
    try {
      await pg.addInitScript(h => localStorage.setItem('heroes_arena_save', JSON.stringify({ best: 0, quests: 0, gold: 100, owned: [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19], lv: {}, stars: {}, tr: {}, xp: 0, cl: {}, dm: 30, sk: {}, so: {}, ui: { s: [h], m: 'survive', mp: 0, d: 1 } })), HERO);
      await pg.goto(FILE); await pg.waitForTimeout(3500);
      for (const a of ['legal', 'menu', 'cat:md', 'sm:' + m]) { if (!(await click(pg, a))) r.issues.push('button not found: ' + a); await pg.waitForTimeout(450); }
      if (!(await click(pg, 'play'))) r.issues.push('play button not found');
      await pg.waitForFunction(() => window.__arena && window.__arena().state === 'play', null, { timeout: 45000 });
      await pg.waitForTimeout(1200);
      if (OPEN) await pg.evaluate(() => { const A = window.__arena(); if (A.obs) A.obs.length = 0; if (A.bushes) A.bushes.length = 0; });
      const gotMode = await pg.evaluate(() => window.__arena().mode);
      if (gotMode !== m) r.issues.push(`wrong mode: wanted ${m}, game is running ${gotMode}`);
      r.mode_actual = gotMode;
      await pg.screenshot({ path: path.join(OUT, `${vn}_${m}_start.png`) });
      await pg.evaluate(() => { window.__bot0 = p => { const A = window.__arena(); let best = null, bd = 1e9; const T = [].concat(A.enemies || [], A.tb || [], A.structs || []).filter(e => e && e !== p && isFinite(e.x) && isFinite(e.y) && !e.dead && !(e.hp <= 0) && (p.team == null || e.team !== p.team)); for (const e of T) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } } if (!best) return { x: 0, y: 0, a: false, s: false, u: false, g: false }; const dx = best.x - p.x, dy = best.y - p.y, l = Math.hypot(dx, dy) || 1; const R0 = Math.min(110, (p.ch.rng || 110) * .8); const k = bd > R0 ? 1 : (bd < Math.min(50, R0 * .5) ? -.6 : 0); return { x: dx / l * k, y: dy / l * k, a: true, s: Math.random() < .12, u: Math.random() < .03, g: Math.random() < .03 }; }; });
      let prevScore = -1, flat = 0;
      for (let k = 0; k < STEPS; k++) {
        const s = await pg.evaluate(() => { const st = window.__arena().sim(300, 1 / 30); const q = window.__arena(), p = q.ps[0]; const nums = [p.x, p.y, p.hp]; return { st, hp: Math.round(p.hp), en: q.enemies.length, wave: q.wave, score: q.score, coins: q.coins, bad: nums.some(v => !isFinite(v)) || q.enemies.some(e => !isFinite(e.x) || !isFinite(e.y)) || q.shots.some(x => !isFinite(x.x) || !isFinite(x.y)), parts: q.parts.length, shots: q.shots.length, ch: p.ch.n, mhp: p.mhp }; });
        r.steps.push(s);
        if (s.bad) r.issues.push(`NaN/Infinity at step ${k}`);
        if (s.parts > 1500) r.issues.push(`particle pile-up ${s.parts} at step ${k}`);
        if (s.score === prevScore && s.st === 'play') flat++; else flat = 0; prevScore = s.score;
        if (flat >= 3 && (m === 'survive' || m === 'boss')) r.issues.push(`score flat for ${flat} steps (30s game time): bot/objective stuck?`);
        if (s.st !== 'play') { if (k === 0) r.issues.push(`game left play state within first 10s (state=${s.st})`); break; }
      }
      await pg.waitForTimeout(800);
      await pg.screenshot({ path: path.join(OUT, `${vn}_${m}_end.png`) });
      r.overlay = await pg.evaluate(() => { const o = document.getElementById('ov'); return o && !o.classList.contains('hide') ? o.innerText.slice(0, 100).replace(/\n/g, ' | ') : null; });
      // layout: nothing may overflow horizontally
      const ov = await pg.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (ov > 2) r.issues.push(`horizontal overflow ${ov}px`);
      const clipped = await pg.evaluate(() => { const W = innerWidth, H = innerHeight, bad = []; document.querySelectorAll('button,[data-a]').forEach(e => { const b = e.getBoundingClientRect(), cs = getComputedStyle(e); if (!b.width || cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return; if (b.left < -2 || b.top < -2 || b.right > W + 2 || b.bottom > H + 2) bad.push((e.dataset.a || e.id || e.className || e.tagName).toString().slice(0, 20)); }); return bad.slice(0, 5); });
      if (clipped.length) r.issues.push('controls outside screen: ' + clipped.join(','));
    } catch (e) { r.issues.push('exception: ' + String(e).slice(0, 200)); }
    r.errs = [...new Set(errs)].slice(0, 5); if (r.errs.length) r.issues.push(`${r.errs.length} JS errors`);
    r.ok = r.issues.length === 0;
    const last = r.steps[r.steps.length - 1] || {};
    console.log(`${r.ok ? 'PASS' : 'FAIL'} ${vn}/${m} state=${last.st} wave=${last.wave} score=${last.score} hp=${last.hp}${r.issues.length ? ' :: ' + r.issues.join('; ') : ''}`);
    results.push(r); await c.close();
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(results, null, 1));
  const fails = results.filter(r => !r.ok);
  const md = ['# Zirat QA report', '', `${results.length - fails.length}/${results.length} passed`, '', '| view | mode | result | notes |', '|---|---|---|---|', ...results.map(r => `| ${r.view} | ${r.mode} | ${r.ok ? 'PASS' : 'FAIL'} | ${r.issues.join('; ') || (r.overlay || '')} |`), '', 'Not covered: real phone GPU/touch, real online peers, audio, long sessions.'];
  fs.writeFileSync(path.join(OUT, 'report.md'), md.join('\n'));
  console.log(`\n${results.length - fails.length}/${results.length} passed -> ${path.join(OUT, 'report.md')}`);
  process.exit(fails.length ? 1 : 0);
})();
