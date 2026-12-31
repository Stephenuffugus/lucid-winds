/* Fast Math: a soroban on a desk by the window. One canvas, baked pieces, no frameworks, no requests beyond its own art.
   Needs, loaded before it: school/problems.js (SCHOOL_SET), hand.js (FM_HAND), climb.js (FM_CLIMB), sound.js (FM_SOUND).
   The measurements G and A are written by tools/pack.py. */
(function () {
  'use strict';
  /*PACK*/var G = {"up":{"plate":[760,1000],"safe":[412,728],"at":[174,150],"back":142,"front":892,"foot":922,"pad":[40,10,332,206],"rod":24,"sor":{"x":14,"y":236,"w":384,"k":1},"tray":[8,492,396,226],"field":[28,504,356,192],"strips":{"box":[-20,226,470,262],"two":[[[16,264,50,66],[76,264,322,66]],[[16,364,50,66],[76,364,322,66]]],"three":[[[16,246,50,56],[76,246,322,56]],[[16,322,50,56],[76,322,322,56]],[[16,398,50,56],[76,398,322,56]]]},"sets":{"keys":[[28,504,83,58.666666666666664],[119,504,83,58.666666666666664],[210,504,83,58.666666666666664],[301,504,83,58.666666666666664],[28,570.6666666666666,83,58.666666666666664],[119,570.6666666666666,83,58.666666666666664],[210,570.6666666666666,83,58.666666666666664],[301,570.6666666666666,83,58.666666666666664],[28,637.3333333333333,83,58.666666666666664],[119,637.3333333333333,83,58.666666666666664],[210,637.3333333333333,83,58.666666666666664],[301,637.3333333333333,83,58.666666666666664]],"three":[[28,504,113.33333333333333,192],[149.33333333333331,504,113.33333333333333,192],[270.66666666666663,504,113.33333333333333,192]],"title":[[28,504,356,192]],"result":[[28,504,356,108],[28,620,113.33333333333333,76],[149.33333333333331,620,113.33333333333333,76],[270.66666666666663,620,113.33333333333333,76]],"sprint":[[28,504,113.33333333333333,58.666666666666664],[149.33333333333331,504,113.33333333333333,58.666666666666664],[270.66666666666663,504,113.33333333333333,58.666666666666664],[28,570.6666666666666,113.33333333333333,58.666666666666664],[149.33333333333331,570.6666666666666,113.33333333333333,58.666666666666664],[270.66666666666663,570.6666666666666,113.33333333333333,58.666666666666664],[28,637.3333333333333,113.33333333333333,58.666666666666664],[149.33333333333331,637.3333333333333,113.33333333333333,58.666666666666664],[270.66666666666663,637.3333333333333,113.33333333333333,58.666666666666664]]}},"side":{"plate":[1010,640],"safe":[870,318],"at":[70,190],"back":184,"front":520,"foot":640,"deep":3,"pad":[532,4,330,124],"rod":14,"sor":{"x":8,"y":10,"w":508,"k":1.323},"tray":[526,138,340,176],"field":[540,146,312,156],"strips":{"box":[-20,-14,542,394],"two":[[[14,62,66,84],[92,62,420,84]],[[14,184,66,84],[92,184,420,84]]],"three":[[[14,22,66,72],[92,22,420,72]],[[14,120,66,72],[92,120,420,72]],[[14,218,66,72],[92,218,420,72]]]},"sets":{"keys":[[540,146,72,46.666666666666664],[620,146,72,46.666666666666664],[700,146,72,46.666666666666664],[780,146,72,46.666666666666664],[540,200.66666666666666,72,46.666666666666664],[620,200.66666666666666,72,46.666666666666664],[700,200.66666666666666,72,46.666666666666664],[780,200.66666666666666,72,46.666666666666664],[540,255.33333333333331,72,46.666666666666664],[620,255.33333333333331,72,46.666666666666664],[700,255.33333333333331,72,46.666666666666664],[780,255.33333333333331,72,46.666666666666664]],"three":[[540,146,98.66666666666667,156],[646.6666666666666,146,98.66666666666667,156],[753.3333333333334,146,98.66666666666667,156]],"title":[[540,146,312,156]],"result":[[540,146,312,87],[540,241,98.66666666666667,61],[646.6666666666666,241,98.66666666666667,61],[753.3333333333334,241,98.66666666666667,61]],"sprint":[[540,146,98.66666666666667,46.666666666666664],[646.6666666666666,146,98.66666666666667,46.666666666666664],[753.3333333333334,146,98.66666666666667,46.666666666666664],[540,200.66666666666666,98.66666666666667,46.666666666666664],[646.6666666666666,200.66666666666666,98.66666666666667,46.666666666666664],[753.3333333333334,200.66666666666666,98.66666666666667,46.666666666666664],[540,255.33333333333331,98.66666666666667,46.666666666666664],[646.6666666666666,255.33333333333331,98.66666666666667,46.666666666666664],[753.3333333333334,255.33333333333331,98.66666666666667,46.666666666666664]]}}}, A = {"px":{"up":2.2,"side":2.2},"files":{"up-plate":"up-plate.2.webp","up-paper2":"up-paper2.2.webp","up-paper3":"up-paper3.2.webp","up-shade":"up-shade.2.webp","up-keys":"up-keys.2.webp","up-keys_dn":"up-keys_dn.2.webp","up-three":"up-three.2.webp","up-three_dn":"up-three_dn.2.webp","up-title":"up-title.2.webp","up-title_dn":"up-title_dn.2.webp","up-result":"up-result.2.webp","up-result_dn":"up-result_dn.2.webp","up-sprint":"up-sprint.2.webp","up-sprint_dn":"up-sprint_dn.2.webp","side-plate":"side-plate.2.webp","side-paper2":"side-paper2.2.webp","side-paper3":"side-paper3.2.webp","side-shade":"side-shade.2.webp","side-keys":"side-keys.2.webp","side-keys_dn":"side-keys_dn.2.webp","side-three":"side-three.2.webp","side-three_dn":"side-three_dn.2.webp","side-title":"side-title.2.webp","side-title_dn":"side-title_dn.2.webp","side-result":"side-result.2.webp","side-result_dn":"side-result_dn.2.webp","side-sprint":"side-sprint.2.webp","side-sprint_dn":"side-sprint_dn.2.webp","bits":"bits.2.webp"},"bits":{"bead0":[0,0,288,256,36,32,72,64],"bead1":[292,0,288,256,36,32,72,64],"bead2":[584,0,288,256,36,32,72,64],"bead3":[876,0,288,256,36,32,72,64],"bead_sh":[1168,0,260,220,45,40,130,110],"small_hon":[0,260,120,120,15,15,30,30],"small_pale":[124,260,120,120,15,15,30,30],"small_ghost":[248,260,120,120,15,15,30,30],"pen_write":[372,260,920,920,30,200,230,230],"pen_write_sh":[0,1184,460,460,30,200,230,230],"pen_rest":[464,1184,280,920,35,200,70,230],"pen_rest_sh":[748,1184,140,460,35,200,70,230]}};/*PACK*/
  var W = window, H = W.FM_HAND, S = W.FM_SOUND, C = null, K = W.FM_CLIMB;
  if (W.LW_PLAY) W.LW_PLAY.lock = W.LW_PLAY.lock || { fill: true };      // the shell gives the desk the whole space under its header
  var ART = '/play/fastmath/art/', MI = '\u2212';
  (function () { var s = document.querySelector('script[src*="fastmath/fastmath.js"]'); if (s) ART = s.src.replace(/fastmath\.js.*$/, 'art/'); })();
  var CE = Math.cos(50 * Math.PI / 180) * 100;                             // how far a unit of height lifts a thing on the screen
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function thud(t) { t = clamp(t, 0, 1); var s = 1.25, u = t - 1; return 1 + (s + 1) * u * u * u + s * u * u; }   // eases off, overshoots a hair, sits
  W._gameFns = W._gameFns || {};

  W._gameFns.numbergarden = function (mount) {
    if (W._fmStop) W._fmStop();
    C = C || K.make(W.SCHOOL_SET);
    var st = K.whole(store('lw_fm_climb')), calm = !!(W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var cv = document.createElement('canvas'), say = document.createElement('div'), x = cv.getContext('2d'), base = document.createElement('canvas'), bx = base.getContext('2d'), ink = document.createElement('canvas'), ix = ink.getContext('2d'), lay = document.createElement('canvas'), lx = lay.getContext('2d'), sha = document.createElement('canvas'), sx = sha.getContext('2d'), still = false;
    mount.innerHTML = ''; mount.setAttribute('data-game', 'numbergarden'); cv.className = 'fm-desk'; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', 'Fast Math. Type the answer, then the check key.'); cv.tabIndex = 0;
    say.className = 'fm-say'; say.setAttribute('aria-live', 'polite'); mount.appendChild(cv); mount.appendChild(say);
    var way = 'up', L, s = 1, ox = 0, oy = 0, dpr = 1, vw = 0, vh = 0, im = {}, dead = false, raf = 0, dirty = true, stale = true, now = 0, timers = [];
    var room = 'title', tray = '', trayAt = -9999, labels = [], press = [], held = -1;
    var rods = [], cur = null, typed = '', chosen = null, lock = false, shownAt = 0, set = null, visit = 0, flip = null, wrote = [], jobs = [], pen = { x: 0, y: 0, tx: 0, ty: 0, up: 1, away: true }, rail = [], railAt = [], paper = null, paperOn = 0, pcv = document.createElement('canvas'), title = true, circle = null, lastTap = 0, hits = [];
    var api = { room: function () { return room; }, cur: function () { return cur; }, st: function () { return st; }, set: function () { return set; }, tiles: function () { return labels; }, at: function (i) { var r = L.sets[tray][i]; return [ox + (r[0] + r[2] / 2) * s, oy + (r[1] + r[3] / 2) * s]; }, rod: function (i) { return [ox + rodX(i) * s, oy + (L.sor.y + 120 * L.sor.k) * s]; }, ready: function () { return !!im.ok; } };
    api.door = function () { return door; }; W._fm = api;
    var i, j; for (i = 0; i < 6; i++) { rods.push({ v: 0, b: [], shiver: 0, hop: -9999 }); for (j = 0; j < 5; j++) rods[i].b.push({ p: 0, a: 0, z: 0, t0: 0, d: 1, on: 0, k: (i * 3 + j * 5 + (j === 4 ? 2 : 0)) % 4 }); }

    /* ---- pictures ---- */
    function load(name, cb) { if (im[name]) { cb(); return; } var p = new Image(); p.onload = function () { im[name] = p; if (!dead) cb(); }; p.onerror = function () { if (!p.again) { p.again = 1; p.src = ART + A.files[name] + '?again'; } }; p.src = ART + A.files[name]; }
    function want() { var need = ['bits', way + '-plate', way + '-shade', way + '-keys', way + '-result', way + '-three'], n = need.length, w = way; im.ok = false;
      need.forEach(function (q) { load(q, function () { if (!--n && w === way) { im.ok = true; stale = dirty = drawBeads.redo = true; if (im.first) { im.first(); im.first = null; }
        ['-paper2', '-paper3', '-title', '-keys_dn', '-result_dn', '-three_dn', '-title_dn', '-sprint', '-sprint_dn'].forEach(function (r) { load(way + r, function () { stale = dirty = true; }); }); } }); }); }

    /* ---- the space ---- */
    function size() {
      var r = mount.getBoundingClientRect(), w = Math.round(r.width) || W.innerWidth, h = Math.round(r.height), nw; if (h < 200) h = Math.max(300, W.innerHeight - r.top);
      if (w === vw && h === vh) return; vw = w; vh = h; dpr = clamp(W.devicePixelRatio || 1, 1, 3); if (document.documentElement.classList.contains('perf-lite')) dpr = Math.min(dpr, 2);
      nw = w > h ? 'side' : 'up'; [cv, base].forEach(function (c) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
      cv.style.width = w + 'px'; cv.style.height = h + 'px'; way = nw; L = G[way]; s = Math.min(w / L.safe[0], h / L.safe[1]); ox = (w - L.safe[0] * s) / 2; oy = (h - L.safe[1] * s) * (way === 'up' ? 0.88 : 0.5); oy = Math.min(Math.max(oy, h - (L.foot - L.at[1]) * s), L.at[1] * s);
      var p = L.pad; ink.width = Math.round(p[2] * s * dpr); ink.height = Math.round(p[3] * s * dpr); lay.width = Math.round((L.sor.w + 20) * s * dpr); lay.height = Math.round((250 * L.sor.k) * s * dpr); sha.width = lay.width; sha.height = lay.height; still = false; if (paper) paper.c = 0;
      penHome(true); want(); redraft(); stale = dirty = true;
    }
    function unit(c) { c.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr); }
    function rodX(i) { return L.sor.x + L.sor.w / 2 + (i - 2.5) * 58 * L.sor.k; }

    /* ---- writing ---- */
    function burn(c, text, cx, cy, size, col, wt) {                       // a line burnt into wood: scorch, then the cut, then its lit lower lip
      var w = H.width(text, size), q = H.lay(text, cx - w / 2, cy + size / 2, size, undefined, 0.35), pass, a, b, lw = clamp(size * (wt || 0.115), 1.6, 5.2);
      c.save(); c.translate(0, cy); c.scale(1, 0.9); c.translate(0, -cy); c.lineCap = c.lineJoin = 'round';
      for (pass = 0; pass < 3; pass++) { c.lineWidth = pass === 0 ? lw * 1.9 : lw; c.strokeStyle = pass === 0 ? 'rgba(150,84,30,.20)' : pass === 1 ? 'rgba(255,246,220,.6)' : col || 'rgba(66,33,14,.92)'; c.save(); if (pass === 1) c.translate(0.5, 1.1);
        for (a = 0; a < q.length; a++) { c.beginPath(); for (b = 0; b < q[a].length; b++) c[b ? 'lineTo' : 'moveTo'](q[a][b][0], q[a][b][1]); c.stroke(); } c.restore(); }
      c.restore();
    }
    function frac(t) { return /^\d+\/\d+$/.test(t); }
    function burnTile(c, text, cx, cy, size) { var m; if (!frac(text)) return burn(c, text, cx, cy, size); m = text.split('/'); burn(c, m[0], cx, cy - size * 0.62, size * 0.86); burn(c, m[1], cx, cy + size * 0.62, size * 0.86); c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(66,33,14,.92)'; c.lineWidth = size * 0.1; c.beginPath(); c.moveTo(cx - size * 0.5, cy); c.lineTo(cx + size * 0.5, cy); c.stroke(); c.restore(); }
    /* a pencilled line: tokens so a fraction stands up and the gap is a square on the paper */
    function toks(t) { var o = [], m = t.split(/(\d+\/\d+|_)/); m.forEach(function (q) { if (q) o.push(q); }); return o; }
    function tw(t, z, slot) { return t === '_' ? slot * z * 0.74 + z * 0.2 : frac(t) ? Math.max(H.width(t.split('/')[0], z * 0.62), H.width(t.split('/')[1], z * 0.62)) + z * 0.3 : H.width(t, z) + z * 0.06; }
    function lineW(t, z, slot) { var w = 0; toks(t).forEach(function (q) { w += tw(q, z, slot || 1); }); return w; }
    function pencil(t, cx, by, z, slot, out) {                             // strokes for the line, centred on cx, standing on by; out.slot gets the gap's place
      var w = lineW(t, z, slot || 1), q = [], X = cx - w / 2;
      toks(t).forEach(function (k) { var a = tw(k, z, slot || 1), m, n; if (k === '_') { if (out) out.slot = [X + z * 0.1, by - z, a - z * 0.2, z]; } else if (frac(k)) { m = k.split('/'); n = z * 0.62; q = q.concat(H.lay(m[0], X + (a - H.width(m[0], n)) / 2, by - z * 0.52, n)); q.push([[X + z * 0.08, by - z * 0.38], [X + a - z * 0.08, by - z * 0.4]]); q = q.concat(H.lay(m[1], X + (a - H.width(m[1], n)) / 2, by + z * 0.36, n)); } else q = q.concat(H.lay(k, X + z * 0.03, by, z)); X += a; });
      return q;
    }
    function grain(n) { n = Math.sin(n * 12.9898) * 43758.5453; return n - Math.floor(n); }
    function stamp(q, from, to, wide, dark) {                              // graphite: small soft dabs, never quite even; draws the part between two lengths
      var a, b, d, L0 = 0, n, k, t, X, Y, step = 0.62, w = wide || 1.55; ix.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
      for (a = 0; a < q.length; a++) for (b = 1; b < q[a].length; b++) { d = Math.sqrt(Math.pow(q[a][b][0] - q[a][b - 1][0], 2) + Math.pow(q[a][b][1] - q[a][b - 1][1], 2)); if (L0 + d >= from && L0 <= to) { n = Math.max(1, Math.ceil(d / step));
        for (k = 0; k < n; k++) { t = k / n; if (L0 + d * t < from || L0 + d * t > to) continue; X = q[a][b - 1][0] + (q[a][b][0] - q[a][b - 1][0]) * t; Y = q[a][b - 1][1] + (q[a][b][1] - q[a][b - 1][1]) * t; var g = grain(X * 3.1 + Y * 7.7);
          ix.globalAlpha = (0.34 + g * 0.42) * (dark || 1); ix.fillStyle = g > 0.55 ? '#34353f' : '#474955'; ix.beginPath(); ix.arc(X + (grain(X + Y) - 0.5) * 0.5, Y + (g - 0.5) * 0.5, w * (0.82 + g * 0.3), 0, 6.3); ix.fill(); } } L0 += d; }
      for (a = 0; a < q.length; a++) if (q[a].tiny === undefined) q[a].tiny = H.length([q[a]]) < 3;
      for (a = 0, L0 = 0; a < q.length; a++) { d = H.length([q[a]]); if (q[a].tiny && L0 >= from - 0.01 && L0 <= to) { ix.globalAlpha = 0.85; ix.fillStyle = '#3b3c47'; ix.beginPath(); ix.arc(q[a][0][0], q[a][0][1], w * 1.35, 0, 6.3); ix.fill(); } L0 += d; }
      ix.globalAlpha = 1; return L0;
    }
    function tipAt(q, len) { var a, b, d, L0 = 0, z = [0, 0]; for (a = 0; a < q.length; a++) { for (b = 1; b < q[a].length; b++) { d = Math.sqrt(Math.pow(q[a][b][0] - q[a][b - 1][0], 2) + Math.pow(q[a][b][1] - q[a][b - 1][1], 2)); if (L0 + d >= len && d) { d = (len - L0) / d; return [q[a][b - 1][0] + (q[a][b][0] - q[a][b - 1][0]) * d, q[a][b - 1][1] + (q[a][b][1] - q[a][b - 1][1]) * d]; } L0 += d; z = q[a][b]; } } return z; }
    /* write(strokes, ms): queued, the pencil follows; everything written is kept so a turned phone can draw it again */
    function write(q, ms, o) { var j = { q: q, len: H.length(q), ms: calm ? 1 : ms, t0: 0, done: 0, o: o || {} }; if (!q.length) return j; wrote.push(j); jobs.push(j); dirty = true; return j; }
    function clearInk() { ix.setTransform(1, 0, 0, 1, 0, 0); ix.clearRect(0, 0, ink.width, ink.height); wrote = []; jobs = []; circle = null; }
    function rub(j) { var a = wrote.indexOf(j); if (a >= 0) wrote.splice(a, 1); a = jobs.indexOf(j); if (a >= 0) jobs.splice(a, 1); ix.setTransform(1, 0, 0, 1, 0, 0); ix.clearRect(0, 0, ink.width, ink.height); slotBox(); wrote.forEach(function (w) { if (w.done > 0) stamp(w.q, 0, w.done, w.o.w, w.o.dark); }); dirty = true; }
    function ring(k, ox, oy, q) { k.save(); k.strokeStyle = 'rgba(22,138,107,.85)'; k.lineWidth = 2.6; k.lineCap = 'round'; k.beginPath(); k.ellipse(ox + circle.x, oy + circle.y, circle.w, circle.h, -0.06, -2.4, -2.4 + 6.7 * ease(q)); k.stroke(); k.restore(); }
    function turn(cb) {                                                     // the used sheet goes over the rod
      var c = document.createElement('canvas'), k = c.getContext('2d'), p = L.pad, P = im[way + '-plate'], z = A.px[way]; c.width = ink.width; c.height = ink.height;
      if (P) k.drawImage(P, (p[0] + L.at[0]) * z, (p[1] + L.at[1]) * z, p[2] * z, p[3] * z, 0, 0, c.width, c.height); k.drawImage(ink, 0, 0); if (circle) { k.scale(c.width / p[2], c.height / p[3]); ring(k, 0, 0, 1); } clearInk(); S.play('page'); flip = { c: c, t0: now, ms: calm ? 1 : 250 }; pen.away = true; penHome(); later(calm ? 1 : 120, cb); dirty = true;
    }
    function penHome(at) { var a = way === 'up' ? [393, 214] : [L.safe[0] + 190, 120]; pen.away = true; pen.tx = a[0]; pen.ty = a[1]; if (at) { pen.x = a[0]; pen.y = a[1]; } }
    function later(ms, f) { timers.push({ t: now + ms, f: f }); kick(); }

    /* ---- the beads ---- */
    function setRod(i, v, wait) {
      var r = rods[i], u = v >= 5 ? 1 : 0, n = v % 5, q, b, moved = 0, on; r.v = v;
      for (q = 0; q < 5; q++) { b = r.b[q]; on = q === 4 ? u : q < n ? 1 : 0; if (b.on === on) continue; b.a = b.p; b.z = on; b.on = on; b.t0 = now + (wait || 0) + (calm ? 0 : (q === 4 ? 0 : on ? (3 - q) * 0 : 0) + moved * 16); b.d = calm ? 1 : 170; b.live = 1; moved++; }
      if (moved) { later((wait || 0) + (calm ? 1 : 95), function () { S.play('clack', moved); if (!calm) { r.shiver = now; if (rods[i - 1]) rods[i - 1].shiver = Math.max(rods[i - 1].shiver, now - 60); if (rods[i + 1]) rods[i + 1].shiver = Math.max(rods[i + 1].shiver, now - 60); } dirty = true; }); }
      dirty = true;
    }
    function show(n, step) { var t = String(n === '' || n === null ? 0 : n), i; while (t.length < 6) t = '0' + t; t = t.slice(-6); for (i = 0; i < 6; i++) if (rods[i].v !== +t.charAt(i)) setRod(i, +t.charAt(i), (5 - i) * (step || 0)); }
    function drawBeads() {
      var z = L.sor.k, X0 = L.sor.x - 10, Y0 = L.sor.y - 14, top = L.sor.y + 23 * z, dk = 76.6 * z, at = A.bits, B = im.bits, moving = false, i, q, b, r, t, cx, y, bk = [], sh, amp, f = s * dpr;
      for (i = 0; i < 6; i++) { r = rods[i]; for (q = 0; q < 5; q++) { b = r.b[q]; if (b.live) { t = (now - b.t0) / b.d; if (t >= 1) { b.p = b.z; b.live = 0; } else { b.p = b.a + (b.z - b.a) * (t <= 0 ? 0 : thud(t)); } moving = true; }
          sh = 0; if (r.shiver && now - r.shiver < 170) { amp = 1 - (now - r.shiver) / 170; sh = Math.sin((now - r.shiver) / 13 + q * 1.7) * 0.022 * amp * amp; moving = true; } if (!calm && now - r.hop < 340 && r.hop > 0) { t = (now - r.hop) / 340 - (q === 4 ? 0 : q * 0.05); if (t > 0 && (b.on || r.poke === r.hop)) sh += (q === 4 ? -1 : 1) * (b.on ? 1 : -0.7) * (t < 0.42 ? Math.sin(t / 0.42 * Math.PI / 2) : Math.max(0, 1 - Math.pow((t - 0.42) / 0.4, 2))) * 0.17; moving = true; }   // away from the beam, then knocked home
          y = q === 4 ? 0.15 + 0.31 * b.p : 0.91 + 0.30 * q + 0.32 * (1 - b.p); bk.push({ i: i, q: q, y: top + (y + sh) * dk + 3.9 * z, k: b.k, u: q === 4 }); } }
      if (!moving && still && !drawBeads.redo) { unit(x); shadow(); x.drawImage(lay, X0, Y0, lay.width / f, lay.height / f); return false; }
      still = !moving; drawBeads.redo = false; bk.sort(function (a, b) { return a.y - b.y; });
      function shadow() { x.save(); x.beginPath(); x.rect(L.sor.x + 18 * z, top, L.sor.w - 36 * z, 2.28 * dk); x.clip(); x.globalAlpha = 0.5; x.drawImage(sha, X0, Y0, lay.width / f, lay.height / f); x.restore(); }
      function put(c, n, cx, cy, k) { var a = at[n]; c.drawImage(B, a[0], a[1], a[2], a[3], cx - a[4] * k, cy - a[5] * k, a[6] * k, a[7] * k); }
      sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, lay.width, lay.height); sx.setTransform(f, 0, 0, f, -X0 * f, -Y0 * f);   // shadows first, one tone, inside the frame only
      bk.forEach(function (b) { put(sx, 'bead_sh', rodX(b.i), b.y + 19.3 * z, z); }); unit(x); shadow();
      var beam = top + 0.62 * dk, end = top + 2.28 * dk; lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, lay.width, lay.height); lx.setTransform(f, 0, 0, f, -X0 * f, -Y0 * f);
      bk.forEach(function (b) { if (b.u) put(lx, 'bead' + b.k, rodX(b.i), b.y, z); }); lx.clearRect(X0, beam, L.sor.w + 20, 300); bk.forEach(function (b) { if (!b.u) put(lx, 'bead' + b.k, rodX(b.i), b.y, z); }); lx.clearRect(X0, end, L.sor.w + 20, 300);
      if (im[way + '-shade']) { lx.globalCompositeOperation = 'source-atop'; lx.drawImage(im[way + '-shade'], L.sor.x, L.sor.y, L.sor.w, 230 * z); lx.globalCompositeOperation = 'source-over'; }
      unit(x); x.drawImage(lay, X0, Y0, lay.width / f, lay.height / f); return moving;
    }
    /* ---- folded paper: a fraction has no place on the beads, so the frame is laid aside for strips, every one the same whole ---- */
    function fold(it) {                                                     // the asked parts are shaded; the last strip is plain until the answer is in
      var f = it && it.s === 'frac' && it.q.match(/\d+\/\d+/g), a = f && String(it.a).split('/'); if (!f || !a[1]) { if (paper) { paper.off = now; dirty = true; } return; }
      var old = paper && !paper.off; paper = { t0: now, in0: old ? 0 : now, off: 0, ans: 0, rows: f.map(function (t, i) { t = t.split('/'); return { n: +t[0], d: +t[1], part: [[+t[0], i]] }; }) };
      paper.rows.push({ n: +a[0], d: +a[1], last: 1, part: paper.rows.map(function (r, i) { return [r.n * a[1] / r.d, i]; }) }); if (!im[way + '-paper3']) load(way + '-paper3', function () { dirty = true; kick(); }); dirty = true;
    }
    function unfold() { if (!paper || paper.ans) return; paper.ans = now; var n = paper.rows[paper.rows.length - 1].n, i; for (i = 0; i < Math.min(n, 6); i++) later(calm ? 1 : 170 + i * 340 / Math.min(n, 6), function () { S.play('tick', 5); }); dirty = true; }
    function tag(c, t, r) { var q = [], m = t.split('/'), z = r[3] * 0.34, cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2; if (m[1]) { q = H.lay(m[0], cx - H.width(m[0], z) / 2, cy - r[3] * 0.07, z); q.push([[cx - r[2] * 0.3, cy + 0.6], [cx + r[2] * 0.3, cy - 0.4]]); q = q.concat(H.lay(m[1], cx - H.width(m[1], z) / 2, cy + r[3] * 0.41, z)); } else { z = r[3] * 0.5; q = H.lay(t, cx - H.width(t, z) / 2, cy + z / 2, z); }
      c.strokeStyle = 'rgba(58,61,76,.92)'; c.lineWidth = z * 0.115; c.lineCap = c.lineJoin = 'round'; q.forEach(function (k) { c.beginPath(); k.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.stroke(); }); }
    function drawPaper() {
      if (!paper) return false; var three = paper.rows.length > 2, P = im[way + '-paper' + (three ? 3 : 2)], B = L.strips.box, R = L.strips[three ? 'three' : 'two'], f = s * dpr, al, e = now - paper.t0, u = paper.ans ? now - paper.ans : -1, live, c, k, i; if (!P) { paperOn = 0; return false; }
      al = calm ? (paper.off ? 0 : 1) : paper.off ? 1 - (now - paper.off) / 220 : paper.in0 ? clamp((now - paper.in0) / 220, 0, 1) : 1; if (al <= 0 && paper.off) { paper = null; paperOn = 0; return true; } live = al < 1 || !calm && (e < 620 || u >= 0 && u < 620);
      c = pcv; if (!paper.c || live || paper.was !== paper.ans) { paper.was = paper.ans; paper.c = 1; i = Math.round(B[2] * f); if (c.width !== i) { c.width = i; c.height = Math.round(B[3] * f); } k = c.getContext('2d'); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, c.width, c.height); k.drawImage(P, 0, 0, c.width, c.height); k.setTransform(f, 0, 0, f, -B[0] * f, -B[1] * f);
        paper.rows.forEach(function (r, i) { strip(k, r, R[i], calm ? 1 : r.last ? 0 : clamp((e - 120 - i * 130) / 330, 0, 1), r.last ? (u < 0 ? -1 : calm ? 1 : u / 560) : 1); }); }
      paperOn = al; x.save(); x.globalAlpha = al; x.drawImage(pcv, B[0], B[1], B[2], B[3]); x.restore(); return live;
    }
    var CRAYON = [['rgba(238,166,48,.80)', 'rgba(196,118,20,.34)'], ['rgba(36,150,117,.78)', 'rgba(8,92,70,.34)']];
    function strip(k, r, R, inq, u) {
      var a = R[0], b = R[1], w = b[2] / r.d, i, X, n = 0, q, cr = r.last ? clamp(u / 0.3, 0, 1) : 1, g, done = 0; tag(k, r.last && u < 0 ? '?' : r.n + '/' + r.d, a); if (r.last && u < 0) return;
      for (i = 1; i < r.d; i += 2) { X = b[0] + i * w; g = k.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, 'rgba(84,98,160,' + 0.2 * cr + ')'); g.addColorStop(1, 'rgba(84,98,160,' + 0.05 * cr + ')'); k.fillStyle = g; k.fillRect(X, b[1], w, b[3]); }     // every other fold leans away from the window
      r.part.forEach(function (p) { for (i = 0; i < Math.round(p[0]); i++, n++) { q = r.last ? clamp((u - 0.3) / 0.7 * r.n - n, 0, 1) : clamp(inq * r.n - n, 0, 1); if (q > 0) crayon(k, b[0] + n * w + 1.6, b[1] + 2.2, w - 3.2, b[3] - 4.4, CRAYON[p[1] % 2], q, n); } });
      for (i = 1; i < r.d; i++) { X = b[0] + i * w; if (i / r.d > cr) break; k.lineWidth = 1.3; k.strokeStyle = 'rgba(66,72,120,.62)'; k.beginPath(); k.moveTo(X, b[1] + 0.6); k.lineTo(X, b[1] + b[3] - 0.6); k.stroke(); k.lineWidth = 1.1; k.strokeStyle = 'rgba(255,255,255,.85)'; k.beginPath(); k.moveTo(X + 1.3, b[1] + 0.8); k.lineTo(X + 1.3, b[1] + b[3] - 0.8); k.stroke(); }
    }
    function crayon(k, X, Y, w, h, col, q, seed) {                           // coloured pencil: a wash that lets the paper's light through, then the strokes
      var i, n, t; k.save(); k.beginPath(); k.rect(X, Y, w * q, h); k.clip(); k.globalCompositeOperation = 'multiply'; k.fillStyle = col[0]; k.fillRect(X, Y, w, h); k.strokeStyle = col[1]; k.lineCap = 'round'; for (i = -h, n = 0; i < w; i += 3.4, n++) { t = grain(n * 3.7 + seed * 11.3); k.lineWidth = 1.1 + t * 1.5; k.beginPath(); k.moveTo(X + i + t * 1.6, Y + h); k.lineTo(X + i + h * 0.8 + t * 2.4, Y); k.stroke(); } k.restore();
    }
    function drawBeam() {                                                   // the green dot marks the ones; on the title it marks the grade, and each rod wears its own
      var z = L.sor.k, y = L.sor.y + 23 * z + 0.69 * 76.6 * z - 1.2 * z, g, i; i = tray === 'result' && room === 'title' ? st.g : 5; x.save(); x.translate(rodX(i), y); x.scale(1, 0.77); g = x.createRadialGradient(-1.6 * z, -2 * z, 0.4, 0, 0, 7 * z); g.addColorStop(0, '#7fe3c4'); g.addColorStop(0.35, '#1fa07f'); g.addColorStop(1, '#0c5f49'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 6.6 * z, 0, 6.3); x.fill(); x.restore();
    }
    function inlay(c, t, cx, cy, size, col) { var w = H.width(t, size, 0.2), q = H.lay(t, cx - w / 2, cy + size / 2, size, 0.2, 0), a, b, p; c.save(); c.lineCap = c.lineJoin = 'round'; for (p = 0; p < 2; p++) { c.strokeStyle = p ? col : 'rgba(0,0,0,.55)'; c.lineWidth = size * 0.13; c.save(); if (!p) c.translate(0, -0.9); for (a = 0; a < q.length; a++) { c.beginPath(); for (b = 0; b < q[a].length; b++) c[b ? 'lineTo' : 'moveTo'](q[a][b][0], q[a][b][1]); c.stroke(); } c.restore(); } c.restore(); }

    /* ---- the tray ---- */
    function lay_(name, texts) { tray = name; labels = texts; press = []; held = -1; trayAt = now; stale = dirty = true; }
    function tileText(c, i, dn) { var r = L.sets[tray][i], t = labels[i], z; if (!t) return; if (t.indexOf('|') > 0) { var m = t.split('|'), cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2 + (dn ? 5.5 : 0), wd = r[2] * 0.87, g = tray === 'sprint', q = g ? m[1] : m[1].replace(/ ([^\d ]) /g, '$1'), big = Math.min(r[3] * (g ? 0.33 : 0.3), wd / H.width(m[0], 1)), sm = Math.min(r[3] * (g ? 0.33 : 0.34), wd / H.width(q, 1)); burn(c, m[0], cx, cy - r[3] * 0.2, big, 0, 0.125); burn(c, q, cx, cy + r[3] * 0.225, sm, 0, 0.13); return; } z = tray === 'keys' ? r[3] * 0.62 : tray === 'three' ? Math.min(r[2] * 0.5, r[3] * 0.4) : i === 0 && tray !== 'sprint' ? r[3] * 0.44 : r[3] * 0.42; if (!frac(t)) z = Math.min(z, r[2] * 0.82 / H.width(t, 1)); else z = Math.min(z, r[3] * 0.34); burnTile(c, t, r[0] + r[2] / 2, r[1] + r[3] / 2 + (dn ? 5.5 : 0), z); }
    function cell(c, name, i, dn) { var P = im[way + '-' + name + (dn ? '_dn' : '')] || im[way + '-' + name], r = L.sets[name][i], T = L.tray, z = A.px[way], X = r[0] - 4, Y = r[1] - 3, w = r[2] + 8, h = r[3] + 11; if (P) c.drawImage(P, (X - T[0] + 4) * z, (Y - T[1] + 4) * z, w * z, h * z, X, Y, w, h); }
    function draft() {                                                      // everything that is standing still
      var P = im[way + '-plate'], T, t; bx.setTransform(1, 0, 0, 1, 0, 0); bx.fillStyle = '#e4cba0'; bx.fillRect(0, 0, base.width, base.height); if (!P) return; unit(bx); bx.imageSmoothingQuality = 'high'; bx.drawImage(P, -L.at[0], -L.at[1], L.plate[0], L.plate[1]);
      T = L.tray; t = im[way + '-' + tray]; if (t) bx.drawImage(t, T[0] - 4, T[1] - 4, T[2] + 8, T[3] + 6); for (var i = 0; i < labels.length; i++) tileText(bx, i, false);
      var z = L.sor.k; inlay(bx, 'FAST MATH', L.sor.x + L.sor.w / 2, L.sor.y + 11 * z, 11.5 * z, '#D9B77C'); if (room === 'title') for (i = 0; i < 6; i++) inlay(bx, i ? String(i) : 'K', rodX(i), L.sor.y + 23 * z + 2.28 * 76.6 * z + 11 * z, 13.5 * z, i === st.g ? '#5fd3b0' : '#E2C48C');
    }
    function slotBox() { var b = cur && cur.box; if (!b || room !== 'ask' && room !== 'race') return; if (frac(String(cur.it.a))) b = [b[0], b[1] - cur.z * 0.1, b[2], b[3] + cur.z * 0.32]; var q = [[[b[0], b[1] - 2], [b[0] + b[2], b[1] - 3], [b[0] + b[2] + 1, b[1] + b[3] + 5], [b[0] - 1, b[1] + b[3] + 6], [b[0], b[1] - 2]]]; stamp(q, 0, 9999, 0.7, 0.5); }

    /* ---- one frame ---- */
    function frame(t) {
      raf = 0; if (dead) return; if (!cv.isConnected) { stop(); return; } now = t; if (W._fmFT) W._fmFT.tick(t); size(); var live = false, i, p = L.pad, f = s * dpr, q, due = timers.filter(function (d) { return d.t <= now; }); timers = timers.filter(function (d) { return d.t > now; }); due.forEach(function (d) { d.f(); });
      if (!im.ok) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#e4cba0'; x.fillRect(0, 0, cv.width, cv.height); kick(); return; }
      if (stale) { draft(); stale = false; } x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(base, 0, 0); unit(x);
      if (jobs.length) { q = jobs[0]; if (!q.t0) { q.t0 = now; if (!q.o.quiet) S.play('pencil', q.ms); } i = clamp((now - q.t0) / q.ms, 0, 1) * q.len; stamp(q.q, q.done, i + 0.01, q.o.w, q.o.dark); q.done = i; if (!q.o.quiet) { var tp = tipAt(q.q, i); pen.away = false; pen.tx = p[0] + tp[0]; pen.ty = p[1] + tp[1]; if (now - q.t0 > 60) { pen.x = pen.tx; pen.y = pen.ty; } } if (now - q.t0 >= q.ms) { jobs.shift(); if (q.o.then) later(1, q.o.then); if (!jobs.length) later(220, function () { if (!jobs.length) { penHome(); dirty = true; } }); } live = true; }
      x.drawImage(ink, p[0], p[1], p[2], p[3]);
      if (circle) { q = clamp((now - circle.t0) / 190, 0, 1); ring(x, p[0], p[1], q); if (q < 1) live = true; }
      if (flip) { q = (now - flip.t0) / flip.ms; if (q >= 1) flip = null; else { q = q * q * (3 - 2 * q); var hh = p[3] * (1 - q); x.save(); x.fillStyle = 'rgba(60,70,110,.22)'; x.fillRect(p[0], p[1] + L.rod - 6, p[2], hh + 14 * Math.sin(q * 3.14)); x.drawImage(flip.c, p[0], p[1] + (L.rod - 8) * q, p[2], hh); i = x.createLinearGradient(0, p[1], 0, p[1] + hh); i.addColorStop(0, 'rgba(80,95,140,' + 0.45 * q + ')'); i.addColorStop(1, 'rgba(255,250,235,' + 0.5 * q + ')'); x.fillStyle = i; x.fillRect(p[0], p[1], p[2], hh); x.restore(); live = true; } }
      live = drawRail() || live; if (!paper || paperOn < 1 || paper.off) { live = drawBeads() || live; drawBeam(); } live = drawPaper() || live; live = drawPress() || live; live = drawPen() || live;
      if (live || jobs.length || timers.length) { kick(); } dirty = false;
    }
    function drawRail() { var p = L.pad, y = p[1] + L.rod - 8, w = Math.min(26, (p[2] - 40) / 10), x0 = p[0] + p[2] / 2 - 4.5 * w, i, a, t, live = false, r, X; for (i = 0; i < 10; i++) { r = rail[i]; a = A.bits['small_' + (r === 1 ? 'hon' : r === 2 ? 'pale' : 'ghost')]; X = x0 + i * w; if (r && railAt[i]) { t = (now - railAt[i]) / 260; if (t < 1) { X += (1 - thud(t)) * 40; live = true; } } if (room === 'title') continue; x.drawImage(im.bits, a[0], a[1], a[2], a[3], X - a[4], y - a[5], a[6], a[7]); } return live; }
    function drawPress() { var live = false, i, q, e = now - trayAt, n = L.sets[tray] ? L.sets[tray].length : 0; for (i = 0; i < n; i++) { q = i * 14; if (!calm && e < q + 90) { cell(x, tray, i, true); tileText(x, i, true); live = true; } else if (press[i] && now < press[i]) { cell(x, tray, i, true); tileText(x, i, true); live = true; } } return live; }
    function drawPen() { var d = Math.sqrt(Math.pow(pen.tx - pen.x, 2) + Math.pow(pen.ty - pen.y, 2)), live = d > 0.6, k = calm ? 1 : 1 - Math.pow(0.68, clamp((now - (pen.t || 0)) / 16.7, 0.2, 12)), far = d > 40; pen.t = now; pen.x += (pen.tx - pen.x) * k; pen.y += (pen.ty - pen.y) * k; pen.lift = far ? Math.min(14, d * 0.1) : 0;
      function put(n, dx, dy, al) { var q = A.bits[n]; x.globalAlpha = al; x.drawImage(im.bits, q[0], q[1], q[2], q[3], pen.x + dx - q[4], pen.y + dy - q[5], q[6], q[7]); x.globalAlpha = 1; }
      if (pen.away && d < 16) { put('pen_rest_sh', 0, 0, 0.5); put('pen_rest', 0, 0, 1); } else { put('pen_write_sh', pen.lift * 0.7, pen.lift * 0.5, 0.42); put('pen_write', 0, -pen.lift, 1); } return live; }
    function kick() { if (!raf && !dead) raf = W.requestAnimationFrame(frame); }

    /* ---- what the pad says ---- */
    function put(t, cy, z, ms, o) { var out = {}, j = write(pencil(t, L.pad[2] / 2, cy + z / 2, z, o && o.slot, out), ms, o); j.slot = out.slot; return j; }
    function fit(t, z, w, slot) { return Math.min(z, w / lineW(t, 1, slot)); }
    function wrap(t, z, w) { var o = [], l = ''; t.split(' ').forEach(function (k) { if (l && lineW(l + ' ' + k, z) > w) { o.push(l); l = k; } else l = l ? l + ' ' + k : k; }); o.push(l); return o; }
    function mid(k) { return L.rod - 4 + (L.pad[3] - L.rod) * k; }
    function ask(animate) {                                                 // the problem, in pencil, as large as the paper takes
      var it = cur.it, W0 = L.pad[2] - 34, up = way === 'up', n = frac(String(it.a)) ? 2 : String(it.a).length, z, ms = animate ? 330 : 1, j, lines, i, big = up ? 74 : 58; cur.box = null; cur.ans = null;
      if (cur.race && /^[IA]/.test(it.q)) { put(it.q, mid(up ? 0.2 : 0.22), up ? 24 : 19, 1, { quiet: 1, w: 1.2 }); z = up ? 62 : 46; j = put('= _', mid(0.64), z, 1, { quiet: 1, slot: Math.max(n, 3) }); cur.box = slotOf(j); cur.z = z; slotBox(); return; }
      if (it.q === '') { dots(it.p[0], ms); cur.say = 'How many?'; return; }
      if (/[a-z]/.test(it.q)) { z = up ? 27 : 20; lines = wrap(it.q, z, W0); for (i = 0; i < lines.length; i++) put(lines[i], mid(up ? 0.19 : lines.length > 1 ? 0.17 : 0.26) + i * z * (up ? 1.4 : 1.3), z, ms / lines.length); z = up ? 54 : 36; j = put('= _', mid(up ? 0.78 : 0.79), z, 60, { slot: Math.max(n, 2) }); cur.box = slotOf(j); cur.z = z; slotBox(); return; }
      if (it.q.indexOf('_') >= 0) { z = fit(it.q, big, W0, Math.max(n, 2)); j = put(it.q, mid(0.5), z, ms, { slot: Math.max(n, 2) }); }
      else { z = fit(it.q + ' = _', big, W0, Math.max(n, 2)); if (z >= (up ? 46 : 44)) j = put(it.q + ' = _', mid(0.5), z, ms, { slot: Math.max(n, 2) }); else { z = Math.min(up ? 60 : 38, W0 / lineW(it.q, 1)); put(it.q, mid(up ? 0.29 : 0.29), z, ms); j = put('= _', mid(up ? 0.75 : 0.76), z, 70, { slot: Math.max(n, 2) }); } }
      cur.box = slotOf(j); cur.z = z; slotBox();
    }
    function slotOf(j) { return j.slot || null; }
    function dots(n, ms) {                                                  // rings to count, in fives, the way the squares run
      var q = [], up = way === 'up', per = 10, rows = Math.ceil(n / per), d = up ? 27 : 25, i, a, r = d * 0.34, X, Y, c, w = Math.min(n, per), t; for (i = 0; i < n; i++) { X = L.pad[2] / 2 + ((i % per) - (w - 1) / 2) * d + (n > 5 ? ((i % per) >= 5 ? 5 : -5) : 0); Y = mid(0.5) + (Math.floor(i / per) - (rows - 1) / 2) * d * 1.25; c = []; for (a = 0; a <= 14; a++) { t = -1.3 + a / 14 * 6.5; c.push([X + Math.cos(t) * r, Y + Math.sin(t) * r]); } q.push(c); } write(q, ms * 1.4, { w: 1.7 });
    }
    function drawTyped() { if (cur.ans) { rub(cur.ans); cur.ans = null; } var b = cur.box, z, t = typed, w; if (!b || t === '') return; z = frac(t) ? cur.z * 0.9 : Math.min(cur.z, b[2] / H.width(t, 1)); cur.ans = write(pencil(t, b[0] + b[2] / 2, b[1] + b[3] / 2 + z / 2, z), 70, { quiet: 1, w: 1.75 }); }
    function redraft() { if (!L || !im.first && !cur && room === 'title' && !title) return; clearInk(); if (room === 'title') titlePad(1); else if (room === 'ask' && cur) { ask(false); if (typed) drawTyped(); } else if (room === 'miss') missPad(1); else if (room === 'result') resultPad(1); else if (room === 'sprints') sprintsPad(1); else if (room === 'raceend') raceEndPad(1); else if (room === 'race' && cur && !cur.hide) { ask(false); if (typed) drawTyped(); } }

    /* ---- the rooms ---- */
    var WORD = { count: 'Count', bond: 'Make it', add: 'Add', sub: 'Take away', place: 'Places', mul: 'Times', div: 'Share', frac: 'Fractions' }, P = W.FM_SPRINT, sp = null;
    function kindTiles() { return K.slips(C, st); }
    function slipText(o) { return WORD[o.s] + '|' + sample(o); }
    function sample(o) { var it = C.by[o.id]; if (it.s === 'count' || it.s === 'place') { var m = it.q.match(/\d+/g); return m ? (it.s === 'count' ? m.slice(0, 3).join(' ') : m.sort(function (a, b) { return b.length - a.length; })[0]) : '1 2 3'; } if (it.s === 'frac') return it.q.split(' ')[0]; return it.q.replace('_', '?'); }
    function titlePad(ms) { var up = way === 'up'; put('Fast Math', mid(up ? 0.37 : 0.38), up ? 54 : 47, ms || 620, { w: 2 }); put('Tap a rod to pick a grade.', mid(up ? 0.78 : 0.82), up ? 20 : 18, ms || 420, { w: 1.15 }); }
    function toTitle() { room = 'title'; rail = []; cur = null; slips = kindTiles(); lay_('result', ['Begin'].concat(slips.map(slipText))); clearInk(); titlePad(); fold(); show(12345, 40); say.textContent = 'Fast Math. Begin.'; }
    var slips = [], door = null;
    function start(kind, again) { title = false; K.begin(C, st, kind || st.kind || 'add', again); set = { n: 0, ok: 0, run: set ? set.run : 0, miss: null, t0: now, ms: 0 }; rail = []; railAt = []; if (W.st) W.st(); room = 'wait'; if (st.kind !== 'frac') { fold(); show(0, 14); } turn(nextOne); }
    function nextOne() { var p = K.next(C, st, Math.random); cur = { it: p.it, tiles: p.tiles, back: p.back }; typed = ''; chosen = null; lock = false; room = 'ask'; circle = null; fold(p.it); if (!paper || paper.off) show(0, 10);
      if (p.tiles) { var o = [p.it.a, p.it.w[0][0], p.it.w[1][0]]; o.sort(function (a, b) { return frac(String(a)) ? parseInt(a, 10) / parseInt(String(a).split('/')[1], 10) - parseInt(b, 10) / parseInt(String(b).split('/')[1], 10) : a - b; }); cur.o = o; lay_('three', o.map(String)); } else lay_('keys', KEYS);
      ask(true); say.textContent = p.it.q.replace('_', 'what'); shownAt = now; }
    function key(k) { if (room !== 'ask' && room !== 'race' || lock || cur.tiles) return; if (k === '\u2190') typed = typed.slice(0, -1); else if (k === '\u2713') { if (typed !== '') { if (room === 'race') raceAnswer(+typed); else settle(+typed); } return; } else if (typed.length < (cur.len || Math.min(6, Math.max(String(cur.it.a).length, 3) + 1))) typed = (typed === '0' ? '' : typed) + k; show(typed, 0); drawTyped(); dirty = true; }
    function settle(v) {
      var it = cur.it, ms = now - shownAt, r; lock = true; r = K.answer(C, st, it, v, ms, cur.back); store('lw_fm_climb', st); set.n++; rail[set.n - 1] = r.right ? 1 : 2; railAt[set.n - 1] = now; set.ms += ms;
      if (r.right) { set.ok++; set.run++; if (W._e) { W._e('progress'); if (set.run % 10 === 0) W._e('milestone'); } if (typeof v === 'number') show(v, 0); unfold(); later(cur.tiles ? 150 : 10, function () { rods.forEach(function (q, i) { if (q.v) { q.hop = now + (5 - i) * 45; if (!calm) later((5 - i) * 45 + 270, function () { S.play('tick', 5 - i); }); } }); S.play('right', set.ok); dirty = true; });
        if (cur.box) circle = { t0: now + 40, x: cur.box[0] + cur.box[2] / 2, y: cur.box[1] + cur.box[3] / 2 + (paper ? cur.z * 0.06 : 0), w: cur.box[2] / 2 + 11, h: cur.box[3] / 2 + 8 + (paper ? cur.z * 0.17 : 0) }; say.textContent = 'Right.'; later(paper ? 1150 : set.n >= 10 ? 900 : 560, set.n >= 10 ? finish : function () { turn(nextOne); }); }
      else { set.run = 0; set.miss = it.id; cur.v = v; cur.why = r.why; room = 'miss'; later(260, function () { clearInk(); missPad(); if (typeof it.a === 'number') show(it.a, 45); unfold(); lay_('title', ['Go on']); missAt = now; }); }
    }
    var missAt = 0;
    function fact(it) { var q = it.q; if (q === '') return String(it.a); if (/^Round/.test(q)) return q.replace('Round ', '').replace(/$/, '') + ' is ' + it.a; if (/[a-z]/.test(q)) return q.replace(/^What is the value of the|^Value of the/, 'The') + ' is ' + it.a; if (q.indexOf('_') >= 0) return q.replace('_', it.a); return q + ' = ' + it.a; }
    function why(it, v, code) { var a = it.p[0], b = it.p[1], k; if (it.g < 2 || frac(String(v))) return it.g < 2 ? '' : { topsbottoms: 'Only the tops add.', keeptop: 'The top grows too.', addsame: 'Times both, not plus.', topsonly: 'Make the pieces match first.' }[code] || '';
      if (it.s === 'mul') { if (v % b === 0 && v / b !== a && v / b <= 12 && v) return v + ' is ' + v / b + ' \u00d7 ' + b + '.'; if (v % a === 0 && v / a <= 12 && v) return v + ' is ' + a + ' \u00d7 ' + v / a + '.'; if (v === a + b) return v + ' is ' + a + ' + ' + b + '.'; }
      if (it.s === 'div' && v * b < 1000 && v) return v + ' \u00d7 ' + b + ' is ' + v * b + '.'; if (it.s === 'add' && v === Math.abs(a - b)) return v + ' is ' + Math.max(a, b) + ' ' + MI + ' ' + Math.min(a, b) + '.'; if (it.s === 'sub' && v === a + b) return v + ' is ' + a + ' + ' + b + '.';
      k = Math.abs(v - it.a); if (k === 1) return v + ' is one away.'; if (k === 10) return v + ' is ten away.'; return { swap: 'The digits turned around.', nocarry: 'Carry the ten.', smallbig: 'Open a ten first.', lesszero: 'Count the places.', morezero: 'Count the places.', whole: v + ' is the whole.', wrongway: v + ' is farther.', toten: 'That is the nearest ten.', step1: 'Look at the step.' }[code] || ''; }
    function missPad(ms) {                                                  // the child's number stays, small; the whole fact beside it, large
      var it = cur.it, up = way === 'up', W0 = L.pad[2] - 34, f = fact(it), w = why(it, cur.v, cur.why), z, lines, i, y, mine = 'You put ' + cur.v;
      z = up ? 22 : 16; put(mine, mid(up ? 0.17 : 0.17), z, ms || 1, { quiet: 1, w: 1.15, dark: 0.62 });
      if (/[a-z]/.test(f)) { z = up ? 33 : 22; lines = wrap(f, z, W0); } else { z = fit(f, f.indexOf('/') > 0 ? (up ? 46 : 27) : up ? 60 : 38, W0); lines = [f]; } y = mid(w ? (up ? 0.5 : 0.53) : 0.58) - (lines.length - 1) * z * 0.62; for (i = 0; i < lines.length; i++) put(lines[i], y + i * z * 1.25, z, ms || 520 / lines.length, { w: 1.9 });
      if (w) { z = fit(w, up ? 27 : 18, W0); put(w, mid(f.indexOf('/') > 0 ? 0.88 : up ? 0.84 : 0.87), z, ms || 380, { w: 1.25 }); } say.textContent = f + '. ' + w; }
    function finish() {
      var win = set.ok >= 8, r = { w: win, s: set.ok, acc: Math.round(set.ok * 10), spd: Math.round(set.ms / 100) / 10, st: set.run, mode: 'practice ' + st.kind }; st.sets++; visit++; store('lw_fm_climb', st); if (W._e) W._e(win ? 'game_win' : 'game_loss'); if (W._sr) W._sr('numbergarden', r);
      room = 'result'; cur = null; slips = K.slips(C, st); var again = set.miss && set.miss !== undefined ? C.by[set.miss] : null; lay_('result', [again ? tryText(again) : 'Ten more'].concat(slips.map(slipText))); clearInk(); circle = null; fold(); resultPad(); for (var i = 0; i < 10; i++) railAt[i] = now + i * 70; for (i = 0; i < 10; i++) later(i * 70 + 60, (function (k) { return function () { S.play('tick', k); }; })(i)); show(st.right, 70); say.textContent = set.ok + ' of 10.';
    }
    function tryText(it) { return it.q === '' || /[a-z,]/.test(it.q) ? 'Try it again' : it.q.replace(/ = _$/, '').replace('_', '?') + ' again'; }
    function resultPad(ms) { var up = way === 'up', W0 = L.pad[2] - 34, m = set.miss ? fact(C.by[set.miss]) : '', z; if (m.length < 4) m = ''; var fr = m.indexOf('/') > 0; put(set.ok === 10 ? 'All ten' : set.ok + ' of 10', mid(fr ? (up ? 0.25 : 0.2) : m ? (up ? 0.28 : 0.25) : 0.38), up ? (fr ? 52 : 58) : fr ? 28 : m ? 33 : 40, ms || 380, { w: 2 }); if (m) put(m, mid(up ? 0.6 : fr ? 0.53 : 0.585), fit(m, up ? 34 : fr ? 19 : 22, W0), ms || 380, { w: 1.5 }); var a = st.right + (st.right === 1 ? ' bead' : ' beads'), c = up ? 19 : 16, y = mid(0.87) + c / 2, d = 'Sprint \u2192', e = up ? 24 : 20; write(H.lay(a, 20, y, c), ms || 300, { w: 1.1 }); write(H.lay(d, L.pad[2] - H.width(d, e) - (up ? 46 : 34), y + 1, e), ms || 260, { w: 1.5 }); door = [L.pad[0] + L.pad[2] - H.width(d, e) - 66, L.pad[1] + mid(0.87) - 25, H.width(d, e) + 66, 50]; }

    /* ---- the sixty second drills, behind one finished set ---- */
    function sprints() { room = 'sprints'; sp = null; rail = []; circle = null; cur = null; lay_('sprint', P.keys.map(function (k) { var b = P.best(k); return P.name[k] + (b ? '|Best ' + b : ''); })); clearInk(); sprintsPad(); show(60, 30); say.textContent = 'Sprint. Sixty seconds. Pick one.'; }
    function sprintsPad(ms) { var up = way === 'up'; put('Sprint', mid(up ? 0.36 : 0.38), up ? 58 : 46, ms || 420, { w: 2 }); put('60 seconds. Pick one.', mid(up ? 0.78 : 0.82), up ? 21 : 18, ms || 380, { w: 1.15 }); }
    function race(m) { P.pick(m); sp = { m: m, ok: 0, n: 0, run: 0, top: 0, d: 1, t0: 0, sum: 0, left: 60, id: (sp ? sp.id : 0) + 1 }; if (W.st) W.st(); room = 'wait'; circle = null; for (var i = 0; i < 10; i++) { rail[i] = 1; railAt[i] = now + i * 25; } show(0, 10); turn(function () { sp.t0 = now; lay_('keys', KEYS); step(); clock(sp.id); }); }
    function clock(id) { if (!sp || sp.id !== id || sp.over) return; var g = (now - sp.t0) / 1000, k; if (g >= 60) { raceEnd(); return; } k = 10 - Math.floor(g / 6); for (var i = 0; i < 10; i++) if (rail[i] === 1 && i >= k) { rail[i] = 0; S.play('tick', 0); } later(200, function () { clock(id); }); }
    function step() { if (!sp || sp.over) return; var p = P.next(sp.m, sp.d), id = sp.id; typed = ''; lock = false; circle = null; cur = { it: { id: 'sprint', s: sp.m, g: 5, p: [], q: p.q, a: p.a }, race: 1, len: p.len }; show(0, 0); clearInk(); room = 'race';
      if (p.flash) { lock = true; cur.hide = 1; var i = 0; (function on() { if (!sp || sp.id !== id || sp.over) return; clearInk(); if (i >= p.flash.length) { cur.hide = 0; lock = false; sp.q0 = now; ask(false); return; } put(String(p.flash[i++]), mid(0.52), way === 'up' ? 92 : 70, 1, { w: 2.6, quiet: 1 }); S.play('key'); later(p.ms, function () { clearInk(); later(p.gap, on); }); })(); } else { sp.q0 = now; ask(false); } }
    function raceAnswer(v) { var ok = v === cur.it.a, id = sp.id; lock = true; sp.n++; if (ok) { sp.ok++; sp.run++; sp.top = Math.max(sp.top, sp.run); if (sp.run % 5 === 0) sp.d = Math.min(5, sp.d + 1); sp.sum += now - sp.q0; if (W._e) { W._e('progress'); if (sp.run % 10 === 0) W._e('milestone'); } S.play('right', (sp.run - 1) % 10 + 1); rods.forEach(function (q, i) { if (q.v) q.hop = now + (5 - i) * 12; }); if (cur.box) circle = { t0: now, x: cur.box[0] + cur.box[2] / 2, y: cur.box[1] + cur.box[3] / 2, w: cur.box[2] / 2 + 11, h: cur.box[3] / 2 + 8 }; later(350, function () { if (sp && sp.id === id) step(); }); }
      else { sp.run = 0; sp.d = Math.max(1, sp.d - 1); sp.t0 += 850; cur.v = v; clearInk(); circle = null; missLine(); show(cur.it.a, 20); later(1200, function () { if (sp && sp.id === id) step(); }); } }
    function missLine() { var t = sp.m === 'span' ? String(cur.it.a).split('').join(' ') : sp.m === 'flash' ? String(cur.it.a) : fact(cur.it), z = fit(t, way === 'up' ? 58 : 44, L.pad[2] - 40); put(t, mid(0.52), z, 1, { w: 1.9, quiet: 1 }); say.textContent = t; }
    function raceEnd() { sp.over = 1; var best = P.best(sp.m), win = sp.ok >= 10; sp.best = best; if (sp.ok > best) P.keep(sp.m, sp.ok); if (W._e) W._e(win ? 'game_win' : 'game_loss'); if (W._sr) W._sr('numbergarden', { w: win, s: sp.ok, acc: sp.n ? Math.round(sp.ok / sp.n * 100) : 0, spd: sp.ok ? Math.round(sp.sum / sp.ok / 100) / 10 : 0, st: sp.top, mode: sp.m }); room = 'raceend'; cur = null; circle = null; rail = []; lay_('three', ['Again', 'Sprints', 'Practice']); clearInk(); raceEndPad(); show(sp.ok, 60); S.play('right', 8); say.textContent = sp.ok + ' in 60 seconds.'; missAt = now; }
    function raceEndPad(ms) { var up = way === 'up'; put(sp.ok + ' right', mid(up ? 0.34 : 0.36), up ? 60 : 46, ms || 380, { w: 2 }); put(sp.ok > sp.best ? (sp.best ? 'Your best yet. Before, ' + sp.best + '.' : 'Your first one.') : 'Your best is ' + sp.best + '.', mid(up ? 0.76 : 0.82), up ? 21 : 18, ms || 380, { w: 1.15 }); }
    var KEYS = ['1', '2', '3', '\u2190', '4', '5', '6', '0', '7', '8', '9', '\u2713'];

    /* ---- the thumb ---- */
    function tap(px, py) {
      var X = (px - ox) / s, Y = (py - oy) / s, i, r, R = L.sets[tray] || [], hit = -1, z = L.sor.k; S.wake(); if (!im.ok) return;
      for (i = 0; i < R.length; i++) { r = R[i]; if (X >= r[0] - 4 && X <= r[0] + r[2] + 4 && Y >= r[1] - 4 && Y <= r[1] + r[3] + (i === R.length - 1 ? 14 : 5)) hit = i; }
      if (hit >= 0 && labels[hit]) { press[hit] = now + 120; dirty = true; S.play('key', hit); kick(); }
      if (room !== 'title' && !paper && Y > L.sor.y && Y < L.sor.y + 240 * z && X > L.sor.x) for (i = 0; i < 6; i++) if (Math.abs(X - rodX(i)) < 29 * z && now - rods[i].hop > 300) { rods[i].hop = rods[i].poke = now; S.play('clack', 2); dirty = true; }   // touched beads rattle and settle; the answer stays
      if (room === 'title') { if (hit === 0) start(st.sets || st.t ? st.kind : 'add'); else if (hit > 0) start(slips[hit - 1].s); else if (Y > L.sor.y && Y < L.sor.y + 240 * z) for (i = 0; i < 6; i++) if (Math.abs(X - rodX(i)) < 29 * z) { pickGrade(i); } }
      else if (room === 'race') { if (hit >= 0) key(labels[hit]); }
      else if (room === 'sprints') { if (hit >= 0) race(P.keys[hit]); }
      else if (room === 'raceend') { if (now - missAt < 500) return; if (hit === 0) race(sp.m); else if (hit === 1) { room = 'wait'; turn(sprints); } else if (hit === 2) start(st.kind); }
      else if (room === 'ask') { if (hit < 0 || lock) return; if (cur.tiles) { chosen = cur.o[hit]; typed = String(chosen); drawTyped(); if (typeof chosen === 'number') show(chosen, 0); settle(chosen); } else key(labels[hit]); }
      else if (room === 'miss') { if (missAt && now - missAt > 350) { missAt = 0; if (set.n >= 10) finish(); else { room = 'wait'; turn(nextOne); } } }
      else if (room === 'result') { if (door && X > door[0] && X < door[0] + door[2] && Y > door[1] && Y < door[1] + door[3]) { S.play('tick', 4); turn(sprints); room = 'wait'; } else if (hit === 0) start(st.kind, set.miss); else if (hit > 0) start(slips[hit - 1].s); }
    }
    function pickGrade(g) { var keep = st; st = K.grade(C, g); ['right', 'sets', 'm', 't'].forEach(function (k) { st[k] = keep[k]; }); store('lw_fm_climb', st); rods[g].hop = now; S.play('clack', 3); slips = kindTiles(); labels = ['Begin'].concat(slips.map(slipText)); stale = dirty = true; kick(); }
    function down(e) { if (e.pointerType === 'mouse' && e.button) return; var r = cv.getBoundingClientRect(); now = Math.max(now, W.performance.now()); tap(e.clientX - r.left, e.clientY - r.top); kick(); e.preventDefault(); }
    function keys(e) { var k = e.key; if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; if (document.querySelector('.shell-dir')) return; now = Math.max(now, W.performance.now()); if (room === 'ask' || room === 'race') { if (cur.tiles) { if (/^[1-3]$/.test(k)) { var a = api.at(+k - 1); tap(a[0], a[1]); } } else if (/^\d$/.test(k)) key(k); else if (k === 'Backspace') key('\u2190'); else if (k === 'Enter') key('\u2713'); else return; } else if (k === 'Enter' || k === ' ') { var b = api.at(0); tap(b[0], b[1]); } else return; e.preventDefault(); kick(); }
    function resized() { kick(); }
    function stop() { dead = true; if (raf) W.cancelAnimationFrame(raf); W.removeEventListener('keydown', keys); W.removeEventListener('resize', resized); W.removeEventListener('lw-lock-resize', resized); W._fmStop = null; }
    W._fmStop = stop; cv.addEventListener('pointerdown', down); W.addEventListener('keydown', keys); W.addEventListener('resize', resized); W.addEventListener('lw-lock-resize', resized);
    /* the old names stay on the window */
    W._NGN = function () { start(st.kind); kick(); }; W._NGK = function (k) { key(k === '\u232b' ? '\u2190' : String(k)); kick(); }; W._NGMD = function (m) { if (P.name[m] && room !== 'race') P.pick(m); }; W._NGrules = function () { try { localStorage.setItem('lw_ng_rules_seen', '1'); } catch (e) { } if (W._shellDirections) W._shellDirections(); };
    now = W.performance.now(); size(); im.first = function () { toTitle(); }; if (im.ok) { im.first(); im.first = null; } if (/[?&]ft=1/.test(location.search) && W.LWFrameTime) W._fmFT = W.LWFrameTime({ parent: document.body, on: true }); if (/[?&]reel=1/.test(location.search)) W._fmReel = S.reel(function (t) { say.className = 'fm-say fm-loud'; say.textContent = t; });
    kick();
  };
})();
