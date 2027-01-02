/* The Phoenix, out of the oldest books there are. Very grand, very old. He has burned out and hatched four hundred times and would like some applause.
   All of his rules in one file. cast.js, combos.js, fighters.js and ai.js each take their row from here by one line.
   ONE MORE TIME. Once a fight, when he is beaten, he is not: he falls to a neat heap of ash with an egg in it. The egg rocks, and he comes out small, scruffy and furious, with a little health.
   The prices: he starts with clearly less health than anybody of his size, it works once, and his feathers go grey as his health runs out, so nobody is surprised.
   The plain answer: a heavy on the egg while it rocks, and he comes back with half as much. A third special or a heal block puts him out for good.
   It hangs on the one hook for somebody who refuses to lose (`fatal`), and while the egg lies there it keeps its own clock, so nothing else can move him:
   f.mem.again is 1 until he has used it, f.mem.egg the ticks the egg has left, f.mem.rock whether it can be cracked now, f.mem.half a crack, f.mem.small whether he has hatched. */
import { addFx, emit, free, gap, strike, stun } from './sim.js';

export const EGG = 132, ROCKS = 96, CRACKS = 18;   // ticks the whole of it takes, the egg begins to rock with this many left, and with this many left he is already on his way out
export const BACK = .3;                            // the share of his health he hatches with
export const shareOf = f => BACK * (f.own.a ? 1.3 : 1) * (f.mem.half ? (f.own.c ? .8 : .5) : 1);

export const phoenix = { name: 'The Phoenix', kind: 'Beast', rig: 'phoenix', hp: 930, atk: 18, armor: 10, wide: .9, spd: 1, color: '#1f5570',
  rule: 'One more time', ruleLine: 'Beat him once and he is a heap of ash with an egg in it. It rocks, and out he comes, small, scruffy and furious. A heavy on the egg while it rocks, and he has half as much. A third special puts him out for good.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { again: 1, egg: 0, rock: 0, half: 0, small: 0 }); },
    fatal: (w, f) => { const m = f.mem; if (!m.again) return false; m.again = 0; m.egg = EGG; m.rock = m.half = 0; lie(w, f); f.fx = []; f.pw = Math.min(f.pw, 200); emit(w, 'ash', f); return true; },
    took: (w, f, o, { v } = {}) => { if (f.mem.egg > 0) f.hp += v; },   // nothing but a heavy does anything to an egg
    tick: (w, f) => { const m = f.mem; if (!(m.egg > 0)) return; m.egg--; lie(w, f); const o = w.f[1 - f.i], v = o.mv;
      if (m.egg === ROCKS) { m.rock = 1; emit(w, 'eggrock', f); } if (m.egg === CRACKS) m.rock = 0;
      if (m.rock && !m.half && o.st === 'atk' && o.mk === 'H' && !o.done && o.t >= v.su && o.t < v.su + v.ac && gap(w) <= v.reach) { m.half = o.done = o.clean = 1; o.canc = o.t; w.stop = 10; emit(w, 'eggcrack', f); }
      if (!m.egg) { f.hp = Math.round(f.max * shareOf(f)); f.fx = []; m.small = 1; addFx(w, f, 'fury', 99999); f.st = 'up'; f.t = 0; f.run = f.jug = 0; f.soft = 1; emit(w, 'hatched', f, { half: m.half }); } } },
  counter: { name: 'A Deep Bow', line: 'They swing. He is already taking his bow, so it goes over him. Then he comes up.', len: 58, at: 32,
    run: (w, f, a, s) => { strike(w, f, a, 1.25 * s); if (a.st === 'ko') return; stun(w, a, 54 * s | 0); } },
  own: [
    { k: 'a', name: 'Standing Ovation', cost: 1, line: 'He hatches with a third more health.' },
    { k: 'b', name: 'Gargle', cost: 2, line: 'Ahem hits a quarter harder.', mod: { s1: { dmg: 3.05 } } },
    { k: 'c', name: 'Ten Minute Egg', cost: 2, line: 'A heavy on the egg costs him only a little.' },
    { k: 'd', name: 'Top Of The Tent', cost: 3, line: 'From A Great Height hits a third harder.', mod: { s2: { dmg: 5.3 } } }],
  moves: {
    M: { su: 9, rc: 19, reach: 1.2, step: .8, dmg: 1.25, push: .5 }, E: { su: 10, rc: 22, reach: 1.2, step: .5, dmg: 1.65, push: 1.2 }, H: { su: 8, ac: 5, rc: 25, reach: 1.25, step: .5, dmg: 2, stop: 13 },
    s1: { cost: 1, name: 'Ahem', thrown: 1, su: 32, hits: [0], rc: 24, reach: 3.3, dmg: 2.45, push: .9, stop: 9, hs: 46, fx: [{ k: 'burn', t: 420 }] },
    s2: { cost: 2, name: 'From A Great Height', thrown: 1, su: 58, hits: [0, 16], rc: 26, reach: 4.2, dmg: 4, push: .5, stop: 14, hs: 40, knock: 1, fx: [{ k: 'burn', t: 420 }] },
    s3: { cost: 3, name: 'The Encore', len: 216, hits: [104, 152, 180], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'burn', t: 480, n: 2 }, { k: 'weak', t: 360 }] } } };
function lie(w, f) { if (w.fin && w.fin.i !== f.i) w.fin = null; f.hp = 1; f.kx = 0; f.vy = Math.min(0, f.vy); f.st = 'down'; f.t = EGG - f.mem.egg; f.dur = 999; f.mv = f.buf = null; f.chain = f.charge = 0; f.hist = ''; f.cue = null; }

/* what the rival behind the machine does about an egg (ai.js asks, and only when there is one): it walks up, lifts something heavy and waits for the rocking. How often it thinks of it is its level */
export function atEgg(w, f, o, s, r, L) {
  if (s.egg === undefined) s.egg = r() < L.punish ? 1 : 0; if (!s.egg || o.mem.half || o.mem.egg < CRACKS) return null;
  if (f.st === 'charge') return { heavy: !(o.mem.rock && f.t >= 17) }; if (!free(f)) return {};
  return gap(w) > 1 ? { press: 'medium' } : { heavy: true };
}

/* how he feels in the hands: everything is a gesture. Wings like somebody waving the orchestra on, one peck for the critics, and a leg that arrives after you have stopped expecting it */
export const combo = { chain: 5, style: 'A leg as long as the evening, then wing, wing, and mind the tail.', L: { su: 5, rc: 14, reach: 1, step: .5, dmg: .86, hs: 24, stop: 5 }, U: { name: 'High Kick', su: 8, rc: 17, reach: 1.1, step: .5, dmg: 1.08, hs: 29, stop: 7 }, early: { U: 1 },
  trick: { seq: 'ULLL', name: 'Mind The Train', pose: 'train', line: 'He turns his back on you, and then the whole of the tail comes round, and they go down', knock: 1, stop: 14, dmg: 1.6, push: 1.6, su: 9 } };
export const nature = { immune: ['burn'], fears: ['shock'], why: 'Immune to Burn, obviously. Shock hurts double. It puts all his feathers on end, and he had only just had them done.' };
export const slip = { name: 'Exit Stage Left', line: 'He bows himself out on one side and comes back on, for the applause, on the other.', pose: 'slbow', at: 18, len: 34 };
