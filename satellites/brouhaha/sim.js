/* BROUHAHA rules core. No DOM, no three.js, no clock, no Math.random.
   One World, step(w, inA, inB) sixty times a second, and w.ev, a list of events the
   page reads each tick for sound and sparks. Same seed + same inputs = same fight,
   which is what replays, ghosts and an online mode will need.

   Lengths are in body widths (about a metre). Times are in ticks, 60 to a second.
   Fighters and gear are DATA with hooks: see fighters.js and gear.js. */
import { FIGHTERS } from './fighters.js';
import { GEAR } from './gear.js';

export const BAR = 100, MAXP = 300, HALF = 4.6, CHAIN = 5;
export const T = { parry: 8, parryCd: 22, parryStun: 78, evade: 13, back: 19, backDist: 1.85,
  dashV: .17, dashMax: 22, chargeMin: 16, chargeMax: 58, down: 46, up: 16, guardBreak: 52, buffer: 9, intro: 70 };

// Spook > Beast > Trickster > Brute > Brain > Spook
export const WHEEL = ['Spook', 'Beast', 'Trickster', 'Brute', 'Brain'];
export function wheel(a, b) {
  const d = (WHEEL.indexOf(b) - WHEEL.indexOf(a) + 5) % 5;
  return d === 1 ? 1.2 : d === 4 ? .85 : 1;
}

// The persistent effects. Stun is a state, not an effect, so it is not in here.
export const FX = {
  bleed:     { bad: 1, cap: 6, dot: .11, name: 'Bleed',      tell: 'loses health' },
  burn:      { bad: 1, cap: 4, dot: .13, name: 'Burn',       tell: 'loses health, armor softens' },
  weak:      { bad: 1, cap: 2, name: 'Weak',       tell: 'hits 20% softer' },
  crack:     { bad: 1, cap: 3, name: 'Cracked',    tell: 'armor down' },
  healblock: { bad: 1, cap: 1, name: 'Heal block', tell: 'cannot heal or get back up' },
  powerlock: { bad: 1, cap: 1, name: 'Power lock', tell: 'gains no power' },
  fury:      { cap: 4, name: 'Fury',   tell: 'hits 14% harder' },
  armor:     { cap: 5, name: 'Armor',  tell: 'takes less' },
  regen:     { cap: 2, name: 'Mend',   tell: 'heals' },
  sharp:     { cap: 1, name: 'Sharp',  tell: 'crits far more often' },
  steady:    { cap: 1, name: 'Steady', tell: 'cannot be staggered' }
};

export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* su startup, ac active, rc recovery, reach, dmg (x attack), hs hitstun, push, step (lunge), pw power gained, stop hitstop */
export const BASE = {
  L: { su: 5,  ac: 3, rc: 13, reach: .85, dmg: .8,  hs: 22, push: .16, step: .5,  pw: 7,  stop: 4 },
  M: { su: 4,  ac: 4, rc: 18, reach: 1.0, dmg: 1.2, hs: 25, push: .34, step: .6,  pw: 9,  stop: 6 },
  E: { su: 7,  ac: 4, rc: 22, reach: 1.1, dmg: 1.6, hs: 30, push: 1.3, step: .7,  pw: 11, stop: 10, knock: 1 },
  H: { su: 6,  ac: 5, rc: 24, reach: 1.25, dmg: 1.9, hs: 34, push: 1.6, step: 1.0, pw: 13, stop: 13, knock: 1, breaks: 1 }
};

