/* The race picture: the dug ground (dirt.js) baked once for the way the phone is held, then riders, crowd, weather and mud
   drawn live over it from a camera that fills the whole screen. Place on the page: u, v (a quarter turn of the world when
   the phone is upright); height climbs the page by K per unit. */
import { S } from './state.js';
import { K, HT, bakeGround } from './dirt.js';
import { FEEL, calm, shake } from './feel.js';
import { INK, YEL, RED, CREAM, mk, toneOf, words, inked, thing } from './ink.js';
import { drawFx, mud } from './fx.js';
import { rideById } from './rides.js';
import { riderSheet, loadRideArt, CELL, PPM, FEET } from './ridesart.js';
import { loadFar, farProp, drawFar, dressWorld, worldLow, worldHigh, drawSky, hasSky } from './worlddraw.js';
import { drawStrip, drawCount, drawFinish, drawHelp, skins } from './board.js';

export const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
export const view = { up: false, s: 1, z: 1, cu: 450, cv: 800, w: 900, h: 1600, dpr: 1, box: null };
const BIKE = 32, GROUND = ['meadow', 'desert', 'meadow', 'canyon', 'stadium', 'swamp', 'prairie', 'storm', 'swamp', 'prairie', 'desert', 'ridge'];
const art = { props: null, pj: null };

export async function loadArt(v) {
  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'assets/dirt/' + src + '?v=' + v; });
  const f = document.fonts ? new FontFace('Pit Lilita', 'url(assets/dirt/lilita.woff2?v=' + v + ')').load().then(x => document.fonts.add(x)).catch(() => { }) : 0;
  [art.pj, art.props] = await Promise.all([fetch('assets/dirt/props.json?v=' + v).then(r => r.json()), img('props.webp'), loadRideArt(), f, loadFar(v)]);
  skins();
}

/* ---------- the page and its box ---------- */
export function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight, up = h > w;
  canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr); canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  document.body.classList.add('pbr-v2'); document.body.classList.toggle('pbr-up', up);
  const TW = up ? 900 : 1600, TH = up ? 1600 : 900, s = Math.min(w / TW, h / TH), W = Math.min(TW * 1.45, Math.max(TW, w / s)), H = Math.min(TH * 1.45, Math.max(TH, h / s));
  Object.assign(view, { up, dpr, s, w, h, box: { up, U0: Math.round((TW - W) / 2), V0: Math.round((TH - H) / 2), Wu: Math.round(W), Hv: Math.round(H) } });
  if (S.track && S.race.active) prepTrack();
}
window.addEventListener('resize', resize);
export const uv = (x, y) => view.up ? [900 - y, x] : [x, y];

/* ---------- baking the ground, in slices, behind the gate board ---------- */
let G = null, job = null, marks = [], markN = 0, deck = null;
const kept = [];                                       // the last grounds, so a rematch starts at once
export const ready = () => !!G && !job && !painting;
const gate = () => document.getElementById('gate');
export function prepTrack(fresh) {
  const t = S.track; if (!t) return; const b = view.box; if (fresh) { marks = []; markN = 0; cam.on = false; paintRiders(); }
  const def = t.def, key = [def.name, S.race.variant, t.pts.length, t.pts[5][0] | 0, t.pts[5][1] | 0, b.up, b.Wu, b.Hv].join('|');
  const old = kept.find(k => k.key === key); if (old) { job = null; dressUp(old); return; }
  const ti = S.race.trackIndex, name = t.world ? t.world.ground : GROUND[ti] || ['meadow', 'desert', 'canyon', 'prairie', 'swamp', 'ridge'][Math.abs(t.pts.length * 7) % 6], ppu = Math.max(0.8, Math.min(1.12, view.s * view.dpr * FEEL.zoom));
  G = null; job = { it: bakeGround(t, name, b, ppu, ti + 1), key, p: 0 };
  const g = gate(); if (g) { g.querySelector('b').textContent = def.name; g.querySelector('i').style.width = '0%'; g.classList.add('show'); }
}
export function bakeStep(ms) {
  if (!job) return; const t0 = performance.now(); let r;
  do { r = job.it.next(); if (r.done) break; } while (performance.now() - t0 < ms);
  if (!r.done) { const g = gate(); if (g) g.querySelector('i').style.width = Math.round(r.value * 100) + '%'; return; }
  const o = r.value; o.key = job.key; job = null; kept.unshift(o); if (kept.length > 2) kept.length = 2; dressUp(o);
}
export function drawProp(c, n, u, v, z) { const f = art.pj && art.pj.f[n]; if (f) c.drawImage(art.props, f[0], f[1], f[2], f[3], u - f[4] * z, v - f[5] * z, f[2] * z, f[3] * z); }   // one thing standing on a page
function drop(c, n, u, v, h) { const f = art.pj && art.pj.f[n]; if (!f) { drawFar(c, n, u, v, h); return; } c.drawImage(art.props, f[0], f[1], f[2], f[3], u - f[4], v - h * K - f[5], f[2], f[3]); }
const hAt = (u, v) => G.heightAt(u, v);
const yOf = (u, v, z) => v - (G.heightAt(u, v) + (z || 0)) * K;

