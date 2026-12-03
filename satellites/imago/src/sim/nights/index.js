// The week's schedules. Night three is M6a's (the Twins), night four M6b's (The Tide). Nights 5 to 7 have no cast of their own
// yet (the Weather, the Creditor, the Appetite, the Landlord are later milestones): they play night four's lines again (STUBS).
import { N1 } from './n1.js';
import { N2 } from './n2.js';
import { N3 } from './n3.js';
import { N4 } from './n4.js';
export const WEEK = 7;
export function scheduleFor(n) {
  const src = n === 1 ? N1 : n === 2 ? N2 : n === 3 ? N3 : N4;
  return src.map((e) => ({ tick: e.tick, type: e.type, col: e.col, cross: e.cross }));
}
