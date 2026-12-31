/* GLIMPSE's things, drawn (plans/glimpse/HANDOFF-GLIMPSE.md sections 3.8, 4 and 6): the fireflies, the wooden tray, the loops of
 * light, the river stones a child answers with, the doors' pools and the title. Canvas only; nothing here knows a rule, main.js
 * hands in every number.
 *
 * A firefly is one picture made once and copied for every light, never a blur made on the frame: its body is exactly the round the
 * engine asked for (2 r S across), with a crisp heart; the halo lies outside the body and stops short of twice its width, so the
 * two swarms never light each other's field. A field is a unit square drawn at a scale S from an offset (ox, oy).
 */
import { PALETTE } from './sprites.js?v=20261229a';
import { art } from './meadow.js?v=20261229a';

const BODY = 96, SPAN = 208;
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const KIND = {
  blue: { body: PALETTE[4], edge: '#6db4ff', heart: PALETTE[3], air: '74,144,217' },
  amber: { body: PALETTE[7], edge: '#ffdf94', heart: '#fffaea', air: '255,190,80' }
};
/* one light. `shaped`: when the settings ask for more contrast, amber is a long lantern and no longer round, the same area */
export function lightOf(kind, shaped = false) {
  const c = canvasOf(SPAN, SPAN), x = c.getContext('2d'), m = SPAN / 2, K = KIND[kind], R = BODY / 2;
  const halo = x.createRadialGradient(m, m, R * 0.8, m, m, R * 2.1);
  halo.addColorStop(0, 'rgba(' + K.air + ',.50)'); halo.addColorStop(0.4, 'rgba(' + K.air + ',.17)'); halo.addColorStop(1, 'rgba(' + K.air + ',0)');
  x.fillStyle = halo; x.fillRect(0, 0, SPAN, SPAN);
  const rx = shaped && kind === 'amber' ? R * 0.74 : R, ry = shaped && kind === 'amber' ? R * 1.34 : R;
  const g = x.createRadialGradient(m, m, 0, m, m, R);
  g.addColorStop(0, K.heart); g.addColorStop(0.26, K.heart); g.addColorStop(0.40, K.edge); g.addColorStop(0.66, K.body); g.addColorStop(0.90, K.body); g.addColorStop(1, K.edge);
  x.save(); x.translate(m, m); x.scale(rx / R, ry / R); x.translate(-m, -m);
  x.fillStyle = g; x.beginPath(); x.arc(m, m, R, 0, 7); x.fill(); x.restore();
  c.dataset.kind = kind;
  return c;
}

/* the canvas at its CSS width in device pixels; returns the context and the meadow's width in CSS pixels */
export function fitMeadow(canvas) {
  const W = canvas.clientWidth, dpr = Math.max(1, Math.round(window.devicePixelRatio || 1));
  if (canvas.width !== W * dpr) { canvas.width = W * dpr; canvas.height = W * dpr; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  return { ctx, W };
}

/* nothing in the gap but the night behind it */
export function drawNight(ctx, W) { ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, W); }

