// Procedural canvas textures for the room (browser only). No image files: the whole
// laundry room is painted here at boot, so the bundle stays small (OPUS_PROMPT 2 MB rule).

import * as THREE from 'three';
import { rng32 } from './mathx.js';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// value noise, tileable
function makeNoise(seed, size) {
  const r = rng32(seed);
  const g = new Float32Array(size * size);
  for (let i = 0; i < g.length; i++) g[i] = r();
  const at = (x, y) => g[((y % size) + size) % size * size + ((x % size) + size) % size];
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function fbm(n, x, y, oct = 4) {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); a *= 0.5; f *= 2; }
  return s;
}

function tex(c, opts = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = opts.aniso || 4;
  if (opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]);
  return t;
}

const lerp = (a, b, t) => a + (b - a) * t;
const mixRGB = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// Warm maple planks along U.
export function woodTexture({ w = 512, h = 512, planks = 5, base = [196, 150, 104], dark = [140, 96, 62], seed = 3 } = {}) {
  const c = canvas(w, h), x = c.getContext('2d');
  const img = x.createImageData(w, h);
  const n = makeNoise(seed, 64);
  const pr = rng32(seed + 9);
  const offs = Array.from({ length: planks }, () => [pr() * 50, pr() * 0.12 - 0.06]);
  for (let py = 0; py < h; py++) {
    const plank = Math.floor((py / h) * planks);
    const inPlank = (py / h) * planks - plank;
    const [ox, tone] = offs[plank];
    for (let px = 0; px < w; px++) {
      const u = px / w * 8 + ox, v = inPlank * 2;
      const grain = Math.sin((v * 9 + fbm(n, u * 0.9, v * 2.2 + plank * 7, 4) * 6) * 3.1);
      let t = 0.5 + 0.5 * grain;
      t = Math.pow(t, 2.2) * 0.55 + fbm(n, u * 3, v * 12, 3) * 0.3;
      let col = mixRGB(base, dark, Math.min(1, Math.max(0, t)));
      col = col.map((q) => q * (1 + tone));
      // seam shadow
      const seam = Math.min(inPlank, 1 - inPlank) * h / planks;
      if (seam < 1.6) col = col.map((q) => q * 0.62);
      const o = (py * w + px) * 4;
      img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return tex(c);
}

// Quilted cotton folding mat for the play area: sage with a soft diamond stitch.
// THE FOLDING TABLE'S MAT (DESIGN-T2 3.1 adds `pattern`). She looks at this the whole game, so nothing here
// may cost a sock its readability: `tests/tabletop.test.mjs` renders the ten loudest socks on every tabletop
// and refuses one that drops the contrast. `quilt` is what the table has always had.
export const TABLETOPS = ['quilt', 'flat', 'gingham', 'linen', 'felt', 'towel'];
export function matTexture({ size = 512, base = [122, 146, 118], line = [238, 228, 204], seed = 5, pattern = 'quilt' } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const n = makeNoise(seed, 32);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = px / size, v = py / size;
      const d1 = Math.abs(((u + v) * 6) % 1 - 0.5), d2 = Math.abs(((u - v + 4) * 6) % 1 - 0.5);
      const stitch = Math.max(0, 1 - Math.min(Math.abs(d1 - 0.5), Math.abs(d2 - 0.5)) * 60);
      const dash = Math.sin((u + v) * 180) > -0.2 ? 1 : 0.2;
      const puff = 0.5 + 0.5 * Math.min(d1, d2) * 2;
      const fuzz = fbm(n, u * 64, v * 64, 2);
      let col, mark = 0;
      if (pattern === 'quilt') {
        col = base.map((q) => q * (0.86 + 0.16 * puff) * (0.94 + 0.1 * fuzz));
        mark = stitch * dash * 0.75;
      } else if (pattern === 'flat') {
        col = base.map((q) => q * (0.97 + 0.05 * fuzz));
      } else if (pattern === 'gingham') {
        const gi = Math.floor(u * 10) % 2, gj = Math.floor(v * 10) % 2;
        col = base.map((q) => q * (0.95 + 0.08 * fuzz));
        mark = (gi + gj) === 0 ? 0.3 : (gi + gj) === 1 ? 0.15 : 0;
      } else if (pattern === 'linen') {
        const weave = (Math.sin(u * size * 0.9) * Math.sin(v * size * 0.9)) * 0.5 + 0.5;
        col = base.map((q) => q * (0.9 + 0.14 * weave) * (0.95 + 0.08 * fuzz));
        mark = 0.06;
      } else if (pattern === 'felt') {
        col = base.map((q) => q * (0.9 + 0.2 * fbm(n, u * 160, v * 160, 3)));
      } else {
        // towel: soft horizontal bands, the way a folded towel reads
        const band = Math.abs(((v * 9) % 1) - 0.5);
        col = base.map((q) => q * (0.88 + 0.18 * band) * (0.95 + 0.08 * fuzz));
        mark = band < 0.08 ? 0.34 : 0;
      }
      col = mixRGB(col, line, mark);
      const o = (py * size + px) * 4;
      img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return tex(c);
}

// ⛔ THERE IS NO CONSTANT HERE ANY MORE. The first version of this file carried a MAT_MARK table saying how
// much of `line` each pattern mixes over its base, and the Node contrast fixture predicted the painted mat
// from it. The browser gate measured the REAL mat and found the prediction up to 27 units of 255 too bright,
// because the painter also SHADES the base (the quilt's puff, the towel's bands) and a mark fraction cannot
// say that. So the contrast fixture was measuring a mat that does not exist.
// The averages are MEASURED now, by `dev/gate-room.mjs`, and recorded in `tests/mat-average.json`, which
// `tests/room.test.mjs` reads. Same shape as `tests/golden-seeds.json`: a recording, re-measured by the gate,
// never a hand mirror of the painter.

// Wallpaper: cream with sage sprigs in a half drop, or one of five more the shop sells (DESIGN-T2 3.1).
export const WALLPAPERS = ['sprig', 'stripe', 'dot', 'check', 'bloom', 'plain'];
export function wallpaperTexture({ size = 512, bg = '#efe3cf', ink = '#9bb08e', ink2 = '#d9a47a', pattern = 'sprig' } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, size, size);
  // faint vertical stripes
  for (let i = 0; i < 8; i++) {
    x.fillStyle = i % 2 ? 'rgba(160,140,110,0.05)' : 'rgba(255,255,255,0.05)';
    x.fillRect((i * size) / 8, 0, size / 8, size);
  }
  // The four patterns that are not the sprig. Each one wraps: the wall repeats 3.2 by 2.4, so a seam shows.
  if (pattern !== 'sprig') {
    const step = size / 4;
    if (pattern === 'stripe') {
      // LOOKED AT at 412: eight heavy stripes a tile read as an awning across the wall. Twelve narrow ones,
      // at a third of the weight, read as ticking.
      for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? ink : ink2; x.globalAlpha = i % 2 ? 0.28 : 0.13; x.fillRect((i * size) / 12, 0, size / 30, size); }
      x.globalAlpha = 1;
    } else if (pattern === 'dot') {
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
        const cx = i * (size / 6) + (j % 2 ? size / 12 : 0), cy = j * (size / 6) + size / 12;
        x.fillStyle = (i + j) % 3 === 0 ? ink2 : ink;
        for (const dx of [-size, 0, size]) { x.beginPath(); x.arc(cx + dx, cy, size / 52, 0, Math.PI * 2); x.fill(); }
      }
    } else if (pattern === 'check') {
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        if ((i + j) % 2) continue;
        x.fillStyle = ink; x.globalAlpha = 0.3;
        x.fillRect(i * (size / 8), j * (size / 8), size / 8, size / 8);
      }
      x.globalAlpha = 1;
      x.strokeStyle = ink2; x.lineWidth = 1.5; x.globalAlpha = 0.5;
      for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * (size / 8), 0); x.lineTo(i * (size / 8), size); x.moveTo(0, i * (size / 8)); x.lineTo(size, i * (size / 8)); x.stroke(); }
      x.globalAlpha = 1;
    } else if (pattern === 'bloom') {
      // LOOKED AT at 412: four big flowers a tile on a visible grid read as wrapping paper. Six smaller ones,
      // each turned a little differently, read as a paper somebody chose.
      const st = size / 6;
      for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
        const cx = i * st + st / 2 + (j % 2 ? st / 2 : 0), cy = j * st + st / 2;
        for (const dx of [-size, 0, size]) {
          x.save(); x.translate(cx + dx, cy); x.rotate(((i * 5 + j * 3) % 7) * 0.22);
          x.fillStyle = ink2; x.globalAlpha = 0.85;
          for (let k = 0; k < 5; k++) { x.rotate((Math.PI * 2) / 5); x.beginPath(); x.ellipse(0, -st * 0.19, st * 0.085, st * 0.15, 0, 0, Math.PI * 2); x.fill(); }
          x.globalAlpha = 1;
          x.fillStyle = ink; x.beginPath(); x.arc(0, 0, st * 0.07, 0, Math.PI * 2); x.fill();
          x.restore();
        }
      }
    }
    return tex(c);
  }
  const sprig = (cx, cy, s, rot) => {
    x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s);
    x.strokeStyle = ink; x.lineWidth = 2.2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(0, 18); x.quadraticCurveTo(2, 0, -1, -18); x.stroke();
    x.fillStyle = ink;
    for (let k = -2; k <= 2; k++) {
      const yy = k * 7;
      x.beginPath(); x.ellipse(6, yy, 6, 2.8, -0.5, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.ellipse(-6, yy + 3, 6, 2.8, 0.5, 0, Math.PI * 2); x.fill();
    }
    x.fillStyle = ink2;
    x.beginPath(); x.arc(-1, -20, 3.2, 0, Math.PI * 2); x.fill();
    x.restore();
  };
  const step = size / 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
    const cx = i * step + step / 2, cy = j * step + (i % 2 ? step / 2 : 0);
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) sprig(cx + dx, cy + dy, 1.3, (i + j) % 2 ? 0.25 : -0.25);
  }
  return tex(c);
}

