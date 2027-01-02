/* The Kraken, out of the old sailors' tale. The terror of the seven seas, much smaller than the songs say, and he blames the sailors for it.
   He comes to the tent in a wooden bath tub full of sea water, because he will not be seen dry.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   HIGH TIDE. Every blow of his that lands slops water out of the tub. Full, he is slow and every blow lands harder. Empty, he is quick and every blow lands softer. There are four plain steps between the two.
   Standing still behind his guard lets it fill again, slowly. Both ends are worth having.
   The plain answer: rush him while the tub is full, guard while it is empty.
   f.mem.water is 0 to 8 (one landed blow each), f.mem.tide is 0 to 4 (what is drawn and what counts), f.mem.fill the ticks of guard toward the next, f.mem.seen how many of his blows were counted. */
import { emit, shove, strike, stun } from './sim.js';

export const FULL = 8, FILL = 18;   // blows in a full tub, ticks behind his guard for one of them back
export const TIDE = [{ out: .84, spd: 1.13 }, { out: .92, spd: 1.05 }, { out: 1, spd: .97 }, { out: 1.1, spd: .9 }, { out: 1.2, spd: .83 }];
const level = (w, f) => { const m = f.mem, n = Math.ceil(m.water / 2), up = n > m.tide; f.outm = TIDE[n].out; f.spd = TIDE[n].spd; if (n !== m.tide) { m.tide = n; emit(w, 'tide', f, { n, up }); } };
const pour = (w, f, n) => { const m = f.mem; m.water = Math.max(0, Math.min(FULL, m.water + n)); if (n < 0) emit(w, 'slop', f, { n: m.water }); level(w, f); };

export const kraken = { name: 'The Kraken', kind: 'Beast', rig: 'kraken', hp: 1360, atk: 20, armor: 30, wide: 1.05, spd: TIDE[4].spd, color: '#24507a',
  rule: 'High Tide', ruleLine: 'Every blow that lands slops water out of his tub. Full, he is slow and hits hard. Empty, he is quick and hits soft. Standing behind his guard fills it up again.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { water: FULL, tide: 4, fill: 0, seen: 0, low: 4, high: 0 }); f.outm = TIDE[4].out; f.spd = TIDE[4].spd; },
    tick: (w, f) => { const m = f.mem;
      if (f.combo > m.seen) { const n = f.combo - m.seen, k = f.own.c && !m.held ? 1 : 0; m.held = 1; if (n > k) pour(w, f, k - n); } else if (!f.combo || f.st === 'idle') m.held = 0;   // High Sides: the first blow of every combo spills nothing
      m.seen = f.combo; m.low = Math.min(m.low, m.tide);
      if (f.st === 'block' && m.water < FULL) { if (++m.fill >= FILL * (f.own.a ? .7 : 1)) { m.fill = 0; m.high++; pour(w, f, 1); } } else if (f.st !== 'block') m.fill = 0; } },
  counter: { name: 'I Have Others', line: 'They swing. One arm catches the fist, a second catches the other fist, and a third taps them on the shoulder and slaps them when they turn to look.', len: 62, at: 40,
    run: (w, f, a, s) => { strike(w, f, a, 1.2 * s); if (a.st === 'ko') return; shove(a, .7 * s); stun(w, a, 70 * s | 0); } },
  own: [
    { k: 'a', name: 'A Good Tap', cost: 1, line: 'The tub fills almost half as fast again behind his guard.' },
    { k: 'b', name: 'Double Ink', cost: 2, line: 'Ink hits a quarter harder.', mod: { s1: { dmg: 2.9 } } },
    { k: 'c', name: 'High Sides', cost: 2, line: 'The first blow of every combo spills nothing.' },
    { k: 'd', name: 'Bigger Guns', cost: 3, line: 'The Ship In The Tub hits half as hard again.', mod: { s2: { dmg: 4.4 } } }],
  moves: {
    M: { su: 8, rc: 19, reach: 1.15, step: .9, dmg: 1.3, push: .55 }, H: { su: 9, ac: 5, rc: 25, reach: 1.3, dmg: 1.95, push: 1.8 },
    s1: { cost: 1, name: 'Ink', thrown: 1, su: 30, hits: [0], rc: 26, reach: 2.7, step: .3, dmg: 2.3, push: .7, stop: 8, hs: 58, fx: [{ k: 'weak', t: 380 }] },   // it lands on the face, and nobody hits hard with their eyes shut
    s2: { cost: 2, name: 'The Ship In The Tub', su: 36, hits: [0, 24], rc: 36, reach: 1.9, step: .6, dmg: 2.9, push: .3, stop: 10, hs: 44, knock: 1, fx: [{ k: 'crack', t: 400 }] },   // the ship first, and then its tiny cannon
    s3: { cost: 3, name: 'The Seven Seas', len: 220, hits: [150, 186], dmg: 7, knock: 1, stop: 0, fx: [{ k: 'weak', t: 420 }, { k: 'crack', t: 420 }], hit: (w, a, d, last) => { if (last) { a.mem.seen = a.combo; pour(w, a, FULL); } } } } };   // that wave has to go somewhere: the tub is full again

/* how he feels in the hands: wet, loose, and there is always one more arm than you counted */
export const combo = { chain: 6, style: 'Wet slaps, a curl under the chin, and always one more arm.', L: { su: 5, rc: 15, reach: 1, step: .6, dmg: .98, hs: 26, stop: 6 }, U: { name: 'The Curl', su: 7, rc: 16, reach: 1.05, step: .6, dmg: 1, hs: 29, stop: 6 }, early: { U: 1 },
  trick: { seq: 'LLULL', name: 'All Hands', pose: 'spin', line: 'Two slaps, a curl, a slap, and then he spins in the tub with every arm out, and they are knocked down', knock: 1, stop: 14, dmg: 1.7, push: 2, su: 10 } };
export const nature = { immune: ['burn'], fears: ['shock'], why: 'Immune to Burn, he is sitting in a bath. Shock hurts double, for the same reason.' };
export const slip = { name: 'Wet Floor', line: 'The tub slides past on its own puddle, and he looks as if he meant it.', pose: 'slslide', at: 17, len: 32 };
