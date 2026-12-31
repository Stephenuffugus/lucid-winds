/* TINT, the page (plans/tint/HANDOFF-TINT.md P1 and P2): SAME COLOUR, FILL THE VAT and DOES IT SCALE.
 *
 * The rules are engine.js's; this file draws them and takes a child's hands.
 *
 * SAME COLOUR: two vats, each with its recipe drawn as the engine dealt it (continuous bands or jugs to count) and its jug counts
 * written beside it (T8). The child says the same colour or a different colour; both vats pour at once and both cloths take the
 * colour (T5: the paint answers, not the app); only then the paint's answer is written, the child's choice kept marked.
 *
 * FILL THE VAT: a recipe, an order, and the ratio table, always there, a row added by the child at a time (build up is allowed to
 * run out of road). The child sets the white in half jugs and pours; the child's cloth and the recipe's cloth are dyed side by side
 * and the paint says whether they match. A rinse does not grow with the vat, and the page says so after the answer.
 *
 * DOES IT SCALE: a situation; the child decides; the demonstration plays (things side by side under one clock, a big square tiled
 * from small ones, rows growing in step, two marks keeping their gap), then the answer and why.
 *
 * One sound a round, guarded. With less motion every pour and demonstration lands at once.
 *
 * THE YARD (29 Dec): one canvas behind the page (render.js) holds the picture, the vats, the jugs, the cloths; one loop here says
 * what stands on it. GUESS WITH YOUR EYES, CHECK WITH THE PAINT: before the answer a child may draw round some jugs and they tie
 * together; a tied bundle goes into the vat as one, so its own colour is seen before the vat's. Nothing about it is scored or kept.
 */
import { settings, tokens, audio, store, SETTINGS_DEFAULTS, rng, parseConfig } from '../math/core/core.js?v=20261208b';
import { mountTally, showHand } from './tally.js?v=20261229a';
import { dealCompare, dealFill, dealScales, scoreCompare, scoreFill, scoreScales } from './engine.js?v=20261229a';
import { DYES, mixLinear } from './colour.js?v=20261229a';
import { COPY, SITUATIONS, PALETTE_TOKENS } from './content.js?v=20261229a';
import { TINT_SCHEMA } from './config.js?v=20261229a';
import * as yard from './render.js?v=20261229a';
import { LWReel, LWFrameTime } from './reel-ft.js?v=20261229a';

const SCHEMA = { v: 1, fresh: () => ({ v: 1, collect: [], adapt: {}, settings: Object.assign({}, SETTINGS_DEFAULTS) }) };
/* a teacher's link (config.js): the seed, the door a link names, the stage */
const CONFIG = parseConfig(location.search, TINT_SCHEMA);
const SEED = CONFIG.seed;
const STAGE = CONFIG.stage === 'two' ? 2 : 1;
const NAMED_MODE = /[?&]mode=/.test(location.search);
const DEMO_MS = 1600, WHITE_STEP = 0.5, WHITE_MAX = 40, ADD_MS = 420;
const { TIP_MS, STREAM_MS, RESOLVE_MS, LIFT_MS } = yard, SWIRL_MS = STREAM_MS + RESOLVE_MS, REST_MS = 220, POUR_MS = TIP_MS + SWIRL_MS + REST_MS + LIFT_MS;

audio.define({
  /* the pour, one sound for the whole of it: jugs glugging, the swirl's low wash, then the cloth coming up and dripping */
  pour: {
    build(ac, out, t, rnd) {
      const chance = rnd || Math.random, len = Math.floor(ac.sampleRate * 1.7), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = chance() * 2 - 1;
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(420, t + 1.6);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.3);
      g.gain.setValueAtTime(0.05, t + 0.9);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.65);
      s.connect(f); f.connect(g); g.connect(out);
      s.start(t); s.stop(t + 1.7);
      const blip = (at, from, to, long, loud) => { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + long); v.gain.setValueAtTime(0.0001, at); v.gain.exponentialRampToValueAtTime(loud, at + long * 0.25); v.gain.exponentialRampToValueAtTime(0.0001, at + long); o.connect(v); v.connect(out); o.start(at); o.stop(at + long + 0.02); };
      [0.24, 0.35, 0.48, 0.58, 0.71, 0.8].forEach((q, i) => blip(t + q, 170 + (i % 3) * 34, 300 + (i % 2) * 60, 0.09, 0.045));
      [1.95, 2.12, 2.21, 2.4].forEach((q, i) => blip(t + q, 760 + (i % 3) * 170, 1150 + (i % 2) * 220, 0.06, 0.02));
    }
  },
  /* the demonstration's start: a soft wooden knock */
  knock: {
    build(ac, out, t) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(220, t);
      o.frequency.exponentialRampToValueAtTime(140, t + 0.1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.1, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + 0.2);
    }
  }
});
/* ⛔ YONDER's scar: a sound from inside a frame must never end the round */
function sound(name) {
  try { audio.play(name); } catch (e) { /* no sound on this device; the round goes on */ }
}

tokens.inject(PALETTE_TOKENS);
const panel = settings.mount({ gameId: 'tint', schema: SCHEMA, onChange: s => audio.setMuted(s.muted) });
audio.setMuted(panel.get().muted);

