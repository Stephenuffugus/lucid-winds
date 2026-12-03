// Night six's visitors (handoff 6): The Creditor and The Appetite, their husks (a sundial, a well) and the Bent sack.
import { ROWS, colOf, rowOf, cellAt, U } from './fixed.js';
import { SACK_EYES } from './rules.js';
import { ev } from './world.js';
import { become, onSalt, salted, unfix } from './contacts.js';
import { ashore, breathMap } from './water.js';
import { arrive, rowBehind } from './place.js';

const onBoard = (v) => v.z < ROWS * U;
// Step 3, visitors' bodies: a walking Creditor ages everything within one cell of it (Chebyshev, its own cell too) one Time step as
// it passes: once per Thing per Creditor (v.aged). Resting or walking, not a fixture, not gliding, not on Salt. A Thing that already
// changed this tick waits a tick (it is not yet marked).
export function creditorStep(S) {
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.kind !== 'creditor' || v.state !== 'walk' || !onBoard(v)) continue;
    const c = cellAt(v.x, v.z), c0 = colOf(c), r0 = rowOf(c);
    for (const id of S.thingIds) {
      const t = S.things[id];
      if (t.owner.k !== 'world' || t.fix || (t.mode !== 'rest' && t.mode !== 'walk')) continue;
      const tc = t.mode === 'rest' ? t.cell : cellAt(t.x, t.z);
      if (Math.max(Math.abs(colOf(tc) - c0), Math.abs(rowOf(tc) - r0)) > 1) continue;
      if (v.aged.indexOf(id) >= 0 || t.changedAt === S.tick || onSalt(S, t)) continue;
      v.aged.push(id);
      ev(S, { t: 'credit', visitor: vid, id });
      ashore(S, t);
      become(S, t, 'Time');
    }
  }
}
// A Creditor's husk is a sundial: Things resting on its cell age at double speed (contacts.ageStep). The cells, or null.
export function sundials(S) {
  let out = null;
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.kind === 'creditor' && v.state === 'husk') (out = out || []).push(cellAt(v.x, v.z)); }
  return out;
}
// After the movers: a walking Appetite on Salt turns inside out (everything it carries comes out at once, as it was, and the Salt folds
// back into Bone); else it eats the resting Thing on its cell (not a fixture, not hidden in Potato's Breath, not Glass) onto the top
// of its stack. The tell: its mouth is drawn open over the next cell of its path (v.tx, v.tz).
export function appetiteStep(S) {
  let hid = null;
  for (const vid of S.visitorIds) {
    const v = S.visitors[vid];
    if (v.kind !== 'appetite' || v.state !== 'walk' || !onBoard(v)) continue;
    const c = cellAt(v.x, v.z);
    if (salted(S, c)) { insideOut(S, v, c); continue; }
    const id = S.occ[c];
    if (!id) continue;
    const t = S.things[id];
    if (t.fix || t.mode !== 'rest' || t.traits.indexOf('Glass') >= 0) continue;
    if (!hid) hid = breathMap(S);
    if (hid[c]) continue;
    S.occ[c] = 0;
    t.owner = { k: 'in', at: vid };
    t.mode = 'wait'; t.cell = -1; t.tx = -1; t.tz = -1; t.parked = false; t.follow = null;
    v.stack.unshift(id); v.size = v.stack.length;
    S.stats.eaten = (S.stats.eaten || 0) + 1;
    ev(S, { t: 'eat', visitor: vid, id, cell: c });
  }
}
function insideOut(S, v, c) {
  const g = S.ter[c], salt = S.things[g.id];
  unfix(S, salt); // the Salt folds back into Bone (its own cell, or the nearest)
  const ids = v.stack.slice();
  v.stack = []; v.size = 0; v.captive = 0;
  const behind = rowBehind(c);
  for (const id of ids) { const t = S.things[id]; arrive(S, t, behind); S.stats.lays++; } // as it was: no striker, no new trait
  ev(S, { t: 'insideOut', visitor: v.id, ids, cell: c, salt: salt.id });
  v.state = 'husk';
  S.stats.emptied++;
  ev(S, { t: 'husk', visitor: v.id });
}
// An Appetite's husk is a well: a Thing that lands on its cell (a throw or an echo) drops in (owner {k:"well", at: the husk}) and comes
// back at the next dusk, onto the shelf's first free slot, else beside the well. The husk on that cell, or null.
export function wellAt(S, cell) {
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; if (v.kind === 'appetite' && v.state === 'husk' && cellAt(v.x, v.z) === cell) return v; }
  return null;
}
export function intoWell(S, t, v) {
  t.owner = { k: 'well', at: v.id };
  t.mode = 'wait'; t.cell = -1; t.tx = -1; t.tz = -1; t.parked = false;
  ev(S, { t: 'well', id: t.id, visitor: v.id });
}
// at the next night's dusk (night.js nextNight), oldest first
export function wellsReturn(S) {
  for (const id of S.thingIds) {
    const t = S.things[id];
    if (t.owner.k !== 'well') continue;
    const v = S.visitors[t.owner.at];
    const slot = S.shelf.indexOf(0);
    if (slot >= 0 && !S.tools.shelf.sat.length) { S.shelf[slot] = id; t.owner = { k: 'shelf', at: slot }; t.mode = 'wait'; ev(S, { t: 'wellBack', id, slot }); }
    else { const cell = arrive(S, t, cellAt(v.x, v.z)); ev(S, { t: 'wellBack', id, cell }); }
  }
}
// The Bent sack (sat on by The Appetite, evicted): every third potato from it comes out with its eyes already open (a Watcher)
export function bendSack(S) {
  if (S.tools.sack.bent) return;
  S.tools.sack.bent = true; S.tools.sack.n = 0;
  ev(S, { t: 'bent', tool: 'sack' });
}
export function sackEyes(S, t) {
  const sk = S.tools.sack;
  if (!sk.bent) return;
  sk.n = (sk.n || 0) + 1;
  if (sk.n % SACK_EYES || t.fam !== 'Tuber' || t.variant) return;
  t.variant = 'Watcher';
  t.lineage.push(['Tuber', 'Watcher']);
  ev(S, { t: 'eyesOpen', id: t.id });
}
// the next potato that comes out with its eyes open: how many throws from now (1 to 3), or 0 (the sack is straight)
export const sackNext = (S) => (S.tools.sack.bent ? SACK_EYES - ((S.tools.sack.n || 0) % SACK_EYES) : 0);
