/* THE ATTIC: the round things. Six kinds of find that are shapes and not boxes:
   keychains, rubber masks, wind up toys, loose action figures, game cartridges in
   their handhelds, and film props. Each one is built out of small solid shapes when
   it is first held, from the choices the engine read out of the hash (item.look),
   so two of the same kind differ in their parts and not only in their paint.
   No picture files and no library. The drawer is ATTIC_GL.thing(). */
(function (root) {
  'use strict';
  var A = Math.abs, MX = Math.max, MN = Math.min, SQ = Math.sqrt, PI = Math.PI, SIN = Math.sin, COS = Math.cos;
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mk(f, b) { return { f: f, b: b }; }

  /* ── solid shapes: each knows how far a point is from it, and its own box ── */
  function ell(x, y, z, a, b, c) { return mk(function (p, q, r) { var X = (p - x) / a, Y = (q - y) / b, Z = (r - z) / c, k = SQ(X * X + Y * Y + Z * Z), m; X /= a; Y /= b; Z /= c; m = SQ(X * X + Y * Y + Z * Z); return m < 1e-7 ? -MN(a, b, c) : k * (k - 1) / m; }, [x - a, y - b, z - c, x + a, y + b, z + c]); }
  function sph(x, y, z, r) { return ell(x, y, z, r, r, r); }
  function box(x, y, z, a, b, c, r) { r = r || 0; return mk(function (p, q, s) { var X = A(p - x) - a + r, Y = A(q - y) - b + r, Z = A(s - z) - c + r, u = MX(X, 0), v = MX(Y, 0), w = MX(Z, 0); return SQ(u * u + v * v + w * w) + MN(MX(X, Y, Z), 0) - r; }, [x - a, y - b, z - c, x + a, y + b, z + c]); }
  function cyl(x, y, z, R, h, ax, r) { r = r || 0; var a = ax === 0 ? h : R, b = ax === 1 ? h : R, c = ax === 2 ? h : R; return mk(function (p, q, s) { p -= x; q -= y; s -= z; var l = ax === 0 ? p : ax === 1 ? q : s, d = (ax === 0 ? SQ(q * q + s * s) : ax === 1 ? SQ(p * p + s * s) : SQ(p * p + q * q)) - R + r, e = A(l) - h + r, u = MX(d, 0), v = MX(e, 0); return SQ(u * u + v * v) + MN(MX(d, e), 0) - r; }, [x - a, y - b, z - c, x + a, y + b, z + c]); }
  function cap(x, y, z, X, Y, Z, r, R) { if (R === undefined) R = r; var a = X - x, b = Y - y, c = Z - z, L = a * a + b * b + c * c || 1; return mk(function (p, q, s) { p -= x; q -= y; s -= z; var t = cl((p * a + q * b + s * c) / L, 0, 1); p -= a * t; q -= b * t; s -= c * t; return SQ(p * p + q * q + s * s) - r - (R - r) * t; }, [MN(x - r, X - R), MN(y - r, Y - R), MN(z - r, Z - R), MX(x + r, X + R), MX(y + r, Y + R), MX(z + r, Z + R)]); }
  function tor(x, y, z, R, r, ax) { var o = R + r, a = ax === 0 ? r : o, b = ax === 1 ? r : o, c = ax === 2 ? r : o; return mk(function (p, q, s) { p -= x; q -= y; s -= z; var l = ax === 0 ? p : ax === 1 ? q : s, d = (ax === 0 ? SQ(q * q + s * s) : ax === 1 ? SQ(p * p + s * s) : SQ(p * p + q * q)) - R; return SQ(d * d + l * l) - r; }, [x - a, y - b, z - c, x + a, y + b, z + c]); }
  function poly2(P) { var n = P.length; return function (x, y) { var d = 1e9, s = 1, i, j, e, f, w, v, t, a, b; for (i = 0, j = n - 1; i < n; j = i++) { e = P[j][0] - P[i][0]; f = P[j][1] - P[i][1]; w = x - P[i][0]; v = y - P[i][1]; t = cl((w * e + v * f) / (e * e + f * f || 1), 0, 1); a = w - e * t; b = v - f * t; t = a * a + b * b; if (t < d) d = t; if ((y >= P[i][1]) !== (y >= P[j][1]) && (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0] > x) s = -s; } return s * SQ(d); }; }
  function bb2(P) { var i, b = [1e9, 1e9, -1e9, -1e9]; for (i = 0; i < P.length; i++) { b[0] = MN(b[0], P[i][0]); b[1] = MN(b[1], P[i][1]); b[2] = MX(b[2], P[i][0]); b[3] = MX(b[3], P[i][1]); } return b; }
  /* a flat outline pushed out along z, and an outline turned round the y axis */
  function ext(P, z, h, r) { r = r || 0; var f = poly2(P), b = bb2(P); return mk(function (x, y, s) { var d = f(x, y) + r, e = A(s - z) - h + r, u = MX(d, 0), v = MX(e, 0); return SQ(u * u + v * v) + MN(MX(d, e), 0) - r; }, [b[0], b[1], z - h, b[2], b[3], z + h]); }
  function rev(x, z, P, r) { r = r || 0; var f = poly2(P), b = bb2(P), R = b[2]; return mk(function (p, q, s) { p -= x; s -= z; return f(SQ(p * p + s * s), q) - r; }, [x - R - r, b[1] - r, z - R - r, x + R + r, b[3] + r, z + R + r]); }
  function un(a, b) { return [MN(a[0], b[0]), MN(a[1], b[1]), MN(a[2], b[2]), MX(a[3], b[3]), MX(a[4], b[4]), MX(a[5], b[5])]; }
  function U() { var a = arguments, n = a.length, b = a[0].b, i; for (i = 1; i < n; i++) b = un(b, a[i].b); return mk(function (x, y, z) { var d = 1e9, i, e; for (i = 0; i < n; i++) { e = a[i].f(x, y, z); if (e < d) d = e; } return d; }, b); }
  function S(k) { var a = [].slice.call(arguments, 1), n = a.length, b = a[0].b, i, g = k * .3; for (i = 1; i < n; i++) b = un(b, a[i].b); return mk(function (x, y, z) { var d = a[0].f(x, y, z), i, e, h; for (i = 1; i < n; i++) { e = a[i].f(x, y, z); h = cl(.5 + .5 * (e - d) / k, 0, 1); d = e + (d - e) * h - k * h * (1 - h); } return d; }, [b[0] - g, b[1] - g, b[2] - g, b[3] + g, b[4] + g, b[5] + g]); }
  function D(a, c, k) { k = k || .01; return mk(function (x, y, z) { var d = a.f(x, y, z), e = -c.f(x, y, z), h = cl(.5 - .5 * (e - d) / k, 0, 1); return e + (d - e) * h + k * h * (1 - h); }, a.b); }
  function I(a, c) { var p = a.b, q = c.b; return mk(function (x, y, z) { return MX(a.f(x, y, z), c.f(x, y, z)); }, [MX(p[0], q[0]), MX(p[1], q[1]), MX(p[2], q[2]), MN(p[3], q[3]), MN(p[4], q[4]), MN(p[5], q[5])]); }
  function mir(a) { var b = a.b, m = MX(A(b[0]), A(b[3])); return mk(function (x, y, z) { return a.f(A(x), y, z); }, [-m, b[1], b[2], m, b[4], b[5]]); }
  /* move, turn (x then y then z) and size a shape */
  function tr(a, tx, ty, tz, rx, ry, rz, s) {
    rx = rx || 0; ry = ry || 0; rz = rz || 0; s = s || 1;
    var cx = COS(rx), sx = SIN(rx), cy = COS(ry), sy = SIN(ry), cz = COS(rz), sz = SIN(rz),
      m = [cy * cz, sx * sy * cz - cx * sz, cx * sy * cz + sx * sz, cy * sz, sx * sy * sz + cx * cz, cx * sy * sz - sx * cz, -sy, sx * cy, cx * cy], b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], i, j, q, v;
    for (i = 0; i < 8; i++) { q = [a.b[i & 1 ? 3 : 0], a.b[i & 2 ? 4 : 1], a.b[i & 4 ? 5 : 2]]; for (j = 0; j < 3; j++) { v = (m[j * 3] * q[0] + m[j * 3 + 1] * q[1] + m[j * 3 + 2] * q[2]) * s + [tx, ty, tz][j]; b[j] = MN(b[j], v); b[j + 3] = MX(b[j + 3], v); } }
    return mk(function (x, y, z) { x = (x - tx) / s; y = (y - ty) / s; z = (z - tz) / s; return a.f(m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z) * s; }, b);
  }
  function tube(P, r) { var a = [], i; for (i = 1; i < P.length; i++) a.push(cap(P[i - 1][0], P[i - 1][1], P[i - 1][2], P[i][0], P[i][1], P[i][2], r)); return U.apply(null, a); }
  function star(n, R, r, t) { var a = [], i, q; for (i = 0; i < n * 2; i++) { q = (t || 0) + PI / 2 + i * PI / n; a.push([COS(q) * (i & 1 ? r : R), SIN(q) * (i & 1 ? r : R)]); } return a; }
  function ngon(n, R, t) { var a = [], i, q; for (i = 0; i < n; i++) { q = (t || 0) + PI / 2 + i * 2 * PI / n; a.push([COS(q) * R, SIN(q) * R]); } return a; }
  function off(P, x, y, s) { return P.map(function (p) { return [p[0] * (s || 1) + x, p[1] * (s || 1) + y]; }); }

  /* ── from shapes to a skin: a small net pulled tight over every part ── */
  function grad(f, x, y, z, e) { var a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e), X = a - b - c + d, Y = -a - b + c + d, Z = -a + b - c + d, l = SQ(X * X + Y * Y + Z * Z) || 1; return [X / l, Y / l, Z / l]; }
  function skin(part, q, V, IX) {
    var s = part.s, b = s.b, f = s.f, dx = b[3] - b[0], dy = b[4] - b[1], dz = b[5] - b[2], L = MX(dx, dy, dz), c = L / ((part.n || 20) * q), n = [0, 0, 0], h = [0, 0, 0], o = [0, 0, 0], i, j, k, mn = part.t ? 5 : 6;
    for (i = 0; i < 3; i++) { var w = [dx, dy, dz][i]; j = Math.round(w / c); j = cl(j, MN(mn, 7), 64); h[i] = w * 1.02 / (j - .5) + .001; n[i] = j + 3; o[i] = b[i] - w * .01 - h[i] * 1.27; }
    var nx = n[0], ny = n[1], nz = n[2], F = new Float32Array(nx * ny * nz), G = new Int32Array(nx * ny * nz), id = 0, base = V.length / 12, count = 0, x, y, z, a, e, u, v;
    for (k = 0; k < nz; k++) for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) F[id++] = f(o[0] + i * h[0], o[1] + j * h[1], o[2] + k * h[2]);
    var sy = nx, sz = nx * ny, CO = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], ED = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7], ep = MN(h[0], h[1], h[2]) * .35;
    for (k = 0; k < nz - 1; k++) for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
      id = i + j * sy + k * sz; G[id] = -1; var m = 0; for (e = 0; e < 8; e++) if (F[id + CO[e]] < 0) m |= 1 << e; if (m === 0 || m === 255) continue;
      x = y = z = 0; a = 0;
      for (e = 0; e < 24; e += 2) { u = ED[e]; v = ED[e + 1]; if (((m >> u) & 1) === ((m >> v) & 1)) continue; var fu = F[id + CO[u]], fv = F[id + CO[v]], t = fu / (fu - fv); x += (u & 1) + ((v & 1) - (u & 1)) * t; y += (u >> 1 & 1) + ((v >> 1 & 1) - (u >> 1 & 1)) * t; z += (u >> 2) + ((v >> 2) - (u >> 2)) * t; a++; }
      x = o[0] + (i + x / a) * h[0]; y = o[1] + (j + y / a) * h[1]; z = o[2] + (k + z / a) * h[2];
      var g = grad(f, x, y, z, ep), d = cl(f(x, y, z), -ep * 2, ep * 2); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; g = grad(f, x, y, z, ep);
      var C = part.uv ? [(x - part.uv[0]) / (part.uv[2] - part.uv[0]) * (part.uv[6] - part.uv[4]) + part.uv[4], (y - part.uv[1]) / (part.uv[3] - part.uv[1]) * (part.uv[7] - part.uv[5]) + part.uv[5], g[2] > .5 ? 1 : 0] : typeof part.c === 'function' ? part.c(x, y, z, g) : part.c;
      V.push(x, y, z, g[0], g[1], g[2], C[0], C[1], C[2], 1, part.m === 7 && !part.uv ? 10 : part.m, part.b || 0); G[id] = base + count++;
    }
    for (k = 1; k < nz - 1; k++) for (j = 1; j < ny - 1; j++) for (i = 1; i < nx - 1; i++) {
      id = i + j * sy + k * sz; var s0 = F[id] < 0;
      if (s0 !== F[id + 1] < 0) quad(G[id - sy - sz], G[id - sz], G[id], G[id - sy], s0);
      if (s0 !== F[id + sy] < 0) quad(G[id - 1 - sz], G[id - 1], G[id], G[id - sz], s0);
      if (s0 !== F[id + sz] < 0) quad(G[id - 1 - sy], G[id - sy], G[id], G[id - 1], s0);
    }
    function quad(a, b, c, d, w) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (w) IX.push(a, b, c, a, c, d); else IX.push(a, c, b, a, d, c); }
  }
  /* where the light gets in less: each point looks out along its own normal for a neighbour */
  function shade(parts, V, step) {
    var i, j, e, w, n = V.length, p, b, d, o, x, y, z, T = [5, 13, 26], K = [.5, .32, .2];
    for (i = 0; i < n; i += 12) { o = 0; if (V[i + 10] === 9) continue; for (e = 0; e < 3; e++) { x = V[i] + V[i + 3] * T[e]; y = V[i + 1] + V[i + 4] * T[e]; z = V[i + 2] + V[i + 5] * T[e]; w = T[e]; for (j = 0; j < parts.length; j++) { p = parts[j]; b = p.s.b; if (x < b[0] - w || y < b[1] - w || z < b[2] - w || x > b[3] + w || y > b[4] + w || z > b[5] + w) continue; d = p.s.f(x, y, z); if (d < w) w = d; } o += K[e] * cl((T[e] - w) / T[e], 0, 1.15); } V[i + 9] = cl(1 - o * .95, .1, 1); }
  }
  function build(parts, q) { var V = [], IX = [], i; for (i = 0; i < parts.length; i++) skin(parts[i], q || 1, V, IX); shade(parts, V); return { v: new Float32Array(V), i: new Uint16Array(IX), n: IX.length, tris: IX.length / 3 }; }

  /* ── paint: the shades old plastic and tin really went to in a loft ── */
  function rgb(s) { return [parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4, 6), 16) / 255]; }
  var C = { red: 'c33a2a', orange: 'dd7427', mustard: 'dea93a', cream: 'ebdcb8', teal: '2f8c86', sky: '6aa7b8', navy: '2e3f66', olive: '77803a', green: '4a9150', pink: 'dd8792', plum: '74497f', brown: '74462a', black: '2b262a', white: 'f1e8d4', lime: 'a6b93f', grey: '8f8a83', tan: 'c79a6b', skin: 'd9a07c', rust: '9a4527', mint: '9cc7a5', steel: 'b5b0a6', brass: 'c39a48', copper: 'b56a3e', iron: '5d5a5a', gold: 'd8a93f', bone: 'd9cba4', moss: '5d7341', slate: '59697c', wine: '7c2c3a' }, k;
  for (k in C) C[k] = rgb(C[k]);
  function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function dk(a, t) { return mixc(a, C.black, t); }
  function lt(a, t) { return mixc(a, C.white, t); }
  var MAT = { MATTE: 0, GLOSS: 1, METAL: 2, RUBBER: 3, FUR: 4, TIN: 5, PRINT: 6, LIT: 7, GLASS: 8, HOLE: 9 };
  function P(s, c, m, o) { o = o || {}; return { s: s, c: c, m: m, b: o.b || 0, n: o.n || 20, uv: o.uv, t: o.t }; }

  /* the room a built thing takes up, with its loose parts at rest: x, y, z low, then high */
  function measure(b, bones) {
    var o = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], v = b.v, i, j, m, p = [0, 0, 0]; for (i = 0; i < v.length; i += 12) { p[0] = v[i]; p[1] = v[i + 1]; p[2] = v[i + 2]; m = bones && bones[Math.round(v[i + 11])]; if (m) p = [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; for (j = 0; j < 3; j++) { if (p[j] < o[j]) o[j] = p[j]; if (p[j] > o[j + 3]) o[j + 3] = p[j]; } }
    return o;
  }
  root.ATTIC_SOLID = { ell: ell, sph: sph, box: box, cyl: cyl, cap: cap, tor: tor, ext: ext, rev: rev, U: U, S: S, D: D, I: I, mir: mir, tr: tr, tube: tube, star: star, ngon: ngon, off: off, build: build, measure: measure, C: C, mixc: mixc, dk: dk, lt: lt, MAT: MAT, P: P, cl: cl };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ATTIC_SOLID;
})(typeof window !== 'undefined' ? window : globalThis);
