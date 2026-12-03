// Whole numbers only. 65536 units to a cell. Row 0 is next to the sill.
export const U = 65536;
export const HALF = 32768;
export const COLS = 7, ROWS = 8, CELLS = 56;
export const TPS = 30;
export const NIGHT = 7200;
export const cellOf = (c, r) => r * COLS + c;
export const colOf = (cell) => cell % COLS;
export const rowOf = (cell) => Math.trunc(cell / COLS);
export const cx = (c) => c * U + HALF;
export const cz = (r) => r * U + HALF;
export const DOOR_X = 3 * U + HALF, DOOR_Z = 0, DOOR_CELL = 3;
export const inBoard = (c, r) => c >= 0 && c < COLS && r >= 0 && r < ROWS;
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
// the cell under a point; z beyond the far edge counts as the far row
export function cellAt(x, z) {
  const c = clamp(Math.trunc(x / U), 0, COLS - 1);
  const r = clamp(Math.trunc(z / U), 0, ROWS - 1);
  return cellOf(c, r);
}
export function fnv(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
