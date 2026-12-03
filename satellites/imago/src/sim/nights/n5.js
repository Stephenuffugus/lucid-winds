// Night five's arrivals (handoff 8: the Breath, The Weather). Same line format as n1.js; tick + cross <= 6900 (230 s).
// The first Weather comes at 30 s or later: the breath is new tonight. Nights six and seven replay these lines (nights/index.js).
// A Weather gusts toward the house every 10 s from the cell in front of it (wind.js): what lies in its column is blown at the house.
export const N5 = [
  { tick: 600, type: 'Usher', col: 3, cross: 3000 },          // 20 s, by 120 s
  { tick: 900, type: 'The Weather', col: 4, cross: 3600 },    // 30 s, by 150 s
  { tick: 1800, type: 'The Tide', col: 2, cross: 3000 },      // 60 s, columns 1 to 3, by 160 s
  { tick: 2400, type: 'Moth Choir', col: 5, cross: 2700 },    // 80 s, by 170 s
  { tick: 3000, type: 'Twins', col: 1, cross: 2700 },         // 100 s, columns 1 and 5, by 190 s
  { tick: 3600, type: 'The Weather', col: 1, cross: 2700 },   // 120 s, by 210 s
  { tick: 4200, type: 'Usher', col: 6, cross: 2400 },         // 140 s, by 220 s
  { tick: 5100, type: 'Usher', col: 0, cross: 1650 },         // 170 s, by 225 s
];
