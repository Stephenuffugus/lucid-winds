/* The roster. A new fighter is one entry here plus one rig in rigs.js. The core never changes.
   hooks: start, tick, took(x.v), ender, medium, evade, parry, soak(k) returns true to swallow a debuff,
   fatal returns true to refuse to lose. Specials: hits are ticks after su; len is the length of a third. */
import { CAST } from './cast.js';
import { slip as MSLIP } from './monster.js';
import { slip as MUSLIP } from './mummy.js';
import { slip as KSLIP } from './monkey.js';
import { slip as XSLIP } from './wolf.js';
import { slip as ALSLIP } from './alien.js';
import { slip as HDSLIP } from './humpty.js';
import { slip as MISLIP } from './minotaur.js';
import { slip as PPSLIP } from './piper.js';
import { slip as HNSLIP } from './henry.js';
import { slip as CYSLIP } from './cyclops.js';
import { slip as KRSLIP } from './kraken.js';
import { slip as RPSLIP } from './rumpel.js';
import { slip as PHSLIP } from './phoenix.js';
import { slip as RBSLIP } from './robin.js';
import { slip as BSLIP } from './baba.js';
import { slip as BUSLIP } from './bunyan.js';
import { slip as GBSLIP } from './gingerbread.js';
import { slip as GSLIP } from './ghost.js';
import { slip as MOSLIP } from './mothman.js';
import { COMBOS, NATURE } from './combos.js';
import { addFx, wipe, heal, power, stun, emit, stacks, foe, launch, swap, shove, strike } from './sim.js';
/* Combos, chain length and the up and down attacks live in combos.js.
   counter: what a well timed block does. at is the beat it lands on, len the whole thing, s shrinks if repeated. */

/* THE GOOSE'S RULE, one switch. 'power': her Bleed cannot take on somebody with nothing inside, so she steals power for it instead.
   'as before': the game as it was before this rule, tick for tick (local tag brouhaha-goose-before).
   STEAL is the only number to tune. EMPTY is who it counts against. The Horseman and Bigfoot refuse a Bleed too: put them in
   and she wins 9 and 16 more of 100 against them, so they stay out (see The Goose's rule in HANDOFF.md). */
export const GOOSE_RULE = 'power';
const STEAL = 28, EMPTY = ['dracula', 'mummy'];

/* THE SLIPS, one switch. Take a name out of this list and that fighter has none. Who may go past the other fighter with a dash swipe in the last ticks before a plain blow lands
   (SLIP.win). At any other moment the swipe stays a dash. An empty list is the game without them, tick for tick.
   It hurts nobody. It gives their back for `open` ticks and one quick blow, always less than the Goose's Duck (46 ticks and a bite).
   An up hit or a held heavy knocks him out of it, a special does not let it start, and again within `fresh` ticks it opens them for `wear` as long.
   at: the tick the two change places. len: control is back. The Horseman needs his head for it. */
export const SLIPS = ['bigfoot', 'horseman', 'medusa', 'rasputin', 'dracula', 'monster', 'mummy', 'monkey', 'wolf'];
SLIPS.push('robin');
SLIPS.push('baba');
SLIPS.push('gingerbread');
export const SLIP = {
  robin: RBSLIP, baba: BSLIP,
  gingerbread: GBSLIP,
  monster: MSLIP, mummy: MUSLIP, monkey: KSLIP, wolf: XSLIP, win: 7, open: 18, wear: .6, fresh: 480, stop: 5,
  bigfoot: { name: 'Up And Over', line: 'One hand on their head, and he climbs across like a fence.', pose: 'slgrab', at: 19, len: 34 },
  horseman: { name: 'Heads Up', line: 'He throws his head over them, walks past while they look up, and catches it. No head on, no slip.', pose: 'slthrow', at: 19, len: 34 },
  medusa: { name: 'Slither By', line: 'She pours past them low, and draws her tail in after her.', pose: 'slround', at: 19, len: 34 },
  rasputin: { name: 'Did Not Notice', line: 'It lands. He does not care, and walks past with his eyes on theirs.', pose: 'slloom', at: 19, len: 34 },
  dracula: { name: 'Empty Cape', line: 'His cape drops flat with nobody in it, and he stands up out of it behind them.', pose: 'slflare', at: 19, len: 34 } };

