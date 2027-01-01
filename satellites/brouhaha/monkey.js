/* The Monkey King, out of Journey to the West, a book of the sixteenth century. Born from a stone, made himself king, fought all of heaven, and has not stopped mentioning it.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   f.mem.hair, 0 to 4, counts the blows that landed since his last plucked hair. The fifth sends a small copy of him after it, and the copy strikes once on its own.
   The price is the gold band on his head. Blocked four times running, or ending three attacks running the same way, and it tightens: no Power for a moment, and he holds his head. */
import { addFx, emit, nip, stacks, strike, stun } from './sim.js';

export const HAIRS = 5, WALL = 4, SAME = 3, ACHE = 46, LOCK = 210;   // blows for a copy, blocks running, the same ending running, ticks he holds his head, ticks without Power
const SPD = 1.06, HEAVY = .3;                                         // his pace, and how much of it each coat of Stone takes: he began as one, and it remembers him
const COPY = .95, LAG = 16;                                           // what the copy's one blow is worth, and how long after the blow it lands
const copy = (w, f) => { f.mem.copy = LAG; f.mem.copies++; emit(w, 'onemore', f, { at: LAG, n: f.mem.copies }); };
export function pluck(w, f, n = 1) { const m = f.mem; m.wall = 0; m.hair += n; if (m.hair >= (f.own.a ? HAIRS - 1 : HAIRS)) { m.hair = 0; copy(w, f); } }
const band = (w, f, why) => { f.mem.wall = f.mem.same = 0; f.mem.last = ''; f.mem.ache = 1; f.mem.why = why; };
/* one attack is a whole string, and what it ends with is its name. Five quick hands in a row are one attack, not five the same */
const ENDS = k => k === 'E' || k === 'H' || k[0] === 'R' || k[0] === 'F' || k[0] === 's';

export const monkey = { name: 'The Monkey King', kind: 'Trickster', rig: 'king', hp: 1200, atk: 17.9, armor: 70, wide: .8, spd: SPD, color: '#c9982c',
  rule: 'One hair, one more of me', ruleLine: 'Every fifth blow he lands, a plucked hair becomes a small copy of him and strikes once more. Block him four times running, or let him end three attacks the same way, and the gold band tightens: no Power.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { hair: 0, wall: 0, same: 0, last: '', ache: 0, copy: 0, copies: 0, seen: f.seq, tight: 0, pw: 0 }); },
    soak: (w, f, k) => k === 'bleed' && stacks(f, 'bleed') > 0,       // one cut at a time gets through all that gold
    vain: (w, f) => pluck(w, f, 2),                                   // his down ending: he signs for them, and a hair comes loose
    light: (w, f) => pluck(w, f), medium: (w, f) => pluck(w, f), ender: (w, f) => pluck(w, f),
    guarded: (w, f) => { if (++f.mem.wall >= WALL + (f.own.c ? 2 : 0)) band(w, f, 'wall'); else emit(w, 'bandnear', f, { n: f.mem.wall }); },
    tick: (w, f, o) => { const m = f.mem; f.spd = SPD - HEAVY * stacks(f, 'stone'); if (m.tight > 0) m.tight--;
      if (f.pw <= m.pw - 10 && f.st !== 'atk' && o.st === 'atk') { f.pw = m.pw; if (!m.copy) copy(w, f); } m.pw = f.pw;   // he robbed heaven. Take his Power and he has it back, and sends somebody
      if (w.over) { m.copy = 0; return; }
      if (f.st === 'atk' && f.seq !== m.seen) { m.seen = f.seq; if (ENDS(f.mk)) { m.same = f.mk === m.last ? m.same + 1 : 1; m.last = f.mk; if (m.same >= SAME) band(w, f, 'same'); } }
      if (m.ache && f.st === 'idle') { m.ache = 0; m.tight = ACHE; addFx(w, f, 'powerlock', LOCK); stun(w, f, ACHE); emit(w, 'band', f, { why: m.why }); }   // it waits for the end of the blow he is in
      if (m.copy > 0 && --m.copy === 0) { if (o.st === 'ko') return; nip(w, f, o, COPY); emit(w, 'copyhit', f, {}); } } },
  counter: { name: 'That Was A Hair', line: 'They have hit a copy. It turns back into a hair, and he taps them on the shoulder with the staff.', len: 54, at: 32,
    run: (w, f, a, s) => { strike(w, f, a, 1.15 * s); if (a.st === 'ko') return; pluck(w, f, 2); a.st = 'hit'; a.t = 0; a.dur = 58 * s | 0; } },
  own: [
    { k: 'a', name: 'A Fine Head Of Hair', cost: 1, line: 'A copy comes every fourth blow.' },
    { k: 'b', name: 'Eight Tons Of Staff', cost: 2, line: 'Seventy Two Changes ends with the whole weight of the staff.', mod: { s1: { dmg: 1.62 } } },
    { k: 'c', name: 'A Looser Band', cost: 2, line: 'The band puts up with six blocks running, not four.' },
    { k: 'd', name: 'Equal Of Heaven', cost: 3, line: 'A Handful Of Hairs hits half as hard again.', mod: { s2: { dmg: 2.18 } } }],
  moves: {
    M: { su: 10, reach: 1.45, dmg: 1.3 }, H: { su: 10, reach: 1.55, dmg: 2 },
    s1: { cost: 1, name: 'Seventy Two Changes', su: 26, hits: [0, 15, 30, 48], rc: 24, reach: 2.5, dmg: 1.1, push: .12, stop: 7, hs: 34, knock: 1, fx: [{ k: 'crack', t: 220 }] },
    s2: { cost: 2, name: 'A Handful Of Hairs', thrown: 1, su: 32, hits: [0, 7, 14, 21, 28, 40], rc: 24, reach: 3.1, dmg: 1.45, push: .1, stop: 4, hs: 30, knock: 1, fx: [{ k: 'weak', t: 300 }] },
    s3: { cost: 3, name: 'The End Of The World', len: 190, hits: [76, 104, 138], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }, { k: 'weak', t: 360 }] } } };

/* how he feels in the hands: five quick ones, and the up that is not where you thought. Up, light, up, light, and there are two of him */
export const combo = { chain: 5, style: 'Quick hands, then the staff from much too far away. Never end two the same.', L: { su: 4, rc: 13, reach: .95, step: .7, dmg: .68, hs: 24, stop: 4 }, U: { name: 'Tail Flick', su: 9, rc: 17, reach: .95, step: .8, dmg: .9, hs: 28 }, early: { U: 1 },
  trick: { seq: 'ULUL', name: 'Two Of Me', pose: 'two', line: 'A copy at once, and they go down between the pair of them', knock: 1, stop: 14, dmg: 1.5, push: .8, su: 8, fx: [{ k: 'healblock', t: 90 }, { k: 'weak', t: 240 }], hit: (w, a) => { a.mem.hair = 99; } } };
export const nature = { immune: ['crack'], fears: ['burn'], why: 'His gold armor cannot be Cracked. Burn hurts double: forty nine days in a furnace, and he still talks about the smoke.' };
export const slip = { name: 'Cloud Seat', line: 'He somersaults over them on a small cloud. They turn round, and he is sitting on it.', pose: 'slsit', at: 17, len: 34 };
