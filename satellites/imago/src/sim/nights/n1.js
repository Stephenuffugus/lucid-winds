// Night one's arrivals: tick, visitor, column. Edit these lines to redesign the night.
// Every Usher must be able to reach the house by tick 6900 (handoff 8): at 103 units a tick the walk is
// 4772 ticks down column 3 and 5409 from columns 2 or 4 (they enter in the middle of the far row) (it walks down, then along the near row to the door).
export const N1 = [
  { tick: 600, type: 'Usher', col: 3 },  // 20 s: the first, in the safe middle column; sits at 5373 if never hit
  { tick: 1140, type: 'Usher', col: 2 }, // 38 s: sits at 6549
  { tick: 1800, type: 'Usher', col: 3 }, // 60 s: sits at 6573
];
