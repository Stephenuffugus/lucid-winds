/* HUSH's wood: a birch wood at first frost, lit from behind (docs/DECISIONS.md, the lit wood).
 *
 * One place, drawn from where the child stands. Every trunk, row of grass and track has a spot on the ground in metres, and a
 * camera walks among them; a step moves the camera, so the trunks slide past and the animal grows in its own place.
 *
 * A view (one camera spot) is three pictures: far (the sky, the sun and the trunks beyond the animal), mid (the ground and
 * all that stands on it as far as the animal) and front (what is nearer than the animal). They are drawn a few strokes at a
 * time, only while nothing is timed (`pump`), and kept. A pose then costs two copies and one picture, so the whole pose stands
 * on the show frame and the whole grass on the hide frame (S1, S3).
 *
 * Breath, chewing, the tail and the hind leg run on the wood's own clock (`life`), which knows nothing of the trial, so none
 * of them can give a look up away. The ears and the head are the sign: only a pose moves them.
 */
import { rng } from '../math/core/core.js?v=20261229a';
import { ART, WOOD, SPECIES } from './art.js?v=20261229a';

const TAU = Math.PI * 2;
export const MIST = Object.freeze({ sun: '#FFE3B8', rose: '#F3CFC4', lilac: '#C9BEDC', far: '#A9A3C4', frost: '#B9CFC6', plum: '#6A5878' });
/* where the animal stands, in metres into the wood, and how near a run begins and ends */
const HOME_Z = 7, NEAR = 1.67, STEPS = 18;
/* the width a body fills beside the deer's: the smaller two are met from nearer */
const FIT = { deer: 1, fox: 1.3, hare: 1.62, heron: 1.62 };
/* the height of the back, in the animal's own metres: the frosted grass of a gap stands to most of it */
const BACK = { deer: 0.96, fox: 0.43, hare: 0.42 };
const GAP_GRASS = { deer: 0.80, fox: 0.86, hare: 0.86 };

const pics = {};
const pic = id => pics[id] || (pics[id] = document.getElementById('art-' + id));
export const artIds = () => [].concat(Object.keys(WOOD), SPECIES.flatMap(s => ['graze', 'up', 'half', 'ear', 'lieup', 'lie', 'chew', 'tail', 'leg'].map(p => s + '-' + p)), ['heron']).filter(id => pic(id));
/* every picture is in the page, so the page is not loaded until they are; this waits for them to be ready to draw */
export const artReady = () => Promise.all(artIds().map(id => (pic(id).decode ? pic(id).decode().catch(() => {}) : null)));

const made = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pen = c => { const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; return x; };
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) * (2 - 2 * t) / 2);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---- the wood's stock: each trunk and strip of grass at a few distances, already in its mist ---- */
const TRUNKS = Object.keys(WOOD).filter(k => /^t\d$/.test(k));
const HAZE = [[0, null, 1], [0.06, '#D8CCE0', 0.7], [0.24, '#C4B7D3', 0.42], [0.55, '#C0B1CF', 0.24], [0.8, '#DDC6CE', 0.12]];
const GRASS_HAZE = [[0, null, 1], [0.1, '#C9C6D4', 0.8], [0.34, '#D6CBD6', 0.55], [0.6, '#EFD3C8', 0.4], [0.78, '#F4DACB', 0.25]];
const stock = {};
function hazed(id, L, table) {
  const key = id + '@' + L;
  if (stock[key]) return stock[key];
  const im = pic(id), [a, colour, scale] = table[L];
  if (!colour) return (stock[key] = im);
  const c = made(im.naturalWidth * scale, im.naturalHeight * scale), x = pen(c);
  x.drawImage(im, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = colour; x.fillRect(0, 0, c.width, c.height);
  return (stock[key] = c);
}
/* a tuft: a strip of grass that thins to nothing at both ends */
function tuft(id, L) {
  const key = 'tuft' + id + L;
  if (stock[key]) return stock[key];
  const im = hazed(id, L, GRASS_HAZE), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, c = made(w, h), x = pen(c);
  /* the ends sink as well as fade, so a tuft has a round back and not a cut one */
  const N = 48;
  for (let i = 0; i < N; i++) { const u = (i + 0.5) / N * 2 - 1, k = Math.pow(Math.max(0, 1 - u * u), 0.45), hh = h * (0.3 + 0.7 * k), sx = i / N * w; x.drawImage(im, sx, 0, w / N + 1, h, sx, h - hh, w / N + 1, hh); }
  x.globalCompositeOperation = 'destination-in';
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.16, '#000'); g.addColorStop(0.84, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  return (stock[key] = c);
}
/* a clump: one piece of a strip with a round, ragged back, so grass never lies in shelves */
function clump(id, L, n, share) {
  /* cut as wide as it will be laid, so no blade is ever drawn out sideways */
  const cut = share < 0.1 ? 0.12 : share < 0.19 ? 0.24 : share < 0.36 ? 0.45 : 0.8; if (cut > 0.4) n %= 3;
  const key = 'clump' + id + L + '/' + n + '/' + cut;
  if (stock[key]) return stock[key];
  const im = hazed(id, L, GRASS_HAZE), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, r = rng(n * 977 + 5), sw = w * cut, sx = r() * (w - sw), c = made(sw, h), x = pen(c);
  const N = 40, a = r() * TAU, b = r() * TAU, lean = (r() - 0.5) * 0.5;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N * 2 - 1, k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u + lean * (1 - u * u)), 2.6)), 0.55), hh = h * clamp(k * (0.80 + 0.13 * Math.sin(u * 5 + a) + 0.12 * Math.sin(u * 11 + b)), 0.02, 1);
    x.globalAlpha = Math.min(1, k * 2.6); x.drawImage(im, sx + i / N * sw, 0, sw / N + 1, h, i / N * sw, h - hh, sw / N + 1, hh);
  }
  return (stock[key] = c);
}
function groundAt(level) {
  const key = 'ground' + level;
  if (stock[key]) return stock[key];
  const im = pic('ground'), s = Math.round(im.naturalWidth / (1 << level));
  /* twice across, so a slice can start anywhere and never meets a seam */
  const c = made(s * 2, s), x = pen(c);
  x.drawImage(im, 0, 0, s, s); x.drawImage(im, s, 0, s, s);
  return (stock[key] = c);
}
/* each strip of grass: its width and the height of its blades, in metres, and the share of the picture the blades fill */
const STRIP = { 'g-far': [8, 0.5, 0.62], 'g-mid': [5, 0.57, 0.78], 'g-mid2': [5, 0.5, 0.7], 'g-near': [3.2, 0.83, 1.0], 'g-tall': [3, 1.33, 1.37] };
const has = id => !!pic(id);

/* ---- one planting of the wood ---- */
export function plant(seed) {
  const r = rng(seed >>> 0), list = [];
  const t = (x, z, s) => list.push({ kind: 'trunk', x, z, k: Math.floor(r() * TRUNKS.length), s: s || mix(0.85, 1.12, r()) });
  /* the nearest stand at the sides and slide off as the child walks in; the lane to the animal is always clear */
  const side = r() < 0.5 ? 1 : -1;
  t(-0.80 * side, 1.75, 1.05); t(0.92 * side, 2.7, 1.12); t(-1.12 * side, 3.7); t(1.02 * side, 4.7); t(-0.86 * side, 5.6, 0.95); t(1.5 * side, 6.3);
  for (let i = 0; i < 13; i++) { const s = i % 2 ? 1 : -1; t(s * mix(1.5, 5.2, r()), mix(1.6, 6.8, r())); }
  /* the ones about the animal: two behind its tail, one far left, never behind its head, so ears are read on the light */
  t(0.98, 7.9, 0.9); t(-1.45, 8.4); t(1.75, 9.2);
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; t(s * mix(1.9, 7.5, r()), mix(7.6, 13, r())); }
  for (let i = 0; i < 26; i++) { const z = mix(13, 22, r()), x = (r() * 2 - 1) * z * 0.85; if (Math.abs(x + 1.4) > 1.1) t(x, z); }
  for (let i = 0; i < 44; i++) { const z = mix(22, 44, r()), x = (r() * 2 - 1) * z * 0.85; if (Math.abs(x + 3) > 1.2) t(x, z); }
  for (let z = 1.2; z < 6.7; z += 0.3) { const near = z < 6.7; list.push({ kind: 'verge', z: z + r() * 0.1, a: r(), b: r(), near }); }
  /* short frosted grass all over the lane, thinner in its middle */
