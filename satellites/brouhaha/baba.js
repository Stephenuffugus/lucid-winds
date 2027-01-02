/* Baba Yaga, out of the forest tales: the hut on hen's legs, the mortar she flies in, the pestle she steers with. Neither good nor bad. She asks whether you have eaten.
   All of her rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   f.mem.pot, 0 or 1, is the soup. It is ready at the bell, one medium serves it, and then she has to cook again: f.mem.stir counts up while nobody troubles her, and everyone can see it.
   f.mem.fed, 0 to 3, is how Well Fed the other one is: no healing at all, and every portion makes them slower to regain Power. One blow during the stir and she has to eat it herself: f.mem.own. */
import { addFx, emit, strike } from './sim.js';

export const COOK = 78, STOVE = 16, FULLUP = 420, SPILT = 300, BLOCK = 300;   // ticks of peace until the pot is ready, how much of that is only reaching for the spoon, and how long a portion lies on them, and on her
export const SLOW = .2;                        // what each portion takes off the Power they regain
const CALM = { idle: 1, walk: 1 };
const put = (w, f, o, n = 1) => { const m = f.mem, was = m.fed; m.fed = Math.min(3, m.fed + n); m.full = FULLUP + (f.own.c ? 120 : 0); o.fed = 1 - SLOW * m.fed; addFx(w, o, 'healblock', BLOCK, f); emit(w, 'fed', f, { n: m.fed, more: m.fed > was ? 1 : 0 }); };
/* one helping out of the pot. An empty pot serves nothing */
const serve = (w, f, o) => { const m = f.mem; if (!m.pot || o.st === 'ko') return; m.pot = 0; m.stir = 0; put(w, f, o); };

export const baba = { name: 'Baba Yaga', kind: 'Brain', rig: 'yaga', hp: 1160, atk: 17.5, armor: 70, wide: .8, spd: 1.08, color: '#c8322b', tapfx: ['healblock'],
  rule: 'Have you eaten', ruleLine: 'Her medium and her specials serve soup. Well Fed, they cannot heal, and each helping, up to three, slows the Power they regain. Then she cooks again, in the open. One blow while she stirs and she has to eat it herself.',
  on: {
    start: (w, f, o) => { Object.assign(f.mem, { pot: 1, stir: 0, fed: 0, full: 0, own: 0, spilt: 0, served: 0 }); },
    medium: (w, f, o) => serve(w, f, o),
    took: (w, f, o, { how } = {}) => { const m = f.mem; if (how !== 'hit' && how !== 'nip') return; if (m.stir > STOVE && !m.pot) { m.stir = 0; m.own = f.own.b ? SPILT >> 1 : SPILT; m.spilt++; f.fed = 1 - SLOW * 2; addFx(w, f, 'healblock', m.own, o); emit(w, 'spilt', f, {}); } else m.stir = 0; },
    seconds: (w, f, o) => { f.mem.pot = 1; put(w, f, o); },   // her down ending: they are already lying down, so they may as well have seconds, and the pot is never empty
    tick: (w, f, o) => { const m = f.mem;
      if (m.full > 0 && --m.full === 0) { m.fed = 0; o.fed = 1; emit(w, 'hungry', f, {}); }
      if (m.own > 0 && --m.own === 0) f.fed = 1;
      if (w.over || m.pot || m.own) return;
      if (CALM[f.st]) { if (++m.stir === STOVE) emit(w, 'stir', f, {}); if (m.stir >= (f.own.a ? COOK * .7 | 0 : COOK)) { m.pot = 1; m.stir = 0; emit(w, 'soup', f, {}); } }
      else if (f.st !== 'block') m.stir = 0; } },
  counter: { name: 'The Hut Says No', line: 'A hen\'s leg as tall as a door steps in from outside the picture, takes the blow, and gives it back. The hut does not like visitors.', len: 62, at: 38,
    run: (w, f, a, s) => { strike(w, f, a, 1.2 * s); if (a.st === 'ko') return; f.mem.pot = 1; f.mem.stir = 0; a.st = 'hit'; a.t = 0; a.dur = 58 * s | 0; } },
  own: [
    { k: 'a', name: 'A Hotter Stove', cost: 1, line: 'The soup is ready sooner.' },
    { k: 'b', name: 'It Is Good Soup', cost: 2, line: 'When it is spilled she is done eating in half the time.' },
    { k: 'c', name: 'Room For A Little More', cost: 2, line: 'They stay Well Fed for longer.' },
    { k: 'd', name: 'Spring Cleaning', cost: 3, line: 'Swept Out hits half as hard again.', mod: { s2: { dmg: 3.2 } } }],
  moves: {
    M: { su: 9, reach: 1.3, dmg: 1.25, step: .8 }, H: { su: 9, reach: 1.35, dmg: 2.05 },
    s1: { cost: 1, name: 'Three Questions', thrown: 1, su: 28, hits: [0, 18, 38], rc: 28, reach: 3.1, dmg: 2, push: .15, stop: 7, hs: 36, knock: 1, hit: (w, a, d, last) => { if (last) put(w, a, d); }, fx: [{ k: 'weak', t: 300 }] },
    s2: { cost: 2, name: 'Swept Out', thrown: 1, su: 30, hits: [0, 13, 26, 44], rc: 28, reach: 3.2, dmg: 2.15, push: .2, stop: 6, hs: 32, knock: 1, hit: (w, a, d, last) => { if (last) { d.kx = a.dir * .46; put(w, a, d); } }, fx: [{ k: 'crack', t: 360 }] },
    s3: { cost: 3, name: 'A Packed Lunch', len: 206, hits: [70, 104, 150], dmg: 4.7, knock: 1, stop: 0, hit: (w, a, d, last) => { if (last) put(w, a, d, 2); }, fx: [{ k: 'weak', t: 360 }, { k: 'crack', t: 360 }] } } };

/* how she feels in the hands: small, dry and close. A poke, a spoon, a boot. Tap, up, up, tap, and mind the pestle */
export const combo = { chain: 5, style: 'A poke, a spoon, a boot, and again. Serve the soup, then step back and cook.', L: { su: 5, rc: 14, reach: .95, step: .6, dmg: .72, hs: 24, stop: 4 }, U: { name: 'Elbows Off', su: 7, rc: 15, reach: 1, step: .6, dmg: .82, hs: 27 }, early: { U: 1 },
  trick: { seq: 'LUUL', name: 'Mind The Pestle', pose: 'mind', line: 'The short end of it, under the chin. They go down, and the pot is full again', knock: 1, stop: 14, dmg: 1.6, push: .9, su: 9, fx: [{ k: 'weak', t: 300 }, { k: 'healblock', t: 150 }], hit: (w, a) => { a.mem.pot = 1; a.mem.stir = 0; } } };
export const nature = { immune: ['shock'], fears: ['burn', 'poison'], why: 'Immune to Shock: felt boots. Burn and Poison hurt double: there was an oven once, and she always tastes it first.' };
export const slip = { name: 'By Mortar', line: 'The mortar bowls past with her sitting in it, steering with the pestle.', pose: 'slmort', at: 17, len: 34 };
