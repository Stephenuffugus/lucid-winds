import { U, cx, cellAt, DOOR_X } from './fixed.js';
import { VISITORS, MAX_VISITORS } from './rules.js';
import { newThing, ev } from './world.js';
import { buildField } from './movers.js';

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
  const def = VISITORS[e.type];
  const id = S.nextId++;
  const x = cx(e.col), z = 8 * U - U / 2;
  const speed = e.cross > 0 ? speedFor(pathLength(S, x, z), e.cross) : def.speed;
  const v = { id, type: e.type, stack: [], want: def.want, x, z, col: e.col, speed, cross: e.cross || 0,
    state: 'walk', layAt: 0, size: 0, slowUntil: 0, tx: -1, tz: -1, born: S.tick };
  S.visitors[id] = v;
  S.visitorIds.push(id);
  for (const fam of def.stack) v.stack.push(newThing(S, fam, { owner: { k: 'in', at: id } }).id);
  v.size = v.stack.length;
  ev(S, { t: 'arrive', visitor: id, col: e.col });
}
// Past 12 visitors on the plain (walking or sitting), an arrival waits as a parcel with a count, unpacked at dusk (handoff 4.10).
export function spawnStep(S) {
  for (const e of S.schedule) {
    if (e.tick !== S.tick) continue;
    const live = S.visitorIds.filter((id) => S.visitors[id].state === 'walk' || S.visitors[id].state === 'sit').length;
    if (live >= MAX_VISITORS) { S.visitorParcels.push({ type: e.type, col: e.col, cross: e.cross || 0 }); ev(S, { t: 'visitorParcel', count: S.visitorParcels.length }); }
    else spawn(S, e);
  }
}