const el = id => document.getElementById(id);
const vats = { left: el('vat-left'), right: el('vat-right') }, jugs = { left: el('jugs-left'), right: el('jugs-right') }, stage = el('stage');
const sameBtn = el('same'), differentBtn = el('different'), truthEl = el('truth'), nextBtn = el('next');
vats.left.setAttribute('aria-label', COPY.vatLeft);
vats.right.setAttribute('aria-label', COPY.vatRight);
el('cloth-mine').setAttribute('aria-label', COPY.clothMine); el('cloth-recipe').setAttribute('aria-label', COPY.clothRecipe);
sameBtn.textContent = COPY.same;
differentBtn.textContent = COPY.different;
nextBtn.setAttribute('aria-label', COPY.go);
el('start').textContent = COPY.startCompare;
el('start-fill').textContent = COPY.startFill;
el('start-scales').textContent = COPY.startScales;
el('th-dye').textContent = COPY.tableDye;
el('th-white').textContent = COPY.tableWhite;
el('add-row').textContent = COPY.addRow;
el('white-less').setAttribute('aria-label', COPY.lessWhite);
el('white-more').setAttribute('aria-label', COPY.moreWhite);
el('white-value').setAttribute('aria-label', COPY.whiteJugs);
el('fill-pour').textContent = COPY.pour;
el('cap-mine').textContent = COPY.clothMine;
el('cap-recipe').textContent = COPY.clothRecipe;
el('scales-yes').textContent = COPY.scales;
el('scales-no').textContent = COPY.not;
el('demo').setAttribute('role', 'img');
el('demo').setAttribute('aria-label', COPY.demo);

const reduced = () => document.documentElement.classList.contains('lw-reduced-motion')
  || !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/* half jugs are written as halves */
const parts = n => (n % 1 === 0.5 ? Math.floor(n) + ' ' + COPY.half : String(n));

let r = rng(SEED >>> 0), MODE = 'compare';
const results = [];
let seen = new Set(), tasks = [], index = -1, current = null, phase = 'idle', pour = null, byKey = false, session = -1;
let fillTask = null, whiteValue = 0, tableRows = 1, fillReveal = null, scalesTask = null, demo = null;
/* the wordless nine (3 Dec): the count of the deal on the table (twenty, or ten in DOES IT SCALE); the game keeps nothing between
   visits, so the count starts at nought on every load, as the deal does */
const tally = mountTally({ gameId: 'tint', store, copy: { of: COPY.of, arcade: COPY.arcade }, total: 20, scope: MODE });
let hand = null;

