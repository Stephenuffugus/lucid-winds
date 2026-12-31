/* What is drawn on the glass: the number plate strip, the start board, the flag at the finish and the one line of help.
   Everything here is in css pixels. */
import { S, fmtTime, ttTargets, ttTierFor, TT_ORDER } from './state.js';
import { racePositions } from './physics.js';
import { INK, YEL, RED, CREAM, FONT, mk, words, inked, thing, toneOf } from './ink.js';
import { calm } from './feel.js';

let strip = null, key = '', shown = 0, bump = 0;
const bolt = (c, x, y) => { c.fillStyle = INK; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); c.fillStyle = '#a9a396'; c.beginPath(); c.arc(x - 0.5, y - 0.6, 2, 0, 7); c.fill(); };
function dots(c, x, y, w, h, col) { c.fillStyle = col; for (let j = 0; j * 5 < h; j++) for (let i = 0; i * 5 < w; i++) { const r = 1.5 * (j * 5 / h); if (r > 0.35) { c.beginPath(); c.arc(x + i * 5 + (j & 1) * 2.5, y + j * 5, r, 0, 7); c.fill(); } } }
function text(c, t, x, y, size, col, align) { c.font = size + 'px ' + FONT; c.textAlign = align || 'left'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, x, y); }

/* position on a yellow plate, lap and time on a cream one behind it, the nitro cans hung along the edge */
export function drawStrip(ctx, w, h, up, dt) {
  const p = S.bikes[0], r = S.race; if (!p) return; const pos = racePositions().indexOf(p) + 1, lap = Math.max(1, Math.min(r.laps, p.lap)), slots = Math.max(p.stats.charges, p.nitro), W = 250, H = 66;
  const clock = r.tt ? (r.started ? Math.max(0, r.t - p.lapStart) : 0) : r.t, big = r.tt ? 'TT' : String(pos); let line = '';
  if (r.tt) { const tg = ttTargets(S.track.def), tier = ttTierFor(S.track.def, p.bestLap), next = tier ? TT_ORDER[TT_ORDER.indexOf(tier) + 1] : 'bronze'; line = (p.bestLap < Infinity ? 'BEST ' + fmtTime(p.bestLap) : 'NO LAP YET') + (tg && next ? '   ' + next.toUpperCase() + ' ' + fmtTime(tg[next]) : ''); }
  if (shown !== big) { if (shown) bump = 0.3; shown = big; } bump = Math.max(0, bump - dt);
  const k = [big, lap, fmtTime(clock), p.nitro, slots, line].join('|'), q = 2;
  if (k !== key || !strip) { key = k; strip = strip || mk((W + 16) * q, (H + 34) * q); const c = strip.getContext('2d'); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W + 16, H + 34);
    c.save(); c.translate(5, 5); inked(c, [[40, 6], [W, 3], [W - 4, 52], [44, 55]], 'rgba(23,18,14,.35)', 0.1); c.restore();
    inked(c, [[40, 5], [W, 2], [W - 4, 51], [44, 54]], CREAM, 3.4); dots(c, 92, 34, W - 104, 15, 'rgba(107,67,38,.4)');
    const last = lap === r.laps && !r.tt; if (last) { c.fillStyle = RED; c.beginPath(); c.moveTo(80, 6); c.lineTo(170, 5); c.lineTo(168, 29); c.lineTo(80, 30); c.fill(); }
    text(c, last ? 'LAST LAP' : 'LAP ' + lap + '/' + r.laps, 88, 18.5, 19, last ? CREAM : INK); text(c, fmtTime(clock), 88, 40, 16, '#5a3a22');
    for (let i = 0; i < slots; i++) { const x = W - 18 - i * (slots > 4 ? 13 : 19), on = i < p.nitro; if (on) c.drawImage(thing('can', 0), x - 16, 12, 32, 32); else { c.globalAlpha = 0.5; inked(c, [[x - 5, 21], [x + 5, 21], [x + 6, 38], [x - 6, 38]], '#c9bb98', 1.6); c.globalAlpha = 1; } }
    inked(c, [[6, 8], [74, 3], [78, 44], [58, 60], [42, 66], [26, 61], [8, 48]], YEL, 4); dots(c, 14, 40, 56, 18, 'rgba(216,57,43,.55)'); bolt(c, 14, 13.5); bolt(c, 68, 9.5);
    if (r.tt) text(c, 'TT', 42, 34, 34, INK, 'center'); else { text(c, big, 34, 34, 46, INK, 'center'); text(c, ['st', 'nd', 'rd', 'th'][pos - 1], 49, 22, 17, INK); }
    if (line) { inked(c, [[46, 60], [W - 6, 58], [W - 8, 82], [50, 84]], INK, 1); text(c, line, 58, 71, 13, YEL); }
  }
  const x = up ? 8 : Math.max(76, w / 2 - W / 2), y = 8, s = 1 + (calm ? 0 : Math.sin(bump / 0.3 * 3.14) * 0.12); ctx.save(); ctx.translate(x + 40, y + 30); ctx.scale(s, s); ctx.drawImage(strip, -40, -30, W + 16, H + 34); ctx.restore();
}

