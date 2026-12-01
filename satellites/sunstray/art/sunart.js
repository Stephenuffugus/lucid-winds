/* ===== src/head.js ===== */
/* SUNSTRAY art kit (art/sunart.js is built from art/src/*.js by art/tools/build.js; both are committed).
   One global: SunArt. Needs the engine loaded first (SunEngine, or the engine's own global SUNSTRAY).
   Everything is drawn by code on Canvas 2D, deterministic from its inputs: no images, no web fonts, no requests. */
(function (W) { 'use strict'; var SA = W.SunArt || (W.SunArt = {}); SA._ = SA._ || {}; SA.version = 'art-1'; })(window);

/* ===== src/paper.js ===== */
/* SUNSTRAY art kit: the paper toolkit (copied from look A's paper.js, 30 Nov 2026, then grown). Seeded random, value noise, paper and gouache textures,
   scissor-cut and torn outlines, fringes, layer shadows, paper labels. Everything deterministic (no Math.random). */
(function (W) {
  'use strict';
  var SA = W.SunArt || (W.SunArt = {}), _ = SA._ || (SA._ = {}), STAT = _.stat || (_.stat = { tiles: 0, tileMs: 0 });
  var PAL = {
    ground: '#f2e5c9', ground2: '#eadab8', cream: '#f7eedb', marigold: '#e3a43a', terracotta: '#c0643f',
    sage: '#97aa80', sageDk: '#7a8f66', sky: '#a4bfcf', skyDk: '#86a3b6', plum: '#4b2f36', plumInk: '#2e1f27',
    sun: '#f7e39a', white: '#fdfaf2'
  };
  function hashStr(s) { var h = 2166136261 >>> 0; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  function rng(seed) { var a = (typeof seed === 'number' ? seed : hashStr(seed)) >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // ---- value noise (optionally periodic) ----
  function Noise(seed) {
    var r = rng('noise/' + seed), p = new Uint16Array(512), v = new Float32Array(256), i;
    for (i = 0; i < 256; i++) { p[i] = i; v[i] = r(); }
    for (i = 255; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; }
    for (i = 0; i < 256; i++) p[i + 256] = p[i];
    function n2(x, y, P) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, x1 = xi + 1, y1 = yi + 1;
      if (P) { xi = ((xi % P) + P) % P; yi = ((yi % P) + P) % P; x1 = ((x1 % P) + P) % P; y1 = ((y1 % P) + P) % P; }
      xi &= 255; yi &= 255; x1 &= 255; y1 &= 255;
      var a = v[p[p[xi] + yi]], b = v[p[p[x1] + yi]], c = v[p[p[xi] + y1]], d = v[p[p[x1] + y1]];
      var u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
      return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
    }
    function fbm(x, y, o, P) { var s = 0, amp = .5, f = 1, n = 0; o = o || 3; for (var k = 0; k < o; k++) { s += amp * n2(x * f, y * f, P ? P * f : 0); n += amp; amp *= .5; f *= 2; } return s / n; }
    return { n: n2, fbm: fbm };
  }
  // ---- colour ----
  function hex2rgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function rgb2hex(c) { return '#' + c.map(function (x) { x = Math.max(0, Math.min(255, Math.round(x))); return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
  function mix(a, b, t) { var A = hex2rgb(a), B = hex2rgb(b); return rgb2hex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); }
  function lum(h) { var c = hex2rgb(h); return (.299 * c[0] + .587 * c[1] + .114 * c[2]) / 255; }
  function shade(h, t) { return t >= 0 ? mix(h, '#fff8ea', t) : mix(h, '#3a2630', -t); }   // light toward warm cream, dark toward plum
  // ---- textures: one tile per paper colour, each paper its own grain ----
  var TEX = {}, PATS = {}, TS = 192;
  function makeCanvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  /* Textures: a grain field is grown ONCE per paper kind and variant on neutral grey (mottling, grain, laid lines, pale and
     dark fibres, as look A grew them per colour); a colour's tile is that grain added to its colour, about 1 ms instead of
     30 to 100 ms. Light and dark papers use separate grains (dark papers show paler fibres). */
  var GRAIN = {};
  function grainOf(kind, v, dark) {
    var key = (kind || 'paper') + v + (dark ? 'd' : ''); if (GRAIN[key]) return GRAIN[key]; var tt0 = performance.now(); STAT.tiles++;
    var c = makeCanvas(TS, TS), g = c.getContext('2d'), r = rng('grain/' + key), N = Noise('grain/' + key), mid = 128;
    g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, TS, TS);
    var id = g.getImageData(0, 0, TS, TS), d = id.data, paint = kind === 'paint', gnd = kind === 'ground';
    var mott = paint ? .05 : gnd ? .018 : .03 + r() * .03, grain = paint ? .03 : .035 + r() * .03, laid = !paint && r() < .45, laidGap = 5 + Math.floor(r() * 4), dir = r() * Math.PI;
    for (var y = 0; y < TS; y++) for (var x = 0; x < TS; x++) {
      var i = (y * TS + x) * 4, m = N.fbm(x / 24, y / 24, 3, 8) - .5, gr = r() - .5, o = m * mott * 2 + gr * grain;
      if (laid && y % laidGap === 0) o -= dark ? .004 : .01;
      if (paint) { var u = x * Math.cos(dir) + y * Math.sin(dir); o += (N.n(u / 1.6, (x * Math.sin(dir) - y * Math.cos(dir)) / 40, 0) - .5) * .09; }
      var f = dark ? 255 * o * 1.6 : 255 * o; d[i] += f; d[i + 1] += f; d[i + 2] += f * .9;
    }
    g.putImageData(id, 0, 0);
    var nf = paint ? 25 : gnd ? 40 : 70 + Math.floor(r() * 110), fa = gnd ? .5 : 1;
    for (var k = 0; k < nf; k++) {
      var x0 = r() * TS, y0 = r() * TS, a = r() * Math.PI * 2, len = 4 + r() * 14, bend = (r() - .5) * 6, light = r() < .6;
      g.strokeStyle = light ? 'rgba(255,252,240,' + fa * (dark ? .16 : .22) * (.4 + r() * .6) + ')' : 'rgba(70,40,40,' + (.05 + r() * .07) + ')';
      g.lineWidth = .4 + r() * .7;
      for (var ox = -TS; ox <= TS; ox += TS) for (var oy = -TS; oy <= TS; oy += TS) {
        g.beginPath(); g.moveTo(x0 + ox, y0 + oy);
        g.quadraticCurveTo(x0 + ox + Math.cos(a) * len / 2 - Math.sin(a) * bend, y0 + oy + Math.sin(a) * len / 2 + Math.cos(a) * bend, x0 + ox + Math.cos(a) * len, y0 + oy + Math.sin(a) * len); g.stroke();
      }
    }
    var src = g.getImageData(0, 0, TS, TS).data, off = new Int16Array(TS * TS * 3);
    for (var j = 0, n = TS * TS; j < n; j++) { off[j * 3] = src[j * 4] - mid; off[j * 3 + 1] = src[j * 4 + 1] - mid; off[j * 3 + 2] = src[j * 4 + 2] - mid; }
    GRAIN[key] = off; STAT.tileMs += performance.now() - tt0; return off;
  }
  var TD = {};
  function texData(hex, kind) {
    var key = hex + '|' + (kind || 'paper'); if (TD[key]) return TD[key];
    var c = hex2rgb(hex), dark = lum(hex) < .35, off = grainOf(kind || 'paper', hashStr(key) % 3, dark), d = new Uint8ClampedArray(TS * TS * 4);
    for (var j = 0, n = TS * TS; j < n; j++) { d[j * 4] = c[0] + off[j * 3]; d[j * 4 + 1] = c[1] + off[j * 3 + 1]; d[j * 4 + 2] = c[2] + off[j * 3 + 2]; d[j * 4 + 3] = 255; }
    TD[key] = d; return d;
  }
  function paperTile(hex, kind) {
    var key = hex + '|' + (kind || 'paper'); if (TEX[key]) return TEX[key];
    var c = makeCanvas(TS, TS), g = c.getContext('2d'), id = g.createImageData(TS, TS); id.data.set(texData(hex, kind)); g.putImageData(id, 0, 0);
    TEX[key] = c; return c;
  }
  _.grainOf = grainOf;
  function paperFill(ctx, hex, kind, seed) {
    var key = hex + '|' + (kind || 'paper'), pat = PATS[key] || (PATS[key] = ctx.createPattern(paperTile(hex, kind), 'repeat'));   // one pattern per paper, reused (creating patterns was the slow part)
    if (pat.setTransform) { if (seed !== undefined) { var r = rng('pt/' + seed); pat.setTransform(new DOMMatrix().translate(r() * TS, r() * TS).rotate(r() * 360)); } else pat.setTransform(new DOMMatrix()); }
    return pat;
  }
  // ---- geometry ----
  function ellipse(cx, cy, rx, ry, rot, n) { n = n || 28; rot = rot || 0; var o = [], c = Math.cos(rot), s = Math.sin(rot); for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; o.push([cx + x * c - y * s, cy + x * s + y * c]); } return o; }
  function spline(ctrl, per, open) {   // Catmull-Rom through ctrl; closed unless open
    per = per || 6; var o = [], n = ctrl.length, segs = open ? n - 1 : n;
    for (var i = 0; i < segs; i++) {
      var p0 = ctrl[open ? Math.max(0, i - 1) : (i - 1 + n) % n], p1 = ctrl[i], p2 = ctrl[open ? Math.min(n - 1, i + 1) : (i + 1) % n], p3 = ctrl[open ? Math.min(n - 1, i + 2) : (i + 2) % n];
      for (var k = 0; k < per; k++) { var t = k / per, t2 = t * t, t3 = t2 * t;
        o.push([.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                .5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
    }
    if (open) o.push(ctrl[n - 1].slice());
    return o;
  }
  function arcLen(pl) { var L = [0]; for (var i = 1; i < pl.length; i++) L.push(L[i - 1] + Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1])); return L; }
  // a tube around an open polyline: widths w(t) for t in 0..1, round caps
  function tube(pl, wf, capEnd) {
    var L = arcLen(pl), T = L[L.length - 1] || 1, left = [], right = [];
    for (var i = 0; i < pl.length; i++) {
      var a = pl[Math.max(0, i - 1)], b = pl[Math.min(pl.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = wf(L[i] / T);
      left.push([pl[i][0] + nx * w, pl[i][1] + ny * w]); right.push([pl[i][0] - nx * w, pl[i][1] - ny * w]);
    }
    var cap = function (c, from, w, n) { var o = [], a0 = Math.atan2(from[1] - c[1], from[0] - c[0]); for (var k = 1; k < n; k++) { var a = a0 - Math.PI * k / n; o.push([c[0] + Math.cos(a) * w, c[1] + Math.sin(a) * w]); } return o; };
    var e = pl.length - 1, rr = right.slice();
    return left.concat(cap(pl[e], left[e], wf(1), 7)).concat(rr.slice().reverse()).concat(cap(pl[0], rr[0], wf(0), 7));
  }
  function area(p) { var a = 0; for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; }
  function resample(p, step, r) {
    var o = [], n = p.length, acc = 0, next = step * (.7 + r() * .6);
    for (var i = 0; i < n; i++) {
      var a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = 0;
      while (acc + l * (1 - t) >= next) { var need = next - acc; t += need / l; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, i + t]); acc = 0; next = step * (.7 + r() * .6); }
      acc += l * (1 - t);
    }
    return o.length > 2 ? o : p.map(function (q, i) { return [q[0], q[1], i]; });
  }
  /* Scissor cut: the outline becomes short straight snips that wander a little off the drawn line. px units. */
  function cut(p, seed, opt) {
    opt = opt || {}; var r = rng('cut/' + seed), N = Noise('cut/' + seed), step = opt.step || 6, amp = opt.amp === undefined ? .7 : opt.amp, wander = opt.wander === undefined ? 1.4 : opt.wander;
    var q = resample(p, step, r), sg = area(p) > 0 ? 1 : -1, n = q.length, o = [];
    for (var i = 0; i < n; i++) {
      var a = q[(i - 1 + n) % n], b = q[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sg, ny = -dx / l * sg;
      var off = (N.n(i * .21, 3.7) - .5) * 2 * wander + (r() - .5) * 2 * amp;
      o.push([q[i][0] + nx * off, q[i][1] + ny * off]);
    }
    return o;
  }
  /* Torn edge: many small jags plus a slow wander; returns points. */
  function torn(p, seed, opt) {
    opt = opt || {}; var r = rng('torn/' + seed), N = Noise('torn/' + seed), step = opt.step || 2.2, amp = opt.amp || 1.4, wander = opt.wander || 3, grow = opt.grow || 0;
    var q = resample(p, step, r), sg = area(p) > 0 ? 1 : -1, n = q.length, o = [];
    for (var i = 0; i < n; i++) {
      var a = q[(i - 1 + n) % n], b = q[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sg, ny = -dx / l * sg;
      var off = grow + (N.fbm(i * .09, 1.3, 3) - .5) * 2 * wander + (r() - .5) * 2 * amp * (r() < .2 ? 2 : 1);
      o.push([q[i][0] + nx * off, q[i][1] + ny * off]);
    }
    return o;
  }
  /* Fur fringe: small cut tufts along the outline, outward, combed toward 'comb' (a unit vector) where mask(i/n) > 0. */
  function fringe(p, seed, len, mask, comb) {
    if (!len) return p; var r = rng('fr/' + seed), sg = area(p) > 0 ? 1 : -1, n = p.length, o = [], every = 1;
    comb = comb || [0, 0];
    for (var i = 0; i < n; i++) {
      var a = p[i], b = p[(i + 1) % n]; o.push(a);
      var m = mask ? mask(i / n, a) : 1; if (m <= 0) continue;
      if (r() < .25) continue;
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l * sg, ny = -dx / l * sg;
      if (r() < .35) continue;
      var L = len * m * (.35 + r() * .75), t = .3 + r() * .4;
      o.push([a[0] + dx * t + nx * L * .8 + comb[0] * L * .6 - dx / l * L * .55, a[1] + dy * t + ny * L * .8 + comb[1] * L * .6 - dy / l * L * .55]);
      i += every - 1;
    }
    return o;
  }
  function tracePath(ctx, p) { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); }
  function shadowOn(ctx, s, alpha) { ctx.shadowColor = 'rgba(64,38,44,' + (alpha === undefined ? .3 : alpha) + ')'; ctx.shadowBlur = 2.2 * s; ctx.shadowOffsetX = .7 * s; ctx.shadowOffsetY = 1.2 * s; }
  function shadowOff(ctx) { ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }
  /* one paper piece: outline points (px), colour, shadow size s (px scale) */
  function piece(ctx, pts, hex, s, seed, opt) {
    opt = opt || {}; ctx.save(); tracePath(ctx, pts);
    if (s > 0) shadowOn(ctx, s, opt.shadowAlpha);
    ctx.fillStyle = opt.flat ? hex : paperFill(ctx, hex, opt.kind, seed); ctx.fill(); ctx.restore();
  }
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function rectPts(x, y, w, h, n) { n = n || 4; var o = [], i; for (i = 0; i < n; i++) o.push([x + w * i / n, y]); for (i = 0; i < n; i++) o.push([x + w, y + h * i / n]); for (i = 0; i < n; i++) o.push([x + w - w * i / n, y + h]); for (i = 0; i < n; i++) o.push([x, y + h - h * i / n]); return o; }
  function rot(p, cx, cy, a) { var c = Math.cos(a), s = Math.sin(a); return p.map(function (q) { var x = q[0] - cx, y = q[1] - cy; return [cx + x * c - y * s, cy + x * s + y * c]; }); }
  var SERIF = '"DejaVu Serif", "Liberation Serif", Georgia, "Times New Roman", serif';
  /* a small paper label with lettering on it */
  function label(ctx, text, x, y, opt) {
    opt = opt || {}; var size = opt.size || 14, pad = opt.pad || size * .55, col = opt.paper || PAL.cream, ink = opt.ink || PAL.plum;
    ctx.save(); ctx.font = (opt.weight || '') + ' ' + size + 'px ' + SERIF; var w = ctx.measureText(text).width + pad * 2, h = size * 1.55;
    var x0 = opt.align === 'center' ? x - w / 2 : opt.align === 'right' ? x - w : x, ang = opt.angle || 0;
    var pts = rot(cut(rectPts(x0, y, w, h, 3), 'lbl/' + text + x + y, { step: 7, amp: .35, wander: .6 }), x0 + w / 2, y + h / 2, ang);
    if (!opt.noPaper) piece(ctx, pts, col, opt.shadow || 1.2, 'lbl' + text);
    ctx.translate(x0 + w / 2, y + h / 2); ctx.rotate(ang); ctx.fillStyle = ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * .05);
    ctx.restore(); return { w: w, h: h };
  }
  function text(ctx, s, x, y, opt) { opt = opt || {}; ctx.save(); ctx.font = (opt.style || '') + ' ' + (opt.weight || '') + ' ' + (opt.size || 14) + 'px ' + SERIF; ctx.fillStyle = opt.ink || PAL.plum; ctx.textAlign = opt.align || 'left'; ctx.textBaseline = opt.base || 'alphabetic'; ctx.fillText(s, x, y); ctx.restore(); }
  /* a whole sheet of ground paper */
  function ground(ctx, w, h, hex, seed) { ctx.save(); ctx.fillStyle = paperFill(ctx, hex || PAL.ground, 'ground', seed || 'ground'); ctx.fillRect(0, 0, w, h); ctx.restore(); }
  _.P = { PAL: PAL, rng: rng, hashStr: hashStr, Noise: Noise, mix: mix, lum: lum, shade: shade, hex2rgb: hex2rgb, rgb2hex: rgb2hex,
    paperTile: paperTile, paperFill: paperFill, texData: texData, TS: TS, makeCanvas: makeCanvas, ellipse: ellipse, spline: spline, tube: tube, arcLen: arcLen, area: area,
    cut: cut, torn: torn, fringe: fringe, tracePath: tracePath, shadowOn: shadowOn, shadowOff: shadowOff, piece: piece, rect: rect, rectPts: rectPts, rot: rot,
    label: label, text: text, ground: ground, SERIF: SERIF };
})(window);

/* ===== src/cat.js ===== */
/* SUNSTRAY art kit: THE CAT. One rig, ten poses (walk and pounce are cycles), built from paper pieces in unit space
   (head radius = 1, ground y = 0, the cat faces +x), driven by the engine's real phenotype and appearance(age, cold).
   The coat is grown per pixel from the genes and the cat's seed, in body coordinates every pose shares.
   Began as look A's cat.js (30 Nov 2026); the five faults the director named are fixed here (see art/NOTES.md). */
(function (W) {
  'use strict';
  var SA = W.SunArt, _ = SA._, P = _.P, PI = Math.PI, TAU = PI * 2;
  function cl(x, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return x < a ? a : x > b ? b : x; }
  function sm(a, b, x) { var t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lp(A, B, t) { return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; }
  function add(A, x, y) { return [A[0] + x, A[1] + y]; }

  var EYE = { green: '#8eae4c', 'yellow green': '#b4b843', hazel: '#b09444', yellow: '#e3c23b', gold: '#e2a92f', amber: '#d98a2b', copper: '#c4692c', blue: '#7fb0d4', aqua: '#7fc3bb', moon: '#d9dde8', kitten: '#8fa6bb' };
  var EUMS = { black: '#2d3242', blue: '#7f8999', chocolate: '#674232', lilac: '#b6a4a8', cinnamon: '#9f603c', fawn: '#d3b59e' };
  var TABG = { black: ['#b88c5a', '#3d2a2b'], blue: ['#b8bdc3', '#677183'], chocolate: ['#c9a07a', '#5c3829'], lilac: ['#ddd1cd', '#9f8b91'], cinnamon: ['#d8a679', '#97532f'], fawn: ['#ecdcca', '#c09c86'] };
  var SIL = { black: ['#e0ded7', '#45464f'], blue: ['#e5e6e7', '#6a7384'], chocolate: ['#ece3da', '#5c3829'], lilac: ['#efe9e7', '#9f8b91'], cinnamon: ['#f0e3d6', '#97532f'], fawn: ['#f3ece3', '#c09c86'] };
  var PTS = { black: ['#efe0c4', '#4a342e'], blue: ['#ebe8e3', '#76809a'], chocolate: ['#f2e5cf', '#7b5543'], lilac: ['#f3ede9', '#ad9aa0'], cinnamon: ['#f4e4d0', '#a4643f'], fawn: ['#f5ece2', '#cfae98'] };
  var WHITE = '#fcf9f1', PUPIL = '#2a1c25', INK = '#3a2630';
  function leatherHex(s) {
    s = s || ''; if (/^mottled/.test(s)) s = s.replace('mottled ', '');
    if (/midnight/.test(s)) return '#2a2f48'; if (/brick/.test(s)) return '#b5574a'; if (/old rose/.test(s)) return '#c98c8c';
    if (/^black|seal/.test(s)) return '#2a2228'; if (/slate|blue/.test(s)) return '#6f7488'; if (/chocolate|rosy brown/.test(s)) return '#7a4a3e';
    if (/lavender/.test(s)) return '#c49aa6'; if (/cinnamon|fawn/.test(s)) return '#c98466'; if (/rose/.test(s)) return '#d98f8c'; return '#e8a39c';
  }
  /* black-based colours, with amber (MC1R) warming from dark to apricot over the first year and a half */
  function eumHex(p, ap) {
    if (p.eum === 'amber' || p.eum === 'light amber') { var a = ap.amber === null ? 1 : ap.amber; return p.eum === 'amber' ? P.mix('#3a3440', '#d8935a', a) : P.mix('#858c9c', '#e9c49c', a); }
    return EUMS[p.eum] || EUMS.black;
  }
  function tabbyPair(p, ap, table) {
    if (p.eum === 'amber' || p.eum === 'light amber') { var a = ap.amber === null ? 1 : ap.amber, t0 = table[p.eum === 'amber' ? 'black' : 'blue'];
      return [P.mix(t0[0], p.eum === 'amber' ? '#ecb47e' : '#f0d3b3', a), P.mix(t0[1], p.eum === 'amber' ? '#b8693a' : '#c99a78', a)]; }
    return table[p.eum] || table.black;
  }
  function palette(M) {
    var p = M.p, ap = M.ap, L = { base: null, stripe: null, org: null, orgStripe: null, point: null, white: WHITE, roots: null };
    var red = p.dilute ? ['#f0c58c', '#d0925a'] : ['#e48a39', '#b24f29']; if (p.silver === 'cameo') red = ['#f6dcc6', '#dd8558'];
    if (p.lucid) { L.base = '#2b3150'; L.stripe = '#d9dde8'; L.earIn = '#545b84'; }
    else if (p.white) { L.base = WHITE; L.earIn = '#efb2a6'; }
    else if (p.showCp) {
      var pc = p.orange === 'full' ? ['#f7e9d6', '#e2914e'] : tabbyPair(p, ap, PTS), pts = ap.points || { extremities: 1, body: .3 };
      L.base = P.mix(pc[0], pc[1], cl(pts.body * .45)); L.point = pc[1]; L.stripe = pc[1]; L.ptExt = pts.extremities;
      if (p.showTortie) { L.org = red[0]; L.orgStripe = red[1]; }
      L.earIn = P.mix(pc[1], '#c98b8b', .25);
    } else if (p.orange === 'full') { L.base = red[0]; L.stripe = red[1]; L.earIn = '#eaa696'; }
    else {
      var tab = p.agouti, sil = p.silver === 'silver';
      if (tab) { var t = tabbyPair(p, ap, sil ? SIL : TABG); L.base = t[0]; L.stripe = t[1]; }
      else { L.base = eumHex(p, ap); L.stripe = P.shade(L.base, -.25); if (p.silver === 'smoke') L.roots = '#d9d5cf'; }
      if (p.showTortie) { L.org = red[0]; L.orgStripe = red[1]; }
      L.earIn = P.lum(L.base) < .4 ? P.mix(L.base, '#c48a8c', .4) : '#e6a596';
    }
    if (p.showSalmiak) { L.roots = '#f3efe8'; L.salt = true; }
    if (M.ghost > 0 && !L.stripe) L.stripe = P.shade(L.base, -.3);
    if (M.ghost > 0) L.stripe = P.shade(L.base, P.lum(L.base) < .34 ? -.35 : -.3);
    L.nose = leatherHex(p.leather.nose); L.pads = leatherHex(p.leather.pads);
    L.dark = P.lum(L.base) < .34; L.rim = L.dark ? P.shade(L.base, .3) : null;
    // eyes: every kitten is born blue; the adult colour comes in between about 6 and 12 weeks (engine appearance)
    var adult = EYE[p.eyes] || EYE.gold, other = EYE[p.cp === 'mink' ? 'aqua' : p.eyeGene] || EYE.gold, sh = ap.eyes.adultShare;
    var eg = P.mix(EYE.kitten, adult, sh); L.eyeL = eg; L.eyeR = eg;
    if (p.odd) { var o2 = P.mix(EYE.kitten, other, sh), b2 = P.mix(EYE.kitten, EYE.blue, sh); if (p.oddSide === 'left') { L.eyeL = b2; L.eyeR = o2; } else { L.eyeL = o2; L.eyeR = b2; } }
    if (p.eyeShade !== undefined && !p.odd && p.eyes !== 'blue' && p.eyes !== 'aqua' && !p.lucid) { var d = p.eyeShade - p.eyeScore; L.eyeL = L.eyeR = P.shade(L.eyeL, d * .12); }
    return L;
  }

  var MODELS = {}, NMOD = 0;
  function model(cat, n) {
    var age = n.bio !== undefined ? n.bio : n.ageDays, key = cat.id + '|' + cat.seed + '|' + cat.g + '|' + cat.sex + '|' + age + '|' + n.tempC; if (MODELS[key]) return MODELS[key];
    if (++NMOD > 400) { MODELS = {}; NMOD = 1; }
    var E = _.engine(), p = E.pheno(cat), ap = E.appearance(cat, age, n.tempC === null ? undefined : n.tempC, p), T = p.traits, r = P.rng('look/' + cat.id + '/' + cat.seed);
    var kf = cl((1 - ap.size) / .75), acc = p.accidents || {}, yf = n.bio !== undefined ? Math.sin(PI * cl((n.bio - 100) / 265)) : 0;
    var coatGrow = p.long ? cl((ap.coatLength - .35) / .65) : 1;
    var fl = p.long ? (.42 + .5 * T.fullness / 4) * (.35 + .65 * coatGrow) : .015 * T.fullness;
    fl += ap.winterCoat * (p.long ? .1 : .05);
    var id = cat.id + '/' + cat.seed;
    var M = { cat: cat, p: p, ap: ap, T: T, kf: kf, yf: yf, kit: kf > .25, F: T, id: id, sex: cat.sex,
      body: { build: T.build / 6, legs: T.legs / 4, tailLen: T.tailLen / 4, carry: T.carriage / 4, fluff: fl, bob: p.bob, tufts: T.tufts / 4, whisk: T.whiskers / 4 },
      N1: P.Noise(id + '/stripe'), N2: P.Noise(id + '/white'), N3: P.Noise(id + '/tortie'), N4: P.Noise(id + '/brush'),
      ghost: ap.ghost || 0, pat: p.pattern, ticked: p.ticked, wg: p.showWg, gloves: p.showGloves,
      tort: p.showTortie, calico: p.showTortie && p.showWg >= 3, point: !!p.showCp, fluff: fl, rex: p.rex, curl: p.curl, poly: p.poly, polyAll: p.polyWhere === 'all four paws',
      nS: 7.5 + r() * 2.5, legBars: 4 + r() * 1.5, tailRings: 6 + r() * 3,
      oy: [.6 + r() * .12, .02 + r() * .16, .28 + r() * .07, (r() - .5) * .8, r()],   // the oyster: centre s, centre d, core radius, gap angle shift, wobble
      ofq: (p.showWg >= 3 ? 1.05 : 1.3) + r() * .3, obias: acc.orangeShare ? (acc.orangeShare - .5) * .35 : (r() - .5) * .12, split: (r() - .5) * 2, blaze: !!p.whiteNose };
    M.tabby = p.showTabby || (p.showTortie && !p.agouti) || M.ghost > 0;
    M.tabbyFaint = p.showTortie && !p.agouti;
    M.L = palette(M);
    if (M.L.base === WHITE) M.tabby = false;
    if (p.lucid) { M.tabby = false; M.tort = false; }
    MODELS[key] = M; return M;
  }

  /* ---------------- the coat, per pixel ----------------
     regions: body (s 0 neck/shoulder..1 rump, d -1 spine..+1 belly), leg (t 0 top..1 paw, across), tail (t, across),
     head (hx -1..1 as if facing front, hy -1 crown..+1 chin), ear, chest. Returns margins (> 0 = inside). */
  function classicBody(M, s, d) {
    // round 4: the real blotched (classic) pattern, bold: three lines down the spine; a butterfly over the shoulders with a
    // mantle bar down behind them; on the flank the OYSTER: a solid blot, a pale ring, a broad dark ring broken toward
    // the front and the belly, a second pale ring and an outer band over the top and the rump. More dark than light.
    var N = M.N1, w = (N.fbm(s * 2.4 + 1, d * 1.7 + 2, 2) - .5), X = s + w * .05, Y = d + w * .12, o = M.oy;
    if (Y < -.6) return (Math.cos(TAU * (Y + 1) / .19) - .05) * .5;                      // three lines down the spine (the middle one on the top edge)
    var cx = o[0], cy = o[1], dx = (X - cx) * 2.3, dy = (Y - cy), th = Math.atan2(dy, dx), rr = Math.hypot(dx, dy) * (1 + .07 * Math.sin(th * 3 + o[4] * 6));
    var R0 = o[2] * .95, m = -1, gap = Math.cos(th - (2.35 + o[3] * .6));
    m = Math.max(m, (R0 - rr) * 1.3);                                                      // the oyster: one solid blot
    if (gap < .62) m = Math.max(m, (.12 - Math.abs(rr - (R0 + .23))) * 1.3);             // a broad ring, broken toward front and belly
    if (dy < .2 && gap < .82) m = Math.max(m, (.1 - Math.abs(rr - (R0 + .55))) * 1.3 * cl((.2 - dy) * 3));   // the outer band over the top and the rump
    // the butterfly over the shoulders: two wings, each a dark loop with a pale middle, joined to the spine lines
    var bx = (X - .2) * 3.0, by = (Y + .36) * 1.25, rb = Math.hypot(bx, by);
    if (X < cx - R0 / 2.3 - .14) m = Math.max(m, (.1 - Math.abs(rb - .4)) * 1.3, (.1 - rb) * 1.4);
    // the mantle bar: a broad band from the spine down behind the shoulder
    var sx = X - (.36 + .05 * (Y + 1)); if (Y > -.62 && Y < .55 && X < cx - .1) m = Math.max(m, (.045 - Math.abs(sx)) * 3);
    // necklaces across the chest
    if (X < .1 && Y > .1) m = Math.max(m, (Math.cos(TAU * (Y - .1) / .32) - .35) * .3);
    if (d > .74) m -= (d - .74) * 2.6;                                                   // belly pale
    return m;
  }
  /* a haunch seen side-on or three-quarter carries the flank's oyster: this map puts the oyster's centre in the middle of the
     haunch and its rings around it (only for the classic tabby; every other coat keeps the body's own map) */
  function haunchMap(M, fallback, hx, hy, rxh, ryh, rot, front) {
    if (!M.tabby || M.pat !== 'classic') return fallback;
    var c = Math.cos(-(rot || 0)), sn = Math.sin(-(rot || 0)), o = M.oy, R = 1.05;
    return function (x, y, out) { var X0 = x - hx, Y0 = y - hy, u = (X0 * c - Y0 * sn) / rxh, v = (X0 * sn + Y0 * c) / ryh;
      out[0] = o[0] - (front || 1) * u * R / 2.3; out[1] = Math.max(-.56, o[1] + v * .95); return out; };
  }
  function tabbyM(M, reg, a, b, hind) {
    var pat = M.pat, N = M.N1;
    if (reg === 'body') {
      var s = a, d = b;
      if (pat === 'ticked') return d < -.8 ? (-.8 - d) * 1.6 - .05 : -1;
      if (pat === 'classic') return classicBody(M, s, d);
      var w = (N.fbm(s * 2.2 + 1, d * 1.6 + 2, 2) - .5) * .9, m;
      var ph = s * M.nS + w + .28 * (d + 1) * (d + 1), f2 = Math.cos(TAU * ph), thr2 = .3 + .55 * cl(d);
      if (pat === 'spotted') { var w2 = (N.fbm(s * 5 + 9, d * 4, 2) - .5) * .5; f2 = .5 * (Math.cos(TAU * (ph + w2)) + Math.cos(TAU * (d * 2.4 + w2 + .5 * Math.floor(ph + .5)))); thr2 = .42 + .25 * cl(d); }
      m = (f2 - thr2) * .5;
      if (d < -.8) m = Math.max(m, ((-.8 - d) * 2.2 - .02) * (pat === 'spotted' ? (Math.cos(TAU * s * 5) > -.2 ? 1 : -1) : 1));
      return m;
    }
    if (reg === 'leg') {
      if (pat === 'ticked' && M.ticked === 2) return -1;
      var bars = pat === 'classic' ? M.legBars * .75 : M.legBars;
      var fl = Math.cos(TAU * (a * bars + .25 * (N.n(a * 3, hind ? 7 : 3) - .5)));
      var tl = pat === 'ticked' ? .7 : pat === 'classic' ? -.1 : pat === 'spotted' ? .45 : .25; if (a < .3) tl += (.3 - a) * 5;
      return (fl - tl) * .5;
    }
    if (reg === 'tail') {
      if (a > .9) return .4;
      var ft = Math.cos(TAU * (a * (pat === 'classic' ? M.tailRings * .8 : M.tailRings) + .2 * (N.n(a * 4, 9) - .5)));
      var tt = pat === 'ticked' ? .75 : pat === 'classic' ? -.15 : pat === 'spotted' ? .3 : .15;
      return (ft - tt) * .5;
    }
    if (reg === 'head') {
      var hx = a, hy = b, ax = Math.abs(hx), mh = -1;
      if (hy < -.28 && ax < .62) {
        var span = .62 - .3 * cl((hy + 1) / .72), xx = hx / span, fh = Math.cos(TAU * xx * 1.5);
        mh = (fh - .62) * .5 * cl((-.28 - hy) / .12) * cl((.62 - ax) / .12);
        if (ax < .12 && hy > -.55) mh = -1;
      }
      if (ax > .45 && hy > -.12 && hy < .42) { var v = hy - (ax - .45) * .55, fc = Math.cos(TAU * (v / .2)); mh = Math.max(mh, (fc - .68) * .5 * cl((ax - .45) / .1)); }
      if (pat === 'ticked') mh -= .1;
      return mh;
    }
    return -1;
  }
  function whiteM(M, reg, a, b, hind) {
    if (M.L.base === WHITE) return 1;
    if (M.gloves) return reg === 'leg' ? (a - .84 - (hind ? .02 : 0)) * 2 : -1;                 // gloves: feet only, cut off sharply
    var wg = M.wg; if (!wg) return -1;
    var n = (M.N2.fbm(a * 2.6 + (reg === 'head' ? 5 : 0), b * 2.2 + (reg === 'leg' ? 9 : 0), 3) - .5) * 2;
    if (reg === 'body' || reg === 'chest') {
      if (reg === 'chest') { a = .12; b = .95; }
      if (wg === 6) return .6 - cl(M.N2.fbm(a * 3 + 7, b * 2.5, 3) - .55) * 3;
      if (wg === 5) return (.6 - M.N2.fbm(a * 2.6 + 7, b * 2.2 + 7, 3) - .22 * Math.max(0, -b)) * 1.2;
      var k = [9, .9, 1.02, .42, -.15][wg], v = b + .35 * n + (wg >= 3 ? .35 : .3) * (1 - a);
      if (wg === 1 && (a > .38 || a < .02)) return -1;
      return (v - k) * .6;
    }
    if (reg === 'leg') { var kl = [9, 9, .8, .52, .05, -1, -1][wg] + (hind ? .06 : 0); return (a + .12 * n - kl) * .6; }
    if (reg === 'tail') { if (wg === 5) return (.25 - a + .1 * n) * .6; return -1; }
    if (reg === 'head') {
      var hx = a, hy = b, ax = Math.abs(hx), mm = -1;
      if (wg >= 3) mm = Math.max(mm, Math.min(hy - .2 + .08 * n, .58 - ax + .06 * n) * .7);
      if (wg >= 4 || (wg === 3 && M.blaze)) mm = Math.max(mm, Math.min(.1 + .3 * (hy + .55) - ax + .04 * n, hy + .7) * .7);
      if (wg === 5) mm = Math.max(mm, (hy - .02 + .15 * n) * .7);
      if (wg === 6) mm = Math.max(mm, (hy + .22 + .2 * n) * .7);
      if (wg <= 2) mm = Math.max(mm, (hy - .66 + .05 * n) * .8);
      return mm;
    }
    return -1;
  }
  /* tortoiseshell: patches live on the body surface. Head, body, legs and tail each read the field in their own
     surface coordinates, stretched ALONG the body, so a patch follows the cat and never wraps the neck like a scarf. */
  function orgM(M, reg, a, b, hind) {
    if (!M.tort) return -1; var X, Y;
    if (reg === 'body') { X = a * 2.2; Y = b * .8; } else if (reg === 'chest') { X = .1; Y = .7; }
    else if (reg === 'head') { X = a * .9 + 6; Y = b * .9 + 3; } else if (reg === 'leg') { X = 11 + (hind ? 3 : 0) + b * .2; Y = a * .9; }
    else if (reg === 'tail') { X = a * 2.4 + 21; Y = b * .2; } else { X = 8 + a; Y = 2; }
    var f = M.N3.fbm(X * M.ofq, Y * M.ofq, 3) - .5 + M.obias;
    if (reg === 'head') f += M.split * a * .12;
    if (!M.calico) f += (M.N3.n(X * 7, Y * 7) - .5) * .11;
    return f;
  }
  function pointA(M, reg, a, b) {
    if (!M.point) return 0; var v;
    if (reg === 'body') v = cl(-b - .25) * .35 + .06; else if (reg === 'chest') v = .05;
    else if (reg === 'leg') v = sm(.15, .85, a) * .95; else if (reg === 'tail') v = sm(-.05, .55, a) * .95;
    else if (reg === 'head') { var rr = Math.hypot(a, (b - .3) * 1.2); v = (1 - sm(.3, .95, rr)) * .95; } else v = .95;
    return v * (M.L.ptExt === undefined ? 1 : M.L.ptExt);
  }
  var CO = { pat: 0, org: 0, wht: 0, pt: 0, root: 0 };
  function coatAt(M, reg, a, b, ex, eps, kpx) {
    var tb = M.tabby ? tabbyM(M, reg, a, b, ex) : -1, om = orgM(M, reg, a, b, ex), wm = whiteM(M, reg, a, b, ex);
    var u, v; if (reg === 'body') { u = a * 2.6; v = b; } else if (reg === 'head') { u = a; v = b; } else { u = a; v = b * .3; }
    var br = M.N4.n(u * kpx * .45, v * kpx * .05), br2 = M.N4.n(u * kpx * .12 + 40, v * kpx * .12);
    var pa = tb > -1 ? cl(tb / eps + (br - .5) * 1.8 + (br2 - .5) * .6) : 0;
    if (pa > 0 && br < .14) pa *= .7;
    if (M.tabbyFaint) pa *= .55;
    if (M.ghost > 0) pa *= cl(M.ghost * 1.7);
    var oa;
    if (M.calico) oa = cl(om / eps + .5 + (br2 - .5) * .8); else oa = M.tort ? cl(om / (eps * 1.2) + .5 + (br2 - .5) * 1.1 + (br - .5) * .35) : 0;
    var wa = M.gloves ? cl(wm / eps + .5) : cl(wm / eps + .5 + (br2 - .5) * .9);
    var pt = pointA(M, reg, a, b);
    if (M.point) { pt = cl(pt * (.85 + .3 * br2)); pa *= cl(pt * 1.6); }
    CO.pat = pa; CO.org = oa; CO.wht = wa; CO.pt = pt;
    if (M.L.salt) CO.root = cl((M.N4.n(u * kpx * .9 + 3, v * kpx * .9) - .7) * 6) * (reg === 'head' ? .45 : .75);
    else CO.root = M.L.roots && reg !== 'head' ? cl((M.N4.fbm(u * 3, v * 3, 2) - .5) * 5) * .5 * cl(br * 1.6 - .3) : 0;
    return CO;
  }
  function coatHex(M, reg, a, b, ex) {
    var c = coatAt(M, reg, a, b, ex, .05, 40), L = M.L, h = L.base;
    if (c.org > .5) h = L.org; if (c.pat > .5) h = c.org > .5 ? L.orgStripe : L.stripe; if (c.pt > .1) h = P.mix(h, L.point, c.pt);
    if (c.wht > .5) h = L.white; return h;
  }

  /* ---------------- piece maps ---------------- */
  function spineMap(sp, thick, bellyPt) {
    var L = P.arcLen(sp), T = L[L.length - 1] || 1, n = sp.length;
    function raw(x, y, o) {
      var best = 1e9, bs = 0, bsg = 0;
      for (var i = 0; i < n - 1; i++) {
        var ax = sp[i][0], ay = sp[i][1], dx = sp[i + 1][0] - ax, dy = sp[i + 1][1] - ay, l2 = dx * dx + dy * dy || 1e-9;
        var t = cl(((x - ax) * dx + (y - ay) * dy) / l2), px = ax + dx * t, py = ay + dy * t, dd = (x - px) * (x - px) + (y - py) * (y - py);
        if (dd < best) { best = dd; bs = (L[i] + t * Math.sqrt(l2)) / T; bsg = (dx * (y - py) - dy * (x - px)) >= 0 ? 1 : -1; }
      }
      o[0] = bs; o[1] = bsg * Math.sqrt(best); return o;
    }
    var tmp = [0, 0]; raw(bellyPt[0], bellyPt[1], tmp); var sign = tmp[1] >= 0 ? 1 : -1;
    return function (x, y, o) { raw(x, y, o); o[1] = cl(sign * o[1] / (typeof thick === 'function' ? thick(o[0]) : thick), -1.3, 1.3); return o; };
  }
  function constMap(a, b) { return function (x, y, o) { o[0] = a; o[1] = b; return o; }; }

  /* ---------------- pieces ---------------- */
  function coatPiece(out, polys, reg, map, opt) { opt = opt || {}; if (typeof polys[0][0] === 'number') polys = [polys];
    out.push({ polys: polys, kind: 'coat', reg: reg, map: map, hind: !!opt.hind, shade: opt.shade || 0, fringe: opt.fringe || 0, fmask: opt.fmask, comb: opt.comb, tag: opt.tag || reg }); }
  function flatPiece(out, polys, col, opt) { opt = opt || {}; if (typeof polys[0][0] === 'number') polys = [polys];
    out.push({ polys: polys, kind: 'flat', col: col, sh: opt.sh === undefined ? 1 : opt.sh, small: !!opt.small, tag: opt.tag, face: !!opt.face }); }
  function orient(p, sign) { return (P.area(p) > 0) === (sign > 0) ? p : p.slice().reverse(); }

  /* a paw with toe cuts. view 'front': toes along the bottom edge; 'side': toes along the front of the foot.
     Extra toes (polydactyl) widen the paw and add a toe or two. */
  function pawPts(cx, cy, w, h, view, dir, toes) {
    var o = [], i, k;
    if (view === 'front') {
      for (i = 0; i <= 10; i++) { var a = PI + i / 10 * PI; o.push([cx + Math.cos(a) * w, cy + Math.sin(a) * h * .9]); }   // top arc, left to right
      var tw = 2 * w / toes, rt = tw / 2;
      for (k = toes - 1; k >= 0; k--) { var tx = cx - w + (k + .5) * tw;
        for (i = 0; i <= 5; i++) { var aa = i / 5 * PI; o.push([tx + Math.cos(aa) * rt * .98, cy + Math.sin(aa) * h * .55]); } }
      return o;
    }
    // side: an oval foot, its front edge cut into toes
    var nt = Math.min(toes, 4) - 1 + (toes > 4 ? 1 : 0), fx = cx + dir * w * .35;
    for (i = 0; i <= 12; i++) { var b = -PI / 2 - dir * i / 12 * PI; o.push([cx + Math.cos(b) * w * (dir > 0 ? 1 : 1) - dir * 0, cy + Math.sin(b) * h]); }
    // bottom from back to front, then toes up the front
    var tt = h * 2 / (nt + .6);
    for (k = 0; k < nt; k++) { var ty = cy + h - (k + .5) * tt, tcx = cx + dir * (w * .78 - Math.abs(k - (nt - 1) / 2) * w * .05);
      for (i = 0; i <= 5; i++) { var c = PI / 2 - dir * 0 - i / 5 * PI; o.push([tcx + dir * Math.cos(c - PI / 2) * tt * .55 * (dir > 0 ? 1 : 1) * Math.abs(Math.sin(i / 5 * PI)) + dir * w * .1 * Math.sin(i / 5 * PI), ty + tt * .5 - i / 5 * tt]); } }
    return o;
  }
  function toesOf(M, hind) { var n = 4; if (M.poly && (!hind || M.polyAll)) n = 6; return n; }
  /* one continuous leg: a spline through the joints, tapering, the paw part of the same paper (one cut shape) */
  function leg(M, out, ctrl, widths, hind, shade, paw) {
    var pl = P.spline(ctrl, 6, true), nW = widths.length - 1;
    var wf = function (t) { var x = t * nW, i = Math.min(nW - 1, Math.floor(x)), f = x - i; f = f * f * (3 - 2 * f); return widths[i] + (widths[i + 1] - widths[i]) * f; };
    var tube = orient(P.tube(pl, wf), 1), polys = [tube];
    if (paw) { var pp = pawPts(paw.x, paw.y, paw.w, paw.h, paw.view, paw.dir, toesOf(M, hind));
      if (paw.turn) { var ct = Math.cos(paw.turn), st = Math.sin(paw.turn); pp = pp.map(function (q) { var x = q[0] - paw.x, y = q[1] - paw.y; return [paw.x + x * ct - y * st, paw.y + x * st + y * ct]; }); }   /* toes turned out a little */
      polys.push(orient(pp, 1)); }
    var map = spineMap(pl, function () { return (widths[0] + widths[nW]) / 2; }, [pl[0][0] + 1, pl[0][1]]);
    coatPiece(out, polys, 'leg', map, { hind: hind, shade: shade, fringe: M.fluff * .1 * (hind ? 1.3 : .6), tag: 'leg' });
  }
  /* the tail: a tapered tube along a spline. bobtails: a short kinked tail (one copy) or a pom-pom (two). */
  function tail(M, out, D, base, shape, len, opt) {
    opt = opt || {}; var bs = D.bs, w = .2 * bs * (1 + .25 * M.kf) * (1 + M.fluff * 1.1);
    if (M.body.bob === 2) { var rb = .3 * bs * (1 + M.fluff); coatPiece(out, P.ellipse(base[0], base[1], rb, rb * .9, 0, 16), 'tail', constMap(.9, 0), { fringe: .12 + M.fluff * .15, tag: 'tail' }); return; }
    if (M.body.bob === 1) { len = Math.min(len, .9 * bs); shape = [[0, 0], [shape[1][0] * .6, shape[1][1] * .6], [shape[1][0] * .6 + .25, shape[1][1] * .6 - .2]]; }
    var ctrl = shape.map(function (q) { return [base[0] + q[0], base[1] + q[1]]; });
    var pl = P.spline(ctrl, 6, true), L = P.arcLen(pl), T = L[L.length - 1] || 1, f = len / T;
    pl = pl.map(function (q) { return [base[0] + (q[0] - base[0]) * f, base[1] + (q[1] - base[1]) * f]; });
    var tp = .32 + .6 * M.kf;   /* a kitten's tail tapers to a point */
    var pts = P.tube(pl, function (t) { return w * Math.max(.12, 1.05 - tp * t) * (M.body.bob === 1 ? 1.15 : 1); });
    coatPiece(out, pts, 'tail', spineMap(pl, w, [pl[0][0] + 1, pl[0][1] + 1]), { shade: opt.shade || 0, fringe: M.fluff * .2, tag: 'tail' });
  }
  /* turn a tail shape (control points from the base) by an angle */
  function turnShape(shape, a) { var c = Math.cos(a), s = Math.sin(a); return shape.map(function (q) { return [q[0] * c - q[1] * s, q[0] * s + q[1] * c]; }); }
  function tailFor(D, kind, side, wag) {
    var dir = side, c = D.tc, sh;
    if (kind === 'up' || (kind === 'carriage' && c >= .7)) sh = [[0, 0], [-.3 * dir, -.6], [-.4 * dir, -1.4], [-.2 * dir, -2.1], [.25 * dir, -2.25]];
    else if (kind === 'carriage' && c >= .45) sh = [[0, 0], [-.45 * dir, -.35], [-1.0 * dir, -.95], [-1.4 * dir, -1.6], [-1.3 * dir, -2.0]];
    else if (kind === 'carriage' && c >= .2) sh = [[0, 0], [-.5 * dir, -.05], [-1.2 * dir, -.1], [-1.8 * dir, -.35], [-2.2 * dir, -.75]];
    else sh = [[0, 0], [-.45 * dir, .35], [-1.0 * dir, .75], [-1.6 * dir, .85], [-2.0 * dir, .7]];
    return wag ? turnShape(sh, wag) : sh;
  }
  function ik(A, B, l1, l2, dir) {
    var dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1e-6, ux = dx / d, uy = dy / d;
    d = Math.max(Math.abs(l1 - l2) + 1e-3, Math.min(d, (l1 + l2) * .999));
    var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    return [A[0] + ux * a - uy * h * dir, A[1] + uy * a + ux * h * dir];
  }

  /* ---------------- the head ----------------
     ears, ruff, skull, eyes (lids follow the mood), muzzle, nose, mouth, chin, whiskers. tau 0 front .. 1 profile (+x). */
  function head(M, out, cx, cy, r, tau, rotA, eyes, opt) {
    if (tau >= .7) return headProfile(M, out, cx, cy, r, rotA, eyes, opt);   /* side-view poses: a true profile (round 4) */
    opt = opt || {}; var F = M.F, kf = M.kf, kit = M.kit, b = M.body.build, tom = M.sex === 'M';
    var rx = r * (1.03 + .07 * b * (1 - kf) + (tom ? .06 * (1 - kf) : 0)) * (1 + .08 * M.fluff), ry = r * (.9 + .05 * kf), TA = tau < .5 ? tau * .62 : .31 + (tau - .5) * 1.5;
    var cR = Math.cos(rotA || 0), sR = Math.sin(rotA || 0);
    function H(x, y) { return [cx + x * cR - y * sR, cy + x * sR + y * cR]; }
    function HP(pts) { return pts.map(function (q) { return H(q[0], q[1]); }); }
    var hmap = function (X, Y, o) { var x = X - cx, y = Y - cy, xx = x * cR + y * sR, yy = -x * sR + y * cR; var xn = cl(xx / rx, -1, 1), ph = Math.asin(xn) - TA; o[0] = Math.abs(ph) > PI / 2 ? (ph > 0 ? 1 : -1) : Math.sin(ph); o[1] = yy / ry; return o; };
    var proj = function (ph) { return Math.sin(ph + TA); }, vis = function (ph) { return Math.cos(ph + TA); };
    // ears (behind the skull): size, set and tip from the genes; curled ears bend back; tufts and lynx tips
    var es = F.earSize / 6, et = F.earSet / 4, tip = F.earTip / 4, tf = M.body.tufts;
    var eh = r * (.5 + .62 * es) * (1 - .22 * kf), ew = r * (.64 + .24 * es) * (1 - .06 * kf), al = .34 + .5 * et;
    var ears = [-1, 1].map(function (side) {
      var ph = side * al, v = vis(ph), bx = rx * .9 * proj(ph), by = -ry * (.92 * Math.cos(al) - .05);
      var lean = side * (.18 + .7 * al) * (.75 + .25 * v) + TA * .25, flick = opt.ear === 'flick' && side > 0 ? .55 : 0;
      lean += side * flick;
      var dx = Math.sin(lean), dy = -Math.cos(lean), px = -dy, py = dx;
      var wv = ew * Math.max(.42, Math.min(1, v + .15)), hv = eh * (.85 + .15 * v) * (M.curl ? .72 : 1) * (flick ? .85 : 1);
      var bL = [bx - px * wv / 2, by - py * wv / 2], bR = [bx + px * wv / 2, by + py * wv / 2], tp = [bx + dx * hv, by + dy * hv];
      if (M.curl) { var back = side * hv * .62; tp = [tp[0] + back, tp[1] + hv * .42]; }
      var rho = .06 + .42 * (1 - tip), q = [];
      var A = lp(tp, bL, rho), Bq = lp(tp, bR, rho);
      q.push([bL[0] - dx * r * .3, bL[1] - dy * r * .3], bL);
      for (var i = 0; i <= 8; i++) { var t = i / 8, u = 1 - t; q.push([u * u * A[0] + 2 * u * t * tp[0] + t * t * Bq[0], u * u * A[1] + 2 * u * t * tp[1] + t * t * Bq[1]]); }
      q.push(bR, [bR[0] - dx * r * .3, bR[1] - dy * r * .3]);
      var c0 = [bx + dx * hv * .2, by + dy * hv * .2];
      var inner = q.slice(1, q.length - 1).map(function (z) { return [c0[0] + (z[0] - c0[0]) * .6 * (side * tau > .2 ? .7 : 1), c0[1] + (z[1] - c0[1]) * .62]; });
      return { side: side, v: v, outer: q, inner: inner, tp: tp, base: [bx, by], d: [dx, dy] };
    });
    ears.sort(function (a, c) { return a.v - c.v; });
    ears.forEach(function (e) {
      if (tf >= .5 && e.v > .1) {   // tufts (2) and lynx tips (3, 4): a tuft from the very tip, the colour of the ear tip
        var L0 = r * (.06 + .3 * (tf - .4)), t0 = e.tp, t1 = [t0[0] + e.d[0] * L0 + e.side * L0 * .15, t0[1] + e.d[1] * L0], th = coatHex(M, 'ear', e.side * .6, -1.1);
        flatPiece(out, HP(P.tube([lp(t0, e.base, .12), t1], function (t) { return r * (.035 + .02 * tf) * (1 - t * .85); })), P.lum(th) > .8 ? P.shade(th, -.06) : P.shade(th, -.12), { sh: .3, small: true });
      }
      coatPiece(out, HP(e.outer), 'ear', constMap(e.side * .6, -1.1), { shade: e.v < .5 ? .1 : 0, tag: 'ear' });
      if (e.v > (M.L.dark ? .05 : .25)) flatPiece(out, HP(e.inner), M.L.earIn, { sh: .6, small: true });
      if (M.curl && e.v > .2) { var cb = lp(e.tp, e.base, .55), cm = [cb[0] + e.side * r * .05, cb[1] - r * .32]; flatPiece(out, HP(P.tube(P.spline([lp(e.tp, e.base, .02), cm, cb], 4, true), function (t) { return r * (.1 - .04 * t); })), P.shade(coatHex(M, 'head', e.side * .6, -1), .14), { sh: .7, small: true }); }
      if ((M.fluff > .5 || tf >= .75) && e.v > .3) {   // furnishings: pale tufts from the inner ear
        var nT = M.fluff > .5 ? 3 : 2;
        for (var k = 0; k < nT; k++) { var t0b = .15 + k * .14, bb = [e.base[0] + e.d[0] * eh * t0b - e.side * .05 * r, e.base[1] + e.d[1] * eh * t0b], tt = [bb[0] - e.side * r * (.12 + .04 * k), bb[1] - r * (.1 + .06 * k)];
          flatPiece(out, HP(P.tube([bb, tt], function (t) { return .035 * r * (1 - t * .8); })), P.shade(M.L.white, -.02), { sh: .3, small: true }); }
      }
    });
    if (M.fluff > .45 && !kit && !opt.noRuff) {
      var ruff = P.ellipse(tau * .2 * rx, ry * .78, rx * (1.12 - .15 * tau), ry * .72, 0, 26);
      coatPiece(out, HP(ruff), 'chest', constMap(.05, .95), { fringe: M.fluff * .13, comb: [0, 1], tag: 'ruff' });
    }
    // skull; in profile the muzzle stands out in front
    var mz = (F.muzzle / 6) * (1 - .55 * kf), jb = (tom ? .06 * (1 - kf) : 0) + .05 * b, pro = sm(.45, 1, tau);
    var ctrl = [[0, -ry], [.58 * rx, -.92 * ry], [.92 * rx, -.5 * ry], [(1.0 + jb) * rx, .1 * ry], [(.84 + jb) * rx, .58 * ry], [.42 * rx, (.86 + .06 * mz) * ry], [0, (.93 + .08 * mz) * ry],
      [-.42 * rx, (.86 + .06 * mz) * ry], [-(.84 + jb) * rx, .58 * ry], [-(1.0 + jb) * rx, .1 * ry], [-.92 * rx, -.5 * ry], [-.58 * rx, -.92 * ry]];
    ctrl = ctrl.map(function (q, i) { var x = q[0]; if (q[1] > .15 * ry) x += tau * .13 * rx * (q[1] / ry); if (pro > 0 && (i === 3 || i === 4 || i === 5)) x += pro * (.16 + .1 * mz) * rx * (i === 4 ? 1.2 : i === 5 ? .8 : .5); return [x, q[1]]; });
    coatPiece(out, HP(P.spline(ctrl, 5)), 'head', hmap, { fringe: M.fluff * .08, tag: 'head' });
    // eyes: larger than look A, lids that follow the mood, a cut-paper catchlight
    var lift = M.L.dark ? .07 : 0, esz = F.eyeSize / 4, esp = F.eyeSpace / 4, shp = F.eyeShape / 4 * (1 - .7 * kf), etl = F.eyeTilt / 4 * (1 - .6 * kf);
    var re = Math.max(r * (.2 + .08 * esz) * (1 + .45 * kf), 2.9 / (_.curK || 99)), phE = .34 + .17 * esp, ey = -.03 * ry + .1 * ry * kf;
    if (!M.ap.eyes.open) eyes = 'closed';
    if (kit && eyes !== 'closed' && eyes !== 'sleepy') eyes = 'round';
    var lid = { open: .05, round: .02, oval: .1, slit: .2, sleepy: .44, closed: 1 }[eyes]; if (lid === undefined) lid = .08;
    var pupilW = { round: .66, open: .48, oval: .4, slit: .14, sleepy: .3, closed: 0 }[eyes]; if (pupilW === undefined) pupilW = .42; if (kit && eyes !== 'closed') pupilW = Math.max(pupilW, .52);
    [-1, 1].forEach(function (side) {
      var ph = side * phE, v = vis(ph); if (v < (tau > .6 ? .45 : .2)) return;
      var ex = rx * .96 * proj(ph), f = Math.max(.45, v), rxe = re * f, rye = re * (1 - .3 * shp), tilt = -side * (.02 + .14 * etl);
      var ec = side < 0 ? M.L.eyeL : M.L.eyeR;
      var cE = Math.cos(tilt), sE = Math.sin(tilt);
      function E(x, y) { return H(ex + x * cE - y * sE, ey + x * sE + y * cE); }
      function shape(sx, sy, ox, oy, n) { var o = []; n = n || 22; for (var i = 0; i < n; i++) { var t = i / n * TAU, c = Math.cos(t), s = Math.sin(t); o.push(E(ox + c * rxe * sx, oy + s * rye * sy * (1 - .38 * shp * c * c))); } return o; }
      var here = coatHex(M, 'head', Math.sin(side * phE), ey / ry - .25);
      var rim = P.lum(here) < .35 ? P.shade(here, -.45) : P.mix(here, INK, .55);
      if (eyes !== 'closed') {
        flatPiece(out, shape(1.18, 1.22, 0, 0), rim, { sh: .5, small: true, face: true, tag: 'eye' });
        flatPiece(out, shape(1, 1, 0, 0), ec, { sh: .3, small: true, face: true, tag: 'eye' });
        flatPiece(out, shape(.68, .5, 0, rye * .32), P.shade(ec, .3), { sh: 0, small: true, face: true });
        var pw = pupilW * rxe, phh = rye * (pupilW > .55 ? pupilW * 1.08 : .9), pp = [];
        for (var i = 0; i < 18; i++) { var t = i / 18 * TAU, c = Math.cos(t), s = Math.sin(t); pp.push(E(c * pw * (pupilW < .3 ? (1 - .2 * s * s) : 1), s * phh)); }
        flatPiece(out, pp, PUPIL, { sh: .35, small: true, face: true });
        var hl = []; for (var j = 0; j < 10; j++) { var t2 = j / 10 * TAU; hl.push(E(-rxe * .3 + Math.cos(t2) * re * .2 * (1 + .25 * Math.cos(t2 * 2)), -rye * .36 + Math.sin(t2) * re * .15)); }
        flatPiece(out, hl, '#fffbf0', { sh: .2, small: true, face: true });
        flatPiece(out, [E(rxe * .28, rye * .34), E(rxe * .44, rye * .26), E(rxe * .42, rye * .44)], '#fffbf0', { sh: 0, small: true, face: true });
      }
      // the upper lid: coat paper laid over the top of the eye; its height is the expression
      var lidPts = [], N = 14, yl = -rye + 2 * rye * lid;
      for (var k = 0; k <= N; k++) { var tt = PI + k / N * PI; lidPts.push(E(Math.cos(tt) * rxe * 1.25, Math.sin(tt) * rye * 1.3 - rye * .05)); }
      for (var k2 = 0; k2 <= N; k2++) { var x = rxe * 1.25 - k2 / N * rxe * 2.5, xn = x / (rxe * 1.25); lidPts.push(E(x, Math.min(rye * 1.3, yl + (1 - xn * xn) * rye * (eyes === 'closed' ? .35 : .36) - rye * .12))); }
      if (eyes !== 'round') flatPiece(out, lidPts, P.shade(here, .03 + lift), { sh: eyes === 'closed' ? .35 : .6, small: true, face: true, tag: 'eye' });
      if (eyes === 'closed') { var cs = []; for (var q = 0; q <= 10; q++) { var xq = -rxe * 1.05 + q / 10 * rxe * 2.1, xm = xq / (rxe * 1.05); cs.push(E(xq, rye * .55 + (1 - xm * xm) * rye * .5)); } for (var q2 = 10; q2 >= 0; q2--) { var xq2 = -rxe * .95 + q2 / 10 * rxe * 1.9, xm2 = xq2 / (rxe * .95); cs.push(E(xq2, rye * .55 + (1 - xm2 * xm2) * rye * .5 - re * .14 * (1 - xm2 * xm2))); } flatPiece(out, cs, M.L.dark ? P.shade(M.L.base, .35) : INK, { sh: .2, small: true, face: true }); }
    });
    // muzzle: chin, whisker pads, nose, mouth
    var nvis = Math.max(.55, vis(0)), nx = rx * .97 * proj(0) + tau * .06 * rx + pro * (.2 + .1 * mz) * rx, ny = ry * (.25 + .12 * mz) + .05 * ry * kf;
    var nw = r * (.13 + .08 * F.noseSize / 4) * (1 - .2 * kf) * nvis, nh = r * (.1 + .04 * F.noseSize / 4) * (1 - .2 * kf), ns = F.noseShape / 4;
    var py = ny + r * (.12 + .08 * mz), prx = r * .16 * (1 - .15 * kf), pry = r * (.1 + .05 * mz) * (1 - .15 * kf), pdx = r * .13 * nvis * (1 - .15 * kf);
    var chinHex = P.shade(coatHex(M, 'head', 0, .85), lift), padHex = P.shade(coatHex(M, 'head', .2, .45), .08 + lift);
    flatPiece(out, HP(P.ellipse(nx - pro * r * .05, py + pry * 1.15, r * .13 * nvis, r * (.08 + .03 * mz), 0, 14)), P.shade(chinHex, -.05), { sh: .6, small: true, face: true, tag: 'chin' });
    [-1, 1].forEach(function (s) { if (pro > .6 && s < 0) return; flatPiece(out, HP(P.ellipse(nx + s * pdx, py, prx * (s * tau > 0 ? 1 : Math.max(.5, nvis)), pry, s * .12, 16)), padHex, { sh: .7, small: true, face: true }); });
    var lobe = nh * .2 * ns, nctl = [[-nw / 2, -nh * .45], [-nw * .22, -nh * .55], [0, -nh * .5 + lobe], [nw * .22, -nh * .55], [nw / 2, -nh * .45], [nw * (.12 + .14 * ns), nh * .1], [0, nh * .5], [-nw * (.12 + .14 * ns), nh * .1]];
    flatPiece(out, HP(P.spline(nctl.map(function (q) { return [nx + q[0], ny + q[1]]; }), 3)), M.L.nose, { sh: .6, small: true, face: true, tag: 'nose' });
    // the mouth: a philtrum from the nose and a small curved line where the whisker pads meet (open for a meow)
    var mcol = M.L.dark ? P.shade(M.L.base, .38) : P.mix(padHex, INK, .62), mw = r * .03 * (1 - .2 * kf);
    var my = py + pry * .78, phil = [[nx, ny + nh * .45], [nx, my - pry * .05]];
    var mL = pro > .6 ? [[nx, my - pry * .05], [nx - pdx * .5, my + pry * .3], [nx - pdx * 1.1, my + pry * .1]] : [[nx - pdx * 1.05, my - pry * .05], [nx - pdx * .5, my + pry * .32], [nx, my - pry * .05], [nx + pdx * .5, my + pry * .32], [nx + pdx * 1.05, my - pry * .05]];
    if (opt.mouth === 'open') flatPiece(out, HP(P.ellipse(nx, my + pry * .55, pdx * .55, pry * .55, 0, 14)), '#b85a62', { sh: .3, small: true, face: true });
    flatPiece(out, HP(P.tube(phil, function () { return mw; })), mcol, { sh: 0, small: true, face: true, tag: 'mouth' });
    flatPiece(out, HP(P.tube(P.spline(mL, 4, true), function (t) { return mw * (1 - .4 * Math.abs(t - .5)); })), mcol, { sh: 0, small: true, face: true, tag: 'mouth' });
    if (opt.tongue) flatPiece(out, HP(P.ellipse(nx + r * .05, my + pry * .7, pdx * .35, pry * .5, .3, 12)), '#d9787c', { sh: .3, small: true, face: true });
    // whiskers: pale paper slivers; count and length from the genes; a curly coat curls them
    var nWh = 2 + Math.round(M.body.whisk * 2.2), wl = r * (.75 + .5 * M.body.whisk) * (1 - .25 * kf);
    [-1, 1].forEach(function (s) {
      var vis2 = s * tau < -.3 ? .5 : 1; if (pro > .6 && s < 0) return;
      for (var k = 0; k < nWh; k++) {
        var a0 = -.3 + k * (.5 / Math.max(1, nWh - 1)), L = wl * vis2 * (1 - .12 * Math.abs(k - (nWh - 1) / 2)), x0 = nx + s * (pdx + prx * .5), y0 = py - pry * .2 + k * pry * .55 / Math.max(1, nWh - 1);
        var bend = M.rex ? .55 : .1;
        var pl = [[x0, y0], [x0 + s * L * .5 * Math.cos(a0), y0 + L * .5 * Math.sin(a0) - L * .02], [x0 + s * L * Math.cos(a0 + bend), y0 + L * Math.sin(a0 + bend * 1.2)]];
        if (M.rex) { L *= .7; pl.push([x0 + s * L * 1.05 * Math.cos(a0 + 1.4), y0 + L * 1.05 * Math.sin(a0 + 1.4)]); pl = P.spline(pl, 3, true); }
        flatPiece(out, HP(P.tube(pl, function (t) { return r * .022 * (1 - .75 * t); })), M.L.dark || P.lum(M.L.base) < .55 ? '#fbf4e4' : '#fffdf7', { sh: .5, small: true, face: true, tag: 'whisker' });
      }
    });
  }

  /* ---------------- the profile head (round 4) ----------------
     A true side view for side-view poses (tau >= .7): the cat faces +x. One eye (almond, seen from the side), the brow,
     the stop, the nose bridge and leather at the tip, the mouth line, the chin and jaw; the near ear in front of the skull,
     the far ear peeking out behind it; whiskers fanning forward. Every face gene still shows: ear size, set, tip, tufts
     and curl; eye colour, size, shape and tilt; nose size and shape; muzzle length; whisker count and length. */
  function headProfile(M, out, cx, cy, r, rotA, eyes, opt) {
    opt = opt || {}; var F = M.F, kf = M.kf, kit = M.kit, b = M.body.build, tom = M.sex === 'M';
    r *= 1.09 - .15 * kf;   /* round 5: the same visual weight as the front head (a seen-from-the-side skull is narrower); a kitten's a little less, so it is no helmet */
    var rx = r * (1.0 + .06 * b * (1 - kf) + (tom ? .05 * (1 - kf) : 0)) * (1 + .08 * M.fluff), ry = r * (.9 + .02 * kf);
    var cR = Math.cos(rotA || 0), sR = Math.sin(rotA || 0);
    function H(x, y) { return [cx + x * cR - y * sR, cy + x * sR + y * cR]; }
    function HP(pts) { return pts.map(function (q) { return H(q[0], q[1]); }); }
    /* the coat reads the head as if seen from the front: the back of the skull is the far side of the cheek (hx 1), the
       nose the middle of the face (hx 0) */
    var hmap = function (X, Y, o) { var x = X - cx, y = Y - cy, xx = x * cR + y * sR, yy = -x * sR + y * cR; o[0] = cl((1 - xx / rx) / 2, 0, 1); o[1] = yy / ry; return o; };
    var mz = Math.max(.24 + .1 * kf, (F.muzzle / 6) * (1 - .35 * kf)), ns = F.noseShape / 4,   /* even a kitten has a small muzzle in profile */ nsz = F.noseSize / 4, jb = (tom ? .05 * (1 - kf) : 0) + .04 * b;
    var fr = rx * (.9 + .22 * mz);                     // the nose tip, forward of the skull by the muzzle's length
    // ears: the far one first (behind everything), the near one after the skull so its base overlaps it
    var es = F.earSize / 6, et = F.earSet / 4, tip = F.earTip / 4, tf = M.body.tufts;
    var eh = r * (.5 + .62 * es) * (1 - .22 * kf), ew = r * (.56 + .22 * es) * (1 - .06 * kf), al = .34 + .5 * et;
    function ear(far) {
      var bx = rx * (-.12 - .3 * (al - .34)) - (far ? ew * .38 : 0), by = -ry * (.95 * Math.cos(al * .8) - .08) - (far ? r * .04 : 0);
      var lean = .1 - .35 * (al - .34) + (opt.ear === 'flick' && !far ? -.6 : 0), dx = Math.sin(lean), dy = -Math.cos(lean), px = -dy, py = dx;
      var hv = eh * (far ? .94 : 1) * (M.curl ? .72 : 1), wv = ew * (far ? .8 : 1);
      var bB = [bx - px * wv * .62, by - py * wv * .62], bF = [bx + px * wv * .38, by + py * wv * .38], tp = [bx + dx * hv + px * wv * .08, by + dy * hv + py * wv * .08];
      if (M.curl) tp = [tp[0] - hv * .55, tp[1] + hv * .4];
      var rho = .06 + .42 * (1 - tip), A = lp(tp, bB, rho), Bq = lp(tp, bF, rho), q = [[bB[0] - dx * r * .3, bB[1] - dy * r * .3], bB];
      for (var i = 0; i <= 8; i++) { var t = i / 8, u = 1 - t; q.push([u * u * A[0] + 2 * u * t * tp[0] + t * t * Bq[0], u * u * A[1] + 2 * u * t * tp[1] + t * t * Bq[1]]); }
      q.push(bF, [bF[0] - dx * r * .3, bF[1] - dy * r * .3]);
      // the opening faces forward: a narrow inner strip along the front edge
      var inner = [lp(bF, tp, .12), lp(bF, tp, .85), lp(lp(bF, tp, .55), lp(bB, tp, .55), .42), lp(lp(bF, tp, .15), lp(bB, tp, .15), .45)];
      return { q: q, inner: inner, tp: tp, base: [bx, by], d: [dx, dy] };
    }
    var eF = ear(true), eN = ear(false);
    coatPiece(out, HP(eF.q), 'ear', constMap(-.6, -1.1), { shade: .14, tag: 'ear' });
    if (M.fluff > .45 && !kit && !opt.noRuff) coatPiece(out, HP(P.ellipse(-.25 * rx, .62 * ry, rx * .95, ry * .62, -.2, 24)), 'chest', constMap(.05, .95), { fringe: M.fluff * .13, comb: [0, 1], tag: 'ruff' });
    // the skull: back, crown, forehead, the stop, the bridge, the nose tip, the lip, chin, jaw, throat
    var stop = .78 - .03 * kf;
    var ctrl = [[-.95 * rx, .05 * ry], [-.74 * rx, -.7 * ry], [-.12 * rx, -1.0 * ry], [.48 * rx, -.84 * ry], [stop * rx, -.44 * ry], [fr - .07 * rx, -.04 * ry], [fr, .18 * ry],
      [fr - .04 * rx, .34 * ry], [fr - .12 * rx, .5 * ry], [(.66 + .1 * mz + jb) * rx, (.74 + .05 * mz) * ry], [(.52 + .06 * kf) * rx, (.84 + .05 * mz) * ry], [.28 * rx, (.86 + .04 * mz) * ry], [-.28 * rx, .8 * ry], [-.82 * rx, .5 * ry]];
    coatPiece(out, HP(P.spline(ctrl, 5)), 'head', hmap, { fringe: M.fluff * .08, tag: 'head' });
    coatPiece(out, HP(eN.q), 'ear', constMap(.6, -1.1), { tag: 'ear' });
    if (eN.inner) flatPiece(out, HP(eN.inner), M.L.earIn, { sh: .5, small: true });
    if (tf >= .5) { var L0 = r * (.06 + .3 * (tf - .4)), t0 = eN.tp, t1 = [t0[0] + eN.d[0] * L0, t0[1] + eN.d[1] * L0], th = coatHex(M, 'ear', .6, -1.1);
      flatPiece(out, HP(P.tube([lp(t0, eN.base, .12), t1], function (t) { return r * (.035 + .02 * tf) * (1 - t * .85); })), P.lum(th) > .8 ? P.shade(th, -.06) : P.shade(th, -.12), { sh: .3, small: true }); }
    if (M.curl) { var cb = lp(eN.tp, eN.base, .55), cm = [cb[0] - r * .1, cb[1] - r * .3]; flatPiece(out, HP(P.tube(P.spline([lp(eN.tp, eN.base, .02), cm, cb], 4, true), function (t) { return r * (.1 - .04 * t); })), P.shade(coatHex(M, 'head', .6, -1), .14), { sh: .7, small: true }); }
    if ((M.fluff > .5 || tf >= .75)) for (var k0 = 0; k0 < 2; k0++) { var bb0 = lp(eN.base, eN.tp, .15 + k0 * .15), tt0 = [bb0[0] + r * (.14 + .04 * k0), bb0[1] - r * (.06 + .05 * k0)];
      flatPiece(out, HP(P.tube([bb0, tt0], function (t) { return .035 * r * (1 - t * .8); })), P.shade(M.L.white, -.02), { sh: .3, small: true }); }
    // the eye: one, almond from the side; size, shape, tilt and colour from the genes; the lid is the mood
    var lift = M.L.dark ? .07 : 0, esz = F.eyeSize / 4, shp = F.eyeShape / 4 * (1 - .7 * kf), etl = F.eyeTilt / 4 * (1 - .6 * kf);
    var re = Math.max(r * (.2 + .08 * esz) * (1 + .16 * kf), 2.9 / (_.curK || 99)), ex = rx * (.4 + .06 * mz) - .13 * rx * kf, ey = -.14 * ry + .08 * ry * kf;
    if (!M.ap.eyes.open) eyes = 'closed';
    if (kit && eyes !== 'closed' && eyes !== 'sleepy') eyes = 'round';
    var lid = { open: .05, round: .02, oval: .1, slit: .2, sleepy: .44, closed: 1 }[eyes]; if (lid === undefined) lid = .08;
    var pupilW = { round: .66, open: .48, oval: .4, slit: .14, sleepy: .3, closed: 0 }[eyes]; if (pupilW === undefined) pupilW = .42; if (kit && eyes !== 'closed') pupilW = Math.max(pupilW, .52);
    var rxe = re * (.66 + .08 * kf), rye = re * (1 - .3 * shp), tilt = -(.06 + .16 * etl), cE = Math.cos(tilt), sE = Math.sin(tilt), ec = M.L.eyeR;
    function E(x, y) { return H(ex + x * cE - y * sE, ey + x * sE + y * cE); }
    function shape(sx, sy, ox, oy, n) { var o = []; n = n || 22; for (var i = 0; i < n; i++) { var t = i / n * TAU, c = Math.cos(t), s = Math.sin(t), pt = c > 0 ? 1 + .18 * c * (1 - shp * .5) : 1; o.push(E(ox + c * rxe * sx * pt, oy + s * rye * sy * (1 - .38 * shp * c * c))); } return o; }
    var here = coatHex(M, 'head', .3, ey / ry - .25), rim = P.lum(here) < .35 ? P.shade(here, -.45) : P.mix(here, INK, .55);
    if (eyes !== 'closed') {
      flatPiece(out, shape(1.2 - .08 * kf, 1.22 - .08 * kf, 0, 0), rim, { sh: .5, small: true, face: true, tag: 'eye' });
      flatPiece(out, shape(1, 1, 0, 0), ec, { sh: .3, small: true, face: true, tag: 'eye' });
      flatPiece(out, shape(.62, .5, rxe * .1, rye * .32), P.shade(ec, .3), { sh: 0, small: true, face: true });
      var pw = pupilW * rxe * .85, phh = rye * (pupilW > .55 ? pupilW * 1.08 : .9), pp = [];
      for (var i = 0; i < 18; i++) { var t = i / 18 * TAU, c = Math.cos(t), s = Math.sin(t); pp.push(E(rxe * .12 + c * pw * (pupilW < .3 ? (1 - .2 * s * s) : 1), s * phh)); }
      flatPiece(out, pp, PUPIL, { sh: .35, small: true, face: true });
      var hl = []; for (var j = 0; j < 10; j++) { var t2 = j / 10 * TAU; hl.push(E(rxe * .3 + Math.cos(t2) * re * .16, -rye * .36 + Math.sin(t2) * re * .14)); }
      flatPiece(out, hl, '#fffbf0', { sh: .2, small: true, face: true });
    }
    var lidPts = [], N = 14, yl = -rye + 2 * rye * lid;
    for (var k = 0; k <= N; k++) { var tt = PI + k / N * PI; lidPts.push(E(Math.cos(tt) * rxe * 1.3, Math.sin(tt) * rye * 1.3 - rye * .05)); }
    for (var k2 = 0; k2 <= N; k2++) { var x = rxe * 1.3 - k2 / N * rxe * 2.6, xn = x / (rxe * 1.3); lidPts.push(E(x, Math.min(rye * 1.3, yl + (1 - xn * xn) * rye * .36 - rye * .12))); }
    if (eyes !== 'round') flatPiece(out, lidPts, P.shade(here, .03 + lift), { sh: eyes === 'closed' ? .35 : .6, small: true, face: true, tag: 'eye' });
    if (eyes === 'closed') { var cs = []; for (var q0 = 0; q0 <= 10; q0++) { var xq = -rxe * 1.05 + q0 / 10 * rxe * 2.1, xm = xq / (rxe * 1.05); cs.push(E(xq, rye * .5 + (1 - xm * xm) * rye * .45)); }
      for (var q2 = 10; q2 >= 0; q2--) { var xq2 = -rxe * .95 + q2 / 10 * rxe * 1.9, xm2 = xq2 / (rxe * .95); cs.push(E(xq2, rye * .5 + (1 - xm2 * xm2) * rye * .45 - re * .14 * (1 - xm2 * xm2))); }
      flatPiece(out, cs, M.L.dark ? P.shade(M.L.base, .35) : INK, { sh: .2, small: true, face: true }); }
    // muzzle: the whisker pad, the chin, the nose leather at the tip, the mouth line
    var chinHex = P.shade(coatHex(M, 'head', .1, .85), lift), padHex = P.shade(coatHex(M, 'head', .15, .45), .08 + lift);
    flatPiece(out, HP(P.ellipse((.64 + .1 * mz + jb) * rx, (.72 + .05 * mz) * ry, r * (.16 + .03 * kf), r * (.08 + .03 * mz + .02 * kf), .25, 14)), P.shade(chinHex, -.09), { sh: .6, small: true, face: true, tag: 'chin' });
    var pdx = fr - .2 * rx, pdy = .4 * ry, prx = r * (.19 + .04 * mz) * (1 - .15 * kf), pry = r * (.11 + .04 * mz) * (1 - .15 * kf);
    flatPiece(out, HP(P.ellipse(pdx, pdy, prx, pry, .15, 16)), padHex, { sh: .7, small: true, face: true });
    var nw = r * (.09 + .07 * nsz) * (1 - .2 * kf), nh = r * (.1 + .05 * nsz + .03 * ns) * (1 - .2 * kf);
    flatPiece(out, HP(P.spline([[fr - nw * 1.1, .14 * ry - nh * .45], [fr - nw * .2, .12 * ry - nh * .55], [fr + r * .02, .18 * ry - nh * .1 * (1 - ns)], [fr - r * .005, .18 * ry + nh * .5], [fr - nw * .7, .18 * ry + nh * .38]], 3)), M.L.nose, { sh: .6, small: true, face: true, tag: 'nose' });
    var mcol = M.L.dark ? P.shade(M.L.base, .38) : P.mix(padHex, INK, .62), mw = r * .03 * (1 - .2 * kf), my = .52 * ry;
    if (opt.mouth === 'open') flatPiece(out, HP(P.ellipse(fr - .22 * rx, my + pry * .4, rx * .14, pry * .7, .2, 14)), '#b85a62', { sh: .3, small: true, face: true });
    flatPiece(out, HP(P.tube(P.spline([[fr - .03 * rx, .18 * ry + nh * .5], [fr - .06 * rx, my - .04 * ry], [fr - .2 * rx, my + .03 * ry], [fr - .36 * rx, my - .02 * ry]], 4, true), function (t) { return mw * (1 - .4 * t); })), mcol, { sh: 0, small: true, face: true, tag: 'mouth' });
    if (opt.tongue) flatPiece(out, HP(P.ellipse(fr - .12 * rx, my + pry * .4, rx * .07, pry * .5, .3, 12)), '#d9787c', { sh: .3, small: true, face: true });
    // whiskers: from the pad, fanning forward; count and length from the genes; a curly coat curls them
    var nWh = 2 + Math.round(M.body.whisk * 2.2), wl = r * (.8 + .5 * M.body.whisk) * (1 - .25 * kf);
    for (var w0 = 0; w0 < nWh; w0++) {
      var a0 = -.32 + w0 * (.55 / Math.max(1, nWh - 1)), L = wl * (1 - .1 * Math.abs(w0 - (nWh - 1) / 2)), x0 = pdx + prx * .2, y0 = pdy - pry * .3 + w0 * pry * .6 / Math.max(1, nWh - 1), bend = M.rex ? .55 : .12;
      var pl = [[x0, y0], [x0 + L * .5 * Math.cos(a0), y0 + L * .5 * Math.sin(a0)], [x0 + L * Math.cos(a0 + bend), y0 + L * Math.sin(a0 + bend * 1.2)]];
      if (M.rex) { L *= .7; pl.push([x0 + L * 1.05 * Math.cos(a0 + 1.4), y0 + L * 1.05 * Math.sin(a0 + 1.4)]); pl = P.spline(pl, 3, true); }
      flatPiece(out, HP(P.tube(pl, function (t) { return r * .022 * (1 - .75 * t); })), M.L.dark || P.lum(M.L.base) < .55 ? '#fbf4e4' : '#fffdf7', { sh: .5, small: true, face: true, tag: 'whisker' });
    }
  }

  /* ---------------- dimensions ---------------- */
  function dims(M) {
    var B = M.body, kf = M.kf;
    var yf = M.yf || 0, b = B.build * (1 - .55 * yf);
    /* round 4: a kitten is a big head with big eyes on a small round body, short legs and a short pointed tail held up */
    return { b: b, wF: (.86 + .38 * b) * (1 + .16 * M.fluff) * (1 + .08 * kf), bs: (1 - .32 * kf) * (1 - .06 * yf), hs: .82 + .36 * kf + .07 * yf, lg: (.84 + .34 * B.legs) * (1 - .42 * kf) * (1 + .32 * yf), fl: M.fluff,
      tl: (1.7 + 1.9 * B.tailLen) * (1 - .58 * kf) * (1 + .1 * yf), tc: kf > .5 ? Math.max(B.carry, .72) : B.carry, kf: kf, yf: yf };
  }
  function eyesFor(n, def) { return n.eyes === 'closed' ? 'closed' : n.eyes === 'half' ? 'sleepy' : def; }
  function tauFor(n, def) { return n.head === 'front' ? 0 : n.head === '34' ? .5 : n.head === 'profile' ? .95 : def; }

  var POSES = {};
  /* SIT, facing front: tapered forelegs with toe cuts, a chest between them, haunches with long hind feet */
  POSES.sit = function (M, D, n) {
    var out = [], bs = D.bs, H = 2.75 * bs, hw = (1.1 + .5 * D.b) * bs * (1 + .12 * D.fl), cw = (.72 + .3 * D.b) * bs * (1 + .1 * D.fl);
    var lowTail = D.tc < .5;
    var widthAt = function (s) { return cw + (hw - cw) * sm(0, 1, s); };
    var bmap = function (x, y, o2) { var s = cl((y + H) / H); o2[0] = .05 + s * .5; o2[1] = cl(1 - 1.75 * Math.abs(x) / widthAt(s), -1.2, 1.2); return o2; };
    if (!lowTail) tail(M, out, D, [hw * .6, -.3 * bs], [[0, 0], [.5, -.4], [.75, -1.3], [.55, -2.1], [.2, -2.3]], D.tl * .95, { shade: .1 });
    var body = P.spline([[0, -H], [cw * .85, -H * .94], [cw * 1.05, -H * .7], [hw * .9, -H * .36], [hw, -H * .1], [hw * .74, 0], [-hw * .74, 0], [-hw, -H * .1], [-hw * .9, -H * .36], [-cw * 1.05, -H * .7], [-cw * .85, -H * .94]], 6);
    coatPiece(out, body, 'body', bmap, { fringe: D.fl * .15, tag: 'body' });
    [-1, 1].forEach(function (s) {
      coatPiece(out, P.ellipse(s * hw * .66, -H * .24, .5 * bs * D.wF, .56 * bs, s * .3, 22), 'body', haunchMap(M, bmap, s * hw * .66, -H * .24, .5 * bs * D.wF, .56 * bs, s * .3, -s), { fringe: D.fl * .13, tag: 'haunch' });
      // the hind foot lies forward, beside the forelegs, toes to the front
      coatPiece(out, orient(pawPts(s * hw * .74, -.1 * bs, .27 * bs * (M.poly && M.polyAll ? 1.2 : 1), .12 * bs, 'front', 1, toesOf(M, true) - 1), 1), 'leg', constMap(1, 0), { hind: true, tag: 'paw' });
    });
    coatPiece(out, P.ellipse(0, -H * .64, cw * .5, H * .2, 0, 18), 'body', bmap, { tag: 'chest' });
    /* round 4, forelegs from the front: a rounded shoulder joining the chest, the elbow standing out a little where the leg
       bends, the forearm tapering in to a slim wrist, and neat paws side by side, turned out a touch */
    [-1, 1].forEach(function (s) {
      var w = .2 * bs * (1 + .35 * D.b) * (1 + .3 * M.kf), x0 = s * .3 * bs * D.wF, xw = s * Math.max(w * 1.08, .24 * bs * D.wF);
      coatPiece(out, P.ellipse(x0 * 1.16 + s * w * .5, -H * .43, w * .5, w * .62, 0, 14), 'leg', constMap(.38, 0), { tag: 'leg' });   // the elbow
      leg(M, out, [[x0 * 1.0, -H * .75], [x0 * 1.12, -H * .58], [x0 * 1.16, -H * .42], [lerp(x0 * 1.12, xw, .55), -H * .25], [xw, -.3 * bs], [xw, -.13 * bs]], [w * 1.65, w * 1.35, w * 1.02, w * .8, w * .64, w * .62], false, 0,
        { x: xw + s * w * .14, y: -.1 * bs, w: w * (M.poly ? 1.28 : 1.02), h: .13 * bs, view: 'front', dir: 1, turn: s * .14 });
    });
    if (lowTail) tail(M, out, D, [hw * .55, -.2 * bs], [[0, 0], [.45, .06], [.3, .2], [-.4, .24], [-1.1, .18], [-1.5, .05]], D.tl * .9);
    head(M, out, 0, -H - .4 * D.hs, D.hs, tauFor(n, 0), 0, eyesFor(n, 'open'), { ear: n.ear });
    return out;
  };
  /* SIT, three-quarter, body turned, head toward the viewer */
  function sit34(M, D, n, groom) {
    var out = [], bs = D.bs, H = 2.75 * bs, w = D.wF;
    var sp = [[.3 * bs, -H * .88], [-.35 * bs * w, -H * .55], [-.85 * bs * w, -H * .2]];
    var bmap = spineMap(sp, .75 * bs * w, [.8 * bs, -H * .3]);
    var lowTail = D.tc < .55;
    if (!lowTail) tail(M, out, D, [-1.0 * bs * w, -.25 * bs], [[0, 0], [-.55, -.5], [-.75, -1.4], [-.5, -2.2], [-.1, -2.4]], D.tl * .95, { shade: .1 });
    var fw = .17 * bs * (1 + .3 * D.b);
    leg(M, out, [[.24 * bs, -H * .62], [.2 * bs, -H * .42], [.27 * bs, -H * .22], [.31 * bs, -.26 * bs], [.32 * bs, -.12 * bs]], [fw * 1.3, fw * 1.02, fw * .8, fw * .64, fw * .62], false, .14, { x: .34 * bs, y: -.09 * bs, w: fw * 1.02, h: .11 * bs, view: 'front', dir: 1, turn: .12 });
    var body = P.spline([[.35 * bs, -H], [.85 * bs, -H * .8], [.94 * bs, -H * .45], [.7 * bs, -H * .1], [.4 * bs, 0], [-.85 * bs * w, 0], [-1.22 * bs * w, -H * .18], [-1.12 * bs * w, -H * .5], [-.55 * bs * w, -H * .84], [0, -H * .98]], 6);
    coatPiece(out, body, 'body', bmap, { fringe: D.fl * .15, tag: 'body' });
    coatPiece(out, P.ellipse(-.5 * bs * w, -H * .28, .8 * bs * w, .72 * bs, -.35, 24), 'body', haunchMap(M, bmap, -.5 * bs * w, -H * .28, .8 * bs * w, .72 * bs, -.35, 1), { fringe: D.fl * .14, tag: 'haunch' });
    coatPiece(out, orient(pawPts(.0 * bs, -.11 * bs, .42 * bs, .12 * bs, 'side', 1, toesOf(M, true)), 1), 'leg', constMap(1, 0), { hind: true, tag: 'paw' });
    var hx = .5 * bs + .05, hy = -H - .38 * D.hs;
    if (groom) {
      // the near foreleg raised to the mouth; the head bows to it
      hx = .62 * bs; hy = -H - .22 * D.hs;
      var mouth = [hx + .55 * D.hs, hy + .62 * D.hs], el = [.95 * bs, -H * .38];
      leg(M, out, [[.6 * bs, -H * .62], el, lp(el, mouth, .6), mouth], [fw * 1.35, fw * 1.05, fw * .85, fw * .8], false, 0, { x: mouth[0] + .02, y: mouth[1] - .02, w: fw * 1.05, h: .12 * bs, view: 'side', dir: -1 });
    } else
      { coatPiece(out, P.ellipse(.5 * bs, -H * .4, fw * .55, fw * .7, 0, 14), 'leg', constMap(.38, 0), { tag: 'leg' });   // the elbow, back toward the body
        leg(M, out, [[.6 * bs, -H * .66], [.58 * bs, -H * .52], [.56 * bs, -H * .4], [.66 * bs, -H * .22], [.72 * bs, -.28 * bs], [.74 * bs, -.13 * bs]], [fw * 1.6, fw * 1.35, fw * 1.05, fw * .82, fw * .66, fw * .64], false, 0, { x: .77 * bs, y: -.1 * bs, w: fw * (M.poly ? 1.3 : 1.08), h: .12 * bs, view: 'front', dir: 1, turn: .14 }); }
    if (lowTail) tail(M, out, D, [-1.05 * bs * w, -.18 * bs], [[0, 0], [-.3, .12], [.2, .22], [1.0, .2], [1.6, .05], [1.8, -.2]], D.tl * .95);
    if (groom) { var o2 = []; head(M, o2, hx, hy, D.hs, .55, .32, 'closed', { tongue: true, ear: n.ear }); var paw = out.pop(); out.push.apply(out, o2); out.push(paw); }
    else head(M, out, hx, hy, D.hs, tauFor(n, .5), 0, eyesFor(n, 'oval'), { ear: n.ear });
    return out;
  }
  POSES.sit34 = function (M, D, n) { return sit34(M, D, n, false); };
  POSES.groom = function (M, D, n) { return sit34(M, D, n, true); };
  POSES.loaf = function (M, D, n) {
    var out = [], bs = D.bs, Lb = (1.6 + .35 * D.b) * bs * (1 + .08 * D.fl), Hb = (1.3 + .3 * D.b) * bs * (1 + .1 * D.fl);
    var sp = [[Lb * .75, -Hb * .52], [0, -Hb * .55], [-Lb * .85, -Hb * .45]];
    var bmap = spineMap(sp, Hb * .5, [0, 0]);
    if (M.body.bob) tail(M, out, D, [-Lb * .95, -Hb * .4], [[0, 0], [-.3, -.2], [-.5, -.3]], .5);
    var body = P.spline([[Lb, -.12], [Lb * .95, -Hb * .55], [Lb * .55, -Hb * .96], [0, -Hb], [-Lb * .6, -Hb * .93], [-Lb * .98, -Hb * .6], [-Lb, -.18 * bs], [-Lb * .7, 0], [Lb * .7, 0]], 6);
    coatPiece(out, body, 'body', bmap, { fringe: D.fl * .15, tag: 'body' });
    coatPiece(out, P.ellipse(-Lb * .48, -Hb * .4, Lb * .44, Hb * .4, 0, 22), 'body', haunchMap(M, bmap, -Lb * .48, -Hb * .4, Lb * .44, Hb * .4, 0, 1), { fringe: D.fl * .13, tag: 'haunch' });
    [Lb * .9, Lb * .64].forEach(function (x, i) { coatPiece(out, orient(pawPts(x, -.09 * bs, .2 * bs, .09 * bs, 'front', 1, 3), 1), 'leg', constMap(1, 0), { tag: 'paw', shade: i ? .1 : 0 }); });
    if (!M.body.bob) tail(M, out, D, [-Lb * .92, -.22 * bs], [[0, 0], [.3, .2], [1.0, .26], [1.8, .22], [2.3, .12]], Math.min(D.tl, Lb * 1.6));
    head(M, out, Lb * .62, -Hb + .02, D.hs, tauFor(n, .3), 0, eyesFor(n, 'sleepy'), { ear: n.ear });
    return out;
  };
  POSES.curl = function (M, D, n) {
    var out = [], bs = D.bs, rx = (1.5 + .3 * D.b) * bs * (1 + .08 * D.fl), ry = (.95 + .2 * D.b) * bs * (1 + .1 * D.fl), cy = -ry * .95;
    var bmap = function (x, y, o2) { var X = x / rx, Y = (y - cy) / ry, rr = Math.hypot(X, Y), an = Math.atan2(Y, X); o2[0] = cl((an + PI) / (1.6 * PI)); o2[1] = cl(1 - 2 * rr * .9, -1.2, 1.2); return o2; };
    var body = P.spline([[rx, cy - ry * .05], [rx * .8, cy - ry * .75], [0, cy - ry], [-rx * .75, cy - ry * .8], [-rx, cy], [-rx * .7, -.02], [rx * .7, -.02]], 7);
    coatPiece(out, body, 'body', bmap, { fringe: D.fl * .15, tag: 'body' });
    coatPiece(out, P.ellipse(rx * .38, cy - ry * .12, rx * .5, ry * .58, .3, 22), 'body', bmap, { fringe: D.fl * .13, tag: 'haunch' });
    head(M, out, -rx * .5, cy + ry * .12, D.hs * .95, -.15, -.32, 'closed', { ear: n.ear, noRuff: true });
    if (!M.body.bob) tail(M, out, D, [rx * .9, -.3 * bs], [[0, 0], [-.2, .25], [-1.0, .32], [-1.9, .2], [-2.4, -.15]], Math.min(D.tl, rx * 1.9));
    else tail(M, out, D, [rx * .85, cy + ry * .2], [[0, 0], [-.2, .2], [-.4, .3]], .5);
    var px = -rx * .02, py = -.3 * bs, pr = .27 * bs;
    coatPiece(out, P.ellipse(px, py, pr * 1.15, pr * .85, -.2, 18), 'leg', constMap(1, 0), { tag: 'paw' });
    var bean = M.L.dark ? P.shade(M.L.base, .25) : M.L.pads;
    if (!n.small) {
      flatPiece(out, P.ellipse(px + pr * .1, py + pr * .18, pr * .42, pr * .3, -.2, 12), bean, { sh: .4, small: true, face: true });
      var nt = toesOf(M, false); for (var i = 0; i < nt; i++) { var a = -2.6 + i * (1.5 / (nt - 1)); flatPiece(out, P.ellipse(px + pr * .1 + Math.cos(a) * pr * .62, py + pr * .12 + Math.sin(a) * pr * .52, pr * .14, pr * .12, 0, 9), bean, { sh: .35, small: true, face: true }); }
    }
    return out;
  };

  /* ---------------- standing poses: one side-view body, legs placed by two-bone IK ---------------- */
  function sideCat(M, D, n, q) {
    var out = [], bs = D.bs, lg = D.lg, T = (.62 + .24 * D.b) * bs * (1 + .25 * D.kf) * (1 + .12 * D.fl), hs = D.hs;
    var S = q.S, Hp = q.Hp, mid = lp(S, Hp, .5), arch = q.arch || 0, tuck = q.tuck || 0;
    var hx = q.head[0], hy = q.head[1], tau = q.tau, hrot = q.hrot || 0;
    var legF = 1.45 * lg * bs, legH = 1.5 * lg * bs;
    var fa1 = .5 * legF, fa2 = .5 * legF, fp = .22 * legF, ha1 = .55 * legH, ha2 = .55 * legH, hm = .42 * legH;
    var fwid = .16 * bs * (1 + .3 * D.b) * (1 + .25 * D.kf), hwid = .17 * bs * (1 + .3 * D.b) * (1 + .25 * D.kf);
    function front(F, swing, shade, far) {
      var J = [S[0] + .08 * bs, S[1] + .32 * T], s = swing || 0;
      var Wr = [F[0] - .05 * bs + .22 * legF * s, F[1] - fp * (1 - .35 * s)];
      var E = ik(J, Wr, fa1, fa2, 1), top = [J[0] + .05, J[1] - .55 * T];
      coatPiece(out, P.ellipse(E[0] - fwid * .55, E[1] - fwid * .1, fwid * .6, fwid * .72, 0, 14), 'leg', constMap(.4, 0), { shade: shade, tag: 'leg' });   /* the elbow, pointing back */
      var paw = { x: F[0] + .07 * bs - .06 * s, y: F[1] - .06 * bs, w: fwid * (M.poly ? 1.4 : 1.2), h: .1 * bs, view: 'side', dir: s > .5 ? -1 : 1 };
      leg(M, out, [top, J, E, Wr, [F[0] + .02 * bs, F[1] - .07 * bs]], [fwid * (far ? 1.6 : 1.9), fwid * 1.5, fwid * 1.1, fwid * .7, fwid * .72], false, shade, paw);
    }
    function hind(F, swing, shade, far) {
      var J = [Hp[0], Hp[1] + .15 * T], s = swing || 0;
      var K2 = [F[0] - .22 * legH - .12 * legH * s, F[1] - hm * (1 - .3 * s)];
      var K1 = ik(J, K2, ha1, ha2, -1), top = [J[0] - .1, J[1] - .62 * T];
      var paw = { x: F[0] + .05 * bs, y: F[1] - .06 * bs, w: hwid * (M.poly && M.polyAll ? 1.45 : 1.25), h: .1 * bs, view: 'side', dir: 1 };
      leg(M, out, [top, J, K1, K2, [F[0] - .01, F[1] - .07 * bs]], [T * (far ? .62 : .78) * D.wF / 1.1, T * .55, hwid * 1.25, hwid * .82, hwid * .78], true, shade, paw);
    }
    var tb = [Hp[0] - .45 * T, Hp[1] - .45 * T];
    var tshape = q.tail;
    if (q.tailBehind !== false) tail(M, out, D, tb, tshape, D.tl * (q.tailLen || 1), { shade: 0 });
    front(q.ff, q.ffs, .16, true); hind(q.fh, q.fhs, .16, true);
    // the body with the neck: one paper shape from the head down to the rump
    var nb = [hx - .3 * hs, hy + .35 * hs];
    var ctrl = [[S[0] + .55 * T, S[1] + .15 * T], [hx + .05 * hs, hy + .7 * hs], [hx - .55 * hs, hy - .05 * hs], [S[0] - .1, S[1] - T * .98],
      [mid[0], Math.min(S[1], Hp[1]) - T * .92 - arch], [Hp[0] + .2, Hp[1] - T * 1.0], [Hp[0] - .5 * T, Hp[1] - .15 * T], [Hp[0] - .2 * T, Hp[1] + .7 * T],
      [mid[0] - .1, Math.max(S[1], Hp[1]) + T * .88 - tuck], [S[0] + .1, S[1] + T * .95]];
    var bmap = spineMap([nb, S, mid, Hp], T, [mid[0], mid[1] + T]);
    coatPiece(out, P.spline(ctrl, 6), 'body', bmap, { fringe: D.fl * .16, tag: 'body' });
    hind(q.nh, q.nhs, 0, false); front(q.nf, q.nfs, 0, false);
    if (q.tailBehind === false) tail(M, out, D, tb, tshape, D.tl * (q.tailLen || 1), { shade: 0 });
    head(M, out, hx, hy, hs, tau, hrot, q.eyes, { ear: n.ear, mouth: q.mouth });
    return out;
  }
  function stancePos(D) {
    var bs = D.bs, lg = D.lg, T = (.62 + .24 * D.b) * bs * (1 + .25 * D.kf) * (1 + .12 * D.fl), legF = 1.45 * lg * bs, legH = 1.5 * lg * bs, L = (1.05 + .2 * D.b) * bs;
    return { T: T, legF: legF, legH: legH, xs: L, xr: -L * 1.05, ys: -1.1 * legF - .32 * T, yr: -1.12 * legH - .15 * T };
  }
  var WALK_N = 8;
  function walkFoot(t, off, stride, lift) {
    var ph = ((t + off) % 1 + 1) % 1, duty = .6, u;
    if (ph < duty) { u = ph / duty; return { x: stride / 2 - u * stride, y: 0, s: 0 }; }
    u = (ph - duty) / (1 - duty); var e = u * u * (3 - 2 * u); return { x: -stride / 2 + e * stride, y: -lift * Math.sin(PI * u), s: Math.sin(PI * u) };
  }
  POSES.walk = function (M, D, n) {
    var p = stancePos(D), t = (n.frame || 0) / WALK_N, bob = .045 * p.legF * Math.cos(t * 4 * PI), str = .95 * p.legF, lift = .3 * p.legF;
    var nh = walkFoot(t, 0, str, lift), nf = walkFoot(t, .75, str, lift), fh = walkFoot(t, .5, str, lift), ff = walkFoot(t, .25, str, lift);
    var S = [p.xs, p.ys + bob], Hp = [p.xr, p.yr + bob * .8], hs = D.hs;
    var head = [p.xs + .75 * D.bs + .3 * hs, S[1] - p.T * .7 - .55 * hs + bob * .6];
    return sideCat(M, D, n, { S: S, Hp: Hp, head: head, tau: tauFor(n, .75), eyes: eyesFor(n, 'open'), tail: tailFor(D, 'carriage', 1, .1 * Math.sin(t * TAU)),
      nf: [p.xs + .05 + nf.x, nf.y], nfs: nf.s, ff: [p.xs + .2 + ff.x, ff.y], ffs: ff.s, nh: [p.xr + .05 + nh.x, nh.y], nhs: nh.s, fh: [p.xr + .2 + fh.x, fh.y], fhs: fh.s });
  };
  POSES.stand = function (M, D, n) {
    var p = stancePos(D), S = [p.xs, p.ys], Hp = [p.xr, p.yr], hs = D.hs;
    return sideCat(M, D, n, { S: S, Hp: Hp, head: [p.xs + .7 * D.bs + .25 * hs, S[1] - p.T * .8 - .6 * hs], tau: tauFor(n, .45), eyes: eyesFor(n, 'open'), tail: tailFor(D, 'carriage', 1, 0),
      nf: [p.xs + .12, 0], ff: [p.xs - .1, 0], nh: [p.xr + .2, 0], fh: [p.xr - .05, 0] });
  };
  POSES.greet = function (M, D, n) {
    var p = stancePos(D), S = [p.xs, p.ys - .05], Hp = [p.xr, p.yr], hs = D.hs;
    return sideCat(M, D, n, { S: S, Hp: Hp, head: [p.xs + .6 * D.bs + .25 * hs, S[1] - p.T * 1.0 - .75 * hs], tau: tauFor(n, .3), hrot: -.12, eyes: eyesFor(n, 'round'), arch: .06,
      tail: tailFor(D, 'up', 1, .08), tailLen: 1.05, mouth: (n.frame || 0) % 2 ? 'open' : null,
      nf: [p.xs + .3, -.12 * p.legF], nfs: .55, ff: [p.xs - .05, 0], nh: [p.xr + .15, 0], fh: [p.xr - .05, 0] });
  };
  POSES.stretch = function (M, D, n) {
    var p = stancePos(D), S = [p.xs + .1, -.7 * p.legF], Hp = [p.xr + .15, p.yr - .1], hs = D.hs;
    return sideCat(M, D, n, { S: S, Hp: Hp, head: [p.xs + .85 * D.bs + .3 * hs, -.55 * hs - .25], tau: tauFor(n, .7), hrot: .1, eyes: eyesFor(n, 'closed'), tuck: -.05,
      tail: turnShape(tailFor(D, 'up', 1, 0), -.5), tailLen: .95, mouth: 'open',
      nf: [p.xs + 1.45 * p.legF, 0], ff: [p.xs + 1.25 * p.legF, 0], nh: [p.xr + .1, 0], fh: [p.xr - .12, 0] });
  };
  /* POUNCE: crouch, wiggle, spring, land; kittens go on and tumble */
  POSES.pounce = function (M, D, n) {
    var p = stancePos(D), f = n.frame || 0, hs = D.hs, lf = p.legF, lh = p.legH, q;
    if (f >= 4) return tumble(M, D, n, f - 4);
    if (f === 0 || f === 1) {
      var w = f ? .12 : 0;
      q = { S: [p.xs, -.62 * lf], Hp: [p.xr - .1, -.78 * lh - w * lh], head: [p.xs + .85 * D.bs + .3 * hs, -.62 * lf - .45 * hs], tau: tauFor(n, .85), eyes: eyesFor(n, 'round'),
        tail: turnShape(tailFor(D, 'low', 1, 0), f ? -.35 : .1), nf: [p.xs + .35, 0], ff: [p.xs + .2, 0], nh: [p.xr + .35 - w, 0], fh: [p.xr + .2 + w, 0] };
    } else if (f === 2) {
      q = { S: [p.xs + .4, p.ys - .55 * lf], Hp: [p.xr + .1, p.yr - .15 * lh], head: [p.xs + 1.15 * D.bs + .35 * hs, p.ys - .55 * lf - p.T * .5 - .45 * hs], tau: tauFor(n, .85), eyes: eyesFor(n, 'round'), hrot: -.15,
        tail: turnShape(tailFor(D, 'low', 1, 0), -.25), nf: [p.xs + 1.25 * lf, -.75 * lf], nfs: .2, ff: [p.xs + 1.05 * lf, -.6 * lf], ffs: .3, nh: [p.xr - .55 * lh, 0], fh: [p.xr - .35 * lh, -.05] };
    } else {
      q = { S: [p.xs + .2, -.75 * lf], Hp: [p.xr + .05, p.yr - .3 * lh], head: [p.xs + .9 * D.bs + .3 * hs, -.75 * lf - .5 * hs], tau: tauFor(n, .85), eyes: eyesFor(n, 'round'), hrot: .12,
        tail: turnShape(tailFor(D, 'carriage', 1, 0), .3), nf: [p.xs + .55 * lf, 0], ff: [p.xs + .4 * lf, 0], nh: [p.xr + .4 * lh, -.35 * lh], nhs: .6, fh: [p.xr + .25 * lh, -.3 * lh], fhs: .6 };
    }
    return sideCat(M, D, n, q);
  };
  /* the kitten's tumble: the standing kitten rolled onto its side, then onto its back, paws in the air */
  function tumble(M, D, n, f) {
    var p = stancePos(D), lf = p.legF;
    var pcs = sideCat(M, D, n, { S: [p.xs, p.ys], Hp: [p.xr, p.yr], head: [p.xs + .7 * D.bs + .25 * D.hs, p.ys - p.T * .6 - .5 * D.hs], tau: .3, eyes: 'round', mouth: 'open',
      tail: tailFor(D, 'carriage', 1, .6), nf: [p.xs + .35, -.3 * lf], nfs: .9, ff: [p.xs + .05, -.25 * lf], ffs: .9, nh: [p.xr + .4, -.3 * lf], nhs: .8, fh: [p.xr + .1, -.2 * lf], fhs: .8 });
    var ang = f ? PI * .92 : PI * .55, all = []; pcs.forEach(function (pc) { pc.polys.forEach(function (pl) { all = all.concat(pl); }); });
    var bb = bboxOf(all), cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2, c = Math.cos(ang), s = Math.sin(ang);
    function R(q) { var x = q[0] - cx, y = q[1] - cy; return [x * c - y * s, x * s + y * c]; }
    var rot = []; pcs.forEach(function (pc) { pc.polys = pc.polys.map(function (pl) { var r = pl.map(R); rot = rot.concat(r); return r; });
      if (pc.map) { var m0 = pc.map; pc.map = function (x, y, o) { var X = x * c + y * s, Y = -x * s + y * c; return m0(X + cx, Y + cy, o); }; } });
    var bb2 = bboxOf(rot), dy = -bb2[3]; pcs.forEach(function (pc) { pc.polys = pc.polys.map(function (pl) { return pl.map(function (q) { return [q[0], q[1] + dy]; }); });
      if (pc.map) { var m1 = pc.map; pc.map = function (x, y, o) { return m1(x, y - dy, o); }; } });
    return pcs;
  }

  /* ---------------- plan, silhouette, sliced drawing ---------------- */
  function bboxOf(pts) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (var i = 0; i < pts.length; i++) { var q = pts[i]; if (q[0] < x0) x0 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[0] > x1) x1 = q[0]; if (q[1] > y1) y1 = q[1]; } return [x0, y0, x1, y1]; }
  function frames(pose, age) { return pose === 'walk' ? WALK_N : pose === 'pounce' ? (age < 150 ? 6 : 4) : pose === 'greet' ? 2 : 1; }
  function plan(cat, n) {
    var M = model(cat, n), D = dims(M), sz = .3 + .7 * M.ap.size, pcs = (POSES[n.pose] || POSES.sit)(M, D, n), all = [];
    pcs.forEach(function (pc) { pc.polys = pc.polys.map(function (pl) { return pl.map(function (q) { return [q[0] * sz, q[1] * sz]; }); });
      if (pc.map) { var m0 = pc.map; pc.map = function (x, y, o) { return m0(x / sz, y / sz, o); }; }
      pc.polys.forEach(function (pl) { all = all.concat(pl); }); });
    var bb = bboxOf(all), mg = .06 + .25 * M.fluff; bb = [bb[0] - mg, bb[1] - mg, bb[2] + mg, Math.max(bb[3], 0) + .04];
    return { M: M, pieces: pcs, bbox: bb, sz: sz, pose: n.pose };
  }
  function toPx(pl, G, sx) { var o = new Array(pl.length); for (var i = 0; i < pl.length; i++) o[i] = [G.ox + sx * pl[i][0] * G.k, G.oy + pl[i][1] * G.k]; return o; }
  function traceAll(ctx, polys) { ctx.beginPath(); for (var j = 0; j < polys.length; j++) { var p = polys[j]; ctx.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); } }
  function silhouette(g, plan, G, n) {
    var sx = n.flip ? -1 : 1, M = plan.M; g.save();
    plan.pieces.forEach(function (pc) { if (pc.face && G.k < 30) return; traceAll(g, pc.polys.map(function (pl) { return toPx(pl, G, sx); })); g.fillStyle = pc.kind === 'flat' ? pc.col : P.shade(M.L.base, pc.tag === 'leg' ? .05 : 0); g.globalAlpha = .9; g.fill(); });
    g.restore();
  }
  /* the real drawing as a list of small steps (each well under 8 ms for a sprite up to about 200 px) */
  function steps(ctx, plan, G, n) {
    var M = plan.M, pcs = plan.pieces, k = G.k, sx = n.flip ? -1 : 1, s = Math.max(.45, Math.min(2.2, k / 34)), seedBase = M.id + plan.pose + (n.frame || 0);
    var step = Math.max(1.6, Math.min(6.5, k * .1)), amp = Math.max(.2, Math.min(.75, k * .012)), wander = Math.max(.25, Math.min(1.5, k * .024));
    var out = [];
    function cutGroup(i0, i1) { out.push(function () {
      _.curK = k;
      pcs.slice(i0, i1).forEach(function (pc, j0) { var idx = i0 + j0;
        pc.px = pc.polys.map(function (pl, j) {
          var pts = toPx(pl, G, sx);
          if (pc.kind === 'coat' && pc.fringe > 0) pts = P.fringe(pts, seedBase + idx + '/' + j, pc.fringe * k, pc.fmask, pc.comb);
          var bb = bboxOf(pts), per = (bb[2] - bb[0] + bb[3] - bb[1]) * 2, st = pc.small ? Math.max(1, Math.min(step, per / 16)) : step;
          var c = P.cut(pts, seedBase + '/' + idx + '/' + j, { step: st, amp: pc.small ? amp * .5 : amp, wander: pc.small ? wander * .35 : wander });
          if (M.rex && pc.kind === 'coat') c = waveEdge(c, Math.max(.6, k * .025), Math.max(3, k * .14));
          return c;
        });
        var all = []; pc.px.forEach(function (p) { all = all.concat(p); }); pc.bb = bboxOf(all);
      }); }); }
    for (var gi = 0; gi < pcs.length; gi += 3) cutGroup(gi, gi + 3);
    out.push(function () {
      if (M.L.rim) { ctx.save(); ctx.fillStyle = P.paperFill(ctx, M.L.rim, 'paper', seedBase + 'rim'); pcs.forEach(function (pc) { if (pc.kind !== 'coat') return; traceAll(ctx, pc.px.map(function (p) { return p.map(function (q) { return [q[0] - .7 * s, q[1] - .9 * s]; }); })); ctx.fill(); }); ctx.restore(); }
    });
    var flatRun = [];
    function flushFlat() { if (!flatRun.length) return; var run = flatRun; flatRun = []; out.push(function () { run.forEach(function (pc) { if (k < 12 && pc.tag === 'whisker') return; if (k < 9 && pc.tag === 'mouth') return; drawFlat(ctx, pc, s, seedBase); }); }); }
    pcs.forEach(function (pc, idx) {
      if (pc.kind === 'flat') { flatRun.push(pc); if (flatRun.length >= 6) flushFlat(); return; }
      flushFlat(); coatSteps(out, ctx, M, pc, idx, G, sx, s, seedBase);
    });
    flushFlat();
    return out;
  }
  function drawFlat(ctx, pc, s, seed) { ctx.save(); traceAll(ctx, pc.px); if (pc.sh > 0) P.shadowOn(ctx, pc.sh * s); ctx.fillStyle = P.paperFill(ctx, pc.col, 'paper', seed + pc.col); ctx.fill(); ctx.restore(); }
  function waveEdge(p, amp, per) {
    var n = p.length, o = [], sg = P.area(p) > 0 ? 1 : -1, acc = 0;
    for (var i = 0; i < n; i++) { var a = p[(i - 1 + n) % n], b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; acc += Math.hypot(p[i][0] - a[0], p[i][1] - a[1]);
      var w = Math.abs(Math.sin(acc / per * PI)) * amp; o.push([p[i][0] + dy / l * sg * w, p[i][1] - dx / l * sg * w]); }
    return o;
  }
  var PIECE_VV = { haunch: .045, leg: .06, paw: .08, tail: .03, ear: -.02, chest: .03, ruff: .06, head: 0 };
  function coatSteps(out, ctx, M, pc, idx, G, sx, s, seedBase) {
    var st = { };
    out.push(function () {
      var L = M.L, vv = PIECE_VV[pc.tag] || 0; if (pc.tag === 'head' && L.dark) vv = .07; if (L.dark) vv *= 1.6;
      var base = P.shade(L.base, vv - pc.shade), bb = pc.bb;
      if (L.dark && (pc.tag === 'leg' || pc.tag === 'haunch' || pc.tag === 'chest' || pc.tag === 'paw')) {   // a dark coat: a lighter rim under near parts, so legs and haunches read
        ctx.save(); ctx.fillStyle = P.paperFill(ctx, L.rim, 'paper', seedBase + 'r' + idx); traceAll(ctx, pc.px.map(function (p) { return p.map(function (q) { return [q[0] - .8 * s, q[1] - 1.0 * s]; }); })); ctx.fill(); ctx.restore();
      }
      ctx.save(); traceAll(ctx, pc.px); P.shadowOn(ctx, s); ctx.fillStyle = P.paperFill(ctx, base, 'paper', seedBase + idx); ctx.fill(); ctx.restore();
      var x0 = Math.floor(bb[0]) - 3, y0 = Math.floor(bb[1]) - 3, w = Math.ceil(bb[2] - bb[0]) + 6, h = Math.ceil(bb[3] - bb[1]) + 6;
      st.ok = w >= 2 && h >= 2; if (!st.ok) return;
      st.x0 = x0; st.y0 = y0; st.w = w; st.h = h; st.base = base; st.n = w * h;
      st.AO = new Float32Array(st.n); st.AW = new Float32Array(st.n);
      st.canvas = document.createElement('canvas'); st.canvas.width = w; st.canvas.height = h; st.g = st.canvas.getContext('2d'); st.img = st.g.createImageData(w, h);
      var TSZ = P.TS, rs = P.rng('tx/' + seedBase + idx); st.tox = Math.floor(rs() * TSZ); st.toy = Math.floor(rs() * TSZ);
      st.tBase = P.texData(base, 'paper'); st.tOrg = M.tort ? P.texData(P.shade(L.org, -pc.shade), M.calico ? 'paper' : 'paint') : null;
      st.tStr = M.tabby ? P.texData(P.shade(L.stripe, -pc.shade), 'paint') : null; st.tOS = M.tabby && M.tort ? P.texData(P.shade(L.orgStripe, -pc.shade), 'paint') : null;
      st.tPt = M.point ? P.texData(P.shade(L.point, -pc.shade), 'paint') : null; st.tRt = L.roots ? P.texData(L.roots, L.salt ? 'paper' : 'paint') : null;
      st.tWh = (M.wg || M.gloves) && L.base !== WHITE ? P.texData(P.shade(L.white, -pc.shade * .6), 'paper') : null;
      st.sdx = Math.max(1, Math.round(.7 * s)); st.sdy = Math.max(1, Math.round(1.2 * s));
      st.rows = Math.max(1, Math.ceil(h / (nSlices - 1)));
    });
    out.push(function () {
      if (!st.ok) return; var x0 = st.x0, y0 = st.y0, w = st.w, h = st.h;
      // only the pixels inside the piece matter: a cheap scanline mask from the cut outline
      var mc = document.createElement('canvas'); mc.width = w; mc.height = h; var mg = mc.getContext('2d'); mg.translate(-x0, -y0); traceAll(mg, pc.px); mg.fillStyle = '#000'; mg.fill();
      var md = mg.getImageData(0, 0, w, h).data; st.mask = new Uint8Array(st.n); for (var i = 0; i < st.n; i++) st.mask[i] = md[i * 4 + 3] > 0 ? 1 : 0;
      // grow the mask by 2 px so cut edges get a colour too
      for (var pass = 0; pass < 2; pass++) { var m2 = st.mask.slice(); for (var yy = 1; yy < h - 1; yy++) for (var xx = 1; xx < w - 1; xx++) { var j = yy * w + xx; if (!m2[j] && (m2[j - 1] || m2[j + 1] || m2[j - w] || m2[j + w])) st.mask[j] = 1; } }
    });
    // rows of the coat, a slice at a time
    var est = []; pc.polys.forEach(function (pl) { est = est.concat(toPx(pl, G, sx)); }); var eb = bboxOf(est), grow = pc.fringe * G.k + 8;
    var ew = eb[2] - eb[0] + 2 * grow, eh = eb[3] - eb[1] + 2 * grow, nSlices = Math.ceil(eh / Math.max(1, Math.floor(3500 / ew))) + 1;
    for (var sl = 0; sl < nSlices; sl++) (function (sl) { out.push(function () { if (!st.ok) return; var r0 = sl * st.rows, r1 = Math.min(st.h, r0 + st.rows); if (r0 < st.h) coatRows(M, pc, st, G, sx, s, r0, r1); }); })(sl);
    out.push(function () {
      if (!st.ok) return; st.g.putImageData(st.img, 0, 0);
      ctx.save(); traceAll(ctx, pc.px); ctx.clip(); ctx.drawImage(st.canvas, 0, 0, st.w, st.h, st.x0, st.y0, st.w, st.h); ctx.restore();
      st.AO = st.AW = st.img = st.mask = null;
    });
  }
  var TMP = [0, 0];
  function coatRows(M, pc, st, G, sx, s, r0, r1) {
    var w = st.w, k = G.k, eps = 2.1 / k * (pc.reg === 'body' ? 1.4 : 1), dd = st.img.data, AO = st.AO, AW = st.AW, TSZ = P.TS;
    var tBase = st.tBase, tOrg = st.tOrg, tStr = st.tStr, tOS = st.tOS, tPt = st.tPt, tRt = st.tRt, tWh = st.tWh, sdx = st.sdx, sdy = st.sdy, cal = M.calico;
    for (var yy = r0; yy < r1; yy++) {
      var ty = ((yy + st.toy) % TSZ) * TSZ;
      for (var xx = 0; xx < w; xx++) {
        var j = yy * w + xx; if (!st.mask[j]) continue;
        var ux = (st.x0 + xx + .5 - G.ox) / (sx * k), uy = (st.y0 + yy + .5 - G.oy) / k;
        pc.map(ux, uy, TMP);
        var c = coatAt(M, pc.reg, TMP[0], TMP[1], pc.hind, eps, k);
        var org = c.org, pat = c.pat * (1 - org), pato = c.pat * org; AO[j] = org; AW[j] = c.wht;
        var ti = (ty + (xx + st.tox) % TSZ) * 4, r = tBase[ti], g = tBase[ti + 1], b = tBase[ti + 2], a, sh;
        if (tOrg && org > 0) { r += (tOrg[ti] - r) * org; g += (tOrg[ti + 1] - g) * org; b += (tOrg[ti + 2] - b) * org; }
        if (cal && xx >= sdx && yy >= sdy) { sh = AO[j - sdy * w - sdx] * (1 - org) * .22; if (sh > 0) { r *= 1 - sh; g *= 1 - sh * 1.1; b *= 1 - sh; } }
        if (tStr && (a = pat) > 0) { r += (tStr[ti] - r) * a; g += (tStr[ti + 1] - g) * a; b += (tStr[ti + 2] - b) * a; }
        if (tOS && (a = pato) > 0) { r += (tOS[ti] - r) * a; g += (tOS[ti + 1] - g) * a; b += (tOS[ti + 2] - b) * a; }
        if (tPt && (a = c.pt) > 0) { r += (tPt[ti] - r) * a; g += (tPt[ti + 1] - g) * a; b += (tPt[ti + 2] - b) * a; }
        if (tRt && (a = c.root) > 0) { r += (tRt[ti] - r) * a; g += (tRt[ti + 1] - g) * a; b += (tRt[ti + 2] - b) * a; }
        if (tWh) { if (xx >= sdx && yy >= sdy) { sh = AW[j - sdy * w - sdx] * (1 - c.wht) * .26; if (sh > 0) { r *= 1 - sh; g *= 1 - sh * 1.1; b *= 1 - sh; } }
          if ((a = c.wht) > 0) { r += (tWh[ti] - r) * a; g += (tWh[ti + 1] - g) * a; b += (tWh[ti + 2] - b) * a; } }
        var q4 = j * 4; dd[q4] = r; dd[q4 + 1] = g; dd[q4 + 2] = b; dd[q4 + 3] = 255;
      }
    }
  }
  /* where a feature sits in a sprite: device-pixel box from the plan's tagged pieces, or null when it is not visible */
  function feature(plan, G, n, key) {
    var M = plan.M, sx = n.flip ? -1 : 1, polys = [];
    function take(test, pick) { plan.pieces.forEach(function (pc) { if (test(pc)) (pick ? pick(pc) : pc.polys).forEach(function (pl) { polys.push(pl); }); }); }
    var coat = function (pc) { return pc.kind === 'coat'; }, body = function (pc) { return pc.tag === 'body' || pc.tag === 'haunch' || pc.tag === 'chest'; };
    var pawsOf = function (pc) { return pc.polys.length > 1 ? pc.polys.slice(1) : pc.tag === 'paw' ? pc.polys : []; };
    if (key === 'ears') take(function (pc) { return pc.tag === 'ear'; });
    else if (key === 'eyes') take(function (pc) { return pc.tag === 'eye'; });
    else if (key === 'nose') take(function (pc) { return pc.tag === 'nose' || pc.tag === 'mouth'; });
    else if (key === 'whiskers') take(function (pc) { return pc.tag === 'whisker'; });
    else if (key === 'tail') take(function (pc) { return pc.tag === 'tail'; });
    else if (key === 'paws') take(function (pc) { return pc.tag === 'leg' || pc.tag === 'paw'; }, pawsOf);
    else if (key === 'coat' || key === 'build') take(coat);
    else if (key === 'pattern') { if (!(M.tabby || M.tort || M.point || M.L.salt)) return null; take(body); }
    else if (key === 'white') { if (M.L.base === '#fcf9f1') take(coat); else if (M.gloves || M.wg && M.wg <= 2) take(function (pc) { return pc.tag === 'leg' || pc.tag === 'paw'; }, pawsOf); else if (M.wg) take(function (pc) { return body(pc) || pc.tag === 'head'; }); else return null; }
    else return null;
    if (!polys.length) return null;
    var all = []; polys.forEach(function (pl) { all = all.concat(toPx(pl, G, sx)); }); var b = bboxOf(all), pad = 2;
    return { x: b[0] - pad, y: b[1] - pad, w: b[2] - b[0] + 2 * pad, h: b[3] - b[1] + 2 * pad };
  }
  _.CAT = { feature: feature, SIT_H: 4.3, frames: frames, plan: plan, silhouette: silhouette, steps: steps, model: model, coatHex: coatHex, POSES: POSES, EYE: EYE };
  SA.walkFrames = WALK_N; SA.pounceFrames = { adult: 4, kitten: 6 }; SA.greetFrames = 2;
})(window);