/* ---- the yard: what stands on the stage ---- */
/* the cloths a child has made, the last of them, hung again next time; a yard kept by another version of the list is left alone */
const YARD_KEEP = 41;
const kept = store.get('tint', 'yard', null), good = kept && kept.v === 1 && Array.isArray(kept.c) ? kept.c.filter(h => /^#[0-9a-f]{6}$/.test(h)).slice(-YARD_KEEP) : [];
let made = good, base = good.length && kept.n > good.length ? Math.floor(kept.n) - good.length : 0, bornAt = -1e9;
function hang(cloths) {
  made = made.concat(cloths);
  if (made.length > YARD_KEEP) { base += made.length - YARD_KEEP; made = made.slice(-YARD_KEEP); }
  store.set('tint', 'yard', { v: 1, n: base + made.length, c: made });
  bornAt = performance.now();
}
/* every share of a dye in 256ths, from all white to all dye, through colour.js's own mixing */
const luts = {};
const lutOf = name => luts[name] || (luts[name] = Array.from({ length: 257 }, (_, i) => { const h = mixLinear(DYES[name], i, 256 - i).hex; return [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)); }));
let g = null, places = { left: [], right: [] }, bundles = { left: [], right: [] }, lasso = null, lastMove = 0, added = null, hintAt = 0, tied = false, held = null, dirty = true;
/* the jugs standing at a vat, and what they hold */
function recipeAt(side) {
  if (MODE === 'compare') return current ? { dye: current.dye, d: current[side][0], w: current[side][1] } : null;
  if (MODE !== 'fill' || !fillTask) return null;
  const rinse = fillTask.kind === 'rinse';
  return side === 'left' ? { dye: fillTask.dyeName, d: rinse ? 0 : fillTask.recipe[0], w: rinse ? fillTask.fixed : fillTask.recipe[1] } : { dye: fillTask.dyeName, d: fillTask.dye, w: whiteValue };
}
function setPlaces() {
  for (const s of ['left', 'right']) {
    const q = recipeAt(s); places[s] = q ? yard.jugPlaces(g, s, q.d, q.w) : [];
    bundles[s] = bundles[s].map(b => b.filter(i => i < places[s].length)).filter(b => b.length > 1);
  }
  dirty = true;
}
/* the page's controls stand where render.js's plan leaves room for them */
function place() {
  g = yard.resize(); g = Object.assign(g, yard.layout(innerWidth, innerHeight, MODE));
  const poured = el('fill-view').dataset.poured !== undefined, all = yard.controls(g, MODE, poured), k = g.s, put = (n, x, y, w, h) => { n.style.cssText = 'left:' + (x * k).toFixed(1) + 'px;top:' + (y * k).toFixed(1) + 'px;width:' + (w * k).toFixed(1) + 'px;height:' + (h * k).toFixed(1) + 'px'; };
  document.documentElement.style.setProperty('--u', k + 'px');
  document.body.dataset.way = g.up ? 'up' : 'side';
  for (const id in all) if (el(id)) put(el(id), ...all[id]);
  if (!all.next) nextBtn.style.cssText = 'left:0;top:0;width:60px;height:60px';
  for (const s of ['left', 'right']) { const v = g.vat[s], c = g.cloth[s]; put(vats[s], v.x - g.rx, v.y - g.ry, g.rx * 2, g.ry * 2); put(el(s === 'left' ? 'cloth-recipe' : 'cloth-mine'), c.x, c.y, c.w, c.h); }
  g.sheet = all.sheet; setPlaces();
  if (MODE === 'scales' && scalesTask) showDemo(demo ? (demo.done ? 1 : demo.p || 0) : 0);
}
/* a round's jugs go in as bundles where the child tied them, and one by one where not */
function unitsOf(side) {
  const used = new Set(), out = bundles[side].map(b => b.map(i => { used.add(i); return places[side][i]; }));
  places[side].forEach((j, i) => { if (!used.has(i)) out.push([j]); });
  return out;
}
function sharesOf(side) {
  const q = recipeAt(side), hold = j => (j.half ? 0.5 : 1), sum = (js, kind) => js.filter(j => j.kind === kind).reduce((a, j) => a + hold(j), 0), out = [];
  let d = q.d, w = q.w;
  for (const b of bundles[side]) { const js = b.map(i => places[side][i]), x = sum(js, 'dye'), y = sum(js, 'white'); out.push([x, y]); d -= x; w -= y; }
  if (d + w > 0) out.push([d, w]);
  return out;
}
/* the jugs of a side, their strings, and the two streams; tip is the pour's clock from 0 to 1, or null while they stand */
function drawJugs(side, tip) {
  const q = recipeAt(side); if (!q) return;
  if (tip === null || tip >= 1) {
    for (const j of places[side]) {
      const t = added && side === 'right' && j === places.right[places.right.length - 1] ? Math.min(1, (performance.now() - added.at) / ADD_MS) : 0;
      const from = yard.drawJug(side, j, q.dye, t > 0 && t < 1 ? 0.2 + t * 0.8 : 0); if (from) yard.drawStream(side, from, '#FFFFFF', 0.8);
    }
    for (const b of bundles[side]) yard.drawBundle(b.map(i => places[side][i]), 1);
    return;
  }
  const units = unitsOf(side), n = units.length, streams = {};
  units.forEach((u, k) => { const t = Math.max(0, Math.min(1, (tip - 0.45 * (n > 1 ? k / (n - 1) : 0)) / 0.55)); u.forEach((j, i) => { const from = yard.drawJug(side, j, q.dye, t, 0, u.length > 1 ? (i - (u.length - 1) / 2) * 12 : 0); if (from) streams[j.kind] = from; }); });
  if (streams.dye) yard.drawStream(side, streams.dye, DYES[q.dye], 1);
  if (streams.white) yard.drawStream(side, streams.white, '#FFFFFF', 1);
}
/* a pole lifts each vat's cloth and hangs it: L from 0 to 1 */
const ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, between = (a, b, t) => a + (b - a) * t;
function liftCloths(sides, colours, L, e) {
  const at = {};
  for (const s of sides) {
    const c = g.cloth[s], v = g.vat[s], a = ease(0, 0.5, L), b = ease(0.42, 0.94, L);
    at[s] = { x: between(v.x - c.w / 2, c.x, b), y: between(between(v.y + 4, v.y - c.h - 4, a), c.y, b), b, a };
  }
  for (const s of sides) { const q = at[s], c = g.cloth[s]; yard.drawCloth(q.x, q.y, c.w, c.h, colours[s], { i: s === 'left' ? 0 : 2, flat: ease(0.78, 0.99, L), sway: L < 1 ? Math.sin(e * 0.011) * 0.05 * (1 - L) : 0, clipY: q.b > 0 ? undefined : v0(s) }); if (q.a > 0.4 && L < 1) yard.drops(q.x + 8, c.w - 16, q.y + c.h, colours[s], e, 6); }
  if (L < 0.97) { const xs = sides.map(s => at[s].x); yard.drawPole(Math.min(...xs) - 26, Math.max(...sides.map((s, i) => xs[i] + g.cloth[s].w)) + 26, at[sides[0]].y); }
  else for (const s of sides) yard.drawPegs(g.cloth[s].x, g.cloth[s].y, g.cloth[s].w);
}
const v0 = s => g.vat[s].y + 8;
function hung(s, hex, flat) { const c = g.cloth[s]; yard.drawCloth(c.x, c.y, c.w, c.h, hex, { i: s === 'left' ? 0 : 2, flat }); }

