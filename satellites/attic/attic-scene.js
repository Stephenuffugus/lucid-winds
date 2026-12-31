/* THE ATTIC: the room, the crate, the thing in your hand and the long shelf.
   One picture surface. Nothing in here knows a price or a rule: the page hands
   in hooks and this file tells the page what was touched. */
(function (root) {
  'use strict';
  var G = root.ATTIC_GL, B = root.ATTIC_BENCH, PI = Math.PI;
  /* every number that is felt by a finger, in one place */
  var FEEL = {
    lampRate: 11, lampLift: 34, lampR: 235, turnRate: 9, turnMax: .62, turnRound: 1.5, dive: .52, lidUp: .62, lidDown: .42, pull: .62,
    brush: 30, wiped: .5, swing: 2.7, swingDamp: .55, slide: 46, fly: .72, shelfDrag: 1.0, shelfStop: 3.2
  };
  var ROOM = {
    up: { W: 560, H: 915, sw: 412, sh: 915, cam: [0, -8, 2.3], to: [0, 0, 1.15], fov: 36, bulb: [.4, -3.4, 2.62], win: [-.42, 0, 2.72], beam: [-1.2, 2.2], want: [-.7, -1.33, 1.93], stub: [-.27, -1.33, 2.08],
      shelf: [-.08, 1.08, [.98, 1.47]], crate: [-.08, -2.2, 1.2], trunk: [.44, -1.05, .72, 1.08], cat: [.7, -1.05, .8], rec: [-.72, -.8, .52], duster: [-.27, -.85, .72], radio: [.83, -2.0, .46], parcel: [-.73, -1.75, .55], toys: [.79, -1.36, 2.1], m: .00118, sws: .16 },
    side: { W: 960, H: 520, sw: 800, sh: 412, cam: [0, -7.5, 2.0], to: [0, 0, .995], fov: 36, bulb: [1.0, -4.0, 2.12], win: [-1.5, 0, 1.72], beam: [-1.2, 2.3], want: [-2.92, -1.33, 1.99], stub: [-1.3, -1.33, 2.18],
      shelf: [-.65, 1.75, [1.12, 1.66]], crate: [-.05, -1.9, 1.5], trunk: [1.85, -1.35, .52, 1.15], cat: [-1.5, -2.15, .45], rec: [-1.2, -.75, .52], duster: [-.72, -.8, .72], radio: [1.06, -1.55, .46], parcel: [1.25, -2.55, .16], toys: [2.1, -1.36, 2.2], m: .00135, sws: .224 }
  };
  var CR = { up: { cw: 374, ch: 690, slots: [[-62, -205, .16], [62, 6, -.2], [-38, 212, .1]] }, side: { cw: 690, ch: 350, slots: [[-222, -4, .12], [0, 8, -.14], [222, -6, .1]] } };
  var cv, H = {}, W = 1, HH = 1, S = 1, way = 'up', R = ROOM.up, C = CR.up, T = {}, ready = {}, last = 0, now = 0, dt = 0, raf = 0, calm = false, stopped = false, base = 'art/', ver = '';
  var view = 'room', prev = null, tr = 1, camR = null, camC = null, spots = [], bulbP = [0, 0], bulbA = .1, bulbV = 0;
  var motes = [], bits = [], fall = [];
  var ptr = { on: false, x: 0, y: 0, x0: 0, y0: 0, t0: 0, moved: 0, id: null, vx: 0 };
  var daily = false, tix = 0, asleep = 0;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function outBack(t) { t = clamp(t, 0, 1) - 1; return 1 + t * t * (2.4 * t + 1.4); }
  function follow(a, b, r) { return a + (b - a) * (1 - Math.exp(-r * dt)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ── pictures ─────────────────────────────────────────────────────── */
  /* a picture that does not come is asked for twice more: a train tunnel must not leave a black room */
  function load(name, file, o, done, tries) {
    if (T[name] !== undefined && !tries) return; T[name] = null; var im = new Image();
    im.onload = function () { try { T[name] = G.tex(im, o || {}); } catch (e) { } if (done) done(); }; im.onerror = function () { if ((tries || 0) < 2) setTimeout(function () { load(name, file, o, done, (tries || 0) + 1); }, 1500 * ((tries || 0) + 1)); }; im.src = base + file + '.webp' + ver;
  }
  function loadWay() {
    var w = way; load(w + 'l', w + '-l'); load(w + 'r', w + '-r'); load(w + 'p', w + '-p', { pre: 1 }); load('bulb', 'bulb', { pre: 1 });
    ['open', 'shut'].forEach(function (k) { ['look', 'bend', 'deep'].forEach(function (m) { load(w + k + m, w + '-' + k + '-' + m); }); });
    load('clumplook', 'clump-look', { pre: 1 }); load('clumpbend', 'clump-bend'); load('clumpdeep', 'clump-deep'); load(w + 'sh', 'shelf-' + w);
  }
  function has(a) { for (var i = 0; i < a.length; i++) if (!T[a[i]]) return false; return true; }

  /* the printed faces. Small ones for the room and the shelf, one large one for the hand.
     Only what is in sight is ever made, and the ones longest out of sight go first. */
  var FACE = {}, faceN = 0, jobs = [], busy = 0, frame = 0;
  function face(h, bare, px) {
    var k = h + (bare ? 'b' : 'c') + px, f = FACE[k];
    if (!f) { f = FACE[k] = { t: null, used: frame, px: px, born: 0 }; faceN++; jobs.push([k, h, bare, px]); }
    f.used = frame; return f;
  }
  function work() {
    while (busy < 3 && jobs.length) {
      var j = jobs.pop(), f = FACE[j[0]]; if (!f) continue; if (frame - f.used > 40) { delete FACE[j[0]]; faceN--; continue; }
      busy++; (function (j, f) {
        var url = URL.createObjectURL(new Blob([H.svg(j[1], j[2])], { type: 'image/svg+xml' })), im = new Image();
        im.onload = function () { busy--; URL.revokeObjectURL(url); if (!FACE[j[0]] || G.lost()) return; var c = document.createElement('canvas'), g; c.width = c.height = j[3]; g = c.getContext('2d'); g.drawImage(im, 0, 0, j[3], j[3]); f.t = G.tex(c, { mip: 1 }); f.born = now; };
        im.onerror = function () { busy--; URL.revokeObjectURL(url); }; im.src = url;
      })(j, f);
    }
    if (faceN > 110) { var ks = Object.keys(FACE).filter(function (k) { return frame - FACE[k].used > 30; }).sort(function (a, b) { return FACE[a].used - FACE[b].used; }), i; for (i = 0; i < ks.length && faceN > 80; i++) { G.drop(FACE[ks[i]].t); delete FACE[ks[i]]; faceN--; } }
  }
  /* what a find wears for the blink before its printed face is ready: plain dusty card, never a hole */
  var BLANK = null;
  function blank() { if (!BLANK) { var c = document.createElement('canvas'), g; c.width = c.height = 8; g = c.getContext('2d'); g.fillStyle = '#8d7a5c'; g.fillRect(0, 0, 8, 8); BLANK = G.tex(c, {}); } return BLANK; }
  function solid(cls) { return !!G.KIND[cls].solid; }
  function dropFaces() { BLANK = null; B.drop(); for (var k in FACE) { G.drop(FACE[k].t); } FACE = {}; faceN = 0; jobs = []; }

  /* ── size ─────────────────────────────────────────────────────────── */
  function size() {
    var w = root.innerWidth, h = root.innerHeight, d = Math.min(2, root.devicePixelRatio || 1), nw = w > h ? 'side' : 'up'; W = w; HH = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    way = nw; R = ROOM[way]; C = CR[way]; S = Math.min(W / R.sw, HH / R.sh); S = Math.max(S, W / R.W, HH / R.H);
    var vf = 2 * Math.atan(Math.tan(R.fov * PI / 360) * (HH / S) / R.H) * 180 / PI; camR = G.look(R.cam, R.to, [0, 0, 1], vf, W / HH);
    vf = 2 * Math.atan((HH / S / 2) / 1400) * 180 / PI; camC = G.look([0, 0, 1400], [0, 0, 0], [0, 1, 0], vf, W / HH); loadWay(); makeMotes(); placeRoom(); placeHold(); layShelf(true); if (H.layout) H.layout();
  }
  function onRoom(p) { var q = G.put(camR, p[0], p[1], p[2]); return [(q[0] * .5 + .5) * W, (.5 - q[1] * .5) * HH, q[2]]; }
  function onCrate(x, y, z) { var q = G.put(camC, x, y, z || 0); return [(q[0] * .5 + .5) * W, (.5 - q[1] * .5) * HH]; }
  function toCrate(px, py, z) { var k = (1400 - (z || 0)) / 1400 / S; return [(px - W / 2) * k, -(py - HH / 2) * k]; }

  /* ── the room ─────────────────────────────────────────────────────── */
  function makeMotes() { motes = []; for (var i = 0; i < 70; i++) motes.push({ a: rnd(-1, 1), d: Math.random(), z: rnd(.4, 1), p: rnd(0, 6.3), vx: 0, vy: 0, s: rnd(.8, 2.3) }); }
  function stand(lean, turn, roll) { return G.mul3(G.rotM(PI / 2 - lean, 0, 0), G.rotM(0, turn || 0, roll || 0)); }
  /* the kept things take their places: records in the slatted crate, lunchboxes on the beam,
     toys on the nail, paper on the trunk, the rest along the boards */
  function clsOf(h, clean) { return clean ? H.item(h).cls : 'LUMP'; }
  function seedOf(h) { return parseInt(h.slice(6, 8), 16) / 9; }
  function placeRoom() {
    spots = []; if (!H.owned) return; var own = H.owned(), i, o, cls, k, m = R.m, up = way === 'up', cnt = { rec: 0, box: 0, toy: 0, pap: 0 }, rows = [], b, w, hh, done = {};
    for (b = 0; b < 2; b++) rows.push({ x: R.shelf[0] + .03, z: R.shelf[2][1 - b] + .024, n: 0, e: R.shelf[1] });
    /* a toy card hangs from its nail before the end of the top board: nothing is stood behind it */
    for (i = 0; i < own.length; i++) if (own[i].clean && H.item(own[i].h).cls === 'TOY') { rows[0].e = Math.min(rows[0].e, R.toys[0] - G.KIND.TOY.r[2] * m / 2 - .01); break; }
    function add(p, rot, s, sh) { spots.push({ h: o.h, clean: o.clean, cls: cls, pos: p, rot: rot, s: s || m, sh: sh === undefined ? 1 : sh, seed: seedOf(o.h) }); }
    for (i = 0; i < own.length && spots.length < 40; i++) {
      o = own[i]; if (done[o.h]) continue; done[o.h] = 1; cls = clsOf(o.h, o.clean); k = G.KIND[cls]; w = k.r[2] * m; hh = k.r[3] * m; var r1 = parseInt(o.h.slice(2, 4), 16) / 255 - .5, r2 = parseInt(o.h.slice(4, 6), 16) / 255 - .5, q;
      if (cls === 'RECORD' && cnt.rec < 4) { q = cnt.rec++; add([R.rec[0] - .02 + r1 * .05 + (q % 2 ? .03 : -.03), R.rec[1] - .1 + q * .075, R.rec[2] + .22 + q * .035], stand(.12 + q * .05, r1 * .08, r2 * .1), m, 0); spots[spots.length - 1].cut = 1; continue; }
      if (cls === 'LUNCHBOX' && cnt.box < 3) { q = cnt.box++; add([(up ? [.33, .74, -.02] : [.75, 1.25, -1.0])[q], R.beam[0], R.beam[1] + .115 + hh / 2], stand(0, r1 * .5, 0), m * (up ? .95 : 1)); continue; }
      if (cls === 'TOY' && cnt.toy < 3) { q = cnt.toy++; add([R.toys[0] + r1 * .03, R.toys[1] - .035 - (2 - q) * .012, R.toys[2] - .02 - hh / 2 - q * (up ? .2 : .19)], stand(-.03, r1 * .2, r2 * .16), m * .92); continue; }
      if ((cls === 'COMIC' || cls === 'ZINE') && cnt.pap < 4) { q = cnt.pap++; add([R.trunk[0] - R.trunk[3] / 2 + (up ? .13 : .2) + q * (up ? .125 : .2), R.trunk[1] + .1 - q * .05, R.trunk[2] + hh * .44], stand(.34, r1 * .15, .16 - q * .11), m * .95); continue; }
      for (b = 0; b < 2; b++) if (rows[b].x + w < rows[b].e) break;
      if (b < 2) { if (hh < .43 * (up ? 1 : 1.1)) { add([rows[b].x + w / 2, -.17 + (rows[b].n % 2) * .03, rows[b].z + hh / 2], stand(.07, r1 * .3, 0)); rows[b].x += w * (up ? .93 : 1.02) + .012; rows[b].n++; } }
      else if (cnt.rec + cnt.box + cnt.toy + cnt.pap > 11) break;
    }
    /* far ones first */
    spots.sort(function (a, b) { return b.pos[1] - a.pos[1]; });
  }
  function boxOf(sp, cam) {
    var k = G.KIND[sp.cls].r, w = k[2] / 2 * sp.s, h = k[3] / 2 * sp.s, r = sp.rot, p = sp.pos, z = sp.h && solid(sp.cls) && B.has(sp.h);
    /* a round thing's own reach, once it is built: it stands on the same board as everything else */
    if (z && z.box) { var y = sp.loose ? (z.box[1] + z.box[4]) / 2 * sp.s : (z.box[4] - z.box[1]) / 2 * sp.s - h; w = (z.box[3] - z.box[0]) / 2 * sp.s; h = (z.box[4] - z.box[1]) / 2 * sp.s; p = [p[0] + r[3] * y, p[1] + r[4] * y, p[2] + r[5] * y]; }
    var o = [], i, c = [[-1, 1], [1, 1], [1, -1], [-1, -1]], q; for (i = 0; i < 4; i++) { q = G.put(cam, p[0] + r[0] * c[i][0] * w + r[3] * c[i][1] * h, p[1] + r[1] * c[i][0] * w + r[4] * c[i][1] * h, p[2] + r[2] * c[i][0] * w + r[5] * c[i][1] * h); o.push([(q[0] * .5 + .5) * W, (.5 - q[1] * .5) * HH]); } return o;
  }
  function inBox(b, x, y, pad) { var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i; for (i = 0; i < 4; i++) { x0 = Math.min(x0, b[i][0]); x1 = Math.max(x1, b[i][0]); y0 = Math.min(y0, b[i][1]); y1 = Math.max(y1, b[i][1]); } return x > x0 - pad && x < x1 + pad && y > y0 - pad && y < y1 + pad; }

  var ROOMLIT = { lampc: [2.9, 1.85, .92], amb: [.075, .05, .036], cold: [.012, .026, .05] };
  function drawFind(o, cam, eye, lamp, lit, rad, up) {
    if (o.cls === 'LUMP') { var q = G.KIND.LUMP, z = o.s; G.lump({ cam: cam, rot: o.rot, pos: o.pos, half: [q.r[2] / 2 * z * (1 + Math.min(0, o.e || 0)), q.r[3] / 2 * z * (1 - Math.max(0, o.e || 0)), q.d / 2 * z], seed: o.seed, lamp: lamp, eye: eye, lampc: lit.lampc, amb: lit.amb, cold: lit.cold, rad: rad, up: up, fade: o.fade, skins: z < .4 ? 3 : 5 }); return; }
    if (solid(o.cls)) {
      var hd = o.hold, it = hd ? hd.it : H.item(o.h); B.draw({ h: o.h, hi: !!hd, must: !!hd && (hd.clean || hd.d.left < .9), sit: !hd, cam: cam, pos: o.pos, rot: o.rot, s: o.s, act: o.act, lx: o.lx, ly: o.ly, lamp: lamp, eye: eye, lampc: lit.lampc, amb: lit.amb, cold: lit.cold, rad: rad, up: up, seed: o.seed, haze: hd && o.haze !== undefined ? o.haze : .06, wear: B.WEAR[it.grade], glow: hd ? 1 : .22, fade: o.fade }, it); return;
    }
    var bare = !o.clean, f = o.face || face(o.h, bare, o.px || 256); 
    G.find({ cam: cam, cls: o.cls, face: f.t || blank(), dust: o.dust, pos: o.pos, rot: o.rot, s: o.s, lamp: lamp, eye: eye, lampc: lit.lampc, amb: lit.amb, cold: lit.cold, rad: rad, up: up, bend: o.bend, slide: o.slide, sealed: o.sealed, tilt: o.tilt, seed: o.seed, haze: !f.t ? .92 : bare ? (o.haze === undefined ? .5 : o.haze) : 0, spin: o.cls === 'RECORD' && o.act ? o.act * 3.4 : 0, fade: o.fade, gloss: o.gloss, ec: o.ec, label: o.label });
  }
  var fly = null;
  /* sideways the parcel stood half under the lower edge: it sits a little further back */
  function parcelUp() { return way === 'side' ? 24 * S : 0; }
  function drawRoom(zoom, gain) {
    var mix = clamp(.5 + .5 * bulbA, 0, 1), Z = zoom || 0, cam = camC, sp = [R.bulb[0] + bulbA * R.sws, R.bulb[1], R.bulb[2]], i, b, p, cy = [0, 0], cam3 = camR;
    if (!has([way + 'l', way + 'r'])) return false;
    var a = onRoom([R.crate[0], R.crate[1], .55]), kx = (a[0] / W * 2 - 1), ky = (1 - a[1] / HH * 2), z = 1 + Z * 1.15; if (Z > 0) { var M = [z, 0, 0, 0, 0, z, 0, 0, 0, 0, 1, 0, -kx * Z * z * .95, -ky * Z * z * .95, 0, 1]; cam = G.mul4(M, camC); cam3 = G.mul4(M, camR); }
    var cat = onRoom(R.cat), cu = ((cat[0] - W / 2) / S + R.W / 2) / R.W, cvv = ((cat[1] - HH / 2) / S + R.H / 2) / R.H;
    G.room(cam, T[way + 'l'], T[way + 'r'], mix, gain, .30, R.W, R.H, [cu, cvv, way === 'up' ? 30 : 34, calm ? 0 : .03 * Math.sin(now * 1.35)]);
    if (Z === 0 && daily && T[way + 'p']) { G.bit(4, W / 2, HH / 2 - parcelUp(), R.W * S, R.H * S, 0, gain, gain, gain, 1); G.flush(0, T[way + 'p']); }
    /* shadows first, then the things */
    for (i = 0; i < spots.length; i++) { p = spots[i]; if (!p.sh || (fly && fly.h === p.h)) continue; b = boxOf({ h: p.h, cls: p.cls, s: p.s * 1.06, rot: p.rot, pos: [p.pos[0] - .035 - bulbA * .02, p.pos[1] + .05, p.pos[2] - .02] }, cam3); G.bit4(1, b, .03, .015, .01, .62 * gain); }
    G.flush();
    var gl = G.gl(), d = cv.width / W, cut = onRoom([R.rec[0], R.rec[1] - .16, R.rec[2] + (way === 'up' ? .235 : .245)])[1], lit = { lampc: ROOMLIT.lampc.map(function (v) { return v * gain; }), amb: ROOMLIT.amb.map(function (v) { return v * gain; }), cold: ROOMLIT.cold };
    for (i = 0; i < spots.length; i++) { p = spots[i]; if (fly && fly.h === p.h) continue; if (p.cut) { if (Z > 0) continue; gl.enable(gl.SCISSOR_TEST); gl.scissor(0, Math.round((HH - cut) * d), cv.width, cv.height); } drawFind(p, cam3, R.cam, sp, lit, 4.6, [0, 0, 1]); if (p.cut) gl.disable(gl.SCISSOR_TEST); }
    if (fly) drawFly(sp, lit);
    /* the paper stubs on their nail */
    if (Z === 0) { p = onRoom(R.stub); var n = Math.min(6, tix), sc = S * (way === 'up' ? 1 : .92); for (i = 0; i < n; i++) { var an = (i - (n - 1) / 2) * .13 + bulbA * .05; G.bit(1, p[0] + Math.sin(-an) * 22 * sc - 4 * sc, p[1] + 25 * sc + 3, 27 * sc, 47 * sc, an, .02, .01, .01, .35); G.bit(5, p[0] - Math.sin(an) * 24 * sc, p[1] + 24 * sc, 23 * sc, 44 * sc, an, .86 - (n - i) * .03, .72 - (n - i) * .035, .48 - (n - i) * .03, 1); } G.bit(0, p[0], p[1] + 5 * sc, 9 * sc, 9 * sc, 0, .1, .08, .07, 1); G.flush(); }
    drawBulb(sp, gain, z, cam3); return true;
  }
  function drawBulb(sp, gain, z, cam3) {
    var q = G.put(cam3, sp[0], sp[1], sp[2]), x = (q[0] * .5 + .5) * W, y = (.5 - q[1] * .5) * HH, s = S * z, an = -bulbA * .22, i, m; bulbP = [x, y];
    var L = Math.max(30, y + 40), tx = x - Math.sin(an) * L, ty = y - Math.cos(an) * L; G.bit4(1, [[tx - 2.6 * s, ty], [tx + 2.6 * s, ty], [x + 2.6 * s, y - 18 * s], [x - 2.6 * s, y - 18 * s]], .05, .03, .02, 1); G.flush();
    var bw = 26 * s; if (T.bulb) { G.bit(4, x, y, bw * 2, bw * 2.0, -an, 1, 1, 1, 1); G.flush(0, T.bulb); }
    var fl = calm ? 1 : 1 + .02 * Math.sin(now * 9.1) + .015 * Math.sin(now * 5.3); G.bit(0, x, y + 6 * s, 60 * s, 60 * s, 0, 1, .82, .5, .85 * gain); G.bit(0, x, y + 6 * s, 210 * s * fl, 210 * s * fl, 0, .5, .3, .11, .42 * gain); G.bit(0, x, y + 6 * s, 620 * s, 620 * s, 0, .26, .13, .04, .30 * gain);
    /* dust is only seen where the lamp falls on it */
    for (i = 0; i < motes.length; i++) { m = motes[i]; m.d += dt * .012 * m.z; if (m.d > 1) m.d -= 1; m.vx = follow(m.vx, 0, 1.4); m.vy = follow(m.vy, 0, 1.4); m.a += m.vx * dt; m.d += m.vy * dt; var dd = 40 + m.d * 520, cw = 18 + dd * .52, mx = x + (m.a + .12 * Math.sin(now * .3 + m.p)) * cw * s + bulbA * dd * -.1 * s, my = y + dd * s, al = (1 - m.a * m.a) * Math.sin(clamp(m.d, 0, 1) * PI) * (.45 + .55 * Math.sin(now * .7 * m.z + m.p)); if (al > .02) G.bit(0, mx, my, m.s * 2.6 * s, m.s * 2.6 * s, 0, 1, .8, .5, clamp(al, 0, 1) * .55 * gain); }
    G.flush(1);
  }
  function drawFly(lamp, lit) {
    var f = fly, t = ease(f.t / FEEL.fly), sp = f.to, a = f.from, i, p = [], A; for (i = 0; i < 3; i++) p.push(a[i] + (sp.pos[i] - a[i]) * t); p[2] += Math.sin(t * PI) * .16; A = 1 - t;
    drawFind({ h: f.h, clean: f.clean, cls: sp.cls, pos: p, rot: G.mul3(sp.rot, G.rotM(A * .25, A * (1 - A) * 2.6, 0)), s: sp.s * (1 + A * .35), seed: sp.seed, px: 256 }, camR, R.cam, lamp, lit, 4.6, [0, 0, 1]);
  }

  /* ── the crate ────────────────────────────────────────────────────── */
  var crate = null, lid = 0, lidV = 0, lamp = [0, 0, 170], lampTo = [0, 0], touched = 0, near = -1, nearT = 0, straw = [];
  function setCrate(hs) {
    crate = hs ? hs.map(function (h, i) { var s = C.slots[i], b = parseInt(h.slice(8, 10), 16) / 255 - .5; return { h: h, i: i, cls: 'LUMP', e: (parseInt(h.slice(40, 42), 16) / 255 - .5) * .64, /* long or squat by chance, never by what is inside */ it: begun(h), s: .90 + b * .06, seed: seedOf(h), hint: H.hint ? H.hint(h) : '', sh: 0, a: s[2] + b * .32, tx: -.12 + b * .2, ty: (i % 2 ? .16 : -.16), glow: 0, up: 0 }; }) : null;
  }
  function begun(h) { var it = H.item(h); if (solid(it.cls)) B.ready(h, it, true); return it; }
  function slotPos(c) { var s = C.slots[c.i]; return [s[0], s[1], -92 + c.up * 26]; }
  var CRL = { lampc: [3.1, 2.0, 1.02], amb: [.05, .032, .026], cold: [.010, .018, .034] };
  function mulv(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function drawCrate(gain, skip) {
    var L = { lampc: mulv(CRL.lampc, gain), amb: mulv(CRL.amb, gain), cold: mulv(CRL.cold, gain) }, w2 = R.W / 2, h2 = R.H / 2, i, c, p, k, b, an, dx, dy, d, ok = has([way + 'openlook', way + 'openbend', way + 'opendeep']); if (!ok) return false;
    var o = { cam: camC, t: [T[way + 'openlook'], T[way + 'openbend'], T[way + 'opendeep']], rect: [-w2, -h2, w2, h2], lamp: lamp, lampc: L.lampc, amb: L.amb, cold: L.cold, rad: FEEL.lampR * 1.35, shadow: 1 }; G.baked(o);
    if (crate) for (i = 2; i >= 0; i--) {
      c = crate[i]; if (skip === i) continue; p = slotPos(c); k = G.KIND[c.cls].r; dx = p[0] - lamp[0]; dy = p[1] - lamp[1]; d = Math.sqrt(dx * dx + dy * dy) + 60; an = c.a;
      var sp = { cls: c.cls, s: c.s * 1.1, rot: G.rotM(0, 0, an), pos: [p[0] + dx / d * 20, p[1] + dy / d * 20, p[2] - 30] }; b = boxOf(sp, camC); G.bit4(1, b, .02, .01, .01, .8); G.flush();
      var jg = c.sh * Math.sin(now * 47); drawFind({ cls: 'LUMP', pos: [p[0] + jg * 2.2, p[1], p[2]], rot: G.mul3(G.rotM(c.tx * (1 - c.up * .7), c.ty * (1 - c.up * .7) + jg * .05, jg * .02), G.rotM(0, 0, an)), s: c.s, e: c.e, seed: c.seed }, camC, [0, 0, 1400], lamp, L, FEEL.lampR * 1.35, [0, 0, 1]);
      /* straw lies over the lower part and one side of each */
      if (has(['clumplook', 'clumpbend', 'clumpdeep'])) { var hw = k[2] * c.s / 2, hh = k[3] * c.s / 2, q = [[-.1, -hh * .80, 0, 1.12], [hw * .72 * (i % 2 ? -1 : 1), hh * .28, i % 2 ? 1.25 : -1.25, .86]], j; for (j = 0; j < 2; j++) { var x = q[j][0], y = q[j][1], cx = p[0] + Math.cos(an) * x - Math.sin(an) * y, cy = p[1] + Math.sin(an) * x + Math.cos(an) * y, r = (i + j) % 3, sc = q[j][3]; G.baked({ cam: camC, t: [T.clumplook, T.clumpbend, T.clumpdeep], rect: [-150 * sc, -100 * sc, 150 * sc, 100 * sc], uv: [0, r / 3, 1, (r + 1) / 3], rot: G.rotM(0, 0, an + q[j][2]), pos: [cx, cy, -38 - c.up * 14], lamp: lamp, lampc: L.lampc, amb: L.amb, cold: L.cold, rad: FEEL.lampR * 1.35, alpha: 1, hs: .4 }); } }
    }
    return true;
  }
  function drawLid(t, gain) {
    /* 0 shut, 1 thrown right back. It turns on its far edge */
    if (t >= .995 || !has([way + 'shutlook', way + 'shutbend', way + 'shutdeep'])) return; var hw = C.cw / 2, hh = C.ch / 2, W2 = R.W, H2 = R.H, a = -t * PI * .56, l = [lerpv(lamp[0], 120, 1 - t), lerpv(lamp[1], 260, 1 - t), lerpv(lamp[2], 520, 1 - t)], k = (t < .02 ? 1 : 1);
    G.baked({ cam: camC, t: [T[way + 'shutlook'], T[way + 'shutbend'], T[way + 'shutdeep']], rect: [-hw, -hh, hw, hh], uv: [.5 - hw / W2, .5 - hh / H2, .5 + hw / W2, .5 + hh / H2], rot: G.rotM(a, 0, 0), piv: [0, hh, 0], lamp: l, lampc: mulv([3.2, 2.1, 1.1], gain * k), amb: mulv([.10, .066, .05], gain), cold: mulv([.012, .022, .04], gain), rad: 760, hs: t > .02 ? 0 : 1, fade: 1 - clamp((t - .86) / .12, 0, 1) });
  }
  function lerpv(a, b, t) { return a + (b - a) * t; }
  function drawShut(gain) {
    if (!has([way + 'shutlook', way + 'shutbend', way + 'shutdeep'])) return false; var w2 = R.W / 2, h2 = R.H / 2;
    G.baked({ cam: camC, t: [T[way + 'shutlook'], T[way + 'shutbend'], T[way + 'shutdeep']], rect: [-w2, -h2, w2, h2], lamp: [HL[0] + bulbA * 50, HL[1], HL[2]], lampc: mulv(HOLDL.lampc, gain * .8), amb: mulv(HOLDL.amb, gain), cold: mulv(HOLDL.cold, gain), rad: 700, shadow: 2 }); return true;
  }

  /* ── the thing in your hand ───────────────────────────────────────── */
  var HOLDL = { lampc: [3.3, 2.2, 1.18], amb: [.085, .058, .046], cold: [.016, .03, .055] }, HL = [150, 330, 430];
  var hold = null, box = { x: 0, y: 100, w: 320, h: 380 }, boxTo = null;
  function placeHold() {
    /* the page says how much of the screen its paper takes; the find gets the rest */
    var r = H.room ? H.room() : { x: 0, y: 60, w: W, h: HH * .58 }, a = toCrate(r.x + r.w / 2, r.y + r.h / 2, 170), k = 1230 / 1400 / S; boxTo = { x: a[0], y: a[1], w: Math.min(330, r.w * k * .84), h: Math.min(400, r.h * k * .90) }; if (!hold) box = { x: boxTo.x, y: boxTo.y, w: boxTo.w, h: boxTo.h };
  }
  /* a bundle of dust as big as the hand can hold, the same for everything. The find inside is
     held small enough that no corner of it ever sticks out, and grows when the dust goes */
  function lumpHalf(h) { var R = Math.min(box.w, box.h, 350) * .50, v = (parseInt(h.h.slice(40, 42), 16) / 255 - .5) * .26; return [R * (1 + v), R * (1 - v) * .95, R * .74]; }
  function inLump(h) { var k = G.KIND[h.cls], q = lumpHalf(h), e = 3.1; return Math.pow(.50 / (Math.pow(k.r[2] / 2 / q[0], e) + Math.pow((k.r[3] / 2 + (h.cls === 'LUNCHBOX' ? 30 : 0)) / q[1], e) + Math.pow(k.d / 2 / q[2], e)), 1 / e); }
  function holdScale(cls) { var k = G.KIND[cls].r; return Math.min(box.w / k[2], box.h / (k[3] + (cls === 'LUNCHBOX' ? 44 : 0))); }
  function wearOf(it) { return { TRASHED: 0, PLAYED: 1, GOOD: 2, FINE: 3, 'NEAR MINT': 4, MINT: 5, 'FACTORY SEALED': 6 }[it.grade]; }
  function take(h, clean, from) {
    var it = H.item(h); if (hold && hold.d) hold.d.free();
    hold = { h: h, it: it, cls: it.cls, clean: !!clean, sealed: it.grade === 'FACTORY SEALED', seed: seedOf(h), d: clean ? null : new G.Dust('LUMP', parseInt(h.slice(4, 6), 16)), big: clean ? 1 : 0, bigv: 0, lit: 9, act: clean ? 9 : 0, t: 0, from: from || null, rx: 0, ry: 0, tx: 0, ty: 0, wear: clean ? 1 : 0, sl: 0, slv: 0, slt: 0, sh: 0, press: 0, corner: 0, cornerTo: 0, done: !!clean, rub: 0, born: now, rot: G.rotM(0, 0, 0), pos: [0, 0, 60], sNow: 1 };
    ptr.on = false; if (solid(it.cls)) B.ready(h, it, true);
  }
  function faceFor(h) { if (solid(h.cls)) return null; var a = face(h.h, true, 1024), b = face(h.h, false, 1024); return h.clean ? (b.t ? b : a) : a; }
  function holdRot(h) { var sway = calm ? 0 : 1; return G.mul3(G.rotM(h.rx + Math.sin(now * .9) * .018 * sway, h.ry + Math.sin(now * .7 + 1) * .03 * sway + Math.sin(now * 46) * .03 * h.sh, Math.sin(now * 39) * .025 * h.sh), G.rotM(0, 0, 0)); }
  function toFace(h, px, py) {
    if (h.d && h.lh) { var c0 = toCrate(px, py, h.pos[2] + h.lh[2] * .75), r0 = h.rot, x0 = c0[0] - h.pos[0], y0 = c0[1] - h.pos[1], de = r0[0] * r0[4] - r0[3] * r0[1]; return [(x0 * r0[4] - y0 * r0[3]) / de, (r0[0] * y0 - r0[1] * x0) / de]; }
    var c = toCrate(px, py, 170 + G.KIND[h.cls].d / 2 * h.sNow), r = h.rot, x = c[0] - h.pos[0], y = c[1] - h.pos[1], s = h.sNow, a = r[0], b = r[3], d = r[1], e = r[4], det = a * e - b * d; return [(x * e - y * b) / det / s, (a * y - d * x) / det / s];
  }
  function drawHold(gain) {
    var h = hold, t, s, k = G.KIND[h.cls], f = h.from, p, i, b, w = wearOf(h.it); h.t += dt; t = f ? clamp(h.t / FEEL.pull, 0, 1) : clamp(h.t / .34, 0, 1); var e = f ? ease(t) : outBack(t);
    if (boxTo) { var bk = calm ? 1 : 1 - Math.exp(-dt * 11); if (h.t <= dt * 1.5) bk = 1; box.x += (boxTo.x - box.x) * bk; box.y += (boxTo.y - box.y) * bk; box.w += (boxTo.w - box.w) * bk; box.h += (boxTo.h - box.h) * bk; }
    HL = [box.x + 150, box.y + 250, 430]; h.lh = lumpHalf(h); if (h.d) { h.d.w = h.lh[0] * 2; h.d.ht = h.lh[1] * 2; }
    /* the moment the dust is off it springs up to its full size, and the bulb is swung over it */
    if (h.clean && h.big < 1.0001) { h.bigv += ((1 - h.big) * 150 - h.bigv * 13) * dt; h.big += h.bigv * dt; if (calm || (Math.abs(1 - h.big) < .002 && Math.abs(h.bigv) < .02)) { h.big = 1; h.bigv = 0; h.big = 1.001; } }
    /* and while the dust is going it comes up out of it, a little at a time */
    if (h.d) h.big = follow(h.big, .5 * ease(clamp((.95 - h.d.left) / .65, 0, 1)), 5);
    h.lit += dt; if (h.clean) h.act += dt; else if (h.cls === 'MASK' && h.d.left < .82) h.act += dt; var gx = ptr.on ? clamp((ptr.x - (W / 2 + box.x * S)) / (150 * S), -1, 1) : 0, gy = ptr.on ? clamp(-(ptr.y - (HH / 2 - box.y * S)) / (170 * S), -1, 1) : 0; h.gx = follow(h.gx || 0, gx * .5, 9); h.gy = follow(h.gy || 0, gy * .42, 9); s = lerpv(Math.min(inLump(h), holdScale(h.cls)), holdScale(h.cls), h.big);
    h.rx = follow(h.rx, h.tx, FEEL.turnRate); h.ry = follow(h.ry, h.ty, FEEL.turnRate); h.sh = follow(h.sh, 0, 4); h.corner = follow(h.corner, h.cornerTo, 10); if (h.clean) h.wear = Math.min(1, h.wear + dt * 1.6);
    h.slv += ((h.slt - h.sl) * 90 - h.slv * 13) * dt; h.sl += h.slv * dt;
    p = [box.x - (k.disc ? h.sl * .4 * s : 0), box.y - (h.cls === 'LUNCHBOX' ? 14 : 0), 170]; var ro = holdRot(h);
    var ls = 1; if (f) { p = [lerpv(f.pos[0], p[0], e), lerpv(f.pos[1], p[1], e), lerpv(f.pos[2], p[2], e) + Math.sin(t * PI) * 90]; ls = lerpv(G.KIND.LUMP.r[2] / 2 * f.s / h.lh[0], 1, e); s *= ls; ro = G.mul3(ro, G.rotM((1 - e) * f.tx + Math.sin(t * PI) * -.35, (1 - e) * f.ty, (1 - e) * f.a)); }
    else { p[2] += (1 - e) * 60; ls = .86 + .14 * e; s *= ls; }
    h.pos = p; h.rot = ro; h.sNow = s;
    /* its shadow on the lid, softer the higher it is held */
    var lift = p[2]; for (i = 0; i < 3; i++) { b = boxOf({ h: h.h, loose: 1, cls: h.d ? 'LUMP' : h.cls, s: (h.d ? h.lh[0] / 118 * ls * .92 : s) * (1.02 + i * .07), rot: ro, pos: [p[0] - 26 - bulbA * 16, p[1] - 44, p[2] * .25] }, camC); G.bit4(1, b, .015, .008, .006, (.34 - i * .06) * gain * clamp(1.4 - lift / 500, 0, 1)); } G.flush();
    var paper = k.look[1], bow = paper ? h.wear * [26, 18, 10, 4, 1, 0, 0][w] * (k.soft || .3) : 0, cor = paper ? h.wear * [46, 30, 16, 6, 0, 0, 0][w] * (k.soft || .3) : 0;
    var sw = h.clean && h.lit < 1.1 && !calm ? 1 - ease(h.lit / 1.1) : 0, LA = [HL[0] + bulbA * 60 - 430 * sw, HL[1] - 60 * sw, HL[2]], LT = { lampc: mulv(HOLDL.lampc, gain * (1 + .2 * Math.sin(clamp(h.lit / 1.1, 0, 1) * PI) * (h.clean ? 1 : 0))), amb: mulv(HOLDL.amb, gain), cold: mulv(HOLDL.cold, gain) };
    drawFind({ h: h.h, clean: h.clean, face: faceFor(h), cls: h.cls, pos: p, rot: ro, s: s, seed: h.seed, act: h.act, lx: h.gx, ly: h.gy, hold: h, haze: h.d ? .26 : 0, sealed: h.sealed && h.clean, tilt: h.ry * 2.4 + h.rx * 1.2 + bulbA * .2, bend: [bow, cor + h.corner * (k.soft || .15) * 70, h.corner * (k.soft || 0) * 14], slide: h.sl + 2, gloss: h.clean ? lerpv(.7, [.12, .35, .6, .85, 1.05, 1.25, 1.4][w], h.wear) : .6, label: labelOf(h.h) }, camC, [0, 0, 1400], LA, LT, 640, [0, 1, 0]);
    if (h.d) G.lump({ cam: camC, rot: ro, pos: p, half: mulv(h.lh, ls), dh: [h.lh[0] * ls, h.lh[1] * ls], dust: h.d.tex(), seed: h.seed, lamp: LA, eye: [0, 0, 1400], lampc: LT.lampc, amb: LT.amb, cold: LT.cold, rad: 640, up: [0, 1, 0], keep: 1, nest: h.fin === undefined ? 1 : clamp(1 - h.fin / .5, 0, 1) });
  }
  function labelOf(h) { var a = parseInt(h.slice(10, 12), 16) / 255; return [.35 + .4 * Math.abs(Math.sin(a * 9)), .12 + .3 * Math.abs(Math.sin(a * 9 + 2)), .10 + .3 * Math.abs(Math.sin(a * 9 + 4))]; }
  /* fluff: what was pushed over the edge falls, turning, and comes to rest on the lid */
  function spill() {
    var d = hold && hold.d, f, q, i, n, z = 0; if (!d) return; while (d.fall.length) { f = d.fall.shift(); if (z++ > 5) continue; q = holdPoint(f[0], f[1]); n = 1 + Math.round(f[4] * 2); for (i = 0; i < n && fall.length < 90; i++) fall.push({ x: q[0] + rnd(-9, 9), y: q[1] + rnd(-9, 9), vx: f[2] * rnd(20, 70), vy: -f[3] * rnd(20, 60) - rnd(0, 26), r: rnd(9, 24) * S * (.55 + f[4] * .6), a: rnd(0, 6), va: rnd(-3, 3), t: 0, life: rnd(1.3, 2.2), g: rnd(150, 260), s: Math.random() }); }
  }
  function holdPoint(x, y) { var h = hold, r = h.rot, s = h.d ? 1 : h.sNow, z = h.d ? h.lh[2] * .75 : G.KIND[h.cls].d / 2; return onCrate(h.pos[0] + (r[0] * x + r[3] * y + r[6] * z) * s, h.pos[1] + (r[1] * x + r[4] * y + r[7] * z) * s, h.pos[2] + (r[2] * x + r[5] * y + r[8] * z) * s); }
  function drawFall() {
    var i, f, a; for (i = fall.length - 1; i >= 0; i--) { f = fall[i]; f.t += dt; if (f.t > f.life) { fall.splice(i, 1); continue; } f.vy += f.g * dt; f.vx *= 1 - 1.6 * dt; f.vy *= 1 - 1.9 * dt; f.x += (f.vx + Math.sin(now * 3 + f.a) * 14) * dt; f.y += f.vy * dt; f.a += f.va * dt; a = clamp((f.life - f.t) / .5, 0, 1) * .92; G.bit(3, f.x - 3, f.y + 5, f.r * 1.05, f.r * .8, f.a, .03, .02, .02, a * .3); G.bit(3, f.x, f.y, f.r, f.r * .78, f.a, .60 + f.s * .12, .53 + f.s * .1, .45 + f.s * .08, a); }
    G.flush(); for (i = bits.length - 1; i >= 0; i--) { f = bits[i]; f.t += dt; if (f.t > f.life) { bits.splice(i, 1); continue; } f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt; a = clamp((f.life - f.t) / .3, 0, 1); G.bit(f.k, f.x, f.y, f.w, f.h, f.a, f.c[0], f.c[1], f.c[2], a); } G.flush();
  }
  function puff(n) { var k, i, q; if (!hold) return; k = hold.d && hold.lh ? [0, 0, hold.lh[0] * 1.8, hold.lh[1] * 1.8] : G.KIND[hold.cls].r; for (i = 0; i < n && fall.length < 120; i++) { q = holdPoint(rnd(-.5, .5) * k[2], rnd(-.5, .5) * k[3]); var a = Math.atan2(q[1] - HH * .4, q[0] - W / 2) + rnd(-.4, .4), v = rnd(60, 210); fall.push({ x: q[0], y: q[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: rnd(14, 34) * S, a: rnd(0, 6), va: rnd(-3, 3), t: 0, life: rnd(.7, 1.5), g: rnd(60, 160), s: Math.random() }); } }
  function strawBurst(x, y, n) { for (var i = 0; i < n; i++) { var c = rnd(.7, 1); bits.push({ k: 2, x: x + rnd(-60, 60) * S, y: y + rnd(-50, 50) * S, vx: rnd(-170, 170), vy: rnd(-330, -60), w: rnd(22, 58) * S, h: rnd(2, 3.4) * S, a: rnd(0, 6), va: rnd(-6, 6), t: 0, life: rnd(.6, 1.1), g: 620, c: [.85 * c, .66 * c, .38 * c] }); } }
  /* the last of it lifts off by itself, then the page swings the plate down */
  function finish(blow) { var h = hold; if (!h || h.done) return; h.done = true; h.fin = 0; puff(blow ? 26 : 14); if (H.wiping) H.wiping(true);
    setTimeout(function () { if (hold === h && !h.clean) bare(h); }, 760); }   /* a slow phone still gets its plate, and the plate's sound, on time */
  function bare(h) { h.clean = true; h.tx = h.ty = 0; h.wear = 0; h.lit = 0; h.act = 0; h.bigv = calm ? 0 : 1.5; puff(16); if (h.d) h.d.free(); h.d = null; if (h.cls === 'RECORD') h.slt = FEEL.slide; if (h.cls === 'VHS') h.sh = 1; if (solid(h.cls)) play(h); if (H.wiped) H.wiped(h.h); }
  /* the round things do what they were made to do, once when the dust is off and again at a tap */
  function play(h) { h.act = 0; if (H.act) H.act(h.h, h.cls); }
  function stepWipe() {
    var h = hold; if (!h || !h.done || h.clean || h.fin === undefined) return; h.fin += dt; h.d.puff(Math.exp(-dt * 9)); var b = solid(h.cls) ? { t: (B.has(h.h) || {}).hi } : face(h.h, false, 1024); if (h.fin > .42 && b.t) bare(h);
  }

  /* ── the long shelf ───────────────────────────────────────────────── */
  var sh = { list: [], items: [], x: 0, v: 0, max: 0, rows: 4, y0: 0, sc: .5 };
  function layShelf(keep) {
    if (!H.sorted) return; var a = H.sorted(), i, k, r, up = way === 'up', ys = up ? [178, -14, -206, -398] : [-20, -162], rx = [], x0, best, top = H.shelfTop ? H.shelfTop() : 110;
    /* the boards in the baked picture, in points from its middle */
    ys = up ? [-(-3.98 + 5.76) * 0, 0, 0, 0] : ys; sh.ys = up ? [178, -14, -206, -398] : [20, -162]; sh.rows = sh.ys.length; sh.sc = up ? .52 : .425; x0 = -W / S / 2 + 30; for (r = 0; r < sh.rows; r++) rx.push(x0 + (r % 2) * 16); sh.items = [];
    /* the topmost board gives way to the page's own paper when the screen is short */
    for (i = 0; i < a.length; i++) { var kc = clsOf(a[i].h, a[i].clean); k = G.KIND[kc]; best = 0; for (r = 1; r < sh.rows; r++) if (rx[r] < rx[best] - 20) best = r; var w = k.r[2] * sh.sc; sh.items.push({ h: a[i].h, clean: a[i].clean, sealed: a[i].clean && H.item(a[i].h).grade === 'FACTORY SEALED', cls: kc, x: rx[best] + w / 2, r: best, w: w, s: sh.sc, seed: seedOf(a[i].h), tw: (parseInt(a[i].h.slice(2, 4), 16) / 255 - .5) * .34, lift: 0 }); rx[best] += w + 13; }
    sh.max = Math.max(0, Math.max.apply(null, rx.concat([0])) - W / S / 2 + 24); if (!keep) { sh.x = 0; sh.v = 0; } sh.x = clamp(sh.x, 0, sh.max);
  }
  function shelfPos(it) { var k = G.KIND[it.cls]; return [it.x - sh.x, sh.ys[it.r] + k.r[3] * it.s / 2 + 1, 52 + it.lift * 60]; }
  function seen(it) { var x = it.x - sh.x; return Math.abs(x) - it.w / 2 < W / S / 2 + 50; }
  function drawShelf(gain) {
    var t = T[way + 'sh'], w = way === 'up' ? 640 : 960, h = way === 'up' ? 915 : 412, hh = Math.max(h * S, HH), i, x, n, it, p, b, lampP = [90 + bulbA * 60, 380, 620]; if (!t) return false;
    n = Math.floor((sh.x - W / S / 2 + w / 2) / w); for (i = n; i <= n + 2; i++) { x = W / 2 + (i * w - sh.x) * S; G.bit(4, x, HH / 2, (i & 1 ? -1 : 1) * (w * S + 1), h * S, 0, gain, gain, gain, 1); } G.flush(0, t);
    for (i = 0; i < sh.items.length; i++) { it = sh.items[i]; if (!seen(it)) continue; p = shelfPos(it); b = boxOf({ h: it.h, cls: it.cls, s: it.s * 1.07, rot: G.rotM(0, 0, 0), pos: [p[0] - 13 - bulbA * 5, p[1] - 6, 8] }, camC); G.bit4(1, b, .02, .01, .008, .66); b = onCrate(p[0] - 4, sh.ys[it.r], 60); G.bit(0, b[0], b[1] + 1, it.w * 1.35 * S, 20 * S, 0, .02, .01, .006, .7); } G.flush();
    for (i = 0; i < sh.items.length; i++) { it = sh.items[i]; if (!seen(it)) continue; it.lift = follow(it.lift, ptr.on && ptr.hit === it ? 1 : 0, 12); drawFind({ h: it.h, clean: it.clean, cls: it.cls, pos: shelfPos(it), rot: G.rotM(-.05, it.tw + clamp(sh.v * .0004, -.16, .16), 0), s: it.s, seed: it.seed, sealed: it.sealed, tilt: (it.x - sh.x) * .004, px: 256, haze: .55, slide: 9, label: labelOf(it.h) }, camC, [0, 0, 1400], lampP, { lampc: mulv([3.0, 2.0, 1.05], gain), amb: mulv([.10, .068, .05], gain), cold: mulv([.012, .02, .036], gain) }, 1000, [0, 1, 0]); }
    G.bit(0, W * .62, -20, 700 * S, 520 * S, 0, .3, .16, .05, .5 * gain); G.flush(1); return true;
  }

  /* ── going from one place to another ──────────────────────────────── */
  function go(v, o) {
    if (v === view) return; prev = view; view = v; tr = 0; near = -1; ptr.on = false;
    if (v === 'crate') { lid = 0; lidV = 0; touched = 0; lamp = [C.slots[0][0], C.slots[0][1] + 40, 170]; }
    if (v === 'shelf') layShelf(); if (v === 'room') { placeRoom(); if (o && o.fly) { var i, f = null; for (i = 0; i < spots.length; i++) if (spots[i].h === o.fly) f = spots[i]; if (f) fly = { h: f.h, clean: f.clean, to: f, t: 0, from: [0, -4.6, way === 'up' ? 1.9 : 1.5], snd: 0 }; } }
    if (v !== 'hold' && hold) { if (hold.d) hold.d.free(); hold = null; fall = []; } if (H.view) H.view(v, prev);
  }
  function pullOut(i) {
    var c = crate && crate[i]; if (!c || view !== 'crate') return; var p = slotPos(c), q = onCrate(p[0], p[1], 0); strawBurst(q[0], q[1], 34); take(c.h, false, { pos: p, s: c.s, a: c.a, tx: c.tx, ty: c.ty }); hold.skip = i; prev = 'crate'; view = 'hold'; tr = 1; near = -1; lidV = 0; if (H.view) H.view('hold', 'crate');
  }

  /* ── fingers ──────────────────────────────────────────────────────── */
  function hitSpot(x, y) { for (var i = spots.length - 1; i >= 0; i--) if (inBox(boxOf(spots[i], camR), x, y, 5)) return spots[i]; return null; }
  function hitShelf(x, y) { var i, it, b; for (i = 0; i < sh.items.length; i++) { it = sh.items[i]; if (!seen(it)) continue; b = boxOf({ h: it.h, cls: it.cls, s: it.s, rot: G.rotM(0, 0, 0), pos: shelfPos(it) }, camC); if (inBox(b, x, y, 5)) return it; } return null; }
  function hitCrate(x, y) { var i, b, best = -1, bd = 1e9, p, d, q; if (!crate) return -1; for (i = 0; i < 3; i++) { p = slotPos(crate[i]); b = boxOf({ cls: crate[i].cls, s: crate[i].s, rot: G.rotM(0, 0, crate[i].a), pos: p }, camC); if (!inBox(b, x, y, 14)) continue; q = onCrate(p[0], p[1], p[2]); d = Math.pow(q[0] - x, 2) + Math.pow(q[1] - y, 2); if (d < bd) { bd = d; best = i; } } return best; }
  function onFind(x, y) { if (!hold || !hold.pos) return false; var f = toFace(hold, x, y), k = hold.d && hold.lh ? [0, 0, hold.lh[0] * 2, hold.lh[1] * 2] : G.KIND[hold.cls].r; return Math.abs(f[0]) < k[2] / 2 + 26 && Math.abs(f[1]) < k[3] / 2 + 26; }
  function down(e) {
    if (ptr.on) return; e.preventDefault(); ptr.on = true; ptr.id = e.pointerId; ptr.x = ptr.x0 = ptr.lx = e.clientX; ptr.y = ptr.y0 = ptr.ly = e.clientY; ptr.t0 = now; ptr.moved = 0; ptr.vx = 0; ptr.hit = null; ptr.mode = ''; if (H.wake) H.wake(); try { cv.setPointerCapture(e.pointerId); } catch (x) { }
    if (tr < .6) return;
    if (view === 'room') { ptr.hit = hitSpot(ptr.x, ptr.y); if (Math.pow(ptr.x - bulbP[0], 2) + Math.pow(ptr.y - bulbP[1], 2) < 2600) { bulbV += (ptr.x < bulbP[0] ? 1 : -1) * 3.4; ptr.hit = null; ptr.mode = 'bulb'; if (H.snd) H.snd('clink'); } }
    if (view === 'crate') { touched = now; aim(); ptr.over = hitCrate(ptr.x, ptr.y); }
    if (view === 'shelf') { ptr.hit = hitShelf(ptr.x, ptr.y); sh.v = 0; }
    if (view === 'hold' && hold && hold.t > .3) { ptr.mode = !hold.done ? 'wipe' : !hold.clean || hold.lit < 1.5 ? 'late' : 'turn'; /* late: a rub that goes on after the dust is off must not turn the find away while it looks at you */ if (ptr.mode === 'wipe') rub(ptr.x, ptr.y); else if (ptr.mode === 'turn') { ptr.rx = hold.tx; ptr.ry = hold.ty; if (hold.done && onFind(ptr.x, ptr.y)) hold.cornerTo = toFace(hold, ptr.x, ptr.y)[1] < 0 ? .8 : 0; } }
  }
  function aim() { var a = toCrate(ptr.x, ptr.y - FEEL.lampLift, 0); lampTo = a; }
  function rub(x, y) { var h = hold, a, b, m; if (!h || !h.d || !h.rot) return; a = toFace(h, ptr.lx, ptr.ly); b = toFace(h, x, y); m = h.d.push(a[0], a[1], b[0], b[1], FEEL.brush * 1.12); h.rub += Math.abs(x - ptr.lx) + Math.abs(y - ptr.ly); h.ty = clamp(b[0] / h.lh[0] / 2, -.5, .5) * .26; h.tx = -clamp(b[1] / h.lh[1] / 2, -.5, .5) * .26; if (m > .6 && H.snd) H.snd('brush'); if (h.d.left < FEEL.wiped && !h.done) finish(); }
  function move(e) {
    if (!ptr.on || e.pointerId !== ptr.id) return; var x = e.clientX, y = e.clientY, dx = x - ptr.x, dy = y - ptr.y; ptr.x = x; ptr.y = y; ptr.moved += Math.abs(dx) + Math.abs(dy); if (ptr.moved > 12) ptr.hit = null; var i, m;
    if (view === 'room') { for (i = 0; i < motes.length; i++) { m = motes[i]; m.vx += dx * .0016; m.vy += dy * .0004; } bulbV += dx * .004; }
    if (view === 'crate') { touched = now; aim(); }
    if (view === 'shelf') { sh.x = clamp(sh.x - dx / S * FEEL.shelfDrag, -40, sh.max + 40); ptr.vx = ptr.vx * .7 - dx / S / Math.max(.008, dt || .016) * .3; }
    if (view === 'hold' && hold) { if (!ptr.mode && !hold.done && hold.d && tr >= .6 && hold.t > .3) ptr.mode = 'wipe'; /* a finger that came down early still wipes */ if (ptr.mode === 'wipe') rub(x, y); else if (ptr.mode === 'turn') { var h = hold; var tm = solid(h.cls) ? FEEL.turnRound : FEEL.turnMax; h.ty = clamp(ptr.ry + (x - ptr.x0) / W * (tm > 1 ? 3.6 : 2.2), -tm, tm); h.tx = clamp(ptr.rx + (y - ptr.y0) / HH * 2.0, -FEEL.turnMax, FEEL.turnMax); if (h.cls === 'RECORD' && h.done) h.slt = clamp(FEEL.slide + (x - ptr.x0) * .5, 0, 120); if (h.cls === 'VHS' && Math.abs(dx) > 7 && h.sh < .3) { h.sh = 1; if (H.snd) H.snd('rattle'); } } }
    ptr.lx = x; ptr.ly = y;
  }
  function upf(e) {
    if (!ptr.on || e.pointerId !== ptr.id) return; var tap = ptr.moved < 12 && now - ptr.t0 < .6, hit = ptr.hit; ptr.on = false; ptr.hit = null; if (hold && hold.d) hold.d.lift();
    if (view === 'room' && tap && hit && H.tapped) H.tapped(hit.h); if (view === 'shelf') { sh.v = clamp(ptr.vx, -2600, 2600); if (tap && hit && H.tapped) H.tapped(hit.h); else if (!tap && now - ptr.t0 > 0) { } }
    if (view === 'crate' && tap) { var i = hitCrate(ptr.x, ptr.y); if (i >= 0) { if (near === i && nearT > .12 && ptr.tapped === i) { if (H.pull) H.pull(i); } else { ptr.tapped = i; near = i; nearT = .2; if (H.near) H.near(i, crate[i]); } } }
    if (view === 'hold' && hold) { if (ptr.mode === 'wipe') { hold.tx *= .3; hold.ty *= .3; } else { var bk = solid(hold.cls) ? .7 : .35; hold.tx *= bk; hold.ty *= bk; } hold.cornerTo = 0; if (hold.cls === 'RECORD' && hold.done) hold.slt = tap ? (hold.slt > 20 ? 0 : 110) : FEEL.slide; if (tap && hold.cls === 'VHS' && hold.done) { hold.sh = 1; if (H.snd) H.snd('rattle'); } if (tap && hold.clean && solid(hold.cls) && ptr.mode !== 'late') play(hold); }
  }

  /* ── every frame ──────────────────────────────────────────────────── */
  var stat = { n: 0, ms: 0, worst: 0, list: [] };
  function tick(ts) {
    raf = root.requestAnimationFrame(tick); var t = ts / 1000, raw = t - last, i, g; if (last && raw < .004) return; last = t; if (stopped || !W) return; dt = Math.min(.05, raw || .016); now += dt; frame++; B.step(); if (stat.on) { stat.list.push(raw * 1000); if (stat.list.length > 120) stat.list.shift(); }
    if (G.lost()) return; work();
    bulbV += (-bulbA * FEEL.swing * FEEL.swing - bulbV * FEEL.swingDamp + (calm ? 0 : .16 * Math.sin(now * .8) + .1 * Math.sin(now * 2.63))) * dt; bulbA = clamp(bulbA + bulbV * dt, -1.1, 1.1);
    tr = Math.min(1, tr + dt / FEEL.dive); if (fly) { fly.t += dt; if (fly.t > FEEL.fly * .9 && !fly.snd) { fly.snd = 1; if (H.snd) H.snd('set'); } if (fly.t >= FEEL.fly) fly = null; }
    if (view === 'crate') { lidV = 1; if (tr > .55) lid = Math.min(1, lid + dt / FEEL.lidUp); if (!touched && !calm) { var u = (now * .32) % 3, a = C.slots[Math.floor(u)], b = C.slots[(Math.floor(u) + 1) % 3], f = ease((u % 1) * 2.2 - 1.2); lampTo = [lerpv(a[0], b[0], f) + Math.sin(now * 1.7) * 26, lerpv(a[1], b[1], f) + 30 + Math.cos(now * 1.3) * 20]; } lamp[0] = follow(lamp[0], lampTo[0], FEEL.lampRate); lamp[1] = follow(lamp[1], lampTo[1], FEEL.lampRate); lamp[2] = 165;
      var nr = -1, bd = 105 * 105, c; if (crate && lid > .8) for (i = 0; i < 3; i++) { c = crate[i]; var dd = Math.pow(c && C.slots[i][0] - lamp[0], 2) + Math.pow(C.slots[i][1] + 14 - lamp[1], 2); if (dd < bd) { bd = dd; nr = i; } } if (nr !== near) { if (nr >= 0 || (!ptr.on && touched && now - touched < 1)) { } if (nr >= 0) { near = nr; nearT = 0; if (/rattle|tick|jingle/i.test(crate[nr].hint) && !calm) { crate[nr].sh = 1; if (H.snd) H.snd('rattle'); } if (H.near) H.near(nr, crate[nr]); } } else nearT += dt; if (crate) for (i = 0; i < 3; i++) { crate[i].up = follow(crate[i].up, i === near ? 1 : 0, 9); crate[i].sh = follow(crate[i].sh, 0, 3.2); } }
    if (view === 'hold' && lid > 0) lid = Math.max(0, lid - dt / FEEL.lidDown); if (view === 'hold') { spill(); stepWipe(); }
    if (view === 'shelf' && !ptr.on) { sh.x += sh.v * dt; sh.v *= Math.exp(-FEEL.shelfStop * dt); if (sh.x < 0) { sh.x = follow(sh.x, 0, 12); sh.v = 0; } if (sh.x > sh.max) { sh.x = follow(sh.x, sh.max, 12); sh.v = 0; } }
    G.begin(W, HH); g = tr < .5 ? 1 - ease(tr * 2) : ease(tr * 2 - 1); var show = tr < .5 && prev ? prev : view, ok;
    if (show === 'room') ok = drawRoom(view === 'crate' ? ease(tr * 2) : 0, prev === null || (view === 'room' && fly) ? 1 : g);
    else if (show === 'crate') { ok = drawCrate(g, -1); drawLid(ease(lid), g); }
    else if (show === 'hold') { if (lid > .01 && crate) { ok = drawCrate(g, hold ? hold.skip : -1); drawLid(ease(lid), g); } else ok = drawShut(g); if (hold && (view === 'hold')) drawHold(g); drawFall(); }
    else if (show === 'shelf') ok = drawShelf(g);
    if (!ok && tr >= .5) tr = Math.min(tr, .5); if (ok && !ready.shown) { ready.shown = 1; if (H.shown) H.shown(); } if (H.frame) H.frame(dt);
  }
  function init(canvas, hooks, o) {
    cv = canvas; H = hooks; o = o || {}; ver = o.ver || ''; calm = !!o.calm; if (!G.init(cv)) return false; size();
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', upf); cv.addEventListener('pointercancel', function (e) { if (ptr.on && e.pointerId === ptr.id) { ptr.moved = 99; upf(e); } });
    root.addEventListener('resize', function () { size(); }); document.addEventListener('visibilitychange', function () { stopped = document.hidden; last = 0; });
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); }); cv.addEventListener('webglcontextrestored', function () { B.drop(); T = {}; FACE = {}; faceN = 0; jobs = []; busy = 0; if (hold && hold.d) { hold.d.t = null; hold.d.dirty = true; } G.init(cv); size(); });
    raf = root.requestAnimationFrame(tick); return true;
  }
  root.ATTIC_SCENE = {
    init: init, go: go, view: function () { return view; }, FEEL: FEEL, setCrate: setCrate, pullOut: pullOut, take: function (h, clean) { take(h, clean); if (view !== 'hold') { go('hold'); } lid = 0; }, blow: function () { finish(true); }, held: function () { return hold; },
    daily: function (b) { daily = !!b; }, tickets: function (n) { tix = n; }, refresh: function () { placeRoom(); layShelf(true); }, resort: function () { layShelf(); }, relayout: function () { placeHold(); },
    anchor: function (k) { var p = R[k]; if (k === 'crate') return onRoom([p[0], p[1] - .36, .36]).concat(p[2]); if (k === 'shelf') return onRoom([p[0] + .25, -.3, p[2][0]]); if (k === 'bulb') return bulbP; p = onRoom(p); if (k === 'parcel') p[1] -= parcelUp(); return p; }, way: function () { return way; }, scale: function () { return S; },
    slotAt: function (i) { var p = C.slots[i]; return onCrate(p[0], p[1], -60); }, swing: function (v) { bulbV += v; }, finds: function () { return spots.map(function (s) { return { h: s.h, cls: s.cls, box: boxOf(s, camR) }; }); },
    shelfFinds: function () { return sh.items.filter(seen).map(function (it) { return { h: it.h, row: it.r, box: boxOf({ h: it.h, cls: it.cls, s: it.s, rot: G.rotM(0, 0, 0), pos: shelfPos(it) }, camC), board: onCrate(0, sh.ys[it.r], 52)[1] }; }); }, shelfBox: function () { return { x: sh.x, max: sh.max, n: sh.items.length }; }, slide: function (x) { sh.x = clamp(x, 0, sh.max); },
    frames: function () { stat.on = true; return stat.list; }, faces: function () { return faceN; }, drop: dropFaces, lidOpen: function () { return lid; }, near: function () { return near; }, busy: function () { return jobs.length + busy + B.busy(); }
  };
})(window);