for (let z = 1.0; z < 9.4; z += 0.05 + z * 0.012) { const q = r() * 2 - 1, k = Math.pow(Math.abs(q), 0.6); list.push({ kind: 'sward', z: z + r() * 0.06, x: (q < 0 ? -1 : 1) * k * 0.95, h: 0.05 + 0.10 * k * (0.4 + r()), w: 0 }); }
  for (const [x, z, s] of [[-1.05, 2.5, 0.8], [1.2, 3.6, 0.85], [-1.3, 5.0, 0.8], [1.25, 6.0, 0.7], [-1.6, 7.6, 0.8]]) list.push({ kind: 'fern', x: x * (r() < 0.8 ? 1 : 1.1), z, s });
  return { seed, list, a: r(), b: r() };
}

/* ---- the camera ---- */
/* sizes that hold on any screen: the animal is about a quarter of an upright screen's width at the edge of the wood and most of
   it at the nearest step; its feet always stand above the lower third, which is the step place */
export function lens(W, H) {
  const tall = H >= W;
  const f = tall ? Math.min(1.16 * W, 0.56 * H) : Math.min(0.86 * H, 0.62 * W);
  const hz = (tall ? 0.42 : 0.45) * H, far = tall ? 4.9 : 4.3;
  const nearCam = ((tall ? 0.695 : 0.775) * H - hz) * NEAR / f;
  return { W, H, tall, f, hz, cx: W / 2, far, camOf: d => mix(nearCam, 1.22, clamp((d - NEAR) / (far - NEAR), 0, 1.3)) };
}
export const reachOf = (L, steps) => L.far * Math.pow(NEAR / L.far, clamp(steps, 0, STEPS) / STEPS);

/* the ground, drawn row by row as the eye meets it */
function* ground(x, v, Q) {
  const { W, H, hz, f, cam, c, cx } = v;
  const g = x.createLinearGradient(0, hz, 0, H);
  g.addColorStop(0, '#F6D8C4'); g.addColorStop(0.08, '#E6D3CF'); g.addColorStop(0.3, '#CBD0CC'); g.addColorStop(1, '#B4C2BF');
  x.fillStyle = g; x.fillRect(0, hz, W, H - hz);
  const T = 2.4, step = 2 / Q;
  let n = 0;
  for (let y = hz + 6 / Q; y < H; y += step) {
    const d = cam * f / (y + step / 2 - hz); if (d > 26) continue;
    const s = f / d, lv = clamp(Math.floor(Math.log2(640 / (s * Q))), 0, 4), tex = groundAt(lv), S = tex.height;
    const px = S / T, u0 = ((((v.panX - cx / s) % T) + T) % T) * px, w = Math.min(W / s, T) * px, rowV = ((((c + d) % T) + T) % T) * px;
    x.globalAlpha = clamp(1.25 - d / 15, 0, 1);
    const across = Math.min(W, T * s);
    for (let q = 0; q < W; q += across) x.drawImage(tex, u0, S - 1 - Math.min(S - 2, rowV), w, 1.5, q, y, across + 0.5, step + 0.6);
    if (++n % 24 === 0) yield;
  }
  x.globalAlpha = 1;
}
function rowOf(x, v, id, L, z, h, seed, opts) {
  const d = z - v.c; if (d < 0.5) return;
  const s = v.f / d, im = hazed(id, L, GRASS_HAZE), [wm, blade, box] = STRIP[id], kh = h / blade, kx = clamp(kh * 1.5, 0.3, 1.2);
  const w = wm * kx * s, hh = box * kh * s, y = v.hz + v.cam * s;
  let q = v.cx - (((seed * 7.3 + z * 1.7) % 1) + 1) * w; while (q > 0) q -= w; while (q + w < 0) q += w;
  for (; q < v.W; q += w) x.drawImage(im, q, y - hh * 0.93, w + 0.5, hh);
}
function tuftAt(x, v, id, L, X, z, h, wide) {
  const d = z - v.c; if (d < 0.42) return;
  const s = v.f / d, [wm, blade, box] = STRIP[id], hh = box * h / blade * s, w = wide * s, X0 = v.cx + X * s;
  if (X0 + w / 2 < 0 || X0 - w / 2 > v.W) return;
  const n = Math.abs(Math.floor(X * 37 + z * 91)) % 5;
  x.drawImage(clump(id, L, n, wide / (wm * h / blade * 1.7)), X0 - w / 2, v.hz + v.cam * s - hh * 0.9, w, hh);
}
function trunkAt(x, v, t) {
  const d = t.z - v.c; if (d < 0.55) return;
  const id = TRUNKS[t.k % TRUNKS.length], [, , cx, wm, hm] = WOOD[id], s = v.f / d * t.s, X = v.cx + t.x * v.f / d;
  const w = wm * s; if (X + w < 0 || X - w > v.W) return;
  const L = d < 2.4 ? 0 : d < 4.6 ? 1 : d < 9.5 ? 2 : d < 17 ? 3 : 4, y = v.hz + v.cam * v.f / d;
  /* the crown is always above the picture */
  const h = Math.max(hm * s, y + 20);
  x.drawImage(hazed(id, L, HAZE), X - cx * s, y - h, w, h);
}
/* the low sun is behind and a little to the left, so every upright lays a long soft plum shade toward the child. All of them are
   painted on one small sheet and laid large over the frost, so no shade has an edge and two never double where they cross */
function shades(x, v, list) {
  const K = v.tall ? 9 : 8, c = made(v.W / K, (v.H - v.hz) / K), y = pen(c); y.setTransform(1 / K, 0, 0, 1 / K, 0, -v.hz / K);
  y.globalCompositeOperation = 'lighten';
  for (const { X, z, half, len, a, soft } of list) {
    const d = z - v.c, turn = v.tall ? 0.147 : 0.13; if (d < 0.5) continue;
    const N = 16;
    for (let q = 0; q < N; q++) {
      const e1 = d - len * Math.pow(q / N, 1.4), e2 = d - len * Math.pow((q + 1) / N, 1.4); if (e1 < 0.4) break;
      const s1 = v.f / e1, s2 = v.f / Math.max(0.36, e2), t = (q + 0.5) / N, wide = half * (1 + t * 0.9), k = a * Math.pow(1 - t, 0.8) * (soft ? clamp(q / 5, 0, 1) : 1);
      const y1 = v.hz + v.cam * s1, y2 = v.hz + v.cam * s2, x1 = v.cx + (X + (d - e1) * turn) * s1, x2 = v.cx + (X + (d - e2) * turn) * s2;
      y.fillStyle = 'rgba(104,86,140,' + k + ')'; y.beginPath(); y.moveTo(x1 - wide * s1, y1); y.lineTo(x1 + wide * s1, y1); y.lineTo(x2 + wide * s2, y2 + 1); y.lineTo(x2 - wide * s2, y2 + 1); y.closePath(); y.fill();
    }
  }
  x.globalCompositeOperation = 'multiply';
  /* laid down four times a hair apart: a shade softer the wider it falls */
  x.globalAlpha = 0.34; const o = K * 0.9; for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o * 0.4], [0, o * 0.6]]) x.drawImage(c, dx, v.hz + dy, v.W, v.H - v.hz);
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
}
/* a body's shade: a soft round one under it and its legs' long ones */
const bodyShade = (species, X, z, k) => species === 'heron' ? [{ X, z, half: 0.05 * k, len: 1.6, a: 0.7 }]
  : (species === 'deer' ? [-0.233, -0.083, 0.292, 0.394] : species === 'fox' ? [-0.14, -0.08, 0.13, 0.19] : [-0.12, 0.12]).map(q => ({ X: X + q * k, z: z + 0.02, half: (species === 'deer' ? 0.036 : 0.03) * k, len: 1.3, a: 0.95 }))
    .concat([{ X: X + (species === 'deer' ? 0.08 : 0.02) * k + 0.05 * k, z: z - (species === 'deer' ? 0.42 : 0.12) * k, half: (species === 'deer' ? 0.28 : 0.16) * k, len: 2.2, a: 0.62, soft: 1 }]);
