// The week's schedules. Night three is M6a's (the Twins), night four M6b's (The Tide). Night five has the Weather.
// Nights 6 and 7 have no cast of their own yet (the Creditor, the Appetite, the Landlord): they play night five's lines again (STUBS).
import { N1 } from './n1.js';
import { N2 } from './n2.js';
import { N3 } from './n3.js';
import { N4 } from './n4.js';
import { N5 } from './n5.js';
export const WEEK = 7;
export function scheduleFor(n) {
  const src = n === 1 ? N1 : n === 2 ? N2 : n === 3 ? N3 : n === 4 ? N4 : N5; // night five: the Weather; six and seven replay it
  return src.map((e) => ({ tick: e.tick, type: e.type, col: e.col, cross: e.cross }));
}
