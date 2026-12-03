// Night two's arrivals (handoff 8: the Lamp, the Moth Choir). Same line format as n1.js; tick + cross <= 6900.
// A Moth Choir's speed is set for its longest possible walk (to an edge column and back along row 0), so wherever the lamp is
// it can reach the house by 230 s (visitors.js).
export const N2 = [
  { tick: 600, type: 'Usher', col: 3, cross: 3000 },        // 20 s, by 120 s
  { tick: 1500, type: 'Moth Choir', col: 2, cross: 2700 },  // 50 s, by 140 s
  { tick: 2700, type: 'Usher', col: 1, cross: 2400 },       // 90 s, by 170 s
  { tick: 3300, type: 'Moth Choir', col: 5, cross: 2400 },  // 110 s, by 190 s
  { tick: 4200, type: 'Usher', col: 5, cross: 2100 },       // 140 s, by 210 s
  { tick: 4800, type: 'Moth Choir', col: 1, cross: 1950 },  // 160 s, by 225 s
];