const treeShades = (v, w) => w.wood.list.filter(o => o.kind === 'trunk' && o.z - v.c < 14 && o.z - v.c > 2.9).map(o => ({ X: o.x, z: o.z, half: 0.085 * o.s, len: 5.4, a: 0.56 }));
/* clumps side by side: the low grass about a pair of feet */
function lowGrass(w, h, seed) {
  const c = made(w, h), x = pen(c), r = rng(seed), N = 13; h *= 0.68;   /* the bunches stand a little before and behind each other: no straight hem */
  for (let i = 0; i < N; i++) { const u = ((i * 7) % N + 0.5) / N * 2 - 1, q = (0.42 + 0.58 * r()) * (1 - 0.45 * u * u), hh = h * q, ww = Math.min(w * 0.24, hh * 2.6) * (0.8 + 0.4 * r()); x.drawImage(clump('g-near', 0, i % 5, 0.2), clamp(w * (u * 0.44 + 0.5) - ww / 2, 0, w - ww), h - hh + h * 0.47 * i / N , ww, hh); }
  return c;
}
/* the grass that blows up between the child and the animal in a gap: many ragged bunches, some leaning, no round back */
function tallGrass(w, h, seed) {
  const c = made(w, h), x = pen(c), r = rng(seed), id = has('g-tall') ? 'g-tall' : 'g-near';
  for (let row = 0; row < 3; row++) {
    const N = 11 + row * 2;
    /* the bunches behind are lit, those before them stand in their own cool shade */
    if (row) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(228,206,176,.25)'); g.addColorStop(0.45, 'rgba(140,164,158,.5)'); g.addColorStop(1, 'rgba(112,130,146,.7)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; }
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5 + (r() - 0.5) * 0.7) / N * 2 - 1, env = 1 - 0.62 * Math.pow(Math.abs(u), 3.2), hh = h * env * (row === 0 ? 0.80 + 0.2 * r() : row === 1 ? 0.62 + 0.26 * r() : 0.34 + 0.24 * r()), ww = w * (0.2 + 0.1 * r()), lean = -0.10 + 0.3 * (r() - 0.5);
      const X = clamp((u * 0.46 + 0.5) * w, ww * 0.55 + 2, w - ww * 0.55 - 2);
      x.setTransform(1, 0, -lean, 1, X, h); x.drawImage(clump(id, 0, Math.floor(r() * 5), 0.1), -ww / 2, -hh, ww, hh);
    }
  }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, h * 0.2, 0, h); g.addColorStop(0, 'rgba(214,214,196,.12)'); g.addColorStop(0.5, 'rgba(150,178,170,.38)'); g.addColorStop(1, 'rgba(124,142,158,.5)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'destination-out'; const hem = x.createLinearGradient(0, h * 0.9, 0, h); hem.addColorStop(0, 'rgba(0,0,0,0)'); hem.addColorStop(1, '#000'); x.fillStyle = hem; x.fillRect(0, h * 0.9, w, h * 0.1);
  return c;
}
const sunAt = v => ({ x: v.cx - (v.tall ? 0.17 * v.W : 0.12 * v.W), y: v.hz - (v.tall ? 0.085 : 0.12) * v.H });
function glow(x, v, R, a, warm) {
  const p = sunAt(v), g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
  g.addColorStop(0, 'rgba(255,240,208,' + a + ')'); g.addColorStop(0.18, 'rgba(255,227,184,' + a * 0.72 + ')'); g.addColorStop(0.5, 'rgba(' + (warm ? '255,196,150' : '247,208,190') + ',' + a * 0.3 + ')'); g.addColorStop(1, 'rgba(243,207,196,0)');
  x.fillStyle = g; x.fillRect(0, 0, v.W, v.H);
}
function sky(x, v, warm) {
  const g = x.createLinearGradient(0, 0, 0, v.hz + 4);
  g.addColorStop(0, warm ? mixHex('#B9AEDA', '#D9B3CB', warm) : '#B9AEDA'); g.addColorStop(0.42, warm ? mixHex('#D3C3DC', '#F2C6BE', warm) : '#D3C3DC'); g.addColorStop(0.8, warm ? mixHex('#F1CFC8', '#FBD2AE', warm) : '#F1CFC8'); g.addColorStop(1, '#FBDDC2');
  x.fillStyle = g; x.fillRect(0, 0, v.W, v.H);
  glow(x, v, Math.max(v.W, v.H) * 0.62, 0.95, warm);
  const p = sunAt(v), R = Math.min(v.W, v.H) * 0.052, s = x.createRadialGradient(p.x, p.y, R * 0.55, p.x, p.y, R * 1.7);
  s.addColorStop(0, 'rgba(255,250,234,1)'); s.addColorStop(0.3, 'rgba(255,242,212,.85)'); s.addColorStop(1, 'rgba(255,232,190,0)');
  x.fillStyle = s; x.fillRect(p.x - R * 2, p.y - R * 2, R * 4, R * 4);
}
function mixHex(a, b, t) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return 'rgb(' + A.map((q, i) => Math.round(mix(q, B[i], t))).join(',') + ')'; }
/* light coming between the trunks: painted small and laid large, so a beam has no edge */
function rays(x, v, seed, a) {
  const K = 14, c = made(v.W / K, v.H / K), y = pen(c), p = sunAt(v), px = p.x / K, py = p.y / K, r = rng(seed >>> 0), R = Math.hypot(c.width, c.height);
  for (let i = 0; i < 9; i++) {
    const t = mix(0.12, Math.PI - 0.12, (i + r() * 0.8) / 9), w = mix(0.035, 0.09, r()), g = y.createRadialGradient(px, py, 0, px, py, R * mix(0.55, 1, r()));
    g.addColorStop(0, 'rgba(255,226,180,0)'); g.addColorStop(0.16, 'rgba(255,226,180,' + a * mix(0.4, 1, r()) + ')'); g.addColorStop(1, 'rgba(255,214,180,0)');
    y.fillStyle = g; y.beginPath(); y.moveTo(px, py); y.lineTo(px + Math.cos(t - w) * R, py + Math.sin(t - w) * R); y.lineTo(px + Math.cos(t + w) * R, py + Math.sin(t + w) * R); y.closePath(); y.fill();
  }
  x.globalCompositeOperation = 'screen'; x.drawImage(c, 0, 0, v.W, v.H); x.globalCompositeOperation = 'source-over';
}
/* spider threads between two trunks, with the frost on them */
function threads(x, v, seed, X1, X2, z, y0) {
  const d = z - v.c; if (d < 0.7) return;
  const s = v.f / d, r = rng(seed >>> 0), ax = v.cx + X1 * s, bx = v.cx + X2 * s, at = h => v.hz + (v.cam - h) * s;
  x.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const h1 = y0 + (i - 3) * 0.1 + r() * 0.05, h2 = y0 + (i - 3) * 0.12 + 0.08 + r() * 0.06, sag = 0.05 + r() * 0.09;
    x.strokeStyle = 'rgba(255,246,228,.62)'; x.lineWidth = Math.max(0.5, 0.0022 * s); x.beginPath(); x.moveTo(ax, at(h1)); x.quadraticCurveTo((ax + bx) / 2, at((h1 + h2) / 2 - sag * 2), bx, at(h2)); x.stroke();
    x.fillStyle = 'rgba(255,250,238,.92)';
    for (let j = 1; j < 15; j++) { const t = (j + r() * 0.6) / 15, q = 1 - t, px = q * q * ax + 2 * q * t * (ax + bx) / 2 + t * t * bx, py = q * q * at(h1) + 2 * q * t * at((h1 + h2) / 2 - sag * 2) + t * t * at(h2); x.beginPath(); x.arc(px, py, Math.max(0.5, 0.0042 * s * (0.6 + r())), 0, TAU); x.fill(); }
  }
}
/* the animal's own tracks in the frost, leading to it */
function tracks(x, v, species, warm) {
  x.save();
  for (let z = HOME_Z - 0.55, i = 0; z > v.c + 0.6; z -= 0.27, i++) {
    const d = z - v.c, s = v.f / d, X = v.cx + ((i % 2 ? 0.062 : -0.062) + 0.05 * Math.sin(z * 1.9)) * s, y = v.hz + v.cam * s, k = v.cam / d, r = (species === 'hare' ? 0.030 : 0.034) * s, ry = Math.max(0.6, r * k * 1.5);
    const mark = (dx, dy, rx, r2) => {
      x.fillStyle = 'rgba(247,240,232,.55)'; x.beginPath(); x.ellipse(X + dx * r + r * 0.12, y + dy * ry + ry * 0.2, rx * r * 1.25, r2 * ry * 1.25, 0, 0, TAU); x.fill();
      x.fillStyle = 'rgba(74,68,92,.72)'; x.beginPath(); x.ellipse(X + dx * r, y + dy * ry, rx * r, r2 * ry, 0, 0, TAU); x.fill();
    };
    if (species === 'deer') { mark(-0.42, 0, 0.36, 0.95); mark(0.42, 0, 0.36, 0.95); }
    else if (species === 'fox') { mark(0, 0.45, 0.62, 0.5); mark(-0.72, -0.35, 0.24, 0.36); mark(-0.25, -0.75, 0.24, 0.36); mark(0.25, -0.75, 0.24, 0.36); mark(0.72, -0.35, 0.24, 0.36); }
    else { mark(0, 0, 0.44, 1.1); if (i % 4 === 0) mark(1.6, -0.7, 0.4, 1.3); }
  }
  x.restore();
}

