// Night four's arrivals (handoff 8: the Glass, The Tide). Same line format as n1.js; tick + cross <= 6900 (230 s).
// The first Tide comes at 30 s or later (the brief): the glass is new tonight. A Tide line's column is its middle (it is three
// cells wide). Nights five to seven replay these lines (nights/index.js).
export const N4 = [
  { tick: 600, type: 'Usher', col: 3, cross: 3000 },          // 20 s, by 120 s
  { tick: 900, type: 'The Tide', col: 2, cross: 3900 },       // 30 s, columns 1 to 3, by 160 s
  { tick: 1800, type: 'Moth Choir', col: 5, cross: 2700 },    // 60 s, by 150 s
  { tick: 2700, type: 'Twins', col: 1, cross: 2700 },         // 90 s, columns 1 and 5, by 180 s
  { tick: 3300, type: 'Usher', col: 0, cross: 2400 },         // 110 s, by 190 s
  { tick: 3900, type: 'The Tide', col: 4, cross: 2700 },      // 130 s, columns 3 to 5, by 220 s
  { tick: 4500, type: 'Moth Choir', col: 1, cross: 2100 },    // 150 s, by 220 s
  { tick: 5100, type: 'Usher', col: 6, cross: 1650 },         // 170 s, by 225 s
];
