/* The Big Bad Wolf, out of the old nursery tales: three pigs, a red hood, a grandmother's bed. He has lost every story he was ever in and he can explain each one.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   f.mem.puff, 0 to 3, is how full his chest is. He breathes in while nobody is busy, and it is plain to see. Full, his next heavy is a blow of air that carries them to the boards.
   The price: one clean hit while the chest is full and he coughs the whole of it out and stands there.
   f.mem.scent, 0 to 3, is how much they Bleed, in steps the eye can see. Each step his blows are harder. */
import { addFx, emit, shove, stacks, strike, stun } from './sim.js';

export const HUFF = 46, FULL = 3, COUGH = 50, SCENT = [0, .03, .17, .3, .4, .5], HUNGRY = 5, PACE = 1.04, STONES = .42, SULK = .44, MOPE = .8, STRIDE = 2.4;             // ticks for one huff, huffs in a full chest, ticks he stands coughing, what each step of the scent adds
const CALM = { idle: 1, back: 1, block: 0, charge: 0 };                // what he can breathe in during
const ONEPART = { monster: 1, monkey: 1 };                         // they bleed from one part at a time, and there is less of it to smell
const nose = n => n > 3 ? 3 : n > 1 ? 2 : n > 0 ? 1 : 0;
const need = f => f.own && f.own.a ? FULL - 1 : FULL;
export const full = f => f.mem.puff >= need(f);
const fill = (w, f, n = 1) => { const m = f.mem; if (full(f)) return; m.puff = Math.min(need(f), m.puff + n); m.air = 0; emit(w, 'huff', f, { n: m.puff, full: full(f) ? 1 : 0 }); };
const nipAt = (w, f, o) => { addFx(w, o, 'bleed', 120, f); emit(w, 'coattail', f, {}); };
const BREATH = { breath: 1, name: 'And Blow The House Down', reach: 2.7, dmg: 2.5, push: 9, hs: 46, stop: 9, step: 0, hit: (w, a, d) => { if (d.st !== 'hit') shove(a, -Math.min(STRIDE, Math.max(0, .3 - a.x * a.dir))); } };   // he strides after it, or the boards are too far off to see. What his heavy becomes