// THE FLOOR (DESIGN-T2 3.1). Six kinds. `plank` is what the room has always had, painted here so the default
// and the bought ones go through one path.
export const FLOORS = ['plank', 'lino', 'tile', 'carpet', 'cork', 'painted'];
export function floorTexture({ size = 512, kind = 'plank', base = '#8c6042', line = '#5e3e2a', seed = 8 } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const n = makeNoise(seed, 64);
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  const grain = (alpha) => {
    const img = x.getImageData(0, 0, size, size), d = img.data;
    for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
      const k = 1 + (n(px / 7, py / 30) - 0.5) * alpha;
      const o = (py * size + px) * 4;
      d[o] *= k; d[o + 1] *= k; d[o + 2] *= k;
    }
    x.putImageData(img, 0, 0);
  };
  if (kind === 'plank') {
    grain(0.5);
    x.strokeStyle = line; x.lineWidth = 2; x.globalAlpha = 0.55;
    for (let i = 1; i < 5; i++) { const y = (i * size) / 5; x.beginPath(); x.moveTo(0, y); x.lineTo(size, y); x.stroke(); }
    for (let i = 0; i < 5; i++) { const xx = ((i * 137) % size); const y0 = (i * size) / 5; x.beginPath(); x.moveTo(xx, y0); x.lineTo(xx, y0 + size / 5); x.stroke(); }
    x.globalAlpha = 1;
  } else if (kind === 'lino') {
    // The checkerboard squares a laundry room floor actually has. LOOKED AT at 412: at eight squares a tile
    // and full strength this took the bottom third of the room and pulled the eye off the table. Twelve
    // smaller squares at two thirds the weight sit under the furniture instead of competing with it.
    for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) {
      if ((i + j) % 2) continue;
      x.fillStyle = line; x.globalAlpha = 0.62;
      x.fillRect(i * (size / 12), j * (size / 12), size / 12, size / 12);
    }
    x.globalAlpha = 1; grain(0.16);
  } else if (kind === 'tile') {
    const t = size / 6;
    x.fillStyle = line;
    for (let i = 0; i <= 6; i++) { x.fillRect(i * t - 2, 0, 4, size); x.fillRect(0, i * t - 2, size, 4); }
    grain(0.14);
  } else if (kind === 'carpet') {
    grain(1.1);
    x.globalAlpha = 0.12; x.strokeStyle = line; x.lineWidth = 1;
    for (let i = 0; i < size; i += 3) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 6, size); x.stroke(); }
    x.globalAlpha = 1;
  } else if (kind === 'cork') {
    // LOOKED AT at 412: once it was lightened to clear the table's rail it read as plain sand. Cork is
    // TILES, so the tile lines come back, and the flecks are denser and in two tones.
    grain(0.34);
    for (let i = 0; i < 640; i++) {
      const cx = (n(i, 1) * size), cy = (n(i, 2) * size), r = 1.4 + n(i, 3) * 4.2;
      x.fillStyle = line; x.globalAlpha = 0.14 + n(i, 5) * 0.26;
      x.beginPath(); x.ellipse(cx, cy, r, r * 0.62, n(i, 4) * 3, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 0.5; x.strokeStyle = line; x.lineWidth = 2.5;
    for (let i = 0; i <= 3; i++) { const t = (i * size) / 3; x.beginPath(); x.moveTo(t, 0); x.lineTo(t, size); x.moveTo(0, t); x.lineTo(size, t); x.stroke(); }
    x.globalAlpha = 1;
  } else if (kind === 'painted') {
    grain(0.22);
    x.strokeStyle = line; x.lineWidth = 3; x.globalAlpha = 0.4;
    for (let i = 1; i < 4; i++) { const y = (i * size) / 4; x.beginPath(); x.moveTo(0, y); x.lineTo(size, y); x.stroke(); }
    x.globalAlpha = 0.16; x.fillStyle = '#ffffff';
    for (let i = 0; i < 40; i++) { const cx = n(i, 7) * size, cy = n(i, 8) * size; x.fillRect(cx, cy, 6 + n(i, 9) * 20, 2); }
    x.globalAlpha = 1;
  }
  return tex(c);
}

// THE CURTAINS beside the window (DESIGN-T2 3.1). Six kinds over two colours.
export const CURTAINS = ['stripe', 'gingham', 'floral', 'plain', 'lace', 'ticking'];
export function curtainTexture({ size = 256, a = '#d9a47a', b = '#f2dcc2', kind = 'stripe' } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  x.fillStyle = b; x.fillRect(0, 0, size, size);
  if (kind === 'stripe') {
    x.fillStyle = a;
    for (let i = 0; i < 8; i += 2) x.fillRect((i * size) / 8, 0, size / 8, size);
  } else if (kind === 'gingham') {
    x.globalAlpha = 0.55; x.fillStyle = a;
    for (let i = 0; i < 8; i += 2) { x.fillRect((i * size) / 8, 0, size / 8, size); x.fillRect(0, (i * size) / 8, size, size / 8); }
    x.globalAlpha = 1;
  } else if (kind === 'floral') {
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const cx = i * (size / 5) + (j % 2 ? size / 10 : 0), cy = j * (size / 5) + size / 10;
      x.save(); x.translate(cx, cy); x.fillStyle = a;
      for (let k = 0; k < 5; k++) { x.rotate((Math.PI * 2) / 5); x.beginPath(); x.ellipse(0, -size / 42, size / 90, size / 48, 0, 0, Math.PI * 2); x.fill(); }
      x.restore();
    }
  } else if (kind === 'lace') {
    // LOOKED AT at 412: ten faint rings a tile vanished completely at window size and the panels read as
    // plain off white strips. Fewer, bigger, darker rings with a hole in each one read as lace.
    x.strokeStyle = a; x.lineWidth = 3.2; x.globalAlpha = 0.9;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
      const cx = i * (size / 5) + size / 10, cy = j * (size / 5) + size / 10;
      x.beginPath(); x.arc(cx, cy, size / 13, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.arc(cx, cy, size / 34, 0, Math.PI * 2); x.stroke();
    }
    x.globalAlpha = 0.5; x.lineWidth = 2;
    for (let i = 0; i <= 5; i++) { const t = (i * size) / 5; x.beginPath(); x.moveTo(t, 0); x.lineTo(t, size); x.moveTo(0, t); x.lineTo(size, t); x.stroke(); }
    x.globalAlpha = 1;
  } else if (kind === 'ticking') {
    x.strokeStyle = a; x.lineWidth = 2;
    for (let i = 0; i < 16; i++) { const xx = (i * size) / 16; x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, size); x.stroke(); }
  }
  // the fold shading every curtain gets, so a flat colour still reads as cloth
  const g = x.createLinearGradient(0, 0, size, 0);
  for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, i % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.10)');
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  return tex(c);
}

// ---------- THE PARAMETRIC RUG (DESIGN-T2 3.2) ----------
// Four shapes and eight patterns over three colours, plus `wear`, the pale path worn through the middle
// where feet go. The MESH follows `shape` (src/room.js reads RUG_SHAPE).
//
// ⛔ `braid` is the drawing the room has always had, character for character, with the same `mixHex(a, b,
// 0.38)` soft band and the same ring steps. The six rugs that shipped before this line are `oval` + `braid`
// over their own two colours, so they paint exactly what they painted: that is the "must look as they did"
// in 3.2, and `dev/gate-room.mjs` shoots the default room to show it.
export const RUG_SHAPES = ['round', 'oval', 'rect', 'runner'];
export const RUG_PATTERNS = ['plain', 'border', 'stripe', 'checker', 'braid', 'medallion', 'plaid', 'scatter'];
// how the mesh is scaled for each shape, and whether it is a disc or a rectangle
export const RUG_SHAPE = {
  round: { disc: true, scale: [1, 1] },
  oval: { disc: true, scale: [1.25, 0.8] },
  // LOOKED AT, 23 Sep: 1.3 x 0.95 and 1.42 x 0.4 both ran off both sides of a 412 and a 360 phone (1.9 was the
  // first runner). These keep the same floor either side as the oval the old rugs have always been, and the
  // room gate projects every shape's real mesh at both widths so it cannot creep back out.
  rect: { disc: false, scale: [1.08, 0.78] },
  runner: { disc: false, scale: [1.16, 0.34] },
};

