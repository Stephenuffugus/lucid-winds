import { U, cx, cellAt, DOOR_X } from './fixed.js';
import { VISITORS, MAX_VISITORS, VISITOR_EXTRA } from './rules.js';
import { newThing, ev } from './world.js';
import { buildField } from './movers.js';
import { LANDLORD_LEN } from './landlord.js';

// The length of a visitor's walk from (x, z) to the door, in units: the field's cell count (round blockers) plus the
// half cell from row 0's centre to the door. With no path, the straight Manhattan length.
export function pathLength(S, x, z) {
  if (S.fieldDirty || !S.field) buildField(S);
  const d = S.field[cellAt(x, z)];
  if (d < 9999) return d * U + U / 2;
  return Math.abs(x - DOOR_X) + z;
}
// An arrival's own crossing time (ticks) becomes a whole-number speed: the walk is done in at most `cross` ticks.
export function speedFor(len, cross) { return Math.trunc((len + cross - 1) / cross); }

// a visitor enters standing in the middle of the far row (NOTES decision 25)
export function spawn(S, e) {
  if (VISITORS[e.type].kind === 'twins') { spawnTwins(S, e); return; }
  spawnOne(S, e);
}
// M6a: one line makes the Twins, in columns c and 6 - c (a line in column 3 uses 2 and 4), both at the speed of the longer walk
function spawnTwins(S, e) {
  const a = e.col === 3 ? 2 : e.col, b = 6 - a, z = 8 * U - U / 2;
  const len = Math.max(pathLength(S, cx(a), z), pathLength(S, cx(b), z));
  const sp = e.cross > 0 ? speedFor(len, e.cross) : 0;
  const A = spawnOne(S, { type: e.type, col: a, cross: e.cross }, sp), B = spawnOne(S, { type: e.type, col: b, cross: e.cross }, sp);
  A.twin = B.id; B.twin = A.id;
}
function spawnOne(S, e, speedIn) {
  const def = VISITORS[e.type];
  const id = S.nextId++;
  const x = cx(def.kind === 'landlord' ? 3 : e.col), z = 8 * U - U / 2; // the Landlord is the whole row: it stands on the middle
  // a Moth Choir walks to the lamp's column first, wherever the lamp is: timed on its longest such walk (col to an edge column,
  // back along row 0 to the door), so it can reach the house in `cross` ticks wherever the lamp is put
  // night seven: the Landlord walks straight down the middle column whatever is in its way, so its walk is always the same length
  const len = def.kind === 'moths' ? (Math.max(e.col, 6 - e.col) + 3 + 7) * U + U / 2 : def.kind === 'landlord' ? LANDLORD_LEN : pathLength(S, x, z);
  const speed = speedIn || (e.cross > 0 ? speedFor(len, e.cross) : def.speed);
  const v = { id, type: e.type, stack: [], want: def.want, x, z, col: e.col, speed, cross: e.cross || 0,
    kind: def.kind, solid: def.kind !== 'moths', seen: 0, state: 'walk', layAt: 0, size: 0, slowUntil: 0, tx: -1, tz: -1, born: S.tick,
    twin: 0, captive: 0, hitAt: -1, reachUntil: 0, reachFrom: -1, heldUntil: 0, smell: null, smelled: [], blowAt: 0, lookUntil: 0, aged: [], struck: [], bounce: null }; // night seven: the forms that made a Landlord lay // night six: the Things a Creditor has aged // M6b: a Bloom's detour // M6a: the Twins' pair, captive, last hit, reach; The Apology's hold
  S.visitors[id] = v;
  S.visitorIds.push(id);
  for (const fam of def.stack) v.stack.push(newThing(S, fam, { owner: { k: 'in', at: id } }).id);
  // lever D (NOTES "The three levers"): from night two a visitor carries more, (night - 1) times VISITOR_EXTRA, its own stack's
  // pattern again from the start (an Usher on night three: Fish Fish Egg + Fish Fish). The Landlord keeps its twelve.
  const extra = VISITOR_EXTRA && def.kind !== 'landlord' ? (S.night - 1) * VISITOR_EXTRA : 0;
  for (let i = 0; i < extra; i++) v.stack.push(newThing(S, def.stack[i % def.stack.length], { owner: { k: 'in', at: id } }).id);
  v.size = v.stack.length;
  ev(S, { t: 'arrive', visitor: id, col: e.col });
  return v;
}
// Past 12 visitors on the plain (walking or sitting), an arrival waits as a parcel with a count, unpacked at dusk (handoff 4.10).
export function spawnStep(S) {
  for (const e of S.schedule) {
    if (e.tick !== S.tick) continue;
    const live = S.visitorIds.filter((id) => S.visitors[id].state === 'walk' || S.visitors[id].state === 'sit').length;
    const n = VISITORS[e.type].kind === 'twins' ? 2 : 1; // the Twins come as two or wait as one parcel line
    if (live + n > MAX_VISITORS && VISITORS[e.type].kind !== 'landlord') { S.visitorParcels.push({ type: e.type, col: e.col, cross: e.cross || 0 }); ev(S, { t: 'visitorParcel', count: S.visitorParcels.length }); }
    else spawn(S, e); // the Landlord is never a parcel (night seven)
  }
}
