/* smooth.js: frame times in, one answer out: make the picture a step lighter now, or leave it. Plain numbers, no page, so a test can feed it.
   About half a second that is slow all through earns a step. One long frame, or two side by side (a new material being made ready, a film opening), does not:
   the longest is left out, and four in ten of the rest must be slow too. */
export const SLOW = 21, LOOK = 500, REST = 350;
export function makeSmooth() {
  let q = [], sum = 0, rest = 0;
  const wipe = () => { q = []; sum = 0; };
  return { wipe, feed(ms) {
    if (!(ms > 0) || ms > 1000) { wipe(); return false; }   // the phone was asleep, or the page was behind another
    if (rest > 0) { rest -= ms; return false; }             // the step itself costs a frame or two: do not count those
    q.push(ms); sum += ms; while (q.length > 8 && sum - q[0] >= LOOK) sum -= q.shift();
    if (sum < LOOK || q.length < 8) return false;
    let top = 0, all = 0, slow = 0; for (const t of q) { if (t > top) top = t; all += Math.min(t, 50); if (t > SLOW) slow++; }
    const n = q.length - 1; all -= Math.min(top, 50); if (top > SLOW) slow--;
    if (all / n <= SLOW || slow / n < .4) return false; wipe(); rest = REST; return true; } };
}
/* the figures of one fight, kept as counts so asking for them costs nothing */
export function makeFigures() {
  const B = new Uint32Array(401); let n = 0, long = 0; const at = k => { let c = 0; for (let i = 0; i < 401; i++) { c += B[i]; if (c >= n * k) return i / 2; } return 200; };
  return { wipe() { B.fill(0); n = long = 0; }, feed(ms) { if (!(ms > 0) || ms > 1000) return; B[Math.min(400, Math.round(ms * 2))]++; n++; if (ms > 25) long++; }, get() { return { n, mid: n ? at(.5) : 0, slow: n ? at(.95) : 0, long }; } };
}
