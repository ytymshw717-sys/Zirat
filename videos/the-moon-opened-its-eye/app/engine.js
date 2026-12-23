// AMV compositor: reads an edit (shots placed on beats) and the song's beats.json, draws each shot with the scene
// library "on twos", then adds what an AMV editor adds: zoom punches, shake, flashes, RGB split, bloom, impact
// frames, letterbox, vignette and grain - all driven by the hits in beats.json.
import { boot2d } from '/_skill/boot2d.js';
import { S } from './scenes.js';
import './moonfilm.js';
import { W, H, clamp, lerp, eo, vn, PAL } from './lib.js';

const { cfg, ctx, log, run } = await boot2d();
{ const f = new FontFace('Anton', 'url(./Anton.ttf)'); await f.load(); document.fonts.add(f); }
const q = new URLSearchParams(location.search), id = q.get('edit') ?? cfg.set?.edit ?? 'edit';
const edit = await (await fetch(`./edits/${id}.json`)).json();
const beats = await (await fetch(`/audio/${edit.beats ?? 'beats.json'}`)).json();

// ---- timing ---------------------------------------------------------------------------------------------------
const B = beats.beats, step = B.length > 1 ? (B[B.length - 1] - B[0]) / (B.length - 1) : 60 / beats.bpm;
const beatTime = b => { if (b <= 0) return B[0] + b * step; const i = Math.floor(b); return i >= B.length - 1 ? B[B.length - 1] + (b - (B.length - 1)) * step : lerp(B[i], B[i + 1], b - i); };
const at = v => typeof v === 'string' && v.endsWith('s') ? parseFloat(v) : beatTime(+v);
const DUR = edit.end != null ? at(edit.end) : beats.duration;
const shots = edit.shots.map((s, i) => ({ seed: i + 1, ...s, t0: at(s.at) })).sort((a, b) => a.t0 - b.t0);
shots.forEach((s, i) => { s.t1 = i + 1 < shots.length ? shots[i + 1].t0 : DUR; s.i = i; });
const sectionAt = t => (beats.sections.find(x => t >= x.t0 && t < x.t1) ?? beats.sections[beats.sections.length - 1]).name;
const PUNCH = { intro: 0.2, build: 0.55, drop: 1, outro: 0.45, ...(edit.punch ?? {}) }, BARS = { intro: 0.1, build: 0.06, drop: 0, outro: 0.08, ...(edit.bars ?? {}) };
const hits = beats.hits;
function hitEnv(t) { let e = 0, fl = 0; for (const h of hits) { const dt = t - h.t; if (dt < -0.001) break; if (dt > 0.6) continue; const v = h.s * Math.exp(-dt / 0.11); if (v > e) e = v; const f = (h.kind === 'impact' ? 1 : h.kind === 'kick' ? 0.3 : 0.12) * h.s * Math.exp(-dt / 0.07); if (f > fl) fl = f; } return [e, fl]; }
const twos = edit.twos ?? 12;

const caps = edit.captions ? await (await fetch(`./edits/${edit.captions}`)).json() : [];
// ---- canvases --------------------------------------------------------------------------------------------------
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const [sc, sx] = mk(W, H), [bc, bx] = mk(W / 4, H / 4), [ta, tax] = mk(W, H), [tb, tbx] = mk(W, H);
const [vig, vx] = mk(W, H); { const g = vx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.62)'); vx.fillStyle = g; vx.fillRect(0, 0, W, H); }
const grains = [0, 1, 2, 3].map(k => { const [c, x] = mk(270, 480), im = x.createImageData(270, 480); let a = 1234567 * (k + 1); for (let i = 0; i < im.data.length; i += 4) { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; const v = a >>> 24; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); return c; });
const FONT = 'Anton';

