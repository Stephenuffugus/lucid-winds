/* The shed: the ride stands under the lamp with you on it, swipe from one to the next, and the gear hangs on hooks. A tap puts a
   piece on and the rider on the stage wears it at once. ui.js keeps the parts and the paint; this file has the stage, the rides
   and the gear. */
import { S } from './state.js';
import { saveNow } from './save.js';
import { audioInit, say, revRide } from './audio.js';
import { INK, YEL, RED, CREAM, FONT, mk, inked, thing } from './ink.js';
import { RIDES, SUITS, SETS, GEAR, rideById, rideOwned, gearById, gearOwned, wholeSet, setLine } from './rides.js';
import { TOP, bigRide, gearIcon, rideThumbs } from './ridesart.js';

const $ = id => document.getElementById(id), num = n => n.toLocaleString(), COG = ' \ue001';
export const paintHex = () => (S.DATA.cosmetics.colors.find(c => c.id === S.G.color) || { hex: '#6CC24A' }).hex;
let tab = 'rides', look = null, trying = null, piece = null, after = () => { };   // look: the ride on the stage; trying: gear with one piece tried on; piece: the one the tag talks about
let W = 0, H = 0, R = 1, back = null, now = null, old = null, t0 = -9, dir = 0, raf = 0, want = 0, hop = -9, clock = 0;

