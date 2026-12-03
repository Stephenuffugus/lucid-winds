// The door, the guests, the latch, the shelf.
import { ADMIT_EVERY, LATCH_BENT_EVERY } from './rules.js';
import { ev } from './world.js';
import { joinGuests } from './guests.js';

export function arriveHome(S, t) {
  joinGuests(S, t);
  ev(S, { t: 'knock', id: t.id, knock: t.knock });
}
export const freeSlot = (S) => S.shelf.indexOf(0);
export function admitStep(S) {
  // a twin sitting on the window latch: the window is out of use (M6a)
  if (!S.latchOpen || !S.guests.length || S.tools.shelf.sat.length || S.tools.latch.sat.length || S.tick < S.admitAt) return;
  const slot = freeSlot(S);
  if (slot < 0) return;
  let id = S.guests[0];
  if (S.admitNext && S.guests.indexOf(S.admitNext) >= 0) id = S.admitNext;
  S.admitNext = 0;
  S.guests.splice(S.guests.indexOf(id), 1);
  const t = S.things[id];
  t.owner = { k: 'shelf', at: slot };
  t.gTell = null;
  t.gen++;
  S.shelf[slot] = id;
  S.admitAt = S.tick + (S.tools.latch.bent ? LATCH_BENT_EVERY : ADMIT_EVERY); // a Bent latch is a revolving flap: one guest every 4 s
  S.stats.homecomings++;
  ev(S, { t: 'home', id, slot, gen: t.gen });
}
