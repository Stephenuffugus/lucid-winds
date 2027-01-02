/* Robin Hood, out of the old ballads and nobody's film. In the ballads he picks fights with tinkers, potters and a man on a bridge, loses a surprising number of them, and offers the winner a job.
   All of his rules in one file. cast.js, combos.js and fighters.js each take their row from here by one line.
   f.mem.purse, 0 to 3, is how many coins he has off them, and the purse on his belt is that big. f.mem.held is the Power in it, f.mem.marks the good marks.
   Full, his next heavy spends the lot: the Power is his, the marks are his, and the glove hits for what was in the purse.
   The price: a heavy on him while it is full and the seam goes. They get all of it back, with a coin on top.
   He robs the rich. The more health they have over him the harder he hits, and when he is the rich one he hits softer.
   He can never take what is not there. Against somebody with nothing he is a man in a green hood. */
import { addFx, emit, power, stacks, strike, wipe } from './sim.js';

export const COINS = 3, LIFT = 9, TOP = 12, SPEND = .3, RICH = .18, FAT = 16;    // coins in a full purse, Power in one coin, what the burst pays them on top, what the spent purse adds to the glove, and more for each mark in it, Power in a coin of somebody he catches off guard
const PACE = 1.06;
export const RULE = { rich: 1.6, up: 1.45, low: .75, stone: .3 };   // he robs the rich: how much harder he hits somebody with more health than he has, and softer somebody with less, each with its end
export const full = f => f.mem.purse >= COINS;
/* a long bow was for getting supper: his arrows and the glove hit these harder. The wolf has read about him, and ducks */
const WILD = { goose: 1.68, bigfoot: 1.5, wolf: 1.22, monkey: 1.08, mummy: 1.25 };
/* and what comes away with it, from the two who carry something loose: one hair off the Monkey King, and the blur off Bigfoot, who is suddenly very clear */
const POCKET = { monkey: o => { o.mem.hair = Math.max(0, (o.mem.hair | 0) - 2); }, bigfoot: o => { o.blur = 0; } };
/* one coin: what Power they have up to a coin's worth, and the newest good mark on them. Nothing there, nothing taken */
export function lift(w, f, o, n = 1) { const m = f.mem; if (full(f)) return 0; const p = Math.min(o.pw, (f.own && f.own.a ? FAT : LIFT) * n), b = wipe(w, o, 1)[0]; if (p < 1 && !b) { emit(w, 'nothing', f, {}); return 0; }
  if (p >= 1) { power(w, o, -p); m.held += p; } if (b) m.marks.push({ k: b.k, t: Math.min(b.t, 480), n: b.n || 1 });
  const q = POCKET[o.id]; if (q) q(o);
  m.purse = Math.min(COINS, m.purse + n); emit(w, 'lift', f, { n: m.purse, full: full(f) ? 1 : 0, fx: b ? b.k : '' }); return 1; }
const empty = m => { m.purse = 0; m.held = 0; m.marks = []; };
const pay = (w, to, from, m) => { power(w, to, m.held); for (const b of m.marks) addFx(w, to, b.k, b.t, from, b.n); };

