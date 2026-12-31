/* THE RIBBON: kite tissue on a bamboo rail, drawn on its own canvas behind the strip. The strip's own elements (render.js)
 * hold the exact places; this file only shows tissue bending to them, and knows no rule: main.js hands in every number.
 *
 * The folding: `n` equal panels turn by one angle, every other fold toward the child, so the ribbon gathers along its rail
 * like a curtain. Light comes through tissue, so a panel turned edge on is looked through further and its colour deepens.
 */
import { ART, TISSUES, pixels } from './art.js?v=20261229a';

export const FEEL = { fold: 470, shut: 0.38, press: 0.53, most: 1.4, stroke: 400, depth: 620, reach: 66, rate: 20, hold: 9 };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const thick = (hex, k) => 'rgb(' + rgb(hex).map(v => Math.round(255 * Math.pow(v, k))).join(',') + ')';
const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const ABOVE = 46, BELOW = 74;

export function createRibbon(canvas) {
  let ctx = canvas.getContext('2d');
  let g = null, hue = 0, cloth = {}, ridge = null;
  /* what is folded now, what was, and how far the hand or the clock has turned it */
  let now = { n: 1, unit: 1 }, was = now, angle = 0, still = false;
  let act = null, pulled = null, show = null, beside = 0, besideTo = 0, mine = null, last = 0, air = 0, ready = 0;
  let kept = [];

  /* one tissue at three thicknesses: turned to the sun, flat, and looked through edge on */
  function cut(h) {
    const d = g.d, W = (g.x1 - g.x0) * d, H = g.h * d;
    return [0.8, 1.02, 1.9].map((k, i) => {
      const cv = make(W, H), c = cv.getContext('2d');
      c.fillStyle = thick(TISSUES[h], k); c.globalAlpha = [0.8, 0.85, 0.97][i]; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-atop';
      /* the sun, high on the left outside, comes through the upper left most */
      let q = c.createRadialGradient(W * 0.16, -H * 0.5, 0, W * 0.16, -H * 0.5, Math.max(W * 0.75, H * 2));
      q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.45, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,.12)');
      c.save(); c.globalCompositeOperation = 'overlay'; c.fillStyle = q; c.fillRect(0, 0, W, H); c.restore();
      q = c.createLinearGradient(0, 0, W * 0.25, H);
      q.addColorStop(0, 'rgba(255,240,200,.1)'); q.addColorStop(0.6, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(120,20,60,.12)');
      c.fillStyle = q; c.fillRect(0, 0, W, H);
      if (ART.crumple) { c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.42; for (let x = 0; x < W; x += 190 * d) c.drawImage(ART.crumple, x, -40 * d, 190 * d, 190 * d); }
      /* long fibres */
      c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.13; c.strokeStyle = '#fff'; c.lineWidth = 0.7 * d;
      for (let j = 0; j < 46; j++) { const x = (j * 0.6180339 % 1) * W, y = (j * 0.7548777 % 1) * H, l = (8 + j % 7 * 5) * d, a = (j * 2.4) % 6.28; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l * 0.5 * Math.cos(a) + 3 * d, y + l * 0.3 * Math.sin(a), x + l * Math.cos(a), y + l * 0.5 * Math.sin(a)); c.stroke(); }
      /* the hem, where the tissue is turned over and so is double */
      c.globalAlpha = 0.42; c.fillStyle = thick(TISSUES[h], 3.2); c.fillRect(0, 0, W, 7 * d); c.fillRect(0, H - 6 * d, W, 6 * d);
      c.globalAlpha = 0.6; c.fillStyle = '#fff'; c.fillRect(0, 0, W, 1 * d); c.globalAlpha = 0.35; c.fillRect(0, H - 6.6 * d, W, 0.8 * d); c.fillRect(0, H - 1 * d, W, 1 * d);
      return cv;
    });
  }
  /* a crease seen from the front: a ridge catches the sun on its left and drops a clear blue shadow on its right */
  function cutRidge() {
    const d = g.d, w = 26, cv = make(w * d, g.h * d), c = cv.getContext('2d');
    c.scale(d, d);
    let q = c.createLinearGradient(0, 0, 12.6, 0); q.addColorStop(0, 'rgba(255,255,240,0)'); q.addColorStop(0.55, 'rgba(255,250,214,.1)'); q.addColorStop(0.86, 'rgba(255,250,214,.4)'); q.addColorStop(1, 'rgba(255,255,240,.95)');
    c.fillStyle = q; c.fillRect(0, 0, 13, g.h);
    q = c.createLinearGradient(13, 0, 26, 0); q.addColorStop(0, 'rgba(70,16,82,.6)'); q.addColorStop(0.22, 'rgba(70,16,82,.2)'); q.addColorStop(1, 'rgba(20,26,92,0)');
    c.fillStyle = q; c.fillRect(13, 0, 13, g.h);
    return cv;
  }
  const tissue = h => cloth[h] || (cloth[h] = cut(h));

  function layout(next) {
    const same = g && ['x0', 'x1', 'top', 'h', 'vw', 'd', 'slats'].every(k => g[k] === next[k]);
    if (same) return;
    g = next; cloth = {};
    canvas.width = Math.round(g.vw * g.d); canvas.height = Math.round((g.h + ABOVE + BELOW) * g.d);
    canvas.style.width = g.vw + 'px'; canvas.style.height = g.h + ABOVE + BELOW + 'px'; canvas.style.top = g.top - ABOVE + 'px';
    ridge = cutRidge(); kept = [make(canvas.width, canvas.height), make(canvas.width, canvas.height)];
    for (const cv of kept) cv.getContext('2d').fillRect(0, 0, 1, 1);
  }

  /* the tissue lying open along its rail, its lower edge moving in the wind; `lift(x)` raises it where a crease is snapping */
  function open(t, h, y0, tall, lift, from = -1e9, to = 1e9) {
    const x0 = g.x0, x1 = g.x1;
    const src = tissue(h)[1], L = x1 - x0, m = Math.max(12, Math.round(L / 9)), w = L / m, sw = src.width / m;
    for (let i = 0; i < m; i++) {
      const x = x0 + (i + 0.5) * w; if (x < from - w || x > to + w) continue;
      const up = lift ? lift(x) : 0;
      ctx.drawImage(src, i * sw, 0, Math.min(sw + 1, src.width - i * sw), src.height, x0 + i * w, y0 - up, w + 0.6, tall + flap(x, t) + up * 1.6);
    }
  }
  const flap = (x, t) => still ? 0 : 2.6 * Math.sin(t * 2.1 - x * 0.021) * Math.sin(Math.PI * clamp((x - g.x0) / (g.x1 - g.x0), 0, 1)) + 1.1 * Math.sin(t * 3.7 - x * 0.043);

  /* creases on the open tissue: `f(k)` is how far crease k has come, 0 to 1 */
  function creases(n, unit, f, t, y0 = g.top, tall = g.h) {
    const L = g.x1 - g.x0, w = L / n, half = Math.min(13, w * 0.52);
    ctx.fillStyle = '#141a5c';
    for (let k = 1; k < n; k += 2) { const a = Math.min(f(k), k + 1 < n ? f(k + 1) : 1); if (a > 0) { ctx.globalAlpha = 0.05 * a; ctx.fillRect(g.x0 + k * w, y0, w, tall + flap(g.x0 + (k + 0.5) * w, t)); } }
    for (let k = 1; k < n; k++) {
      const a = f(k); if (a <= 0) continue;
      const x = g.x0 + k * w, hh = half * (1 + 1.1 * Math.max(0, 1 - a)), big = k % unit === 0 && unit < n;
      ctx.globalAlpha = clamp(a * (big ? 1 : 0.86), 0, 1);
      ctx.drawImage(ridge, 0, 0, ridge.width, ridge.height, x - hh, y0, hh * 2, tall + flap(x, t));
      if (big) ctx.drawImage(ridge, 0, 0, ridge.width, ridge.height, x - hh, y0, hh * 2, tall + flap(x, t));
    }
    ctx.globalAlpha = 1;
  }

  /* the tissue gathered: n panels each turned by a, from the left tack */
  function gathered(n, a, squeeze) {
    const [sun, flat, deep] = tissue(hue), L = g.x1 - g.x0, w = L / n, dx = w * Math.cos(a), out = FEEL.reach * (1 - Math.exp(-w * Math.sin(a) / FEEL.reach)), sw = flat.width / n;
    const k = clamp(Math.sin(a), 0, 1), cy = g.top + g.h / 2, D = FEEL.depth;
    const at = z => { const p = D / (D - z); return [cy - g.h / 2 * p * squeeze + z * 0.12, cy + g.h / 2 * p * squeeze + z * 0.16]; };
    const near = at(out), far = at(0);
    for (let i = 0; i < n; i++) {
      const x = g.x0 + i * dx, rising = i % 2 === 0, A = rising ? far : near, B = rising ? near : far, m = clamp(Math.ceil(dx / 7), 1, Math.max(2, Math.floor(72 / n)));
      /* slices bend the tissue; the panel's own slanted edge trims them, so no slice shows as a step */
      const spare = Math.max(Math.abs(A[0] - B[0]), Math.abs(A[1] - B[1])) / m;
      ctx.save(); ctx.beginPath(); ctx.moveTo(x - 0.3, A[0]); ctx.lineTo(x + dx + 0.6, B[0]); ctx.lineTo(x + dx + 0.6, B[1]); ctx.lineTo(x - 0.3, A[1]); ctx.closePath(); ctx.clip();
      for (let j = 0; j < m; j++) {
        const u = j / m, v = (j + 1) / m, q = (u + v) / 2, y0 = mix(A[0], B[0], q) - spare, y1 = mix(A[1], B[1], q) + spare, sx = (i + u) * sw, ss = Math.min(sw / m + 0.8, flat.width - sx), X = x + dx * u, W = dx / m + 0.7;
        ctx.globalAlpha = 1; ctx.drawImage(flat, sx, 0, ss, flat.height, X, y0, W, y1 - y0);
        ctx.globalAlpha = k; ctx.drawImage(rising ? sun : deep, sx, 0, ss, flat.height, X, y0, W, y1 - y0);
      }
      ctx.restore();
      /* the fold's own light: the near edge catches it, the far one keeps the blue shadow */
      const q = ctx.createLinearGradient(x, 0, x + dx, 0), hi = 'rgba(255,252,228,' + (0.5 * k).toFixed(3) + ')', lo = 'rgba(24,26,110,' + (0.42 * k).toFixed(3) + ')';
      q.addColorStop(0, rising ? lo : hi); q.addColorStop(rising ? 0.7 : 0.3, 'rgba(255,255,255,0)'); q.addColorStop(1, rising ? hi : lo);
      ctx.globalAlpha = 1; ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x, A[0]); ctx.lineTo(x + dx, B[0]); ctx.lineTo(x + dx, B[1]); ctx.lineTo(x, A[1]); ctx.fill();
    }
    ctx.globalAlpha = 1;
    return g.x0 + n * dx;
  }

  function rail(end) {
    if (ART.rail) ctx.drawImage(ART.rail, 0, 0, ART.rail.width, ART.rail.height, -8, g.top - 9, g.vw + 16, 13);
    /* two brass rings carry the free end of the tissue along the rail */
    if (end !== undefined && end < g.x1 - 6) { ctx.lineWidth = 2.4; ctx.strokeStyle = '#a87a26'; ctx.beginPath(); ctx.ellipse(end - 1, g.top - 1, 4, 9, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = '#ffe9a6'; ctx.beginPath(); ctx.ellipse(end - 1.8, g.top - 1.4, 3.6, 8.4, 0, 2.2, 4.6); ctx.stroke(); }
  }

  /* a whole ribbon kept as a picture while the reveal runs (its wind holds its breath), and a stretch of it laid down again */
  function keep(i, paint) {
    const cv = kept[i];
    const own = ctx; ctx = cv.getContext('2d'); ctx.setTransform(g.d, 0, 0, g.d, 0, 0); ctx.clearRect(0, 0, g.vw, g.h + ABOVE + BELOW); ctx.translate(0, ABOVE - g.top); paint(); ctx = own;
  }
  function lay(i, from, to) {
    const a = Math.round(clamp(from, 0, g.vw) * g.d), b = Math.round(clamp(to, 0, g.vw) * g.d); if (b <= a) return;
    ctx.drawImage(kept[i], a, 0, b - a, canvas.height, a / g.d, g.top - ABOVE, (b - a) / g.d, canvas.height / g.d);
  }

  function draw(ms) {
    if (!g) return;
    const dt = clamp(ms / 1000 - last, 0, 0.1); last = ms / 1000;
    if (!(show && show.f < 1)) { air += dt; ready = 0; }
    const t = air;
    ctx.setTransform(g.d, 0, 0, g.d, 0, 0); ctx.clearRect(0, 0, g.vw, g.h + ABOVE + BELOW); ctx.translate(0, ABOVE - g.top);
    let end;
    if (show && show.f < 1 && !still) { /* the reveal: the ribbon creases itself from left to right, one soft snap a part */
      const L = g.x1 - g.x0, front = g.x0 + L * show.f, a = front - 0.07 * L - 30, b = front + 54;
      /* the two pictures are made on two frames, so that no frame waits for both */
      if (ready === 0) { ready = 1; keep(0, () => { open(t, hue, g.top, g.h); if (was.n > 1) creases(was.n, was.unit, () => 1, t); }); }
      else if (ready === 1) { ready = 2; keep(1, () => { open(t, hue, g.top, g.h); creases(show.n, show.unit, () => 1, t); }); }
      if (ready === 2) lay(1, 0, a); else lay(0, 0, a);
      lay(0, b, g.vw);
      ctx.save(); ctx.beginPath(); ctx.rect(a, g.top - ABOVE, b - a, g.h + ABOVE + BELOW); ctx.clip();
      open(t, hue, g.top, g.h, x => 7 * Math.exp(-Math.pow((x - front) / 20, 2)), a, b);
      if (was.n > 1) { ctx.save(); ctx.beginPath(); ctx.rect(front, g.top - 9, L, g.h + 30); ctx.clip(); creases(was.n, was.unit, () => 1, t); ctx.restore(); }
      creases(show.n, show.unit, k => clamp((show.f - k / show.n) / 0.07, 0, 1), t);
      ctx.restore();
    } else if (show) { open(t, hue, g.top, g.h); creases(show.n, show.unit, () => 1, t);
    } else if (pulled) {
      angle += (pulled.to - angle) * (1 - Math.exp(-FEEL.rate * dt));
      if (now.n > 1) end = gathered(now.n, Math.max(0.02, angle), 1); else open(t, hue, g.top, g.h);
    } else if (act && act.kind === 'fold') {
      const p = (ms - act.at) / FEEL.fold;
      if (p >= 1) { act = null; angle = 0; open(t, hue, g.top, g.h); creases(now.n, now.unit, () => 1, t); }
      else {
        let a, sq = 1;
        if (p < FEEL.shut) a = mix(act.from, FEEL.most, ease(p / FEEL.shut));
        else if (p < FEEL.press) { a = FEEL.most + 0.05; sq = 1 - 0.05 * Math.sin(Math.PI * (p - FEEL.shut) / (FEEL.press - FEEL.shut)); }
        else { const v = (p - FEEL.press) / (1 - FEEL.press); a = FEEL.most * Math.exp(-4.2 * v) * Math.abs(Math.cos(4.4 * v)) * (1 - v * v * v); }
        angle = a;
        if (a > 0.04) end = gathered(now.n, a, sq); else { open(t, hue, g.top, g.h); creases(now.n, now.unit, () => 1, t); }
      }
    } else if (act && act.kind === 'loose') { /* let go of: it springs open from where the hand left it */
      const v = (ms - act.at) / 300;
      angle = v >= 1 ? 0 : act.from * Math.exp(-4 * v) * Math.abs(Math.cos(4.4 * v)) * (1 - v * v * v);
      if (v >= 1) act = null;
      if (angle > 0.04 && now.n > 1) end = gathered(now.n, angle, 1); else { open(t, hue, g.top, g.h); creases(now.n, now.unit, () => 1, t); }
    } else if (act && act.kind === 'stroke') { /* a crease smoothed out: a thumb goes along and what it leaves is evener */
      const v = (ms - act.at) / FEEL.stroke, L = g.x1 - g.x0, x = g.x0 + (L + 40) * ease(clamp(v, 0, 1)) - 20;
      open(t, hue, g.top, g.h, q => -5 * Math.exp(-Math.pow((q - x) / 26, 2)));
      ctx.save(); ctx.beginPath(); ctx.rect(g.x0, g.top - 9, Math.max(0, x - g.x0), g.h + 30); ctx.clip(); creases(now.n, now.unit, () => 1, t); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(x, g.top - 9, Math.max(0, g.x1 - x), g.h + 30); ctx.clip(); creases(was.n, was.unit, () => 1, t);
      ctx.restore();
      const q = ctx.createLinearGradient(x - 34, 0, x + 22, 0); q.addColorStop(0, 'rgba(255,253,235,0)'); q.addColorStop(0.72, 'rgba(255,253,235,.62)'); q.addColorStop(0.8, 'rgba(24,26,110,.24)'); q.addColorStop(1, 'rgba(24,26,110,0)');
      ctx.fillStyle = q; ctx.fillRect(Math.max(g.x0, x - 34), g.top, Math.max(0, Math.min(g.x1, x + 22) - Math.max(g.x0, x - 34)), g.h);
      if (v >= 1) act = null;
    } else { open(t, hue, g.top, g.h); creases(now.n, now.unit, () => 1, t); }
    /* the child's own folds, laid beside the true ones for as long as they hold */
    beside += (besideTo - beside) * (1 - Math.exp(-14 * dt)); if (still) beside = besideTo;
    if (mine && beside > 0.01) {
      const tall = g.h * 0.5, y = g.top + g.h * 0.5 + (1 - beside) * 26;
      ctx.save(); ctx.globalAlpha = clamp(beside * 1.4, 0, 1);
      ctx.fillStyle = 'rgba(20,40,110,.28)'; ctx.fillRect(g.x0, y - 4, g.x1 - g.x0, 4);
      open(t, (hue + 1) % 3, y, tall); ctx.restore();
      if (beside > 0.5) creases(mine.n, mine.unit, () => clamp(beside * 2 - 1, 0, 1), t, y, tall);
    }
    rail(end);
    /* on the first screen the ribbon carries its own two slats; in play they are the pins the test bench measures */
    if (g.slats && ART.slat) for (const x of [g.x0, g.x1]) { const k = (g.h + 30) / 122; ctx.drawImage(ART.slat, x - 9 * k, g.top - 15, 18 * k, 122 * k); }
  }

  return {
    layout, draw,
    get folding() { return !!(act || pulled); },
    get busy() { return !!(act || pulled || (show && show.f < 1) || Math.abs(besideTo - beside) > 0.02); },
    still(v) { still = v; },
    fresh(h, n, unit) { hue = h; now = was = { n, unit }; act = pulled = show = mine = null; angle = 0; beside = besideTo = 0; },
    /* the ribbon folded into n parts: more folds gather it up and spring it open, fewer are smoothed out with a stroke */
    fold(n, unit, ms) {
      was = now; now = { n, unit };
      if (still) { act = null; return; }
      act = n > was.n ? { kind: 'fold', at: ms, from: clamp(angle, 0, FEEL.most) } : { kind: 'stroke', at: ms };
    },
    /* under a hand: n parts held gathered by `to`, then let go */
    pull(n, unit, to) { act = null; now = { n, unit }; if (!pulled) pulled = { to }; pulled.to = still ? 0 : to; },
    letGo(ms) { if (pulled) { pulled = null; act = still ? null : { kind: 'loose', at: ms, from: angle }; } },
    /* the reveal at f, 0 to 1, of n true parts */
    reveal(n, unit, f) { if (!show) { act = pulled = null; mine = now.n > 1 ? now : null; was = now; } show = { n, unit, f }; },
    beside(on) { besideTo = on && mine ? 1 : 0; }
  };
}