export function makeWorld(a, b, seed = 1) {
  const w = { t: 0, rand: rng(seed), ev: [], stop: 0, cine: null, over: null, intro: T.intro, f: [] };
  w.f = [a, b].map((s, i) => {
    const d = FIGHTERS[s.id], gear = (s.gear || []).filter(Boolean).map(id => ({ id, g: GEAR[id], gone: 0 }));
    const f = { i, id: s.id, def: d, x: i ? 1.75 : -1.75, dir: i ? -1 : 1, st: 'idle', t: 0, seq: 0, mv: null, mk: '',
      max: Math.round(d.hp * (s.hpx || 1)), hp: 0, pw: 0, atkx: s.atkx || 1, chain: 0, combo: 0, best: 0, canc: 0, done: 0,
      dur: 0, charge: 0, fx: [], buf: null, bufT: 0, parryCd: 0, dodged: 0, spd: d.spd || 1, armor: d.armor || 0, gear, loot: [], mem: {},
      stats: { dealt: 0, parry: 0, evade: 0, intercept: 0 } };
    f.hp = f.max; return f;
  });
  w.f.forEach(f => hook(w, f, 'start'));
  return w;
}
export const foe = (w, f) => w.f[1 - f.i];
export const gap = w => Math.abs(w.f[0].x - w.f[1].x) - (w.f[0].def.wide + w.f[1].def.wide) / 2;
export const emit = (w, k, f, o) => w.ev.push(Object.assign({ k, i: f ? f.i : -1 }, o));
export const stacks = (f, k) => { let n = 0; for (const e of f.fx) if (e.k === k) n++; return n; };
export const free = f => f.st === 'idle' || f.st === 'block';
const fr = (f, n) => Math.max(2, Math.round(n / f.spd));

/* hooks run on the fighter, then on every piece of gear it is holding (its own unless stolen, plus loot) */
function hook(w, f, name, x) {
  let r; const o = foe(w, f) || f;
  if (f.def.on && f.def.on[name]) r = f.def.on[name](w, f, o, x);
  for (const g of held(f)) if (g.on && g.on[name]) g.on[name](w, f, o, x);
  return r;
}
export const held = f => f.gear.filter(g => !g.gone).map(g => g.g).concat(f.loot.map(l => l.g));
export const stat = (f, k) => held(f).reduce((s, g) => s + ((g.stat && g.stat[k]) || 0), 0);

export function addFx(w, f, k, ticks, by, n = 1) {
  const F = FX[k];
  if (f.def.immune && f.def.immune.includes(k)) return emit(w, 'immune', f, { fx: k });
  if (F.bad && f.def.on && f.def.on.soak && f.def.on.soak(w, f, k)) return;
  for (let j = 0; j < n; j++) {
    const same = f.fx.filter(e => e.k === k);
    if (same.length >= F.cap) { same.sort((p, q) => p.t - q.t)[0].t = Math.max(ticks, same[0].t); continue; }
    f.fx.push({ k, t: ticks, d: F.dot ? F.dot * (by || f).def.atk * (by || f).atkx : 0 });
  }
  emit(w, 'fx', f, { fx: k });
}
export function wipe(w, f, n = 9) {            // take buffs away, newest first
  const out = [];
  for (let j = f.fx.length - 1; j >= 0 && out.length < n; j--) if (!FX[f.fx[j].k].bad) out.push(f.fx.splice(j, 1)[0]);
  if (out.length) emit(w, 'wipe', f, { n: out.length });
  return out;
}
export function heal(w, f, v) { if (stacks(f, 'healblock') || f.hp <= 0) return; f.hp = Math.min(f.max, f.hp + v); }
export function power(w, f, v) { if (v > 0 && stacks(f, 'powerlock')) return; const b = f.pw / BAR | 0;
  f.pw = Math.max(0, Math.min(MAXP, f.pw + v)); if ((f.pw / BAR | 0) > b) emit(w, 'bar', f, { n: f.pw / BAR | 0 }); }

function set(f, st, dur = 0) { f.st = st; f.t = 0; f.dur = dur; if (st !== 'atk') { f.mv = null; f.canc = 0; } }
export function stun(w, f, ticks) { if (f.st === 'ko' || f.st === 'down') return; set(f, 'stun', Math.round(ticks * (1 - stat(f, 'tough')))); f.chain = 0; }

export function armorOf(f) { return f.armor + stat(f, 'armor') + 110 * stacks(f, 'armor') - 130 * stacks(f, 'crack') - 60 * stacks(f, 'burn'); }
export function takes(a) { return a >= 0 ? 600 / (600 + a) : Math.min(1.5, 1 - a / 600); }

function hurt(w, f, v, how) {                   // every point of damage goes through here
  if (f.st === 'ko') return;
  f.hp -= v; hook(w, f, 'took', { v, how });
  if (f.hp <= 0) {
    if (!stacks(f, 'healblock') && how !== 'third' && f.def.on && f.def.on.fatal && f.def.on.fatal(w, f)) return;
    f.hp = 0; set(f, 'ko'); w.over = { win: 1 - f.i, t: w.t }; emit(w, 'ko', f);
  }
}