/* ---- the place itself, drawn once for each size ---- */
function rnd(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function drawBack(w, h) {
  const c = mk(w * R, h * R), x = c.getContext('2d'), n = rnd(77), fl = h * .7; x.scale(R, R); x.lineCap = x.lineJoin = 'round';
  for (let i = 0, a = -8; a < w; i++) { const b = 38 + n() * 22; x.fillStyle = ['#B07C43', '#A87339', '#B9864C', '#9F6C36'][i * 7 % 4]; x.fillRect(a, 0, b + 1, fl); x.strokeStyle = 'rgba(60,37,21,.5)'; x.lineWidth = 1.2; for (let k = 0; k < 3; k++) { const q = a + 6 + n() * (b - 12), y = n() * fl; x.beginPath(); x.moveTo(q, y); x.quadraticCurveTo(q + 3 - n() * 6, y + 22, q, y + 34 + n() * 40); x.stroke(); }
    x.strokeStyle = INK; x.lineWidth = 2 + n() * 1.6; x.beginPath(); x.moveTo(a, 0); x.lineTo(a + n() * 2 - 1, fl * .5); x.lineTo(a, fl); x.stroke(); x.fillStyle = INK; for (const y of [.1, .86]) { x.beginPath(); x.arc(a + b / 2, fl * y, 1.8, 0, 7); x.fill(); } a += b; }
  // a rail, a board of tools, a shelf of cans, the tyres
  inked(x, [[-6, fl * .9], [w + 6, fl * .885], [w + 6, fl * .955], [-6, fl * .97]], '#7F5429', 3);
  const bx = w * .035, by = h * .13, bw = Math.min(w * .27, 170), bh = h * .32; inked(x, [[bx, by + 2], [bx + bw, by - 2], [bx + bw - 2, by + bh], [bx + 2, by + bh + 3]], '#D8AE6C', 3.4); x.fillStyle = 'rgba(23,18,14,.45)'; for (let q = bx + 9; q < bx + bw - 5; q += 10) for (let y = by + 10; y < by + bh - 4; y += 10) { x.beginPath(); x.arc(q, y, 1.1, 0, 7); x.fill(); }
  const tool = (q, y, k) => { x.save(); x.translate(q, y); const s = bh / 90; x.scale(s, s); if (k === 0) { inked(x, [[-4, 8], [4, 8], [5, 50], [-5, 50]], '#9AA0A0', 2.4); x.beginPath(); x.arc(0, 4, 10, 2.3, 7.1); x.lineWidth = 9; x.strokeStyle = INK; x.stroke(); x.lineWidth = 4.6; x.strokeStyle = '#9AA0A0'; x.stroke(); } else if (k === 1) { inked(x, [[-4, 6], [4, 6], [5, 52], [-5, 52]], '#8A5A33', 2.4); inked(x, [[-14, -6], [12, -7], [15, 2], [12, 9], [-14, 8]], '#5D6466', 2.6); } else { inked(x, [[-3, 24], [3, 24], [2, 54], [-2, 54]], '#9AA0A0', 2); inked(x, [[-6, -6], [6, -6], [7, 25], [-7, 25]], RED, 2.6); } x.restore(); };
  for (let i = 0; i < 3; i++) tool(bx + bw * (.2 + i * .3), by + bh * .22, i);
  const sx = w - Math.min(w * .29, 190), sw = w - sx - 8, sy = h * .37; for (let i = 0; i < 3; i++) { const g = thing('can', 0), z = h * .17; x.drawImage(g, sx + 4 + i * (sw - z) / 2.3, sy - z * .87, z, z); } inked(x, [[sx, sy], [w - 6, sy - 3], [w - 6, sy + 7], [sx, sy + 9]], '#7F5429', 3);
  // floor: dug dirt with an ink edge and a dark stain
  const e = [[-6, fl]]; for (let q = 0; q <= w + 20; q += 20) e.push([q, fl + n() * 4 - 2]); inked(x, e.concat([[w + 8, h + 8], [-8, h + 8]]), '#6B4326', 4); x.fillStyle = '#3C2515'; for (let i = 0; i < w * h / 380; i++) { const y = fl + 6 + n() * (h - fl), s = .6 + n() * n() * 3; x.globalAlpha = .75; x.beginPath(); x.ellipse(n() * w, y, s * 1.6, s * .8, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
  x.strokeStyle = '#E3BE62'; x.lineWidth = 1.8; for (let i = 0; i < 26; i++) { const q = n() * w, y = fl + 10 + n() * (h - fl - 12), a = n() * 3; x.beginPath(); x.moveTo(q, y); x.lineTo(q + Math.cos(a) * 9, y + Math.sin(a) * 3); x.stroke(); }
  for (let i = 0; i < 3; i++) { const q = w - h * .15 - (i === 2 ? h * .02 : 0), y = h * .84 - i * h * .085, r = h * .135; x.beginPath(); x.ellipse(q, y + h * .045, r + 2, r * .42 + 2, 0, 0, 7); x.fillStyle = INK; x.fill(); x.beginPath(); x.ellipse(q, y + h * .02, r - 1, r * .4, 0, 0, 7); x.fillStyle = '#3A342E'; x.fill(); x.beginPath(); x.ellipse(q, y, r - 1, r * .4, 0, 0, 7); x.fillStyle = '#5A5148'; x.fill(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.ellipse(q, y, r * .55, r * .2, 0, 0, 7); x.fillStyle = INK; x.fill(); }
  // one lamp, upper left: everything far from it goes dark in dots
  const lx = w * .44, ly = h * .5; x.fillStyle = 'rgba(23,18,14,.62)'; for (let y = 0, r = 0; y < h + 6; y += 6, r++) for (let q = r % 2 * 3; q < w + 6; q += 6) { const d = Math.hypot((q - lx) / w * 1.25, (y - ly) / h * .92) - .36, s = Math.min(3.5, d * 7); if (s > .4) { x.beginPath(); x.arc(q, y, s, 0, 7); x.fill(); } }
  return c;
}
function lamp(x, sway, beam) {
  const lx = W * .44; x.save(); x.translate(lx, -6); x.rotate(sway); const l = H * .1; if (beam) { x.globalAlpha = .3; x.fillStyle = '#FFF0B0'; x.beginPath(); x.moveTo(-14, l + 14); x.lineTo(14, l + 14); x.lineTo(H * .62, H * 1.02); x.lineTo(-H * .62, H * 1.02); x.fill(); x.globalAlpha = 1; x.restore(); return; }
  x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, l); x.stroke(); x.fillStyle = '#FFF0B0'; x.beginPath(); x.arc(0, l + 15, 7, 0, 7); x.fill(); inked(x, [[-6, l - 4], [6, l - 4], [23, l + 14], [-23, l + 14]], RED, 3); x.restore();
}
function frame(ms) {
  raf = 0; if (S.currentScreen !== 'garage') return; const cv = $("shed-cv"), t = clock = ms / 1000; if (!size(cv)) { raf = requestAnimationFrame(frame); return; }
  const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(back, 0, 0); x.setTransform(R, 0, 0, R, 0, 0); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // your number, nailed up
  x.save(); x.translate(W * .74 - (W > 560 ? 20 : 0), H * .1); x.rotate(.06); const u = H / 290; x.scale(u, u); inked(x, [[-25, -20], [24, -22], [27, 17], [2, 25], [-26, 19]], YEL, 3.6); x.fillStyle = INK; x.font = '29px ' + FONT; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(S.G.plate, 0, 1); x.restore();
  const k = Math.min(1, (t - t0) / .34), back1 = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2), sz = H * .83 / 574, z = (g, dx) => { if (!g) return; const q = Math.max(0, 1 - (t - Math.max(t0 + .2, hop)) / .32), b = calm ? 0 : Math.sin(q * 9.4) * q * .05, up = t - hop < .2 && !calm ? Math.sin((t - hop) / .2 * Math.PI) * 9 : 0; const [hi, lo] = g.tall, s = Math.min(sz, H * .79 / (lo - hi)), foot = Math.min(H * .87, H * .935 - (lo - 590 - TOP) * s); x.save(); x.translate(W * .47 + dx, foot - up); x.scale(s * (1 + b), s * (1 - b)); x.drawImage(g, -380, -590 - TOP); x.restore(); };
  const sway = calm ? 0 : Math.sin(t * 1.3) * .022 + Math.sin((t - t0) * 7) * .06 * Math.max(0, 1 - (t - t0) / 1.6); lamp(x, sway, true); lamp(x, sway);
  if (k < 1) z(old, -dir * W * back1); else old = null; z(now, dir * W * (1 - back1) * (k < 1 ? 1 : 0));
  raf = requestAnimationFrame(frame);
}
function size(cv) { const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(2.6, devicePixelRatio || 1); if (!w) return false; if (w !== W || h !== H || r !== R || !back) { W = w; H = h; R = r; cv.width = w * r; cv.height = h * r; back = drawBack(w, h); } return true; }

/* ---- who stands there ---- */
// where the picture really starts and ends, so a tall hat on a tall ride still fits under the lamp
function reach(g) { const w = g.width >> 3, h = g.height >> 3, x = mk(w, h).getContext('2d', { willReadFrequently: true }); x.drawImage(g, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; let a = h, b = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 60) { const y = (i >> 2) / w | 0; if (y < a) a = y; if (y > b) b = y; } return b > a ? [a * 8, b * 8 + 8] : [TOP, g.height]; }
const seen = new Map();
async function show(d) {
  const me = ++want, g = trying || S.G.gear, key = look + paintHex() + JSON.stringify(g); let c = seen.get(key); if (!c) { try { c = await bigRide(look, paintHex(), g); } catch (e) { return; } c.tall = reach(c); seen.set(key, c); if (seen.size > 4) seen.delete(seen.keys().next().value); }
  if (me !== want || c === now) return; const t = clock; if (d) { old = now; dir = d; t0 = t; } else hop = t; now = c;
}
function step(d) { const i = RIDES.findIndex(r => r.id === look); look = RIDES[(i + d + RIDES.length) % RIDES.length].id; if (tab !== 'gear') piece = null; audioInit(); say('push', .5); revRide(look); show(d); draw(); }
function wear(g) { const G = S.G; if (G.gear[g.slot] === g.id) delete G.gear[g.slot]; else G.gear[g.slot] = g.id; trying = null; saveNow(); audioInit(); say('hit', .5); show(0); draw(); }
function poor() { const w = $('garage-wallet'); w.classList.remove('flash'); void w.offsetWidth; w.classList.add('flash'); audioInit(); say('empty'); }
function pay(n) { if (S.G.wallet < n) { poor(); return false; } S.G.wallet -= n; audioInit(); say('gold'); return true; }

/* ---- the tag under the stage: one name, one line, one button ---- */
function tag() {
  const G = S.G; let name, line, btn = '', act = null, on = false;
  if (tab === 'gear' && piece) { const g = piece, own = gearOwned(g), w = G.gear[g.slot] === g.id; name = g.name; line = g.t;
    if (own) { btn = w ? 'TAKE OFF' : 'PUT ON'; act = () => wear(g); } else if (g.wins) { btn = 'WIN ' + g.wins + (g.wins > 1 ? ' RACES' : ' RACE'); } else { btn = 'BUY ' + num(g.price) + COG; act = () => { if (pay(g.price)) { G.gearOwned.push(g.id); G.gear[g.slot] = g.id; trying = null; saveNow(); show(0); draw(); } }; }
  } else { const r = rideById(look); name = r.name; line = r.line;
    if (G.ride === r.id) { btn = 'RIDING IT'; on = true; } else if (rideOwned(r)) { btn = 'RIDE THIS'; act = () => { G.ride = r.id; saveNow(); audioInit(); revRide(r.id); hop = clock; draw(); }; }
    else if (r.won) { const n = Math.min(r.need, G[r.won] || 0); btn = n + ' OF ' + r.need + (r.won === 'wins' ? ' WINS' : ' RACES'); line = r.won === 'wins' ? 'Win ' + r.need + ' races and it is yours.' : 'Ride ' + r.need + ' races and it is yours.'; }
    else { btn = 'BUY ' + num(r.price) + COG; act = () => { if (pay(r.price)) { G.rides.push(r.id); G.ride = r.id; saveNow(); hop = clock; draw(); } }; } }
  $('shed-name').textContent = name; $('shed-line').textContent = line; const b = $('shed-act'); b.textContent = btn; b.className = act ? 'plate-btn' : 'shed-flat' + (on ? ' on' : ''); b.disabled = !act; b.onclick = act;
}

/* ---- rides: five bars beside the one you ride, where it likes to be, all of them small ---- */
const BARS = [['Top speed', r => (r.top + 50) / 90], ['Pull', r => (r.accel + 80) / 250], ['Turning', r => (r.steer + (r.corner || 0) * .6 + .75) / 1.5], ['Landing', r => (r.land + .4) / 1.2], ['Mud', r => (r.mud + .22) / .6]];
const cut = v => Math.round(Math.max(.05, Math.min(1, v)) * 100);
let thumbs = null, thumbHex = '';
function ridesPanel() {
  const G = S.G, r = rideById(look), me = rideById(G.ride), same = r === me, T = S.DATA.tracks;
  $('shed-bars').innerHTML = BARS.map(([n, f]) => { const a = cut(f(r)), b = cut(f(me)); return '<div class="sb"><span>' + n + '</span><div class="sbar"><i style="width:' + Math.min(a, b) + '%"></i>' + (a > b ? '<i class="up" style="left:' + b + '%;width:' + (a - b) + '%"></i>' : a < b ? '<i class="dn" style="left:' + a + '%;width:' + (b - a) + '%"></i>' : '') + (same ? '' : '<b style="left:' + b + '%"></b>') + '</div></div>'; }).join('')
    + '<p class="skey">' + (same ? 'The one you ride now.' : '<b></b> is ' + me.name + ', the one you ride now.') + '</p><p class="slike"><em>Likes</em> ' + SUITS.map((a, i) => a.includes(r.id) && T[i] ? T[i].name : 0).filter(Boolean).join(', ') + '</p>';
  const box = $('shed-all'); if (box.children.length !== RIDES.length) { box.innerHTML = ''; for (const q of RIDES) { const b = document.createElement('button'); b.className = 'sthumb'; b.dataset.id = q.id; b.setAttribute('aria-label', q.name); const c = mk(140, 140); b.append(c, document.createElement('span')); b.addEventListener('click', () => { const i = RIDES.findIndex(z => z.id === look), j = RIDES.indexOf(q); if (i === j) return; look = q.id; audioInit(); say('push', .5); show(j > i ? 1 : -1); draw(); }); box.append(b); } thumbHex = ''; }
  for (const b of box.children) { const q = rideById(b.dataset.id); b.className = 'sthumb' + (q.id === look ? ' sel' : '') + (rideOwned(q) ? ' own' : ''); b.lastChild.textContent = q.id === G.ride ? 'RIDING' : rideOwned(q) ? 'YOURS' : q.won ? q.need + (q.won === 'wins' ? ' WINS' : ' RACES') : num(q.price) + COG; }
  const hex = paintHex(); if (hex !== thumbHex) { thumbHex = hex; rideThumbs(hex).then(s => { thumbs = s; [...box.children].forEach((b, i) => { const x = b.firstChild.getContext('2d'); x.clearRect(0, 0, 140, 140); x.drawImage(s, i * 140, 0, 140, 140, 0, 0, 140, 140); }); }).catch(() => { thumbHex = ''; }); }
}

/* ---- gear: a peg board, a row of hooks for each set ---- */
function gearPanel() {
  const G = S.G, box = $('shed-gear');
  if (!box.children.length) {
    for (const s of SETS) { const d = document.createElement('div'); d.className = 'sset'; d.dataset.id = s.id; const h = document.createElement('p'); h.innerHTML = '<b>' + s.name + '</b><span></span>'; const row = document.createElement('div'); row.className = 'shooks';
      for (const g of GEAR.filter(q => q.set === s)) { const b = document.createElement('button'); b.className = 'shook'; b.dataset.id = g.id; b.setAttribute('aria-label', g.name); b.append(mk(136, 136), document.createElement('span')); b.addEventListener('click', () => { piece = g; if (gearOwned(g)) { wear(g); return; } trying = Object.assign({}, S.G.gear, { [g.slot]: g.id }); audioInit(); say('hit', .4); show(0); draw(); }); row.append(b); } d.append(h, row); box.append(d); }
    (async () => { let k = 0; for (const c of box.querySelectorAll('canvas')) { try { const g = await gearIcon(gearById(c.parentNode.dataset.id)); c.getContext('2d').drawImage(g, 0, 0, 136, 136); } catch (e) { } if (++k % 5 === 0) await new Promise(r => setTimeout(r)); } })();
  }
  const all = wholeSet(trying || G.gear);
  for (const d of box.children) { const s = SETS.find(q => q.id === d.dataset.id); d.classList.toggle('full', all === s); d.querySelector('p span').textContent = (all === s ? 'All on: ' : 'All ' + ['five', 'six'][Object.keys(s.p).length - 5] + ': ') + setLine(s);
    for (const b of d.querySelectorAll('.shook')) { const g = gearById(b.dataset.id), own = gearOwned(g), w = G.gear[g.slot] === g.id; b.className = 'shook' + (own ? ' own' : '') + (w ? ' on' : '') + (piece === g ? ' sel' : ''); b.lastChild.textContent = w ? 'ON' : own ? 'YOURS' : g.wins ? g.wins + (g.wins > 1 ? ' WINS' : ' WIN') : num(g.price) + COG; } }
}

function draw() {
  $('garage-wallet').textContent = num(S.G.wallet) + COG; tag(); for (const b of document.querySelectorAll('.stab')) b.classList.toggle('on', b.dataset.t === tab); for (const p of document.querySelectorAll('.spage')) p.classList.toggle('on', p.dataset.t === tab);
  const i = RIDES.findIndex(r => r.id === look); $('shed-dots').innerHTML = RIDES.map((r, j) => '<i class="' + (j === i ? 'on' : rideOwned(r) ? 'own' : '') + '"></i>').join('');
  if (tab === 'rides') ridesPanel(); if (tab === 'gear') gearPanel();
}
/* opened, or something in the parts or the paint changed */
let first = null; export const standFirst = id => { first = id; };   // a track card can open the shed at one ride
export function drawShed(open) { if (open) { look = first || S.G.ride; if (first) { tab = 'rides'; first = null; } piece = null; trying = null; now = old = null; } if (!look) look = S.G.ride; show(0); draw(); if (!raf) raf = requestAnimationFrame(frame); }
export function openTab(t) { tab = t; if (t !== 'gear') { piece = null; if (trying) { trying = null; show(0); } } $('shed-panel').scrollTop = 0; draw(); }

function icon(k) { const c = mk(96, 96), x = c.getContext('2d'); x.scale(3, 3); x.translate(16, 16); x.lineJoin = x.lineCap = 'round'; const o = (r, f, w) => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = f; x.fill(); if (w) { x.lineWidth = w; x.strokeStyle = INK; x.stroke(); } };
  if (k === 'rides') { x.fillStyle = INK; for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * .5236); x.fillRect(-2.2, -15.4, 4.4, 5); x.restore(); } o(12.6, INK); o(7.6, CREAM, 2); x.strokeStyle = INK; x.lineWidth = 1.8; for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * .785); x.beginPath(); x.moveTo(-7, 0); x.lineTo(7, 0); x.stroke(); x.restore(); } o(2.8, RED, 1.6); }
  if (k === 'gear') { inked(x, [[-12, 4], [-11, -6], [-4, -12], [5, -11], [11, -5], [12, 2], [4, 3], [3, 11], [-9, 11]], RED, 2.6); inked(x, [[3, -5], [15, -8], [15, -4], [5, 0]], YEL, 2); inked(x, [[2, 1], [12, 0], [11, 6], [3, 6]], '#A9CFDA', 2); }
  if (k === 'parts') { x.rotate(.7); inked(x, [[-3, -4], [3, -4], [3.4, 14], [-3.4, 14]], '#C9C6BB', 2.4); x.beginPath(); x.arc(0, -8, 6.4, -.7, 3.84); x.lineWidth = 7.4; x.strokeStyle = INK; x.stroke(); x.lineWidth = 3; x.strokeStyle = '#C9C6BB'; x.stroke(); }
  if (k === 'paint') { x.rotate(.6); inked(x, [[-3, 0], [3, 0], [2.4, 15], [-2.4, 15]], '#B9864C', 2.4); inked(x, [[-6, -4], [6, -4], [5, 2], [-5, 2]], '#C9C6BB', 2.2); inked(x, [[-6, -4], [-5, -11], [0, -15], [5, -11], [6, -4]], RED, 2.4); }
  return c; }
