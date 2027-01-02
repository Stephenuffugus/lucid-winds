/* BROUHAHA rules core. No DOM, no three.js, no clock, no Math.random.
   One World, step(w, inA, inB) sixty times a second, and w.ev, a list of events the
   page reads each tick for sound and sparks. Same seed + same inputs = same fight,
   which is what replays, ghosts and an online mode will need.

   Lengths are in body widths (about a metre). Times are in ticks, 60 to a second.
   Fighters and gear are DATA with hooks: see fighters.js and gear.js. */
import { FIGHTERS, SLIPS, SLIP } from './fighters.js';
import { GEAR } from './gear.js';
import { PRESS_OF, awake, finishMove, begin, fin } from './finishes.js';

export const BAR = 100, MAXP = 300, HALF = 8, APART = 8, CHAIN = 5;
export const T = { winded: 36, shove: 1.4, parry: 8, parryCd: 22, parryStun: 78, evade: 13, back: 19, backDist: 1.85,
  dashV: .17, dashMax: 22, chargeMin: 16, chargeMax: 58, down: 46, up: 16, guardBreak: 52, buffer: 9, intro: 70,
  grav: .0115, slide: .8, splat: 46, air: 2,
  link: 22, linkBuf: 14, linkSkip: .45, linkLift: .34, linkDmg: 1 };   // slide: what is left of a shove each tick

// Spook > Beast > Trickster > Brute > Brain > Spook
export const WHEEL = ['Spook', 'Beast', 'Trickster', 'Brute', 'Brain'];
export function wheel(a, b) {
  const d = (WHEEL.indexOf(b) - WHEEL.indexOf(a) + 5) % 5;
  return d === 1 ? 1.14 : d === 4 ? .9 : 1;
}

/* What a blow gives the one who takes it, by its place in the row they have taken without a breath. A poke and a shove feed almost
   nothing. A long combo is dear: it hurts them most, and it hands them their special. So a combo is a choice. */
export const FEED = [0, 1, 3, 20, 32, 38];

// The persistent effects. Stun is a state, not an effect, so it is not in here.
export const FX = {
  bleed:     { bad: 1, cap: 6, dot: .11, name: 'Bleed',      tell: 'loses health' },
  burn:      { bad: 1, cap: 4, dot: .13, name: 'Burn',       tell: 'loses health, armor softens' },
  shock:     { bad: 1, cap: 3, dot: .1, name: 'Shock',      tell: 'loses health, power fills slower' },
  poison:    { bad: 1, cap: 4, dot: .07, name: 'Poison',     tell: 'loses health, heals half as much' },
  weak:      { bad: 1, cap: 2, name: 'Weak',       tell: 'hits 20% softer' },
  crack:     { bad: 1, cap: 3, name: 'Cracked',    tell: 'armor down' },
  healblock: { bad: 1, cap: 1, name: 'Heal block', tell: 'cannot heal or get back up' },
  powerlock: { bad: 1, cap: 1, name: 'Power lock', tell: 'gains no power' },
  stone:     { bad: 1, cap: 3, name: 'Stone', tell: 'three and they freeze solid' },
  fury:      { cap: 4, name: 'Fury',   tell: 'hits 14% harder' },
  armor:     { cap: 5, name: 'Armor',  tell: 'takes less' },
  regen:     { cap: 2, name: 'Mend',   tell: 'heals' },
  sharp:     { cap: 1, name: 'Sharp',  tell: 'crits far more often' },
  steady:    { cap: 1, name: 'Steady', tell: 'cannot be staggered' },
  brew:      { cap: 1, feed: 6, name: 'Brewing', tell: 'gains power until a heavy, a fall or a special ends it' }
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
  U: { su: 7,  ac: 4, rc: 15, reach: 1.0, dmg: .85, hs: 26, push: .14, step: .5, pw: 7, stop: 5 },            // up: a tap that spells the trick. Blocks the same as any other hit
  M: { su: 4,  ac: 4, rc: 18, reach: 1.0, dmg: 1.2, hs: 25, push: .34, step: .6,  pw: 9,  stop: 6 },
  E: { su: 7,  ac: 4, rc: 22, reach: 1.1, dmg: 1.6, hs: 30, push: 1.3, step: .7,  pw: 11, stop: 10, knock: 1 },
  H: { su: 6,  ac: 5, rc: 24, reach: 1.25, dmg: 1.9, hs: 34, push: 1.6, step: 1.0, pw: 13, stop: 13, knock: 1, breaks: 1 },
  R: { su: 7,  ac: 4, rc: 18, reach: 1.15, dmg: 1.3, hs: 30, push: .4, step: .7, pw: 10, stop: 9 }   // every trick starts from this
};