function land(w, a, d, m, last) {               // a's move m touches d
  const o = {}, special = !!m.cost, third = m.cost === 3;
  if (!third && d.st === 'back' && d.t <= T.evade) {
    if (!d.dodged) { d.dodged = 1; d.stats.evade++; addFx(w, d, 'sharp', 170); emit(w, 'evade', d); hook(w, d, 'evade'); }
    return 'evade';
  }
  if (d.st === 'down' || d.st === 'up' || d.st === 'ko') return 'none';
  let blocked = !third && d.st === 'block';
  if (blocked && d.t <= T.parry && !special && !m.breaks) {
    d.stats.parry++; stun(w, a, T.parryStun * (1 + stat(d, 'parry'))); a.x -= a.dir * .25;
    emit(w, 'parry', d); power(w, d, 10); w.stop = 9; hook(w, d, 'parry'); return 'parry';
  }
  if (blocked && m.breaks) { stun(w, d, T.guardBreak); emit(w, 'break', d); w.stop = 8; d.x -= d.dir * .3; return 'hit'; }
  const caught = !blocked && !third && ((d.st === 'atk' && d.t < d.mv.su) || d.st === 'dash' || d.st === 'charge');
  const crit = !blocked && w.rand() < .08 + .34 * stacks(d === a ? d : a, 'sharp') + stat(a, 'crit');
  let v = a.def.atk * a.atkx * m.dmg * wheel(a.def.kind, d.def.kind)
    * (1 + .14 * stacks(a, 'fury')) * (1 - .2 * stacks(a, 'weak')) * (1 + Math.min(a.combo, 30) * .012)
    * takes(armorOf(d)) * (crit ? 1.6 : 1) * (caught ? 1.35 : 1)
    * (blocked ? (special ? .4 : .18) * (1 - stat(d, 'block')) : 1)
    * (special ? 1 + stat(a, 'special') : 1) * (m.breaks ? 1 + a.charge * .55 + stat(a, 'heavy') : 1);
  v = Math.max(1, Math.round(v)); a.stats.dealt += v;
  power(w, a, (m.pw || 0) * (blocked ? .5 : 1)); power(w, d, special ? 5 : blocked ? 3 : 6.5);
  if (caught) { a.stats.intercept++; }
  if (!blocked) { a.combo++; a.best = Math.max(a.best, a.combo); d.combo = 0; }
  emit(w, blocked ? 'blocked' : 'hit', d, { v, crit, caught, mk: a.mk, big: !!m.knock || third, combo: a.combo });
  w.stop = Math.max(w.stop, blocked ? 3 : m.stop || 4);
  if (blocked) { d.t = 99; d.x -= d.dir * (m.push || .2) * .8; a.x -= a.dir * .05; }
  else {
    d.x -= d.dir * (m.push || .15);
    if (!stacks(d, 'steady') && d.st !== 'ko') {
      if (m.knock && last) { set(d, 'down', T.down); d.chain = 0; } else { set(d, 'hit', m.hs || 24); d.charge = 0; }
    }
    if (m.fx) for (const e of m.fx) if (w.rand() < (e.p || 1)) addFx(w, e.self ? a : d, e.k, e.t, a, e.n || 1);
    if (m.hit) m.hit(w, a, d, last);
    if (a.mk === 'E') hook(w, a, 'ender'); else if (a.mk === 'M') hook(w, a, 'medium');
  }
  hurt(w, d, v, third ? 'third' : 'hit');
  return blocked ? 'blocked' : 'hit';
}

export function moveOf(f, k) { return f.def.moves && f.def.moves[k] ? Object.assign({}, BASE[k], f.def.moves[k]) : BASE[k]; }
function attack(w, f, k) {
  const m = moveOf(f, k); set(f, 'atk'); f.seq++; f.mk = k; f.done = 0; f.canc = 0;
  f.mv = m.cost ? m : Object.assign({}, m, { su: fr(f, m.su), rc: fr(f, m.rc) });
  if (m.cost) { f.pw -= m.cost * BAR; f.chain = 0; if (m.start) m.start(w, f, foe(w, f)); }
  if (m.cost === 3) { w.cine = { i: f.i, t: 0, len: m.len, m }; foe(w, f).fxHold = 1; set(foe(w, f), 'hit', 999); }
  emit(w, m.cost ? 'special' : 'swing', f, { mk: k, n: m.cost || 0, name: m.name });
}
function normal(w, f, k) {                      // the 5th link in a chain is always the ender
  if (foe(w, f).st !== 'hit' && foe(w, f).st !== 'stun' && !f.canc) f.chain = 0;
  f.chain++; attack(w, f, f.chain >= CHAIN ? 'E' : k);
}
export const canSpecial = (f, n) => f.pw >= n * BAR;

