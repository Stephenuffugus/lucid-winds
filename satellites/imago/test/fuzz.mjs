// node test/fuzz.mjs [seeds=300] [from=1] : random commands for three nights a seed (M4); the invariants after every tick.
// 2 Dec: every entry of night 2's sky falls on night 3 (none held); the sack is an owner (the invariants wrapper below).
import { newWorld, step, check, save, load, hash, NIGHT } from '../src/sim/index.js';
const SEEN = {}; // M3 events seen across all seeds (coverage)
const M3EV = ['echo', 'hand', 'night', 'lamp', 'through', 'rollHome', 'sackOut', 'bored', 'tell', 'mischief', 'leave', 'point', 'pickup', 'release', 'copy', 'warn', 'fold', 'noPath', 'turn', 'bent', 'swap', 'parcel', 'visitorParcel', 'unpack', 'tuck', 'sackLegs', 'leggedPotato'];
import { invariants as baseInvariants } from './invariants.mjs';
// The sack is an owner (2 Dec): each potato in S.sack is there once, owned {k:"sack"}, off the plain; then the shared invariants run
// over everything else (a sack potato that were also on a cell, a shelf or in a flight would fail there: its owner is not theirs).
function invariants(S) {
  const inSack = new Set();
  for (const id of S.sack) {
    const t = S.things[id];
    if (!t || t.owner.k !== 'sack' || t.mode !== 'wait' || t.cell !== -1) throw new Error('#' + id + ' in the sack is not owned by it at tick ' + S.tick);
    if (inSack.has(id)) throw new Error('#' + id + ' in the sack twice');
    inSack.add(id);
  }
  for (const id of S.thingIds) if (S.things[id].owner.k === 'sack' && !inSack.has(id)) throw new Error('#' + id + ' owned by the sack but not in it');
  baseInvariants(inSack.size ? Object.assign({}, S, { thingIds: S.thingIds.filter((id) => !inSack.has(id)), stats: Object.assign({}, S.stats, { born: S.stats.born - inSack.size }) }) : S);
}
import { newThing } from '../src/sim/world.js';
import { restAt } from '../src/sim/place.js';

function rng(seed) { let a = seed | 0; return (n) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; }

