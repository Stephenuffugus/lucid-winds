/* GLIMPSE's field book: one page a run through CORE's collectOnce, twenty four at most. A page is a night creature or plant in
 * pencil and wash (plates.js), laid down stroke by stroke by the light of the last fireflies when the run that earned it ends.
 *
 * A run is `count` rounds. The page is earned when the run ends, never before, so a reload in the middle of a run earns
 * nothing. Eight subjects three ways, subject by the page's place mod eight and way by its place mod three, so no two of the
 * twenty four are alike. Upright one page lies open, sideways two; a thumb turns them. No count is shown, nothing is unlocked.
 */
import { collectOnce } from '../math/core/core.js?v=20261229a';
import { PLATES, WASH } from './plates.js?v=20261229a';
import { wetEdge } from './wet.js?v=20261229a';
import { art } from './meadow.js?v=20261229a';

export const JOURNAL_SIZE = 24;
const KINDS = 8, RATIO = 960 / 760, PLATE_W = 0.84, PLATE_X = 0.09, PLATE_Y = 0.05, PENCIL = '#4b4458';
const OPEN = 760, LAY = 3600, TURNS = 460;
const PRESS = [0.45, 0.55, 0.7, 0.8, 0.9, 1.1, 1.3, 1.6];
const plateOf = i => (i % 3) * KINDS + i % KINDS;
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const ease = t => t * t * (3 - 2 * t);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.reducedMotion === 'true' || document.body.dataset.reducedMotion === 'true';

/* ---- the plates, unpacked: a point is two characters, a step of a quarter unit from the one before it */
const CODE = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', AT = {};
for (let i = 0; i < 64; i++) AT[CODE[i]] = i;
function points(s, from) {
  let x = AT[s[from]] * 64 + AT[s[from + 1]], y = AT[s[from + 2]] * 64 + AT[s[from + 3]];
  const out = [x / 4, y / 4];
  for (let k = from + 4; k < s.length; k += 2) { x += AT[s[k]] - 32; y += AT[s[k + 1]] - 32; out.push(x / 4, y / 4); }
  return out;
}
const open = new Map();
function plate(n) {
  if (!open.has(n)) {
    const p = PLATES[n];
    const strokes = p.s.split(' ').map(s => { const at = points(s, 1); let long = 0; for (let k = 2; k < at.length; k += 2) long += Math.hypot(at[k] - at[k - 2], at[k + 1] - at[k - 1]); return { press: PRESS[Number(s[0])], at, long: long + 1.2 }; });
    const washes = p.w.split(' ').map(s => { const at = points(s, 1); let area = 0; for (let k = 0; k < at.length; k += 2) { const j = (k + 2) % at.length; area += at[k] * at[j + 1] - at[j] * at[k + 1]; } return { colour: WASH[AT[s[0]]], at, area: Math.abs(area / 2) }; });
    open.set(n, { strokes, washes, long: strokes.reduce((a, b) => a + b.long, 0) });
  }
  return open.get(n);
}

