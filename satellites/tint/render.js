/* TINT, the yard: everything a child looks at. One canvas behind the page's own buttons.
 *
 * The place is baked (art/, made by the yard's own bake: see LOOK.md); this file lays the living things on it: the jugs, the liquid
 * in the two vats, the cloths, the string round a bundle, the wind. It takes its colours only from colour.js by way of the caller.
 *
 * ⛔ THE JUDGED COLOUR IS FLAT. A settled vat and a hung cloth hold the engine's exact hex over their whole middle, with no light,
 * shade, weave or shimmer on it (test/art.mjs reads the pixels). Light lives on the rims and hems only, or while the paint moves.
 *
 * Every length below is in yard units: the screen is `s` pixels to a unit, 412 units across a phone held up, 915 held sideways.
 */
import { PLACES } from './places.js?v=20261229a';

export const TIP_MS = 900, STREAM_MS = 300, RESOLVE_MS = 400, LIFT_MS = 1000;
const V = '?v=20261229a';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2;

/* ---- the art, all of it asked for before the game says it is ready ---- */
const FILES = { up: 'yard-up.webp', side: 'yard-side.webp', gateUp: 'gate-up.webp', gateSide: 'gate-side.webp', jugs: 'jugs.webp', cloths: 'cloths.webp', sheet: 'sheet.webp', props: 'props.webp', title: 'title.webp' };
export const IMG = {};
/* the gates read this file's numbers in Node, where there are no pictures */
export const artReady = typeof Image === 'undefined' ? Promise.resolve() : Promise.all(Object.keys(FILES).map(k => new Promise(done => {
  const i = new Image();
  i.onload = () => { IMG[k] = i; done(); };
  i.onerror = () => done();
  i.src = './art/' + FILES[k] + V;
})));

/* ---- where everything stands, from the size of the screen alone ---- */
export function layout(W, H, mode) {
  const up = W / H < 1.03, s = up ? Math.min(W / 412, H / 731) : Math.min(W / 915, H / 412);
  const w = W / s, h = H / s, cx = w / 2, e = up ? h - 731 : h - 412;
  const g = { up, s, W, H, w, h, cx, e, tap: Math.max(56, 57 / s), rx: up ? 82 : 78 };
  g.ry = g.rx * 0.8988;
  g.vy = up ? 262 + e * 0.5 : 206 + e * 0.5;
  const dx = up ? 105 : 172;
  g.vat = { left: { x: cx - dx, y: g.vy }, right: { x: cx + dx, y: g.vy } };
  g.ropeY = g.vy - (up ? 169 : 128);
  const cw = up ? 142 : 88, ch = up ? 92 : 112, lap = up ? 14 : 10;
  g.cloth = { left: { x: cx - cw + lap, y: g.ropeY, w: cw, h: ch }, right: { x: cx - lap, y: g.ropeY, w: cw, h: ch } };
  g.jugs = up
    ? { left: { x: cx - 105, y: g.vy + 130, w: 186, h: mode === 'fill' ? 116 : 122 }, right: { x: cx + 105, y: g.vy + 130, w: 186, h: mode === 'fill' ? 116 : 122 } }
    : { left: { x: Math.max(100, cx - 357), y: g.vy - 92, w: 176, h: mode === 'fill' ? 130 : 190 }, right: { x: Math.min(w - 100, cx + 357), y: g.vy - 92, w: 176, h: mode === 'fill' ? 158 : 190 } };
  return g;
}
/* the page's own controls for each door, [x, y, w, h] in yard units: the page sets them, the picture leaves them room */
export function controls(g, mode, poured) {
  const { up, w, h, cx, vy, tap } = g, gap = Math.max(10, 9 / g.s), pad = up ? 12 : 14;
  if (mode === 'compare') {
    if (up) { const bw = (w - pad * 2 - gap) / 2, y = vy + 270, y2 = y + tap + gap; return { 'jugs-left': [cx - 105 - 97, vy + 230, 192, 36], 'jugs-right': [cx + 105 - 95, vy + 230, 192, 36], same: [pad, y, bw, tap], different: [w - pad - bw, y, bw, tap], truth: [pad, y2, w - pad * 2 - tap - gap - 8, tap], next: [w - pad - tap - 8, y2, tap + 8, tap] }; }
    const y = vy + 138, l = g.jugs.left.x, r = g.jugs.right.x; return { 'jugs-left': [l - 92, vy + 100, 184, 36], 'jugs-right': [r - 92, vy + 100, 184, 36], same: [cx - 200, y, 195, tap], different: [cx + 5, y, 196, tap], truth: [cx - 200, vy + 98, 401, 34], next: [cx + 211, y, tap + 14, tap] };
  }
  if (mode === 'fill') {
    const c = g.cloth, tag = [c.left.x, g.ropeY + 6, c.left.w - (up ? 28 : 20), c.left.h - 14], caps = up ? { 'cap-recipe': [cx - 140, g.ropeY - 34, 138, 30], 'cap-mine': [cx + 2, g.ropeY - 34, 138, 30] } : { 'cap-recipe': [cx - 138, g.ropeY - 36, 134, 32], 'cap-mine': [cx + 4, g.ropeY - 36, 134, 32] };
    if (up) {
      const colR = Math.max((w - pad * 2 - gap) / 2, 162 / g.s), col = w - pad * 2 - gap - colR, y = vy + 302, th = clamp(h - y - tap - gap * 2, 72, 150), y2 = y + th + gap;
      return Object.assign({ 'recipe-text': tag, order: [pad, vy + 250, w - pad * 2, 46], 'table-scroll': [pad, y, col, th], 'add-row': [pad, y2, col, tap], stepper: [w - pad - colR, y, colR, tap], 'fill-pour': [w - pad - colR, y2, colR, tap], 'fill-truth': [pad, y, w - pad * 2 - tap - gap - 8, tap + 8] }, caps, poured ? { next: [w - pad - tap - 8, y, tap + 8, tap] } : {});
    }
    const l = g.jugs.left.x - 88, r = g.jugs.right.x - 88, y = vy + 134;
    return Object.assign({ 'recipe-text': tag, order: [cx - 190, vy + 100, 380, 50], 'table-scroll': [l, vy + 48, 176, 80], 'add-row': [l, y, 176, tap], stepper: [r, Math.min(vy + 68, y - tap - 9 / g.s), 176, tap], 'fill-pour': [r, y, 176, tap], 'fill-truth': [cx - 190, vy + 154, 380, 40] }, caps, poured ? { next: [r, y, tap + 14, tap] } : {});
  }
  if (up) { const sh = clamp(h - 154 - tap * 2 - gap * 3 - 60, 250, 470), y = 152 + sh + gap, bw = (w - pad * 2 - gap) / 2, y2 = y + tap + gap; return { situation: [pad, 60, w - pad * 2, 86], sheet: [pad, 154, w - pad * 2, sh - 6], demo: [pad + 14, 166, w - pad * 2 - 28, sh - 30], 'scales-yes': [pad, y, bw, tap], 'scales-no': [w - pad - bw, y, bw, tap], 'scales-truth': [pad, y2, w - pad * 2 - tap - gap - 8, Math.min(118, h - y2 - 8)], next: [w - pad - tap - 8, y2, tap + 8, tap] }; }
  const L = Math.min(400, w * 0.44), top = Math.max(60, vy - 146), bw = (L - pad - gap) / 2; return { situation: [pad, top, L - pad, 104], sheet: [L + 18, top, w - L - 18 - pad, 334], demo: [L + 38, top + 16, w - L - 58 - pad, 302], 'scales-yes': [pad, top + 116, bw, tap], 'scales-no': [pad + bw + gap, top + 116, bw, tap], 'scales-truth': [pad, top + 116 + tap + gap, L - pad - tap - gap - 14, 130], next: [L - tap - 14, top + 116 + tap + gap, tap + 14, tap] };
}
/* the middle of a hung cloth, clear of the edge that lies over its neighbour, in CSS pixels */
export function clothCentre(W, H, side) {
  const g = layout(W, H), c = g.cloth[side], lap = g.up ? 28 : 20;
  return [(c.x + (side === 'left' ? (c.w - lap) / 2 : (c.w + lap) / 2)) * g.s, (c.y + c.h * 0.52) * g.s];
}
/* the middle of a vat, in CSS pixels */
export function vatCentre(W, H, side) { const g = layout(W, H), v = g.vat[side]; return [v.x * g.s, v.y * g.s]; }