function act(w, f, inp) {
  const o = foe(w, f), b = f.buf, chain = f.st === 'atk' && f.canc && f.t - f.canc >= 3 && f.chain < CHAIN && !f.mv.cost && !f.mv.breaks;
  const chainS = f.st === 'atk' && f.canc && f.t - f.canc >= 2 && !f.mv.cost;
  if (f.st === 'charge') {
    f.charge = Math.min(1, Math.max(0, f.t - T.chargeMin) / (T.chargeMax - T.chargeMin));
    if ((!inp.heavy && f.t >= T.chargeMin) || f.t >= T.chargeMax) { attack(w, f, 'H'); f.chain = CHAIN; }
    return;
  }
  if (b && (free(f) || chain || chainS)) {
    const go = () => { f.buf = null; if (f.st === 'block') f.parryCd = T.parryCd; };
    if (b[0] === 's') { const n = +b[1]; if (canSpecial(f, n) && (free(f) || chainS)) { go(); attack(w, f, b); return; } f.buf = null; }
    else if (b === 'back' && free(f)) { go(); f.dodged = 0; f.seq++; set(f, 'back'); emit(w, 'back', f); return; }
    else if (b === 'light' && (free(f) || chain)) { go(); normal(w, f, 'L'); return; }
    else if (b === 'medium' && (free(f) || chain)) { go();
      if (chain || gap(w) < .7) normal(w, f, 'M'); else { f.seq++; set(f, 'dash'); emit(w, 'dash', f); } return; }
  }
  if (free(f)) {
    if (inp.block) { if (f.st !== 'block') { set(f, 'block'); if (f.parryCd > 0) f.t = 99; } }
    else if (f.st === 'block') { set(f, 'idle'); f.parryCd = T.parryCd; }
    if (inp.heavy && f.st === 'idle') { f.seq++; f.charge = 0; set(f, 'charge'); emit(w, 'charge', f); }
    if (o.st !== 'ko') f.dir = o.x >= f.x ? 1 : -1;
  }
}

export function step(w, a = {}, b = {}) {
  w.t++; const F = w.f, I = [a, b];
  F.forEach((f, i) => { const p = I[i].press; if (p) { f.buf = p; f.bufT = T.buffer; } else if (f.bufT > 0 && --f.bufT === 0) f.buf = null; });
  if (w.intro > 0) { w.intro--; F.forEach(f => { f.t++; f.buf = null; }); if (!w.intro) emit(w, 'bell'); return; }
  if (w.cine) return cine(w);
  if (w.stop > 0) { w.stop--; return; }
  if (w.over) { F.forEach(f => { f.t++; if (f.st !== 'ko' && f.st !== 'win' && f.t > 40) set(f, 'win'); }); return; }

  F.forEach((f, i) => { f.t++; if (f.parryCd > 0) f.parryCd--; act(w, f, I[i]); });
  F.forEach(f => tick(w, f));
  if (w.over) return solid(w);
  // contacts are collected first, so two blows on the same tick are a clash and not a coin toss
  const g = gap(w), hits = F.map(f => touch(w, f, g));
  const plain = h => h && !h.m.cost && !h.m.breaks;
  if (plain(hits[0]) && plain(hits[1])) {
    F.forEach(f => { f.done = 1; f.x -= f.dir * .7; set(f, 'hit', 20); f.chain = 0; }); w.stop = 8; emit(w, 'clash');
  } else hits.forEach((h, i) => {
    const f = F[i]; if (!h || f.st !== 'atk' || w.over) return;
    const r = land(w, f, F[1 - i], h.m, h.last);
    if (r === 'none') return;
    f.done = Math.max(f.done, h.n + 1); if (r === 'hit' || r === 'blocked') f.canc = f.t;
    if (r === 'blocked' && f.st === 'atk' && f.chain >= CHAIN) f.mv.rc += 12;
  });
  if (!w.over) F.forEach(f => dots(w, f));
  solid(w);
}

