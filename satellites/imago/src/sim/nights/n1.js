// Night one's arrivals: tick, visitor, column, and `cross`, the ticks from entering to reaching the door along its path
// (the simulation turns it into a whole-number speed, visitors.js). Edit these lines to redesign the night.
// Every visitor must be able to reach the house by tick 6900 (230 s): tick + cross <= 6900, plus any vine slowing.
export const N1 = [
  { tick: 600, type: 'Usher', col: 3, cross: 3300 },  // 20 s, crossing in 110 s: the slow first lesson, alone for a minute
  { tick: 2400, type: 'Usher', col: 1, cross: 2400 }, // 80 s, crossing in 80 s: at the door by 160 s
  { tick: 3750, type: 'Usher', col: 5, cross: 2100 }, // 125 s, crossing in 70 s: at the door by 195 s
  { tick: 4950, type: 'Usher', col: 2, cross: 1800 }, // 165 s, crossing in 60 s: at the door by 225 s
];
