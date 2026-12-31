/* BRIM's kiosk, drawn: a counter on a beach at noon, two tall glasses, two chalked slates, and the keeper who pours. The
 * pictures are baked once (art/); this module lays them out, both ways round, and draws the juice, the light and the chalk.
 *
 * ⛔ B1: nothing here decides a level. main.js hands in what the page's own glasses hold (render.js), so the picture can
 * never be ahead of the law; at a level of zero no juice, no stream and no etch is drawn.
 * ⛔ B7: both glasses are the same picture cut from the same file; the side only chooses which juice shows below the line.
 */
const ART = './art/', V = '-29a.webp';
const FILES = ['plate-up', 'plate-side', 'wall-up', 'wall-side', 'glass-up', 'glass-side', 'hen', 'jug', 'wing', 'bottles', 'chalk', 'pool'];
export const pic = {};
export function loadArt() {
  return Promise.all(FILES.map(n => new Promise(done => {
    const i = new Image();
    i.onload = () => { (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(done); };
    i.onerror = () => done();
    i.src = ART + n + V;
    pic[n] = i;
  })).concat(document.fonts && document.fonts.load ? [document.fonts.load('800 20px Kiosk').catch(() => {})] : []));
}

/* the two ways round. A point stands X across from the middle and Z above the counter, at the glasses' own distance */
const UP = { up: true, W: 412, H: 915, cx: 206, hz: 150, ch: 4.7, U: 100, gx: 1.03, plate: 'plate-up', px: -144, py: -25, pw: 700, ph: 1015, glass: 'glass-up', back: 487,
  slate: [[103, 1], [309, 1]], sw: 88, sy: 677, dig: 0.83, hen: 0, box: [[49.8, 609.4], [157.2, 609.4], [158.8, 744], [48.2, 744]] };
const SIDE = { up: false, W: 915, H: 412, cx: 457.5, hz: 71, ch: 3.55, U: 70.6, gx: 1.7, plate: 'plate-side', px: -22, py: -140, pw: 960, ph: 700, glass: 'glass-side', back: 250.8,
  slate: [[212, 1], [703, 1]], sw: 80, sy: 293, dig: 0.72, hen: -0.98, box: null };
const Z0 = 0.28, ZF = 2.92, RI = 0.605, RO = 0.675;
const JUICE = { left: { cell: 1, top: ['#8fe6dc', '#1f9a9c', '#0b6167'], line: '#c9fff4', stream: ['#2fb0ae', '#0d6d73', '#8ff0e4'], rgb: '20,120,126' },
  right: { cell: 2, top: ['#f3cdea', '#bf7fb5', '#8a4b82'], line: '#ffe6fb', stream: ['#cf93c6', '#8e4f86', '#ffd9f6'], rgb: '160,92,152' } };
const SIDES = ['left', 'right'];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const back = t => { t = clamp(t, 0, 1); const s = 1.4; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };

/* where everything stands on this screen, in css pixels: one number u scales the picture, ox and oy place it */
export function place(w, h) {
  const g = h >= w ? UP : SIDE;
  let u, ox, oy;
  if (g.up) {
    u = Math.max(Math.min(w / 412, (h - 112) / 655), w / g.pw);
    oy = Math.min(24 * u, Math.max((h - 915 * u) * 0.4, 0));
    if (h - 112 < 762 * u) oy = h - 112 - 762 * u;
  } else {
    u = Math.max(Math.min(w / 915, h / 412), w / g.pw);
    oy = (h - 412 * u) / 2;
  }
  ox = w / 2 - g.cx * u;
  const box = X => {
    /* whole pixels, so the page's own glass and the drawn one are the same height to the pixel */
    const iw = Math.round(2 * RI * g.U * u), ih = Math.round(ZF * g.U * u), cx = ox + (g.cx + X * g.U) * u, bot = Math.round(oy + (g.hz + (g.ch - Z0) * g.U) * u);
    return { cx, x: Math.round(cx - iw / 2), w: iw, h: ih, bot, top: bot - ih };
  };
  return { g, w, h, u, ox, oy, left: box(-g.gx), right: box(g.gx), X: x => ox + x * u, Y: y => oy + y * u };
}

export function mountStage({ ground, canvas, reduced }) {
  const c = canvas.getContext('2d');
  let L = place(innerWidth, innerHeight), dpr = 1, full = 1, crisp = 1, slow = 0, seen = 0;
  const fresh = side => ({ side, f: null, level: 0, goal: 0, lit: 0, half: 0, etch: 0, parts: [], marks: [], picked: false, slide: 0, turn: 0, hint: 0, stop: 0, start: 0, bubbles: [], foam: 0, jug: 0, drop: 0 });
  const S = { mode: 'matching', title: false, left: fresh('left'), right: fresh('right'), t0: 0, pouring: false, rule: 0, ruleAt: 0, lesson: null, look: 0, cheer: 0, blink: 0, dirty: true };

  function layout() {
    const w = innerWidth, h = innerHeight;
    L = place(w, h);
    full = Math.min(window.devicePixelRatio || 1, 2.5); dpr = full * crisp;
    for (const [k, d] of [[ground, full], [canvas, dpr]]) { const W = Math.round(w * d), H = Math.round(h * d); if (k.width !== W) k.width = W; if (k.height !== H) k.height = H; }
    const p = ground.getContext('2d'), g = L.g, im = pic[g.plate];
    p.setTransform(full, 0, 0, full, 0, 0);
    p.imageSmoothingQuality = 'high';
    if (im && im.width) {
      const x = L.X(g.px), y = L.Y(g.py), pw = g.pw * L.u, ph = g.ph * L.u;
      p.drawImage(im, x, y, pw, ph);
      /* a very tall phone: the planks run on, the awning runs up */
      if (y > 0) p.drawImage(im, 0, 0, im.width, 2, x, 0, pw, y + 1);
      if (y + ph < h) p.drawImage(im, 0, im.height - 3, im.width, 2, x, y + ph - 1, pw, h - y - ph + 2);
    }
    /* the keeper's body stands still, so it is part of the ground; her head, wings and jugs move and are drawn each frame */
    const hen = pic.hen;
    if (hen && hen.width) {
      const k = g.U / 100, cw = hen.width / 5, W = 230 * k;
      p.setTransform(full * L.u, 0, 0, full * L.u, full * L.ox, full * L.oy);
      p.save(); p.beginPath(); p.rect(g.cx - 300, -200, 600, g.back + 200); p.clip();
      p.drawImage(hen, 0, 0, cw, hen.height, g.cx - 115 * k, g.hz + (g.ch - 5.25 - g.hen) * g.U, W, hen.height / cw * W);
      p.restore();
    }
    fits = {};
    S.dirty = true;
    return L;
  }

  /* a slow phone: when four frames of a pour come late, what moves is drawn smaller from then on and the pour stays smooth;
     the still picture behind it keeps every pixel. Never below one dot to a point after the first step, and never on a phone
     that keeps up; ?sharp keeps every pixel, for a check that measures them */
  const sharp = /[?&]sharp\b/.test(location.search);
  function pace(now) {
    const gap = now - seen; seen = now;
    if (sharp || !S.pouring || (crisp < 1 && dpr * 0.55 < 1)) { slow = 0; return; }
    if (gap > 25 && gap < 400) slow++; else if (slow > 0) slow -= 0.25;
    if (slow < 4) return;
    slow = 0; crisp *= 0.55; dpr = full * crisp; fits = {};
    canvas.width = Math.round(L.w * dpr); canvas.height = Math.round(L.h * dpr); S.dirty = true;
  }

  const yz = z => L.g.hz + (L.g.ch - z) * L.g.U;
  const minor = (z, r) => (L.g.ch - z) * r / 10 * L.g.U;
  const lev = v => Z0 + v * ZF;
  /* the picture's own height for a level, held to the page's glass so the two never part by a pixel */
  const yl = v => ((L.left.bot - v * L.left.h) - L.oy) / L.u;

  /* every picture that stands still in shape is cut once to its size on this screen, trimmed of its clear margin, and laid
     down pixel for pixel: a frame of the pour copies pixels and scales nothing */
  let fits = {};
  const trims = {};
  function trim(im, sx, sy, sw, sh, P) {
    const probe = document.createElement('canvas');
    probe.width = probe.height = P;
    const pc = probe.getContext('2d', { willReadFrequently: true }); pc.drawImage(im, sx, sy, sw, sh, 0, 0, P, P);
    const a = pc.getImageData(0, 0, P, P).data; let x0 = P, y0 = P, x1 = -1, y1 = -1;
    for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) if (a[(y * P + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return [x0, y0, x1, y1];
  }
  function fit(key, im, sx, sy, sw, sh, dw, dh) {
    if (fits[key]) return fits[key];
    const q = dpr * L.u, W = Math.max(1, Math.round(dw * q)), H = Math.max(1, Math.round(dh * q)), P = 64;
    if (!trims[key]) trims[key] = trim(im, sx, sy, sw, sh, P);
    let [x0, y0, x1, y1] = trims[key];
    x0 = Math.floor(Math.max(0, x0 - 1) / P * W); y0 = Math.floor(Math.max(0, y0 - 1) / P * H); x1 = Math.ceil(Math.min(P, x1 + 2) / P * W); y1 = Math.ceil(Math.min(P, y1 + 2) / P * H);
    const k = document.createElement('canvas'); k.width = Math.max(1, x1 - x0); k.height = Math.max(1, y1 - y0);
    const kc = k.getContext('2d'); kc.imageSmoothingQuality = 'high'; kc.drawImage(im, sx, sy, sw, sh, -x0, -y0, W, H);
    return fits[key] = { k, x: x0, y: y0, q };
  }
  function put(f, x, y, bent, from, to) {
    if (bent) { c.drawImage(f.k, x + f.x / f.q, y + f.y / f.q, f.k.width / f.q, f.k.height / f.q); return; }
    c.setTransform(1, 0, 0, 1, 0, 0);
    const px = Math.round((L.ox + x * L.u) * dpr) + f.x, py = Math.round((L.oy + y * L.u) * dpr) + f.y, cut = from === undefined ? 0 : Math.max(0, Math.round((L.oy + from * L.u) * dpr) - py), h = (to === undefined ? f.k.height : clamp(Math.round((L.oy + to * L.u) * dpr) - py, 0, f.k.height)) - cut;
    if (h > 0) c.drawImage(f.k, 0, cut, f.k.width, h, px, py + cut, f.k.width, h);
    toStage();
  }

  function toStage() { c.setTransform(dpr * L.u, 0, 0, dpr * L.u, dpr * L.ox, dpr * L.oy); }

  function chalk(c, text, x, y, s, a = 1) {
    const im = pic.chalk;
    if (!im || !im.width) return;
    const adv = 37 * s, n = text.length;
    c.globalAlpha = a;
    for (let i = 0; i < n; i++) c.drawImage(im, Number(text[i]) * 104, 0, 104, 144, x + (i - (n - 1) / 2) * adv - 26 * s, y - 36 * s, 52 * s, 72 * s);
    c.globalAlpha = 1;
  }
  function fraction(c, f, x) {
    const g = L.g, s = g.dig, gap = 27.5 * s / 0.83 * (g.up ? 1 : 1);
    chalk(c, String(f.n), x, g.sy - gap, s * 0.93);
    c.drawImage(pic.chalk, 1040, 0, 260, 144, x - 45 * s * 0.92, g.sy - 34 * s, 260 / 2 * s * 0.7, 72 * s * 0.94);
    chalk(c, String(f.d), x, g.sy + gap, s * 0.93);
  }

  /* the front of an ellipse at a height, from angle a to angle b (90 degrees is nearest the eye) */
  function arc(x, y, r, z, a, b) { c.beginPath(); c.ellipse(x, y, r * L.g.U, minor(z, r), 0, a * Math.PI / 180, b * Math.PI / 180); }

  function etchLine(x, v, turn, o, glow, wide) {
    if (o <= 0.01) return;
    const y = yl(v), z = lev(v), mid = mix(118, 90, turn), half = wide ? 44 : mix(34, 46, turn);
    c.lineCap = 'round';
    c.globalAlpha = o * 0.5; c.strokeStyle = '#1c4a5c'; c.lineWidth = (glow ? 3.4 : 2.4) * L.g.U / 100; arc(x, y + 1.3, RI + 0.015, z, mid - half, mid + half); c.stroke();
    if (glow) { c.globalAlpha = o * 0.55 * glow; c.strokeStyle = '#fff6c8'; c.lineWidth = 9 * L.g.U / 100; arc(x, y, RI + 0.015, z, mid - half, mid + half); c.stroke(); }
    c.globalAlpha = o; c.strokeStyle = '#fffef6'; c.lineWidth = mix(2.1, 3.2, glow || 0) * L.g.U / 100; arc(x, y, RI + 0.015, z, mid - half, mid + half); c.stroke();
    c.globalAlpha = 1;
  }
  function halfLine(x, bright, turn) {
    const y = yl(0.5), z = lev(0.5), k = L.g.U / 100;
    c.lineCap = 'round';
    c.setLineDash([9 * k, 8 * k]); c.lineDashOffset = -turn * 34 * k;
    c.globalAlpha = 0.55; c.strokeStyle = '#16465a'; c.lineWidth = 3.6 * k; arc(x, y + 1.4 * k, RI + 0.02, z, 4, 176); c.stroke();
    c.globalAlpha = 0.35; c.strokeStyle = '#ffffff'; c.lineWidth = 2 * k; arc(x, y, RI, z, 184, 356); c.stroke();
    c.globalAlpha = 1; c.strokeStyle = '#ffffff'; c.lineWidth = 2.8 * k; arc(x, y, RI + 0.02, z, 4, 176); c.stroke();
    c.setLineDash([]);
    if (bright > 0) {
      c.globalAlpha = 0.6 * bright; c.strokeStyle = '#ffdf7a'; c.lineWidth = 11 * k; arc(x, y, RI + 0.02, z, 2, 178); c.stroke();
      c.globalAlpha = bright; c.strokeStyle = '#fffdf0'; c.lineWidth = 4 * k; arc(x, y, RI + 0.02, z, 2, 178); c.stroke();
    }
    c.globalAlpha = 1;
  }

  /* a last drop and a jug's foot both ring the glass: a thin circle of light runs round the rim and goes */
  function rimRing(x, q) {
    if (q <= 0 || q >= 1) return;
    const k = L.g.U / 100;
    c.globalAlpha = (1 - q) * 0.95; c.strokeStyle = '#fffbe2'; c.lineWidth = (5 - 3.5 * q) * k;
    c.beginPath(); c.ellipse(x, yz(3.2), (RO + q * 0.16) * L.g.U, minor(3.2, RO + q * 0.16) + q * 3 * k, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
  }

  const shades = {};
  function shaded(im, cell) {
    const key = L.g.glass + cell;
    if (!shades[key]) {
      const k = document.createElement('canvas'), cw = im.width / 3; k.width = cw; k.height = im.height;
      const q = k.getContext('2d'); q.drawImage(im, cell * cw, 0, cw, im.height, 0, 0, cw, im.height); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(8,26,46,0.60)'; q.fillRect(0, 0, cw, im.height); shades[key] = k;
    }
    return shades[key];
  }

  function drawGlass(st, x, now, o = {}) {
    const g = L.g, U = g.U, k = U / 100, im = pic[g.glass], J = JUICE[o.juice || st.side], v = st.level, cw = im && im.width ? im.width / 3 : 0;
    if (!cw) return;
    const dx = x - 0.8 * U, dy = yz(0) - 3.45 * U, dw = 1.6 * U, dh = im.height / cw * dw;
    c.save();
    const turn = ease(st.turn);
    if (turn > 0) { c.translate(x, yz(0)); c.rotate((st.side === 'left' ? -1 : 1) * 0.055 * turn); c.scale(1 + 0.03 * turn, 1 + 0.03 * turn); c.translate(-x, -yz(0) - 5 * turn * k); }
    const lay = (cell, src, from, to) => put(src ? fit(g.glass + 'shade' + cell, src, 0, 0, cw, im.height, dw, dh) : fit(g.glass + cell, im, cell * cw, 0, cw, im.height, dw, dh), dx, dy, turn > 0, from, to);
    /* under the juice the clear glass is hidden, so it is not drawn there */
    lay(0, null, undefined, v > 0 && turn === 0 && S.pouring && !st.stop ? yl(v) + 2 * k : undefined);
    /* the hold: a bright edge runs round the wall as the glass turns */
    if (turn > 0 && turn < 1) { const a = mix(-0.9, 0.9, turn) * RI * U; const gr = c.createLinearGradient(x + a - 14 * k, 0, x + a + 14 * k, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(x + a - 14 * k, yz(3.05), 28 * k, 2.7 * U); }
    if (v > 0) {
      const y = yl(v), z = lev(v), rx = RI * U + 1.2 * k, ry = minor(z, RI), since = now - st.stop, moving = S.pouring && !st.stop;
      const rock = reduced() ? 0 : moving ? Math.sin(now / 46 + (st.side === 'left' ? 0 : 1.7)) * 0.022 : st.stop ? Math.sin(since / 74) * 0.05 * Math.exp(-since / 330) : 0;
      /* the juice is the full glass's picture from its surface down; the surface itself hides the cut */
      const flat = moving && turn === 0, from = flat ? y : undefined;
      c.save();
      if (!flat) { c.beginPath(); c.moveTo(x - 0.72 * U, yz(-0.4)); c.lineTo(x - 0.72 * U, y - rock * rx); c.lineTo(x - rx, y - rock * rx); c.ellipse(x, y, rx, ry, rock, Math.PI, 0, true); c.lineTo(x + 0.72 * U, y + rock * rx); c.lineTo(x + 0.72 * U, yz(-0.4)); c.closePath(); c.clip(); }
      lay(J.cell, null, from);
      /* BRIM: the juice goes into shade, the glass's own shape and no box round it */
      if (st.lit > 0) { c.globalAlpha = st.lit; lay(J.cell, shaded(im, J.cell)); c.globalAlpha = 1; }
      /* a few bubbles, up from where the stream lands */
      for (const b of st.bubbles) { const a = (now - b.t) / b.life; if (a < 0 || a > 1) continue; const by = mix(b.y, y + ry * 0.6, ease(a)); if (by < y) continue; const br = b.r * k * (0.7 + 0.5 * a); c.globalAlpha = 0.75 * Math.min(1, (1 - a) * 4); c.strokeStyle = J.line; c.lineWidth = 1.1 * k; c.beginPath(); c.arc(x + b.x * U + Math.sin(a * 9 + b.r) * 2 * k, by, br, 0, 7); c.stroke(); c.globalAlpha *= 0.5; c.fillStyle = '#fff'; c.beginPath(); c.arc(x + b.x * U - br * 0.3, by - br * 0.3, br * 0.35, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      c.restore();
      /* the top of the juice */
      c.save(); c.translate(x, y); c.rotate(rock);
      const gr = c.createLinearGradient(-rx, 0, rx, 0); gr.addColorStop(0, J.top[2]); gr.addColorStop(0.28, J.top[1]); gr.addColorStop(0.62, J.top[0]); gr.addColorStop(0.85, J.top[1]); gr.addColorStop(1, J.top[2]);
      c.fillStyle = gr; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fill();
      if (st.lit > 0) { c.globalAlpha = st.lit * 0.35; c.fillStyle = '#fff3b8'; c.fill(); c.globalAlpha = 1; }
      c.strokeStyle = J.line; c.lineWidth = 1.8 * k; c.globalAlpha = 0.95; c.beginPath(); c.ellipse(0, 0, rx - 0.6 * k, ry - 0.4 * k, 0, 0.12, Math.PI - 0.12); c.stroke();
      c.globalAlpha = 0.45; c.lineWidth = 1 * k; c.beginPath(); c.ellipse(0, 0, rx - 0.8 * k, ry - 0.5 * k, 0, Math.PI, 2 * Math.PI); c.stroke();
      /* foam: a collar of small beads while it pours, thinning after */
      if (st.foam > 0.02) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + (i % 3) * 0.09, q = 0.86 + 0.1 * ((i * 7) % 5) / 5, r = (2.1 + (i * 5 % 4) * 0.75) * k * Math.min(1, st.foam * 1.6 - (i % 5) * 0.12); if (r <= 0.2) continue; c.globalAlpha = 0.9 * Math.min(1, st.foam * 1.5); c.fillStyle = '#fffaf2'; c.beginPath(); c.ellipse(Math.cos(a) * rx * q, Math.sin(a) * ry * q, r, r * 0.72, 0, 0, 7); c.fill(); }
      /* the last drop's ring on the surface */
      const dq = (now - st.drop) / 620; if (st.drop && dq > 0 && dq < 1) for (const w of [0, 0.22]) { const q = dq - w; if (q <= 0) continue; c.globalAlpha = (1 - dq) * 0.9; c.strokeStyle = '#fff'; c.lineWidth = 1.6 * k; c.beginPath(); c.ellipse(0, 0, rx * q * 0.95, ry * q * 0.95, 0, 0, 7); c.stroke(); }
      c.globalAlpha = 1;
      c.restore();
    }
    if (st.lit > 0) sun(x, st, now);
    if (S.mode === 'half' && !S.title) halfLine(x, st.half, turn);
    if (st.hint > 0 && !(S.pouring || v > 0)) for (let q = 1; q < 4; q++) etchLine(x, q / 4, turn, 0.9 * st.hint, 0, true);
    for (const e of st.marks) etchLine(x, e.v, turn, e.o, e.g || 0, e.wide);
    for (const e of st.parts) etchLine(x, e.v, 1, e.o, e.g, false);
    rimRing(x, st.drop ? (now - st.drop) / 520 : 0);
    c.restore();
  }

  /* BRIM's door: the empty part fills with sun. It is light and not a drink: it has no colour of its own and no surface, it
     burns brightest at the rim, throws beams, and spills past the glass */
  function sun(x, st, now) {
    const U = L.g.U, k = U / 100, q = st.lit, yT = yz(3.2), yB = yl(st.level), rx = RI * U - 1 * k, bT = minor(3.2, RI), bB = minor(lev(st.level), RI), H = yB - yT;
    if (H < 1) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    let gr = c.createRadialGradient(x, yT + H * 0.45, 6 * k, x, yT + H * 0.45, Math.max(92 * k, H * 0.7)); gr.addColorStop(0, 'rgba(255,238,170,' + 0.34 * q + ')'); gr.addColorStop(1, 'rgba(255,226,140,0)');
    c.fillStyle = gr; c.fillRect(x - 130 * k, yT - 70 * k, 260 * k, H + 140 * k);
    c.beginPath(); c.moveTo(x - rx, yB); c.lineTo(x - rx, yT); c.ellipse(x, yT, rx, bT, 0, Math.PI, 0, false); c.lineTo(x + rx, yB); c.ellipse(x, yB, rx, bB, 0, 0, Math.PI, true); c.closePath(); c.clip();
    c.globalCompositeOperation = 'source-over';
    gr = c.createLinearGradient(0, yT - bT, 0, yB + bB); gr.addColorStop(0, 'rgba(255,226,140,' + 0.66 * q + ')'); gr.addColorStop(0.55, 'rgba(255,205,92,' + 0.46 * q + ')'); gr.addColorStop(1, 'rgba(255,214,112,' + 0.62 * q + ')');
    c.fillStyle = gr; c.fillRect(x - rx, yT - bT, rx * 2, H + bT + bB);
    /* beams, slanting as the noon sun does */
    for (let i = 0; i < 4; i++) { const a = x - rx + (i * 0.33 - 0.12) * rx * 2, w = (9 + i * 4) * k; c.globalAlpha = (0.2 + 0.1 * Math.sin(now / 700 + i * 2)) * q; c.fillStyle = '#fffbe6'; c.beginPath(); c.moveTo(a, yT - bT); c.lineTo(a + w, yT - bT); c.lineTo(a + w + H * 0.3, yB + bB); c.lineTo(a + H * 0.3 - w * 0.5, yB + bB); c.closePath(); c.fill(); }
    c.restore();
    c.save(); c.globalAlpha = q; c.strokeStyle = '#fffdf0';
    c.beginPath(); c.ellipse(x, yT, RO * U - 1.5 * k, minor(3.2, RO) - k, 0, 0, 7); glowStroke(3.4 * k, '#ffe690', 12 * k);
    c.beginPath(); c.ellipse(x, yB, rx, bB, 0, 0, Math.PI); glowStroke(2.6 * k, '#ffe690', 12 * k);
    c.restore();
  }

  function stream(st, x, now) {
    if (!st.start || !S.pouring && !st.cut) return;
    const g = L.g, U = g.U, k = U / 100, J = JUICE[st.side], sgn = st.side === 'left' ? 1 : -1, sx = x - sgn * 0.24 * U, xl = x - sgn * 0.3 * U, sy = yz(3.62) + 5 * k, floor = st.level > 0 ? yl(st.level) : yz(Z0);
    const fall = (t) => sy + 0.0042 * k * t * t + 0.35 * k * t;
    const head = Math.min(floor, fall(now - st.start)), tail = st.stop ? fall(now - st.stop + 60) : sy;
    if (tail >= floor) return;
    const w0 = 5.6 * k, w1 = 4.0 * k, wob = t => Math.sin(now / 40 + t * 7) * 0.8 * k;
    c.save();
    const gr = c.createLinearGradient(xl - 6 * k, 0, xl + 6 * k, 0); gr.addColorStop(0, J.stream[1]); gr.addColorStop(0.35, J.stream[2]); gr.addColorStop(0.6, J.stream[0]); gr.addColorStop(1, J.stream[1]);
    c.fillStyle = gr;
    c.beginPath(); const N = 9;
    for (let i = 0; i <= N; i++) { const t = i / N, y = mix(tail, head, t), xx = mix(sx, xl, Math.sqrt(t)) + wob(t) * t, w = mix(w0, w1, t) * (st.stop ? 0.7 : 1); i ? c.lineTo(xx - w, y) : c.moveTo(xx - w, y); }
    for (let i = N; i >= 0; i--) { const t = i / N, y = mix(tail, head, t), xx = mix(sx, xl, Math.sqrt(t)) + wob(t) * t, w = mix(w0, w1, t) * (st.stop ? 0.7 : 1); c.lineTo(xx + w, y); }
    c.closePath(); c.fill();
    /* where it lands it folds, twice over, and throws beads */
    if (head >= floor - 1 && !st.stop) {
      for (let i = 0; i < 3; i++) { const a = now / 70 + i * 2.1; c.fillStyle = i ? J.stream[0] : J.stream[2]; c.beginPath(); c.ellipse(xl + Math.cos(a) * 7 * k, floor - (3 - i) * 2.2 * k, (11 - i * 2) * k, (4.4 - i) * k, Math.sin(a) * 0.3, 0, 7); c.fill(); }
      c.fillStyle = '#fffaf2';
      for (let i = 0; i < 7; i++) { const a = (now / 260 + i * 0.37) % 1, d = (i % 2 ? 1 : -1) * (10 + i * 4) * k; c.globalAlpha = 0.9 * (1 - a); c.beginPath(); c.arc(xl + d * a * 1.3, floor - Math.sin(a * 3.14) * (15 + i * 2) * k, (1.9 - a) * k, 0, 7); c.fill(); }
    }
    c.restore();
  }

  /* a line of light: three wide soft passes under one bright one (a blur costs a whole frame on a small phone) */
  function glowStroke(w, col, far) {
    const ink = c.strokeStyle, a = c.globalAlpha;
    c.strokeStyle = col; for (const q of [1, 0.6, 0.28]) { c.globalAlpha = a * 0.2; c.lineWidth = w + far * 1.3 * q; c.stroke(); }
    c.globalAlpha = a; c.strokeStyle = ink; c.lineWidth = w; c.stroke();
  }

  function drawPool(x, st) {
    const im = pic.pool, k = L.g.U / 100;
    if (!im || !im.width) return;
    const cw = im.width / 3, v = st.level, lift = ease(st.turn);
    const lay = (i, a) => { if (a <= 0) return; c.globalAlpha = a; put(fit('pool' + i, im, i * cw, 0, cw, im.height, 250 * k, 170 * k), x - 85 * k + lift * 5 * k, yz(0) - 44 * k + lift * 5 * k); };
    if (v < 0.625) lay(0, 1 - 0.75 * v * 1.6); else lay(0, 0.25); lay(JUICE[st.side].cell, Math.min(1, v * 1.6)); c.globalAlpha = 1;
    if (st.picked) { const w = 0.86 + 0.02 * Math.sin(performance.now() / 260); c.strokeStyle = '#fffef4'; c.beginPath(); c.ellipse(x, yz(0), w * L.g.U, minor(0, w), 0, 0, 7); glowStroke(4.5 * k, '#ffd76a', 14 * k); }
  }

  /* the keeper: a hen behind the counter, both jugs in her wings */
  function keeper(now) {
    const g = L.g, U = g.U, k = U / 100, im = pic.hen, jug = pic.jug, wing = pic.wing;
    if (!im || !im.width) return;
    const cw = im.width / 5, calm = reduced(), breath = calm ? 0 : Math.sin(now / 900), bob = (S.cheer ? Math.max(0, Math.sin(clamp((now - S.cheer) / 520, 0, 1) * Math.PI)) * 9 : 0);
    const W = 230 * k, H = im.height / cw * W, x0 = g.cx - 115 * k, y0 = yz(5.25 + g.hen);
    c.save(); c.beginPath(); c.rect(g.cx - 300, -200, 600, g.back + 200); c.clip();
    const poses = SIDES.map(side => {
      const st = S[side], s = side === 'left' ? -1 : 1, q = back(st.jug), a = st.jug > 0 ? mix(0, 62, q) : 0;
      const e = ease(st.jug), sx = g.cx + s * (g.gx + mix(0.36, 0.24, e)) * U, sy = yz(mix((g.up ? 3.98 : 4.05) + 0.02 * breath, 3.66, e));
      return { side, s, st, sx, sy, a: a * Math.PI / 180 };
    });
    const js = 0.72 * k;
    for (const p of poses) {
      /* the wing reaches from the shoulder to the handle */
      const ca = Math.cos(p.a), sa = Math.sin(p.a), hx0 = 128 * js, hy0 = 42 * js, hx = p.sx - p.s * (hx0 * ca + hy0 * sa), hy = p.sy + (-hx0 * sa + hy0 * ca);
      const bx = g.cx + p.s * 50 * k, by = yz(2.86 + g.hen * 0.9), d = Math.hypot(hx - bx, hy - by), an = Math.atan2(hy - by, hx - bx);
      if (wing && wing.width) { c.save(); c.translate(bx, by); c.rotate(an); if (p.s < 0) c.scale(1, -1); const wl = d + 34 * k; const f = fit('wing', wing, 0, 0, wing.width, wing.height, 160 * k, 68 * k); c.scale(wl / (160 * k), 1); put(f, -14 * k / (wl / (160 * k)), -34 * k, true); c.restore(); }
    }
    c.restore();
    if (jug && jug.width) for (const p of poses) {
      const w = jug.width / 2; c.save(); c.translate(p.sx, p.sy); c.rotate(p.s * p.a);
      const f = fit('jug' + p.side, jug, p.side === 'left' ? 0 : w, 0, w, jug.height, 200 * js, 160 * js); put(f, (p.side === 'left' ? -36 : -164) * js, -34 * js, true); c.restore();
    }
    const face = now < S.blink + 130 && now > S.blink ? 4 : S.look < 0 ? 2 : S.look > 0 ? 3 : 1;
    if (now > S.blink + 130) S.blink = now + 1700 + ((now * 7) % 2600);
    put(fit('hen' + face, im, face * cw, 0, cw, im.height, W, H), x0, y0 + bob * k + breath * 1.1 * k);
  }

  /* the slates stand in front of the glasses' feet: their own piece of the plate, drawn again over the glass */
  function slates() {
    const g = L.g, im = pic[g.plate], b = g.box, say = f => f ? f.n + '/' + f.d : '', key = 'slates ' + say(S.left.f) + ' ' + say(S.right.f);
    if (!b || !im || !im.width) { if (S.left.f) fraction(c, S.left.f, g.slate[0][0]); if (S.right.f) fraction(c, S.right.f, g.slate[1][0]); return; }
    let f = fits.slates;
    const q = dpr * L.u, X = Math.min(b[0][0], b[3][0]) - 2, Y = b[0][1] - 2;
    if (!f || f.key !== key) {
      f = fits.slates = { key, x: 0, y: 0, q, k: document.createElement('canvas') };
      f.k.width = Math.ceil((Math.max(b[1][0], b[2][0]) + 205 + 4 - X) * q); f.k.height = Math.ceil((b[2][1] + 4 - Y) * q);
      const o = f.k.getContext('2d'); o.imageSmoothingQuality = 'high';
      /* on the same whole pixels as it will be laid down, so the slate drawn over the plate is the plate */
      const px = Math.round((L.ox + X * L.u) * dpr), py = Math.round((L.oy + Y * L.u) * dpr);
      o.setTransform(q, 0, 0, q, L.ox * dpr - px, L.oy * dpr - py);
      for (const dx of [0, 205]) {
        const w = im.width / g.pw, x = b[3][0] + dx, y = b[0][1], bw = b[2][0] - b[3][0], bh = b[2][1] - y;
        o.save(); o.beginPath(); b.forEach((p, i) => i ? o.lineTo(p[0] + dx, p[1]) : o.moveTo(p[0] + dx, p[1])); o.closePath(); o.clip();
        o.drawImage(im, (x - g.px) * w, (y - g.py) * w, bw * w, bh * w, x, y, bw, bh); o.restore();
      }
      if (S.left.f) fraction(o, S.left.f, g.slate[0][0]);
      if (S.right.f) fraction(o, S.right.f, g.slate[1][0]);
    }
    put(f, X, Y);
  }

  /* a ruler of light from one top to the other */
  function ruler(x1, y1, x2, y2, q) {
    if (q <= 0) return;
    const k = L.g.U / 100, e = ease(q), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#fffce8'; c.globalAlpha = Math.min(1, q * 2);
    c.beginPath(); c.moveTo(mix(mx, x1, e), mix(my, y1, e)); c.lineTo(mix(mx, x2, e), mix(my, y2, e)); glowStroke(4.6 * k, '#ffd55e', 18 * k); c.restore();
  }

  function draw(now) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
    if (!pic['glass-up'] || !pic['glass-up'].width) return;
    c.imageSmoothingQuality = 'low'; /* every picture is already its own size */
    toStage();
    const g = L.g, x = {};
    for (const side of SIDES) { const s = side === 'left' ? 1 : -1; x[side] = g.cx - s * g.gx * g.U + s * S[side].slide * (2 * g.gx - 2 * RO - 0.02) * g.U; }
    keeper(now);
    for (const side of SIDES) drawPool(x[side], S[side]);
    for (const side of SIDES) { drawGlass(S[side], x[side], now); stream(S[side], x[side], now); frontRim(x[side]); }
    if (S.rule > 0) ruler(x.left - RO * g.U, yl(S.left.level), x.right + RO * g.U, yl(S.right.level), S.rule);
    if (S.lesson && S.lesson.q > 0) lessonLines(x);
    slates();
  }
  /* the near side of the rim passes in front of the stream */
  function frontRim(x) { const k = L.g.U / 100; c.globalAlpha = 0.85; c.strokeStyle = '#f6fffd'; c.lineWidth = 2.2 * k; arc(x, yz(3.2), RO - 0.02, 3.2, 12, 168); c.stroke(); c.globalAlpha = 1; }
  /* after a miss the picked glass stands against the other and each top is drawn on, so the step between them is plain */
  function lessonLines(x) {
    const g = L.g, q = S.lesson.q, a = S.lesson.side, b = a === 'left' ? 'right' : 'left', m = (x.left + x.right) / 2, U = g.U, k = U / 100;
    /* BRIM's lit parts already show the step */
    if (S[a].level === S[b].level || S.mode === 'brim') return;
    c.save(); c.lineCap = 'round'; c.strokeStyle = '#fffce8'; c.globalAlpha = q;
    const hi = S[a].level > S[b].level ? a : b, lo = hi === a ? b : a, d = hi === 'left' ? 1 : -1, yh = yl(S[hi].level), yo = yl(S[lo].level);
    c.beginPath(); c.moveTo(m - d * RI * U * 0.9, yh); c.lineTo(m + d * RI * U * 1.7 * ease(q), yh); glowStroke(3.8 * k, '#ffd55e', 13 * k);
    c.beginPath(); c.moveTo(m + d * RI * U * 0.32, yo - 3 * k); c.lineTo(m + d * RI * U * 0.32, mix(yo - 3 * k, yh + 3 * k, ease(q))); glowStroke(3.8 * k, '#ffd55e', 13 * k);
    c.restore();
  }

  /* what moves by itself: the jugs, the foam, the bubbles, the look of the keeper */
  let last = 0;
  function step(now) {
    const dt = Math.min(60, now - (last || now)); last = now;
    let live = false;
    for (const side of SIDES) {
      const st = S[side], to = st.tip ? 1 : 0;
      if (st.jug !== to) { st.jug = reduced() ? to : clamp(st.jug + (to ? dt / 230 : -dt / 340), 0, 1); live = true; }
      if (st.foam > 0 && !(S.pouring && !st.stop)) { st.foam = Math.max(0, st.foam - dt / 1500); live = true; }
      const want = st.held ? 1 : 0; if (st.turn !== want) { st.turn = reduced() ? want : clamp(st.turn + (want ? dt / 260 : -dt / 220), 0, 1); live = true; }
      if (st.slideTo !== undefined && st.slide !== st.slideTo) { st.slide = reduced() ? st.slideTo : st.slideTo ? Math.min(1, st.slide + dt / 430) : Math.max(0, st.slide - dt / 260); live = true; }
      for (const e of st.parts) if (e.at) { const a = (now - e.at) / 520; e.g = a < 1 ? 1 - a : 0; e.o = 0.92; if (a < 1) live = true; }
      if (st.drop && now - st.drop < 700 || st.stop && now - st.stop < 1500 || st.start && !st.stop) live = true;
    }
    if (S.ruleAt) { S.rule = reduced() ? 1 : clamp((now - S.ruleAt) / 420, 0, 1); if (S.rule < 1) live = true; }
    if (S.lesson) { const q = reduced() ? 1 : clamp((now - S.lesson.at - 380) / 360, 0, 1); if (q !== S.lesson.q) live = true; S.lesson.q = q; }
    if (S.cheer && now - S.cheer < 540) live = true;
    return live;
  }

  /* the page's own frames: every frame while something moves, a calm twenty a second while nothing does, none when still */
  let drawn = 0, frames = null;
  function loop(now) {
    requestAnimationFrame(loop);
    if (frames) frames(now);
    pace(now);
    if (S.off) return;
    if (S.demo) S.demo(now);
    const live = step(now) || S.pouring || S.dirty;
    if (!live && (reduced() || now - drawn < 48)) return;
    S.dirty = false; drawn = now;
    draw(now);
  }

  const api = {
    S, layout, L: () => L, draw,
    begin() { layout(); requestAnimationFrame(loop); },
    onFrame(fn) { frames = fn; },
    /* a new round: both glasses clean, the jugs up, the new fractions chalked */
    round(mode, left, right, o = {}) {
      S.mode = mode; S.pouring = false; S.rule = 0; S.ruleAt = 0; S.lesson = null; S.look = 0; S.dirty = true;
      for (const side of SIDES) { const st = S[side], keep = { slide: st.slide, slideTo: 0, jug: st.jug, turn: st.turn }; Object.assign(st, fresh(side), keep, { f: side === 'left' ? left : right, hint: o.hint ? 1 : 0, tip: false, cut: false, held: false }); }
    },
    /* the glass that is already full in the same level door, and its marks */
    hold(side, v) { S[side].level = v; S.dirty = true; },
    marks(side, list) { S[side].marks = list; S.dirty = true; },
    pick(side) { S[side].picked = true; S.dirty = true; },
    pour(sides, now, lead) { S.pouring = true; for (const side of sides) { const st = S[side]; st.tip = true; st.start = now + lead - 90; st.stop = 0; st.cut = true; } S.dirty = true; },
    /* a level from the page's own glass; `d` parts are lit one by one as the juice passes them */
    level(side, v, now, d) {
      const st = S[side], was = st.level; st.level = v; S.dirty = true;
      if (v > was && !reduced()) { st.foam = Math.min(1, st.foam + 0.09); if (st.bubbles.length < 16 && Math.random() < 0.4) st.bubbles.push({ t: now, life: 700 + Math.random() * 1100, x: (Math.random() - 0.5) * 0.8, y: yl(v * Math.random() * 0.5), r: 1.3 + Math.random() * 2.2 }); }
      if (d) for (let i = st.parts.length + 1; i <= d; i++) { if (v + 1e-9 >= i / d) { if (i < d) st.parts.push({ v: i / d, o: 0, g: 1, at: now }); else break; } else break; }
    },
    stopped(side, now) { const st = S[side]; if (st.stop) return; st.stop = now; st.tip = false; st.drop = reduced() ? 0 : now + 170; },
    poured() { S.pouring = false; S.dirty = true; },
    lit(side, q) { S[side].lit = q; S.dirty = true; },
    half(q) { S.left.half = S.right.half = q; S.dirty = true; },
    ruler(now) { S.ruleAt = now; },
    beside(side, now) { S[side].slideTo = 1; S.lesson = { side, at: now, q: 0 }; },
    look(d) { S.look = d; },
    nod(now) { if (!reduced()) S.cheer = now; },
    held(side, on) { S[side].held = on; },
    yOf: v => L.Y(yl(v)), frontOf: v => L.Y(yl(v) + minor(lev(v), RI)),
    title(on) { S.title = on; S.dirty = true; }
  };
  return api;
}

/* the doors' small pictures: the same two glasses, seen small */
export function doorPicture(canvas, mode, w, h) {
  const d = 3, c = canvas.getContext('2d'), im = pic['glass-up'];
  canvas.width = w * d; canvas.height = h * d; canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  if (!im || !im.width) return;
  c.scale(d, d); c.imageSmoothingQuality = 'high';
  const cw = im.width / 3, q = cw / 160, gh = h - 4, s = gh / 372, top = 14, gw = 160 * s;
  const glass = (x, cell, v, light) => {
    c.drawImage(im, 0, top * q, cw, 372 * q, x - gw / 2, 2, gw, gh);
    const y = 2 + (592 - 292 * v - 275 - top) * s;
    c.save(); c.beginPath(); c.rect(x - gw / 2, y, gw, h); c.clip(); c.globalAlpha = light ? 0.8 : 1; c.drawImage(im, cell * cw, top * q, cw, 372 * q, x - gw / 2, 2, gw, gh); c.restore();
    c.fillStyle = cell === 1 ? '#7fded4' : '#f0c4e6'; c.beginPath(); c.ellipse(x, y, 60 * s, 13 * s, 0, 0, 7); c.fill();
    if (light) { const yT = 2 + (300 - 275 - top) * s; c.save(); c.shadowColor = '#ffcf4a'; c.shadowBlur = 10; const g = c.createLinearGradient(0, yT, 0, y); g.addColorStop(0, '#fffef2'); g.addColorStop(1, '#ffe27a'); c.fillStyle = g; c.globalAlpha = 0.93; c.fillRect(x - 59 * s, yT, 118 * s, y - yT); c.restore(); }
  };
  const a = w * 0.29, b = w * 0.71;
  if (mode === 'matching') { glass(a, 1, 0.8); glass(b, 2, 0.42); }
  if (mode === 'half') { glass(a, 1, 0.72); glass(b, 2, 0.28); const y = 2 + (592 - 146 - 275 - top) * s; c.strokeStyle = '#fffdf0'; c.lineWidth = 2.4; c.setLineDash([5, 4]); c.shadowColor = '#24323a'; c.shadowBlur = 3; c.beginPath(); c.moveTo(2, y); c.lineTo(w - 2, y); c.stroke(); }
  if (mode === 'brim') { glass(a, 1, 0.8, true); glass(b, 2, 0.45, true); }
  if (mode === 'level') { glass(a, 1, 0.62); glass(b, 1, 0.62); const y = 2 + (592 - 181 - 275 - top) * s; c.strokeStyle = '#fffdf0'; c.lineWidth = 3; c.shadowColor = '#ffb92e'; c.shadowBlur = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, y); c.lineTo(w - 3, y); c.stroke(); c.stroke(); }
}