export const robin = { name: 'Robin Hood', kind: 'Trickster', rig: 'hood', hp: 1180, atk: 18.6, armor: 45, wide: .8, spd: PACE, color: '#3f8f3a',
  rule: 'What is yours is his', ruleLine: 'His medium, and the third light running, lift a coin: some of their Power and one good mark. Three fill the purse and his next heavy spends it all. A heavy on him while it is full bursts it. He hits harder while they have more health.',
  on: {
    start: (w, f) => { Object.assign(f.mem, { purse: 0, held: 0, marks: [], seen: f.seq, spent: 0, burst: 0, shaken: 0 }); },
    light: (w, f, o) => { if (f.chain === 3) lift(w, f, o); },
    medium: (w, f, o) => { lift(w, f, o); },
    took: (w, f, o, { how } = {}) => { const m = f.mem; if (!full(f) || !o || o === f || how !== 'hit' || o.st !== 'atk' || o.mk !== 'H' || (f.mv && f.mv.glove && f.st === 'atk')) return; pay(w, o, o, m); power(w, o, f.own.c ? 0 : TOP); empty(m); m.burst++; emit(w, 'burst', f, {}); },
    offer: (w, f, o) => { lift(w, f, o); },                          // his down ending: he offers them a job, and has a hand in their pocket while they think about it
    soak: (w, f, k) => k === 'bleed' && stacks(f, 'bleed') > 0,
    tick: (w, f, o) => { const m = f.mem, gap = o.hp / o.max - f.hp / f.max; f.outm = Math.max(RULE.low, Math.min(RULE.up, 1 + RULE.rich * gap)) * (f.st === 'atk' && ((f.mv && f.mv.glove) || f.mk === 's1' || f.mk === 's2' || f.mk === 's3') ? WILD[o.id] || 1 : 1); f.spd = PACE - RULE.stone * stacks(f, 'stone'); if (w.over) return; const z = stacks(f, 'shock'); if (z > m.shaken && m.purse > 0) { m.purse--; const p = m.held / (m.purse + 1); m.held -= p; power(w, o, p); const b = m.marks.pop(); if (b) addFx(w, o, b.k, b.t, o, b.n); emit(w, 'dropped', f, { n: m.purse }); } m.shaken = z;
      if (f.st === 'atk' && f.seq !== m.seen) { m.seen = f.seq; if (f.mk === 'H' && full(f)) { const k = m.marks.length; f.mv = Object.assign({}, f.mv, { glove: 1, name: 'Paid In Full', reach: 2.2, dmg: f.mv.dmg * (1 + SPEND + RICH * Math.min(3, k)), push: 1.6, stop: 13, hs: 44 }); pay(w, f, f, m); empty(m); m.spent++; emit(w, 'spend', f, { n: k }); } } } },
  counter: { name: 'Hat On A Stick', line: 'They have hit his hat, and it is on a stick. He is beside it, holding the stick.', len: 58, at: 38,
    run: (w, f, a, s) => { strike(w, f, a, 1.1 * s); if (a.st === 'ko') return; lift(w, f, a); a.st = 'hit'; a.t = 0; a.dur = 58 * s | 0; } },
  own: [
    { k: 'a', name: 'Light Fingers', cost: 1, line: 'Every coin holds half as much Power again.' },
    { k: 'b', name: 'A Yard Of Elm', cost: 2, line: 'The Glove Arrow hits a quarter harder.', mod: { s1: { dmg: 1.5 } } },
    { k: 'c', name: 'Double Stitched', cost: 2, line: 'When the purse bursts they get back what was theirs, and no coin on top.' },
    { k: 'd', name: 'Twice In One Hole', cost: 3, line: 'Splitting The Arrow hits half as hard again.', mod: { s2: { dmg: 4.6 } } }],
  moves: {
    M: { su: 10, reach: 1.35, dmg: 1.2, step: .8 }, H: { su: 11, reach: 1.5, dmg: 1.95 },
    s1: { cost: 1, name: 'Three Glove Arrows', thrown: 1, su: 28, hits: [0, 14, 30], rc: 26, reach: 3.2, dmg: 1.2, push: .14, stop: 6, hs: 36, knock: 1, fx: [{ k: 'weak', t: 280 }] },
    s2: { cost: 2, name: 'Split The Arrow', thrown: 1, su: 34, hits: [0, 34], rc: 26, reach: 3.3, dmg: 3.1, push: .2, stop: 11, hs: 50, knock: 1, hit: (w, a, d, last) => { if (last) lift(w, a, d); }, fx: [{ k: 'crack', t: 360 }] },
    s3: { cost: 3, name: 'The Golden Arrow', len: 200, hits: [70, 104, 146], dmg: 4.7, knock: 1, stop: 0, hit: (w, a, d, last) => { if (last) lift(w, a, d); }, fx: [{ k: 'weak', t: 420 }, { k: 'crack', t: 420 }] } } };

/* how he feels in the hands: two open hands, a third that comes back with something in it, and a trip. Up, up, up, and the purse is a coin heavier */
export const combo = { chain: 4, style: 'Two quick hands, a third in their pocket, then the bow stave. Fill the purse, then spend it.', L: { su: 4, rc: 13, reach: .95, step: .65, dmg: .74, hs: 24, stop: 4 }, U: { name: 'Hat Brim', su: 8, rc: 16, reach: 1, step: .6, dmg: .92, hs: 28 }, early: { U: 1 },
  trick: { seq: 'UUU', name: 'Stand And Deliver', pose: 'deliver', line: 'Weak, a coin in the purse, and knocks them down', knock: 1, stop: 14, dmg: 1.5, push: .9, su: 9, fx: [{ k: 'weak', t: 260 }], hit: (w, a, d) => { lift(w, a, d); } } };
export const nature = { immune: [], fears: ['burn'], why: 'One Bleed at a time: he sleeps in a hedge. Burn hurts double: Lincoln green is wool. Shock shakes a coin loose. His arrows hit feather, fur and old linen harder.' };
export const slip = { name: 'A Rope From Nowhere', line: 'He swings over them on a rope, lands behind and bows. Nobody has found what it is tied to.', pose: 'slbow', at: 17, len: 34 };