/* ---- a view: the wood from one camera spot, drawn a few strokes at a time ---- */
function* drawFar(x, v, w) {
  sky(x, v, w.warm || 0); yield;
  const far = w.wood.list.filter(o => o.kind === 'trunk' && o.z - v.c >= 9.5).sort((a, b) => b.z - a.z);
  let i = 0, veiled = 0;
  for (const o of far) {
    const d = o.z - v.c;
    if (!veiled && d < 17) { veiled = 1; glow(x, v, Math.max(v.W, v.H) * 0.5, 0.5, w.warm); yield; }
    trunkAt(x, v, o); if (++i % 5 === 0) yield;
  }
  glow(x, v, Math.max(v.W, v.H) * 0.42, 0.42, w.warm); yield;
}
function* drawMid(x, v, w, until, Q) {
  yield* ground(x, v, Q);
  /* the frost burns under the sun */
  const p = sunAt(v), g = x.createRadialGradient(p.x, v.hz, 0, p.x, v.hz, v.W * 0.7);
  g.addColorStop(0, 'rgba(255,224,176,.75)'); g.addColorStop(0.35, 'rgba(255,214,180,.28)'); g.addColorStop(1, 'rgba(255,214,180,0)');
  x.fillStyle = g; x.fillRect(0, v.hz, v.W, v.H - v.hz);
  /* and it rakes low over the frost all the way to the child, whose side stays the cooler */
  const k = x.createLinearGradient(0, v.hz, 0, v.H); k.addColorStop(0, 'rgba(255,226,184,.5)'); k.addColorStop(0.45, 'rgba(255,226,188,.44)'); k.addColorStop(1, 'rgba(250,214,190,.26)');
  x.fillStyle = k; x.fillRect(0, v.hz, v.W, v.H - v.hz);
  /* frost lies on grass, not on sand: the whole floor keeps its cool green under the warm light */
  x.globalCompositeOperation = 'multiply'; const gr = x.createLinearGradient(0, v.hz, 0, v.H); gr.addColorStop(0, 'rgba(196,220,208,0)'); gr.addColorStop(0.16, 'rgba(188,214,204,.5)'); gr.addColorStop(1, 'rgba(172,204,198,.58)'); x.fillStyle = gr; x.fillRect(0, v.hz, v.W, v.H - v.hz); x.globalCompositeOperation = 'source-over';
  shades(x, v, treeShades(v, w).concat(w.shades || [])); yield;
  /* the mist lies where the ground meets the light, and the far stems stand in it */
  const mh = v.H * 0.075, m = x.createLinearGradient(0, v.hz - mh, 0, v.hz + mh * 0.8);
  m.addColorStop(0, 'rgba(250,222,204,0)'); m.addColorStop(0.55, 'rgba(250,222,200,.93)'); m.addColorStop(0.7, 'rgba(246,220,206,.8)'); m.addColorStop(1, 'rgba(236,216,214,0)');
  x.fillStyle = m; x.fillRect(0, v.hz - mh, v.W, mh * 1.8); yield;
  const list = [];
  for (let z = HOME_Z + 30; z > 12; z -= 3.2) if (z - v.c > 9) list.push({ kind: 'row', z, id: 'g-far', L: 4, h: 0.3 + 0.12 * ((z * 0.71) % 1) });
  /* behind the animal the grass stands in its own tufts, never in rows, or it reads as waves on a shore */
  let n = 0;
  for (let z = 15; z > HOME_Z + 0.2; z -= 0.34) { const half = v.W / 2 / v.f * (z - v.c) + 0.6; for (let X = -half + ((n * 0.618) % 1); X < half; X += 0.5 + 0.7 * ((n * 0.377) % 1)) { n++; const q = (n * 0.7548) % 1, h = 0.15 + 0.17 * q; list.push({ kind: 'sprig', x: X, z: z + 0.3 * ((n * 0.5698) % 1), h, w: h * (2 + 1.9 * ((n * 0.291) % 1)) }); } }
  for (const o of w.wood.list) {
    if (o.kind === 'trunk' && o.z - v.c < 9.5 && o.z > until) list.push(o);
    if ((o.kind === 'fern' || o.kind === 'sward') && o.z > until) list.push(o);
  }
  list.sort((a, b) => b.z - a.z);
  let i = 0;
  for (const o of list) { one(x, v, o); if (++i % 3 === 0) yield; }
  rays(x, v, w.wood.seed + 5, 0.34); yield;
}
function one(x, v, o) {
  if (o.kind === 'trunk') { trunkAt(x, v, o); const d = o.z - v.c; if (d < 9.5) for (const [q, h] of [[-0.26, 0.17], [0.24, 0.2], [-0.04, 0.12]]) tuftAt(x, v, d < 3.4 ? 'g-near' : 'g-mid', d < 3 ? 0 : d < 6.5 ? 1 : 2, o.x + q, o.z - 0.05, h * 1.1, 0.5); }
  else if (o.kind === 'sward') { const d = o.z - v.c; if (d > 0.7) tuftAt(x, v, d < 3.4 ? 'g-near' : 'g-mid', d < 3 ? 0 : 1, o.x, o.z, o.h * 1.25, o.h * (2.2 + 1.6 * ((o.z * 13) % 1))); }
  else if (o.kind === 'sprig') { const d = o.z - v.c; tuftAt(x, v, d < 3.4 ? 'g-near' : 'g-mid', d < 3 ? 0 : d < 4.6 ? 1 : d < 7 ? 2 : 3, o.x, o.z, o.h, o.w); }
  else if (o.kind === 'row') rowOf(x, v, has(o.id) ? o.id : 'g-mid', o.L, o.z, o.h, o.z * 0.37);
  else if (o.kind === 'fern') { const d = o.z - v.c; if (d < 0.6 || !has('fern')) return; const s = v.f / d * o.s, w = 2.3 * s, h = w * WOOD.fern[1] / WOOD.fern[0]; x.drawImage(hazed('fern', d < 3 ? 0 : 1, GRASS_HAZE), v.cx + o.x * v.f / d - w / 2, v.hz + v.cam * v.f / d - h * 0.98, w, h); }
  else if (o.kind === 'verge') {
    const d = o.z - v.c, L = d < 3 ? 0 : 1, id = d < 3.6 ? 'g-near' : 'g-mid', edge = 0.62 + 0.16 * o.a;
    for (let k = 0; k < 18; k++) { const X = edge + 0.2 + k * 0.32 + 0.24 * ((o.b * 5 + k * 0.61) % 1); if ((X - 0.7) * v.f / d > v.W / 2) break; const q = (o.a * 7 + k * 0.37) % 1, h = 0.13 + 0.04 * Math.min(k, 4) + 0.12 * q, wd = h * (1.7 + 1.5 * ((q * 3.7) % 1)); tuftAt(x, v, id, L, -X - 0.13 * o.a, o.z, h, wd); tuftAt(x, v, id, L, X, o.z, h, wd); }
  }
}
function* drawFront(x, v, w, until) {
  tracks(x, v, w.species); yield;
  const list = [];
  for (const o of w.wood.list) if (o.z <= until && o.z - v.c > 0.45) list.push(o);
  list.sort((a, b) => b.z - a.z);
  let i = 0;
  for (const o of list) { one(x, v, o); if (++i % 3 === 0) yield; }
  const near = w.wood.list.find(o => o.kind === 'trunk' && o.z === 4.7), nn = w.wood.list.find(o => o.kind === 'trunk' && o.z === 6.3);
  if (near && nn) threads(x, v, w.wood.seed + 9, near.x, nn.x, 5.2, 1.35);
  yield;
  /* the frost nearest the child lies in soft plum shade */
  const g = x.createLinearGradient(0, v.H * 0.62, 0, v.H); g.addColorStop(0, 'rgba(106,88,120,0)'); g.addColorStop(1, 'rgba(92,76,132,.24)');
  x.globalCompositeOperation = 'source-over'; x.fillStyle = g; x.fillRect(0, v.H * 0.62, v.W, v.H * 0.38);
  /* and the picture darkens a little toward its corners */
  const c = x.createRadialGradient(v.cx, v.H * 0.46, Math.min(v.W, v.H) * 0.42, v.cx, v.H * 0.46, Math.hypot(v.W, v.H) * 0.62);
  c.addColorStop(0, 'rgba(90,72,112,0)'); c.addColorStop(1, 'rgba(90,72,124,.24)'); x.fillStyle = c; x.fillRect(0, 0, v.W, v.H);
}

