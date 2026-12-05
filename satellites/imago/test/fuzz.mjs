// node test/fuzz.mjs [seeds=300] [from=1] : random commands for four nights a seed (M6b; three before); the invariants after every tick.
// 2 Dec: every entry of night 2's sky falls on night 3 (none held); the sack is an owner (checked in invariants.mjs).
import { newWorld, step, check, save, load, hash, NIGHT } from '../src/sim/index.js';
const SEEN = {}; // M3 events seen across all seeds (coverage)
const M3EV = ['echo', 'hand', 'night', 'lamp', 'through', 'rollHome', 'sackOut', 'bored', 'tell', 'mischief', 'leave', 'point', 'pickup', 'release', 'copy', 'warn', 'fold', 'noPath', 'turn', 'bent', 'swap', 'parcel', 'visitorParcel', 'unpack', 'tuck', 'sackLegs', 'leggedPotato', 'press', 'reach', 'reachNone', 'letGo', 'arch', 'hold', 'excuses', 'pour', 'rainEnd', 'coat', 'uncoat', 'drift', 'smellTell', 'smell', 'smellDone', 'coralGrow', 'coralLay', 'drink', 'glassFish', 'gust', 'wind', 'glide', 'landed', 'gustHit', 'whistle', 'addresses', 'sail', 'weatherTell', 'tock', 'sorry', 'jarIn', 'credit', 'eat', 'insideOut', 'well', 'wellBack', 'eyesOpen', 'seen', 'felt', 'forget', 'roomTurn', 'again'];
import { invariants } from './invariants.mjs'; // the sack check lives there now (M5)
import { newThing } from '../src/sim/world.js';
import { restAt } from '../src/sim/place.js';

function rng(seed) { let a = seed | 0; return (n) => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }; }

