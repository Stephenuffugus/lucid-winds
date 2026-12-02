// node tools/crowded.mjs [--quiet] : a crowded minute (M3). One night arranged so that, within about sixty seconds, a full shelf, a
// sitting Usher, an eviction (and a Bent shelf), a Spare Room with a passenger, a bored guest's mischief and a no-path squeeze all
// happen. Prints the board as text each second and, at the end, a ledger that accounts for every Thing by id.
import { newWorld, step, cellOf, colOf, rowOf, cellAt, nameOf, whereOf, moodOf, hash, U } from '../src/sim/index.js';
import { newThing } from '../src/sim/world.js';
import { restAt } from '../src/sim/place.js';
import { joinGuests } from '../src/sim/guests.js';
import { invariants } from '../test/invariants.mjs';

const quiet = process.argv.includes('--quiet');
const S = newWorld(3);
S.schedule = [];
const T0 = 600; // the visit begins
S.tick = T0;
const put = (fam, c, r, o) => { const t = newThing(S, fam, o); restAt(S, t, cellOf(c, r), true); return t; };
// the full shelf
['Fish', 'Egg', 'Tuber', 'Plant', 'Bone', 'Fish', 'Egg'].forEach((fam, i) => { const t = newThing(S, fam, { owner: { k: 'shelf', at: i }, gen: 2, traits: ['Slick'] }); S.shelf[i] = t.id; });
// a guest that has waited 33 s already: a Legged Egg, about to be up to something
const egg = newThing(S, 'Egg', { traits: ['Legged'] }); joinGuests(S, egg); egg.gArr = T0 - 1000;
// three Bones on row 1: Rib Fences in two seconds, the house walled off
for (const c of [1, 4, 6]) put('Bone', c, 1);
// a Walker about to turn Spare Room, with a Fish resting on its way
const room = put('Walker', 5, 6); room.age = 700;
const fish = put('Fish', 5, 4, { traits: ['Heavy'] }); fish.latch.soil = true;
// the Usher, crossing fast, wants the shelf
S.schedule.push({ tick: T0 + 30, type: 'Usher', col: 3, cross: 900 });

const NAME = { Tuber: 't', Fish: 'f', Plant: 'p', Walker: 'w', Egg: 'e', Bone: 'b' };
function board() {
  const g = Array.from({ length: 8 }, () => new Array(7).fill(' .'));
  for (let c = 0; c < 56; c++) { if (S.ter[c].k === 'fix') g[rowOf(c)][colOf(c)] = ' ='; }
  for (let c = 0; c < 56; c++) { const id = S.occ[c]; if (!id) continue; const t = S.things[id]; g[rowOf(c)][colOf(c)] = t.fix ? (t.fix.blocks ? ' #' : ' ~') : ' ' + NAME[t.fam].toUpperCase(); }
  for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world' && t.mode === 'walk') { const c = cellAt(t.x, t.z); g[rowOf(c)][colOf(c)] = '>' + NAME[t.fam]; } }
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.state === 'walk' || v.state === 'husk') { const c = cellAt(v.x, v.z); g[rowOf(c)][colOf(c)] = v.state === 'walk' ? 'U' + v.stack.length : ' h'; } }
  return g.map((r, i) => '   ' + i + ' |' + r.join('')).reverse();
}
function shelfLine() {
  const sat = S.tools.shelf.sat.length ? ' SAT ON by #' + S.tools.shelf.sat.join(',#') : '';
  const sl = S.shelf.map((id) => (id ? NAME[S.things[id].fam] + id + (S.things[id].pay.length ? '[' + S.things[id].pay[0] + ']' : '') : '__')).join(' ');
  const cy = S.tools.shelf.cycle ? ` next swap ${cy2(S)}` : '';
  return `   shelf${S.shelf.length > 7 ? ' (Bent, 8)' : ''}: ${sl}${sat}${cy}`;
}
const cy2 = (S) => { const c = S.tools.shelf.cycle; return `${c.i}<->${(c.i + 1) % S.shelf.length} in ${((c.at - S.tick) / 30).toFixed(1)} s`; };
const guestsLine = () => '   glass: ' + (S.guests.map((id) => '#' + id + ' ' + moodOf(S, S.things[id])).join(', ') || 'nobody') + (S.latchOpen ? ' (latch open)' : ' (latch shut)');

// the player: shut latch until the eviction; potatoes onto the roof once the Usher sits; then opens the latch and names the Spare Room
const happened = {};
const marks = [];
let last = [];
while (S.tick < T0 + 1800) {
  const cmds = [];
  if (S.tools.shelf.sat.length && S.tick >= S.throwReadyAt) cmds.push({ k: 'throw', from: 'sack', roof: true });
  if (happened.bent && !S.latchOpen) cmds.push({ k: 'latch', open: true });
  // and names the Spare Room, so it is let in first, passenger and all
  if (happened.bent && S.guests.indexOf(room.id) >= 0 && S.admitNext !== room.id) cmds.push({ k: 'admit', id: room.id });
  step(S, cmds);
  invariants(S);
  for (const e of S.events) {
    const key = { tell: 'tell', mischief: 'mischief', warn: 'warn', fold: 'squeeze', sit: 'sit', evicted: 'evicted', bent: 'bent', pickup: 'pickup', tuck: 'tuck', home: 'home', swap: 'swap', unpack: 'unpack', noPath: 'noPath', release: 'release' }[e.t];
    if (!key) continue;
    if (!happened[key]) happened[key] = e.tick;
    last.push(`${((e.tick - T0) / 30).toFixed(1)} s ${e.t}${e.id ? ' #' + e.id : ''}${e.visitor ? ' U#' + e.visitor : ''}${e.passenger ? ' passenger #' + e.passenger : ''}${e.fixture ? ' fixture #' + e.fixture : ''}${e.kind ? ' ' + e.kind : ''}${e.slot !== undefined ? ' slot ' + e.slot : ''}`);
  }
  if ((S.tick - T0) % 30 === 0 && !quiet) {
    console.log(`-- second ${(S.tick - T0) / 30} (tick ${S.tick}) ` + last.join('; '));
    for (const l of board()) console.log(l);
    console.log(shelfLine()); console.log(guestsLine());
    last = [];
  }
}
console.log('\nWithin the minute (seconds after the visit began):');
for (const k of ['tell', 'mischief', 'noPath', 'pickup', 'warn', 'squeeze', 'sit', 'evicted', 'bent', 'home', 'tuck', 'swap', 'unpack', 'release']) console.log(`  ${k.padEnd(9)} ${happened[k] !== undefined ? ((happened[k] - T0) / 30).toFixed(1) + ' s' : 'did not happen'}`);
console.log('\nLedger: every Thing by id');
const by = {};
for (const id of S.thingIds) {
  const t = S.things[id];
  const where = whereOf(S, t) || (t.fix ? 'a fixture on cell ' + t.fix.cells.join('+') : 'resting on cell ' + t.cell);
  const k = t.owner.k + (t.owner.dusk ? ' (dusk)' : '');
  by[k] = (by[k] || 0) + 1;
  console.log(`  #${String(id).padStart(2)} ${nameOf(t)}: ${where}`);
}
const vis = S.visitorIds.map((id) => `U#${id} ${S.visitors[id].state}`).join(', ');
console.log(`Owners: ${Object.keys(by).sort().map((k) => k + ' ' + by[k]).join(', ')}; ${S.thingIds.length} Things, ${S.stats.born} born, none lost, none copied (invariants every tick). Visitors: ${vis}. hash ${hash(S)}`);