/* the start board: swings down on two chains, three lamps light, then it swings away */
export function drawCount(ctx, w, h, t) {
  const r = S.race; let n = Math.ceil(r.countdown), y = 0; if (r.countdown <= 0 && !(r.goT > 0)) return; const go = r.countdown <= 0, f = n - r.countdown;
  if (go) y = -Math.pow(1 - r.goT / 0.8, 3) * 760; else if (r.countdown > 2.9 && r.countdown < 3.3) y = -Math.pow((r.countdown - 2.9) / 0.3, 2) * 620; n = Math.min(3, n);
  const tilt = calm ? 0 : Math.sin(t * 5) * 0.02, pop = go ? 1.1 : 1 + Math.max(0, 0.18 - f) * 1.6; ctx.save(); ctx.translate(w / 2, h * (w > h ? 0.42 : 0.47) + y); ctx.rotate(tilt); ctx.scale(Math.min(1.1, h / 520), Math.min(1.1, h / 520));
  ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const x of [-78, 78]) { ctx.beginPath(); ctx.moveTo(x, -84); ctx.lineTo(x * 1.1, -900); ctx.stroke(); } ctx.strokeStyle = '#a9a396'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); for (const x of [-78, 78]) { ctx.beginPath(); ctx.moveTo(x, -84); ctx.lineTo(x * 1.1, -900); ctx.stroke(); } ctx.setLineDash([]);
  ctx.save(); ctx.translate(7, 9); inked(ctx, [[-118, -90], [114, -96], [120, 86], [-112, 92]], 'rgba(23,18,14,.45)', 0.1); ctx.restore();
  inked(ctx, [[-118, -90], [114, -96], [120, 86], [-112, 92]], '#8a5a30', 5); ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 2.4; for (const q of [-46, 0, 44]) { ctx.beginPath(); ctx.moveTo(-113, q); ctx.lineTo(116, q - 5); ctx.stroke(); }
  for (let i = 0; i < 3; i++) { const on = go || i >= n - 1, x = 60 - i * 60; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, -62, 21, 0, 7); ctx.fill(); ctx.fillStyle = go ? '#8fd14f' : on ? RED : '#4a2d1c'; ctx.beginPath(); ctx.arc(x, -62, 16.5, 0, 7); ctx.fill(); if (on) { ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(x - 5, -68, 6, 4, -0.6, 0, 7); ctx.fill(); } }
  ctx.save(); ctx.translate(0, 24); ctx.scale(pop, pop); inked(ctx, [[-70, -52], [68, -56], [72, 40], [36, 56], [-40, 58], [-74, 42]], YEL, 5); dots(ctx, -58, 14, 116, 34, 'rgba(216,57,43,.5)'); text(ctx, go ? 'GO' : String(n), 0, 2, go ? 78 : 96, INK, 'center'); ctx.restore(); ctx.restore();
}

