/* What moves in the far worlds: the tide, the tractor, cracks and holes in the ice, belts, the crane, steam, crust, logs,
   boost strips, and the stars under the road. worlds.js says what is true, this file only shows it. Pictures: assets/dirt/far.webp */
import { S } from './state.js';
import { K, HT } from './dirt.js';
import { INK, YEL, RED, CREAM, mk, inked, toneOf } from './ink.js';
import { tideAt, liftOn, crustAt, logSide, CUT, LIFTT } from './worlds.js';

const far = { j: null, img: null };
export async function loadFar(v) { const img = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'assets/dirt/far.webp?v=' + v; }); [far.j, far.img] = await Promise.all([fetch('assets/dirt/far.json?v=' + v).then(r => r.json()), img]); }
export const farProp = n => far.j && far.j.f[n];
export function drawFar(c, n, u, v, h, k) { const f = farProp(n); if (!f) return; k = k || 1; c.drawImage(far.img, f[0], f[1], f[2], f[3], u - f[4] * k, v - h * K - f[5] * k, f[2] * k, f[3] * k); }
export const uvOf = (up, x, y) => up ? [900 - y, x] : [x, y];

let D = null, space = null;                              // what was made for the ground on show
const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ---------- once for each ground ---------- */
export function dressWorld(G) {
  D = null; space = null; const w = S.track.world; if (!w) return; D = { G, id: w.id, tide: null };
  if (G.wet) { const { w: W, h: H, map } = G.wet, L = []; D.tide = L;
    for (let l = 0; l < 7; l++) { const lim = 4 + l * 40, c = mk(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), o = new Uint32Array(im.data.buffer);
      for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const k = y * W + q, m = map[k]; if (m === 255 || m > lim) continue; const d = lim - m, e = q > 0 && q < W - 1 && y > 0 && y < H - 1 && (map[k - 1] > lim || map[k + 1] > lim || map[k + W] > lim || map[k - W] > lim), wv = Math.sin(d * 0.24 + Math.sin(q * 0.09) + Math.sin(y * 0.07)), dot = ((q + y) & 3) === 0 && ((q - y) & 3) === 0;
        o[k] = e ? 0xff0e1217 : d < 9 ? 0xf2dcf2f6 : wv > 0.93 ? 0xe8d2e0b0 : d > 90 ? (dot ? 0xf0a08a3c : 0xf0927a2e) : d > 40 ? (dot ? 0xe8927a2e : 0xe8ac9a44) : (dot ? 0xd8ac9a44 : 0xd0bcae5c); }
      x.putImageData(im, 0, 0); L.push(c); } }
  if (w.id === 'moon' || w.id === 'ring') space = skyPage(G.view, w.id);
}
/* stars and planets: one page that slides slower than the road */
function skyPage(b, id) {
  const k = 0.75, c = mk(b.Wu * k, b.Hv * k), x = c.getContext('2d'), r = rnd(id === 'moon' ? 77 : 41); x.scale(k, k); x.fillStyle = id === 'moon' ? '#0e0c16' : '#120f22'; x.fillRect(0, 0, b.Wu, b.Hv);
  for (let i = 0; i < 5; i++) { const u = r() * b.Wu, v = r() * b.Hv, R = 150 + r() * 200; x.fillStyle = id === 'moon' ? '#1b1a30' : ['#2a1d44', '#1c2a4c', '#3a1f45'][i % 3]; for (let q = 0; q < 700; q++) { const a = r() * 6.28, d = R * Math.sqrt(r()), s = 3.4 * (1 - d / R) + 0.6; x.beginPath(); x.arc(Math.round((u + Math.cos(a) * d) / 9) * 9, Math.round((v + Math.sin(a) * d * 0.6) / 9) * 9, s, 0, 7); x.fill(); } }
  for (let i = 0; i < 620; i++) { const s = r() < 0.06 ? 3 : 0.8 + r(), u = r() * b.Wu, v = r() * b.Hv; x.fillStyle = r() < 0.2 ? '#ffe39a' : r() < 0.2 ? '#a9d8ea' : '#f4efe2'; if (s === 3) { x.beginPath(); for (let j = 0; j < 8; j++) { const a = j * 0.785, z = j & 1 ? 1.4 : 7; x.lineTo(u + Math.cos(a) * z, v + Math.sin(a) * z); } x.fill(); } else x.fillRect(u, v, s * 1.6, s * 1.6); }
  const ball = (u, v, R, base, lite, dark, bands) => { x.save(); x.beginPath(); x.arc(u, v, R, 0, 7); x.fillStyle = base; x.fill(); x.clip(); bands();
    x.fillStyle = dark; x.beginPath(); x.arc(u, v, R + 2, 0, 6.2832); x.closePath(); x.moveTo(u + R * 0.68, v - R * 0.26); x.arc(u - R * 0.34, v - R * 0.26, R * 1.02, 0, 6.2832); x.closePath(); x.fill('evenodd'); for (let a = -1.1; a < 2.6; a += 0.075) for (let j = 1; j < 4; j++) { const d = R * 1.02 - j * R * 0.06, X = u - R * 0.34 + Math.cos(a) * d, Y = v - R * 0.26 + Math.sin(a) * d; x.beginPath(); x.arc(X, Y, R * 0.022 * (3.6 - j), 0, 7); x.fill(); }
    x.fillStyle = lite; x.beginPath(); x.ellipse(u - R * 0.42, v - R * 0.44, R * 0.24, R * 0.12, -0.7, 0, 7); x.fill(); x.restore(); x.strokeStyle = INK; x.lineWidth = Math.max(4, R * 0.045); x.beginPath(); x.arc(u, v, R, 0, 7); x.stroke(); x.strokeStyle = 'rgba(239,227,198,.5)'; x.lineWidth = 1.5; x.beginPath(); x.arc(u, v, R + x.lineWidth + 2, 2.4, 5.2); x.stroke(); };
  const blob = (u, v, R, s) => { const q = rnd(s); x.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28, d = R * (0.55 + q() * 0.6); x.lineTo(u + Math.cos(a) * d * 1.3, v + Math.sin(a) * d * 0.8); } x.closePath(); x.fill(); };
  const W = b.Wu, H = b.Hv; if (id === 'moon') for (const [u, v, R] of b.up ? [[W * 0.7, H * 0.1, 118], [W * 0.16, H * 0.93, 60]] : [[W * 0.12, H * 0.2, 118], [W * 0.92, H * 0.85, 60]]) R > 100 ? ball(u, v, R, '#3f8fc0', '#d9f1f6', 'rgba(16,20,48,.72)', () => { x.fillStyle = '#5f9e4e'; blob(u - 30, v - 24, 46, 9); blob(u + 44, v + 30, 40, 13); blob(u - 50, v + 56, 26, 22); x.fillStyle = '#f4f3ea'; blob(u + 14, v - 62, 24, 31); blob(u - 8, v + 10, 20, 37); blob(u + 60, v - 26, 17, 44); }) : ball(u, v, R, '#d99a55', '#ffe0ab', 'rgba(50,20,40,.7)', () => { x.fillStyle = '#b8743e'; x.fillRect(u - R, v - 12, R * 2, 12); x.fillRect(u - R, v + 20, R * 2, 8); });
  else for (let i = 0; i < 5; i++) { const T = [[0.2, 0.16, 104], [0.82, 0.34, 62], [0.26, 0.52, 74], [0.78, 0.72, 120], [0.18, 0.88, 58]][i], u = W * T[0], v = H * T[1], R = T[2], C = [['#e0a046', '#ffe2a4', '#c27a34'], ['#cf5a48', '#ffb79a', '#a8402f'], ['#4d9fb8', '#d3f0f2', '#3a7f9e'], ['#8a62b8', '#dcbcf0', '#6d4a9a'], ['#8fb25a', '#e0efb0', '#6c8f42']][i];
    if (i === 0 || i === 3) { x.save(); x.translate(u, v); x.rotate(-0.35); x.strokeStyle = INK; x.lineWidth = 24; x.beginPath(); x.ellipse(0, 0, R * 1.75, R * 0.42, 0, 0, 7); x.stroke(); x.strokeStyle = i ? '#f0c96a' : '#d9b98a'; x.lineWidth = 16; x.stroke(); x.restore(); }
    ball(u, v, R, C[0], C[1], 'rgba(20,12,40,.66)', () => { x.fillStyle = C[2]; for (let j = -2; j < 3; j++) { x.beginPath(); x.ellipse(u, v + j * R * 0.4, R * 1.1, R * 0.1, -0.35, 0, 7); x.fill(); } });
    if (i === 0 || i === 3) { x.save(); x.translate(u, v); x.rotate(-0.35); x.strokeStyle = INK; x.lineWidth = 24; x.beginPath(); x.ellipse(0, 0, R * 1.75, R * 0.42, 0, 0.12, 3.02); x.stroke(); x.strokeStyle = i ? '#f0c96a' : '#d9b98a'; x.lineWidth = 16; x.stroke(); x.restore(); } }
  return c;
}
/* the sky under and round the road */
export function drawSky(ctx, b, x0, y0) { if (space) ctx.drawImage(space, b.U0 + (x0 - b.U0) * 0.45, b.V0 + (y0 - b.V0) * 0.45, b.Wu, b.Hv); }
export const hasSky = () => !!space;