/* the jugs of a recipe as places on the ground: the dye first, then the white, in rows of five (ten when there are many) */
export function jugPlaces(g, side, dye, white) {
  const box = g.jugs[side], list = [], cells = n => Math.ceil(n);
  const lay = cols => Math.ceil(cells(dye) / cols) + Math.ceil(cells(white) / cols);
  let cols = 5, rows = lay(5);
  if (rows > (g.up ? 3 : 4)) { cols = 10; rows = lay(10); }
  const px = Math.min(37, (box.w - (cols > 5 ? 8 : 0)) / cols), py = Math.min(cols === 5 ? 40 : 24, box.h / Math.max(rows, 1)), size = Math.min(px, py * 0.94) / 52 * 1.06;
  let row = 0;
  for (const [kind, n] of [['dye', dye], ['white', white]]) {
    const c = cells(n);
    for (let i = 0; i < c; i++) {
      const r = Math.floor(i / cols), k = i % cols, inRow = cols;
      list.push({ kind, half: i === c - 1 && n % 1 === 0.5, x: box.x + (k - (inRow - 1) / 2) * px + (cols > 5 ? (k > 4 ? 4 : -4) : 0), y: box.y + (row + r) * py + (kind === 'white' ? 5 : 0), size, i });
    }
    row += Math.ceil(c / cols);
  }
  return list;
}

/* ---- the canvas ---- */
let cv = null, ctx = null, G = null;
export function mount(canvas) { cv = canvas; ctx = cv.getContext('2d'); resize(); }
export function resize() {
  const W = Math.max(1, cv.clientWidth), H = Math.max(1, cv.clientHeight), d = clamp(window.devicePixelRatio || 1, 1, 2.5);
  const w = Math.round(W * d), h = Math.round(H * d);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  G = layout(W, H); G.d = d;
  return G;
}
export const geo = () => G;

/* ---- the liquid of a vat, pixel by pixel while it moves, one flat colour when it rests ----
   `groups` are the bundles that went in, each [dye, white]; `lut` is colour.js's own mix for every share from all white to all dye. */