/* fireflies at their places (x, y and r in a unit field drawn at scale S from ox, oy) */
export function drawFireflies(ctx, S, dots, glow, alpha = 1, ox = 0, oy = 0) {
  const k = SPAN / BODY;
  for (const d of dots) {
    const size = Math.max(6, 2 * d.r * S) * k;
    ctx.globalAlpha = alpha * (d.a === undefined ? 1 : d.a);
    ctx.drawImage(glow, ox + d.x * S - size / 2, oy + d.y * S - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}

/* the tray the dots stand in: arrange put dot i in hollow i, so the first hollow's centre is the first dot's and the others step
   from it; with `lightEmpty` the hollows no firefly holds glow (FRAME's complement at the reveal) */
export function drawFrame(ctx, S, dots, step, lightEmpty = false, ox = 0, oy = 0) {
  if (!dots.length) return;
  const cell = step * S, x0 = ox + dots[0].x * S, y0 = oy + dots[0].y * S, pic = art('tray');
  ctx.globalAlpha = 1;
  if (pic) ctx.drawImage(pic, x0 - cell, y0 - cell, cell * 6, cell * 3);
  if (!lightEmpty) return;
  for (let i = dots.length; i < 10; i++) {
    const cx = x0 + (i % 5) * cell, cy = y0 + Math.floor(i / 5) * cell, g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cell * 0.44);
    g.addColorStop(0, 'rgba(255,190,84,.96)'); g.addColorStop(0.55, 'rgba(226,146,52,.88)'); g.addColorStop(0.92, 'rgba(150,84,30,.70)'); g.addColorStop(1, 'rgba(150,84,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, cell * 0.44, 0, 7); ctx.fill();
  }
}

/* a thin loop of light round some of the dots, drawn as far as p (0 to 1), and the number it holds beside it */
export function drawLoop(ctx, S, dots, p, ox, oy, colour, label) {
  if (!dots.length || p <= 0) return;
  const pts = [], pad = 0.021;
  for (const d of dots) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, q = d.r + pad; pts.push([ox + (d.x + Math.cos(a) * q) * S, oy + (d.y + Math.sin(a) * q) * S]); }
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = list => { const h = []; for (const q of list) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  const hull = half(pts).concat(half(pts.slice().reverse()));
  let len = 0; const at = [0];
  for (let i = 1; i <= hull.length; i++) { const a = hull[i - 1], b = hull[i % hull.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); at.push(len); }
  const path = () => {
    ctx.beginPath(); ctx.moveTo(hull[0][0], hull[0][1]);
    for (let i = 1; i <= hull.length; i++) {
      const a = hull[i - 1], b = hull[i % hull.length], left = len * p - at[i - 1];
      if (left <= 0) break;
      const k = Math.min(1, left / (at[i] - at[i - 1] || 1)); ctx.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
    }
    if (p >= 1) ctx.closePath();
  };
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = colour;
  ctx.globalAlpha = 0.16; ctx.lineWidth = 9; path(); ctx.stroke();
  ctx.globalAlpha = 0.30; ctx.lineWidth = 5; path(); ctx.stroke();
  ctx.globalAlpha = 0.95; ctx.lineWidth = 1.8; path(); ctx.stroke();
  if (label !== undefined && p >= 1) {
    const x1 = Math.max(...hull.map(q => q[0])), y0 = Math.min(...hull.map(q => q[1])), y1 = Math.max(...hull.map(q => q[1])), size = Math.round(S * 0.075) + 8, room = x1 + size * 1.1 < ox + S;
    ctx.globalAlpha = 1; ctx.font = size + 'px "Meadow Pencil", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f4ecd2'; ctx.shadowColor = '#0c1230'; ctx.shadowBlur = 6;
    ctx.fillText(String(label), room ? x1 + size * 0.62 : Math.min(...hull.map(q => q[0])) - size * 0.62, (y0 + y1) / 2);
  }
  ctx.restore();
}

const small = (w, h) => {
  const dpr = Math.max(1, Math.round(window.devicePixelRatio || 1)), c = canvasOf(w * dpr, h * dpr);
  c.style.width = w + 'px'; c.style.height = h + 'px';
  c.setAttribute('aria-hidden', 'true');
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { c, ctx };
};
/* a dot worn into the stone: dark, with a lit lower lip */
const pit = (ctx, x, y, r) => {
  ctx.fillStyle = 'rgba(255,255,255,.42)'; ctx.beginPath(); ctx.arc(x, y + r * 0.3, r, 0, 7); ctx.fill();
  ctx.fillStyle = '#23264a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
};

/* a stone's dot pattern: n dots as a dice face (six or fewer) or a ten frame, drawn small, so a pre reader can answer (GL7) */
export function padPattern(n, px = 28) {
  const { c, ctx } = small(px, px);
  const DICE = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  if (n === 0 || n > 6) {
    ctx.strokeStyle = 'rgba(35,38,74,.55)'; ctx.lineWidth = px / 26;
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(px * (0.11 + 0.196 * (i % 5)), px * (0.34 + 0.32 * Math.floor(i / 5)), px * 0.082, 0, 7); ctx.stroke(); }
  }
  if (n <= 6) for (const [a, b] of DICE[n]) pit(ctx, px / 2 + a * px * 0.29, px / 2 + b * px * 0.29, px * 0.098);
  else for (let i = 0; i < n; i++) pit(ctx, px * (0.11 + 0.196 * (i % 5)), px * (0.34 + 0.32 * Math.floor(i / 5)), px * 0.082);
  c.dataset.dots = String(n);
  return c;
}

/* SPREAD's stones: a heavier left, the same, a heavier right, as pictures of the two swarms, the heavier one larger */
export function padSymbol(value, px = 46) {
  const { c, ctx } = small(px, px);
  const swarm = (cx, n, colour, line) => {
    for (let i = 0; i < n; i++) {
      const x = cx + (i % 2 ? 1 : -1) * px * 0.095, y = px * 0.5 + (Math.floor(i / 2) - (Math.ceil(n / 2) - 1) / 2) * px * 0.2;
      ctx.beginPath(); ctx.arc(x, y, px * 0.075, 0, 7); ctx.fillStyle = colour; ctx.fill(); ctx.lineWidth = px * 0.032; ctx.strokeStyle = line; ctx.stroke();
    }
  };
  swarm(px * 0.24, value === 'left' ? 6 : value === 'same' ? 4 : 2, '#2f6fbe', '#1d2347');
  swarm(px * 0.76, value === 'right' ? 6 : value === 'same' ? 4 : 2, '#ffcb5c', '#4a2f1c');
  ctx.strokeStyle = 'rgba(35,38,74,.8)'; ctx.lineWidth = px * 0.04; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px * 0.5, px * 0.2); ctx.lineTo(px * 0.5, px * 0.8); ctx.stroke();
  c.dataset.symbol = value;
  return c;
}

