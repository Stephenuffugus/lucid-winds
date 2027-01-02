/* The Cyclops, out of the old Greek tale. A giant shepherd with one enormous eye, no sense of distance at all, and far more time for his sheep than for people.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   THE STARE. One eye needs time to be sure. While you stay on one side of him he takes aim, and his pupil narrows in three plain steps. His next heavy is a boulder in both hands, and it lands harder by that much.
   The heavy spends the aim, landed or not, and he starts again with a wide eye.
   The plain answer: slip past him to his other side. He loses you completely. The pupil goes wide, he looks the wrong way for a moment, the aim is gone, and a blow landed then counts for more.
   f.mem.aim is 0 to 3, f.mem.t the ticks toward the next step, f.mem.side which side they were on, f.mem.lost the ticks left looking the wrong way, f.mem.held the aim the boulder in his hands was thrown with. */
import { emit, foe, shove, strike, stun } from './sim.js';

export const STEP = 96, LOST = [10, 16, 23, 30], OPEN = 1.3;   // ticks for one step of aim, ticks he looks the wrong way for each step he had (the surer he was, the more lost he is), what a blow adds while he does
export const ROCKS = [{ name: 'A Guess', dmg: 1.45, push: 1, stop: 8 }, { name: 'Near Enough', dmg: 1.85, push: 1.3, stop: 11 }, { name: 'Good Look', dmg: 2.4, push: 1.7, stop: 14 }, { name: 'Dead Centre', dmg: 3.1, push: 2.2, stop: 18 }];
const sideOf = (f, o) => o.x >= f.x ? 1 : -1;
const blind = (w, f) => { const m = f.mem, had = m.aim; m.aim = 0; m.t = 0; m.lost = Math.round(LOST[had] * (f.own.a ? .5 : 1)); f.inm = OPEN; m.fooled++; emit(w, 'lostyou', f, { n: had }); return had ? m.lost : 0; };

export const cyclops = { name: 'The Cyclops', kind: 'Brute', rig: 'cyclops', hp: 1430, atk: 21.3, armor: 40, wide: 1, spd: .93, color: '#1f8f8a',
  rule: 'The Long Stare', ruleLine: 'Stay on one side of him and he takes aim. His pupil narrows in three steps, and his next heavy lands harder by that much. Slip past to his other side and he loses you completely.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { aim: 0, t: 0, side: 0, lost: 0, held: 0, ran: -1, fooled: 0, best: 0 }); },
    tick: (w, f) => { const m = f.mem, o = foe(w, f), s = sideOf(f, o); if (!m.side) m.side = s;
      if (s !== m.side) { m.side = s; if (!(w.slip ? w.slip.i === f.i : o.turned && o.st === 'hit')) m.owed = 1; }   // his own slip he can follow: it was his idea
      if (m.owed && !w.slip) { m.owed = 0; const n = blind(w, f); if (n && f.st === 'hit' && f.turned) { f.turned = 0; f.dur += n; } }
      else if (m.lost > 0) { if (!--m.lost) { f.inm = 1; emit(w, 'sees', f); } }
      else if (m.aim < 3 && !w.slip && f.st !== 'down' && o.st !== 'down' && ++m.t >= STEP * (f.own.c ? .75 : 1)) { m.t = 0; m.aim++; m.best = Math.max(m.best, m.aim); emit(w, 'aim', f, { n: m.aim }); }
      if (f.st === 'atk' && f.mk === 'H' && f.seq !== m.ran && f.t <= 1) { m.ran = f.seq; const n = m.held = m.aim, R = ROCKS[n]; m.aim = 0; m.t = 0;
        f.mv = Object.assign({}, f.mv, { dmg: f.mv.dmg * R.dmg / ROCKS[1].dmg, push: R.push, stop: R.stop }); emit(w, 'boulder', f, { n, name: R.name, su: f.mv.su }); } },
    took: (w, f, o, { how } = {}) => { if (f.mem.lost > 1 && (how === 'hit' || how === 'third')) f.mem.lost = 1; } },   // the first one to land tells him which side you are on
  counter: { name: 'Mind The Sheep', line: 'They swing at his head. He catches the fist, because there is a sheep up there, and the belly does the rest.', len: 58, at: 34,
    run: (w, f, a, s) => { strike(w, f, a, 1.15 * s); if (a.st === 'ko') return; shove(a, 1.9 * s); stun(w, a, 52 * s | 0); } },
  own: [
    { k: 'a', name: 'Quick Blink', cost: 1, line: 'He finds you again in half the time.' },
    { k: 'b', name: 'Long Lashes', cost: 2, line: 'The Look hits a quarter harder.', mod: { s1: { dmg: 3 } } },
    { k: 'c', name: 'Squint', cost: 2, line: 'He takes aim a quarter faster.' },
    { k: 'd', name: 'Heavy Fleece', cost: 3, line: 'Underarm hits half as hard again.', mod: { s2: { dmg: 4.6 } } }],
  moves: {
    M: { su: 10, rc: 20, reach: 1.15, step: .95, dmg: 1.3, push: .6 }, H: { su: 10, ac: 5, rc: 26, reach: 1.25, dmg: 1.85 },
    s1: { cost: 1, name: 'The Look', su: 34, hits: [0], rc: 24, reach: 2.2, step: .45, dmg: 2.4, push: 1.5, stop: 11, hs: 54, fx: [{ k: 'weak', t: 380 }] },   // nothing touches them but the eye, and nobody hits hard after that
    s2: { cost: 2, name: 'Underarm', thrown: 1, su: 32, hits: [0, 22], rc: 40, reach: 3.3, dmg: 3.1, push: .2, stop: 9, hs: 40, knock: 1, fx: [{ k: 'crack', t: 400 }] },   // once going in, and once more getting up
    s3: { cost: 3, name: 'Counting Sheep', len: 214, hits: [152, 176], dmg: 7, knock: 1, stop: 0, fx: [{ k: 'weak', t: 420 }, { k: 'crack', t: 420 }] } } };

/* how he feels in the hands: open hands, a flick of one finger under the chin, and never quite where he was pointing */
export const combo = { chain: 5, style: 'Flicks and slaps, and a belly to finish.', L: { su: 6, rc: 16, reach: 1, step: .65, dmg: 1, hs: 27, stop: 6 }, U: { name: 'One Finger', su: 7, rc: 17, reach: 1.05, step: .6, dmg: 1.02, hs: 29, stop: 6 }, early: { U: 1 },
  trick: { seq: 'UUUL', name: 'Shearing Time', pose: 'shear', line: 'Three flicks to stand them up straight, then both hands at once, and they are knocked down', knock: 1, stop: 15, dmg: 1.7, push: 2, su: 10 } };
export const nature = { immune: ['weak'], fears: ['burn'], why: 'Immune to Weak, he has carried the same flock up the same hill for years. Burn hurts double. That is real wool.' };
export const slip = { name: 'Where Did I Go', line: 'He ducks under it with both hands on the sheep, and comes up on the other side.', pose: 'slduck', at: 19, len: 34 };