/* ---- pencil: a line in three pressures, light where the hand lands and lifts, then the paper's tooth bitten out of it */
function pencil(ctx, k, s) {
  const p = s.at, n = p.length / 2;
  ctx.strokeStyle = PENCIL; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const run = (a, b, w, alpha) => { ctx.globalAlpha = alpha; ctx.lineWidth = Math.max(0.6, w * k); ctx.beginPath(); ctx.moveTo(p[a * 2] * k, p[a * 2 + 1] * k); for (let i = a + 1; i <= b; i++) ctx.lineTo(p[i * 2] * k, p[i * 2 + 1] * k); ctx.stroke(); };
  const w = s.press * 0.52;
  if (n < 5) { run(0, n - 1, w * 0.85, 0.72); return; }
  const a = Math.max(1, Math.round(n * 0.16)), b = n - 1 - a;
  run(0, a, w * 0.62, 0.62); run(a, b, w, 0.84); run(b, n - 1, w * 0.55, 0.55);
}
let tooth = null;
function grain() {
  if (tooth) return tooth;
  tooth = sheet(160, 160);
  const x = tooth.getContext('2d'), d = x.createImageData(160, 160);
  let a = 11;
  for (let i = 3; i < d.data.length; i += 4) { a = (a * 16807) % 2147483647; const v = a / 2147483647; d.data[i] = v > 0.55 ? 150 * (v - 0.55) / 0.45 : 0; }
  x.putImageData(d, 0, 0);
  return tooth;
}
const WETS = 360;
/* one wash: large shapes dry with a wet edge, a blade or a spot is a plain touch of the brush */
function wash(ctx, k, w) {
  const trace = (x, q) => { x.beginPath(); x.moveTo(w.at[0] * q, w.at[1] * q); for (let i = 2; i < w.at.length; i += 2) x.lineTo(w.at[i] * q, w.at[i + 1] * q); x.closePath(); };
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out'; trace(ctx, k); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  if (w.area < 70) { ctx.globalAlpha = 0.62; ctx.fillStyle = w.colour; trace(ctx, k); ctx.fill(); ctx.globalAlpha = 1; return; }
  const c = sheet(WETS, WETS), x = c.getContext('2d'), q = WETS / 120;
  x.fillStyle = w.colour; trace(x, q); x.fill();
  /* the wash is thinner where the light falls */
  let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
  for (let i = 0; i < w.at.length; i += 2) { ax = Math.min(ax, w.at[i]); bx = Math.max(bx, w.at[i]); ay = Math.min(ay, w.at[i + 1]); by = Math.max(by, w.at[i + 1]); }
  const g = x.createRadialGradient((ax + (bx - ax) * 0.34) * q, (ay + (by - ay) * 0.28) * q, 0, (ax + (bx - ax) * 0.34) * q, (ay + (by - ay) * 0.28) * q, Math.max(bx - ax, by - ay) * q * 0.8);
  g.addColorStop(0, 'rgba(242,232,207,.62)'); g.addColorStop(1, 'rgba(242,232,207,0)');
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, WETS, WETS); x.globalCompositeOperation = 'source-over';
  wetEdge(c, '#5a4a48');
  ctx.globalAlpha = 0.74; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, 120 * k, 120 * k); ctx.globalAlpha = 1;
}

