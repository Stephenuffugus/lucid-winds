/* TEMPER: the steel. Pure model, no DOM, shared by the page and by test/play.mjs.

   The bar is N columns. Column i has a thickness h[i] (1 = the stock as bought) and a length w[i]
   (in bar units; the stock is 1 long). A blow lowers h under the hammer and, because steel does not
   vanish, lengthens the column so h*w stays the same: thinning one place pushes everything beyond it
   along. That is why a smith works outward from the tongs.

   Every column has its own temperature T[i] (0 cold, about 0.85 yellow, over 1.05 burning). Thin parts
   and the tip lose heat fastest; heat creeps along the bar between neighbours. In the fire the deep end
   (the tip) heats first, and thin steel heats faster than thick, so a thin tip is the first thing to burn. */
(function (root) {
  'use strict';
  var N = 44;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * clamp(t, 0, 1); }

  /* the seven commissions. f(u) is the wanted thickness at fraction u of the finished length. */
  var ORDERS = [
    { key: 'chisel', n: 'Cold chisel', who: 'the mason', pay: 12, tip: 'Thick body, an edge at the end.',
      f: function (u) { return u < 0.6 ? 0.8 : lerp(0.8, 0.2, (u - 0.6) / 0.4); } },
    { key: 'hook', n: 'Gate hook blank', who: 'the farmer', pay: 14, tip: 'One long even taper. No lumps.',
      f: function (u) { return lerp(0.9, 0.32, u); } },
    { key: 'pick', n: 'Mason’s pick', who: 'the quarry', pay: 16, tip: 'Both ends drawn out, the weight in the middle.',
      f: function (u) { return 0.15 + 0.85 * Math.pow(Math.sin(Math.PI * u), 0.8); } },
    { key: 'leaf', n: 'Railing leaf', who: 'the church', pay: 22, tip: 'A thin stem, a full belly, a point.',
      f: function (u) { return u < 0.25 ? 0.3 : 0.3 + 0.7 * Math.sin(Math.PI * (u - 0.25) / 0.75); } },
    { key: 'spear', n: 'Boar spear', who: 'the huntsman', pay: 28, tip: 'Socket, pinched neck, wide shoulder, long point.',
      f: function (u) { return u < 0.25 ? 0.6 : u < 0.35 ? 0.36 : u < 0.55 ? lerp(0.36, 0.95, (u - 0.35) / 0.2) : lerp(0.95, 0.06, (u - 0.55) / 0.45); } },
    { key: 'nail', n: 'Ship nail', who: 'the boatwright', pay: 36, tip: 'A fat head, the rest one taper.',
      f: function (u) { return u < 0.18 ? 0.95 : lerp(0.62, 0.15, (u - 0.18) / 0.82); } },
    { key: 'knife', n: 'Kitchen knife', who: 'the innkeeper', pay: 40, tip: 'Narrow tang, square shoulder, long blade.',
      f: function (u) { return u < 0.3 ? 0.34 : lerp(0.95, 0.1, Math.pow((u - 0.3) / 0.7, 1.4)); } }
  ];

  var HAMS = [
    { key: 'flat', n: 'Flat face', r: 0.12, p: 0.11, buzz: 24 },
    { key: 'peen', n: 'Cross peen', r: 0.045, p: 0.2, buzz: 14 }
  ];
  var UPSET_FROM = 2;           /* order index from which the bar can be stood on end and struck */

  /* heat numbers, tuned by test/play.mjs */
  var HEAT = {
    fire: 0.40,      /* per second at the tip with the bellows working */
    cool: 0.055,     /* per second for thick stock at yellow, on the anvil */
    tipCool: 1.6,    /* the last three columns lose heat this much faster */
    cond: 2.0,       /* heat creeping between neighbours */
    burnAt: 1.05,
    crackBelow: 0.30,
    dullBelow: 0.42, /* between crackBelow and this the blow barely moves the steel and rings wrong */
    max: 1.25
  };

  function newBar(o) {
    var mean = 0, k;
    for (k = 0; k < 400; k++) mean += o.f((k + 0.5) / 400) / 400;
    var b = { o: o, Lt: 1 / mean, h: new Float64Array(N), w: new Float64Array(N), T: new Float64Array(N),
      burnAcc: 0, blows: 0, heats: 0, cracks: 0, burns: 0, upsets: 0, dull: 0, time: 0, crackAt: [] };
    for (k = 0; k < N; k++) { b.h[k] = 1; b.w[k] = 1 / N; b.T[k] = 0.04; }
    return b;
  }
  function len(b) { var s = 0; for (var i = 0; i < N; i++) s += b.w[i]; return s; }
  /* the column under position l (bar units from the tongs end), and its centre */
  function colAt(b, l) { var x = 0; for (var i = 0; i < N; i++) { if (l < x + b.w[i]) return i; x += b.w[i]; } return N - 1; }
  function centres(b) { var c = new Float64Array(N), x = 0; for (var i = 0; i < N; i++) { c[i] = x + b.w[i] / 2; x += b.w[i]; } return c; }
  function thickAt(b, l) { if (l < 0) return 0; var x = 0; for (var i = 0; i < N; i++) { if (l < x + b.w[i]) return b.h[i]; x += b.w[i]; } return 0; }
  function heatAt(b, l) { return b.T[colAt(b, clamp(l, 0, len(b) - 1e-6))]; }
  function target(b, l) { return l < 0 || l > b.Lt ? 0 : b.o.f(l / b.Lt); }
  /* how much a blow moves steel at temperature T: nothing below dull red, all of it at yellow */
  function eff(T) { return clamp((T - 0.32) / 0.5, 0, 1); }

  /* advance time. inFire: the bar is in the coals with the bellows working, pushed in so that the place
     at `focus` (bar units from the tongs; the smith puts in the part being worked) sits in the heart of
     the fire. Steel either side of it heats more slowly. Returns the burning columns, or null. */
  var FIRE_SPAN = 0.32;
  function tick(b, dt, inFire, focus) {
    if (dt > 0.05) { /* the conduction step is only stable in small steps */
      var out = null, n = Math.ceil(dt / 0.05);
      for (var s = 0; s < n; s++) { var r = tick(b, dt / n, inFire, focus); if (r) out = r; }
      return out;
    }
    if (focus == null) focus = len(b) / 2;
    var i, T = b.T, h = b.h, L = len(b), x = 0, burning = null;
    b.time += dt;
    for (i = 0; i < N; i++) {
      var u = (x + b.w[i] / 2) / L; x += b.w[i];
      if (inFire) {
        var d = ((x - b.w[i] / 2) - focus) / FIRE_SPAN;
        T[i] += HEAT.fire * (0.25 + 0.75 * Math.exp(-d * d)) * (0.7 + 0.3 / h[i]) * dt;
      } else {
        T[i] -= HEAT.cool * (0.5 + 0.5 / h[i]) * (i >= N - 3 ? HEAT.tipCool : 1) * (0.5 + T[i]) * dt;
      }
      if (i === 0 && !inFire) T[i] -= 0.02 * dt;  /* the tongs drink heat */
      if (T[i] < 0.02) T[i] = 0.02;
      if (T[i] > HEAT.max) T[i] = HEAT.max;
    }
    /* conduction, explicit and stable for dt <= 0.1 */
    var prev = Float64Array.from(T);
    for (i = 0; i < N; i++) {
      var a = i > 0 ? prev[i - 1] : prev[i], c = i < N - 1 ? prev[i + 1] : prev[i];
      T[i] += HEAT.cond * (a + c - 2 * prev[i]) * dt;
    }
    for (i = 0; i < N; i++) if (T[i] > HEAT.burnAt) { (burning || (burning = [])).push(i); }
    if (burning) {
      b.burnAcc += dt;
      if (b.burnAcc >= 0.5) {
        b.burnAcc = 0; b.burns++;
        for (i = 0; i < burning.length; i++) { h[burning[i]] = Math.max(0.04, h[burning[i]] * 0.96); }
      }
    }
    return burning;
  }

  /* settle: steel does not keep needle sharp steps under a hammer */
  function settle(b, l, r) {
    var c = centres(b), hs = Float64Array.from(b.h);
    for (var i = 1; i < N - 1; i++) {
      if (Math.abs(c[i] - l) < r * 1.3) {
        var m = (hs[i - 1] + hs[i] * 10 + hs[i + 1]) / 12, a = b.h[i] * b.w[i];
        b.h[i] = m; b.w[i] = a / m;
      }
    }
  }

  /* a blow at l with hammer face hm (index into HAMS). Returns what happened, for sound and sight. */
  function strike(b, l, hm) {
    var L = len(b), H = HAMS[hm];
    if (l < -0.03 || l > L + 0.04) return { kind: 'anvil' };
    l = clamp(l, 0, L - 1e-6);
    var ci = colAt(b, l), Tc = b.T[ci];
    b.blows++;
    if (Tc < HEAT.crackBelow) { b.cracks++; b.crackAt.push(l / L); return { kind: 'crack', i: ci, T: Tc, h: b.h[ci] }; }
    var dull = Tc < HEAT.dullBelow;
    if (dull) b.dull++;
    var c = centres(b), moved = 0;
    for (var i = 0; i < N; i++) {
      var d = Math.abs(c[i] - l);
      if (d < H.r) {
        var k = Math.pow(Math.cos(d / H.r * Math.PI / 2), 2), e = eff(b.T[i]) * (dull ? 0.25 : 1);
        var nh = Math.max(0.05, b.h[i] * (1 - H.p * k * e));
        moved += b.h[i] - nh;
        b.w[i] *= b.h[i] / nh; b.h[i] = nh;
        b.T[i] = Math.max(0.02, b.T[i] - 0.012);   /* the anvil drinks heat at the blow */
      }
    }
    settle(b, l, H.r);
    return { kind: dull ? 'dull' : 'ok', i: ci, T: Tc, h: b.h[ci], moved: moved, grew: len(b) - L };
  }

  /* upsetting: the bar stood on end, tong end down, and struck down its length. The hot steel near the
     bottom (the tong end, where the heads and bodies of these pieces are) shortens and thickens; cold steel
     does not move. Each blow costs heat fast, so it is a way back from over thinning, paid for in heats. */
  function upset(b) {
    var L = len(b), c = centres(b), tipT = b.T[0];
    b.blows++; b.upsets++;
    if (tipT < HEAT.crackBelow) { b.cracks++; b.crackAt.push(0.02); return { kind: 'crack', T: tipT }; }
    var gained = 0;
    for (var i = 0; i < N; i++) {
      var u = c[i] / L, e = eff(b.T[i]);
      var g = 0.045 * Math.pow(e, 1.5) * (0.1 + 0.9 * (1 - u) * (1 - u)) * Math.max(0.3, 1.3 / b.h[i] - 0.3); /* thin, hot steel yields first */
      if (b.h[i] * (1 + g) > 1.1) g = Math.max(0, 1.1 / b.h[i] - 1);
      gained += g * b.h[i];
      b.h[i] *= (1 + g); b.w[i] /= (1 + g);
      b.T[i] = Math.max(0.02, b.T[i] - 0.025 * (1.3 - u));
    }
    return { kind: tipT < HEAT.dullBelow ? 'dull' : 'ok', T: tipT, shrank: L - len(b), gained: gained };
  }

  /* shape match, 0..1. The error is measured along the longer of the bar and the outline, so a bar
     drawn too long is wrong where it overruns, and the stock as bought scores about zero. */
  var MATCH_K = 2.0;
  function shapeError(b) {
    var L = len(b), M = Math.max(L, b.Lt), K = 120, err = 0, ref = 0;
    for (var k = 0; k < K; k++) {
      var l = (k + 0.5) / K * M, a = l < L ? thickAt(b, l) : 0, t = target(b, l);
      err += Math.abs(a - t); ref += t;
    }
    return err / ref;
  }
  function match(b) { return clamp(1 - shapeError(b) * MATCH_K, 0, 1); }

  var GRADES = [
    { at: 86, g: 'Masterwork', pay: 1.5 },
    { at: 70, g: 'Good work', pay: 1 },
    { at: 50, g: 'It will do', pay: 0.5 },
    { at: -1, g: 'Scrap', pay: 0 }
  ];
  /* cracks and burns weaken the piece; every heat past sixteen leaves more scale on it */
  function soundness(b) { return clamp(1 - b.cracks * 0.08 - b.burns * 0.04 - Math.max(0, b.heats - 16) * 0.01, 0.3, 1); }
  function grade(b) {
    var m = match(b), q = soundness(b), sc = Math.round(m * q * 100), G = GRADES[3];
    for (var i = 0; i < GRADES.length; i++) if (sc >= GRADES[i].at) { G = GRADES[i]; break; }
    return { m: m, q: q, sc: sc, g: G.g, rank: GRADES.length - 1 - GRADES.indexOf(G), pay: Math.round(b.o.pay * G.pay) };
  }

  /* where a careful smith would hit next: the first place, working out from the tongs, that stands
     proud of the outline. Returns {l, hm} or null when nothing is proud. Used by the lesson's ghost
     hammer and by the simulated smiths. */
  function advise(b, tol) {
    tol = tol == null ? 0.06 : tol;
    var c = centres(b), L = len(b);
    for (var i = 0; i < N; i++) {
      if (c[i] > b.Lt) break;
      var ex = b.h[i] - target(b, c[i]);
      if (ex > tol) {
        /* how wide is this proud stretch? a narrow one wants the peen */
        var j = i; while (j < N - 1 && c[j + 1] < b.Lt && b.h[j + 1] - target(b, c[j + 1]) > tol * 0.5) j++;
        var width = c[j] - c[i];
        var hm = width < HAMS[0].r * 1.4 ? 1 : 0;
        return { l: Math.min(L, c[i] + HAMS[hm].r * 0.55), hm: hm, i: i };
      }
    }
    return null;
  }

  /* mastery: three marks per commission, struck on the rack. The shape mark is Good work; the fire and the
     hammer marks are Good work in no more heats, or no more blows, than the par. Pars are about the fastest
     tenth of the Good work pieces of the three scripted smiths (test/play.mjs, 22 Nov, n=60): reachable, never by accident. */
  var PAR = { chisel: { h: 10, b: 37 }, hook: { h: 12, b: 51 }, pick: { h: 10, b: 36 }, leaf: { h: 13, b: 58 },
    spear: { h: 16, b: 69 }, nail: { h: 22, b: 85 }, knife: { h: 19, b: 99 } };
  function marks(b, g) {
    var p = PAR[b.o.key], good = g.sc >= 70;
    return [good, good && b.heats <= p.h, good && b.blows <= p.b];
  }

  /* the profile kept for the rack: 40 thickness samples and the length */
  function snapshot(b) {
    var L = len(b), s = [];
    for (var k = 0; k < 40; k++) s.push(Math.round(thickAt(b, (k + 0.5) / 40 * L) * 99));
    return { L: Math.round(L * 100) / 100, s: s };
  }

  var M = { N: N, ORDERS: ORDERS, HAMS: HAMS, HEAT: HEAT, UPSET_FROM: UPSET_FROM, GRADES: GRADES,
    newBar: newBar, len: len, colAt: colAt, centres: centres, thickAt: thickAt, heatAt: heatAt, target: target,
    eff: eff, tick: tick, strike: strike, upset: upset, match: match, shapeError: shapeError, grade: grade,
    soundness: soundness, advise: advise, PAR: PAR, marks: marks, snapshot: snapshot, clamp: clamp, lerp: lerp };
  root.TemperModel = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : this);