/* ---- the animals ---- */
const POSE_PICTURES = {};
/* how many animal and pose pictures stand ready. One large picture serves all six steps of nearness, so none is drawn again on the way in */
export const creaturesBuilt = () => Object.keys(POSE_PICTURES).filter(k => POSE_PICTURES[k] && /-(graze|up|half|ear)$/.test(k) && !k.startsWith('heron')).length;
/* a pose whole: the grazing body, with the head of the pose in place of its own. The body is the very same picture in every
   pose, so nothing but the head and the ears can say that it looked up */
export function posePicture(species, pose) {
  const key = species + '-' + pose;
  if (POSE_PICTURES[key]) return POSE_PICTURES[key];
  if (pose === 'graze' || pose === 'lie' || pose === 'lieup' || species === 'heron') return (POSE_PICTURES[key] = pic(species === 'heron' ? 'heron' : key) || pic(species + '-lie'));
  const m = ART[species], c = made(m.w, m.h), x = pen(c);
  x.drawImage(pic(species + '-graze'), 0, 0); x.clearRect(0, 0, m.seam, m.h); x.drawImage(pic(key) || pic(species + '-up'), 0, 0);
  return (POSE_PICTURES[key] = c);
}
export function buildCreatures(species) { for (const p of ['graze', 'up', 'half', 'ear', 'lieup', 'lie']) posePicture(species, p); }
/* an animal in any wood, its feet at metres (X, z) from the camera's lens */
export function animalBox(v, species, X, d, fit) {
  const m = ART[species], k = (fit || FIT[species]) * v.f / d / m.ppm;
  return { x: v.cx + X * v.f / d - m.ox * k, y: v.hz + v.cam * v.f / d - m.oy * k, w: m.w * k, h: m.h * k, k };
}

