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

  /* ── THE CLOCK MODEL (rescue, 30 Nov) ──
     A level is a broken clock: a chain of arbors from the motor (or the pendulum's escape wheel) to the hand
     (or the bell's pin wheel). Spec strings, read left to right:
       "10>?"        a 10 drives an empty place (one mesh)
       "10>20=10>?"  "=" is two wheels on one arbor (the 20 and the 10 turn together)
       "10>(?)>20"   "( )" is an optional idler: one wheel meshing both neighbours (it turns the hand round, not faster)
       "E?:..."      arbor 0 carries an escape wheel let go by the pendulum: it turns 1/(2E) of a turn per beat
       "...:P4"      the last arbor carries a pin wheel: the hammer strikes once per pin
     "?" is an empty place, a number is a wheel fitted at the factory (it cannot come out).
     want = [output, input]: hand turns per motor turn, per beat (E) or strikes per minute-hand turn (P). */
  function parseSpec(spec) {
    var esc = null, pins = null, body = spec;
    var m = /^E(\?|\d+):?/.exec(body);
    if (m) { esc = m[1]; body = body.slice(m[0].length); }
    m = /:?P(\?|\d+)$/.exec(body);
    if (m) { pins = m[1]; body = body.slice(0, body.length - m[0].length); }
    var toks = body ? body.split('>') : [];
    var val = function (v) { return v === '?' ? null : +v; };
    var arbors = toks.map(function (tk, i) {
      var a = {};
      if (tk.charAt(0) === '(') { a.idle = val(tk.slice(1, -1)); a.opt = true; }
      else if (tk.indexOf('=') >= 0) { var q = tk.split('='); a.in = val(q[0]); a.out = val(q[1]); }
      else if (i === 0) a.out = val(tk);
      else if (i === toks.length - 1) a.in = val(tk);
      else a.idle = val(tk);
      return a;
    });
    if (!arbors.length) arbors = [{}];
    return { arbors: arbors, esc: esc === null ? undefined : val(esc), pins: pins === null ? undefined : val(pins) };
  }
  /* the places of a level, in chain order: {arbor, role, type, fixed, opt} */
  function placesOf(L) {
    var c = L.chain || (L.chain = parseSpec(L.spec)), out = [];
    var add = function (arbor, role, type, v, opt) { out.push({ arbor: arbor, role: role, type: type, fixed: v === null ? null : v, opt: !!opt }); };
    if (c.esc !== undefined) add(0, 'esc', 'esc', c.esc);
    c.arbors.forEach(function (a, i) {
      if ('in' in a) add(i, 'in', 'gear', a.in);
      if ('idle' in a) add(i, 'idle', 'gear', a.idle, a.opt);
      if ('out' in a) add(i, 'out', 'gear', a.out);
    });
    if (c.pins !== undefined) add(c.arbors.length - 1, 'pins', 'pins', c.pins);
    return out;
  }
  /* bench items: 40 is a gear, "e30" an escape wheel of 30 teeth, "p4" a pin wheel with 4 pins */
  function benchOf(L) {
    return L.bench.map(function (b, k) {
      var s = String(b), ty = s.charAt(0) === 'e' ? 'esc' : s.charAt(0) === 'p' ? 'pins' : 'gear';
      return { k: k, t: +(ty === 'gear' ? s : s.slice(1)), type: ty };
    });
  }
  /* what a fill does. fill[i] = teeth (or pins) in place i, or null. */
  function evaluate(L, fill) {
    var P = L.places || (L.places = placesOf(L));
    var whole = true, i;
    for (i = 0; i < P.length; i++) if (!P[i].opt && fill[i] == null) whole = false;
    // the arbors in the train: an optional idler that is empty is not there at all
    var ar = [], byArbor = {};
    P.forEach(function (p, i) { (byArbor[p.arbor] = byArbor[p.arbor] || {})[p.role] = i; });
    var n = L.chain.arbors.length;
    for (i = 0; i < n; i++) { var b = byArbor[i] || {}; if (b.idle !== undefined && P[b.idle].opt && fill[b.idle] == null) continue; ar.push({ arbor: i, slots: b }); }
    var num = 1, den = 1, meshes = 0, part = 1, partOk = true, partMeshes = 0;
    if (byArbor[0] && byArbor[0].esc !== undefined) {
      var E = fill[byArbor[0].esc];
      if (E == null) partOk = false; else { den *= 2 * E; part /= 2 * E; }
    }
    var stages = [];
    for (i = 0; i + 1 < ar.length; i++) {
      var a = ar[i].slots, c = ar[i + 1].slots;
      var di = a.out !== undefined ? a.out : a.idle, Di = c.in !== undefined ? c.in : c.idle;
      var d = fill[di], D = fill[Di];
      stages.push({ d: di, D: Di, idle: c.in === undefined, from: ar[i].arbor, to: ar[i + 1].arbor });
      meshes++;
      if (d == null || D == null) { partOk = false; continue; }
      num *= d; den *= D;
      if (partOk) { part *= d / D; partMeshes++; }
    }
    var last = ar.length ? ar[ar.length - 1].slots : {};
    if (last.pins !== undefined) { var pp = fill[last.pins]; if (pp == null) partOk = false; else { num *= pp; if (partOk) part *= pp; } }
    var sign = (L.motor || 1) * (meshes % 2 ? -1 : 1);
    var r = whole ? reduce(num, den) : null;
    var right = !!r && r[0] === L.want[0] && r[1] === L.want[1] && (!L.dir || sign > 0);
    var rate = whole ? num / den : null;
    return { whole: whole, r: r, rate: rate, rel: whole ? rate / (L.want[0] / L.want[1]) : null, sign: sign, right: right,
      backwards: whole && !!L.dir && sign < 0, stages: stages, arbors: ar.map(function (x) { return x.arbor; }), meshes: meshes,
      part: partMeshes ? part / (L.want[0] / L.want[1]) : null };
  }
  /* every way to finish a level from the bench (fixed wheels stay; an optional idler may stay empty).
     Returns [{fill, placed}] with placed = how many wheels the player puts in. */
  function solveLevel(L) {
    var P = L.places || (L.places = placesOf(L)), B = benchOf(L), out = [], seen = {};
    var fill = P.map(function (p) { return p.fixed; }), used = B.map(function () { return false; });
    var open = []; P.forEach(function (p, i) { if (p.fixed === null) open.push(i); });
    (function rec(k, placed) {
      if (k === open.length) {
        var e = evaluate(L, fill);
        if (e.right) { var key = fill.join(','); if (!seen[key]) { seen[key] = 1; out.push({ fill: fill.slice(), placed: placed }); } }
        return;
      }
      var pi = open[k], tried = {};
      if (P[pi].opt) rec(k + 1, placed);
      for (var b = 0; b < B.length; b++) {
        if (used[b] || B[b].type !== P[pi].type || tried[B[b].t]) continue;
        tried[B[b].t] = 1; used[b] = true; fill[pi] = B[b].t;
        rec(k + 1, placed + 1);
        used[b] = false; fill[pi] = null;
      }
    })(0, 0);
    out.sort(function (a, b) { return a.placed - b.placed; });
    return out;
  }

  /* THE BENCH: the game's rules as a small state machine, shared by the page and the node play test.
     place(b): a bench wheel goes into the selected empty place of its kind (else the first empty one of its kind);
       if the train is whole and wrong, it swaps with the wheel placed last.
     A whole wrong train runs for a moment, then eject() takes the last wheel out by itself and keeps a marker
     of what it did (too slow, too fast, backwards). After two wrong tries hintPlace() names the place to change. */
  function newBench(L) {
    var P = L.places || (L.places = placesOf(L));
    var s = { L: L, P: P, B: benchOf(L), fill: P.map(function (p) { return p.fixed; }), src: P.map(function () { return -1; }),
      sel: -1, last: -1, wrong: 0, tried: [], ev: null, phase: 'build', hint: -1, moves: 0 };
    s.ev = evaluate(L, s.fill);
    s.sel = firstEmpty(s, null);
    return s;
  }
  function firstEmpty(s, type) {
    // required places first, then optional idlers: an optional place is a choice, not a gap
    for (var pass = 0; pass < 2; pass++)
      for (var i = 0; i < s.P.length; i++) if (s.fill[i] == null && (!type || s.P[i].type === type) && (pass === 1 || !s.P[i].opt)) return i;
    return -1;
  }
  function benchUsed(s, b) { return s.src.indexOf(b) >= 0; }
  function settle(s) {
    s.ev = evaluate(s.L, s.fill);
    s.phase = s.ev.right ? 'right' : (s.ev.whole ? 'wrong' : 'build');
    if (s.phase !== 'right' && (s.sel < 0 || s.fill[s.sel] != null)) s.sel = firstEmpty(s, null);
    return s.ev;
  }
  function place(s, b) {
    if (s.phase === 'right' || benchUsed(s, b)) return null;
    var item = s.B[b], pi = -1;
    if (s.sel >= 0 && s.fill[s.sel] == null && s.P[s.sel].type === item.type) pi = s.sel;
    if (pi < 0) pi = firstEmpty(s, item.type);
    var swapped = null;
    if (pi < 0) {
      // nowhere empty: a whole wrong train gives up the wheel placed last (if it is of this kind)
      if (s.phase !== 'wrong' || s.last < 0 || s.P[s.last].type !== item.type) return null;
      swapped = eject(s); pi = swapped.place;
    }
    s.fill[pi] = item.t; s.src[pi] = b; s.last = pi; s.moves++;
    settle(s);
    return { place: pi, ev: s.ev, swapped: swapped };
  }
  function take(s, pi) {
    if (s.phase === 'right' || s.fill[pi] == null || s.P[pi].fixed !== null) return null;
    var t = s.fill[pi]; s.fill[pi] = null; s.src[pi] = -1; s.sel = pi; s.moves++;
    if (s.last === pi) s.last = -1;
    settle(s); s.sel = pi;
    return t;
  }
  function select(s, pi) { if (s.fill[pi] == null) s.sel = pi; }
  /* the wrong train has had its moment: the last wheel comes out by itself, and its marker stays */
  function eject(s) {
    if (s.phase !== 'wrong') return null;
    var ev = s.ev;
    // right speed, wrong way round, and a place for a wheel between still empty: nothing comes out, the place is pointed at
    if (ev.backwards && Math.abs(ev.rel - 1) < 1e-9) {
      var o = -1; for (var q = 0; q < s.P.length; q++) if (s.P[q].opt && s.fill[q] == null) { o = q; break; }
      if (o >= 0) { s.tried.push({ t: s.last >= 0 ? s.fill[s.last] : 0, type: 'gear', rel: 1, backwards: true, place: -1 }); s.wrong++; s.sel = o; s.hint = o; return { place: -1, kept: true }; }
    }
    var pi = s.last; if (pi < 0) return null;
    var t = s.fill[pi];
    s.tried.push({ t: t, type: s.P[pi].type, rel: ev.rel, backwards: ev.backwards, place: pi });
    s.fill[pi] = null; s.src[pi] = -1; s.last = -1; s.wrong++;
    settle(s); s.sel = pi;
    if (s.wrong >= 2) s.hint = hintPlace(s);
    return { place: pi, t: t };
  }
  /* the place to change: the answer nearest to what is fitted now; point at a place, never at a wheel */
  function hintPlace(s) {
    var sols = s.L.sols || (s.L.sols = solveLevel(s.L)), best = null;
    sols.forEach(function (a) {
      var wrongHere = [], needed = [];
      for (var i = 0; i < s.P.length; i++) {
        if (s.P[i].fixed !== null) continue;
        if (s.fill[i] != null && s.fill[i] !== a.fill[i]) wrongHere.push(i);
        if (s.fill[i] == null && a.fill[i] != null) needed.push(i);
      }
      var cost = wrongHere.length * 2 + needed.length;
      if (!best || cost < best.cost) best = { cost: cost, at: wrongHere.length ? wrongHere[0] : needed[0] };
    });
    return best && best.at !== undefined ? best.at : -1;
  }

  api.parseSpec = parseSpec; api.placesOf = placesOf; api.benchOf = benchOf; api.evaluate = evaluate; api.solveLevel = solveLevel;
  api.newBench = newBench; api.place = place; api.take = take; api.select = select; api.eject = eject; api.hintPlace = hintPlace; api.firstEmpty = firstEmpty;

  /* what layout.js needs for the drawing: the meshes as [driver, driven] teeth (stand-ins for empty places),
     which stage drives through an idler, and the escape wheel's drawn radius (in modules) */
  var STAND = { out: 10, in: 30, idle: 16, esc: 30 };
  function escRadius(E) { return 6 + E / 10; }
  function layoutInput(L, fill) {
    var ev = evaluate(L, fill), P = L.places;
    var tooth = function (pi) { return fill[pi] != null ? fill[pi] : STAND[P[pi].role]; };
    var st = ev.stages.map(function (g) { return [tooth(g.d), tooth(g.D)]; });
    var idle = ev.stages.map(function (g, k) { return k > 0 && ev.stages[k - 1].idle; });
    var escP = -1; P.forEach(function (p, i) { if (p.role === 'esc') escP = i; });
    return { st: st, idle: idle, esc: escP >= 0 ? escRadius(tooth(escP)) : 0, ev: ev };
  }
  api.layoutInput = layoutInput; api.escRadius = escRadius; api.STAND = STAND;

  /* the layout of a fill, with layout.js (Y). The pairs of a compound train may be fitted in another order when the
     drawing needs it (a big wheel next to the motor would cover the motor's arbor), but only between stages whose
     factory wheels are the same, so a fixed wheel never moves. Returns the layout; y.order != identity means the
     page should call reorder() once the train is whole. */
  function layoutFor(L, fill, Y) {
    var li = layoutInput(L, fill), opts = { idle: li.idle, esc: li.esc };
    var y = Y.layout(li.st, false, opts);
    var st = li.ev.stages, P = L.places;
    var same = function (a, b) { return P[st[a].d].fixed === P[st[b].d].fixed && P[st[a].D].fixed === P[st[b].D].fixed; };
    if (y.order && y.order.some(function (k, j) { return k !== j && !same(k, j); })) y = Y.layout(li.st, true, opts);
    y.ev = li.ev; y.st = li.st; y.idle = li.idle; y.esc = li.esc;
    return y;
  }
  function reorder(s, order) {
    var st = s.ev.stages, f = s.fill.slice(), r = s.src.slice();
    order.forEach(function (k, j) {
      s.fill[st[j].d] = f[st[k].d]; s.src[st[j].d] = r[st[k].d];
      s.fill[st[j].D] = f[st[k].D]; s.src[st[j].D] = r[st[k].D];
    });
    s.last = -1; settle(s);
  }
  api.layoutFor = layoutFor; api.reorder = reorder;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ESC_TRAIN = api;
})(this);
