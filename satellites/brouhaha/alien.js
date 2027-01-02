/* The Alien: the little grey visitor of the old saucer sightings, out on a field trip. He came to study us, landed beside a circus and believes that this is normal.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   He takes notes. Every kind of blow that lands on him gets a tick on the clipboard: light, up, medium, heavy, special. The third tick for one kind and it is
   Understood: that kind does far less to him, and his guard answers it by itself once. The price: while one is Understood, a kind he has no tick for
   hits harder and knocks the page off, and he starts again on a clean one. So mix your blows.
   f.mem.marks is the page, f.mem.known the kind he has understood, f.mem.ready his one free answer, f.mem.nod the ticks the clipboard is up. */
import { addFx, emit, power, shove, strike, stun } from './sim.js';

export const NOTES = { third: 3, known: .3, fresh: 1.25, nod: 46, again: 30 };    // ticks to understand a kind, what is left of an understood blow, what a new one does, how long the clipboard is up, how long before the same kind gets its next tick
export const KINDS = ['L', 'U', 'M', 'H', 'S'], WORDS = { L: 'light', U: 'up', M: 'medium', H: 'heavy', S: 'special' };
export const kindOf = mk => !mk ? '' : mk[0] === 's' ? 'S' : mk === 'L' || mk === 'U' || mk === 'M' ? mk : 'H';   // the last blow of a string, a trick and an ending are all heavy to him
const clean = () => ({ L: 0, U: 0, M: 0, H: 0, S: 0 });
const FREE = { idle: 1, back: 1, block: 1, dash: 1, charge: 1 };
export function note(w, f, k) { const m = f.mem; if (!k || m.known || w.t - m.at[k] < NOTES.again) return; m.at[k] = w.t; m.marks[k]++; m.nod = NOTES.nod; emit(w, 'note', f, { kind: k, n: m.marks[k] });
  if (m.marks[k] >= NOTES.third) { m.known = k; m.ready = 1; m.learnt++; emit(w, 'understood', f, { kind: k, word: WORDS[k] }); } }
function tear(w, f, k) { const m = f.mem; m.marks = f.own.c ? Object.fromEntries(KINDS.map(q => [q, Math.min(1, m.marks[q])])) : clean(); m.known = ''; m.ready = 0; m.torn++; m.nod = 0; emit(w, 'page', f, { kind: k, word: WORDS[k] }); }

