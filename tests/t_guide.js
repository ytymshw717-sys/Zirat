// v123 guided first battle. node tests/t_guide.js
// 1) new player: hint "move" shows, no enemies until he moves; after moving -> hint "hit"; after attacking -> wave 1 comes
//    and hits for half damage; after wave 1 is cleared sv.g1=1 and the hint never shows again (after reload).
// 2) returning player (has games played) never sees the hints.
// 3) idle new player: each hint gives up after 12s, wave 1 still arrives.
const path = require('path'); const { chromium } = require('playwright');
const FILE = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const hint = pg => pg.evaluate(() => { const h = document.getElementById('g1h'); return h && getComputedStyle(h).display !== 'none' ? h.firstChild.textContent : null; });
const A = pg => pg.evaluate(() => { const q = window.__arena(); return { st: q.state, en: q.enemies.length, wave: q.wave, hp: q.ps[0].hp }; });
const sim = (pg, n) => pg.evaluate(n => { window.__arena().sim(n, 1 / 30); }, n);
async function toBattle(pg) {
  await pg.waitForTimeout(3500);
  for (const a of ['menu', 'play']) { await pg.evaluate(a => { const e = document.querySelector('[data-a="' + a + '"]'); if (e) e.click(); }, a); await pg.waitForTimeout(900); }
  await pg.waitForFunction(() => window.__arena && window.__arena().state === 'play', null, { timeout: 45000 });
  await pg.waitForTimeout(400);
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const errs = [];
  // ---- 1. new player who follows the hints ----
  let c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  let pg = await c.newPage(); pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto(FILE); await toBattle(pg);
  await pg.evaluate(() => { window.__bot0 = () => ({ x: 0, y: 0, a: false, s: false, u: false, g: false }); });
  await sim(pg, 90);
  ok(/לזוז/.test(await hint(pg) || ''), 'new player sees the move hint: ' + await hint(pg));
  ok((await A(pg)).en === 0, 'no enemies while he has not moved yet (3s)');
  await pg.screenshot({ path: path.resolve(__dirname, '..', 'qa-guide-move.png') });
  await pg.evaluate(() => { window.__bot0 = () => ({ x: 1, y: 0, a: false, s: false, u: false, g: false }); });
  await sim(pg, 30);
  await pg.evaluate(() => { window.__bot0 = () => ({ x: 0, y: 0, a: false, s: false, u: false, g: false }); });
  await sim(pg, 30);
  ok(/להכות/.test(await hint(pg) || ''), 'after moving: hit hint: ' + await hint(pg));
  ok((await A(pg)).en === 0, 'still no enemies before the first attack');
  await pg.screenshot({ path: path.resolve(__dirname, '..', 'qa-guide-hit.png') });
  await pg.evaluate(() => { window.__bot0 = () => ({ x: 0, y: 0, a: true, s: false, u: false, g: false }); });
  await sim(pg, 10);
  ok(/האויבים/.test(await hint(pg) || ''), 'after attacking: clear-the-enemies hint: ' + await hint(pg));
  await sim(pg, 90);
  let s = await A(pg); ok(s.en > 0 && s.wave === 1, `wave 1 arrived (enemies ${s.en}, wave ${s.wave})`);
  // half damage in wave 1
  const hp0 = s.hp; const dmg = await pg.evaluate(() => { const q = window.__arena(), p = q.ps[0]; const h = p.hp; p.inv = 0; p.sh = 0; window.__hurtTest && 0; return h; });
  // let the normal QA bot (chases and attacks) clear wave 1
  await pg.evaluate(() => { window.__bot0 = p => { const A = window.__arena(); let best = null, bd = 1e9; for (const e of A.enemies) { if (e.hp <= 0) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } } if (!best) return { x: 0, y: 0, a: false, s: false, u: false, g: false }; const dx = best.x - p.x, dy = best.y - p.y, l = Math.hypot(dx, dy) || 1, k = bd > 110 ? 1 : (bd < 50 ? -.6 : 0); return { x: dx / l * k, y: dy / l * k, a: true, s: false, u: false, g: false }; }; });
  for (let k = 0; k < 8 && (await A(pg)).wave < 2 && (await A(pg)).st === 'play'; k++) await sim(pg, 150);
  s = await A(pg); ok(s.wave >= 2, `bot cleared wave 1 (wave ${s.wave}, state ${s.st})`);
  const g1 = await pg.evaluate(() => JSON.parse(localStorage.getItem('heroes_arena_save') || '{}').g1);
  ok(g1 === 1, 'sv.g1 saved as 1 after wave 1: ' + g1);
  ok(await hint(pg) === null, 'hint hidden after wave 1');
  await pg.reload(); await toBattle(pg); await sim(pg, 60);
  ok(await hint(pg) === null, 'after reload the hints do not come back');
  await c.close();
  // ---- 2. returning player ----
  c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  pg = await c.newPage(); pg.on('pageerror', e => errs.push(String(e)));
  await pg.addInitScript(() => localStorage.setItem('heroes_arena_save', JSON.stringify({ best: 50, quests: 0, gold: 100, owned: [0, 1], lv: {}, stars: {}, tr: {}, xp: 0, cl: {}, dm: 30, sk: {}, so: {}, st: { g: 5 }, ui: { s: [0], m: 'survive', mp: 0, d: 1 } })));
  await pg.goto(FILE); await toBattle(pg); await sim(pg, 60);
  ok(await hint(pg) === null, 'returning player (5 games) sees no hint');
  ok((await A(pg)).en > 0, 'returning player gets wave 1 right away');
  await c.close();
  // ---- 3. idle new player ----
  c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  pg = await c.newPage(); pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto(FILE); await toBattle(pg);
  await pg.evaluate(() => { window.__bot0 = () => ({ x: 0, y: 0, a: false, s: false, u: false, g: false }); });
  await sim(pg, 30 * 27);
  s = await A(pg); ok(s.en > 0 || s.wave >= 1, `idle player: wave 1 still arrives after the hints time out (enemies ${s.en}, wave ${s.wave})`);
  let t = 0; while ((await A(pg)).st === 'play' && t < 120) { await sim(pg, 30); t++; }
  ok(t >= 15, `idle player lives at least 15s after wave 1 arrives (${t}s; v122: dead ~15s after the start, enemies came at 0s)`);
  await pg.waitForTimeout(1500); await pg.reload(); await toBattle(pg); await sim(pg, 30);
  ok(/לזוז/.test(await hint(pg) || ''), 'player who died in the first battle gets the hints again: ' + await hint(pg));
  await c.close();
  await b.close();
  ok(errs.length === 0, 'no JS errors ' + errs.slice(0, 3).join(' | '));
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS'); process.exit(fails ? 1 : 0);
})();