export function makeWorld(a, b, seed = 1) {
  const w = { t: 0, rand: rng(seed), ev: [], stop: 0, cine: null, snap: null, slip: null, over: null, intro: T.intro, link: null, f: [] };
  w.f = [a, b].map((s, i) => {
    const d = FIGHTERS[s.id], gear = (s.gear || []).filter(Boolean).map(id => ({ id, g: GEAR[id], gone: 0 }));
    const f = { i, id: s.id, def: d, x: i ? 1.75 : -1.75, dir: i ? -1 : 1, st: 'idle', t: 0, seq: 0, clean: 0, wasted: 0, mv: null, mk: '',
      max: Math.round(d.hp * (s.hpx || 1)), hp: 0, pw: 0, atkx: s.atkx || 1, chain: 0, combo: 0, best: 0, canc: 0, done: 0,
      dur: 0, charge: 0, fx: [], buf: null, bufT: 0, parryCd: 0, dodged: 0, spd: d.spd || 1, link: 0, armor: d.armor || 0, gear, loot: [], mem: {}, skills: s.skills || {}, own: s.own || {}, outm: 1, inm: 1,
      y: 0, vy: 0, kx: 0, hist: '', jug: 0, run: 0, stuck: 0, held: 0, soft: 1, recent: [],
      stats: { dealt: 0, parry: 0, evade: 0, intercept: 0 } };
    f.hp = f.max; if (f.skills.start) f.pw = 50; return f;
  });
  w.f.forEach(f => hook(w, f, 'start'));
  return w;
}
export const foe = (w, f) => w.f[1 - f.i];
export const gap = w => Math.abs(w.f[0].x - w.f[1].x) - (w.f[0].def.wide + w.f[1].def.wide) / 2;
export const emit = (w, k, f, o) => w.ev.push(Object.assign({ k, i: f ? f.i : -1 }, o));
export const stacks = (f, k) => { let n = 0; for (const e of f.fx) if (e.k === k) n++; return n; };
export const free = f => f.st === 'idle' || f.st === 'block';
export const reeling = f => f.st === 'hit' || f.st === 'stun' || f.st === 'air' || f.st === 'splat';
export const shove = (f, v) => { f.kx = -f.dir * v * (1 - T.slide); };   // v is how far it carries them in the end
export function launch(w, f, vy, back = .5) { if (f.st === 'ko') return; set(f, 'air'); f.vy = vy; shove(f, back); f.chain = 0; f.hist = ''; emit(w, 'launch', f); }
export function swap(w, a, d) { const x = a.x; a.x = d.x; d.x = x; a.dir *= -1; d.dir *= -1; a.kx = d.kx = 0; emit(w, 'swap', a); }
const fr = (f, n) => Math.max(2, Math.round(n / f.spd));

/* hooks run on the fighter, then on every piece of gear it is holding (its own unless stolen, plus loot) */
function hook(w, f, name, x) {
  let r; const o = foe(w, f) || f;
  if (f.def.on && f.def.on[name]) r = f.def.on[name](w, f, o, x);
  for (const g of held(f)) if (g.on && g.on[name]) g.on[name](w, f, o, x);
  return r;
}
export const held = f => f.gear.filter(g => !g.gone).map(g => g.g).concat(f.loot.map(l => l.g));
export const stat = (f, k) => held(f).reduce((s, g) => s + ((g.stat && g.stat[k]) || 0), 0) + (f.def.own || []).reduce((s, p) => s + (f.own[p.k] && p.stat && p.stat[k] || 0), 0);
const ask = (w, f, name, ...x) => f.def.on && f.def.on[name] ? f.def.on[name](w, f, ...x) : false;   // a fighter's own rule, no gear

export function addFx(w, f, k, ticks, by, n = 1) {
  const F = FX[k];
  if ((f.def.immune && f.def.immune.includes(k)) || (k === 'stone' && f.mem.head)) { if (by && by !== f) ask(w, by, 'dry', f, k); emit(w, 'immune', f, { fx: k }); if (by && by !== f) ask(w, by, 'refused', f, k); return; }
  if (F.bad && f.def.on && f.def.on.soak && f.def.on.soak(w, f, k)) return;
  if (k === 'powerlock') spill(w, f, 'lock'); if (k === 'brew' && stacks(f, 'powerlock')) return;
  for (let j = 0; j < n; j++) {
    const same = f.fx.filter(e => e.k === k);
    if (same.length >= F.cap) { same.sort((p, q) => p.t - q.t)[0].t = Math.max(ticks, same[0].t); continue; }
    f.fx.push({ k, t: ticks, d: F.dot ? F.dot * (by || f).def.atk * (by || f).atkx * (f.def.fears && f.def.fears.includes(k) ? 2 : 1) : 0 });
  }
  emit(w, 'fx', f, { fx: k });
}
export function wipe(w, f, n = 9) {            // take buffs away, newest first
  const out = [];
  for (let j = f.fx.length - 1; j >= 0 && out.length < n; j--) if (!FX[f.fx[j].k].bad) out.push(f.fx.splice(j, 1)[0]);
  if (out.length) emit(w, 'wipe', f, { n: out.length }); if (out.some(e => e.k === 'brew')) emit(w, 'spill', f, { why: 'taken' });
  return out;
}
export function heal(w, f, v) { if (stacks(f, 'healblock') || f.hp <= 0) return; f.hp = Math.min(f.max, f.hp + v * (stacks(f, 'poison') ? .5 : 1)); }
/* only counters wear out: the same one again and again opens them for less time, see snap() */
export function show(w, f, key) { f.recent.push(key); if (f.recent.length > 6) f.recent.shift(); }
export function power(w, f, v) { if (v > 0 && stacks(f, 'powerlock')) return; if (v > 0) v *= (f.skills.showman ? 1.12 : 1) * (stacks(f, 'shock') ? .6 : 1) * (f.fed || 1); const b = f.pw / BAR | 0;
  const was = f.pw; f.pw = Math.max(0, Math.min(MAXP, f.pw + v)); if ((f.pw / BAR | 0) > b) emit(w, 'bar', f, { n: f.pw / BAR | 0 }); brink(w, f, was); }
/* The two lines that matter in a bar of power, for whoever draws it: half a bar short of a third (nearing), a third in hand (reached),
   and back under either (spent, from says which). */
export const NEAR = 2.5 * BAR;
function brink(w, f, was) { const now = f.pw;
  if (was < MAXP && now >= MAXP) emit(w, 'reached', f); else if (was < NEAR && now >= NEAR) emit(w, 'nearing', f);
  else if (was >= MAXP && now < MAXP) emit(w, 'spent', f, { from: 3 }); else if (was >= NEAR && now < NEAR) emit(w, 'spent', f, { from: 2.5 }); }