const lane = (P, N, a, b, w, put, z) => { const L = [], R = []; for (let i = a; i <= b; i++) { const p = P[i], q = N[i]; L.push(put(p[0] + q[0] * w, p[1] + q[1] * w, z || 0)); R.push(put(p[0] - q[0] * w, p[1] - q[1] * w, z || 0)); } return L.concat(R.reverse()); };
const path = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
const cracks = (c, u, v, R, n, seed) => { const r = rnd(seed); c.lineCap = 'round'; for (let i = 0; i < n; i++) { let a = i / n * 6.28 + r(), x = u, y = v; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 3; j++) { a += (r() - 0.5) * 1.2; x += Math.cos(a) * R / 3; y += Math.sin(a) * R / 3 * 0.8; c.lineTo(x, y); } c.stroke(); } };

/* ---------- each frame, on the ground, under the riders ---------- */
export function worldLow(ctx, clock, put, see) {
  if (!D) return; const T = S.track, b = D.G.view, t = S.race.started ? S.race.t : 0, up = b.up, hd = T.normals;
  if (D.tide) { const q = tideAt(t) * 6.2, i = Math.min(6, Math.floor(q)), f = Math.min(1, q - i); ctx.drawImage(D.tide[i], b.U0, b.V0, b.Wu, b.Hv); if (f > 0.02 && i < 6) { ctx.globalAlpha = f; ctx.drawImage(D.tide[i + 1], b.U0, b.V0, b.Wu, b.Hv); ctx.globalAlpha = 1; } }
  for (const sh of T.shorts) {
    if (sh.kind === 'corn' || sh.kind === 'snow') { const cut = sh.openT == null ? 0 : (S.race.t - sh.openT) / CUT; if (cut < 1.15) cover(ctx, sh, cut, put, see, up, clock); else if (sh.kind === 'snow' && !sh.broke) sh.broke = 1; }
    if (sh.kind === 'crust') { const q = crustAt(sh, t), P = lane(sh.pts, sh.nor, 6, sh.n - 7, sh.w / 2 - 3, put);
      if (q.gone) { const r = rnd(sh.k * 91 + 7), a0 = 5, a1 = sh.n - 6;   // the crust is gone: a torn channel, broken edges, a tongue at each end, the hottest part down the middle
          const flow = (f, jag, z) => { const L = [], R = []; for (let i = a0; i <= a1; i++) { const p = sh.pts[i], n = sh.nor[i], e = Math.min(1, Math.sqrt(Math.min(i - a0, a1 - i) / 4.5) + 0.12), c = Math.sin(i * 0.55 + clock * 0.7) * jag * 0.35; for (const [A, sg] of [[L, 1], [R, -1]]) { const w = sg * (sh.w / 2 * f * e - 3 + (r() - 0.6) * jag * e) + c; A.push(put(p[0] + n[0] * w, p[1] + n[1] * w, z)); } } return L.concat(R.reverse()); };
          const P = flow(1, 9, 0); path(ctx, P); ctx.lineJoin = 'round'; ctx.strokeStyle = '#6d5a58'; ctx.lineWidth = 13; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke(); ctx.fillStyle = '#7e2314'; ctx.fill(); ctx.save(); path(ctx, P); ctx.clip(); ctx.translate(4, 9); path(ctx, P); ctx.fillStyle = '#d8461e'; ctx.fill(); ctx.translate(-4, -9); path(ctx, flow(0.62, 8, -2)); ctx.fillStyle = '#ee7422'; ctx.fill(); path(ctx, flow(0.26, 6, -2)); ctx.fillStyle = '#ffc23a'; ctx.fill(); for (let i = 8; i < sh.n - 8; i += 2) { const p = sh.pts[i], n = sh.nor[i], o = (r() - 0.5) * sh.w * 0.9, a = put(p[0] + n[0] * o, p[1] + n[1] * o, -2), R = 6 + r() * 14; ctx.fillStyle = (i >> 1) % 3 ? '#f6a22a' : '#ffe27a'; ctx.beginPath(); ctx.ellipse(a[0] + Math.sin(clock + i) * 4, a[1], R, R * 0.4, 0, 0, 7); ctx.fill(); if (r() < 0.45) inked(ctx, [[a[0] - R, a[1] - 9], [a[0] + R * 0.4, a[1] - 13], [a[0] + R, a[1] - 5], [a[0] - R * 0.3, a[1] - 1]], '#4a3a3c', 2); } ctx.restore(); }
      else { const g = q.glow, beat = g ? 0.35 + 0.65 * Math.abs(Math.sin(clock * (3 + g * 8))) : 0.3; ctx.save(); path(ctx, P); ctx.clip(); if (g) { ctx.globalAlpha = 0.45 * beat * (0.4 + g * 0.6); ctx.fillStyle = '#ff7a1e'; ctx.fillRect(b.U0, b.V0, b.Wu, b.Hv); } ctx.globalAlpha = g ? 0.5 + 0.5 * beat : 0.45; ctx.strokeStyle = g ? '#ffc23a' : '#a8482a'; ctx.lineWidth = g ? 2 + g * 3 : 1.6; for (let i = 9; i < sh.n - 8; i += 5) { const a = put(sh.pts[i][0], sh.pts[i][1], 0); cracks(ctx, a[0] + ((i * 13) % 17) - 8, a[1], sh.w * 0.55, 4, i * 31 + 5); } ctx.restore(); ctx.globalAlpha = 1; } }
    if (sh.hole >= 0) { const p = sh.pts[sh.hole], n = sh.nor[sh.hole], o = sh.w * 0.35; if (sh.openT != null) hole(ctx, put(p[0] + n[0] * o, p[1] + n[1] * o, 0), 24, T.lapNow - sh.holeLap, 17); }
  }
  T.holes.forEach((h, i) => hole(ctx, put(h.x, h.y, 0), h.r, T.lapNow - h.lap, 60 + i * 7));
  for (const z of T.def.zones) {
    if (z.type === 'belt') { const s = (z.side || 1), a = Math.round(z.a * T.N), e = Math.round(z.b * T.N); for (const [o, v] of [[0.23, 135], [-0.29, -80]]) for (let q = ((clock * v / 12) % 4 + 4) % 4 + a; q < e - 1; q += 4) chev(ctx, T, q, o * s, T.width * 0.13, Math.sign(v), put, v > 0 ? YEL : '#d06a52', 5); }
    if (z.type === 'boost') { const a = z.a * T.N, e = z.b * T.N, l = e - a, q = a + (clock * 30) % l; for (let j = 0; j < 3; j++) { const i = a + (q - a + j * 2.6) % l; chev(ctx, T, i, 0.27 * (z.side || 1), T.width * 0.15, 1, put, CREAM, 6); } }
  }
  for (const l of T.lifts) { const o = liftOn(l, t), p = put(l.x, l.y, 0);
    if (l.kind === 'vent') { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(p[0], p[1], l.r + 5, l.r * 0.78 + 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = o.on ? '#f7a030' : o.wait < 1 && Math.floor(clock * 10) & 1 ? YEL : '#7a4434'; ctx.beginPath(); ctx.ellipse(p[0], p[1], l.r, l.r * 0.74, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; for (let i = -2; i < 3; i++) { const w = Math.sqrt(1 - (i / 3) ** 2) * l.r; ctx.beginPath(); ctx.moveTo(p[0] - w, p[1] + i * 8); ctx.lineTo(p[0] + w, p[1] + i * 8); ctx.stroke(); } }
    else { const h = o.on ? 0 : 1 - Math.abs(o.wait / (LIFTT.car.per - LIFTT.car.on) * 2 - 1), k = Math.min(1, h * 2.4); ctx.fillStyle = 'rgba(23,18,14,.4)'; ctx.beginPath(); ctx.ellipse(p[0] + 8 + k * 40, p[1] + 4 + k * 22, 38 - k * 8, 22 - k * 5, 0, 0, 7); ctx.fill(); if (o.wait && o.wait < 1.2) { ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.setLineDash([9, 6]); ctx.beginPath(); ctx.ellipse(p[0], p[1], 40, 28, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); } if (o.on) { drawFar(ctx, 'wreck', p[0], p[1] + 14, 0, 1); const q = T.normals[l.i], a = uvOf(up, l.x - q[1] * -20, l.y + q[0] * -20); } } }
  for (const l of T.logs) { const s = logSide(l, t) * T.width, p = T.pts[l.i], n = hd[l.i], w = T.width * 0.2, A = put(p[0] + n[0] * (s - w), p[1] + n[1] * (s - w), 9), B = put(p[0] + n[0] * (s + w), p[1] + n[1] * (s + w), 9), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, ox = -dy / L * 11, oy = dx / L * 11, tr = s * 0.09;
    ctx.strokeStyle = 'rgba(23,18,14,.42)'; ctx.lineWidth = 23; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A[0] + 8, A[1] + 9); ctx.lineTo(B[0] + 8, B[1] + 9); ctx.stroke(); ctx.lineCap = 'butt';
    inked(ctx, [[A[0] + ox, A[1] + oy], [B[0] + ox, B[1] + oy], [B[0] - ox, B[1] - oy], [A[0] - ox, A[1] - oy]], '#8a5a34', 3); ctx.lineWidth = 2; for (let j = 0; j < 4; j++) { const q = Math.cos(tr + j * 1.57), y = Math.sin(tr + j * 1.57); if (y < 0) continue; ctx.strokeStyle = j & 1 ? '#5a3820' : '#b98350'; ctx.beginPath(); ctx.moveTo(A[0] + ox * q, A[1] + oy * q); ctx.lineTo(B[0] + ox * q, B[1] + oy * q); ctx.stroke(); }
    ctx.fillStyle = '#d9b07a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.ellipse(B[0], B[1], 6, 11, Math.atan2(dy, dx), 0, 7); ctx.fill(); ctx.stroke(); }
}
function hole(c, p, R, since, seed) {                    // since: laps since it gave way. -1: the lap before, it cracks
  if (since < -1) return; c.strokeStyle = '#1f4f70'; c.lineWidth = 2; cracks(c, p[0], p[1], R * (since < 0 ? 1.25 : 1.7), 8, seed); if (since < 0) { c.strokeStyle = '#f4fbfb'; c.lineWidth = 1.2; cracks(c, p[0] + 1.5, p[1] + 1.5, R * 0.9, 6, seed); return; }
  const r = rnd(seed), P = [], Q = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, d = R * (0.86 + r() * 0.3); P.push([p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d * 0.78]); Q.push([p[0] + Math.cos(a) * d * 0.82, p[1] + 4 + Math.sin(a) * d * 0.6]); } inked(c, P, '#dff1f4', 3); inked(c, Q, '#1d4a68', 1.6); c.fillStyle = '#4f93b0'; c.beginPath(); c.ellipse(p[0] - R * 0.2, p[1] + 8, R * 0.34, R * 0.1, 0, 0, 7); c.fill(); inked(c, [[p[0] + 2, p[1] - 3], [p[0] + 14, p[1] - 1], [p[0] + 9, p[1] + 7]], '#eef8f8', 1.6);
}
function chev(c, T, i, o, w, dir, put, col, lw) { const N = T.N, at = (k, s) => { const j = ((Math.floor(k) % N) + N) % N, f = k - Math.floor(k), p = T.pts[j], q = T.pts[(j + 1) % N], n = T.normals[j], l = o * T.width + s; return put(p[0] + (q[0] - p[0]) * f + n[0] * l, p[1] + (q[1] - p[1]) * f + n[1] * l, 1); }, a = at(i, -w), m = at(i + dir * 1.1, 0), b = at(i, w); for (const [s, k] of [[INK, lw + 3.4], [col, lw]]) { c.strokeStyle = s; c.lineWidth = k; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(m[0], m[1]); c.lineTo(b[0], b[1]); c.stroke(); } }

/* three stalks of standing corn with their cobs, inked once and stamped; two pictures so a row does not repeat */
let corn = null;
function cornPic(v) { corn = corn || [0, 1].map(k => { const o = mk(72, 92), c = o.getContext('2d'); c.lineCap = c.lineJoin = 'round'; c.fillStyle = 'rgba(38,24,14,.45)'; c.beginPath(); c.ellipse(44, 80, 26, 9, 0, 0, 7); c.fill();
  const leaf = (x, y, dx, dy, w, col) => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * 0.45, y - dy, x + dx, y + 4); c.quadraticCurveTo(x + dx * 0.4, y - dy + w * 1.7, x, y + w); c.closePath(); c.lineWidth = 4; c.strokeStyle = '#17120E'; c.stroke(); c.fillStyle = col; c.fill(); };
  for (const [x, y, z] of k ? [[24, 74, 0.86], [48, 78, 1], [35, 84, 0.8]] : [[46, 73, 0.9], [22, 78, 1], [37, 85, 0.76]]) { const h = 60 * z; c.strokeStyle = '#17120E'; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2, y - h); c.stroke(); c.strokeStyle = '#7f9a3a'; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 4; i++) { const s = (i + k) & 1 ? 1 : -1; leaf(x, y - 10 - i * 12 * z, s * (22 - i * 2.4) * z, 15 * z, 5, s > 0 ? '#56762c' : '#93ad3f'); }
    c.fillStyle = '#17120E'; c.beginPath(); c.ellipse(x + 5, y - h * 0.56, 6.6, 11, 0.3, 0, 7); c.fill(); c.fillStyle = '#F2C230'; c.beginPath(); c.ellipse(x + 5, y - h * 0.56, 4.2, 8.6, 0.3, 0, 7); c.fill(); c.fillStyle = '#c98f1d'; for (let i = 0; i < 3; i++) c.fillRect(x + 5, y - h * 0.56 - 5 + i * 4, 2.4, 1.8);
    c.strokeStyle = '#17120E'; c.lineWidth = 5; c.beginPath(); for (const d of [-7, 0, 7]) { c.moveTo(x + 2, y - h); c.lineTo(x + 2 + d, y - h - 9 + Math.abs(d) * 0.3); } c.stroke(); c.strokeStyle = '#E3BE62'; c.lineWidth = 2.4; c.stroke(); }
  return o; }); return corn[v]; }
