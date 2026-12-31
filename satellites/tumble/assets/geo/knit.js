// The sock as knitted cloth: a soft, plump tube lying on the table, made by code from the SAME silhouette
// description as the collider (src/silhouettes.js), so the two cannot disagree about where a sock is.
// Pure data, no three.js, so Node can build and inspect it.
//
// It keeps the contract of the shape it replaces (assets/geo/placeholder.js, whose masks are still the masks):
//   U runs around the tube, 0 at the outer edge (heel side), 0.25 on the top face. V runs cuff (0) to toe (1).
// What is new is the cloth: a domed top over a flat underside, a welt at the cuff, a turned heel pocket, creases
// across the instep where a sock always folds, a toe that tucks under, and edges that are never quite straight.
// Stitches, rib and fuzz are shading (src/render.js): about 900 triangles a sock, fewer than the old shape.

import { centerline, widthAt, thickAt } from '../../src/silhouettes.js';

const ALONG = 34;                 // rings from cuff to toe
// CHUNKY WOOL: the knitted sock is drawn a little wider and a good deal loftier than the thin body the physics
// carries (the footprint a touch is read from stays inside it everywhere)
const PLUMP_W = 1.09, PLUMP_H = 1.5;
// angles around the tube: nine steps over the top (seen), three under it (never seen from the table)
const RING_A = [0, 0.045, 0.10, 0.165, 0.25, 0.335, 0.40, 0.455, 0.5, 0.64, 0.82, 1].map((u) => u * Math.PI * 2);
const RING = RING_A.length - 1;   // the last one is the seam duplicate of the first

const gauss = (x, w) => Math.exp(-(x * x) / (w * w));
const sgnPow = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);
// cheap repeatable wobble along a sock, different for each silhouette
const wob = (v, k, seed) => Math.sin(v * k + seed * 1.7) * 0.6 + Math.sin(v * k * 2.3 + seed * 4.1) * 0.4;

