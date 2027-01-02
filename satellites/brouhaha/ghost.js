/* The Ghost: a grand old house ghost. Four hundred years of haunting the same stairs, and nobody has ever once been scared. He takes it personally.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   He drifts. Lights, ups and mediums go through him while he does. To touch anybody he has to turn solid, and his edge goes hard and bright first.
   f.mem.drift is how much haunting he has left, in ticks. It runs down while he is thin, a blow that goes through him costs a piece of it, and only a blow of his own that lands brings any back.
   At nothing he is worn solid and stays so until he hits somebody. f.mem.firm counts the ticks he is still solid after a blow. f.mem.solid is 1 or 0 and is the truth for rules and picture both:
   he is never thin while his edge is bright, and never solid while it is not. */
import { addFx, emit, shove, strike, swap } from './sim.js';

export const HAUNT = { full: 300, pass: 75, touch: 60, firm: 20, late: 9 };   // all of his drift, what one blow through him costs, what one of his own brings back, how long he stays solid after a blow or after being hit, and the same for the card that shortens it
const THIN = { idle: 1, walk: 1, dash: 1, back: 1, block: 1 };                   // what he can do without being there. A heavy held back needs hands, and so does every blow
const CATCH = 8;                                                                 // the first ticks of a guard are a catch, for him as for everybody: that one he takes in both hands
const HARD = mv => mv.breaks || mv.cost;                                         // a heavy is a whole person coming through a door. That he feels
export const isSolid = f => f.mem.drift <= 0 || f.mem.firm > 0 || !!f.cue || f.ready > 0 || !THIN[f.st];
const see = (w, f) => { const m = f.mem, s = isSolid(f) ? 1 : 0; if (s !== m.solid) { m.solid = s; emit(w, s ? 'firm' : 'thin', f, {}); } };
const haunt = (w, f, n) => { const m = f.mem, was = m.drift; m.drift = Math.min(HAUNT.full, m.drift + n); if (was <= 0 && m.drift > 0) emit(w, 'haunt', f, {}); };