function dressUp(o) {
  G = o; const c = G.canvas = G.canvas || mk(o.w, o.h), x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, c.width, c.height); dressWorld(G); x.putImageData(new ImageData(new Uint8ClampedArray(o.pixels.buffer), o.w, o.h), 0, 0);
  const b = G.view; x.setTransform(o.ppu, 0, 0, o.ppu, -b.U0 * o.ppu, -b.V0 * o.ppu); G.x = x;
  Object.assign(mud, { dirt: G.G.dirt, hi: G.G.hi, dust: { meadow: '#c79b62', desert: '#e3bf80', canyon: '#cf8f60', prairie: '#cfa567', stadium: '#b08866', swamp: '#94795a', storm: '#8d7c6b', ridge: '#e9eef0' }[G.ground] || G.G.dust || '#c39a63', wet: { lava: '#d8461e', ice: '#dff1f4', moon: '#8d8a90', ring: '#cfe6f2' }[G.ground] || '#3c2515', splash: { lava: ['#f6a22a', '#d8461e'], roofs: ['#f0ebe2', '#b9b0c4'], moon: ['#d5d2cc', '#a9a7a6'], ring: ['#fff3a8', '#8fe6e2'] }[G.ground] || null, g: S.track.world && S.track.world.g ? 150 : 620 });
  const rAt = G.rawAt || G.heightAt;
  // tufts: short pen strokes in the grass
  x.lineCap = 'round'; for (const t of G.dress.tufts) { const y = t[1] - rAt(t[0], t[1]) * K; x.strokeStyle = t[2] > 0.5 ? G.G.tuft : toneOf(G.G.tuft, 0.7); x.lineWidth = 1.3; x.beginPath(); for (let i = -1; i < 2; i++) { x.moveTo(t[0] + i * 2.4, y); x.lineTo(t[0] + i * 4.4 + 1, y - 5 - t[2] * 5); } x.stroke(); }
  startLine(x); deck = null; bridge(x);
  if (G.ground === 'stadium') {                          // night: the page goes dark, every lamp mast throws a stepped pool of light
    // night: one mask of light laid over the ground. The pools join instead of piling up, and their edge breaks into dots.
    const m = document.createElement('canvas'), q = x.canvas; m.width = q.width >> 1; m.height = q.height >> 1; const c = m.getContext('2d'), kx = m.width / b.Wu, ky = m.height / b.Hv; c.setTransform(kx, 0, 0, ky, -b.U0 * kx, -b.V0 * ky); c.fillStyle = '#747aa8'; c.fillRect(b.U0, b.V0, b.Wu, b.Hv);
    const lamps = G.dress.fixed.filter(p => p[0] === 'flood'); for (const [r, col] of [[250, '#a59fb0'], [205, '#d8cbb4'], [150, '#fff3d6']]) { c.fillStyle = col; for (const p of lamps) { const cy = yOf(p[1], p[2]) + 18, R = r * (0.88 + ((p[1] * 7 | 0) % 5) * 0.05); c.beginPath(); for (let k = 0; k < 44; k++) { const a = k / 44 * 6.2832, w = R * (1 + 0.035 * Math.sin(k * 5.1 + p[1]) + 0.025 * Math.sin(k * 2.3)); c.lineTo(p[1] + 12 + Math.cos(a) * w, cy + Math.sin(a) * w * 0.66); } c.fill();
      for (let k = 0; k < 90; k++) for (let j = 1; j < 4; j++) { const a = (k + j * 0.5) / 90 * 6.2832, w = R + j * 7; c.beginPath(); c.arc(p[1] + 12 + Math.cos(a) * w, cy + Math.sin(a) * w * 0.66, 3.1 - j * 0.7, 0, 7); c.fill(); } } }
    x.save(); x.globalCompositeOperation = 'multiply'; x.drawImage(m, b.U0, b.V0, b.Wu, b.Hv); x.restore(); }
  if (G.ground === 'roofs') nightRoofs(x, b);
  for (const p of G.dress.fixed) drop(x, p[0], p[1], p[2], rAt(p[1], p[2]));
  const cols = [RED, YEL, CREAM, '#3a6ea5'];             // bunting
  let ci = 0; for (const r of G.dress.ropes) { const a = [r[0], yOf(r[0], r[1]) - 21], e = [r[2], yOf(r[2], r[3]) - 21], n = Math.max(3, Math.round(Math.hypot(e[0] - a[0], e[1] - a[1]) / 11)), at = t => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t + Math.sin(t * 3.14) * 8];
    x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i <= n; i++) { const q = at(i / n); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } x.stroke();
    for (let i = 0; i < n; i++) { const p = at((i + 0.12) / n), q = at((i + 0.88) / n), w = Math.max(3.4, Math.abs(q[0] - p[0]) / 2), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; inked(x, [[mx - w, my], [mx + w, my], [mx + 1, my + 9]], cols[ci++ % 4], 1.1); } }
  const list = marks; marks = []; for (const m of list) stamp(m);
  crowd = G.dress.crowd; tall = G.dress.fixed.filter(p => { const f = (art.pj && art.pj.f[p[0]]) || farProp(p[0]); return f && f[5] > 22 && G.field(p[1], p[2]) < f[5] + 20; });
  makeShift(true); initWeather(); G.gantry = gantryAt();
  const g = gate(); if (g) g.classList.remove('show');
}
/* a town night: the page goes blue, every sign and the road itself keep their own light */
function nightRoofs(x, b) {
  const q = x.canvas, m = mk(q.width >> 1, q.height >> 1), c = m.getContext('2d'), kx = m.width / b.Wu, ky = m.height / b.Hv, L = G.line; c.setTransform(kx, 0, 0, ky, -b.U0 * kx, -b.V0 * ky); c.fillStyle = '#7d7ab8'; c.fillRect(b.U0, b.V0, b.Wu, b.Hv);
  for (const [r, a, n] of [[190, '#c77fc0', '#74b4d6'], [140, '#f0a0cf', '#9fe0ec']]) for (const p of G.dress.fixed) { const k = p[0] === 'neonA' ? a : p[0] === 'neonB' ? n : 0; if (!k) continue; const cy = p[2] - G.rawAt(p[1], p[2]) * K - 20; c.fillStyle = k; c.beginPath(); c.ellipse(p[1], cy, r, r * 0.66, 0, 0, 7); c.fill(); for (let i = 0; i < 70; i++) for (let j = 1; j < 4; j++) { const t = (i + j * 0.5) / 70 * 6.2832, w = r + j * 7; c.beginPath(); c.arc(p[1] + Math.cos(t) * w, cy + Math.sin(t) * w * 0.66, 3.1 - j * 0.7, 0, 7); c.fill(); } }
  c.lineJoin = 'round'; const run = (a, e) => { c.beginPath(); for (let i = a; i < e; i += 3) c.lineTo(L.X[i], L.Y[i] - 6); }; for (const [w, k] of [[1.5, '#c9b0b4'], [1.1, '#fff0d2']]) { c.strokeStyle = k; c.lineWidth = L.hw * w * 1.3; run(0, L.m); c.closePath(); c.stroke(); for (const R of L.runs) { run(R.a, R.b); c.stroke(); } }
  x.save(); x.globalCompositeOperation = 'multiply'; x.drawImage(m, b.U0, b.V0, b.Wu, b.Hv); x.restore();
}
/* checker laid over the ground, two rows across the line */
function startLine(x) {
  const L = G.line, tx = L.tx[0], ty = L.ty[0], n = Math.round(L.hw * 2 / 10), cw = (L.hw * 2 - 8) / n;
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const a = -L.hw + 4 + i * cw, d = -14 + r * 10, P = [[a, d], [a + cw, d], [a + cw, d + 10], [a, d + 10]].map(q => { const u = L.X[0] - ty * q[0] + tx * q[1], v = L.Y[0] + tx * q[0] + ty * q[1]; return [u, yOf(u, v)]; });
    x.fillStyle = (i + r) & 1 ? 'rgba(23,18,14,.9)' : 'rgba(239,227,198,.94)'; x.beginPath(); P.forEach((p, j) => j ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.fill(); }
}
function gantryAt() { const L = G.line, d = L.hw + 16, tx = L.tx[0], ty = L.ty[0]; let a = [L.X[0] - ty * d, L.Y[0] + tx * d], b = [L.X[0] + ty * d, L.Y[0] - tx * d]; if (a[0] > b[0]) [a, b] = [b, a]; return { a: [a[0], yOf(a[0], a[1]), a[1]], b: [b[0], yOf(b[0], b[1]), b[1]], v: Math.max(a[1], b[1]) }; }
function drawGantry(t) {
  const g = G.gantry, up = 78, wide = Math.abs(g.b[0] - g.a[0]), post = p => { inked(ctx, [[p[0] - 3.5, p[1]], [p[0] + 3.5, p[1]], [p[0] + 3.5, p[1] - up - 24], [p[0] - 3.5, p[1] - up - 24]], RED, 2); ctx.fillStyle = CREAM; for (let i = 0; i < 4; i++) ctx.fillRect(p[0] - 2.6, p[1] - 14 - i * 24, 5.2, 9); inked(ctx, [[p[0] - 13, p[1] + 4], [p[0] + 13, p[1] + 4], [p[0] + 10, p[1] - 8], [p[0] - 10, p[1] - 8]], '#E3BE62', 2); };
  const far = g.a[1] < g.b[1] ? g.a : g.b, near = far === g.a ? g.b : g.a; post(far);
  if (wide > 60) { const q = (f, h) => [g.a[0] + (g.b[0] - g.a[0]) * f, g.a[1] + (g.b[1] - g.a[1]) * f - up - h]; inked(ctx, [q(0, 26), q(1, 26), q(1, 0), q(0, 0)], CREAM, 2.6);
    const n = 14; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) if ((i + r) & 1) for (const hh of [0, 19]) { const h0 = hh + r * 3.5, a = q(i / n, h0), b = q((i + 1) / n, h0), c = q((i + 1) / n, h0 + 3.5), d = q(i / n, h0 + 3.5); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.fill(); }
    const m = q(0.5, 13), last = S.bikes[0] && S.bikes[0].lap >= S.race.laps; ctx.save(); ctx.translate(m[0], m[1]); ctx.rotate(Math.atan2(g.b[1] - g.a[1], g.b[0] - g.a[0])); ctx.fillStyle = INK; ctx.font = '13px ' + "'Pit Lilita',sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(last ? 'FINISH' : 'PIT BIKE RALLY', 0, 0.5); ctx.restore(); }
  post(near);
  for (const p of [far, near]) { ctx.save(); ctx.translate(p[0], p[1] - up - 24); if (p === g.a) ctx.scale(-1, 1); flag(ctx, 0, 0, t + p[0], 1.2); ctx.restore(); }
}
/* a chequered flag that waves in steps */
export function flag(c, x, y, t, k) { const n = 5, w = 7 * k, h = 6 * k, yy = i => Math.sin(Math.floor(t * 9) * 0.9 - i * 0.9) * 2.6 * k * i / n; c.strokeStyle = INK; c.lineWidth = 2.4 * k; c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y - 24 * k); c.stroke();
  const top = [], bot = []; for (let i = 0; i <= n; i++) { top.push([x + i * w, y - 24 * k + yy(i)]); bot.unshift([x + i * w, y - 24 * k + 3 * h + yy(i)]); } inked(c, top.concat(bot), CREAM, 2 * k); c.fillStyle = INK; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if ((i + j) & 1) { c.beginPath(); c.moveTo(x + i * w, y - 24 * k + j * h + yy(i)); c.lineTo(x + (i + 1) * w, y - 24 * k + j * h + yy(i + 1)); c.lineTo(x + (i + 1) * w, y - 24 * k + (j + 1) * h + yy(i + 1)); c.lineTo(x + i * w, y - 24 * k + (j + 1) * h + yy(i)); c.fill(); } }

