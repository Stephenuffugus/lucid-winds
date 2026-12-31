// Flat sock picture: a painted tile wrapped onto the silhouette as a held sock shows it
// (cuff up, foot to the right). Pure RGBA in, RGBA out, so the Drawer, the results cards,
// the share card, the icons and the hero preview sheet all draw socks the same way.

import { SILHOUETTES, centerline, widthAt } from '../src/silhouettes.js';
import { WOOL_SHAPES } from './woolshapes.js';

// which plain wool sock a shape is drawn on, and how plump (the picture has six shapes, the game eight)
const WOOL_OF = { ankle: ['ankle', 1], crew: ['crew', 1], knee: ['knee', 1], toe: ['toe', 1], baby: ['baby', 1], slipper: ['ankle', 1.12], dress: ['knee', 0.84], novelty: ['slouch', 1] };
const lerpAt = (arr, f) => { const i = Math.max(0, Math.min(arr.length - 2, Math.floor(f))), t = f - i; return arr[i] + (arr[i + 1] - arr[i]) * t; };

// render(tile, tileSize, silId, opts) -> { rgba, w, h }
//   opts: { size (px of the longer side), bg [r,g,b,a], insideOut, scale, pad, fabric }
//   fabric (a named sock seen large wears its cut cloth; see src/fabrics.js):
//     { levels: [{ rgba, aw, s }], cx, cy, mode 'tile' | 'mirror' | 'once', aspect, from, to, mask, maskSize }
//     ONE CELL OF CLOTH SPANS THE FACE OF THE SOCK and repeats along it, so the only seam is head to foot. The cloth
//     lies where the body yarn lies: cuff, heel and toe stay the painted yarn (the mask says where those are).
export function renderFlat(tile, tileSize, silId, opts = {}) {
  const sil = SILHOUETTES[silId];
  const cl = centerline(sil, 80);
  const pts = cl.pts;
  // screen mapping: local X (leg) -> down, local Z (foot) -> right
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  // THE OUTLINE IS A REAL SOCK'S (engine/woolshapes.js, traced from the plain wool socks): a middle line from cuff to
  // toe and the wool's reach on either side of it, so the heel is round, the leg plump and the toe tapered. The painted
  // tile still runs cuff to toe along that line: its cuff lies on the ribbed cuff, its heel patch on the heel.
  const wo = opts.wool === false ? null : WOOL_OF[sil.key], sh = wo ? WOOL_SHAPES[wo[0]] : null;
  const NP = sh ? sh.x.length - 1 : 0, plump = wo ? wo[1] : 1;
  const qOf = (v) => (v < sil.cuff ? (v / sil.cuff) * sh.cuff : v < sil.heelV ? sh.cuff + ((v - sil.cuff) / (sil.heelV - sil.cuff)) * (sh.heel - sh.cuff) : sh.heel + ((v - sil.heelV) / (1 - sil.heelV)) * (1 - sh.heel));
  // frame(v): where the middle line is, which way is out (the heel and sole side), and the reach either way
  const frame = (v, F) => {
    if (sh) {
      const q = qOf(v), f = q * NP, e = 0.35;
      F.cx = lerpAt(sh.y, f) * cl.length; F.cz = lerpAt(sh.x, f) * cl.length;
      let tx = lerpAt(sh.y, Math.min(NP, f + e)) - lerpAt(sh.y, Math.max(0, f - e)), tz = lerpAt(sh.x, Math.min(NP, f + e)) - lerpAt(sh.x, Math.max(0, f - e));
      const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
      F.nx = tz; F.nz = -tx; F.q = q;
      F.wo = lerpAt(sh.o, f) * cl.length * plump; F.wi = lerpAt(sh.i, f) * cl.length * plump;
      return F;
    }
    const f = v * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(f)), t = f - i0;
    const a = pts[i0], b = pts[i0 + 1];
    F.cx = a.x + (b.x - a.x) * t; F.cz = a.z + (b.z - a.z) * t;
    let tx = a.tx + (b.tx - a.tx) * t, tz = a.tz + (b.tz - a.tz) * t;
    const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
    F.nx = tz; F.nz = -tx; F.q = v;   // outer normal
    // drawn plump, as the heap draws it, with a doubled cuff that stands a little proud of the leg
    F.wo = F.wi = widthAt(sil, v) / 2 * (v < sil.cuff ? 1.16 : 1.09);
    return F;
  };
  const F = {};
  let legW = sil.w * 1.09, maxW = sil.w * 1.2;
  if (sh) {
    // the face of the leg: the middle width between cuff and heel
    const ws = [];
    for (let i = 0; i <= 12; i++) { frame(sil.cuff + (sil.heelV - sil.cuff) * (i / 12) * 0.8, F); ws.push(F.wo + F.wi); }
    ws.sort((a, b) => a - b); legW = ws[6]; maxW = 0;
  }
  const half = legW / 2 * 1.14;
  // the knit, counted as the heap's own cloth counts it: fat stitches round the tube, three quarters as tall as wide
  const circ = legW * 2.06;
  const K = Math.max(2, Math.round(circ / 0.062)) * 4;
  const knitRows = cl.length / ((circ / K) * 0.74);
  const ribs = Math.round(K * 2 / 3);
  const fuzz = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  for (let i = 0; i <= 80; i++) {
    frame(i / 80, F);
    if (sh) {
      maxW = Math.max(maxW, F.wo + F.wi);
      for (const s of [F.wo * 1.08, -F.wi * 1.08]) { const X = F.cx + F.nx * s, Z = F.cz + F.nz * s; minX = Math.min(minX, Z); maxX = Math.max(maxX, Z); minY = Math.min(minY, X); maxY = Math.max(maxY, X); }
    } else {
      minX = Math.min(minX, F.cz - half); maxX = Math.max(maxX, F.cz + half);
      minY = Math.min(minY, F.cx - half); maxY = Math.max(maxY, F.cx + half);
    }
  }
  const size = opts.size || 128;
  const pad = opts.pad === undefined ? 0.06 : opts.pad;
  const span = Math.max(maxX - minX, maxY - minY) * (1 + pad * 2);
  const W = opts.w || size, H = opts.h || size;
  const k = Math.min(W, H) / span * (opts.scale || 1);
  const ox = W / 2 - ((minX + maxX) / 2) * k, oy = H / 2 - ((minY + maxY) / 2) * k;
  // a stitch drawn smaller than about three pixels is only grain: on a small card the wool is its ribs, its halo and its light
  const stitchPx = (half * 2 * k) / (K / 2), amp = Math.max(0, Math.min(1, (stitchPx - 1.3) / 1.7));
  const fab = opts.insideOut ? null : opts.fabric || null;
  let FL = null, faceW = legW, cellLen = 0, panel0 = 0, panelK = 1;
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  if (fab) {
    // the level whose cell is nearest the size the face is drawn at (a cell seen much smaller would shimmer)
    const ratio = fab.levels[0].s / Math.max(1, faceW * k);
    FL = fab.levels[Math.max(0, Math.min(fab.levels.length - 1, Math.round(Math.log2(Math.max(1, ratio)))))];
    cellLen = faceW * (fab.aspect || 1) / cl.length;   // one cell of cloth, as a share of the sock's length
    if (fab.mode === 'once') {
      // one picture, set on the leg clear of the heel turn; on a short leg it is knitted smaller, never cut
      const legEnd = Math.max(fab.from + 0.05, sil.heelV - 0.075);
      panelK = Math.min(1, (legEnd - fab.from) / cellLen);
      panel0 = fab.from + (legEnd - fab.from - cellLen * panelK) * 0.45;
    }
  }
  const cloth = (fx, fy, out3) => {
    const S = FL.s, x = Math.max(0.5, Math.min(S - 0.5, fx * S)) - 0.5, y = Math.max(0.5, Math.min(S - 0.5, fy * S)) - 0.5;
    const x0 = Math.floor(x), y0 = Math.floor(y), ax = x - x0, ay = y - y0, x1 = Math.min(S - 1, x0 + 1), y1 = Math.min(S - 1, y0 + 1);
    const bx = fab.cx * S, by = fab.cy * S, d = FL.rgba, aw = FL.aw;
    const i00 = ((by + y0) * aw + bx + x0) * 4, i10 = ((by + y0) * aw + bx + x1) * 4, i01 = ((by + y1) * aw + bx + x0) * 4, i11 = ((by + y1) * aw + bx + x1) * 4;
    for (let c = 0; c < 3; c++) out3[c] = (d[i00 + c] * (1 - ax) + d[i10 + c] * ax) * (1 - ay) + (d[i01 + c] * (1 - ax) + d[i11 + c] * ax) * ay;
  };
  const fc = [0, 0, 0];
  const rgba = new Uint8ClampedArray(W * H * 4);
  if (opts.bg) for (let i = 0; i < W * H; i++) rgba.set(opts.bg, i * 4);
  const depth = new Float32Array(W * H).fill(-1);
  const near = sh ? new Float32Array(W * H).fill(9) : null;
  const haloA = new Float32Array(W * H), haloC = new Uint8ClampedArray(W * H * 3);
  // splat a dense (v, s) grid; later samples along the leg overwrite where the heel folds
  const nv = Math.ceil((cl.length * k) * (sh ? 3.4 : 2.2)), ns = Math.ceil(maxW * k * (sh ? 2.6 : 2));
  // where along the sock a row of wool is laid: evenly on the old tube; on a real outline as often as the wool's outer
  // edge moves (round a heel the rows fan out, and evenly spaced rows would leave gaps between the spokes)
  const vs = [];
  if (sh) {
    const NC = 160; let pcx = 0, pcz = 0, pnx = 0, pnz = 0;
    for (let j = 0; j <= NC; j++) {
      frame(j / NC, F);
      if (j) {
        const travel = Math.hypot(F.cx - pcx, F.cz - pcz) + Math.acos(Math.max(-1, Math.min(1, F.nx * pnx + F.nz * pnz))) * Math.max(F.wo, F.wi) * 1.08;
        const n = Math.max(1, Math.ceil(travel * k * 1.7));
        for (let i = 0; i < n; i++) vs.push((j - 1 + i / n) / NC);
      }
      pcx = F.cx; pcz = F.cz; pnx = F.nx; pnz = F.nz;
    }
    vs.push(1);
  } else for (let iv = 0; iv <= nv; iv++) vs.push(iv / nv);
  for (const v of vs) {
    frame(v, F);
    const cx = F.cx, cz = F.cz, nx = F.nx, nz = F.nz;
    // a slouch sock's leg lies in soft rolls: a shade, the outline already has them
    const roll = sh && wo[0] === 'slouch' && F.q > sh.cuff && F.q < sh.heel * 0.84 ? 0.9 + 0.13 * Math.cos((F.q - sh.cuff) / (sh.heel * 0.84 - sh.cuff) * Math.PI * 2 * 3.5) : 1;
    for (let is = 0; is <= ns; is++) {
      const sx = (is / ns * 2 - 1) * 1.08; // past the edge by a little: that is where the wool's fuzz ends
      const sn = Math.max(-1, Math.min(1, sx)); // -1 inner edge .. +1 outer edge
      const s = sx * (sx > 0 ? F.wo : F.wi);
      const X = cx + nx * s, Z = cz + nz * s;
      const px = Math.round(Z * k + ox), py = Math.round(X * k + oy);
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      // a soft broken edge, never a cut line
      const out = Math.abs(sx) > 0.95;
      // (the halo thins out softly: each loose fibre is laid over what lies behind it, never over the sock itself)
      const thin = out ? Math.min(1, (Math.abs(sx) - 0.95) / 0.13) : 0;
      if (out && depth[py * W + px] >= 0) continue;
      // where two rows of a real outline cross (the inside of the ankle), the row whose middle is nearer keeps the stitch
      if (sh && !out) { const qi = py * W + px, d = Math.abs(sx); if (d >= near[qi]) continue; near[qi] = d; }
      // visible face U = 0.75, +U toward the outer edge
      const u = 0.75 + 0.25 * sn;
      const tu = Math.min(tileSize - 1, Math.floor(((u % 1) + 1) % 1 * tileSize));
      const tv = Math.min(tileSize - 1, Math.floor(v * tileSize));
      const ti = (tv * tileSize + tu) * 4;
      // KNITTED WOOL: a round tube lit from the upper left with no gloss, stitches you can count, a ribbed cuff
      const edge = 1 - Math.pow(Math.abs(sn), 2.4) * 0.34 + 0.1 * sn * (nz * -0.55 + nx * -0.6);
      let hi;
      if (v < sil.cuff) hi = 0.8 + 0.22 * Math.pow(Math.abs(Math.sin(Math.PI * u * ribs)), 0.7);
      else {
        const su = u * K, sv = v * knitRows;
        const fx = su - Math.floor(su), fy = sv - Math.floor(sv);
        const leg = Math.abs(Math.abs(fx - 0.5) * 2 - (1 - fy) * 0.85);
        hi = 0.9 + 0.12 * (1 - Math.min(1, leg * 2.2)) - (fx < 0.09 || fx > 0.91 ? 0.07 : 0) + (fuzz(px + 7, py + 3) - 0.5) * 0.05;
        hi = 0.97 + (hi - 0.97) * amp;
      }
      let r = tile[ti], g = tile[ti + 1], bb = tile[ti + 2];
      // beside its cloth the painted yarn is drawn at the cloth's own depth (a chart's yarn is kept a little lighter for the heap)
      if (fab && fab.tone) { r *= fab.tone; g *= fab.tone; bb *= fab.tone; }
      if (fab && !out) {
        let fw = sstep(fab.from - 0.004, fab.from + 0.014, v) * (1 - sstep(fab.to - 0.014, fab.to + 0.004, v));
        if (fw > 0 && fab.mask) {
          const ms = fab.maskSize, mi = (Math.min(ms - 1, Math.floor(v * ms)) * ms + Math.min(ms - 1, Math.floor(u * ms))) * 4;
          fw *= 1 - sstep(0.3, 0.7, Math.max(fab.mask[mi], fab.mask[mi + 1], fab.mask[mi + 2]) / 255);
        }
        if (fw > 0) {
          // across: the cloth's left is the sock's left as it is held; along: down the leg and round into the foot
          let fx = 0.5 - 0.49 * sn, fy;
          if (fab.mode === 'once') {
            fy = (v - panel0) / (cellLen * panelK); fx = 0.5 + (fx - 0.5) / panelK;
            if (fy < 0 || fy > 1 || fx < 0 || fx > 1) fw = 0;
            else fw *= sstep(0, 0.07, fy) * (1 - sstep(0.93, 1, fy)) * (panelK < 1 ? sstep(0, 0.07, fx) * (1 - sstep(0.93, 1, fx)) : 1);
          } else {
            const t = (v - fab.from) / cellLen, n = Math.floor(t);
            fy = t - n;
            if (fab.mode === 'mirror' && (n & 1)) fy = 1 - fy;
          }
          if (fw > 0) {
            cloth(fx, fy, fc);
            // the cloth brings its own stitches and their light: only the roundness of the tube is laid over it
            const keepHi = hi, f = fw;
            r = r * (1 - f) * keepHi + fc[0] * f; g = g * (1 - f) * keepHi + fc[1] * f; bb = bb * (1 - f) * keepHi + fc[2] * f;
            hi = 1.03;
          }
        }
      }
      if (opts.insideOut) { const l = r * 0.3 + g * 0.59 + bb * 0.11; r = (l + (r - l) * 0.22) * 0.72 + 40; g = (l + (g - l) * 0.22) * 0.72 + 40; bb = (l + (bb - l) * 0.22) * 0.72 + 40; }
      // past the edge the loose fibres catch the light: a pale halo, not a dark rim
      const shade = out ? 0.9 + 0.12 * fuzz(px + 3, py + 11) : edge * hi * roll;
      const o = (py * W + px) * 4;
      if (out) {
        // the strongest fibre to reach a pixel wins (samples overlap, so adding them up would make a hard rim)
        const a = Math.pow(1 - thin, 1.3) * (0.5 + 0.5 * fuzz(px, py)), q = py * W + px;
        if (a > haloA[q]) { haloA[q] = a; haloC[q * 3] = r * shade; haloC[q * 3 + 1] = g * shade; haloC[q * 3 + 2] = bb * shade; }
        continue;
      }
      rgba[o] = r * shade; rgba[o + 1] = g * shade; rgba[o + 2] = bb * shade; rgba[o + 3] = 255;
      depth[py * W + px] = v;
      // fill the pixel to the right and below so the splat has no pinholes
      if (!out && px + 1 < W && depth[py * W + px + 1] < 0) { rgba.copyWithin(o + 4, o, o + 4); }
      if (!out && py + 1 < H && depth[(py + 1) * W + px] < 0) { rgba.copyWithin(o + W * 4, o, o + 4); }
    }
  }
  // the halo of loose fibres, laid once over whatever is behind the sock (clear, or the card's colour)
  for (let q = 0; q < W * H; q++) {
    const a = haloA[q];
    if (a <= 0 || depth[q] >= 0) continue;
    const o = q * 4, under = rgba[o + 3] / 255, keep = under * (1 - a), all = a + keep;
    rgba[o] = (haloC[q * 3] * a + rgba[o] * keep) / all; rgba[o + 1] = (haloC[q * 3 + 1] * a + rgba[o + 1] * keep) / all; rgba[o + 2] = (haloC[q * 3 + 2] * a + rgba[o + 2] * keep) / all;
    rgba[o + 3] = Math.round(255 * all);
  }
  // cuff opening: a darker lip along the first rows
  return { rgba, w: W, h: H };
}