/* ===== src/sprite.js ===== */
/* SUNSTRAY art kit: the sprite cache. catSprite returns at once (a flat silhouette the first time) and builds the real
   paper cat in idle time, a few milliseconds per slice, so no frame is blocked for more than about 8 ms. */
(function (W) {
  'use strict';
  var SA = W.SunArt, _ = SA._, P = _.P;
  _.engine = function () { var E = W.SunEngine || W.SUNSTRAY; if (!E) throw new Error('SunArt needs the engine (SunEngine or SUNSTRAY) loaded first'); return E; };
  SA.dpr = Math.min(2, W.devicePixelRatio || 1);
  var now = function () { return W.performance ? performance.now() : Date.now(); };
  var POSES = ['sit', 'sit34', 'loaf', 'curl', 'walk', 'stand', 'stretch', 'groom', 'pounce', 'greet'];
  var CACHE = {}, LRU = [], QUEUE = [], LISTEN = [], scheduled = false, STAT = _.stat;
  STAT.sprites = 0; STAT.bytes = 0; STAT.built = 0; STAT.buildMs = 0; STAT.firstMs = null; STAT.maxSliceMs = 0; STAT.maxSliceStep = null;
  SA.CACHE_LIMIT = 80e6;   // bytes of canvas pixels kept; the oldest unused sprites go first

  function ageOf(cat, o) { if (o.ageDays !== undefined && o.ageDays !== null) return o.ageDays; if (cat.born !== undefined && cat.born !== null && o.now) return (o.now - cat.born) / 864e5; return 30; }
  /* the options that change pixels, normalised; ages and temperatures are bucketed so a cache entry lasts */
  function norm(cat, o) {
    o = o || {};
    var pose = POSES.indexOf(o.pose) >= 0 ? o.pose : 'sit', age = Math.max(0, ageOf(cat, o));
    /* GAME days: kitten 0 to 2, young cat 2 to 4, adult from 4 (the director's three ages). Bucketed to a quarter day while
       growing, a day after. bio = the engine's biological age in real days for that game age (see NOTES). */
    var ab = age < 4 ? Math.round(age * 4) / 4 : Math.round(age);
    var t = o.tempC === undefined || o.tempC === null ? null : Math.round(o.tempC / 4) * 4;
    var bio = bioDays(ab), nf = _.CAT.frames(pose, bio);
    return { bio: bio, pose: pose, frame: nf > 1 ? ((o.frame | 0) % nf + nf) % nf : 0, h: Math.round(o.h || 96), ageDays: ab, tempC: t, flip: !!o.flip,
      eyes: o.eyes === 'half' || o.eyes === 'closed' || o.eyes === 'open' ? o.eyes : null, ear: o.ear === 'flick' ? 'flick' : null, head: o.head || null,
      dpr: o.dpr || SA.dpr };
  }
  function bioDays(g) { return g < 2 ? 12 + g / 2 * 88 : g < 4 ? 100 + (g - 2) / 2 * 265 : 365 + (g - 4) * 60; }
  SA.stageOf = function (ageDays) { return ageDays < 2 ? 'kitten' : ageDays < 4 ? 'young' : 'adult'; };
  function keyOf(cat, n) { return [cat.id, cat.seed, cat.g, n.pose, n.frame, n.h, n.ageDays, n.tempC, n.flip ? 1 : 0, n.eyes, n.ear, n.head, n.dpr].join('|'); }
  function canvasFor(plan, n) {
    var k = n.h / _.CAT.SIT_H * n.dpr, pad = Math.ceil(3 * n.dpr + k * .08), b = plan.bbox;
    var w = Math.ceil((b[2] - b[0]) * k) + pad * 2, h = Math.ceil((b[3] - b[1]) * k) + pad * 2;
    var ox = n.flip ? pad + b[2] * k : pad - b[0] * k, oy = pad - b[1] * k;
    return { k: k, w: w, h: h, ox: ox, oy: oy };
  }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  function touch(key) { var i = LRU.indexOf(key); if (i >= 0) LRU.splice(i, 1); LRU.push(key); }
  function evict() {
    while (STAT.bytes > SA.CACHE_LIMIT && LRU.length > 8) { var key = LRU.shift(), e = CACHE[key]; if (!e) continue; if (e.job) { LRU.push(key); continue; }
      STAT.bytes -= e.bytes; STAT.sprites--; delete CACHE[key]; }
  }
  SA.catSprite = function (cat, opts) {
    var n = norm(cat, opts), key = keyOf(cat, n), e = CACHE[key];
    if (e) { touch(key); return e.sprite; }
    var t0 = now(), plan = _.CAT.plan(cat, n), G = canvasFor(plan, n), c = mk(G.w, G.h), g = c.getContext('2d');
    _.CAT.silhouette(g, plan, G, n);
    var spr = { canvas: c, w: G.w / n.dpr, h: G.h / n.dpr, footX: G.ox / n.dpr, footY: G.oy / n.dpr, real: false, pose: n.pose, frame: n.frame, key: key };
    e = CACHE[key] = { sprite: spr, plan: plan, G: G, n: n, bytes: G.w * G.h * 4, job: null };
    STAT.sprites++; STAT.bytes += e.bytes; touch(key); evict();
    QUEUE.push(key); schedule(); STAT.silMs = now() - t0;
    return spr;
  };
  /* where a feature is in the sprite (CSS px from the sprite's top left), or null when not visible in that pose.
     With opts.portrait = size, the same for SunArt.catPortrait(cat, size, opts). */
  SA.featureAt = function (cat, opts, key) {
    opts = opts || {}; var n = norm(cat, opts), G;
    if (opts.portrait) { n.h = 100; n.dpr = opts.dpr || SA.dpr; } var plan = _.CAT.plan(cat, n);
    if (opts.portrait) G = portraitG(plan, opts.portrait, n, opts.margin); else G = canvasFor(plan, n);
    var r = _.CAT.feature(plan, G, n, key); if (!r) return null;
    return { x: r.x / n.dpr, y: r.y / n.dpr, w: r.w / n.dpr, h: r.h / n.dpr };
  };
  SA.onSprite = function (fn) { LISTEN.push(fn); return function () { var i = LISTEN.indexOf(fn); if (i >= 0) LISTEN.splice(i, 1); }; };
  function startJob(e) { var c = mk(e.G.w, e.G.h), g = c.getContext('2d'); e.job = { canvas: c, steps: _.CAT.steps(g, e.plan, e.G, e.n), i: 0, ms: 0 }; }
  function finish(key, e) {
    var spr = e.sprite; spr.canvas = e.job.canvas; spr.real = true; STAT.built++; STAT.buildMs += e.job.ms; if (STAT.firstMs === null) STAT.firstMs = e.job.ms; e.job = null;
    for (var i = 0; i < LISTEN.length; i++) { try { LISTEN[i](spr, key); } catch (err) { if (W.console) console.error(err); } }
  }
  /* run queued steps until the budget is spent; returns true when the queue is empty */
  function work(budget) {
    var t0 = now();
    while (QUEUE.length) {
      var key = QUEUE[0], e = CACHE[key]; if (!e) { QUEUE.shift(); continue; }
      if (!e.job) startJob(e);
      var j = e.job, s0 = now(); j.steps[j.i++](); var dt = now() - s0; j.ms += dt; if (dt > STAT.maxSliceMs) STAT.maxSliceMs = dt;
      if (j.i >= j.steps.length) { QUEUE.shift(); finish(key, e); }
      if (now() - t0 >= budget) break;
    }
    return !QUEUE.length;
  }
  function pump(deadline) {
    scheduled = false;
    var b = deadline && deadline.timeRemaining ? Math.max(2, Math.min(7, deadline.timeRemaining() - 1)) : 6;
    if (!work(b)) schedule(); else resolveIdle();
  }
  function schedule() { if (scheduled) return; scheduled = true; if (W.requestIdleCallback) W.requestIdleCallback(pump, { timeout: 60 }); else setTimeout(pump, 16); }
  var idleWaiters = [];
  function resolveIdle() { var w = idleWaiters; idleWaiters = []; w.forEach(function (f) { f(); }); }
  /* SunArt.flush(): build everything queued now (for sheets and tests; never in a game frame). */
  SA.flush = function () { work(1e9); resolveIdle(); };
  SA.whenIdle = function () { return new Promise(function (res) { if (!QUEUE.length) res(); else idleWaiters.push(res); }); };
  SA.cacheInfo = function () { return { sprites: STAT.sprites, bytes: STAT.bytes, queued: QUEUE.length, built: STAT.built, buildMs: Math.round(STAT.buildMs), firstMs: STAT.firstMs, maxSliceMs: +STAT.maxSliceMs.toFixed(2), tiles: STAT.tiles }; };
  SA.clearCache = function () { CACHE = {}; LRU = []; QUEUE = []; STAT.sprites = 0; STAT.bytes = 0; };

  /* a large, careful drawing, synchronous: for cards, the litter page and picture frames */
  function portraitG(plan, sizePx, n, margin) {
    var b = plan.bbox, size = sizePx * n.dpr, m = margin === undefined ? .08 : margin;
    var k = Math.min(size * (1 - 2 * m) / (b[2] - b[0]), size * (1 - 2 * m) / (b[3] - b[1]));
    var G = { k: k, w: Math.round(size), h: Math.round(size) }; G.oy = size * (1 - m) - b[3] * k; var cx = (b[0] + b[2]) / 2; G.ox = n.flip ? size / 2 + cx * k : size / 2 - cx * k; return G;
  }
  SA.catPortrait = function (cat, sizePx, opts) {
    opts = opts || {}; var n = norm(cat, opts); n.h = 100; n.dpr = opts.dpr || SA.dpr;
    var plan = _.CAT.plan(cat, n), G = portraitG(plan, sizePx, n, opts.margin);
    var c = mk(G.w, G.h), g = c.getContext('2d'), st = _.CAT.steps(g, plan, G, n);
    for (var i = 0; i < st.length; i++) st[i]();
    c.style.width = sizePx + 'px'; c.style.height = sizePx + 'px'; c.footX = G.ox / n.dpr; c.footY = G.oy / n.dpr;
    return c;
  };
  /* cheap moves on cached sprites: blink = the same sprite with eyes 'closed'; breathing = a scale to draw a sleeping
     sprite with, about the foot; an ear flick is opts.ear = 'flick' (its own cached sprite, shown for ~150 ms) */
  SA.breath = function (cat, tMs) { var E = _.engine(), v = E.voice ? E.voice(cat) : null, cyc = v ? v.purr.cycleMs * 1.6 : 3200, ph = (tMs % cyc) / cyc;
    var s = Math.sin(ph * Math.PI * 2); return { sx: 1 + .012 * s, sy: 1 + .03 * s }; };
  SA.blinkDue = function (cat, tMs) { var r = P.hashStr(cat.id) % 4000, per = 3800 + r, ph = (tMs + r) % per; return ph < 140; };
  SA.poses = POSES.slice();
})(window);

