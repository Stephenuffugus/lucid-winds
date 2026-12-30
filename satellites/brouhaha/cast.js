/* The second wave. Same shape as fighters.js: one rule, three combos, a counter, three specials, four skills of its own.
   Every rule is made of the same few hooks: dodge(a, m) returns true to not be hit, rooted returns true to refuse a
   knockdown, guard runs when you block, guarded runs when they block you. */
import { addFx, wipe, heal, power, stun, emit, stacks, foe, launch, swap, shove, strike, nip, BAR } from './sim.js';
const both = (w, f, o, v) => { const p = Math.min(o.pw, v); power(w, o, -p); power(w, f, p); };

export const CAST = {
  pigeons: { name: 'The Pigeons', kind: 'Brain', rig: 'flock', hp: 765, atk: 13.03, armor: 0, wide: .8, spd: 1.06, dash: 1.1, color: '#7c8fa6',
    rule: 'They learn', ruleLine: 'Keep using a move and they learn it, then dodge it when it counts. Mix it up or swing at nothing.',
    on: {
      start: (w, f) => { f.mem.know = {}; },
      dodge: (w, f, a, m) => { const K = f.mem.know, k = a.mk, need = k === 'L' ? 8 : 2; if (a.done && m.cost) return false;
        K[k] = (K[k] || 0) + 1; if (K[k] <= need) return false; K[k] = f.own.a ? need - 1 : 0; if (f.own.d) power(w, f, 25); emit(w, 'learned', f); return true; } },
    counter: { name: 'Plot Twist', line: 'There is nobody there. Then there are forty of them, behind you, with your power.', len: 46, at: 26, run: (w, f, a, s) => { swap(w, f, a); both(w, f, a, (f.own.c ? 70 : 40) * s); addFx(w, f, 'sharp', 240); a.st = 'hit'; a.dur = 40 * s | 0; a.t = 0; } },
    own: [
      { k: 'a', name: 'Long Memory', cost: 1, line: 'After they dodge a move they only need to see it once more.' },
      { k: 'b', name: 'Big Lunch', cost: 2, line: 'Droppings falls twice as many times.', mod: { s1: { hits: [0, 6, 12, 18, 24, 30, 36, 42], dmg: .82 } } },
      { k: 'c', name: 'Pickpockets', cost: 2, line: 'Plot Twist takes nearly a whole bar.' },
      { k: 'd', name: 'All To Plan', cost: 3, line: 'Every move they see coming gives a quarter bar.' }],
    routes: [
      { seq: 'LLM', name: 'Flyover', pose: 'L4', launch: .22, push: .3, dmg: 1.1, on: 1 },
      { seq: 'LLB', name: 'Scatter', pose: 'spin', swap: 1, hs: 40, dmg: 1, on: 1 },
      { seq: 'LMH', name: 'Bread Crumbs', pose: 'hook', push: -1.1, hs: 44, dmg: 1.4, reach: 2, fx: [{ k: 'weak', t: 300 }] }],
    moves: {
      s1: { cost: 1, name: 'Droppings', su: 18, hits: [0, 9, 18, 27], rc: 20, reach: 6, dmg: 1.15, push: .08, stop: 3, hs: 26, fx: [{ k: 'weak', t: 300, p: .4 }] },
      s2: { cost: 2, name: 'Statue Treatment', su: 16, hits: [0, 5, 10, 15, 20, 25, 30, 40], rc: 20, reach: 2.4, step: 2.2, dmg: .95, push: .1, stop: 2, hs: 26, knock: 1, fx: [{ k: 'bleed', t: 260, p: .3 }] },
      s3: { cost: 3, name: 'The Plan', len: 170, hits: [104, 130], dmg: 6.8, knock: 1, stop: 0, fx: [{ k: 'powerlock', t: 480 }] } } },

  medusa: { name: 'Medusa', kind: 'Spook', rig: 'gorgon', hp: 1110, atk: 17.25, armor: 20, wide: .9, spd: 1, color: '#3f9a6b',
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
    routes: [
      { seq: 'LLM', name: 'Tail Crack', pose: 'sweep', launch: .2, push: .3, dmg: 1.1, on: 1 },
      { seq: 'LLB', name: 'Slither By', pose: 'spin', swap: 1, hs: 44, dmg: 1, on: 1, fx: [{ k: 'bleed', t: 240 }] },
      { seq: 'LMH', name: 'Constrictor', pose: 'H', su: 10, dmg: 2, push: -.5, hs: 54, hit: (w, a, d) => both(w, a, d, 20) }],
    moves: {
      M: { reach: 1.1 },
      s1: { cost: 1, name: 'Side Eye', su: 18, hits: [0], rc: 24, reach: 3.6, dmg: 3.4, push: .2, stop: 9, hs: 34, hit: (w, a, d) => petrify(w, a, d, a.own.b ? 2 : 1) },
      s2: { cost: 2, name: 'Bad Hair Day', su: 18, hits: [0, 6, 12, 18, 24, 34], rc: 22, reach: 2.6, step: 1.2, dmg: 1.2, push: .08, stop: 3, hs: 26, knock: 1, fx: [{ k: 'bleed', t: 330, p: .5 }] },
      s3: { cost: 3, name: 'Garden Statue', len: 172, hits: [70, 128], dmg: 6.4, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }] } } },

  grandma: { name: 'Grandma', kind: 'Brain', rig: 'granny', hp: 960, atk: 14.89, armor: 10, wide: .8, spd: .95, dash: .95, color: '#c96f9b',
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
    routes: [
      { seq: 'LLM', name: 'Handbag', pose: 'L4', launch: .21, push: .4, dmg: 1.3, on: 1 },
      { seq: 'LLB', name: 'Go To Your Room', pose: 'shove', push: 3, hs: 30, dmg: 1.2, knock: 1 },
      { seq: 'LMH', name: 'Ear Pull', pose: 'hook', push: -.9, hs: 50, dmg: 1.4, fx: [{ k: 'powerlock', t: 240 }] }],
    moves: {
      s1: { cost: 1, name: 'Hard Candy', su: 18, hits: [0, 9, 18], rc: 20, reach: 4.4, dmg: 1.5, push: .2, stop: 4, hs: 28, hit: (w, a) => heal(w, a, a.max * .006) },
      s2: { cost: 2, name: 'Knitting', su: 22, hits: [0, 10, 20, 34], rc: 22, reach: 3.4, dmg: 1.7, push: -.25, stop: 5, hs: 32, fx: [{ k: 'powerlock', t: 300 }], hit: (w, a, d, last) => { if (last) stun(w, d, 70); } },
      s3: { cost: 3, name: 'Sunday Dinner', len: 176, hits: [74, 92, 134], dmg: 4.5, knock: 1, stop: 0, fx: [{ k: 'weak', t: 480, n: 2 }], hit: (w, a) => heal(w, a, a.max * .025) } } },

  horseman: { name: 'Headless Horseman', kind: 'Spook', rig: 'rider', hp: 1080, atk: 17.51, armor: 20, wide: .8, spd: .98, color: '#e0782a',
    rule: 'Loses his head', ruleLine: 'His ender throws it. On the floor it bites your ankles, he hits harder, and he cannot see what is coming. Fight away from it.',
    on: {
      start: (w, f) => { f.mem.head = null; f.mem.bite = 0; },
      ender: (w, f, o) => { if (!f.mem.head) { f.mem.head = { x: Math.max(-4.3, Math.min(4.3, o.x + f.dir * .7)), t: 0 }; f.mem.bite = 60; emit(w, 'behead', f); } },
      tick: (w, f) => { const h = f.mem.head, o = foe(w, f); f.outm = h ? 1.15 : 1; f.inm = h && !f.own.a ? 1.12 : 1; if (!h || w.over) return; h.t++;
        if (--f.mem.bite <= 0 && Math.abs(o.x - h.x) < 1 && o.st !== 'down' && o.st !== 'up' && o.y < .5) { f.mem.bite = f.own.d ? 48 : 80; nip(w, f, o, .42); }
        if (h.t > 90 && Math.abs(f.x - h.x) < .8 && (f.st === 'idle' || f.st === 'dash' || f.st === 'back')) { f.mem.head = null; power(w, f, 16); emit(w, 'rehead', f); } } },
    counter: { name: 'Nobody Home', line: 'They swing for the head. There is no head. They keep going.', len: 44, at: 26, run: (w, f, a, s) => { swap(w, f, a); a.st = 'down'; a.t = 0; a.dur = 34; shove(a, -1.2); addFx(w, f, 'sharp', 240); if (f.own.c) strike(w, f, a, 1.1 * s); else power(w, f, 25 * s); } },
    own: [
      { k: 'a', name: 'Knows The Way', cost: 1, line: 'Being headless no longer makes him easier to hurt.' },
      { k: 'b', name: 'Seeds', cost: 2, line: 'Pumpkin Toss leaves three times the Burn.', mod: { s1: { fx: [{ k: 'burn', t: 330, n: 3 }] } } },
      { k: 'c', name: 'Parting Kick', cost: 2, line: 'Nobody Home sends them off with a boot.' },
      { k: 'd', name: 'Gnasher', cost: 3, line: 'The loose head bites almost twice as often.' }],
    routes: [
      { seq: 'LLM', name: 'Off The Top', pose: 'L4', launch: .215, push: .4, dmg: 1.2, on: 1 },
      { seq: 'LLB', name: 'Ride On', pose: 'sweep', selfPush: 2.2, hs: 38, push: .8, dmg: 1.1, after: 'dash' },
      { seq: 'LMH', name: 'Long Swing', pose: 'spin', su: 10, dmg: 2.2, knock: 1, push: 2.6, stop: 14, reach: 1.6 }],
    moves: {
      L: { reach: .95 },
      s1: { cost: 1, name: 'Pumpkin Toss', su: 20, hits: [0], rc: 24, reach: 4.6, dmg: 3.9, push: 1, stop: 11, hs: 34, knock: 1, fx: [{ k: 'burn', t: 300 }] },
      s2: { cost: 2, name: 'Hoofbeats', su: 24, hits: [0, 8, 16, 28], rc: 22, reach: 5, dmg: 1.8, push: .5, stop: 5, hs: 28, knock: 1, fx: [{ k: 'crack', t: 300, p: .6 }] },
      s3: { cost: 3, name: 'Midnight Ride', len: 168, hits: [76, 122], dmg: 7, knock: 1, stop: 0, fx: [{ k: 'healblock', t: 480 }] } } },

  bigfoot: { name: 'Bigfoot', kind: 'Beast', rig: 'squatch', hp: 1125, atk: 16.59, armor: 25, wide: 1, spd: .9, dash: .95, color: '#8a5a34',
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
    routes: [
      { seq: 'LLM', name: 'Timber', pose: 'L4', launch: .24, push: .4, dmg: 1.4, su: 9, on: 1 },
      { seq: 'LLB', name: 'Did You See That', pose: 'shove', selfPush: 2, hs: 40, dmg: 1.1, hit: (w, a) => { a.blur = 200; emit(w, 'blur', a); } },
      { seq: 'LH', name: 'Tree Trunk', pose: 'spin', su: 12, dmg: 2.4, knock: 1, push: 3.4, stop: 15, reach: 1.4 }],
    moves: {
      L: { reach: 1, dmg: .9 }, H: { reach: 1.45 },
      s1: { cost: 1, name: 'Rock Throw', su: 24, hits: [0], rc: 26, reach: 5, dmg: 4.1, push: 1.2, stop: 13, hs: 36, knock: 1 },
      s2: { cost: 2, name: 'Right Through Camp', su: 18, hits: [0, 9, 18, 28], rc: 22, reach: 1.7, step: 2.8, dmg: 1.9, push: 1.1, stop: 5, hs: 28, knock: 1 },
      s3: { cost: 3, name: 'Tree Hugger', len: 166, hits: [96], dmg: 14, knock: 1, stop: 0, push: 5, fx: [{ k: 'crack', t: 480, n: 2 }] } } },

  mime: { name: 'The Mime', kind: 'Trickster', rig: 'mime', hp: 1145, atk: 18.63, armor: 0, wide: .75, spd: 1.08, color: '#4a4a5e',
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
    routes: [
      { seq: 'LLM', name: 'Tug Of War', pose: 'hook', push: -1, hs: 40, dmg: 1, reach: 1.9, on: 1 },
      { seq: 'LLB', name: 'Against The Wind', pose: 'shove', selfPush: 2, hs: 36, dmg: 1, hit: (w, a) => build(w, a) },
      { seq: 'LMH', name: 'Going Up', pose: 'L4', launch: .24, push: .2, dmg: 1.4, on: 1 }],
    moves: {
      s1: { cost: 1, name: 'Invisible Rope', su: 18, hits: [0], rc: 14, reach: 5, dmg: 2.8, push: -3.2, stop: 7, hs: 46 },
      s2: { cost: 2, name: 'Trapped In A Box', su: 20, hits: [0, 12, 24, 38], rc: 20, reach: 3, dmg: 1.75, push: .02, stop: 5, hs: 30, knock: 1, fx: [{ k: 'powerlock', t: 330 }] },
      s3: { cost: 3, name: 'Silent Picture', len: 180, hits: [66, 116], dmg: 6.9, knock: 1, stop: 0, fx: [{ k: 'weak', t: 480 }] } } },

  vending: { name: 'Vending Machine', kind: 'Brute', rig: 'machine', hp: 1375, atk: 18.04, armor: 60, wide: 1, spd: .88, dash: .92, color: '#3d7fc4', immune: ['bleed'],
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
    routes: [
      { seq: 'LLM', name: 'Tilt', pose: 'pop', launch: .21, push: .3, dmg: 1.2, su: 9, on: 1 },
      { seq: 'LLB', name: 'Out Of Order', pose: 'shove', selfPush: 1.3, hs: 36, dmg: 1.1, fx: [{ k: 'armor', t: 420, self: 1, n: 2 }] },
      { seq: 'LLH', name: 'Coin Return', pose: 'H', su: 11, dmg: 2.1, knock: 1, push: 3, stop: 14, hit: (w, a) => vend(w, a, a.x + a.dir * .5) }],
    moves: {
      L: { dmg: .84 },
      s1: { cost: 1, name: 'B4', su: 22, hits: [0], rc: 24, reach: 4.8, dmg: 3.9, push: .9, stop: 12, hs: 34, knock: 1, hit: (w, a, d) => { if (a.own.b) vend(w, a, a.x + a.dir * .6); } },
      s2: { cost: 2, name: 'Shake Well', su: 24, hits: [0, 6, 12, 18, 24, 34], rc: 22, reach: 4.2, dmg: 1.25, push: .35, stop: 3, hs: 26, knock: 1, start: (w, f) => power(w, f, 12) },
      s3: { cost: 3, name: 'Do Not Rock', len: 160, hits: [92, 118], dmg: 7.4, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }] } } },

  flamingo: { name: 'Lawn Flamingo', kind: 'Beast', rig: 'flamingo', hp: 1175, atk: 18.99, armor: 0, wide: .75, spd: 1.05, color: '#ef6fa0', immune: ['bleed'],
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
    routes: [
      { seq: 'LLM', name: 'Croquet', pose: 'hook', push: 2.8, hs: 32, dmg: 1.3, knock: 1 },
      { seq: 'LLB', name: 'Limbo', pose: 'flap', selfPush: 1.9, hs: 38, dmg: 1, fx: [{ k: 'sharp', t: 240, self: 1 }] },
      { seq: 'LLH', name: 'Skewer', pose: 'L4', launch: .23, push: .3, dmg: 1.3, on: 1 }],
    moves: {
      L: { reach: 1.1, dmg: .78 }, M: { reach: 1.15 },
      s1: { cost: 1, name: 'Sprinkler', su: 18, hits: [0, 7, 14, 21, 28], rc: 18, reach: 4, dmg: .95, push: .45, stop: 2, hs: 26, fx: [{ k: 'weak', t: 300, p: .35 }] },
      s2: { cost: 2, name: 'Garden Tornado', su: 16, hits: [0, 6, 12, 18, 24, 30, 40], rc: 22, reach: 1.7, step: 2, dmg: 1.08, push: .08, stop: 2, hs: 26, knock: 1 },
      s3: { cost: 3, name: 'Whole Front Lawn', len: 170, hits: [64, 74, 84, 94, 104, 132], dmg: 2.35, knock: 1, stop: 0, fx: [{ k: 'crack', t: 420, p: .5 }] } } }
};
function petrify(w, f, o, n) { if (o.st === 'ko') return; addFx(w, o, 'stone', f.own.a ? 720 : 380, f, n); if (stacks(o, 'stone') >= 3) { o.fx = o.fx.filter(e => e.k !== 'stone'); if (f.own.d) addFx(w, o, 'crack', 420, f, 2); emit(w, 'petrify', o); stun(w, o, 96); } }
function build(w, f) { f.mem.wall = 260; emit(w, 'wall', f); }
function vend(w, f, x) { if (f.mem.items && f.mem.items.length < 3) { f.mem.items.push({ x: Math.max(-4.3, Math.min(4.3, x)), k: ['soda', 'crisps', 'candy'][w.rand() * 3 | 0], t: 0 }); emit(w, 'vend', f); } }
