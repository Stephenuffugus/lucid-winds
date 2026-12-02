import { U, cx } from './fixed.js';
import { VISITORS } from './rules.js';
import { newThing, ev } from './world.js';

// a visitor enters standing in the middle of the far row (NOTES decision 25)
export function spawn(S, e) {
  const def = VISITORS[e.type];
  const id = S.nextId++;
  const v = { id, type: e.type, stack: [], want: def.want, x: cx(e.col), z: 8 * U - U / 2, col: e.col, speed: def.speed,
    state: 'walk', layAt: 0, size: 0, slowUntil: 0, tx: -1, tz: -1, born: S.tick };
  S.visitors[id] = v;
  S.visitorIds.push(id);
  for (const fam of def.stack) v.stack.push(newThing(S, fam, { owner: { k: 'in', at: id } }).id);
  v.size = v.stack.length;
  ev(S, { t: 'arrive', visitor: id, col: e.col });
}
export function spawnStep(S) {
  for (const e of S.schedule) if (e.tick === S.tick) spawn(S, e);
}