export const wolf = { name: 'The Big Bad Wolf', kind: 'Beast', rig: 'wolf', hp: 1240, atk: 18.9, armor: 30, wide: .8, spd: PACE, color: '#6f87a6', tapfx: ['bleed'],
  rule: 'He will huff, and he will puff', ruleLine: 'Left alone he breathes in, three huffs. With a full chest his heavy blows them to the boards, and one clean hit makes him cough it all out. While they Bleed he can smell it, and he hits harder.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { puff: 0, air: 0, cough: 0, hack: 0, scent: 0, seen: f.seq, blown: 0, starved: 0 }); },
    refused: (w, f, o, k) => { if (k === 'bleed' && o.def.immune.includes(k) && f.mem.starved < HUNGRY) { f.mem.starved++; emit(w, 'starved', f, { n: f.mem.starved }); } },   // nothing in there to smell. Every bite that gives him nothing leaves him hungrier, and that is no better for them
    light: (w, f, o) => { if (f.chain === 3 && !(ONEPART[o.id] && f.hist.endsWith('UL'))) nipAt(w, f, o); },       // the third paw is teeth, and it takes the coat tail. Somebody who bleeds from one part at a time keeps it for the end of All The Better, or its two would be refused
    took: (w, f, o, { how } = {}) => { const m = f.mem; m.air = 0; if ((how === 'hit' || how === 'nip') && full(f) && !(f.mv && f.mv.breath && f.st === 'atk')) m.hack = 1; },
    excuse: (w, f) => fill(w, f, 2),                                  // his down ending: he explains himself, and gets his breath back while he is at it
    tick: (w, f, o) => { const m = f.mem, s = Math.max(nose(stacks(o, 'bleed') / (ONEPART[o.id] ? 2 : 1)), m.starved); if (s > m.scent) emit(w, 'scent', f, { n: s }); m.scent = s; f.outm = (1 + SCENT[s]) * (stacks(f, 'powerlock') ? SULK : 1) * (stacks(f, 'healblock') ? MOPE : 1); f.spd = PACE - STONES * stacks(f, 'stone');   // somebody filled him up with stones once, and he still goes slowly at the thought
      if (w.over) return;
      if (m.cough > 0) m.cough--;
      if (m.hack && f.hp > 0 && f.st !== 'ko') { m.hack = 0; m.puff = 0; m.cough = f.own.c ? COUGH >> 1 : COUGH; stun(w, f, m.cough); emit(w, 'cough', f, {}); }
      if (f.st === 'atk' && f.seq !== m.seen) { m.seen = f.seq; if (f.mk === 'H' && full(f)) { m.puff = 0; m.air = 0; m.blown++; f.mv = Object.assign({}, f.mv, BREATH); emit(w, 'blow', f, {}); } }
      if (CALM[f.st] && !m.cough && !full(f)) { if (++m.air >= HUFF) fill(w, f); } } },
  counter: { name: 'What Big Teeth', line: 'What big eyes. What big ears. What big teeth. They shut just short, and that is quite enough.', len: 62, at: 40,
    run: (w, f, a, s) => { strike(w, f, a, 1.15 * s); if (a.st === 'ko') return; fill(w, f); a.st = 'hit'; a.t = 0; a.dur = 58 * s | 0; } },
  own: [
    { k: 'a', name: 'Big Lungs', cost: 1, line: 'Two huffs fill his chest, not three.' },
    { k: 'b', name: 'Little Pig, Little Pig', cost: 2, line: 'A Small Huff hits a quarter harder.', mod: { s1: { dmg: 3.5 } } },
    { k: 'c', name: 'A Cough Drop', cost: 2, line: 'When his breath is knocked out of him he is over it in half the time.' },
    { k: 'd', name: 'By The Hair Of Your Chin', cost: 3, line: 'Huff And Puff hits half as hard again.', mod: { s2: { dmg: 2.9 } } }],
  moves: {
    M: { su: 9, reach: 1.25, dmg: 1.2, step: .8 }, H: { su: 9, reach: 1.35, dmg: 1.95 },
    s1: { cost: 1, name: 'A Small Huff', thrown: 1, su: 30, hits: [0], rc: 28, reach: 3, dmg: 2.8, push: 2.4, stop: 11, hs: 40, knock: 1, fx: [{ k: 'weak', t: 300 }] },
    s2: { cost: 2, name: 'Huff And Puff', thrown: 1, su: 32, hits: [0, 12, 24, 42], rc: 26, reach: 3.2, dmg: 1.95, push: .12, stop: 5, hs: 32, knock: 1, hit: (w, a, d, last) => { if (last) shove(d, 2.2); }, fx: [{ k: 'crack', t: 360 }, { k: 'healblock', t: 300 }] },
    s3: { cost: 3, name: 'Three Houses', len: 206, hits: [64, 100, 146], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'bleed', t: 480, n: 2 }, { k: 'weak', t: 360 }] } } };

/* how he feels in the hands: loping, polite, and the third one has teeth in it. Up, light, up, and all the better to hit them with */
export const combo = { chain: 4, style: 'Two paws, a nip, a paw. Step back for a breath, then blow.', L: { su: 5, rc: 14, reach: .95, step: .6, dmg: .8, hs: 24, stop: 4 }, U: { name: 'After You', su: 8, rc: 16, reach: 1, step: .6, dmg: .92, hs: 28 }, early: { U: 1 },
  trick: { seq: 'ULU', name: 'All The Better', pose: 'better', line: 'Two Bleeds, and both paws put them down', knock: 1, stop: 14, dmg: 1.55, push: .9, su: 9, fx: [{ k: 'bleed', t: 420, n: 2 }] } };
export const nature = { immune: ['bleed', 'shock'], fears: ['poison'], why: 'Cannot Bleed: under the fur there is only more fur. Shock just makes it stand on end. Poison hurts double: he will eat anything. Lock his Power or his healing and he sulks, and hits softer.' };
export const slip = { name: 'Do Excuse Me', line: 'He steps round behind them, straightens his nightcap and bows.', pose: 'slbow', at: 17, len: 34 };
