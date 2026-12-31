// One buffer of strokes written fresh every frame: whatever flies, falls or fades. No new memory while playing, no chance
// in it either, so nothing shimmers. First what throws a shadow, then what lies flat.
import { T } from './oil.js';
import { Heap } from './paint.js';
export function pack(make) { const B = new Heap(); make(B); return { p: Float32Array.from(B.p), n: Float32Array.from(B.n), u: Float32Array.from(B.u), c: Uint8Array.from(B.c.map(v => Math.min(255, v))), i: Uint16Array.from(B.i), nv: B.verts }; }
export function geoOf(B) {
  const g = new T.BufferGeometry(), n = B.verts, N = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(B.n[i * 3 + k] * 127);
  g.setAttribute('position', new T.BufferAttribute(Float32Array.from(B.p), 3)); g.setAttribute('normal', new T.BufferAttribute(N, 4, true)); g.setAttribute('uv', new T.BufferAttribute(Float32Array.from(B.u), 2));
  g.setAttribute('color', new T.BufferAttribute(Uint8Array.from(B.c.map(v => Math.min(255, v))), 4, true)); g.setAttribute('k', new T.BufferAttribute(Float32Array.from(B.k), 4)); g.setAttribute('t', new T.BufferAttribute(Float32Array.from(B.t), 1));
  g.setIndex(new T.BufferAttribute(n > 65535 ? Uint32Array.from(B.i) : Uint16Array.from(B.i), 1)); return g;
}
export class Flow {
  constructor(max = 22000) {
    this.max = max; this.nv = this.ni = this.casts = 0; this.p = new Float32Array(max * 3); this.n = new Int8Array(max * 4); this.u = new Float32Array(max * 2); this.c = new Uint8Array(max * 4); this.i = new Uint16Array(max * 3);
    const g = this.geo = new T.BufferGeometry(), a = (name, arr, k, norm) => { const b = new T.BufferAttribute(arr, k, norm); b.setUsage(T.DynamicDrawUsage); g.setAttribute(name, b); return b; };
    this.at = [a('position', this.p, 3), a('normal', this.n, 4, true), a('uv', this.u, 2), a('color', this.c, 4, true)]; this.ix = new T.BufferAttribute(this.i, 1); this.ix.setUsage(T.DynamicDrawUsage); g.setIndex(this.ix); g.setDrawRange(0, 0);
    this.dark = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'color']) this.dark.setAttribute(k, g.attributes[k]); this.dark.setIndex(this.ix); this.dark.setDrawRange(0, 0);
  }
  reset() { this.nv = this.ni = this.casts = 0; }
  split() { this.casts = this.ni; }                    // everything after this lies flat and throws nothing
  // turn: about the upright; tip: towards the eye; roll: along the way it flies. tint pulls the colour by `pull`.
  stamp(m, x, y, d, turn = 0, s = 1, tip = 0, roll = 0, tint = null, pull = 0, glow = 0, sy = 1) {
    const v0 = this.nv; if (v0 + m.nv > this.max || this.ni + m.i.length > this.i.length) return;
    const ca = Math.cos(turn), sa = Math.sin(turn), ct = Math.cos(tip), st = Math.sin(tip), cr = Math.cos(roll), sr = Math.sin(roll), P = m.p, N = m.n; let o = v0 * 3, q = v0 * 4, w = v0 * 2;
    for (let i = 0, j = 0, k = 0; i < P.length; i += 3, j += 2, k += 4) {
      let a = P[i], b = P[i + 1] * sy, c = P[i + 2], e = a * ca + c * sa, f = -a * sa + c * ca, g = b * ct - f * st, h = b * st + f * ct, X = e * cr - g * sr, Y = e * sr + g * cr; this.p[o++] = x + X * s; this.p[o++] = y + Y * s; this.p[o++] = h * s - d;
      a = N[i]; b = N[i + 1]; c = N[i + 2]; e = a * ca + c * sa; f = -a * sa + c * ca; g = b * ct - f * st; h = b * st + f * ct; X = e * cr - g * sr; Y = e * sr + g * cr; this.n[q] = X * 127; this.n[q + 1] = Y * 127; this.n[q + 2] = h * 127;
      this.u[w++] = m.u[j]; this.u[w++] = m.u[j + 1]; const C = this.c, D = m.c; if (pull) { C[q] = D[k] + (tint[0] - D[k]) * pull; C[q + 1] = D[k + 1] + (tint[1] - D[k + 1]) * pull; C[q + 2] = D[k + 2] + (tint[2] - D[k + 2]) * pull; } else { C[q] = D[k]; C[q + 1] = D[k + 1]; C[q + 2] = D[k + 2]; } C[q + 3] = Math.min(255, D[k + 3] + glow * 255); q += 4;
    }
    for (let i = 0; i < m.i.length; i++) this.i[this.ni++] = m.i[i] + v0; this.nv += m.nv;
  }
  // One flat stroke along n points of Q (x, y, d after each other), w0 wide at its start and w1 at its end.
  ribbon(Q, n, w0, w1, tile, c1, c2, glow) {
    const v0 = this.nv; if (v0 + n * 2 > this.max || n < 2) return; const col = tile % 4, row = tile >> 2;
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3; let tx = Q[b] - Q[a], td = Q[b + 2] - Q[a + 2], l = Math.hypot(tx, td) || 1; tx /= l; td /= l; const s = i / (n - 1), h = (w0 + (w1 - w0) * s) * .5;
      for (let e = 1; e >= -1; e -= 2) { const v = this.nv++, c = e > 0 ? c1 : c2; this.p[v * 3] = Q[i * 3] - td * h * e; this.p[v * 3 + 1] = Q[i * 3 + 1]; this.p[v * 3 + 2] = -(Q[i * 3 + 2] + tx * h * e); this.n[v * 4] = 0; this.n[v * 4 + 1] = 127; this.n[v * 4 + 2] = 0; this.u[v * 2] = (col + .004 + .992 * s) / 4; this.u[v * 2 + 1] = 1 - (row + (e > 0 ? .02 : .98)) / 8; this.c[v * 4] = c[0]; this.c[v * 4 + 1] = c[1]; this.c[v * 4 + 2] = c[2]; this.c[v * 4 + 3] = glow * 255; }
      if (i) { const v = v0 + i * 2, I = this.i; I[this.ni++] = v - 2; I[this.ni++] = v - 1; I[this.ni++] = v; I[this.ni++] = v; I[this.ni++] = v - 1; I[this.ni++] = v + 1; }
    }
  }
  dab(x, y, d, a, l, w, tile, c1, c2, glow) { const Q = this.Q ??= new Float32Array(9), c = Math.cos(a) * l / 2, s = Math.sin(a) * l / 2; Q[0] = x - c; Q[1] = y; Q[2] = d - s; Q[3] = x; Q[4] = y + .02; Q[5] = d; Q[6] = x + c; Q[7] = y; Q[8] = d + s; this.ribbon(Q, 3, w, w, tile, c1, c2, glow); }
  arc(x, y, d, r, a0, da, w, tile, c1, c2, glow, n = 6) { const Q = this.A ??= new Float32Array(60); for (let i = 0; i < n; i++) { const a = a0 + da * i / (n - 1); Q[i * 3] = x + Math.cos(a) * r; Q[i * 3 + 1] = y; Q[i * 3 + 2] = d + Math.sin(a) * r; } this.ribbon(Q, n, w, w, tile, c1, c2, glow); }
  done() { for (const a of this.at) { a.clearUpdateRanges(); a.addUpdateRange(0, this.nv * a.itemSize); a.needsUpdate = true; } this.ix.clearUpdateRanges(); this.ix.addUpdateRange(0, this.ni); this.ix.needsUpdate = true; this.geo.setDrawRange(0, this.ni); this.dark.setDrawRange(0, this.casts || 0); }
}