/* ===== src/room.js ===== */
/* SUNSTRAY art kit: THE FRONT ROOM in cut paper. room(roomId, w, h, clock) draws wall (three wallpapers), floor,
   the window with a real-time sky (dawn, day, dusk, night; clear, cloud, rain, snow), the sun patch with window-bar
   shadows that crosses the floor with the hour, a lamp pool at night, a door with a letter slot, an outside sill a
   stray can sit on, and returns where everything is. Cached per (room, size, quarter hour, weather). */
(function (W) {
  'use strict';
  var SA = W.SunArt, _ = SA._, P = _.P, PI = Math.PI;
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function sm(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pc(g, pts, col, sh, seed, D, opt) { P.piece(g, P.cut(pts, seed, { step: 7 * D, amp: .45 * D, wander: .9 * D }), col, sh * D, seed, opt); }
  function rp(x, y, w, h, n) { return P.rectPts(x, y, w, h, n || 5); }
  var WALLS = { stripe: ['#ead3b8', '#efdcc4'], sprig: ['#efe4cf', '#93a77c'], check: ['#f1ddb7', '#e8c98f'] };
  SA.rooms = ['front', 'front:sprig', 'front:check'];
  SA.wallpapers = ['stripe', 'sprig', 'check'];
  /* the sky at an hour: colour, light name, sun or moon height */
  function skyAt(hour, weather) {
    var h = ((hour % 24) + 24) % 24, day = sm(5.5, 7.5, h) * (1 - sm(18.5, 20.5, h)), dawn = Math.max(0, 1 - Math.abs(h - 6.6) / 1.4), dusk = Math.max(0, 1 - Math.abs(h - 19.2) / 1.5);
    var col = P.mix('#2f3a5e', '#a4bfcf', day); if (dawn) col = P.mix(col, '#efbfa0', dawn * .8); if (dusk) col = P.mix(col, '#e79a74', dusk * .85);
    if (weather === 'cloud') col = P.mix(col, '#9aa3ab', .35 * day + .1); if (weather === 'rain') col = P.mix(col, '#7f8c96', .5 * day + .15); if (weather === 'snow') col = P.mix(col, '#c4ccd3', .5 * day + .1);
    var light = day > .6 ? (dawn > .3 ? 'dawn' : dusk > .3 ? 'dusk' : 'day') : day > .05 ? (h < 12 ? 'dawn' : 'dusk') : 'night';
    return { col: col, day: day, dawn: dawn, dusk: dusk, light: light, sunU: cl((h - 6) / 14, 0, 1), night: day < .05 };
  }
  SA.skyAt = skyAt;
  var CACHE = {}, NC = 0;
  SA.room = function (roomId, w, h, clock) {
    clock = clock || {}; var hour = clock.hour === undefined ? 12 : clock.hour, weather = clock.weather || 'clear', dpr = clock.dpr || SA.dpr;
    var qh = Math.round(hour * 4) / 4, key = [roomId, w, h, qh, weather, dpr].join('|'); if (CACHE[key]) return CACHE[key];
    if (++NC > 24) { CACHE = {}; NC = 1; }
    var paper = String(roomId || 'front').split(':')[1] || 'stripe', D = dpr * Math.min(w / 390, h / 700) * 1.0, c = document.createElement('canvas');
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); var g = c.getContext('2d'); g.scale(dpr, dpr); D = Math.max(.6, Math.min(w / 390, 1.6));
    var fy = Math.round(h * .58), sky = skyAt(qh, weather), R = { canvas: c, floorY: fy, light: sky.light, sky: sky.col };
    // ---- wall
    var wp = WALLS[paper] || WALLS.stripe;
    P.ground(g, w, fy, wp[0], 'wall' + paper);
    if (paper === 'stripe') for (var i = 0; i < Math.ceil(w / 60) + 1; i++) pc(g, rp(i * 60 - 6, -10, 62, fy + 10, 6), i % 2 ? wp[0] : wp[1], .45, 'wp' + i, D);
    if (paper === 'sprig') { var r = P.rng('sprig'); for (var yy = 30; yy < fy - 20; yy += 54) for (var xx = (yy / 54 % 2) * 30 + 14; xx < w; xx += 60) { var a = (r() - .5) * .6;
      pc(g, P.rot(P.ellipse(xx, yy, 7, 3.2, 0, 10), xx, yy, a - .5), wp[1], .35, 'sp' + xx + yy, D); pc(g, P.rot(P.ellipse(xx + 7, yy - 4, 6, 2.8, 0, 10), xx, yy, a + .6), P.shade(wp[1], .15), .35, 'sq' + xx + yy, D);
      pc(g, P.ellipse(xx - 4, yy + 5, 2.4, 2.4, 0, 8), '#e3a43a', .3, 'sb' + xx + yy, D); } }
    if (paper === 'check') { for (var cx = -10; cx < w; cx += 48) pc(g, rp(cx, -10, 22, fy + 10, 6), 'rgba(227,164,58,.18)', .2, 'cv' + cx, D, { flat: true }); for (var cy = 10; cy < fy; cy += 48) pc(g, rp(-10, cy, w + 20, 22, 8), 'rgba(227,164,58,.14)', .15, 'ch' + cy, D, { flat: true }); }
    // ---- window (left), with an outside sill a stray can sit on
    var wx = Math.round(w * .07), wy = Math.round(h * .1), ww = Math.round(w * .5), wh = Math.round(h * .3);
    R.window = { x: wx, y: wy, w: ww, h: wh }; R.window.sill = { x: wx + ww * .08, y: wy + wh - 6, w: ww * .84 };
    pc(g, rp(wx - 14, wy - 14, ww + 28, wh + 28, 6), '#f7eedb', 1.6, 'frame', D);
    drawSky(g, wx, wy, ww, wh, sky, qh, weather, D);
    pc(g, rp(wx + 2, wy + wh - 12, ww - 4, 12, 6), weather === 'snow' ? '#f4f6f6' : '#cdbfa9', .8, 'osill', D);   // the sill outside the glass
    pc(g, rp(wx + ww / 2 - 5, wy - 2, 10, wh + 4, 5), '#f7eedb', 1, 'mullion', D); pc(g, rp(wx - 2, wy + wh * .48 - 5, ww + 4, 10, 6), '#f7eedb', 1, 'transom', D);
    pc(g, rp(wx - 22, wy + wh + 12, ww + 44, 16, 6), '#f3e6cd', 1.4, 'insill', D);
    // ---- door (right) with a letter slot and a gap under it
    var dw = Math.round(w * .24), dh = Math.round(fy * .62), dx = Math.round(w * .72), dy = fy - dh;
    pc(g, rp(dx - 10, dy - 10, dw + 20, dh + 10, 6), '#f7eedb', 1.4, 'dframe', D);
    pc(g, rp(dx, dy, dw, dh, 6), '#b9714c', 1, 'door', D);
    [[.12, .08, .76, .36], [.12, .54, .76, .38]].forEach(function (q, j) { pc(g, rp(dx + dw * q[0], dy + dh * q[1], dw * q[2], dh * q[3], 4), '#c9805a', .7, 'panel' + j, D); });
    var sx = dx + dw * .2, sy = dy + dh * .47, sw = dw * .6, shh = 9;
    pc(g, rp(sx - 3, sy - 3, sw + 6, shh + 6, 4), '#d9a441', .8, 'slotbrass', D); pc(g, rp(sx, sy, sw, shh, 4), '#3e2a2c', 0, 'slot', D, { flat: true });
    pc(g, P.ellipse(dx + dw * .85, dy + dh * .56, 4.5, 4.5, 0, 10), '#d9a441', .8, 'knob', D);
    R.door = { x: dx, y: dy, w: dw, h: dh, slot: { x: sx, y: sy, w: sw, h: shh }, under: { x: dx + 4, y: fy - 3, w: dw - 8, h: 3 } };
    // ---- floor and skirting
    var fl = ['#cf9a70', '#d4a079', '#c99369'];
    for (var j = 0; j < Math.ceil((h - fy) / 44) + 1; j++) pc(g, rp(-10, fy + j * 44, w + 20, 46, 8), fl[j % 3], .9, 'fl' + j, D);
    pc(g, rp(-10, fy - 18, dx - 8, 22, 8), '#f3e6cd', 1.2, 'skirt', D); pc(g, rp(dx + dw + 12, fy - 18, w - dx - dw, 22, 3), '#f3e6cd', 1.2, 'skirt2', D);
    pc(g, rp(dx - 2, fy - 3, dw + 4, 4, 4), '#5a3c36', 0, 'doorgap', D, { flat: true });
    // ---- the sun patch: the window thrown on the floor, its bars as shadow, sliding across with the hour
    var str = sky.day * (weather === 'clear' ? 1 : weather === 'cloud' ? .45 : weather === 'snow' ? .35 : .22) * Math.sin(PI * sky.sunU);
    if (!sky.night && str > .04) {
      var u = sky.sunU, shear = (u - .5) * -w * .9, depth = h * (.2 + .18 * Math.abs(u - .5) * 2), top = fy + 6, x0 = wx + ww * .05, x1 = wx + ww * .95;
      var col = P.mix('#f7e39a', '#f4b779', sky.dawn + sky.dusk), alpha = .28 + .5 * str;
      var panes = [[0, 0, .47, .46], [.53, 0, 1, .46], [0, .54, .47, 1], [.53, .54, 1, 1]], minx = 1e9, maxx = -1e9;
      panes.forEach(function (pn, k) {
        var ya = top + depth * pn[1], yb = top + depth * pn[3], ta = pn[1], tb = pn[3];
        var q = [[x0 + (x1 - x0) * pn[0] + shear * ta, ya], [x0 + (x1 - x0) * pn[2] + shear * ta, ya], [x0 + (x1 - x0) * pn[2] + shear * tb, yb], [x0 + (x1 - x0) * pn[0] + shear * tb, yb]];
        q.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); });
        g.save(); g.globalAlpha = alpha; pc(g, P.rectPts ? densify(q, 6) : q, col, .2, 'sun' + k, D); g.restore();
      });
      R.sun = { x: Math.max(0, minx), y: top, w: Math.min(w, maxx) - Math.max(0, minx), h: depth, strength: +str.toFixed(3) };
    } else R.sun = null;
    // ---- night: the room dims, a lamp throws a warm pool on the floor
    var lampX = Math.round(w * .62), lampY = fy + Math.round(h * .1);
    if (sky.light !== 'day') {
      var dim = sky.night ? .38 : .14 + .1 * (1 - sky.day);
      g.save(); g.fillStyle = 'rgba(40,44,82,' + dim + ')'; g.fillRect(0, 0, w, h); g.restore();
      if (sky.night || sky.day < .5) {
        var lw = w * .62, lh = h * .12, gr = g.createRadialGradient(lampX, lampY, 4, lampX, lampY, lw / 2);
        gr.addColorStop(0, 'rgba(255,214,140,.55)'); gr.addColorStop(.6, 'rgba(255,200,120,.25)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
        g.save(); g.translate(lampX, lampY); g.scale(1, lh / lw * 2); g.translate(-lampX, -lampY); g.fillStyle = gr; g.beginPath(); g.arc(lampX, lampY, lw / 2, 0, PI * 2); g.fill(); g.restore();
        var wg = g.createRadialGradient(lampX, fy - h * .3, 4, lampX, fy - h * .3, w * .35); wg.addColorStop(0, 'rgba(255,214,150,.28)'); wg.addColorStop(1, 'rgba(255,214,150,0)');
        g.save(); g.fillStyle = wg; g.fillRect(0, 0, w, fy); g.restore();
        R.lamp = { x: lampX - lw / 2, y: lampY - lh / 2, w: lw, h: lh };
      }
      R.tint = sky.night ? 'rgba(40,44,82,.30)' : 'rgba(60,50,90,.12)';
    } else R.tint = null;
    // ---- where furniture can stand (x, y = the middle of its base; wall pieces: the middle of their top)
    R.slots = [
      { id: 'sill', x: wx + ww / 2, y: wy + wh + 13, kind: 'sill' },
      { id: 'window', x: wx + ww / 2, y: wy - 14, kind: 'window' },
      { id: 'wall-door', x: dx + dw / 2, y: Math.max(8, dy - h * .12), kind: 'wall' },
      { id: 'wall-mid', x: Math.round(w * .66), y: Math.round(h * .12), kind: 'wall' },
      { id: 'lamp', x: lampX, y: fy + Math.round(h * .02), kind: 'tall' },
      { id: 'corner', x: Math.round(w * .1), y: fy + Math.round(h * .03), kind: 'tall' },
      { id: 'floor-a', x: Math.round(w * .22), y: fy + Math.round(h * .3), kind: 'floor' },
      { id: 'floor-b', x: Math.round(w * .5), y: fy + Math.round(h * .2), kind: 'floor' },
      { id: 'floor-c', x: Math.round(w * .8), y: fy + Math.round(h * .33), kind: 'floor' },
      { id: 'rug', x: Math.round(w * .5), y: fy + Math.round(h * .36), kind: 'rug' }
    ];
    CACHE[key] = R; return R;
  };
  function densify(q, n) { var o = []; for (var i = 0; i < q.length; i++) { var a = q[i], b = q[(i + 1) % q.length]; for (var k = 0; k < n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; }
  function drawSky(g, x, y, w, h, sky, hour, weather, D) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = P.paperFill(g, sky.col, 'paper', 'sky'); g.fillRect(x, y, w, h);
    var r = P.rng('stars');
    if (sky.night && weather === 'clear') for (var i = 0; i < 26; i++) { var sx = x + r() * w, sy = y + r() * h * .6; pc(g, P.ellipse(sx, sy, 1.3 + r(), 1.3 + r(), 0, 5), '#f4ecd0', 0, 'st' + i, D); }
    // sun or moon on an arc across the window
    var u = sky.night ? ((hour + 4) % 24) / 10 : sky.sunU, bx = x + w * (.1 + .8 * u), by = y + h * (.62 - .5 * Math.sin(PI * cl(u, 0, 1)));
    if (sky.night) { pc(g, P.ellipse(bx, by, 13, 13, 0, 18), '#f1ead2', .4, 'moon', D); pc(g, P.ellipse(bx + 6, by - 4, 11, 11, 0, 16), sky.col, 0, 'moonbite', D); }
    else if (weather === 'clear' || weather === 'cloud') pc(g, P.ellipse(bx, by, 17, 17, 0, 18), sky.dawn + sky.dusk > .4 ? '#f7c77c' : '#f7e39a', .4, 'sunw', D);
    // hills and a tree
    var hill = P.mix('#97aa80', '#2f3a3a', sky.night ? .6 : (1 - sky.day) * .4);
    pc(g, P.spline([[x - 20, y + h * .78], [x + w * .3, y + h * .6], [x + w * .6, y + h * .7], [x + w + 20, y + h * .62], [x + w + 20, y + h + 20], [x - 20, y + h + 20]], 6), hill, .5, 'hill1', D);
    pc(g, P.ellipse(x + w * .72, y + h * .58, w * .1, h * .14, 0, 18), P.shade(hill, -.12), .5, 'tree', D);
    pc(g, P.spline([[x - 20, y + h * .86], [x + w * .5, y + h * .76], [x + w + 20, y + h * .84], [x + w + 20, y + h + 20], [x - 20, y + h + 20]], 6), P.shade(hill, .08), .5, 'hill2', D);
    if (weather === 'snow') { pc(g, P.spline([[x - 20, y + h * .9], [x + w * .5, y + h * .8], [x + w + 20, y + h * .88], [x + w + 20, y + h + 20], [x - 20, y + h + 20]], 6), '#f2f4f3', .4, 'snowg', D); }
    if (weather === 'cloud' || weather === 'rain' || weather === 'snow') {
      var cc = weather === 'rain' ? '#c3c9cd' : '#eef0ee'; if (sky.night) cc = P.mix(cc, '#2f3a5e', .55);
      [[.22, .2, .2], [.62, .14, .24], [.85, .32, .16]].forEach(function (q, k) { pc(g, P.ellipse(x + w * q[0], y + h * q[1], w * q[2], h * .07, 0, 18), cc, .5, 'cl' + k, D); pc(g, P.ellipse(x + w * (q[0] + .06), y + h * (q[1] - .04), w * q[2] * .6, h * .07, 0, 16), cc, .3, 'cm' + k, D); });
    }
    if (weather === 'rain') for (var j = 0; j < 40; j++) { var rx = x + r() * w, ry = y + r() * h; pc(g, P.rot([[rx, ry], [rx + 1.4, ry], [rx + 1.4, ry + 11], [rx, ry + 11]], rx, ry, .25), 'rgba(235,242,248,.75)', 0, 'rn' + j, D, { flat: true }); }
    if (weather === 'snow') for (var k = 0; k < 46; k++) { var fx = x + r() * w, fy = y + r() * h; pc(g, P.ellipse(fx, fy, 1.8 + r() * 1.4, 1.8 + r() * 1.4, 0, 6), '#fbfbf8', 0, 'sn' + k, D); }
    g.restore();
    // glass sheen
    g.save(); g.globalAlpha = .08; g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + w * .1, y); g.lineTo(x + w * .3, y); g.lineTo(x + w * .05, y + h * .5); g.lineTo(x, y + h * .5); g.lineTo(x, y + h * .2); g.fill(); g.restore();
  }
})(window);