/* Brewing feeds its owner over time, about a bar in six seconds. A heavy that lands, any fall, a power lock or a special of their own ends it. */
export function spill(w, f, why) { if (!stacks(f, 'brew')) return; f.fx = f.fx.filter(e => e.k !== 'brew'); emit(w, 'spill', f, { why }); }

function set(f, st, dur = 0) { f.st = st; f.t = 0; f.dur = dur; if (st !== 'atk') { f.mv = null; f.canc = 0; } }
export function stun(w, f, ticks) { if (f.st === 'ko' || f.st === 'down') return; set(f, 'stun', Math.round(ticks * (1 - stat(f, 'tough')) * (f.skills.sturdy ? .75 : 1))); f.chain = 0; }

/* THE LINK. A blow that landed opens a short window (f.link ticks, and it waits while the fight is stopped). A special pressed inside it is
   sure: from the press to its last hit the other one is held, reeling, no block, no hop, no getting up, and one who was already falling is
   caught and held up for it. w.link says whose it is. A blow they blocked opens nothing, so a special after it can be blocked like any other. */
export const linkOpen = (w, f) => f.link > 0 && !w.over && foe(w, f).st !== 'ko';
const linked = (w, f) => !!w.link && w.link.i === f.i;
function tie(w, f, n) { const d = foe(w, f); f.link = d.link = 0; f.dir = d.x >= f.x ? 1 : -1; emit(w, 'linked', f, { n });
  if (n === 3) return; w.link = { i: f.i, n, up: d.y > .02 || d.st === 'down' || d.st === 'air' || d.st === 'splat' || d.st === 'up' };
  set(d, 'hit', 999); d.kx = d.vy = d.charge = d.chain = 0; d.hist = ''; d.buf = null; }
function untie(w) { const d = w.f[1 - w.link.i]; w.link = null; if (d.st === 'hit' && d.dur === 999) set(d, 'hit', 20); }

export function armorOf(f) { return f.armor + stat(f, 'armor') + 110 * stacks(f, 'armor') - 130 * stacks(f, 'crack') - 60 * stacks(f, 'burn'); }
export function takes(a) { return a >= 0 ? 600 / (600 + a) : Math.min(1.5, 1 - a / 600); }

function hurt(w, f, v, how) {                   // every point of damage goes through here
  if (f.st === 'ko') return;
  f.hp -= v; hook(w, f, 'took', { v, how });
  if (f.hp <= 0) {
    if (!stacks(f, 'healblock') && how !== 'third' && f.def.on && f.def.on.fatal && f.def.on.fatal(w, f)) { f.saved = w.t; if (w.link) untie(w); return; }   // whoever refuses to lose drops out of a link as well
    f.hp = 0; set(f, 'ko'); w.over = { win: 1 - f.i, t: w.t }; emit(w, 'ko', f);
  }
}