const N = 132, swirl = {};
function liquid(side) {
  if (!swirl[side]) { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); swirl[side] = { c, x, d: x.createImageData(N, N) }; }
  return swirl[side];
}
/* how much of a disc lies left of x, turned round: the x that leaves the share f on its left */
const CUT = (() => { const t = []; let j = 0; for (let i = 0; i <= 200; i++) { const x = -1 + i / 100, a = 0.5 + (x * Math.sqrt(Math.max(0, 1 - x * x)) + Math.asin(clamp(x, -1, 1))) / Math.PI; while (j <= 100 && a >= j / 100 - 1e-9) { t[j] = x; j++; } } while (j <= 100) t[j++] = 1; return f => mix(t[Math.floor(clamp(f, 0, 1) * 100)], t[Math.min(100, Math.floor(clamp(f, 0, 1) * 100) + 1)], (clamp(f, 0, 1) * 100) % 1); })();
/* the pixels of the disc: where each stands, its distance (one of few), its angle. The same for both vats, made once */
let DISC = null, COS = [], SIN = [], MIX = [];
function disk() {
  const o = { k: [], u: [], v: [], r: [], an: [], R: [] }, at = new Map();
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k += 4) {
    const u = (x + 0.5) / N * 2 - 1, v = (y + 0.5) / N * 2 - 1, r = Math.sqrt(u * u + v * v); if (r > 1.02) continue;
    const key = (2 * x + 1 - N) ** 2 + (2 * y + 1 - N) ** 2; if (!at.has(key)) { at.set(key, o.R.length); o.R.push(r); }
    o.k.push(k); o.u.push(u); o.v.push(v); o.r.push(at.get(key)); o.an.push(Math.atan2(v, u) / TAU);
  }
  COS = new Float64Array(o.R.length); SIN = new Float64Array(o.R.length); MIX = new Float64Array(o.R.length);
  return { k: Int32Array.from(o.k), u: Float64Array.from(o.u), v: Float64Array.from(o.v), r: Int32Array.from(o.r), an: Float64Array.from(o.an), R: Float64Array.from(o.R) };
}
/* fill: 0 to 1, how far the two pools have spread; t: milliseconds since they met */
export function paintLiquid(side, groups, lut, fill, t, known) {
  const L = liquid(side), px = L.d.data, all = groups.reduce((a, g) => a + g[0] + g[1], 0), f = all ? groups.reduce((a, g) => a + g[0], 0) / all : 0;
  const many = groups.length > 1, edges = []; let acc = 0;
  for (const g of groups) { const n = g[0] + g[1]; edges.push([acc / all, (acc + n) / all, n ? g[0] / n : 0]); acc += n; }
  const turn = many ? 0 : 5.6 * smooth(0, 620, t), front = -0.25 + 1.55 * smooth(130, 650, t), cut = CUT(f), own = many ? known : 0, last = front;
  /* what depends on the distance from the middle alone, worked out once a frame for each distance on the disc */
  const D = DISC || (DISC = disk()), nr = D.R.length, turns = !many && turn > 0, plain = f >= 1 ? 1 : f <= 0 ? 0 : -1;
  for (let i = 0; i < nr; i++) { const r = D.R[i], w = turn * (1.25 - r); COS[i] = turns ? Math.cos(w) : 1; SIN[i] = turns ? Math.sin(w) : 0; MIX[i] = smooth(last, last - 0.34, r); }
  const spread = fill < 1, reach = fill * 2.25, near = many ? 0.05 : 0.06, far = many ? 0.1 : 0.08, wob = t * 0.004;
  for (let q = 0; q < D.k.length; q++) {
    const k = D.k[q], u = D.u[q], v = D.v[q], ri = D.r[q], r = D.R[ri], m = MIX[ri];
    let share = f, a = 255;
    if (m < 1 || spread) {
      if (many) {
        const an = (D.an[q] + 1.25 + 0.35 * (1 - r) * own) % 1; let e = edges[0];
        for (const z of edges) if (an >= z[0] && an < z[1]) { e = z; break; }
        const inside = (an - e[0]) / Math.max(1e-6, e[1] - e[0]), raw = inside < e[2] ? 1 : 0;
        share = mix(raw, e[2], smooth(0, 1, own * 1.6 - (1 - r) * 0.3));
      } else if (plain >= 0) share = plain;
      else {
        const c = COS[ri], sn = SIN[ri], uu = u * c - v * sn, rough = cut - uu;
        if (rough > 0.1) share = 1; else if (rough < -0.1) share = 0; else share = smooth(-0.05, 0.05, rough + 0.05 * Math.sin((u * sn + v * c) * 7 + wob));
      }
      if (spread) {
        const vv = v * v * 0.9025, inL = share > 0.5;
        const dl = many || inL ? Math.sqrt((u + 1.02) * (u + 1.02) + vv) + 0.05 * Math.sin(v * 9 + fill * 9) : 9, dr = many || !inL ? Math.sqrt((u - 1.02) * (u - 1.02) + vv) + 0.05 * Math.sin(v * 8 - fill * 8) : 9;
        a = 255 * smooth(reach + near, reach - far, dl < dr ? dl : dr);
      }
      share = mix(share, f, m);
    }
    const c = lut[Math.round(clamp(share, 0, 1) * 256)];
    px[k] = c[0]; px[k + 1] = c[1]; px[k + 2] = c[2]; px[k + 3] = a;
  }
  L.x.putImageData(L.d, 0, 0);
  return { settled: t >= 650, f };
}
function disc(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); }
/* v: { hex, side, moving, level } , level how full the vat is */
export function drawVat(side, v) {
  const p = G.vat[side], rx = G.rx, ry = G.ry;
  if (!v) return;
  ctx.save(); disc(p.x, p.y, rx, ry); ctx.clip();
  if (v.hex) { ctx.fillStyle = v.hex; ctx.fillRect(p.x - rx - 2, p.y - ry - 2, rx * 2 + 4, ry * 2 + 4); }
  else { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(liquid(side).c, p.x - rx * 1.01, p.y - ry * 1.01, rx * 2.02, ry * 2.02); }
  /* the lip's shade, upper right, and the wet light along the lower left: both keep to the outer edge */
  const edge = v.hex ? 1 : clamp(v.fill === undefined ? 1 : v.fill, 0, 1);
  ctx.globalAlpha = edge;
  ctx.beginPath(); ctx.rect(p.x - rx * 1.2, p.y - ry * 1.2, rx * 2.4, ry * 2.4); ctx.ellipse(p.x - rx * 0.09, p.y + ry * 0.12, rx * 0.985, ry * 0.985, 0, 0, TAU);
  ctx.fillStyle = 'rgba(38,14,34,.34)'; ctx.fill('evenodd');
  ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(255,250,238,.55)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, rx - 4.5, ry - 4.5, 0, 1.75, 2.75); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,250,238,.4)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, rx - 8.5, ry - 8.5, 0, 1.9, 2.4); ctx.stroke();
  if (v.stir) { /* only while it moves */
    for (let i = 0; i < 3; i++) { const a = v.stir.a + i * 2.1, q = 0.35 + i * 0.2; ctx.globalAlpha = 0.5 * v.stir.k; ctx.lineWidth = 2.4 - i * 0.4; ctx.strokeStyle = '#FFF8EA'; ctx.beginPath(); ctx.ellipse(p.x, p.y, rx * q, ry * q, 0, a, a + 0.8); ctx.stroke(); }
  }
  if (v.ring) { ctx.globalAlpha = 0.6 * (1 - v.ring); ctx.lineWidth = 2; ctx.strokeStyle = '#FFF8EA'; disc(p.x, p.y, rx * mix(0.2, 0.85, v.ring), ry * mix(0.2, 0.85, v.ring)); ctx.stroke(); }
  ctx.restore();
}

