/* The Pied Piper. The best rat catcher in the land, and nobody has ever paid him. He carries the bill.
   RULE, THE TUNE. Every attack is a note: light, up, medium, heavy, special, or the last blow of a combo. A note he has not played yet, landed, calls a rat to his heels, three at most.
   With three behind him his next heavy brings them along: it lands, they pile on, and they wander off afterwards. That heavy does not break a guard, so a block answers it, and blocked rats go too.
   The price: the same note twice running is a wrong one, he winces and a rat leaves. A heavy that lands on him scares one off as well.
   f.mem.notes is the tune so far, one rat for each note. f.mem.rats is how many follow him, f.mem.pile the ticks they are climbing, f.mem.wince the ticks he is hearing it. Nothing here ever moves the other one or touches a thumb. */
import { addFx, emit, nip, shove, strike, stun } from './sim.js';

export const TUNE = { most: 3, wince: 34, pile: 44, rest: 240, bites: [5, 13, 21], tooth: .5, all: 1.34, far: 1.35 };   // tooth: one rat landing on them, beside one of his blows. all: how much harder the heavy lands that brings them. far: how much further it reaches, they run ahead of him
export const note = mk => !mk ? '' : mk[0] === 's' ? 'S' : mk === 'L' || mk === 'U' || mk === 'M' || mk === 'H' ? mk : 'E';
const count = f => f.mem.rats = f.mem.notes.length;
function call(w, f, k) { const m = f.mem; if (m.notes.length >= TUNE.most || m.notes.includes(k)) return; m.notes.push(k); emit(w, 'rat', f, { n: count(f) }); if (m.rats === TUNE.most) emit(w, 'tune', f); }
function leave(w, f, why) { const m = f.mem; if (!m.notes.length) return; m.notes.pop(); emit(w, 'ratgone', f, { n: count(f), why }); }
function heard(w, f, k) { const m = f.mem, same = k === m.last; m.last = k; m.quiet = TUNE.rest; if (!same) return call(w, f, k);
  m.wince = TUNE.wince; emit(w, 'sour', f); if (f.own.a && !(m.pardon > 0)) { m.pardon = 480; return; } leave(w, f, 'sour'); }

export const piper = { name: 'The Pied Piper', kind: 'Trickster', rig: 'piper', hp: 1300, atk: 20.2, armor: 40, wide: 1, spd: 1, color: '#9cc62a',
  rule: 'He plays, they follow', ruleLine: 'Every different attack that lands calls a rat to his heels. With three, his next heavy brings them all, and you can block it. The same attack twice running is a wrong note, and a rat leaves.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { notes: f.own.c ? ['0'] : [], rats: 0, last: '', quiet: 0, wince: 0, pile: 0, pardon: 0, seen: 0, told: 0, out: 0, hurt: -1 }); count(f); },
    tick: (w, f, o) => { const m = f.mem;
      if (m.wince > 0) m.wince--; if (m.pardon > 0) m.pardon--; if (m.quiet > 0 && --m.quiet === 0) m.last = '';
      if (f.st === 'atk' && f.seq !== m.seen) { m.seen = f.seq; m.out = f.mk === 'H' && m.rats >= TUNE.most ? 1 : 0; if (m.out) { f.mv = Object.assign({}, f.mv, { breaks: 0, reach: f.mv.reach * TUNE.far, dmg: f.mv.dmg * TUNE.all * (1 + .5 * f.charge) }); emit(w, 'rats', f); } }
      if (f.st !== 'atk') m.out = 0;
      if (f.st === 'atk' && f.clean && m.told !== f.seq) { m.told = f.seq; if (m.out) { m.out = 0; m.pile = TUNE.pile; m.notes = []; count(f); m.last = 'H'; emit(w, 'pileon', f); } else heard(w, f, note(f.mk)); }
      if (m.pile > 0) { const t = TUNE.pile - --m.pile; if (TUNE.bites.includes(t) && o.st !== 'ko') { emit(w, 'ratbite', f, { n: TUNE.bites.indexOf(t) }); nip(w, f, o, TUNE.tooth); } } },
    guarded: (w, f) => { const m = f.mem; if (!m.out) return; m.out = 0; m.notes = []; count(f); emit(w, 'scatter', f); },
    took: (w, f, o, { how } = {}) => { if (how !== 'hit' || f.hp <= 0 || o.st !== 'atk' || note(o.mk) !== 'H' || f.mem.hurt === o.seq) return; f.mem.hurt = o.seq; leave(w, f, 'scared'); } },
  counter: { name: 'Hat Trick', line: 'Catches it in his hat. Looks inside for a coin. Slaps them with the hat.', len: 62, at: 40, run: (w, f, a, s) => { strike(w, f, a, 1.2 * s); if (a.st === 'ko') return; shove(a, .9 * s); stun(w, a, 54 * s | 0); } },
  own: [
    { k: 'a', name: 'Practice', cost: 1, line: 'A wrong note scares nobody off, once every eight seconds.' },
    { k: 'b', name: 'Bigger Lungs', cost: 2, line: 'The Wrong Note is louder, and hurts more.', mod: { s1: { dmg: 3.1, push: 2.2 } } },
    { k: 'c', name: 'Old Friends', cost: 2, line: 'He starts with one rat already behind him.' },
    { k: 'd', name: 'With Interest', cost: 3, line: 'The Bill has grown.', mod: { s2: { dmg: 1.5 } } }],
  moves: {
    L: { reach: 1 }, M: { su: 6, rc: 18, reach: 1.25, step: .9, dmg: 1.15, push: .4 }, H: { su: 8, ac: 5, rc: 25, reach: 1.35, dmg: 1.8 },
    s1: { cost: 1, name: 'The Wrong Note', su: 26, hits: [0], rc: 26, reach: 3.1, dmg: 2.55, push: 1.4, stop: 12, hs: 52, fx: [{ k: 'weak', t: 360 }] },
    s2: { cost: 2, name: 'The Bill', thrown: 1, su: 28, hits: [0, 10, 20, 30, 44], rc: 28, reach: 3, dmg: 1.24, push: .06, stop: 4, hs: 34, knock: 1, fx: [{ k: 'powerlock', t: 300 }] },
    s3: { cost: 3, name: 'Once Round The Town', len: 212, hits: [64, 94, 152], dmg: 4.5, knock: 1, stop: 0, fx: [{ k: 'crack', t: 360 }] } } };

export const combo = { chain: 6, style: 'Light, up, light, up. It is nearly a tune. End it on a light and he hooks their ankle.',
  L: { su: 5, rc: 14, reach: 1, step: .6, dmg: .82, hs: 25, stop: 5 }, U: { name: 'Up The Scale', su: 7, rc: 16, reach: 1.05, step: .6, dmg: .92, hs: 29, stop: 6 }, early: { U: 1 },
  trick: { seq: 'LULUL', name: 'Pay The Piper', pose: 'hook', line: 'Hooks an ankle and knocks them down, with his other hand already out', knock: 1, stop: 14, dmg: 1.6, push: .5, su: 9 } };
export const nature = { immune: ['poison'], fears: ['burn'], why: 'Immune to Poison, he has handled every kind there is. Burn hurts double. He is mostly paper and a wooden pipe.' };
export const slip = { name: 'Follow Me', line: 'Plays two notes and skips round behind them on his toes, as if they had asked him to.', pose: 'slskip', at: 18, len: 33 };
