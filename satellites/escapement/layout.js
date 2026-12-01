/* ESCAPEMENT layout: where the arbors go, and which wheels sit above which. No DOM, so node can test it.
 * Units are the module (a wheel of t teeth has a pitch radius of t/2); the page scales the result to the plate.
 *
 * The rules a real movement keeps, and the ones a child needs to read it:
 *  A. no wheel covers an arbor that is not its own or its mate's (an arbor runs through every level of the
 *     movement, so a wheel over it would hit it);
 *  B. two wheels on the same level that are not a meshing pair never touch;
 *  C. every mesh point (where a driver's teeth meet its wheel's) is left uncovered by every wheel above it, so
 *     each pinion can be seen working.
 * Levels: on an arbor that carries two wheels, the smaller one (the pinion) sits on top, else the wheel above would
 * hide the pinion's mesh. That is a chain from stage to stage; it is solved with as few levels as it allows (two
 * for every two-stage train, two for three-stage trains that change direction, three for a three-stage train that
 * slows at every step).
 * Stage order: the ratio does not care which pair comes first, but the geometry does (a 48 wheel on the arbor next
 * to the crank covers the crank's arbor). If the order the player filled cannot be laid out, the first order that
 * can is returned in `order`, and the page moves the pairs to match. */
(function (root) {
  'use strict';
  var TIP = 1.0, ARBOR = 1.8, GAP = 0.6, MESH = 1.0;
  function tip(t) { return t / 2 + TIP; }
  function perms(n) {
    if (n === 1) return [[0]];
    if (n === 2) return [[0, 1], [1, 0]];
    return [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  }
  /* levels for a train st = [[d, D], ...]: on arbor k the smaller of D(k-1) and d(k) is on top */
  var OPT = {}; // the current call's extras: idle (stage k's driver is stage k-1's driven wheel), esc (escape wheel radius on arbor 0)
  function levels(st, idle) {
    idle = idle || OPT.idle || [];
    var n = st.length, lv = [0];
    // up[k] = +1 if stage k must sit above stage k-1, -1 if below, 0 if equal sizes (either)
    for (var k = 1; k < n; k++) {
      if (idle[k]) { lv.push(lv[k - 1]); continue; } // an idler is one wheel: both its meshes on one level
      var below = st[k - 1][1], next = st[k][0];
      var rel = next < below ? 1 : next > below ? -1 : 1;
      lv.push(lv[k - 1] + rel);
    }
    // squash to as few levels as the chain allows: alternate where the direction changes
    var min = Math.min.apply(null, lv);
    lv = lv.map(function (v) { return v - min; });
    if (n === 3 && !idle[1] && !idle[2] && lv[1] !== lv[0] && lv[2] !== lv[1] && (lv[1] - lv[0]) * (lv[2] - lv[1]) < 0) {
      // up then down (or down then up): stages 0 and 2 can share a level
      var hi = lv[1] > lv[0] ? 1 : 0; lv = [1 - hi, hi, 1 - hi];
    }
    return lv;
  }
  function wheelsOf(st, ar, lv) {
    var wh = [], idle = OPT.idle || [];
    for (var i = 0; i < st.length; i++) {
      if (idle[i]) wh[wh.length - 1].mates.push(i + 1); // the idler meshes forward too
      else wh.push({ a: i, t: st[i][0], stage: i, lv: lv[i], mates: [i + 1] });
      wh.push({ a: i + 1, t: st[i][1], stage: i, lv: lv[i], mates: [i] });
    }
    if (OPT.esc) wh.push({ a: 0, t: OPT.esc * 2, stage: -1, lv: -1, mates: [] }); // the escape wheel, under everything
    return wh;
  }
  /* the three checks; returns null when they all pass, else what failed */
  function check(st, ar, lv) {
    var wh = wheelsOf(st, ar, lv), i, j, b;
    for (i = 0; i < wh.length; i++) {
      var w = wh[i], p = ar[w.a];
      for (b = 0; b < ar.length; b++) {
        if (b === w.a || w.mates.indexOf(b) >= 0) continue;
        if (Math.hypot(ar[b].x - p.x, ar[b].y - p.y) < tip(w.t) + ARBOR) return 'A: the ' + w.t + ' covers arbor ' + b;
      }
      for (j = i + 1; j < wh.length; j++) {
        var v = wh[j];
        if (v.lv !== w.lv || w.mates.indexOf(v.a) >= 0) continue;
        if (v.a === w.a) return 'B: two wheels on one arbor at one level';
        if (Math.hypot(ar[v.a].x - p.x, ar[v.a].y - p.y) < tip(w.t) + tip(v.t) + GAP) return 'B: the ' + w.t + ' touches the ' + v.t;
      }
    }
    for (i = 0; i < st.length; i++) {
      var a0 = ar[i], a1 = ar[i + 1], L = Math.hypot(a1.x - a0.x, a1.y - a0.y);
      var m = { x: a0.x + (a1.x - a0.x) * (st[i][0] / 2) / L, y: a0.y + (a1.y - a0.y) * (st[i][0] / 2) / L };
      for (j = 0; j < wh.length; j++) {
        var u = wh[j];
        if (u.lv <= lv[i]) continue;
        if (Math.hypot(ar[u.a].x - m.x, ar[u.a].y - m.y) < tip(u.t) + MESH) return 'C: the ' + u.t + ' hides the mesh of stage ' + (i + 1);
      }
    }
    return null;
  }
  function place(st, angs) {
    var ar = [{ x: 0, y: 0 }];
    for (var i = 0; i < st.length; i++) {
      var c = (st[i][0] + st[i][1]) / 2;
      ar.push({ x: ar[i].x + Math.cos(angs[i]) * c, y: ar[i].y + Math.sin(angs[i]) * c });
    }
    return ar;
  }
  function frame(st, ar) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, k;
    for (i = 0; i < st.length; i++) for (k = 0; k < 2; k++) {
      var p = ar[i + k], R = tip(st[i][k]) + 0.3;
      x0 = Math.min(x0, p.x - R); x1 = Math.max(x1, p.x + R); y0 = Math.min(y0, p.y - R); y1 = Math.max(y1, p.y + R);
    }
    if (OPT.esc || !st.length) { var re = (OPT.esc || 6) + TIP + 0.3; x0 = Math.min(x0, ar[0].x - re); x1 = Math.max(x1, ar[0].x + re); y0 = Math.min(y0, ar[0].y - re); y1 = Math.max(y1, ar[0].y + re); }
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rad = 0;
    if (OPT.esc || !st.length) rad = Math.max(rad, Math.hypot(ar[0].x - cx, ar[0].y - cy) + (OPT.esc || 6) + TIP + 0.3);
    for (i = 0; i < st.length; i++) for (k = 0; k < 2; k++) { var q = ar[i + k]; rad = Math.max(rad, Math.hypot(q.x - cx, q.y - cy) + tip(st[i][k]) + 0.3); }
    return { ccx: cx, ccy: cy, rad: rad + 3 };
  }
  /* the best layout of one order: the most compact (the plate is round, so turning the whole train changes
     nothing; the first stage is laid flat and the rest searched every 7.5 degrees) */
  function bestOf(st, lv) {
    var n = st.length, step = Math.PI / 24, best = null;
    var consider = function (angs) {
      var ar = place(st, angs);
      if (check(st, ar, lv)) return;
      var f = frame(st, ar);
      if (!best || f.rad < best.rad - 1e-9) best = { ar: ar, ccx: f.ccx, ccy: f.ccy, rad: f.rad, angs: angs };
    };
    if (n === 0) consider([]);
    else if (n === 1) consider([0]);
    else if (n === 2) for (var a = 0; a < 48; a++) consider([0, a * step]);
    else for (var b = 0; b < 48; b++) for (var c = 0; c < 48; c++) consider([0, b * step, c * step]);
    return best;
  }
  function turn(l, to) {
    // stand the movement so the crank's arbor is on the left, a little low: where a right hand reaches it
    var p = l.ar[0], a = Math.atan2(p.y - l.ccy, p.x - l.ccx), d = to - a;
    var c = Math.cos(d), s = Math.sin(d);
    l.ar = l.ar.map(function (q) { var x = q.x - l.ccx, y = q.y - l.ccy; return { x: l.ccx + x * c - y * s, y: l.ccy + x * s + y * c }; });
    return l;
  }
  /* layout(st): {ar, ccx, ccy, rad, lv, order, ok}. ok false = no order passes; the compact fallback overlaps. */
  function layout(st, fixed, opts) {
    // fixed: keep the player's order (used while the train is still being filled), relaxing C before overlapping
    // opts: {idle: [..], esc: radius}. A train with an idler or an escape wheel keeps its order: its pairs are not free to move
    OPT = opts || {};
    var n = st.length;
    if (n === 0) { var f0 = frame(st, [{ x: 0, y: 0 }]); return { ar: [{ x: 0, y: 0 }], ccx: f0.ccx, ccy: f0.ccy, rad: f0.rad, lv: [], order: [], ok: true }; }
    if ((OPT.idle && OPT.idle.some(Boolean)) || OPT.esc) fixed = true;
    var ps = fixed ? [perms(n)[0]] : perms(n);
    for (var i = 0; i < ps.length; i++) {
      var o = ps[i], s2 = o.map(function (k) { return st[k]; }), lv = levels(s2);
      var b = bestOf(s2, lv);
      if (b) { b.lv = lv; b.order = o; b.ok = true; return turn(b, Math.PI * 0.93); }
    }
    if (fixed) {
      var lvF = levels(st), keepMesh = MESH; MESH = -1e9; // C off: a mesh may be covered, nothing else
      var bF = bestOf(st, lvF); MESH = keepMesh;
      if (bF) { bF.lv = lvF; bF.order = ps[0]; bF.ok = false; return turn(bF, Math.PI * 0.93); }
    }
    // nothing passes (only ever reached while slots hold stand ins): a compact zigzag, overlapping
    var lv0 = levels(st), ar = place(st, Array.from ? Array.from({ length: n }, function (_, k) { return k * 1.9; }) : [0, 1.9, 3.8].slice(0, n));
    var f = frame(st, ar);
    return turn({ ar: ar, ccx: f.ccx, ccy: f.ccy, rad: f.rad, lv: lv0, order: ps[0], ok: false }, Math.PI * 0.93);
  }
  var api = { layout: layout, check: check, levels: levels, tip: tip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ESC_LAYOUT = api;
})(this);
