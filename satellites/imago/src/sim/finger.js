// The Finger (M6a, handoff 4.4 and 8): {k:"press", cell}. Press is a contact, not a throw: nothing flies, nothing is written to
// the sky, nobody lays. What a press touches, in this order: the Thing resting on the cell (not a fixture, not on Salt); else the
// walking Thing whose position is nearest the cell's middle among those inside the cell (ties: the lower id); else nothing.
import { cellAt, cx, cz, colOf, rowOf } from './fixed.js';
import { PRESS_RECOVERY } from './rules.js';
import { become, onSalt } from './contacts.js';
import { ev } from './world.js';

export function pressTarget(S, cell) {
  const id = S.occ[cell];
  if (id) {
    const t = S.things[id];
    if (!t.fix && t.mode === 'rest') return onSalt(S, t) ? 0 : id; // a Thing on Salt does not change: the press touches nothing
  }
  const mx = cx(colOf(cell)), mz = cz(rowOf(cell));
  let best = 0, bd = 0;
  for (const tid of S.thingIds) {
    const t = S.things[tid];
    if (t.owner.k !== 'world' || t.mode !== 'walk' || cellAt(t.x, t.z) !== cell) continue;
    const d = Math.abs(t.x - mx) + Math.abs(t.z - mz);
    if (!best || d < bd) { best = tid; bd = d; }
  }
  return best;
}
// apply: the touched Thing takes its Press becoming; the finger's recovery starts. check() has made sure something is touched.
export function press(S, cell) {
  const id = pressTarget(S, cell);
  const t = S.things[id];
  S.finger.readyAt = S.tick + PRESS_RECOVERY;
  S.finger.cell = cell; S.finger.at = S.tick; S.finger.id = id;
  S.stats.presses = (S.stats.presses || 0) + 1;
  const changed = become(S, t, 'Press') === true;
  ev(S, { t: 'press', cell, id, changed });
}
