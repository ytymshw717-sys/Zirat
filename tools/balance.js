#!/usr/bin/env node
// Zirat balance probe: reads hero, enemy, shop and reward numbers straight from index.html (static, no browser)
// and prints observations, never verdicts. The balance agent judges them.
// Usage: node tools/balance.js [--out balance-out]
// Limits: only base stats. Upgrades (lv/stars), skins, gadgets, supers and per-kind special rules
// (pierce, boomerang return, flame ticks, lifesteal, splash) are not modelled: listed as NOT ASSESSED.
const fs = require('fs'), path = require('path'), vm = require('vm');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg('out', 'balance-out'));
const src = fs.readFileSync(path.resolve(__dirname, '..', 'index.html'), 'utf8');
const lines = src.split('\n');
const lineOf = idx => src.slice(0, idx).split('\n').length;

// Grab the balanced bracket expression starting at src[i] ('[' or '{' or '(').
function grab(i) {
  const open = src[i], close = { '[': ']', '{': '}', '(': ')' }[open]; let d = 0, q = null;
  for (let j = i; j < src.length; j++) {
    const c = src[j];
    if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === '`') { q = c; continue; }
    if (c === open) d++; else if (c === close && --d === 0) return src.slice(i, j + 1);
  }
  return null;
}
const ev = s => { try { return vm.runInNewContext('(' + s + ')', {}, { timeout: 500 }); } catch (e) { return null; } };
const first = re => { const m = re.exec(src); return m ? { at: m.index + m[0].length - 1, line: lineOf(m.index) } : null; };