export function buildKnitSock(sil) {
  const cl = centerline(sil, ALONG);
  const heel = cl.heelS;
  const pos = [], nrm = [], uv = [], shade = [];
  const seed = sil.id + 1;
  for (let i = 0; i <= ALONG; i++) {
    const c = cl.pts[i];
    const v = c.v;
    const nx = c.tz, nz = -c.tx;                  // outward (heel side) in the plane of the table
    const w = widthAt(sil, v) / 2;
    const tFull = thickAt(sil, v);
    const cuffK = v < sil.cuff ? 1 : 0;
    // cloth is never ruled straight: the edges wander by a millimetre or two (outward only: the footprint is kept)
    const edge = 1 + 0.022 * (0.5 + 0.5 * wob(v, 17, seed));
    // the leg and the foot are fuller in their middles and pinch a little at the ankle, where the bend pulls the knit
    const pinch = 1 - 0.16 * gauss(v - heel, 0.085);
    const welt = cuffK ? 1 + 0.10 * Math.sin(Math.PI * Math.min(1, v / Math.max(0.03, sil.cuff * 0.45))) * (v < sil.cuff * 0.45 ? 1 : 0) : 1;
    // A THICK RIBBED CUFF: doubled wool, so it stands wider and higher than the leg and ends in a soft step
    const cuffT = 1 - Math.min(1, Math.max(0, (v - sil.cuff * 0.82) / Math.max(0.012, sil.cuff * 0.3)));
    const thickCuff = sil.rolled ? 0 : cuffT * cuffT * (3 - 2 * cuffT);
    for (let j = 0; j <= RING; j++) {
      const a = RING_A[j];
      const u = a / (Math.PI * 2);
      const co = Math.cos(a), si = Math.sin(a);
      const outer = Math.max(0, co), inner = Math.max(0, -co), top = Math.max(0, si);
      // a domed top over a flat underside: the cross section of a soft tube with weight in it
      let rx = w * edge * PLUMP_W * (1 + 0.13 * thickCuff) * sgnPow(co, 0.66);
      let ry = si >= 0 ? Math.pow(si, 0.58) : -Math.pow(-si, 0.55) * 0.5;      // -0.5..1
      // limp, not inflated: the loft comes and goes along the sock, and it is slacker in the leg than in the foot
      const loft = (0.80 + 0.13 * wob(v, 9, seed + 5) + 0.07 * Math.min(1, v / Math.max(0.05, heel))) * (si >= 0 ? 1 : 1);
      let h = tFull * PLUMP_H * (1 + 0.32 * thickCuff) * (0.28 + 0.72 * ry * loft) * pinch * welt;                   // height above the table
      if (si < 0) h = tFull * (0.28 + 0.72 * ry) * pinch;
      // slack folds that cross the sock on a slant, as cloth dropped on a table keeps them
      const slant = Math.sin(v * 38 + (u - 0.25) * 7 + seed * 2.3);
      h *= 1 - 0.085 * top * (0.5 + 0.5 * slant) * (1 - cuffK);
      // the mouth of the cuff is a soft bow, never a sawn end
      const mouth = Math.max(0, 1 - v / 0.035);
      if (mouth > 0) { rx *= 1 - 0.07 * mouth * mouth; }
      // the turned heel: a pocket that stands out on the outer edge and rides a little high
      const hk = gauss(v - heel, 0.062);
      rx += 0.013 * hk * outer * outer;
      h *= 1 + 0.16 * hk * outer;
      // creases across the instep, on the inside of the bend, fading toward the outer edge
      const ck = gauss(v - heel, 0.10) * (0.35 + 0.65 * inner) * top;
      const crease = Math.sin((v - heel) * 92 + inner * 1.4);
      h *= 1 - 0.20 * ck * (0.5 + 0.5 * crease);
      // soft uneven loft everywhere else
      h *= 1 + 0.07 * top * wob(v + u * 0.6, 23, seed + 3);
      // rolled welt on the slipper, a fin and ears on the novelty sock, grooves on the toe sock (as before)
      if (sil.rolled && cuffK) { const k = Math.sin(Math.PI * v / sil.cuff); rx += 0.006 * k * Math.sign(co); h += 0.008 * k * top; }
      if (sil.fin && v > 0.03 && v < heel) {
        h += 0.008 * gauss(a - Math.PI / 2, 0.30) * Math.sin(Math.PI * (v - 0.03) / (heel - 0.03));
        rx -= 0.010 * gauss(a - Math.PI, 0.35) * (gauss(v - 0.08, 0.03) + gauss(v - 0.17, 0.03));
      }
      if (sil.toes && v > sil.toeV - 0.06) {
        const k = Math.min(1, (v - (sil.toeV - 0.06)) / 0.06);
        const g = Math.pow(Math.abs(Math.sin(co * Math.PI * 2.5 + Math.PI / 2)), 6);
        h *= 1 - 0.45 * k * g;
      }
      // the toe tucks down to the table instead of ending in a blunt lid
      if (v > sil.toeV) { const k = (v - sil.toeV) / (1 - sil.toeV); h *= 1 - 0.30 * k * k; }
      const bow = mouth > 0 ? -0.0075 * mouth * mouth * (1 - co * co) : 0;
      pos.push(c.x + nx * rx + c.tx * bow, Math.max(0.0012, h), c.z + nz * rx + c.tz * bow);
      nrm.push(0, 0, 0);
      uv.push(u, v);
      // light that cannot get in: the creases, the fold of the heel. NOT the underside:
      // a sock that lands turned over shows that face, and it must be the same colour as its twin
      const ao = 1 - 0.30 * ck * (0.5 - 0.5 * crease) - 0.06 * (1 - Math.abs(si)) - 0.10 * hk * inner * top;
      shade.push(Math.max(0.55, ao));
    }
  }
  const idx = [];
  const W = RING + 1;
  for (let i = 0; i < ALONG; i++) for (let j = 0; j < RING; j++) {
    const a = i * W + j, b = a + 1, c2 = a + W, d = c2 + 1;
    idx.push(a, b, c2, b, d, c2);
  }
  // the cuff: a folded welt and a dark throat, so the opening shows the inside of a sock and never the void
  const c0 = cl.pts[0];
  const nx0 = c0.tz, nz0 = -c0.tx;
  const w0 = widthAt(sil, 0) / 2, t0 = thickAt(sil, 0);
  const lipStart = pos.length / 3;
  const lips = [{ s: 0.90, d: 0.000, k: 0.80 }, { s: 0.78, d: 0.013, k: 0.42 }, { s: 0.60, d: 0.030, k: 0.20 }];
  for (const L of lips) for (let j = 0; j <= RING; j++) {
    const a = RING_A[j], co = Math.cos(a), si = Math.sin(a);
    const rx = w0 * 0.93 * sgnPow(co, 0.66) * L.s;
    const ry = si >= 0 ? Math.pow(si, 0.58) : -Math.pow(-si, 0.55) * 0.5;
    const h = t0 * (0.28 + 0.72 * ry * 0.85 * L.s);
    const bow = -0.0075 * (1 - co * co);
    pos.push(c0.x + nx0 * rx + c0.tx * (L.d + bow), Math.max(0.0012, h), c0.z + nz0 * rx + c0.tz * (L.d + bow));
    nrm.push(0, 0, 0); uv.push(a / (Math.PI * 2), 0.004); shade.push(L.k);
  }
  const rings = [0, lipStart, lipStart + W, lipStart + 2 * W];
  for (let r = 0; r < rings.length - 1; r++) for (let j = 0; j < RING; j++) {
    const a = rings[r] + j, b = a + 1, c2 = rings[r + 1] + j, d = c2 + 1;
    idx.push(a, c2, b, b, c2, d);
  }
  const capC = pos.length / 3;
  pos.push(c0.x + c0.tx * 0.034, t0 * 0.45, c0.z + c0.tz * 0.034); nrm.push(0, 0, 0); uv.push(0.5, 0.004); shade.push(0.14);
  for (let j = 0; j < RING; j++) idx.push(rings[3] + j, capC, rings[3] + j + 1);
  // toe tip
  const tipC = pos.length / 3;
  const cl1 = cl.pts[ALONG];
  pos.push(cl1.x + cl1.tx * 0.002, thickAt(sil, 1) * 0.3 + 0.001, cl1.z + cl1.tz * 0.002); nrm.push(0, 0, 0); uv.push(0.5, 1); shade.push(1);
  for (let j = 0; j < RING; j++) idx.push(ALONG * W + j, ALONG * W + j + 1, tipC);

  computeNormals(pos, nrm, idx);
  for (let i = 0; i <= ALONG; i++) {       // the seam: both copies share one normal
    const a = i * W, b = a + RING;
    for (let k = 0; k < 3; k++) { const m = (nrm[a * 3 + k] + nrm[b * 3 + k]) / 2; nrm[a * 3 + k] = m; nrm[b * 3 + k] = m; }
  }
  normalize(nrm);
  const A = sil.w / 2, B = sil.t / 2;
  return {
    key: sil.key,
    positions: new Float32Array(pos),
    normals: new Float32Array(nrm),
    uvs: new Float32Array(uv),
    shade: new Float32Array(shade),
    indices: new Uint16Array(idx),
    heelS: heel,
    length: cl.length,
    circumference: Math.PI * (3 * (A + B) - Math.sqrt((3 * A + B) * (A + 3 * B))),
    cuff: sil.cuff, toeV: sil.toeV,
  };
}

function computeNormals(pos, nrm, idx) {
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const o of [a, b, c]) { nrm[o] += nx; nrm[o + 1] += ny; nrm[o + 2] += nz; }
  }
}
function normalize(n) {
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }
}