/* ===== src/furniture.js ===== */
/* SUNSTRAY art kit: FURNITURE AND CAT THINGS. Twenty-four small cut-paper objects. Each is drawn in its own box
   (w x h CSS px at scale 1, the base at the bottom middle); seat = where a cat sits or lies on it (box coordinates).
   furnitureSprite(id, scale, opts) -> canvas (device px; .cssW/.cssH, .seat). The picture frame takes opts.cat. */
(function (W) {
  'use strict';
  var SA = W.SunArt, _ = SA._, P = _.P, PI = Math.PI;
  var C = { terra: '#c0643f', terraLt: '#d98a68', mari: '#e3a43a', mariLt: '#efc46a', sage: '#97aa80', sageDk: '#7a8f66', sky: '#a4bfcf', skyDk: '#86a3b6', cream: '#f7eedb', creamDk: '#e8dcc0', plum: '#4b2f36',
    wood: '#b9714c', woodDk: '#94573a', woodLt: '#d9a877', wicker: '#d6a35e', wickerDk: '#b9843f', sisal: '#cfae7a', card: '#c99a62', cardDk: '#ad7f4b', rose: '#e2a3a0', white: '#fbf6ea' };
  var D = 1;
  function pc(g, pts, col, sh, seed, opt) { P.piece(g, P.cut(pts, seed, { step: 5 * D, amp: .35 * D, wander: .7 * D }), col, (sh === undefined ? 1 : sh) * D, seed, opt); }
  function R(x, y, w, h, n) { return P.rectPts(x, y, w, h, n || 4); }
  function E(x, y, rx, ry, rot, n) { return P.ellipse(x, y, rx, ry, rot || 0, n || 22); }
  function S(pts, per) { return P.spline(pts, per || 5); }
  function tube(pts, w0, w1) { return P.tube(P.spline(pts, 5, true), function (t) { return w0 + (w1 - w0) * t; }); }
  function line(g, pts, w, col) { g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.restore(); }
  var L = [];
  function def(id, name, kind, w, h, seat, draw) { L.push({ id: id, name: name, kind: kind, w: w, h: h, seat: seat, draw: draw }); }

  def('cushion', 'Cushion', 'floor', 100, 40, [50, 12], function (g) {
    pc(g, S([[6, 26], [20, 8], [50, 4], [80, 8], [94, 26], [80, 38], [50, 40], [20, 38]]), C.terra, 1.2, 'cu');
    pc(g, S([[16, 22], [30, 12], [50, 10], [70, 12], [84, 22], [70, 30], [50, 32], [30, 30]]), C.terraLt, .5, 'cu2');
    pc(g, E(50, 21, 4, 3), C.mari, .6, 'cub');
  });
  def('basket', 'Wicker basket', 'floor', 116, 60, [58, 22], function (g) {
    pc(g, S([[4, 20], [58, 12], [112, 20], [104, 56], [58, 60], [12, 56]]), C.wicker, 1.3, 'ba');
    for (var i = 0; i < 4; i++) pc(g, R(10 + i * 2, 26 + i * 8, 96 - i * 4, 4, 8), C.wickerDk, .3, 'bal' + i);
    pc(g, S([[4, 20], [58, 10], [112, 20], [58, 30]]), C.cream, .6, 'bacl');
    pc(g, E(58, 21, 46, 7), '#e8d6b2', .3, 'bain');
  });
  def('cattree', 'Cat tree', 'tall', 130, 240, [70, 22], function (g) {
    pc(g, R(10, 222, 110, 18), C.woodLt, 1.2, 'ctb');
    pc(g, R(56, 40, 20, 186), C.sisal, 1, 'ctp');
    for (var i = 0; i < 12; i++) line(g, [[57, 50 + i * 14], [75, 46 + i * 14]], 1.2, 'rgba(120,90,50,.5)');
    pc(g, R(20, 130, 70, 44), C.woodLt, 1.2, 'ctbox'); pc(g, E(52, 154, 14, 13), '#6e4a39', .2, 'cthole');
    pc(g, R(14, 120, 82, 12), C.cream, 1, 'ctpl1');
    pc(g, R(30, 20, 90, 14), C.cream, 1.2, 'ctpl2');
    line(g, [[110, 34], [112, 70]], 1.2, C.plum); pc(g, E(112, 76, 7, 7), C.mari, .8, 'ctpom');
  });
  def('post', 'Scratching post', 'floor', 56, 130, null, function (g) {
    pc(g, R(4, 116, 48, 14), C.sage, 1.2, 'pb'); pc(g, R(18, 12, 20, 106), C.sisal, 1, 'pp');
    for (var i = 0; i < 9; i++) line(g, [[19, 20 + i * 11], [37, 16 + i * 11]], 1.3, 'rgba(120,90,50,.55)');
    pc(g, R(12, 4, 32, 10), C.sageDk, 1, 'pt');
  });
  def('armchair', 'Armchair', 'floor', 180, 160, [92, 82], function (g) {
    pc(g, R(30, 140, 10, 20), C.woodDk, .8, 'al1'); pc(g, R(140, 140, 10, 20), C.woodDk, .8, 'al2');
    pc(g, S([[24, 90], [28, 20], [90, 6], [152, 20], [156, 90]]), C.sage, 1.4, 'aback');
    pc(g, S([[40, 80], [44, 30], [90, 20], [136, 30], [140, 80]]), '#a7b991', .5, 'aback2');
    pc(g, R(26, 86, 128, 54, 6), C.sage, 1.3, 'aseat'); pc(g, S([[34, 92], [90, 80], [146, 92], [146, 110], [34, 110]]), '#a7b991', .8, 'acush');
    pc(g, S([[4, 76], [16, 66], [30, 72], [32, 144], [6, 144]]), C.sageDk, 1.3, 'aarm1'); pc(g, S([[176, 76], [164, 66], [150, 72], [148, 144], [174, 144]]), C.sageDk, 1.3, 'aarm2');
  });
  def('rug', 'Braided rug', 'rug', 250, 76, [125, 38], function (g) {
    [C.terra, C.mariLt, C.sage, C.cream, C.terraLt].forEach(function (c, i) { pc(g, E(125, 38, 122 - i * 22, 36 - i * 6.6, 0, 40), c, i ? .3 : 1, 'rug' + i); });
  });
  def('floorlamp', 'Floor lamp', 'tall', 76, 270, null, function (g) {
    pc(g, E(38, 262, 28, 7), C.woodDk, 1.2, 'lb'); pc(g, R(35, 60, 6, 200, 8), C.woodDk, 1, 'ls');
    pc(g, [[14, 62], [62, 62], [52, 6], [24, 6]].concat([]), C.sage, 1.4, 'lsh'); pc(g, R(14, 58, 48, 6), C.sageDk, .6, 'lsh2');
  });
  def('plant', 'Pot plant', 'floor', 80, 120, null, function (g) {
    var lv = [[-.9, 60], [-.4, 72], [.1, 80], [.6, 70], [1.1, 58]]; lv.forEach(function (q, i) { var a = q[0] - PI / 2 - .2, x = 40 + Math.cos(a) * q[1] * .55, y = 74 + Math.sin(a) * q[1] * .8;
      pc(g, tube([[40, 76], [(40 + x) / 2, (74 + y) / 2 + 6], [x, y]], 2, 1.2), C.sageDk, .4, 'stem' + i); pc(g, P.rot(E(x, y, 15, 9), x, y, a + PI / 2), i % 2 ? C.sage : C.sageDk, .8, 'leaf' + i); });
    pc(g, [[14, 78], [66, 78], [58, 118], [22, 118]], C.terra, 1.3, 'pot'); pc(g, R(10, 74, 60, 10), C.terraLt, 1, 'potrim');
  });
  def('bookcase', 'Bookcase', 'tall', 124, 210, [62, 8], function (g) {
    pc(g, R(2, 2, 120, 206), C.wood, 1.4, 'bk'); pc(g, R(10, 10, 104, 190), '#7d4c34', .2, 'bkin');
    var r = P.rng('books'), cols = [C.terra, C.sage, C.sky, C.mari, C.cream, C.plum, C.rose, C.skyDk];
    for (var s = 0; s < 4; s++) { var y = 10 + s * 48; pc(g, R(8, y + 44, 108, 6), C.woodLt, .8, 'sh' + s); var x = 12;
      while (x < 108) { var bw = 6 + r() * 9, bh = 26 + r() * 14; if (x + bw > 112) break; if (r() < .12) { x += 10; continue; } pc(g, R(x, y + 44 - bh, bw, bh, 3), cols[Math.floor(r() * cols.length)], .5, 'b' + s + x); x += bw + .5; } }
  });
  def('shelfsteps', 'Wall shelf steps', 'wall', 160, 150, [30, 8], function (g) {
    [[0, 0], [52, 50], [104, 100]].forEach(function (q, i) { pc(g, R(q[0] + 4, q[1] + 6, 52, 10), C.woodLt, 1.3, 'ss' + i); pc(g, [[q[0] + 12, q[1] + 16], [q[0] + 22, q[1] + 16], [q[0] + 14, q[1] + 34]], C.woodDk, .8, 'ssb' + i); });
  });
  def('sidetable', 'Side table', 'floor', 86, 96, [43, 10], function (g) {
    pc(g, R(20, 18, 6, 76), C.woodDk, .9, 'stl1'); pc(g, R(60, 18, 6, 76), C.woodDk, .9, 'stl2'); pc(g, R(14, 60, 58, 6), C.woodDk, .8, 'stx');
    pc(g, E(43, 14, 40, 9), C.wood, 1.3, 'stt'); pc(g, E(43, 12, 26, 5, 0, 26), C.white, .5, 'doily');
  });
  def('clock', 'Wall clock', 'wall', 64, 64, null, function (g, o) {
    pc(g, E(32, 32, 30, 30, 0, 30), C.terra, 1.3, 'clk'); pc(g, E(32, 32, 24, 24, 0, 28), C.cream, .6, 'clf');
    for (var i = 0; i < 12; i++) { var a = i / 12 * PI * 2; pc(g, E(32 + Math.cos(a) * 19, 32 + Math.sin(a) * 19, 1.6, 1.6, 0, 6), C.plum, 0, 'tk' + i); }
    var hr = o && o.hour !== undefined ? o.hour : 10.17, ha = (hr % 12) / 12 * PI * 2 - PI / 2, ma = (hr % 1) * PI * 2 - PI / 2;
    pc(g, tube([[32, 32], [32 + Math.cos(ha) * 12, 32 + Math.sin(ha) * 12]], 2, 1.2), C.plum, .4, 'hh'); pc(g, tube([[32, 32], [32 + Math.cos(ma) * 18, 32 + Math.sin(ma) * 18]], 1.4, .8), C.plum, .4, 'mh');
  });
  def('radio', 'Radio', 'sill', 86, 60, null, function (g) {
    pc(g, S([[4, 58], [4, 18], [43, 4], [82, 18], [82, 58]]), C.terraLt, 1.3, 'rad');
    pc(g, R(12, 22, 38, 30, 4), C.cream, .5, 'rgr'); for (var i = 0; i < 5; i++) line(g, [[15, 27 + i * 5], [47, 27 + i * 5]], 1, 'rgba(75,47,54,.45)');
    pc(g, E(64, 30, 7, 7), C.mari, .7, 'rk1'); pc(g, E(64, 47, 5, 5), C.mari, .7, 'rk2');
  });
  def('teapot', 'Teapot on a tray', 'sill', 96, 66, null, function (g) {
    pc(g, E(48, 60, 46, 6), C.woodLt, 1, 'tray');
    pc(g, tube([[22, 40], [8, 30], [6, 22]], 4, 2.5), C.sky, .6, 'spout'); pc(g, S([[76, 30], [90, 34], [86, 48], [74, 48]]), C.skyDk, .6, 'handle');
    pc(g, E(46, 40, 28, 18), C.sky, 1.2, 'pot'); pc(g, E(46, 22, 14, 4), C.skyDk, .6, 'lid'); pc(g, E(46, 17, 3.5, 3.5), C.mari, .5, 'knob');
    pc(g, E(80, 54, 9, 5), C.cream, .7, 'cup');
  });
  def('yarn', 'Yarn basket', 'floor', 86, 64, null, function (g) {
    pc(g, E(26, 26, 15, 15), C.rose, .9, 'y1'); pc(g, E(52, 22, 16, 16), C.sky, .9, 'y2'); pc(g, E(40, 30, 13, 13), C.mariLt, .9, 'y3');
    line(g, [[22, 18], [66, 4]], 2, C.woodDk); line(g, [[30, 18], [74, 10]], 2, C.woodDk);
    pc(g, [[6, 30], [80, 30], [72, 62], [14, 62]], C.wicker, 1.3, 'yb'); for (var i = 0; i < 3; i++) pc(g, R(12 + i, 38 + i * 8, 62 - i * 2, 3, 6), C.wickerDk, .2, 'ybl' + i);
    pc(g, tube([[60, 34], [74, 46], [70, 60]], 1, .8), C.rose, .2, 'yt');
  });
  def('box', 'Cardboard box', 'floor', 110, 78, [55, 34], function (g) {
    pc(g, [[10, 24], [44, 6], [52, 30]], C.cardDk, .8, 'f1'); pc(g, [[100, 24], [66, 4], [60, 30]], C.cardDk, .8, 'f2');
    pc(g, R(10, 26, 90, 50, 5), C.card, 1.4, 'bx'); pc(g, R(10, 26, 90, 8, 5), C.cardDk, .3, 'bxe');
    pc(g, [[10, 26], [-2, 44], [10, 46]], C.cardDk, .8, 'f3'); pc(g, R(40, 52, 30, 3, 4), 'rgba(110,80,50,.4)', 0, 'tape', { flat: true });
  });
  def('bag', 'Paper bag', 'floor', 74, 86, null, function (g) {
    pc(g, S([[8, 84], [6, 20], [20, 12], [36, 18], [52, 10], [68, 18], [68, 84]], 4), '#d8b98a', 1.3, 'bag');
    pc(g, S([[14, 30], [36, 26], [62, 30], [62, 44], [14, 46]], 4), '#9c7a52', .2, 'bagin');
    line(g, [[16, 60], [30, 74]], 1, 'rgba(110,80,50,.35)'); line(g, [[50, 56], [58, 72]], 1, 'rgba(110,80,50,.35)');
  });
  def('blanket', 'Knitted blanket', 'floor', 150, 46, [75, 14], function (g) {
    pc(g, S([[4, 40], [10, 14], [40, 6], [80, 12], [120, 4], [146, 16], [144, 42], [75, 46]]), C.skyDk, 1.3, 'bl');
    for (var i = 0; i < 4; i++) pc(g, S([[10 + i * 2, 20 + i * 6], [75, 14 + i * 6], [142, 20 + i * 6], [140, 24 + i * 6], [75, 18 + i * 6], [10, 24 + i * 6]], 3), i % 2 ? C.cream : C.sky, .2, 'bls' + i);
  });
  def('windowbox', 'Window box', 'sill', 156, 60, null, function (g) {
    var r = P.rng('wb'), fc = [C.terra, C.mari, C.rose, C.white];
    for (var i = 0; i < 9; i++) { var x = 14 + i * 16 + r() * 4, y = 12 + r() * 14; pc(g, tube([[x, 36], [x + (r() - .5) * 6, y]], 1.6, 1), C.sageDk, .2, 'wbs' + i); pc(g, P.rot(E(x - 6, y + 10, 6, 3), x, y + 10, -.5), C.sage, .3, 'wbl' + i);
      var c = fc[i % 4]; for (var k = 0; k < 5; k++) { var a = k / 5 * PI * 2; pc(g, E(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.2, 3.2, 0, 8), c, .3, 'wp' + i + k); } pc(g, E(x, y, 2.2, 2.2, 0, 8), C.mariLt, .2, 'wc' + i); }
    pc(g, R(4, 34, 148, 24, 6), C.terra, 1.3, 'wbx'); pc(g, R(4, 34, 148, 6, 6), C.terraLt, .4, 'wbr');
  });
  def('frame', 'Picture frame', 'wall', 74, 88, null, function (g, o) {
    pc(g, R(2, 2, 70, 84, 5), C.mari, 1.3, 'fr'); pc(g, R(10, 10, 54, 68, 5), C.cream, .5, 'frm');
    if (o && o.cat && SA.catPortrait) { var pt = SA.catPortrait(o.cat, 60, { pose: o.pose || 'sit', dpr: o.dpr || SA.dpr, margin: .06 }); g.save(); g.beginPath(); g.rect(13, 13, 48, 62); g.clip(); g.drawImage(pt, 7, 16, 60, 60); g.restore(); }
    else { pc(g, E(37, 50, 14, 18), C.sage, .5, 'fr0'); pc(g, E(37, 30, 10, 9), C.sageDk, .5, 'fr1'); }
  });
  def('catbed', 'Cat bed', 'floor', 116, 54, [58, 22], function (g) {
    pc(g, S([[4, 30], [20, 10], [58, 4], [96, 10], [112, 30], [100, 50], [58, 54], [16, 50]]), C.terra, 1.3, 'cbo');
    pc(g, S([[20, 26], [36, 16], [58, 14], [80, 16], [96, 26], [80, 34], [58, 36], [36, 34]]), C.cream, .5, 'cbi');
  });
  def('bowls', 'Food and water bowls', 'floor', 100, 34, null, function (g) {
    pc(g, E(50, 28, 48, 6), C.sky, .8, 'mat');
    pc(g, S([[8, 14], [42, 14], [38, 28], [12, 28]], 3), C.terra, 1, 'b1'); pc(g, E(25, 14, 17, 4), '#8a5a3c', .2, 'food'); for (var i = 0; i < 6; i++) pc(g, E(16 + i * 3.5, 13 + (i % 2), 2, 1.6, 0, 6), '#b07a4e', 0, 'k' + i);
    pc(g, S([[58, 14], [92, 14], [88, 28], [62, 28]], 3), C.skyDk, 1, 'b2'); pc(g, E(75, 14, 17, 4), '#cfe2ec', .2, 'water');
  });
  def('mouse', 'Toy mouse on a string', 'floor', 76, 96, null, function (g) {
    line(g, [[60, 2], [58, 30], [50, 56], [46, 70]], 1.2, C.plum);
    pc(g, S([[20, 90], [22, 76], [40, 70], [58, 80], [54, 92]], 4), '#9aa0a8', 1.2, 'ms'); pc(g, E(26, 76, 6, 6), C.rose, .5, 'me'); pc(g, E(56, 86, 2, 2), C.plum, 0, 'mn');
    pc(g, tube([[20, 88], [8, 86], [4, 74]], 1.4, .8), C.rose, .3, 'mt');
  });
  def('curtain', 'Curtain', 'window', 74, 250, null, function (g) {
    pc(g, R(0, 0, 74, 8, 6), C.woodDk, 1, 'rod');
    pc(g, S([[6, 6], [68, 6], [64, 110], [44, 150], [60, 248], [10, 248], [22, 150], [10, 110]], 5), C.mariLt, 1.3, 'ct');
    for (var i = 0; i < 3; i++) pc(g, S([[16 + i * 18, 8], [22 + i * 18, 8], [26 + i * 16, 110], [28 + i * 12, 246], [22 + i * 12, 246], [20 + i * 16, 110]], 4), C.mari, .2, 'cf' + i);
    pc(g, E(36, 140, 26, 6), C.terra, .9, 'tie');
  });
  var BY = {}; L.forEach(function (f) { BY[f.id] = f; });
  SA.furniture = L.map(function (f) { return { id: f.id, name: f.name, kind: f.kind, w: f.w, h: f.h, seat: f.seat ? { x: f.seat[0], y: f.seat[1] } : null }; });
  var CACHE = {};
  SA.furnitureSprite = function (id, scale, opts) {
    opts = opts || {}; scale = scale || 1; var f = BY[id]; if (!f) return null; var dpr = opts.dpr || SA.dpr;
    var key = id + '|' + scale + '|' + dpr + (opts.cat ? '|' + opts.cat.id + opts.cat.seed + opts.cat.g : '') + (opts.hour !== undefined ? '|' + Math.round(opts.hour * 12) : '');
    if (CACHE[key]) return CACHE[key];
    var pad = 4, c = document.createElement('canvas'); c.width = Math.ceil((f.w + pad * 2) * scale * dpr); c.height = Math.ceil((f.h + pad * 2) * scale * dpr);
    var g = c.getContext('2d'); g.scale(scale * dpr, scale * dpr); g.translate(pad, pad); D = Math.max(.6, scale);
    f.draw(g, opts);
    c.cssW = (f.w + pad * 2) * scale; c.cssH = (f.h + pad * 2) * scale; c.pad = pad * scale; c.seat = f.seat ? { x: (f.seat[0] + pad) * scale, y: (f.seat[1] + pad) * scale } : null;
    c.footX = (f.w / 2 + pad) * scale; c.footY = (f.h + pad) * scale;
    CACHE[key] = c; return c;
  };
})(window);

