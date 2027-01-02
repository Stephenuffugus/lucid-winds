/* Humpty Dumpty, out of the old rhyme and nowhere else: a very large egg who has told everyone he is unbreakable, and has his own wall brought in to prove it.
   All of his rules in one file. f.mem.cracks, 0 to 4: every held heavy and every special that lands on him leaves one where it landed, and it stays for the whole fight.
   Each one makes him hit harder and take more, so he is never safer and never more dangerous than when he is nearly finished. At the fourth the shell opens (f.mem.open).
   The price: nothing takes a crack away but his own third, and that only closes one. The plain answer: step out of the roll, hit him while he rocks, and once he is open be quick. */
import { addFx, emit, strike } from './sim.js';

export const LAST = 4;
const HARD = .06, SOFT = .055, OPEN = .08, ROLL = .13, MOST = .55, REAL = .7, ROCK = 30;   // a crack, either way; the last one, both ways again; what a body width of rolling adds, and the most it can; how far makes it a real roll; how long he rocks
/* where a heavy lands on an egg: the brow, the belly, and the back if that is what he was showing. Each place only once, then the next one along */
const PLACES = ['brow', 'belly', 'back'];
const tune = f => { const n = f.mem.cracks, o = f.mem.open ? OPEN : 0; f.outm = 1 + HARD * n + o; f.inm = 1 + SOFT * n + o; };
export function crack(w, f, from) { const m = f.mem; if (m.cracks >= LAST) return; m.cracks++; if (m.cracks === LAST) { m.open = 1; tune(f); emit(w, 'hatch', f); if (f.own.d) addFx(w, f, 'fury', 900, f, 2); return; }
  const back = from && from.turned || f.turned, want = back ? 'back' : f.st === 'atk' || f.st === 'dash' ? 'belly' : 'brow', at = [want, ...PLACES].find(p => !m.at.includes(p)); m.at.push(at); tune(f); emit(w, 'shell', f, { n: m.cracks, at }); }
/* the king's men, who do their best */
function patch(w, f) { const m = f.mem; if (!m.cracks) return; if (m.open) { m.open = 0; } else m.at.pop(); m.cracks--; m.wrong = (m.wrong || 0) + 1; tune(f); emit(w, 'patch', f, { n: m.cracks }); }