/* the flag drops across the whole screen as the rider crosses the line */
export function drawFinish(ctx, w, h, t) {
  const r = S.race; if (!r.over || !r.active) return; const a = 2.4 - r.pauseAfter, sweep = Math.min(1, a / 0.75), cell = Math.max(34, Math.min(w, h) / 9);
  if (sweep < 1) { const x0 = -w * 1.5 + sweep * w * 3; ctx.save(); for (let j = -1; j < h / cell + 1; j++) for (let i = 0; i < w * 1.1 / cell; i++) { const x = x0 + i * cell + Math.sin(j * 0.5 + t * 10) * 10, y = j * cell + Math.sin(i * 0.6 - t * 12) * 12; ctx.fillStyle = (i + j) & 1 ? INK : CREAM; ctx.fillRect(x, y, cell + 1, cell + 1); } ctx.restore(); }
  if (a > 0.45) { const p = (r.finPlace | 0) + 1, k = Math.min(1, (a - 0.45) / 0.16), s = (k < 1 ? 1.7 - 0.7 * k : 1) * Math.min(1, h / 560), Y = h * (w > h ? 0.4 : 0.42); ctx.save(); ctx.translate(w / 2, Y); ctx.rotate(-0.05); ctx.scale(s, s); ctx.globalAlpha = k;
    inked(ctx, [[-168, -56], [164, -66], [172, 52], [-160, 62]], RED, 6); ctx.fillStyle = CREAM; for (let i = 0; i < 16; i++) { ctx.fillStyle = i & 1 ? INK : CREAM; ctx.fillRect(-160 + i * 20, 40 - i * 0.6, 20, 11); }
    words(ctx, r.tt ? 'RUN OVER' : p === 1 ? 'WINNER' : ['', '', 'SECOND', 'THIRD', 'FOURTH'][p], 0, -9, 62, p === 1 || r.tt ? YEL : CREAM); ctx.restore(); }
}

/* one line of help, once: gone for good when both thumbs have done their part */
export function drawHelp(ctx, w, h, dt) {
  const G = S.G, r = S.race, p = S.bikes[0]; if (G.helped || !p || r.over) return; const H = r.help = r.help || { s: 0, g: 0, out: 0 };
  if (r.started) { if (Math.abs(p.steer) > 0.2) H.s = 1; if (p.throttle > 0.3) H.g = 1; } if (H.s && H.g) { H.out += dt; if (H.out > 0.5 && r.t > 6) { G.helped = 1; return; } }
  const t = G.ctl === 'classic' ? 'HOLD GAS TO GO, TAP IT TWICE FOR NITRO' : 'PULL THE RIGHT THUMB DOWN FOR GAS', s = Math.min(17, (w - (w > h ? 420 : 60)) / t.length / 0.56), W = t.length * s * 0.56 + 34, y = h - (w > h ? 34 : 262) + H.out * 200;
  ctx.save(); ctx.translate(w / 2, y); inked(ctx, [[-W / 2, -17], [W / 2, -19], [W / 2 - 5, 17], [-W / 2 + 6, 19]], YEL, 3.4); text(ctx, t, 0, 0, s, INK, 'center'); ctx.restore();
}