function paintCompare(T) {
  const p = pour, e = p ? p.e : -1, tip = p ? e / TIP_MS : null, t = e - TIP_MS;
  for (const s of ['left', 'right']) {
    const rec = recipeOf(current, s), hex = p ? p.want[s] : null;
    if (p && t >= SWIRL_MS - 60) yard.drawVat(s, { hex });
    else if (p && tip > 0.15) {
      const fill = ease(0.18, 1.02, tip), many = p.shares[s];
      yard.paintLiquid(s, many, lutOf(current.dye), fill, Math.max(0, t), ease(0.5, 0.95, tip));
      yard.drawVat(s, { fill, stir: { a: e * 0.007, k: t > 0 ? 1 - t / SWIRL_MS : fill * 0.7 } });
    }
    if (rec.representation === 'continuous') yard.drawTrough(s, rec.dye, rec.dyeParts / (rec.dyeParts + rec.whiteParts));
  }
  for (const s of ['left', 'right']) drawJugs(s, tip);
  if (p && t >= SWIRL_MS + REST_MS) liftCloths(['left', 'right'], p.want, Math.min(1, (t - SWIRL_MS - REST_MS) / LIFT_MS), e);
  else if (phase === 'answer' && !tied && !lasso && SHOWS.includes(index)) ghost(T);
}
/* what a finger can do, shown by a string that draws itself and goes, or lies still with less motion: no words. In the first
 * two rounds, and twice more for a child who has not tied any jugs yet */
const SHOWS = [0, 1, 4, 9];
function ghost(T) {
  const q = reduced() ? 0.75 : (T - hintAt - 2600) / 2600; if (q < 0 || (q % 1.6) > 1) return;
  const a = places.left[0], b = places.left[1]; if (!a || !b) return; const k = q % 1.6, path = [], rx = Math.abs(b.x - a.x) / 2 + 24, ry = Math.abs(b.y - a.y) / 2 + 24;
  for (let i = 0; i <= 40 * ease(0.05, 0.7, k); i++) { const w = -2 + i / 40 * 6.4; path.push([(a.x + b.x) / 2 + Math.cos(w) * rx, (a.y + b.y) / 2 - 4 + Math.sin(w) * ry]); }
  const c = yard.context(); c.save(); c.globalAlpha = 0.75 * (1 - ease(0.82, 1, k)); yard.drawLasso(path); c.restore();
}

function paintFill(T) {
  const f = fillReveal, e = f ? f.e : -1, rinse = fillTask.kind === 'rinse', dye = DYES[fillTask.dyeName], [a, b] = fillTask.recipe, want = mixLinear(dye, a, b).hex;
  if (rinse) {
    yard.drawSmallVat('left');
    if (f) for (const s of ['left', 'right']) yard.drawSplash(s, ease(0.3, 1, e / TIP_MS));
    for (const s of ['left', 'right']) {
      const q = recipeAt(s); let poured = 0;
      for (const j of places[s]) { const goes = f && j.kind === 'white' && poured < fillTask.fixed; const k = goes ? Math.max(0, Math.min(1, (e / TIP_MS - 0.35 * poured / Math.max(1, fillTask.fixed)) / 0.65)) : 0; if (goes) poured++; const from = yard.drawJug(s, j, q.dye, k < 1 ? k : 0); if (from) yard.drawStream(s, from, '#FFFFFF', 0.8); }
      if (!f) for (const bu of bundles[s]) yard.drawBundle(bu.map(i => places[s][i]), 1);
    }
    return;
  }
  /* the vat's colour goes to its new mixture by adding the white, never by fading between two swatches */
  let w = whiteValue, k = 1;
  if (added) { k = ease(0.35, 1, (T - added.at) / ADD_MS); w = added.from + (whiteValue - added.from) * k; }
  yard.drawVat('left', { hex: want });
  yard.drawVat('right', { hex: mixLinear(dye, fillTask.dye, w).hex, stir: k < 1 ? { a: T * 0.008, k: Math.sin(k * Math.PI) } : null, ring: k > 0 && k < 1 ? k : 0 });
  drawJugs('left', null); drawJugs('right', null);
  if (!f) { hung('right', want, 1); yard.drawPegs(g.cloth.right.x, g.cloth.right.y, g.cloth.right.w); return; }
  const L = Math.min(1, Math.max(0, e - 200) / LIFT_MS), m = ease(0, 0.5, L), r0 = g.cloth.right, l0 = g.cloth.left;
  yard.drawCloth(between(r0.x, l0.x, m), l0.y, l0.w, l0.h, want, { i: 0, flat: 1 }); yard.drawPegs(between(r0.x, l0.x, m), l0.y, l0.w);
  liftCloths(['right'], { right: f.mine }, L, e);
}

