// The week's schedules. Night three is M6a's (the Twins), night four M6b's (The Tide). Night five has the Weather.
// Night six has the Creditor and the Appetite. Night 7 has no cast of its own yet (the Landlord): it plays night six's lines again (STUBS).
import { N1 } from './n1.js';
import { N2 } from './n2.js';
import { N3 } from './n3.js';
import { N4 } from './n4.js';
import { N5 } from './n5.js';
import { N6 } from './n6.js';
export const WEEK = 7;
export function scheduleFor(n) {
  const src = n === 1 ? N1 : n === 2 ? N2 : n === 3 ? N3 : n === 4 ? N4 : n === 5 ? N5 : N6; // night six: the Creditor and the Appetite; seven replays it
  return src.map((e) => ({ tick: e.tick, type: e.type, col: e.col, cross: e.cross }));
}
