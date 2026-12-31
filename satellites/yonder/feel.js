/* YONDER's feel in one table: every time is in ms, every length a share of the road, and nothing else in the game sets one.
   None of it touches a rule: the engine scores where the flag came down, whatever he does afterwards. */
export const FEEL = Object.freeze({
  /* the walk out to the flag: near places at once, far ones at a trot, never past about a second and a half */
  tripLeast: 260, tripMore: 1240, tripBend: 0.8, tripStride: 0.035, dustFrom: 0.3,
  /* the flag driven in, then the true place standing up */
  lift: 120, thump: 150, sink: 5, rise: 320,
  /* the gap, paced: one step is a twentieth of the road, the same on every road and every round, slower on the first of a new road */
  pace: 0.05, step: 115, probeStep: 165, longest: 2300, probeLongest: 2900,
  /* close enough to be there in one hop */
  close: 0.05, hop: 340, hopHigh: 26,
  /* the letter goes in, the lamp comes on, someone waves, and then the way on */
  post: 460, letterFlight: 200,
  /* three close ones running and the country wakes */
  wake: 3, wakeQuick: 0.62,
  /* a new length of road: he looks back at the 0 stone, then out to the far one */
  lookBack: 620, lookFar: 900,
  slide: 700, zoom: 950, flutter: 150,
  /* a finger that moved less than this was not a drag */
  slop: 10,
  less: Object.freeze({ trip: 180, lift: 60, thump: 60, rise: 80, step: 60, probeStep: 90, longest: 500, probeLongest: 900, hop: 300, post: 200 })
});
