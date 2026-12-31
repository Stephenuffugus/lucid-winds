/* Yacht-Sea: the dice. A small rigid body solver: rounded cubes, a teak deck,
 * low rails and each other. Every throw is worked out ahead from several seeds,
 * the first that ends flat, apart and in view is played back, and the cube is
 * turned beforehand so that the face the game rolled lands up.
 * Units are the ship's: x right, y to the bow, z up, deck at z = 0. */
(function () {
  'use strict';
  var H = 0.093, G = 7.2, DT = 1 / 200, SEP = 0.355;
  var ZX = 0.47, ZN = 0.56, ZF = 1.14;
  /* The player's eye stands at the origin, 0.84 up: from there a die hides the deck
   * behind it out to LEAN times its own distance. TOP is half a die's width as seen,
   * RIM the outer edge of a rope ring. Any die may be held, so each keeps a ring's room. */
  var LEAN = 0.84 / (0.84 - 2 * H), TOP = 0.131, RIM = 0.178;
  function qmul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
  function qnorm(q) { var l = 1 / Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]); return [q[0] * l, q[1] * l, q[2] * l, q[3] * l]; }
  function qrot(q, v) { var x = q[0], y = q[1], z = q[2], w = q[3], tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; }
  function qinv(q) { return [-q[0], -q[1], -q[2], q[3]]; }
  function qaxis(x, y, z, a) { var s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; }
  function qlerp(a, b, t) { var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1; return qnorm([a[0] + (b[0] * s - a[0]) * t, a[1] + (b[1] * s - a[1]) * t, a[2] + (b[2] * s - a[2]) * t, a[3] + (b[3] * s - a[3]) * t]); }
  function qmat(q) { var x = q[0], y = q[1], z = q[2], w = q[3]; return [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]; }
  /* Faces in the local frame, value to outward axis: opposite sides sum to 7. */
  var AX = { 1: [0, 0, 1], 6: [0, 0, -1], 2: [1, 0, 0], 5: [-1, 0, 0], 3: [0, 1, 0], 4: [0, -1, 0] };
  function between(a, b) {
    var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    if (d > 0.99) return [0, 0, 0, 1];
    if (d < -0.99) return Math.abs(a[0]) < 0.5 ? [1, 0, 0, 0] : [0, 1, 0, 0];
    var c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    return qnorm([c[0], c[1], c[2], 1 + d]);
  }
  function rng(s) { s = s >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var C = [], i, j, k;
  for (i = -1; i < 2; i += 2) for (j = -1; j < 2; j += 2) for (k = -1; k < 2; k += 2) C.push([i * H * 0.93, j * H * 0.93, k * H * 0.93]);
  var IM = 1 / (H * H * 0.72); /* inverse inertia for unit mass */

  /* One throw. bodies: [{p,q,live}], returns frames or null. */
  function sim(bodies, seed, order) {
    var R = rng(seed), B = [], n = bodies.length, a, b, c, s, t, ev = [], fr = [], quiet = 0;
    var side = (R() - 0.5) * 0.5, li = 0;
    for (a = 0; a < n; a++) {
      var o = bodies[a];
      if (!o.live) { B.push({ p: o.p.slice(), q: o.q.slice(), v: [0, 0, 0], w: [0, 0, 0], live: false }); continue; }
      var u = order[a] / Math.max(1, order.n - 1) - 0.5; if (order.n === 1) u = 0;
      li++;
      B.push({ p: [side + u * 0.62 + (R() - 0.5) * 0.05, 0.10 + R() * 0.06 - 0.03 * li, 0.30 + R() * 0.16],
        q: qnorm([R() - 0.5, R() - 0.5, R() - 0.5, R() - 0.5]), live: true,
        v: [-side * 0.9 - u * 0.5 + (R() - 0.5) * 0.9, 1.75 + R() * 0.85, 0.15 + R() * 0.65],
        w: [-(9 + R() * 11), (R() - 0.5) * 16, (R() - 0.5) * 14] });
    }
    function hit(A, r, nrm, pen, kind, D) {
      /* impulse at offset r on A against the world, or against a body D */
      var va = [A.v[0] + A.w[1] * r[2] - A.w[2] * r[1], A.v[1] + A.w[2] * r[0] - A.w[0] * r[2], A.v[2] + A.w[0] * r[1] - A.w[1] * r[0]], rd;
      if (D) { rd = [A.p[0] + r[0] - D.p[0], A.p[1] + r[1] - D.p[1], A.p[2] + r[2] - D.p[2]];
        if (D.live) { va[0] -= D.v[0] + D.w[1] * rd[2] - D.w[2] * rd[1]; va[1] -= D.v[1] + D.w[2] * rd[0] - D.w[0] * rd[2]; va[2] -= D.v[2] + D.w[0] * rd[1] - D.w[1] * rd[0]; } }
      var vn = va[0] * nrm[0] + va[1] * nrm[1] + va[2] * nrm[2];
      if (vn < 0) {
        var x = [r[1] * nrm[2] - r[2] * nrm[1], r[2] * nrm[0] - r[0] * nrm[2], r[0] * nrm[1] - r[1] * nrm[0]];
        var km = 1 + (x[0] * x[0] + x[1] * x[1] + x[2] * x[2]) * IM, two = D && D.live;
        if (two) km *= 2;
        var e = vn < -0.35 ? (kind === 'deck' ? 0.36 : 0.42) : 0, jn = -(1 + e) * vn / km;
        var vt = [va[0] - vn * nrm[0], va[1] - vn * nrm[1], va[2] - vn * nrm[2]], vl = Math.sqrt(vt[0] * vt[0] + vt[1] * vt[1] + vt[2] * vt[2]);
        var mu = kind === 'deck' ? 0.42 : 0.18, jt = vl > 1e-5 ? Math.min(mu * jn, vl / (km * 1.0)) / vl : 0;
        var J = [nrm[0] * jn - vt[0] * jt, nrm[1] * jn - vt[1] * jt, nrm[2] * jn - vt[2] * jt];
        push(A, r, J, 1); if (two) push(D, rd, J, -1);
        if (-vn > 0.4) ev.push([t, Math.min(1, -vn / 2.8), kind, A.p[0]]);
      }
      if (pen > 0) { var f = pen * (D && D.live ? 0.22 : 0.4); A.p[0] += nrm[0] * f; A.p[1] += nrm[1] * f; A.p[2] += nrm[2] * f; if (D && D.live) { D.p[0] -= nrm[0] * f; D.p[1] -= nrm[1] * f; D.p[2] -= nrm[2] * f; } }
    }
    function push(A, r, J, s2) { A.v[0] += J[0] * s2; A.v[1] += J[1] * s2; A.v[2] += J[2] * s2; var m = IM * s2; A.w[0] += (r[1] * J[2] - r[2] * J[1]) * m; A.w[1] += (r[2] * J[0] - r[0] * J[2]) * m; A.w[2] += (r[0] * J[1] - r[1] * J[0]) * m; }
    for (s = 0; s < 560; s++) {
      t = s * DT; var en = 0;
      for (a = 0; a < n; a++) {
        var A = B[a]; if (!A.live) continue;
        A.v[2] -= G * DT; A.p[0] += A.v[0] * DT; A.p[1] += A.v[1] * DT; A.p[2] += A.v[2] * DT;
        var w = A.w, dq = qmul([w[0] * DT / 2, w[1] * DT / 2, w[2] * DT / 2, 0], A.q); A.q = qnorm([A.q[0] + dq[0], A.q[1] + dq[1], A.q[2] + dq[2], A.q[3] + dq[3]]);
        var near = A.p[2] < H * 1.8, wc = [], dn = 0;
        for (c = 0; c < 8; c++) { wc[c] = qrot(A.q, C[c]); if (wc[c][2] + A.p[2] < H * 0.07) dn++; }
        for (c = 0; c < 8; c++) {
          var r = wc[c], px = A.p[0] + r[0], py = A.p[1] + r[1], pz = A.p[2] + r[2], rr = H * 0.07;
          if (pz < rr) hit(A, r, [0, 0, 1], rr - pz, 'deck');
          if (px > 0.60) hit(A, r, [-1, 0, 0], px - 0.60, 'rail'); if (px < -0.60) hit(A, r, [1, 0, 0], -0.60 - px, 'rail');
          if (py > 1.27) hit(A, r, [0, -1, 0], py - 1.27, 'rail'); if (py < 0.30 && t > 0.35) hit(A, r, [0, 1, 0], 0.30 - py, 'rail');
        }
        for (b = 0; b < n; b++) if (b !== a) {
          var D = B[b], dx = A.p[0] - D.p[0], dy = A.p[1] - D.p[1], dz = A.p[2] - D.p[2], d2 = dx * dx + dy * dy + dz * dz, lim = D.live ? H * 3.5 : 0.31;
          if (d2 > lim * lim) continue;
          if (!D.live) { /* a held die sits in a rope ring: a drum */
            var dh = Math.sqrt(dx * dx + dy * dy) || 1; for (c = 0; c < 8; c++) { r = wc[c]; var ex = A.p[0] + r[0] - D.p[0], ey = A.p[1] + r[1] - D.p[1], el = Math.sqrt(ex * ex + ey * ey) || 1, top = A.p[2] + r[2]; if (top < H * 2.1 && el < 0.152) { if (top > H * 1.75) hit(A, r, [0, 0, 1], H * 2.1 - top, 'die', D); else hit(A, r, [ex / el, ey / el, 0], 0.152 - el, 'die', D); } }
            continue;
          }
          var qi = qinv(D.q), any = false;
          for (c = 0; c < 8; c++) { r = wc[c]; var L = qrot(qi, [dx + r[0], dy + r[1], dz + r[2]]), m = H * 1.04 - Math.max(Math.abs(L[0]), Math.abs(L[1]), Math.abs(L[2]));
            if (m > 0) { var ax = 0; if (Math.abs(L[1]) > Math.abs(L[ax])) ax = 1; if (Math.abs(L[2]) > Math.abs(L[ax])) ax = 2; var nl = [0, 0, 0]; nl[ax] = L[ax] < 0 ? -1 : 1; hit(A, r, qrot(D.q, nl), m, 'die', D); any = true; } }
          if (!any && b > a) { var dd = Math.sqrt(d2), ov = H * 2.12 - dd; if (ov > 0) { var nn = [dx / dd, dy / dd, dz / dd]; hit(A, [-nn[0] * H, -nn[1] * H, -nn[2] * H], nn, ov, 'die', D); } }
        }
        var dampw = dn >= 3 ? 0.955 : dn ? 0.995 : 0.9995, dampv = dn >= 3 ? 0.972 : 0.9995;
        A.w[0] *= dampw; A.w[1] *= dampw; A.w[2] *= dampw; A.v[0] *= dampv; A.v[1] *= dampv;
        en += A.v[0] * A.v[0] + A.v[1] * A.v[1] + A.v[2] * A.v[2] * 0.2 + (A.w[0] * A.w[0] + A.w[1] * A.w[1] + A.w[2] * A.w[2]) * 0.006;
      }
      if (s % 3 === 0) { var f = []; for (a = 0; a < n; a++) f.push([B[a].p.slice(), B[a].q]); fr.push(f); }
      quiet = en < 0.0045 ? quiet + 1 : 0;
      if (quiet > 12 && s > 90) break;
    }
    return { fr: fr, ev: ev, end: B, rest: quiet > 12 };
  }
  function upFace(q) { var best = 0, bv = -9, v; for (v = 1; v < 7; v++) { var z = qrot(q, AX[v])[2]; if (z > bv) { bv = z; best = v; } } return [best, bv]; }
  /* By how much the die at n hides the ring's room of the one at f, and which way f must go. */
  function hides(n, f) {
    var k = (f[0] * n[0] + f[1] * n[1]) / (n[0] * n[0] + n[1] * n[1]); k = Math.max(1, Math.min(LEAN, k));
    var dx = f[0] - n[0] * k, dy = f[1] - n[1] * k, d = Math.sqrt(dx * dx + dy * dy) || 0.001;
    return [TOP * k + RIM - d, dx / d, dy / d];
  }
  function crowd(p, q) {
    var dx = q[0] - p[0], dy = q[1] - p[1], d = Math.sqrt(dx * dx + dy * dy) || 0.001, o = [SEP - d, dx / d, dy / d], h = p[1] < q[1] ? hides(p, q) : hides(q, p);
    if (h[0] > o[0]) { o = h; if (p[1] >= q[1]) { o[1] = -o[1]; o[2] = -o[2]; } } return o;
  }
  function short(Q, B) { var m = 0, a, b; for (a = 0; a < Q.length; a++) for (b = a + 1; b < Q.length; b++) if (B[a].live || B[b].live) m = Math.max(m, crowd(Q[a], Q[b])[0]); return m; }
  function settle(Q, B, n) {
    var it, a, b, o, la, lb;
    for (it = 0; it < n; it++) {
      for (a = 0; a < Q.length; a++) for (b = a + 1; b < Q.length; b++) if (B[a].live || B[b].live) {
        o = crowd(Q[a], Q[b]); if (o[0] <= 0) continue;
        la = B[a].live ? (B[b].live ? 0.5 : 1) : 0; lb = 1 - la; o[0] += 0.002;
        Q[a][0] -= o[1] * o[0] * la; Q[a][1] -= o[2] * o[0] * la; Q[b][0] += o[1] * o[0] * lb; Q[b][1] += o[2] * o[0] * lb;
      }
      for (a = 0; a < Q.length; a++) if (B[a].live) { Q[a][1] = Math.max(ZN, Math.min(ZF, Q[a][1])); o = Math.min(ZX, 0.066 + 0.673 * Q[a][1]); Q[a][0] = Math.max(-o, Math.min(o, Q[a][0])); }  /* the near deck is narrower in the view */
    }
  }
  /* When a nudge is not enough: three loose patterns that always read, each die to
   * the free place nearest to where it fell. */
  var PLAN = [[[-0.43, 0.60], [0.41, 0.57], [0.01, 0.84], [-0.40, 1.12], [0.42, 1.10]], [[-0.24, 0.57], [0.23, 0.60], [-0.45, 1.09], [0.01, 1.13], [0.45, 1.07]], [[-0.44, 0.60], [0.01, 0.56], [0.43, 0.61], [-0.24, 1.10], [0.25, 1.12]]];
  function arrange(Q, B) {
    var best = 1e9, keep = null;
    PLAN.forEach(function (P) {
      var T = Q.map(function (q) { return q.slice(); }), used = {}, a, b, k, cost = 0;
      function near(i, held) { var m = 1e9, n = 0; for (k = 0; k < 5; k++) if (!used[k]) { b = Math.hypot(P[k][0] - Q[i][0], P[k][1] - Q[i][1]); if (b < m) { m = b; n = k; } } used[n] = 1; if (!held) { cost += m; T[i] = [P[n][0] * 0.85 + Q[i][0] * 0.15, P[n][1] * 0.85 + Q[i][1] * 0.15]; } }
      for (a = 0; a < Q.length; a++) if (!B[a].live) near(a, true);
      for (a = 0; a < Q.length; a++) if (B[a].live) near(a, false);
      settle(T, B, 60); cost += Math.max(0, short(T, B) - 0.004) * 90; if (cost < best) { best = cost; keep = T; }
    });
    for (var i = 0; i < Q.length; i++) Q[i] = keep[i];
  }
  /* How good is this landing: 0 is perfect. Dice that end too close, or out of
   * the player's view, get a small push that is spread over their whole run. */
  function badness(res, bodies) {
    var B = res.end, s = res.rest ? 0 : 1.5, a, b, it, Q = [], mv;
    for (a = 0; a < B.length; a++) {
      Q.push([B[a].p[0], B[a].p[1]]);
      if (B[a].live && (upFace(B[a].q)[1] < 0.975 || B[a].p[2] > H * 1.25)) s += 6;
    }
    settle(Q, B, 60);
    if (short(Q, B) > 0.006) arrange(Q, B);
    res.off = [];
    for (a = 0; a < Q.length; a++) { mv = [Q[a][0] - B[a].p[0], Q[a][1] - B[a].p[1]]; res.off.push(mv); s += Math.max(0, Math.hypot(mv[0], mv[1]) - 0.10) * 5;
    }
    return s + Math.max(0, short(Q, B) - 0.012) * 60;
  }
  /* A search that can be spread over frames: call step(ms) until done. */
  function Throw(bodies, values, seed) {
    var ord = {}, L = [], a; for (a = 0; a < bodies.length; a++) if (bodies[a].live) L.push(a);
    var R = rng(seed ^ 0x5bd1); L.sort(function () { return R() - 0.5; }); for (a = 0; a < L.length; a++) ord[L[a]] = a; ord.n = L.length;
    var best = null, bs = 1e9, tries = 0;
    this.step = function (ms, max) {
      var t0 = performance.now();
      while (tries < max && bs > 0.1 && (performance.now() - t0 < ms || !best)) { var r = sim(bodies, seed + 7919 * tries++, ord), b = badness(r, bodies); if (b < bs) { bs = b; best = r; } }
      return bs <= 0.1 || tries >= max;
    };
    this.finish = function () {
      var out = { frames: best.fr, ev: best.ev, dt: DT * 3, fix: [], rest: [], score: bs, tries: tries }, B = best.end;
      for (a = 0; a < bodies.length; a++) {
        if (!B[a].live) { out.fix.push([0, 0, 0, 1]); out.rest.push({ p: bodies[a].p.slice(), q: bodies[a].q.slice() }); continue; }
        var up = upFace(B[a].q)[0], fix = between(AX[values[a]], AX[up]);
        var m = qrot(B[a].q, AX[up]), flat = qmul(between2(m, [0, 0, 1]), B[a].q);
        out.fix.push(fix); (function (a) { var n = best.fr.length, of = best.off[a], f, u, e, last = n - 1;
          while (last > 4 && Math.hypot(best.fr[last][a][0][0] - B[a].p[0], best.fr[last][a][0][1] - B[a].p[1]) < 0.004) last--;
          for (f = 0; f < n; f++) { u = Math.min(1, f / last); e = u * u * (3 - 2 * u); best.fr[f][a][0][0] += of[0] * e; best.fr[f][a][0][1] += of[1] * e; } })(a);
        out.rest.push({ p: [B[a].p[0] + best.off[a][0], B[a].p[1] + best.off[a][1], H], q: qmul(flat, fix), raw: flat });
      }
      return out;
    };
  }
  function between2(a, b) { var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return qnorm([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0], 1 + d]); }
  function still(vals) {
    var P = [[-0.40, 1.12], [0.01, 0.84], [0.42, 1.10], [-0.43, 0.60], [0.41, 0.57]], A = [0.3, -0.35, 0.12, -0.15, 0.5], o = [], n;
    for (n = 0; n < 5; n++) o.push({ p: [P[n][0], P[n][1], H], q: qmul(qaxis(0, 0, 1, A[n]), between(AX[vals[n] || 1], [0, 0, 1])) });
    return o;
  }
  window.YSDice = { H: H, Throw: Throw, still: still, qmul: qmul, qrot: qrot, qmat: qmat, qlerp: qlerp, qaxis: qaxis, qnorm: qnorm, upFace: upFace, AX: AX };
})();