/* a rinse: one small splash on the floor of an empty vat, the same size whatever the vat */
export function drawSplash(side, k, small) {
  const p = G.vat[side], r = 30 * Math.sqrt(clamp(k, 0, 1)); if (k <= 0) return; void small;
  ctx.save(); ctx.fillStyle = 'rgba(70,35,60,.22)'; blob(p.x - 2, p.y + 4, r * 1.04); ctx.fill(); ctx.fillStyle = '#FFFBF2'; blob(p.x, p.y, r); ctx.fill();
  ctx.strokeStyle = 'rgba(190,160,140,.5)'; ctx.lineWidth = 1.4; blob(p.x, p.y, r - 3); ctx.stroke(); ctx.restore();
}
function blob(x, y, r) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (1 + 0.09 * Math.sin(a * 5 + 1) + 0.06 * Math.sin(a * 3)); (i ? ctx.lineTo : ctx.moveTo).call(ctx, x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9); } ctx.closePath(); }
/* the small vat of a rinse round: the same baked vat, drawn smaller on the bare clay the bake left in front of it */
const tub = {};
function cut(name, im, x, y, r, soft) { /* a round piece of the picture with a soft edge, in picture units */
  const k = im.width / (G.up ? 752 : 960), key = name + G.up, c = tub[key] || document.createElement('canvas'); if (tub[key]) return c;
  const n = Math.round(r * 2 * k); c.width = c.height = n; const q = c.getContext('2d'); q.drawImage(im, (x - r) * k, (y - r) * k, n, n, 0, 0, n, n); q.globalCompositeOperation = 'destination-in';
  const g = q.createRadialGradient(n / 2, n / 2, n / 2 * soft, n / 2, n / 2, n / 2); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, n, n); return (tub[key] = c);
}
export function drawSmallVat(side) {
  const im = G.up ? IMG.up : IMG.side; if (!im) return; const p = G.vat[side], [vx, vy] = G.up ? [271, 380] : [308, 450], [ex, ey] = G.up ? [360, 560] : [480, 560];
  const bare = cut('bare', im, ex, ey, G.up ? 128 : 112, 0.8), vat = cut('vat', im, vx, vy, 112, 0.93), r = G.up ? 122 : 112, q = 112 * 0.62;
  ctx.drawImage(bare, p.x - r, p.y - r, r * 2, r * 2); ctx.drawImage(vat, p.x - q, p.y - q, q * 2, q * 2);
}

/* ---- jugs ---- */
const GLAZE = { madder: 0, woad: 1, indigo: 2, walnut: 3, cochineal: 4, white: 5 };
function jugCell(name, row, x, y, size, flip) {
  if (!IMG.jugs) return;
  const k = IMG.jugs.width / 540, c = GLAZE[name], sx = 270 + (c - 2.5) * 90 - 45, py = 180 - (1.5 - row) * 90 + 9 - 54;
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(IMG.jugs, sx * k, py * k, 90 * k, 90 * k, -45 * size, -54 * size, 90 * size, 90 * size); ctx.restore();
}
/* tip: 0 standing in its place, 0.5 pouring over the lip, 1 back in its place, empty */
export function drawJug(side, j, dyeName, tip, lift, off) {
  const name = j.kind === 'dye' ? dyeName : 'white', p = G.vat[side], flip = j.kind === 'white', stand = j.half ? 3 : 0;
  if (!(tip > 0 && tip < 1)) { jugCell(name, stand, j.x, j.y - (lift || 0), j.size); return null; }
  const size = Math.max(j.size, 0.62) * (j.half ? 0.72 : 1), at = { x: p.x + (flip ? 1 : -1) * (G.rx + 12), y: p.y - 26 + (off || 0) }, go = tip < 0.35 ? smooth(0, 0.35, tip) : tip > 0.72 ? 1 - smooth(0.72, 1, tip) : 1;
  const x = mix(j.x, at.x, go), y = mix(j.y, at.y, go) - Math.sin(go * Math.PI) * 16, row = tip < 0.26 ? 0 : tip < 0.36 ? 1 : tip < 0.66 ? 2 : tip < 0.76 ? 1 : 0;
  ctx.globalAlpha = 0.25; ctx.fillStyle = '#5A2F55'; disc(x - 12 * go, y + 22 * go + 4, 15 * size, 9 * size); ctx.fill(); ctx.globalAlpha = 1;
  jugCell(name, row, x, y, mix(j.size, size, go), flip && row > 0);
  return tip > 0.33 && tip < 0.7 ? { x: x + (flip ? -1 : 1) * 24 * size, y: y - 4 } : null;
}
/* a stream from a jug's lip into the liquid, thick where it lands */
export function drawStream(side, from, hex, k) {
  const p = G.vat[side], dir = from.x < p.x ? 1 : -1, ex = p.x - dir * G.rx * 0.62, ey = p.y + 8, w = 4.6 * k;
  ctx.fillStyle = hex; ctx.beginPath(); ctx.moveTo(from.x, from.y - w * 0.7);
  ctx.quadraticCurveTo(ex + dir * w * 0.2, from.y - 2, ex + w, ey); ctx.lineTo(ex - w * 1.2, ey); ctx.quadraticCurveTo(ex - dir * w * 1.4, from.y + 6, from.x, from.y + w * 0.7); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,250,240,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(from.x, from.y - w * 0.3); ctx.quadraticCurveTo(ex, from.y - 1, ex + w * 0.2, ey - 4); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,250,240,.5)'; ctx.lineWidth = 1.6; disc(ex, ey, 11 * k, 7 * k); ctx.stroke();
}