/* ---- the wood that is played in ---- */
export function createWood({ canvas, air, reduced }) {
  const ctx = pen(canvas), airPen = pen(air);
  let L = null, Q = 1, wood = plant(20261229), species = 'deer', view = null, job = null, walk = null, last = 0, kept = [], pool = [], wanted = [];
  let pose = 'graze', hidden = true, since = -1e9, puffs = [], nextPuff = 900, prints = [], sparks = [], motes = [], settleT = null, drawn = '';

  function forget() { for (const v of kept) if (v !== view) pool.push(v.layers); if (job) pool.push(job.v.layers); kept = view ? [view] : []; job = null; wanted = []; }
  function fit() {
    const W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight, q = Math.min(2, window.devicePixelRatio || 1);
    if (L && L.W === W && L.H === H && Q === q) return false;
    Q = q; L = lens(W, H);
    canvas.width = Math.round(W * Q); canvas.height = Math.round(H * Q); ctx.imageSmoothingQuality = 'high'; ctx.imageSmoothingEnabled = true;
    air.width = Math.round(W); air.height = Math.round(H);
    view = job = walk = null; kept = []; pool = []; wanted = [];
    const r = rng(77);
    motes = Array.from({ length: 34 }, () => ({ x: r(), y: r(), s: mix(0.5, 1.7, r() * r()), p: r() * TAU, v: mix(0.3, 1, r()) }));
    return true;
  }
  const keyOf = reach => reach.toFixed(4) + species + wood.seed;
  const find = k => kept.find(v => v.key === k) || null;
  /* three views are kept: where the child stands, one step nearer and one step back, so any answer walks at once */
  function layersFor() {
    if (pool.length) return pool.pop();
    if (kept.length >= 3) { const i = kept.findIndex(v => v !== view && !(walk && v === walk.from) && wanted.indexOf(v.reach) < 0); if (i >= 0) return kept.splice(i, 1)[0].layers; }
    return [0, 1, 2].map(() => made(L.W * Q, L.H * Q));
  }
  function start(reach) {
    const v = Object.assign({}, L, { d: reach, reach, c: HOME_Z - reach, cam: L.camOf(reach), panX: 0.6, key: keyOf(reach), species, wood });
    v.layers = layersFor();
    for (const c of v.layers) { const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); }
    const pens = v.layers.map(c => { const x = pen(c); x.setTransform(Q, 0, 0, Q, 0, 0); return x; });
    const run = (function* () {
      const w = { wood, species, shades: bodyShade(species, 0.05, HOME_Z, FIT[species]) };
      yield* drawFar(pens[0], v, w);
      yield* drawMid(pens[1], v, w, HOME_Z, Q);
      const b = animalBox(v, species, 0.07, reach), m = ART[species];
yield* drawFront(pens[2], v, w, HOME_Z - 0.05);
      /* every pose at the very size it is shown, so a pose is one copy */
      v.box = b; v.poses = {};
      for (const p of ['graze', 'up', 'half', 'ear']) { const c = made(b.w * Q, b.h * Q); pen(c).drawImage(posePicture(species, p), 0, 0, c.width, c.height); v.poses[p] = c; yield; }
      v.extra = {};
      for (const p of Object.keys(m.ex || {})) { const im = pic(species + '-' + p); if (!im) continue; const r = m.ex[p], c = made((r[2] - r[0]) * b.k * Q, (r[3] - r[1]) * b.k * Q); pen(c).drawImage(im, 0, 0, c.width, c.height); v.extra[p] = { c, x: b.x + r[0] * b.k, y: b.y + r[1] * b.k, w: (r[2] - r[0]) * b.k, h: (r[3] - r[1]) * b.k }; }
      yield;
      /* the frosted grass of a gap */
      const s = L.f / reach * FIT[species], gh = BACK[species] * GAP_GRASS[species] * 1.03 * s, gw = b.w * 1.5;
      const tc = tallGrass(gw * Q, gh * Q * 1.12, 23);
      v.tall = { c: tc, x: b.x + b.w * 0.47 - gw / 2, w: gw, h: gh * 1.12, y: L.hz + v.cam * L.f / reach + 0.035 * s };
      const lc = lowGrass(b.w * 1.24 * Q, gh * Q * 0.36, 11);
      v.low = { c: lc, x: b.x - b.w * 0.15, w: b.w * 1.24, h: gh * 0.36, y: v.tall.y + gh * 0.05 };
      const pad = 26, x0 = Math.floor(clamp(Math.min(b.x, v.tall.x) - pad, 0, L.W)), x1 = Math.ceil(clamp(Math.max(b.x + b.w, v.tall.x + gw) + pad, 0, L.W)), y0 = Math.floor(clamp(b.y - pad * 2, 0, L.H)), y1 = Math.ceil(clamp(v.tall.y + gh * 0.06 + 6, 0, L.H));
      v.rect = [x0, y0, x1 - x0, y1 - y0];
    })();
    return { v, run };
  }
  /* a few strokes, for at most `ms`: called only while nothing is timed */
  function pump(ms) {
    const t0 = performance.now();
    do {
      if (!job) { const r = wanted.find(q => !find(keyOf(q))); if (r === undefined) return true; job = start(r); }
      if (job.run.next().done) { kept.push(job.v); job = null; }
    } while (performance.now() - t0 < ms);
    return false;
  }

  /* where the breath leaves: the nose of the pose that stands there */
  const noseOf = v => { const m = ART[species].nose, p = m[hidden ? 'graze' : settleT ? 'lieup' : pose] || m.graze; return [v.box.x + p[0] * v.box.k, v.box.y + p[1] * v.box.k]; };

  function beast(x, v, now) {
    const b = v.box, stillness = reduced();
    const shownPose = hidden ? 'graze' : pose;
    if (settleT) {
      const t = now - settleT.at, sink = ease(clamp(t / settleT.ms, 0, 1)), drop = (ART[species].drop || 0.4) * b.h * sink;
      const lie = posePicture(species, 'lieup');
      if (sink < 1) { x.save(); x.beginPath(); x.rect(b.x - 40, b.y - 40, b.w + 80, v.tall.y - b.y + 34); x.clip(); x.globalAlpha = 1 - ease(clamp((sink - 0.45) / 0.5, 0, 1)); x.drawImage(v.poses.up, b.x, b.y + drop, b.w, b.h); x.restore(); }
      x.globalAlpha = ease(clamp((sink - 0.35) / 0.5, 0, 1)); x.drawImage(lie, b.x, b.y + b.h * 0.03, b.w, b.h); x.globalAlpha = 1;
    } else {
      x.drawImage(v.poses[shownPose], b.x, b.y, b.w, b.h);
      if (!stillness) {
        const q = v.extra, T = now, chew = T % 5200, tail = T % 4300, leg = T % 9700;
        if (q.chew && (shownPose === 'graze' || shownPose === 'ear') && chew < 3300 && (chew % 460) < 230) x.drawImage(q.chew.c, q.chew.x, q.chew.y, q.chew.w, q.chew.h);
        if (q.tail && ((tail < 130) || (tail > 260 && tail < 400) || (tail > 2900 && tail < 3040))) x.drawImage(q.tail.c, q.tail.x, q.tail.y, q.tail.w, q.tail.h);
        if (q.leg && leg > 6200 && leg < 8200) { x.globalAlpha = clamp(Math.min(leg - 6200, 8200 - leg) / 260, 0, 1); x.drawImage(q.leg.c, q.leg.x, q.leg.y, q.leg.w, q.leg.h); x.globalAlpha = 1; }
      }
    }
    if (!stillness) for (const p of puffs) {
      const t = (now - p.at) / 1900; if (t < 0 || t > 1) continue;
      const R = b.w * (0.018 + 0.06 * Math.sqrt(t)), X = p.x - b.w * 0.085 * Math.sqrt(t), Y = p.y - b.w * 0.05 * t, a = 0.62 * Math.min(1, t * 7) * Math.pow(1 - t, 1.4);
      for (const [dx, dy, k] of [[0, 0, 1], [-0.75, -0.3, 0.72], [-0.35, 0.42, 0.6]]) { const g = x.createRadialGradient(X + dx * R, Y + dy * R, 0, X + dx * R, Y + dy * R, R * k); g.addColorStop(0, 'rgba(255,244,226,' + a + ')'); g.addColorStop(0.5, 'rgba(255,236,216,' + a * 0.5 + ')'); g.addColorStop(1, 'rgba(255,232,214,0)'); x.fillStyle = g; x.fillRect(X + dx * R - R, Y + dy * R - R, R * 2, R * 2); }
    }
    /* the grass before it: tall in a gap, low for a pose. It changes whole on one frame; only its settling after that is soft */
    const t = reduced() ? 1 : clamp((now - since) / 420, 0, 1), spring = reduced() ? 0 : Math.exp(-t * 4) * Math.cos(t * 11) * (1 - t);
    if (hidden) x.drawImage(v.tall.c, v.tall.x, v.tall.y - v.tall.h * (1 + 0.05 * spring), v.tall.w, v.tall.h * (1 + 0.05 * spring));
    else x.drawImage(v.low.c, v.low.x, v.low.y - v.low.h * (1 + 0.16 * spring), v.low.w, v.low.h * (1 + 0.16 * spring));
  }
  /* the frost on the ground where the child has trodden */
  function printAt(x, p, now) {
    const a = clamp(1 - (now - p.at) / 5200, 0, 1); if (a <= 0) return;
    x.save(); x.translate(p.x, p.y); x.scale(p.left ? -1 : 1, 1); x.rotate(0.06); x.globalAlpha = a;
    for (const [dx, dy, c] of [[1.6, 3, 'rgba(250,246,240,.75)'], [0, 0, 'rgba(62,54,82,.66)']]) { x.fillStyle = c; x.beginPath(); x.ellipse(dx, dy - 17, 15, 19, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(dx - 1, dy + 17, 11, 12, 0, 0, TAU); x.fill(); }
    x.strokeStyle = 'rgba(214,214,226,.55)'; x.lineWidth = 2; for (let i = -2; i < 3; i++) { x.beginPath(); x.moveTo(-10, -17 + i * 6.4); x.lineTo(10, -19 + i * 6.4); x.stroke(); }
    x.restore();
  }
  /* lying down it throws one low broad shadow: the four of its legs run together in it */
  function lyingShade(x, v, now) {
    const b = v.box, H = Math.min(b.h * 0.62, L.H - v.tall.y);
    if (!v.lieShade) {
      /* round and soft on every side, darkest under the belly, the grey of the leg shadows */
      const c = v.lieShade = made(220, 160), p = pen(c); p.setTransform(1, 0, 0, 1.4, 110, 0);
      const g = p.createRadialGradient(0, 0, 4, 0, 0, 108); g.addColorStop(0, 'rgba(74,70,98,.62)'); g.addColorStop(0.45, 'rgba(78,74,102,.42)'); g.addColorStop(0.8, 'rgba(84,80,108,.12)'); g.addColorStop(1, 'rgba(84,80,108,0)');
      p.fillStyle = g; p.fillRect(-110, 0, 220, 115);
    }
    x.globalAlpha = ease(clamp((now - settleT.at) / settleT.ms, 0, 1)); x.drawImage(v.lieShade, b.x + b.w * 0.16, v.tall.y - 3, b.w * 0.92, H); x.globalAlpha = 1;
  }
  function region(now) {
    const v = view, r = settleT ? [v.rect[0], v.rect[1], v.rect[2], L.H - v.rect[1]] : v.rect, q = Q;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const a = r[0] * q, b = r[1] * q, w = r[2] * q, h = r[3] * q;
    ctx.drawImage(v.layers[0], a, b, w, h, a, b, w, h); ctx.drawImage(v.layers[1], a, b, w, h, a, b, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(a, b, w, h); ctx.clip(); ctx.setTransform(q, 0, 0, q, 0, 0); if (settleT) lyingShade(ctx, v, now); beast(ctx, v, now); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(v.layers[2], a, b, w, h, a, b, w, h);
  }
  function whole(now) {
    const v = view; ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(v.layers[0], 0, 0); ctx.drawImage(v.layers[1], 0, 0);
    ctx.setTransform(Q, 0, 0, Q, 0, 0); beast(ctx, v, now); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(v.layers[2], 0, 0);
  }
  /* a step: the old view and the new one about the same far point, each layer at its own rate */
  const REP = [16, 2.2, -0.45];
  function walking(now) {
    const w = walk, t = clamp((now - w.at) / w.ms, 0, 1), e = ease(t), A = w.from, B = w.to;
    const lay = (src, r, a) => { if (a <= 0.004) return; ctx.globalAlpha = a; ctx.setTransform(1, 0, 0, 1, 0, 0);
      const W = src.width, H = src.height, x0 = Math.round(L.cx * Q * (1 - r)), y0 = Math.round(L.hz * Q * (1 - r)), x1 = Math.round(L.cx * Q * (1 - r) + W * r), y1 = Math.round(L.hz * Q * (1 - r) + H * r);
      ctx.drawImage(src, 0, 0, W, H, x0, y0, x1 - x0, y1 - y0);
      /* a picture drawn smaller than the screen is drawn out to the screen's edge, so no frame shows */
      if (x0 > 0) { ctx.drawImage(src, 0, 0, 6, H, 0, y0, x0, y1 - y0); ctx.drawImage(src, W - 6, 0, 6, H, x1, y0, W - x1, y1 - y0); }
      if (y0 > 0) ctx.drawImage(src, 0, 0, W, 6, 0, 0, W, y0);
      if (y1 < H) ctx.drawImage(src, 0, H - 6, W, 6, 0, y1, W, H - y1); };
    ctx.globalAlpha = 1;
    const plain = w.plain, dep = (v, i) => (i === 2 ? v.d * 0.55 : v.d + REP[i]);
    for (let i = 0; i < 3; i++) {
      const r = plain ? 1 : dep(A, i) / dep(B, i);
      lay(A.layers[i], Math.pow(r, e), i === 2 ? (t < 0.5 ? 1 : 2 - 2 * t) : 1); lay(B.layers[i], Math.pow(r, e - 1), i === 2 ? Math.min(1, 2 * t) : e);
      if (i === 1) {
        ctx.globalAlpha = 1; const ra = plain ? 1 : Math.pow(B.box.w / A.box.w, e - 1), py = plain ? B.tall.y : mix(A.tall.y, B.tall.y, e);
        ctx.setTransform(Q * ra, 0, 0, Q * ra, L.cx * Q * (1 - ra), Q * (py - B.tall.y * ra));
        if (plain) ctx.globalAlpha = e;
        beast(ctx, B, now);
      }
    }
    ctx.globalAlpha = 1;
    if (t >= 1) { walk = null; whole(now); drawn = view.key; }
  }
  /* the light that hangs in the air, on its own sheet above the picture */
  function airy(now) {
    const x = airPen, W = air.width, H = air.height; x.clearRect(0, 0, W, H);
    if (!reduced()) {
      for (const m of motes) {
        const X = ((m.x + now * 0.0000045 * m.v + 0.012 * Math.sin(now * 0.0004 * m.v + m.p)) % 1) * W, Y = ((m.y + now * 0.000011 * m.v) % 1) * H * 0.86, a = (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(now * 0.0016 * m.v + m.p * 3), 3)) * 0.8;
        x.globalAlpha = a; x.fillStyle = '#FFF1D2'; x.beginPath(); x.arc(X, Y, m.s, 0, TAU); x.fill(); x.globalAlpha = a * 0.22; x.beginPath(); x.arc(X, Y, m.s * 3.2, 0, TAU); x.fill();
      }
      sparks = sparks.filter(s => now - s.at < s.life);
      for (const s of sparks) { const t = (now - s.at) / s.life, k = (now - s.at) / 1000; x.globalAlpha = (1 - t) * 0.95; x.fillStyle = s.c; x.beginPath(); x.arc(s.x + s.vx * k, s.y + s.vy * k + 260 * k * k, s.r * (1 - 0.5 * t), 0, TAU); x.fill(); }
    }
    x.globalAlpha = 1;
    prints = prints.filter(p => now - p.at < 5200);
    for (const p of prints) printAt(x, p, now);
  }
  let sheet = 0;
  return {
    fit, pump,
    get species() { return species; },
    get walking() { return !!walk; },
    get reach() { return view ? view.reach : 0; },
    reachOf: n => reachOf(L, n),
    /* what will be stood in next, the likeliest first */
    plan(reaches) { wanted = reaches; if (job && wanted.indexOf(job.v.reach) < 0) { pool.push(job.v.layers); job = null; } },
    /* a planting and an animal of its own for each approach */
    meet(sp, n) { const seed = 20261229 + n * 31; if (sp === species && wood.seed === seed) return; species = sp; wood = plant(seed); forget(); },
    /* stand at a distance at once (the page opening, a turned phone) */
    stand(reach) { settleT = null; walk = null; wanted = [reach]; let v; while (!(v = find(keyOf(reach)))) pump(50); view = v; drawn = ''; for (const k of kept) if (k.wood !== wood) pool.push(k.layers); kept = kept.filter(k => k.wood === wood); },
    /* walk there, in the gap: false until the new view is drawn */
    go(reach, now, ms) {
      if (view.reach === reach && view.wood === wood) return true;
      const to = find(keyOf(reach)); if (!to || walk) return false;
      settleT = null; drawn = '';
      if (!reduced()) walk = { from: view, to, at: now, ms, plain: view.wood !== to.wood };
      view = to; if (reduced()) { whole(now); drawn = view.key; }
      return true;
    },
    /* the picture for this frame: the pose or the grass, whole */
    paint(p, hide, now) {
      if (!view) return;
      if (p !== pose || hide !== hidden) since = now;
      pose = p; hidden = hide;
      if (walk && !hide) walk = null;
      if (walk) walking(now); else if (drawn !== view.key) { whole(now); drawn = view.key; } else region(now);
    },
    /* the wood's own small life; the trial is not known here */
    life(now, all) {
      if (!view) return;
      if (now >= nextPuff) { nextPuff = now + 3100; const n = noseOf(view); puffs = puffs.filter(p => now - p.at < 1900); puffs.push({ at: now, x: n[0], y: n[1] }); }
      if (walk) walking(now); else if (now - last > (all ? 0 : 30) && !(reduced() && drawn === view.key && !settleT && now - since > 600)) { last = now; if (drawn !== view.key) { whole(now); drawn = view.key; } else region(now); }
      if (now - sheet > 30) { sheet = now; airy(now); }
    },
    redraw(now) { if (view) { whole(now); drawn = view.key; } },
    lieDown(now, ms) { settleT = { at: now, ms }; },
    tread(px, py, left, now) {
      prints.push({ x: px, y: py, left, at: now }); if (prints.length > 5) prints.shift();
      if (reduced()) return;
      for (let i = 0; i < 16; i++) { const a = -Math.PI * (0.1 + 0.8 * (i + 0.5) / 16), q = 60 + 90 * ((i * 37) % 10) / 10; sparks.push({ at: now, life: 460 + 30 * (i % 6), x: px + Math.cos(a) * 14, y: py + 6 + Math.sin(a) * 6, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: 1.4 + (i % 3) * 0.7, c: i % 3 ? '#FFF6E6' : '#DCE9E6' }); }
    }
  };
}

