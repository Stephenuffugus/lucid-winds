/* Paul Bunyan, out of the old camp stories, and he tells them himself, each one bigger than the last. Kind, loud, and no idea how big he is. He says sorry to furniture.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   TIMBER. His heavy is the slowest and the longest in the ring. One that lands, or breaks a guard, cuts a notch in them: f.mem.notch, 0 to 2 on the one he is facing. The third and they topple like a tree.
   The price: a heavy that meets nobody goes into the boards and sticks. f.mem.stuck counts down while he tugs at it, no guard, no hop, and it hurts him more. The first blow knocks it loose. */
import { addFx, emit, foe, power, shove, stacks, strike, stun } from './sim.js';

export const NOTCHES = 3, TUG = 96, TOPPLE = 104, FALL = 1.5, CROWD = 14, OPEN = 1.3;   // notches to a tree, ticks he tugs, ticks they lie, how hard the ground is, the power the shout gives him, what a blow adds while he is stuck
const LOST = { hit: 1, air: 1, down: 1, splat: 1, ko: 1 };
export function notch(w, f) { const o = foe(w, f), m = f.mem; if (o.st === 'ko' || w.over) return; m.notch++; emit(w, 'notch', o, { n: m.notch }); if (m.notch < NOTCHES) return;
  m.notch = 0; m.felled++; emit(w, 'timber', o, {}); strike(w, f, o, FALL * (f.own.d ? 1.35 : 1)); power(w, f, CROWD); if (o.st === 'ko') return;
  o.st = 'down'; o.t = 0; o.dur = TOPPLE; o.mv = null; o.canc = o.charge = o.chain = 0; o.hist = ''; o.y = o.vy = 0; m.tree = TOPPLE; }   // m.tree: how long ago they began to lean, for whoever draws it
const stick = (w, f) => { const m = f.mem, n = f.own.a ? TUG * .6 | 0 : TUG; stun(w, f, n); m.stuck = f.dur; f.kx = 0; emit(w, 'stuck', f, { n: m.stuck }); };

export const bunyan = { name: 'Paul Bunyan', kind: 'Brute', rig: 'jack', hp: 1200, atk: 18.2, armor: 40, wide: 1, spd: .93, color: '#c9372c',
  rule: 'Timber', ruleLine: 'Every heavy he lands cuts a notch in you, guard or no guard. On the third you topple like a tree. Step aside and his axe sticks in the boards, and he has to tug it out.',
  on: {
    beaver: (w, f, o) => { const m = f.mem; if (o.st !== 'ko' && m.notch < NOTCHES - 1) { m.notch++; emit(w, 'notch', o, { n: m.notch }); } },   // his down ending: one notch, and never the last one, because nobody can topple lying down
    start: (w, f) => { Object.assign(f.mem, { notch: 0, stuck: 0, tree: 0, felled: 0, cut: -1, swung: -1 }); },
    tick: (w, f, o) => { const m = f.mem; if (m.tree > 0) m.tree--;
      for (const x of f.fx) if (x.k === 'bleed') x.t -= 1;   // it gets lost in the beard
      if (m.stuck > 0) { m.stuck--; if (f.st !== 'stun') { m.stuck = 0; emit(w, 'loose', f, { why: LOST[f.st] ? 'hit' : 'pulled' }); } else if (!m.stuck) emit(w, 'loose', f, { why: 'pulled' }); }
      f.inm = m.stuck > 0 ? OPEN : 1;
      if (w.over || f.st !== 'atk' || f.mk !== 'H' || m.cut === f.seq) return;
      if (f.done) { m.cut = f.seq; if (f.clean || o.st === 'stun') notch(w, f); else stick(w, f); }
      else if (f.t >= f.mv.su + f.mv.ac) { m.cut = f.seq; stick(w, f); } } },
  counter: { name: 'Loose Lace', line: 'He was only bending down to tie his boot. He stands up again, and so does their chin.', len: 56, at: 33,
    run: (w, f, a, s) => { strike(w, f, a, 1 * s); if (a.st === 'ko') return; shove(a, .3); stun(w, a, (f.own.c ? 104 : 74) * s); } },
  own: [
    { k: 'a', name: 'A Good Tug', cost: 1, line: 'His axe comes out of the boards in little over half the time.' },
    { k: 'b', name: 'Another Shake', cost: 2, line: 'Pinecones fall six times, not four.', mod: { s1: { hits: [0, 7, 14, 21, 28, 35], dmg: .85 } } },
    { k: 'c', name: 'Double Knot', cost: 2, line: 'Loose Lace leaves them dizzy for longer.' },
    { k: 'd', name: 'Mind The Trunk', cost: 3, line: 'Whoever he topples lands a third harder.' }],
  moves: {
    M: { su: 6, rc: 18, reach: 1.2, dmg: 1.3, push: .5, stop: 8 }, H: { su: 12, ac: 5, rc: 28, reach: 1.7, step: 1.1, dmg: 2.5, push: 1.1, stop: 16, hs: 38 },
    s1: { cost: 1, name: 'Pinecones', thrown: 1, su: 26, hits: [0, 7, 14, 21], rc: 26, reach: 3.3, dmg: .95, push: .1, stop: 4, hs: 32, knock: 1, fx: [{ k: 'powerlock', t: 240, p: .3 }] },
    s2: { cost: 2, name: 'Babe, Whoa', thrown: 1, su: 36, hits: [0, 14], rc: 30, reach: 4, dmg: 3.1, push: .8, stop: 12, hs: 40, knock: 1, hit: (w, a, d, last) => { if (last) shove(d, 2.4); }, fx: [{ k: 'crack', t: 420 }] },
    s3: { cost: 3, name: 'And That Is How We Got The Lake', len: 200, hits: [70, 112, 152], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'weak', t: 480 }] } } };

/* how he feels in the hands: three big ones, none of them meant. Up, up, and the log they were standing on is his */
export const combo = { chain: 3, style: 'Three big ones, and sorry for each. Then the axe.', L: { su: 5, rc: 17, reach: 1.1, step: .6, dmg: 1.2, hs: 27, stop: 6 }, U: { name: 'Mind Your Head', su: 9, rc: 18, reach: 1.05, step: .8, dmg: 1.35, hs: 32, stop: 8 }, early: { U: 2 },
  trick: { seq: 'UU', name: 'Log Roll', pose: 'roll', line: 'Two Weaks, and they go down', knock: 1, stop: 15, dmg: 1.9, push: 1, su: 10, fx: [{ k: 'weak', t: 420, n: 2 }] } };
export const nature = { immune: ['weak'], fears: ['poison'], why: 'Never Weak: nobody has told him he could be. Bleed gets lost in the beard and runs out in half the time. Poison hurts double. There is a great deal of him to go round.' };
/* One enormous step, and he does not notice there was anybody under it */
export const slip = { name: 'Big Step', line: 'He steps right over them and looks about for who said ouch.', pose: 'slstep', at: 18, len: 34 };