/* the plank bridge: its shadow lies on the ground, the deck is a page of its own between the riders under and over it */
const DECK = 44;
function deckH(idx) { const t = S.track, z = t.def.zones.find(q => q.type === 'bridge'); if (!z) return 0; const f = idx / t.N, a = Math.min(1, Math.max(0, (f - z.a) / ((z.b - z.a) * 0.3))), b = Math.min(1, Math.max(0, (z.b - f) / ((z.b - z.a) * 0.3))), q = Math.min(a, b); return DECK * q * q * (3 - 2 * q); }
function bridge(x) {
  const L = G.line, z = L.zones.find(q => q.type === 'bridge'); if (!z) return; const E = [], hw = L.hw - 4;
  for (let i = 0; i < L.m; i++) if (L.S[i] >= z.a && L.S[i] <= z.b) { const f = (L.S[i] - z.a) / (z.b - z.a), q = Math.max(0, Math.min(1, Math.min(f, 1 - f) / 0.3)), h = DECK * q * q * (3 - 2 * q); E.push({ u: L.X[i], v: L.Y[i], nx: -L.ty[i], ny: L.tx[i], h }); }
  const at = (e, l, dh) => [e.u + e.nx * l, e.v + e.ny * l - (HT.bank + e.h + (dh || 0)) * K];
  x.fillStyle = 'rgba(23,18,14,.42)'; x.beginPath(); E.forEach((e, i) => { const p = [e.u + e.nx * hw + e.h * 0.8, e.v + e.ny * hw + e.h * 0.45]; i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); for (let i = E.length - 1; i >= 0; i--) { const e = E[i]; x.lineTo(e.u - e.nx * hw + e.h * 0.8, e.v - e.ny * hw + e.h * 0.45); } x.fill();
  deck = mk(G.w, G.h); const c = deck.getContext('2d'), b = G.view; c.setTransform(G.ppu, 0, 0, G.ppu, -b.U0 * G.ppu, -b.V0 * G.ppu);
  const sideOf = l => E.map(e => at(e, l)), fall = E.map(e => [e.u, e.v]);
  for (const l of [hw, -hw]) { const low = E.map(e => [e.u + e.nx * l, e.v + e.ny * l - HT.bank * K + 2]); const top = sideOf(l); inked(c, top.concat(low.reverse()), '#5a3a22', 2.2); for (let i = 3; i < E.length - 3; i += 5) { const e = E[i]; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(...at(e, l)); c.lineTo(e.u + e.nx * l, e.v + e.ny * l - HT.bank * K + 2); c.stroke(); } }
  for (let i = 0; i < E.length - 1; i++) { const a = E[i], e = E[i + 1], tone = ['#b0814a', '#a27340', '#bd8f56', '#98693a'][(i * 7) % 4]; inked(c, [at(a, hw), at(e, hw), at(e, -hw), at(a, -hw)], tone, 1.3); }
  c.globalAlpha = 0.5; for (const l of [-14, 12, 22]) { c.strokeStyle = '#6b4326'; c.lineWidth = 5; c.setLineDash([22, 9, 40, 14]); c.beginPath(); E.forEach((e, i) => { const p = at(e, l); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.stroke(); } c.setLineDash([]); c.globalAlpha = 1;
  for (const l of [hw, -hw]) { const r = E.map(e => at(e, l, 9)); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); r.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); for (let i = 0; i < r.length - 1; i++) { c.strokeStyle = i % 4 < 2 ? RED : CREAM; c.lineWidth = 4; c.lineCap = 'butt'; c.beginPath(); c.moveTo(r[i][0], r[i][1]); c.lineTo(r[i + 1][0], r[i + 1][1]); c.stroke(); } }
}

/* ---------- ruts: pressed into the ground for the whole race, darker with every pass ---------- */
function stamp(m) {
  marks.push(m); const x = G.x, a = uv(m[0], m[1]), b = uv(m[2], m[3]), y0 = yOf(a[0], a[1]), y1 = yOf(b[0], b[1]);
  if (m[5]) { const dx = b[0] - a[0], dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ox = -dy / l * m[5], oy = dx / l * m[5]; for (const s of [-1, 1]) { rut(x, a[0] + ox * s, y0 + oy * s, b[0] + ox * s, y1 + oy * s, m[4]); } return; }
  rut(x, a[0], y0, b[0], y1, m[4]);
}
function rut(x, ax, y0, bx, y1, q) {
  x.lineCap = 'round'; x.strokeStyle = 'rgba(36,20,10,' + (0.13 + q * 0.42) + ')'; x.lineWidth = 3 + q * 4; x.beginPath(); x.moveTo(ax, y0); x.lineTo(bx, y1); x.stroke();
  x.strokeStyle = 'rgba(236,190,130,' + (0.09 + q * 0.2) + ')'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(ax + 2.4 + q * 2, y0 + 1.6 + q); x.lineTo(bx + 2.4 + q * 2, y1 + 1.6 + q); x.stroke();
}
export function press(b) {
  if (!G || G.x == null) return; const over = S.track.onBridge && S.track.onBridge(b.idx), px = b.x - Math.cos(b.heading) * 14, py = b.y - Math.sin(b.heading) * 14;
  if (b.z > 0 || over || !b.mk) { b.mk = b.z > 0 || over ? null : [px, py]; return; }
  if (Math.hypot(px - b.mk[0], py - b.mk[1]) < 13) return; const q = Math.max(0, Math.min(1, (Math.abs(b.slip || 0) - FEEL.slipMark) / 90)) + (b.brake > 0.5 ? 0.3 : 0);
  if (marks.length > 7000) marks.splice(0, 1000); stamp([b.mk[0], b.mk[1], px, py, Math.min(1, q), rideById(b.ride).wide || 0]); b.mk = [px, py];
}

/* ---------- riders: baked in 24 headings and 5 poses, painted per rider ---------- */
let sheets = [], painting = 0;
/* only the riders in this race: each on their own ride, in their own colours. The clock waits until they are painted */
async function paintRiders() {
  const run = ++painting, out = []; sheets = [];
  try { for (const b of S.bikes) { const o = await riderSheet(b.ride, b.color, b.gear); if (run !== painting) return; out.push(o); } sheets = out; ghostS = S.race.ghost ? out[0] : null; painting = 0; }
  catch (e) { if (run !== painting) return; console.error('rider art:', e); setTimeout(() => { if (run === painting) paintRiders(); }, 900); }
}
let ghostS = null;
const headOn = b => b.heading + (view.up ? Math.PI / 2 : 0);
export function liftOf(b) {                             // how high the bike rides above flat ground right now
  const q = uv(b.x, b.y), wg = S.track.world && S.track.world.g || 1150, g = (S.track.onBridge && S.track.onBridge(b.idx) ? HT.bank + deckH(b.idx) : hAt(q[0], q[1])); if (!(b.z > 0)) { b.h0 = g; return [g, g, q]; }
  const T = 2 * (b.vz0 || 260) / wg, p = Math.min(1, b.air / T); return [g, Math.max(g, (b.h0 == null ? g : b.h0) * (1 - p) + g * p + b.z * 0.95), q];
}
function rider(b, i, t) {
  if (b.safeT > 0 && Math.floor(t * 12) & 1) { b.scr = null; return; }
  const fall = b.fallT > 0 ? 1 - b.fallT / (b.fall0 || 0.95) : 0, [g, h, q] = liftOf(b), up = h - g, a = headOn(b) + (b.wob > 0 ? Math.sin(t * FEEL.wobbleRate) * b.wob * 0.26 : 0) + Math.atan2(b.slip || 0, Math.max(120, b.speed)) * -0.55;
  let d = a / (Math.PI / 12); const n = Math.round(d), rest = (d - n) * Math.PI / 12, k = ((n % 24) + 24) % 24, art1 = sheets[i], sheet = art1 && art1.c; if (!sheet) return;
  const pose = b.z > 0 ? 3 : b.landT > 0.12 ? 4 : b.lean < -0.35 ? 1 : b.lean > 0.35 ? 2 : 0, cell = CELL / PPM * BIKE, cx = q[0], cy = q[1] - h * K, sx = q[0] + up * 0.62, sy = q[1] - g * K + up * 0.3;
  const T = S.track, zf = T.world && T.world.id === 'ring' ? T.zoneAt(T.frac(b.idx)) === 'flip' : false; b.flip = (b.flip || 0) + ((zf ? 1 : 0) - (b.flip || 0)) * 0.12; if (fall) { const k = Math.max(0.05, 1 - fall * 0.95); ctx.save(); ctx.translate(cx, cy + fall * fall * 90); ctx.rotate(rest + fall * 4); ctx.scale(k, k); ctx.globalAlpha = Math.min(1, (1 - fall) * 3); const m = 3 * 24 + (((n % 24) + 24) % 24); ctx.drawImage(sheet, (m % 16) * CELL, (m >> 4) * CELL, CELL, CELL, -cell / 2, -cell / 2, cell, cell); ctx.restore(); b.scr = null; return; }
  // shadow: stays on the ground, slides away from the lamp, small and pale at the top of a jump
  const far = Math.min(1, up / 95), sc = 1 - far * 0.42, sIdx = 5 * 24 + k; ctx.save(); ctx.translate(sx, sy); ctx.rotate(rest); ctx.scale(sc, sc); ctx.globalAlpha = 0.6 - far * 0.22; ctx.drawImage(sheet, (sIdx % 16) * CELL, (sIdx >> 4) * CELL, CELL, CELL, -cell / 2, -cell / 2, cell, cell); ctx.restore();
  if (b.nitroT > 0) flame(cx, cy - 6, a, t);
  // squash along the way it falls, and back
  let sqx = 1, sqy = 1; if (b.sq > 0) { const f = b.sq / FEEL.squashT, e = Math.sin(Math.min(1, f) * 3.1416) * FEEL.squash * (b.sqK || 1); sqx = 1 + e; sqy = 1 - e; } else if (b.z > 0 && b.vz > 40) { const e = Math.min(1, b.vz / 300) * 0.13; sqx = 1 - e * 0.6; sqy = 1 + e; }
  const m = pose * 24 + k, r = (m >> 4) * CELL, c = (m % 16) * CELL; ctx.save(); ctx.translate(cx, cy + 8); ctx.scale(sqx, sqy); if (b.flip > 0.02) { ctx.translate(0, 10 * b.flip); ctx.scale(1, 1 - 2 * b.flip); } ctx.translate(0, -8); ctx.rotate(rest); const oy = FEET / PPM * BIKE; ctx.drawImage(sheet, c, r, CELL, CELL, -cell / 2, -oy, cell, cell);
  if (b.mud > 0.04) { ctx.globalAlpha = Math.min(0.95, b.mud); ctx.drawImage(art1.m, c / 2, r / 2, CELL / 2, CELL / 2, -cell / 2, -oy, cell, cell); } ctx.restore();
  b.scr = [cx, cy];
}
function flame(x, y, a, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI); const f = Math.floor(t * 24) % 3, l = [30, 42, 35][f]; inked(ctx, [[18, -6], [18 + l * 0.5, -9 + f * 2], [18 + l, 1 - f], [18 + l * 0.55, 7], [18, 6]], RED, 2.2); ctx.fillStyle = YEL; ctx.beginPath(); ctx.moveTo(18, -3.5); ctx.lineTo(18 + l * 0.62, f - 1); ctx.lineTo(18, 4); ctx.fill(); ctx.restore(); }
/* the plate over a rider's head: yellow for the player, plain for the rest */
function tag(b, i, t) { if (!b.scr || b.fallT > 0) return; const me = i === 0, k = me ? 1 : 0.72, x = b.scr[0], y = b.scr[1] - (me ? 70 : 64) - (me ? Math.abs(Math.sin(t * 3)) * 2 : 0); ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  inked(ctx, me ? [[-14, -11], [14, -12], [13, 5], [5, 7], [0, 14], [-5, 7], [-13, 6]] : [[-12, -9], [12, -9], [11, 7], [-11, 7]], me ? YEL : b.rival ? '#e8806f' : CREAM, 2.4); ctx.fillStyle = INK; ctx.font = "15px 'Pit Lilita',sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.plate, 0, me ? -1.6 : -0.4); ctx.restore(); }

/* ---------- crowd ---------- */
let crowd = [], tall = []; export const cheer = { v: 0 };
function fan(p, t) { const up = cheer.v > p[3] || (Math.floor(t * 2.2 + p[3] * 9) % 5) === 0, hop = cheer.v > p[3] * 0.8 ? Math.abs(Math.sin(t * 9 + p[3] * 20)) * 7 : 0; drop(ctx, 'fan' + p[0] + (up ? 'a' : 'b'), p[1], p[2] - hop, p.h == null ? (p.h = hAt(p[1], p[2])) : p.h); }

/* drifting sand: the zones that move every lap */
let shiftC = null, shiftKey = '';
function makeShift(force) {
  const t = S.track; if (!t.hasShiftZones) { shiftC = null; return; } const key = t.def.zones.map((z, i) => z.shift ? t.zoneRange(i)[0].toFixed(3) : '').join(); if (!force && key === shiftKey) return; shiftKey = key;
  shiftC = shiftC && shiftC.width === G.w && shiftC.height === G.h ? shiftC : mk(G.w, G.h); const x = shiftC.getContext('2d'), b = G.view; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, G.w, G.h); x.setTransform(G.ppu, 0, 0, G.ppu, -b.U0 * G.ppu, -b.V0 * G.ppu); let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  t.def.zones.forEach((z, zi) => { if (!z.shift) return; const [a, e] = t.zoneRange(zi), n = Math.round(((e - a + 1) % 1) * t.N), i0 = Math.round(a * t.N), hw = t.width / 2 - 8, A = [], B = [];
    for (let i = 0; i <= n; i++) { const p = t.pts[(i0 + i) % t.N], q = t.normals[(i0 + i) % t.N], w = hw * Math.min(1, Math.sin((i + 0.6) / (n + 1.2) * 3.1416) * 1.9) * (0.9 + rnd() * 0.12); for (const [s, l] of [[1, A], [-1, B]]) { const c = uv(p[0] + q[0] * w * s, p[1] + q[1] * w * s); l.push([c[0], yOf(c[0], c[1], 3)]); } }
    const P = A.concat(B.reverse()); x.save(); x.translate(4, 4); x.globalAlpha = 0.4; x.fillStyle = INK; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.fill(); x.restore(); inked(x, P, '#e3be62', 2);
    x.save(); x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.clip(); for (let i = 0; i < n; i++) { const p = t.pts[(i0 + i) % t.N], q = t.normals[(i0 + i) % t.N]; for (let j = 0; j < 3; j++) { const l = (rnd() * 2 - 1) * hw, c = uv(p[0] + q[0] * l, p[1] + q[1] * l), y = yOf(c[0], c[1], 3); x.strokeStyle = j ? '#b98f45' : '#f6dc93'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(c[0] - 9, y); x.quadraticCurveTo(c[0], y - 5, c[0] + 9, y); x.stroke(); } } x.restore(); });
}

