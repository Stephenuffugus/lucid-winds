/* WAGGLE: the dance code and the season, pure, shared by the page and by test/play.mjs.

   CONVENTIONS (checked by test/play.mjs for 24 sun positions x 24 patch bearings):
   - A bearing is measured CLOCKWISE FROM THE TOP OF THE MAP, in radians. The map has no compass:
     the sun on its rim is the only landmark (so the sun may stand at the top without being false).
   - The sun's place is a bearing too.
   - On the comb, "straight up" stands for the sun. The dance angle is the patch bearing minus the
     sun's bearing, measured CLOCKWISE FROM STRAIGHT UP.
   - Screen coordinates have y DOWN, so a unit vector at clockwise angle a from up is (sin a, -cos a),
     on the comb and on the map alike. This single function is used for both, which is the point.
   - One second of waggle is one ring (one unit of distance) on the map. */
(function (root) {
  'use strict';
  var TAU = Math.PI * 2, DEG = Math.PI / 180;
  function norm(a) { a = a % TAU; if (a <= -Math.PI) a += TAU; if (a > Math.PI) a -= TAU; return a; }
  function vec(a, len) { len = len == null ? 1 : len; return [Math.sin(a) * len, -Math.cos(a) * len]; }
  function angleOf(v) { return Math.atan2(v[0], -v[1]); }            /* the inverse of vec */
  function danceAngle(bear, sun) { return norm(bear - sun); }
  function runVec(bear, sun) { return vec(danceAngle(bear, sun)); }  /* her waggle run on the comb */
  function decode(run, sun) { return norm(angleOf(run) + sun); }     /* what a bee reading her concludes */
  /* canvas rotation that turns a sprite drawn heading along +x so that it heads along v */
  function spriteRotation(v) { return Math.atan2(v[1], v[0]); }

  /* how lively a dance is: richer patches get quicker return loops, a wider waggle and more followers */
  function vigour(q) { return { ret: 1.6 - 0.3 * q, hz: 11 + 1.5 * q, amp: 2.2 + 0.9 * q, followers: 1 + 2 * q }; }

  function rngOf(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- the field guide: one new flower each day of the first year, in the order they bloom ---------- */
  var FLOWERS = [
    { key: 'willow',    name: 'Pussy willow',  when: 0, fact: 'Among the first pollen of the year, before most flowers open.' },
    { key: 'dandelion', name: 'Dandelion',     when: 0, fact: 'Opens in the sun and closes at night and in rain.' },
    { key: 'apple',     name: 'Apple blossom', when: 0, fact: 'Bees carry its pollen from tree to tree, and the apples set.' },
    { key: 'hawthorn',  name: 'Hawthorn',      when: 0, fact: 'Flowers in May. In Britain it is also called the may tree.' },
    { key: 'clover',    name: 'White clover',  when: 1, fact: 'Each round head is made of many small flowers.' },
    { key: 'lime',      name: 'Lime tree',     when: 1, fact: 'Its small flowers hang under the leaves and scent the air.' },
    { key: 'bramble',   name: 'Bramble',       when: 1, fact: 'Every blackberry starts as one of these flowers.' },
    { key: 'lavender',  name: 'Lavender',      when: 1, fact: 'Its flowers grow in spikes at the top of long stems.' },
    { key: 'borage',    name: 'Borage',        when: 1, fact: 'Its blue star flowers hang face down.' },
    { key: 'phacelia',  name: 'Phacelia',      when: 2, fact: 'Farmers sow it between crops, and bees crowd it.' },
    { key: 'heather',   name: 'Heather',       when: 2, fact: 'Heather honey is so thick it sets like jelly in the comb.' },
    { key: 'ivy',       name: 'Ivy',           when: 2, fact: 'It flowers in autumn, when little else does.' }
  ];
  var SEASONS = ['spring', 'summer', 'autumn'];
  var DAYS = 12;

  /* how near the foragers must land, in rings: very wide at first, tightening over many days.
     n counts every scored day the player has had, across years (1 = the very first). Farther patches
     forgive a little more (reach(), below): recruits search a wider area the farther they fly, and a
     reading error of a few degrees lands farther off at three rings than at one. */
  function tolerance(n) {
    if (n <= 1) return 2.4;
    if (n === 2) return 1.8;
    if (n === 3) return 1.45;
    return Math.max(0.55, 1.35 * Math.pow(0.95, n - 4));
  }

  /* the shape of each day. Year 1 teaches: day 1 the ghost line, day 2 the angle alone (the
     distance is given), day 3 the distance (a pulse travels as far as she buzzes). Then the
     season: spring flowers near, summer far, a windy day, a cloudy day, autumn. */
  var Y1 = [
    { kind: 'ghost', dist: [1.5, 1.5] },
    { kind: 'angle', dist: [1.6, 1.6] },
    { kind: 'pulse', dist: [2.3, 2.5] },
    { kind: 'read',  dist: [0.9, 1.5] },
    { kind: 'read',  dist: [1.6, 2.4] },
    { kind: 'read',  dist: [1.8, 2.7] },
    { kind: 'read',  dist: [1.4, 2.2], wind: true },
    { kind: 'read',  dist: [2.2, 2.9] },
    { kind: 'read',  dist: [1.3, 2.3], cloud: true },
    { kind: 'read',  dist: [1.8, 2.8] },
    { kind: 'read',  dist: [1.2, 2.2], wind: true },
    { kind: 'read',  dist: [1.0, 2.0], cloud: true }
  ];
  function seasonOf(day) { return day <= 4 ? 0 : day <= 9 ? 1 : 2; }
  function plan(year, day) {
    var p;
    if (year <= 1) p = Y1[day - 1];
    else p = { kind: 'read', dist: seasonOf(day) === 1 ? [1.6, 2.9] : seasonOf(day) === 0 ? [0.8, 1.8] : [1.1, 2.4],
      wind: day === 3 || day === 7 || day === 10, cloud: day === 5 || day === 9 || day === 12 };
    var dancers = year <= 1 ? 1 : (year === 2 ? (day >= 2 ? 2 : 1) : (day >= 6 ? 3 : 2));
    return { year: year, day: day, kind: p.kind, dist: p.dist, wind: !!p.wind, cloud: !!p.cloud, dancers: dancers,
      season: seasonOf(day), rings: year < 3 || day <= 2 };
  }
  /* the number of scored days before this one: what the tolerance is counted on */
  function dayNumber(year, day) { return (year - 1) * DAYS + day; }

  /* one day: where the sun is, the wind, and the patches being advertised */
  function newDay(year, day, seed, nOverride) {
    var r = rngOf(seed), pl = plan(year, day), k, ds = [];
    var sun = pl.kind === 'ghost' ? 0 : pl.kind === 'angle' ? Math.PI / 2 : norm(r() * TAU);
    var qs = pl.dancers === 1 ? [1] : pl.dancers === 2 ? (r() < 0.5 ? [1, 2] : [2, 1]) : [1, 2, 3].sort(function () { return r() - 0.5; });
    for (k = 0; k < pl.dancers; k++) {
      var bear, dist, tries = 0, ok;
      do {
        if (pl.kind === 'ghost') bear = 35 * DEG;                      /* up and to the right, plain to see */
        else if (pl.kind === 'angle') bear = Math.PI / 2 + 70 * DEG;    /* sun on the right, flowers down-right */
        else bear = norm(r() * TAU);
        dist = pl.dist[0] + r() * (pl.dist[1] - pl.dist[0]); ok = true;
        for (var j = 0; j < ds.length; j++) {
          var a = vec(ds[j].bear, ds[j].dist), b = vec(bear, dist);
          if (Math.abs(norm(bear - ds[j].bear)) < Math.PI / 3 || Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.2) ok = false;
        }
      } while (!ok && ++tries < 60);
      ds.push({ bear: bear, dist: dist, q: qs[k] });
    }
    /* the flower: year one walks the field guide in order; later years pick a flower of the season */
    var pool = FLOWERS.map(function (f, i) { return i; }).filter(function (i) { return FLOWERS[i].when === pl.season; });
    var base = (r() * pool.length) | 0;   /* two dancers never advertise the same kind of flower */
    ds.forEach(function (d, i) { d.flower = year <= 1 ? day - 1 : pool[(base + i) % pool.length]; });
    /* the wind blows across: foragers drift sideways by about a fifth of the way they fly */
    var wind = null;
    if (pl.wind) { var wa = r() * TAU, ws = 0.2 + r() * 0.08; wind = vec(wa, ws); }
    var n = nOverride || dayNumber(year, day);
    return { year: year, day: day, plan: pl, sun: sun, dancers: ds, wind: wind, n: n, tol: tolerance(n) };
  }

  /* where foragers sent toward the flag actually come down (the wind carries them) */
  function land(D, flag) {
    if (!D.wind) return [flag[0], flag[1]];
    var f = Math.hypot(flag[0], flag[1]);
    return [flag[0] + D.wind[0] * f, flag[1] + D.wind[1] * f];
  }
  /* where to put the flag so they land on p: invert the drift (the drift is linear in the flight length,
     so a few steps of fixed point are exact enough) */
  function aimFor(D, p) {
    var g = [p[0], p[1]];
    for (var i = 0; i < 20; i++) { var l = land(D, g); g = [g[0] + (p[0] - l[0]), g[1] + (p[1] - l[1])]; }
    return g;
  }
  /* on the angle day the distance is given: a tap is moved out or in onto her ring */
  function snapFlag(D, flag) {
    if (D.plan.kind !== 'angle') return flag;
    var a = angleOf(flag); return vec(a, D.dancers[0].dist);
  }

  function reach(D, d) { return D.tol * (0.7 + 0.2 * d.dist); }
  /* how the day went. The foragers search round where they land; the nearest patch is the one they
     can find. close runs 1 (on the flowers) to 0 (at the edge of what they can find). */
  function judge(D, flag) {
    flag = snapFlag(D, flag);
    var L = land(D, flag), best = null;
    D.dancers.forEach(function (d, i) {
      var p = vec(d.bear, d.dist), e = Math.hypot(L[0] - p[0], L[1] - p[1]);
      if (!best || e < best.e) best = { i: i, e: e, q: d.q };
    });
    var d = D.dancers[best.i], close = Math.max(0, 1 - best.e / reach(D, d));
    best.flag = flag; best.land = L; best.close = close;
    best.cells = close <= 0 ? 0 : close < 0.35 ? 1 : close < 0.7 ? 2 : 3;
    best.honey = best.cells * d.q;
    best.found = best.cells > 0;
    best.angErr = norm(angleOf(L) - d.bear);                       /* + means clockwise of her line */
    best.distErr = Math.hypot(L[0], L[1]) - d.dist;                 /* + means too far */
    best.richest = d.q === Math.max.apply(null, D.dancers.map(function (x) { return x.q; }));
    return best;
  }

  /* winter: the hive eats, and what is left over (or missing) grows or shrinks it. Never below 2 frames:
     a lean year is a smaller hive, not the end of the game */
  var HIVE = { start: 4, min: 2, max: 12 };
  function winterNeed(frames) { return 2 + 4 * frames; }
  function winter(frames, honey) {
    var need = winterNeed(frames), d = honey - need;
    var nf = d >= 0 ? frames + Math.min(3, 1 + Math.floor(d / 10)) : frames - Math.min(2, Math.ceil(-d / 8));
    return { need: need, frames: Math.max(HIVE.min, Math.min(HIVE.max, nf)) };
  }

  /* today's forage: one seeded run of eight dances a day, the same for everyone, on year-two rules
     (two dancers, wind and cloud as the plan has them) at a fixed, fair tolerance */
  function daySeed(k) { var h = 2166136261; for (var i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 1e9; }
  var DAY_LINES = [12, 26, 40];   /* the verdicts on today's result: fair, strong, great */
  function dayRound(k, idx) { return newDay(2, idx + 3, daySeed(k) * 13 + idx * 7919, 16); }

  var M = { TAU: TAU, DEG: DEG, norm: norm, vec: vec, angleOf: angleOf, danceAngle: danceAngle, runVec: runVec, decode: decode,
    spriteRotation: spriteRotation, vigour: vigour, rngOf: rngOf, FLOWERS: FLOWERS, SEASONS: SEASONS, DAYS: DAYS,
    tolerance: tolerance, plan: plan, dayNumber: dayNumber, newDay: newDay, land: land, aimFor: aimFor, snapFlag: snapFlag,
    judge: judge, reach: reach, HIVE: HIVE, winterNeed: winterNeed, winter: winter, daySeed: daySeed, dayRound: dayRound, DAY_LINES: DAY_LINES };
  root.WaggleModel = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : this);
