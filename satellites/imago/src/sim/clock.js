// Night six: the Clock and the Jar (handoff 2, 4.4, 7, 8).
// The clock: {k:"clock", row}: every Thing on the plain in that row (resting or walking; not a fixture, not gliding, not on Salt)
// takes one Time step at once (handoff 4.4: "the clock tool fires an extra Time step at once"); then it winds for 16 s.
// A Bent clock (sat on by The Creditor, evicted) runs backwards: it says sorry for SORRY ticks first, then turns every Thing in the
// row one step back in its lineage. Identity, generation, traits and passengers are unchanged.
// The jar: one Thing kept off the shelf (owner {k:"jar"}): it does not age, no guest can take it, the Bent shelf does not move it.
// {k:"jar", from: slot} puts a shelf Thing in; a throw {from:"jar"} takes it out (commands.js).
import { COLS, rowOf, cellAt } from './fixed.js';
import { CLOCK_RECOVERY, SORRY, BECOME, FAMS } from './rules.js';
import { ev } from './world.js';
import { become, onSalt } from './contacts.js';
import { ashore } from './water.js';

// the Things a wind of `row` touches now, ids ascending
export function clockTargets(S, row) {
  const out = [];
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'world' || t.fix || (t.mode !== 'rest' && t.mode !== 'walk')) continue;
    if (rowOf(t.mode === 'rest' ? t.cell : cellAt(t.x, t.z)) !== row) continue;
    if (onSalt(S, t) || t.changedAt === S.tick) continue; // nothing on Salt ages; a Thing changes at most once a tick
    out.push(t);
  }
  return out;
}
export const clockReady = (S) => S.tick >= S.clock.readyAt && !S.clock.sorry;
export function windClock(S, row) {
  const C = S.clock;
  C.readyAt = S.tick + CLOCK_RECOVERY;
  C.row = row; C.at = S.tick;
  S.stats.winds = (S.stats.winds || 0) + 1;
  if (C.bent) { C.sorry = { row, at: S.tick + SORRY }; ev(S, { t: 'sorry', row, at: C.sorry.at }); return; }
  const ids = [];
  for (const t of clockTargets(S, row)) { ids.push(t.id); ashore(S, t); become(S, t, 'Time'); }
  ev(S, { t: 'tock', row, ids, bent: false });
}
export function bendClock(S) {
  if (S.clock.bent) return;
  S.clock.bent = true;
  ev(S, { t: 'bent', tool: 'clock' });
}
// a Bent clock's apology runs out: the row turns back (step 2, deliberate tool contacts)
export function clockStep(S) {
  const so = S.clock.sorry;
  if (!so || S.tick < so.at) return;
  S.clock.sorry = null;
  const ids = [];
  for (const t of clockTargets(S, so.row)) if (rewind(S, t)) ids.push(t.id);
  ev(S, { t: 'tock', row: so.row, ids, bent: true });
}

// fixture names (a lineage entry that was a fixture is not a form a Thing can go back to) and lineage labels that are not variants
const FIXNAMES = new Set();
for (const f of FAMS) for (const c of Object.keys(BECOME[f])) { const r = BECOME[f][c]; if (r.op === 'fixture') FIXNAMES.add(r.name); }
const LABEL = { 'Something Else': '', 'Three Little Excuses': '', 'Forwarding Addresses': '', 'Flying Fish': '', Tumbler: '', 'Fish in a Coat': '' };
// One step back in its lineage: the form before the one it is now (a second Bent tick goes one further back). A Fish in a Coat with
// Fish still inside is not turned back (they would have no coat to wait in). False if there is nothing to go back to.
export function rewind(S, t) {
  if (t.coatFish && t.coatFish.length) return false;
  let i = t.back && t.back.len === t.lineage.length ? t.back.i : t.lineage.length - 1;
  for (let j = i - 1; j >= 0; j--) {
    const [f, v0] = t.lineage[j];
    if (FIXNAMES.has(v0)) continue;
    const v = LABEL[v0] !== undefined ? LABEL[v0] : v0;
    if (f === t.fam && v === t.variant) continue;
    const from = t.fam;
    t.fam = f; t.variant = v;
    t.lineage.push([f, v]);
    t.back = { i: j, len: t.lineage.length };
    t.age = 0; t.agedOut = false; t.parked = false; t.changedAt = S.tick;
    ev(S, { t: 'become', id: t.id, from, to: f, variant: v, contact: 'Bent clock' });
    return true;
  }
  return false;
}

// The jar (handoff 2: the tool row's slot 6; 4.3: an owner). A shelf Thing goes in when the jar is empty.
export function toJar(S, slot) {
  const id = S.shelf[slot];
  S.shelf[slot] = 0;
  S.things[id].owner = { k: 'jar' };
  S.jar = id;
  ev(S, { t: 'jarIn', id, slot });
}