const hexRGB = (h) => { const n = parseInt(String(h).replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mixHex2 = (a, b, k) => rgbHex(mixRGB(hexRGB(a), hexRGB(b), k));

export function rugTexture({ size = 256, shape = 'oval', pattern = 'braid', colors = ['#b8876a', '#efe0c8'], wear = 0.2, seed = 4 } = {}) {
  const a = colors[0] || '#b8876a', b = colors[1] || '#efe0c8', c3 = colors[2] || mixHex2(a, b, 0.6);
  const c = canvas(size, size), x = c.getContext('2d');
  const n = makeNoise(seed, 32);
  const half = size / 2;
  x.fillStyle = a; x.fillRect(0, 0, size, size);
  if (pattern === 'braid') {
    // unchanged from the room's original rug: full contrast rings read as a target under the table
    const soft = mixHex2(a, b, 0.38);
    for (let r = half, i = 0; r > 0; r -= size / 21.3, i++) {
      x.fillStyle = i % 2 ? soft : a;
      x.beginPath(); x.arc(half, half, r, 0, Math.PI * 2); x.fill();
    }
    x.strokeStyle = 'rgba(0,0,0,0.06)';
    for (let r = half; r > 0; r -= size / 77.6) { x.beginPath(); x.arc(half, half, r, 0, Math.PI * 2); x.stroke(); }
  } else if (pattern === 'plain') {
    // nothing but the wool and its wear
  } else if (pattern === 'border') {
    const inset = size * 0.12;
    x.strokeStyle = b; x.lineWidth = size * 0.055;
    x.strokeRect(inset, inset, size - inset * 2, size - inset * 2);
    x.strokeStyle = c3; x.lineWidth = size * 0.016;
    x.strokeRect(inset * 1.6, inset * 1.6, size - inset * 3.2, size - inset * 3.2);
  } else if (pattern === 'stripe') {
    for (let i = 0; i < 9; i++) {
      x.fillStyle = i % 3 === 0 ? b : i % 3 === 1 ? c3 : a;
      x.fillRect(0, (i * size) / 9, size, size / 9);
    }
  } else if (pattern === 'checker') {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      if ((i + j) % 2) continue;
      x.fillStyle = b;
      x.fillRect(i * (size / 8), j * (size / 8), size / 8, size / 8);
    }
  } else if (pattern === 'medallion') {
    x.fillStyle = b; x.beginPath(); x.arc(half, half, half * 0.72, 0, Math.PI * 2); x.fill();
    x.fillStyle = a; x.beginPath(); x.arc(half, half, half * 0.56, 0, Math.PI * 2); x.fill();
    // the points of the medallion
    x.fillStyle = c3;
    for (let k = 0; k < 12; k++) {
      x.save(); x.translate(half, half); x.rotate((Math.PI * 2 * k) / 12);
      x.beginPath(); x.ellipse(0, -half * 0.42, half * 0.07, half * 0.17, 0, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    x.fillStyle = b; x.beginPath(); x.arc(half, half, half * 0.16, 0, Math.PI * 2); x.fill();
    x.strokeStyle = c3; x.lineWidth = size * 0.02;
    x.strokeRect(size * 0.06, size * 0.06, size * 0.88, size * 0.88);
  } else if (pattern === 'plaid') {
    x.globalAlpha = 0.5;
    for (let i = 0; i < 6; i++) {
      x.fillStyle = i % 2 ? b : c3;
      x.fillRect(0, (i * size) / 6, size, size / 11);
      x.fillRect((i * size) / 6, 0, size / 11, size);
    }
    x.globalAlpha = 1;
  } else if (pattern === 'scatter') {
    for (let i = 0; i < 90; i++) {
      const cx = n(i, 11) * size, cy = n(i, 12) * size, r = size * (0.012 + n(i, 13) * 0.026);
      x.fillStyle = n(i, 14) > 0.5 ? b : c3;
      x.globalAlpha = 0.5 + n(i, 15) * 0.5;
      x.beginPath(); x.ellipse(cx, cy, r, r * (0.6 + n(i, 16) * 0.6), n(i, 17) * 3, 0, Math.PI * 2); x.fill();
    }
    x.globalAlpha = 1;
  }
  // WEAR: the pale path through the middle that a rug under a table actually has. `braid` keeps its own
  // look, so it is left alone.
  if (wear > 0 && pattern !== 'braid') {
    const img = x.getImageData(0, 0, size, size), d = img.data;
    const pale = hexRGB(b);
    for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
      const dx = (px - half) / half, dy = (py - half) / half;
      const r = Math.hypot(dx, dy);
      const k = Math.max(0, 1 - r * 1.25) * wear * (0.6 + 0.6 * fbm(n, px / 24, py / 24, 2));
      if (k <= 0) continue;
      const o = (py * size + px) * 4;
      d[o] += (pale[0] - d[o]) * k * 0.55;
      d[o + 1] += (pale[1] - d[o + 1]) * k * 0.55;
      d[o + 2] += (pale[2] - d[o + 2]) * k * 0.55;
    }
    x.putImageData(img, 0, 0);
  }
  return tex(c);
}

// Wicker weave, color + normal.
export function wickerTextures({ w = 512, h = 256 } = {}) {
  const c = canvas(w, h), x = c.getContext('2d');
  const nc = canvas(w, h), nx = nc.getContext('2d');
  const img = x.createImageData(w, h), nimg = nx.createImageData(w, h);
  const n = makeNoise(11, 64);
  const cols = 24, rows = 10;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const u = (px / w) * cols, v = (py / h) * rows;
      const cu = Math.floor(u), rv = Math.floor(v);
      const fu = u - cu, fv = v - rv;
      const over = (cu + rv) % 2 === 0; // horizontal strand over the stake
      // horizontal strand profile
      const hs = Math.sin(fv * Math.PI);
      // vertical stake visible where the strand goes under
      const vs = Math.sin(fu * Math.PI);
      let height, nxv = 0, nyv = 0, tone;
      if (over || Math.abs(fu - 0.5) > 0.18) {
        height = hs * (over ? 1 : 0.75);
        nyv = Math.cos(fv * Math.PI) * 0.8;
        nxv = over ? 0 : (fu < 0.5 ? -0.3 : 0.3);
        tone = 0.72 + 0.28 * hs;
      } else {
        height = vs * 0.9;
        nxv = Math.cos(fu * Math.PI) * 0.8;
        tone = 0.6 + 0.3 * vs;
      }
      const g = fbm(n, u * 2, v * 8, 3);
      const base = [206, 164, 108];
      const col = base.map((q) => q * tone * (0.85 + 0.25 * g));
      const o = (py * w + px) * 4;
      img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = 255;
      const l = Math.hypot(nxv, nyv, 1);
      nimg.data[o] = ((nxv / l) * 0.5 + 0.5) * 255;
      nimg.data[o + 1] = ((-nyv / l) * 0.5 + 0.5) * 255;
      nimg.data[o + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      nimg.data[o + 3] = 255;
      void height;
    }
  }
  x.putImageData(img, 0, 0);
  nx.putImageData(nimg, 0, 0);
  return { map: tex(c), normal: tex(nc, { linear: true }) };
}

// Knit stitches: rows of little V's, as a tangent-space normal map. Tiled along the sock.
export function knitNormalTexture({ size = 128, cols = 4, rows = 4 } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = (px / size) * cols, v = (py / size) * rows;
      const fu = u - Math.floor(u), fv = v - Math.floor(v);
      // each column holds a V: two leaning loops
      const side = fu < 0.5 ? -1 : 1;
      const lu = fu < 0.5 ? fu * 2 : (1 - fu) * 2; // 0 at column edge, 1 at the middle
      const along = fv + side * 0 + lu * 0.35;
      const loop = Math.sin(((along % 1) + 1) % 1 * Math.PI);
      const across = Math.sin(lu * Math.PI);
      const nxv = -side * Math.cos(lu * Math.PI) * 0.55 * loop;
      const nyv = Math.cos((((along % 1) + 1) % 1) * Math.PI) * 0.45 * across;
      const l = Math.hypot(nxv, nyv, 1);
      const o = (py * size + px) * 4;
      img.data[o] = ((nxv / l) * 0.5 + 0.5) * 255;
      img.data[o + 1] = ((nyv / l) * 0.5 + 0.5) * 255;
      img.data[o + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      img.data[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return tex(c, { linear: true, aniso: 2 });
}

// Painted enamel for the dryer.
export function enamelTexture({ size = 256, base = [233, 226, 212] } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const n = makeNoise(21, 32);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const g = fbm(n, px / 16, py / 16, 3);
    const o = (py * size + px) * 4;
    img.data[o] = base[0] * (0.97 + g * 0.05); img.data[o + 1] = base[1] * (0.97 + g * 0.05); img.data[o + 2] = base[2] * (0.97 + g * 0.05); img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return tex(c);
}

// THE DRYER'S BODY AND ITS PLATES (DESIGN-T2 6.1). A finish either paints the machine a flat colour or names one of
// these. The body texture is painted in the finish's own colour, so the material's colour stays white under it.
export function dryerBodyTexture(kind, hex) {
  const base = hexRGB(hex);
  if (kind === 'woodgrain') {
    // a 1978 wood panel: long boards across the machine, the grain darker than the board
    return woodTexture({ w: 512, h: 512, planks: 4, base: base.map((q) => Math.min(255, q * 1.18)), dark: base.map((q) => q * 0.62), seed: 19 });
  }
  // galvanised: the spangle, big crystals of zinc each catching the light a little differently
  const size = 256, c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const r = rng32(31);
  // many small crystals, gently different: the first cut (70 big ones, 0.9 to 1.1) read as crazy paving (6.1 shots)
  const pts = Array.from({ length: 300 }, () => [r() * size, r() * size, 0.95 + r() * 0.1]);
  const n = makeNoise(33, 32);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    let best = Infinity, second = Infinity, k = 1;
    for (const [qx, qy, t] of pts) {
      let dx = Math.abs(px - qx), dy = Math.abs(py - qy);
      dx = Math.min(dx, size - dx); dy = Math.min(dy, size - dy);
      const d = dx * dx + dy * dy;
      if (d < best) { second = best; best = d; k = t; } else if (d < second) second = d;
    }
    const edge = Math.sqrt(second) - Math.sqrt(best) < 0.8 ? 0.95 : 1;
    const g = k * edge * (0.97 + fbm(n, px / 12, py / 12, 2) * 0.06);
    const o = (py * size + px) * 4;
    img.data[o] = Math.min(255, base[0] * g); img.data[o + 1] = Math.min(255, base[1] * g); img.data[o + 2] = Math.min(255, base[2] * g); img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  // the front plate's UVs run in metres, so one tile spans the whole machine: three across keeps a crystal about
  // a finger wide, which is the size real spangle is (one tile read as flagstones in the 6.1 shots)
  return tex(c, { repeat: [3, 3] });
}

// THE HOTEL LAUNDRY CART'S BIN (DESIGN-T2 6.2): heavy cream canvas, a woven grain and a wine band at the top
export function cartCanvasTexture({ size = 256, base = '#e8dfcb', band = '#6e2a33' } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  const r = rng32(41);
  for (let i = 0; i < 2600; i++) {
    const px = r() * size, py = r() * size, h = r() < 0.5;
    x.fillStyle = r() < 0.5 ? 'rgba(90,70,40,0.07)' : 'rgba(255,255,255,0.08)';
    x.fillRect(px, py, h ? 5 : 1, h ? 1 : 5);
  }
  if (band) {
    x.fillStyle = band; x.fillRect(0, size * 0.1, size, size * 0.14);
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(0, size * 0.24, size, 3);
  }
  return tex(c);
}

// A ROLLED SOCK in the hotel cart's load (DESIGN-T2 6.2): seen from above it is a short roll, so its bands run
// round it and one end is a ribbed cuff. The first load was plain pastel capsules on a white towel, which read as
// a plate of sweets.
export function rolledSockTexture(body, stripe) {
  const c = canvas(64, 64), x = c.getContext('2d');
  x.fillStyle = body; x.fillRect(0, 0, 64, 64);
  x.fillStyle = stripe;
  for (const y of [22, 34, 46]) x.fillRect(0, y, 64, 5);
  // the cuff: the top eighth, a shade of the stripe, ribbed
  x.fillRect(0, 0, 64, 9);
  x.fillStyle = 'rgba(0,0,0,0.16)';
  for (let i = 0; i < 64; i += 4) x.fillRect(i, 0, 1, 9);
  return tex(c);
}

// THE CART'S LOAD ON ONE SHEET: the rolled socks' patterns (rolledSockTexture), three by three on one canvas, so the
// whole load is ONE mesh and one draw call (sixteen rolls in nine materials were sixteen calls, and the hotel cart took
// a Mountain spill to 156 against its 120: dev/perf.mjs). Cell k is column k % 3, row floor(k / 3) from the top.
export function rolledSockSheet(pairs) {
  const c = canvas(192, 192), x = c.getContext('2d');
  pairs.slice(0, 9).forEach(([body, stripe], k) => {
    const ox = (k % 3) * 64, oy = Math.floor(k / 3) * 64;
    x.fillStyle = body; x.fillRect(ox, oy, 64, 64);
    x.fillStyle = stripe;
    for (const y of [22, 34, 46]) x.fillRect(ox, oy + y, 64, 5);
    x.fillRect(ox, oy, 64, 9);
    x.fillStyle = 'rgba(0,0,0,0.16)';
    for (let i = 0; i < 64; i += 4) x.fillRect(ox + i, oy, 1, 9);
  });
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// ---------- THE PHASE 8 BASKETS (DESIGN-T2): the surfaces of the eight new baskets ----------
// A basket is a lathe, so u runs round it and v from its floor (0) to its rim (1): canvas y 0 is the RIM.

// white enamel: a coloured band just under the rolled rim, a few specks, one chip
export function tubEnamelTexture(body = '#f4f1ea', band = '#2d4a7a') {
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = body; x.fillRect(0, 0, 256, 256);
  const r = rng32(311);
  for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(70,70,80,0.18)'; x.fillRect(r() * 256, r() * 256, 1.5, 1.5); }
  // the band sits clear of the rolled rim (under it, it was hidden); u 0 is the front of a lathe
  x.fillStyle = band; x.fillRect(0, 30, 256, 8);
  // the chip nobody remembers making, at the front left: dark iron showing through a halo of broken glaze
  x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.ellipse(236, 58, 7, 5, 0.4, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#2b2b30'; x.beginPath(); x.ellipse(236, 58, 4.5, 3, 0.4, 0, Math.PI * 2); x.fill();
  return tex(c);
}

// cotton rope coiled and stitched: rows of twisted strands, a groove between rows, a few rows in the stripe colour
export function ropeTexture(base = '#e9dcc0', stripe = '#c8553d') {
  const c = canvas(256, 256), x = c.getContext('2d');
  const rows = 14, rh = 256 / rows;
  for (let j = 0; j < rows; j++) {
    const y = j * rh, col = j === 4 || j === 5 ? stripe : base;
    x.fillStyle = col; x.fillRect(0, y, 256, rh);
    // the twist: short diagonal strands, light then shadow
    for (let i = -rh; i < 256 + rh; i += 6) {
      x.strokeStyle = 'rgba(255,255,255,0.28)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(i, y + rh - 2); x.lineTo(i + rh * 0.8, y + 2); x.stroke();
      x.strokeStyle = 'rgba(60,40,20,0.22)'; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(i + 3, y + rh - 2); x.lineTo(i + 3 + rh * 0.8, y + 2); x.stroke();
    }
    // the groove where two coils meet, and the stitch that holds them
    x.fillStyle = 'rgba(60,40,20,0.38)'; x.fillRect(0, y, 256, 1.6);
    for (let i = (j % 2) * 16; i < 256; i += 32) { x.fillStyle = 'rgba(90,60,30,0.45)'; x.fillRect(i, y - 2, 2, 5); }
  }
  return tex(c, { repeat: [3, 1] });
}

// the coiled floor seen from above: rings of the same rope
export function ropeFloorTexture(base = '#e9dcc0') {
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let rr = 6; rr < 128; rr += 9) {
    x.strokeStyle = 'rgba(60,40,20,0.3)'; x.lineWidth = 1.5; x.beginPath(); x.arc(128, 128, rr, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.25)'; x.lineWidth = 2; x.beginPath(); x.arc(128, 128, rr + 3, 0, Math.PI * 2); x.stroke();
  }
  return tex(c);
}

// tan leather: grain, a dark band at the rim with a stitched line under it, two straps down the side
export function leatherTexture(color = '#b07a45', trim = '#6b4226') {
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 256, 256);
  const r = rng32(59);
  for (let i = 0; i < 1400; i++) { x.fillStyle = r() < 0.5 ? 'rgba(60,35,15,0.10)' : 'rgba(255,230,200,0.08)'; x.fillRect(r() * 256, r() * 256, 2, 1); }
  x.fillStyle = trim; x.fillRect(0, 0, 256, 16);
  x.fillStyle = 'rgba(245,230,205,0.85)';
  for (let i = 2; i < 256; i += 8) x.fillRect(i, 22, 4, 1.5);
  // the straps either side of the front (a lathe's u 0 faces her); they were round the sides, out of sight
  for (const u of [22, 220]) { x.fillStyle = trim; x.fillRect(u, 0, 14, 256); x.fillStyle = 'rgba(245,230,205,0.7)'; for (let y = 20; y < 256; y += 8) { x.fillRect(u + 2, y, 1.5, 4); x.fillRect(u + 10.5, y, 1.5, 4); } }
  return tex(c);
}

// the suitcase lid's satin lining, tufted: diamond quilting with a button at each crossing, a piped edge
export function tuftedLiningTexture(color = '#e9b7c0', piping = '#6b4226') {
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 256, 256);
  for (let i = -256; i < 512; i += 42) {
    x.strokeStyle = 'rgba(120,50,70,0.28)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.stroke();
    x.beginPath(); x.moveTo(i + 256, 0); x.lineTo(i, 256); x.stroke();
  }
  for (let i = -256; i < 512; i += 42) for (let j = 0; j < 256; j += 42) {
    const bx = i + j, by = j;
    if (bx < 0 || bx > 256) continue;
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.arc(bx - 1, by - 1, 4, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(120,50,70,0.55)'; x.beginPath(); x.arc(bx, by, 3, 0, Math.PI * 2); x.fill();
  }
  // the piped edge round the lid
  x.strokeStyle = piping; x.lineWidth = 10; x.beginPath(); x.arc(128, 128, 123, 0, Math.PI * 2); x.stroke();
  return tex(c);
}

// kraft paper: fibres, four fold creases down the sides, soft crinkles
export function paperBagTexture(color = '#b88a5a') {
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 256, 256);
  const r = rng32(83);
  for (let i = 0; i < 700; i++) { x.fillStyle = r() < 0.5 ? 'rgba(80,50,20,0.10)' : 'rgba(255,240,215,0.10)'; x.fillRect(r() * 256, r() * 256, 3 + r() * 5, 1); }
  // a fold down each soft corner of the bag (render.js bulges it at u 1/8, 3/8, 5/8, 7/8)
  for (const u of [32, 96, 160, 224]) { x.fillStyle = 'rgba(70,45,20,0.4)'; x.fillRect(u - 1, 0, 3, 256); x.fillStyle = 'rgba(255,240,215,0.35)'; x.fillRect(u + 2, 0, 4, 256); }
  for (let i = 0; i < 26; i++) { x.strokeStyle = 'rgba(70,45,20,0.14)'; x.lineWidth = 1; x.beginPath(); const px = r() * 256, py = 40 + r() * 200; x.moveTo(px, py); x.lineTo(px + 10 + r() * 20, py + (r() - 0.5) * 8); x.stroke(); }
  return tex(c);
}

// wool felt: a soft even fuzz, nothing sharp
export function feltTexture(color = '#8e9aa3') {
  const c = canvas(128, 128), x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 128, 128);
  const r = rng32(97);
  // fibres, not specks: short soft strokes every which way, light and dark (the first cut read as grey plastic)
  for (let i = 0; i < 1800; i++) {
    const px = r() * 128, py = r() * 128, a = r() * Math.PI, l = 2 + r() * 4;
    x.strokeStyle = r() < 0.5 ? 'rgba(0,0,0,0.13)' : 'rgba(255,255,255,0.15)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  return tex(c, { repeat: [4, 2] });
}

// a checked napkin: white with crossing bands of the colour, darker where they cross
export function ginghamTexture(color = '#c84a4a') {
  const c = canvas(128, 128), x = c.getContext('2d');
  x.fillStyle = '#f6f1ea'; x.fillRect(0, 0, 128, 128);
  x.globalAlpha = 0.55; x.fillStyle = color;
  for (let i = 0; i < 128; i += 16) { x.fillRect(i, 0, 8, 128); x.fillRect(0, i, 128, 8); }
  x.globalAlpha = 1;
  return tex(c, { repeat: [3, 1] });
}

// an umbrella's canopy, seen from inside: eight panels in two colours, a darker seam at each rib
export function umbrellaTexture(c1 = '#2f6f8f', c2 = '#f2c14e') {
  const c = canvas(256, 128), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? c2 : c1; x.fillRect(i * 32, 0, 32, 128); x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(i * 32, 0, 1.5, 128); }
  const g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  return tex(c);
}

// the canopy's middle, seen from above: the same eight panels meeting at the point
export function umbrellaFloorTexture(c1 = '#2f6f8f', c2 = '#f2c14e') {
  const c = canvas(256, 256), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    x.fillStyle = i % 2 ? c1 : c2;   // in phase with the canopy's panels (the lathe starts its u a quarter turn round)
    x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 182, (i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2); x.closePath(); x.fill();
  }
  x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(0, 0, 256, 256);
  return tex(c);
}

