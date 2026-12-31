/* THE AIR: kites, tails and bows, all led by one wind. The kite of this run waits at the window and gets a bow for every
 * round, set along its tail at the place the fraction names, so the tail is a number line: 0 at the kite, the whole at the
 * tassel. shelf.js uses the same hands for the sky.
 */
import { ART, KITE_CELL, BOW_CELL } from './art.js?v=20261229a';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
export const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
/* one wind for everything that moves: a slow breath with a gust now and then, about -1 to 1 */
export const wind = t => 0.55 * Math.sin(t * 0.83) + 0.3 * Math.sin(t * 1.71 + 1.3) + 0.22 * Math.sin(t * 0.31 + 4) * Math.sin(t * 2.9);

export function drawKite(c, shape, paper, x, y, size, turn) {
  if (!ART.kites) return;
  c.save(); c.translate(x, y); c.rotate(turn); c.imageSmoothingQuality = 'high';
  c.drawImage(ART.kites, shape * KITE_CELL, paper * KITE_CELL, KITE_CELL, KITE_CELL, -size / 2, -size / 2, size, size); c.restore();
}

/* a cord through four points, moved by the wind, measured along its length: at(u), u from 0 to 1, gives x, y and its lean */
export function cord(p, t, swing, phase = 0) {
  const n = 40, pts = [], len = [0], w = wind(t);
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u, s = swing * Math.sin(Math.PI * u * 0.92) * (0.6 * w + 0.7 * Math.sin(t * 2.3 - u * 6 + phase));
    pts.push([a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0] + s * 0.45, a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1] + s]);
    if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  }
  const all = len[n];
  return { pts, all, at(u) {
    const want = clamp(u, 0, 1) * all; let i = 1; while (i < n && len[i] < want) i++;
    const f = (want - len[i - 1]) / Math.max(0.001, len[i] - len[i - 1]), A = pts[i - 1], B = pts[i];
    return { x: mix(A[0], B[0], f), y: mix(A[1], B[1], f), a: Math.atan2(B[1] - A[1], B[0] - A[0]) };
  } };
}
export function drawCord(c, k, upto = 1, width = 1.8) {
  if (upto <= 0) return;
  c.lineCap = 'round'; c.lineJoin = 'round';
  const m = Math.max(1, Math.round((k.pts.length - 1) * upto));
  for (const [col, wd, o] of [['rgba(28,63,115,.5)', width + 1.2, 0.6], ['#fff8e6', width, 0]]) {
    c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(k.pts[0][0], k.pts[0][1] + o);
    for (let i = 1; i <= m; i++) c.lineTo(k.pts[i][0], k.pts[i][1] + o);
    c.stroke();
  }
}
export function drawBow(c, hue, x, y, size, turn) {
  if (!ART.bows) return;
  c.save(); c.translate(x, y); c.rotate(turn); c.drawImage(ART.bows, hue * BOW_CELL, 0, BOW_CELL, BOW_CELL, -size / 2, -size / 2, size, size); c.restore();
}
/* the bows on a cord; a bow that names a place already taken hangs from the one before it on a thread, so the place on the
   cord stays one place and the bunch below it says how often it was asked */
export function drawBows(c, k, bows, size, t, upto = 1) {
  const above = [], spots = bows.map((b, i) => { let same = 0; for (let j = 0; j < i; j++) if (Math.abs(bows[j].u - b.u) * k.all < size * 0.62) { same++; above[i] = j; } return same; });
  const hang = (b, i) => { const q = k.at(mix(0.05, 0.97, b.u)), n = spots[i], side = Math.cos(q.a) < 0 ? -1 : 1;
    /* down, but out from the cord where the cord itself runs down */
    let dx = -Math.sin(q.a) * side, dy = Math.cos(q.a) * side + 0.5; const l = Math.hypot(dx, dy) || 1; dx = dx / l + 0.1 * Math.sin(t * 2.3 + b.u * 9); dy /= l;
    const r = size * 0.74; return { x: q.x + dx * n * r, y: q.y + dy * n * r, a: q.a, n }; };
  c.strokeStyle = 'rgba(96, 84, 110, 0.75)'; c.lineWidth = 1.2;
  bows.forEach((b, i) => { if (b.u > upto || !spots[i]) return; const p = hang(b, i), o = hang(bows[above[i]], above[i]); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(o.x, o.y); c.stroke(); });
  bows.forEach((b, i) => {
    if (b.u > upto) return;
    const p = hang(b, i), pop = b.pop === undefined ? 1 : b.pop;
    drawBow(c, b.hue, p.x, p.y, size * pop * (p.n ? 0.88 : 1), (p.n ? 0.12 * Math.sin(i * 2.4) : p.a) + Math.PI / 2 + 0.16 * Math.sin(t * 3.1 + i * 1.7));
  });
}
export function drawTassel(c, k, size) {
  const q = k.at(1); c.save(); c.translate(q.x, q.y); c.rotate(q.a);
  for (let i = -2; i <= 2; i++) { c.strokeStyle = i % 2 ? '#e8452c' : '#f6a81c'; c.lineWidth = size * 0.13; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(size * 0.5, i * size * 0.05, size, i * size * 0.17); c.stroke(); }
  c.restore();
}