export const humpty = { name: 'Humpty Dumpty', kind: 'Brute', rig: 'humpty', hp: 1230, atk: 17.4, armor: 60, wide: .95, spd: .94, color: '#5fb8c9',
  rule: 'Perfectly fine', ruleLine: 'Every held heavy and every special that lands leaves a crack, and it stays all fight. Each crack makes him hit harder and take more. At the fourth the shell opens.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { cracks: 0, at: [], open: 0, wrong: 0, cseq: -1, ran: 0, mseq: -1, met: -1, rocked: -1 }); tune(f); },
    took: (w, f, o, { how }) => { if (how !== 'hit' && how !== 'third' || !/^(H|s[123])$/.test(o.mk) || f.mem.cseq === o.seq || f.st === 'ko') return; f.mem.cseq = o.seq; crack(w, f, o); },
    medium: (w, f) => { f.mem.met = f.seq; }, guarded: (w, f) => { f.mem.met = f.seq; },
    tick: (w, f, o) => { const m = f.mem;
      if (f.st === 'stun' && f.t < 3 && o.mk === 'H' && o.st === 'atk' && m.cseq !== o.seq) { m.cseq = o.seq; crack(w, f, o); }   // a heavy through his guard has landed too
      if (f.st === 'dash') { if (f.t <= 1) { m.ran = 0; m.was = f.x; } m.ran += Math.abs(f.x - (m.was ?? f.x)); m.was = f.x; return; }
      if (f.st !== 'atk' || f.mk !== 'M') { if (f.st !== 'atk') m.ran = 0; return; }
      if (m.mseq !== f.seq) { m.mseq = f.seq; m.roll = m.ran; if (m.ran > .05) f.mv = Object.assign({}, f.mv, { dmg: f.mv.dmg * (1 + Math.min(f.own.a ? MOST + .25 : MOST, m.ran * ROLL * (f.own.a ? 1.3 : 1))), hs: (f.mv.hs || 25) + (m.ran > 2 ? 5 : 0) }); m.ran = 0; }
      /* a roll that met nobody goes on over, and he is on his back with his feet in the air */
      if (m.roll > REAL && m.met !== f.seq && m.rocked !== f.seq && f.t > f.mv.su + f.mv.ac) { m.rocked = f.seq; f.mv = Object.assign({}, f.mv, { rc: f.mv.rc + (f.own.c ? ROCK / 2 : ROCK) }); emit(w, 'rock', f); } } },
  counter: { name: 'Hard Boiled', line: 'He shuts his eyes and lets them. They hit the shell as hard as they can, then spend a while shaking their own hand.', len: 50, at: 20,
    run: (w, f, a, s) => { strike(w, f, a, .62 * s); if (a.st === 'ko') return; addFx(w, a, 'weak', 360, f); a.kx = 0; a.st = 'hit'; a.t = 0; a.dur = 58 * s | 0; } },
  own: [
    { k: 'a', name: 'Long Run Up', cost: 1, line: 'A roll gains more with every step of the way.' },
    { k: 'b', name: 'Plenty More Wall', cost: 2, line: 'He throws two bricks, not one.', mod: { s1: { hits: [0, 13], dmg: 1.75 } } },
    { k: 'c', name: 'Flat On One Side', cost: 2, line: 'After a missed roll he rocks for half as long.' },
    { k: 'd', name: 'Bad Egg', cost: 3, line: 'When the shell opens, the chick comes out with two Fury.' }],
  moves: {
    M: { reach: 1.1, rc: 18 }, H: { su: 9, reach: 1.25, dmg: 1.95 },
    s1: { cost: 1, name: 'One Brick', thrown: 1, su: 24, hits: [0], rc: 26, reach: 3.5, dmg: 2.55, push: .6, stop: 10, hs: 34, knock: 1, fx: [{ k: 'crack', t: 360 }] },
    s2: { cost: 2, name: 'All The King\'s Horses', thrown: 1, su: 30, hits: [0, 9, 18, 29], rc: 26, reach: 3.2, dmg: 1.9, push: .1, stop: 6, hs: 32, knock: 1, fx: [{ k: 'weak', t: 360, p: .5 }] },
    s3: { cost: 3, name: 'The Great Fall', len: 190, hits: [88, 104], dmg: 6.6, knock: 1, stop: 0, start: (w, f) => patch(w, f), fx: [{ k: 'crack', t: 420, n: 2 }] } } };

/* how he feels in the hands: two short gloves and then all of him */
export const combo = { chain: 5, style: 'Two short gloves, and then the whole egg.', L: { su: 5, rc: 15, reach: .95, step: .75, dmg: .9, hs: 24, stop: 5 }, U: { name: 'Chin Check', su: 8, rc: 16, reach: .95, step: .85, dmg: 1, hs: 29 }, early: { U: 1 },
  trick: { seq: 'ULUU', name: 'Over Easy', pose: 'bounce', line: 'Cracks their armor twice, and they go down', knock: 1, stop: 15, dmg: 1.75, push: .9, su: 9, fx: [{ k: 'crack', t: 420, n: 2 }] } };
export const nature = { immune: ['bleed'], fears: ['burn'], why: 'Immune to Bleed: he says that is not yolk. Burn hurts double: he knows what happens to eggs in a pan.' };
/* He is round. He goes round */
export const slip = { name: 'Round The Back', line: 'He tucks his feet in, rolls round behind them, and stands up straightening his tie.', pose: 'sltuck', at: 19, len: 34 };
