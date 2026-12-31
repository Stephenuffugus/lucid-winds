/* brain.js: turns "how sure am I of every word" into things said out loud. No page and no clock in here, so the same rules can be tested alone.
   A word has to win two looks running before it is said; a word that was wrong is never said again in the round; nothing is said while unsure. */
(function (root) {
  var WEAR = { hat: 1, crown: 1, bowtie: 1, eyeglasses: 1, headphones: 1 };
  var WEARER = { cat: 1, rabbit: 1, bear: 1, 'teddy-bear': 1, penguin: 1, snowman: 1, sheep: 1, lion: 1, panda: 1, 'smiley face': 1, camel: 1, giraffe: 1, horse: 1, hedgehog: 1, squirrel: 1, zebra: 1, elephant: 1, flamingo: 1, octopus: 1, snail: 1, crocodile: 1, fish: 1, shark: 1, swan: 1 };
  function Brain(words) { this.words = words; this.reset(0); }
  Brain.prototype.reset = function (now) { this.out = {}; this.said = []; this.cand = -1; this.wins = 0; this.lastSay = now - 400; this.lastTalk = now + 700; this.sum = null; this.looks = 0; };
  /* how sure it must be: strict while the pen moves, looser the longer the pen rests */
  Brain.prototype.need = function (down, rest) { return down ? 0.62 : Math.max(0.11, 0.38 - rest / 1000 * 0.11); };
  /* p: a number for every word. down: is the pen on the paper. rest: ms since it was lifted. Gives null, {hum:1} or {say:[words],p:how sure} */
  Brain.prototype.look = function (p, now, down, rest) {
    var i, a = -1, b = -1, left = 0, n = p.length; this.looks++;
    for (i = 0; i < n; i++) { if (this.out[i]) continue; left += p[i]; if (a < 0 || p[i] > p[a]) { b = a; a = i; } else if (b < 0 || p[i] > p[b]) b = i; }
    if (a < 0) return null;
    this.sum = p; var pa = p[a] / (left + 0.04), pb = b < 0 ? 0 : p[b] / (left + 0.04);
    if (a === this.cand) this.wins++; else { this.cand = a; this.wins = 1; }
    var gap = now - this.lastSay, wa = this.words[a], wb = b < 0 ? '' : this.words[b];
    if (this.wins >= 2 && gap > 1000) {
      if (!down && pa + pb > 0.5 && pb > 0.2 && ((WEARER[wa] && WEAR[wb]) || (WEARER[wb] && WEAR[wa]))) return this.tell(WEAR[wb] ? [a, b] : [b, a], pa + pb, now);
      if (pa >= this.need(down, rest)) return this.tell([a], pa, now);
    }
    if (gap > 2400 && now - this.lastTalk > 3400) { this.lastTalk = now; return { hum: 1 }; }
    return null;
  };
  Brain.prototype.tell = function (ids, p, now) { var s = this, w = ids.map(function (i) { s.out[i] = 1; return s.words[i]; }); this.said = this.said.concat(w); this.cand = -1; this.wins = 0; this.lastSay = this.lastTalk = now; return { say: w, p: p }; };
  /* It knows, and it does not say so yet. The round is won from here on; the page stops its clock and keeps the score of this moment.
     Till the ink has rested, or for a while at the longest, it teases. A tease always has time to be read, and at the longest a line of the pen may end first. */
  var PAUSE = 1500, LONG = 14000, FIRST = 250, EVERY = 3800, READ = 1100, MOST = 3;
  Brain.prototype.hold = function (now) { this.held = now; this.quip = now - EVERY + FIRST; this.quips = 0; };
  /* rest: ms since the ink last moved, the pen up or down. Gives 'tell', 'tease' or '' */
  Brain.prototype.wait = function (now, rest) {
    var on = now - this.held, read = !this.quips || now - this.quip >= READ;
    if (read && (rest >= PAUSE || (on >= LONG && rest >= 250) || on >= LONG + 4000)) return 'tell';
    if (now - this.quip >= EVERY && this.quips < MOST && on < LONG - READ) { this.quip = now; this.quips++; return 'tease'; }
    return '';
  };
  /* its best thought that is not the word and was not said: what a near miss on purpose may name */
  Brain.prototype.near = function (word) { var s = this.said; return this.best().filter(function (w) { return w !== word && s.indexOf(w) < 0; })[0] || ''; };
  /* a wipe starts the paper again but not the memory of what was wrong */
  Brain.prototype.wipe = function () { this.cand = -1; this.wins = 0; this.sum = null; };
  /* the three best thoughts it has now, words already said among them (used when the time is up) */
  Brain.prototype.best = function () { var p = this.sum, w = this.words; if (!p) return []; return Array.prototype.map.call(p, function (v, i) { return [v, i]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, 3).map(function (q) { return w[q[1]]; }); };
  root.HunchBrain = Brain;
})(typeof self !== 'undefined' ? self : globalThis);