/* the kite at the window */
export function createAir(canvas) {
  const c = canvas.getContext('2d');
  let g = null, seat = null, kite = { shape: 0, paper: 0 }, bows = [], fly = null, still = false, far = [], came = 0;
  return {
    layout(next) {
      g = next; canvas.width = Math.round(g.vw * g.d); canvas.height = Math.round(g.air * g.d); canvas.style.width = g.vw + 'px'; canvas.style.height = g.air + 'px';
    },
    still(v) { still = v; },
    /* a new kite with a bare tail; the ones already let go stay small in the sky behind */
    fresh(shape, paper, others, ms) { kite = { shape, paper }; bows = []; fly = null; far = others; came = ms; },
    /* a bow of this ribbon, from the ribbon's true place to its place on the tail */
    tie(from, u, hue, ms) { bows.push({ u, hue, pop: still ? 1 : 0 }); if (!still) fly = { from, at: ms, i: bows.length - 1 }; },
    bows: () => bows.map(b => ({ u: b.u, hue: b.hue })),
    get busy() { return !!fly; },
    draw(ms) {
      if (!g) return;
      const t = still ? 0 : ms / 1000, w = wind(t);
      c.setTransform(g.d, 0, 0, g.d, 0, 0); c.clearRect(0, 0, g.vw, g.air);
      far.forEach((f, i) => { if (f.x * g.vw > g.k.x - g.k.size || !g.far) return; const ft = t * 0.7 + i * 2.1; drawKite(c, f.shape, f.paper, f.x * g.vw + 3 * wind(ft), g.far + f.y * g.k.size * 0.5 + 2.5 * Math.sin(ft), g.k.size * 0.2, 0.2 + 0.1 * wind(ft)); });
      if (!seat || still) seat = [g.k.x, g.k.y]; seat[0] += (g.k.x - seat[0]) * 0.07; seat[1] += (g.k.y - seat[1]) * 0.07;
      const inn = still ? 1 : easeOut((ms - came) / 700), x = seat[0] + 3.5 * w + (1 - inn) * 40, y = seat[1] + 3 * Math.sin(t * 1.3) - (1 - inn) * 60, turn = 0.13 + 0.05 * w;
      const foot = [x - Math.sin(turn) * g.k.size * 0.4, y + Math.cos(turn) * g.k.size * 0.4], P = g.tail(foot), k = cord(P, t, g.k.size * 0.055);
      /* the line that holds it to the sill */
      c.strokeStyle = 'rgba(255,250,235,.9)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mix(x, g.tie[0], 0.3), mix(y, g.tie[1], 0.7), g.tie[0], g.tie[1]); c.stroke();
      drawCord(c, k); drawTassel(c, k, g.bow * 0.62);
      if (fly) {
        const p = (ms - fly.at) / 620, b = bows[fly.i], q = k.at(mix(0.05, 0.97, b.u));
        if (p >= 1) { b.pop = 1; fly = null; }
        else if (p > 0.72) { const v = (p - 0.72) / 0.28; b.pop = 1 + 0.32 * Math.sin(Math.PI * v) * (1 - v); }
        else { const e = easeOut(p / 0.72); drawBow(c, b.hue, mix(fly.from.x, q.x, e), mix(fly.from.y, q.y, e) - 34 * Math.sin(Math.PI * e), g.bow * mix(0.5, 1, e), 5 * (1 - e)); }
      }
      drawBows(c, k, bows.filter(b => b.pop > 0), g.bow, t);
      drawKite(c, kite.shape, kite.paper, x, y, g.k.size, turn);
    }
  };
}
