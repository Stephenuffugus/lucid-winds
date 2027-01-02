/* The second wave. Same shape as fighters.js: one rule, three combos, a counter, three specials, four skills of its own.
   Every rule is made of the same few hooks: dodge(a, m) returns true to not be hit, rooted returns true to refuse a
   knockdown, guard runs when you block, guarded runs when they block you. */
import { monster } from './monster.js';
import { mummy } from './mummy.js';
import { monkey } from './monkey.js';
import { wolf } from './wolf.js';
import { alien } from './alien.js';
import { humpty } from './humpty.js';
import { minotaur } from './minotaur.js';
import { piper } from './piper.js';
import { cyclops } from './cyclops.js';
import { kraken } from './kraken.js';
import { rumpel } from './rumpel.js';
import { phoenix } from './phoenix.js';
import { robin } from './robin.js';
import { baba } from './baba.js';
import { bunyan } from './bunyan.js';
import { gingerbread } from './gingerbread.js';
import { ghost } from './ghost.js';
import { mothman } from './mothman.js';
import { henry } from './henry.js';
import { addFx, wipe, heal, power, stun, emit, stacks, foe, launch, swap, shove, strike, nip, BAR } from './sim.js';
export const both = (w, f, o, v) => { const p = Math.min(o.pw, v); power(w, o, -p); power(w, f, p); };

/* Dracula. f.mem.youth is his age, 0 a starved old man, 1 a well fed one. The body reads it, so the player can too.
   Bleed on the rival feeds him, a fight only holds so much, Burn puts the years back, and a fall lets go of the Bleed. */
const FULL = .26;
const DRY = .24;
const thirst = (w, f) => { const o = foe(w, f), m = f.mem, cap = FULL * (f.own.d ? 1.5 : 1);
  if (f.st !== 'down' && f.st !== 'ko') m.fell = 0; else if (!m.fell) { m.fell = 1; if (stacks(o, 'bleed')) { o.fx = o.fx.filter(e => e.k !== 'bleed'); emit(w, 'letgo', o); } }
  if (w.t % 20 === 0 && !w.over) { const n = Math.min(4, stacks(o, 'bleed')), b = stacks(f, 'burn');
    if (b) m.youth -= .03 * b;
    else if (n && f.hp > 0) { m.youth += .022 * n; if (m.fed < cap) { const was = f.hp; heal(w, f, f.max * Math.min(.0024 * n, cap - m.fed)); m.fed += .0024 * n; emit(w, 'sip', f, { n, v: Math.round(f.hp - was), first: w.t - m.last > 90 ? 1 : 0 }); if (m.fed >= cap && !m.full) { m.full = 1; emit(w, 'full', f); } } m.last = w.t; }
    else m.youth -= f.own.a ? .005 : .01;
    m.youth = Math.max(0, Math.min(1, m.youth)); }
  const y = m.youth, up = y >= .7 ? 2 : y >= .38 ? 1 : 0; if (up > m.age) emit(w, 'younger', f, { n: up - m.age }); m.age = up > m.age ? up : Math.min(m.age, y < .3 ? 0 : y < .6 ? 1 : 2);   // the moment it shows, once each way
  f.outm = .92 + .2 * m.youth; };