/* ---- string ---- */
function hull(ps) { const p = ps.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const h = []; for (const v of q) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], v) <= 0) h.pop(); h.push(v); } h.pop(); return h; }; return p.length < 2 ? p : half(p).concat(half(p.reverse())); }
/* a string passes behind the troughs: what a child reads the mixture from is never covered */
let clear = [];
function twine(path, close) {
  ctx.save(); if (clear.length) { ctx.beginPath(); ctx.rect(-50, -50, G.w + 100, G.h + 100); for (const t of clear) ctx.rect(t.x - 5, t.y - 4, t.w + 10, t.h + 8); ctx.clip('evenodd'); }
  for (const [w, c, dy] of [[4.2, 'rgba(74,32,60,.32)', 3], [3.6, '#8A5B2C', 0], [2.2, '#F0D9A4', -0.4]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = ctx.lineCap = 'round'; ctx.beginPath(); path.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1] + dy) : ctx.moveTo(q[0], q[1] + dy))); if (close) ctx.closePath(); ctx.stroke(); }
  ctx.restore();
}
export function drawBundle(list, tight) {
  const ps = [];
  for (const j of list) for (let a = 0; a < 12; a++) { const q = 21 * j.size / 0.7 * (1 + (1 - tight) * 0.3); ps.push([j.x + Math.cos(a / 12 * TAU) * q, j.y - 5 * j.size + Math.sin(a / 12 * TAU) * q * 0.95]); }
  const h = hull(ps); twine(h, true);
  const k = h.reduce((a, b) => (b[1] > a[1] ? b : a)); twine([[k[0] - 9, k[1] + 8], [k[0], k[1]], [k[0] + 8, k[1] + 9]]); ctx.fillStyle = '#F0D9A4'; disc(k[0], k[1], 3.6, 3.2); ctx.fill();
}
export const drawLasso = path => { if (path.length > 1) twine(path, false); };

