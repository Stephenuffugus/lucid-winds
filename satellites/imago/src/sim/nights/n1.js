// Night one's arrivals: tick, visitor, column, and `cross`, the ticks from entering to reaching the door along its path
// (the simulation turns it into a whole-number speed, visitors.js). Edit these lines to redesign the night.
// Every visitor must be able to reach the house by tick 6900 (230 s): tick + cross <= 6900, plus any vine slowing.
// Round three: seven Ushers, so a person always has something coming (the director's lines, 2 Dec).
export const N1 = [
  { tick: 600, type: 'Usher', col: 3, cross: 3300 },  // 20 s, crossing in 110 s: the slow first lesson, at the door by 130 s
  { tick: 2250, type: 'Usher', col: 1, cross: 2400 }, // 75 s, crossing in 80 s: by 155 s
  { tick: 3000, type: 'Usher', col: 5, cross: 2250 }, // 100 s, crossing in 75 s: by 175 s
  { tick: 3660, type: 'Usher', col: 2, cross: 2100 }, // 122 s, crossing in 70 s: by 192 s
  { tick: 4260, type: 'Usher', col: 4, cross: 1950 }, // 142 s, crossing in 65 s: by 207 s
  { tick: 4800, type: 'Usher', col: 3, cross: 1860 }, // 160 s, crossing in 62 s: by 222 s
  { tick: 5160, type: 'Usher', col: 1, cross: 1680 }, // 172 s, crossing in 56 s: by 228 s
];