export const alien = { name: 'The Alien', kind: 'Brain', rig: 'alien', hp: 1210, atk: 19.4, armor: 30, wide: .8, spd: .98, color: '#f07a2a', tapfx: ['weak'],
  rule: 'He is taking notes', ruleLine: 'Each kind of blow that lands on him gets a tick. Three ticks and he has Understood it: it hardly hurts, and he blocks the next one by himself. Mix your blows. A kind he has not seen hits harder and knocks his page off.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { marks: clean(), at: { L: -999, U: -999, M: -999, H: -999, S: -999 }, known: '', ready: 0, nod: 0, learnt: 0, torn: 0, read: -1, blow: -1 }); },
    tick: (w, f, o) => { const m = f.mem; if (m.nod > 0) m.nod--;
      if (o.st === 'atk' && o.seq !== m.read) { m.read = o.seq; const k = kindOf(o.mk); f.inm = !m.known ? 1 : k === m.known ? NOTES.known : m.marks[k] ? 1 : NOTES.fresh; } },   // read once a blow, so a special of many hits is one answer
    dodge: (w, f, a, mv) => { const m = f.mem; if (!m.known || !m.ready || (a.done && mv.cost) || kindOf(a.mk) !== m.known || !FREE[f.st]) return false;
      m.ready = 0; m.nod = NOTES.nod; emit(w, 'asnoted', f, { kind: m.known }); shove(a, .5); if (mv.breaks) return true; if (f.st !== 'block') { f.st = 'block'; f.dur = 0; f.charge = 0; f.mv = null; } f.t = 99; return false; },   // it is in the notes: his guard is simply there. A heavy would go through a guard, so he is not where it lands
    took: (w, f, o, { how } = {}) => { const m = f.mem; if (how !== 'hit' && how !== 'third' || o.seq === m.blow || f.hp <= 0) return; m.blow = o.seq; const k = kindOf(o.mk);
      if (m.known && k !== m.known && !m.marks[k]) tear(w, f, k); note(w, f, k); },
    exam: (w, f, o) => { const m = f.mem; if (m.known) { m.ready = 1; m.nod = NOTES.nod; return; } const k = KINDS.slice().sort((a, b) => m.marks[b] - m.marks[a])[0]; m.at[k] = -999; note(w, f, k); } },   // his down ending: one more tick beside whatever he knows best, or his free answer back
  counter: { name: 'Please Hold Still', line: 'They hit the empty shirt. He has stepped out of it to have a better look, and he taps them with the pen.', len: 60, at: 38,
    run: (w, f, a, s) => { strike(w, f, a, 1.1 * s); if (a.st === 'ko') return; addFx(w, a, 'weak', 240, f); a.st = 'hit'; a.t = 0; a.dur = 56 * s | 0; } },
  own: [
    { k: 'a', name: 'Sharp Pencil', cost: 1, line: 'His clipboard starts the fight with one tick already under light.' },
    { k: 'b', name: 'A Second Opinion', cost: 2, line: 'Open Wide hits a quarter harder.', mod: { s1: { dmg: 3.5 } } },
    { k: 'c', name: 'Carbon Copy', cost: 2, line: 'When a page is knocked off he still has one tick for everything that was on it.' },
    { k: 'd', name: 'Full Power To The Beam', cost: 3, line: 'Up We Go hits half as hard again.', mod: { s2: { dmg: 3.9 } } }],
  moves: {
    M: { su: 9, rc: 20, reach: 1.1, step: .9, dmg: 1.3 }, H: { su: 11, reach: 1.3, dmg: 1.95 },
    s1: { cost: 1, name: 'Open Wide', su: 24, hits: [0], rc: 30, reach: 1.9, step: .9, dmg: 2.8, push: .5, stop: 11, hs: 46, knock: 1, fx: [{ k: 'weak', t: 360 }, { k: 'healblock', t: 360 }], hit: (w, a, d) => { if (a.id === 'alien' && !a.mem.known) { const k = kindOf(d.mk) || 'L'; a.mem.at[k] = -999; note(w, a, k); } } },   // the thermometer tells him something about whatever they did last
    s2: { cost: 2, name: 'Up We Go', thrown: 1, su: 30, hits: [0, 18, 44], rc: 28, reach: 3.3, dmg: 2.6, push: .1, stop: 6, hs: 40, knock: 1, fx: [{ k: 'poison', t: 420, n: 2 }] },
    s3: { cost: 3, name: 'Visitor', len: 204, hits: [70, 112, 150], dmg: 4.7, knock: 1, stop: 0, fx: [{ k: 'weak', t: 480 }, { k: 'powerlock', t: 300 }] } } };
alien.on.start = (s => (w, f) => { s(w, f); if (f.own.a) f.mem.marks.L = 1; })(alien.on.start);

/* how he feels in the hands: a prod, a tap, a foot that surprises him, and small careful steps between them */
export const combo = { chain: 5, style: 'Prod, tap, sweep. Let them repeat themselves, then grade it.', L: { su: 5, rc: 13, reach: .95, step: .6, dmg: .72, hs: 23, stop: 4 }, U: { name: 'And How Is This', su: 8, rc: 16, reach: 1, step: .6, dmg: .88, hs: 28 }, early: { U: 1 },
  trick: { seq: 'UULU', name: 'Received And Filed', pose: 'stamp', line: 'Stamped three times. Cracked, and down they go', knock: 1, stop: 14, dmg: 1.6, push: .9, su: 9, fx: [{ k: 'crack', t: 420 }] } };
export const nature = { immune: ['weak', 'shock'], fears: ['burn'], why: 'Nothing makes him Weak, he is as weak as he gets already. Shock only tickles: he runs on it. Burn hurts double. It is a very cheap shirt.' };
export const slip = { name: 'Relocation', line: 'A beam lifts him over and sets him down behind them, facing the wrong way. He turns round.', pose: 'slbeam', at: 19, len: 34 };