// M4: each seed plays three nights. Commands carry their night; `next` is sent at each dawn (and sometimes, refused, mid-night).
const NIGHTS = 3;
const key = (n, t) => n + ':' + t;
function night(seed, cmdsIn) {
  const R = rng(seed * 7919 + 1);
  const S = newWorld(seed);
  // every 7th seed starts with three Bones on row 1 that become Rib Fences: the house walled off (the no-path rule)
  if (seed % 7 === 0) for (const c of [1, 4, 6]) restAt(S, newThing(S, 'Bone'), 7 + c, true);
  if (seed % 5 === 0) for (let i = 0; i < 14; i++) S.schedule.push({ tick: 600 + R(600), type: 'Usher', col: R(7), cross: 2000 + R(3000) }); // a crowd past 12
  if (seed % 2) for (let i = 0, n = 1 + R(6); i < n; i++) S.schedule.push({ tick: 600 + R(1800), type: 'Usher', col: R(7), cross: R(2) ? 900 + R(3000) : 0 });
  const cmds = cmdsIn || [];
  const byKey = new Map();
  if (cmdsIn) for (const c of cmdsIn) { const k = key(c.night, c.tick); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(c); }
  const saveNight = 1 + R(NIGHTS), saveAt = 300 + R(6600);
  let saved = null;
  const rate = 2 + R(30);
  let sky3 = null; const fell = new Map(); // night 3: the sky it started with, and which entries fell
  while (!(S.over && S.night >= NIGHTS)) {
    let now = byKey.get(key(S.night, S.tick));
    if (!cmdsIn) {
      now = [];
      const c0 = { night: S.night, tick: S.tick };
      if (S.over) { now.push(Object.assign({ k: 'next' }, c0)); cmds.push(now[0]); }
      else if (R(rate) === 0) {
        const k = R(13);
        let c;
        if (k < 4) c = { k: 'throw', from: 'sack', cell: R(56) };
        else if (k < 7) c = { k: 'throw', from: R(7), cell: R(56) };
        else if (k < 8) c = { k: 'throw', from: R(3) ? 'sack' : R(7), roof: true };
        else if (k < 9) c = { k: 'latch', open: R(4) > 0 };
        else if (k < 10) c = { k: 'admit', id: S.guests.length ? S.guests[R(S.guests.length)] : 999 };
        else if (k < 11) c = { k: 'point', slot: R(S.shelf.length + 1) };
        else if (k < 12) c = { k: 'lamp', cell: R(57) - (R(9) ? 0 : 1) };
        else c = { k: 'next' };
        if (R(5) === 0 || check(S, c)) { Object.assign(c, c0); now.push(c); cmds.push(c); }
      }
    }
    const wasNight = S.night;
    step(S, now);
    if (S.night === 3 && wasNight === 2) sky3 = S.sky.map((e) => ({ tick: e.tick, cell: e.cell, of: e.throwId }));
    if (!cmdsIn) invariants(S); // the replay only proves the same hash; the first run and the resumed run check every tick
    for (const e of S.events) {
      if (!cmdsIn && M3EV.indexOf(e.t) >= 0) SEEN[e.t] = (SEEN[e.t] || 0) + 1;
      if (e.t === 'echoHeld') throw new Error('an echo was held (2 Dec ruling: every echo falls)');
      if (e.t === 'echo') {
        if (S.night !== 3) throw new Error(`an echo on night ${S.night}`);
        const i = sky3.findIndex((x) => x.tick === e.tick && x.cell === e.cell && x.of === e.of);
        if (i < 0) throw new Error(`night 3 fall at ${e.tick} cell ${e.cell} matches no night 2 entry`);
        if (fell.has(i)) throw new Error(`entry ${i} fell twice`);
        fell.set(i, 1);
      }
    }
    if (S.night === saveNight && S.tick === saveAt) saved = save(S);
  }
  if (sky3 && fell.size !== sky3.length) throw new Error(`${sky3.length - fell.size} of night 2's ${sky3.length} entries never fell`);
  return { S, cmds, saved, saveAt, saveNight, byKey };
}

const N = +(process.argv[2] || 300);
let bad = 0, homes = 0, things = 0, lays = 0, sat = 0;
const t0 = process.hrtime.bigint();
const FROM = +(process.argv[3] || 1); // node test/fuzz.mjs 1 730 : just seed 730
for (let seed = FROM; seed < FROM + N; seed++) {
  try {
    const a = night(seed);
    const h = hash(a.S);
    const b = night(seed, a.cmds);
    if (hash(b.S) !== h) throw new Error('same seed and commands gave a different hash');
    const L = load(a.saved);
    const byKey = new Map();
    for (const c of a.cmds) { const k = key(c.night, c.tick); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(c); }
    while (!(L.over && L.night >= NIGHTS)) { step(L, byKey.get(key(L.night, L.tick))); invariants(L); }
    if (hash(L) !== h) throw new Error('save on night ' + a.saveNight + ' at ' + a.saveAt + ', load, finish: a different hash');
    homes += a.S.stats.homecomings; things += a.S.thingIds.length; lays += a.S.stats.lays; sat += a.S.stats.sat;
  } catch (e) { bad++; console.log(`seed ${seed}: ${e.message}`); if (bad > 5) break; }
}
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log(`${N} seeds, ${bad} failed; ${things} Things made, ${lays} lays, ${homes} homecomings, ${sat} sittings; ${Math.round(ms)} ms`);
console.log('events seen (echo = night-3 falls checked): ' + M3EV.map((k) => k + ' ' + (SEEN[k] || 0)).join(', '));
process.exit(bad ? 1 : 0);