/* ---------- weather, one kind for each ground ---------- */
let wx = [], cloud = null, bolt = 0, boltIn = 5;
function initWeather() {
  const k = G.G.weather, r = Math.random, n = { clouds: 3, sand: 46, dust: 9, chaff: 40, flash: 10, mist: 6, rain: 90, snow: 90, ember: 40, stars: 0, night: 0 }[k] || 0; wx = []; for (let i = 0; i < n; i++) wx.push({ x: r(), y: r(), a: r(), b: r(), c: r() });
  if (!cloud) { cloud = mk(256, 160); const x = cloud.getContext('2d'); x.fillStyle = INK; for (let i = 0; i < 12; i++) { x.beginPath(); x.ellipse(50 + (i * 53) % 160, 55 + (i * 31) % 55, 34 + (i * 7) % 18, 24 + (i * 5) % 12, 0, 0, 7); x.fill(); } x.globalCompositeOperation = 'destination-out'; for (let y = 0; y < 160; y += 5) for (let q = (y % 10) / 2; q < 256; q += 5) { x.beginPath(); x.arc(q, y, 1.2, 0, 7); x.fill(); } }
}
/* under the riders */
function weatherLow(t) {
  const k = G.G.weather, b = G.view; if (k === 'clouds' || k === 'chaff' || k === 'dust') { ctx.globalAlpha = 0.2; for (let i = 0; i < 3; i++) { const w = wx[i], W = 460 + w.a * 260; ctx.drawImage(cloud, b.U0 - W + ((w.x * (b.Wu + W) + t * (16 + w.b * 8)) % (b.Wu + W)), b.V0 + ((i + w.y * 0.6) / 3) * b.Hv - 100, W, W * 0.62); } ctx.globalAlpha = 1; }
}
/* over everything, in page units of the camera window */
function weatherHigh(t, x0, y0, w, h, dt) {
  const k = G.G.weather, fr = v => v - Math.floor(v); ctx.lineCap = 'round';
  if (k === 'rain') { ctx.strokeStyle = 'rgba(214,232,238,.72)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (const p of wx) { const y = fr(p.y + t * (1.1 + p.a * 0.5)), x = fr(p.x + t * 0.12 + y * 0.1); const X = x0 + x * w, Y = y0 + y * h; ctx.moveTo(X, Y); ctx.lineTo(X + 5, Y + 24 + p.b * 14); } ctx.stroke();
    ctx.strokeStyle = 'rgba(214,232,238,.6)'; ctx.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const p = wx[i], q = fr(t * 1.7 + p.a), n = Math.floor(t * 1.7 + p.a), X = x0 + fr(p.x + n * 0.37) * w, Y = y0 + fr(p.y + n * 0.61) * h; ctx.beginPath(); ctx.ellipse(X, Y, 2 + q * 8, 1 + q * 4, 0, 3.3, 6.1); ctx.stroke(); }
    boltIn -= dt; if (boltIn < 0) { boltIn = 7 + Math.random() * 8; bolt = calm ? 0 : 0.34; } if (bolt > 0) { bolt -= dt; ctx.fillStyle = 'rgba(235,244,250,' + (bolt > 0.22 ? 0.4 : bolt * 0.7) + ')'; ctx.fillRect(x0, y0, w, h); } }
  else if (k === 'snow') { for (const p of wx) { const y = fr(p.y + t * (0.05 + p.a * 0.07)), x = fr(p.x + Math.sin(t * 0.7 + p.b * 9) * 0.02 + t * 0.03), r = 1.6 + p.c * 2.6; ctx.fillStyle = INK; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(x0 + x * w + 1, y0 + y * h + 1.4, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x0 + x * w, y0 + y * h, r, 0, 7); ctx.fill(); } }
  else if (k === 'sand') { for (const p of wx) { const x = fr(p.x + t * (0.22 + p.a * 0.25)), l = 26 + p.b * 60, X = x0 + x * (w + 90) - 90, Y = y0 + p.y * h + Math.sin(t * 2 + p.c * 9) * 5; ctx.strokeStyle = p.c < 0.3 ? 'rgba(122,78,36,.4)' : 'rgba(255,238,196,.6)'; ctx.lineWidth = 1 + p.c * 1.6; ctx.beginPath(); ctx.moveTo(X, Y); ctx.quadraticCurveTo(X + l * 0.5, Y - 4, X + l, Y + 1); ctx.stroke(); } }
  else if (k === 'chaff' || k === 'dust') { for (const p of wx) { const x = fr(p.x + t * (0.06 + p.a * 0.08)), y = fr(p.y + Math.sin(t + p.b * 9) * 0.015 + t * 0.012), X = x0 + x * w, Y = y0 + y * h, a = t * (2 + p.c * 3) + p.b * 6; ctx.strokeStyle = k === 'dust' ? 'rgba(255,214,170,.7)' : INK; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(a) * 6, Y + Math.sin(a) * 4); ctx.stroke(); if (k === 'chaff') { ctx.strokeStyle = '#f0d27c'; ctx.lineWidth = 1.8; ctx.stroke(); } } }
  else if (k === 'ember') { for (const p of wx) { const y = 1 - fr(p.y + t * (0.05 + p.a * 0.08)), x = fr(p.x + Math.sin(t + p.b * 9) * 0.02), r = 1.4 + p.c * 2.2, hot = p.c > 0.45; ctx.fillStyle = hot ? INK : '#5a5052'; ctx.beginPath(); ctx.arc(x0 + x * w, y0 + y * h, r + (hot ? 1.2 : 0), 0, 7); ctx.fill(); if (hot) { ctx.fillStyle = p.a > 0.5 ? '#f6a22a' : '#ffe27a'; ctx.beginPath(); ctx.arc(x0 + x * w, y0 + y * h, r, 0, 7); ctx.fill(); } } }
  else if (k === 'mist') { for (const p of wx) { const W = 420 + p.a * 260, x = fr(p.x + t * (0.012 + p.b * 0.012)) * (w + W) - W, y = p.y * h; const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(214,226,208,.34)'); g.addColorStop(1, 'rgba(214,226,208,0)'); ctx.save(); ctx.translate(x0 + x + W / 2, y0 + y); ctx.scale(W / 2, 60); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); } }
  else if (k === 'flash' && crowd.length) { for (let i = 0; i < 5; i++) { const n = Math.floor(t * 1.6 + wx[i].a * 3), q = fr(t * 1.6 + wx[i].a * 3), p = crowd[(n * 97 + i * 53) % crowd.length]; if (q < 0.16) { const X = p[1], Y = p[2] - (p.h || 0) * K - 26, r = 15 * (1 - q * 3); ctx.fillStyle = '#fff'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * 0.785, z = j & 1 ? r * 0.3 : r; ctx.lineTo(X + Math.cos(a) * z, Y + Math.sin(a) * z); } ctx.fill(); } } }
}

