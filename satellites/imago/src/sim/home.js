// The door, the guests, the latch, the shelf.
import { ADMIT_EVERY } from './rules.js';
import { ev } from './world.js';

export function arriveHome(S, t) {
  t.owner = { k: 'guest' };
  t.mode = 'wait'; t.cell = -1; t.tx = -1; t.tz = -1;
  S.guests.push(t.id);
  ev(S, { t: 'knock', id: t.id, knock: t.knock });
}
export const freeSlot = (S) => S.shelf.indexOf(0);
export function admitStep(S) {
  if (!S.latchOpen || !S.guests.length || S.tools.shelf.sat.length || S.tick < S.admitAt) return;
  const slot = freeSlot(S);
  if (slot < 0) return;
  let id = S.guests[0];
  if (S.admitNext && S.guests.indexOf(S.admitNext) >= 0) id = S.admitNext;
  S.admitNext = 0;
  S.guests.splice(S.guests.indexOf(id), 1);
  const t = S.things[id];
  t.owner = { k: 'shelf', at: slot };
  t.gen++;
  S.shelf[slot] = id;
  S.admitAt = S.tick + ADMIT_EVERY;
  S.stats.homecomings++;
  ev(S, { t: 'home', id, slot, gen: t.gen });
}
