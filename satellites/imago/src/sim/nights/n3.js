// Night three's arrivals (handoff 8: the Finger, the Twins). Same line format as n1.js; tick + cross <= 6900 (230 s).
// A Twins line makes the pair, in columns c and 6 - c (visitors.js), both at the speed of the longer walk. The first Twins come
// at 40 s or later (the brief): the finger is new tonight and yesterday's throws are falling, so the first minute is Ushers.
export const N3 = [
  { tick: 600, type: 'Usher', col: 3, cross: 3000 },        // 20 s, by 120 s
  { tick: 1200, type: 'Twins', col: 1, cross: 3300 },       // 40 s, columns 1 and 5, by 150 s
  { tick: 2100, type: 'Moth Choir', col: 4, cross: 2700 },  // 70 s, by 160 s
  { tick: 3000, type: 'Usher', col: 0, cross: 2400 },       // 100 s, by 180 s
  { tick: 3600, type: 'Twins', col: 2, cross: 2700 },       // 120 s, columns 2 and 4, by 210 s
  { tick: 4500, type: 'Moth Choir', col: 6, cross: 2100 },  // 150 s, by 220 s
  { tick: 5100, type: 'Usher', col: 5, cross: 1650 },       // 170 s, by 225 s
];
