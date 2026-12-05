import { CELLS, fnv } from './fixed.js';
import { seedStreams } from './rng.js';
import { scheduleFor } from './nights/index.js';
import { BROOD, MAX_THINGS, BODY_CAP } from './rules.js';

// schema 2 (M4): the week, the lamp, the sky and tonight's draft. Schema 3 (2 Dec): the sack holds the potatoes that rolled home
// (S.sack, ids oldest first) and how many came home at the last dawn (S.sackHome). A save of any other schema starts a new week.
// Schema 4 (M6a): the finger (S.finger), the window as a tool the Twins sit on (S.tools.latch, S.tools.finger), a visitor's twin,
// captive, hitAt, reach and hold, a Thing's arches.
// Schema 5 (M6b): the glass (S.glass) and its rains (S.rains), S.tools.glass, a Thing's coat (coatFish, coated, coatAt), a
// Lifeboat's drift (driftAt), the tick of the last pour it felt (pourAt), a visitor's smell of a Bloom (smell, smelled).
// Schema 6 (night five): the breath (S.breath) and its gusts (S.gusts, S.nextGust), S.tools.breath, a Thing's glide (glide), the
// direction a Lifeboat sails (sail), the last gust's direction (gustDir), latch.gust holds the id of the gust that moved it; a
// visitor's next gust (blowAt, The Weather).
// Schema 7 (night six): the clock (S.clock: readyAt, row, at, bent, sorry), S.tools.clock, the Bent sack (S.tools.sack.bent, n), the
// jar in use, a Creditor's aged list (v.aged), a Thing's place in its lineage after a Bent clock (back), owner {k:"well"}.
// Schema 8 (night seven): the table as a tool the Landlord sits on (S.tools.table), a visitor's struck forms (v.struck), the turned
// room (S.turned: {visitor, tick, attempt, squat}; null) and S.attempt counting tries at a night.
export const SCHEMA = 8;
export function newWorld(seed, night = 1) {
  return {
    schema: SCHEMA, rules: 'w1.0', seed: seed >>> 0, tick: 0, night, attempt: 1, phase: 'dusk', over: false,
    rng: seedStreams(seed), nextId: 1, things: {}, thingIds: [],
    occ: new Array(CELLS).fill(0), ter: Array.from({ length: CELLS }, () => ({ k: 'soil' })),
    visitors: {}, visitorIds: [],
    shelf: new Array(7).fill(0), jar: 0, sack: [], sackHome: 0, guests: [], latchOpen: false, admitAt: 0, admitNext: 0,
    setting: 'proper', rude: 0, rudeMax: 1, sackLegs: null,
    tools: { sack: { sat: [], bent: false, n: 0 }, clock: { sat: [] }, shelf: { sat: [], bent: false, cycle: null }, lamp: { sat: [] }, finger: { sat: [] }, latch: { sat: [], bent: false }, glass: { sat: [] }, breath: { sat: [] }, table: { sat: [] } }, turned: null,
    // M6b: S.glass: full again at readyAt; the last pour (cell, tick); Bent; drunk = the Fish guest that drank it (its souvenir: the
    // next pour leaves a Fish). S.rains: what is falling now, each {cell, cells, at, until, fish}
    glass: { readyAt: 0, cell: -1, at: -1, bent: false, drunk: 0 }, rains: [],
    // night five: S.breath: the next tick a gust is allowed; the last gust (cell, dir, tick); Bent (blows both ways). S.gusts: the
    // gusts on the board now (wind.js), each {id, by, cell, dir, parts: [{dir, cells}], at, until}
    breath: { readyAt: 0, cell: -1, dir: 0, at: -1, bent: false }, gusts: [], nextGust: 1,
    // night six: S.clock: the next tick a wind is allowed; the last wind (row, tick); Bent (turns a row back, after a sorry: {row, at})
    clock: { readyAt: 0, row: -1, at: -1, bent: false, sorry: null },
    // M6a: S.finger: the next tick a press is allowed; the last press (cell, tick, what it touched)
    finger: { readyAt: 0, cell: -1, at: -1, id: 0 }, lamp: { cell: -1, bent: false, movedAt: -1 }, throwReadyAt: 0, flights: [], parcels: [], visitorParcels: [],
    schedule: scheduleFor(night),
    events: [], log: { tonight: [], last: [] }, sky: [], draft: [], shadows: [], brood: {},
    stats: { born: 0, throws: 0, roofThrows: 0, hits: 0, lays: 0, homecomings: 0, emptied: 0, sat: 0, evicted: 0, presses: 0 },
    field: null, fieldDirty: true,
  };
}
export function markOf(S, id) { return fnv('m' + S.seed + ':' + id) % 12; }
export function knockOf(S, id) {
  const h = fnv('k' + S.seed + ':' + id);
  const n = 3 + (h % 3);
  const k = [];
  for (let i = 0; i < n; i++) k.push(((h >>> (4 + i)) & 1) ? 'L' : 'S');
  return k.join('');
}
export function newThing(S, fam, o = {}) {
  const id = S.nextId++;
  const t = {
    id, fam, variant: o.variant || '', mark: markOf(S, id), knock: knockOf(S, id), gen: o.gen || 1,
    traits: o.traits ? o.traits.slice() : [], lineage: [[fam, o.variant || '']], parents: o.parents || [], echoOf: 0,
    root: o.root || id, owner: o.owner || { k: 'world' },
    x: 0, z: 0, cell: -1, mode: 'wait', age: 0, agedOut: false, ep: 0, epTicks: 0, epStart: -1,
    latch: { soil: false, water: false, light: false, gust: 0 }, fix: null, pay: [], settle: 0,
    changedAt: -1, slowUntil: 0, tx: -1, tz: -1, parked: false, gArr: 0, gTell: null, copyEp: -1, turned: [], turnUntil: 0, chalked: [], follow: null, arched: [],
    pourAt: -1, driftAt: 0, coatFish: [], coated: false, coatAt: 0, // M6b
    glide: null, sail: -1, gustDir: -1, gustLine: null, // night five
    back: null, // night six: where a Bent clock left it in its lineage
  };
  S.things[id] = t;
  S.thingIds.push(id);
  S.stats.born++;
  if (S.brood[t.root] === undefined) S.brood[t.root] = BROOD;
  return t;
}
export const hasLegs = (t) => t.fam === 'Walker' || t.traits.indexOf('Legged') >= 0;
export function addTrait(t, tr) {
  if (!tr || t.traits.indexOf(tr) >= 0) return;
  t.traits.push(tr);
  if (t.traits.length > 3) t.traits.shift();
}
export function ev(S, e) { e.tick = S.tick; S.events.push(e); }
// how many Things are on the plain or on their way to it (the 64 cap)
export function activeCount(S) {
  let n = 0;
  for (const id of S.thingIds) { const o = S.things[id].owner; if (o.k === 'world' || o.k === 'flight' || (o.k === 'parcel' && !o.dusk)) n++; } // tokens and dusk arrivals are not active
  return n;
}
// lever B (NOTES "The three levers"): the bodies among them, everything active but a ground fixture (The Previous Version, a
// Doormat, a Chalk Line, Coral, Salt, ...), which lies in the ground and holds no cell
export function bodyCount(S) {
  let n = 0;
  for (const id of S.thingIds) { const t = S.things[id], o = t.owner; if ((o.k === 'world' || o.k === 'flight' || (o.k === 'parcel' && !o.dusk)) && !(t.fix && t.fix.layer === 'ter')) n++; }
  return n;
}
// The cap (handoff 4.10): true when one more Thing may not rest on the plain. `self` = 1 when the one asking is already counted
// (a landing flight). Off: 64 active Things, the old test exactly. Lever B on: BODY_CAP bodies INSTEAD, the ground not counted
// (the director's trial of 2 Dec left the ground out and the bodies went to 64; this leaves it out and holds the bodies at 40).
export function capFull(S, self = 0) {
  if (BODY_CAP > 0) return bodyCount(S) - self >= BODY_CAP;
  return activeCount(S) - self >= MAX_THINGS;
}
export function liveVisitors(S) { return S.visitorIds.filter((id) => S.visitors[id].state === 'walk'); }