export function bindShed(tellParts) {
  after = tellParts; for (const b of document.querySelectorAll('.stab')) { b.prepend(icon(b.dataset.t)); b.addEventListener('click', () => { openTab(b.dataset.t); after(); }); }
  $('shed-prev').addEventListener('click', () => step(-1)); $('shed-next').addEventListener('click', () => step(1));
  const st = $('shed-stage'); let x0 = null; st.addEventListener('pointerdown', e => { x0 = e.target.closest('button') ? null : e.clientX; }); addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 34) step(e.clientX < x0 ? 1 : -1); x0 = null; }); addEventListener('pointercancel', () => { x0 = null; });
}

/* what just arrived, on the results card: a tap puts it to use there and then */
export function giftCards(gifts, el) {
  for (const g of (gifts || []).slice().reverse()) { const r = g.ride, d = document.createElement('button'); d.className = 'gift'; const c = mk(140, 140); d.append(c); const t = document.createElement('p'); t.innerHTML = '<em>' + (r ? 'New ride' : 'New gear') + '</em><b>' + (r || g.gear).name + '</b><span>' + (r ? r.line : g.gear.t) + '</span>'; const u = document.createElement('i'); d.append(t, u); el.prepend(d);
    const on = () => r ? S.G.ride === r.id : S.G.gear[g.gear.slot] === g.gear.id, mark = () => { for (const q of el.querySelectorAll('.gift')) q.mark(); }; d.mark = () => { u.textContent = on() ? (r ? 'RIDING IT' : 'ON') : (r ? 'RIDE IT' : 'PUT ON'); d.classList.toggle('on', on()); }; d.mark();
    d.addEventListener('click', () => { if (on()) return; if (r) S.G.ride = r.id; else S.G.gear[g.gear.slot] = g.gear.id; saveNow(); audioInit(); say('go'); mark(); podium(-1); });
    (r ? rideThumbs(paintHex()).then(s => c.getContext('2d').drawImage(s, RIDES.indexOf(r) * 140, 0, 140, 140, 0, 0, 140, 140)) : gearIcon(g.gear).then(s => c.getContext('2d').drawImage(s, 0, 0, 140, 140))).catch(() => { }); }
}
/* you, on the ride you just rode, in what you wear; place 0 hops for joy, the last place leans on its elbow */
let stood = 0;
export function podium(place) {
  const cv = $('res-hero'), me = ++stood; if (place >= 0) cv.className = 'res-hero' + (place === 0 ? ' won' : place === 3 ? ' lost' : ''); const x = cv.getContext('2d'); if (place >= 0) x.clearRect(0, 0, 720, 660);
  bigRide(S.G.ride, paintHex(), S.G.gear).then(g => { if (me !== stood) return; x.clearRect(0, 0, 720, 660); x.drawImage(g, 18, -8, g.width * .9, g.height * .9); }).catch(() => { });
}