function land(w, a, d, m, last) {               // a's move m touches d
  const special = !!m.cost, third = m.cost === 3 || (special && linked(w, a)), tied = third && m.cost < 3;   // a linked special is as sure as a third
  if (!third && d.st === 'back' && d.t <= T.evade + (d.skills.slip ? 4 : 0)) {
    if (!d.dodged) { d.dodged = 1; d.stats.evade++; addFx(w, d, 'sharp', 170); emit(w, 'evade', d); hook(w, d, 'evade'); }
    return 'evade';
  }
  if (d.st === 'down' || d.st === 'up' || d.st === 'ko') return 'none';
  if (!third && ask(w, d, 'dodge', a, m)) { emit(w, 'miss', d); return 'evade'; }
  let blocked = !third && d.st === 'block';
  if (blocked && d.t <= T.parry && !special && !m.breaks && !a.sly) {
    w.stop = 6; d.t = 99; d.stats.parry++; power(w, d, 8);
    if (!d.skills.counter) { shove(a, .9); a.done = 9; emit(w, 'clean', d); return 'clean'; }
    // the fight holds its breath while the counter plays: see snap()
    show(w, d, 'C'); hook(w, d, 'parry'); a.soft = d.skills.encore ? 1 : .65; set(a, 'hit', 999); a.chain = 0; a.hist = ''; a.kx = 0; set(d, 'counter');
    w.snap = { i: d.i, t: 0 }; emit(w, 'counter', d, { name: d.def.counter.name }); return 'counter';
  }
  const back = d.turned && d.st === 'hit' && !special; d.turned = 0;
  if (m.breaks) spill(w, d, 'heavy');
  if (blocked && m.breaks) { stun(w, d, T.guardBreak); emit(w, 'break', d); w.stop = 8; shove(d, .5); return 'hit'; }
  const caught = !blocked && !third && ((d.st === 'atk' && d.t < d.mv.su - (d.mv.early || 0)) || d.st === 'dash' || d.st === 'charge');
  d.run = blocked ? d.run : d.run + 1; const aloft = d.st === 'air';
  const crit = !blocked && w.rand() < .08 + .34 * stacks(d === a ? d : a, 'sharp') + stat(a, 'crit');
  let v = a.def.atk * a.atkx * m.dmg * wheel(a.def.kind, d.def.kind)
    * (1 + .14 * stacks(a, 'fury')) * (1 - .2 * stacks(a, 'weak')) * (1 + Math.min(a.combo, 30) * .012)
    * a.outm * d.inm * takes(armorOf(d)) * (crit ? 1.6 : 1) * (caught ? 1.35 : 1)
    * (blocked ? (special ? .4 : .18) * (1 - stat(d, 'block')) : 1)
    * (blocked ? 1 : d.soft * Math.max(.45, 1 - Math.max(0, d.run - 6) * .07) * (aloft ? Math.max(.5, .85 - d.jug * .12) : 1))
    * (special ? 1 + stat(a, 'special') + (a.skills.last && a.hp < a.max * .25 ? .25 : 0) : 1) * (a.mk === 'R0' && a.skills.route2 ? 1.35 : 1) * (m.breaks ? 1 + a.charge * .55 + stat(a, 'heavy') : 1) * (tied ? T.linkDmg : 1);
  v = Math.max(1, Math.round(v)); a.stats.dealt += v;
  power(w, a, (m.pw || 0) * (blocked ? .5 : 1)); power(w, d, special ? 5 : blocked ? 3 : m.breaks ? FEED[1] : FEED[Math.min(d.run, FEED.length - 1)]);
  if (caught) { a.stats.intercept++; }
  if (!blocked) { a.clean = 1; a.combo++; a.best = Math.max(a.best, a.combo); d.combo = 0; d.link = 0; }
  emit(w, blocked ? 'blocked' : 'hit', d, { v, crit, caught, mk: a.mk, big: !!m.knock || (third && !tied), combo: a.combo });
  w.stop = Math.max(w.stop, blocked ? 3 : m.stop || 4);
  if (blocked) { d.t = 99; shove(d, (m.push || .2) * .8); hook(w, a, 'guarded', { m }); hook(w, d, 'guard', { m }); }
  else {
    shove(d, m.push || .15);
    if (!stacks(d, 'steady') && d.st !== 'ko') {
      const most = T.air + (a.skills.juggle ? 1 : 0) + (m.lift ? 1 : 0);
      if ((m.knock || m.launch) && last && ask(w, d, 'rooted', a)) { set(d, 'hit', 20); d.chain = 0; d.hist = ''; }
      else if (m.launch && last && !aloft) launch(w, d, m.launch, m.push);
      else if (aloft && !m.knock && d.jug < most) { d.jug++; d.vy = Math.max(d.vy, (m.lift || .118) - d.jug * .008); d.kx *= .6; }
      else if ((m.knock && last) || aloft) { set(d, 'down', T.down); d.chain = 0; d.hist = ''; if (aloft) emit(w, 'slam', d); }
      else { set(d, 'hit', (m.hs || 24) + (caught ? 12 : 0)); d.charge = 0; d.chain = 0; d.hist = ''; if (back) { d.dur = 12; shove(d, .7); a.chain = cap(a); a.oneblow = 1; } }   // into their back after a slip: one blow, it turns them round, and that is all there is
    }
    if (m.fx) for (const e of m.fx) if (w.rand() < (e.p || 1) || (last && !a.took)) { a.took = 1; addFx(w, e.self ? a : d, e.k, e.t, a, e.n || 1); }   // a chance that has not come up by the last blow comes up then: the list promises it
    if (m.hit) m.hit(w, a, d, last);
    if (m.selfPush && last) shove(a, m.selfPush); if (m.swap && last) swap(w, a, d);
    if (a.mk === 'E' || m.fin || (m.knock && a.mk[0] === 'R')) hook(w, a, 'ender'); else if (a.mk === 'M') hook(w, a, 'medium'); else if ('LU'.includes(a.mk)) hook(w, a, 'light');
  }
  if (tied && w.link) { if (last) untie(w); else if (d.st !== 'ko') set(d, 'hit', 999); }
  hurt(w, d, v, third && !tied ? 'third' : 'hit');
  if (m.fin && !blocked && (d.st === 'down' || d.st === 'ko')) begin(w, a, d, m.fin);
  return blocked ? 'blocked' : 'hit';
}

export function moveOf(f, k) { if (k[0] === 'F') return finishMove(f.id, k[1], moveOf(f, 'E')); const m = baseMove(f, k); let r = m; for (const p of f.def.own || []) if (f.own[p.k] && p.mod && p.mod[k]) r = Object.assign({}, r, p.mod[k]); return r; }
function baseMove(f, k) { if (k[0] === 'R') return Object.assign({}, BASE.R, f.def.routes[+k[1]]); return f.def.moves && f.def.moves[k] ? Object.assign({}, BASE[k], f.def.moves[k]) : BASE[k]; }
function attack(w, f, k) {
  const m = moveOf(f, k); set(f, 'atk'); f.seq++; f.mk = k; f.done = 0; f.canc = 0; f.clean = f.wasted = f.took = 0; const sure = m.cost && linkOpen(w, f);
  const early = m.cost ? 0 : (f.def.early || {})[k === 'L' ? k + ((f.chain - 1) % 4 + 1) : m.fin ? 'E' : k] || 0;   // some blows meet the body on the way up, before the arm is out: they count that many ticks before su, and take exactly as long as before
  f.mv = m.cost ? m : Object.assign({}, m, { su: fr(f, m.su) + early, rc: fr(f, m.rc) - early, early });
  if (m.cost) { const o = foe(w, f); if (o.st !== 'ko') f.dir = o.x >= f.x ? 1 : -1; if (w.fin) w.fin = null; power(w, f, -m.cost * BAR); spill(w, f, 'spent'); f.chain = 0; if (m.start) m.start(w, f, foe(w, f)); }
  if (sure) { tie(w, f, m.cost); if (m.cost < 3) f.t = m.su * T.linkSkip | 0; }   // it starts part of the way into its wind-up, so blow and special are one move
  if (m.cost === 3) { w.cine = { i: f.i, t: 0, len: m.len, m }; foe(w, f).fxHold = 1; set(foe(w, f), 'hit', 999); }
  emit(w, m.cost ? 'special' : 'swing', f, { mk: k, n: m.cost || 0, name: m.name });
}
export const cap = f => f.def.chain || CHAIN;
/* The trick. f.hist is what has been pressed in this combo, dash included. The moment it ENDS with the fighter's own string, the trick
   comes out in place of that hit, so it works from a standing tap or off a dash. Otherwise the last hit of the chain is the knockdown. */
