/* WAGGLE: the dance code and the season, pure, shared by the page and by test/play.mjs.

   CONVENTIONS (checked by test/play.mjs for 24 sun positions x 24 patch bearings):
   - A bearing is measured CLOCKWISE FROM NORTH, in radians. The map has north at the top.
   - The sun's azimuth is a bearing too.
   - On the comb, "straight up" stands for the sun. The dance angle is the patch bearing minus the
     sun's azimuth, measured CLOCKWISE FROM STRAIGHT UP.
   - Screen coordinates have y DOWN, so a unit vector at clockwise angle a from up is (sin a, -cos a),
     on the comb and on the map alike. This single function is used for both, which is the point.
   - One second of waggle is one ring (one unit of distance) on the map. */
(function (root) {
  'use strict';
  var TAU = Math.PI * 2;
  function norm(a) { a = a % TAU; if (a <= -Math.PI) a += TAU; if (a > Math.PI) a -= TAU; return a; }
  function vec(a, len) { len = len == null ? 1 : len; return [Math.sin(a) * len, -Math.cos(a) * len]; }
  function angleOf(v) { return Math.atan2(v[0], -v[1]); }            /* the inverse of vec */
  function danceAngle(bear, sun) { return norm(bear - sun); }
  function runVec(bear, sun) { return vec(danceAngle(bear, sun)); }  /* her waggle run on the comb */
  function decode(run, sun) { return norm(angleOf(run) + sun); }     /* what a bee reading her concludes */
  /* canvas rotation that turns a sprite drawn heading along +x so that it heads along v */
  function spriteRotation(v) { return Math.atan2(v[1], v[0]); }

  /* how lively a dance is: richer patches get quicker return loops, a wider waggle and more followers */
  function vigour(q) { return { ret: 1.75 - 0.35 * q, hz: 11 + 1.5 * q, amp: 2.2 + 0.9 * q, followers: 1 + 2 * q }; }

  function rngOf(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* the rules of each year */
  function rules(year, idx) {
    var y = Math.min(year, 3);
    return {
      rings: y < 3, watch: y === 1, maxCycles: y >= 3 ? 3 : 99,
      sunNorth: y === 1 && idx < 3,
      sunMoves: y >= 2,
      dancers: y === 1 ? (idx < 3 ? 1 : 2) : y === 2 ? (idx < 4 ? 2 : 3) : 3
    };
  }
  /* one dance of the eight: where the sun is, how it moves, and the patches being advertised */
  function newRound(year, idx, seed) {
    var r = rngOf(seed), ru = rules(year, idx), k, ds = [];
    var sun0 = ru.sunNorth ? 0 : norm(r() * TAU);
    /* the sun crosses the sky about 15 degrees an hour; here a round is a few minutes squeezed into
       one, so it drifts about a degree every two seconds, always clockwise (northern summer, by day) */
    var sunRate = ru.sunMoves ? (0.4 + 0.3 * r()) * Math.PI / 180 : 0;
    var qs = [1, 2, 3].sort(function () { return r() - 0.5; });
    for (k = 0; k < ru.dancers; k++) {
      var bear, dist, tries = 0, ok;
      do {
        bear = norm(r() * TAU); dist = 0.8 + r() * 2.2; ok = true;
        for (var j = 0; j < ds.length; j++) if (Math.abs(norm(bear - ds[j].bear)) < Math.PI / 3) ok = false;
      } while (!ok && ++tries < 50);
      ds.push({ bear: bear, dist: dist, q: ru.dancers === 1 ? 2 + (r() < 0.5 ? 1 : 0) : qs[k] });
    }
    return { year: year, idx: idx, sun0: sun0, sunRate: sunRate, dancers: ds, rules: ru };
  }
  /* today's forage: one season a day, the same for everyone. The date key (YYYY-MM-DD, the player's own
     calendar day) seeds eight year-two dances (the sun moves, two then three dancers, rings on the map). */
  function daySeed(k) { var h = 2166136261; for (var i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 1e9; }
  function dayRound(k, idx) { return newRound(2, idx, daySeed(k) * 13 + idx * 7919); }
  function sunAt(R, t) { return norm(R.sun0 + R.sunRate * t); }

  /* where the foragers went against what was there. err in rings; the patch they find is the
     nearest one, so reading the best dancer well pays most */
  function judge(R, guess) {
    var best = null;
    R.dancers.forEach(function (d, i) {
      var p = vec(d.bear, d.dist), e = Math.hypot(guess[0] - p[0], guess[1] - p[1]);
      if (!best || e < best.e) best = { i: i, e: e, q: d.q };
    });
    best.acc = best.e < 0.35 ? 3 : best.e < 0.7 ? 2 : best.e < 1.15 ? 1 : 0;
    best.honey = best.acc * best.q;
    return best;
  }

  /* winter: the hive eats, and what is left over (or missing) grows or shrinks it */
  var HIVE = { start: 4, min: 2, max: 12 };
  function winterNeed(frames) { return 8 + 4 * frames; }
  function winter(frames, honey) {
    var need = winterNeed(frames), d = honey - need;
    var nf = d >= 0 ? frames + Math.min(3, Math.floor(d / 8)) : frames - Math.min(3, Math.ceil(-d / 8));
    return { need: need, frames: Math.max(HIVE.min, Math.min(HIVE.max, nf)) };
  }

  var M = { TAU: TAU, norm: norm, vec: vec, angleOf: angleOf, danceAngle: danceAngle, runVec: runVec, decode: decode,
    spriteRotation: spriteRotation, vigour: vigour, rules: rules, newRound: newRound, sunAt: sunAt, judge: judge,
    winter: winter, winterNeed: winterNeed, daySeed: daySeed, dayRound: dayRound, HIVE: HIVE, rngOf: rngOf };
  root.WaggleModel = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : this);