SLIPS.push('bunyan'); SLIP.bunyan = BUSLIP;

export const FIGHTERS = Object.assign({
  rasputin: { name: 'Rasputin', kind: 'Brain', rig: 'puppet', hp: 850, atk: 15, armor: 30, wide: .8, spd: .96, color: '#7d4bd1',
    rule: 'Not dead yet', ruleLine: 'Drop him and he gets back up, angrier, twice. Heal block or a third special keeps him down.',
    on: {
      start: (w, f) => { f.mem.lives = 2; f.mem.rose = 0; },
      tick: (w, f) => { if (f.mem.rose && f.st === 'idle') { f.mem.rose = 0; addFx(w, f, 'brew', 480); } },   // back on his feet: he starts to brew
      fatal: (w, f) => { if (!f.mem.lives) return false; f.mem.lives--; f.hp = Math.round(f.max * (f.own.a ? .11 : .06)); if (f.own.d) { const o = foe(w, f); if (o.st !== 'ko') { shove(o, 1.6); power(w, f, 40); } }
        f.fx = f.fx.filter(e => e.k === 'fury'); addFx(w, f, 'fury', 99999); f.st = 'down'; f.t = 0; f.dur = 58; f.mv = null; f.chain = 0; f.mem.rose = 1; emit(w, 'revive', f, { left: f.mem.lives }); return true; } },
    counter: { name: 'Not Today', line: 'Catches it, looks them in the eye, and they forget where they are.', len: 52, at: 34, run: (w, f, a, s) => { stun(w, a, (f.own.c ? 118 : 92) * s); shove(a, .35); } },
    own: [
      { k: 'a', name: 'Bad Penny', cost: 1, line: 'He comes back with nearly twice the health.' },
      { k: 'b', name: 'Deeper Stare', cost: 2, line: 'The Stare also locks their power.', mod: { s1: { fx: [{ k: 'powerlock', t: 260 }] } } },
      { k: 'c', name: 'Look At Me', cost: 2, line: 'Not Today holds them for longer.' },
      { k: 'd', name: 'Last Rites', cost: 3, line: 'Getting back up throws them off and fills him with power.' }],
    moves: {
      s1: { cost: 1, name: 'The Stare', thrown: 1, su: 20, hits: [0], rc: 26, reach: 3.4, dmg: 3.6, push: .1, stop: 8, hs: 30,
        hit: (w, a, d) => { addFx(w, d, 'weak', 420, a); stun(w, d, 62); } },
      s2: { cost: 2, name: 'Bad Wine', thrown: 1, su: 24, hits: [0, 12], rc: 26, reach: 3.8, dmg: 3.6, push: .5, stop: 8, knock: 1, hs: 30,
        fx: [{ k: 'burn', t: 300 }], start: (w, f) => addFx(w, f, 'regen', 300) },
      s3: { cost: 3, name: 'Back From The River', len: 158, hits: [72, 86, 118], dmg: 4.9, knock: 1, stop: 0,
        fx: [{ k: 'healblock', t: 480 }], hit: (w, a) => heal(w, a, a.max * .03) } } },

  goose: { name: 'Goose', kind: 'Beast', rig: 'bird', hp: 1060, atk: 17.26, armor: 0, wide: .8, spd: 1.1, dash: 1.15, color: '#e8552d',
    rule: 'Finders keepers', ruleLine: 'Every ender steals something: a buff, then a piece of gear, then power.' + (GOOSE_RULE === 'power' ? ' Dracula has nothing to bleed, so her Bleed takes power instead.' : ''),
    on: { refused: (w, f, o, k) => { if (GOOSE_RULE !== 'power' || k !== 'bleed' || !EMPTY.includes(o.id) || w.over) return; power(w, o, -STEAL); power(w, f, STEAL); if (f.st !== 'atk' || f.mk !== 'R0') emit(w, 'steal', f, { what: 'power' }); },   // her own combo ends in an ender, and that already shows one steal
      ender: (w, f, o) => {
      const b = wipe(w, o, 1)[0]; if (b) { addFx(w, f, b.k, Math.min(b.t, 480)); if (f.own.d) addFx(w, f, 'fury', 480); return emit(w, 'steal', f, { what: b.k }); }
      const g = o.gear.find(e => !e.gone); if (g) { const keep = f.own.a ? 99999 : 540; g.gone = keep; f.loot.push({ g: g.g, id: g.id, t: keep }); if (g.g.on && g.g.on.taken) g.g.on.taken(w, f, o); if (f.own.d) addFx(w, f, 'fury', 480); return emit(w, 'steal', f, { what: g.g.name, gear: g.id }); }
      power(w, o, -14); power(w, f, 14); emit(w, 'steal', f, { what: 'power' }); } },
    counter: { name: 'Duck', line: 'Goes under it, comes up behind them, and bites.', len: 40, at: 24, run: (w, f, a, s) => { swap(w, f, a); a.st = 'hit'; a.dur = 46 * s | 0; a.t = 0; addFx(w, a, 'bleed', 300, f, f.own.c ? 3 : 1); if (f.own.c) { power(w, a, -20); power(w, f, 20); } strike(w, f, a, .9 * s); } },
    own: [
      { k: 'a', name: 'Sticky Beak', cost: 1, line: 'Stolen gear is hers for the rest of the fight.' },
      { k: 'b', name: 'Louder', cost: 2, line: 'HONK blows them all the way to the boards.', mod: { s1: { push: 3.6 } } },
      { k: 'c', name: 'Bite Down', cost: 2, line: 'Duck bites three times as deep and takes some power.' },
      { k: 'd', name: 'Hoarder', cost: 3, line: 'Everything she steals puts her in a Fury.' }],
    moves: {
      L: { reach: 1.05, dmg: .76 }, M: { reach: 1.15 },
      s1: { cost: 1, name: 'HONK', thrown: 1, su: 15, hits: [0], rc: 22, reach: 3.2, dmg: 3.4, push: 1.4, stop: 10, hs: 34, knock: 1,
        hit: (w, a, d) => { power(w, d, -45); addFx(w, d, 'powerlock', 360, a); } },
      s2: { cost: 2, name: 'Wing Business', su: 18, hits: [0, 7, 14, 21, 28, 38], rc: 22, reach: 1.6, step: 1.9, dmg: 1.22, push: .06, stop: 3, hs: 26, knock: 1, fx: [{ k: 'bleed', t: 330, p: .6 }] },
      s3: { cost: 3, name: 'The Whole Gaggle', len: 160, hits: [58, 66, 74, 82, 90, 98, 124], dmg: 1.95, knock: 1, stop: 0, fx: [{ k: 'bleed', t: 420, p: .5 }] } } },

  tofu: { name: 'The Tofu', kind: 'Brute', rig: 'block', hp: 930, atk: 14.35, armor: 70, wide: 1, spd: .92, color: '#d9a13b',
    rule: 'Soaks it up', ruleLine: 'The first debuff to touch it becomes its flavor, and every dash and ender hands it back. No blood, so no bleeding.',
    on: {
      soak: (w, f, k) => { if (f.mem.flavor || f.mem.dry > 0) return false; f.mem.flavor = k; f.mem.left = f.own.a ? 960 : 480; emit(w, 'soak', f, { fx: k }); return true; },
      light: (w, f, o) => { if (f.own.d && f.mem.flavor && w.rand() < .3) addFx(w, o, f.mem.flavor, 150, f); },
      tick: (w, f) => { if (f.mem.dry > 0) f.mem.dry--; if (f.mem.flavor && --f.mem.left <= 0) { f.mem.flavor = null; f.mem.dry = 180; emit(w, 'dry', f); } },
      ender: (w, f, o) => { if (f.mem.flavor) addFx(w, o, f.mem.flavor, 270, f); },
      medium: (w, f, o) => { if (f.mem.flavor) addFx(w, o, f.mem.flavor, 180, f); } },
    counter: { name: 'Boing', line: 'Sinks in, then springs back and sends them into the boards.', len: 42, at: 25, run: (w, f, a, s) => { strike(w, f, a, 1.1 * s); if (a.st !== 'ko') launch(w, a, .13, 5.2 * s); if (f.own.c) addFx(w, f, 'armor', 420, f, 2); } },
    own: [
      { k: 'a', name: 'Marinade', cost: 1, line: 'A soaked flavor lasts twice as long.' },
      { k: 'b', name: 'Extra Bounce', cost: 2, line: 'Belly Flop bounces them into the air.', mod: { s1: { knock: 0, launch: .22, push: .3 } } },
      { k: 'c', name: 'Pressed', cost: 2, line: 'Boing leaves it wearing two Armor.' },
      { k: 'd', name: 'Seasoned', cost: 3, line: 'Taps can hand the flavor back too.' }],
    moves: {
      L: { dmg: .84 }, E: { dmg: 1.7 },
      s1: { cost: 1, name: 'Belly Flop', su: 26, hits: [0], rc: 24, reach: 1.5, step: 2.4, dmg: 4.3, push: .7, stop: 13, hs: 34, knock: 1, fx: [{ k: 'crack', t: 420, n: 2 }] },
      s2: { cost: 2, name: 'Chili Dip', su: 22, hits: [0, 9, 18], rc: 24, reach: 3.6, dmg: 2.45, push: .25, stop: 6, hs: 28, knock: 1,
        start: (w, f) => { f.mem.flavor = 'burn'; f.mem.left = 540; addFx(w, f, 'armor', 480, f, 2); emit(w, 'soak', f, { fx: 'burn' }); }, fx: [{ k: 'burn', t: 240 }] },
      s3: { cost: 3, name: 'Extra Firm', len: 150, hits: [84, 112], dmg: 7.2, knock: 1, stop: 0, fx: [{ k: 'healblock', t: 480 }] } } },

  raccoons: { name: 'Three Raccoons', kind: 'Trickster', rig: 'stack', hp: 945, atk: 14.59, armor: 15, wide: .8, spd: 1, color: '#2f8f83',
    rule: 'Trench coat', ruleLine: 'One falls out at two thirds health and another at one third. The coat gets shorter and faster, and the loose ones throw trash.',
    on: {
      start: (w, f) => { f.mem.n = 3; f.mem.cd = 200; },
      took: (w, f) => { const n = f.hp > f.max * .66 ? 3 : f.hp > f.max * .33 ? 2 : 1;
        if (n < f.mem.n && f.hp > 0) { f.mem.n = n; f.spd = n === 2 ? 1.12 : 1.26; f.mem.cd = 80; addFx(w, f, 'steady', 90); emit(w, 'split', f, { n }); } },
      tick: (w, f) => { if (f.mem.n > 2 || w.over) return; if (--f.mem.cd > 0) return; const o = foe(w, f);
        if (f.mem.cd === 0) { f.mem.kind = ['weak', 'bleed', 'crack'][w.rand() * 3 | 0]; return emit(w, 'lob', f, { fx: f.mem.kind }); }
        if (f.mem.cd <= -30) { f.mem.cd = (f.mem.n === 2 ? 420 : 300) * (f.own.a ? .65 : 1) | 0; if (o.st === 'block' || o.st === 'back' || o.st === 'down' || o.st === 'up') emit(w, 'lobmiss', o); else { addFx(w, o, f.mem.kind, 240, f); emit(w, 'lobhit', o); } } } },
    counter: { name: 'Wrong Raccoon', line: 'They grab an empty coat. Everyone else grabs their ankles.', len: 48, at: 30, run: (w, f, a, s) => { const p = Math.min(a.pw, (f.own.c ? 60 : 30) * s); power(w, a, -p); power(w, f, p); strike(w, f, a, .5 * s); if (a.st !== 'ko') launch(w, a, .19 * Math.sqrt(s), .3); } },
    own: [
      { k: 'a', name: 'Good Arm', cost: 1, line: 'The loose raccoons throw a lot more trash.' },
      { k: 'b', name: 'Collection Day', cost: 2, line: 'Bin Day throws five things.', mod: { s1: { hits: [0, 7, 14, 21, 28], dmg: 1.05 } } },
      { k: 'c', name: 'Deep Pockets', cost: 2, line: 'Wrong Raccoon takes twice the power.' },
      { k: 'd', name: 'Group Hug', cost: 3, line: 'Dumpster heals them and makes them Steady.' }],
    moves: {
      M: { reach: 1.05 },
      s1: { cost: 1, name: 'Bin Day', su: 18, hits: [0, 8, 16], rc: 20, reach: 4, dmg: 1.45, push: .15, stop: 4, hs: 28, knock: 1, fx: [{ k: 'crack', t: 360, p: .7 }] },
      s2: { cost: 2, name: 'Many Small Hands', su: 16, hits: [0, 5, 10, 15, 20, 25, 34], rc: 20, reach: 1.5, step: 2, dmg: 1.0, push: .05, stop: 2, hs: 26, knock: 1,
        hit: (w, a, d, last) => { const b = d.pw > 0; power(w, d, -9); if (b) power(w, a, 5); if (last) wipe(w, d, 3); } },
      s3: { cost: 3, name: 'Dumpster', len: 150, hits: [78, 110], dmg: 6.9, knock: 1, stop: 0, fx: [{ k: 'crack', t: 480, n: 2 }, { k: 'weak', t: 480 }], hit: (w, a, d, last) => { if (last && a.own.d) { heal(w, a, a.max * .08); addFx(w, a, 'steady', 240); } } } } }
}, CAST);
for (const id in FIGHTERS) { const f = FIGHTERS[id], q = COMBOS[id]; f.chain = q.chain; f.style = q.style; f.routes = [q.trick]; f.early = q.early; const N = NATURE[id] || {}; f.immune = N.immune || []; f.fears = N.fears || []; f.why = N.why || ''; for (const k of 'LU') f.moves[k] = Object.assign({}, f.moves[k], q[k]); }
/* ORDER is the menu and every rival. The seven who left it still load, so their tricks can be lent to somebody new. */
export const ORDER = ['goose', 'medusa', 'horseman', 'bigfoot', 'rasputin', 'dracula', 'monster', 'mummy', 'monkey', 'wolf'];
ORDER.push('alien'); SLIPS.push('alien'); SLIP.alien = ALSLIP;
SLIPS.push('mothman'); SLIP.mothman = MOSLIP;
SLIPS.push('minotaur'); SLIP.minotaur = MISLIP;
SLIPS.push('piper'); SLIP.piper = PPSLIP;
SLIPS.push('cyclops'); SLIP.cyclops = CYSLIP;
SLIPS.push('kraken'); SLIP.kraken = KRSLIP;
SLIPS.push('rumpel'); SLIP.rumpel = RPSLIP;
SLIPS.push('phoenix'); SLIP.phoenix = PHSLIP;
ORDER.push('robin');
ORDER.push('baba');
ORDER.push('bunyan');   // Paul Bunyan
ORDER.push('gingerbread');
ORDER.push('humpty');
SLIPS.push('humpty'); SLIP.humpty = HDSLIP;
ORDER.push('ghost');
SLIPS.push('ghost'); SLIP.ghost = GSLIP;
ORDER.push('mothman');
ORDER.push('minotaur');
ORDER.push('piper');
ORDER.push('henry');   // John Henry
SLIPS.push('henry'); SLIP.henry = HNSLIP;
ORDER.push('cyclops');
ORDER.push('rumpel');
ORDER.push('phoenix');
ORDER.push('kraken');