/* a door's picture, one per mode: a pool in a ring of stones, and in it the lights of that game: a few fireflies; two groups, each
   in its loop; the tray with six; a close swarm and a wide one */
const DOORS = {
  flash: { blue: [[0.40, 0.36, 0.050], [0.62, 0.45, 0.056], [0.44, 0.62, 0.052]] },
  groups: { blue: [[0.27, 0.38, 0.036], [0.39, 0.38, 0.036], [0.33, 0.48, 0.036], [0.27, 0.58, 0.036], [0.39, 0.58, 0.036], [0.64, 0.40, 0.036], [0.71, 0.50, 0.036], [0.64, 0.60, 0.036]], loops: [[0, 5], [5, 8]] },
  frame: { tray: [0.292, 0.445, 0.104], n: 6 },
  spread: { blue: [[0.27, 0.45, 0.034], [0.35, 0.40, 0.034], [0.36, 0.52, 0.034], [0.28, 0.56, 0.034]], amber: [[0.57, 0.31, 0.034], [0.73, 0.40, 0.034], [0.60, 0.56, 0.034], [0.72, 0.66, 0.034]] }
};
export function doorPicture(mode, index, px, lights) {
  const { c, ctx } = small(px, px), D = DOORS[mode], back = art('up'), ring = art('basins');
  ctx.save();
  ctx.beginPath(); ctx.arc(px / 2, px * 0.49, px * 0.36, 0, 7); ctx.clip();
  /* everything in a pool stands clear of its stones */
  ctx.fillStyle = '#1b2c55'; ctx.fillRect(0, 0, px, px);
  /* the still water of the pond, from the place's own picture */
  if (back) ctx.drawImage(back, 300, 452, 460, 92, 0, px * 0.12, px, px * 0.76);
  const deep = ctx.createRadialGradient(px / 2, px * 0.52, 0, px / 2, px * 0.5, px * 0.38);
  deep.addColorStop(0, 'rgba(18,20,54,.35)'); deep.addColorStop(1, 'rgba(10,14,38,.80)'); ctx.fillStyle = deep; ctx.fillRect(0, 0, px, px);
  ctx.translate(px * 0.5, px * 0.49); ctx.scale(0.80, 0.80); ctx.translate(-px * 0.5, -px * 0.49);
  const draw = (list, kind) => {
    for (const [x, y, r] of list) { const R = r * px * 4.6, g = ctx.createRadialGradient(x * px, y * px, 0, x * px, y * px, R); g.addColorStop(0, kind === 'amber' ? 'rgba(255,190,80,.40)' : 'rgba(86,156,235,.42)'); g.addColorStop(1, 'rgba(40,80,170,0)'); ctx.fillStyle = g; ctx.fillRect(x * px - R, y * px - R, 2 * R, 2 * R); }
    drawFireflies(ctx, px, list.map(([x, y, r]) => ({ x, y, r })), lights[kind]);
  };
  if (D.tray) {
    const dots = Array.from({ length: D.n }, (_, i) => ({ x: D.tray[0] + (i % 5) * D.tray[2], y: D.tray[1] + Math.floor(i / 5) * D.tray[2], r: 0.034 }));
    drawFrame(ctx, px, dots, D.tray[2]); drawFireflies(ctx, px, dots, lights.blue);
  }
  if (D.blue) draw(D.blue, 'blue');
  if (D.amber) draw(D.amber, 'amber');
  if (D.loops) for (const [a, b] of D.loops) drawLoop(ctx, px, D.blue.slice(a, b).map(([x, y, r]) => ({ x, y, r })), 1, 0, 0, '#bfe0ff');
  ctx.restore();
  if (ring) ctx.drawImage(ring, (index % 2) * 400, Math.floor(index / 2) * 400, 400, 400, 0, 0, px, px);
  c.dataset.door = mode;
  return c;
}

