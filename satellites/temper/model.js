/* TEMPER: the steel and the rules. Pure, no DOM; shared by the page and by test/play.mjs.

   The bar is N columns seen from above on the anvil. Column i has a width h[i] (1 = the stock as bought), a
   length w[i] (bar units; the stock is 1 long) and a temperature T[i] (0 cold, 0.62 working heat, 1 yellow).
   Steel does not vanish: a blow that thins a column lengthens it (h*w stays the same), and an upset blow
   that thickens one shortens it.

   Rescue rules (30 Nov 2026, see NOTES.md):
   - THE LINE STOPS THE HAMMER. A blow never takes steel past the customer's outline, so no blow can ruin a
     piece; a wrong blow only wastes a blow.
   - Cold steel does not crack. It rings and does not move: a COLD blow, one dent in the finish (on the first
     commission only a warning that points at the fire).
   - A blow away from the mark is a STRAY blow, one dent in the finish (when drawing out it still moves hot
     proud steel where it lands, but leaves an uneven hammer mark). A blow on the mark on steel already at
     the line moves nothing and is a stray too.
   - The fire never burns the bar. The bar comes out by itself at working heat.
   - The grade is the shape (0 to 100, how far from the bar as bought to the outline) less 4 for every dent.
     Care is rewarded, speed is not. */