function drawShot(s, t) {
  const u = t - s.t0, d = s.t1 - s.t0, uq = s.smooth ? u : Math.floor(u * twos + 1e-6) / twos, [e] = hitEnv(t), cam = s.cam ?? {}, k = eo(u / Math.max(d, 0.001));
  const z = lerp(cam.z?.[0] ?? 1.02, cam.z?.[1] ?? 1.1, k), px = lerp(cam.x?.[0] ?? 0, cam.x?.[1] ?? 0, k), py = lerp(cam.y?.[0] ?? 0, cam.y?.[1] ?? 0, k), rot = lerp(cam.r?.[0] ?? 0, cam.r?.[1] ?? 0, k);
  sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalAlpha = 1; sx.globalCompositeOperation = 'source-over'; sx.filter = 'none'; sx.shadowBlur = 0; sx.fillStyle = '#000'; sx.fillRect(0, 0, W, H);
  sx.save(); sx.translate(W / 2 + px, H / 2 + py); sx.rotate(rot); sx.scale(z, z); sx.translate(-W / 2, -H / 2);
  const fn = S[s.scene]; if (!fn) throw new Error('unknown scene: ' + s.scene); fn(sx, s, uq, d, e);
  sx.restore();
}

function renderAt(t) {
  t = clamp(t, 0, DUR - 1e-4);
  let s = shots[0]; for (const x of shots) if (x.t0 <= t + 1e-6) s = x; else break;
  const u = t - s.t0, sec = sectionAt(t), punch = s.punch ?? PUNCH[sec] ?? 0.5, [e, fl] = hitEnv(t), f = Math.round(t * cfg.fps);
  drawShot(s, t);
  ctx.setTransform(cfg.w / W, 0, 0, cfg.h / H, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  // zoom punch + shake on hits
  const sh = e * punch * (s.shake ?? 1), zz = 1 + 0.07 * e * punch, dx = vn(f * 1.7, 11) * 34 * sh, dy = vn(f * 1.3, 23) * 34 * sh, rr = vn(f * 1.1, 5) * 0.012 * sh;
  ctx.save(); ctx.translate(W / 2 + dx, H / 2 + dy); ctx.rotate(rr); ctx.scale(zz * 1.02, zz * 1.02); ctx.drawImage(sc, -W / 2, -H / 2); ctx.restore();
  // bloom
  bx.filter = 'blur(7px) brightness(1.05) contrast(1.6)'; bx.drawImage(sc, 0, 0, W / 4, H / 4);
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = clamp((edit.bloom ?? 0.5) + 0.35 * e * punch); ctx.drawImage(bc, 0, 0, W, H); ctx.restore();
  // RGB split on hits
  const split = (s.rgb ?? 0) + e * punch * 16;
  if (split > 1.5) {
    for (const [cv, cx2, col] of [[ta, tax, '#ff0000'], [tb, tbx, '#00ffff']]) { cx2.globalCompositeOperation = 'copy'; cx2.drawImage(ctx.canvas, 0, 0, W, H); cx2.globalCompositeOperation = 'multiply'; cx2.fillStyle = col; cx2.fillRect(0, 0, W, H); }
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(ta, -split, 0); ctx.drawImage(tb, split, 0); ctx.restore();
  }
  // how the shot arrives
  const tin = s.in ?? 'cut', uf = Math.round(u * cfg.fps);
  if (tin === 'impact' && uf < 3) {
    tax.globalCompositeOperation = 'copy'; tax.filter = 'grayscale(1) contrast(12)'; tax.drawImage(ctx.canvas, 0, 0, W, H); tax.filter = 'none'; ctx.drawImage(ta, 0, 0);
    if (uf === 1) { ctx.save(); ctx.globalCompositeOperation = 'difference'; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  } else if (tin === 'flash') { ctx.fillStyle = '#fff'; ctx.globalAlpha = clamp(0.95 * Math.exp(-u / 0.07)); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  else if (tin === 'glow') { ctx.fillStyle = '#fff'; ctx.globalAlpha = clamp(0.6 * Math.exp(-u / 0.14)); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  else if (tin === 'dip') { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - eo(u / (s.dip ?? 0.35)); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (s.out === 'dip') { ctx.fillStyle = '#000'; ctx.globalAlpha = eo((u - (s.t1 - s.t0 - 0.3)) / 0.3); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  const fk = edit.flash ?? 1; if (fl * punch * fk > 0.02 && s.flash !== false) { ctx.fillStyle = '#fff'; ctx.globalAlpha = clamp(fl * punch * 0.7 * fk); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  // big word on the shot
  if (s.text) {
    const a = eo(u / 0.12), size = s.textSize ?? 200, col = (PAL[s.pal] ?? PAL.moon); ctx.save(); ctx.font = `${size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.translate(W / 2, s.textY ?? 1500); ctx.scale(1.6 - 0.6 * a + 0.05 * e, 1.6 - 0.6 * a + 0.05 * e); ctx.rotate(-0.04);
    ctx.lineJoin = 'round'; ctx.lineWidth = 26; ctx.strokeStyle = '#000'; ctx.strokeText(s.text, 0, 0); ctx.fillStyle = s.textColor ?? col.white; ctx.shadowColor = col.glow; ctx.shadowBlur = 40; ctx.fillText(s.text, 0, 0); ctx.restore();
  }
  ctx.drawImage(vig, 0, 0);
  ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = edit.grain ?? 0.13; ctx.drawImage(grains[f % 4], 0, 0, W, H); ctx.restore();
  // letterbox eases between shots
  const prev = shots[s.i - 1], b1 = s.bars ?? BARS[sec] ?? 0, b0 = prev ? (prev.bars ?? BARS[sectionAt(prev.t0)] ?? 0) : b1, bh = lerp(b0, b1, eo(u / 0.25)) * H;
  if (bh > 0.5) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }
  if (edit.mark) { ctx.font = '600 34px "Segoe UI", sans-serif'; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillText(edit.mark, W - 40, H - Math.max(bh, 0) - 40); }
  const cap = caps.find(x => t >= x.t0 && t < x.t1);
  if (cap) {
    const cy = cap.y ?? 1545, col = cap.col ?? '#8fe3ff', a = 0.86 + 0.14 * eo((t - cap.t0) / 0.1); ctx.save(); let fs = 112; ctx.font = `${fs}px ${FONT}`; const gap = 26, tot = () => cap.w.reduce((q, w) => q + ctx.measureText(w[0]).width, 0) + gap * (cap.w.length - 1); if (tot() > 930) { fs *= 930 / tot(); ctx.font = `${fs}px ${FONT}`; }
    ctx.translate(W / 2, cy); ctx.scale(a, a); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round'; let x = -tot() / 2;
    for (const [w, t0, t1] of cap.w) { const on = t >= t0 - 0.02 && t < t1; ctx.lineWidth = 24; ctx.strokeStyle = 'rgba(2,4,12,0.92)'; ctx.strokeText(w, x, 0); ctx.fillStyle = on ? col : '#ffffff'; ctx.fillText(w, x, 0); x += ctx.measureText(w).width + gap; }
    ctx.restore();
  }
  // fade in / out of the whole film
  const fade = Math.max(1 - t / (edit.fadeIn ?? 0.4), (t - (DUR - (edit.fadeOut ?? 0.6))) / (edit.fadeOut ?? 0.6));
  if (fade > 0) { ctx.fillStyle = '#000'; ctx.globalAlpha = clamp(fade); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

log(`edit ${id}: ${shots.length} shots, ${DUR.toFixed(2)}s, ${beats.bpm} bpm`);
if (cfg.set?.sheet) { // one frame from the middle of every shot, for review: --stills is ignored
  cfg.stills = shots.map(s => +(s.t0 + Math.min((s.t1 - s.t0) * (+cfg.set.sheet || 0.5), s.t1 - s.t0 - 0.02)).toFixed(3));
}
await run(renderAt);