export const spells = (f, hist) => hist.endsWith(f.def.routes[0].seq);
function normal(w, f, k) {
  if (!reeling(foe(w, f)) && !f.canc) { f.chain = 0; f.hist = ''; }
  f.hist += k; f.chain++;
  if (!spells(f, f.hist)) return attack(w, f, f.chain >= cap(f) ? 'E' : k);
  attack(w, f, 'R0'); f.chain = cap(f); if (f.skills.route3) power(w, f, 25);
  emit(w, 'route', f, { name: f.def.routes[0].name });
}
/* THE FINISHES (finishes.js). Where the last blow of the chain would be, and only when the blow before it landed, a flick down, a swipe at them or a swipe away
   gives the chain another ending, if this fighter's card has it. A trick that ends on the same press keeps its place. */
export const lastBlow = f => f.chain === cap(f) - 1;
const ending = (w, f, b, chain) => { const k = PRESS_OF[b]; return k && chain && lastBlow(f) && f.clean && reeling(foe(w, f)) && awake(f, k) && !spells(f, f.hist + k) ? k : ''; };
export const canSpecial = (f, n) => f.pw >= n * BAR;

/* A thumb that is down has already begun a light: the body gathers for it (f.ready, in ticks), and the time spent gathering is time the blow no longer needs when the thumb lifts.
   So a light still lands five ticks after the thumb came down, never sooner, and never less than two after it lifts. A flick or a hold turns the same gather into something else. */
const chains = f => f.st === 'atk' && !!f.canc && f.t - f.canc >= 3 && f.chain < cap(f) && !f.mv.cost && !f.mv.breaks;
function gather(w, f, inp) { f.ready = inp.touch && !inp.block && (f.st === 'idle' || chains(f)) ? Math.min(30, (f.ready || 0) + 1) : 0; }
/* THE SLIP (who has one: SLIPS in fighters.js). A dash pressed in the last ticks before a plain blow lands takes them past it, to the other side. */
export const slipOf = f => SLIPS.includes(f.id) && !f.mem.head ? SLIP[f.id] : null;
export const goesUp = f => f.mk === 'U' || f.mk === 'R0' && f.def.routes[0].seq.endsWith('U');
export function slippable(w, f) { return inTime(w, f) && !caughtBy(foe(w, f)); }
const caughtBy = o => o.mv.breaks || goesUp(o);   // an up hit and a heavy: he starts across just the same, and it knocks him out of it
function inTime(w, f) { const o = foe(w, f), m = o.mv; if (o.st !== 'atk' || o.done || m.cost || o.y > .02 || f.y > .02) return false;
  const left = m.su - (m.early || 0) - o.t; return left >= 1 && left <= SLIP.win && gap(w) <= m.reach + (m.step || 0) * left / m.su; }
function slide(w, f) { const o = foe(w, f), s = slipOf(f); f.slips = f.slipT !== undefined && w.t - f.slipT < SLIP.fresh ? f.slips + 1 : 0; f.slipT = w.t; f.seq++; set(f, 'slip'); set(o, 'hit', 999);
  f.dir = o.x >= f.x ? 1 : -1; for (const q of w.f) { q.kx = q.charge = q.chain = q.link = 0; q.hist = ''; } o.buf = null; f.stats.evade++; w.slip = { i: f.i, t: 0 }; w.stop = SLIP.stop; emit(w, 'slip', f, { name: s.name, n: f.slips }); }
function pass(w) { const c = w.slip, f = w.f[c.i], o = foe(w, f), s = SLIP[f.id]; f.t = o.t = ++c.t; if (c.t === s.at) swap(w, f, o);
  if (c.t >= s.len) { w.slip = null; set(f, 'idle'); set(o, 'hit', Math.max(6, Math.round(SLIP.open * SLIP.wear ** f.slips))); o.turned = 1; emit(w, 'slipped', f, { name: s.name }); } solid(w); }