/* drawn faces for the thumb controls, kept as pictures the page can use */
export function skins() {
  const root = document.documentElement.style, put = (n, w, h, f) => { const c = mk(w * 3, h * 3), x = c.getContext('2d'); x.scale(3, 3); f(x, w, h); root.setProperty('--' + n, 'url(' + c.toDataURL() + ')'); };
  const disc = (x, cx, cy, r, col) => { x.fillStyle = 'rgba(23,18,14,.4)'; x.beginPath(); x.arc(cx + 2, cy + 3, r, 0, 7); x.fill(); x.fillStyle = INK; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = toneOf(col, 0.72); x.beginPath(); x.arc(cx, cy, r - 3, 0, 7); x.fill(); x.save(); x.clip(); x.fillStyle = col; x.beginPath(); x.arc(cx - r * 0.12, cy - r * 0.16, r - 4, 0, 7); x.fill(); x.restore(); };
  /* the nitro button carries the bottles left: one face for each count, a flat grey one with a line through it for none */
  for (let n = 0; n <= 6; n++) put('sk-nitro' + n, 80, 80, (x) => {
    disc(x, 39, 38, 36, n ? YEL : '#8b8171'); if (n) dots(x, 14, 44, 50, 26, 'rgba(216,57,43,.5)');
    const k = Math.min(n || 1, 3), rows = n > 3 ? 2 : 1, sz = rows > 1 ? 30 : (k === 1 ? 46 : k === 2 ? 40 : 32); x.globalAlpha = n ? 1 : .45;
    for (let i = 0; i < (n || 1); i++) { const row = i < 3 ? 0 : 1, m = row ? n - 3 : k, j = row ? i - 3 : i, st = sz * .56; x.drawImage(thing('can', 0), 39 - sz / 2 + (j - (m - 1) / 2) * st, (rows > 1 ? 3 + row * 21 : 28 - sz / 2) , sz, sz); }
    x.globalAlpha = 1; if (!n) { x.strokeStyle = INK; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(20, 14); x.lineTo(58, 46); x.stroke(); x.strokeStyle = RED; x.lineWidth = 3.4; x.stroke(); }
    words(x, n ? 'NITRO' : 'EMPTY', 39, 62, 16, n ? CREAM : '#cfc4ab');
  });
  put('sk-gas', 116, 116, (x) => { disc(x, 57, 56, 54, RED); for (let i = 0; i < 6; i++) { x.strokeStyle = INK; x.lineWidth = 6; x.beginPath(); x.moveTo(25, 28 + i * 11); x.lineTo(89, 25 + i * 11); x.stroke(); } words(x, 'GAS', 57, 57, 38, CREAM); });
  put('sk-ring', 140, 140, (x) => { x.lineWidth = 9; x.strokeStyle = 'rgba(23,18,14,.75)'; x.beginPath(); x.arc(70, 70, 62, 0, 7); x.stroke(); x.lineWidth = 4; x.strokeStyle = 'rgba(239,227,198,.85)'; x.setLineDash([16, 8]); x.beginPath(); x.arc(70, 70, 62, 0, 7); x.stroke(); x.setLineDash([]); for (const s of [-1, 1]) inked(x, [[70 + s * 54, 70], [70 + s * 42, 60], [70 + s * 42, 80]], CREAM, 2); });
  put('sk-stick', 64, 64, (x) => { disc(x, 31, 30, 28, YEL); for (let i = 0; i < 5; i++) { x.strokeStyle = 'rgba(23,18,14,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(18, 19 + i * 6); x.lineTo(44, 18 + i * 6); x.stroke(); } });
  put('sk-slot', 76, 168, (x) => { x.lineJoin = 'round'; inked(x, [[14, 8], [62, 6], [66, 160], [10, 162]], 'rgba(23,18,14,.55)', 4); x.strokeStyle = CREAM; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(20, 34 + i * 13); x.lineTo(28, 34 + i * 13); x.moveTo(48, 34 + i * 13); x.lineTo(56, 34 + i * 13); x.stroke(); } });
  const sq = (n, f) => put(n, 48, 48, (x) => { x.save(); x.translate(2, 3); inked(x, [[3, 4], [44, 2], [45, 44], [4, 45]], 'rgba(23,18,14,.4)', 0.1); x.restore(); inked(x, [[3, 4], [44, 2], [45, 43], [4, 44]], CREAM, 3.4); f(x); });
  sq('sk-pause', x => { x.fillStyle = INK; x.fillRect(15, 13, 7, 21); x.fillRect(27, 12.5, 7, 21); }); sq('sk-again', x => { x.strokeStyle = INK; x.lineWidth = 4.6; x.beginPath(); x.arc(24, 24, 10, -0.4, 4.6); x.stroke(); x.fillStyle = INK; x.beginPath(); x.moveTo(29, 8); x.lineTo(38, 21); x.lineTo(24, 20); x.fill(); });
}
