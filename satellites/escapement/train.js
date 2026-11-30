/* ESCAPEMENT train logic: the solver and the numbers. No DOM here, so node can load it.
 * A train of n stages: stage k has a driver (d) on arbor k-1 meshing a driven wheel (D) on arbor k,
 * and the driven wheel shares its arbor with the next driver. Output speed / input speed = prod(d) / prod(D).
 * A tray is a list of tooth counts; each gear on the bench can be used once. */
(function (root) {
  'use strict';
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function reduce(a, b) { var g = gcd(a, b); return [a / g, b / g]; }

  /* the ratio of a filled train, [out, in] reduced, or null if any slot is empty */
  function trainRatio(drivers, drivens) {
    var a = 1, b = 1;
    for (var i = 0; i < drivers.length; i++) {
      if (!drivers[i] || !drivens[i]) return null;
      a *= drivers[i]; b *= drivens[i];
    }
    return reduce(a, b);
  }

  /* every way to pick n drivers and n drivens out of the tray that gives the target ratio.
     Two answers are the same answer if they use the same driver teeth and the same driven teeth
     (which stage a pair sits in does not change the ratio). Returns [{drivers:[..], drivens:[..], teeth}] */
  function solve(tray, n, target) {
    var idx = tray.map(function (_, i) { return i; });
    var seen = {}, out = [];
    var p = target[0], q = target[1];
    // choose 2n indices, then split them into drivers and drivens
    function choose(list, start, k, acc, cb) {
      if (k === 0) { cb(acc); return; }
      for (var i = start; i <= list.length - k; i++) choose(list, i + 1, k - 1, acc.concat(list[i]), cb);
    }
    var pos = []; for (var z = 0; z < 2 * n; z++) pos.push(z);
    choose(idx, 0, 2 * n, [], function (pick) {
      // dsel: which positions of this pick are the drivers
      choose(pos, 0, n, [], function (dsel) {
        var drivers = [], drivens = [];
        var dset = {};
        dsel.forEach(function (j) { dset[j] = 1; });
        pick.forEach(function (gi, j) { (dset[j] ? drivers : drivens).push(tray[gi]); });
        var a = 1, b = 1;
        drivers.forEach(function (t) { a *= t; });
        drivens.forEach(function (t) { b *= t; });
        if (a * q !== b * p) return;
        drivers.sort(function (x, y) { return x - y; });
        drivens.sort(function (x, y) { return x - y; });
        var key = drivers.join(',') + '/' + drivens.join(',');
        if (seen[key]) return;
        seen[key] = 1;
        out.push({ drivers: drivers, drivens: drivens, teeth: sum(drivers) + sum(drivens) });
      });
    });
    out.sort(function (x, y) { return x.teeth - y.teeth; });
    return out;
  }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }

  /* Honest difficulty. traps = pairs on the bench whose own ratio is a step toward the target
     (it divides the target evenly: what remains is still a ratio of whole numbers no bigger than the target's)
     but that belong to no answer: the wrong first move that looks right. decoys = gears in no answer at all.
     With one stage there is nothing to divide, so a trap is a near miss: a pair that turns the right way and
     lands within a factor of two of the target.
     compound = no answer does the whole job in one pair (every answer needs the stages to multiply). */
  function grade(tray, n, target) {
    var sols = solve(tray, n, target);
    var used = {}, pairsInSol = {};
    sols.forEach(function (s) {
      s.drivers.concat(s.drivens).forEach(function (t) { used[t] = 1; });
      // which (driver, driven) pairs can sit together in some arrangement of this answer
      s.drivers.forEach(function (d) { s.drivens.forEach(function (D) { pairsInSol[d + ':' + D] = 1; }); });
    });
    var decoys = tray.filter(function (t) { return !used[t]; }).length;
    var traps = [];
    var p = target[0], q = target[1];
    for (var i = 0; i < tray.length; i++) for (var j = 0; j < tray.length; j++) {
      if (i === j) continue;
      var d = tray[i], D = tray[j];
      var r = reduce(d, D);
      if (r[0] === r[1]) continue;
      // a step toward the target: same direction (slower or faster) and not past it
      var slower = q > p, pairSlower = r[1] > r[0];
      if (slower !== pairSlower) continue;
      var rem = reduce(p * r[1], q * r[0]); // what the other stages would have to do
      var helps = (slower ? rem[1] >= rem[0] : rem[0] >= rem[1]);
      if (!helps) continue;
      if (n === 1) {
        // one stage: a near miss in the right direction (within a factor of two of the target) tempts
        var f = (r[0] / r[1]) / (p / q);
        if (f !== 1 && f > 0.5 && f < 2) traps.push(d + '>' + D);
        continue;
      }
      if (!pairsInSol[d + ':' + D]) traps.push(d + '>' + D);
    }
    var compound = n > 1 && !sols.some(function (s) { return hasEqualPairs(s, n); });
    var score = n * 2 + Math.min(3, traps.length) + (sols.length === 1 ? 1 : 0) + decoys * 0.5 +
      (isPrimeHeavy(target) ? 1 : 0);
    return { solutions: sols.length, opt: sols.length ? sols[0].teeth : null, best: sols[0] || null,
      traps: traps.length, trapList: traps, decoys: decoys, compound: compound, score: Math.round(score * 10) / 10, all: sols };
  }
  function hasEqualPairs(s, n) {
    // could this answer be laid out with n-1 stages of equal wheels (so one pair does all the work)?
    var dr = s.drivers.slice(), dn = s.drivens.slice(), eq = 0;
    dr.forEach(function (t) { var k = dn.indexOf(t); if (k >= 0) { dn.splice(k, 1); eq++; } });
    return eq >= n - 1;
  }
  function isPrimeHeavy(t) {
    var big = Math.max(t[0], t[1]);
    for (var f = 2; f * f <= big; f++) while (big % f === 0) big /= f;
    return big >= 7;
  }

  /* Speeds along a train for the drawing: arbor 0 turns at w; returns the angular speed of every arbor
     (signs alternate: meshing wheels turn opposite ways). Stops at the first empty stage. */
  function arborSpeeds(drivers, drivens, w) {
    var sp = [w];
    for (var i = 0; i < drivers.length; i++) {
      if (!drivers[i] || !drivens[i]) break;
      sp.push(-sp[i] * drivers[i] / drivens[i]);
    }
    return sp;
  }

  /* A "greedy" player, for measuring benches: for each stage, takes any pair that moves toward the goal and still
     divides it evenly (the last pair must finish it exactly); with nothing like that, any pair. Returns true if the
     train it builds is right. Used by tools/gen-levels.mjs to shape the difficulty and by test/play.mjs to report it. */
  function greedy(l, r) {
    var left = l.tray.slice(), d = [], D = [], need = l.t.slice();
    for (var s = 0; s < l.n; s++) {
      var pairs = [], last = s === l.n - 1;
      for (var i = 0; i < left.length; i++) for (var j = 0; j < left.length; j++) {
        if (i === j) continue;
        var pr = reduce(left[i], left[j]), rem = reduce(need[0] * pr[1], need[1] * pr[0]);
        var good = last ? (rem[0] === 1 && rem[1] === 1) : (rem[0] <= need[0] && rem[1] <= need[1] && pr[0] !== pr[1]);
        if (good) pairs.push([i, j, rem]);
      }
      var pick;
      if (pairs.length) pick = pairs[Math.floor(r() * pairs.length)];
      else { var a = Math.floor(r() * left.length), b = Math.floor(r() * (left.length - 1)); if (b >= a) b++; pick = [a, b, need]; }
      d.push(left[pick[0]]); D.push(left[pick[1]]); need = pick[2];
      [pick[0], pick[1]].sort(function (x, y) { return y - x; }).forEach(function (k) { left.splice(k, 1); });
    }
    var q = trainRatio(d, D);
    return q[0] === l.t[0] && q[1] === l.t[1];
  }
  function greedyRate(l, trials, r) { var w = 0; for (var k = 0; k < trials; k++) if (greedy(l, r)) w++; return w / trials; }
  /* every way to pair an answer's drivers with its drivens (all give the same ratio; the player picks one) */
  function pairings(a) {
    var n = a.drivers.length, P = n === 1 ? [[0]] : n === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    return P.map(function (p) { return a.drivers.map(function (dd, k) { return [dd, a.drivens[p[k]]]; }); });
  }

  var api = { greedy: greedy, greedyRate: greedyRate, pairings: pairings, gcd: gcd, reduce: reduce, trainRatio: trainRatio, solve: solve, grade: grade, arborSpeeds: arborSpeeds, sum: sum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ESC_TRAIN = api;
})(this);
