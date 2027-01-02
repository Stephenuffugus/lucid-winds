/* Rumpelstiltskin, out of the old spinning tale: the smallest in the tent, with the longest beard and the worst temper, quite sure that nobody will ever guess his name. It is on his coat.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one added line.
   SPINNING. A blow he blocks, or gets out of the way of, goes round his spindle as one length of gold thread: f.mem.gold, 0 to MOST. His next heavy spends every length at once as a lash, longer and harder for each.
   Gold is thread here and nothing else. The price: every length is weight. His dash and his step back are both shorter for each one. The plain answer: stop hitting his guard, and go for him while he is loaded.
   f.mem.lash is how many lengths are in the lash that is out now, f.mem.step how far his feet may lag in the drawing. */
import { emit, shove, strike, stun, HALF, T } from './sim.js';

export const MOST = 3, LASH = [0, .42, .84, 1.35], LONG = [0, .4, .8, 1.3], DRAG = [0, .13, .26, .4];   // lengths he can carry, what they add to the blow and to its reach, and what they take off his steps
const spin = (w, f, n = 1) => { const m = f.mem, was = m.gold; m.gold = Math.min(MOST, m.gold + n); if (m.gold > was) { m.spun++; emit(w, 'spun', f, { n: m.gold }); } };
const drag = f => DRAG[f.mem.gold] * (f.own.c ? .5 : 1);

export const rumpel = { name: 'Rumpelstiltskin', kind: 'Brain', rig: 'rumpel', hp: 1265, atk: 18.5, armor: 90, wide: .78, spd: 1.06, color: '#e0a92e', tapfx: [],
  rule: 'Spinning', ruleLine: 'Every blow he blocks or slips winds one length of gold thread on his spindle, three at most. His next heavy lets them all go at once as a gold lash. Every length is weight, and his steps get shorter. Leave his guard alone, and go for him when he is loaded.',
  on: {
    spool: (w, f) => spin(w, f),
    start: (w, f) => { Object.assign(f.mem, { gold: f.own.a ? 1 : 0, spun: 0, lash: 0, seq: -1, by: -1, par: f.stats.parry, eva: f.stats.evade }); },
    guard: (w, f, o) => { if (f.mem.by === o.seq) return; f.mem.by = o.seq; spin(w, f); },   // one length a blow, however many times a special knocks
    tick: (w, f, o) => { const m = f.mem;
      if (f.stats.parry !== m.par || f.stats.evade !== m.eva) { m.par = f.stats.parry; m.eva = f.stats.evade; if (m.by !== o.seq) spin(w, f); m.by = o.seq; }   // a parry, a hop out of reach, a walk between the legs
      const k = drag(f), n = T.back - 5;
      if (k && f.st === 'dash' && f.t > 0) f.x -= f.dir * k * T.dashV * .8;
      if (k && f.st === 'back' && f.t > 0 && f.t <= n && Math.abs(f.x) < HALF - .02) f.x += f.dir * k * T.backDist * 2 * (n - f.t + .5) / (n * n);
      if (f.st === 'atk' && f.mk === 'H' && f.seq !== m.seq && f.t <= 1) { m.seq = f.seq; m.lash = m.gold;
        if (m.gold) { const q = m.gold; f.mv = Object.assign({}, f.mv, { dmg: f.mv.dmg * (1 + LASH[q]), reach: f.mv.reach + LONG[q], stop: f.mv.stop + q * 2, push: f.mv.push + q * .35 }); m.gold = 0; emit(w, 'lash', f, { n: q, su: f.mv.su }); } }
      else if (f.st !== 'atk') m.lash = 0; } },
  counter: { name: 'Wrong Again', line: 'They swing. He shakes his head, says wrong, and stamps on their toes.', len: 56, at: 34,
    run: (w, f, a, s) => { strike(w, f, a, 1.1 * s); if (a.st === 'ko') return; shove(a, .6 * s); stun(w, a, 62 * s | 0); } },
  own: [
    { k: 'a', name: 'Already Threaded', cost: 1, line: 'He walks in with one length on the spindle.' },
    { k: 'b', name: 'Dry Straw', cost: 2, line: 'A Mouthful Of Straw hits a quarter harder.', mod: { s1: { dmg: 2.7 } } },
    { k: 'c', name: 'Stronger Boots', cost: 2, line: 'The thread weighs half as much.' },
    { k: 'd', name: 'A Bigger Wheel', cost: 3, line: 'Round And Round hits half as hard again.', mod: { s2: { dmg: 2.55 } } }],
  moves: {
    M: { su: 10, rc: 20, reach: 1.1, step: 1, dmg: 1.25, push: .5, stop: 8 }, H: { su: 12, ac: 5, rc: 26, reach: 1.65, step: .6, dmg: 1.75, push: 1, stop: 12 },
    s1: { cost: 1, name: 'A Mouthful Of Straw', thrown: 1, su: 26, hits: [0, 8, 16], rc: 26, reach: 3.4, dmg: 2.15, push: .3, stop: 5, hs: 38, knock: 1, fx: [{ k: 'weak', t: 300 }] },
    s2: { cost: 2, name: 'Round And Round', thrown: 1, su: 30, hits: [0, 12, 24, 46], rc: 28, reach: 3.2, dmg: 1.7, push: .05, stop: 4, hs: 40, knock: 1, fx: [{ k: 'powerlock', t: 300 }] },
    s3: { cost: 3, name: 'Guess My Name', len: 214, hits: [150, 168], dmg: 7, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }] } } };

/* how he feels in the hands: a great many small furious ones, low down, and then the beard */
export const combo = { chain: 6, style: 'Six small ones, all of them furious.', L: { su: 5, rc: 12, reach: 1, step: .75, dmg: .62, hs: 22, stop: 4 }, U: { name: 'Beard Up Your Nose', su: 8, rc: 15, reach: 1.1, step: .7, dmg: .82, hs: 28, stop: 6 }, early: { U: 1 },
  trick: { seq: 'LULLU', name: 'The Tantrum', pose: 'tantrum', line: 'Both boots on their toes. Knocks them down, and spins one length of thread', knock: 1, stop: 14, dmg: 1.5, push: .9, su: 9, hit: (w, a) => { if (a.id === 'rumpel') spin(w, a); } } };
export const nature = { immune: ['powerlock'], fears: ['burn'], why: 'Nothing locks his Power. He runs on temper, and there is always more. Burn hurts double. Look at that beard.' };
export const slip = { name: 'Between The Boots', line: 'He walks straight under them with his nose in the air. The beard comes through a little later.', pose: 'sllegs', at: 19, len: 34 };
