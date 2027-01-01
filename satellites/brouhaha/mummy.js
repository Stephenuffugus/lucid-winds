/* The Mummy. He kept a king's accounts, was wrapped by people who liked him, and woke three thousand years late for work.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   f.mem.linen, 3 down to 0, is how many layers he has on. Any blow that lands heavy or puts him down takes one off, and so does a Burn
   if it is left to burn.
   Each layer off he is quicker and easier to hurt. Left in peace, or standing well back, he winds one on again. */
import { addFx, emit, gap, stacks, strike, stun } from './sim.js';

export const LAYERS = 3, FAR = 2.1, REWIND = 170;          // how far away is back, and how many ticks of it wind one on
export const LINEN = { quick: .03, thin: .08, singe: 200 };  // what each layer off adds to his speed and to what hurts him, and how long a flame needs for one
const SPD = .95;
const tune = f => { const off = LAYERS - f.mem.linen; f.spd = SPD + LINEN.quick * off; f.inm = 1 + LINEN.thin * off; f.outm = f.own.d && !f.mem.linen ? 1.12 : 1; };
export function unwrap(w, f, why) { if (!f.mem.linen || f.mem.bare > w.t) return; f.mem.linen--; f.mem.calm = f.mem.hot = 0; f.mem.bare = w.t + 24; tune(f); emit(w, 'unwrap', f, { n: f.mem.linen, why }); }
export function rewrap(w, f) { if (f.mem.linen >= LAYERS) return; f.mem.linen++; f.mem.calm = 0; tune(f); emit(w, 'rewrap', f, { n: f.mem.linen }); }

export const mummy = { name: 'The Mummy', kind: 'Spook', rig: 'wrap', hp: 965, atk: 16.9, armor: 20, wide: .8, spd: SPD, color: '#1f9a94',
  rule: 'Three layers of linen', ruleLine: 'A heavy takes a layer off him. So does a blow that puts him down, and so does Burn. Every layer off makes him quicker and easier to hurt. Stand back from the fight for a moment and he winds one on again.',
  on: {
    start: (w, f) => { f.mem.linen = LAYERS; f.mem.calm = f.mem.hot = f.mem.bare = 0; tune(f); },
    took: (w, f, o, x) => { if (x.how === 'dot') return; f.mem.calm = 0; if (x.how === 'hit' && f.hp > 0 && o.st === 'atk' && o.mv && (o.mv.breaks || o.mv.knock)) unwrap(w, f, 'heavy'); },
    read: (w, f) => rewrap(w, f),                          // his down ending: a minute taken to put himself in order
    tick: (w, f, o) => { const m = f.mem; if (w.over) return;
      if (stacks(f, 'burn')) { m.calm = 0; if (++m.hot >= LINEN.singe) unwrap(w, f, 'burn'); return; } m.hot = 0;
      if (m.linen < LAYERS && gap(w) > FAR && f.st !== 'atk' && f.st !== 'dash') { if (++m.calm >= REWIND * (f.own.a ? .5 : 1)) rewrap(w, f); } } },
  counter: { name: 'Filed', line: 'He winds a band round the fist, ties it off, and puts it away for later. They hit softer and gain no power.', len: 54, at: 30,
    run: (w, f, a, s) => { strike(w, f, a, .6 * s); if (a.st === 'ko') return; addFx(w, a, 'weak', 360, f); addFx(w, a, 'powerlock', f.own.c ? 420 : 240, f); stun(w, a, (f.own.c ? 104 : 84) * s); } },
  own: [
    { k: 'a', name: 'Neat Hands', cost: 1, line: 'He winds a layer on in half the time.' },
    { k: 'b', name: 'In Triplicate', cost: 2, line: 'Red Tape leaves them Weak as well.', mod: { s1: { fx: [{ k: 'powerlock', t: 420 }, { k: 'crack', t: 120 }, { k: 'weak', t: 420, n: 2 }] } } },
    { k: 'c', name: 'Long Term Storage', cost: 2, line: 'Filed holds them longer, and their power with them.' },
    { k: 'd', name: 'Working Late', cost: 3, line: 'With no linen left he hits harder.' }],
  moves: {
    M: { su: 6, reach: 1.2 }, H: { su: 7, reach: 1.45, dmg: 1.95 },
    s1: { cost: 1, name: 'Red Tape', thrown: 1, su: 24, hits: [0, 16], rc: 26, reach: 3.7, dmg: 2.5, push: .1, stop: 8, hs: 34, fx: [{ k: 'powerlock', t: 420 }, { k: 'crack', t: 120 }], hit: (w, a, d, last) => { if (last) stun(w, d, 72); } },
    s2: { cost: 2, name: 'Keep The Receipt', thrown: 1, su: 30, hits: [0, 8, 16, 34], rc: 26, reach: 3.3, dmg: 1.7, push: .14, stop: 6, hs: 32, knock: 1, fx: [{ k: 'weak', t: 480 }, { k: 'healblock', t: 600 }, { k: 'bleed', t: 240 }] },
    s3: { cost: 3, name: 'The Final Account', len: 190, hits: [70, 96, 134], dmg: 4.8, knock: 1, stop: 0, fx: [{ k: 'weak', t: 420 }, { k: 'healblock', t: 480 }] } } };

/* how he feels in the hands: the band goes out and the man stays where he is. In, up, in, up, like somebody filling in two columns */
export const combo = { chain: 5, style: 'Neat, and from arm\'s length. Tap, up, tap, up, and it is in writing.', L: { su: 5, rc: 14, reach: 1.15, step: .45, dmg: .78 }, U: { name: 'Carry The One', su: 7, step: .8, reach: .95, dmg: .9 }, early: { U: 2 },
  trick: { seq: 'LULU', name: 'Sign Here', pose: 'sign', line: 'Cracks their armor, two paper cuts, and they go down', knock: 1, stop: 14, dmg: 2.2, push: .9, su: 8, fx: [{ k: 'crack', t: 150 }, { k: 'bleed', t: 420, n: 2 }] } };
export const nature = { immune: ['bleed', 'poison'], fears: ['burn'], why: 'Immune to Bleed and Poison. Everything that could was taken out, and labelled. Burn hurts double. He is dry.' };
/* He is not in it any more. He spins out of his own wrappings, and is behind them doing up the knot while they look at the linen */
export const slip = { name: 'Loose Ends', line: 'He spins out of his own wrappings and is behind them, doing up the knot, before the linen hits the floor.', pose: 'slspin', at: 19, len: 34 };