function gateShown() { return !el('first').hidden || tally.open; }
function setGate() { const on = gateShown(); if (document.body.classList.contains('gate') !== on) document.body.classList.toggle('gate', on); }
function paint(T) {
  setGate();
  yard.begin();
  if (gateShown()) { yard.drawGate(made, T, base, reduced()); if (!el('first').hidden) yard.drawTitle(T, reduced()); return; }
  yard.drawYard(made, reduced() ? 0 : T, base, reduced() ? 1 : (T - bornAt) / 520);
  if (MODE === 'scales') { if (g.sheet) yard.drawSheet({ x: g.sheet[0], y: g.sheet[1], w: g.sheet[2], h: g.sheet[3] }); return; }
  if (MODE === 'compare' && current) paintCompare(T); else if (MODE === 'fill' && fillTask) paintFill(T);
  if (lasso) yard.drawLasso(lasso.path);
}
const ft = LWFrameTime({ parent: document.body, on: /[?&]ft=1/.test(location.search) });
let last = 0, beat = 0;
/* one loop. What moves is drawn on every frame, a yard at rest on every second one, and with less motion only when it changes */
function loop(now) {
  requestAnimationFrame(loop); ft.tick(now);
  const dt = last ? now - last : 0; last = now; beat++;
  const act = pour && !pour.done ? pour : fillReveal && !fillReveal.done ? fillReveal : null;
  if (act) { act.e = held !== null ? held : act.instant ? act.total : act.e < 0 ? 0 : act.e + dt * (act.hurry ? 3 : 1); if (act.e >= act.total) act.e = act.total; }
  if (added && now - added.at > ADD_MS) { added = null; dirty = true; }
  const busy = act || lasso || added || now - bornAt < 600;
  if (busy || dirty || (!reduced() && beat % 2 === 0)) { dirty = false; paint(now); }
  if (act && act.e >= act.total && held === null) { const end = act.end; act.end = null; if (end) end(); dirty = true; }
}

/* ---- drawing round some jugs ties them; a touch on a string lets them go ---- */
const spot = e => [e.clientX / g.s, e.clientY / g.s];
stage.addEventListener('pointerdown', e => {
  if (gateShown() || MODE === 'scales') return;
  if (phase === 'pour') { const act = MODE === 'compare' ? pour : fillReveal; if (act) act.hurry = true; return; }
  if (phase !== 'answer') return;
  try { stage.setPointerCapture(e.pointerId); } catch (x) { /* a pointer the page made up */ }
  lasso = { id: e.pointerId, path: [spot(e)], long: 0 };
});
stage.addEventListener('pointermove', e => {
  if (!lasso || lasso.id !== e.pointerId) return;
  const q = spot(e), z = lasso.path[lasso.path.length - 1], d = Math.hypot(q[0] - z[0], q[1] - z[1]);
  if (d > 3) { lasso.path.push(q); lasso.long += d; }
});
const inside = (q, path) => { let on = false; for (let i = 0, j = path.length - 1; i < path.length; j = i++) { const a = path[i], b = path[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) on = !on; } return on; };
function letGo() {
  const l = lasso; lasso = null; dirty = true; if (!l || phase !== 'answer') return;
  if (l.long < 14) {
    for (const s of ['left', 'right']) { const at = places[s].findIndex(j => Math.hypot(j.x - l.path[0][0], j.y - l.path[0][1]) < 24 * Math.max(0.7, j.size / 0.75)); if (at >= 0) bundles[s] = bundles[s].filter(b => !b.includes(at)); }
    return;
  }
  /* a line drawn through jugs counts them too, when it never came round */
  const z = l.path[l.path.length - 1], open = Math.hypot(z[0] - l.path[0][0], z[1] - l.path[0][1]) > l.long * 0.45;
  let best = null;
  for (const s of ['left', 'right']) { const got = places[s].map((j, i) => i).filter(i => { const j = places[s][i]; return open ? l.path.some(q => Math.hypot(q[0] - j.x, q[1] - j.y) < 17) : inside([j.x, j.y - 3], l.path); }); if (!best || got.length > best.got.length) best = { s, got }; }
  if (best.got.length < 2) return;
  bundles[best.s] = bundles[best.s].map(b => b.filter(i => !best.got.includes(i))).filter(b => b.length > 1).concat([best.got]); tied = true;
}
stage.addEventListener('pointerup', letGo);
stage.addEventListener('pointercancel', () => { lasso = null; dirty = true; });
window.addEventListener('resize', place);

function showView(mode) {
  document.body.dataset.mode = mode;
  el('compare-view').hidden = mode !== 'compare';
  el('fill-view').hidden = mode !== 'fill';
  el('scales-view').hidden = mode !== 'scales';
}

/* one deal a session for the mode, dealt from the seed in the order they come */
function nextTask() {
  setGate();
  index++;
  if (index >= tasks.length) {
    session++;
    if (MODE === 'compare') { const d = dealCompare(r, { stage: STAGE, seen }); seen = d.seen; tasks = d.tasks; }
    else if (MODE === 'fill') { const d = dealFill(r, { stage: STAGE, seen }); seen = d.seen; tasks = d.tasks; }
    else tasks = dealScales(r);
    index = 0;
    tally.reset(tasks.length, MODE);
  }
  return tasks[index];
}

/* ---- SAME COLOUR ---- */
function recipeOf(task, s) {
  const [dyeParts, whiteParts] = task[s];
  return { dye: DYES[task.dye], dyeParts, whiteParts, representation: task.representation };
}

