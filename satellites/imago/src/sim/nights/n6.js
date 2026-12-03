// Night six's arrivals (handoff 8: the Clock and the Jar, The Creditor and The Appetite). Same line format as n1.js; tick + cross <= 6900.
// The first Creditor comes at 30 s, the first Appetite at 50 s: the clock is new tonight. Night seven replays these lines (nights/index.js).
// A Creditor ages everything within a cell of it as it passes; an Appetite eats what rests on its path (eaters.js).
export const N6 = [
  { tick: 600, type: 'Usher', col: 3, cross: 3000 },          // 20 s, by 120 s
  { tick: 900, type: 'The Creditor', col: 4, cross: 3600 },   // 30 s, by 150 s
  { tick: 1500, type: 'The Appetite', col: 2, cross: 3300 },  // 50 s, by 160 s
  { tick: 2400, type: 'Moth Choir', col: 5, cross: 2700 },    // 80 s, by 170 s
  { tick: 3000, type: 'The Weather', col: 1, cross: 2700 },   // 100 s, by 190 s
  { tick: 3600, type: 'The Creditor', col: 0, cross: 2700 },  // 120 s, by 210 s
  { tick: 4200, type: 'The Appetite', col: 5, cross: 2400 },  // 140 s, by 220 s
  { tick: 5100, type: 'Usher', col: 6, cross: 1650 },         // 170 s, by 225 s
];
