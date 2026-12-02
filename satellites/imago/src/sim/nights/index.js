// The week's schedules. Nights 3 to 7 have no cast of their own yet (the Twins, the Tide, the Weather, the Creditor, the Appetite,
// the Landlord are later milestones): they play night two's lines again (STUBS).
import { N1 } from './n1.js';
import { N2 } from './n2.js';
export const WEEK = 7;
export function scheduleFor(n) {
  const src = n === 1 ? N1 : N2;
  return src.map((e) => ({ tick: e.tick, type: e.type, col: e.col, cross: e.cross }));
}