function startCompare() {
  current = nextTask();
  pour = null; bundles = { left: [], right: [] }; hintAt = performance.now();
  for (const s of ['left', 'right']) {
    const rec = recipeOf(current, s);
    jugs[s].textContent = parts(rec.dyeParts) + ' ' + COPY.dye + ' ' + COPY.and + ' ' + parts(rec.whiteParts) + ' ' + COPY.white;
  }
  setPlaces();
  for (const b of [sameBtn, differentBtn]) { b.setAttribute('aria-pressed', 'false'); b.disabled = false; }
  truthEl.textContent = '';
  nextBtn.hidden = true;
  phase = 'answer';
  if (byKey) sameBtn.focus();
}

function chooseCompare(choice) {
  if (MODE !== 'compare' || phase !== 'answer') return;
  const s = scoreCompare(current, choice);
  const result = { mode: 'compare', round: results.length, session, index, left: current.left.slice(), right: current.right.slice(), dye: current.dye, representation: current.representation, errorTarget: current.errorTarget, answer: current.answer, choice, correct: s.correct, byKey };
  results.push(result);
  tally.solve();
  (choice === 'same' ? sameBtn : differentBtn).setAttribute('aria-pressed', 'true');
  sameBtn.disabled = true; differentBtn.disabled = true;
  phase = 'pour';
  runPour(result);
}

/* both vats pour together; the paint's answer is written only once both cloths are hung */
function runPour(result) {
  const want = {}, mixed = {};
  for (const s of ['left', 'right']) { const q = recipeOf(current, s); want[s] = mixLinear(q.dye, q.dyeParts, q.whiteParts).hex; mixed[s] = want[s]; }
  pour = { done: false, e: -1, total: POUR_MS, instant: reduced(), want, mixed, shares: { left: sharesOf('left'), right: sharesOf('right') } };
  sound('pour');
  pour.end = () => {
    truthEl.textContent = COPY.paintSays + ' ' + (result.answer === 'same' ? COPY.same : COPY.different);
    pour.done = true;
    phase = 'revealed';
    nextBtn.hidden = false;
    if (result.byKey) nextBtn.focus();
  };
}

/* ---- FILL THE VAT ---- */
function renderTable() {
  const body = el('table-body');
  body.textContent = '';
  for (let k = 1; k <= tableRows; k++) {
    const tr = document.createElement('tr'), a = document.createElement('td'), b = document.createElement('td');
    a.textContent = parts(fillTask.recipe[0] * k);
    b.textContent = parts(fillTask.recipe[1] * k);
    tr.append(a, b);
    body.append(tr);
  }
  /* ⛔ this scrolled to the bottom on every render, the first one too: before the header held still that hid the header, and after
     it that hid the recipe's own first row under it. A child's added row is worth scrolling to; the recipe is not scrolled away. */
  const scroll = el('table-scroll');
  if (tableRows > 1) scroll.scrollTop = scroll.scrollHeight;
}

function setWhite(v, quiet) {
  const was = whiteValue;
  whiteValue = Math.max(0, Math.min(WHITE_MAX, v));
  if (!quiet && !reduced() && was !== whiteValue) added = { at: performance.now(), from: was };
  if (g) setPlaces();
  el('white-value').value = parts(whiteValue);
  el('white-value').textContent = parts(whiteValue);
}

function startFill() {
  fillTask = nextTask();
  fillReveal = null;
  tableRows = 1;
  const [a, b] = fillTask.recipe, rinse = fillTask.kind === 'rinse';
  bundles = { left: [], right: [] }; el('fill-view').dataset.kind = fillTask.kind;
  el('recipe-text').textContent = COPY.recipe + ' ' + parts(a) + ' ' + COPY.dye + ' ' + COPY.and + ' ' + parts(b) + ' ' + COPY.white;
  el('order').textContent = rinse
    ? COPY.rinseSmall + ' ' + parts(fillTask.fixed) + ' ' + COPY.white + '. ' + COPY.rinseBig + ' ' + parts(fillTask.dye) + ' ' + COPY.dye + '. ' + COPY.rinseAsk
    : COPY.vatTakes + ' ' + parts(fillTask.dye) + ' ' + COPY.dye + '. ' + COPY.howMuchWhite;
  renderTable();
  setWhite(0, true); added = null;
  for (const id of ['white-less', 'white-more', 'fill-pour', 'add-row']) el(id).disabled = false;
  el('fill-cloths').hidden = true;
  delete el('fill-view').dataset.poured; place();
  el('fill-truth').textContent = '';
  nextBtn.hidden = true;
  phase = 'answer';
  if (byKey) el('white-more').focus();
}