/* ---------- camera ---------- */
const cam = { on: false, u: 0, v: 0, z: 1 };
function moveCam(dt) {
  const me = S.bikes[0], b = G.view; if (!me) return; const q = liftOf(me), a = headOn(me), lead = me.speed * FEEL.lead, up = q[1] - q[0], ce = view.up ? 0.03 : 0;
  const zt = FEEL.zoom + Math.min(1, up / 80) * FEEL.airZoom, k = 1 - Math.exp(-FEEL.camRate * 0.7 * dt); cam.z += ((cam.on ? zt : FEEL.zoom) - cam.z) * (cam.on ? k : 1);
  const s = view.s * cam.z, w = view.w / s, h = view.h / s; let u = q[2][0] + Math.cos(a) * lead, v = q[2][1] - q[0] * K + Math.sin(a) * lead + h * ce;
  u = w >= b.Wu ? b.U0 + b.Wu / 2 : Math.max(b.U0 + w / 2, Math.min(b.U0 + b.Wu - w / 2, u)); v = h >= b.Hv ? b.V0 + b.Hv / 2 : Math.max(b.V0 + h / 2, Math.min(b.V0 + b.Hv - h / 2, v));
  const c = cam.on ? 1 - Math.exp(-FEEL.camRate * 0.5 * dt) : 1; cam.u += (u - cam.u) * c; cam.v += (v - cam.v) * c; cam.on = true;
  cam.u = w >= b.Wu ? u : Math.max(b.U0 + w / 2, Math.min(b.U0 + b.Wu - w / 2, cam.u)); cam.v = h >= b.Hv ? v : Math.max(b.V0 + h / 2, Math.min(b.V0 + b.Hv - h / 2, cam.v)); cam.s = s; cam.w = w; cam.h = h;
}
/* css place of a bike (the picture tool and the first-help arrow use it) */
export function where(b) { if (!G) return [view.w / 2, view.h / 2]; const l = liftOf(b); return [(l[2][0] - cam.u) * cam.s + view.w / 2, (l[2][1] - l[1] * K - cam.v) * cam.s + view.h / 2]; }