export const CAST = {
  monster,
  mummy,
  monkey,
  wolf,
  alien,
  minotaur,
  phoenix,
  robin,
  baba,
  bunyan,
  gingerbread,
  ghost,
  mothman,
  dracula: { name: 'Dracula', kind: 'Spook', rig: 'count', hp: 1185, atk: 18.82, armor: 10, wide: .8, spd: .96, color: '#1f3fa8',
    rule: 'Older than he looks', ruleLine: 'He heals while you bleed, and hits harder the younger he looks. Block the up, put him on the floor, or Burn him old.',
    on: {
      start: (w, f) => { f.mem.youth = .08; f.mem.fed = f.mem.full = 0; f.mem.last = -999; f.mem.fell = f.mem.age = 0; },
      dry: (w, f, o, k) => { if (k !== 'bleed' || w.over || stacks(f, 'burn')) return; f.mem.youth = Math.min(1, f.mem.youth + DRY); emit(w, 'sip', f, { n: 2, v: 0, first: 0, dry: 1 }); },   // nobody in there to bleed: the bite takes years off him, but it heals nothing
      tick: thirst },
    counter: { name: 'Thin Air', line: 'They hit mist. He is behind them, seeing to a cuff.', len: 56, at: 32, run: (w, f, a, s) => { swap(w, f, a); strike(w, f, a, .7 * s); if (a.st === 'ko') return; a.st = 'hit'; a.t = 0; a.dur = 40 * s | 0; shove(a, .8); addFx(w, a, 'bleed', 360, f, f.own.c ? 2 : 1); } },
    own: [
      { k: 'a', name: 'Candlelight', cost: 1, line: 'He grows old half as fast.' },
      { k: 'b', name: 'Long Nails', cost: 2, line: 'Do Not Get Up puts on three Bleeds.', mod: { s1: { fx: [{ k: 'bleed', t: 360, n: 3 }] } } },
      { k: 'c', name: 'The Other Cuff', cost: 2, line: 'Thin Air puts on a second Bleed.' },
      { k: 'd', name: 'Seconds', cost: 3, line: 'He can drink half as much again before he is full.' }],
    moves: {
      M: { reach: 1.05 },
      s1: { cost: 1, name: 'Do Not Get Up', su: 30, hits: [0], rc: 26, reach: 1.7, step: 3.4, dmg: 3.5, push: .5, stop: 11, hs: 36, fx: [{ k: 'bleed', t: 360 }] },
      s2: { cost: 2, name: 'One Is Late', thrown: 1, su: 20, hits: [0, 6, 12, 18, 24, 46], rc: 24, reach: 4, dmg: 1.35, push: .12, stop: 3, hs: 30, knock: 1, fx: [{ k: 'bleed', t: 300, p: .3 }] },
      s3: { cost: 3, name: 'An Early Night', len: 186, hits: [84, 142], dmg: 6.4, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480 }], hit: (w, a, d, last) => { if (last) a.mem.youth = 1; } } } },

  pigeons: { name: 'The Pigeons', kind: 'Brain', rig: 'flock', hp: 695, atk: 12.17, armor: 0, wide: .8, spd: 1.06, dash: 1.1, color: '#7c8fa6',
    rule: 'They learn', ruleLine: 'Keep using a move and they learn it, then dodge it when it counts. Mix it up or swing at nothing.',
    on: {
      start: (w, f) => { f.mem.know = {}; },
      dodge: (w, f, a, m) => { const K = f.mem.know, k = a.mk, need = k === 'L' ? 8 : k === 'U' ? 4 : 2; if (a.done && m.cost) return false;
        K[k] = (K[k] || 0) + 1; if (K[k] <= need) return false; K[k] = f.own.a ? need - 1 : 0; if (f.own.d) power(w, f, 25); emit(w, 'learned', f); return true; } },
    counter: { name: 'Plot Twist', line: 'There is nobody there. Then there are forty of them, behind you, with your power.', len: 46, at: 26, run: (w, f, a, s) => { swap(w, f, a); both(w, f, a, (f.own.c ? 70 : 40) * s); addFx(w, f, 'sharp', 240); a.st = 'hit'; a.dur = 40 * s | 0; a.t = 0; } },
    own: [
      { k: 'a', name: 'Long Memory', cost: 1, line: 'After they dodge a move they only need to see it once more.' },
      { k: 'b', name: 'Big Lunch', cost: 2, line: 'Droppings falls twice as many times.', mod: { s1: { hits: [0, 6, 12, 18, 24, 30, 36, 42], dmg: .82 } } },
      { k: 'c', name: 'Pickpockets', cost: 2, line: 'Plot Twist takes nearly a whole bar.' },
      { k: 'd', name: 'All To Plan', cost: 3, line: 'Every move they see coming gives a quarter bar.' }],
    moves: {
      s1: { cost: 1, name: 'Droppings', su: 18, hits: [0, 9, 18, 27], rc: 20, reach: 6, dmg: 1.15, push: .08, stop: 3, hs: 26, fx: [{ k: 'weak', t: 300, p: .4 }] },
      s2: { cost: 2, name: 'Statue Treatment', su: 16, hits: [0, 5, 10, 15, 20, 25, 30, 40], rc: 20, reach: 2.4, step: 2.2, dmg: .95, push: .1, stop: 2, hs: 26, knock: 1, fx: [{ k: 'bleed', t: 260, p: .3 }] },
      s3: { cost: 3, name: 'The Plan', len: 170, hits: [104, 130], dmg: 6.8, knock: 1, stop: 0, fx: [{ k: 'powerlock', t: 480 }] } } },

  medusa: { name: 'Medusa', kind: 'Brain', rig: 'gorgon', hp: 1160, atk: 18.14, armor: 20, wide: .9, spd: 1, color: '#3f9a6b',
    rule: 'Don\'t look', ruleLine: 'Every hit you block turns you a little to Stone. Three and you freeze. Hop back to shake one off.',
    on: {
      guarded: (w, f, o) => { petrify(w, f, o, 1); },
      tick: (w, f) => { const o = foe(w, f); if (o.st === 'back' && o.t === 1) { const i = o.fx.findIndex(e => e.k === 'stone'); if (i >= 0) o.fx.splice(i, 1); } } },
    counter: { name: 'Hand Mirror', line: 'She holds up a mirror. They see themselves, crack, and the next hit shatters.', len: 48, at: 30, run: (w, f, a, s) => { stun(w, a, 66 * s); a.soft = 1.7; if (f.own.c) petrify(w, f, a, 1); } },
    own: [
      { k: 'a', name: 'Cold Shoulder', cost: 1, line: 'Stone takes twice as long to wear off.' },
      { k: 'b', name: 'Both Eyes', cost: 2, line: 'Side Eye adds two Stone.', mod: { s1: { dmg: 3.4 } } },
      { k: 'c', name: 'Bad Angle', cost: 2, line: 'Hand Mirror adds a Stone as well.' },
      { k: 'd', name: 'Collector', cost: 3, line: 'Anyone who freezes also cracks twice.' }],
    moves: {
      M: { reach: 1.1 },
      s1: { cost: 1, name: 'Side Eye', thrown: 1, su: 18, hits: [0], rc: 24, reach: 3.6, dmg: 3.4, push: .2, stop: 9, hs: 34, hit: (w, a, d) => petrify(w, a, d, a.own.b ? 2 : 1) },
      s2: { cost: 2, name: 'Bad Hair Day', thrown: 1, su: 18, hits: [0, 6, 12, 18, 24, 34], rc: 22, reach: 2.6, step: 1.2, dmg: 1.2, push: .08, stop: 3, hs: 26, knock: 1, fx: [{ k: 'bleed', t: 330, p: .5 }] },
      s3: { cost: 3, name: 'Garden Statue', len: 166, hits: [70, 128], dmg: 6.4, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }] } } },

  grandma: { name: 'Grandma', kind: 'Brain', rig: 'granny', hp: 1245, atk: 17.9, armor: 10, wide: .8, spd: .95, dash: .95, color: '#c96f9b',
    rule: 'Guilt', ruleLine: 'Hitting her fills the guilt meter. When it is full she takes a whole bar of your power and you feel Weak about it.',
    on: {
      start: (w, f) => { f.mem.guilt = 0; },
      took: (w, f, o, x) => { if (x.how === 'dot' || x.how === 'nip') return; f.mem.guilt += f.own.a ? 11 : 8; if (f.mem.guilt >= 100) { f.mem.guilt = 0; both(w, f, o, BAR); addFx(w, o, 'weak', 420, f, f.own.d ? 2 : 1); if (f.own.d) heal(w, f, f.max * .06); emit(w, 'guilt', f); } },
      tick: (w, f) => { if (f.mem.guilt > 0) f.mem.guilt -= .035; } },
    counter: { name: 'Cheek Pinch', line: 'Look at you, so big. She walks you across the ring by the face.', len: 54, at: 34, run: (w, f, a, s) => { swap(w, f, a); strike(w, f, a, .8 * s); if (a.st === 'ko') return; a.st = 'hit'; a.dur = 48 * s | 0; a.t = 0; shove(a, 2.2 * s); if (f.mem.guilt !== undefined) f.mem.guilt += f.own.c ? 35 : 12; } },
    own: [
      { k: 'a', name: 'After All I\'ve Done', cost: 1, line: 'Guilt builds much faster.' },
      { k: 'b', name: 'Handful', cost: 2, line: 'Hard Candy throws five, and they really are hard.', mod: { s1: { hits: [0, 7, 14, 21, 28], dmg: 1.15 } } },
      { k: 'c', name: 'You Never Call', cost: 2, line: 'Cheek Pinch adds a third of a guilt meter.' },
      { k: 'd', name: 'Not Angry', cost: 3, line: 'Just disappointed. Guilt weakens twice over and she feels better for it.' }],
    moves: {
      s1: { cost: 1, name: 'Hard Candy', su: 18, hits: [0, 9, 18], rc: 20, reach: 4.4, dmg: 1.5, push: .2, stop: 4, hs: 28, hit: (w, a) => heal(w, a, a.max * .006) },
      s2: { cost: 2, name: 'Knitting', su: 22, hits: [0, 10, 20, 34], rc: 22, reach: 3.4, dmg: 1.7, push: -.25, stop: 5, hs: 32, fx: [{ k: 'powerlock', t: 300 }], hit: (w, a, d, last) => { if (last) stun(w, d, 70); } },
      s3: { cost: 3, name: 'Sunday Dinner', len: 176, hits: [74, 92, 134], dmg: 4.5, knock: 1, stop: 0, fx: [{ k: 'weak', t: 480, n: 2 }], hit: (w, a) => heal(w, a, a.max * .025) } } },

  horseman: { name: 'Headless Horseman', kind: 'Spook', rig: 'rider', hp: 940, atk: 15.7, armor: 20, wide: .8, spd: .98, color: '#e0782a',
    rule: 'Loses his head', ruleLine: 'His ender throws it. On the floor it bites your ankles, he hits harder, and he cannot see what is coming. Fight away from it.',
    on: {
      start: (w, f) => { f.mem.head = null; f.mem.bite = 0; },
      ender: (w, f, o) => { if (!f.mem.head && !(f.mv && f.mv.fin === 'B')) { /* the head he hands over comes back when he whistles */ f.mem.head = { x: Math.max(-4.3, Math.min(4.3, o.x + f.dir * .7)), t: 0 }; f.mem.bite = 60; emit(w, 'behead', f); } },
      tick: (w, f) => { const h = f.mem.head, o = foe(w, f); f.outm = h ? 1.15 : 1; f.inm = h && !f.own.a ? 1.12 : 1; if (!h || w.over) return; h.t++;
        if (--f.mem.bite <= 0 && Math.abs(o.x - h.x) < 1 && o.st !== 'down' && o.st !== 'up' && o.y < .5) { f.mem.bite = f.own.d ? 48 : 80; nip(w, f, o, .42); }
        if (h.t > 90 && Math.abs(f.x - h.x) < .8 && (f.st === 'idle' || f.st === 'dash' || f.st === 'back')) { f.mem.head = null; addFx(w, f, 'brew', 360); emit(w, 'rehead', f); } } },
    counter: { name: 'Nobody Home', line: 'They swing for the head. There is no head. They keep going.', len: 44, at: 26, run: (w, f, a, s) => { swap(w, f, a); a.st = 'down'; a.t = 0; a.dur = 34; shove(a, -1.2); addFx(w, f, 'sharp', 240); if (f.own.c) strike(w, f, a, 1.1 * s); else power(w, f, 25 * s); } },
    own: [
      { k: 'a', name: 'Knows The Way', cost: 1, line: 'Being headless no longer makes him easier to hurt.' },
      { k: 'b', name: 'Seeds', cost: 2, line: 'Pumpkin Toss leaves three times the Burn.', mod: { s1: { fx: [{ k: 'burn', t: 330, n: 3 }] } } },
      { k: 'c', name: 'Parting Kick', cost: 2, line: 'Nobody Home sends them off with a boot.' },
      { k: 'd', name: 'Gnasher', cost: 3, line: 'The loose head bites almost twice as often.' }],
    moves: {
      L: { reach: .95 },
      s1: { cost: 1, name: 'Pumpkin Toss', thrown: 1, su: 20, hits: [0], rc: 24, reach: 4.6, dmg: 3.9, push: 1, stop: 11, hs: 34, knock: 1, fx: [{ k: 'burn', t: 300 }] },
      s2: { cost: 2, name: 'Hoofbeats', thrown: 1, su: 24, hits: [0, 8, 16, 28], rc: 22, reach: 5, dmg: 1.8, push: .5, stop: 5, hs: 28, knock: 1, fx: [{ k: 'crack', t: 300, p: .6 }] },
      s3: { cost: 3, name: 'Midnight Ride', len: 166, hits: [76, 122], dmg: 7, knock: 1, stop: 0, fx: [{ k: 'healblock', t: 480 }] } } },

  bigfoot: { name: 'Bigfoot', kind: 'Beast', rig: 'squatch', hp: 1130, atk: 16.3, armor: 25, wide: 1, spd: .9, dash: .95, color: '#8a5a34',
    rule: 'Out of focus', ruleLine: 'Every hop back leaves him blurry. The next hit goes straight through him, and nobody can counter what they cannot see. Heavies are always in focus.',
    on: {
      dodge: (w, f, a, m) => { if (!(f.blur > 0) || m.breaks || (a.done && m.cost)) return false; f.blur = f.own.d ? Math.min(f.blur, 70) : 0; if (f.own.d && !f.mem.twice) f.mem.twice = 1; else { f.mem.twice = 0; f.blur = 0; } return true; },
      tick: (w, f) => { if (f.st === 'back' && f.t === 2) { f.blur = f.own.a ? 280 : 180; f.mem.twice = 0; emit(w, 'blur', f); } f.sly = f.blur > 0; } },
    counter: { name: 'Bear Hug', line: 'He is just happy to be noticed.', len: 60, at: 38, run: (w, f, a, s) => { strike(w, f, a, (f.own.c ? 2.7 : 1.9) * s); if (a.st === 'ko') return; a.st = 'down'; a.t = 0; a.dur = 44; shove(a, .6); addFx(w, a, 'crack', 360, f); } },
    own: [
      { k: 'a', name: 'Shaky Footage', cost: 1, line: 'He stays blurry for much longer.' },
      { k: 'b', name: 'Bigger Rock', cost: 2, line: 'Rock Throw breaks through a block.', mod: { s1: { breaks: 1, dmg: 3.2 } } },
      { k: 'c', name: 'Squeeze', cost: 2, line: 'Bear Hug hurts a lot more.' },
      { k: 'd', name: 'Never Proven', cost: 3, line: 'Blurry lasts through two hits.' }],
    moves: {
      L: { reach: 1, dmg: .9 }, H: { reach: 1.45 },
      s1: { cost: 1, name: 'Rock Throw', thrown: 1, su: 24, hits: [0], rc: 26, reach: 5, dmg: 4.1, push: 1.2, stop: 13, hs: 36, knock: 1 },
      s2: { cost: 2, name: 'Right Through Camp', su: 18, hits: [0, 9, 18, 28], rc: 22, reach: 1.7, step: 2.8, drive: .1, dmg: 1.9, push: 1.1, stop: 5, hs: 28, knock: 1 },
      s3: { cost: 3, name: 'Tree Hugger', len: 166, hits: [96], dmg: 14, knock: 1, stop: 0, push: 5, fx: [{ k: 'crack', t: 480, n: 2 }] } } },

  mime: { name: 'The Mime', kind: 'Trickster', rig: 'mime', hp: 970, atk: 16.67, armor: 0, wide: .75, spd: 1.08, color: '#4a4a5e',
    rule: 'The wall is real', ruleLine: 'Blocking a hit builds an invisible wall. The next blow bounces off it. A heavy smashes it to pieces.',
    on: {
      start: (w, f) => { f.mem.wall = 0; f.mem.rest = 0; },
      guard: (w, f) => { if (f.mem.wall <= 0 && f.mem.rest <= 0) build(w, f); },
      tick: (w, f) => { if (f.mem.wall > 0) f.mem.wall--; if (f.mem.rest > 0) f.mem.rest--; },
      dodge: (w, f, a, m) => { if (f.mem.wall <= 0 || (a.done && m.cost)) return false; f.mem.wall = 0; f.mem.rest = f.own.d ? 160 : 300; emit(w, 'shatter', f, { by: m.breaks ? 1 : 0 });
        if (m.breaks) return false; if (!m.cost) { shove(a, .9); a.st = 'hit'; a.t = 0; a.dur = f.own.a ? 34 : 22; a.chain = 0; a.hist = ''; a.mv = null; } return true; } },
    counter: { name: 'Copycat', line: 'He does their counter. Better.', len: 50, at: 30, run: (w, f, a, s) => { const c = a.def.counter; if (a.id === 'mime') { stun(w, a, 70 * s); return; } const own = f.own; f.own = f.own.c ? { c: 1 } : {}; c.run(w, f, a, s); f.own = own; emit(w, 'copy', f, { name: c.name }); } },
    own: [
      { k: 'a', name: 'Thick Glass', cost: 1, line: 'Bouncing off the wall leaves them open for longer.' },
      { k: 'b', name: 'Longer Rope', cost: 2, line: 'Invisible Rope pulls them all the way in and hurts more.', mod: { s1: { dmg: 3.6, push: -4.4 } } },
      { k: 'c', name: 'Studied', cost: 2, line: 'Copycat uses the upgraded version of their counter.' },
      { k: 'd', name: 'Method Actor', cost: 3, line: 'He can build another wall almost twice as soon.' }],
    moves: {
      s1: { cost: 1, name: 'Invisible Rope', su: 18, hits: [0], rc: 14, reach: 5, dmg: 2.8, push: -3.2, stop: 7, hs: 46 },
      s2: { cost: 2, name: 'Trapped In A Box', su: 20, hits: [0, 12, 24, 38], rc: 20, reach: 3, dmg: 1.75, push: .02, stop: 5, hs: 30, knock: 1, fx: [{ k: 'powerlock', t: 330 }] },
      s3: { cost: 3, name: 'Silent Picture', len: 180, hits: [66, 116], dmg: 6.9, knock: 1, stop: 0, fx: [{ k: 'weak', t: 480 }] } } },

  vending: { name: 'Vending Machine', kind: 'Brute', rig: 'machine', hp: 1340, atk: 17.71, armor: 60, wide: 1, spd: .88, dash: .92, color: '#3d7fc4',
    rule: 'Free snacks', ruleLine: 'Every eighth hit shakes something loose. Soda gives power, crisps give health, candy gives Fury. Whoever stands on it keeps it.',
    on: {
      start: (w, f) => { f.mem.n = 0; f.mem.items = []; },
      took: (w, f, o, x) => { if (x.how === 'dot' || x.how === 'nip') return; if (++f.mem.n % (f.own.a ? 6 : 8) === 0) vend(w, f, f.x + f.dir * (.4 + w.rand() * 1.4)); },
      tick: (w, f) => { const o = foe(w, f); f.mem.items = f.mem.items.filter(i => { i.t++; if (i.t > 480) return false; if (i.t < 26) return true;
        const who = [f, o].filter(q => Math.abs(q.x - i.x) < .62 && q.st !== 'down' && q.st !== 'ko' && q.y < .4).sort((p, q) => Math.abs(p.x - i.x) - Math.abs(q.x - i.x))[0]; if (!who) return true;
        const k = who === f && f.own.d ? 2 : 1; if (i.k === 'soda') power(w, who, 32 * k); if (i.k === 'crisps') heal(w, who, who.max * .035 * k); if (i.k === 'candy') addFx(w, who, 'fury', 420, who, k); emit(w, 'snack', who, { what: i.k }); return false; }); } },
    counter: { name: 'Stuck Hand', line: 'Their arm is in the slot. It is going to be a while.', len: 50, at: 30, run: (w, f, a, s) => { a.st = 'hit'; a.t = 0; a.dur = 74 * s | 0; shove(a, -.2); addFx(w, a, 'weak', 420, f, f.own.c ? 2 : 1); if (f.own.c) both(w, f, a, 25); vend(w, f, f.x - f.dir * .3); } },
    own: [
      { k: 'a', name: 'Loose Coil', cost: 1, line: 'Snacks fall every sixth hit.' },
      { k: 'b', name: 'Button Masher', cost: 2, line: 'B4 always lands with a crack in their armor and a snack.', mod: { s1: { fx: [{ k: 'crack', t: 360, n: 2 }] } } },
      { k: 'c', name: 'Keep The Change', cost: 2, line: 'Stuck Hand takes some power too.' },
      { k: 'd', name: 'Employee Discount', cost: 3, line: 'Snacks are worth double to the machine.' }],
    moves: {
      L: { dmg: .84 },
      s1: { cost: 1, name: 'B4', su: 22, hits: [0], rc: 24, reach: 4.8, dmg: 3.9, push: .9, stop: 12, hs: 34, knock: 1, hit: (w, a, d) => { if (a.own.b) vend(w, a, a.x + a.dir * .6); } },
      s2: { cost: 2, name: 'Shake Well', su: 24, hits: [0, 6, 12, 18, 24, 34], rc: 22, reach: 4.2, dmg: 1.25, push: .35, stop: 3, hs: 26, knock: 1, start: (w, f) => power(w, f, 12) },
      s3: { cost: 3, name: 'Do Not Rock', len: 160, hits: [92, 118], dmg: 7.4, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }] } } },

  flamingo: { name: 'Lawn Flamingo', kind: 'Beast', staked: 1, rig: 'flamingo', hp: 985, atk: 17, armor: 0, wide: .75, spd: 1.05, color: '#ef6fa0',
    rule: 'One good leg', ruleLine: 'Staked into the ground. It will not go down until you have bent it three times, and it springs back Sharp every time.',
    on: {
      start: (w, f) => { f.mem.stand = f.own.a ? 4 : 3; f.mem.re = 0; },
      rooted: (w, f) => { if (f.mem.stand <= 0) return false; f.mem.stand--; f.mem.re = 540; addFx(w, f, 'sharp', 150); if (f.own.d) power(w, f, 22); emit(w, 'wobble', f, { left: f.mem.stand }); return true; },
      tick: (w, f) => { if (f.mem.stand < (f.own.a ? 4 : 3) && --f.mem.re <= 0) { f.mem.stand++; f.mem.re = 540; } } },
    counter: { name: 'Twang', line: 'Bends flat to the grass. Comes back like a rake.', len: 42, at: 26, run: (w, f, a, s) => { strike(w, f, a, (f.own.c ? 1.7 : 1.1) * s); if (a.st !== 'ko') launch(w, a, .25 * Math.sqrt(s), .7); } },
    own: [
      { k: 'a', name: 'Deeper Stake', cost: 1, line: 'It takes four bends to put it down.' },
      { k: 'b', name: 'Full Pressure', cost: 2, line: 'Sprinkler pushes them right to the boards.', mod: { s1: { push: 1.1 } } },
      { k: 'c', name: 'Galvanised', cost: 2, line: 'Twang hits much harder.' },
      { k: 'd', name: 'Bounce Back', cost: 3, line: 'Every bend gives power.' }],
    moves: {
      L: { reach: 1.1, dmg: .78 }, M: { reach: 1.15 },
      s1: { cost: 1, name: 'Sprinkler', su: 18, hits: [0, 7, 14, 21, 28], rc: 18, reach: 4, dmg: .95, push: .45, stop: 2, hs: 26, fx: [{ k: 'weak', t: 300, p: .35 }] },
      s2: { cost: 2, name: 'Garden Tornado', su: 16, hits: [0, 6, 12, 18, 24, 30, 40], rc: 22, reach: 1.7, step: 2, dmg: 1.08, push: .08, stop: 2, hs: 26, knock: 1 },
      s3: { cost: 3, name: 'Whole Front Lawn', len: 170, hits: [64, 74, 84, 94, 104, 132], dmg: 2.35, knock: 1, stop: 0, fx: [{ k: 'crack', t: 420, p: .5 }] } } }
};
CAST.humpty = humpty;
CAST.piper = piper;
CAST.henry = henry;
CAST.rumpel = rumpel;
export function petrify(w, f, o, n) { if (o.st === 'ko') return; addFx(w, o, 'stone', f.own.a ? 720 : 380, f, n); if (stacks(o, 'stone') >= 3) { o.fx = o.fx.filter(e => e.k !== 'stone'); if (f.own.d) addFx(w, o, 'crack', 420, f, 2); emit(w, 'petrify', o); stun(w, o, 96); addFx(w, f, 'brew', 360); } }
export function build(w, f) { f.mem.wall = 260; emit(w, 'wall', f); }
export function vend(w, f, x, kind) { if (f.mem.items && f.mem.items.length < 3) { f.mem.items.push({ x: Math.max(-4.3, Math.min(4.3, x)), k: kind || ['soda', 'crisps', 'candy'][w.rand() * 3 | 0], t: 0 }); emit(w, 'vend', f); } }
CAST.cyclops = cyclops;
CAST.kraken = kraken;