/* ---- cloths ---- */
const dyed = new Map();
function clothArt(hex, i) { /* the baked white cloth with one colour soaked into it */
  const key = hex + i; if (dyed.has(key)) return dyed.get(key);
  if (!IMG.cloths) return null;
  const k = IMG.cloths.width / 480, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.round(150 * k); c.height = Math.round(146 * k);
  const put = () => x.drawImage(IMG.cloths, (240 + (i - 1) * 155 - 75) * k, 26 * k, 150 * k, 146 * k, 0, 0, c.width, c.height);
  put(); x.globalCompositeOperation = 'multiply'; x.fillStyle = hex; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; put();
  if (dyed.size > 60) dyed.clear(); dyed.set(key, c); return c;
}
/* a cloth hanging from (x, y): the drawing fills w by h. `flat` lays the judged colour over its middle */
export function drawCloth(x, y, w, h, hex, o) {
  const art = clothArt(hex, o.i || 0), sway = o.sway || 0;
  ctx.save(); ctx.translate(x, y); if (sway) ctx.transform(1, 0, sway, 1, 0, 0);
  if (o.clipY !== undefined) { ctx.beginPath(); ctx.rect(-40, -30, w + 80, o.clipY - y + 30); ctx.clip(); }
  if (art) ctx.drawImage(art, -w * 10 / 130, -h * 6 / 135, w * 150 / 130, h * 146 / 135); else { ctx.fillStyle = hex; ctx.fillRect(0, 0, w, h); }
  if (o.flat) {
    const a = o.flat, m = 7, top = h * 0.14, bot = h * 0.10; ctx.fillStyle = hex;
    for (let i = 0; i < 4; i++) { ctx.globalAlpha = a * [0.25, 0.4, 0.6, 1][i]; const q = m + i * 1.6; ctx.fillRect(q, top + i * 1.6, w - q * 2, h - top - bot - i * 3.2); }
  }
  ctx.restore();
}
/* the pegs that hold it */
export function drawPegs(x, y, w) { for (const q of [0.1, 0.9]) { ctx.save(); ctx.translate(x + w * q, y + 1); ctx.rotate(0.06); ctx.fillStyle = 'rgba(70,30,50,.3)'; ctx.fillRect(-4.4, -4, 5, 15); ctx.fillStyle = '#B98A55'; ctx.fillRect(-2.6, -6, 5.2, 15); ctx.fillStyle = '#E2BD85'; ctx.fillRect(-2.6, -6, 2, 15); ctx.restore(); } }
export function drawPole(x0, x1, y) {
  if (!IMG.props) return; const k = IMG.props.width / 720;
  ctx.globalAlpha = 0.28; ctx.fillStyle = '#5A2F55'; ctx.fillRect(x0 - 24, y + 40, x1 - x0, 6); ctx.globalAlpha = 1;
  ctx.drawImage(IMG.props, 50 * k, 158 * k, 620 * k, 18 * k, x0, y - 9, x1 - x0, 18);
}
export function drops(x, w, y, hex, t, n) { ctx.fillStyle = hex; for (let i = 0; i < n; i++) { const q = (t * 0.0021 + i * 0.37) % 1; ctx.globalAlpha = 1 - q; ctx.beginPath(); ctx.ellipse(x + w * ((i * 0.618) % 1), y + q * q * 46, 1.7, 3.2, 0, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }

/* ---- the yard and its own colours ---- */
const wind = (T, x, k) => Math.sin(T * 0.0011 - x * 0.012) * k + Math.sin(T * 0.0027 - x * 0.03) * k * 0.35;
export function begin() { clear = []; ctx.setTransform(G.d * G.s, 0, 0, G.d * G.s, 0, 0); ctx.globalAlpha = 1; }
/* the two still pictures, the gate and the yard, each scaled once to this screen and kept, so a door opens without a wait */
const kept = { gate: { key: '' }, yard: { key: '' } };
function still(name, im, x, y, w, h, ground) {
  const K = kept[name], key = im.src + G.W + 'x' + G.H + 'x' + G.d;
  if (K.key !== key) { const o = K.c = K.c || document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const c = o.getContext('2d'), k = G.d * G.s; c.setTransform(k, 0, 0, k, 0, 0); c.imageSmoothingQuality = 'high'; c.fillStyle = ground; c.fillRect(0, 0, G.w, G.h); c.drawImage(im, x, y, w, h); K.key = key; }
  return K.c;
}
function yardStill(im) { const [pw, ph, vx, vy] = G.up ? [752, 960, 376, 380] : [960, 900, 480, 450]; return still('yard', im, G.cx - vx, G.vy - vy, pw, ph, '#D8B384'); }
/* `made` hangs on the two far ropes; `base` is the place of its first cloth; the last two are still on their way while `young` < 1 */
export function drawYard(made, T, base, young) {
  const im = G.up ? IMG.up : IMG.side;
  if (!im) { ctx.fillStyle = '#E9CDA6'; ctx.fillRect(0, 0, G.w, G.h); return; }
  ctx.drawImage(yardStill(im), 0, 0, G.w, G.h); ctx.imageSmoothingQuality = 'high';
  /* your own cloths on the two far ropes, each laying its colour on the ground */
  const ropes = G.up ? [[-262, 296, 0.02], [-340, 296, -0.02]] : [[-178, 420, 0.009], [-281, 440, -0.01]];
  const slots = [], pitch = 64, n = Math.floor(Math.min(G.w - 16, ropes[0][1] * 2) / pitch);
  for (const [dy, , slope] of ropes) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * pitch; slots.push([G.cx + x - 28, G.vy + dy - slope * x + (G.up ? 6 : 8) * (1 - Math.pow(x / 300, 2)), slots.length]); }
  const list = made.slice(-slots.length), first = base + made.length - list.length, on = list.map((hex, i) => { const q = slots[(first + i) % slots.length], from = i - list.length + 2, c = young < 1 && from >= 0 ? G.cloth[from ? 'right' : 'left'] : null, e = c ? smooth(0, 1, young) : 1; return [c ? [mix(c.x, q[0], e), mix(c.y, q[1], e), q[2]] : q, hex, c ? mix(c.w, 57, e) : 57, c ? mix(c.h, 60, e) : 60]; }).filter(q => q[0][1] > -50);
  ctx.globalCompositeOperation = 'multiply';
  for (const [[x, y], hex] of on) { ctx.globalAlpha = 0.42; ctx.fillStyle = hex; const k = wind(T, x, 3); ctx.beginPath(); ctx.moveTo(x - 62 + k, y + 58); ctx.lineTo(x - 8 + k, y + 56); ctx.lineTo(x - 22 + k * 2, y + 92); ctx.lineTo(x - 78 + k * 2, y + 94); ctx.closePath(); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  for (const [[x, y, i], hex, w, h] of on) { drawCloth(x, y, w, h, hex, { i: i % 3, sway: wind(T, x, 0.045) }); }
}
/* the yard from its gate: every place on the ropes, the far ones first; `made` hangs from the middle outwards */
export function drawGate(made, T, base, calm) {
  const im = G.up ? IMG.gateUp : IMG.gateSide, P = G.up ? PLACES.up : PLACES.side, w0 = G.up ? 412 : 915, h0 = G.up ? 915 : 412, k = Math.max(G.w / (w0 + 40), G.h / (h0 + 40), G.up ? 1 : 1);
  const gx = G.cx - w0 / 2 * k, gy = G.h / 2 - h0 / 2 * k;
  if (im) ctx.drawImage(still('gate', im, gx - 24 * k, gy - 24 * k, (w0 + 48) * k, (h0 + 48) * k, '#E9CDA6'), 0, 0, G.w, G.h);
  ctx.save(); ctx.translate(gx, gy); ctx.scale(k, k);
  if (!im) { ctx.fillStyle = '#E9CDA6'; ctx.fillRect(-400, -400, 2000, 2000); }
  const list = made.slice(-P.length).map((hex, i) => ({ hex, p: P[P.order[(base + Math.max(0, made.length - P.length) + i) % P.length]], i })).sort((a, b) => b.p.r - a.p.r || a.i - b.i), time = calm ? 0 : T;
  ctx.globalCompositeOperation = 'multiply';
  for (const { hex, p } of list) { ctx.globalAlpha = 0.5; ctx.fillStyle = hex; ctx.beginPath(); p.s.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); ctx.closePath(); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  for (const { hex, p, i } of list) { const [a, b, , d] = p.q; drawCloth(a[0], a[1], b[0] - a[0], d[1] - a[1], hex, { i: i % 3, sway: wind(time, a[0] * 1.4 + p.r * 90, 0.16) }); }
  ctx.restore();
}

/* ---- DOES IT SCALE: a white sheet laid over the yard, and the story laid out on it ---- */
const DEMO_MODELS = Object.freeze({
  dry: { kind: 'clock', things: 4, each: 2, total: 2, unit: 'hours' },
  boil: { kind: 'clock', things: 3, each: 10, total: 10, unit: 'minutes' },
  sun: { kind: 'clock', things: 3, each: 5, total: 5, unit: 'days' },
  song: { kind: 'clock', things: 6, each: 4, total: 4, unit: 'minutes' },
  heat: { kind: 'affine', fixed: 10, per: 2, jugs: 10, total: 30 },
  area: { kind: 'tiles', small: 1, big: 2, total: 4 },
  square: { kind: 'tiles', small: 2, big: 4, total: 16 },
  dyers: { kind: 'rows', rows: 5, per: 3, total: 15 },
  jugs: { kind: 'rows', rows: 5, per: 3, total: 15 },
  rope: { kind: 'rows', rows: 5, per: 2, total: 10 },
  basket: { kind: 'rows', rows: 7, per: 5, total: 35 },
  age: { kind: 'gap', from: [20, 10], to: [30, 20], gap: 10 },
  walk: { kind: 'rows', rows: 4, per: 3, total: 12 }
});
export function demoModel(id) { return DEMO_MODELS[id] ? Object.assign({}, DEMO_MODELS[id]) : null; }
const PROP = { hat: 0, pot: 1, basket: 2, skein: 3, coil: 4, weight: 5, folded: 6, stone: 7 };
function prop(c, name, x, y, size) {
  if (name === 'jug') { if (!IMG.jugs) return; const k = IMG.jugs.width / 540; c.drawImage(IMG.jugs, 0, (45 + 9 - 54) * k, 90 * k, 90 * k, x - 45 * size, y - 54 * size, 90 * size, 90 * size); return; }
  if (!IMG.props) return; const k = IMG.props.width / 720, i = PROP[name];
  c.drawImage(IMG.props, i * 90 * k, 12 * k, 90 * k, 90 * k, x - 45 * size, y - 54 * size, 90 * size, 90 * size);
}
/* one round clock for all: a dish with as many marks as there are hours, filling as they pass */
function dish(c, x, y, r, total, q) {
  c.fillStyle = 'rgba(90,47,85,.25)'; c.beginPath(); c.ellipse(x - 5, y + 6, r, r * 0.92, 0, 0, TAU); c.fill();
  c.fillStyle = '#C9714A'; c.beginPath(); c.ellipse(x, y, r, r * 0.92, 0, 0, TAU); c.fill(); c.fillStyle = '#FBEBD0'; c.beginPath(); c.ellipse(x, y, r - 4, r * 0.92 - 4, 0, 0, TAU); c.fill();
  c.fillStyle = '#EDB72B'; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, r - 6, r * 0.92 - 6, 0, -TAU / 4, -TAU / 4 + TAU * Math.min(0.9999, q)); c.closePath(); if (q > 0) c.fill();
  c.strokeStyle = '#5B3A2A'; c.lineWidth = 2; for (let i = 0; i < total; i++) { const a = -TAU / 4 + i / total * TAU; c.beginPath(); c.moveTo(x + Math.cos(a) * (r - 11), y + Math.sin(a) * (r - 11) * 0.92); c.lineTo(x + Math.cos(a) * (r - 5), y + Math.sin(a) * (r - 5) * 0.92); c.stroke(); }
}
const blend = (a, b, t) => { const h = i => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0'); return '#' + h(1) + h(3) + h(5); };
export function drawSheet(b) { if (IMG.sheet) ctx.drawImage(IMG.sheet, b.x - b.w * 20 / 440, b.y - b.h * 20 / 330, b.w * 480 / 440, b.h * 370 / 330); }
/* c is the demo's own canvas in CSS pixels, W by H; the count of things and their pace are the model's */
export function drawDemo(c, W, H, id, p) {
  const m = DEMO_MODELS[id], q = clamp(p, 0, 1); c.clearRect(0, 0, W, H); if (!m) return null;
  const hold = ctx; ctx = c; /* the cloth drawing works on either canvas */
  if (m.kind === 'clock') {
    const r = Math.min(H * 0.17, 34); dish(c, W / 2, r + 5, r, m.total, q);
    const top = r * 2 + 14, w = Math.min((W - 10) / m.things, 92), x0 = (W - w * m.things) / 2, z = Math.min(w / 62, (H - top) / 74);
    if (id === 'dry' || id === 'sun') { twine([[x0 - 6, top + 4], [W / 2, top + 9], [x0 + w * m.things + 6, top + 4]]); }
    for (let i = 0; i < m.things; i++) {
      const x = x0 + w * (i + 0.5);
      if (id === 'dry') { const h = Math.min(H - top - 12, w * 1.05); drawCloth(x - w * 0.43, top + 5, w * 0.86, h, blend('#5E2027', '#C4514A', q), { i: i % 3 }); if (q < 0.9) drops(x - w * 0.3, w * 0.6, top + h, '#8e2a2a', q * 1600 + i * 90, 3); }
      else if (id === 'sun') { const h = Math.min(H - top - 12, w * 0.95); drawCloth(x - w * 0.43, top + 5, w * 0.86, h, blend('#27406E', '#B9C4D6', q), { i: i % 3 }); }
      else if (id === 'boil') { prop(c, 'pot', x, top + (H - top) * 0.58, z); if (q > 0.98) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let b = 0; b < 6; b++) { c.beginPath(); c.ellipse(x + Math.cos(b * 1.1) * 12 * z, top + (H - top) * 0.58 - 14 * z + Math.sin(b * 1.7) * 7 * z, 3.4 * z, 3 * z, 0, 0, TAU); c.fill(); } } else { c.fillStyle = 'rgba(255,255,255,.7)'; for (let b = 0; b < q * 5; b++) { c.beginPath(); c.arc(x + Math.cos(b * 2.1) * 10 * z, top + (H - top) * 0.58 - 14 * z + Math.sin(b * 2.4) * 5 * z, 1.6 * z, 0, TAU); c.fill(); } } }
      else { const y = top + (H - top) * 0.62 + (q < 1 ? Math.sin(q * 25 + i) * 2 : 0); prop(c, 'hat', x, y, z); c.strokeStyle = '#243B8F'; c.lineWidth = 2; for (let b = 1; b <= 2; b++) { const a = (q * 6 + b * 0.5) % 1; if (q < 1) { c.globalAlpha = 1 - a; c.beginPath(); c.ellipse(x, y - 12 * z, (24 + a * 14) * z, (20 + a * 12) * z, 0, -2.4, -0.7); c.stroke(); c.globalAlpha = 1; } } }
    }
  } else if (m.kind === 'affine') {
    /* the ten minutes of fire once, then two for each jug */
    const shown = (m.fixed + m.per * m.jugs) * q, z = Math.min(1.25, H / 170); prop(c, 'pot', W * 0.12, H * 0.4, z);
    const bx = W * 0.27, bw = W * 0.7 / 10;
    for (let i = 0; i < m.fixed; i++) { c.fillStyle = i < shown ? '#EDB72B' : '#E3D3B8'; c.beginPath(); c.ellipse(bx + bw * (i + 0.5), H * 0.28, bw * 0.34, bw * 0.32, 0, 0, TAU); c.fill(); if (i < shown) { c.strokeStyle = '#B87A10'; c.lineWidth = 1.5; c.stroke(); } }
    for (let i = 0; i < m.jugs; i++) { c.globalAlpha = shown >= m.fixed + i * m.per + 0.01 ? 1 : 0.28; prop(c, 'jug', bx + bw * (i + 0.5), H * 0.62, bw / 58); c.globalAlpha = 1;
      for (let k = 0; k < m.per; k++) { const on = shown >= m.fixed + i * m.per + k + 0.5; c.fillStyle = on ? '#EDB72B' : '#E3D3B8'; c.beginPath(); c.ellipse(bx + bw * (i + 0.5), H * 0.8 + k * bw * 0.72, bw * 0.3, bw * 0.28, 0, 0, TAU); c.fill(); if (on) { c.strokeStyle = '#B87A10'; c.lineWidth = 1.5; c.stroke(); } } }
  } else if (m.kind === 'tiles') {
    const cell = Math.floor(Math.min(W * 0.5 / m.big, H * 0.84 / m.big)), x0 = Math.round(W * 0.09), y0 = Math.round((H - cell * m.big) / 2), sy = y0 + cell * (m.big - m.small), bx = Math.round(W * 0.42), shown = Math.round(m.total * q);
    const tile = (x, y, on) => { c.fillStyle = on ? 'rgba(90,47,85,.28)' : 'rgba(0,0,0,0)'; if (on) { c.fillRect(x - 3, y + 4, cell - 3, cell - 3); const g = c.createLinearGradient(x, y, x + cell, y + cell); g.addColorStop(0, '#C74A44'); g.addColorStop(1, '#A4302E'); c.fillStyle = g; c.fillRect(x + 1.5, y + 1.5, cell - 3, cell - 3); c.strokeStyle = 'rgba(255,240,220,.55)'; c.lineWidth = 1.2; c.setLineDash([4, 3]); c.strokeRect(x + 5, y + 5, cell - 10, cell - 10); c.setLineDash([]); } else { c.strokeStyle = '#B99B7E'; c.lineWidth = 1.5; c.setLineDash([5, 4]); c.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3); c.setLineDash([]); } };
    for (let i = 0; i < m.small * m.small; i++) tile(x0 + (i % m.small) * cell, sy + Math.floor(i / m.small) * cell, true);
    for (let i = 0; i < m.total; i++) tile(bx + (i % m.big) * cell, y0 + Math.floor(i / m.big) * cell, i < shown);
  } else if (m.kind === 'rows') {
    const [head, item] = { dyers: ['hat', 'folded'], jugs: ['jug', 'folded'], rope: ['coil', 'weight'], basket: ['basket', 'skein'], walk: ['hat', 'stone'] }[id], n = Math.max(1, Math.round(m.rows * q)), ph = Math.min(H / m.rows, 62), pw = Math.min(W * 0.92 / (m.per + 1.5), ph * 1.35), z = Math.min(ph / 58, pw / 60), x0 = (W - pw * (m.per + 0.7)) / 2, y0 = (H - ph * m.rows) / 2;
    for (let r = 0; r < n; r++) { const y = y0 + ph * (r + 0.66); if (id === 'walk') dish(c, x0, y - 8, ph * 0.3, 4, (r + 1) / 4); else prop(c, head, x0, y, z); for (let k = 0; k < m.per; k++) prop(c, item, x0 + pw * (k + 1.2), y, z); }
  } else if (m.kind === 'gap') {
    /* two hats going along one marked rope: the string between them keeps its length */
    const sc = (W - 40) / 40, y = H * 0.62, a = 20 + mix(m.from[0], m.to[0], q) * sc, b = 20 + mix(m.from[1], m.to[1], q) * sc, z = Math.min(1.1, H / 150);
    twine([[14, y], [W - 14, y]]); for (let i = 0; i <= 4; i++) { c.fillStyle = '#5B3A2A'; c.fillRect(20 + i * 10 * sc - 1.5, y - 8, 3, 16); }
    c.strokeStyle = '#B8322E'; c.lineWidth = 3; c.beginPath(); c.moveTo(b, y - 44 * z); c.lineTo(a, y - 44 * z); c.moveTo(b, y - 50 * z); c.lineTo(b, y - 38 * z); c.moveTo(a, y - 50 * z); c.lineTo(a, y - 38 * z); c.stroke();
    prop(c, 'hat', a, y + 4, z); prop(c, 'hat', b, y + 4, z * 0.8);
  }
  ctx = hold; return m;
}

