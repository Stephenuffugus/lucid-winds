import { COLS, ROWS, cellOf, colOf, rowOf, cx, cz, clamp } from './fixed.js';
import { SETTLE } from './rules.js';
// The intended cell, then outward by Chebyshev distance, ties by row then column. -1: the board is full.
export function findCell(S, intended) {
  const r0 = rowOf(intended), c0 = colOf(intended);
  for (let d = 0; d < 8; d++) {
    for (let r = r0 - d; r <= r0 + d; r++) {
      if (r < 0 || r >= ROWS) continue;
      for (let c = c0 - d; c <= c0 + d; c++) {
        if (c < 0 || c >= COLS) continue;
        if (Math.max(Math.abs(r - r0), Math.abs(c - c0)) !== d) continue;
        const cell = cellOf(c, r);
        if (S.occ[cell] === 0) return cell;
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
  for (const id of S.parcels) {
    const t = S.things[id];
    const cell = findCell(S, t.owner.at);
    if (cell >= 0) { restAt(S, t, cell, true); S.events.push({ t: 'unparcel', id, cell }); } else keep.push(id);
  }
  S.parcels = keep;
}
