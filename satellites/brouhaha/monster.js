/* Frankenstein's creature, out of the book of 1818: eight feet of borrowed parts that never quite agreed, and he reads Milton.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   f.mem.spark, 0 to 3, is the lightning left in him. Shock fills him instead of hurting him, his own string and his Bad Weather fill him too.
   Each spark makes the slow hands quicker: the parts begin to agree. Two things put them out: Burn, and being left alone. */
import { addFx, emit, stacks, strike } from './sim.js';

export const ALONE = 360;                      // ticks without a blow of his landing before a spark goes out
const SLOW = .86, QUICK = .05, HARD = .035, STARED = .35;    // how fast he is empty, and what each spark adds to his speed and his blows
const tune = f => { const n = f.mem.spark; f.spd = SLOW + QUICK * n; f.outm = 1 + HARD * n; };
export function spark(w, f, n = 1) { const was = f.mem.spark; f.mem.spark = Math.min(3, was + n); f.mem.calm = 0; tune(f); if (f.mem.spark > was) emit(w, 'spark', f, { n: f.mem.spark }); }
function out(w, f, why) { if (!f.mem.spark) return; f.mem.spark--; f.mem.calm = f.mem.wet = 0; tune(f); emit(w, 'sparkout', f, { n: f.mem.spark, why }); }

export const monster = { name: 'Frankenstein\'s Monster', kind: 'Brute', rig: 'patch', hp: 1100, atk: 17.4, armor: 30, wide: .9, spd: SLOW, color: '#2b8fa3',
  rule: 'It was only weather', ruleLine: 'Shock fills him with sparks instead of hurting him, and each spark makes his slow hands quicker. Burn puts them out, and so does leaving him alone. He minds being stared at: Stone builds twice as fast on him, and every blow hurts more with it.',
  on: {
    start: (w, f) => { f.mem.spark = f.mem.calm = f.mem.wet = f.mem.grip = 0; tune(f); },
    soak: (w, f, k) => {
      if (k === 'shock') { spark(w, f); return true; }
      if (k === 'bleed' && stacks(f, 'bleed')) { emit(w, 'immune', f, { fx: k }); return true; }        // one part of him at a time
      if (k === 'stone' && stacks(f, 'stone') < 2) f.fx.push({ k, t: 380, d: 0 });                       // every stare counts twice
      return false; },
    read: (w, f) => spark(w, f),                                                                             // his down ending: somebody listened
    light: (w, f) => { f.mem.calm = 0; }, medium: (w, f) => { f.mem.calm = 0; }, ender: (w, f) => { f.mem.calm = 0; },
    tick: (w, f, o) => { const m = f.mem; f.inm = 1 + STARED * stacks(f, 'stone');                          // he minds being looked at
      if (m.grip > 0) { m.grip--; if (o.st === 'hit') o.kx = 0; else m.grip = 0; }   // he still has their hand: his blows do not push them out of his reach
      if (w.over || !m.spark) return;
      if (stacks(f, 'burn')) { if (++m.wet >= 60) out(w, f, 'burn'); } else m.wet = 0;
      if (++m.calm >= ALONE * (f.own.a ? 2 : 1)) out(w, f, 'alone');
      if (f.own.d && m.spark === 3 && !stacks(f, 'regen')) addFx(w, f, 'regen', 60); } },
  counter: { name: 'Good Evening', line: 'He catches the fist, opens it, and shakes the hand. He pulls them close and does not let go, so his blows cannot knock them out of reach.', len: 54, at: 30,
    run: (w, f, a, s) => { strike(w, f, a, .5 * s); if (a.st === 'ko') return; addFx(w, a, 'shock', 300, f, f.own.c ? 2 : 1);
      a.x = f.x + Math.sign(a.x - f.x) * 1.15; a.kx = 0; a.st = 'hit'; a.t = 0; a.dur = (f.own.c ? 84 : 62) * s | 0; f.mem.grip = (f.own.c ? 150 : 100) * s | 0; } },
  own: [
    { k: 'a', name: 'Good Conductor', cost: 1, line: 'Left alone, he keeps his sparks twice as long.' },
    { k: 'b', name: 'A Whole Winter Of It', cost: 2, line: 'Firewood lands three times.', mod: { s1: { hits: [0, 11, 22], dmg: 1.72 } } },
    { k: 'c', name: 'Firm Handshake', cost: 2, line: 'Good Evening holds on longer, with two Shocks.' },
    { k: 'd', name: 'The Parts Agree', cost: 3, line: 'While he has all three sparks he Mends.' }],
  moves: {
    M: { reach: 1.1 }, H: { su: 8, reach: 1.35, dmg: 2 },
    s1: { cost: 1, name: 'Firewood', thrown: 1, su: 24, hits: [0, 14], rc: 26, reach: 3.5, dmg: 2.3, push: .5, stop: 9, hs: 34, knock: 1, fx: [{ k: 'weak', t: 360 }] },
    s2: { cost: 2, name: 'Bad Weather', thrown: 1, su: 30, hits: [0, 9, 18, 30], rc: 26, reach: 3.0, dmg: 1.95, push: .12, stop: 6, hs: 30, knock: 1, start: (w, f) => spark(w, f, 3), fx: [{ k: 'shock', t: 300, p: .5 }] },
    s3: { cost: 3, name: 'The Ice', len: 190, hits: [74, 98, 132], dmg: 4.8, knock: 1, stop: 0, fx: [{ k: 'shock', t: 420 }, { k: 'powerlock', t: 360 }] } } };

/* how he feels in the hands: four slow ones from far off. Up, up, and he has them by both hands when the sky comes down */
export const combo = { chain: 4, style: 'Long, late and from far off. Up, up, and take hold.', L: { su: 5, rc: 18, reach: 1.1, step: .7, dmg: 1, hs: 26, stop: 5 }, U: { name: 'Chin Up', su: 9, rc: 17, reach: .95, step: .9, dmg: 1.1, hs: 30 }, early: { U: 2 },
  trick: { seq: 'UUL', name: 'Current Company', pose: 'hold', line: 'Two Shocks for them, a spark for him, and they go down', knock: 1, stop: 15, dmg: 1.8, push: .9, su: 9, fx: [{ k: 'shock', t: 360, n: 2 }], hit: (w, a) => spark(w, a) } };
export const nature = { immune: [], fears: ['burn', 'poison'], why: 'Shock fills him. He only Bleeds from one part at a time. Burn and Poison hurt double: he put his hand in a fire once, and he picks his own berries.' };
/* He does not go past anybody. He moves THEM, as you would a small child who is standing in the door */
export const slip = { name: 'Excuse Me', line: 'He picks them up, sets them down behind him, and says sorry.', pose: 'sllift', at: 19, len: 34 };