/* the name's letters as lines of points: capital height 0.24, small letters 0.15 on the line at 0.24 */
const bow = (cx, cy, rx, ry, a, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
export const TITLE = [
  bow(0.110, 0.125, 0.105, 0.115, -42, -330, 26).concat([[0.214, 0.135], [0.128, 0.135]]),
  [[0.268, 0], [0.268, 0.24]],
  [[0.330, 0.095], [0.330, 0.24]], [[0.330, 0.030], [0.331, 0.031]],
  [[0.392, 0.24], [0.392, 0.095]], bow(0.4275, 0.140, 0.0355, 0.045, 180, 360).concat([[0.463, 0.24]]), bow(0.4985, 0.140, 0.0355, 0.045, 180, 360).concat([[0.534, 0.24]]),
  [[0.596, 0.092], [0.596, 0.335]], bow(0.652, 0.167, 0.056, 0.073, 200, 520, 26),
  bow(0.795, 0.128, 0.042, 0.036, -35, -270, 14).concat(bow(0.793, 0.203, 0.044, 0.038, -90, 145, 14)),
  [[0.892, 0.165], [0.996, 0.165]].concat(bow(0.944, 0.167, 0.053, 0.073, 0, -318, 24))
];
/* the title, written in small lights: `strokes` are lines of points in a box 0 to 1, laid as evenly spaced fireflies */
export function drawTitle(canvas, width, strokes, light, amber) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), h = Math.round(width * 0.36);
  canvas.width = width * dpr; canvas.height = h * dpr; canvas.style.width = width + 'px'; canvas.style.height = h + 'px';
  const x = canvas.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const all = strokes.flat().map(p => p[0]), lo = Math.min(...all), hi = Math.max(...all), k = width * 0.94 / (hi - lo), gap = width * 0.0185, at = p => [width * 0.03 + (p[0] - lo) * k, h * 0.07 + p[1] * k], dots = [];
  for (const line of strokes) {
    let left = 0, a = at(line[0]); dots.push(a);
    for (let i = 1; i < line.length; i++) {
      const b = at(line[i]), d = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = gap - left;
      while (t <= d) { dots.push([a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d]); t += gap; }
      left = (left + d) % gap; a = b;
    }
  }
  dots.forEach(([px, py], i) => { const warm = i % 11 === 4, s = width * (warm ? 0.0125 : 0.0105 + 0.002 * Math.sin(i * 2.4)) * 2 * 208 / 96; x.drawImage(warm ? amber : light, px - s / 2, py - s / 2, s, s); });
  return dots.length;
}