// M4: each seed plays three nights. Commands carry their night; `next` is sent at each dawn (and sometimes, refused, mid-night).
const NIGHTS = +(process.env.NIGHTS || 7); // night seven: seven nights
// TURN7=1 (the week builder, 5 Dec): the random player throws, blows and winds nothing on night seven's first attempt, so the Landlord
// reaches the table, the room turns and night seven is played again (attempt two, with throws). Without it a random thrower always
// empties the Landlord (roomTurn 0, again 0 in every seed). Off, the commands are exactly as before.
const TURN7 = !!process.env.TURN7;
const key = (n, t, a) => n + ':' + (a || 1) + ':' + t; // night seven: a night played again (attempt two) has its own ticks
// M6b: by night four the plain is at its cap for a random thrower and little new rests on it; every third seed starts on a fresh
// plain on night four and plays nights four and five, so the Water forms are met often
// night five: every third seed starts on a fresh plain on night five (and plays five and six), so the Wind forms are met often
// night six: every third seed starts on a fresh plain on night five or six (and plays two nights), so the new forms are met often
const span = (seed) => (seed % 3 === 0 ? (seed % 2 ? [5, 6] : [6, 7]) : [1, NIGHTS]);
function night(seed, cmdsIn) {
  const R = rng(seed * 7919 + 1);
  const [first, last] = span(seed);
  const S = newWorld(seed, first);
  // every 7th seed starts with three Bones on row 1 that become Rib Fences: the house walled off (the no-path rule)
  if (seed % 7 === 0) for (const c of [1, 4, 6]) restAt(S, newThing(S, 'Bone'), 7 + c, true);
  if (seed % 5 === 0) for (let i = 0; i < 14; i++) S.schedule.push({ tick: 600 + R(600), type: 'Usher', col: R(7), cross: 2000 + R(3000) }); // a crowd past 12
  if (seed % 2) for (let i = 0, n = 1 + R(6); i < n; i++) S.schedule.push({ tick: 600 + R(1800), type: 'Usher', col: R(7), cross: R(2) ? 900 + R(3000) : 0 });
  const cmds = cmdsIn || [];
  const byKey = new Map();
  if (cmdsIn) for (const c of cmdsIn) { const k = key(c.night, c.tick, c.attempt); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(c); }
  const saveNight = first + R(last - first + 1), saveAt = 300 + R(6600);
  let saved = null;
  const rate = 2 + R(30);
  let sky3 = null, fell = new Map(); // from night 3: the sky each night started with, and which entries fell (M6b: every night past two)
  while (!(S.over && S.night >= last && !(S.turned && S.attempt < 2))) {
    let now = byKey.get(key(S.night, S.tick, S.attempt));
    if (!cmdsIn) {
      now = [];
      const c0 = { night: S.night, tick: S.tick, attempt: S.attempt };
      // night seven: a turned room is played again once (attempt two), then the week ends
      if (S.over) { now.push(Object.assign({ k: S.turned && S.attempt < 2 ? 'again' : 'next' }, c0)); cmds.push(now[0]); }
      else if (R(rate) === 0) {
        const k = R(21);
        let c;
        if (k < 4) c = { k: 'throw', from: 'sack', cell: R(56) };
        else if (k < 7) c = { k: 'throw', from: R(7), cell: R(56) };
        else if (k < 8) c = { k: 'throw', from: R(3) ? 'sack' : R(7), roof: true };
        else if (k < 9) c = { k: 'latch', open: R(4) > 0 };
        else if (k < 10) c = { k: 'admit', id: S.guests.length ? S.guests[R(S.guests.length)] : 999 };
        else if (k < 11) c = { k: 'point', slot: R(S.shelf.length + 1) };
        else if (k < 12) c = { k: 'lamp', cell: R(57) - (R(9) ? 0 : 1) };
        else if (k < 13) c = { k: R(2) ? 'next' : 'again' }; // refused mid-night
        else if (k < 14) c = { k: 'press', cell: R(9) ? R(56) : R(58) - 1 }; // M6a: the random player also presses (refused before night three)
        else if (k < 16) c = { k: 'pour', cell: R(9) ? R(56) : R(58) - 1 }; // M6b: and pours (refused before night four)
        else if (k < 18) c = { k: 'gust', cell: R(9) ? R(56) : R(58) - 1, dir: R(9) ? R(4) : R(6) - 1 }; // night five: and blows (refused before night five)
        else if (k < 19) c = { k: 'clock', row: R(9) ? R(8) : R(10) - 1 }; // night six: winds the clock (refused before night six)
        else if (k < 20) c = { k: 'jar', from: R(S.shelf.length + 1) }; // night six: keeps one in the jar
        else c = { k: 'throw', from: 'jar', cell: R(56) }; // night six: and throws it
        if (TURN7 && S.night === 7 && S.attempt < 2 && (c.k === 'throw' || c.k === 'gust' || c.k === 'clock')) c = null; // TURN7: the first attempt of night seven lets the Landlord through
        if (c && (R(5) === 0 || check(S, c))) { Object.assign(c, c0); now.push(c); cmds.push(c); }
      }
    }
    const wasNight = S.night;
    step(S, now);
    if (S.night >= 3 && wasNight === S.night - 1) {
      if (sky3 && fell.size !== sky3.length) throw new Error(`${sky3.length - fell.size} of night ${wasNight - 1}'s ${sky3.length} entries never fell`);
      sky3 = S.sky.map((e) => ({ tick: e.tick, cell: e.cell, of: e.throwId })); fell = new Map();
    }
    if (S.events.some((e) => e.t === 'again')) { sky3 = S.sky.map((e) => ({ tick: e.tick, cell: e.cell, of: e.throwId })); fell = new Map(); } // night seven: the same sky falls again
    if (!cmdsIn) invariants(S); // the replay only proves the same hash; the first run and the resumed run check every tick
    for (const e of S.events) {
      if (!cmdsIn && M3EV.indexOf(e.t) >= 0) SEEN[e.t] = (SEEN[e.t] || 0) + 1;
      if (e.t === 'echoHeld') throw new Error('an echo was held (2 Dec ruling: every echo falls)');
      if (e.t === 'echo') {
        if (S.night < 3) throw new Error(`an echo on night ${S.night}`);
        const i = sky3.findIndex((x) => x.tick === e.tick && x.cell === e.cell && x.of === e.of);
        if (i < 0) throw new Error(`night ${S.night} fall at ${e.tick} cell ${e.cell} matches no night 2 entry`);
        if (fell.has(i)) throw new Error(`entry ${i} fell twice`);
        fell.set(i, 1);
      }
    }
    if (S.night === saveNight && S.tick === saveAt && !saved) saved = save(S); // the first attempt's moment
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
    for (const c of a.cmds) { const k = key(c.night, c.tick, c.attempt); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(c); }
    while (!(L.over && L.night >= span(seed)[1] && !(L.turned && L.attempt < 2))) { step(L, byKey.get(key(L.night, L.tick, L.attempt))); invariants(L); }
    if (hash(L) !== h) throw new Error('save on night ' + a.saveNight + ' at ' + a.saveAt + ', load, finish: a different hash');
    homes += a.S.stats.homecomings; things += a.S.thingIds.length; lays += a.S.stats.lays; sat += a.S.stats.sat;
  } catch (e) { bad++; console.log(`seed ${seed}: ${e.message}`); if (bad > 5) break; }
}
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log(`${N} seeds, ${bad} failed; ${things} Things made, ${lays} lays, ${homes} homecomings, ${sat} sittings; ${Math.round(ms)} ms`);
console.log('events seen (echo = night-3 falls checked): ' + M3EV.map((k) => k + ' ' + (SEEN[k] || 0)).join(', '));
process.exit(bad ? 1 : 0);