export const ghost = { name: 'The Ghost', kind: 'Spook', rig: 'ghost', hp: 1100, atk: 15.9, armor: 10, wide: .8, spd: 1, color: '#7fb08a', tapfx: ['burn'],
  rule: 'Nobody home', ruleLine: 'Lights, ups and mediums go through him while he drifts. He turns solid to hit, and a moment after: wait for the bright edge, or use a heavy. Drift runs out, and only landing a blow brings it back.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { drift: HAUNT.full, firm: 0, solid: 0, passed: 0, worn: 0 }); },
    tick: (w, f) => { const m = f.mem; if (w.over) { m.solid = 1; return; } const away = THIN[f.st] && !f.cue && !(f.ready > 0);
      if (!away) m.firm = f.own.b ? HAUNT.late : HAUNT.firm; else if (m.firm > 0) m.firm--; else if (m.drift > 0 && !w.intro) { if (--m.drift <= 0) { m.drift = 0; m.worn++; emit(w, 'worn', f, {}); } }
      see(w, f); },
    dodge: (w, f, a, mv) => { const m = f.mem; if (isSolid(f) || HARD(mv) || f.y > .02 || f.st === 'block' && f.t <= CATCH) return false; if (m.past !== a.seq) { m.past = a.seq; m.passed++; m.drift = Math.max(0, m.drift - (f.own.a ? HAUNT.pass * .6 : HAUNT.pass)); emit(w, 'through', f, {}); if (!m.drift) { m.worn++; emit(w, 'worn', f, {}); } } return true; },
    light: (w, f) => haunt(w, f, HAUNT.touch), medium: (w, f) => haunt(w, f, HAUNT.touch * 1.5), ender: (w, f) => haunt(w, f, HAUNT.touch * 2),
    chill: (w, f, o) => { haunt(w, f, HAUNT.full); addFx(w, o, 'weak', 240, f); } },   // his down ending: all of his drift back, and a cold hand
  counter: { name: 'Nobody In It', line: 'Their fist goes into the sheet and there is nobody in it. It ties itself in a bow over their head, and he taps them on the shoulder.', len: 60, at: 36,
    run: (w, f, a, s) => { strike(w, f, a, 1.05 * s); if (a.st === 'ko') return; haunt(w, f, HAUNT.full); addFx(w, a, 'powerlock', 240, f); a.st = 'hit'; a.t = 0; a.dur = 54 * s | 0; } },
  own: [
    { k: 'a', name: 'Draughty House', cost: 1, line: 'A blow that goes through him costs him less.' },
    { k: 'b', name: 'Loose Threads', cost: 2, line: 'After a blow he is thin again in half the time.' },
    { k: 'c', name: 'Finders Keepers', cost: 2, line: 'I Beg Your Pardon leaves them Cracked twice.', mod: { s2: { fx: [{ k: 'crack', t: 360, n: 2 }, { k: 'powerlock', t: 240 }] } } },
    { k: 'd', name: 'A Longer Chain', cost: 3, line: 'The Good Chains hit half as hard again.', mod: { s1: { dmg: 3.3 } } }],
  moves: {
    M: { su: 10, rc: 20, reach: 1.25, step: .9, dmg: 1.15, fx: [{ k: 'burn', t: 260 }] }, H: { su: 11, reach: 1.35, dmg: 2 },
    s1: { cost: 1, name: 'The Good Chains', thrown: 1, su: 26, hits: [0, 20], rc: 28, reach: 3.1, dmg: 2.2, push: .15, stop: 9, hs: 40, knock: 1, hit: (w, a) => haunt(w, a, HAUNT.full), fx: [{ k: 'weak', t: 360 }, { k: 'burn', t: 300 }] },
    s2: { cost: 2, name: 'I Beg Your Pardon', thrown: 1, su: 32, hits: [0, 26], rc: 28, reach: 3.2, dmg: 3.7, push: .2, stop: 9, hs: 44, knock: 1, hit: (w, a, d, last) => { if (last) haunt(w, a, HAUNT.full); }, fx: [{ k: 'crack', t: 360 }, { k: 'powerlock', t: 240 }] },
    s3: { cost: 3, name: 'Boo', len: 204, hits: [112, 150], dmg: 7, knock: 1, stop: 0, hit: (w, a) => haunt(w, a, HAUNT.full), fx: [{ k: 'weak', t: 480, n: 2 }, { k: 'powerlock', t: 300 }] } } };

/* how he feels in the hands: a cold flick of the cuff, a sleeve, a yard of chain. Slow to start, long, and gone again after */
export const combo = { chain: 5, style: 'Drift in, turn solid, and make it count. Standing still wears you out.', L: { su: 6, rc: 13, reach: 1.05, step: .65, dmg: .76, hs: 24, stop: 4 }, U: { name: 'Mind The Ruff', su: 8, rc: 16, reach: 1, step: .6, dmg: .88, hs: 28 }, early: { U: 1 },
  trick: { seq: 'LUUU', name: 'The Bell Pull', pose: 'bell', line: 'He pulls a bell rope that is not there. Something heavy answers it, and down they go', knock: 1, stop: 14, dmg: 1.6, push: .9, su: 10, fx: [{ k: 'weak', t: 300 }, { k: 'burn', t: 200 }], hit: (w, a) => haunt(w, a, HAUNT.full) } };
export const nature = { immune: ['bleed', 'poison'], fears: ['burn'], why: 'Immune to Bleed and Poison: there is nobody in there to have any. Burn hurts double. It is a very old sheet.' };
export const slip = { name: 'By The Back Stairs', line: 'He goes down through the floor as if there were steps there, and comes up behind them on the other flight.', pose: 'slstair', at: 18, len: 34 };