/* ===== src/ui.js ===== */
/* SUNSTRAY art kit: THE NOTEBOOK VOICE (from look C) over the cut paper: handwriting, ink arrows, family-tree lines,
   tape, doodles, paper labels, the Sunbeam ring of thirty, icons, papers for CSS, the CSS itself and the app icon. */
(function (W) {
  'use strict';
  var SA = W.SunArt, _ = SA._, P = _.P, PI = Math.PI, TAU = PI * 2;
  var INK = '#33241a', PLUM = '#4b2f36';
  var HAND = '"Liberation Serif", "DejaVu Serif", Georgia, "Times New Roman", serif';
  var PAPERS = { cream: '#f7eedb', sage: '#dde5cc', sky: '#d6e4ea', marigold: '#efc46a', terracotta: '#dc9a7c', note: '#fbf5e4', ground: '#f2e5c9' };
  var TONES = { her: '#f3d3c6', his: '#d3e2ea', 'new': '#f6dd96' };
  function dprOf(o) { return (o && o.dpr) || SA.dpr; }
  function mk(w, h, dpr) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * dpr)); c.height = Math.max(1, Math.ceil(h * dpr)); c.cssW = w; c.cssH = h; c.dpr = dpr; c.style.width = w + 'px'; c.style.height = h + 'px'; var g = c.getContext('2d'); g.scale(dpr, dpr); return { c: c, g: g }; }
  function vn(x, s) { var i = Math.floor(x), f = x - i, a = P.rng(s * 7919 + i)(), b = P.rng(s * 7919 + i + 1)(); f = f * f * (3 - 2 * f); return a + (b - a) * f; }

  /* ---- ink: a line whose width swells and thins, with tapered ends (look C's pen, simplified) ---- */
  function inkPath(ctx, pts, o) {
    o = o || {}; if (pts.length < 2) return; var w = o.w || 1.4, seed = o.seed || 1, col = o.col || INK, cum = [0];
    for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    var total = cum[cum.length - 1]; if (total < .5) return;
    function at(s) { var i = 1; while (i < cum.length - 1 && cum[i] < s) i++; var t = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; }
    var n = Math.max(2, Math.ceil(total / 1.5)), Lp = [], Rp = [];
    for (var k = 0; k <= n; k++) {
      var s = total * k / n, p = at(s), q = at(Math.min(total, s + .7)), p0 = at(Math.max(0, s - .7)), tx = q[0] - p0[0], ty = q[1] - p0[1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      var wob = (vn(s / 9, seed) - .5) * (o.wobble === undefined ? .8 : o.wobble), x = p[0] - ty * wob, y = p[1] + tx * wob;
      var press = .6 + .5 * vn(s / 14, seed + 3), ends = Math.min(1, (s + 1) / 5, (total - s + 1) / 7), hw = Math.max(.3, w * press * (.35 + .65 * ends) * .5);
      Lp.push([x - ty * hw, y + tx * hw]); Rp.push([x + ty * hw, y - tx * hw]);
    }
    ctx.save(); ctx.beginPath(); ctx.moveTo(Lp[0][0], Lp[0][1]); for (var a = 1; a < Lp.length; a++) ctx.lineTo(Lp[a][0], Lp[a][1]); for (var b = Rp.length - 1; b >= 0; b--) ctx.lineTo(Rp[b][0], Rp[b][1]);
    ctx.closePath(); ctx.globalAlpha = o.alpha === undefined ? .92 : o.alpha; ctx.fillStyle = col; ctx.fill(); ctx.restore();
  }
  function quad(a, c, b, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return o; }

  /* ---- handwriting: system serif italic, set letter by letter with a seeded wobble; calm at small sizes ---- */
  function handDraw(g, text, x, y, size, o) {
    o = o || {}; var r = P.rng('hand/' + text), calm = size < 18 ? .5 : 1;
    g.save(); g.font = (o.weight || '') + ' italic ' + size + 'px ' + HAND; g.fillStyle = o.ink || INK; g.textBaseline = 'alphabetic';
    var cx = x; for (var i = 0; i < text.length; i++) { var ch = text[i], cw = g.measureText(ch).width * .985;
      g.save(); g.translate(cx, y + (r() - .5) * size * .05 * calm + Math.sin(cx / 37) * size * .025 * calm); g.rotate((r() - .5) * .06 * calm);
      g.globalAlpha = (o.alpha || .94) * (.86 + .14 * r()); g.fillText(ch, 0, 0); g.restore(); cx += cw; }
    g.restore(); return cx - x;
  }
  function measure(text, size, weight) { var c = measure.c || (measure.c = document.createElement('canvas').getContext('2d')); c.font = (weight || '') + ' italic ' + size + 'px ' + HAND; var w = 0; for (var i = 0; i < text.length; i++) w += c.measureText(text[i]).width * .985; return w; }
  function wrap(text, size, maxW, weight) { var words = String(text).split(/\s+/), lines = [], cur = ''; words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (cur && measure(t, size, weight) > maxW) { lines.push(cur); cur = wd; } else cur = t; }); if (cur) lines.push(cur); return lines; }
  function hand(text, sizePx, opts) {
    opts = opts || {}; text = String(text); var size = sizePx || 16, lines = opts.wrap ? wrap(text, size, opts.wrap, opts.weight) : [text], lh = size * 1.32;
    var w = Math.ceil(Math.max.apply(null, lines.map(function (l) { return measure(l, size, opts.weight); })) + size * .35), h = Math.ceil(lh * lines.length + size * .3), m = mk(w, h, dprOf(opts));
    lines.forEach(function (l, i) { var lw = measure(l, size, opts.weight), x = opts.align === 'center' ? (w - lw) / 2 : opts.align === 'right' ? w - lw - size * .15 : size * .12; handDraw(m.g, l, x, size * 1.02 + i * lh, size, opts); });
    return m.c;
  }
  /* ---- a small paper label (tone her | his | new) ---- */
  function tag(text, tone, opts) {
    opts = opts || {}; var size = opts.size || 14, tw = measure(text, size), w = Math.ceil(tw + size * 1.3), h = Math.ceil(size * 1.75), pad = 4, m = mk(w + pad * 2, h + pad * 2, dprOf(opts));
    var r = P.rng('tag/' + text + tone), ang = (r() - .5) * .05, col = TONES[tone] || TONES['new'];
    var pts = P.rot(P.cut(P.rectPts(pad, pad, w, h, 3), 'tg' + text, { step: 6, amp: .3, wander: .5 }), pad + w / 2, pad + h / 2, ang);
    P.piece(m.g, pts, col, 1, 'tg' + tone); m.g.save(); m.g.translate(pad + w / 2, pad + h / 2); m.g.rotate(ang); handDraw(m.g, text, -tw / 2, size * .36, size, { ink: opts.ink }); m.g.restore();
    return m.c;
  }
  /* ---- ink arrow, gently bowed, with a two-stroke head ---- */
  function arrow(ctx, x1, y1, x2, y2, opts) {
    opts = opts || {}; var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, bow = (opts.bow === undefined ? .14 : opts.bow) * L, seed = P.hashStr('ar' + x1 + y1 + x2 + y2) % 997;
    var c = [(x1 + x2) / 2 - dy / L * bow, (y1 + y2) / 2 + dx / L * bow], pts = quad([x1, y1], c, [x2, y2], 24), w = opts.w || 1.3;
    inkPath(ctx, pts, { w: w, seed: seed, col: opts.col });
    var ex = x2 - c[0], ey = y2 - c[1], el = Math.hypot(ex, ey) || 1, hl = Math.min(10, L * .25) * (opts.head || 1); ex /= el; ey /= el;
    [-1, 1].forEach(function (s) { var a = .45 * s, hx = -(ex * Math.cos(a) - ey * Math.sin(a)) * hl, hy = -(ex * Math.sin(a) + ey * Math.cos(a)) * hl; inkPath(ctx, [[x2, y2], [x2 + hx * .5, y2 + hy * .5], [x2 + hx, y2 + hy]], { w: w, seed: seed + s, col: opts.col }); });
  }
  /* ---- family-tree lines: through the points, each run a separate stroke, slightly overshooting ---- */
  function treeLine(ctx, points, opts) {
    opts = opts || {}; for (var i = 0; i < points.length - 1; i++) { var a = points[i], b = points[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ov = 1.5;
      inkPath(ctx, [[a[0] - dx / l * ov, a[1] - dy / l * ov], [(a[0] + b[0]) / 2 + (P.rng('tl' + i + a[0])() - .5) * 1.2, (a[1] + b[1]) / 2], [b[0] + dx / l * ov, b[1] + dy / l * ov]], { w: opts.w || 1.1, seed: i * 13 + 5, col: opts.col, alpha: .85 }); }
  }
  /* ---- a strip of paper tape with torn ends ---- */
  function tape(ctx, x, y, w, opts) {
    opts = opts || {}; var h = opts.h || Math.max(10, w * .32), r = P.rng('tape' + x + y + w), ang = opts.angle === undefined ? (r() - .5) * .5 : opts.angle, o = [], i;
    for (i = 0; i <= 6; i++) o.push([-w / 2 + (i % 2 ? 1.6 : 0), -h / 2 + h * i / 6]);
    for (i = 6; i >= 0; i--) o.push([w / 2 - (i % 2 ? 1.6 : 0), -h / 2 + h * i / 6]);
    var pts = o.reverse().map(function (q) { return [x + q[0] * Math.cos(ang) - q[1] * Math.sin(ang), y + q[0] * Math.sin(ang) + q[1] * Math.cos(ang)]; });
    ctx.save(); ctx.globalAlpha = .78; P.piece(ctx, pts, opts.col || '#efe3b8', .6, 'tape'); ctx.restore();
  }
  /* ---- doodles: sun, leaf, heart, paw, star, swirl ---- */
  function doodle(ctx, name, x, y, s, opts) {
    opts = opts || {}; var col = opts.col || INK, w = Math.max(1, s * .07);
    if (name === 'sun') { var pts = []; for (var i = 0; i <= 20; i++) { var a = i / 20 * TAU; pts.push([x + Math.cos(a) * s * .28, y + Math.sin(a) * s * .28]); } inkPath(ctx, pts, { w: w, col: col });
      for (var k = 0; k < 8; k++) { var b = k / 8 * TAU + .2; inkPath(ctx, [[x + Math.cos(b) * s * .38, y + Math.sin(b) * s * .38], [x + Math.cos(b) * s * .5, y + Math.sin(b) * s * .5]], { w: w, col: col, seed: k }); } }
    if (name === 'leaf') { inkPath(ctx, quad([x - s * .4, y + s * .3], [x - s * .2, y - s * .5], [x + s * .4, y - s * .3], 12), { w: w, col: col }); inkPath(ctx, quad([x - s * .4, y + s * .3], [x + s * .3, y + s * .2], [x + s * .4, y - s * .3], 12), { w: w, col: col, seed: 4 }); inkPath(ctx, [[x - s * .45, y + s * .38], [x + s * .2, y - s * .18]], { w: w * .8, col: col, seed: 7 }); }
    if (name === 'heart') { var h = []; for (var j = 0; j <= 30; j++) { var t = j / 30 * TAU; h.push([x + s * .03 * 16 * Math.pow(Math.sin(t), 3) * .9, y - s * .03 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * .9]); } inkPath(ctx, h, { w: w, col: col }); }
    if (name === 'paw') { ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = .88; ctx.beginPath(); ctx.ellipse(x, y + s * .14, s * .22, s * .17, 0, 0, TAU); ctx.fill();
      [[-.27, -.1], [-.1, -.25], [.1, -.25], [.27, -.1]].forEach(function (q) { ctx.beginPath(); ctx.ellipse(x + q[0] * s, y + q[1] * s, s * .085, s * .1, q[0] * 1.2, 0, TAU); ctx.fill(); }); ctx.restore(); }
    if (name === 'star') { var st = []; for (var m = 0; m <= 10; m++) { var a2 = m / 10 * TAU - PI / 2, rr = m % 2 ? s * .18 : s * .42; st.push([x + Math.cos(a2) * rr, y + Math.sin(a2) * rr]); } inkPath(ctx, st, { w: w, col: col }); }
    if (name === 'swirl') { var sw = []; for (var q = 0; q <= 40; q++) { var t2 = q / 40 * TAU * 1.6, r2 = s * .05 + s * .35 * q / 40; sw.push([x + Math.cos(t2) * r2, y + Math.sin(t2) * r2]); } inkPath(ctx, sw, { w: w, col: col }); }
  }
  /* ---- the Sunbeam counter: a ring of thirty paper rays; the lit ones marigold ---- */
  function sunbeam(sizePx, fill, opts) {
    opts = opts || {}; var s = sizePx, m = mk(s, s, dprOf(opts)), g = m.g, cx = s / 2, cy = s / 2, lit = Math.round(Math.max(0, Math.min(1, fill || 0)) * 30), R0 = s * .3, R1 = s * .47, D = Math.max(.5, s / 120);
    for (var i = 0; i < 30; i++) {
      var a = -PI / 2 + i / 30 * TAU, da = TAU / 30 * .32, on = i < lit;
      var pts = [[cx + Math.cos(a - da) * R0, cy + Math.sin(a - da) * R0], [cx + Math.cos(a) * (on ? R1 : R1 * .9), cy + Math.sin(a) * (on ? R1 : R1 * .9)], [cx + Math.cos(a + da) * R0, cy + Math.sin(a + da) * R0]];
      P.piece(g, P.cut(pts, 'ray' + i, { step: 3 * D, amp: .2 * D, wander: .3 * D }), on ? (i % 2 ? '#e3a43a' : '#eab452') : '#efe3c8', on ? .6 * D : .25 * D, 'ray' + i);
    }
    P.piece(g, P.cut(P.ellipse(cx, cy, R0 * .92, R0 * .92, 0, 30), 'sund', { step: 4 * D, amp: .25 * D, wander: .4 * D }), lit >= 30 ? '#e3a43a' : '#f1d58c', 1 * D, 'sund');
    P.piece(g, P.cut(P.ellipse(cx - R0 * .14, cy - R0 * .14, R0 * .55, R0 * .55, 0, 24), 'sune', { step: 4 * D, amp: .2 * D, wander: .3 * D }), lit >= 30 ? '#f2c55c' : '#f7e39a', .4 * D, 'sune');
    m.c.lit = lit; return m.c;
  }
  /* ---- icons: ink doodles with one dab of colour ---- */
  var ICONS = {
    home: function (g, s) { wash(g, [[.25, .5], [.75, .5], [.75, .85], [.25, .85]], s, '#efc46a'); ink(g, [[.15, .52], [.5, .2], [.85, .52]], s); ink(g, [[.25, .45], [.25, .85], [.75, .85], [.75, .45]], s, 2); ink(g, [[.43, .85], [.43, .64], [.57, .64], [.57, .85]], s, 3); },
    cats: function (g, s) { wash(g, circ(.5, .58, .25), s, '#efc46a'); ink(g, [[.24, .5], [.27, .2], [.4, .36], [.6, .36], [.73, .2], [.76, .5]], s); ink(g, arc(.5, .55, .27, .1 * PI, .9 * PI), s, 2); dot(g, .41, .55, s); dot(g, .59, .55, s); },
    pair: function (g, s) { wash(g, circ(.5, .78, .1), s, '#dc9a7c'); ink(g, [[.08, .45], [.1, .2], [.2, .32], [.32, .32], [.4, .2], [.42, .45]], s); ink(g, arc(.25, .46, .17, .05 * PI, .95 * PI), s, 2); ink(g, [[.58, .45], [.6, .2], [.7, .32], [.82, .32], [.9, .2], [.92, .45]], s, 3); ink(g, arc(.75, .46, .17, .05 * PI, .95 * PI), s, 4); heart(g, .5, .78, .09, s); },
    door: function (g, s) { wash(g, [[.3, .15], [.7, .15], [.7, .9], [.3, .9]], s, '#dc9a7c'); ink(g, [[.3, .9], [.3, .12], [.7, .12], [.7, .9]], s); ink(g, [[.4, .5], [.6, .5]], s, 2); dot(g, .63, .62, s); ink(g, [[.18, .9], [.82, .9]], s, 3); },
    map: function (g, s) { wash(g, [[.12, .22], [.38, .14], [.62, .24], [.88, .16], [.88, .78], [.62, .86], [.38, .76], [.12, .84]], s, '#dde5cc'); ink(g, [[.12, .22], [.38, .14], [.62, .24], [.88, .16], [.88, .78], [.62, .86], [.38, .76], [.12, .84], [.12, .22]], s); ink(g, [[.38, .14], [.38, .76]], s, 2); ink(g, [[.62, .24], [.62, .86]], s, 3); dot(g, .5, .5, s, '#c0643f'); },
    sound: function (g, s) { wash(g, [[.15, .4], [.3, .4], [.48, .22], [.48, .78], [.3, .6], [.15, .6]], s, '#efc46a'); ink(g, [[.15, .4], [.3, .4], [.48, .22], [.48, .78], [.3, .6], [.15, .6], [.15, .4]], s); ink(g, arc(.5, .5, .16, -.3 * PI, .3 * PI), s, 2); ink(g, arc(.5, .5, .3, -.3 * PI, .3 * PI), s, 3); },
    more: function (g, s) { dot(g, .25, .5, s, null, 1.6); dot(g, .5, .5, s, null, 1.6); dot(g, .75, .5, s, null, 1.6); },
    paw: function (g, s) { doodle(g, 'paw', s * .5, s * .52, s * .9, { col: INK }); },
    heart: function (g, s) { wash(g, circ(.5, .52, .26), s, '#dc9a7c'); heart(g, .5, .52, .3, s); },
    basket: function (g, s) { wash(g, [[.15, .45], [.85, .45], [.75, .85], [.25, .85]], s, '#efc46a'); ink(g, [[.12, .45], [.88, .45], [.76, .86], [.24, .86], [.12, .45]], s); ink(g, arc(.5, .45, .3, PI, TAU), s, 2); ink(g, [[.2, .6], [.8, .6]], s, 3); ink(g, [[.23, .73], [.77, .73]], s, 4); }
  };
  function sc(p, s) { return p.map(function (q) { return [q[0] * s, q[1] * s]; }); }
  function ink(g, p, s, seed) { inkPath(g, sc(p, s), { w: Math.max(1.1, s * .065), seed: seed || 1, wobble: .4 }); }
  function wash(g, p, s, col) { g.save(); g.globalAlpha = .75; g.fillStyle = col; g.beginPath(); var q = sc(p, s); g.moveTo(q[0][0] + s * .04, q[0][1] + s * .04); for (var i = 1; i < q.length; i++) g.lineTo(q[i][0] + s * .04, q[i][1] + s * .04); g.closePath(); g.fill(); g.restore(); }
  function circ(x, y, r) { var o = []; for (var i = 0; i < 20; i++) { var a = i / 20 * TAU; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; }
  function arc(x, y, r, a0, a1) { var o = []; for (var i = 0; i <= 14; i++) { var a = a0 + (a1 - a0) * i / 14; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; }
  function dot(g, x, y, s, col, k) { g.save(); g.fillStyle = col || INK; g.beginPath(); g.arc(x * s, y * s, Math.max(1.2, s * .045 * (k || 1)), 0, TAU); g.fill(); g.restore(); }
  function heart(g, x, y, r, s) { doodle(g, 'heart', x * s, y * s, r * 2.2 * s, { col: INK }); }
  function icon(name, sizePx, opts) { var s = sizePx || 24, m = mk(s, s, dprOf(opts)), f = ICONS[name] || ICONS.more; f(m.g, s); return m.c; }
  /* ---- papers as CSS backgrounds ---- */
  var PCSS = {};
  function paper(name) { var hex = PAPERS[name] || PAPERS.cream; if (PCSS[name]) return PCSS[name];
    var t = P.paperTile(hex, name === 'note' || name === 'cream' ? 'ground' : 'paper'), c = t;
    if (name === 'note') { c = document.createElement('canvas'); c.width = t.width; c.height = t.height; var g = c.getContext('2d'); g.drawImage(t, 0, 0); g.fillStyle = 'rgba(120,160,190,.22)'; for (var y = 23; y < c.height; y += 24) g.fillRect(0, y, c.width, 1); }
    return (PCSS[name] = 'url(' + c.toDataURL('image/png') + ')'); }
  /* ---- a paper button (the same look as the CSS one), for canvas screens ---- */
  function button(text, w, h, opts) {
    opts = opts || {}; var m = mk(w, h, dprOf(opts)), g = m.g, D = Math.max(.6, h / 56), col = opts.col || '#e3a43a';
    P.piece(g, P.cut(P.rectPts(3, 3, w - 8, h - 8, 6), 'btn' + text, { step: 7 * D, amp: .4 * D, wander: .8 * D }), col, 1.6 * D, 'btn');
    P.piece(g, P.cut(P.rectPts(9, 8, w - 20, h - 18, 6), 'btn2' + text, { step: 7 * D, amp: .4 * D, wander: .8 * D }), P.shade(col, .18), .4 * D, 'btn2');
    var size = opts.size || Math.round(h * .38), tw = measure(text, size); handDraw(g, text, (w - tw) / 2, h / 2 + size * .33, size, { ink: PLUM });
    return m.c;
  }
  SA.ui = { paper: paper, tag: tag, hand: hand, arrow: arrow, treeLine: treeLine, tape: tape, sunbeam: sunbeam, icon: icon, doodle: doodle, button: button, ink: inkPath, measure: measure, wrap: wrap,
    icons: Object.keys(ICONS), papers: Object.keys(PAPERS), INK: INK, handDraw: handDraw };
  /* ---- CSS for the game: colours as custom properties, font stacks, buttons and cards (48 px touch targets) ---- */
  SA.css = [
    ':root{--paper:#f2e5c9;--paper-2:#f7eedb;--ink:#33241a;--plum:#4b2f36;--sun:#e3a43a;--sun-pale:#f7e39a;--sage:#97aa80;--sage-dk:#7a8f66;--terracotta:#c0643f;--sky:#a4bfcf;',
    '--font-hand:"Liberation Serif","DejaVu Serif",Georgia,"Times New Roman",serif;--font-body:"DejaVu Serif","Liberation Serif",Georgia,"Times New Roman",serif;--shadow:1px 2px 3px rgba(64,38,44,.32)}',
    '.sa-hand{font-family:var(--font-hand);font-style:italic;color:var(--ink)}',
    '.sa-btn{min-height:48px;min-width:48px;padding:10px 22px;border:0;border-radius:2px;background:var(--sun);color:var(--plum);font:italic 19px var(--font-hand);box-shadow:var(--shadow),inset 0 0 0 5px rgba(255,240,200,.25);cursor:pointer}',
    '.sa-btn:active{transform:translateY(1px);box-shadow:0 1px 1px rgba(64,38,44,.3)}',
    '.sa-btn.quiet{background:var(--paper-2)}',
    '.sa-card{background:var(--paper-2);color:var(--ink);padding:14px 16px;box-shadow:var(--shadow);border-radius:1px}',
    '.sa-tag{display:inline-block;padding:3px 10px;font:italic 14px var(--font-hand);color:var(--ink);box-shadow:1px 1px 2px rgba(64,38,44,.28)}',
    '.sa-tag.her{background:#f3d3c6}.sa-tag.his{background:#d3e2ea}.sa-tag.new{background:#f6dd96}'
  ].join('\n');
  /* ---- the app icon: a red tabby kitten-cat sitting in a ring of sunbeams, on cream paper ---- */
  SA.appIcon = function (sizePx, maskable) {
    var s = sizePx || 192, c = document.createElement('canvas'); c.width = c.height = s; var g = c.getContext('2d'), D = s / 192;
    g.fillStyle = P.paperFill(g, maskable ? '#f2e5c9' : '#f7eedb', 'ground', 'icon'); g.fillRect(0, 0, s, s);
    var inset = maskable ? .18 : .06, ring = sunbeam(s * (1 - inset * 2) / (c.dpr || 1), 1, { dpr: 1 });
    g.drawImage(ring, s * inset, s * inset, s * (1 - inset * 2), s * (1 - inset * 2));
    var cat = iconCat(); if (cat) { var pt = SA.catPortrait(cat, s * (maskable ? .5 : .6), { pose: 'sit', dpr: 1, margin: .02 }); g.drawImage(pt, (s - pt.width) / 2, s * (maskable ? .23 : .17)); }
    return c;
  };
  var IC = null;
  function iconCat() { if (IC) return IC; var E = W.SunEngine || W.SUNSTRAY; if (!E) return null; var c = E.newCat('sunstray/app-icon/1', { sex: 'M' }), g = c.g;
    var set = { O: '0-', A: '01', T: '01', Sp: '11', Ti: '11', I: '11', K: '22', C: '00', L: '00', X: '00', D: '00', Cu: '11', Jb: '11', Pd: '11', Db: '11', Am: '00', Sk: '00', Cr: '00', Dr: '00', Ez1: '01', Ez2: '01', Ez3: '01', Yz1: '00', Yz2: '00', Mz1: '01', Mz2: '11', Mz3: '11', Bd1: '01', Bd2: '01', Bd3: '11', Tc1: '00', Tc2: '00' };
    for (var k in set) g = E.setPair(g, k, set[k]); c.g = g; IC = c; return c; }
})(window);

/* ===== src/layouts.js ===== */
/* SUNSTRAY art kit: DRAWN LAYOUTS the game fills. Each draws the frame (paper, tape, ink lines) and returns the
   rectangles where the game puts sprites and text. A sprite slot is { x, y, w, h, footX, footY } (footX/footY: where
   to stand a cat sprite's foot point). Text slots are plain rectangles; the game writes with SunArt.ui.hand or HTML. */
(function (W) {
  'use strict';
  var SA = W.SunArt, _ = SA._, P = _.P, U = SA.ui;
  function rect(x, y, w, h) { return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }; }
  function spr(x, y, w, h) { var r = rect(x, y, w, h); r.footX = Math.round(x + w / 2); r.footY = Math.round(y + h); return r; }
  function pc(g, pts, col, sh, seed) { P.piece(g, P.cut(pts, seed, { step: 7, amp: .4, wander: .8 }), col, sh, seed); }
  function tornBand(g, w, y0, y1, col, seed) { var pts = [[-10, -10], [w + 10, -10], [w + 10, y1]]; for (var x = w + 10; x >= -10; x -= 6) pts.push([x, y1]); pts.push([-10, y1]);
    P.piece(g, P.torn(pts, seed, { step: 2.4, amp: 1.2, wander: 3 }), col, 1.4, seed); }
  var ROW = 178, HEAD = 330, FOOT = 110;
  /* LITTER PAGE: the two parents at the top on a sage band, the family-tree lines, the kittens two by two below */
  function litterHeight(w, n) { return HEAD + Math.ceil(Math.max(1, n) / 2) * ROW + FOOT; }
  function litter(ctx, w, h, opts) {
    opts = opts || {}; var n = Math.max(1, Math.min(8, opts.kittens || 4)), rows = Math.ceil(n / 2);
    P.ground(ctx, w, h, '#f4e8cf', 'litterpage');
    ctx.save(); ctx.fillStyle = 'rgba(120,160,190,.13)'; for (var y = HEAD + 10; y < h - 20; y += 26) ctx.fillRect(0, y, w, 1); ctx.restore();
    tornBand(ctx, w, 0, HEAD - 70, '#dfe6cf', 'litterband');
    var R = { title: rect(20, 18, w - 40, 40), sub: rect(22, 58, w - 44, 22), parents: [], kittens: [] };
    var pw = Math.min(170, w * .42), py = 92, ph = 150;
    [0, 1].forEach(function (i) { var cx = w * (i ? .73 : .27);
      R.parents.push({ sprite: spr(cx - pw / 2, py, pw, ph), name: rect(cx - pw / 2 - 10, py + ph + 6, pw + 20, 24), role: i ? 'father' : 'mother' });
      U.tape(ctx, cx + (i ? 30 : -30), py + 6, 46, { angle: i ? .25 : -.2 }); });
    // tree: parents joined, a stem down, a bar, a drop to every kitten
    var jy = py + ph * .55, mx = w / 2, by = HEAD - 26, cols = [w * .27, w * .73];
    U.treeLine(ctx, [[w * .27 + pw * .32, jy], [w * .73 - pw * .32, jy]]);
    U.treeLine(ctx, [[mx, jy], [mx, by]]);
    U.treeLine(ctx, [[cols[0], by], [cols[1], by]]);
    for (var k = 0; k < n; k++) {
      var col = k % 2, row = Math.floor(k / 2), cx = cols[col], top = HEAD + row * ROW, kw = Math.min(150, w * .38);
      if (row === 0) U.treeLine(ctx, [[cx, by], [cx, top + 8]]);
      else { var rx = col ? w - 14 : 14; U.treeLine(ctx, [[rx, top - ROW + 50], [rx, top + 46], [cx + (col ? 1 : -1) * kw * .3, top + 46]], { w: .8 }); if (row === 1) U.treeLine(ctx, [[cols[col], by], [rx, by], [rx, top - ROW + 50]], { w: .8 }); }
      R.kittens.push({ sprite: spr(cx - kw / 2, top + 6, kw, 92), name: rect(cx - kw / 2 - 8, top + 100, kw + 16, 24), desc: rect(cx - kw / 2 - 14, top + 122, kw + 28, 18), tags: rect(cx - kw / 2 - 14, top + 142, kw + 28, 34) });
    }
    var bw = Math.min(300, w - 60); R.button = rect((w - bw) / 2, h - FOOT + 30, bw, 58); R.height = litterHeight(w, n);
    return R;
  }
  /* CAT CARD: a field-notes card taped to the page: portrait, name, plain description, lines of notes, family */
  function card(ctx, w, h, opts) {
    opts = opts || {};
    P.ground(ctx, w, h, '#f2e5c9', 'cardpage');
    var cx = 14, cy = 26, cw = w - 28, ch = h - 44;
    pc(ctx, P.rectPts(cx, cy, cw, ch, 8), '#fbf5e4', 1.6, 'cardpaper');
    ctx.save(); ctx.fillStyle = 'rgba(120,160,190,.2)'; for (var y = cy + 330; y < cy + ch - 16; y += 24) ctx.fillRect(cx + 10, y, cw - 20, 1); ctx.fillStyle = 'rgba(192,100,63,.28)'; ctx.fillRect(cx + 34, cy + 316, 1, ch - 330); ctx.restore();
    U.tape(ctx, w / 2, cy + 2, 70, { angle: -.04 });
    var ps = Math.min(cw - 60, 230), px = cx + (cw - ps) / 2, py = cy + 30;
    pc(ctx, P.rectPts(px - 8, py - 8, ps + 16, ps + 16, 6), '#f7eedb', 1.2, 'photomount');
    pc(ctx, P.rectPts(px, py, ps, ps, 6), '#dfe6cf', .3, 'photo');
    U.tape(ctx, px + 6, py + 4, 38, { angle: -.7 }); U.tape(ctx, px + ps - 6, py + ps - 4, 38, { angle: -.7 });
    var R = { portrait: rect(px, py, ps, ps), name: rect(cx + 18, py + ps + 18, cw - 36, 36), desc: rect(cx + 18, py + ps + 54, cw - 36, 22) };
    var ly = py + ps + 84, rows = Math.max(3, Math.floor((cy + ch - 120 - ly) / 24));
    R.notes = []; for (var i = 0; i < rows; i++) R.notes.push(rect(cx + 42, ly + i * 24, cw - 60, 24));
    R.family = rect(cx + 18, cy + ch - 104, cw - 36, 84);
    U.treeLine(ctx, [[R.family.x + 30, R.family.y + 20], [R.family.x + R.family.w - 30, R.family.y + 20]], { w: .9 });
    U.treeLine(ctx, [[R.family.x + R.family.w / 2, R.family.y + 20], [R.family.x + R.family.w / 2, R.family.y + 48]], { w: .9 });
    R.mother = rect(R.family.x, R.family.y, R.family.w / 2 - 20, 18); R.father = rect(R.family.x + R.family.w / 2 + 20, R.family.y, R.family.w / 2 - 20, 18); R.self = rect(R.family.x, R.family.y + 52, R.family.w, 20);
    R.stamp = rect(cx + cw - 92, cy + 12, 80, 30);
    return R;
  }
  SA.layouts = { litter: litter, litterHeight: litterHeight, card: card };

  /* ---------- mocks for the director's sheets (the game will do this with its own data) ---------- */
  function put(g, c, x, y) { g.drawImage(c, x, y, c.cssW || c.width / SA.dpr, c.cssH || c.height / SA.dpr); }
  function putIn(g, c, r, align) { var w = c.cssW, h = c.cssH, s = Math.min(1, r.w / w); put2(g, c, align === 'left' ? r.x : r.x + (r.w - w * s) / 2, r.y + (r.h - h * s) / 2, w * s, h * s); }
  function put2(g, c, x, y, w, h) { g.drawImage(c, x, y, w, h); }
  function sprite(g, cat, o, slot) { var s = SA.catSprite(cat, o), sc = Math.min(1, slot.w / s.w, slot.h / s.h); g.drawImage(s.canvas, slot.footX - s.footX * sc, slot.footY - s.footY * sc, s.w * sc, s.h * sc); }
  /* the tag-tap highlight: an ink ring round a feature (SunArt.featureAt), as the game might draw it */
  function ring(g, cat, o, slot, key) { var s = SA.catSprite(cat, o), sc = Math.min(1, slot.w / s.w, slot.h / s.h), f = SA.featureAt(cat, o, key); if (!f) return;
    var x = slot.footX - s.footX * sc + (f.x + f.w / 2) * sc, y = slot.footY - s.footY * sc + (f.y + f.h / 2) * sc, rx = f.w * sc / 2 + 6, ry = f.h * sc / 2 + 5, pts = [];
    for (var i = 0; i <= 40; i++) { var a = i / 40 * Math.PI * 2.1 - 1; pts.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry]); } U.ink(g, pts, { w: 1.3, col: '#c0643f' }); }
  _.mockLitter = function (g, cats, kits) {
    var E = _.engine(), mom = cats[2], dad = cats[1], n = kits.length, R = litter(g, 390, 844, { kittens: n });
    putIn(g, U.hand('A litter of ' + ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'][n - 1], 30, { weight: 'bold' }), R.title, 'left');
    putIn(g, U.hand('born to ' + mom.name + ' and ' + dad.name + ', 30 November', 15), R.sub, 'left');
    sprite(g, mom, { pose: 'sit34', h: 118 }, R.parents[0].sprite); ring(g, mom, { pose: 'sit34', h: 118 }, R.parents[0].sprite, 'ears'); sprite(g, dad, { pose: 'sit', h: 118 }, R.parents[1].sprite);
    putIn(g, U.hand(mom.name + ', mother', 16), R.parents[0].name); putIn(g, U.hand(dad.name + ', father', 16), R.parents[1].name);
    kits.forEach(function (k, i) { var K = R.kittens[i], p = E.pheno(k); sprite(g, k, { pose: ['sit', 'sit34', 'loaf', 'pounce'][i % 4], h: 118, ageDays: 1, frame: 0 }, K.sprite);
      if (i === 0) ring(g, k, { pose: 'sit', h: 118, ageDays: 1 }, K.sprite, 'ears');
      putIn(g, U.hand(k.name + (k.sex === 'F' ? ', a daughter' : ', a son'), 18), K.name);
      putIn(g, U.hand(p.desc.toLowerCase(), 13, { ink: '#6a5048' }), K.desc);
      var co = E.carriedOn ? E.carriedOn(k, mom, dad) : null, heads = co && co.headline ? co.headline.slice(0, 2) : [];
      heads.forEach(function (t, j) { var tg = U.tag(t, /new/.test(t) ? 'new' : /mother/.test(t) ? 'her' : 'his', { size: 12 }); put2(g, tg, K.tags.x + (K.tags.w - tg.cssW) / 2, K.tags.y + j * 22 - 2, tg.cssW, tg.cssH); });
    });
    var b = U.button('Welcome them home', R.button.w, R.button.h); put(g, b, R.button.x, R.button.y);
  };
  _.mockCard = function (g, cats) {
    var E = _.engine(), cat = cats[2], p = E.pheno(cat), R = card(g, 390, 844);
    var pt = SA.catPortrait(cat, R.portrait.w, { pose: 'sit34', margin: .1 }); g.drawImage(pt, R.portrait.x, R.portrait.y, R.portrait.w, R.portrait.h);
    putIn(g, U.hand(cat.name, 30, { weight: 'bold' }), R.name, 'left'); putIn(g, U.hand(p.desc + ', ' + p.eyeText, 14, { ink: '#6a5048' }), R.desc, 'left');
    var lines = (E.explain ? E.explain(cat) : []).join(' '), wr = U.wrap(lines, 14, R.notes[0].w);
    wr.slice(0, R.notes.length).forEach(function (l, i) { var c = U.hand(l, 14); g.drawImage(c, R.notes[i].x, R.notes[i].y + 2, c.cssW, c.cssH); });
    putIn(g, U.hand('mother: a stray', 13), R.mother); putIn(g, U.hand('father: unknown tom', 13), R.father); putIn(g, U.hand(cat.name + ', found 30 Nov', 14), R.self);
    U.arrow(g, R.portrait.x + R.portrait.w + 6, R.portrait.y + 40, R.portrait.x + R.portrait.w - 40, R.portrait.y + 92); putIn(g, U.hand('swirls', 14), { x: R.portrait.x + R.portrait.w - 30, y: R.portrait.y + 4, w: 70, h: 30 });
    U.doodle(g, 'sun', R.stamp.x + 60, R.stamp.y + 16, 26);
  };
  _.sheetNotebook = function (g, cats) {
    var x = 40, y = 60;
    put(g, U.hand('The notebook voice', 34, { weight: 'bold' }), 30, 14);
    [14, 16, 18, 24, 32].forEach(function (s, i) { var c = U.hand('Pudding sleeps in the sun every morning (' + s + ' px)', s); put(g, c, x, y + 40 + i * 46); });
    ['her', 'his', 'new'].forEach(function (t, i) { var c = U.tag(['orange from her mother', 'ears from his father', 'new: both parents carried it'][i], t); put(g, c, x + i * 250, 330); });
    U.arrow(g, 60, 450, 180, 400); U.arrow(g, 240, 460, 330, 470, { bow: -.3 }); U.arrow(g, 420, 400, 400, 470);
    U.treeLine(g, [[520, 400], [700, 400]]); U.treeLine(g, [[610, 400], [610, 440]]); U.treeLine(g, [[540, 440], [680, 440]]); U.treeLine(g, [[540, 440], [540, 470]]); U.treeLine(g, [[680, 440], [680, 470]]);
    U.tape(g, 800, 420, 90); U.tape(g, 920, 430, 60); U.tape(g, 1010, 420, 120, { angle: .1 });
    ['sun', 'leaf', 'heart', 'paw', 'star', 'swirl'].forEach(function (d, i) { U.doodle(g, d, 1150 + (i % 3) * 70, 410 + Math.floor(i / 3) * 60, 44); });
    [0, .1, .5, .9, 1].forEach(function (f, i) { var c = U.sunbeam(110, f); put(g, c, 40 + i * 140, 520); put(g, U.hand(Math.round(f * 30) + ' of 30', 14), 70 + i * 140, 636); });
    var sb = U.sunbeam(48, .6); put(g, sb, 760, 560); put(g, U.sunbeam(32, .6), 820, 570);
    U.icons.forEach(function (n, i) { put(g, U.icon(n, 48), 40 + i * 76, 700); put(g, U.icon(n, 24), 52 + i * 76, 760); put(g, U.hand(n, 13), 44 + i * 76, 790); });
    U.papers.forEach(function (n, i) { var hex = n; g.save(); var im = new Image(); g.restore(); var t = P.paperTile({ cream: '#f7eedb', sage: '#dde5cc', sky: '#d6e4ea', marigold: '#efc46a', terracotta: '#dc9a7c', note: '#fbf5e4', ground: '#f2e5c9' }[n], 'paper');
      P.piece(g, P.cut(P.rectPts(40 + i * 120, 840, 100, 90, 5), 'sw' + n, { step: 7, amp: .4, wander: .8 }), { cream: '#f7eedb', sage: '#dde5cc', sky: '#d6e4ea', marigold: '#efc46a', terracotta: '#dc9a7c', note: '#fbf5e4', ground: '#f2e5c9' }[n], 1.2, 'sw' + n);
      put(g, U.hand(n, 14), 50 + i * 120, 940); });
    var ic = SA.appIcon(160, false), im2 = SA.appIcon(160, true); g.drawImage(ic, 1000, 760, 160, 160); g.drawImage(im2, 1200, 760, 160, 160); put(g, U.hand('app icon, and maskable', 14), 1100, 930);
    var btn = U.button('Sit in the sun', 280, 60); put(g, btn, 1000, 560); put(g, U.button('Later', 140, 48, { col: '#f7eedb' }), 1300, 566);
  };
})(window);

/* ===== src/ready.js ===== */
/* SunArt.ready: resolves when the paper grains are grown (one per slice, so the page stays smooth). */
(function (W) {
  'use strict';
  var SA = W.SunArt, _ = SA._, P = _.P;
  var JOBS = []; ['paper', 'paint', 'ground'].forEach(function (k) { for (var v = 0; v < 3; v++) { JOBS.push([k, v, false]); if (k !== 'ground') JOBS.push([k, v, true]); } });
  SA.ready = new Promise(function (res) {
    var i = 0;
    (function step() { var t0 = performance.now(); while (i < JOBS.length && performance.now() - t0 < 4) { var j = JOBS[i++]; P.texData(j[2] ? '#2d3242' : '#f2e5c9', j[0]); _.grainOf(j[0], j[1], j[2]); } if (i < JOBS.length) setTimeout(step, 0); else res(SA); })();
  });
})(window);
