/* ---------- keeping pace ----------
   Quality comes down in small steps nobody sees (8 percent of the pixels each), one second
   of slow frames at a time, and never goes back up while a match is on. If the last step
   bought nothing, pixels were not the trouble: the next match starts with them back. A match that ran clean
   from start to end earns one step back at the next start, unless that step has failed twice. */
export class Pace {
  constructor() { this.q = 0; this.last = 14; this.fails = []; this.rest(90); this.good = 0; this.from = this.back = null; this.stuck = 0; }
  rest(n) { this.wait = n; this.n = this.sum = this.bad = 0; }
  frame(ms) {                                    // one frame's length in; true when the quality step moved
    if (ms > 250) return false; if (this.wait > 0) { this.wait--; return false; }
    this.n++; this.sum += ms; if (ms > 21) this.bad++; if (this.n < 60 && this.sum < 1500) return false;
    const avg = this.sum / this.n, rough = this.bad / this.n; this.rest(0);
    if (avg <= 18 && rough < .15) { this.good++; return false; }
    this.good = 0; if (avg < this.stuck * 1.3) return false;
    // a screen shows whole refreshes only, so half the way down can still read as no gain: judge at the last step
    if (this.q >= this.last) { if (this.from && avg > this.from.avg * .95) { this.stuck = avg; this.back = this.from.q; } return false; }
    if (!this.from) this.from = { q: this.q, avg };
    this.fails[this.q] = (this.fails[this.q] || 0) + 1; this.q = Math.min(this.last, this.q + (avg > 32 ? 3 : avg > 24 ? 2 : 1)); this.rest(15); return true;
  }
  start() { this.from = null; if (this.back !== null) { this.q = this.back; this.back = null; this.good = 0; this.rest(60); return true; } const up = this.q > 0 && this.good > 20 && (this.fails[this.q - 1] || 0) < 2; if (up) this.q--; this.good = 0; this.rest(60); return up; }
}