const KEYOF = { light: 'L', up: 'U' };
function act(w, f, inp) {
  const o = foe(w, f); let b = f.buf; const chain = (f.st === 'atk' && f.canc && f.t - f.canc >= 3 && f.chain < cap(f) && !f.mv.cost && !f.mv.breaks)
    || (f.st === 'idle' && f.hist && f.chain < cap(f) && reeling(o));
  if (b === 'medium' && f.st === 'back' && f.skills.soles && f.t >= 8) { f.buf = null; f.seq++; f.kx = 0; set(f, 'dash'); emit(w, 'dash', f); return; }
  // a blow of yours has landed and you hold: the heavy comes out at once as a shove, for as long as they still reel from it, whether your own blow is over or not. It knocks them down, and it feeds them next to nothing
  const late = f.clean && f.hist && f.chain > 0 && f.chain < cap(f) && (f.st === 'idle' || f.st === 'charge' && f.t < T.chargeMin);
  if (inp.heavy && reeling(o) && o.st !== 'splat' && !(b && !late) && (chain && f.st === 'atk' || late)) { f.buf = null; f.charge = 0; emit(w, 'shove', f); attack(w, f, 'H'); f.mv.dmg *= T.shove; f.chain = cap(f); return; }
  const chainS = f.st === 'atk' && f.canc && f.t - f.canc >= 2 && !f.mv.cost;
  if (f.st === 'charge') {
    f.charge = Math.min(1, Math.max(0, f.t - T.chargeMin) / (T.chargeMax - T.chargeMin));
    if ((!inp.heavy && f.t >= T.chargeMin) || f.t >= T.chargeMax) { attack(w, f, 'H'); f.chain = cap(f); }
    return;
  }
  if (b && (free(f) || chain || chainS)) {
    let end = ''; if (b === 'down' && !ending(w, f, b, chain)) b = 'light';   // a flick down anywhere else, or before it is earned, is a tap: no press is ever dead
    const go = () => { f.buf = null; if (f.st === 'block') f.parryCd = T.parryCd; };
    if (b[0] === 's') { const n = +b[1]; if (canSpecial(f, n) && (free(f) || chainS)) { go(); attack(w, f, b); return; } f.buf = null; }
    else if (end = ending(w, f, b, chain)) { go(); f.hist += end; f.chain = cap(f); attack(w, f, 'F' + end); emit(w, 'finish', f, { name: f.mv.name, n: end }); return; }
    else if (b === 'back' && free(f)) { go(); f.dodged = f.link = 0; f.seq++; set(f, 'back'); emit(w, 'back', f); return; }
    else if (KEYOF[b] && (free(f) || chain)) { const had = b === 'light' ? f.ready || 0 : 0; go(); normal(w, f, KEYOF[b]); if (had && !f.mv.knock) f.t = Math.max(0, Math.min(had, f.mv.su - 2)); return; }
    else if (b === 'medium' && (free(f) || chain)) { go(); if (free(f) && slipOf(f) && inTime(w, f)) { if (!caughtBy(o)) return slide(w, f); f.seq++; set(f, 'dash'); f.fooled = o.mv.su - o.t + 2; emit(w, 'dash', f); emit(w, 'fooled', f); return; }
      if (chain || gap(w) < .7) normal(w, f, 'M'); else { f.seq++; set(f, 'dash'); emit(w, 'dash', f); } return; }
  }
  if (free(f)) {
    if (inp.block) { if (f.st !== 'block') { set(f, 'block'); if (f.parryCd > 0 || f.held > 9 || inp.dull) f.t = 99; } }
    else if (f.st === 'block') { set(f, 'idle'); f.parryCd = T.parryCd; }
    if (inp.heavy && f.st === 'idle') { f.seq++; f.charge = 0; set(f, 'charge'); emit(w, 'charge', f); }
    if (o.st !== 'ko') f.dir = o.x >= f.x ? 1 : -1;
  }
}

/* A thumb's presses. They stand in line, as many as the combo still has room for, so a whole combo can be tapped faster than it plays and nothing is lost:
   tap, tap, tap, flick up is four presses in order, however quick the thumb. The first in line waits `keep` ticks at most, and only for a blow, a dash or a slip of your own.
   A hop back or a block throws the line away: you want to be safe now. So does being hit. After a blow they blocked only one press stays, so a string into a guard is a choice. */
const room = f => f.hist && f.chain < cap(f) ? Math.max(2, cap(f) - f.chain) : 2;
function ask2(w, f, inp) {
  const p = inp.press, L = f.line || (f.line = []), own = f.st === 'back' || f.st === 'dash' || f.st === 'slip' || f.st === 'atk' && f.chain < cap(f) || f.st === 'idle' && L.length && reeling(foe(w, f)), sure = f.buf && f.buf[0] === 's' && canSpecial(f, +f.buf[1]);
  if (!inp.still && f.bufT > 0 && --f.bufT === 0) f.buf = null; if (inp.block && !f.blk || reeling(f) || f.st === 'down' || f.st === 'ko') { L.length = 0; if (f.buf && f.buf[0] !== 's' && inp.block) f.buf = null; } f.blk = inp.block;
  const life = own ? inp.keep : T.buffer, last = k => awake(f, k) && f.chain + L.length + (f.buf ? 1 : 0) === cap(f) - 1;   // a swipe away is an ending only as the last press of a combo
  if (p) { if (p[0] === 's') { f.buf = p; f.bufT = f.st === 'atk' ? Math.max(T.linkBuf, T.buffer) : T.buffer; L.length = 0; }
    else if (sure) { /* nothing wipes out a special already asked for */ } else if (p === 'back' && !last('B')) { L.length = 0; f.buf = p; f.bufT = life; }
    else if (!f.buf) { f.buf = p; f.bufT = life; } else if (L.length < room(f) - 1) L.push(p); else if (p !== 'light' && L.length) L[L.length - 1] = p; else if (p !== 'light') { f.buf = p; f.bufT = life; } }
  if (f.st === 'atk' && f.canc && !f.clean && L.length > 1) L.length = 1;
  if (!f.buf && L.length) { f.buf = L.shift(); f.bufT = life; }
}
export function step(w, a = {}, b = {}) {
  w.t++; const F = w.f, I = [a, b];
  F.forEach((f, i) => { if (I[i].keep) return ask2(w, f, I[i]); const p = I[i].press; if (p && (p[0] === 's' || !f.buf || f.buf[0] !== 's' || !canSpecial(f, +f.buf[1]))) { f.buf = p; f.bufT = p[0] === 's' && f.st === 'atk' ? T.linkBuf : T.buffer; } else if (f.bufT > 0 && !w.stop && --f.bufT === 0) f.buf = null; });   // a press waits while the fight is stopped, and no stray tap wipes out a special already asked for
  if (w.intro > 0) { w.intro--; F.forEach(f => { f.t++; f.buf = null; f.line = []; }); if (!w.intro) emit(w, 'bell'); return; }
  if (w.cine) return cine(w);
  if (w.snap && !w.stop) return snap(w);
  if (w.slip && !w.stop) return pass(w);
  if (w.stop > 0) { w.stop--; return; }
  if (w.over) { F.forEach(f => { f.t++; if (f.st !== 'ko' && f.st !== 'win' && f.t > 40) set(f, 'win'); }); if (w.fin) { fin(w); solid(w); } return; }

  F.forEach((f, i) => { f.t++; f.held = I[i].block ? f.held + 1 : 0; if (f.parryCd > 0) f.parryCd--; if (f.link > 0) f.link--; act(w, f, I[i]); gather(w, f, I[i]); });
  F.forEach(f => tick(w, f)); if (w.link && !(F[w.link.i].st === 'atk' && F[w.link.i].mv.cost)) untie(w); if (w.fin) fin(w);
  if (w.over) return solid(w);
  // contacts are collected first, so two blows on the same tick are a clash and not a coin toss
  const g = gap(w), hits = F.map(f => touch(w, f, g));
  const plain = h => h && !h.m.cost && !h.m.breaks;
  if (plain(hits[0]) && plain(hits[1])) {
    F.forEach(f => { f.done = 1; f.link = 0; f.x -= f.dir * .7; set(f, 'hit', 20); f.chain = 0; }); w.stop = 8; emit(w, 'clash');
  } else hits.forEach((h, i) => {
    const f = F[i]; if (!h || f.st !== 'atk' || w.over) return;
    const r = land(w, f, F[1 - i], h.m, h.last);
    if (!h.m.cost && r !== 'none') f.link = r === 'hit' && F[1 - i].st !== 'ko' && F[1 - i].saved !== w.t && !f.oneblow ? T.link : 0; f.oneblow = 0;
    if (r === 'none') return; if (r === 'counter') return;
    f.done = Math.max(f.done, h.n + 1); if (r === 'hit' || r === 'blocked') f.canc = f.t;
    if (r === 'blocked' && f.st === 'atk' && f.chain >= cap(f)) f.mv.rc += 12;
  });
  if (!w.over) F.forEach(f => dots(w, f));
  solid(w);
}

