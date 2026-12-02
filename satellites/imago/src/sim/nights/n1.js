// Night one's arrivals: tick, visitor, column. Edit these lines to redesign the night.
// Every Usher must be able to reach the house by tick 6900 (handoff 8): at 103 units a tick the walk is
// 4772 ticks down column 3 and 5409 from columns 2 or 4 (they enter in the middle of the far row).
// So a column 3 Usher can start as late as tick 2128, a column 2 or 4 one as late as 1491.
export const N1 = [
  { tick: 600, type: 'Usher', col: 3 },  // 20 s: alone on the plain for the first 43 s; sits at 5373 if never hit
  { tick: 1300, type: 'Usher', col: 2 }, // 43 s: sits at about 6709
  { tick: 2100, type: 'Usher', col: 3 }, // 70 s: the latest that can still reach the house; sits at about 6873
];
