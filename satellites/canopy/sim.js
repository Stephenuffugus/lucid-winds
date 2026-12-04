/* CANOPY simulation. Pure: no drawing, no DOM, no clock, no Math.random.
   The page loads this file and node requires it, so there is ONE model.

   Space: the bench is 100 wide and 160 tall, pot rim at height 0, centre x 50,
   lamp at 150, anything above 140 is too close to the lamp.
   Time: whole steps. Growth only happens inside step().

   State is plain JSON (clone() is JSON round trip) so a forecast runs the
   bloom rules on a copy and never touches the real plant.
   Every random number comes from the state's own seeded source (s.rng). */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CanopySim = api;
})(this, function () {
  'use strict';

  var SCHEMA = 1;

  /* Starting values from the spec, with every number the tuning pass moved
     marked "tuned". NOTES.md has the table these produce. */
  var C = {
    W: 100, H: 160, LAMP: 150, BURN: 140,
    RAYS: 41, RAY_X0: 10, RAY_X1: 90, RAY_EDGE: 0.5,
    LEAF_W: 8,          // a leaf is a horizontal span 8 wide
    LEAF_IN: 0.5,       // and reaches half a unit past its stem
    LEAF_TAKE: 0.2,     // tuned (spec 0.5): each leaf a ray crosses takes this share of what is left
    SITE_R: 4,          // site light reads the rays within 4 units
    ROOT_CAP: 8,        // tuned (spec 12)
    LIGHT_GAIN: 1.0, GROWTH_K: 0.08 /* tuned (spec 0.05) */, SHARE_BASE: 0.2,
    MAX_TIPS: 24, MAX_NODES: 200,
    WAKE_DOM: 0.55, WAKE_SITE: 0.55, WAKE_GAP: 10,   // tuned (spec 0.6, 0.35)
    BIRTH_GAP: 4,       // no two tips are ever born closer than this
    APEX_REACH: 14,     // added rule: a growing tip keeps the buds of its own branch
    APEX_BAND: 6,       // that sit below it (within this reach and this far sideways) asleep
    BUD_OFF: 2.5,       // a bud sits this far to its side of the node
    SPROUT: 2.5,        // a woken shoot starts this long, so it shows at once (4 breaks the table)
    SHOOT_ANG: [55, 25],// degrees outward for a new shoot's first two segments
    WOBBLE: 0.6,        // seeded sideways wobble of a new node on a straight run
    STRESS_CUT: 3, STRESS_TIE: 1, STRESS_LEAF: 0.4, STRESS_SHOOT: 1,
    STRESS_MAX: 10, STRESS_FREE: 4, STRESS_SHOCK: 8, STRESS_CLEAR: 6, STRESS_FLOOR: 0.2,
    VIGOUR_LOSS: 0.1,
    TIE_MAX: 80, TIES: 3,
    STRETCH_STEPS: 40, STRETCH_K: 12, FLOWER_STEPS: 60, BLOOM_K: 5, BLOOM_EXP: 1.5,
    GRADE_A: 0.7, GRADE_B: 0.4,
    BLOOM_LIGHT_GROWN: 1, // 1: a bloom's light is read where its shoot grew (before stretch)
    START_NODES: 3, START_ACC: 0.45   // the young plant each order opens on
  };

  var VARIETIES = {
    emberbell:  { key: 'emberbell',  name: 'Emberbell',  D: 0.35, stretch: 1.4, recover: 0.05,  spacing: 8,
                  words: ['Balanced', 'Taller at bloom', 'Settles at a normal pace'] },
    tallow:     { key: 'tallow',     name: 'Tallow',     D: 0.6,  stretch: 1.9, recover: 0.035, spacing: 10,
                  words: ['Keeps to one stem', 'Much taller at bloom', 'Slow to settle'] },
    hearthmoss: { key: 'hearthmoss', name: 'Hearthmoss', D: 0.15, stretch: 1.0, recover: 0.07,  spacing: 6,
                  words: ['Bushy', 'Barely taller at bloom', 'Settles fast'] }
  };
  var VARIETY_ORDER = ['emberbell', 'tallow', 'hearthmoss'];

  var ORDERS = {
    windowsill: { key: 'windowsill', name: 'Windowsill trio', budget: 240,
                  ask: 'Three bright blooms on a short plant',
                  needA: 3, maxH: 70, minW: 7 },   // tuned: a bright bloom must weigh 7 or more
    specimen:   { key: 'specimen', name: 'The specimen', budget: 300,
                  ask: 'One single large bloom',
                  minW: 30, startShoot: 1 },   // tuned
    even:       { key: 'even', name: 'The even table', budget: 360,
                  ask: 'Six blooms at one height',
                  needN: 6, band: 8, minW: 4.75 }   // tuned: a level bloom must weigh 4.75 or more
  };
  var ORDER_ORDER = ['windowsill', 'specimen', 'even'];

  // ---- seeded random (mulberry32), state lives in s.rng ----
  function rand(s) {
    var t = (s.rng = (s.rng + 0x6D2B79F5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function seedOf(x) {
    if (typeof x === 'number') return x >>> 0;
    var h = 2166136261 >>> 0, str = String(x);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }

  function clone(s) { return JSON.parse(JSON.stringify(s)); }
  function deg(a) { return a * Math.PI / 180; }

  // ---- geometry ----
  function shootDir(s, sh) {
    // unit vector of the segment this shoot is growing now
    if (sh.up || sh.side === 0) return [0, 1];
    var seg = sh.n.length, a;
    if (seg >= C.SHOOT_ANG.length) return [0, 1];
    a = deg(C.SHOOT_ANG[seg]);
    return [sh.side * Math.sin(a), Math.cos(a)];
  }
  function lastPoint(s, sh) {
    if (sh.n.length) { var nd = s.nodes[sh.n[sh.n.length - 1]]; return [nd.x, nd.y]; }
    return [sh.ox, sh.oy];
  }
  function tipPos(s, sh) {
    var p = lastPoint(s, sh), d = shootDir(s, sh);
    return [p[0] + d[0] * sh.acc, p[1] + d[1] * sh.acc + (sh.str || 0)];
  }
  function activeShoots(s) {
    var out = [];
    for (var i = 0; i < s.shoots.length; i++) if (s.shoots[i].st === 'tip') out.push(i);
    return out;
  }
  function rayX(r) { return C.RAY_X0 + r * (C.RAY_X1 - C.RAY_X0) / (C.RAYS - 1); }
  function rayE0(r) { var x = rayX(r); return 1 - (1 - C.RAY_EDGE) * Math.abs(x - 50) / 40; }

  function leafSpan(nd, j) {
    // j 0 = left leaf, 1 = right leaf
    return j === 0 ? [nd.x - C.LEAF_W + C.LEAF_IN, nd.x + C.LEAF_IN]
                   : [nd.x - C.LEAF_IN, nd.x + C.LEAF_W - C.LEAF_IN];
  }

  /* Light, traced top down: each ray keeps the heights of every leaf it
     crosses. Remaining energy below k leaves is e0 * 0.5^k, so overlapping
     leaves never count the same light twice. */
  function light(s) {
    var rays = [], r, i, j;
    for (r = 0; r < C.RAYS; r++) rays.push([]);
    var dx = (C.RAY_X1 - C.RAY_X0) / (C.RAYS - 1);
    for (i = 0; i < s.nodes.length; i++) {
      var nd = s.nodes[i];
      if (nd.dead) continue;
      for (j = 0; j < 2; j++) {
        if (!nd.lv[j]) continue;
        var sp = leafSpan(nd, j);
        var r0 = Math.max(0, Math.ceil((sp[0] - C.RAY_X0) / dx - 1e-9));
        var r1 = Math.min(C.RAYS - 1, Math.floor((sp[1] - C.RAY_X0) / dx + 1e-9));
        for (r = r0; r <= r1; r++) rays[r].push(nd.y);
      }
    }
    var captured = 0, e0 = [];
    for (r = 0; r < C.RAYS; r++) {
      rays[r].sort(function (a, b) { return b - a; });
      e0.push(rayE0(r));
      captured += e0[r] * (1 - Math.pow(1 - C.LEAF_TAKE, rays[r].length));
    }
    return { rays: rays, e0: e0, captured: captured };
  }
  // remaining energy of ray r at height h (leaves strictly above h)
  function rayAt(L, r, h) {
    var ys = L.rays[r], k = 0;
    while (k < ys.length && ys[k] > h + 1e-6) k++;
    return L.e0[r] * Math.pow(1 - C.LEAF_TAKE, k);
  }
  function siteLight(L, x, h) {
    var dx = (C.RAY_X1 - C.RAY_X0) / (C.RAYS - 1);
    var r0 = Math.max(0, Math.ceil((x - C.SITE_R - C.RAY_X0) / dx - 1e-9));
    var r1 = Math.min(C.RAYS - 1, Math.floor((x + C.SITE_R - C.RAY_X0) / dx + 1e-9));
    var got = 0, full = 0;
    for (var r = r0; r <= r1; r++) { got += rayAt(L, r, h); full += L.e0[r]; }
    return full > 0 ? got / full : 0;
  }

  function stressFactor(s) {
    if (s.shocked) return 0;
    if (s.stress <= C.STRESS_FREE) return 1;
    var f = 1 - (1 - C.STRESS_FLOOR) * (s.stress - C.STRESS_FREE) / (C.STRESS_SHOCK - C.STRESS_FREE);
    return Math.max(C.STRESS_FLOOR, f);
  }
  function addStress(s, v) {
    s.stress = Math.min(C.STRESS_MAX, s.stress + v);
    if (s.stress > C.STRESS_SHOCK && !s.shocked) {
      s.shocked = true; s.shocks++; s.vigour *= (1 - C.VIGOUR_LOSS);
    }
  }
  function settle(s) {
    var v = VARIETIES[s.variety];
    s.stress = Math.max(0, s.stress - v.recover);
    if (s.shocked && s.stress < C.STRESS_CLEAR) s.shocked = false;
  }

  function newNode(s, x, y, shootIx, parent) {
    s.nodes.push({ x: x, y: y, sh: shootIx, p: parent, lv: [1, 1], bd: [0, 0], t: s.step, dead: 0 });
    var ix = s.nodes.length - 1;
    s.shoots[shootIx].n.push(ix);
    return ix;
  }

  function newPlant(variety, orderKey, seed) {
    var v = VARIETIES[variety], o = ORDERS[orderKey];
    if (!v || !o) throw new Error('unknown variety or order');
    var s = {
      v: SCHEMA, variety: variety, order: orderKey, seed: seedOf(seed), rng: seedOf(seed),
      step: 0, budget: o.budget, nodes: [], shoots: [],
      stress: 0, vigour: 1, shocked: false, shocks: 0, ties: C.TIES,
      log: [], lastE: 0
    };
    s.shoots.push({ b: -1, side: 0, n: [], st: 'tip', acc: 0, ox: 50, oy: 0, up: true, lw: -999, tie: 0 });
    var prev = -1;
    for (var k = 1; k <= C.START_NODES; k++) {
      var x = 50 + (rand(s) - 0.5) * C.WOBBLE;
      prev = newNode(s, x, k * v.spacing, 0, prev);
    }
    s.shoots[0].acc = v.spacing * C.START_ACC;
    // The specimen opens with one small side shoot, so its first touch is a pluck
    if (o.startShoot) { var w = wake(s, 1, 1); s.shoots[w].acc = C.SPROUT + 1.5; }
    s.lastE = Math.min(light(s).captured * C.LIGHT_GAIN, C.ROOT_CAP);
    return s;
  }

  // the subtree of a shoot: itself and every shoot that sprang from it
  function subtree(s, ix) {
    var out = [ix], seen = {}; seen[ix] = 1;
    for (var q = 0; q < out.length; q++) {
      var own = {}, sh = s.shoots[out[q]];
      for (var a = 0; a < sh.n.length; a++) own[sh.n[a]] = 1;
      for (var k = 0; k < s.shoots.length; k++) {
        if (seen[k]) continue;
        var b = s.shoots[k].b;
        if (b >= 0 && own[b]) { seen[k] = 1; out.push(k); }
      }
    }
    return out;
  }
  function tooClose(s, x, y, skip) {
    var act = activeShoots(s);
    for (var i = 0; i < act.length; i++) {
      if (skip && skip[act[i]]) continue;
      var p = tipPos(s, s.shoots[act[i]]);
      var dx = p[0] - x, dy = p[1] - y;
      if (dx * dx + dy * dy < C.BIRTH_GAP * C.BIRTH_GAP - 1e-9) return true;
    }
    return false;
  }
  function budPos(s, nodeIx, j) {
    var nd = s.nodes[nodeIx], side = j === 0 ? -1 : 1;
    return [nd.x + side * C.BUD_OFF, nd.y];
  }
  // where a woken bud's tip is born
  function bornPos(s, nodeIx, j) {
    var bp = budPos(s, nodeIx, j), side = j === 0 ? -1 : 1, a = deg(C.SHOOT_ANG[0]);
    return [bp[0] + side * Math.sin(a) * C.SPROUT, bp[1] + Math.cos(a) * C.SPROUT];
  }
  function wake(s, nodeIx, j) {
    var nd = s.nodes[nodeIx], bp = budPos(s, nodeIx, j);
    nd.bd[j] = 1;
    s.shoots.push({ b: nodeIx, bj: j, side: j === 0 ? -1 : 1, n: [], st: 'tip', acc: C.SPROUT,
                    ox: bp[0], oy: bp[1], up: false, lw: s.step, tie: 0, born: s.step });
    return s.shoots.length - 1;
  }

  // ---- the three tools ----
  // which node a cut wakes: the newest node of that branch with a dormant bud
  function cutNode(s, ix) {
    var sh = s.shoots[ix];
    for (var a = sh.n.length - 1; a >= 0; a--) {
      var nd = s.nodes[sh.n[a]];
      if (!nd.dead && (nd.bd[0] === 0 || nd.bd[1] === 0)) return sh.n[a];
    }
    return -1;
  }
  function canCut(s, ix) { var sh = s.shoots[ix]; return !!sh && sh.st === 'tip'; }
  function doCut(s, ix) {
    var sh = s.shoots[ix];
    var p = tipPos(s, sh);
    sh.st = 'cut'; sh.cutAt = [p[0], p[1]]; sh.acc = 0;
    var ni = cutNode(s, ix), woke = [];
    if (ni >= 0) {
      var nd = s.nodes[ni], born = [];
      for (var j = 0; j < 2; j++) {
        if (nd.bd[j] !== 0) continue;
        if (activeShoots(s).length + born.length >= C.MAX_TIPS) break;
        var bp = bornPos(s, ni, j);
        if (tooClose(s, bp[0], bp[1])) continue;
        born.push(j);
      }
      for (var b = 0; b < born.length; b++) woke.push(wake(s, ni, born[b]));
    }
    addStress(s, C.STRESS_CUT);
    return woke;
  }

  function leanOf(s, ix) {
    var sh = s.shoots[ix], t = tipPos(s, sh);
    var dx = t[0] - sh.ox, dy = t[1] - sh.oy;
    if (dx * dx + dy * dy < 1e-9) return 0;
    return Math.atan2(dx, dy) * 180 / Math.PI; // 0 upright, + leans right
  }
  function rotatePt(px, py, ox, oy, a) {
    // rotate by a degrees clockwise (positive a leans right)
    var c = Math.cos(deg(a)), sn = Math.sin(deg(a)), x = px - ox, y = py - oy;
    return [ox + x * c + y * sn, oy - x * sn + y * c];
  }
  function tieFits(s, ix, delta) {
    var sh = s.shoots[ix], ox = sh.ox, oy = sh.oy, list = subtree(s, ix);
    for (var q = 0; q < list.length; q++) {
      var k = s.shoots[list[q]];
      if (k.st === 'gone') continue;
      var pts = list[q] === ix ? [] : [[k.ox, k.oy]];   // the pivot itself never moves
      for (var a = 0; a < k.n.length; a++) { var nd = s.nodes[k.n[a]]; pts.push([nd.x, nd.y]); }
      pts.push(tipPos(s, k));
      for (var m = 0; m < pts.length; m++) {
        var r = rotatePt(pts[m][0], pts[m][1], ox, oy, delta);
        if (r[0] < 2 || r[0] > C.W - 2 || r[1] < 0.5) return false;
      }
    }
    return true;
  }
  // the angle a tie toward `want` would really reach (walls and the pot stop it)
  function tieAngle(s, ix, want) {
    want = Math.max(-C.TIE_MAX, Math.min(C.TIE_MAX, want));
    var cur = leanOf(s, ix), lo = 0, hi = 1;
    if (tieFits(s, ix, want - cur)) return want;
    for (var it = 0; it < 24; it++) {
      var mid = (lo + hi) / 2;
      if (tieFits(s, ix, (want - cur) * mid)) lo = mid; else hi = mid;
    }
    return cur + (want - cur) * lo;
  }
  function canTie(s, ix) {
    var sh = s.shoots[ix];
    return !!sh && sh.st !== 'gone' && s.ties > 0 && (sh.n.length >= 1);
  }
  function doTie(s, ix, want) {
    var sh = s.shoots[ix], target = tieAngle(s, ix, want);
    var delta = target - leanOf(s, ix), ox = sh.ox, oy = sh.oy;
    var list = subtree(s, ix), r;
    for (var q = 0; q < list.length; q++) {
      var k = s.shoots[list[q]];
      if (list[q] !== ix) { r = rotatePt(k.ox, k.oy, ox, oy, delta); k.ox = r[0]; k.oy = r[1]; }
      for (var a = 0; a < k.n.length; a++) {
        var nd = s.nodes[k.n[a]];
        r = rotatePt(nd.x, nd.y, ox, oy, delta); nd.x = r[0]; nd.y = r[1];
      }
      if (k.st === 'cut' && k.cutAt) { r = rotatePt(k.cutAt[0], k.cutAt[1], ox, oy, delta); k.cutAt = r; }
      k.up = true;
    }
    sh.tie = target;
    s.ties--;
    addStress(s, C.STRESS_TIE);
    return target;
  }

  function canPluckLeaf(s, ni, j) { var nd = s.nodes[ni]; return !!nd && !nd.dead && nd.lv[j] === 1; }
  function doPluckLeaf(s, ni, j) { s.nodes[ni].lv[j] = 0; addStress(s, C.STRESS_LEAF); }
  function canPluckShoot(s, ix) { var sh = s.shoots[ix]; return !!sh && ix !== 0 && sh.st !== 'gone'; }
  function doPluckShoot(s, ix) {
    var list = subtree(s, ix);
    for (var q = 0; q < list.length; q++) {
      var k = s.shoots[list[q]]; k.st = 'gone';
      for (var a = 0; a < k.n.length; a++) s.nodes[k.n[a]].dead = 1;
    }
    var sh = s.shoots[ix];
    if (sh.b >= 0) s.nodes[sh.b].bd[sh.bj] = 2;
    addStress(s, C.STRESS_SHOOT);
  }

  /* One action, the form saves and replays use:
       {t:'cut', sh}  {t:'tie', sh, a}  {t:'leaf', n, j}  {t:'shoot', sh}  */
  function valid(s, act) {
    if (!act) return false;
    if (act.t === 'cut') return canCut(s, act.sh);
    if (act.t === 'tie') return canTie(s, act.sh);
    if (act.t === 'leaf') return canPluckLeaf(s, act.n, act.j);
    if (act.t === 'shoot') return canPluckShoot(s, act.sh);
    return false;
  }
  function apply(s, act, noLog) {
    if (!valid(s, act)) return false;
    if (act.t === 'cut') doCut(s, act.sh);
    else if (act.t === 'tie') doTie(s, act.sh, act.a);
    else if (act.t === 'leaf') doPluckLeaf(s, act.n, act.j);
    else if (act.t === 'shoot') doPluckShoot(s, act.sh);
    if (!noLog) {
      var rec = { s: s.step, t: act.t };
      for (var k in act) if (k !== 't') rec[k] = act[k];
      s.log.push(rec);
    }
    return true;
  }

  function dominance(s, Hmax, h) {
    var v = VARIETIES[s.variety];
    return Math.exp(-v.D * (Hmax - h) / 10);
  }
  function tallestTip(s) {
    var act = activeShoots(s), H = -Infinity;
    for (var i = 0; i < act.length; i++) H = Math.max(H, tipPos(s, s.shoots[act[i]])[1]);
    return H;
  }
  function tallestPoint(s) {
    var H = 0, i;
    for (i = 0; i < s.nodes.length; i++) if (!s.nodes[i].dead) H = Math.max(H, s.nodes[i].y);
    for (i = 0; i < s.shoots.length; i++) {
      var sh = s.shoots[i];
      if (sh.st === 'tip') H = Math.max(H, tipPos(s, sh)[1]);
      else if (sh.st === 'cut' && sh.cutAt) H = Math.max(H, sh.cutAt[1]);
    }
    return H;
  }

  // buds that release could wake now, per shoot, lowest first
  function wakeable(s, L, ix) {
    var sh = s.shoots[ix], best = null, Hmax = tallestTip(s);
    if (activeShoots(s).length >= C.MAX_TIPS) return null;
    for (var a = 0; a < sh.n.length; a++) {
      var ni = sh.n[a], nd = s.nodes[ni];
      if (nd.dead) continue;
      for (var j = 0; j < 2; j++) {
        if (nd.bd[j] !== 0) continue;
        var bp = budPos(s, ni, j);
        if (dominance(s, Hmax, bp[1]) < C.WAKE_DOM) continue;
        if (siteLight(L, bp[0], bp[1]) < C.WAKE_SITE) continue;
        var born = bornPos(s, ni, j);
        if (tooClose(s, born[0], born[1])) continue;
        if (apexAbove(s, ix, bp[0], bp[1])) continue;
        if (!best || bp[1] < best.y - 1e-9) best = { n: ni, j: j, y: bp[1] };
      }
    }
    return best;
  }
  // apical dominance near the apex: the branch's own growing tip, just above the bud
  function apexAbove(s, ix, x, y) {
    var sh = s.shoots[ix];
    if (sh.st !== 'tip') return false;
    var p = tipPos(s, sh), dy = p[1] - y;
    return dy > 0 && dy <= C.APEX_REACH && Math.abs(p[0] - x) <= C.APEX_BAND;
  }

  function growthShares(s, L) {
    var act = activeShoots(s), Hmax = tallestTip(s), out = [], sum = 0;
    for (var i = 0; i < act.length; i++) {
      var p = tipPos(s, s.shoots[act[i]]);
      var w = dominance(s, Hmax, p[1]) * (C.SHARE_BASE + siteLight(L, p[0], p[1]));
      out.push({ ix: act[i], v: w }); sum += w;
    }
    for (i = 0; i < out.length; i++) out[i].share = sum > 0 ? out[i].v / sum : 0;
    return out;
  }

  /* One step of growth. Returns false when the daylight has run out. */
  function step(s) {
    if (s.step >= s.budget) return false;
    var v = VARIETIES[s.variety];
    var L = light(s);
    var E = Math.min(L.captured * C.LIGHT_GAIN, C.ROOT_CAP);
    s.lastE = E;
    var f = stressFactor(s) * s.vigour;
    var shares = growthShares(s, L), i;
    for (i = 0; i < shares.length; i++) {
      var sh = s.shoots[shares[i].ix];
      sh.acc += E * shares[i].share * f * C.GROWTH_K;
      while (sh.acc >= v.spacing && s.nodes.length < C.MAX_NODES) {
        var lp = lastPoint(s, sh), d = shootDir(s, sh);
        var wob = (d[0] === 0) ? (rand(s) - 0.5) * C.WOBBLE : 0;
        var x = Math.max(1, Math.min(C.W - 1, lp[0] + d[0] * v.spacing + wob));
        var parent = sh.n.length ? sh.n[sh.n.length - 1] : sh.b;
        newNode(s, x, lp[1] + d[1] * v.spacing, shares[i].ix, parent);
        sh.acc -= v.spacing;
      }
      if (s.nodes.length >= C.MAX_NODES) sh.acc = Math.min(sh.acc, v.spacing * 0.95);
    }
    // release: at most one bud per branch every WAKE_GAP steps, lowest first
    var L2 = light(s), n0 = s.shoots.length;
    for (i = 0; i < n0; i++) {
      var b = s.shoots[i];
      if (b.st === 'gone') continue;
      if (s.step - b.lw < C.WAKE_GAP) continue;
      var w = wakeable(s, L2, i);
      if (w) { wake(s, w.n, w.j); b.lw = s.step; }
    }
    settle(s);
    s.step++;
    return true;
  }

  /* Bloom: stretch then flowering, on the state given (pass a copy to
     forecast). Growth has ended; leaves do not move. */
  function bloom(s) {
    var v = VARIETIES[s.variety], o = ORDERS[s.order], i, k;
    var L = light(s), act = activeShoots(s);
    var grown = {};
    for (i = 0; i < act.length; i++) {
      s.shoots[act[i]].str = s.shoots[act[i]].str || 0;
      var g = tipPos(s, s.shoots[act[i]]); grown[act[i]] = siteLight(L, g[0], g[1]);
    }
    for (k = 0; k < C.STRETCH_STEPS; k++) {
      for (i = 0; i < act.length; i++) {
        var sh = s.shoots[act[i]], p = tipPos(s, sh);
        var r = C.STRETCH_K * v.stretch * (0.5 + 0.5 * siteLight(L, p[0], p[1])) / C.STRETCH_STEPS;
        sh.str += r;
      }
      settle(s);
    }
    var Esum = 0;
    for (k = 0; k < C.FLOWER_STEPS; k++) {
      Esum += Math.min(L.captured * C.LIGHT_GAIN, C.ROOT_CAP) * stressFactor(s) * s.vigour;
      settle(s);
    }
    var Eavg = Esum / C.FLOWER_STEPS, total = Eavg * C.BLOOM_K;
    var sites = [], wsum = 0;
    for (i = 0; i < act.length; i++) {
      var t = tipPos(s, s.shoots[act[i]]), sl = C.BLOOM_LIGHT_GROWN ? grown[act[i]] : siteLight(L, t[0], t[1]);
      var wt = Math.pow(sl, C.BLOOM_EXP);
      sites.push({ sh: act[i], x: t[0], y: t[1], site: sl, raw: wt }); wsum += wt;
    }
    var tallest = tallestPoint(s);
    for (i = 0; i < sites.length; i++) {
      var st = sites[i];
      st.weight = wsum > 0 ? total * st.raw / wsum : 0;
      st.grade = st.site >= C.GRADE_A ? 'A' : (st.site >= C.GRADE_B ? 'B' : 'C');
      st.burn = st.y > C.BURN;
      if (st.burn) { st.grade = 'C'; st.weight *= 0.5; }
      delete st.raw;
    }
    var res = { order: s.order, blooms: sites, tallest: tallest, energy: Eavg, total: total };
    judge(res, o);
    return res;
  }

  function judge(res, o) {
    var b = res.blooms, i, j;
    if (o.key === 'windowsill') {
      var nA = 0, small = 0;
      for (i = 0; i < b.length; i++) if (b[i].grade === 'A') { if (b[i].weight >= o.minW) nA++; else small++; }
      res.nA = nA; res.small = small;
      res.win = nA >= o.needA && res.tallest < o.maxH;
      res.line = 'Bright blooms ' + (nA >= o.needA ? nA + ' (' + o.needA + ' asked)' : nA + ' of ' + o.needA + (small ? ' (' + small + ' still small)' : '')) +
                 '. Tallest ' + Math.round(res.tallest) + ' of ' + o.maxH + '.';
      res.score = Math.min(1, nA / o.needA) * (res.tallest < o.maxH ? 1 : 0.5);
    } else if (o.key === 'specimen') {
      var mx = 0; for (i = 0; i < b.length; i++) mx = Math.max(mx, b[i].weight);
      res.big = mx;
      res.win = mx >= o.minW;
      res.line = 'Biggest bloom ' + Math.round(mx) + ' of ' + o.minW + '.';
      res.score = Math.min(1, mx / o.minW);
    } else {
      var best = 0, ok = [], small2 = 0;
      for (i = 0; i < b.length; i++) if (b[i].weight >= o.minW) ok.push(b[i].y); else small2++;
      ok.sort(function (a, c) { return a - c; });
      for (i = 0; i < ok.length; i++) {
        for (j = i; j < ok.length && ok[j] - ok[i] <= o.band + 1e-9; j++) {}
        best = Math.max(best, j - i);
      }
      res.level = best;
      res.win = best >= o.needN;
      res.line = 'Blooms level ' + (best >= o.needN ? best + ' (' + o.needN + ' asked)' : best + ' of ' + o.needN + (small2 ? ' (' + small2 + ' still small)' : '')) + '.';
      res.score = Math.min(1, best / o.needN);
    }
    return res;
  }
  function forecast(s) { return bloom(clone(s)); }

  /* Rebuild a plant from a save: same variety, order, seed and actions in
     order at their steps. Actions with an older or same step apply before
     that step grows, the way a Resume commits them. */
  function replay(save, upTo) {
    var s = newPlant(save.variety, save.order, save.seed);
    var acts = save.log || [], a = 0, end = upTo == null ? save.step : upTo;
    while (true) {
      while (a < acts.length && acts[a].s <= s.step) { var x = {}; for (var k in acts[a]) if (k !== 's') x[k] = acts[a][k]; apply(s, x); a++; }
      if (s.step >= end) break;
      if (!step(s)) break;
    }
    return s;
  }
  function toSave(s) {
    return { v: SCHEMA, variety: s.variety, order: s.order, seed: s.seed, step: s.step, log: s.log.slice() };
  }
  function digest(s) {
    // a short text that changes if anything about the plant does
    var parts = [s.step, s.stress.toFixed(6), s.vigour.toFixed(6), s.rng];
    for (var i = 0; i < s.nodes.length; i++) {
      var n = s.nodes[i]; parts.push(n.x.toFixed(4) + ',' + n.y.toFixed(4) + ',' + n.lv.join('') + n.bd.join('') + n.dead);
    }
    for (i = 0; i < s.shoots.length; i++) parts.push(s.shoots[i].st + s.shoots[i].acc.toFixed(5));
    return parts.join('|');
  }

  return {
    SCHEMA: SCHEMA, C: C, VARIETIES: VARIETIES, VARIETY_ORDER: VARIETY_ORDER, ORDERS: ORDERS, ORDER_ORDER: ORDER_ORDER,
    newPlant: newPlant, step: step, apply: apply, valid: valid, bloom: bloom, forecast: forecast, judge: judge,
    clone: clone, replay: replay, toSave: toSave, digest: digest,
    light: light, siteLight: siteLight, rayX: rayX, rayE0: rayE0, rayAt: rayAt, leafSpan: leafSpan,
    tipPos: tipPos, lastPoint: lastPoint, shootDir: shootDir, activeShoots: activeShoots, subtree: subtree,
    leanOf: leanOf, tieAngle: tieAngle, cutNode: cutNode, bornPos: bornPos, budPos: budPos,
    stressFactor: stressFactor, tallestTip: tallestTip, tallestPoint: tallestPoint, dominance: dominance,
    growthShares: growthShares, rotatePt: rotatePt, apexAbove: apexAbove, wakeable: wakeable
  };
});
