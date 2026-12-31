/* SPAN, the canyon a child looks into: pictures baked once (art/), put together on one canvas behind the page.
 *
 * Nothing here decides anything. main.js owns the piers, the deck and the count, and writes what they are doing
 * into `pose`; this file only draws it, a little livelier than boxes can be. The elements in #canyon stay the
 * measure of the game (their heights, their tilt); every stone drawn here stands exactly on them.
 */
const V = '20261231a';
const art = (name, type) => './art/' + name + '.' + (type || 'webp') + '?v=' + V;
const NAMES = ['day-up', 'day-side', 'dusk-up', 'dusk-side', 'stones', 'donkey', 'cliffs', 'ledge', 'deck', 'bits'];
const SKIN = { one: 0, oneb: 1, five: 2, ten: 3, hundred: 4 };
/* where things stand in each picture, as parts of its width and height: the fall on the far wall, the gap the birds use */
const PLACE = {
  up: { fall: [0.529, 0.412, 0.054], gap: [0.42, 0.335], hor: 0.30 },
  side: { fall: [0.4655, 0.530, 0.152], gap: [0.45, 0.33], hor: 0.27 }
};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
/* a quantity as stones: hundreds, tens, a five, ones, the biggest at the bottom */
export function stonesOf(n) {
  const list = [], put = (size, times) => { for (let i = 0; i < times; i++) list.push(size); };
  n = Math.max(0, Math.round(n));
  put(100, Math.floor(n / 100)); put(10, Math.floor(n % 100 / 10)); put(5, n % 10 >= 5 ? 1 : 0); put(1, n % 5);
  return list;
}
export function createScene({ sky, canvas, pose, still }) {
  const ctx = canvas.getContext('2d'), sctx = sky.getContext('2d');
  const img = {};
  let left = NAMES.length, W = 0, HH = 0, dpr = 1, dirty = true, last = 0, skip = false;
  const ready = new Promise(done => NAMES.forEach(name => {
    const i = new Image();
    const here = () => { dirty = true; if (--left === 0) done(); };
    /* unpacked once, before the first frame: a sheet unpacked while the deck lands would cost the landing its frames.
       Kept as plain images: turned into bitmaps they gave fewer frames, measured side by side */
    i.onload = () => { if (i.decode) i.decode().then(here, here); else here(); };
    i.onerror = here;
    i.src = art(name); img[name] = i;
  }));
  const ok = name => img[name].complete && img[name].naturalWidth > 0;
  /* ---- the place itself, painted again only when the page turns or the hour changes ---- */
  let cover = { x: 0, y: 0, w: 1, h: 1, place: PLACE.up }, hour = 'day';
  function size() {
    W = window.innerWidth; HH = window.innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
    [sky, canvas].forEach(c => { c.width = Math.round(W * dpr); c.height = Math.round(HH * dpr); });
    dirty = true;
  }
  function paintSky() {
    const turned = W > HH * 0.9, name = hour + (turned ? '-side' : '-up'), i = img[name];
    if (!ok(name)) return;
    const s = Math.max(W / i.naturalWidth, HH / i.naturalHeight), w = i.naturalWidth * s, h = i.naturalHeight * s;
    cover = { x: (W - w) * (turned ? 0.5 : 0.5), y: (HH - h) * 0.1, w, h, place: turned ? PLACE.side : PLACE.up };
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(i, cover.x, cover.y, w, h);
    dirty = false;
    river(i);
  }
  /* where the picture is water: read once from a small copy of it, so the sun only ever glints on the river */
  let shine = [];
  function river(i) {
    const w = 90, h = Math.round(w * i.naturalHeight / i.naturalWidth), c = document.createElement('canvas'), p = cover.place, spots = [];
    c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(i, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, wet = (a, b) => { const o = (b * w + a) * 4; return d[o + 1] > d[o] * 0.98 && d[o + 2] > d[o] * 0.86; };
    for (let b = Math.floor((p.fall[1] + p.fall[2]) * h) + 1; b < h; b++) for (let a = 2; a < w - 2; a++) if (wet(a - 1, b) && wet(a, b) && wet(a + 1, b)) spots.push([(a + 0.5) / w, (b + 0.5) / h]);
    shine = [];
    for (let k = 0; k < 26 && spots.length; k++) shine.push(spots[Math.floor((k * 0.618034 % 1) * spots.length)]);
  }
  const at = (u, v) => [cover.x + u * cover.w, cover.y + v * cover.h];
  /* ---- stones ---- */
  /* one stone: its top and bottom edges keep their shape and the middle is cut to the height asked for */
  function stone(x, y, w, h, size_, pale, seed, bare, named) {
    if (h <= 0.2) return;
    const skin = size_ === 1 ? (seed % 2 ? SKIN.oneb : SKIN.one) : size_ === 5 ? SKIN.five : size_ === 10 ? SKIN.ten : SKIN.hundred;
    const sx = skin * 244 + 2, sy = (pale ? 344 : 0) + 2, k = w / 240, cap = Math.min(20 * k, h * 0.34), sc = cap / k;
    const mid = h - cap * 2, want = Math.min(300 - 0, mid / k), off = 20 + (300 - want) * ((seed * 37 % 100) / 100);
    ctx.drawImage(img.stones, sx, sy, 240, sc, x, y, w, cap + 0.5);
    ctx.drawImage(img.stones, sx, sy + off, 240, Math.max(1, want), x, y + cap, w, mid + 0.5);
    ctx.drawImage(img.stones, sx, sy + 340 - sc, 240, sc, x, y + h - cap, w, cap);
    /* a five and a ten carry a notch for every one in them, cut in both edges, so they can be counted against the ones */
    if (!bare && size_ > 1 && size_ <= 10 && h / size_ >= 3.4) for (let i = 1; i < size_; i++) {
      const ny = y + h - i * h / size_, long = size_ === 10 && i === 5 ? w * 0.13 : w * 0.075;
      ctx.fillStyle = pale ? 'rgba(104,66,58,.62)' : 'rgba(84,28,40,.66)'; ctx.fillRect(x, ny - 1, long, 1.7); ctx.fillRect(x + w - long, ny - 1, long, 1.7);
      ctx.fillStyle = 'rgba(255,222,180,.5)'; ctx.fillRect(x, ny + 0.7, long, 0.9); ctx.fillRect(x + w - long, ny + 0.7, long, 0.9);
    }
    /* only the piece a hand can pick up with its number on it wears that number again on the pile. The stones of a pier
       wear none: a five cut into the seven of seven and five would be a number the sum does not have */
    if (named && size_ > 1 && h > 15) { const high = Math.min(h * 0.66, w * 0.60, 62, w * 0.86 * 118 / (String(size_).length * 112)); number(String(size_), x + w / 2, y + h / 2, high); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.7; number(String(size_), x + w / 2, y + h / 2, high); ctx.restore(); }
  }
  const CELL = 150, GH = 170, ADV = { 0: 116, 1: 92, 5: 112 };
  function number(text, cx, cy, high) {
    const k = high / 118, total = [...text].reduce((a, c) => a + (ADV[c] || 110) * k, 0);
    let x = cx - total / 2;
    for (const c of text) {
      const a = (ADV[c] || 110) * k;
      ctx.drawImage(img.bits, '0123456789'.indexOf(c) * CELL, 0, CELL, GH, x + a / 2 - CELL * k / 2, cy - GH * k / 2, CELL * k, GH * k);
      x += a;
    }
  }
  /* the side of a pier that faces the gap: the left one turns from the sun, the right one takes it */
  function flank(x, y, w, h, side) {
    const d = Math.max(5, w * 0.10), g = ctx.createLinearGradient(side === 'left' ? x + w : x - d, 0, side === 'left' ? x + w + d : x, 0);
    if (side === 'left') { g.addColorStop(0, '#6d3440'); g.addColorStop(1, '#4b2636'); } else { g.addColorStop(0, '#c9764c'); g.addColorStop(1, '#a65640'); }
    ctx.fillStyle = g;
    ctx.beginPath();
    if (side === 'left') { ctx.moveTo(x + w - 1, y + 1); ctx.lineTo(x + w + d, y + d * 0.5); ctx.lineTo(x + w + d, y + h); ctx.lineTo(x + w - 1, y + h); }
    else { ctx.moveTo(x + 1, y + 1); ctx.lineTo(x - d, y + d * 0.5); ctx.lineTo(x - d, y + h); ctx.lineTo(x + 1, y + h); }
    ctx.fill();
  }
  /* a pier in dressed courses, the same on both sides whatever the sum: what stands there while a child builds. Under the
     cap a smooth slab, `slab` px high and the same on both, for the numbers of that side of the sum to stand on */
  function dressed(x, top, w, foot, side, slab) {
    flank(x, top, w, foot - top, side);
    ctx.fillStyle = '#4a2430'; ctx.fillRect(x, top, w, foot - top);
    const course = w * 0.27;
    let y = top, k = 0;
    for (; y < foot; y += course, k++) {
      const h = Math.min(course, foot - y), cut = k === 0 ? 1 : [0.42, 0.64, 0.5][k % 3];
      if (k === 0) stone(x - 3, y, w + 6, h, 1, false, 1, true);
      else { stone(x, y, w * cut, h, 1, false, k * 3, true); stone(x + w * cut, y, w * (1 - cut), h, 1, false, k * 5 + 1, true); }
    }
    if (slab > 20) { ctx.fillStyle = 'rgba(58,20,34,.55)'; ctx.fillRect(x + 1, top + course - 2, w - 2, slab + 5); stone(x + 2, top + course, w - 4, slab, 10, false, 5, true); }
  }
  /* a pier as the stones it is made of, `list` from the bottom up, each {size, pale}; `unit` px to a one */
  function counted(x, foot, w, unit, list, side, total, glowFrom, glow) {
    const top = foot - total * unit;
    flank(x, top, w, foot - top + 26, side);
    ctx.fillStyle = '#4a2430'; ctx.fillRect(x + 1, top + 1, w - 2, foot - top);
    let y = foot, sum = 0, i = 0;
    const joints = [];
    while (i < list.length) {
      let s = list[i].size, n = s;
      const pale = list[i].pale, opens = i > 0 && list[i].first;
      i++;
      /* stones too thin to see on their own stand as one */
      if (n * unit < 5) while (i < list.length && !list[i].first && list[i].pale === pale && list[i].size === s) { n += s; i++; }
      const h = n * unit;
      y -= h;
      stone(x, y, w, h, n === s ? s : 5, pale, i * 7 + (pale ? 3 : 0), n !== s);
      /* where one number of the sum ends and the next begins: a deep joint */
      if (opens) joints.push(y + h);
      sum += n;
    }
    for (const j of joints) { ctx.fillStyle = '#3f1c2c'; ctx.fillRect(x - 1, j - 2, w + 2, 4); ctx.fillStyle = 'rgba(255,226,184,.55)'; ctx.fillRect(x, j + 2, w, 1.2); }
    if (glow > 0 && glowFrom < total) {
      const gy = foot - total * unit, gh = (total - glowFrom) * unit;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = glow * 0.62; ctx.fillStyle = '#ffb14a'; ctx.fillRect(x, gy, w, gh);
      ctx.globalAlpha = glow; ctx.lineWidth = 3; ctx.strokeStyle = '#ffe9a8'; ctx.strokeRect(x + 1.5, gy + 1.5, w - 3, Math.max(1, gh - 3));
      ctx.restore();
    }
  }
  function plinth(x, foot, w, low) {
    ctx.fillStyle = '#4a2430'; ctx.fillRect(x - 5, foot, w + 10, low - foot);
    stone(x - 6, foot, w + 12, Math.max(22, low - foot), 100, false, 2, true);
  }
  /* ---- ropes, deck ---- */
  function rope(x0, y0, x1, y1, thick, sag, shake) {
    const n = sag || shake ? 14 : 1;
    let px = x0, py = y0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, b = Math.sin(t * Math.PI), x = mix(x0, x1, t) + (shake || 0) * b * (n > 1 ? Math.cos(i * 2.4) * 0.3 + 0.7 : 1), y = mix(y0, y1, t) + (sag || 0) * b;
      const L = Math.hypot(x - px, y - py), k = thick / 18;
      ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(y - py, x - px));
      for (let d = 0; d < L; d += 354 * k) { const part = Math.min(354 * k, L - d) + 0.7; ctx.drawImage(img.bits, 240, 190, Math.min(360, part / k), 26, d, -13 * k, part, 26 * k); }
      ctx.restore();
      px = x; py = y;
    }
  }
  /* the deck: planks on a beam, lashed; its walking face is 15 px over the foot of the beam. Drawn in its own frame, its
     left end's foot at 0,0 */
  const DECK = 0.34;
  function deck(w, load) {
    const post = 0.30, high = 34;
    [0.03, 0.35, 0.65, 0.97].forEach((u, i, a) => {
      ctx.drawImage(img.bits, 620, 190, 60, 170, u * w - 30 * post, -15 - high, 60 * post, 170 * post * 0.78);
      if (i) rope(a[i - 1] * w, -11 - high + 4, u * w, -11 - high + 4, 3.6, 9);
    });
    const need = w / DECK;
    ctx.drawImage(img.deck, 0, 30, Math.min(1500, need), 80, 0, (30 - 105) * DECK, w, 80 * DECK);
  }
  /* ---- the donkey: one animal, its poses baked in order ---- */
  const FRAMES = { wait: [0, 4], test: [4, 4], walk: [8, 8], refuse: [16, 4], eat: [20, 4], look: [24, 4] };
  function donkey(name, f, x, y, high, turn, shade) {
    const [from, n] = FRAMES[name], i = from + (Math.floor(f) % n + n) % n, k = high / 190;
    ctx.save(); ctx.translate(x, y); if (turn) ctx.rotate(turn);
    if (shade !== 0) { ctx.fillStyle = 'rgba(52,18,40,.34)'; ctx.beginPath(); ctx.ellipse(5 * k * 2, 1, 84 * k, 7 * k + 1, 0, 0, 7); ctx.fill(); }
    ctx.drawImage(img.donkey, i % 7 * 240, Math.floor(i / 7) * 240, 240, 240, -112 * k, -235 * k, 240 * k, 240 * k);
    ctx.restore();
  }
  const waitPose = (t, seed) => { const c = (t + (seed || 0)) % 5200; return c < 160 ? 3 : c > 2300 && c < 2650 ? 2 : c % 1800 < 900 ? 0 : 1; };
  /* ---- the live things in the air: birds, water, dust, gravel ---- */
  const bits = [];
  function puff(x, y, n, power) {
    if (still()) return;
    for (let i = 0; i < n; i++) bits.push({ k: 'dust', x: x + (Math.random() - 0.5) * power * 1.4, y: y - Math.random() * 4, vx: (Math.random() - 0.5) * power * 1.5, vy: -Math.random() * power * 0.5 - 6, r: 5 + Math.random() * power * 0.22, t: 0, life: 620 + Math.random() * 500 });
  }
  function gravel(x, y, n) {
    if (still()) return;
    for (let i = 0; i < n; i++) bits.push({ k: 'grit', x: x + (Math.random() - 0.5) * 26, y, vx: (Math.random() - 0.5) * 34, vy: 10 + Math.random() * 30, r: 1.2 + Math.random() * 2.2, t: -Math.random() * 900, life: 1300, c: ['#a4553f', '#d98a5b', '#7a3a3c', '#f0b684'][i % 4] });
  }
  function drawBits(dt) {
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.t += dt;
      if (b.t < 0) continue;
      if (b.t > b.life) { bits.splice(i, 1); continue; }
      const s = dt / 1000, p = b.t / b.life;
      b.x += b.vx * s; b.y += b.vy * s;
      if (b.k === 'dust') {
        b.vx *= 1 - 1.8 * s; b.vy *= 1 - 1.5 * s;
        const r = b.r * (0.6 + 1.6 * p), g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
        g.addColorStop(0, 'rgba(255,226,186,' + 0.62 * (1 - p) + ')'); g.addColorStop(1, 'rgba(240,180,140,0)');
        ctx.fillStyle = g; ctx.fillRect(b.x - r, b.y - r, r * 2, r * 2);
      } else {
        /* a chip of rock, turning as it falls: a lit face and a face in shade */
        b.vy += 620 * s;
        const r = b.r * 1.35, spin = b.t / 170 * (b.vx < 0 ? -1 : 1) + b.r * 5;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(spin);
        ctx.fillStyle = b.c; ctx.beginPath(); ctx.moveTo(-r, -r * 0.3); ctx.lineTo(-r * 0.1, -r * 0.95); ctx.lineTo(r, -r * 0.2); ctx.lineTo(r * 0.35, r * 0.8); ctx.lineTo(-r * 0.7, r * 0.6); ctx.fill();
        ctx.fillStyle = 'rgba(74,24,44,.45)'; ctx.beginPath(); ctx.moveTo(r, -r * 0.2); ctx.lineTo(r * 0.35, r * 0.8); ctx.lineTo(-r * 0.7, r * 0.6); ctx.lineTo(r * 0.1, r * 0.05); ctx.fill();
        ctx.restore();
      }
    }
  }
  function water(t) {
    const p = cover.place, dusk = hour === 'dusk';
    /* a thin fall on the far wall: a soft veil, two threads that break on one ledge, and a breath of mist at its foot */
    const [fx, fy, fh] = p.fall, [x, y] = at(fx, fy), h = fh * cover.h, w = Math.max(3.4, cover.h * 0.0058), step = 0.56;
    ctx.save(); ctx.lineCap = 'round';
    ctx.globalAlpha = dusk ? 0.55 : 1;
    const veil = (wide, alpha) => {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, 'rgba(255,250,238,0)'); g.addColorStop(0.07, 'rgba(255,252,244,' + alpha + ')'); g.addColorStop(0.8, 'rgba(232,246,244,' + alpha * 0.8 + ')'); g.addColorStop(1, 'rgba(232,246,244,0)');
      ctx.fillStyle = g; ctx.beginPath();
      ctx.moveTo(x - wide * 0.30, y); ctx.quadraticCurveTo(x - wide * 0.42, y + h * 0.3, x - wide * 0.44, y + h * step);
      ctx.lineTo(x - wide * 0.72, y + h * (step + 0.03)); ctx.lineTo(x - wide * 0.80, y + h); ctx.lineTo(x + wide * 0.74, y + h);
      ctx.lineTo(x + wide * 0.60, y + h * (step + 0.03)); ctx.lineTo(x + wide * 0.34, y + h * step); ctx.quadraticCurveTo(x + wide * 0.32, y + h * 0.3, x + wide * 0.22, y); ctx.fill();
    };
    veil(w * 2.1, 0.22); veil(w * 1.35, 0.40); veil(w * 0.8, 0.85);
    ctx.lineWidth = Math.max(0.6, w * 0.13);
    for (let i = 0; i < 9; i++) {
      const u = (t / (760 + i % 3 * 90) + i * 0.137) % 1, o = ((i * 37 % 11) / 10 - 0.5) * w * (u > step ? 1.1 : 0.6);
      ctx.strokeStyle = i % 2 ? 'rgba(126,160,170,' + 0.5 * Math.sin(Math.PI * u) + ')' : 'rgba(255,255,255,' + 0.8 * Math.sin(Math.PI * u) + ')';
      ctx.beginPath(); ctx.moveTo(x + o, y + u * h * 0.9); ctx.lineTo(x + o * 1.05, y + (u * 0.9 + 0.09) * h); ctx.stroke();
    }
    for (let i = 0; i < 3; i++) {
      const r = h * (0.17 + i * 0.05) * (1 + 0.08 * Math.sin(t / 520 + i * 2)), mx = x + (i - 1) * r * 0.55, my = y + h * (1.0 - i % 2 * 0.03), m = ctx.createRadialGradient(mx, my, 0, mx, my, r);
      m.addColorStop(0, 'rgba(255,246,232,.42)'); m.addColorStop(1, 'rgba(255,246,232,0)');
      ctx.fillStyle = m; ctx.fillRect(mx - r, my - r, r * 2, r * 2);
    }
    /* sun on the river: slim lights, longer the nearer they are */
    ctx.fillStyle = dusk ? '#ffc9a2' : '#fff6d8';
    shine.forEach(([u, v], i) => {
      const a = Math.pow(Math.max(0, Math.sin(t / 900 + i * 2.4)), 2); if (a < 0.03) return;
      const [gx, gy] = at(u, v), l = cover.h * 0.0085 * (0.35 + 1.1 * Math.max(0, v - 0.4));
      ctx.globalAlpha = a * (dusk ? 0.4 : 0.62);
      ctx.beginPath(); ctx.ellipse(gx + Math.sin(t / 1300 + i) * 2, gy, l, Math.max(0.5, l * 0.10), 0, 0, 7); ctx.fill();
    });
    ctx.restore();
  }
  function swifts(t) {
    const [cx, cy] = at(...cover.place.gap), R = Math.min(W, HH);
    ctx.save(); ctx.strokeStyle = hour === 'dusk' ? '#2c1836' : '#50303f'; ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = t / (2300 + i * 260) + i * 1.9, x = cx + Math.cos(a) * R * (0.16 + i * 0.028) + Math.sin(a * 0.37) * R * 0.08, y = cy + Math.sin(a * 1.7) * R * 0.055 + i * 6;
      const near = 0.6 + 0.4 * Math.sin(a), s = (3.4 + 3 * near), f = Math.sin(t / 95 + i * 2) * (Math.sin(t / 800 + i) > 0 ? 1 : 0.15), d = -Math.sin(a) > 0 ? 1 : -1;
      ctx.lineWidth = 1 + near * 0.7; ctx.globalAlpha = 0.55 + near * 0.4;
      ctx.beginPath(); ctx.moveTo(x - s * 1.5, y - s * f * 0.9 + 1); ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.7 * f - s * 0.3, x, y); ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.7 * f - s * 0.3, x + s * 1.5, y - s * f * 0.9 + 1); ctx.moveTo(x, y); ctx.lineTo(x - d * s * 0.7, y + 1); ctx.stroke();
    }
    ctx.restore();
  }
  function cliff(side, edge, top, w) {
    const k = Math.max(w * 1.30 / 304, 0.30), cw = 304 * k, ch = Math.max(880 * k, HH - top + 4);
    /* the open edge of the sprite's cap stands at `edge` */
    if (side === 'left') ctx.drawImage(img.cliffs, 0, 0, 304, 880, edge - cw * 0.93, top - 6 * k, cw, ch);
    else ctx.drawImage(img.cliffs, 312, 0, 304, 880, edge - cw * 0.07, top - 6 * k, cw, ch);
  }
  function ledge(y) {
    const k = Math.max(W / 1674, (HH - y + 30) / 468, 0.42), w = 1674 * k;
    const g = ctx.createLinearGradient(0, y - 46, 0, y + 26);
    g.addColorStop(0, 'rgba(74,34,48,0)'); g.addColorStop(1, 'rgba(74,34,48,.75)');
    ctx.fillStyle = g; ctx.fillRect(0, y - 46, W, 72);
    ctx.drawImage(img.ledge, (W - w) * 0.35, y - 30 * k, w, 468 * k);
  }
  /* ---- the donkey's mind: where it is and what it is doing, from what the deck did ---- */
  const D = { x: 0, act: 'wait', t0: 0, from: 0, said: false };
  function say(what) { if (pose.onDonkey) pose.onDonkey(what); }
  function act(name, now) { D.act = name; D.t0 = now; D.from = D.x; D.said = false; }
  function mind(now, g) {
    const high = g.high, home = g.home, past = g.past, t = now - D.t0, quick = still();
    if (pose.walkIn) { pose.walkIn = false; D.x = quick ? home : home - high * 1.3; act(quick ? 'wait' : 'come', now); }
    if (pose.settledAt && pose.settledAt !== D.seen) { D.seen = pose.settledAt; if (D.act !== 'cross') { D.x = home; act('test', now); } }
    if (!pose.laid && (D.act === 'test' || D.act === 'refuse')) act('back', now);
    let frame = 'wait', f = waitPose(now), turn = 0, y = g.cliffY;
    const speed = high * 1.25 / 1000;
    if (D.act === 'come') { D.x = Math.min(home, D.from + t * speed); frame = 'walk'; f = t / 85; if (D.x >= home) act('wait', now); }
    else if (D.act === 'wait') { D.x = home; if (t > 6500 && !quick) { frame = 'eat'; f = t / 420; if (t > 10500) act('wait', now); } }
    else if (D.act === 'test') {
      D.x = Math.min(home + high * 0.16, D.from + t * speed * 0.6); frame = 'test'; f = Math.min(3, t / 150);
      if (t > 560 && !D.said) { D.said = true; say('hoof'); if (pose.flat) puff(g.deckX + 4, g.deckY(g.deckX + 4), 3, 10); else gravel(g.lowX, g.lowY, 16); }
      if (t > 980) act(pose.flat ? 'cross' : 'refuse', now);
    } else if (D.act === 'refuse') { D.x = Math.max(home - high * 0.10, D.from - t * speed * 0.35); frame = t < 900 ? 'refuse' : 'wait'; f = t < 900 ? Math.min(3, t / 190) : waitPose(now); }
    else if (D.act === 'back') { D.x = mix(D.from, home, Math.min(1, t / 300)); if (t > 300) act('wait', now); }
    else if (D.act === 'cross') {
      if (quick) D.x = past; else D.x = Math.min(past, D.from + t * speed); frame = 'walk'; f = t / 85;
      if (!D.said) { D.said = true; say('cross'); }
      if (D.x >= past) act('look', now);
    } else if (D.act === 'look') { frame = t < 1900 ? 'look' : 'eat'; f = t < 1900 ? Math.min(3, t / 170) : t / 420; }
    if (D.x > g.deckX - high * 0.05 && D.x < g.deckEnd + high * 0.05) { y = mix(g.cliffY, g.deckY(D.x), 1); turn = g.turn; }
    donkey(frame, f, D.x, y, high, turn);
  }
  /* ---- one frame of the canyon ---- */
  function canyon(now, dt) {
    const r = pose.rect; if (!r || r.width < 2) return;
    const wide = r.width, H = r.height, X = r.left, Y = r.top, pw = pose.pw * wide, xl = X + pose.px * wide, xr = X + wide - pose.px * wide - pw;
    const bottom = Y + H, foot = bottom - pose.base, low = bottom + 24;
    const deckL = xl, deckR = xr + pw, dw = deckR - deckL, cliffTop = Y + pose.room - 14 + 12;
    const high = clamp(Math.min(pw * 0.88, pose.room * (W > HH ? 0.53 : 0.60)), 42, 110);
    const since = pose.laid ? now - pose.layAt : -1;
    cliff('left', xl - 2, cliffTop, pose.px * wide);
    cliff('right', xr + pw + 2, cliffTop, pose.px * wide);
    [['left', xl, pose.hL], ['right', xr, pose.hR]].forEach(([side, x, h]) => {
      const list = pose.stones[side], total = list.reduce((a, s) => a + s.size, 0), top = bottom - h;
      if (!pose.laid) { dressed(x, top, pw, foot, side, pose.slab); plinth(x, foot, pw, low); return; }
      const other = pose.stones[side === 'left' ? 'right' : 'left'].reduce((a, s) => a + s.size, 0);
      plinth(x, foot, pw, low);
      if (total) counted(x, foot, pw, (h - pose.base) / total, list, side, total, other, total > other ? glowNow(now) : 0);
      if (since < 240) { ctx.save(); ctx.globalAlpha = 1 - Math.max(0, since) / 240; dressed(x, top, pw, foot, side, pose.slab); ctx.restore(); }
    });
    /* the low side: every stone it lacks, drawn in chalk where it would stand, to be counted */
    const gone = pose.short;
    if (pose.laid && gone && gone.px > 0.5) {
      const x = gone.side === 'left' ? xl : xr, n = Math.max(1, Math.round((gone.px) / Math.max(0.01, gone.unit))), each = gone.px / n, group = each >= 5 ? 1 : each * 10 >= 5 ? 10 : n;
      ctx.save(); ctx.globalAlpha = clamp(gone.show * 1.6 - 0.6, 0, 1); ctx.lineWidth = 1.8; ctx.strokeStyle = '#fff3dc'; ctx.fillStyle = 'rgba(255,240,212,.30)'; ctx.setLineDash([6, 4]); ctx.lineCap = 'round';
      for (let i = 0; i < n; i += group) { const h = Math.min(group, n - i) * each, y = bottom - gone.low - i * each - h; ctx.beginPath(); ctx.roundRect(x + 2.5, y + 1.6, pw - 5, Math.max(1, h - 3.2), 3); ctx.fill(); ctx.stroke(); }
      ctx.restore();
    }
    /* the child's own stones, on the pier they were given to: those that have landed, for the ones a tap sent are in the air */
    const down = pose.pile.count - (pose.pile.air || 0);
    if (!pose.laid && down > 0) {
      const p = pose.pile, x = p.side === 'left' ? xl : xr, list = stonesOf(down), base = bottom - pose.neutral;
      const s = clamp((now - p.at) / 200, 0, 1), fall = still() ? 0 : -26 * (1 - s * s);
      let y = base, i = 0, sum = 0;
      const unit = p.unit, moved = down - p.fresh;
      ctx.fillStyle = 'rgba(60,20,40,.4)'; ctx.fillRect(x + 3, base - 2, pw - 2, 5);
      for (const size_ of list) {
        const h = size_ * unit; y -= h; sum += size_; i++;
        const fresh = sum > moved;
        if (h < 2 && i % 2) continue;
        stone(x + 4 + (i * 53 % 5 - 2) * 0.7, y + (fresh ? fall : 0), pw - 8, h, size_, true, i * 7 + size_, false, p.named && size_ >= 10);
      }
      if (s >= 1 && p.dusted !== p.at && !still()) { p.dusted = p.at; puff(x + 8, base - (moved > 0 ? moved * unit : 0), 4, 22); puff(x + pw - 8, base - (moved > 0 ? moved * unit : 0), 4, 22); }
    }
    /* the deck: lifted, level and slowly breathing on its ropes while a child builds; down in one swing when it is laid */
    const hoist = pose.hoist + Y, sway = still() ? 0 : Math.sin(now / 1500) * 2.2, rest = Y + pose.spanTop + 10;
    let y = hoist + sway, turn = still() ? 0 : Math.sin(now / 1900) * 0.006, px = deckL, piv = 0, free = 0;
    if (pose.laid) {
      const p = clamp(since / 210, 0, 1), q = still() ? 1 : p * p;
      y = mix(hoist, rest, q);
      piv = pose.tilt < 0 ? dw : pose.tilt === 0 ? dw / 2 : 0;
      turn = pose.tilt * pose.angle * Math.PI / 180;
      if (!still() && since > 600 && since < 1500 && pose.tilt) turn += Math.sin((since - 600) / 62) * 0.012 * Math.exp(-(since - 600) / 230) * pose.tilt;
      free = pose.flat ? clamp((since - 700) / 700, 0, 1) : 0;
      if (since > 205 && pose.thudAt !== pose.layAt) { pose.thudAt = pose.layAt; puff(xl + pw / 2, rest, 8, 40); puff(xr + pw / 2, rest, 8, 40); }
      if (pose.settledAt && pose.tilt && pose.grit !== pose.layAt) { pose.grit = pose.layAt; }
    } else if (pose.liftAt && now - pose.liftAt < 420) { y = mix(pose.liftFrom + Y, hoist, ease((now - pose.liftAt) / 420)); }
    const c = Math.cos(turn), n = Math.sin(turn);
    /* deck point u px along and v px up, on the page */
    const on = (u, v) => [px + piv + (u - piv) * c + v * n, y + (u - piv) * n - v * c];
    const topY = Math.min(Y - 30, 0), hum = glowNow(now) > 0 ? Math.sin(now / 14) * 2.6 * glowNow(now) : 0;
    [0.10, 0.90].forEach((u, i) => {
      const [a, b] = on(u * dw, 13);
      if (free >= 1) return;
      if (free > 0) rope(a, topY - 10, a + 4, mix(b, topY - 40, free), 5.5, 0, 6 * free);
      else rope(a + (u - 0.5) * -8, topY, a, b, 5.5, 0, hum * (i ? -1 : 1) + (pose.laid ? 0 : 0.01));
    });
    /* the shade the deck throws on the piers */
    if (pose.laid && since > 200) { ctx.fillStyle = 'rgba(58,18,40,.36)'; [[xl, pose.hL], [xr, pose.hR]].forEach(([x, h]) => ctx.fillRect(x, Math.max(bottom - h, rest - 1), pw, Math.min(9, h))); }
    ctx.save(); ctx.translate(px + piv, y); ctx.rotate(turn); ctx.translate(-piv, 0); deck(dw); ctx.restore();
    const deckY = x => { const u = clamp(x - deckL, 0, dw), [, b] = on(u, 14); return b; };
    const lowRight = pose.tilt > 0;
    mind(now, { high, home: Math.max(X + high * 0.42, xl - high * 0.44), past: Math.min(X + wide - high * 0.5, deckR + high * 0.42), cliffY: cliffTop + 5, deckX: deckL, deckEnd: deckR, deckY, turn, lowX: lowRight ? deckR - 12 : deckL + 12, lowY: on(lowRight ? dw : 0, 0)[1] });
    drawBits(dt);
    ledge(bottom - 4);
  }
  const glowNow = now => { if (!pose.glowAt) return 0; const t = now - pose.glowAt; return t < 0 || t > 2100 ? 0 : still() ? 0.7 : Math.sin(Math.PI * t / 2100) * (0.75 + 0.25 * Math.sin(t / 110)); };
  /* ---- the road: every span laid so far, standing in the canyon at dusk, the newest nearest, the fire at its end ---- */
  const scratch = document.createElement('canvas'), sx2 = scratch.getContext('2d');
  scratch.width = scratch.height = 240;
  /* the donkey by firelight: plum over all of it, the fire's orange on the side that faces it */
  function donkeyAtNight(name, f, x, y, high, now) {
    const [from, n] = FRAMES[name], i = from + (Math.floor(f) % n + n) % n, k = high / 190, fl = still() ? 0.5 : 0.5 + 0.09 * Math.sin(now / 130) + 0.05 * Math.sin(now / 53);
    sx2.globalCompositeOperation = 'source-over'; sx2.clearRect(0, 0, 240, 240);
    sx2.drawImage(img.donkey, i % 7 * 240, Math.floor(i / 7) * 240, 240, 240, 0, 0, 240, 240);
    sx2.globalCompositeOperation = 'source-atop';
    sx2.fillStyle = 'rgba(52,20,66,.60)'; sx2.fillRect(0, 0, 240, 240);
    const g = sx2.createLinearGradient(90, 60, 235, 190); g.addColorStop(0, 'rgba(255,150,70,0)'); g.addColorStop(1, 'rgba(255,156,74,' + fl + ')');
    sx2.fillStyle = g; sx2.fillRect(0, 0, 240, 240);
    ctx.fillStyle = 'rgba(26,8,34,.5)'; ctx.beginPath(); ctx.ellipse(x - 16 * k, y + 1, 96 * k, 7 * k + 1, 0, 0, 7); ctx.fill();
    ctx.drawImage(scratch, x - 112 * k, y - 235 * k, 240 * k, 240 * k);
  }
  /* the canyon's own rim, where the road began: the left hand rock, at night, as small as it is far away */
  const rimRock = document.createElement('canvas');
  function rim(x, y, k, haze) {
    if (!rimRock.width || rimRock.dataset.done !== '1') {
      rimRock.width = 304; rimRock.height = 880; const c = rimRock.getContext('2d');
      c.drawImage(img.cliffs, 0, 0, 304, 880, 0, 0, 304, 880); c.globalCompositeOperation = 'source-atop';
      const g = c.createLinearGradient(0, 0, 0, 880); g.addColorStop(0, 'rgba(94,38,70,.42)'); g.addColorStop(0.25, 'rgba(76,36,78,.74)'); g.addColorStop(1, 'rgba(84,48,92,.96)');
      c.fillStyle = g; c.fillRect(0, 0, 304, 880);
      c.globalCompositeOperation = 'destination-out';
      const f = c.createLinearGradient(0, 380, 0, 880); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); c.fillStyle = f; c.fillRect(0, 380, 304, 500);
      const e = c.createLinearGradient(0, 0, 150, 0); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = e; c.fillRect(0, 0, 150, 880);
      rimRock.dataset.done = '1';
    }
    ctx.save(); ctx.globalAlpha = 1 - haze * 0.25; ctx.drawImage(rimRock, x - 304 * k, y - 8 * k, 304 * k, 880 * k); ctx.restore();
  }
  function camp(now, dt) {
    const a = pose.road; if (!a || !a.length) return;
    const near = a[0], turned = W > HH, groundY = near.top, edge = near.x + near.w, gw = W - edge, high = clamp(gw * 0.86, 84, turned ? 122 : 132);
    for (let i = a.length - 1; i >= 0; i--) {
      const s = a[i], k = s.k, w = s.w, next = a[i + 1], fall = i === 0 && pose.roadAt && !still() ? -16 * (1 - Math.pow(clamp((now - pose.roadAt) / 220, 0, 1), 2)) : 0;
      /* a span runs from its own pier, further off, to the pier in front of it: y0 is its far end, y1 its near end */
      const y1 = s.top + fall, y0 = s.far + fall, thick = Math.max(1, 17 * k), pierW = Math.max(1, 34 * k), x0 = s.x, legs = (HH * (turned ? 1.42 : 1.02) - s.hor) * s.kFar - (s.far - s.hor), haze = 1 - k;
      if (w < 0.4) continue;
      if (i === a.length - 1) rim(x0 + pierW * 0.6, y0 + 1, Math.max(0.10, s.kFar * (turned ? 0.50 : 0.42)), haze);
      /* its far pier */
      const px = x0 - pierW * 0.5;
      ctx.fillStyle = '#2b1736'; ctx.fillRect(px + pierW * 0.8, y0 + 1, pierW * 0.42, legs);
      if (pierW > 5) {
        let py = y0, j = 0;
        for (; py < y0 + legs; j++) { const h = Math.min(pierW * (j ? 0.46 : 0.3), y0 + legs - py); stone(px, py, pierW, h, 1, false, j + i * 3, true); py += h; }
      } else { ctx.fillStyle = '#a4604f'; ctx.fillRect(px, y0, pierW, legs); }
      const g = ctx.createLinearGradient(0, y0, 0, y0 + legs);
      g.addColorStop(0, 'rgba(120,44,66,' + (0.10 + haze * 0.20) + ')'); g.addColorStop(0.35, 'rgba(70,30,74,.62)'); g.addColorStop(1, 'rgba(62,32,82,.94)');
      ctx.fillStyle = g; ctx.fillRect(px - 0.5, y0, pierW * 1.22 + 1, legs);
      /* evening mist where it stands on the canyon's floor */
      if (pierW > 3) { const mx = px + pierW * 0.6, my = y0 + legs, mr = pierW * 1.9; ctx.save(); ctx.translate(mx, my); ctx.scale(1, 0.55); const m = ctx.createRadialGradient(0, 0, 0, 0, 0, mr); m.addColorStop(0, 'rgba(92,58,92,.42)'); m.addColorStop(0.45, 'rgba(92,58,92,.26)'); m.addColorStop(1, 'rgba(92,58,92,0)'); ctx.fillStyle = m; ctx.fillRect(-mr, -mr, mr * 2, mr * 2); ctx.restore(); }
      /* the deck, planks and beam, running down the line of the road */
      ctx.save(); ctx.translate(x0 - pierW * 0.55, y0);
      const L = Math.hypot(w + pierW * 0.7, y1 - y0); ctx.rotate(Math.atan2(y1 - y0, w));
      ctx.drawImage(img.deck, 0, 34, Math.min(1500, Math.max(60, L / thick * 66)), 74, 0, -thick * 0.95, L, thick * 1.2);
      ctx.fillStyle = 'rgba(58,22,66,' + (0.34 + haze * 0.22) + ')'; ctx.fillRect(0, -thick * 0.85, L, thick * 1.1);
      ctx.restore();
      /* the lamp on its post */
      const lx = x0, ly = y0 - thick - 34 * k, fl = still() ? 1 : 1 + 0.06 * Math.sin(now / 130 + i * 3), lit = pose.roadAt && !still() ? clamp((now - pose.roadAt - 350 - (Math.min(i, 24)) * 70) / 260, 0, 1) : 1;
      ctx.fillStyle = '#3f2233'; ctx.fillRect(lx - Math.max(0.5, 1.3 * k), ly, Math.max(1, 2.6 * k), 34 * k + thick * 0.3);
      if (lit > 0) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = lit;
        const R = (5 + 38 * k) * fl, g2 = ctx.createRadialGradient(lx, ly, 0, lx, ly, R);
        g2.addColorStop(0, 'rgba(255,238,184,1)'); g2.addColorStop(0.07, 'rgba(255,214,130,.95)'); g2.addColorStop(0.2, 'rgba(255,160,70,.42)'); g2.addColorStop(1, 'rgba(255,110,50,0)');
        ctx.fillStyle = g2; ctx.fillRect(lx - R, ly - R, R * 2, R * 2); ctx.restore();
      }
    }
    /* the ground where the donkey rests */
    const k = Math.max(gw * 1.5 / 304, 0.5), cw = 304 * k, fx = W - Math.min(gw * 0.27, 80), fy = groundY + 4;
    ctx.drawImage(img.cliffs, 312, 0, 304, 880, edge - cw * 0.05, groundY - 8 * k, cw, Math.max(880 * k, HH - groundY + 10));
    /* the same rock at night: only the stone is darkened, never the air beside it */
    const cg = ctx.createLinearGradient(0, groundY, 0, HH); cg.addColorStop(0, 'rgba(66,24,66,.34)'); cg.addColorStop(0.30, 'rgba(46,20,60,.74)'); cg.addColorStop(1, 'rgba(32,14,50,.95)');
    ctx.fillStyle = cg; ctx.fillRect(edge + cw * 0.045, groundY, W - edge, HH - groundY);
    const pose3 = Math.floor(now / 5200) % 3 === 1 ? 'eat' : 'wait';
    donkeyAtNight(pose3, pose3 === 'eat' ? now / 420 : waitPose(now), Math.max(edge + high * 0.36, fx - high * 0.80), fy, high, now);
    fire(fx, fy, high * 0.40, now);
    if (!still() && Math.random() < dt / 200) bits.push({ k: 'spark', x: fx + (Math.random() - 0.5) * 12, y: fy - 18, vx: (Math.random() - 0.5) * 16, vy: -40 - Math.random() * 40, r: 1.2, t: 0, life: 1700 });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]; b.t += dt;
      if (b.k !== 'spark' || b.t > b.life) { bits.splice(i, 1); continue; }
      b.x += (b.vx + Math.sin(b.t / 200) * 14) * dt / 1000; b.y += b.vy * dt / 1000;
      ctx.globalAlpha = 1 - b.t / b.life; ctx.fillStyle = '#ffb765'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  /* a camp fire: light on the ground, two logs, a ring of stones, and tongues of soft light that climb and go out */
  function fire(x, y, s, now) {
    const t = still() ? 1234 : now, glow = (cx, cy, r, stops) => { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); stops.forEach(([u, c]) => g.addColorStop(u, c)); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fl = 1 + 0.05 * Math.sin(t / 90) + 0.04 * Math.sin(t / 37);
    glow(x, y - s * 0.3, s * 4.4 * fl, [[0, 'rgba(255,150,70,.50)'], [0.3, 'rgba(255,100,46,.20)'], [1, 'rgba(255,80,40,0)']]);
    ctx.restore();
    const ring = (n, dy, wide, shade) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, w = s * 0.36, h = s * 0.25, rx = x + u * wide - w / 2, ry = y + dy - h * 0.7 - Math.abs(u) * s * 0.06; ctx.save(); ctx.beginPath(); ctx.roundRect(rx, ry, w, h, h * 0.42); ctx.clip(); stone(rx, ry, w, h, 1, false, i * 5 + n, true); ctx.fillStyle = shade; ctx.fillRect(rx, ry, w, h); ctx.restore(); } };
    ring(4, -s * 0.06, s * 0.66, 'rgba(255,120,50,.20)');
    [-0.36, 0.34].forEach(a => { ctx.save(); ctx.translate(x, y - s * 0.12); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-s * 0.66, -s * 0.11, s * 1.32, s * 0.22, s * 0.09); ctx.clip(); ctx.drawImage(img.deck, 330, 80, 150, 22, -s * 0.66, -s * 0.11, s * 1.32, s * 0.22); ctx.fillStyle = 'rgba(48,14,40,.42)'; ctx.fillRect(-s, -s, s * 2, s * 2); ctx.restore(); });
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const u = (t / (620 + i * 23 % 260) + i * 0.381966) % 1, lean = Math.sin(t / 210 + i) * s * 0.10 * u, spread = ((i * 53 % 27) / 13 - 1) * s * 0.40 * (1 - u * 0.86), r = s * (0.36 - 0.24 * u) * (0.8 + (i % 4) * 0.11), al = Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.12)) * 0.42;
      glow(x + spread + lean, y - s * 0.20 - u * s * 1.55, r, [[0, 'rgba(255,' + Math.round(214 - 120 * u) + ',' + Math.round(110 - 80 * u) + ',' + al + ')'], [0.5, 'rgba(255,' + Math.round(140 - 70 * u) + ',44,' + al * 0.6 + ')'], [1, 'rgba(220,50,20,0)']]);
    }
    glow(x, y - s * 0.34, s * 0.42 * fl, [[0, 'rgba(255,246,204,.95)'], [0.5, 'rgba(255,206,110,.55)'], [1, 'rgba(255,150,60,0)']]);
    ctx.restore();
    ring(5, s * 0.10, s * 0.80, 'rgba(52,18,58,.50)');
  }
  /* ---- the clock ---- */
  const times = [];
  function frame(now) {
    requestAnimationFrame(frame);
    const busy = pose.mode === 'play' && (pose.laid ? now - pose.layAt < 5200 : now - pose.pile.at < 500 || D.act === 'come');
    skip = !skip;
    if (!busy && skip && !pose.count) return;
    const dt = Math.min(60, now - last || 16), began = performance.now(); last = now;
    if (window.innerWidth !== W || window.innerHeight !== HH) size();
    const want = pose.mode === 'camp' ? 'dusk' : 'day';
    if (want !== hour) { hour = want; dirty = true; }
    if (dirty) paintSky();
    if (left > 0) return;
    if (pose.tick) pose.tick(now);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, HH);
    ctx.imageSmoothingQuality = 'medium';
    water(still() ? 0 : now); swifts(still() ? 900 : now);
    if (pose.mode === 'camp') camp(now, dt); else canyon(now, dt);
    if (pose.count) { times.push([dt, performance.now() - began]); if (times.length > 90) times.shift(); pose.count(times); }
  }
  size();
  requestAnimationFrame(frame);
  return { ready, puff, gravel, act: () => D.act };
}