/* ---- a wood to look at: the first screen, the two paths, the wood of those who stayed, the whole room's page ---- */
export function createGlade({ canvas, reduced }) {
  const ctx = pen(canvas);
  let L = null, Q = 1, back = null, front = null, who = [], v = null, last = 0, warm = 0, key = '';
  function build(seed, animals, warmth, opts) {
    const o = opts || {}, W = canvas.clientWidth || innerWidth, H = canvas.clientHeight || innerHeight;
    Q = Math.min(2, window.devicePixelRatio || 1); warm = warmth;
    const k = [W, H, Q, seed, warm.toFixed(3), animals.map(a => a.species + a.pose + a.u + a.d).join()].join('|'); if (k === key) return; key = k;
    L = lens(W, H); canvas.width = Math.round(W * Q); canvas.height = Math.round(H * Q);
    const reach = o.reach || 6.2; v = Object.assign({}, L, { d: reach, c: HOME_Z - reach, cam: o.cam || L.camOf(5), panX: 0.6 });
    if (o.hz) v.hz = o.hz * H;
    if (o.scale) v.f *= o.scale;
    /* across is given as a share of what is seen at that distance, so a place is on the screen both ways round */
    const nearest = v.cam * v.f / (0.93 * H - v.hz);   /* nobody stands below the picture's edge */
    const across = b => { const a = Object.assign({}, b, { d: Math.max(b.d, nearest + (b.d - nearest < 0 ? 0.1 * b.d : 0)) }); return Object.assign(a, { x: a.u * W / 2 / v.f * a.d }); };
    animals = animals.map(across); if (o.pool) o.pool.x = across(o.pool).x;
    const wood = plant(seed), w = { wood, species: 'deer', warm, shades: animals.flatMap(a => bodyShade(a.species, a.x, v.c + a.d, a.fit || FIT[a.species])) };
    /* the lane and the places the animals lie are kept clear of trunks */
    wood.list = wood.list.filter(t => t.kind !== 'trunk' || !animals.some(a => Math.abs(t.x / (t.z - v.c) - a.x / a.d) < 0.62 / a.d && t.z - v.c < a.d + 0.4) && (t.z - v.c > 3.1 || (L.tall && t.z - v.c > 1.6)));
    back = made(W * Q, H * Q); front = made(W * Q, H * Q);
    const x = pen(back), y = pen(front); x.setTransform(Q, 0, 0, Q, 0, 0); y.setTransform(Q, 0, 0, Q, 0, 0);
    for (const step of drawFar(x, v, w)) void step;
    for (const step of drawMid(x, v, w, o.until === undefined ? 0 : o.until, Q)) void step;
    /* frosted grass all over the open ground, so nobody lies on bare earth */
    { const q = rng(seed + 9), all = []; for (let i = 0; i < 380; i++) { const d = mix(L.tall ? 1.9 : 1.5, 6.4, Math.pow(q(), 0.8)), h = 0.07 + 0.15 * q() * q(), X = (q() * 2 - 1) * W * 0.54 / v.f * d; if (o.pool && Math.abs(X - o.pool.x) < o.pool.r * 1.2 && Math.abs(d - o.pool.d) < 0.6) continue; all.push({ kind: 'sprig', x: X, z: v.c + d, h, w: h * (1.6 + 1.6 * q()) }); } all.sort((a, b) => b.z - a.z); for (const t of all) one(x, v, t); }
    if (o.pool) pool(x, o.pool);
    for (const t of wood.list.filter(t => t.kind === 'verge' && (!o.pool)).sort((a, b) => b.z - a.z)) if (t.z - v.c > (L.tall ? 2.6 : 1.7)) one(x, v, t);
    for (const t of wood.list.filter(t => (t.kind === 'verge') && t.z - v.c <= 1.6).sort((a, b) => b.z - a.z)) one(y, v, t);
    if (warm) { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = 0.55 * warm; x.fillStyle = '#FFB070'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
    const g = y.createLinearGradient(0, H * 0.66, 0, H); g.addColorStop(0, 'rgba(106,88,120,0)'); g.addColorStop(1, 'rgba(92,76,132,.24)'); y.fillStyle = g; y.fillRect(0, H * 0.66, W, H * 0.34);
    who = animals.slice().sort((a, b) => b.d - a.d).map((a, i) => {
      const b = animalBox(v, a.species, a.x, a.d, a.fit), s = v.f / a.d; if (a.lift) b.y += a.lift * s;
      const pics2 = {}; for (const p of a.pose === 'lie' ? ['lie', 'lieup'] : a.pose === 'graze' ? ['graze'] : [a.pose]) { const c = made(b.w * Q, b.h * Q); const px = pen(c); if (a.flip) { px.translate(c.width, 0); px.scale(-1, 1); } px.drawImage(posePicture(a.species, p), 0, 0, c.width, c.height); if (a.d > 3) { px.setTransform(1, 0, 0, 1, 0, 0); px.globalCompositeOperation = 'source-atop'; px.globalAlpha = clamp((a.d - 3) * 0.07, 0, 0.34); px.fillStyle = '#E3C6CB'; px.fillRect(0, 0, c.width, c.height); } pics2[p] = c; }
      return { a, b, pics: pics2, i, foot: v.hz + v.cam * s, s };
    });
    drawAll(performance.now());
  }
  /* a small frozen pool among the grass */
  function pool(x, p) {
    const s = v.f / p.d, X = v.cx + p.x * s, y = v.hz + v.cam * s, rx = p.r * s, ry = rx * v.cam / p.d * 0.9;
    x.save(); x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * TAU, k = 1 + 0.07 * Math.sin(t * 3 + 1) + 0.05 * Math.sin(t * 5); x.lineTo(X + Math.cos(t) * rx * k, y + Math.sin(t) * ry * k); } x.closePath();
    x.save(); x.clip();
    const g = x.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#FBDDBE'); g.addColorStop(0.45, '#D9C3D6'); g.addColorStop(1, '#8F8BB2'); x.fillStyle = g; x.fillRect(X - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4);
    /* the light lies on the ice, and frosted grass stands all round it and hides its edge */
    const q = x.createRadialGradient(X - rx * 0.3, y - ry * 0.5, 0, X - rx * 0.3, y - ry * 0.5, rx); q.addColorStop(0, 'rgba(255,240,212,.8)'); q.addColorStop(1, 'rgba(255,240,212,0)'); x.fillStyle = q; x.fillRect(X - rx * 1.2, y - ry * 1.2, rx * 2.4, ry * 2.4); x.restore();
    const z = v.c + p.d, r = rng(4), ring = []; for (let i = 0; i < 34; i++) { const t = (i + r() * 0.6) / 34 * TAU; ring.push([p.x + Math.cos(t) * p.r * 1.02, z - Math.sin(t) * p.r * 0.93, 0.07 + 0.09 * r()]); }
    for (const [a, b, h] of ring.sort((m, n) => n[1] - m[1])) tuftAt(x, v, 'g-mid', 1, a, b, h, h * 3);
    x.restore();
  }
  function drawAll(now) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(back, 0, 0); ctx.setTransform(Q, 0, 0, Q, 0, 0);
    const still = reduced();
    for (const { a, b, pics: P, i, foot, s } of who) {
      const T = now + i * 1370;
      if (a.pose === 'lie') {
        /* only ever one head: at rest one picture stands alone, and while the head lifts the two change places in a fifth of a
           second over a body that stays whole */
        const t = still ? 0 : T % 7600, k = t < 4200 ? 0 : t < 4400 ? (t - 4200) / 200 : t < 7400 ? 1 : 1 - (t - 7400) / 200;
        const all = p => ctx.drawImage(p, b.x, b.y, b.w, b.h), c = b.w * 0.56;
        const side = (x0, w0, draw) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, b.y, w0, b.h); ctx.clip(); draw(); ctx.restore(); };
        if (k === 0 || k === 1) all(k ? P.lieup : P.lie);
        else {
          side(a.flip ? b.x : b.x + c, b.w - c, () => all(P.lie));
          side(a.flip ? b.x + b.w - c : b.x, c, () => { ctx.globalAlpha = 1 - k; all(P.lie); ctx.globalAlpha = k; all(P.lieup); ctx.globalAlpha = 1; });
        }
      }
      else ctx.drawImage(P[a.pose], b.x, b.y, b.w, b.h);
      if (!still) { const t = (T % 3300) / 1900, m = ART[a.species].nose; if (t < 1 && m) { const n = m[a.pose === 'lie' ? (T % 7600 > 4300 && T % 7600 < 7500 ? 'lieup' : 'lie') : a.pose] || m.graze, nx = a.flip ? b.x + b.w - n[0] * b.k : b.x + n[0] * b.k, R = b.w * (0.018 + 0.06 * Math.sqrt(t)), X = nx - (a.flip ? -1 : 1) * b.w * 0.08 * Math.sqrt(t), Y = b.y + n[1] * b.k - b.w * 0.05 * t, al = 0.55 * Math.min(1, t * 7) * Math.pow(1 - t, 1.4), g = ctx.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, 'rgba(255,244,226,' + al + ')'); g.addColorStop(1, 'rgba(255,232,214,0)'); ctx.fillStyle = g; ctx.fillRect(X - R, Y - R, R * 2, R * 2); } }
      if (a.tuft !== 0) { const h = (a.tuft || 0.2) * s, w = b.w * 1.1; ctx.drawImage(a.low || (a.low = lowGrass(w * Q, h * Q, 7 + i)), b.x + b.w / 2 - w / 2, foot + 0.05 * s - h, w, h); }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(front, 0, 0);
  }
  return { build, frame(now) { if (back && now - last > 33) { last = now; drawAll(now); } }, animals: () => who.map(w => w.a), boxes: () => who.map(w => Object.assign({ species: w.a.species }, w.b)), lens: () => v };
}
