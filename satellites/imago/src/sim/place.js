import { COLS, ROWS, cellOf, colOf, rowOf, cx, cz, clamp } from './fixed.js';
import { SETTLE, MAX_THINGS, PHASE, BODY_CAP } from './rules.js';
import { activeCount, bodyCount, capFull } from './world.js';
// The intended cell, then outward by Chebyshev distance, ties by row then column. -1: the board is full.
// `skip`: a cell never chosen; `row0`: only the row next to the sill (the Bone's rattle)
export function findCell(S, intended, skip = -1, row0 = false) {
  const r0 = rowOf(intended), c0 = colOf(intended);
  for (let d = 0; d < 8; d++) {
    for (let r = r0 - d; r <= r0 + d; r++) {
      if (r < 0 || r >= ROWS || (row0 && r !== 0)) continue;
      for (let c = c0 - d; c <= c0 + d; c++) {
        if (c < 0 || c >= COLS) continue;
        if (Math.max(Math.abs(r - r0), Math.abs(c - c0)) !== d) continue;
        const cell = cellOf(c, r);
        if (S.occ[cell] === 0 && cell !== skip) return cell;
      }
    }
  }
  return -1;
}
export const rowBehind = (cell) => cellOf(colOf(cell), clamp(rowOf(cell) + 1, 0, ROWS - 1));
// Put a Thing to rest on a free cell. A fresh episode unless it only changed in place.
export function restAt(S, t, cell, fresh = true) {
  t.owner = { k: 'world' };
  t.mode = 'rest';
  t.cell = cell;
  t.x = cx(colOf(cell));
  t.z = cz(rowOf(cell));
  t.tx = -1; t.tz = -1;
  S.occ[cell] = t.id;
  if (fresh) { t.ep++; t.epTicks = 0; t.epStart = S.tick; t.latch.soil = false; t.settle = S.tick + SETTLE; }
}
// Rest it where it wants, or nearest; else it waits as a parcel. Never lost.
export function placeOrParcel(S, t, intended, fresh = true) {
  const cell = findCell(S, intended);
  if (cell >= 0) { restAt(S, t, cell, fresh); return cell; }
  t.owner = { k: 'parcel', at: intended };
  t.mode = 'wait'; t.cell = -1;
  S.parcels.push(t.id);
  S.parcels.sort((a, b) => a - b);
  return -1;
}
export function parcelStep(S) {
  if (!S.parcels.length) return;
  const keep = [];
  let act = -1, body = 0; // the active count, taken once per tick and kept up to date here (a dusk parcel placed becomes active)
  const cap = BODY_CAP; // lever B: and the bodies (a dusk parcel is never a fixture, so each one placed is a body)
  for (const id of S.parcels) {
    const t = S.things[id];
    // dormant tokens and arrivals past the caps wait for dusk, then come back by the same rule
    if (t.owner.dusk && S.tick >= PHASE.visit) { keep.push(id); continue; }
    // and only while the plain holds fewer than 64 active Things (handoff 4.10): the rest wait for the next dusk (M4)
    if (t.owner.dusk) { if (act < 0) { act = activeCount(S); if (cap) body = bodyCount(S); } if (act >= MAX_THINGS || (cap && body >= cap)) { keep.push(id); continue; } }
    const cell = findCell(S, t.owner.at);
    if (cell >= 0) { if (t.owner.dusk) { act++; body++; } restAt(S, t, cell, true); S.events.push({ t: 'unparcel', id, cell }); } else keep.push(id);
  }
  S.parcels = keep;
}
// A Thing arriving on the plain (laid, born, released, a guest walking back). Past 64 active Things it waits as a parcel
// until dusk (handoff 4.10), counted; otherwise the placement rule.
export function arrive(S, t, intended) {
  if (capFull(S)) { duskParcel(S, t, intended, 'full'); return -1; }
  return placeOrParcel(S, t, intended, true);
}
export function duskParcel(S, t, at, why) {
  t.owner = { k: 'parcel', at, dusk: true, why };
  t.mode = 'wait'; t.cell = -1; t.tx = -1; t.tz = -1;
  S.parcels.push(t.id);
  S.parcels.sort((a, b) => a - b);
  S.events.push({ t: 'parcel', id: t.id, why, tick: S.tick });
}
