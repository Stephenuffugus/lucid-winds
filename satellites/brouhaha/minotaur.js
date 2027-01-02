/* The Minotaur, out of the old maze stories. He has been out of the maze for years and is still lost. He holds the map upside down and will not ask anybody the way.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   HE NEEDS A RUN UP. His heavy is a run at you with the horns down, and the room between you when he lets go is its strength: no room, a bump. A little, a trot. Half the ring, a gallop.
   All of it, a stampede that throws you at the boards. Two plain answers: stay close, or slip past him at the last moment (a gallop can be slipped, other heavies cannot).
   The price: when he misses a run he has no idea where he is. He stops, opens the map, and anybody may hit him for more until somebody does.
   f.mem.room is the run he would get from here, 0 to 3, f.mem.run the one he is on, f.mem.lost the ticks left behind the map. */
import { addFx, emit, gap, power, shove, strike, stun } from './sim.js';

export const ROOM = [1.5, 2.9, 4.6], RUNS = [
  { name: 'Bump', dmg: 1.2, push: .8, stop: 8 }, { name: 'Trot', dmg: 1.75, push: 1.5, stop: 11 },
  { name: 'Gallop', dmg: 2.5, push: 2.1, stop: 15 }, { name: 'Stampede', dmg: 3.3, push: 3, stop: 18 }];
export const STRIDE = .2, LOST = 26, OPEN = 1.3;   // body widths a tick, ticks he is lost for each size of run, what a blow adds while he reads the map
export const roomOf = g => ROOM.filter(q => g >= q).length;
const lose = (w, f) => { const m = f.mem, n = Math.round(LOST * m.run * (f.own.a ? .6 : 1)); m.lost = n; f.inm = OPEN; m.wrong++; emit(w, 'lost', f, { n }); return n; };
const found = (w, f) => { f.mem.lost = 0; f.inm = 1; emit(w, 'found', f); };

export const minotaur = { name: 'The Minotaur', kind: 'Beast', rig: 'minotaur', hp: 1305, atk: 19.4, armor: 35, wide: 1, spd: .95, color: '#b5482c', runs: 2.9,
  rule: 'He needs a run up', ruleLine: 'His heavy is a run, and the room between you is its strength. Right beside him it is only a bump. From across the ring it is a stampede. Stay close, or slip past him at the last moment. Then he is lost, and has to look at his map.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { room: 0, run: 0, lost: 0, wrong: 0, ran: -1, missed: -1, best: 0 }); },
    tick: (w, f) => { const m = f.mem; m.room = roomOf(gap(w) + (f.own.c ? .9 : 0));
      if (f.st === 'atk' && f.mk === 'H') {
        if (f.seq !== m.ran && f.t <= 1) { m.ran = f.seq; const g = gap(w), n = m.room, R = RUNS[n]; m.run = n; m.best = Math.max(m.best, n);
          f.mv = Object.assign({}, f.mv, { su: f.mv.su + Math.round(Math.max(0, g - 1.2) / STRIDE), step: Math.max(1, g), dmg: f.mv.dmg * R.dmg / RUNS[1].dmg, push: R.push, stop: R.stop }); if (n) emit(w, 'run', f, { n, name: R.name, su: f.mv.su }); }
        if (m.run > 1) f.mv.breaks = f.t < f.mv.su ? 0 : 1;   // a long run can be seen coming, so for once a heavy can be slipped
        if (m.run && !f.canc && !m.lost && f.t === f.mv.su + f.mv.ac) f.mv.rc += lose(w, f); }
      else if (f.st === 'hit' && f.turned && m.run && m.ran === f.seq && m.missed !== f.seq && !w.slip) { m.missed = f.seq; f.turned = 0; f.dur += lose(w, f); }   // slipped at a run: he has no idea where you went, so it is not one free blow, it is all of them
      if (m.lost > 0 && !--m.lost) found(w, f); },
    took: (w, f, o, { how } = {}) => { if (f.mem.lost > 1 && (how === 'hit' || how === 'third')) f.mem.lost = 1; } },   // the first one to land tells him where you are
  counter: { name: 'Wrong Turn', line: 'They swing. He has already set off, the wrong way, and backs into them with everything he has.', len: 58, at: 34,
    run: (w, f, a, s) => { strike(w, f, a, 1.15 * s); if (a.st === 'ko') return; shove(a, 2.2 * s); stun(w, a, 50 * s | 0); } },
  own: [
    { k: 'a', name: 'Ball Of String', cost: 1, line: 'He finds his way again in little more than half the time.' },
    { k: 'b', name: 'Loud Breather', cost: 2, line: 'Stamp And Snort hits a quarter harder.', mod: { s1: { dmg: 3.1 } } },
    { k: 'c', name: 'Long Corridors', cost: 2, line: 'Every run counts as if he had started a step further back.' },
    { k: 'd', name: 'You Break It, You Buy It', cost: 3, line: 'The China Shop hits half as hard again.', mod: { s2: { dmg: 2.5 } } }],
  moves: {
    M: { su: 9, rc: 20, reach: 1.15, step: .9, dmg: 1.3, push: .5 }, H: { su: 9, ac: 5, rc: 26, reach: 1.25, dmg: 1.75 },
    s1: { cost: 1, name: 'Stamp And Snort', su: 26, hits: [0], rc: 24, reach: 2.3, step: .5, dmg: 2.5, push: 2.6, stop: 11, hs: 50, fx: [{ k: 'crack', t: 360 }] },   // no knockdown: it blows them away from him, and that is room
    s2: { cost: 2, name: 'The China Shop', thrown: 1, su: 30, hits: [0, 9, 20, 30, 48], rc: 28, reach: 3.2, dmg: 1.66, push: .12, stop: 4, hs: 34, knock: 1, fx: [{ k: 'bleed', t: 300, p: .3 }, { k: 'crack', t: 360, p: .3 }],
      hit: (w, a, d, last) => { if (last) for (const k of ['bleed', 'crack']) if (!d.fx.some(e => e.k === k)) addFx(w, d, k, 300, a); } },   // the list promises both: whichever has not come up by the last plate comes up then
    s3: { cost: 3, name: 'Dead End', len: 210, hits: [96, 128, 162], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }, { k: 'weak', t: 360 }] } } };

/* how he feels in the hands: big slow fists on thin legs, a toss of the head under the chin, and every string ends with more room than it began with */
export const combo = { chain: 5, style: 'Five big ones, and the last makes room for the run.', L: { su: 5, rc: 16, reach: 1, step: .6, dmg: .96, hs: 26, stop: 6 }, U: { name: 'Chin Up', su: 9, rc: 18, reach: 1.05, step: .6, dmg: 1.12, hs: 31, stop: 7 }, early: { U: 1 },
  trick: { seq: 'UULL', name: 'Mind The Horns', pose: 'toss', line: 'Hooked, tossed right across the ring, and knocked down', knock: 1, stop: 15, dmg: 1.6, push: 2.6, su: 9 } };
export const nature = { immune: ['bleed'], fears: ['poison'], why: 'Immune to Bleed, that hide is as thick as a door. Poison hurts double. He eats whatever he finds in there, and never asks what it was.' };
export const slip = { name: 'Left Then Left Again', line: 'He follows the string round behind them and is as surprised as they are.', pose: 'slstring', at: 19, len: 34 };