function pourFill() {
  if (MODE !== 'fill' || phase !== 'answer') return;
  const s = scoreFill(fillTask, whiteValue);
  const result = { mode: 'fill', round: results.length, session, index, kind: fillTask.kind, recipe: fillTask.recipe.slice(), dye: fillTask.dye, answer: fillTask.answer, choice: whiteValue, correct: s.correct, rows: tableRows, byKey };
  results.push(result);
  tally.solve();
  for (const id of ['white-less', 'white-more', 'fill-pour', 'add-row']) el(id).disabled = true;
  /* the table, the stepper and pour give their room to the cloths and the paint's answer (index.html) */
  el('fill-view').dataset.poured = '';
  phase = 'pour'; added = null; place();
  const dye = DYES[fillTask.dyeName], [a, b] = fillTask.recipe, rinse = fillTask.kind === 'rinse';
  const state = { done: false, e: -1, total: 200 + LIFT_MS, instant: reduced(), mine: null, recipe: null };
  fillReveal = state;
  sound('pour');
  if (!rinse) {
    state.mine = mixLinear(dye, fillTask.dye, whiteValue).hex;
    state.recipe = mixLinear(dye, a, b).hex;
    el('fill-cloths').hidden = false;
  }
  state.end = () => {
    el('fill-truth').textContent = rinse
      ? COPY.rinseSame + ' ' + parts(fillTask.fixed) + ' ' + COPY.white
      : COPY.paintSays + ' ' + (state.mine === state.recipe ? COPY.matches : COPY.notMatch);
    state.done = true;
    phase = 'revealed';
    nextBtn.hidden = false;
    if (result.byKey) nextBtn.focus();
  };
}

/* ---- DOES IT SCALE ---- */
function showDemo(p) {
  const c = el('demo'), W = c.clientWidth, H = c.clientHeight, d = Math.min(2.5, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d);
  if (!W || !H) return;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); yard.drawDemo(x, W, H, scalesTask.id, p);
}
function startScales() {
  scalesTask = nextTask();
  demo = null;
  el('situation').textContent = SITUATIONS[scalesTask.id].ask;
  for (const id of ['scales-yes', 'scales-no']) { el(id).setAttribute('aria-pressed', 'false'); el(id).disabled = false; }
  place(); showDemo(0);
  el('scales-truth').textContent = '';
  delete el('scales-view').dataset.answered;
  nextBtn.hidden = true;
  phase = 'answer';
  if (byKey) el('scales-yes').focus();
}