// THE ODD BIN'S NOTE (DESIGN-T2 phase 8): a torn slip of lined paper with the line written on it in pencil
export function noteTexture(text) {
  const c = canvas(256, 190), x = c.getContext('2d');
  x.fillStyle = '#fbf6ea'; x.beginPath(); x.moveTo(0, 6);
  for (let i = 0; i <= 16; i++) x.lineTo(i * 16, i % 2 ? 0 : 7);   // the torn top edge
  x.lineTo(256, 190); x.lineTo(0, 190); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(120,150,190,0.35)'; x.lineWidth = 2;
  for (let y = 46; y < 190; y += 34) { x.beginPath(); x.moveTo(8, y); x.lineTo(248, y); x.stroke(); }
  x.fillStyle = '#4a4540'; x.font = 'italic 27px "Tumble Label", sans-serif';
  const words = String(text).split(' '), lines = [];
  let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > 226 && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  lines.slice(0, 4).forEach((l, i) => x.fillText(l, 14, 40 + i * 34));
  return tex(c);
}

// THE APARTMENT LAUNDRY CHUTE'S DUCT (DESIGN-T2 6.2): brushed galvanised sheet, a lapped joint with a row of rivets
// every quarter of its length, a standing seam up the middle. Only its foot is on screen, so the joint and the
// rivets are what say "sheet metal" (the first duct was one flat grey, which read as a board pasted on the picture).
export function chuteSheetTexture({ size = 256 } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  x.fillStyle = '#b9bfc3'; x.fillRect(0, 0, size, size);
  const r = rng32(77);
  for (let i = 0; i < 900; i++) {
    x.fillStyle = r() < 0.5 ? 'rgba(60,70,80,0.05)' : 'rgba(255,255,255,0.07)';
    x.fillRect(0, r() * size, size, 1);   // brushed along the length
  }
  x.fillStyle = 'rgba(40,48,56,0.28)'; x.fillRect(size * 0.5 - 2, 0, 3, size);
  x.fillStyle = 'rgba(255,255,255,0.28)'; x.fillRect(size * 0.5 + 1, 0, 2, size);
  for (let j = 0; j < 4; j++) {
    const y = Math.round((j + 0.5) * (size / 4));
    x.fillStyle = 'rgba(40,48,56,0.35)'; x.fillRect(0, y, size, 3);
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.fillRect(0, y + 3, size, 2);
    for (let k = 0; k < 8; k++) {
      const cx = (k + 0.5) * (size / 8), cy = y + 10;
      x.fillStyle = 'rgba(40,48,56,0.45)'; x.beginPath(); x.arc(cx + 0.8, cy + 0.8, 3, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#dde2e5'; x.beginPath(); x.arc(cx, cy, 2.6, 0, Math.PI * 2); x.fill();
    }
  }
  return tex(c);
}

// the small plate a finish carries: a badge above the door, or on the control strip a speaker grille, a little
// screen, or a coin slot
export function dryerDecalTexture(decal) {
  const w = 256, h = 112, c = canvas(w, h), x = c.getContext('2d');
  const round = (x0, y0, ww, hh, rr) => { x.beginPath(); x.moveTo(x0 + rr, y0); x.arcTo(x0 + ww, y0, x0 + ww, y0 + hh, rr); x.arcTo(x0 + ww, y0 + hh, x0, y0 + hh, rr); x.arcTo(x0, y0 + hh, x0, y0, rr); x.arcTo(x0, y0, x0 + ww, y0, rr); x.closePath(); };
  x.clearRect(0, 0, w, h);
  round(4, 4, w - 8, h - 8, 22);
  x.fillStyle = decal.color; x.fill();
  x.lineWidth = 4; x.strokeStyle = 'rgba(0,0,0,0.22)'; x.stroke();
  x.fillStyle = decal.ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (decal.kind === 'badge') {
    x.font = '700 60px "Tumble Label", sans-serif';
    x.fillText(decal.text || '', w / 2, h / 2 + 3);
  } else if (decal.kind === 'grille') {
    for (let row = 0; row < 4; row++) for (let col = 0; col < 12; col++) {
      x.beginPath(); x.arc(30 + col * 18 + (row % 2) * 9, 26 + row * 20, 5, 0, Math.PI * 2); x.fill();
    }
  } else if (decal.kind === 'display') {
    x.shadowColor = decal.ink; x.shadowBlur = 14;
    x.font = '600 62px ui-monospace, "SFMono-Regular", Menlo, monospace';
    x.fillText(decal.text || '', w / 2, h / 2 + 3);
  } else if (decal.kind === 'coin') {
    x.fillStyle = decal.ink;
    round(36, 22, 22, h - 44, 10); x.fill();
    x.font = '700 50px "Tumble Label", sans-serif';
    x.fillText(decal.text || '', w / 2 + 34, h / 2 + 3);
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// A label card (the Odd Bin tag, drawer tags).
export function labelTexture(text, { w = 256, h = 96, bg = '#f3ead6', ink = '#5b4a36', font = '600 44px "Tumble Label", sans-serif', tape = null } = {}) {
  const c = canvas(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (tape) {
    // a care label: one hairline in the ink, and the woven selvedge at each end
    x.strokeStyle = ink; x.lineWidth = 1.5; x.strokeRect(5, 5, w - 10, h - 10);
    x.fillStyle = tape; x.fillRect(11, 11, 5, h - 22); x.fillRect(w - 16, 11, 5, h - 22);
    try { x.letterSpacing = '3px'; } catch (e) { /* older canvases */ }
  } else {
    x.strokeStyle = 'rgba(91,74,54,0.5)'; x.lineWidth = 3; x.setLineDash([7, 5]);
    x.strokeRect(8, 8, w - 16, h - 16);
  }
  x.fillStyle = ink; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, w / 2, h / 2 + 2);
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// Soft radial blob for fake glows and contact shadows.
export function blobTexture(size = 128, inner = 'rgba(0,0,0,0.55)') {
  const c = canvas(size, size), x = c.getContext('2d');
  const g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  // fade to the same colour at zero alpha (fading to transparent black drew a grey halo)
  g.addColorStop(1, inner.replace(/,\s*[\d.]+\s*\)\s*$/, ',0)'));
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// A tuft of lint for the Rush fog: soft, a little uneven, fading to nothing well inside the sprite's square.
export function lintTexture(size = 128) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const n = makeNoise(41, 16);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const r = Math.hypot((px + 0.5) / size - 0.5, (py + 0.5) / size - 0.5) * 2;
    const fz = fbm(n, px / 6, py / 6, 4);
    const rim = Math.max(0, Math.min(1, (1 - r) / 0.3));
    const a = rim * Math.max(0, Math.min(1, (1 - r) * 1.6 - 0.25 + (fz - 0.5) * 0.9));
    const t = 0.94 + fz * 0.08, o = (py * size + px) * 4;
    img.data[o] = 240 * t; img.data[o + 1] = 234 * t; img.data[o + 2] = 228 * t; img.data[o + 3] = a * 235;
  }
  x.putImageData(img, 0, 0);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
}

// Cardboard for the Odd Bin crate.
export function cardboardTexture({ size = 256 } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const n = makeNoise(31, 32);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const g = fbm(n, px / 12, py / 40, 3);
    const flute = 0.96 + 0.04 * Math.sin(py * 0.9);
    const o = (py * size + px) * 4;
    img.data[o] = 186 * (0.85 + g * 0.25) * flute; img.data[o + 1] = 146 * (0.85 + g * 0.25) * flute; img.data[o + 2] = 100 * (0.85 + g * 0.25) * flute; img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return tex(c);
}

// Alpha map with slots (plastic hamper), portholes (claw bin), or a wire grid.
export function slotTexture(round = false, grid = false) {
  const c = canvas(128, 128), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#000';
  if (grid) {
    x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, 128, 14); x.fillRect(0, 0, 14, 128);
  } else if (round) {
    x.beginPath(); x.arc(64, 60, 34, 0, Math.PI * 2); x.fill();
  } else {
    x.beginPath(); x.roundRect ? x.roundRect(44, 18, 40, 84, 18) : x.rect(44, 18, 40, 84); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

export function stripeTexture(a, b) {
  const c = canvas(256, 16), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 32, 0, 32, 16); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Opaque radial gradient (a lamp lit ceiling).
export function radialTexture(inner, outer, size = 256) {
  const c = canvas(size, size), x = c.getContext('2d');
  const g = x.createRadialGradient(size / 2, size * 0.58, 0, size / 2, size / 2, size * 0.62);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  x.fillStyle = g;
  x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Shot trail particles: a four point sparkle, a soft dust mote, or a tiny heart.
const _particles = {};
export function particleTexture(kind) {
  if (_particles[kind]) return _particles[kind];
  const c = canvas(64, 64), x = c.getContext('2d');
  x.fillStyle = '#fff';
  if (kind === 'hearts') {
    x.beginPath();
    x.moveTo(32, 54);
    x.bezierCurveTo(4, 36, 8, 10, 24, 12);
    x.bezierCurveTo(30, 12, 32, 18, 32, 20);
    x.bezierCurveTo(32, 18, 34, 12, 40, 12);
    x.bezierCurveTo(56, 10, 60, 36, 32, 54);
    x.fill();
  } else if (kind === 'dust') {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.8)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
  } else if (kind === 'stitch') {
    // a short run of thread: one fat dash with round ends (every other one is dark, so they read as a stitch)
    x.lineCap = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 12;
    x.beginPath(); x.moveTo(10, 32); x.lineTo(54, 32); x.stroke();
  } else if (kind === 'bubbles') {
    // a soap bubble: a thin rim, the faintest skin, one bright window of light
    x.fillStyle = 'rgba(255,255,255,0.14)'; x.beginPath(); x.arc(32, 32, 25, 0, Math.PI * 2); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(32, 32, 25, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.arc(32, 32, 17, Math.PI * 1.1, Math.PI * 1.45); x.stroke();
  } else if (kind === 'static') {
    // a spark of static: a little zigzag
    x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineJoin = 'round'; x.lineCap = 'round';
    x.beginPath(); x.moveTo(16, 8); x.lineTo(36, 26); x.lineTo(24, 32); x.lineTo(48, 56); x.stroke();
  } else if (kind === 'firefly') {
    // a firefly: a bright core in a wide soft glow
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,0.95)'); g.addColorStop(0.35, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  } else if (kind === 'petals') {
    // a petal: round at one end, a point at the other, a faint crease down the middle
    x.beginPath(); x.moveTo(32, 6); x.bezierCurveTo(54, 20, 50, 50, 32, 58); x.bezierCurveTo(14, 50, 10, 20, 32, 6); x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 2; x.beginPath(); x.moveTo(32, 14); x.lineTo(32, 50); x.stroke();
  } else if (kind === 'steam') {
    // a puff of steam: three soft overlapping blobs, never a hard edge
    for (const [cx, cy, rr] of [[26, 36, 20], [38, 30, 18], [32, 22, 14]]) {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0, 'rgba(255,255,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    }
  } else {
    x.beginPath();
    x.moveTo(32, 2); x.quadraticCurveTo(35, 29, 62, 32); x.quadraticCurveTo(35, 35, 32, 62); x.quadraticCurveTo(29, 35, 2, 32); x.quadraticCurveTo(29, 29, 32, 2);
    x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  _particles[kind] = t;
  return t;
}

// ---------------------------------------------------------------------------------------------------------
// THE CLOTH AND THE MORNING (the look of 27 Dec 2026). Everything below is new and is baked once at boot.
// ---------------------------------------------------------------------------------------------------------

// KNIT RELIEF: stocking stitch as a height field worked out once (each stitch is a V of two leaning yarn legs that
// tuck under the row above), kept as a normal in RGB and how deep in the stitch a point lies in A (1 on the crown
// of the yarn, 0 down in the gap). Bytes, not a canvas, so the alpha is never multiplied into the colour.
export function knitReliefTexture({ size = 256, cols = 4, rows = 4, depth = 1.5 } = {}) {
  const H = new Float32Array(size * size);
  const cw = size / cols, rh = size / rows;
  const ASPECT = 0.74;                       // a stitch is wider than it is tall
  const seg = (px, py, ax, ay, bx, by) => {
    const vx = bx - ax, vy = by - ay, wx = px - ax, wy = py - ay;
    const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / (vx * vx + vy * vy)));
    return [Math.hypot(wx - vx * t, wy - vy * t), t];
  };
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const fu = (px / cw) % 1, fv = (py / rh) % 1;
    let h = 0;
    // this row's V and the ones above and below it (their legs reach into this cell)
    for (let r = -1; r <= 1; r++) for (const s of [-1, 1]) for (const cx of [-1, 0, 1]) {
      const y = (fv - r) * ASPECT;
      const [d, t] = seg(fu - cx, y, 0.5 + s * 0.06, -0.22 * ASPECT, 0.5 + s * 0.43, 0.98 * ASPECT);
      const rad = 0.168 * (0.8 + 0.2 * Math.sin(t * Math.PI));
      if (d < rad) {
        const k = Math.sqrt(1 - (d / rad) * (d / rad));
        // each leg dives under the stitch above it at its top end
        h = Math.max(h, k * (0.62 + 0.38 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.9 + 0.2)));
      }
    }
    H[py * size + px] = h;
  }
  const data = new Uint8Array(size * size * 4);
  const at = (x, y) => H[((y + size) % size) * size + ((x + size) % size)];
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const dx = (at(px + 1, py) - at(px - 1, py)) * depth * (cw / 20);
    const dy = (at(px, py + 1) - at(px, py - 1)) * depth * (cw / 20);
    const l = Math.hypot(dx, dy, 1);
    const o = (py * size + px) * 4;
    data[o] = (-dx / l * 0.5 + 0.5) * 255;
    data[o + 1] = (-dy / l * 0.5 + 0.5) * 255;
    data[o + 2] = (1 / l * 0.5 + 0.5) * 255;
    data[o + 3] = Math.min(255, at(px, py) * 255);
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.colorSpace = THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

// PRESSED LINEN: the plain cloth the heap lies on. Slubby threads both ways, the soft grid of folds an ironed cloth
// keeps from the drawer, and a turned hem. Laid once over the whole play area (repeat 1, 1), so no crease repeats.
export function linenTexture({ size = 768, base = [228, 218, 198], seed = 11, folds = true, rim = 0 } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const n = makeNoise(seed, 64), n2 = makeNoise(seed + 7, 64);
  const fold = (t, at, w) => { const d = (t - at) / w; return Math.exp(-d * d); };
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const u = px / size, v = py / size;
    // threads: long streaks along U and along V, with the odd thick slub
    const weft = fbm(n, u * 5, v * 210, 2), warp = fbm(n2, u * 190, v * 6, 2);
    const cross = ((px ^ py) & 1) ? 0.012 : -0.012;
    let k = 1 + (weft - 0.5) * 0.085 + (warp - 0.5) * 0.07 + cross;
    k += (fbm(n, u * 3.1 + 9, v * 3.1, 3) - 0.5) * 0.05;                 // the cloth is not one flat tone
    // folds: a light ridge with its shadow beside it (the light comes from the right)
    if (folds) for (const [dir, at] of [[0, 0.5], [1, 0.335], [1, 0.667]]) {
      const t = dir ? v : u;
      k += 0.045 * fold(t, at - 0.004, 0.006) - 0.05 * fold(t, at + 0.005, 0.008);
    }
    // the hem: a doubled edge with a row of stitching
    const e = Math.min(u, 1 - u, v, 1 - v);
    if (rim) {
      // a cloth lining a basket: it lies in soft rumples, and it is darker where the woven wall stands over it
      k += (fbm(n2, u * 2.3 + 3, v * 4.1 + 7, 3) - 0.5) * 0.11 * rim;
      const eu = Math.min(u, 1 - u), ev = Math.min(v, 1 - v) * 1.25;
      const near = Math.min(eu, ev);
      k *= 1 - 0.30 * rim * Math.exp(-near / 0.05) - 0.08 * rim * Math.exp(-near / 0.16);
    }
    if (e < 0.03) k *= 0.955 + (e < 0.004 ? -0.03 : 0);
    if (Math.abs(e - 0.03) < 0.0016) k *= ((px + py) % 9 < 6) ? 0.86 : 1;
    const o = (py * size + px) * 4;
    img.data[o] = Math.min(255, base[0] * k); img.data[o + 1] = Math.min(255, base[1] * k); img.data[o + 2] = Math.min(255, base[2] * k); img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = tex(c, { aniso: 8 });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// LIT PLASTER: the default wall. One quiet tone, trowel marks you only see where light rakes it.
export function plasterTexture({ size = 256, base = [232, 224, 207], seed = 31 } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const n = makeNoise(seed, 32);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const k = 0.965 + fbm(n, px / 40, py / 22, 4) * 0.07;
    const o = (py * size + px) * 4;
    img.data[o] = Math.min(255, base[0] * k); img.data[o + 1] = Math.min(255, base[1] * k); img.data[o + 2] = Math.min(255, base[2] * k * 1.01); img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return tex(c);
}

// LINO: the default floor. Two pale tones in big squares with the fleck lino always has; it carries the window's light.
export function linoTexture({ size = 256, a = [150, 160, 190], b = [170, 177, 198], seed = 41 } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const n = makeNoise(seed, 64);
  const r = rng32(seed);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const half = size / 2;
    const col = ((px < half) ^ (py < half)) ? a : b;
    const seam = Math.min(px % half, py % half, half - 1 - (px % half), half - 1 - (py % half)) < 1 ? 0.9 : 1;
    const k = (0.95 + fbm(n, px / 9, py / 9, 3) * 0.1 + (r() < 0.04 ? -0.07 : 0)) * seam;
    const o = (py * size + px) * 4;
    img.data[o] = col[0] * k; img.data[o + 1] = col[1] * k; img.data[o + 2] = col[2] * k; img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  return tex(c, { aniso: 8 });
}

// WICKER, woven for real: stakes standing up, weavers passing over one and under the next, each strand round with its
// own shade, and the dark of the basket's inside in every gap. Returns colour and a matching normal map.
export function wovenWickerTextures({ w = 512, h = 256, stakes = 26, rows = 9, cane = [218, 176, 116], dark = [66, 40, 28], ao = 0, sun = 0 } = {}) {
  const sm = (e0, e1, t) => { const k = Math.min(1, Math.max(0, (t - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
  const c = canvas(w, h), x = c.getContext('2d'), cn = canvas(w, h), xn = cn.getContext('2d');
  const img = x.createImageData(w, h), nim = xn.createImageData(w, h);
  const n = makeNoise(53, 64);
  const H = new Float32Array(w * h);
  const sw = w / stakes, rh = h / rows;
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const si = Math.floor(px / sw), fu = px / sw - si;
    const ri = Math.floor(py / rh), fv = py / rh - ri;
    const over = ((si + ri) & 1) === 0;                       // this weaver passes over this stake
    // the weaver: a round strand that bows out over a stake and dips behind the next
    const bow = Math.cos((fu - 0.5) * Math.PI);
    const strand = Math.sqrt(Math.max(0, 1 - Math.pow((fv - 0.5) / 0.47, 2)));
    const hw = strand * (over ? 0.62 + 0.38 * bow : 0.5 - 0.3 * bow);
    // the stake: a narrow upright seen where the weaver goes behind it
    const stake = Math.sqrt(Math.max(0, 1 - Math.pow((fu - 0.5) / 0.2, 2))) * 0.6;
    const hh = over ? hw : Math.max(hw, stake);
    H[py * w + px] = hh;
    const isStake = !over && stake > hw;
    const grain = fbm(n, px / (isStake ? 3 : 26), py / (isStake ? 30 : 3), 2);
    const tone = 0.74 + 0.3 * grain + ((ri * 7 + si * 3) % 5) * 0.018;
    const k = Math.pow(hh, 0.7);
    const o = (py * w + px) * 4;
    // a mat lying in a basket (`ao`): darker where the woven wall stands over it. And the window's sun (`sun`): a warm
    // pool of four panes leaning across it, so the afternoon lies on the cloth and never on a sock's colours
    let lk = 1, warm = 0;
    if (ao || sun) {
      const u = px / w, v = py / h;
      if (ao) { const near = Math.min(Math.min(u, 1 - u), Math.min(v, 1 - v) * 1.25); lk *= 1 - 0.36 * ao * Math.exp(-near / 0.05) - 0.10 * ao * Math.exp(-near / 0.16); }
      if (sun) {
        const su = u - (v - 0.5) * 0.34;
        const inU = sm(0.06, 0.2, su) * (1 - sm(0.82, 0.96, su)), inV = sm(0.10, 0.22, v) * (1 - sm(0.76, 0.92, v));
        const bar = (1 - 0.55 * Math.exp(-Math.pow((su - 0.5) / 0.035, 2))) * (1 - 0.55 * Math.exp(-Math.pow((v - 0.5) / 0.03, 2)));
        warm = inU * inV * bar * sun;
        lk *= 0.80 + 0.30 * warm;
      }
    }
    for (let q = 0; q < 3; q++) img.data[o + q] = Math.min(255, lerp(dark[q], cane[q] * tone * (isStake ? 0.9 : 1), Math.min(1, k * 1.15)) * lk * (q === 2 ? 1 - 0.10 * warm : 1));
    img.data[o + 3] = 255;
  }
  const at = (px, py) => H[((py + h) % h) * w + ((px + w) % w)];
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const dx = (at(px + 1, py) - at(px - 1, py)) * 3.2, dy = (at(px, py + 1) - at(px, py - 1)) * 3.2;
    const l = Math.hypot(dx, dy, 1), o = (py * w + px) * 4;
    nim.data[o] = (-dx / l * 0.5 + 0.5) * 255; nim.data[o + 1] = (-dy / l * 0.5 + 0.5) * 255; nim.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; nim.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0); xn.putImageData(nim, 0, 0);
  return { map: tex(c, { aniso: 8 }), normal: tex(cn, { linear: true }) };
}

// THE WINDOW'S LIGHT ON THE WALL, worked out once: brightest toward the window on the right, with the long soft
// patch a low winter sun lays across plaster and the shadow of one glazing bar in it. Used as the wall's own glow,
// because the window sits a little behind the table and its beam cannot reach the wall behind the dryer.
export function wallLightTexture({ size = 256, lit = [236, 229, 214], cool = [150, 160, 196] } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const sm = (e0, e1, t) => { const k = Math.min(1, Math.max(0, (t - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const u = px / size, v = 1 - py / size;
    // the patch leans: it falls from the upper right to the lower left
    const d = (u - 0.5) * 0.82 + (v - 0.42) * 0.57;
    const across = (u - 0.5) * -0.57 + (v - 0.42) * 0.82;
    let patch = sm(-0.20, -0.13, d) * (1 - sm(0.13, 0.22, d)) * sm(-0.30, -0.18, across) * (1 - sm(0.20, 0.34, across));
    patch *= 1 - 0.75 * Math.exp(-Math.pow((d - 0.0) / 0.012, 2));          // one glazing bar
    const base = 0.30 + 0.22 * sm(0.2, 0.95, u);
    const k = Math.min(1, base + 0.5 * patch);
    const o = (py * size + px) * 4;
    for (let q = 0; q < 3; q++) img.data[o + q] = lerp(cool[q] * 0.55, lit[q], k);
    img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// THE DRUM, SEEN THROUGH ITS DOOR: amber and deep, brightest at the heart, with the ring of holes a drum has.
// the drum's punched wall: rows of small dark holes in the steel, wrapped round the cylinder
export function drumHolesTexture() {
  const c = canvas(128, 64), x = c.getContext('2d');
  x.fillStyle = '#b9b6c6'; x.fillRect(0, 0, 128, 64);
  x.fillStyle = '#4a4458';
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { x.beginPath(); x.arc(i * 16 + (r % 2 ? 12 : 4), r * 16 + 8, 3.2, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 3); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function drumGlowTexture(size = 256) {
  const c = canvas(size, size), x = c.getContext('2d');
  const g = x.createRadialGradient(size * 0.5, size * 0.56, 2, size * 0.5, size * 0.5, size * 0.5);
  g.addColorStop(0, '#ffd08a'); g.addColorStop(0.35, '#f2a23c'); g.addColorStop(0.75, '#8a4a1e'); g.addColorStop(1, '#2a1a1c');
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  x.fillStyle = 'rgba(40,22,20,0.55)';
  for (let r = 1; r <= 4; r++) { const n = r * 9; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r; x.beginPath(); x.arc(size / 2 + Math.cos(a) * r * size * 0.095, size / 2 + Math.sin(a) * r * size * 0.095, size * 0.012, 0, 7); x.fill(); } }
  // three lifters
  x.strokeStyle = 'rgba(255,214,150,0.5)'; x.lineWidth = size * 0.03; x.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; x.beginPath(); x.moveTo(size / 2 + Math.cos(a) * size * 0.12, size / 2 + Math.sin(a) * size * 0.12); x.lineTo(size / 2 + Math.cos(a) * size * 0.4, size / 2 + Math.sin(a) * size * 0.4); x.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// THE WINDOW'S LIGHT ON THE FLOOR: four soft panes leaning the way the light falls, for an additive plane.
export function floorLightTexture(size = 256) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const sm = (e0, e1, t) => { const k = Math.min(1, Math.max(0, (t - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const u = px / size, v = py / size;
    const su = u + (v - 0.5) * 0.32;                       // sheared: the beam comes from the right and behind
    const inU = sm(0.14, 0.2, su) * (1 - sm(0.8, 0.88, su)), inV = sm(0.1, 0.2, v) * (1 - sm(0.8, 0.92, v));
    const barU = 1 - 0.85 * Math.exp(-Math.pow((su - 0.5) / 0.022, 2)), barV = 1 - 0.85 * Math.exp(-Math.pow((v - 0.5) / 0.03, 2));
    const k = inU * inV * barU * barV;
    const o = (py * size + px) * 4;
    img.data[o] = 255 * k; img.data[o + 1] = 246 * k; img.data[o + 2] = 226 * k; img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- wool, wicker and wood: the three materials of the room (the look of 27 Dec, evening) ----------

// WORN BENCH WOOD: boards with a straight, fine grain along U, a few knots, pale where hands and baskets have
// rubbed it, darker in the seams. `planks` boards lie across V.
export function wornWoodTexture({ w = 512, h = 512, planks = 4, base = [176, 124, 78], dark = [104, 66, 40], pale = [214, 170, 118], seed = 71, wear = 1 } = {}) {
  const c = canvas(w, h), x = c.getContext('2d');
  const img = x.createImageData(w, h);
  const n = makeNoise(seed, 64), n2 = makeNoise(seed + 5, 64);
  const pr = rng32(seed + 3);
  const P = Array.from({ length: planks }, () => ({ ox: pr() * 40, tone: pr() * 0.16 - 0.08, kx: 0.15 + pr() * 0.7, ky: 0.25 + pr() * 0.5, kr: 0.03 + pr() * 0.03, knot: pr() < 0.4 }));
  for (let py = 0; py < h; py++) {
    const fy = (py / h) * planks, pi = Math.min(planks - 1, Math.floor(fy)), iv = fy - pi, p = P[pi];
    for (let px = 0; px < w; px++) {
      const u = px / w, uu = u * 6 + p.ox;
      // the grain: long rings pulled along the board, bending round a knot
      let ring = iv * 7 + fbm(n, uu * 0.55, iv * 1.6 + pi * 9, 3) * 3.2;
      let knotK = 0;
      if (p.knot) { const dx = (u - p.kx) * 3.2, dy = iv - p.ky, d = Math.hypot(dx, dy); knotK = Math.exp(-(d * d) / (p.kr * p.kr)); ring += knotK * 2.6 * Math.sin(d * 60); }
      const g = 0.5 + 0.5 * Math.sin(ring * 6.2832);
      const fine = fbm(n2, uu * 9, iv * 90 + pi * 13, 2);
      let t = Math.pow(g, 1.8) * 0.42 + fine * 0.30 + knotK * 0.55;
      // worn pale along the middle of a board, in soft patches
      const rub = Math.max(0, fbm(n, u * 2.2 + 30, fy * 0.9 + 4, 3) - 0.42) * 2.4 * wear;
      const o = (py * w + px) * 4;
      const seam = Math.min(iv, 1 - iv) * (h / planks);
      const sk = seam < 2.2 ? 0.50 + 0.22 * seam : 1;
      for (let q = 0; q < 3; q++) {
        let v = lerp(base[q], dark[q], Math.min(1, Math.max(0, t)));
        v = lerp(v, pale[q], Math.min(0.75, rub));
        img.data[o + q] = Math.min(255, v * (1 + p.tone) * sk);
      }
      img.data[o + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  return tex(c, { aniso: 8 });
}

// THE AFTERNOON SUN ON THE PLASTER, worked out once: the window is high on the LEFT, so its four panes fall
// across the wall leaning down to the right, warm, with the glazing bars as soft shade between them.
// Used as the wall's own glow (the real beam cannot reach the wall behind the machine).
export function sunWallTexture({ size = 512, lit = [255, 232, 190], shade = [112, 86, 96], cx = 0.29, cy = 0.33 } = {}) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const sm = (e0, e1, t) => { const k = Math.min(1, Math.max(0, (t - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const u = px / size, v = 1 - py / size;
    // the patch leans: it falls from the upper left to the lower right
    // (the wall is 4.8 m by 2.96 m: work in metres so the panes come out square)
    const mx = (cx - u) * 4.8, my = (v - cy) * 2.96;
    const d = mx * 0.86 + my * 0.5;
    const across = mx * -0.5 + my * 0.86;
    let patch = sm(-0.46, -0.40, d) * (1 - sm(0.40, 0.46, d)) * sm(-0.62, -0.54, across) * (1 - sm(0.54, 0.66, across));
    patch *= 1 - 0.75 * Math.exp(-Math.pow(d / 0.028, 2));            // the upright glazing bar
    patch *= 1 - 0.75 * Math.exp(-Math.pow((across - 0.02) / 0.032, 2));   // the cross bar
    const base = 0.34 + 0.20 * sm(0.15, 0.95, 1 - u) + 0.05 * v;
    const k = Math.min(1, base + 0.62 * patch);
    const o = (py * size + px) * 4;
    for (let q = 0; q < 3; q++) img.data[o + q] = lerp(shade[q] * 0.6, lit[q], k);
    img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// THE SAME SUN ON THE BOARDS: four warm panes sheared the way the beam falls (from the left), for an additive plane.
export function sunFloorTexture(size = 256) {
  const c = canvas(size, size), x = c.getContext('2d');
  const img = x.createImageData(size, size);
  const sm = (e0, e1, t) => { const k = Math.min(1, Math.max(0, (t - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const u = px / size, v = py / size;
    const su = u - (v - 0.5) * 0.36;
    const inU = sm(0.12, 0.2, su) * (1 - sm(0.8, 0.9, su)), inV = sm(0.08, 0.2, v) * (1 - sm(0.8, 0.94, v));
    const barU = 1 - 0.8 * Math.exp(-Math.pow((su - 0.5) / 0.024, 2)), barV = 1 - 0.8 * Math.exp(-Math.pow((v - 0.5) / 0.032, 2));
    const k = inU * inV * barU * barV;
    const o = (py * size + px) * 4;
    img.data[o] = 255 * k; img.data[o + 1] = 222 * k; img.data[o + 2] = 168 * k; img.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// A BRAIDED RIM: three canes plaited along U, round and lit, with the dark between them. Colour and normal.
export function braidTextures({ w = 256, h = 64, turns = 6, cane = [206, 160, 98], dark = [74, 44, 26] } = {}) {
  const c = canvas(w, h), x = c.getContext('2d'), cn = canvas(w, h), xn = cn.getContext('2d');
  const img = x.createImageData(w, h), nim = xn.createImageData(w, h);
  const H = new Float32Array(w * h);
  const n = makeNoise(77, 64);
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const u = px / w, v = py / h;
    // canes wrapped round the rim on a slant, each one round, the whole rim round across
    const ridge = Math.abs(Math.sin((u * turns + v * 0.85) * Math.PI));
    const best = (0.22 + 0.78 * Math.pow(ridge, 0.55)) * (0.55 + 0.45 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.5) / 0.5, 2))));
    H[py * w + px] = best;
    const o = (py * w + px) * 4, tone = 0.78 + 0.3 * fbm(n, px / 5, py / 22, 2), k = Math.pow(best, 0.75);
    for (let q = 0; q < 3; q++) img.data[o + q] = lerp(dark[q], Math.min(255, cane[q] * tone), Math.min(1, k * 1.1));
    img.data[o + 3] = 255;
  }
  const at = (px, py) => H[Math.min(h - 1, Math.max(0, py)) * w + ((px + w) % w)];
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const dx = (at(px + 1, py) - at(px - 1, py)) * 3.0, dy = (at(px, py + 1) - at(px, py - 1)) * 3.0;
    const l = Math.hypot(dx, dy, 1), o = (py * w + px) * 4;
    nim.data[o] = (-dx / l * 0.5 + 0.5) * 255; nim.data[o + 1] = (-dy / l * 0.5 + 0.5) * 255; nim.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; nim.data[o + 3] = 255;
  }
  x.putImageData(img, 0, 0); xn.putImageData(nim, 0, 0);
  return { map: tex(c, { aniso: 8 }), normal: tex(cn, { linear: true }) };
}
