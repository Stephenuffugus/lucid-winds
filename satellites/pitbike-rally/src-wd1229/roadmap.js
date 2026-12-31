/* The road through the game: one drawn page, from the back field to the ring station. Every stop is a circuit with its own
   ground and its own few things standing on it. The page is a canvas; the stops themselves are buttons laid over it. */
import { GROUNDS, rngOf } from './dirt.js';
import { drawFar, farProp } from './worlddraw.js';
import { drawProp } from './render.js';

/* ground, then what stands there: name, across, down, size. The first four stops use the props of the first tracks. */
export const STOPS = {
  amateur:  ['meadow',  [['tent', 26, -6, .62], ['bale1', -30, 6, .7]]],
  pro:      ['stadium', [['fan1a', -22, -10, .6], ['fan3b', 24, -8, .6], ['cone', 0, 10, .8]]],
  ironman:  ['prairie', [['pine', -30, -2, .55], ['oak', 28, 0, .5]]],
  wolfsden: ['ridge',   [['rockred', -30, 4, .8], ['deadtree', 26, 0, .7]]],
  ice:      ['ice',     [['hut', -26, 0, .62], ['castle', 26, 4, .6]]],
  beach:    ['beach',   [['lighthouse', -28, 2, .5], ['parasol', 26, 6, .62]]],
  junk:     ['junk',    [['harborcrane', -22, 2, .42], ['wreckpile', 28, 6, .5]]],
  farm:     ['farm',    [['barn', -26, 2, .52], ['corn', 22, 2, .8], ['corn', 34, 8, .8]]],
  jungle:   ['jungle',  [['idol', -28, 4, .62], ['palm', 26, 4, .62]]],
  lava:     ['lava',    [['spire', -26, 2, .52], ['chartree', 28, 4, .6]]],
  roofs:    ['roofs',   [['watertank', -28, 2, .5], ['neonA', 26, 4, .5]]],
  moon:     ['moon',    [['lander', -26, 4, .52], ['dome', 28, 6, .5]]],
  ring:     ['ring',    [['pod', -28, 4, .6], ['beacon', 28, 4, .6]]],
};
/* where the stops stand, as parts of the page, walking to and fro like a mower on a lawn */
export function places(n, cols) {
  const rows = Math.ceil(n / cols), out = [];
  for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), k = i % cols, c = r & 1 ? cols - 1 - k : k; out.push([(c + .5) / cols + Math.sin(i * 2.4) * .012, (r + .5 + (k & 1 ? .06 : -.06)) / rows]); }
  return { rows, at: out };
}
const INK = '#17120E';
export function drawRoad(cv, ids, open, cols) {
  const W = cv.width, H = cv.height, x = cv.getContext('2d'), n = ids.length, q = places(n, cols), k = W / cols / 124, r = rngOf(77);
  const P = q.at.map(p => [p[0] * W, p[1] * H]), ch = H / q.rows;
  x.fillStyle = '#E6D5A6'; x.fillRect(0, 0, W, H);
  // the dry page: soft patches, and the dots thicken to the lower right, away from the lamp
  for (let i = 0; i < 70; i++) { x.fillStyle = ['#DCC78F', '#EFE3C6', '#D8BF84'][i % 3]; x.globalAlpha = .6; x.beginPath(); x.ellipse(r() * W, r() * H, (18 + r() * 46) * k, (7 + r() * 12) * k, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
  x.fillStyle = '#C7A566'; for (let v = 0, j = 0; v < H; v += 9 * k, j++) for (let u = (j & 1) * 4.5 * k; u < W; u += 9 * k) { const d = (u / W * .5 + v / H) * 1.5 * k; if (d > .5 * k) { x.beginPath(); x.arc(u, v, d, 0, 7); x.fill(); } }
  // where the ground stops and the sky begins: a torn edge round the last two stops
  const a = P[n - 2], b = P[n - 1], tear = []; const up = cols < 5;
  if (up) { const y0 = a[1] - ch * .56, y1 = b[1] - ch * .52, mx = a[0] < W / 2 ? W * .36 : W * .64; const L = a[0] < W / 2; for (let i = 0; i <= 12; i++) tear.push([L ? mx * i / 12 : W - (W - mx) * i / 12, y0]); for (let i = 1; i < 6; i++) tear.push([mx, y0 + (y1 - y0) * i / 6]); for (let i = 0; i <= 14; i++) tear.push([L ? mx + (W - mx) * i / 14 : mx * (1 - i / 14), y1]); tear.push([L ? W : 0, H + 9], [L ? 0 : W, H + 9]); }
  else { const x0 = (P[n - 3][0] + a[0]) / 2, y0 = a[1] - ch * .54; for (let i = 0; i <= 8; i++) tear.push([x0, H - (H - y0) * i / 8]); for (let i = 1; i <= 24; i++) tear.push([x0 + (W - x0) * i / 24, y0]); tear.push([W + 9, H + 9], [x0, H + 9]); }
  x.beginPath(); tear.forEach((p, i) => { const e = i < tear.length - 2 ? 1 : 0, o = (i & 1 ? 1 : -1) * (3 + r() * 5) * k * e; x[i ? 'lineTo' : 'moveTo'](p[0] + o * .6, p[1] + o); }); x.closePath();
  x.save(); x.lineJoin = 'round'; x.strokeStyle = '#FBF4E0'; x.lineWidth = 11 * k; x.stroke(); x.strokeStyle = INK; x.lineWidth = 5 * k; x.stroke(); x.fillStyle = '#211C3A'; x.fill(); x.clip();
  for (let i = 0; i < 9; i++) { x.fillStyle = i & 1 ? '#2C2650' : '#191530'; x.beginPath(); x.ellipse(r() * W, H * (.55 + r() * .5), (40 + r() * 70) * k, (12 + r() * 16) * k, -.3, 0, 7); x.fill(); }
  for (let i = 0; i < 150; i++) { x.fillStyle = i % 5 ? '#EFE3C6' : '#F6C928'; const s = (i % 11 ? .8 + r() : 2.2) * k, u = r() * W, v = H * (.5 + r() * .5); x.beginPath(); if (s > 2 * k) { for (let j = 0; j < 8; j++) { const t = j * .7854, m = j & 1 ? s * .5 : s * 2.1; x.lineTo(u + Math.cos(t) * m, v + Math.sin(t) * m); } } else x.arc(u, v, s, 0, 7); x.fill(); }
  { const pu = b[0] < W * .6 ? W * (up ? .73 : .82) : W * .2, pv = b[1] - 4 * k, R = 40 * k; x.beginPath(); x.arc(pu, pv, R, 0, 7); x.fillStyle = '#5F9FBE'; x.fill(); x.save(); x.clip();   // the home world, lit from the upper left
    x.fillStyle = '#6f9a4a'; for (const [du, dv, w, h, t] of [[-16, -16, 17, 9, -.5], [-6, 2, 9, 14, .4], [20, 12, 14, 8, .5], [16, -22, 10, 5, .2]]) { x.beginPath(); x.ellipse(pu + du * k, pv + dv * k, w * k, h * k, t, 0, 7); x.fill(); }
    x.strokeStyle = '#EFE3C6'; x.lineWidth = 3.4 * k; for (const [du, dv, l] of [[-24, -4, 22], [2, -12, 20], [-10, 20, 26]]) { x.beginPath(); x.moveTo(pu + du * k, pv + dv * k); x.quadraticCurveTo(pu + (du + l / 2) * k, pv + (dv - 5) * k, pu + (du + l) * k, pv + dv * k); x.stroke(); }
    x.fillStyle = 'rgba(23,18,40,.62)'; x.beginPath(); x.arc(pu, pv, R + 2, 0, 7); x.arc(pu - 13 * k, pv - 12 * k, R, 0, 7, true); x.fill('evenodd'); x.restore(); x.beginPath(); x.arc(pu, pv, R, 0, 7); x.strokeStyle = INK; x.lineWidth = 4 * k; x.stroke(); }
  x.restore();
  // the road: ink, then dirt; past the last open stop it is only a pencil line
  const C = []; const get = i => P[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i < n - 1; i++) { const [p0, p1, p2, p3] = [get(i - 1), get(i), get(i + 1), get(i + 2)]; for (let j = 0; j < 16; j++) { const t = j / 16, f = m => .5 * (2 * p1[m] + (p2[m] - p0[m]) * t + (2 * p0[m] - 5 * p1[m] + 4 * p2[m] - p3[m]) * t * t + (3 * p1[m] - p0[m] - 3 * p2[m] + p3[m]) * t * t * t); C.push([f(0), f(1) + 20 * k]); } } C.push([P[n - 1][0], P[n - 1][1] + 20 * k]);
  let far = 0; open.forEach((o, i) => { if (o) far = i; }); const cut = far * 16; const run = (s, e) => { x.beginPath(); for (let i = s; i <= e; i++) x[i > s ? 'lineTo' : 'moveTo'](C[i][0], C[i][1]); }; x.lineCap = x.lineJoin = 'round';
  if (cut) { run(0, cut); x.strokeStyle = INK; x.lineWidth = 19 * k; x.stroke(); x.strokeStyle = '#8a5a36'; x.lineWidth = 13 * k; x.stroke(); x.strokeStyle = '#6B4326'; x.lineWidth = 7 * k; x.stroke(); x.strokeStyle = '#3C2515'; x.lineWidth = 1.6 * k; x.setLineDash([9 * k, 5 * k]); x.stroke(); }
  if (cut < C.length - 1) { run(cut, C.length - 1); x.setLineDash([2 * k, 11 * k]); x.strokeStyle = INK; x.lineWidth = 8 * k; x.stroke(); x.strokeStyle = '#F6C928'; x.lineWidth = 4.4 * k; x.stroke(); } x.setLineDash([]);
  // the stops
  ids.forEach((id, i) => { const [gn, things] = STOPS[id] || STOPS.amateur, G = GROUNDS[gn] || GROUNDS.meadow, [u, v] = P[i], s = rngOf(i * 19 + 3);
    const blob = (gx, gy, m) => { x.beginPath(); for (let j = 0; j < 15; j++) { const t = j / 15 * 6.2832, w = 1 + Math.sin(j * 2.7 + i) * .07; x[j ? 'lineTo' : 'moveTo'](u + gx + Math.cos(t) * 50 * k * w * m, v + gy + Math.sin(t) * 27 * k * w * m); } x.closePath(); };
    blob(3 * k, 7 * k, 1); x.fillStyle = 'rgba(23,18,14,.6)'; x.fill(); blob(0, 0, 1); x.fillStyle = G.grass[0]; x.fill(); x.save(); x.clip(); for (let j = 0; j < 12; j++) { x.fillStyle = G.grass[1 + j % 2]; x.beginPath(); x.ellipse(u + (s() - .5) * 96 * k, v + (s() - .5) * 50 * k, (6 + s() * 12) * k, (2 + s() * 4) * k, 0, 0, 7); x.fill(); }
    x.strokeStyle = G.dirt; x.lineWidth = 11 * k; x.beginPath(); x.ellipse(u, v + 6 * k, 27 * k, 11 * k, 0, 0, 7); x.stroke(); x.strokeStyle = G.hi; x.lineWidth = 2 * k; x.beginPath(); x.ellipse(u, v + 3 * k, 31 * k, 13 * k, 0, 3.3, 6); x.stroke(); x.restore();
    blob(0, 0, 1); x.strokeStyle = INK; x.lineWidth = 3.4 * k; x.stroke();
    for (const [name, dx, dy, z] of things) { x.save(); x.translate(u + dx * k, v + dy * k); x.scale(k, k); if (farProp(name)) drawFar(x, name, 0, 0, 0, z); else drawProp(x, name, 0, 0, z); x.restore(); }
    if (!open[i]) { x.save(); blob(0, 0, 1); x.clip(); x.globalAlpha = .34; x.fillStyle = INK; for (let g = -60; g < 60; g += 5) { x.fillRect(u - 60 * k, v + g * k * .6, 120 * k, 1.3 * k); } x.restore(); }
  });
}
