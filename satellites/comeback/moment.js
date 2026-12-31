// The third lock's big moment, as a clock and nothing else. It never touches the sim: while it is on, the page stops stepping, and the drawing layer reads u().
// First time in a run it is the whole ride (LONG), after that the quick one (SHORT). A tap skips it.
(function (root) {
  // drop: the camera is falling in behind it. hit: it sits in the cup. open: the moon is open. back: the first pad lights. home: the seat's own view again.
  const LONG = { drop: .38, hit: .94, open: 1.28, back: 1.76, home: 1.84, end: 2.15, ride: 1 }, SHORT = { drop: .0, hit: .14, open: .34, back: .50, home: .64, end: .84, ride: 0 };
  function createMoment() {
    const M = { on: false, t: 0, seen: 0, K: LONG, held: null,
      start(info) { M.on = true; M.t = 0; M.K = M.seen++ ? SHORT : LONG; M.info = info || null; M.skipped = false; },
      tick(dt) { if (!M.on) return false; M.t += dt; if (M.t >= M.K.end) M.on = false; return M.on; },   // false on the frame it ends: that frame steps again
      skip() { if (M.on && M.t > .12) { M.on = false; M.skipped = true; return true; } return false; },
      newRun() { M.on = false; M.seen = 0; } };
    return M;
  }
  const api = { createMoment, LONG, SHORT };
  if (typeof module !== 'undefined') module.exports = api; else root.CB = Object.assign(root.CB || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
