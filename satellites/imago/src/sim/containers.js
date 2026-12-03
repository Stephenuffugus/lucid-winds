// Containers (M3): The Spare Room (a Walker variant) and anything Hollow hold one passenger, owner {k:"in", at: container id}.
export const isContainer = (t) => t.variant === 'The Spare Room' || t.variant === 'Lifeboat Egg' || t.traits.indexOf('Hollow') >= 0; // M6b: the Lifeboat Egg
import { cellAt } from './fixed.js';
import { ev } from './world.js';
import { arrive } from './place.js';

// A walking container with a free slot picks up the resting Thing on the cell it is walking over, whole.
export function pickup(S, t) {
  if (t.pay.length || !isContainer(t)) return;
  const id = S.occ[cellAt(t.x, t.z)];
  if (!id || id === t.id) return;
  const p = S.things[id];
  // never a container, nor a Thing still holding a passenger (one that just stopped being a container spills at the end of the tick)
  if (p.fix || p.mode !== 'rest' || p.owner.k !== 'world' || isContainer(p) || p.pay.length) return;
  S.occ[p.cell] = 0;
  p.owner = { k: 'in', at: t.id };
  p.mode = 'wait'; p.cell = -1; p.tx = -1; p.tz = -1; p.parked = false;
  t.pay = [p.id];
  ev(S, { t: 'pickup', id: t.id, passenger: p.id });
}
// Let the passenger out by the placement rule (an impact, or a container that stopped being one).
export function release(S, t, intended, why) {
  if (!t.pay.length) return;
  const p = S.things[t.pay.shift()];
  const cell = arrive(S, p, intended);
  ev(S, { t: 'release', id: t.id, passenger: p.id, cell, why });
}
// End of a tick: a Thing on the plain that holds a passenger but is no longer a container (or became a fixture) lets it out.
export function spillStep(S) {
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (!t.pay.length || t.owner.k !== 'world') continue;
    if (t.fix || !isContainer(t)) release(S, t, t.fix ? t.fix.cells[0] : cellAt(t.x, t.z), 'spill');
  }
}