export function mountJournal({ host, copy, store, gameId, schema, onGo }) {
  const section = document.createElement('section');
  section.id = 'shelf';
  section.hidden = true;
  const frame = document.createElement('div');
  frame.className = 'shelf-frame';
  const canvas = document.createElement('canvas');
  canvas.id = 'shelf-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  frame.append(canvas);
  const go = document.createElement('button');
  go.id = 'shelf-go';
  go.type = 'button';
  go.className = 'lw-btn stone-go';
  go.setAttribute('aria-label', copy.again);
  go.innerHTML = '<svg viewBox="0 0 46 30" aria-hidden="true"><path d="M4 16c8-2 20-2 35-1M28 5c3 4 7 8 12 10-5 2-9 6-12 10" fill="none" stroke="#1d2147" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  section.append(frame, go);
  host.append(section);
  const ctx = canvas.getContext('2d');
  let cells = [], held = 0, kept = 0, B = null, view = 0, anim = null, drag = null, raf = 0;
  const pages = new Map();

  /* ---- a page: paper, then what has been laid on it */
  function begin(i) {
    const w = B.pw, h = B.ph, k = w * PLATE_W / 100, P = { i, k, whole: i >= held, si: 0, wi: 0, tip: null, out: sheet(w, h), ink: null, wet: null };
    if (!P.whole) { P.ink = sheet(100 * k, 120 * k); P.wet = sheet(100 * k, 120 * k); }
    return P;
  }
  function lay(P, share, brush) {
    const p = plate(plateOf(P.i)), x = P.ink.getContext('2d');
    let want = 0; P.laid = P.laid || 0;
    while (P.si < p.strokes.length && (want = P.laid / p.long) < share) { const s = p.strokes[P.si++]; pencil(x, P.k, s); P.laid += s.long; P.tip = [s.at[s.at.length - 2], s.at[s.at.length - 1]]; }
    const w = P.wet.getContext('2d'), upto = Math.round(brush * p.washes.length);
    while (P.wi < upto) wash(w, P.k, p.washes[P.wi++]);
    if (P.si >= p.strokes.length && P.wi >= p.washes.length && !P.whole) {
      P.whole = true; x.globalAlpha = 0.5; x.globalCompositeOperation = 'destination-out'; x.fillStyle = x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, P.ink.width, P.ink.height);
    }
  }
  /* left: the gutter of a left hand page is on its right, so the same sheet lies turned half round */
  function press(P, left) {
    const x = P.out.getContext('2d'), w = P.out.width, h = P.out.height, paper = art('leaf');
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.fillStyle = '#f2e8cf'; x.fillRect(0, 0, w, h);
    if (paper) { x.save(); if (left) { x.translate(w, h); x.rotate(Math.PI); } x.drawImage(paper, 0, 0, w, h); x.restore(); }
    if (P.ink) {
      x.globalCompositeOperation = 'multiply'; x.drawImage(P.wet, w * PLATE_X, h * PLATE_Y); x.drawImage(P.ink, w * PLATE_X, h * PLATE_Y);
      const name = copy.names[PLATES[plateOf(P.i)].k];
      if (P.whole) { x.globalAlpha = 0.86; x.fillStyle = PENCIL; x.textAlign = 'center'; x.font = '400 ' + Math.round(w * 0.082) + 'px "Meadow Pencil"'; x.fillText(name, w * 0.51, h * 0.945); x.globalAlpha = 1; }
      x.globalCompositeOperation = 'source-over';
    }
    return P.out;
  }
  function page(i) {
    if (!pages.has(i)) { const P = begin(i); if (P.ink) lay(P, 9, 1); press(P, B.two && i % 2 === 0); pages.set(i, P); }
    return pages.get(i).out;
  }

  /* ---- the book on the grass */
  function size() {
    const vw = window.visualViewport ? visualViewport.width : innerWidth, vh = window.visualViewport ? visualViewport.height : innerHeight;
    const two = vw > vh && vw >= 560, dpr = Math.min(2, window.devicePixelRatio || 1), rim = 9, lip = two ? rim : 30;
    const high = two ? vh - 40 : Math.min(vh - 330, 640), wide = two ? vw - 300 : Math.min(620, vw - 12);
    const pw = Math.floor(Math.min((high - rim * 2) / RATIO, (wide - rim - lip) / (two ? 2 : 1))), ph = Math.floor(pw * RATIO);
    const w = (two ? pw * 2 + rim * 2 : pw + rim + lip), h = ph + rim * 2;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    B = { two, dpr, w, h, rim: rim * dpr, spine: (two ? rim + pw : lip) * dpr, top: rim * dpr, pw: pw * dpr, ph: ph * dpr };
    canvas.dataset.cell = String(B.pw * PLATE_W);
    pages.clear();
    section.dataset.two = two ? '1' : '';
  }
  const last = () => (B.two ? Math.floor((held - 1) / 2) : held - 1);
  const fore = v => (B.two ? v * 2 + 1 : v), hind = v => (B.two ? v * 2 : v - 1);
  const board = (x, y, w, h) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, 7 * B.dpr); const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#4a4474'); g.addColorStop(1, '#2c2850'); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(214,206,240,.28)'; ctx.lineWidth = B.dpr; ctx.stroke(); };
  function cover() {
    const c = sheet(B.pw + B.rim, B.ph + B.rim * 2), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, c.width, c.height), u = c.width;
    g.addColorStop(0, '#544d82'); g.addColorStop(1, '#2f2a57'); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, c.width, c.height, 7 * B.dpr); x.fill();
    x.globalAlpha = 0.5; x.fillStyle = x.createPattern(grain(), 'repeat'); x.fill(); x.globalAlpha = 1;
    x.strokeStyle = 'rgba(232,216,160,.5)'; x.lineWidth = 1.4 * B.dpr; x.beginPath(); x.roundRect(u * 0.08, u * 0.08, u * 0.84, c.height - u * 0.16, 5 * B.dpr); x.stroke();
    [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]].forEach((d, i) => { const X = u / 2 + d[0] * u * 0.12, Y = c.height * 0.42 + d[1] * u * 0.12, l = x.createRadialGradient(X, Y, 0, X, Y, u * 0.09); l.addColorStop(0, '#fff6d6'); l.addColorStop(0.3, i % 2 ? '#ffcb5c' : '#ffd98a'); l.addColorStop(1, 'rgba(255,203,92,0)'); x.fillStyle = l; x.fillRect(X - u * 0.1, Y - u * 0.1, u * 0.2, u * 0.2); });
    return c;
  }
  /* a leaf on its way over: narrow upright strips round the spine, bent in the middle, darker as it stands up */
  function swing(img, t, back, topPad) {
    const a = t * Math.PI, c = Math.cos(a), s = Math.sin(a), n = 26, w = img.width, h = img.height, bend = 0.10 * s;
    if ((c < 0) !== back) return;
    const at = u => u * c + bend * Math.sin(Math.PI * u) * (c >= 0 ? 1 : -1);
    for (let j = 0; j < n; j++) {
      const u = j / n, v = (j + 1) / n, x0 = B.spine + at(u) * w, x1 = B.spine + at(v) * w, up = 1 + 0.07 * s * u, H = h * up, y = topPad + (h - H) * 0.62;
      const sx = back ? w * (1 - v) : w * u, left = Math.min(x0, x1), wide = Math.abs(x1 - x0) + 0.8;
      ctx.drawImage(img, sx, 0, w / n, h, left, y, wide, H);
      ctx.fillStyle = 'rgba(36,28,66,' + (0.42 * s * (0.35 + 0.65 * Math.sin(Math.PI * u))).toFixed(3) + ')'; ctx.fillRect(left, y, wide, H);
    }
  }
  function light(x, y, r, warm, body) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, warm ? 'rgba(255,206,112,.40)' : 'rgba(140,196,255,.5)'); g.addColorStop(1, warm ? 'rgba(255,203,92,0)' : 'rgba(109,180,255,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over';
    if (body) { ctx.fillStyle = warm ? '#ffcb5c' : '#4a90d9'; ctx.beginPath(); ctx.arc(x, y, body, 0, 7); ctx.fill(); ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(x, y, body * 0.5, 0, 7); ctx.fill(); }
  }
  /* turn: { t, to } a leaf in the air; opening: the cover's own swing; tip: where the pencil is */
  function paint({ t = 0, to = view, opening = 1, tip = null, glow = 1 } = {}) {
    const d = B.dpr, W = canvas.width, H = canvas.height, on = to > view, low = Math.min(view, to), high = Math.max(view, to), moving = to !== view;
    ctx.clearRect(0, 0, W, H);
    const shut = opening < 0.5;
    if (shut) board(B.spine - 6 * d, 0, W - B.spine + 6 * d, H); else board(0, 0, W, H);
    /* the edges of the leaves under this one */
    const under = Math.min(4, held);
    for (let i = under; i > 0; i--) { ctx.fillStyle = i % 2 ? '#d9cba6' : '#efe4c6'; ctx.fillRect(B.spine, B.top + i * 0.9 * d, B.pw + i * 1.3 * d, B.ph); if (!shut && (view > 0 || B.two)) ctx.fillRect(Math.max(3 * d, B.spine - B.pw - i * 1.3 * d), B.top + i * 0.9 * d, Math.min(B.pw, B.spine), B.ph); }
    const right = moving ? high : view, left = moving ? low : view;
    ctx.drawImage(page(fore(right)), B.spine, B.top);
    if (!shut && (B.two || left > 0)) {
      const img = B.two ? page(hind(left)) : blank();
      ctx.drawImage(img, B.spine - B.pw, B.top);
    }
    if (moving) {
      const p = on ? t : 1 - t;
      swing(page(fore(low)), p, false, B.top);
      swing(B.two ? page(hind(high)) : blank(), p, true, B.top);
    }
    if (opening < 1) { const c = B.cover || (B.cover = cover()); swing(c, opening, false, 0); swing(c, opening, true, 0); }
    /* the night on the paper, and the last lights that lit it */
    const cx = tip ? tip[0] : B.spine + (B.two ? 0 : B.pw * 0.5), cy = tip ? tip[1] : B.top + B.ph * 0.44, r = Math.max(W, H) * (tip ? 0.62 : 0.78), g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, '#fffaf0'); g.addColorStop(0.45, tip ? '#d5cbd6' : '#f3e8e0'); g.addColorStop(1, tip ? '#8d86ae' : '#b4a9c4');
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = glow; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(shape(), 0, 0); ctx.globalCompositeOperation = 'source-over';
    if (tip) light(tip[0], tip[1], B.pw * 0.24, true, 2.6 * d);
    /* a corner lifts where another page waits */
    if (!moving && !tip && opening >= 1) { if (view < last()) corner(B.spine + B.pw, 1); if (view > 0) { if (B.two) corner(B.spine - B.pw, -1); else behind(); } }
  }
  /* the multiply above would tint the clear air round the book: keep only where the book is */
  function shape() {
    const which = B.closed ? 'shutMask' : 'mask';
    if (!B[which]) { const x = (B[which] = sheet(canvas.width, canvas.height)).getContext('2d'), from = B.closed ? B.spine - 6 * B.dpr : 0; x.beginPath(); x.roundRect(from, 0, canvas.width - from, canvas.height, 7 * B.dpr); x.fill(); }
    return B[which];
  }
  function blank() { if (!B.blank) { const P = { i: 0, whole: true, out: sheet(B.pw, B.ph), ink: null }; B.blank = press(P, true); } return B.blank; }
  /* upright the page before shows only its edge: a pencil arrow on it says it is there */
  function behind() {
    const d = B.dpr, x = B.spine * 0.52, y = B.top + B.ph * 0.5, a = 7 * d;
    ctx.fillStyle = 'rgba(255,248,226,.75)'; ctx.beginPath(); ctx.ellipse(x, y, 11 * d, 22 * d, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = PENCIL; ctx.lineWidth = 2.4 * d; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x + a * 0.5, y - a * 1.3); ctx.quadraticCurveTo(x - a * 0.2, y - a * 0.4, x - a * 0.6, y); ctx.quadraticCurveTo(x, y + a * 0.5, x + a * 0.5, y + a * 1.3); ctx.stroke();
  }
  function corner(x, side) {
    const s = B.pw * 0.12, y = B.top + B.ph;
    ctx.fillStyle = '#cdbf9c'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - side * s, y); ctx.lineTo(x, y - s); ctx.fill();
    const g = ctx.createLinearGradient(x - side * s, y - s, x - side * s * 0.5, y - s * 0.5); g.addColorStop(0, '#fff8e4'); g.addColorStop(1, '#cbbd9a'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - side * s, y); ctx.quadraticCurveTo(x - side * s * 0.92, y - s * 0.86, x, y - s); ctx.lineTo(x - side * s, y); ctx.fill();
    ctx.strokeStyle = 'rgba(75,68,88,.4)'; ctx.lineWidth = B.dpr; ctx.stroke();
  }

  /* ---- what moves, and only while it moves */
  function stop() { cancelAnimationFrame(raf); raf = 0; anim = null; }
  function rest() { stop(); const n = held - 1; if (pages.get(n) && !pages.get(n).whole) { lay(pages.get(n), 9, 1); press(pages.get(n), B.two && n % 2 === 0); } B.closed = false; paint(); section.dataset.busy = ''; }
  function play(ms, step, done) { stop(); section.dataset.busy = '1'; const t0 = performance.now(); const tick = now => { const p = Math.min(1, (now - t0) / ms); step(p); if (p < 1) raf = requestAnimationFrame(tick); else { raf = 0; done(); } }; anim = tick; raf = requestAnimationFrame(tick); }
  /* the newest page: the cover turns, then the pencil works by one last light */
  function draw() {
    const n = held - 1, P = begin(n), left = B.two && n % 2 === 0; pages.set(n, P); press(P, left);
    const ox = (left ? B.spine - B.pw : B.spine) + B.pw * PLATE_X, oy = B.top + B.ph * PLATE_Y; let lx = 50, ly = 60;
    play(LAY, p => {
      lay(P, Math.min(1, p / 0.78), Math.max(0, (p - 0.34) / 0.66)); press(P, left);
      const tip = P.tip || [50, 60]; lx += (tip[0] - lx) * 0.16; ly += (tip[1] - ly) * 0.16;
      paint({ tip: [ox + lx * P.k, oy + ly * P.k] });
    }, rest);
  }
  function show() {
    section.hidden = false; size(); view = last();
    if (still()) { rest(); return; }
    const n = held - 1; pages.set(n, begin(n)); press(pages.get(n), B.two && n % 2 === 0);
    play(OPEN, p => { const e = ease(p); B.closed = e < 0.5; paint({ opening: e }); }, () => { B.closed = false; paint(); draw(); });
  }
  function turnTo(to, from) {
    if (to < 0 || to > last() || to === view) { rest(); return; }
    if (still()) { view = to; rest(); return; }
    const a = from || 0;
    play(Math.max(120, TURNS * (1 - a)), p => paint({ to, t: a + (1 - a) * ease(p) }), () => { view = to; rest(); });
  }
  frame.addEventListener('pointerdown', e => { if (!B || drag) return; if (section.dataset.busy) rest(); drag = { x: e.clientX, id: e.pointerId, t: 0, to: view, far: 0 }; try { frame.setPointerCapture(e.pointerId); } catch (_) { /* a pen that is already gone */ } });
  frame.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x; drag.far = Math.max(drag.far, Math.abs(dx));
    const to = view + (dx < 0 ? 1 : -1); if (Math.abs(dx) < 6 || to < 0 || to > last()) { if (drag.to !== view) { drag.to = view; paint(); } return; }
    drag.to = to; drag.t = Math.min(0.96, Math.abs(dx) / (B.pw / B.dpr) * (B.two ? 0.55 : 0.9));
    if (!still()) paint({ to, t: drag.t });
  });
  const lift = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const was = drag; drag = null;
    if (e.type === 'pointercancel') { rest(); return; }
    if (was.far < 8) { const r = canvas.getBoundingClientRect(); turnTo(view + (e.clientX > r.left + r.width / 2 ? 1 : -1)); return; }
    if (was.to !== view && was.t > 0.16) turnTo(was.to, was.t); else rest();
  };
  frame.addEventListener('pointerup', lift); frame.addEventListener('pointercancel', lift);
  section.addEventListener('keydown', e => { if (e.key === 'ArrowRight') turnTo(view + 1); else if (e.key === 'ArrowLeft') turnTo(view - 1); });
  window.addEventListener('resize', () => { if (section.hidden || !held) return; const at = B && B.two ? view * 2 : view; stop(); size(); view = Math.min(last(), B.two ? Math.floor(at / 2) : at); rest(); });

  /* a run has ended: one more page, never past twenty four, then the book */
  function earn(byKey) {
    const rec = store.update(gameId, schema, r => {
      const have = Array.isArray(r.collect) ? r.collect : [];
      r.collect = have.length < JOURNAL_SIZE ? collectOnce(have, 'page-' + (have.length + 1)) : have;
    });
    held = Math.min(rec.collect.length, JOURNAL_SIZE);
    cells = [];
    for (let i = 0; i < held; i++) cells.push({ row: Math.floor(i / 6), col: i % 6, shape: PLATES[plateOf(i)].k, ink: i % 3 });
    kept = rec.collect.length;
    show();
    /* focus follows a keyboard; a thumb gets no ring it did not ask for */
    if (byKey) go.focus();
  }

  go.addEventListener('click', () => { stop(); section.hidden = true; pages.clear(); if (onGo) onGo(); });
  /* held: what the store keeps, which the book caps at twenty four and so cannot report past it (CREASE's plant sp3) */
  return { earn, cells: () => cells.map(c => Object.assign({}, c)), held: () => kept, shown: () => !section.hidden };
}