function touch(w, f, g) {
  if (f.st !== 'atk') return null; const m = f.mv, t = f.t;
  if (m.cost) { const n = m.hits.findIndex((h, j) => j >= f.done && t >= m.su + h && t <= m.su + h + 2);
    return n >= 0 && g <= m.reach ? { m, n, last: n === m.hits.length - 1 } : null; }
  const reach = m.reach + (foe(w, f).st === 'back' ? .9 : 0);   // a dodge through a blow still counts as one
  return !f.done && t >= m.su && t < m.su + m.ac && g <= reach ? { m, n: 0, last: true } : null;
}

function tick(w, f) {                           // movement and the end of each state
  const m = f.mv, g = gap(w), o = foe(w, f);
  if (f.st === 'dash') { if (g > .55) f.x += f.dir * Math.min(T.dashV * (f.def.dash || 1), g - .5); if (g <= .6 || f.t >= T.dashMax) normal(w, f, 'M'); }
  else if (f.st === 'back') { const n = T.back - 5; if (f.t <= n) f.x -= f.dir * T.backDist * 2 * (n - f.t + .5) / (n * n); if (f.t >= T.back) set(f, 'idle'); }
  else if (f.st === 'atk') {
    const su = m.su + (m.cost ? (m.hits[0] || 0) : 0);
    if (f.t <= su && m.step) f.x += f.dir * Math.min(m.step / su, Math.max(0, g - .42));
    const end = m.cost ? m.su + m.hits[m.hits.length - 1] + m.rc : m.su + m.ac + m.rc;
    if (f.t >= end) { set(f, 'idle'); if (o.st !== 'hit') f.chain = 0; }
  }
  else if (f.st === 'hit' || f.st === 'stun') { if (f.t >= f.dur) set(f, 'idle'); }
  else if (f.st === 'down') { if (f.t >= f.dur) set(f, 'up'); }
  else if (f.st === 'up') { if (f.t >= T.up) set(f, 'idle'); }
  hook(w, f, 'tick');
  for (const e of f.gear) if (e.gone > 0) e.gone--;
  for (let j = f.loot.length - 1; j >= 0; j--) if (--f.loot[j].t <= 0) f.loot.splice(j, 1);
}
function dots(w, f) {
  for (let j = f.fx.length - 1; j >= 0; j--) if (--f.fx[j].t <= 0) f.fx.splice(j, 1);
  if (w.t % 20 || w.over) return;
  let v = 0; for (const e of f.fx) v += e.d;
  if (v) { v = Math.max(1, Math.round(v)); emit(w, 'dot', f, { v }); foe(w, f).stats.dealt += v; hurt(w, f, v, 'dot'); }
  const r = stacks(f, 'regen'); if (r) heal(w, f, f.max * .0045 * r);
}
function solid(w) {                             // walls, and two bodies never share the same floor
  const [a, b] = w.f; const lim = f => { f.x = Math.max(-HALF, Math.min(HALF, f.x)); }; lim(a); lim(b);
  const s = a.x <= b.x ? 1 : -1, need = (a.def.wide + b.def.wide) / 2 + .3, d = need - Math.abs(a.x - b.x);
  if (d > 0) { a.x -= s * d / 2; b.x += s * d / 2; lim(a); lim(b); const e = need - Math.abs(a.x - b.x);
    if (e > 0) { if (Math.abs(a.x) >= HALF) b.x += s * e; else a.x -= s * e; } }
}
/* The third special. The fight stops, nothing blocks it, dodges it or interrupts it. */
function cine(w) {
  const c = w.cine, f = w.f[c.i], o = foe(w, f), n = c.m.hits.indexOf(++c.t);
  f.t = c.t; o.t = c.t;
  if (n >= 0) { land(w, f, o, c.m, n === c.m.hits.length - 1); w.stop = 0; if (o.st !== 'ko' && n < c.m.hits.length - 1) set(o, 'hit', 999); }
  if (c.t >= c.len) { w.cine = null; if (f.st !== 'ko') set(f, 'idle'); if (o.st !== 'ko') set(o, 'down', T.down); f.chain = 0; }
}