let clock = 0; export const frameClock = () => clock;
export function render(dt) {
  dt = dt || 0; const { race, track, bikes } = S, after = !race.active; if (!track || (after && !race.flagged)) return; if (job) bakeStep(9);
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (!G) { ctx.fillStyle = INK; ctx.fillRect(0, 0, canvas.width, canvas.height); return; }
  if (!S.paused) clock += dt; const t = clock; moveCam(S.paused ? 0 : dt); makeShift();
  shake.t = Math.max(0, shake.t - FEEL.shakeFall * dt); const T = calm ? 0 : shake.t * shake.t * FEEL.shakeMax * view.dpr, d = view.dpr, s = cam.s * d; let ox = canvas.width / 2 - cam.u * s + T * Math.sin(t * 47), oy = canvas.height / 2 - cam.v * s + T * Math.sin(t * 39 + 2);
  const b = G.view, x0 = cam.u - cam.w / 2, y0 = cam.v - cam.h / 2, hold = (o, at, len, px) => len * s < px ? o : Math.max(px - (at + len) * s, Math.min(-at * s, o));
  ox = hold(ox, b.U0, b.Wu, canvas.width); oy = hold(oy, b.V0, b.Hv, canvas.height);   // the shake never shows past the edge of the ground
  if (T) { ctx.fillStyle = INK; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.setTransform(s, 0, 0, s, ox, oy); ctx.imageSmoothingQuality = 'medium'; for (const q of bikes) if (race.started && !S.paused) press(q);
  if (hasSky()) drawSky(ctx, b, x0, y0); ctx.drawImage(G.canvas, b.U0, b.V0, b.Wu, b.Hv); if (shiftC) ctx.drawImage(shiftC, b.U0, b.V0, b.Wu, b.Hv);
  weatherLow(t); cheer.v = Math.max(0, cheer.v - dt * 0.5);
  const put = (x, y, z) => { const q = uv(x, y); return [q[0], yOf(q[0], q[1], z)]; };
  worldLow(ctx, t, put, (u, v) => u > x0 - 60 && u < x0 + cam.w + 60 && v > y0 - 40 && v < y0 + cam.h + 70);
  drawFx(ctx, put, true); ghost(t);
  // things to collect: they float over their own shadow
  const item = (n, x, y, k, turn) => { const q = put(x, y, 0), bob = 11 + Math.sin(t * 4 + x) * 3, c = thing(n, turn), w = c.u * k; ctx.fillStyle = 'rgba(23,18,14,.4)'; ctx.beginPath(); ctx.ellipse(q[0] + 6, q[1] + 3, w * 0.3, w * 0.17, 0, 0, 7); ctx.fill(); ctx.drawImage(c, q[0] - w / 2, q[1] - bob - w / 2, w, w); };
  for (const p of track.pickups) if (p.active && !(race.tt && p.type === 'cash' && false)) item(p.type === 'cash' ? 'cog' : 'can', p.x, p.y, 0.95, p.type === 'cash' ? Math.floor(t * 7 + p.x) & 3 : 0);
  if (race.golden && race.golden.active) { const g = race.golden, q = put(g.x, g.y, 12); ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(t * 0.8); ctx.fillStyle = 'rgba(255,240,170,.8)'; for (let i = 0; i < 8; i++) { ctx.rotate(0.7854); ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(48, 0); ctx.lineTo(0, 4); ctx.fill(); } ctx.restore(); item('gold', g.x, g.y, 0.95, Math.floor(t * 7) & 3); }
  // people and riders, far to near
  const order = bikes.map((q, i) => ({ q, i, v: uv(q.x, q.y)[1], over: !!(track.onBridge && track.onBridge(q.idx)) })).sort((m, n) => m.v - n.v), g = G.gantry; let j = 0, gone = false;
  const to = v => { while (j < crowd.length && crowd[j][2] <= v) { const p = crowd[j++], y = p[2] - 60; if (p[1] > x0 - 30 && p[1] < x0 + cam.w + 30 && y < y0 + cam.h + 20 && y > y0 - 80) fan(p, t); } if (!gone && g.v <= v) { gone = true; drawGantry(t); } };
  const one = o => { rider(o.q, o.i, t); for (const p of tall) if (p[2] > o.v && p[2] < o.v + 90 && Math.abs(p[1] - uv(o.q.x, o.q.y)[0]) < 75) drop(ctx, p[0], p[1], p[2], hAt(p[1], p[2])); };
  for (const o of order) if (!o.over) { to(o.v); one(o); } to(1e9);
  if (deck) { ctx.drawImage(deck, b.U0, b.V0, b.Wu, b.Hv); for (const o of order) if (o.over) one(o); }
  worldHigh(ctx, t, put); drawFx(ctx, put, false); if (G.G.weather) weatherHigh(t, x0, y0, cam.w, cam.h, S.paused ? 0 : dt);
  if (!after) for (let i = bikes.length - 1; i >= 0; i--) tag(bikes[i], i, t);
  for (const p of race.popups) { const q = put(p.x, p.y, 34), a = 1.1 - p.ttl, k = a < 0.12 ? 0.5 + a / 0.12 * 0.75 : a < 0.2 ? 1.25 - (a - 0.12) / 0.08 * 0.25 : 1, hw = p.text.length * 6 + 10; ctx.globalAlpha = Math.min(1, p.ttl * 3); ctx.save(); ctx.translate(Math.max(x0 + hw, Math.min(x0 + cam.w - hw, q[0])), Math.max(y0 + 130 / cam.s, q[1] - 30 - a * 34)); ctx.scale(k, k); words(ctx, p.text, 0, 0, p.big ? 30 : 23, p.color); ctx.restore(); ctx.globalAlpha = 1; }
  if (after) return; ctx.setTransform(d, 0, 0, d, 0, 0); const up = view.up; drawCount(ctx, view.w, view.h, t); drawStrip(ctx, view.w, view.h, up, dt); drawHelp(ctx, view.w, view.h, dt); drawFinish(ctx, view.w, view.h, t);
}
/* your best lap, as a pale rider */
function ghost(t) {
  const g = S.race.ghost, r = S.race; if (!g || !ghostS || !r.started || r.over) return; const n = g.pts.length / 3, f = ((r.t * 1000) % g.ms) / 1000 * g.hz, i = Math.min(n - 1, Math.floor(f)), j = Math.min(n - 1, i + 1), k = f - i, x = g.pts[i * 3] + (g.pts[j * 3] - g.pts[i * 3]) * k, y = g.pts[i * 3 + 1] + (g.pts[j * 3 + 1] - g.pts[i * 3 + 1]) * k;
  const q = uv(x, y), a = g.pts[i * 3 + 2] + (view.up ? Math.PI / 2 : 0), d = ((Math.round(a / (Math.PI / 12)) % 24) + 24) % 24, cell = CELL / PPM * BIKE; ctx.globalAlpha = 0.42; ctx.drawImage(ghostS.c, (d % 16) * CELL, (d >> 4) * CELL, CELL, CELL, q[0] - cell / 2, yOf(q[0], q[1]) - FEET / PPM * BIKE, cell, cell); ctx.globalAlpha = 1;
}
