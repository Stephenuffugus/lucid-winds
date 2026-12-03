// The week's schedules. Nights 4 to 7 have no cast of their own yet (the Tide, the Weather, the Creditor, the Appetite, the
// Landlord are later milestones): they play night three's lines again (STUBS). Night three is M6a's: the Twins.
import { N1 } from './n1.js';
import { N2 } from './n2.js';
import { N3 } from './n3.js';
export const WEEK = 7;
export function scheduleFor(n) {
  const src = n === 1 ? N1 : n === 2 ? N2 : N3;
  return src.map((e) => ({ tick: e.tick, type: e.type, col: e.col, cross: e.cross }));
}
