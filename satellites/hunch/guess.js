/* guess.js: Hunch's own guesser. A small drawing reader that lives inside the game: no server, no library, nothing leaves the phone.
   It runs as a worker (so the pen never waits for it) and also works on the page itself if a phone has no workers.
   HunchNet.draw is the one tiny line drawer; scripts outside the game hold the same sum in Python, and both were tested to give the same picture. */
(function (root) {
  'use strict';
  var G = 32, M = 3, R = 0.75;
  /* px,py: points. end[i]=1 on the last point of a stroke. Gives a 32 by 32 picture, 0 paper to 1 ink. */
  function draw(px, py, end, n, out) {
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, i, r, c;
    for (i = 0; i < n; i++) { if (px[i] < x0) x0 = px[i]; if (px[i] > x1) x1 = px[i]; if (py[i] < y0) y0 = py[i]; if (py[i] > y1) y1 = py[i]; }
    var s = Math.max(x1 - x0, y1 - y0); if (s < 1) s = 1;
    var k = (G - 2 * M) / s, ox = G / 2 - (x0 + x1) / 2 * k, oy = G / 2 - (y0 + y1) / 2 * k;
    for (i = 0; i < G * G; i++) out[i] = 0;
    var start = true, ax = 0, ay = 0;
    for (i = 0; i < n; i++) {
      var bx = px[i] * k + ox, by = py[i] * k + oy;
      if (start) { ax = bx; ay = by; }
      if (!start || end[i] === 1) {
        var dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
        var c0 = Math.max(0, Math.floor(Math.min(ax, bx) - R - 1)), c1 = Math.min(G - 1, Math.floor(Math.max(ax, bx) + R + 1));
        var r0 = Math.max(0, Math.floor(Math.min(ay, by) - R - 1)), r1 = Math.min(G - 1, Math.floor(Math.max(ay, by) + R + 1));
        for (r = r0; r <= r1; r++) for (c = c0; c <= c1; c++) {
          var qx = c + 0.5 - ax, qy = r + 0.5 - ay, t = L > 0 ? (qx * dx + qy * dy) / L : 0;
          if (t < 0) t = 0; if (t > 1) t = 1;
          var ex = qx - t * dx, ey = qy - t * dy, v = R + 0.5 - Math.sqrt(ex * ex + ey * ey);
          if (v > 1) v = 1; if (v > out[r * G + c]) out[r * G + c] = v;
        }
      }
      ax = bx; ay = by; start = end[i] === 1;
    }
    return out;
  }
  /* one layer. The patch of the picture under the kernel is laid out as one row, then every kernel is run along it, four numbers at a time */
  function conv(inp, ci, w, h, L) {
    var k = L.k, st = L.s, p = L.p, co = L.o, W = Math.floor((w + 2 * p - k) / st) + 1, H = Math.floor((h + 2 * p - k) / st) + 1;
    var out = new Float32Array(co * W * H), q = L.w, B = L.b, dw = L.dw, wh = w * h, per = (dw ? 1 : ci) * k * k, row = new Float32Array(per + 3), o, i, ky, kx, x, y, n, a, c, d, e, j, v, sx, sy;
    if (dw) { for (o = 0; o < co; o++) { v = B[o]; for (i = 0; i < per; i++) v += q[o * per + i] * inp[o * wh + i]; out[o] = v > 0 ? v : 0; } return { d: out, w: W, h: H }; } // the kernel is as big as the picture
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      n = 0; for (i = 0; i < ci; i++) for (ky = 0; ky < k; ky++) { sy = y * st + ky - p; for (kx = 0; kx < k; kx++, n++) { sx = x * st + kx - p; row[n] = sy < 0 || sy >= h || sx < 0 || sx >= w ? 0 : inp[i * wh + sy * w + sx]; } }
      for (o = 0; o < co; o++) { a = c = d = e = 0; j = o * per; for (i = 0; i + 3 < per; i += 4) { a += q[j + i] * row[i]; c += q[j + i + 1] * row[i + 1]; d += q[j + i + 2] * row[i + 2]; e += q[j + i + 3] * row[i + 3]; }
        for (; i < per; i++) a += q[j + i] * row[i]; v = a + c + d + e + B[o]; out[o * W * H + y * W + x] = L.r && v < 0 ? 0 : v; }
    }
    return { d: out, w: W, h: H };
  }
  function Net(buf) {
    var dv = new DataView(buf), hl = dv.getUint32(4, true), s = '', i; for (i = 0; i < hl; i++) s += String.fromCharCode(dv.getUint8(8 + i));
    var H = JSON.parse(s), at = 8 + hl; this.words = H.words; this.T = H.t; this.L = [];
    for (i = 0; i < H.layers.length; i++) {
      var l = H.layers[i], n = l.n, per = n / l.o, j, w = new Float32Array(n), b = new Float32Array(l.o), sc = [];
      for (j = 0; j < l.o; j++, at += 4) sc.push(dv.getFloat32(at, true));
      for (j = 0; j < l.o; j++, at += 4) b[j] = dv.getFloat32(at, true);
      for (j = 0; j < n; j++, at++) w[j] = dv.getInt8(at) * sc[Math.floor(j / per)];
      this.L.push({ k: l.k, s: l.s, p: l.p, o: l.o, dw: l.dw, r: l.r, w: w, b: b });
    }
  }
  Net.prototype.raw = function (pic) { var d = pic, c = 1, w = G, h = G, i, z; for (i = 0; i < this.L.length; i++) { z = conv(d, c, w, h, this.L[i]); d = z.d; w = z.w; h = z.h; c = this.L[i].o; } return d; };
  /* looks at the drawing twice, the second time with its head tilted, and gives how sure it is of every word */
  Net.prototype.look = function (px, py, end, n, tilt) {
    var pic = new Float32Array(G * G), z = this.raw(draw(px, py, end, n, pic)), i, m = -1e9, s = 0, o = new Float32Array(z.length);
    if (tilt) { var c = Math.cos(tilt), q = Math.sin(tilt), ax = new Float64Array(n), ay = new Float64Array(n); for (i = 0; i < n; i++) { ax[i] = px[i] * c - py[i] * q; ay[i] = px[i] * q + py[i] * c; }
      var y = this.raw(draw(ax, ay, end, n, pic)); for (i = 0; i < z.length; i++) z[i] = (z[i] + y[i]) / 2; }
    for (i = 0; i < z.length; i++) { z[i] /= this.T; if (z[i] > m) m = z[i]; }
    for (i = 0; i < z.length; i++) s += (o[i] = Math.exp(z[i] - m)); for (i = 0; i < o.length; i++) o[i] /= s; return o;
  };
  root.HunchNet = { draw: draw, Net: Net, G: G };
  if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
    var net = null, wait = [];
    var go = function (m) { var t = performance.now(), p = net.look(m.x, m.y, m.e, m.x.length, m.tilt); root.postMessage({ id: m.id, p: p, ms: performance.now() - t }, [p.buffer]); };
    root.onmessage = function (e) { var m = e.data;
      if (m.url) fetch(m.url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { net = new Net(b); root.postMessage({ ready: 1, words: net.words }); wait.forEach(go); wait = []; }).catch(function () { root.postMessage({ failed: 1 }); });
      else if (net) go(m); else wait = [m]; };
  }
})(typeof self !== 'undefined' ? self : globalThis);
