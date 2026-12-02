// The one function pair that places things. A Thing in the window is straight above its miniature. The window's rows are
// `wch` tall (shorter than the table's `ch`, to leave a strip of sky above the far row): depth in the window is the table's depth
// times wch/ch, the same proportion everywhere.
import { U, COLS, ROWS, cellOf } from '../sim/fixed.js';
export const tableXY = (L, x, z) => [x / U * L.cw, L.sy + L.sill / 2 + z / U * L.ch];
export const windowXY = (L, x, z) => [x / U * L.cw, L.sy - L.sill / 2 - z / U * L.wch];
export const depthScale = (z) => 1 - 0.38 * Math.min(z, 8 * U) / (8 * U);
// screen point on the table -> fractional cell coordinates, or null when off the table
export function tableCellF(L, px, py) {
  const fx = px / L.cw, fz = (py - L.tableTop) / L.ch;
  if (fx < 0 || fx >= COLS || fz < 0 || fz >= ROWS) return null;
  return [fx, fz];
}
export function windowCellF(L, px, py) {
  const fx = px / L.cw, fz = (L.sy - L.sill / 2 - py) / L.wch;
  if (fx < 0 || fx >= COLS || fz < 0 || fz >= ROWS) return null;
  return [fx, fz];
}
// Snap with memory: keep the chosen cell until the point is more than a quarter cell inside another.
export function snapCell(prev, f) {
  if (!f) return -1;
  const c = Math.floor(f[0]), r = Math.floor(f[1]);
  const cell = cellOf(c, r);
  if (prev < 0 || prev === cell) return cell;
  const inX = Math.min(f[0] - c, c + 1 - f[0]), inZ = Math.min(f[1] - r, r + 1 - f[1]);
  return inX > 0.25 && inZ > 0.25 ? cell : prev;
}
export function cellRect(L, cell, where) {
  const c = cell % 7, r = Math.trunc(cell / 7);
  if (where === 'table') return [c * L.cw, L.tableTop + r * L.ch, L.cw, L.ch];
  return [c * L.cw, L.sy - L.sill / 2 - (r + 1) * L.wch, L.cw, L.wch];
}