(function (root) {
  'use strict';
  var N = 48;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * clamp(t, 0, 1); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  /* the moves, one taught by each commission */
  var MOVES = {
    draw:   { n: 'Draw out', say: 'Strike the mark' },
    upset:  { n: 'Upset',    say: 'Strike the top' },
    bend:   { n: 'Bend',     say: 'Strike the end' },
    punch:  { n: 'Punch',    say: 'Strike the punch' },
    twist:  { n: 'Twist',    say: 'Turn the wrench' },
    harden: { n: 'Harden',   say: 'Quench it hot' },
    temper: { n: 'Temper',   say: 'Quench at straw' }
  };

  /* the commissions. f(u) is the wanted width at fraction u of the finished length (u = 0 at the tongs).
     anchor 'far': the outline is measured from the far end (an upset piece gets shorter toward its head). */
  var ORDERS = [
    { key: 'chisel', n: 'Cold chisel', who: 'the mason', pay: 12, teach: 'draw', cool: 0.55, gentle: true,
      f: function (u) { return u < 0.6 ? 1 : lerp(1, 0.24, (u - 0.6) / 0.4); }, steps: ['draw'] },
    { key: 'rivet', n: 'Cart rivet', who: 'the wheelwright', pay: 14, teach: 'upset', cool: 0.85, anchor: 'far',
      f: function (u) { return u < 0.72 ? 1 : lerp(1, 1.6, (u - 0.72) / 0.08); }, steps: ['upset'] },
    { key: 'hook', n: 'Gate hook', who: 'the farmer', pay: 18, teach: 'bend', cool: 0.9,
      f: function (u) { return u < 0.72 ? 1 : lerp(1, 0.4, (u - 0.72) / 0.28); }, steps: ['draw', 'bend'], bend: { u: 0.64, deg: 90 } },
    { key: 'strap', n: 'Hinge strap', who: 'the carpenter', pay: 22, teach: 'punch', cool: 1,
      f: function (u) { return u < 0.66 ? 1 : lerp(1, 0.5, (u - 0.66) / 0.34); }, steps: ['draw', 'punch'], punch: { u: 0.2 } },
    { key: 'poker', n: 'Fire poker', who: 'the inn', pay: 26, teach: 'twist', cool: 1,
      f: function (u) { return u < 0.74 ? 1 : lerp(1, 0.3, (u - 0.74) / 0.26); }, steps: ['draw', 'twist'], twist: { u0: 0.3, u1: 0.55, q: 8 } },
    { key: 'knife', n: 'Kitchen knife', who: 'the cook', pay: 36, teach: 'temper', cool: 1.1,
      f: function (u) { return u < 0.4 ? 1 : lerp(1, 0.3, Math.pow((u - 0.4) / 0.6, 1.3)); },
      steps: ['draw', 'harden', 'temper'] }
  ];

  var HAM = { r: 0.12, p: 0.2 };   /* the flat face: radius in bar units, and the share it takes off at full heat */
  var HEAT = {
    fire: 0.9,        /* per second at the heart of the fire */
    span: 0.3,        /* how wide the heart of the fire is, in bar units */
    cool: 0.055,      /* per second for stock at working heat on the anvil (times the order's cool) */
    tipCool: 1.5,     /* the last three columns lose heat this much faster */
    cond: 1.6,        /* heat creeping between neighbours */
    cold: 0.45,       /* below this the steel does not move: a cold blow */
    work: 0.62,       /* from here up a blow moves the steel fully */
    ready: 0.9,       /* the bar comes out of the fire by itself when the place being worked gets here */
    max: 1.0
  };
  var DENT = 5;       /* points off the grade for each cold or stray blow */
  var SNAP = 44;      /* css px: a tap this close to the mark lands on the mark (the page and the tests share it) */

  function newBar(o) {
    var mean = 0, k;
    for (k = 0; k < 400; k++) mean += o.f((k + 0.5) / 400) / 400;
    var b = { o: o, Lt: 1 / mean, h: new Float64Array(N), w: new Float64Array(N), T: new Float64Array(N),
      blows: 0, heats: 0, cold: 0, stray: 0, time: 0, dents: [],
      ang: 0, bendCi: -1, tw: 0, hole: 0, hard: false, tempering: false, tempered: false, tv: new Float64Array(N), tvAt: 0 };
    for (k = 0; k < N; k++) { b.h[k] = 1; b.w[k] = 1 / N; b.T[k] = 0.04; }
    b.err0 = profErr(b);
    return b;
  }
  function clone(b) {
    var c = {}; for (var k in b) c[k] = b[k];
    c.h = Float64Array.from(b.h); c.w = Float64Array.from(b.w); c.T = Float64Array.from(b.T); c.tv = Float64Array.from(b.tv); c.dents = b.dents.slice();
    return c;
  }
  function len(b) { var s = 0; for (var i = 0; i < N; i++) s += b.w[i]; return s; }
  function colAt(b, l) { var x = 0; for (var i = 0; i < N; i++) { if (l < x + b.w[i]) return i; x += b.w[i]; } return N - 1; }
  function centres(b) { var c = new Float64Array(N), x = 0; for (var i = 0; i < N; i++) { c[i] = x + b.w[i] / 2; x += b.w[i]; } return c; }
  function thickAt(b, l) { if (l < 0) return 0; var x = 0; for (var i = 0; i < N; i++) { if (l < x + b.w[i]) return b.h[i]; x += b.w[i]; } return 0; }
  function heatAt(b, l) { return b.T[colAt(b, clamp(l, 0, len(b) - 1e-6))]; }
  /* where the outline starts, in bar units from the tongs end of the bar */
  function outlineStart(b) { return b.o.anchor === 'far' ? len(b) - b.Lt : 0; }
  function target(b, l) { var u = (l - outlineStart(b)) / b.Lt; return u < 0 || u > 1 ? 0 : b.o.f(u); }
  /* how much a blow moves steel at temperature T: nothing when cold, all of it at working heat */
  function eff(T) { return clamp((T - HEAT.cold) / (HEAT.work - HEAT.cold), 0, 1); }

  /* the step the piece is on: the first one not yet done */
  function stepDone(b, s) {
    var o = b.o;
    if (s === 'draw') return !advise(b);
    if (s === 'upset') return upsetLeft(b) < 0.04;
    if (s === 'bend') return b.ang >= o.bend.deg - 0.5;
    if (s === 'punch') return b.hole >= 1;
    if (s === 'twist') return b.tw >= o.twist.q;
    if (s === 'harden') return b.hard;
    if (s === 'temper') return b.tempered;
    return true;
  }
  function stepIndex(b) { var st = b.o.steps; for (var i = 0; i < st.length; i++) if (!stepDone(b, st[i])) return i; return st.length; }
  function step(b) { return b.o.steps[stepIndex(b)] || null; }

  /* advance time. inFire: the bar is in the coals with `focus` (bar units from the tongs) in the heart of the fire. */
  function tick(b, dt, inFire, focus) {
    if (dt > 0.05) { var n = Math.ceil(dt / 0.05); for (var s = 0; s < n; s++) tick(b, dt / n, inFire, focus); return; }
    if (focus == null) focus = len(b) / 2;
    var i, T = b.T, h = b.h, x = 0, cm = b.o.cool || 1;
    b.time += dt;
    for (i = 0; i < N; i++) {
      var c = x + b.w[i] / 2; x += b.w[i];
      if (inFire) {
        var d = (c - focus) / HEAT.span;
        T[i] += HEAT.fire * (0.2 + 0.8 * Math.exp(-d * d)) * (0.8 + 0.2 / Math.max(0.3, h[i])) * dt;
      } else {
        T[i] -= HEAT.cool * cm * (0.6 + 0.4 / Math.max(0.3, h[i])) * (i >= N - 3 ? HEAT.tipCool : 1) * (0.4 + T[i]) * dt;
      }
      if (i === 0 && !inFire) T[i] -= 0.015 * dt;  /* the tongs drink heat */
      if (T[i] < 0.02) T[i] = 0.02;
      if (T[i] > HEAT.max) T[i] = HEAT.max;
    }
    var prev = Float64Array.from(T);
    for (i = 0; i < N; i++) {
      var a = i > 0 ? prev[i - 1] : prev[i], cc = i < N - 1 ? prev[i + 1] : prev[i];
      T[i] += HEAT.cond * (a + cc - 2 * prev[i]) * dt;
    }
    if (b.tempering && !b.tempered) { /* the temper colours run from the tang toward the point */
      var L = len(b), cs = centres(b);
      for (i = 0; i < N; i++) b.tv[i] = Math.min(6.5, b.tv[i] + dt * 1.25 * Math.exp(-1.5 * cs[i] / L));
    }
  }
  /* is the place to work hot enough to come out of the fire? */
  function ready(b, focus) { return heatAt(b, focus) >= HEAT.ready; }

  /* where the next blow should land for the current step, and where the fire should heat. */
  function mark(b) {
    var s = step(b), o = b.o, L = len(b);
    if (s === 'draw') { var a = advise(b); return a ? { l: a.l, heat: a.l, kind: 'draw' } : null; }
    if (s === 'upset') return { l: 0, heat: L - 0.16, kind: 'upset' };  /* the hammer meets the top end; the hot foot bulges */
    if (s === 'bend') { var bl = bendPlace(b); return { l: Math.min(L, bl + 0.16), heat: bl, kind: 'bend', at: bl }; }
    if (s === 'punch') { var pl = o.punch.u * b.Lt + outlineStart(b); return { l: pl, heat: pl, kind: 'punch' }; }
    if (s === 'twist') { var t0 = o.twist.u0 * b.Lt, t1 = o.twist.u1 * b.Lt; return { l: (t0 + t1) / 2, heat: (t0 + t1) / 2, kind: 'twist', a: t0, b: t1 }; }
    if (s === 'harden') return { l: L * 0.62, heat: L * 0.62, kind: 'harden' };
    return null;
  }
  function bendPlace(b) { if (b.bendCi >= 0) return centres(b)[b.bendCi]; return b.o.bend.u * b.Lt; }

  /* the first place, working out from the tongs, that stands proud of the outline */
  function advise(b, tol) {
    tol = tol == null ? 0.02 : tol;
    var c = centres(b), L = len(b), lim = Math.min(L, outlineStart(b) + b.Lt);
    for (var i = 0; i < N; i++) {
      if (c[i] > lim) break;
      if (b.h[i] - target(b, c[i]) > tol) return { l: Math.min(L - 1e-6, c[i] + HAM.r * 0.5), i: i };
    }
    return null;
  }
  function upsetLeft(b) { /* the largest shortfall the upset step still has to make up */
    var c = centres(b), d = 0;
    for (var i = 0; i < N; i++) d = Math.max(d, target(b, c[i]) - b.h[i]);
    return d;
  }

  /* a blow at l (bar units from the tongs). onMark: it landed within SNAP of the mark (the page and the tests
     decide that in pixels). A blow off the mark still moves hot proud steel where it lands when drawing out, but
     it leaves an uneven hammer mark: a STRAY dent. Off the mark in the other moves it does nothing but dent. */
  function strike(b, l, onMark) {
    var s = step(b), L = len(b);
    if (!s || s === 'harden' || s === 'temper') return { kind: 'none' };
    if (l < -0.05 || l > L + 0.08) return { kind: 'anvil' };
    l = clamp(l, 0, L - 1e-6);
    b.blows++;
    var res;
    if (s === 'draw') res = drawBlow(b, l);
    else if (!onMark) { var ci = colAt(b, l); res = b.T[ci] < HEAT.cold ? { kind: 'cold', l: l, i: ci, T: b.T[ci] } : { kind: 'stray', l: l, i: ci, T: b.T[ci] }; }
    else if (s === 'upset') res = upsetBlow(b);
    else if (s === 'bend') res = bendBlow(b);
    else if (s === 'punch') res = punchBlow(b);
    else res = twistBlow(b);
    if (s === 'draw' && !onMark) { if (res.kind === 'ok') res.kind = 'rough'; else res.kind = 'stray'; }
    res.step = s;
    /* on the first commission a cold blow is a warning, not a dent: it rings, moves nothing and points at the fire */
    if (res.kind === 'cold') { if (b.o.gentle) { b.warned = (b.warned || 0) + 1; res.warn = true; } else { b.cold++; b.dents.push({ k: 'cold', u: clamp(res.l / len(b), 0, 1) }); } }
    if (res.kind === 'stray' || res.kind === 'rough') { b.stray++; b.dents.push({ k: 'stray', u: clamp(res.l / len(b), 0, 1) }); }
    return res;
  }
  function drawBlow(b, l) {
    var ci = colAt(b, l), Tc = b.T[ci], L0 = len(b);
    if (Tc < HEAT.cold) return { kind: 'cold', l: l, i: ci, T: Tc };
    var c = centres(b), moved = 0, e;
    for (var i = 0; i < N; i++) {
      var d = Math.abs(c[i] - l);
      if (d >= HAM.r) continue;
      var tg = target(b, c[i]); if (b.h[i] <= tg) continue;
      var k = Math.pow(Math.cos(d / HAM.r * Math.PI / 2), 2); e = eff(b.T[i]);
      var nh = Math.max(tg, b.h[i] * (1 - HAM.p * k * e));
      if (nh < b.h[i]) { moved += (b.h[i] - nh) * b.w[i]; b.w[i] *= b.h[i] / nh; b.h[i] = nh; }
      b.T[i] = Math.max(0.02, b.T[i] - 0.01);
    }
    if (moved < 0.0004) return { kind: 'stray', l: l, i: ci, T: Tc };
    return { kind: 'ok', l: l, i: ci, T: Tc, moved: moved, grew: len(b) - L0 };
  }
  function upsetBlow(b) {
    var L0 = len(b), Tend = heatAt(b, L0 - 0.16), c = centres(b), gained = 0;
    if (Tend < HEAT.cold) return { kind: 'cold', l: L0, i: N - 1, T: Tend };
    for (var i = 0; i < N; i++) {
      var tg = target(b, c[i]); if (b.h[i] >= tg) continue;
      var g = 0.2 * Math.max(eff(b.T[i]), 0.5 * eff(Tend));
      var nh = Math.min(tg, b.h[i] * (1 + g));
      if (nh > b.h[i]) { gained += (nh - b.h[i]) * b.w[i]; b.w[i] *= b.h[i] / nh; b.h[i] = nh; }
      b.T[i] = Math.max(0.02, b.T[i] - 0.012);
    }
    if (gained < 0.0004) return { kind: 'stray', l: L0, i: N - 1, T: Tend };
    return { kind: 'ok', l: len(b), i: N - 1, T: Tend, shrank: L0 - len(b) };
  }
  function bendBlow(b) {
    var bl = bendPlace(b), ci = colAt(b, bl), T = b.T[ci], want = b.o.bend.deg;
    if (T < HEAT.cold) return { kind: 'cold', l: bl, i: ci, T: T };
    if (b.bendCi < 0) b.bendCi = ci;
    var add = Math.min(want - b.ang, 24 * eff(T));
    if (add < 0.2) return { kind: 'stray', l: bl, i: ci, T: T };
    b.ang += add; b.T[ci] = Math.max(0.02, T - 0.01);
    return { kind: 'ok', l: bl, i: ci, T: T, deg: add };
  }
  function punchBlow(b) {
    var pl = b.o.punch.u * b.Lt + outlineStart(b), ci = colAt(b, pl), T = b.T[ci];
    if (T < HEAT.cold) return { kind: 'cold', l: pl, i: ci, T: T };
    if (b.hole >= 1) return { kind: 'stray', l: pl, i: ci, T: T };
    b.hole = Math.min(1, b.hole + 0.36 * eff(T)); if (b.hole > 0.97) b.hole = 1;
    b.T[ci] = Math.max(0.02, T - 0.015);
    return { kind: 'ok', l: pl, i: ci, T: T, through: b.hole >= 1 };
  }
  function twistBlow(b) {
    var o = b.o.twist, a = o.u0 * b.Lt, z = o.u1 * b.Lt, c = centres(b), sum = 0, n = 0;
    for (var i = 0; i < N; i++) if (c[i] >= a && c[i] <= z) { sum += b.T[i]; n++; }
    var T = n ? sum / n : 0, mid = (a + z) / 2;
    if (T < HEAT.cold) return { kind: 'cold', l: mid, i: colAt(b, mid), T: T };
    if (b.tw >= o.q) return { kind: 'stray', l: mid, i: colAt(b, mid), T: T };
    b.tw += 1;
    for (i = 0; i < N; i++) if (c[i] >= a && c[i] <= z) b.T[i] = Math.max(0.02, b.T[i] - 0.03);
    return { kind: 'ok', l: mid, i: colAt(b, mid), T: T, quarter: b.tw };
  }
  /* the quench. In the harden step it hardens a hot blade and starts the temper colours running; in the
     temper step it stops them; otherwise it finishes the piece. */
  function quench(b) {
    var s = step(b);
    if (s === 'harden') {
      if (heatAt(b, len(b) * 0.62) < HEAT.work) return { kind: 'cold' };
      b.hard = true; b.tempering = true; for (var i = 0; i < N; i++) b.T[i] = 0.03;
      return { kind: 'hardened' };
    }
    if (s === 'temper') {
      b.tempered = true; b.tempering = false; b.tvAt = temperAt(b);
      return { kind: 'tempered', v: b.tvAt };
    }
    return { kind: 'finish' };
  }
  /* the temper colour where it matters, on the middle of the blade: 0 bright, 1 pale straw, 2 straw (wanted),
     3 bronze, 4 purple, 5 blue, 6 grey */
  var TEMPER_WANT = 2;
  function temperAt(b) { var L = len(b); return b.tv[colAt(b, L * 0.66)]; }

  /* how close the bar's outline is to the customer's, 0 (as bought) to 1 */
  function profErr(b) {
    var L = len(b), s0 = outlineStart(b), a0 = Math.min(0, s0), a1 = Math.max(L, s0 + b.Lt), K = 160, err = 0;
    for (var k = 0; k < K; k++) {
      var l = a0 + (k + 0.5) / K * (a1 - a0), a = l >= 0 && l < L ? thickAt(b, l) : 0;
      err += Math.abs(a - target(b, l)) * (a1 - a0) / K;
    }
    return err;
  }
  function parts(b) { /* each kind of work and how far along it is, 0..1 */
    var o = b.o, out = [], prof = false;
    for (var i = 0; i < o.steps.length; i++) {
      var s = o.steps[i], p;
      if (s === 'draw' || s === 'upset') { if (prof) continue; prof = true; p = clamp(1 - profErr(b) / b.err0, 0, 1); s = 'shape'; }
      else if (s === 'bend') p = b.ang / o.bend.deg;
      else if (s === 'punch') p = b.hole;
      else if (s === 'twist') p = b.tw / o.twist.q;
      else if (s === 'harden') p = b.hard ? 1 : 0;
      else p = b.tempered ? clamp(1 - Math.abs(b.tvAt - TEMPER_WANT) / 2.4, 0, 1) : 0;
      out.push({ s: s, p: p });
    }
    return out;
  }
  function match(b) { var ps = parts(b), s = 0; for (var i = 0; i < ps.length; i++) s += ps[i].p; return s / ps.length; }

  var GRADES = [
    { at: 86, g: 'Masterwork', pay: 1.5 },
    { at: 70, g: 'Good work', pay: 1 },
    { at: 50, g: 'It will do', pay: 0.75 },
    { at: -1, g: 'Scrap', pay: 0 }
  ];
  function grade(b) {
    var m = match(b), dents = b.cold + b.stray, sc = clamp(Math.round(m * 100) - dents * DENT, 0, 100), G = GRADES[3];
    for (var i = 0; i < GRADES.length; i++) if (sc >= GRADES[i].at) { G = GRADES[i]; break; }
    return { m: m, dents: dents, cold: b.cold, stray: b.stray, sc: sc, g: G.g, rank: GRADES.length - 1 - GRADES.indexOf(G), pay: Math.round(b.o.pay * G.pay) };
  }
  /* three marks a commission: it passed; it was good work; it was clean (not one dent) and good */
  function marks(b, g) { return [g.sc >= 50, g.sc >= 70, g.sc >= 70 && g.dents === 0]; }

  function snapshot(b) {
    var L = len(b), s = [];
    for (var k = 0; k < 40; k++) s.push(Math.round(thickAt(b, (k + 0.5) / 40 * L) * 60));
    var bendU = b.bendCi >= 0 ? Math.round(centres(b)[b.bendCi] / L * 100) / 100 : 0;
    return { L: Math.round(L * 100) / 100, s: s, bu: bendU, ba: Math.round(b.ang), tw: b.tw, tq: b.o.twist ? b.o.twist.q : 0,
      tu: b.o.twist ? [b.o.twist.u0 * b.Lt / L, b.o.twist.u1 * b.Lt / L] : 0, hole: b.hole >= 1 ? Math.round((b.o.punch.u * b.Lt + outlineStart(b)) / L * 100) / 100 : 0,
      tv: b.tempered ? Math.round(b.tvAt * 10) / 10 : -1, dents: b.dents.slice(0, 30) };
  }

  var M = { N: N, ORDERS: ORDERS, MOVES: MOVES, HAM: HAM, HEAT: HEAT, DENT: DENT, SNAP: SNAP, GRADES: GRADES, TEMPER_WANT: TEMPER_WANT,
    newBar: newBar, clone: clone, len: len, colAt: colAt, centres: centres, thickAt: thickAt, heatAt: heatAt, target: target,
    outlineStart: outlineStart, eff: eff, tick: tick, ready: ready, mark: mark, advise: advise, upsetLeft: upsetLeft, bendPlace: bendPlace,
    strike: strike, quench: quench, temperAt: temperAt, step: step, stepIndex: stepIndex, stepDone: stepDone,
    profErr: profErr, parts: parts, match: match, grade: grade, marks: marks, snapshot: snapshot, clamp: clamp, lerp: lerp, ease: ease };
  root.TemperModel = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : this);