function touch(w, f, g) {
  if (f.st !== 'atk') return null; const m = f.mv, t = f.t;
  if (m.cost) { const n = m.hits.findIndex((h, j) => j >= f.done && t >= m.su + h && t <= m.su + h + 2);
    return n >= 0 && (g <= m.reach || linked(w, f)) ? { m, n, last: n === m.hits.length - 1 } : null; }
  const o = foe(w, f).st, reach = m.reach + (o === 'back' ? .9 : o === 'dash' ? .35 : 0);   // a dodge through a blow still counts as one, and a jab reaches a charging fighter first
  const from = m.su - (m.early || 0); return !f.done && t >= from && t < from + m.ac && g <= reach ? { m, n: 0, last: true } : null;
}

function tick(w, f) {                           // movement and the end of each state
  const m = f.mv, g = gap(w), o = foe(w, f);
  if (f.kx) { f.x += f.kx; f.kx *= T.slide; if (Math.abs(f.kx) < .002) f.kx = 0;
    if (Math.abs(f.x) >= HALF && Math.abs(f.kx) > .045 && !f.stuck && (f.st === 'air' || (f.st === 'down' && f.t < 24))) {   // into the boards
      f.stuck = 1; f.kx = 0; f.vy = 0; f.y = Math.max(f.y * .6, .35); set(f, 'splat', T.splat + (o.skills.wall ? 14 : 0)); emit(w, 'splat', f); } }
  if (f.st === 'splat') { f.y = Math.max(0, f.y - .012); if (f.t >= f.dur) set(f, 'down', T.down - 14); }
  else if (f.st === 'air') { f.y += f.vy; f.vy -= T.grav; if (f.y <= 0 && f.vy < 0) { f.y = f.vy = 0; set(f, 'down', T.down); emit(w, 'thud', f); } }
  else if (w.link && w.link.i !== f.i) { f.vy = 0; f.y += ((w.link.up ? T.linkLift : 0) - f.y) * .3; }   // held up for it
  else if (f.y > 0) { f.vy -= T.grav; f.y = Math.max(0, f.y + f.vy); if (!f.y) f.vy = 0; }
  if (free(f) || f.st === 'up') { f.run = f.jug = f.stuck = 0; f.soft = 1; }
  if (f.blur > 0) f.blur--;
  if (f.turned && f.st !== 'hit') f.turned = 0;
  if (f.fooled > 0 && --f.fooled && f.st === 'dash') { if (g > .55) f.x += f.dir * Math.min(.1, g - .5); }
  else if (f.st === 'dash') { if (g > .55) f.x += f.dir * Math.min(T.dashV * (f.def.dash || 1), g - .5); if (g <= .6 || f.t >= T.dashMax) normal(w, f, 'M'); }
  else if (f.st === 'back') { const n = T.back - 5; if (f.t <= n) f.x -= f.dir * T.backDist * 2 * (n - f.t + .5) / (n * n); if (f.t >= T.back) set(f, 'idle'); }
  else if (f.st === 'atk') {
    const su = m.su + (m.cost ? (m.hits[0] || 0) : -(m.early || 0));
    if (o.st === 'air' && !m.cost && !f.def.staked && f.t <= su + 3) { f.y += (Math.max(0, o.y * .8 - .1) - f.y) * .3; f.vy = 0; }   // leap up to meet a juggle. Looks only, reach ignores height
    if (linked(w, f)) { const near = m.step ? .5 : Math.min(m.reach * .8, 3); if (f.t <= su && g > near) f.x += f.dir * (g - near) / (su - f.t + 1); else if (f.t > su && g > m.reach * .9) f.x += f.dir * Math.min(.22, g - m.reach * .9); }
    else if (f.t <= su && m.step) f.x += f.dir * Math.min(m.step / su, Math.max(0, g - .42));
    else if (m.drive && f.done && f.t <= m.su + m.hits[m.hits.length - 1]) f.x += f.dir * Math.min(m.drive, Math.max(0, g - .42));   // he keeps walking through them, so the last blow is there to land
    const end = m.cost ? m.su + m.hits[m.hits.length - 1] + m.rc : m.su + m.ac + m.rc;
    // a smaller special that only met a guard or thin air leaves them puffing: longer to recover, and softer until they have. Your opening
    if (m.cost && m.cost < 3 && !m.after && !f.clean && !f.wasted && f.t > m.su + m.hits[m.hits.length - 1] + 2) { f.wasted = 1; f.soft = 1.3; f.mv = Object.assign({}, m, { rc: m.rc + T.winded }); emit(w, 'wasted', f, { n: m.cost }); return; }
    if (f.t >= end) { const go = m.after; set(f, 'idle'); if (!reeling(o)) { f.chain = 0; f.hist = ''; } if (go === 'dash') { f.seq++; f.chain = 0; f.hist = ''; set(f, 'dash'); emit(w, 'dash', f); } }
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
  if (f.st === 'down' || f.st === 'air' || f.st === 'splat') spill(w, f, 'fall');
  if (w.t % 20 || w.over) return;
  let v = 0; for (const e of f.fx) v += e.d;
  if (v) { v = Math.max(1, Math.round(v)); emit(w, 'dot', f, { v }); foe(w, f).stats.dealt += v; hurt(w, f, v, 'dot'); }
  const r = stacks(f, 'regen'); if (r) heal(w, f, f.max * .0045 * r);
  if (stacks(f, 'brew')) power(w, f, FX.brew.feed);
}
function solid(w) {                             // walls, two bodies never share the same floor, and nobody backs out of the picture
  const [a, b] = w.f; const lim = f => { f.x = Math.max(-HALF, Math.min(HALF, f.x)); }; lim(a); lim(b);
  const over = Math.abs(a.x - b.x) - APART; if (over > 0) { const q = a.x < b.x ? 1 : -1, ma = Math.max(0, q * (a.was - a.x)) || 0, mb = Math.max(0, q * (b.x - b.was)) || 0, k = ma + mb > 0 ? ma / (ma + mb) : .5; a.x += q * over * k; b.x -= q * over * (1 - k); }
  const s = a.x <= b.x ? 1 : -1, need = (a.def.wide + b.def.wide) / 2 + .3, d = need - Math.abs(a.x - b.x);
  if (d > 0) { a.x -= s * d / 2; b.x += s * d / 2; lim(a); lim(b); const e = need - Math.abs(a.x - b.x);
    if (e > 0) { if (Math.abs(a.x) >= HALF) b.x += s * e; else a.x -= s * e; } }
  a.was = a.x; b.was = b.x;
}
/* A counter. Both fighters hold still, the counter lands on its beat, then the opening is yours. */
function snap(w) {
  const c = w.snap, f = w.f[c.i], a = foe(w, f), k = f.def.counter; f.t = a.t = ++c.t;
  if (c.t === k.at) { const n = f.recent.filter(x => x === 'C').length - 1; k.run(w, f, a, Math.pow(.72, Math.max(0, n - 1))); emit(w, 'counterhit', f); }
  if (c.t > k.at && a.st === 'air') tick(w, a);
  if (c.t >= k.len) { w.snap = null; if (f.st !== 'ko') set(f, 'idle'); f.chain = 0; f.hist = ''; if (a.st === 'hit' && a.dur === 999) set(a, 'stun', 40); else if (a.st === 'stun' || a.st === 'hit') a.t = 0; }
  solid(w);
}
/* damage from outside a normal hit, such as a counter */
export function strike(w, a, d, x) { const v = Math.max(1, Math.round(a.def.atk * a.atkx * x * wheel(a.def.kind, d.def.kind) * takes(armorOf(d)))); a.stats.dealt += v; a.combo++; a.best = Math.max(a.best, a.combo); d.combo = 0; emit(w, 'hit', d, { v, mk: 'C', big: 1, combo: a.combo }); hurt(w, d, v, 'hit'); }

/* a small sting that does not stagger: loose heads, thrown trash */
export function nip(w, a, d, x) { if (d.st === 'ko') return; const v = Math.max(1, Math.round(a.def.atk * a.atkx * x * takes(armorOf(d)))); a.stats.dealt += v; emit(w, 'nip', d, { v }); hurt(w, d, v, 'nip'); }

/* The third special. The fight stops, nothing blocks it, dodges it or interrupts it. */
function cine(w) {
  const c = w.cine, f = w.f[c.i], o = foe(w, f), n = c.m.hits.indexOf(++c.t);
  f.t = c.t; o.t = c.t;
  if (n >= 0) { land(w, f, o, c.m, n === c.m.hits.length - 1); w.stop = 0; if (o.st !== 'ko' && n < c.m.hits.length - 1) set(o, 'hit', 999); }
  if (c.t >= c.len) { w.cine = null; f.link = o.link = 0; if (f.st !== 'ko') set(f, 'idle'); if (o.st !== 'ko') set(o, 'down', T.down); f.chain = 0; }
}
