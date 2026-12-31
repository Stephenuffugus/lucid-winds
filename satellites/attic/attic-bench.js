/* THE ATTIC: the workbench. The six round kinds are not pictures: each one is put together
   out of solid shapes from its own mark, away from the page's own work where the phone allows
   it, and kept while it is wanted. The room, the crate, the hand and the paper all ask here. */
(function (root) {
  'use strict';
  var G = root.ATTIC_GL, K = root.ATTIC_KINDS, S = root.ATTIC_SOLID;
  var REC = {}, frame = 0, wk, tried = false, sent = null, jobs = [], PIC = {}, pics = 0;
  /* the helper: the same two files, read a second time in a thread of its own */
  function helper() {
    if (tried) return wk; tried = true; wk = null; if (!root.Worker || !root.Blob || !root.URL || !root.URL.createObjectURL) return null;
    var src = [], i, a = document.getElementsByTagName('script'); for (i = 0; i < a.length; i++) if (/attic-(things|kinds)\.js/.test(a[i].src)) src.push(a[i].src); if (src.length !== 2) return null;
    try {
      wk = new root.Worker(root.URL.createObjectURL(new root.Blob(['importScripts(' + JSON.stringify(src[0]) + ',' + JSON.stringify(src[1]) + ');onmessage=function(e){var d=e.data,k=self.ATTIC_KINDS.KINDS[d.cls](d.look,d.item),b=self.ATTIC_SOLID.build(k.parts,d.q),z=self.ATTIC_SOLID.measure(b,k.pose?k.pose(9):null);postMessage({h:d.h,hi:d.hi,v:b.v,i:b.i,n:b.n,box:z},[b.v.buffer,b.i.buffer]);};'], { type: 'text/javascript' })));
      wk.onmessage = function (e) { var d = e.data, r = REC[d.h]; sent = null; if (r && !r[d.hi ? 'hi' : 'lo']) keep(r, d.hi, d, d.box); next(); };
      wk.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); wk = null; sent = null; for (var k in REC) REC[k].ask = {}; jobs = []; };
    } catch (e) { wk = null; }
    return wk;
  }
  function plain(it) { return { name: it.name, tag: it.tag, film: it.film, scene: it.scene }; }
  function keep(r, hi, b, box) { r[hi ? 'hi' : 'lo'] = G.put3(b); r.box = box; r.born = frame; tidy(); }
  function next() { if (sent || !wk || !jobs.length) return; var j = jobs.shift(), r = REC[j.h]; if (!r || r[j.hi ? 'hi' : 'lo']) { next(); return; } sent = j; wk.postMessage({ h: j.h, hi: j.hi, cls: r.cls, look: r.look, item: r.item, q: j.hi ? 1 : .5 }); }
  function ask(r, hi, soon) { var k = hi ? 'hi' : 'lo'; if (r.ask[k]) return; r.ask[k] = 1; var j = { h: r.h, hi: hi }; if (soon) jobs.unshift(j); else jobs.push(j); next(); }
  function now(r, hi) { var b = S.build(r.d.parts, hi ? 1 : .5); keep(r, hi, b, S.measure(b, r.d.pose ? r.d.pose(9) : null)); }
  function rec(h, it) { var r = REC[h]; if (!r) { r = REC[h] = { h: h, cls: it.cls, look: it.look, item: plain(it), d: K.KINDS[it.cls](it.look, it), ask: {}, hi: null, lo: null, tex: null, box: null }; } r.used = frame; return r; }
  function label(r) { if (r.tex || !r.d.print) return r.tex; var c = document.createElement('canvas'); c.width = c.height = 256; r.d.print(c.getContext('2d')); return (r.tex = G.tex(c, { mip: 1 })); }
  function shed(r, all) { G.give(r.hi); r.hi = null; r.ask.hi = 0; if (all) { G.give(r.lo); if (r.tex) G.drop(r.tex); delete REC[r.h]; } }
  /* eight at full care and four dozen for the shelves; the longest unseen go first */
  function tidy() {
    var a = Object.keys(REC).map(function (k) { return REC[k]; }).sort(function (x, y) { return x.used - y.used; }), hi = a.filter(function (r) { return r.hi; }), i;
    for (i = 0; i < hi.length - 8; i++) if (hi[i].used < frame - 2) shed(hi[i]); for (i = 0; i < a.length - 48; i++) if (a[i].used < frame - 60) shed(a[i], true);
  }
  /* ready(h, it, hi): start on it. get(h, it, hi, must): the built thing, or null while the
     helper is at it; with must it is made on the spot */
  function ready(h, it, hi) { var r = rec(h, it); if (r[hi ? 'hi' : 'lo']) return true; if (helper()) ask(r, hi, false); return false; }
  function get(h, it, hi, must) {
    var r = rec(h, it), g; if (hi && !r.hi) { if (helper()) ask(r, true, true); else if (must || !r.lo) now(r, true); } if (!hi && !r.lo && !r.hi) { if (helper()) ask(r, false, false); else now(r, false); }
    g = hi ? r.hi || r.lo : r.lo || r.hi; if (!g && must) { now(r, false); g = r.lo; } if (!g) return null; r.mesh = g; return r;
  }
  /* o as for a find in the scene: act is the time since the dust went */
  function draw(o, it) {
    var r = get(o.h, it, o.hi, o.must), act = o.act === undefined ? 9 : o.act, p = o.pos, d; if (!r) return false; d = r.d;
    if (o.sit && r.box) { var y = (-G.KIND[r.cls].r[3] / 2 - r.box[1]) * o.s, m = o.rot; p = [p[0] + m[3] * y, p[1] + m[4] * y, p[2] + m[5] * y]; }
    G.thing({ cam: o.cam, mesh: r.mesh, bones: d.pose ? d.pose(act, o.lx || 0, o.ly || 0) : null, print: label(r), rot: o.rot, pos: p, s: o.s, lamp: o.lamp, eye: o.eye, lampc: o.lampc, amb: o.amb, cold: o.cold, rad: o.rad, up: o.up, seed: o.seed, haze: o.haze || 0, wear: o.wear === undefined ? .3 : o.wear, glow: d.glow ? d.glow(act) * (o.glow === undefined ? 1 : o.glow) : 0, fade: o.fade, clearDepth: o.clearDepth }); return true;
  }
  var WEAR = { TRASHED: 1, PLAYED: .72, GOOD: .46, FINE: .26, 'NEAR MINT': .12, MINT: .03, 'FACTORY SEALED': 0 };
  /* one still picture of it for paper: its card, the list, the picture that is shared */
  function photo(h, it, px) {
    var key = h, gl = G.gl && G.gl(), c, x, fb, t, rb, W = 720, b, buf, im, k = G.KIND[it.cls].r, s, vf; if (PIC[key]) return PIC[key]; if (!gl || G.lost()) return null;
    if (!get(h, it, true, true)) return null;
    t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, W, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, W); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) {
      gl.viewport(0, 0, W, W); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); vf = 2 * Math.atan(150 / 1400) * 180 / Math.PI; b = REC[h].box; s = Math.min(1.35, 270 / Math.max(b[3] - b[0], b[4] - b[1]));
      draw({ h: h, hi: true, must: true, cam: G.look([0, 0, 1400], [0, 0, 0], [0, 1, 0], vf, 1), pos: [-(b[0] + b[3]) / 2 * s, -(b[1] + b[4]) / 2 * s, 0], rot: G.rotM(.05, -.28, 0), s: s, lamp: [150, 260, 460], eye: [0, 0, 1400], lampc: [3.7, 2.7, 1.7], amb: [.17, .125, .10], cold: [.016, .03, .055], rad: 700, up: [0, 1, 0], wear: WEAR[it.grade], seed: seed(h) }, it);
      buf = new Uint8Array(W * W * 4); gl.readPixels(0, 0, W, W, gl.RGBA, gl.UNSIGNED_BYTE, buf); gl.enable(gl.BLEND);
      c = document.createElement('canvas'); c.width = c.height = W; x = c.getContext('2d'); im = x.createImageData(W, W); for (var i = 0; i < W; i++) im.data.set(buf.subarray((W - 1 - i) * W * 4, (W - i) * W * 4), i * W * 4); x.putImageData(im, 0, 0);
      var c2 = document.createElement('canvas'); c2.width = c2.height = 360; x = c2.getContext('2d'); x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, 360, 360); if (pics > 60) { PIC = {}; pics = 0; } pics++; PIC[key] = c2.toDataURL('image/png');
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(rb); gl.deleteTexture(t); gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); return PIC[key] || null;
  }
  function seed(h) { return parseInt(h.slice(6, 8), 16) / 9; }
  root.ATTIC_BENCH = { ready: ready, get: get, draw: draw, photo: photo, WEAR: WEAR, step: function () { frame++; }, drop: function () { REC = {}; jobs = []; }, busy: function () { return jobs.length + (sent ? 1 : 0); }, has: function (h) { return REC[h] || null; }, threaded: function () { return !!wk; } };
})(window);