const notes = [], missing = [];
// ---- heroes ----
let CH = [], chLines = [];
const base = first(/var CH=\[/); if (base) { CH = ev(grab(base.at)) || []; chLines.push(base.line); }
for (const m of src.matchAll(/CH=CH\.concat\(\[/g)) { const a = ev(grab(m.index + m[0].length - 1)); if (a) CH = CH.concat(a); chLines.push(lineOf(m.index)); }
for (const m of src.matchAll(/CH\.push\(/g)) { const a = ev('[' + grab(m.index + m[0].length - 1).slice(1, -1) + ']'); if (a) CH = CH.concat(a); else missing.push('CH.push at line ' + lineOf(m.index) + ' could not be read'); chLines.push(lineOf(m.index)); }
// later overrides, applied in source order: HD (per-hero weapon/look, Object.assign by index) and WPN (final weapon table)
const ovr = [];
{ const h = first(/var HD=\[/); if (h) { const a = ev(grab(h.at)); if (a) ovr.push({ line: h.line, apply: () => CH.forEach((c, i) => a[i] && Object.assign(c, a[i])) }); else missing.push('HD at line ' + h.line + ' could not be read'); } }
{ const w = first(/var WPN=\{/); if (w) { const o = ev(grab(w.at)); if (o) ovr.push({ line: w.line, apply: () => CH.forEach((c, i) => o[i] && Object.assign(c, o[i])) }); else missing.push('WPN at line ' + w.line + ' could not be read'); } }
// re-run the hero list in source order so pushes after HD still get the right data
{ const ev2 = []; const b0 = first(/var CH=\[/); if (b0) ev2.push({ line: b0.line, f: () => { CH = ev(grab(b0.at)) || []; } });
  for (const m of src.matchAll(/CH=CH\.concat\(\[/g)) { const i = m.index + m[0].length - 1; ev2.push({ line: lineOf(m.index), f: () => { const a = ev(grab(i)); if (a) CH = CH.concat(a); } }); }
  for (const m of src.matchAll(/CH\.push\(/g)) { const i = m.index + m[0].length - 1; ev2.push({ line: lineOf(m.index), f: () => { const a = ev('[' + grab(i).slice(1, -1) + ']'); if (a) CH = CH.concat(a); } }); }
  ovr.forEach(o => ev2.push({ line: o.line, f: o.apply })); ev2.sort((a, b) => a.line - b.line); CH = []; ev2.forEach(e => e.f());
  chLines.push(...ovr.map(o => 'override@' + o.line)); }
const PACE = +(src.match(/var PACE=([\d.]+)/) || [])[1] || 1, EPACE = +(src.match(/EPACE=([\d.]+)/) || [])[1] || 1;
// ---- enemies ----
const tAt = first(/var T=\{\s*grunt:/); if (tAt) tAt.at = src.lastIndexOf('{', src.indexOf('grunt:', tAt.at - 12)); const T = tAt ? ev(grab(tAt.at)) : null;
if (T) for (const k in T) if (T[k].sp) T[k].sp = Math.round(T[k].sp * EPACE);
// ---- shop (in-match coins) ----
const sAt = first(/var SHOP=\[/); let SHOP = [];
if (sAt) { const txt = grab(sAt.at); for (const m of txt.matchAll(/\{i:'([^']*)',n:'([^']*)',d:'([^']*)',p:(\d+)(?:[^}]*?max:(\d+))?/g)) SHOP.push({ i: m[1], n: m[2], d: m[3], p: +m[4], max: m[5] ? +m[5] : null }); }
// ---- rarity ----
const rm = src.match(/var RAR=(\[\[[^\n]*?\]\]),RI=(\[[\d,]+\])/); const RAR = rm ? ev(rm[1]) : null, RI = rm ? ev(rm[2]) : null;

// ---- hero math ----
const pel = c => c.kind === 'spread' ? (c.pel || 3) : c.kind === 'twin' ? 2 : c.kind === 'burst' ? 3 : 1;   // burst fires 3 shots, 0.08s apart (index.html fire code)
const area = c => [c.br && 'splash ' + c.br, c.spR && 'spin ' + c.spR, c.pr && 'pierce', c.kind === 'chain' && 'chain', c.kind === 'slam' && 'slam', c.ls && 'lifesteal'].filter(Boolean).join(', ');
const rows = CH.map((c, i) => {
  const hit = c.dmg * pel(c);                   // damage if every pellet lands
  const dps = hit / c.cd;
  const ttk = e => T && T[e] ? +(Math.ceil(T[e].hp / hit) * c.cd).toFixed(2) : null;
  const hitsToDie = T && T.grunt ? Math.ceil(c.hp / T.grunt.dmg) : null;
  return { i, n: c.n, kind: c.kind || 'melee', rar: RAR && RI ? RAR[RI[i]] && RAR[RI[i]][0] : '?', sp: Math.round(c.sp * PACE), hp: c.hp, dmg: c.dmg, cd: c.cd, rng: c.rng,
    dps: +dps.toFixed(2), ttk_grunt: ttk('grunt'), ttk_tank: ttk('tank'), ttk_boss: ttk('boss'), grunt_hits_to_die: hitsToDie,
    power: +(dps * c.hp / 100).toFixed(2), area: area(c) };
});
const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const mPow = med(rows.map(r => r.power)), mDps = med(rows.map(r => r.dps)), mHp = med(rows.map(r => r.hp));
const flag = r => { const f = r.area ? ['extra: ' + r.area] : [];
  if (r.power > mPow * 1.35) f.push(`power ${r.power} > 1.35× median ${mPow}`); if (r.power < mPow * 0.7) f.push(`power ${r.power} < 0.7× median ${mPow}`);
  if (r.dps > mDps * 1.5) f.push(`dps ${r.dps} > 1.5× median`); if (r.hp > mHp * 1.5) f.push(`hp ${r.hp} > 1.5× median`);
  return f; };
// strictly dominated: another hero is >= on hp, dps, sp and rng, and > on one
const dom = rows.map(a => rows.filter(b => b !== a && b.hp >= a.hp && b.dps >= a.dps && b.sp >= a.sp && b.rng >= a.rng && (b.hp > a.hp || b.dps > a.dps || b.sp > a.sp || b.rng > a.rng)).map(b => b.n));

// ---- currency flows (meta: sv.gold 🪙 / sv.dm 💎 ; in-match: addCoins) ----
const flows = [];
const re = /(sv\.(gold|dm)\s*([+-])=\s*([^;,)]{1,40})|addCoins\(([^)]{1,40})\))/g;
for (const m of src.matchAll(re)) {
  const ln = lineOf(m.index); const ctx = src.slice(Math.max(0, m.index - 70), m.index).replace(/\s+/g, ' ').slice(-70);
  if (m[5] !== undefined) flows.push({ ln, cur: 'match coins', dir: /^-/.test(m[5]) ? 'sink' : 'faucet', amt: m[5], ctx });
  else flows.push({ ln, cur: m[2] === 'gold' ? 'gold 🪙' : 'gems 💎', dir: m[3] === '+' ? 'faucet' : 'sink', amt: m[4].trim(), ctx });
}

missing.push('area/chain/pierce/splash damage counted as single target (see extra:)', 'upgrades (lv/stars), skins, gadgets, supers', 'special rules per kind: pierce, boomerang return, flame ticks, lifesteal (ls), splash radius (br/spR), poison/stun',
  'hit rate: spread/flame assume every pellet lands', 'real match length and coin income per minute (needs playtest data or tools/qa.js logs)', 'player feel: whether a hero is fun');

const L = ['# Zirat balance probe', '', `heroes ${rows.length} (from lines ${chLines.join(', ')}) · PACE ${PACE} · EPACE ${EPACE}`, '',
  '## Heroes (base stats; dps = dmg×pellets/cd; ttk = seconds to kill one enemy, every shot hits; power = dps×hp/100)', '',
  '| # | hero | rarity | kind | sp | hp | dmg | cd | rng | dps | ttk grunt/tank/boss | grunt hits to die | power | observations |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...rows.map((r, k) => `| ${r.i} | ${r.n} | ${r.rar} | ${r.kind} | ${r.sp} | ${r.hp} | ${r.dmg} | ${r.cd} | ${r.rng} | ${r.dps} | ${r.ttk_grunt}/${r.ttk_tank}/${r.ttk_boss} | ${r.grunt_hits_to_die} | ${r.power} | ${[...flag(r), ...(dom[k].length ? ['dominated by ' + dom[k].join(', ')] : [])].join('; ')} |`),
  '', `medians: power ${mPow}, dps ${mDps}, hp ${mHp}`, '',
  '## Enemies (after EPACE)', '', '| type | hp | sp | dmg | wind | reach | pts |', '|---|---|---|---|---|---|---|',
  ...(T ? Object.entries(T).map(([k, e]) => `| ${k} | ${e.hp} | ${e.sp} | ${e.dmg} | ${e.wind} | ${e.reach} | ${e.pts} |`) : ['| not found |']),
  '', '## In-match shop (price rises 25% per purchase)', '', '| item | effect | base | 2nd | 3rd | max |', '|---|---|---|---|---|---|',
  ...SHOP.map(s => `| ${s.i} ${s.n} | ${s.d} | ${s.p} | ${Math.round(s.p * 1.25)} | ${Math.round(s.p * 1.5)} | ${s.max || '-'} |`),
  '', '## Rarity unlock cost', '', RAR ? RAR.map(r => `- ${r[0]}: ${r[2]}`).join('\n') : 'not found',
  '', '## Currency faucets and sinks (static list, amounts as written in code)', '', '| line | currency | dir | amount | context |', '|---|---|---|---|---|',
  ...flows.map(f => `| ${f.ln} | ${f.cur} | ${f.dir} | \`${f.amt.replace(/\|/g, '\\|')}\` | \`${f.ctx.replace(/\|/g, '\\|').replace(/`/g, "'")}\` |`),
  '', '## NOT ASSESSED', ...missing.map(x => '- ' + x)];
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'report.md'), L.join('\n'));
fs.writeFileSync(path.join(OUT, 'balance.json'), JSON.stringify({ rows, T, SHOP, RAR, RI, flows, missing }, null, 1));
console.log(L.slice(0, 8 + rows.length + 4).join('\n'));
console.log(`\n${flows.length} currency lines · full report: ${path.join(OUT, 'report.md')}`);
