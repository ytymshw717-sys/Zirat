#!/usr/bin/env node
// Zirat first-minute probe: a brand-new player (empty storage) from the first screen to 60s of battle.
// Saves a screenshot of every screen + battle at 0/5/15/30/60s, and lists observations:
// taps to battle, tap targets under 44px, visible text under 12px, hp/wave over time with an idle player.
// Usage: node tools/firstmin.js [--views land,port] [--out firstmin-out] [--path menu,play]
// Limits: headless SwiftShader; no real thumb, no sound, no reading speed, no real child. Feel = NOT ASSESSED.
const path = require('path'), fs = require('fs');
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { console.error('playwright missing'); process.exit(2); }
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const VIEWS = { land: { width: 844, height: 390 }, port: { width: 390, height: 844 }, w320: { width: 320, height: 640 } };
const VN = arg('views', 'land,port').split(',');
const PATH = arg('path', 'menu,play').split(',');
const OUT = path.resolve(arg('out', 'firstmin-out'));
const FILE = 'file://' + path.resolve(__dirname, '..', 'index.html');
fs.mkdirSync(OUT, { recursive: true });

// What a finger and an eye meet on this screen. Only elements actually on top at their centre count.
const scan = () => {
  const W = innerWidth, H = innerHeight, vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    if (!r.width || !r.height || s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0 || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) return null;
    const cx = Math.min(W - 1, Math.max(0, r.left + r.width / 2)), cy = Math.min(H - 1, Math.max(0, r.top + r.height / 2)), top = document.elementFromPoint(cx, cy);
    return top && (top === e || e.contains(top) || top.contains(e)) ? r : null; };
  const btn = [], small = [], tiny = [];
  document.querySelectorAll('[data-a],button').forEach(e => { const r = vis(e); if (!r) return;
    const t = (e.innerText || e.title || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 24);
    btn.push({ a: e.dataset.a || e.id || '', t, w: Math.round(r.width), h: Math.round(r.height) });
    if (Math.min(r.width, r.height) < 44) small.push((e.dataset.a || e.id || t || e.tagName) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = walker.nextNode())) { const s = n.textContent.trim(); if (s.length < 2) continue; const e = n.parentElement; if (!e) continue;
    const fs = parseFloat(getComputedStyle(e).fontSize); if (fs >= 12 || fs < 1) continue; if (!vis(e)) continue; tiny.push(Math.round(fs) + 'px: ' + s.slice(0, 30)); }
  return { btn, small: [...new Set(small)], tiny: [...new Set(tiny)].slice(0, 12) };
};

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const out = [];
  for (const vn of VN) {
    const c = await b.newContext({ viewport: VIEWS[vn], hasTouch: true, isMobile: true });
    const pg = await c.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(String(e).slice(0, 160)));
    const R = { view: vn, screens: [], battle: [], taps: 0, errs };
    try {
      const t0 = Date.now();
      await pg.goto(FILE); await pg.waitForTimeout(3500);
      let i = 0;
      const shot = async name => { const f = `${vn}_${String(i++).padStart(2, '0')}_${name}.png`; await pg.screenshot({ path: path.join(OUT, f) }); return f; };
      R.screens.push({ name: 'first screen', file: await shot('first'), at_ms: Date.now() - t0, ...(await pg.evaluate(scan)) });
      for (const a of PATH) {
        const ok = await pg.evaluate(a => { const e = document.querySelector('[data-a="' + a + '"]'); if (e) e.click(); return !!e; }, a);
        if (ok !== true) { R.screens.push({ name: 'skipped ' + a + ': button not on this screen (the game may have moved on by itself)' }); continue; }
        R.taps++; await pg.waitForTimeout(1200);
        R.screens.push({ name: 'after ' + a, file: await shot(a.replace(/[^a-z0-9]/gi, '_')), ...(await pg.evaluate(scan)) });
      }
      await pg.waitForFunction(() => window.__arena && window.__arena().state === 'play', null, { timeout: 45000 });
      R.to_battle_ms = Date.now() - t0;
      let tsec = 0;
      for (const sec of [0, 5, 15, 30, 60]) {
        const d = sec - tsec; tsec = sec;
        const s = await pg.evaluate(d => { const A = window.__arena(); if (d > 0 && A.state === 'play') A.sim(Math.round(d * 30), 1 / 30);
          const q = window.__arena(), p = q.ps[0] || {}; return { state: q.state, mode: q.mode, hp: Math.round(p.hp), mhp: p.mhp, wave: q.wave, score: q.score, enemies: q.enemies.length }; }, d);
        await pg.waitForTimeout(700);
        R.battle.push({ sec, ...s, file: await shot('battle_' + sec + 's') });
        if (s.state !== 'play') { R.screens.push({ name: 'battle ended at ~' + sec + 's (idle player)', file: await shot('end'), ...(await pg.evaluate(scan)) }); break; }
      }
      R.hud = await pg.evaluate(scan);
    } catch (e) { R.error = String(e).slice(0, 200); }
    out.push(R); await c.close();
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, 'firstmin.json'), JSON.stringify(out, null, 1));
  const L = ['# Zirat first-minute probe (new player, empty save)', ''];
  for (const R of out) {
    L.push(`## ${R.view}`, `- taps to battle: ${R.taps} · time to battle: ${R.to_battle_ms || '?'}ms (desktop CPU)${R.error ? ' · ERROR ' + R.error : ''}`, '');
    for (const s of R.screens) { L.push(`### ${s.name}${s.file ? ' (' + s.file + ')' : ''}`);
      if (s.btn) L.push(`- buttons on top: ${s.btn.map(x => (x.t || x.a) + ' ' + x.w + 'x' + x.h).join(' · ')}`);
      if (s.small && s.small.length) L.push(`- tap targets < 44px: ${s.small.join(', ')}`);
      if (s.tiny && s.tiny.length) L.push(`- text < 12px: ${s.tiny.join(' | ')}`); L.push(''); }
    L.push('### battle, idle player (no input)', '| sec | state | hp | wave | score | enemies | shot |', '|---|---|---|---|---|---|---|',
      ...R.battle.map(x => `| ${x.sec} | ${x.state} | ${x.hp}/${x.mhp} | ${x.wave} | ${x.score} | ${x.enemies} | ${x.file} |`), '');
    if (R.hud) { if (R.hud.small.length) L.push(`- HUD tap targets < 44px: ${R.hud.small.join(', ')}`); if (R.hud.tiny.length) L.push(`- HUD text < 12px: ${R.hud.tiny.join(' | ')}`); }
    if (R.errs.length) L.push('- JS errors: ' + R.errs.join(' | '));
    L.push('');
  }
  L.push('## NOT ASSESSED', '- whether a child understands what to do (look at the screenshots, then ask a real player)', '- real thumb reach and touch, reading speed, sound, real phone GPU');
  fs.writeFileSync(path.join(OUT, 'report.md'), L.join('\n'));
  console.log(L.join('\n'));
})();