/* a measuring trough: the same length at both vats, dye and white in their shares (rounds the engine deals as amounts, not units) */
export function troughOf(side) { const p = G.vat[side], w = G.up ? 170 : 150; return { x: p.x - w / 2, y: G.up ? G.vy + G.ry + 22 : G.vy - G.ry - 40, w, h: 13 }; }
export function drawTrough(side, dyeHex, share) {
  const t = troughOf(side), cut = t.w * share;
  clear.push(t);
  ctx.fillStyle = 'rgba(90,47,85,.3)'; ctx.beginPath(); ctx.roundRect(t.x - 8, t.y + 1, t.w + 6, t.h + 8, 9); ctx.fill();
  const g = ctx.createLinearGradient(0, t.y - 4, 0, t.y + t.h + 4); g.addColorStop(0, '#F4E6CC'); g.addColorStop(1, '#BF9E78'); ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(t.x - 5, t.y - 4, t.w + 10, t.h + 8, 8); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(t.x, t.y, t.w, t.h); ctx.fillStyle = dyeHex; ctx.fillRect(t.x, t.y, cut, t.h);
  ctx.fillStyle = 'rgba(60,20,40,.28)'; ctx.fillRect(t.x, t.y, t.w, 2.4);
}
/* the name on a wet cloth over the gate, held by a rope of its own */
export function drawTitle(T, calm) {
  if (!IMG.title) return; const w = G.up ? Math.min(268, G.w * 0.66) : 330, h = w * IMG.title.height / IMG.title.width, x = G.up ? G.cx : G.w * 0.3, y = G.up ? 66 + G.e * 0.1 : 44 + G.e * 0.2, sag = 10, p = [];
  for (let i = 0; i <= 24; i++) { const q = i / 24; p.push([q * (G.w + 40) - 20, y - 6 + (G.up ? sag : 14) * 4 * q * (1 - q) - 8]); } twine(p, false);
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, calm ? 0 : wind(T, 0, 0.014), 1, 0, 0); ctx.drawImage(IMG.title, -w / 2, 0, w, h); ctx.restore(); drawPegs(x - w * 0.47, y + 4, w * 0.94);
}
export const context = () => ctx;
/* before the first round, while the gate is up: each picture drawn once and the paint worked once, so the first pour starts smooth */
export function warm(lut) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64;
  for (const k in IMG) x.drawImage(IMG[k], 0, 0, 64, 64);
  const im = G.up ? IMG.up : IMG.side; if (im) x.drawImage(yardStill(im), 0, 0, 64, 64);
  for (const s of ['left', 'right']) for (let i = 0; i < 6; i++) paintLiquid(s, [[2, 1]], lut, i < 3 ? i / 3 : 1, i * 90, 1);
}