/* standing corn, or banked snow, over a short way that is still shut; the tractor (or the thaw) eats it from one end */
function cover(c, sh, cut, put, see, up, clock) {
  const list = [], n = sh.n, head = cut * (n - 1); for (let i = 7; i < n - 7; i += sh.kind === 'corn' ? 1.6 : 2) { if (cut > 0 && i < head) continue; const j = Math.floor(i), p = sh.pts[j], q = sh.nor[j], row = Math.round((i - 7) / 1.6) % 3; for (const s of sh.kind === 'corn' ? [row - 1] : [(j & 2 ? -0.5 : 0.5)]) { const o = s * sh.w * (sh.kind === 'corn' ? 0.3 : 0.5), a = put(p[0] + q[0] * o, p[1] + q[1] * o, 0); if (see(a[0], a[1])) list.push([a[0] + (j * 37 % 9) - 4, a[1], j]); } }
  let tr = null; if (sh.kind === 'corn' && cut > 0 && cut < 1.1) { const j = Math.max(0, Math.min(n - 2, Math.floor(head))), p = sh.pts[j], q = sh.pts[j + 1], f = Math.min(1, head - j), a = put(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 0), z = uvOf(up, q[0], q[1]), y = uvOf(up, p[0], p[1]); tr = [a[0], a[1], (Math.round(Math.atan2(z[1] - y[1], z[0] - y[0]) / 0.7854) + 8) % 8]; list.push([a[0], a[1] + 10, -1]); }
  if (sh.kind === 'snow') { const e = (l, dx, dy, g, col) => { const k = 0.8 + (l[2] * 29 % 17) / 26; c.fillStyle = col; c.beginPath(); c.ellipse(l[0] + dx, l[1] - 8 + dy, 36 * k + g, 27 * k + g, 0.2, 0, 7); c.fill(); };
    for (const l of list) e(l, 9, 13, 0, 'rgba(23,18,14,.34)'); for (const l of list) e(l, 0, 0, 3.4, '#17120E'); for (const l of list) e(l, 0, 0, 0, '#9FC3D6'); for (const l of list) e(l, -3, -5, -5, '#DDEBF0'); for (const l of list) e(l, -7, -10, -14, '#FFFFFF');
    c.strokeStyle = 'rgba(23,18,14,.6)'; c.lineWidth = 2; c.beginPath(); for (const l of list) if (l[2] % 3 === 0) { const x = l[0] + (l[2] * 13 % 19) - 4, y = l[1] + 2; c.moveTo(x - 9, y + 5); c.quadraticCurveTo(x + 2, y + 7, x + 11, y - 3); } c.stroke();
    c.fillStyle = 'rgba(70,110,135,.6)'; for (const l of list) if (l[2] % 3) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(l[0] + 6 + i * 6, l[1] + 9 - (i & 1) * 6, 1.9 - i * 0.25, 0, 7); c.fill(); } return; }
  list.sort((a, b) => a[1] - b[1]); for (const l of list) if (l[2] < 0) { drawFar(c, 'tractor' + tr[2], tr[0], tr[1] + 12 + Math.sin(clock * 30), 0, 1); for (let i = 0; i < 5; i++) { const q = (clock * 2 + i * 0.2) % 1; c.fillStyle = i & 1 ? '#e3be62' : '#f3d98f'; c.beginPath(); c.arc(tr[0] - 30 + i * 13, tr[1] - 14 - q * 34, 5 * (1 - q) + 1, 0, 7); c.fill(); } }
    else if (sh.kind === 'corn') c.drawImage(cornPic(l[2] >> 1 & 1), l[0] - 36, l[1] - 62, 72, 92);
}
/* ---------- each frame, over the riders ---------- */
export function worldHigh(ctx, clock, put) {
  if (!D) return; const T = S.track, t = S.race.started ? S.race.t : 0;
  for (const l of T.lifts) { const o = liftOn(l, t), p = put(l.x, l.y, 0);
    if (l.kind === 'vent') { const n = o.on ? 9 : o.wait < 1 ? 3 : 1; for (let i = 0; i < n; i++) { const q = (clock * (o.on ? 1.5 : 0.7) + i / n) % 1, R = (o.on ? 9 + q * 27 : 4 + q * 9), y = p[1] - q * (o.on ? 128 : 46), x = p[0] + Math.sin(i * 2.3 + clock * 2) * (4 + q * 11); ctx.globalAlpha = Math.min(1, (1 - q) * 1.5) * 0.86; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, R + 2, 0, 7); ctx.fill(); ctx.fillStyle = q < 0.25 && o.on ? '#ffd890' : '#f0ebe2'; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(120,104,104,.5)'; ctx.beginPath(); ctx.arc(x + R * 0.3, y + R * 0.34, R * 0.55, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
    else if (!o.on || o.p < 0.07 || o.p > 0.95) { const h = o.on ? 0 : 1 - Math.abs(o.wait / (LIFTT.car.per - LIFTT.car.on) * 2 - 1), z = Math.min(1, h * 2.4) * 96, y = p[1] - z; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(p[0], y - 34); ctx.lineTo(p[0] + 6, y - 420); ctx.stroke(); inked(ctx, [[p[0] - 24, y - 26], [p[0] + 24, y - 26], [p[0] + 18, y - 40], [p[0] - 18, y - 40]], RED, 3); ctx.fillStyle = CREAM; ctx.fillRect(p[0] - 12, y - 36, 24, 5); if (!o.on) drawFar(ctx, 'wreck', p[0], y + 14, 0, 1); }
  }
}