function chooseScales(choice) {
  if (MODE !== 'scales' || phase !== 'answer') return;
  const s = scoreScales(scalesTask, choice);
  const result = { mode: 'scales', round: results.length, session, index, id: scalesTask.id, isProportional: scalesTask.isProportional, choice, correct: s.correct, byKey };
  results.push(result);
  tally.solve();
  el(choice === 'scales' ? 'scales-yes' : 'scales-no').setAttribute('aria-pressed', 'true');
  el('scales-yes').disabled = true; el('scales-no').disabled = true;
  /* on a short screen the situation's words give their room to the demonstration (index.html) */
  el('scales-view').dataset.answered = '';
  phase = 'demo';
  const state = { done: false, startedAt: null };
  demo = state;
  sound('knock');
  const instant = reduced();
  const frame = now => {
    if (state.startedAt === null) state.startedAt = now;
    const p = instant ? 1 : Math.min(1, (now - state.startedAt) / DEMO_MS);
    state.p = p; showDemo(p);
    if (p >= 1) {
      el('scales-truth').textContent = COPY.answerIs + ' ' + scalesTask.actual + '. ' + SITUATIONS[scalesTask.id].why;
      state.done = true;
      phase = 'revealed';
      nextBtn.hidden = false;
      if (result.byKey) nextBtn.focus();
      return;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* ---- the doors, go on ---- */
function roundDone() {
  return MODE === 'compare' ? !!(pour && pour.done) : MODE === 'fill' ? !!(fillReveal && fillReveal.done) : !!(demo && demo.done);
}
function next() {
  if (!roundDone()) return;
  /* the round's cloths go to the far ropes and stay: the yard fills as the child plays */
  if (MODE === 'compare' && pour && !pour.kept) { pour.kept = true; hang([pour.want.left, pour.want.right]); }
  if (MODE === 'fill' && fillReveal && fillReveal.mine && !fillReveal.kept) { fillReveal.kept = true; hang([fillReveal.recipe, fillReveal.mine]); }
  dirty = true;
  /* the deal played through: the finish, and go on deals the next */
  if (tally.done >= tally.total && !tally.open) {
    tally.panel({ why: COPY.whyNew, again: COPY.go, byKey, onAgain: () => { if (MODE === 'compare') startCompare(); else if (MODE === 'fill') startFill(); else startScales(); } });
    return;
  }
  if (MODE === 'compare') startCompare(); else if (MODE === 'fill') startFill(); else startScales();
}
/* a door: its mode, dealt fresh from the seed */
function begin(mode) {
  MODE = mode;
  r = rng(SEED >>> 0);
  seen = new Set(); tasks = []; index = -1; session = -1;
  el('first').hidden = true;
  current = fillTask = scalesTask = pour = fillReveal = demo = null; bundles = { left: [], right: [] };
  showView(mode); place();
  if (mode === 'compare') startCompare(); else if (mode === 'fill') startFill(); else startScales();
  /* puzzle one teaches its one move to a hand that never played here: the choice the paint will show, or in FILL THE VAT the
     white going in */
  if (tally.fresh && !hand) {
    const b = mode === 'compare' ? (current.answer === 'same' ? sameBtn : differentBtn)
      : mode === 'fill' ? el('white-more') : el(scalesTask.isProportional ? 'scales-yes' : 'scales-no');
    /* the fingertip on the button's lower edge, so the hand hides as few of its words as it can */
    hand = showHand({ at: { el: b, x: 0.5, y: 0.85 } });
  }
}

window.addEventListener('keydown', () => { byKey = true; }, true);
window.addEventListener('pointerdown', () => { byKey = false; }, true);
sameBtn.addEventListener('click', () => chooseCompare('same'));
differentBtn.addEventListener('click', () => chooseCompare('different'));
el('add-row').addEventListener('click', () => { if (MODE === 'fill' && phase === 'answer') { tableRows++; renderTable(); } });
el('white-less').addEventListener('click', () => { if (MODE === 'fill' && phase === 'answer') setWhite(whiteValue - WHITE_STEP); });
el('white-more').addEventListener('click', () => { if (MODE === 'fill' && phase === 'answer') setWhite(whiteValue + WHITE_STEP); });
el('fill-pour').addEventListener('click', pourFill);
el('scales-yes').addEventListener('click', () => chooseScales('scales'));
el('scales-no').addEventListener('click', () => chooseScales('not'));
nextBtn.addEventListener('click', next);
/* a link that names a mode shows its one door */
if (NAMED_MODE) for (const [id, m] of [['start', 'compare'], ['start-fill', 'fill'], ['start-scales', 'scales']]) if (m !== CONFIG.mode) el(id).hidden = true;
el('start').addEventListener('click', () => begin('compare'));
el('start-fill').addEventListener('click', () => begin('fill'));
el('start-scales').addEventListener('click', () => begin('scales'));

window.TINT = {
  get ready() { return document.body.dataset.art !== undefined; },
  mode: () => MODE,
  config: () => ({ mode: NAMED_MODE ? CONFIG.mode : MODE, stage: CONFIG.stage }),
  phase: () => phase,
  task: () => (current ? JSON.parse(JSON.stringify(current)) : null),
  fillTask: () => (fillTask ? JSON.parse(JSON.stringify(fillTask)) : null),
  scalesTask: () => (scalesTask ? JSON.parse(JSON.stringify(scalesTask)) : null),
  white: () => whiteValue,
  rows: () => tableRows,
  results,
  pourDone: () => !!(pour && pour.done),
  fillDone: () => !!(fillReveal && fillReveal.done),
  fillColours: () => (fillReveal ? { mine: fillReveal.mine, recipe: fillReveal.recipe } : null),
  demoDone: () => !!(demo && demo.done),
  demoModel: () => (scalesTask ? yard.demoModel(scalesTask.id) : null),
  mixed: () => (pour ? Object.assign({}, pour.mixed) : null),
  /* where each cloth's centre, and each vat's, is on the screen, for a gate reading the pixel the child sees */
  clothPoint: side => yard.clothCentre(innerWidth, innerHeight, side),
  vatPoint: side => yard.vatCentre(innerWidth, innerHeight, side),
  /* the pour's own clock in milliseconds from its first frame, and a way to stop it there for a picture (null lets it run) */
  pourClock: () => (pour ? pour.e : fillReveal ? fillReveal.e : null),
  hold: ms => { held = ms; dirty = true; },
  jugs: side => places[side].map(j => [j.x * g.s, j.y * g.s, j.kind, j.half]),
  bundles: () => JSON.parse(JSON.stringify(bundles)),
  yard: () => made.slice(),
  trough: side => { const t = yard.troughOf(side); return { x: t.x * g.s, y: t.y * g.s, w: t.w * g.s, h: t.h * g.s }; },
  audio: {
    sounded: () => audio.log.slice(),
    clear: () => { audio.log.length = 0; },
    renderLoud: (seconds, master) => {
      const pattern = [];
      for (let t = 0; t < seconds; t += 1.3) pattern.push([t, 'pour']);
      for (let t = 0.6; t < seconds; t += 2.2) pattern.push([t, 'knock']);
      return audio.renderLoud(pattern, seconds, master);
    }
  }
};

/* every sound once, by name, for an ear: ?reel=1 */
if (/[?&]reel=1/.test(location.search)) {
  const b = document.createElement('button'), names = COPY.sounds; b.id = 'reel'; b.className = 'lw-btn'; b.type = 'button'; b.textContent = COPY.reel; document.body.append(b);
  const reel = LWReel({ list: Object.keys(names).map(n => [names[n], () => sound(n)]), label: t => { b.textContent = t; }, done: () => { b.textContent = COPY.reel; }, gap: 3000, soundOn: () => !audio.isMuted(), off: COPY.soundOff });
  b.addEventListener('click', () => (reel.on() ? reel.stop() : reel.play()));
}
yard.mount(stage); setGate(); place(); requestAnimationFrame(loop);
/* nothing is shown before the yard's pictures and letters are here */
Promise.all([yard.artReady, document.fonts ? Promise.all(['16px "Dyer Hand"', 'bold 16px "Dyer Hand"'].map(f => document.fonts.load(f))).catch(() => {}) : 0]).then(() => { document.body.dataset.art = ''; dirty = true; setTimeout(() => yard.warm(lutOf('madder')), 60); });

/* the offline shell: one worker for the game, its address carrying the stamp */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js?v=20261229a').catch(() => {});
