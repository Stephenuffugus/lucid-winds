/* The Gingerbread Man, out of the old nursery tale of 1875: baked by an old woman, out of the oven door and away, and rude to everyone he ran past.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   f.mem.ice, 0 to 3, is the icing on the other one's shoes. A blow of his that lands puts some on, a blocked one does not. Their step back is shorter by it and nothing else
   is: the button does what it always did, and the moment in which they cannot be hit is as long as ever.
   The price: he is a biscuit. Every blow sends him twice as far, and when he meets the boards a corner breaks off him: f.mem.bits, 0 to 3. Crumbs, nothing else. A corner never ends a fight. */
import { addFx, emit, power, strike, HALF, T } from './sim.js';

export const ICE = [0, .22, .38, .52], STICKY = 330, LIGHT = 1.8, CORNER = .04, MOST = 3;   // what each coat takes off their step back, how long it stays wet, how much further he flies, what a corner costs him and how many he has
const put = (w, f, n = 1) => { const m = f.mem, was = m.ice; m.ice = Math.min(3, m.ice + n); m.wet = STICKY + (f.own.a ? 150 : 0); if (m.ice > was) emit(w, 'iced', f, { n: m.ice }); };

export const gingerbread = { name: 'The Gingerbread Man', kind: 'Trickster', rig: 'gingerbread', hp: 1290, atk: 18.9, armor: 130, wide: .8, spd: 1.16, color: '#ff4f9a', tapfx: [],
  rule: 'Fresh out of the oven', ruleLine: 'The fastest feet here. Every blow he lands puts icing on your shoes and your step back gets shorter. Block, and none sticks. He is only a biscuit: a blow sends him twice as far, and the boards break a corner off him.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { ice: 0, wet: 0, bits: 0, hitWall: 0, crisp: f.own.b ? 1 : 0 }); },
    tick: (w, f, o) => { const m = f.mem; if (m.wet > 0 && --m.wet === 0) { m.ice = 0; emit(w, 'dried', f, {}); }
      const n = T.back - 5; if (m.ice && o.st === 'back' && o.t > 0 && o.t <= n && Math.abs(o.x) < HALF - .02) o.x += o.dir * ICE[m.ice] * T.backDist * 2 * (n - o.t + .5) / (n * n);
      if (f.st !== 'splat') m.hitWall = 0;
      else if (!m.hitWall) { m.hitWall = 1; if (m.crisp) { m.crisp = 0; emit(w, 'crisp', f, {}); } else if (m.bits < MOST) { m.bits++; f.hp = Math.max(1, f.hp - f.max * CORNER); emit(w, 'corner', f, { n: m.bits }); } } },
    light: (w, f) => put(w, f), medium: (w, f) => put(w, f), ender: (w, f) => put(w, f),
    took: (w, f, o, { how } = {}) => { if (how === 'hit') f.kx *= LIGHT; },
    tray: (w, f) => put(w, f, 3) },   // his down ending: all three coats at once
  counter: { name: 'Side On', line: 'He turns edge on and there is nothing there to hit. Then he comes round again like a slammed book.', len: 58, at: 36,
    run: (w, f, a, s) => { strike(w, f, a, 1.1 * s); if (a.st === 'ko') return; put(w, f); a.st = 'hit'; a.t = 0; a.dur = 56 * s | 0; } },
  own: [
    { k: 'a', name: 'Extra Icing', cost: 1, line: 'His icing stays wet half as long again.' },
    { k: 'b', name: 'Twice Baked', cost: 2, line: 'The first time he meets the boards, nothing breaks.' },
    { k: 'c', name: 'Hard Centres', cost: 2, line: 'Not My Buttons hits a quarter harder.', mod: { s1: { dmg: 3.4 } } },
    { k: 'd', name: 'A Heavier Pin', cost: 3, line: 'The Rolling Pin hits half as hard again.', mod: { s2: { dmg: 4 } } }],
  moves: {
    M: { su: 10, rc: 20, reach: 1.15, step: 1, dmg: 1.28 }, H: { su: 11, reach: 1.3, step: 1.2, dmg: 1.95 },
    s1: { cost: 1, name: 'Not My Buttons', thrown: 1, su: 24, hits: [0, 9, 18], rc: 26, reach: 3.3, dmg: 2.7, push: .3, stop: 5, hs: 40, knock: 1, fx: [], hit: (w, a) => { if (a.id === 'gingerbread') put(w, a); } },
    s2: { cost: 2, name: 'The Rolling Pin', su: 30, hits: [0, 12], rc: 28, reach: 3, step: 1.6, dmg: 2.7, push: .4, stop: 10, hs: 44, knock: 1, fx: [{ k: 'crack', t: 480, n: 2 }] },
    s3: { cost: 3, name: 'A Batch Of Forty', len: 204, hits: [78, 112, 150], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'weak', t: 420 }, { k: 'crack', t: 420 }] } } };

/* how he feels in the hands: quick flat slaps on the run, one foot already leaving */
export const combo = { chain: 5, style: 'Slap, slap, heel. In and out before they have turned round.', L: { su: 5, rc: 12, reach: .95, step: .75, dmg: .68, hs: 22, stop: 4 }, U: { name: 'Mind Your Chin', su: 8, rc: 15, reach: 1, step: .7, dmg: .86, hs: 28 }, early: { U: 1 },
  trick: { seq: 'ULLU', name: 'Three Coats', pose: 'coat', line: 'He wipes both mitts on them. All the icing at once, and down they go', knock: 1, stop: 13, dmg: 1.5, push: .9, su: 9, fx: [], hit: (w, a) => { if (a.id === 'gingerbread') put(w, a, 3); } } };
export const nature = { immune: ['burn', 'crack'], fears: ['poison'], why: 'Burn does nothing, he was made in an oven. Crack does nothing, he has been cracked since he cooled. Poison hurts double. It is wet, and he goes soft. If he Bleeds it is only crumbs.' };
export const slip = { name: 'Under The Door', line: 'He drops flat and slides under them like a letter, and stands up behind them.', pose: 'slflat', at: 19, len: 34 };
