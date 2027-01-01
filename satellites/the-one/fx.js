/* fx.js: everything that moves over the table, drawn on one see-through canvas.
   A figure here is a cloth of beads on threads. It is made from any picture or from a chart (FX.cloth), and then it can swing, sag,
   lose beads to a blow (FX.fight), or come off its threads altogether and fall to the table while the next one is strung (FX.fall).
   FX.link runs the bright thread from one card to the next. Nothing here knows the rules, and nothing here is needed by them:
   every movement is a promise that ends by itself, FX.skip() ends them all at once, and FX.calm makes them short and still. */
const FX = (() => {
  // all the numbers that make the feel, in one place. Times are seconds, sizes are css px, speeds px a second
  const FEEL = {
    maxBeads: 1500, // beads in one figure on an upright phone; a bigger chart is made coarser first
    slot: { fall: [232, 318], plate: [64, 80] }, // upright; on its side each is 0.8 of this
    fall: { first: 0.34, hit: 0.86, spread: 0.62, rain: 0.9, g: 2500, bounce: 0.47, roll: 210, runners: 7, fallEnd: 3.1, lift: 0.16, row: 0.0155, rise: 0.2, home: 0.28, stay: 0.6,
      draw: { grow: 0.15, pull: [[0.15, 0], [0.33, 0.54, (t) => t * (2 - t)], [0.45, 0.47], [0.8, 1, (t) => t * t * (2.2 - 1.2 * t)]] } }, // the next hero: a thread goes out for him, one pull, a breath, one more
    fight: { coil: 0.46, swing: 0.13, freeze: 0.15, thrown: 0.36, settle: 0.42, shed: 0.5, kill: 0.75 }, // 1.5 in all, and `kill` more for one that comes undone
    fightBig: { coil: 0.7, swing: 0.15, freeze: 0.26, thrown: 0.55, settle: 0.7, shed: 0.8, kill: 1.05 }, // a boss may take its time
    fullForAll: false, // true: every fight fills the screen. false: only the first against the final boss and against each kind that gets worse every round
    near: { fig: [128, 164], arms: 104, apart: 172, z: 0.62 }, // every other fight, upright; on its side 0.8 of this. z tames the throw to its size
    cloth: { tension: 26000, drag: 7 },
    web: { grow: 0.2, stagger: 0.045, k: 240, damp: 15, sag: 0.11, stay: 0.16, home: 0.13 }, // the threads that hang from the card you read
    // a card pulled out of its row, in seconds and px: how far it is drawn, when the cloth gives, when it comes free, how long it flies
    take: {
      grow: 0.11,
      ends: 0.3,
      quick: 0.5, // from the third card you buy in a turn
      thread: '#f2c25a',
      dusk: '#2b2038', // the thread for a villain
      light: { pull: [[0.1, 0], [0.14, -2], [0.27, 19, (t) => t * t]], give: 0.15, snap: 0.27, fly: 0.43 },
      dear: { pull: [[0.1, 0], [0.14, -3], [0.27, 18], [0.35, 8], [0.55, 32, (t) => t * t]], give: 0.4, snap: 0.55, fly: 0.45 },
      dark: { pull: [[0.1, 0], [0.15, -3], [0.27, 22], [0.37, -9], [0.58, 34, (t) => t * t]], give: 0.42, snap: 0.58, fly: 0.45 },
    },
    link: { ms: 360, min: 170, faster: 0.9, stay: 0.7 },
    // everything that moves between two states of the table, in ms. What you see a hundred times a game stays under a third of a second and never holds a tap up
    move: {
      count: [170, 420], // a number runs to its new worth: the least, and the most however far it goes
      slide: 190, // the cards that stay draw together
      draw: [280, 55], // a card from the pile to your hand, and how long the next one waits
      gather: [300, 20], // what was on the table goes to its pile, and how long the next one waits
      riffle: [250, 40], // the discard pile goes back under the deck
      arrive: 340, // a card comes off its deck into the row
      peek: [180, 170], // a card opens from its seat, and goes back to it
      sheet: [230, 170], // a sheet comes, and goes
      hero: [210, 170],
      dice: [260, 200], // the room for the dice is let down over the table, and drawn up
      toast: 150,
      dock: 180,
      word: 260, // the round and the event
      threat: 240, // a villain's close-up is drawn up again
      curtain: [330, 520], // title and table, once a game: the cloth comes down, and goes up
      table: [320, 34], // the first table is let down, card after card
      picks: [260, 60],
    },
  };
  let cv = null,
    cx,
    W = 0,
    H = 0,
    R = 1,
    raf = 0,
    last = 0,
    rate = 1,
    manual = false,
    calm = false,
    floorPic = null, // beads that came to rest stay on the table until the next hero is strung
    cost = [];
  const scenes = [],
    waits = new Set(),
    { min, max, abs, sin, cos, atan2, exp, pow, PI, random, round, floor, ceil, sqrt } = Math,
    clamp = (v, a, b) => max(a, min(b, v)),
    lerp = (a, b, k) => a + (b - a) * k,
    out3 = (k) => 1 - (1 - k) ** 3,
    in2 = (k) => k * k,
    io = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2),
    back = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,
    snd = (n, o) => window.SND && SND.play(n, o),
    side = () => W > H,
    panOf = (x) => ((x / (W || 1)) * 2 - 1) * 0.6,
    make = (w, h) => {
      const c = document.createElement('canvas');
      c.width = max(1, ceil(w));
      c.height = max(1, ceil(h));
      return c;
    },
    rgb = (s) => {
      if (Array.isArray(s)) return s;
      s = String(s).replace('#', '');
      if (s.length == 3) s = s.replace(/./g, '$&$&');
      return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
    },
    css = (c, a) => `rgba(${c.map((v) => clamp(round(v), 0, 255)).join(',')},${a == null ? 1 : a})`,
    // a value that walks through its keys: [time, value, easing]
    key = (t, k) => {
      if (t <= k[0][0]) return k[0][1];
      for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], (k[i][2] || io)((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
      return k[k.length - 1][1];
    };

  function size() {
    const w = innerWidth,
      h = innerHeight,
      r = min(2, devicePixelRatio || 1);
    if (cv && w == W && h == H && r == R) return;
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'fx';
      cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:40;display:none';
      document.body.appendChild(cv);
      cx = cv.getContext('2d');
    }
    W = w;
    H = h;
    R = r;
    cv.width = round(W * R);
    cv.height = round(H * R);
  }
  function step(dt) {
    const t0 = performance.now();
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.setTransform(R, 0, 0, R, 0, 0);
    if (web.length) webStep(dt);
    for (const s of scenes.slice()) {
      s.tick(dt);
      if (!s.over) s.draw();
      cx.setTransform(R, 0, 0, R, 0, 0);
      cx.globalAlpha = 1;
      if (s.over) {
        scenes.splice(scenes.indexOf(s), 1);
        s.done();
      }
    }
    cost.push(performance.now() - t0);
    if (cost.length > 600) cost.shift();
    if (!scenes.length && !web.length) cv.style.display = 'none';
  }
  function frame(now) {
    raf = 0;
    const dt = min(40, now - last) * rate;
    last = now;
    step(dt / 1000);
    if ((scenes.length || webMoves) && !manual) raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (!cv) return;
    cv.style.display = scenes.length || web.length ? 'block' : 'none';
    if (!web.length && !scenes.length) return;
    if (!raf && !manual) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function play(s) {
    size();
    return new Promise((done) => {
      s.done = done;
      scenes.push(s);
      wake();
    });
  }

  /* ---------- a picture becomes a cloth of beads ---------- */
  // a chart: {rows: [[0,0,3,..], ..] or strings, colors: ['#..', ..]}. A place that is null, -1, '.' or ' ' has no bead
  // or the studio's own bead file: {yarns: ['#..', ..], beads: ['mtkm..', ..]}, letters A to Z then a to v, its odd columns half a bead lower
  // a picture: {pic: image or canvas, cols, rows}. An icon: {icon: 'the insides of an svg', bg, fg}, a cut out one: {.., cut: 1}
  const LETTERS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
    OWN = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    known = new Map();
  function chart(src, cols, rows) {
    if (src.rows && typeof src.rows == 'object') {
      const pal = (src.colors || src.colours || src.yarns || []).map((c) => rgb(c.hex || c.rgb || c)),
        g = src.rows.map((r) => [...(typeof r == 'string' && r.includes(',') ? r.split(',') : r)].map((v) => (typeof v == 'string' ? (/^\d+$/.test(v) && v.length > 1 ? +v : (src.abc || LETTERS).indexOf(v)) : v == null ? -1 : v)));
      return { cols: max(...g.map((r) => r.length)), rows: g.length, g, pal };
    }
    const S = 4,
      c = make(cols * S, rows * S),
      x = c.getContext('2d', { willReadFrequently: true }),
      g = [],
      pal = [];
    if (src.icon) {
      // the game's own icon, worked in beads: a hem of two yarns, a ground that is never flat, and light from the upper left
      const bg = rgb(src.bg || '#75655b'),
        fg = rgb(src.fg || '#fbf0d9'),
        small = cols < 24, // a plate: one row of hem, and the rest for the picture
        b = src.cut ? 0 : (small ? 1.2 : 2.4) * S,
        s = min(c.width - 2 * b, (c.height - 2 * b) * (src.aspect || 1)),
        m = (k, w) => bg.map((v) => clamp(v * k + (w || 0), 0, 255)),
        f = (k) => fg.map((v, i) => clamp(v * k * [1, 0.97, 0.9][i], 0, 255));
      pal.push(m(0.62), m(0.74), m(0.88), f(1), f(0.86), f(0.66), m(0.3), rgb('#a32412'), rgb('#e8b23a'), rgb('#f0681c'), f(0.45));
      x.translate(c.width / 2, c.height / 2);
      x.scale(s / 512, s / 512 / (src.aspect || 1));
      x.translate(-256, -256);
      for (const d of String(src.icon).matchAll(/ d="([^"]+)"/g)) x.fill(new Path2D(d[1]));
      const d = x.getImageData(0, 0, c.width, c.height).data,
        ink = (q, r) => {
          let n = 0;
          if (q < 0 || r < 0 || q >= cols || r >= rows) return 0;
          for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) n += d[((r * S + j) * c.width + q * S + i) * 4 + 3];
          return n / (S * S * 255);
        };
      for (let r = 0; r < rows; r++) {
        g.push([]);
        for (let q = 0; q < cols; q++) {
          const e = min(q, r, cols - 1 - q, rows - 1 - r),
            a = ink(q, r);
          let v;
          if (a > 0.45) v = ink(q - 1, r) < 0.4 || ink(q, r - 1) < 0.4 ? 3 : ink(q + 1, r) < 0.4 || ink(q, r + 1) < 0.4 ? 5 : random() < 0.72 ? 3 : 4;
          else if (src.cut) v = max(ink(q - 1, r), ink(q + 1, r), ink(q, r - 1), ink(q, r + 1)) > 0.6 ? 6 : -1;
          else if (e == 0) v = small && (q + r) % 3 == 0 ? 8 : 7;
          else if (e == 1 && !small) v = (q + r) % 4 == 0 ? 8 : (q + r) % 4 == 2 ? 6 : 7;
          else if (max(ink(q - 1, r), ink(q, r - 1), ink(q - 1, r - 1)) > 0.5) v = 6;
          else v = [2, 1, 1, 0][min(3, floor((r / rows) * 3 + random() * 1.1))];
          g[r].push(v);
        }
      }
      return { cols, rows, g, pal };
    }
    // any other picture: the colour at each bead, gathered into at most 48 yarns
    x.imageSmoothingQuality = 'high';
    x.drawImage(src.pic, 0, 0, c.width, c.height);
    const d = x.getImageData(0, 0, c.width, c.height).data,
      px = [],
      bins = new Map();
    for (let r = 0; r < rows; r++)
      for (let q = 0; q < cols; q++) {
        let s = [0, 0, 0, 0];
        for (let j = 0; j < S; j++)
          for (let i = 0; i < S; i++) {
            const o = ((r * S + j) * c.width + q * S + i) * 4;
            for (let k = 0; k < 3; k++) s[k] += d[o + k] * d[o + 3];
            s[3] += d[o + 3];
          }
        if (s[3] < 255 * S * S * 0.4) px.push(null);
        else {
          const v = [s[0] / s[3], s[1] / s[3], s[2] / s[3]],
            b = v.map((n) => n >> 5).join();
          px.push(v);
          const o = bins.get(b) || [0, 0, 0, 0];
          bins.set(b, [o[0] + v[0], o[1] + v[1], o[2] + v[2], o[3] + 1]);
        }
      }
    [...bins.values()]
      .sort((a, b) => b[3] - a[3])
      .slice(0, 48)
      .forEach((b) => pal.push([b[0] / b[3], b[1] / b[3], b[2] / b[3]]));
    for (let r = 0; r < rows; r++)
      g.push(
        px.slice(r * cols, r * cols + cols).map((v) => {
          if (!v) return -1;
          let k = 0,
            m = 1e9;
          pal.forEach((p, i) => {
            const e = (p[0] - v[0]) ** 2 + (p[1] - v[1]) ** 2 * 1.6 + (p[2] - v[2]) ** 2;
            if (e < m) (m = e), (k = i);
          });
          return k;
        }),
      );
    return { cols, rows, g, pal };
  }
  // one bead of glass, lit by the lamp at the upper left. Four lies: upright, leaning, on its side, leaning the other way
  function paintBead(x, c, px, py, w, h, turn) {
    x.save();
    x.translate(px, py);
    x.rotate((turn * PI) / 4);
    const e = (rx, ry, ox, oy) => {
      x.beginPath();
      x.ellipse(ox || 0, oy || 0, rx, ry, 0, 0, 7);
      x.fill();
    };
    x.fillStyle = css([c[0] * 0.26, c[1] * 0.26, c[2] * 0.32 + 6]);
    e(w / 2, h / 2);
    x.rotate((-turn * PI) / 4);
    const q = x.createLinearGradient(-w * 0.34, -h * 0.4, w * 0.3, h * 0.42);
    q.addColorStop(0, css([c[0] * 1.16 + 26, c[1] * 1.12 + 18, c[2] * 1.02 + 8]));
    q.addColorStop(0.45, css(c));
    q.addColorStop(1, css([c[0] * 0.46, c[1] * 0.46, c[2] * 0.56 + 4]));
    x.rotate((turn * PI) / 4);
    x.fillStyle = q;
    e(w * 0.43, h * 0.44);
    x.rotate((-turn * PI) / 4);
    x.fillStyle = 'rgba(255,244,222,.72)';
    e(max(0.5, w * 0.11), max(0.6, h * 0.12), -w * 0.13, -h * 0.17);
    x.restore();
  }
  // a bead file holds the bare yarn: this is the same yarn under the table's lamp, warm and a good step brighter
  const lamp = (c) => {
    const v = rgb(c).map((n) => 255 * pow(n / 255, 0.74)),
      l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11;
    return [1.16, 1.1, 1.04].map((k, i) => clamp(round((l + (v[i] - l) * 1.24) * k), 0, 255));
  };
  function cloth(src, slot, name) {
    size();
    if (src.beads) src = { name: src.name, rows: src.beads, colors: src.yarns.map(lamp), abc: OWN, half: 1, tall: 0.92 };
    const half = src.half ? 1 : 0;
    const [sw, sh] = (typeof slot == 'string' ? FEEL.slot[slot] : slot).map((v) => v * (side() && typeof slot == 'string' ? 0.8 : 1)),
      id = name && `${name}|${sw}|${sh}|${R}`;
    if (id && known.has(id)) return fresh(known.get(id));
    let k = src.k ? src.k : slot == 'plate' ? 3.6 : typeof slot == 'string' ? 7.2 : max(2.6, min(7.2, sw / 19));
    let cols = src.cols || round(sw / k),
      rows = src.rows > 0 ? src.rows : round(sh / (k * 1.2)),
      n = chart({ ...src, aspect: (sw / cols / (sh / rows)) * (cols / rows) * (sh / sw) }, cols, rows);
    // too many beads for a phone, or too small to see: a coarser chart, by taking the yarn that fills most of each new bead
    const cap = src.cap || (slot == 'fall' ? FEEL.maxBeads : 900);
    if (n.cols * n.rows > cap) {
      const f = sqrt((n.cols * n.rows) / cap),
        C = floor(n.cols / f),
        Q = floor(n.rows / f),
        g = [];
      for (let r = 0; r < Q; r++) {
        g.push([]);
        for (let q = 0; q < C; q++) {
          const m = {};
          let b = -1,
            t = 0;
          for (let j = floor((r * n.rows) / Q); j < ((r + 1) * n.rows) / Q; j++)
            for (let i = floor((q * n.cols) / C); i < ((q + 1) * n.cols) / C; i++) {
              const v = n.g[j] && n.g[j][i] != null ? n.g[j][i] : -1;
              if ((m[v] = (m[v] || 0) + 1) > t) (t = m[v]), (b = v);
            }
          g[r].push(b);
        }
      }
      n = { cols: C, rows: Q, g, pal: n.pal };
    }
    const pw = min(sw / n.cols, sh / n.rows / (src.tall || 0.95)),
      ph = min(sh / n.rows, pw * (src.tall || 1.35)),
      C = { cols: n.cols, rows: n.rows, g: n.g, pal: n.pal, pw, ph, half, w: pw * n.cols, h: ph * (n.rows + half / 2), count: 0 };
    // the beads, once each in every yarn, then the whole cloth laid from them
    const cell = ceil(max(pw, ph) * 1.3 * R),
      at = (C.atlas = make(cell * n.pal.length, cell * 4)),
      ax = at.getContext('2d');
    C.cell = cell;
    n.pal.forEach((c, i) => {
      for (let t = 0; t < 4; t++) paintBead(ax, c, (i + 0.5) * cell, (t + 0.5) * cell, pw * R * 1.02, ph * R * 1.02, t);
    });
    C.sx = max(1, round(pw * R)) / (pw * R);
    C.base = make(C.w * R, C.h * R);
    const b = C.base.getContext('2d');
    for (let r = 0; r < C.rows; r++)
      for (let q = 0; q < C.cols; q++) {
        const v = C.g[r][q];
        if (v == null || v < 0) continue;
        C.count++;
        b.fillStyle = 'rgba(8,9,17,.92)';
        b.fillRect(q * pw * R, (r + low(C, q)) * ph * R, pw * R + 0.6, ph * R + 0.6);
      }
    for (let r = 0; r < C.rows; r++)
      for (let q = 0; q < C.cols; q++) {
        const v = C.g[r][q];
        if (v >= 0) b.drawImage(at, v * cell, 0, cell, cell, (q + 0.5) * pw * R - cell / 2, (r + 0.5 + low(C, q)) * ph * R - cell / 2, cell, cell);
      }
    if (id) {
      known.set(id, C);
      if (known.size > 14) known.delete(known.keys().next().value);
    }
    return fresh(C);
  }
  const low = (C, q) => (C.half && q % 2 ? 0.5 : 0);
  // the cloth row by row, each where its thread has swung to
  function rowsOf(C, x0, y0, n = C.rows, sy = 1, more = 0.3) {
    const ph = C.ph * R;
    for (let r = 0; r < n; r++) cx.drawImage(C.pic, 0, r * ph, C.pic.width, ph, x0 + C.off[r], y0 + r * C.ph * sy, C.pic.width / R, C.ph * sy + more);
    if (C.half && n == C.rows) cx.drawImage(C.pic, 0, n * ph, C.pic.width, ph / 2, x0 + C.off[n - 1], y0 + n * C.ph * sy, C.pic.width / R, (C.ph * sy) / 2);
  }
  // beads are taken out of a copy, so the same hero can be hung again whole
  function fresh(C) {
    const pic = make(C.base.width, C.base.height);
    pic.getContext('2d').drawImage(C.base, 0, 0);
    return { ...C, pic, px: pic.getContext('2d'), off: new Float32Array(C.rows + 1), vel: new Float32Array(C.rows + 1), gone: new Uint8Array(C.rows * C.cols) };
  }

  /* ---------- a cloth that hangs: each row is held by the rows beside it, so a blow runs through them ---------- */
  function swing(C, ax, dt) {
    const n = C.rows,
      s = ceil(dt / 0.002),
      h = dt / s,
      T = FEEL.cloth.tension * (n / 30) ** 2,
      k = FEEL.cloth.drag,
      o = C.off,
      v = C.vel;
    for (let i = 0; i < s; i++) {
      for (let r = 1; r < n; r++) v[r] += (T * (o[r - 1] - 2 * o[r] + (r + 1 < n ? o[r + 1] : o[r])) - k * v[r] - ax) * h;
      for (let r = 1; r < n; r++) o[r] = clamp(o[r] + v[r] * h, -60, 60);
    }
  }
  function blow(C, row, force) {
    for (let r = 1; r < C.rows; r++) C.vel[r] += force * exp(-(((r - row) / (C.rows * 0.24)) ** 2));
  }
  // threads first, then the cloth in rows. x, y is the middle of the rod it hangs from
  const YARN = ['#7f8fb0', '#c98a4a', '#8d95ad', '#a65b34'];
  function rod(x, y, w, thick, turn) {
    cx.save();
    cx.translate(x, y);
    if (turn) cx.rotate(turn);
    cx.fillStyle = 'rgba(0,0,0,.35)';
    cx.fillRect(-w / 2 + 3, 4, w, thick);
    const g = cx.createLinearGradient(0, -thick / 2, 0, thick / 2);
    g.addColorStop(0, '#c58b55');
    g.addColorStop(0.35, '#8a5229');
    g.addColorStop(1, '#3a1d10');
    cx.fillStyle = g;
    cx.beginPath();
    cx.roundRect(-w / 2, -thick / 2, w, thick, thick / 2);
    cx.fill();
    cx.fillStyle = '#5b3018';
    for (const e of [-w / 2 + 1, w / 2 - 5]) cx.fillRect(e, -thick / 2 - 1.5, 4, thick + 3);
    cx.restore();
  }
  function hang(C, x, y, o = {}) {
    const { rot = 0, s = 1, sy = 1, gap = 9, bare = 0 } = o,
      top = y + gap * s,
      x0 = -C.w / 2;
    cx.save();
    cx.translate(x, y);
    cx.rotate(rot);
    cx.scale(s, s);
    cx.lineWidth = 1.1;
    // the warp shows above, below and wherever beads are missing
    for (let k = 0; k < 2; k++) {
      cx.strokeStyle = YARN[k];
      cx.globalAlpha = 0.75;
      cx.beginPath();
      for (let q = k; q <= C.cols; q += bare ? 2 : 4) {
        const X = x0 + q * C.pw;
        cx.moveTo(X, 0);
        for (let r = 0; r < C.rows; r += 5) cx.lineTo(X + C.off[r], gap + r * C.ph * sy);
        cx.lineTo(X + C.off[C.rows - 1], gap + C.h * sy + 7);
      }
      cx.stroke();
    }
    cx.globalAlpha = 1;
    // its own shade on the table behind it
    cx.fillStyle = 'rgba(4,3,10,.34)';
    if (!bare) for (let r = 0; r < C.rows; r += 3) cx.fillRect(x0 + C.off[r] + (o.deep ? 14 : 7), gap + r * C.ph * sy + (o.deep ? 20 : 9), C.w, C.ph * 3 * sy);
    rowsOf(C, x0, gap, C.rows, sy, 0.35);
    cx.restore();
    if (!o.norod) rod(x, y, (C.w + 16) * s, 7 * s, rot);
    return top;
  }

  /* ---------- loose beads ---------- */
  // state: 1 waiting on its thread, 2 sliding down it, 3 in the air, 4 rolling, 0 at rest or gone
  function pool(n) {
    const f = () => new Float32Array(n);
    return { n: 0, cap: n, x: f(), y: f(), vx: f(), vy: f(), fl: f(), end: f(), t: f(), drag: f(), a: f(), st: new Uint8Array(n), c: new Uint8Array(n), lie: new Uint8Array(n), live: 0 };
  }
  function add(P, x, y, c, st, t, fl, o = {}) {
    if (P.n >= P.cap) return -1;
    const i = P.n++;
    P.x[i] = x;
    P.y[i] = y;
    P.vx[i] = o.vx || 0;
    P.vy[i] = o.vy || 0;
    P.fl[i] = fl;
    P.end[i] = o.end || 0;
    P.t[i] = t;
    P.drag[i] = o.drag || FEEL.fall.roll * (0.7 + random() * 0.8);
    P.a[i] = 1;
    P.st[i] = st;
    P.c[i] = c;
    P.lie[i] = 0;
    P.live++;
    return i;
  }
  function loose(P, C, now, dt, o) {
    const g = FEEL.fall.g;
    for (let i = 0; i < P.n; i++) {
      const s = P.st[i];
      if (!s) continue;
      if (s == 1) {
        if (now >= P.t[i]) {
          P.st[i] = P.end[i] ? 2 : 3;
          o.off && o.off(i);
        }
        continue;
      }
      if (s == 2) {
        P.vy[i] += g * 0.62 * dt;
        P.y[i] += P.vy[i] * dt;
        if (P.y[i] >= P.end[i]) {
          P.st[i] = 3;
          P.vx[i] = (random() - 0.5) * 90 + (o.push || 0) * random();
          P.lie[i] = floor(random() * 4);
        }
        continue;
      }
      if (s == 3) {
        P.vy[i] += g * dt;
        P.x[i] += P.vx[i] * dt;
        P.y[i] += P.vy[i] * dt;
        if (P.y[i] >= P.fl[i] && P.vy[i] > 0) {
          const v = P.vy[i];
          P.y[i] = P.fl[i];
          if (window.SND) SND.bead(v / 1750, panOf(P.x[i]), SND.ready ? SND.ctx.currentTime + random() * 0.016 : 0) && o.heard && o.heard();
          P.lie[i] = floor(random() * 4);
          if (v < 210) {
            P.st[i] = 4;
            P.vy[i] = 0;
            P.lie[i] = 2;
          } else {
            P.vy[i] = -v * FEEL.fall.bounce * (0.55 + random() * 0.75);
            P.vx[i] = P.vx[i] * 0.7 + (random() - 0.5) * v * 0.16;
          }
        }
        continue;
      }
      // rolling: it slows, turns over as it goes, and ticks when it meets a gap between two boards
      const v = P.vx[i],
        d = P.drag[i] * dt;
      if (abs(v) <= d) {
        P.st[i] = 0;
        P.live--;
        o.rest && o.rest(i);
        continue;
      }
      const was = floor(P.x[i] / 58);
      P.vx[i] = v - (v > 0 ? d : -d);
      P.x[i] += P.vx[i] * dt;
      P.lie[i] = 1 + (floor(abs(P.x[i]) / 5) % 3);
      if (abs(v) > 40 && floor(P.x[i] / 58) != was && window.SND) SND.bead(0.09 + abs(v) / 1500, panOf(P.x[i]));
    }
  }
  function bead(C, x, y, c, lie, to) {
    const k = C.cell,
      s = k / R;
    (to || cx).drawImage(C.atlas, c * k, lie * k, k, k, x - s / 2, y - s / 2, s, s);
  }

  /* ---------- the table they fall to ---------- */
  let boards = null,
    loom = null;
  // behind the figure: the loom in lamplight, its warp only just to be seen
  function wall(h) {
    if (!loom || loom.w != W || loom.h != h) {
      const c = make(W, h),
        x = c.getContext('2d'),
        g = x.createRadialGradient(W * 0.36, h * 0.3, 20, W * 0.45, h * 0.45, max(W, h) * 0.8);
      g.addColorStop(0, '#26304f');
      g.addColorStop(0.55, '#121831');
      g.addColorStop(1, '#080b1a');
      x.fillStyle = g;
      x.fillRect(0, 0, W, h);
      for (let i = 2; i < W; i += 4) {
        x.fillStyle = i % 52 == 2 ? 'rgba(240,120,50,.22)' : i % 8 == 2 ? 'rgba(120,142,196,.1)' : 'rgba(0,0,6,.28)';
        x.fillRect(i, 0, 1, h);
      }
      loom = { c, w: W, h };
    }
    cx.globalAlpha *= 0.95;
    cx.drawImage(loom.c, 0, 0);
    cx.globalAlpha /= 0.95;
  }
  function table(top) {
    if (!boards || boards.top != top || boards.w != W || boards.h != H) {
      const c = make(W * R, (H - top) * R),
        x = c.getContext('2d'),
        h = H - top;
      x.scale(R, R);
      const g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#6d3d22');
      g.addColorStop(0.05, '#5a301b');
      g.addColorStop(0.5, '#3c1f13');
      g.addColorStop(1, '#1d0f0c');
      x.fillStyle = g;
      x.fillRect(0, 0, W, h);
      // grain, running along the boards
      for (let i = 0; i < 90; i++) {
        const y = random() * h;
        x.strokeStyle = random() < 0.5 ? 'rgba(20,8,5,.28)' : 'rgba(214,140,84,.09)';
        x.lineWidth = 0.6 + random();
        x.beginPath();
        x.moveTo(-5, y);
        x.bezierCurveTo(W * 0.3, y + random() * 7 - 3, W * 0.6, y + random() * 7 - 3, W + 5, y + random() * 5 - 2);
        x.stroke();
      }
      for (let y = h * 0.24; y < h; y += h * 0.33) {
        x.fillStyle = 'rgba(12,5,4,.75)';
        x.fillRect(0, y, W, 1.6);
        x.fillStyle = 'rgba(226,150,92,.18)';
        x.fillRect(0, y + 1.6, W, 1);
      }
      x.fillStyle = 'rgba(255,196,128,.4)';
      x.fillRect(0, 0, W, 1.5);
      // the lamp, low from the upper left
      const l = x.createRadialGradient(W * 0.3, 0, 10, W * 0.3, 0, W * 0.8);
      l.addColorStop(0, 'rgba(255,186,110,.26)');
      l.addColorStop(1, 'rgba(255,186,110,0)');
      x.fillStyle = l;
      x.fillRect(0, 0, W, h);
      boards = { c, top, w: W, h: H };
    }
    cx.drawImage(boards.c, 0, top, W, H - top);
  }

  /* ---------- a hero dies, and the next is strung in the same place ----------
     FX.fall({old, neu, home}). Give both and it runs in one breath, about 2.5 seconds. Give only `old` and it ends with the bare rod and
     the beads on the table; give only `neu` later and it goes on from there. old and neu are what FX.cloth takes. home: where it shrinks to
     keep: the end of a whole game. Slower, it goes nowhere, and the promise gives back its last picture. now: only that picture, at once */
  function fall(o) {
    size();
    const F = FEEL.fall,
      A = o.old && cloth(o.old, 'fall', o.old.name),
      B = o.neu && cloth(o.neu, 'fall', o.neu.name);
    const keep = o.keep,
      now = keep && (o.now || calm);
    if (calm && !keep) return still(A, B, o);
    const Z = A || B,
      hgt = max(A ? A.h : 0, B ? B.h : 0),
      X = keep && side() ? round(W * 0.27) : W / 2,
      top = side() ? round(H * 0.06) : round(H * (keep ? 0.045 : 0.13)),
      gap = 12,
      flo = side() ? round(H * 0.72) : keep ? max(top + hgt + 40, round(H * 0.44)) : round(H * 0.66),
      deep = min((H - flo - 20) / 1.3, side() || keep ? 84 : 170),
      P = A ? pool(min(FEEL.maxBeads, A.count) + 8) : null,
      wr = A ? round(A.rows * (o.at ? o.at[1] : 0.42)) : 0,
      wc = A ? round(A.cols * (o.at ? o.at[0] : 0.6)) : 0,
      snaps = [],
      T1 = A ? F.fallEnd + (keep ? 0.5 : 0) : 0,
      BT = T1 + (A ? 0 : keep ? 0.3 : 0.12),
      rows = B ? B.rows : 0,
      each = B ? (keep ? 1.35 / rows : min(F.row, 0.52 / rows)) : 0,
      upT = BT + F.lift,
      lockT = keep ? upT + F.rise + rows * each : BT + F.draw.pull[3][0],
      end = B ? lockT + (keep ? 0.5 : F.stay + F.home) : T1 + 0.24,
      land = make(W * R, (H - flo + 40) * R),
      lx = land.getContext('2d');
    lx.scale(R, R);
    lx.translate(0, -(flo - 40));
    if (floorPic && !A && floorPic.w == W) lx.drawImage(floorPic.c, 0, floorPic.y, W, floorPic.c.height / R);
    // outside the glass: where the next one is drawn in from
    const from = B && { x: W + B.w * 0.75, y: top + (side() ? H * 0.18 : H * 0.16) },
      way = () => key(t - BT, F.draw.pull);
    let t = 0,
      came = 0,
      vx = 0,
      rail = { y: A ? top + gap + Z.h + 10 : flo + deep * 0.4, vy: 0, turn: 0, st: A ? 0 : 2 },
      heard = 0,
      lastRow = -1;
    const lowAt = top + gap + hgt + 10,
      lowFl = flo + deep * 0.36;
    if (A) {
      for (let q = 0; q < A.cols; q++) {
        const far = abs(q - wc) / A.cols,
          at = q == wc ? F.first : F.hit + far * F.spread * (keep ? 2 : 1.5) + random() * 0.05,
          br = clamp(round(wr + (random() - 0.5) * A.rows * (0.16 + far * 0.8)), 2, A.rows - 2);
        snaps.push({ at, br, amp: 0, done: 0, side: q < wc ? -1 : 1 });
        for (let r = 0; r < A.rows; r++) {
          const c = A.g[r][q];
          if (!(c >= 0)) continue;
          const bx = X - A.w / 2 + (q + 0.5) * A.pw,
            by = top + gap + (r + 0.5 + low(A, q)) * A.ph,
            fl = flo + 8 + clamp(abs(random() + random() + random() - 1.5) * 0.9 + random() * 0.22, 0, 1.25) * deep;
          let when, stop;
          if (r < br) {
            // above the break: they run down the thread one after another and off its loose end
            when = at + ((br - r) / A.rows) * F.rain * (0.85 + random() * 0.2);
            stop = top + gap + br * A.ph + 10;
          } else {
            // below it the thread has let go: the foot goes first, so it pours and does not drop as one sheet
            when = at + 0.02 + random() * 0.1 + ((A.rows - r) / A.rows) * F.rain * 0.42;
            stop = 0;
          }
          const i = add(P, bx, by, c, 1, when, fl, { end: stop, vx: (random() - 0.5) * 70 - (bx - X) * 0.25, vy: 30 });
          if (i >= 0) P.a[i] = r * A.cols + q;
        }
      }
      // a few roll on alone and are the last to stop
      for (let k = 0; k < F.runners; k++) {
        const i = floor(random() * P.n);
        P.drag[i] = 70 + k * 22;
        P.fl[i] = flo + deep * (0.4 + 0.14 * k);
        P.vx[i] = (k % 2 ? -1 : 1) * (150 + random() * 60);
        P.t[i] = F.hit + 0.16 * k;
        P.end[i] = 0;
      }
    }
    const rest = (i) => {
      lx.fillStyle = 'rgba(8,3,3,.4)';
      lx.beginPath();
      lx.ellipse(P.x[i] + 1.8, P.y[i] + A.ph * 0.34, A.pw * 0.62, A.ph * 0.26, 0, 0, 7);
      lx.fill();
      bead(A, P.x[i], P.y[i], P.c[i], P.lie[i], lx);
    };
    const s = {
      name: 'fall',
      get time() {
        return t;
      },
      get beads() {
        return P ? P.live : 0;
      },
      tick(dt) {
        const was = t;
        t += dt;
        const passed = (a) => was < a && t >= a;
        if (A) {
          if (was == 0 && !keep) {
            snd('hurt', { pan: panOf(X) });
            blow(A, wr, 700);
          }
          if (passed(F.hit) && !keep) blow(A, wr, 900);
          if (t < T1) swing(A, 0, dt);
          let cut = 0;
          for (const k of snaps) {
            if (!k.done && t >= k.at) {
              k.done = 1;
              k.amp = 16 + random() * 16;
              if (k.at == F.first || snaps.indexOf(k) % 3 == 0) snd('snap', { vol: 0.5 + random() * 0.5, rate: 0.8 + random() * 0.5, pan: panOf(X) });
            }
            cut += k.done;
          }
          const n = dt > 0.012 ? 2 : 1;
          for (let j = 0; j < n; j++)
            loose(P, A, was + ((j + 1) * dt) / n, dt / n, {
              off(i) {
                const id = P.a[i],
                  q = id % A.cols,
                  r = floor(id / A.cols);
                A.px.clearRect(q * A.pw * R, (r + low(A, q)) * A.ph * R, A.pw * R + 0.5, A.ph * R + 0.5);
                P.x[i] += A.off[r];
                P.a[i] = 1;
              },
              rest,
              heard: () => heard++,
            });
          // the lower rod is held by the same threads: it goes when most of them have gone
          if (rail.st == 0 && cut > snaps.length * 0.72) rail.st = 1;
          if (rail.st == 1) {
            rail.vy += F.g * dt;
            rail.y += rail.vy * dt;
            rail.turn = min(0.05, rail.turn + dt * 0.5);
            if (rail.y >= lowFl) {
              snd('drop', { vol: min(1, rail.vy / 900), rate: 1.3, pan: panOf(X) });
              rail.y = lowFl;
              rail.vy = rail.vy > 260 ? -rail.vy * 0.24 : 0;
              rail.turn *= -0.4;
              if (!rail.vy) rail.st = 2;
            }
          }
        }
        if (B && !keep) {
          const x = way() * from.x,
            v = t > BT ? (came - x) / max(dt, 0.001) : 0;
          for (const [n, vol] of [[0, 0.8], [1, 1]]) if (passed(BT + F.draw.pull[n * 2][0] - (n ? 0 : 0.06))) snd('tight', { vol, rate: n ? 1.12 : 1, pan: 0.6 - n * 0.3, soft: 1 });
          if (t > BT && t < lockT) swing(B, clamp((v - vx) * 7, -4200, 4200), min(dt, 0.03));
          came = x;
          vx = v;
          if (passed(lockT)) {
            snd('loom', { vol: 1, soft: 1 });
            blow(B, B.rows * 0.7, 640);
          }
          if (t >= lockT) swing(B, 0, dt);
        } else if (B) {
          if (passed(BT)) snd('taut');
          if (t >= BT) {
            rail.st = 3;
            rail.y = lerp(lowFl, lowAt, back(clamp((t - BT) / F.lift, 0, 1)));
            rail.turn = 0;
          }
          const lk = floor((t - upT - F.rise) / each);
          for (let r = max(0, lastRow + 1); r <= min(rows - 1, lk); r++) {
            if (r % 4 == 0) snd('bead', { vol: 0.75, rate: 0.7 + (r / rows) * 0.35 });
            lastRow = r;
          }
          if (passed(lockT)) {
            snd('play', { rate: 0.8 });
            blow(B, B.rows * 0.7, 520);
          }
          if (t > lockT - 0.1) swing(B, 0, dt);
        }
        if (t >= end) s.close();
      },
      close() {
        if (keep) return last();
        // whatever still rolls comes to rest where it is, and stays for the next hero
        if (A && !B) {
          for (let i = 0; i < P.n; i++) if (P.st[i] > 2) rest(i);
          floorPic = { c: land, y: flo - 40, w: W };
        } else floorPic = null;
        s.over = 1;
      },
      draw() {
        const go = B && !keep ? clamp((t - (end - F.home)) / F.home, 0, 1) : 0,
          show = keep ? clamp(t / 0.35, 0, 1) : clamp(t / 0.08, 0, 1) * (1 - go) * (B ? 1 : clamp((end - t) / 0.12, 0, 1));
        cx.globalAlpha = show;
        wall(flo);
        table(flo);
        cx.drawImage(land, 0, flo - 40, W, H - flo + 40);
        // threads
        if (A && (keep || t < BT + 0.12)) {
          const x0 = X - A.w / 2;
          for (let k = 0; k < 2; k++) {
            cx.strokeStyle = YARN[k];
            cx.lineWidth = 1.2;
            cx.globalAlpha = 0.9 * show * (B ? clamp(1 - (t - BT) / 0.12, 0, 1) : 1);
            cx.beginPath();
            for (let q = k; q < A.cols; q += 2) {
              const n = snaps[q],
                x = x0 + (q + 0.5) * A.pw;
              cx.moveTo(x, top);
              if (!n.done) {
                for (let r = 0; r < A.rows; r += 6) cx.lineTo(x + A.off[r], top + gap + r * A.ph);
                cx.lineTo(x, rail.y);
              } else {
                const u = t - n.at,
                  L = gap + n.br * A.ph + 10,
                  w = n.side * n.amp * exp(-u * 3.2) * cos(u * 13) + n.side * 3;
                cx.quadraticCurveTo(x - w * 0.3, top + L * 0.55, x + w, top + L - abs(w) * 0.4);
                // the lower half of it falls away with its beads
                if (u < 0.34) {
                  const d = 0.5 * F.g * u * u,
                    a = top + L + d,
                    z = min(rail.y + d * 0.4, a + (A.h - n.br * A.ph));
                  if (a < flo) {
                    cx.moveTo(x + w * 0.4, a);
                    cx.quadraticCurveTo(x + n.side * 9, (a + z) / 2, x, min(z, flo));
                  }
                }
              }
            }
            cx.stroke();
          }
          cx.globalAlpha = show;
          rowsOf(A, x0, top + gap);
        }
        if (P && P.live) {
          // shade on the table under each, then the bead
          cx.fillStyle = 'rgba(8,3,3,.34)';
          cx.beginPath();
          for (let i = 0; i < P.n; i++)
            if (P.st[i] == 4 || (P.st[i] == 3 && P.fl[i] - P.y[i] < 46)) {
              const h = (P.fl[i] - P.y[i]) / 46;
              cx.rect(P.x[i] - A.pw * 0.4 + 2 + h * 4, P.fl[i] + A.ph * 0.2, A.pw * 0.95, A.ph * 0.36);
            }
          cx.fill();
          const k = A.cell,
            z = k / R;
          for (let i = 0; i < P.n; i++) if (P.st[i] > 1) cx.drawImage(A.atlas, P.c[i] * k, P.lie[i] * k, k, k, P.x[i] - z / 2, P.y[i] - z / 2, z, z);
        }
        if (rail.st < 3) rod(X, rail.y, Z.w + 18, 6, rail.turn);
        if (B && t >= BT && keep) string();
        else if (B && t >= BT) fetch();
        else rod(X, top, Z.w + 22, 8);
        cx.globalAlpha = 1;
      },
    };
    // the end of a game: everything lies or hangs where it belongs, and that picture is handed back
    function last() {
      t = max(t, end);
      if (A) {
        for (const n of snaps) n.done = 1;
        if (rail.st < 3) Object.assign(rail, { st: 2, y: lowFl, turn: 0 });
        A.px.clearRect(0, 0, A.pic.width, A.pic.height);
        for (let i = 0; i < P.n; i++)
          if (P.st[i]) {
            P.y[i] = P.fl[i];
            P.x[i] = clamp(P.x[i] + (P.st[i] < 3 ? (random() - 0.5) * 110 : 0), 4, W - 4);
            P.lie[i] = P.lie[i] || floor(random() * 4);
            rest(i);
            P.st[i] = 0;
          }
        P.live = 0;
      }
      if (B) B.off.fill(0);
      cx.setTransform(R, 0, 0, R, 0, 0);
      cx.clearRect(0, 0, W, H);
      s.draw();
      s.pic = make(cv.width, cv.height);
      s.pic.getContext('2d').drawImage(cv, 0, 0);
      s.over = 1;
    }
    // the next one is pulled in from outside the glass, hung on the bare rod, and goes to its own place on the table
    function fetch() {
      const go = clamp((t - (end - F.home)) / F.home, 0, 1),
        h = o.home;
      if (go) {
        const e = in2(go),
          sc = h ? lerp(1, h.h / (B.h + gap), e) : 1;
        cx.globalAlpha = h ? 1 - max(0, go - 0.75) * 4 : 1 - go;
        hang(B, h ? lerp(X, h.x + h.w / 2, e) : X, h ? lerp(top, h.y, e) : top, { s: sc, gap });
        return;
      }
      const p = way(),
        u = t - BT,
        x = lerp(from.x, X, p),
        y = lerp(from.y, top, p) + sin(PI * p) * 22,
        free = max(0, t - lockT),
        rot = t < lockT ? -0.42 * (1 - p ** 3) * (p > 0 ? 1 : 0) : 0.05 * exp(-free * 9) * sin(free * 26),
        g = clamp(u / F.draw.grow, 0, 1),
        hum = g >= 1 && t < lockT ? sin(t * 150) * 1.4 : 0,
        a = { x: X, y: top + 3 },
        b = { x: x - sin(rot) * (gap + 12), y: y + gap + 12 };
      rod(X, top, B.w + 22, 8);
      if (p > 0) hang(B, x, y, { rot, gap, norod: 1, deep: t < lockT });
      if (t < lockT) {
        const slack = (1 - g) * 30;
        strand({ a, b, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 + slack + hum, c: FEEL.take.thread, w: 6, from: 0, upto: io(g) });
        if (p > 0) for (const d of [1, -1]) strand({ c: FEEL.take.thread, w: 4, upto: 1, a: { x: b.x - 7, y: b.y - 7 * d }, b: { x: b.x + 7, y: b.y + 7 * d }, mx: b.x, my: b.y });
      }
    }
    function string() {
      const x0 = X - B.w / 2,
        pull = clamp((t - BT) / F.lift, 0, 1),
        hum = t > BT + F.lift ? 3.2 * exp(-(t - BT - F.lift) * 11) * sin((t - BT) * 150) : 0,
        lock = clamp(floor((t - upT - F.rise) / each) + 1, 0, B.rows),
        lead = 1 - out3(pull);
      cx.lineWidth = 1.2;
      for (let k = 0; k < 2; k++) {
        cx.strokeStyle = YARN[k];
        cx.globalAlpha = 0.95;
        cx.beginPath();
        for (let q = k; q < B.cols; q += 2) {
          const x = x0 + (q + 0.5) * B.pw,
            m = (q % 4 < 2 ? 1 : -1) * (lead * 24 + hum);
          cx.moveTo(x, top);
          cx.quadraticCurveTo(x + m, (top + rail.y) / 2, x, rail.y);
        }
        cx.stroke();
      }
      cx.globalAlpha = 1;
      rowsOf(B, x0, top + gap, lock);
      for (let r = lock; r < B.rows; r++) {
        const u = t - upT - r * each;
        if (u <= 0) break;
        const from = rail.y + 14 + (r % 3) * 6;
        for (let q = 0; q < B.cols; q++) {
          const c = B.g[r][q];
          if (!(c >= 0)) continue;
          const e = clamp((u - ((q * 7) % 5) * 0.006) / (F.rise - 0.03), 0, 1);
          if (e > 0) bead(B, x0 + (q + 0.5) * B.pw, lerp(from, top + gap + (r + 0.5 + low(B, q)) * B.ph, 1 - (1 - e) ** 2.2), c, 0);
        }
      }
      rod(X, rail.y, B.w + 18, 6);
      rod(X, top, B.w + 22, 8);
    }
    s.skip = () => {
      if (window.SND) snd('drop');
      s.close();
    };
    if (now) {
      last();
      cx.clearRect(0, 0, W, H);
      return Promise.resolve(s.pic);
    }
    return play(s).then(() => s.pic);
  }
  // for calm settings: nothing falls, nothing shakes. One goes dim, the other is there
  function still(A, B, o) {
    let t = 0,
      len = (A ? 0.35 : 0) + (B ? 0.45 : 0.1),
      top = side() ? H * 0.07 : H * 0.17;
    const s = {
      name: 'fall',
      tick(dt) {
        if (!t) {
          snd('drop', { vol: 0.7 });
          for (let i = 0; i < 4; i++) window.SND && SND.ready && SND.bead(0.35 - i * 0.07, 0, SND.ctx.currentTime + 0.05 + i * 0.09);
        }
        t += dt;
        if (t >= len) s.over = 1;
      },
      draw() {
        cx.fillStyle = 'rgba(9,6,14,.8)';
        cx.fillRect(0, 0, W, H);
        const a = A ? clamp(1 - t / 0.35, 0, 1) : 0,
          b = B ? clamp((t - (A ? 0.25 : 0)) / 0.2, 0, 1) : 0;
        cx.globalAlpha = a;
        if (A && a) hang(A, W / 2, top);
        cx.globalAlpha = b;
        if (B && b) hang(B, W / 2, top);
      },
      skip: () => (s.over = 1),
    };
    return play(s);
  }

  /* ---------- a fight: on the table, or for a rare one the whole screen for a breath ----------
     FX.fight({hero, weapon, foe, dmg, kill, big, full, from, to, onHit}). hero, weapon and foe are what FX.cloth takes; weapon may be left out.
     full: it fills the screen. The page asks for that only where DESIGN.md's ruling 9 lets it; FEEL.fullForAll asks for it every time.
     Without it the two hang beside the foe's own place in its lane, no bigger than two cards, and the table stays in sight.
     from and to: where hero and foe stand on the table. flip: the foe is the one who strikes. big: a boss, larger and slower.
     Full and upright the blow climbs from the hero below to the foe above; on its side it runs straight across. The table stays there, dimmed.
     Beads knocked off the foe go on falling and bouncing after the promise is kept, so the game never waits for them */
  function stand(big) {
    const up = !side(),
      h = up ? min(H * 0.3, W * 0.66) : H * 0.64,
      e = up ? min(h * (big ? 1.42 : 1.14), (W * 0.76) / 0.78) : min(h * (big ? 1.36 : 1.14), H * 0.88);
    return up
      ? { h, e, w: h * 0.72, ax: W * 0.29, ay: H * (big ? 0.51 : 0.47), ex: W * (big ? 0.6 : 0.665), ey: H * 0.085, nx: W * (big ? 0.24 : 0.2), ny: H * 0.37, fl: H * 0.8, deep: H * 0.08 }
      : { h, e, w: h * 0.78, ax: W * 0.23, ay: (H - h) * 0.42, ex: W * 0.7, ey: max(8, (H - e) * 0.36), nx: W * 0.465, ny: H * 0.36, fl: H * 0.82, deep: H * 0.12 };
  }
  const bigCloth = (o, h, cap) => cloth({ ...o, cap, k: max(5, (h * 0.78) / (cap > 1000 ? 36 : 28)) }, [h * 0.78, h], o.name && o.name + ' big');
  // the small one: the foe beside its own place, the hero on the side that has the room, the pair held inside the screen
  function near(o) {
    const N = FEEL.near,
      k = side() ? 0.8 : 1,
      [w, h] = N.fig.map((v) => v * k),
      D = N.apart * k,
      m = w / 2 + 8,
      r = o.to,
      c = r ? r.x + r.w / 2 : W * 0.64,
      put = (d) => (d > 0 ? clamp(c, D + m, W - m) : clamp(c, m, W - D - m)),
      off = (d) => abs(put(d) - c),
      d = off(1) == off(-1) ? (o.from && o.from.x > c ? -1 : 1) : off(1) < off(-1) ? 1 : -1,
      ex = put(d),
      ey = clamp(r ? r.y + (r.h - h) / 2 : H * 0.24, o.big ? 76 : 60 * k, H - h - 104 * k);
    return { near: 1, h, e: h, w: N.arms * k, d, ax: ex - d * D, ay: ey + 24 * k, ex, ey, nx: ex, ny: ey - 4, fl: ey + h + 42 * k, deep: 34 * k };
  }
  // the three cloths of a fight, and where they stand
  function cast(o) {
    const full = FEEL.fullForAll || o.full,
      L = full ? stand(o.big) : near(o),
      fig = (c, h, cap) => (full ? bigCloth(c, h, cap) : cloth({ ...c, cap: 900, k: 5.6 }, [L.h * 0.7805, L.h], c.name && c.name + ' near'));
    return {
      L,
      A: fig(o.hero, L.h, 1500),
      E: fig(o.foe, L.e, o.big ? 1500 : 900),
      w: o.weapon && !calm && cloth({ ...o.weapon, cut: 1, k: full ? max(5, L.w / 26) : 5.2 }, [L.w, L.w], o.weapon.name + (full ? ' big' : ' near')),
    };
  }
  // the same cloths fight() will want, woven while you still read the card
  function ready(o) {
    size();
    cast(o);
  }
  let glow1 = null;
  function glow(x, y, r, a) {
    if (!glow1) {
      glow1 = make(96, 96);
      const g = glow1.getContext('2d'),
        q = g.createRadialGradient(48, 48, 2, 48, 48, 48);
      q.addColorStop(0, 'rgba(255,196,116,.55)');
      q.addColorStop(0.5, 'rgba(214,96,60,.2)');
      q.addColorStop(1, 'rgba(120,30,40,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 96, 96);
    }
    cx.globalAlpha = a;
    cx.drawImage(glow1, x - r, y - r, r * 2, r * 2);
    cx.globalAlpha = 1;
  }
  // the two figures hang from above the screen: a pair of long threads each, from the ends of the rod
  function threads(x, y, w, rot, a) {
    cx.globalAlpha = a;
    for (const e of [-1, 1]) {
      const X = x + e * w * 0.46 * cos(rot),
        Y = y + e * w * 0.46 * sin(rot);
      cx.strokeStyle = 'rgba(0,0,0,.5)';
      cx.lineWidth = 2.4;
      cx.beginPath();
      cx.moveTo(X + 2, Y);
      cx.lineTo(x + e * w * 0.3 + 2, -12);
      cx.stroke();
      cx.strokeStyle = e < 0 ? '#e2a35f' : '#a9b7da';
      cx.lineWidth = 1.6;
      cx.beginPath();
      cx.moveTo(X, Y);
      cx.lineTo(x + e * w * 0.3, -12);
      cx.stroke();
    }
    cx.globalAlpha = 1;
  }
  function dark(here) {
    const g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(9,5,14,${0.5 * here})`);
    g.addColorStop(0.12, `rgba(9,5,14,${0.76 * here})`);
    g.addColorStop(0.8, `rgba(9,5,14,${0.76 * here})`);
    g.addColorStop(1, `rgba(9,5,14,${0.45 * here})`);
    cx.fillStyle = g;
    cx.fillRect(0, 0, W, H);
  }
  // the small fight leaves the table in sight: a light shade over all of it, and a pool of dark behind the two
  function dim(here, L) {
    cx.fillStyle = `rgba(9,5,14,${0.36 * here})`;
    cx.fillRect(0, 0, W, H);
    const x = (L.ax + L.ex) / 2,
      y = (L.ay + L.ey) / 2 + L.h * 0.56,
      r = L.h * 1.24,
      g = cx.createRadialGradient(x, y, r * 0.3, x, y, r);
    g.addColorStop(0, `rgba(9,5,14,${0.74 * here})`);
    g.addColorStop(0.62, `rgba(9,5,14,${0.6 * here})`);
    g.addColorStop(1, 'rgba(9,5,14,0)');
    cx.fillStyle = g;
    cx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function fight(o) {
    size();
    const { L, A, E, w } = cast(o),
      big = o.big && !L.near,
      K = big ? FEEL.fightBig : FEEL.fight,
      z = L.near ? FEEL.near.z : 1;
    if (calm) return calmHit(o, A, E, L);
    const t1 = K.coil,
      t2 = t1 + K.swing,
      t3 = t2 + K.freeze,
      t4 = t3 + K.thrown + (o.kill ? K.kill : 0),
      end = t4 + K.settle,
      gap = 11,
      rc = (r, k, C, y) => (r ? { x: r.x + r.w / 2, y: r.y, s: clamp(r.h / (C.h + 9), 0.14, 1) } : { x: k < 0 ? -80 : W + 80, y, s: 1 }),
      hero = { C: A, x: L.ax, y: L.ay, p: rc(o.from, -1, A, L.ay) },
      foe = { C: E, x: L.ex, y: L.ey, p: rc(o.to, 1, E, L.ey) },
      by = o.flip ? foe : hero,
      loud = by.C.pal
        .map((c, i) => [(max(...c) - min(...c)) * 1.3 + max(...c), i])
        .sort((x, y) => y[0] - x[0])
        .slice(0, 4)
        .map((e) => e[1]),
      on = o.flip ? hero : foe,
      d = (o.flip ? -1 : 1) * (L.d || 1),
      B = on.C,
      up = !side() && !L.near,
      // where it lands on the cloth: the corner that faces the one who strikes
      hr = B.rows * (up ? (d > 0 ? 0.68 : 0.3) : 0.46),
      hc = B.cols * (d > 0 ? 0.24 : 0.76),
      hitX = on.x - B.w / 2 + hc * B.pw,
      hitY = on.y + gap + hr * B.ph,
      // the way the blow goes, from the middle of one to where it lands on the other
      vx = hitX - by.x,
      vy = hitY - (by.y + by.C.h * 0.42),
      reach = L.near ? (w ? 0.3 : 0.6) : w ? (up ? 0.44 : 0.42) : up ? 0.7 : 0.66,
      P = pool(o.kill ? 800 : 220),
      off1 = []; // beads that will leave the cloth, soonest first
    let t = 0,
      hx = 0,
      hv = 0,
      fx = 0,
      fv = 0,
      next = 0,
      did = {},
      T = { x: on.x, y: on.y, r: 0, s: 1 };
    const once = (k, at, f) => {
        if (!did[k] && t >= at) {
          did[k] = 1;
          f();
        }
      },
      // a blow opens a hole; a killing one runs on from there until the threads hang bare
      open = () => {
        const far = o.kill ? 0.86 : clamp(0.13 + (o.dmg || 1) * 0.012, 0.15, 0.3),
          D = sqrt(B.w * B.w + B.h * B.h),
          slack = [...Array(B.cols)].map(() => random());
        for (let r = 0; r < B.rows; r++)
          for (let q = 0; q < B.cols; q++) {
            const c = B.g[r][q];
            if (!(c >= 0)) continue;
            const k = sqrt(((q - hc) * B.pw) ** 2 + ((r - hr) * B.ph) ** 2) / D,
              e = k * (0.8 + random() * 0.45);
            // the hole first. Then, if it dies of it, the threads let go from the hem up, each at its own pace, and the cloth pours out
            if (e < far) off1.push({ r, q, c, k, t: k < 0.09 ? t2 : !o.kill || e < 0.24 ? t3 + e * K.shed : t3 + 0.3 + (0.3 * e + 0.62 * ((B.rows - r) / B.rows) + 0.16 * slack[q]) * (K.shed + K.kill) });
          }
        off1.sort((a, b) => a.t - b.t);
      },
      drop = (b, thin) => {
        B.gone[b.r * B.cols + b.q] = 1;
        B.px.clearRect(b.q * B.pw * R, (b.r + low(B, b.q)) * B.ph * R, B.pw * R + 0.5, B.ph * R + 0.5);
        if (thin && random() < thin) return;
        const X = (-B.w / 2 + B.off[b.r] + (b.q + 0.5) * B.pw) * T.s,
          Y = (gap + (b.r + 0.5) * B.ph) * T.s,
          f = exp(-b.k * 11),
          a = atan2(vy, vx) + (random() - 0.5) * 2.4,
          v = (160 + random() * 620) * f * z;
        add(P, T.x + X * cos(T.r) - Y * sin(T.r), T.y + X * sin(T.r) + Y * cos(T.r), b.c, 3, 0, L.fl + random() ** 1.4 * L.deep, {
          vx: cos(a) * v + (random() - 0.5) * 120 * z,
          vy: sin(a) * v - random() * 150,
          drag: 460,
        });
      },
      s = {
        name: 'fight',
        get time() {
          return t;
        },
        tick(dt) {
          t += dt;
          once('w', 0, () => snd('wind'));
          once('s', t1, () => snd('swing', { rate: o.big ? 0.8 : 1 }));
          once('h', t2, () => {
            snd('hit', { vol: o.big ? 1.1 : 0.9, rate: o.big ? 0.82 : 1 });
            open();
            s.thin = max(0, 1 - 760 / (off1.length + 1));
          });
          once('b', t3, () => {
            blow(B, hr, d * z * (big ? 1900 : 1500));
            if (o.kill) snd('snap', { vol: 0.7 });
          });
          if (o.onHit) once('o', t2, o.onHit);
          while (next < off1.length && off1[next].t <= t) drop(off1[next++], s.thin);
          const ice = t >= t2 && t < t3;
          if (!ice) {
            // the one who strikes: the rod leads and the cloth follows it
            const pos = key(t, [[0, 0], [t1 * 0.62, -0.15, out3], [t1, -0.19], [t2, reach, in2], [t3, reach], [t3 + K.thrown, reach * 0.35, out3], [end - (o.kill ? K.kill * 0.6 : 0), 0]]),
              v = (pos * vx - hx) / max(dt, 0.001),
              acc = clamp((v - hv) / max(dt, 0.001), -9000, 9000);
            hx = pos * vx;
            s.pos = pos;
            hv = v;
            swing(by.C, acc * 0.6, dt);
            const f = z * key(t, [[t3, 0], [t3 + 0.12, big ? 26 : 34, out3], [t3 + K.thrown, 10], [end, 0]]),
              u = (f * d - fx) / max(dt, 0.001);
            fx = f * d;
            s.f = f;
            swing(B, clamp((u - fv) / max(dt, 0.001), -6000, 6000) * 0.3, dt);
            fv = u;
          }
          loose(P, B, t, ice ? 0 : dt, {});
          if (t >= end) {
            s.over = 1;
            if (P.live) rest(P, B);
          }
        },
        draw() {
          const inn = out3(clamp(t / 0.16, 0, 1)),
            off = in2(clamp((t - (end - 0.16)) / 0.16, 0, 1)),
            here = inn * (1 - off),
            ice = t >= t2 && t < t3,
            u = t - t2,
            sh = ice ? z * (big ? 9 : 6) * sin(t * 260) * (1 - (t - t2) / K.freeze) : 0,
            punch = u > 0 ? (big ? 0.07 : 0.05) * exp(-u * 12) : 0;
          L.near ? dim(here, L) : dark(here);
          if (L.near && o.to && o.to.w < o.to.h * 1.6) {
            // a card's place in the lane stands empty while its cloth hangs in front, and stays empty when it falls
            cx.fillStyle = `rgba(24,9,18,${0.94 * (o.kill ? inn : here)})`;
            cx.beginPath();
            cx.roundRect(o.to.x - 3, o.to.y - 3, o.to.w + 6, o.to.h + 6, 9);
            cx.fill();
          }
          cx.save();
          cx.translate(hitX + sh, hitY + sh * 0.5);
          cx.scale(1 + punch, 1 + punch);
          cx.translate(-hitX, -hitY);
          glow(foe.x, foe.y + E.h * 0.5, E.h * 0.95, 0.75 * here);
          glow(hero.x, hero.y + A.h * 0.5, A.h * 0.8, 0.4 * here);
          const pos = s.pos || 0,
            lean = d * key(t, [[0, 0], [t1 * 0.62, w ? -0.15 : -0.22, out3], [t1, w ? -0.2 : -0.29], [t2, w ? 0.2 : 0.34, in2], [t3, w ? 0.2 : 0.34], [t3 + K.thrown, 0.08, out3], [end, 0]]),
            tight = key(t, [[0, 1], [t1, 0.95, out3], [t2, 1.08, in2], [t3, 1.08], [end, 1, out3]]),
            eLean = d * key(t, [[t2, 0], [t2 + 0.02, 0.05], [t3, 0.05], [t3 + 0.12, 0.17, out3], [t3 + K.thrown, -0.05], [t3 + K.thrown + K.settle * 0.6, 0.02], [end, 0]]),
            at = (F, dx, dy, gone) => [lerp(F.p.x, F.x, gone ? inn : here) + dx * here, lerp(F.p.y, F.y, gone ? inn : here) + dy * here - (gone ? off * 50 : 0), lerp(F.p.s, 1, gone ? inn : here)],
            put = (F, dx, dy, ro, e, gone) => {
              const [X, Y, S] = at(F, dx, dy, gone);
              if (F == on) threads(X, Y, F.C.w * S, ro * here, here * 0.9);
              if (gone) cx.globalAlpha = 1 - off;
              hang(F.C, X, Y, { rot: ro * here, s: S * e, gap, norod: here < 0.4 && !gone, bare: gone && t > t3, deep: 1 });
              cx.globalAlpha = 1;
              return { x: X, y: Y, r: ro * here, s: S * e };
            };
          // the one who is hit stands behind, and the other's threads run up behind them both
          const [bx, by1, bs] = at(by, pos * vx, pos * vy);
          threads(bx, by1, by.C.w * bs, lean * here, here * 0.9);
          T = put(on, d * (s.f || 0) + (ice ? 9 * d * z : 0), (s.f || 0) * (up ? -0.5 * d : -0.1), eLean, ice ? 0.97 : 1, o.kill);
          const M = put(by, pos * vx, pos * vy, lean, tight);
          if (w) {
            // the weapon is held at the side of the cloth, never over the face: upright it comes up from below, sideways over the top
            const lx = d * by.C.w * 0.4 * M.s,
              ly = (gap + by.C.h * 0.4) * M.s,
              X = M.x + lx * cos(M.r) - ly * sin(M.r),
              Y = M.y + lx * sin(M.r) + ly * cos(M.r),
              fullX = by.x + reach * vx + d * by.C.w * 0.4,
              fullY = by.y + reach * vy + by.C.h * 0.42,
              aim = atan2(hitY - fullY, abs(hitX - fullX)) + PI / 4,
              way = up ? 1 : -1,
              a0 = aim + way * (up ? 2.3 : 1.75),
              a = key(t, [[0, aim + way * 1.3], [t1 * 0.62, a0, out3], [t1, a0 + way * 0.1], [t2, aim, in2], [t3, aim], [t3 + 0.14, aim - way * 0.4, out3], [end, aim + way * 0.5]]),
              tip = w.w * 1.12;
            // the sweep it leaves, from one side of the picture to the other
            if (t > t1 && t < t3 + 0.12) {
              const q = 1 - clamp((t - t2) / (K.freeze + 0.12), 0, 1);
              cx.save();
              cx.translate(X, Y);
              if (d < 0) cx.scale(-1, 1);
              cx.lineCap = 'round';
              const to = a - PI / 4;
              for (let i = 0; i < 7; i++) {
                const from = lerp(to, a0 - PI / 4, q * (1 - i * 0.09));
                cx.strokeStyle = ['rgba(255,236,186,', 'rgba(255,205,96,', 'rgba(255,176,64,', 'rgba(240,138,60,', 'rgba(226,108,66,', 'rgba(150,164,214,', 'rgba(150,164,214,'][i] + 0.85 * q * (1 - i * 0.1) + ')';
                cx.lineWidth = i < 2 ? 5 - i : 3.4 - i * 0.3;
                cx.beginPath();
                cx.arc(0, 0, tip * (1 - i * 0.075), from, to, way > 0);
                cx.stroke();
              }
              cx.restore();
            }
            cx.save();
            cx.translate(X, Y);
            if (d < 0) cx.scale(-1, 1);
            cx.rotate(a);
            cx.scale(here, here);
            cx.drawImage(w.pic, -w.w * 0.16, -w.h * 0.86, w.w, w.h);
            cx.restore();
          } else if (t > t1 && t < t3 + 0.12) {
            // bare handed the whole cloth is the blow: threads of light stream off it
            const q = 1 - clamp((t - t2) / (K.freeze + 0.12), 0, 1),
              l = sqrt(vx * vx + vy * vy),
              nx = -vy / l,
              ny = vx / l,
              cxx = M.x + sin(-M.r) * by.C.h * 0.45,
              cyy = M.y + by.C.h * 0.45;
            cx.lineCap = 'round';
            for (let i = -3; i <= 3; i++) {
              const g = i * by.C.w * 0.15,
                b = (0.5 + ((i * 7 + 21) % 5) * 0.14) * q;
              cx.strokeStyle = `rgba(255,${206 - abs(i) * 24},${120 - abs(i) * 14},${0.8 * q})`;
              cx.lineWidth = 4.6 - abs(i) * 0.7;
              cx.beginPath();
              cx.moveTo(cxx + nx * g - (vx / l) * by.C.w * 0.5, cyy + ny * g - (vy / l) * by.C.w * 0.5);
              cx.lineTo(cxx + nx * g - vx * (0.35 + b), cyy + ny * g - vy * (0.35 + b));
              cx.stroke();
            }
          }
          if (t < t2) {
            const hx0 = w ? M.x + d * by.C.w * 0.4 * M.s : M.x + d * by.C.w * 0.3,
              hy0 = M.y + (gap + by.C.h * 0.4) * M.s;
            // drawn in while the arm goes back: short strings of his own loudest beads run to where the blow starts
            for (let i = 0; i < (big ? 15 : 11); i++)
              for (let j = 4; j >= 0; j--) {
                const k = clamp((t - 0.02 - (i % 6) * t1 * 0.07 - j * 0.022) / (t1 * 0.6), 0, 1);
                if (!k || k == 1) continue;
                const a = i * 2.4 + k * 1.5,
                  far = (1 - k * k) * (big ? 215 : 185) * z;
                cx.globalAlpha = here * min(1, k * 6) * (1 - j * 0.13);
                bead(by.C, hx0 + cos(a) * far, hy0 + sin(a) * far, loud[i % loud.length], (i + j) % 4);
              }
            cx.globalAlpha = 1;
          }
          if (u >= 0) {
            shedDraw(P, B, 1);
            // where it lands: short bright threads fly apart, once, and are gone in a third of a second
            if (u < 0.34) {
              cx.strokeStyle = '#ffe9b4';
              cx.lineCap = 'round';
              cx.lineWidth = 6 * z * (1 - u / 0.34);
              cx.beginPath();
              for (let i = 0; i < 13; i++) {
                const a = i * 0.4833 + 0.3,
                  r0 = (20 + 150 * out3(u / 0.34)) * z,
                  r1 = r0 + (34 + (i % 3) * 22) * z;
                cx.moveTo(hitX + cos(a) * r0, hitY + sin(a) * r0);
                cx.lineTo(hitX + cos(a) * r1, hitY + sin(a) * r1);
              }
              cx.stroke();
            }
          }
          cx.restore();
          if (u >= 0 && o.dmg) {
            cx.globalAlpha = 1 - off;
            const k = out3(clamp(u / 0.16, 0, 1)),
              px = L.near ? (o.big ? 50 : 42) : min(up ? W * (o.big ? 0.25 : 0.2) : H * 0.21, 110);
            word('-' + o.dmg, lerp(hitX, L.near ? on.x : d > 0 ? L.nx : W - L.nx, k), lerp(hitY, L.ny, k) - out3(clamp(u / 0.6, 0, 1)) * 16, px, u);
            cx.globalAlpha = 1;
          }
        },
        skip: () => {
          if (o.onHit && !did.o) o.onHit();
          s.over = 1;
        },
      };
    return play(s);
  }
  // loose beads, each fading once it lies still
  function shedDraw(P, C, dim) {
    for (let i = 0; i < P.n; i++) {
      if (P.st[i] == 0) {
        P.a[i] = max(0, P.a[i] - 0.022);
        if (!P.a[i]) continue;
      }
      cx.globalAlpha = P.a[i] * dim;
      bead(C, P.x[i], P.y[i], P.c[i], P.lie[i]);
    }
    cx.globalAlpha = 1;
  }
  // what is still in the air when a fight is over comes down on the table while the game goes on
  function rest(P, C) {
    let t = 0;
    const s = {
      name: 'spill',
      tick(dt) {
        t += dt;
        loose(P, C, t, dt, {});
        if ((!P.live && t > 0.9) || t > 2.4) s.over = 1;
      },
      draw() {
        shedDraw(P, C, clamp((2.4 - t) / 0.5, 0, 1));
      },
      sweep: () => (t = max(t, 2.1)),
      skip: () => (s.over = 1),
    };
    play(s);
  }
  function word(s, x, y, px, u) {
    const k = u < 0.06 ? 0.6 + (u / 0.06) * 0.55 : 1 + 0.15 * exp(-(u - 0.06) * 22);
    cx.save();
    cx.translate(x, y);
    cx.scale(k, k);
    cx.font = `${px}px "Alfa Slab One", serif`;
    cx.textAlign = 'center';
    cx.lineJoin = 'round';
    cx.lineWidth = px * 0.2;
    cx.strokeStyle = '#1b0b0d';
    cx.strokeText(s, 0, 0);
    cx.fillStyle = '#ffd23f';
    cx.fillText(s, 0, 0);
    cx.restore();
  }
  function calmHit(o, A, E, L) {
    let t = 0;
    const s = {
      name: 'fight',
      tick(dt) {
        if (!t) {
          snd('hit', { vol: 0.7 });
          o.onHit && o.onHit();
        }
        t += dt;
        if (t > 0.8) s.over = 1;
      },
      draw() {
        const a = clamp(min(t / 0.12, (0.8 - t) / 0.18), 0, 1);
        L.near ? dim(a, L) : dark(a);
        cx.globalAlpha = a;
        hang(E, L.ex, L.ey, { deep: 1 });
        hang(A, L.ax, L.ay, { deep: 1 });
        if (o.dmg) word('-' + o.dmg, L.nx, L.ny, L.near ? 42 : min(side() ? H * 0.21 : W * 0.2, 110), 1);
        cx.globalAlpha = 1;
      },
      skip: () => (s.over = 1),
    };
    return play(s);
  }

  /* ---------- the web: real threads from the card you read to everything it goes with ---------- */
  // two strands twisted round each other, worked out dot by dot once for a colour and a thickness, then bent along any line
  const ropes = {};
  function rope(c, w) {
    const key = c + w,
      S = 3;
    if (ropes[key]) return ropes[key];
    const per = w * 2.3,
      n = 4, // twists in the strip
      hh = w * 1.5,
      cv1 = make(round(per * n * S) + 12, round(hh * S)),
      x = cv1.getContext('2d'),
      im = x.createImageData(cv1.width, cv1.height),
      d = im.data,
      col = rgb(c).map((v) => v * 0.86 + 34),
      A = w * 0.23,
      rad = w * 0.33;
    for (let i = 0; i < cv1.width; i++)
      for (let j = 0; j < cv1.height; j++) {
        const u = i / S,
          v = (j + 0.5) / S - hh / 2,
          a = (u / per) * Math.PI * 2;
        let best = -9,
          lum = 0,
          cov = 0;
        for (let q = 0; q < 2; q++) {
          const y = A * Math.sin(a + q * Math.PI),
            z = Math.cos(a + q * Math.PI),
            e = (v - y) / rad;
          if (abs(e) > 1.12) continue;
          const up = z + sqrt(max(0, 1 - e * e)) * 0.9;
          if (up > best) {
            best = up;
            const f = sqrt(max(0, 1 - e * e)),
              hair = Math.sin((u * 2.3 + e * w * 1.5 + q * 2) * 2.6) * 0.055 + Math.sin(u * 7.1 + j * 1.7) * 0.03;
            lum = 0.3 + 0.62 * f - e * 0.3 + z * 0.12 + hair;
            cov = clamp((1.12 - abs(e)) * rad * S * 0.8, 0, 1);
            if (e > -0.62 && e < -0.1 && z > 0.1) lum += 0.3 * z;
          }
        }
        const p = (j * cv1.width + i) * 4;
        for (let k = 0; k < 3; k++) d[p + k] = clamp(col[k] * lum + max(0, lum - 1) * 120, 0, 255);
        d[p + 3] = cov * 255;
      }
    x.putImageData(im, 0, 0);
    return (ropes[key] = { pic: cv1, per: per * n, hh, S, dark: css(rgb(c).map((v) => v * 0.22)), col: css(col) });
  }
  let web = [],
    keep = [], // the boxes with words in them: a thread runs behind these
    keepBy = null, // or the way to ask for them again, for the moment the cards themselves are on the move
    keepT = 0,
    webMoves = false;
  const boxes = (l) => {
      // the little tags never lie on each other: push them apart, the later one moves more
      const T = l.filter((i) => i.tag && !i.go),
        // beside an open card a tag stays on its own side and never lies on the text you read
        side = (i) => (i.tag.x = max((i.lo || 0) + i.tag.w / 2 + 4, min((i.hi || W) - i.tag.w / 2 - 4, i.tag.x)));
      T.forEach(side);
      for (let n = 0; n < 14; n++) {
        let hit = 0;
        for (let i = 0; i < T.length; i++) {
          const p = T[i].tag;
          for (let j = i + 1; j < T.length; j++) {
            const q = T[j].tag,
              ox = (p.w + q.w) / 2 + 4 - abs(p.x - q.x),
              oy = (p.h + q.h) / 2 + 4 - abs(p.y - q.y);
            if (ox <= 0 || oy <= 0) continue;
            hit = 1;
            if (ox < oy * 1.4) {
              const m = (p.x <= q.x ? 1 : -1) * ox;
              p.x -= m * 0.4;
              q.x += m * 0.6;
            } else {
              const m = (p.y <= q.y ? 1 : -1) * oy;
              p.y -= m * 0.4;
              q.y += m * 0.6;
            }
          }
          // nor on a name or a number, where a small step clears it
          if (n < 11 && !T[i].snug)
            for (const k of keep) {
              const l = p.x + p.w / 2 + 2 - k[0],
                r = k[2] - p.x + p.w / 2 + 2,
                u = p.y + p.h / 2 + 2 - k[1],
                d = k[3] - p.y + p.h / 2 + 2,
                m = min(l, r, u, d);
              if (m <= 0 || m > 22) continue;
              hit = 1;
              if (m == u) p.y -= u;
              else if (m == d) p.y += d;
              else p.x += m == l ? -l : r;
            }
          side(T[i]);
          p.y = clamp(p.y, p.h / 2 + 4, H - p.h / 2 - 4);
        }
        if (!hit) break;
      }
    };
  const FACE = "'Barlow Semi Condensed',sans-serif";
  function hung(i) {
    // where the tag is sewn on: beside the stitch, on the side away from the card you read unless told
    if (!i.say) return (i.tag = null);
    cx.font = `700 15px ${FACE}`;
    const w = cx.measureText(i.say).width;
    cx.font = `600 13px ${FACE}`;
    const w2 = i.sub ? cx.measureText(i.sub).width : 0,
      h = i.sub ? (i.snug ? 34 : 38) : 24;
    i.tag = { w: max(w, w2) + 14, h, x: i.b.x, y: i.foot ? i.foot - h / 2 : i.b.y + (i.up ? -1 : 1) * (h / 2 + 5) };
  }
  // list: {k, a, b, c, w, say, sub, up, pic}. The same k keeps its thread, so it follows your finger and never starts again
  function weave(list, o = {}) {
    if (!list || !list.length) {
      if (!web.length) return;
      web = [];
      webMoves = false;
      if (cv) {
        step(0);
        wake();
      }
      return;
    }
    size();
    if (typeof o.keep == 'function') heed(o.keep);
    else {
      keep = o.keep || [];
      keepBy = null;
    }
    const old = new Map(web.filter((i) => !i.go).map((i) => [i.k, i])),
      left = web.filter((i) => i.go);
    if (o.drop) for (const i of old.values()) if (!list.some((n) => n.k == i.k)) left.push(Object.assign(i, { go: 'drop', p: 0 }));
    web = left.concat(
      list.map((n, j) => {
        const e = old.get(n.k),
          i = e ? Object.assign(e, { sub: '', pic: null }, n) : { ...n, t: calm || o.now ? 9 : -j * FEEL.web.stagger, vx: 0, vy: 0, n: j };
        hung(i);
        bend(i);
        return i;
      }),
    );
    boxes(web);
    webMoves = true;
    wake();
  }
  // the table is about to move under the threads: keep measuring where its words are until it lies still
  function heed(f) {
    keepBy = f;
    keepT = 0;
    keep = f();
    webMoves = true;
    wake();
  }
  // of the ways a thread can hang, the one that hides least behind the words. It keeps its way unless another is much better
  function bend(i) {
    if (!keep.length) return;
    const was = i.bend;
    let best = 1e9,
      to = 1;
    for (const m of [1, 0.35, -0.6, 1.9, -1.5, 2.8]) {
      i.bend = m;
      const [mx, my] = slack(i);
      let n = m == 1 ? 0 : 0.7 + abs(m - 1) * 0.4;
      if (was != null && m != was) n += 2;
      for (let q = 1; q < 24; q++) {
        const [x, y] = along({ a: i.a, b: i.b, mx, my }, q / 24);
        if (keep.some((k) => x > k[0] - 3 && x < k[2] + 3 && y > k[1] - 3 && y < k[3] + 3)) n++;
      }
      if (n < best) {
        best = n;
        to = m;
      }
    }
    i.bend = to;
  }
  const slack = (i) => {
    const dx = i.b.x - i.a.x,
      dy = i.b.y - i.a.y,
      L = sqrt(dx * dx + dy * dy) || 1,
      s = (7 + L * FEEL.web.sag) * (i.bend ?? 1),
      side1 = (i.n % 2 ? 1 : -1) * (abs(dx) < abs(dy) ? 1 : 0.2);
    return [(i.a.x + i.b.x) / 2 + (abs(dy) / L) * s * side1, (i.a.y + i.b.y) / 2 + (abs(dx) / L) * s];
  };
  function webStep(dt) {
    const F = FEEL.web;
    let moves = false;
    if (keepBy) {
      keep = keepBy();
      moves = true;
      if ((keepT += dt) > 0.35) keepBy = null;
    }
    for (const i of web) {
      i.t += dt;
      let [mx, my] = slack(i);
      if (i.mx == null) {
        i.mx = mx;
        i.my = my;
      }
      if (i.go == 'pull') {
        i.p += dt;
        const k = clamp(i.p / i.T, 0, 1),
          sx = (i.a.x + i.b.x) / 2,
          sy = (i.a.y + i.b.y) / 2,
          e = k * k;
        i.hum = 0;
        if (k < 1) {
          i.mx = lerp(mx, sx, e);
          i.my = lerp(my, sy, e);
        } else {
          // taut: it hums, then it runs home into the card it woke
          const u = i.p - i.T,
            q = 9 * exp(-u * 15) * cos(u * 95);
          i.mx = sx + (abs(i.b.y - i.a.y) > abs(i.b.x - i.a.x) ? q : 0);
          i.my = sy + (abs(i.b.y - i.a.y) > abs(i.b.x - i.a.x) ? 0 : q);
          i.tight = u;
          i.free && i.free();
          i.free = null;
          i.from = clamp((u - F.stay) / F.home, 0, 1);
          if (u > i.stay) i.over = 1;
        }
        moves = true;
      } else if (i.go == 'drop') {
        i.p += dt;
        i.my += dt * 260;
        if (i.p > 0.2) i.over = 1;
        moves = true;
      } else if (calm) {
        i.mx = mx;
        i.my = my;
      } else {
        let left = dt;
        while (left > 0) {
          const h = min(left, 0.012);
          left -= h;
          i.vx += ((mx - i.mx) * F.k - i.vx * F.damp) * h;
          i.vy += ((my - i.my) * F.k - i.vy * F.damp) * h;
          i.mx += i.vx * h;
          i.my += i.vy * h;
        }
        if (i.t < F.grow + 0.2 || abs(i.vx) + abs(i.vy) > 3 || abs(mx - i.mx) + abs(my - i.my) > 0.4) moves = true;
      }
    }
    web = web.filter((i) => !i.over);
    webMoves = moves;
    for (const i of web) strand(i);
    for (const i of web) sewn(i);
    for (const i of web) label(i);
    cx.globalAlpha = 1;
  }
  const along = (i, q) => [(1 - q) * (1 - q) * i.a.x + 2 * q * (1 - q) * i.mx + q * q * i.b.x, (1 - q) * (1 - q) * i.a.y + 2 * q * (1 - q) * i.my + q * q * i.b.y],
    grown = (i) => (calm ? 1 : out3(clamp(i.t / FEEL.web.grow, 0, 1)));
  // from here to the next restore nothing is drawn over these words: whatever is on the move passes behind them
  function behind(l, box) {
    for (const b of l) {
      if (box && (b[0] > box[2] || b[2] < box[0] || b[1] > box[3] || b[3] < box[1])) continue;
      cx.beginPath();
      cx.rect(0, 0, W, H);
      cx.roundRect(b[0], b[1], b[2] - b[0], b[3] - b[1], b[4]);
      cx.clip('evenodd');
    }
  }
  // the words around a flight, asked for again while it lasts. Where it starts and where it ends it lies on top
  function around(f, ...own) {
    let l = [],
      left = 0;
    const its = (b) => own.some((o) => (b[0] + b[2]) / 2 > o.x && (b[0] + b[2]) / 2 < o.x + o.w && (b[1] + b[3]) / 2 > o.y && (b[1] + b[3]) / 2 < o.y + o.h);
    return (dt) => {
      if (f && (left -= dt) <= 0) {
        left = 0.12;
        l = f().filter((b) => !its(b));
      }
      return l;
    };
  }
  function strand(i) {
    const k = i.upto == null ? grown(i) : i.upto,
      f = i.from || 0,
      C = rope(i.c, i.w),
      P = [];
    if (k <= 0 || f >= 1) return;
    cx.globalAlpha = i.go == 'drop' ? max(0, 1 - i.p / 0.2) : 1;
    for (let n = 0; n <= 26; n++) P.push(along(i, f + ((k - f) * n) / 26));
    const X = P.map((p) => p[0]),
      Y = P.map((p) => p[1]),
      box = [min(...X) - i.w, min(...Y) - i.w, max(...X) + i.w, max(...Y) + i.w * 2 + 4];
    cx.save();
    behind(i.keep || keep, box);
    const line = (dx, dy) => {
      cx.beginPath();
      P.forEach((p, n) => (n ? cx.lineTo(p[0] + dx, p[1] + dy) : cx.moveTo(p[0] + dx, p[1] + dy)));
      cx.stroke();
    };
    cx.lineCap = cx.lineJoin = 'round';
    cx.strokeStyle = 'rgba(20,4,8,.42)';
    cx.lineWidth = i.w * 1.05;
    line(2, 4 + i.w * 0.3);
    cx.strokeStyle = C.dark;
    cx.lineWidth = i.w + 2.4;
    line(0, 0);
    // the strip, laid down in short slices along the line
    const st = 5;
    let s = 0;
    for (let n = 1; n < P.length; n++) {
      const a = P[n - 1],
        b = P[n],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        L = sqrt(dx * dx + dy * dy),
        an = Math.atan2(dy, dx),
        m = max(1, Math.ceil(L / st)),
        q = L / m;
      cx.save();
      cx.translate(a[0], a[1]);
      cx.rotate(an);
      for (let j = 0; j < m; j++) {
        const sx = (s % C.per) * C.S;
        cx.drawImage(C.pic, sx, 0, (q + 0.8) * C.S, C.pic.height, j * q - 0.2, -C.hh / 2, q + 0.8, C.hh);
        s += q;
      }
      cx.restore();
    }
    if (k < 1) {
      // the needle that carries it
      const [x, y] = along(i, k),
        [x0, y0] = along(i, max(0, k - 0.06));
      cx.save();
      cx.translate(x, y);
      cx.rotate(Math.atan2(y - y0, x - x0));
      cx.fillStyle = '#23130f';
      cx.beginPath();
      cx.moveTo(24, 0);
      cx.quadraticCurveTo(4, -4.4, -4, -2.6);
      cx.lineTo(-4, 2.6);
      cx.quadraticCurveTo(4, 4.4, 24, 0);
      cx.fill();
      cx.fillStyle = '#f3f0e6';
      cx.beginPath();
      cx.moveTo(21, 0);
      cx.quadraticCurveTo(4, -2.8, -3, -1.4);
      cx.lineTo(-3, 1);
      cx.quadraticCurveTo(4, 1.6, 21, 0);
      cx.fill();
      cx.restore();
    }
    cx.restore();
  }
  // a cross stitch where the thread goes into the cloth, a hole at each foot of it
  function stitch(i, x, y, z) {
    const C = rope(i.c, max(3.6, i.w * 0.6)),
      r = (4.5 + i.w * 0.55) * z;
    cx.fillStyle = 'rgba(20,4,8,.8)';
    for (const [p, q] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) {
      cx.beginPath();
      cx.arc(x + p * r, y + q * r, 2.6, 0, 7);
      cx.fill();
    }
    for (const an of [Math.PI / 4, -Math.PI / 4]) {
      const L = r * 1.41;
      cx.save();
      cx.translate(x, y);
      cx.rotate(an);
      cx.strokeStyle = C.dark;
      cx.lineCap = 'round';
      cx.lineWidth = C.hh * 0.66 + 2;
      cx.beginPath();
      cx.moveTo(-L, 0);
      cx.lineTo(L, 0);
      cx.stroke();
      cx.drawImage(C.pic, 0, 0, min(C.pic.width, 2 * L * C.S), C.pic.height, -L, -C.hh / 2, 2 * L, C.hh);
      cx.restore();
    }
  }
  const landing = (i) => (calm ? 1 : clamp((i.t - FEEL.web.grow * 0.8) / 0.13, 0, 1));
  function sewn(i) {
    if (i.go == 'drop') return;
    const z = landing(i),
      at = (q) => [q.x - 16, q.y - 16, q.x + 16, q.y + 16];
    for (const [q, m] of [[i.a, i.t > 0 && !(i.from > 0) ? 0.8 : 0], [i.b, z]]) {
      if (m <= 0) continue;
      cx.save();
      behind(keep, at(q));
      stitch(i, q.x, q.y, m);
      cx.restore();
    }
  }
  function label(i) {
    const z = landing(i),
      t = i.tag;
    if (z <= 0 || i.go == 'drop') return;
    if (i.pic) {
      // it is off the screen: a small picture of it waits at the edge
      const s = 34;
      cx.save();
      cx.translate(clamp(i.b.x, s / 2 + 3, W - s / 2 - 3), clamp(i.b.y, s / 2 + 3, H - s / 2 - 3));
      cx.fillStyle = '#23130f';
      cx.fillRect(-s / 2 - 2, -s / 2 - 2, s + 4, s + 4);
      try {
        cx.drawImage(i.pic, -s / 2, -s / 2, s, s);
      } catch (e) {}
      cx.restore();
    }
    if (!t) return;
    const u = i.tight == null ? 9 : i.tight,
      gold = i.tight != null,
      e = i.over ? 0 : (0.6 + 0.4 * (calm ? 1 : back(z))) * (1 + 0.24 * exp(-u * 11)) * (i.stay ? 1 - clamp((u - i.stay + 0.12) / 0.12, 0, 1) : 1);
    if (e <= 0) return;
    cx.save();
    cx.translate(t.x, t.y);
    cx.scale(e, e);
    const w = t.w,
      h = t.h,
      rr = (g) => {
        cx.beginPath();
        cx.roundRect(-w / 2 + g, -h / 2 + g, w - 2 * g, h - 2 * g, 5);
      };
    cx.fillStyle = 'rgba(20,4,8,.5)';
    cx.save();
    cx.translate(1.5, 3.5);
    rr(-0.5);
    cx.fill();
    cx.restore();
    cx.fillStyle = '#23130f';
    rr(-1.6);
    cx.fill();
    cx.fillStyle = gold ? '#ffd23f' : '#fbf0d9';
    rr(0);
    cx.fill();
    cx.strokeStyle = css(rgb(i.c));
    cx.lineWidth = 1.6;
    cx.setLineDash([4, 3]);
    rr(2.4);
    cx.stroke();
    cx.setLineDash([]);
    cx.fillStyle = '#23130f';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.font = `700 15px ${FACE}`;
    cx.fillText(i.say, 0, i.sub ? -7 : 1);
    if (i.sub) {
      cx.font = `600 13px ${FACE}`;
      cx.fillText(i.sub, 0, 9);
    }
    cx.restore();
  }
  // a thread is pulled tight. It ends when the thread is taut, and the bonus lands then
  function pull(k, ms, o = {}) {
    const i = web.find((e) => e.k == k && !e.go);
    if (!i) return Promise.resolve();
    if (o.say) {
      i.say = o.say;
      i.sub = '';
      const t = i.tag;
      hung(i);
      if (t) Object.assign(i.tag, { x: t.x, y: t.y });
      i.tag.x = clamp(i.tag.x, i.tag.w / 2 + 4, W - i.tag.w / 2 - 4);
    }
    i.go = 'pull';
    i.p = 0;
    i.t = max(i.t, FEEL.web.grow * 0.6);
    i.T = calm ? 0.001 : ms / 1000;
    i.stay = o.stay || 0.55;
    return new Promise((r) => {
      i.free = r;
      webMoves = true;
      wake();
    });
  }
  // the threads that had nothing to do fall off
  function loosen() {
    for (const i of web) if (!i.go) Object.assign(i, { go: 'drop', p: 0 });
    webMoves = true;
    wake();
  }
  const tagAt = (k) => {
    const i = web.find((e) => e.k == k);
    return i && i.tag ? { x: i.tag.x, y: i.tag.y } : i ? i.b : null;
  };

  /* ---------- the chain ---------- */
  // a bright thread from one place to the next. i is how far into the chain it is: each link comes a beat faster than the last
  const linkMs = (i) => max(FEEL.link.min, FEEL.link.ms * FEEL.link.faster ** i);
  function link(a, b, o = {}) {
    size();
    const T = calm ? 0.01 : (o.ms || linkMs(o.i || 0)) / 1000,
      c = rgb(o.color || '#ffbe48'),
      dx = b.x - a.x,
      dy = b.y - a.y,
      L = sqrt(dx * dx + dy * dy) || 1,
      bow = min(70, 18 + L * 0.28) * ((o.i || 0) % 2 ? -1 : 1);
    const near = around(o.keep);
    let t = 0,
      hit = 0,
      words = [],
      free;
    const landed = new Promise((r) => (free = r)),
      stay = o.stay || FEEL.link.stay,
      s = {
        name: 'link',
        tick(dt) {
          t += dt;
          words = near(dt);
          if (!hit && t >= T) {
            hit = 1;
            free();
          }
          if (t >= T + stay) s.over = 1;
        },
        draw() {
          const k = calm ? 1 : io(clamp(t / T, 0, 1)),
            u = max(0, t - T),
            fade = 1 - clamp((u - stay * 0.45) / (stay * 0.55), 0, 1),
            // it lands slack, is pulled straight and hums
            bend = bow * (hit ? 0.35 * exp(-u * 16) * cos(u * 90) : 1 - 0.4 * k),
            mx = (a.x + b.x) / 2 - (dy / L) * bend,
            my = (a.y + b.y) / 2 + (dx / L) * bend,
            at = (q) => [(1 - q) * (1 - q) * a.x + 2 * q * (1 - q) * mx + q * q * b.x, (1 - q) * (1 - q) * a.y + 2 * q * (1 - q) * my + q * q * b.y];
          strand({ a, b, mx, my, c: o.color || '#ffbe48', w: 8, keep: words, t: calm ? 9 : 1, go: fade < 1 ? 'drop' : '', p: (1 - fade) * 0.2, from: 0, upto: k });
          const [hx, hy] = at(k);
          cx.save();
          behind(words, [hx - 14, hy - 14, hx + 14, hy + 14]);
          cx.fillStyle = 'rgba(255,246,214,1)';
          cx.beginPath();
          cx.arc(hx, hy, hit ? 4.5 + 9 * exp(-u * 14) : 5, 0, 7);
          cx.fill();
          cx.restore();
        },
        skip: () => {
          free();
          s.over = 1;
        },
      };
    play(s);
    return landed;
  }
  // a few loose beads thrown from one spot: a card bought, a treasure, a win
  function spill(x, y, colors, n = 14, o = {}) {
    if (calm) return Promise.resolve();
    size();
    const C = cloth({ rows: [colors.map((_, i) => i)], colors }, [colors.length * 7, 8.5], 'spill' + colors.join()),
      P = pool(min(n, 220)),
      fl = o.floor || min(H - 20, y + 120);
    for (let i = 0; i < n; i++) add(P, x + (random() - 0.5) * (o.wide || 20), y, floor(random() * colors.length), 3, 0, fl + random() * (o.deep || 22), { vx: (random() - 0.5) * (o.vx || 420), vy: -random() * (o.vy || 520) - 60, drag: 420 });
    let t = 0;
    const s = {
      name: 'spill',
      tick(dt) {
        t += dt;
        loose(P, C, t, dt, {});
        if ((!P.live && t > 0.6) || t > 2.4) s.over = 1;
      },
      draw() {
        for (let i = 0; i < P.n; i++) {
          if (P.st[i] == 0) P.a[i] = max(0, P.a[i] - 0.06);
          if (P.a[i] <= 0) continue;
          cx.globalAlpha = P.a[i];
          bead(C, P.x[i], P.y[i], P.c[i], P.lie[i]);
        }
      },
      skip: () => (s.over = 1),
    };
    return play(s);
  }

  /* ---------- a card taken out of its row: a thread finds it, pulls, the cloth gives, and it comes away ---------- */
  // the picture as it hangs on the table, ready to be pulled: the same pixels, held row by row
  // worn: beaten first, so a part of its beads is gone and the bare cloth shows
  function sheet(pic, w, h, eye = 24, worn) {
    size();
    const c = make(w * R, h * R),
      iw = pic.naturalWidth || pic.width,
      ih = pic.naturalHeight || pic.height,
      f = max(w / iw, h / ih) * 1.06,
      rows = max(8, round(h / 3.4));
    c.getContext('2d').drawImage(pic, (w / 2 - (iw * f) / 2) * R, ((h * 1.06 - ih * f) * (eye / 100) - h * 0.03) * R, iw * f * R, ih * f * R);
    if (worn) {
      const x = c.getContext('2d'),
        b = 3.4 * R;
      for (let j = 0; j * b < c.height; j++)
        for (let i = 0; i * b < c.width; i++)
          if (random() < 0.16 + 0.3 * (0.5 + 0.5 * sin(i * 0.5 + j * 0.23) * cos(j * 0.41 - i * 0.17))) {
            x.fillStyle = (i + j) % 2 ? '#2a1420' : '#1d0d17';
            x.fillRect(i * b, j * b, b + 0.5, b + 0.5);
          }
    }
    return { w, h, rows, cols: round(w / 3.4), pw: 3.4, ph: h / rows, half: 0, pic: c, off: new Float32Array(rows + 1), vel: new Float32Array(rows + 1) };
  }
  // o.C the cloth, o.at where it hangs, o.to the pile. dear: it holds on longer. dark: it fights, two tugs. quick: about half the time.
  // o.on(what) is told of 'tight', 'give', 'snap' and 'in' as they happen
  function take(o) {
    size();
    const F = FEEL.take,
      T = F[o.dark ? 'dark' : o.dear ? 'dear' : 'light'],
      k = o.ms ? o.ms / 1000 / (T.snap + T.fly) : o.quick ? F.quick : 1,
      C = o.C,
      a = o.at,
      hx = a.x + a.w / 2,
      foot = a.y + a.h,
      px = o.to.x + o.to.w / 2,
      py = o.to.y + o.to.h / 2,
      far = sqrt((px - hx) ** 2 + (py - foot) ** 2) || 1,
      ux = (px - hx) / far,
      uy = (py - foot) / far,
      lean = clamp(atan2(-ux, max(0.25, uy)), -0.8, 0.8) || 0.3, // its foot goes first
      out = px >= hx ? 1 : -1,
      warp = [...Array(floor(a.w / 8))].map((_, i) => ({ x: a.x + 5 + i * 8, l: 10 + random() * 16, p: random() * 7, c: YARN[i % 4] })),
      told = {},
      near = around(o.keep, a, o.to);
    let t = 0,
      vx = 0,
      words = [],
      was = hx;
    const tell = (n) => told[n] || ((told[n] = 1), o.on && o.on(n)),
      // how far the thread has drawn it down out of its place
      drawn = (q) => key(q, T.pull),
      s = {
        name: 'take',
        tick(dt) {
          t += dt / k;
          words = near(dt);
          if (t > F.grow * 0.6) tell('tight');
          if (t > T.give) tell('give');
          if (t >= T.snap) tell('snap');
          const u = t - T.snap;
          if (u > 0) {
            const x = s.where(u)[0],
              v = (x - was) / max(dt, 0.001);
            was = x;
            swing(C, clamp((v - vx) * 9, -5200, 5200), min(dt, 0.03));
            vx = v;
          }
          if (u >= T.fly) {
            tell('in');
            if (u >= max(T.fly, F.ends * 1)) s.over = 1;
          }
        },
        // off the loom: a jump, a breath in which it swings, and in
        where(u) {
          const q = clamp(u / T.fly, 0, 1),
            e = key(q, [[0, 0], [0.36, 0.3, out3], [0.56, 0.4, (z) => z], [1, 1, in2]]),
            p0 = drawn(T.snap),
            x0 = hx + ux * p0,
            y0 = foot + uy * p0,
            arc = sin(PI * e) * min(34, far * 0.12);
          return [lerp(x0, px, e) + uy * arc * out, lerp(y0, py, e) - abs(ux) * arc - sin(PI * clamp(q / 0.6, 0, 1)) * 6, q];
        },
        draw() {
          cx.save();
          behind(words);
          s.put();
          cx.restore();
        },
        put() {
          const u = t - T.snap,
            held = u < 0,
            p = held ? drawn(t) : 0,
            q = held ? 0 : clamp(u / T.fly, 0, 1);
          // the threads it hung by. They are drawn tight, then they part and curl back
          cx.lineWidth = 1.7;
          cx.lineCap = 'round';
          if (held && p > 0.5)
            for (const w of warp) {
              cx.strokeStyle = w.c;
              cx.globalAlpha = 0.95;
              cx.beginPath();
              cx.moveTo(w.x, a.y);
              cx.lineTo(w.x + ux * p * 0.5, a.y + max(1, p * 0.55));
              cx.stroke();
            }
          else if (!held && u < F.ends) {
            const z = u / F.ends;
            for (const w of warp) {
              const l = w.l * (1 - z * 0.55),
                b = sin(w.p + u * 46) * 7 * (1 - z);
              cx.strokeStyle = w.c;
              cx.globalAlpha = 1 - z * z;
              for (const [y, d] of [[a.y, 1], [foot, -1]]) {
                cx.beginPath();
                cx.moveTo(w.x, y);
                cx.quadraticCurveTo(w.x + b * 0.3, y + d * l * 0.6, w.x + b, y + d * l);
                cx.stroke();
              }
            }
          }
          cx.globalAlpha = 1;
          if (q >= 1) return;
          const [fx, fy] = held ? [hx + ux * p, foot + uy * p] : s.where(u),
            rot = held ? (o.dark ? sin(t * 34) * 0.022 * clamp(p / 8, 0, 1) : 0) : lean * key(q, [[0, 0], [0.3, 1, out3], [0.6, -0.42, io], [0.86, 0.3, io], [1, 0.1]]),
            sc = held ? 1 : key(q, [[0, 1], [0.3, 1.05, out3], [0.56, 1, io], [1, clamp((o.to.w * 0.95) / a.w, 0.2, 0.7), in2]]),
            st = held ? p : p * 0 + drawn(T.snap) * exp(-u * 26) * cos(u * 60),
            top = held ? p * 0.45 : 0, // how far its upper edge has come away
            ex = -a.h * 0.2; // the thread is sewn in a little above its foot
          // the thread, from the pile's side to the stitch
          const g = clamp(t / F.grow, 0, 1),
            cs = Math.cos(rot),
            sn = Math.sin(rot),
            A = { x: fx - sn * ex * sc, y: fy + cs * ex * sc },
            slack = held ? (1 - g) * 26 + (p < 1 ? 9 * (1 - g) : 0) : 20 * sin(PI * q) * (1 - q),
            hum = held && g >= 1 ? sin(t * 150) * 1.1 * clamp(p / 8, 0, 1) : 0,
            line = { a: { x: px, y: py }, b: A, mx: (px + A.x) / 2 - uy * (slack + hum), my: (py + A.y) / 2 + ux * (slack + hum) + slack * 0.6, c: o.color || (o.dark ? F.dusk : F.thread), w: o.dark ? 6 : 5, keep: [] };
          const body = () => {
            cx.save();
            cx.translate(fx, fy);
            cx.rotate(rot);
            cx.scale(sc, sc);
            // its shade falls on the table once it is off the loom
            if (!held || p > 0) {
              const d = held ? p * 0.35 : 9 * (1 - q * 0.5);
              cx.fillStyle = 'rgba(6,2,6,.36)';
              cx.fillRect(-a.w / 2 + d * 0.5 + C.off[C.rows >> 1], -a.h + d, a.w, a.h);
            }
            const tall = a.h + (held ? (uy > 0 ? st * uy : 0) - top * max(0, uy) : st * 0.5),
              rh = tall / C.rows,
              sh = C.pic.height / C.rows;
            for (let r = 0; r < C.rows; r++) {
              const v = (r + 0.5) / C.rows,
                waist = 1 - (abs(st) / a.w) * 0.9 * sin(PI * v), // stretched, it goes narrow in the middle
                w = a.w * waist,
                x = held ? -ux * p * (1 - v * v) * 0.75 : -C.off[C.rows - 1 - r];
              cx.drawImage(C.pic, 0, r * sh, C.pic.width, sh, -w / 2 + x, -tall + r * rh, w, rh + 0.5);
            }
            cx.restore();
          };
          if (g < 1) {
            body();
            strand({ ...line, upto: io(g), from: 0 });
          } else {
            body();
            strand({ ...line, upto: 1 });
            // sewn through: one cross stitch where it holds
            const m = 6 * sc,
              cr = { c: line.c, w: 4, upto: 1, keep: [] };
            for (const d of [1, -1]) strand({ ...cr, a: { x: A.x - m, y: A.y - m * d }, b: { x: A.x + m, y: A.y + m * d }, mx: A.x, my: A.y });
          }
        },
        skip() {
          s.over = 1;
        },
      };
    return play(s).then(() => tell('in'));
  }
  // the next card is woven into the empty place: one thread runs in from the flip side and is drawn through
  function weft(o) {
    if (calm) return Promise.resolve();
    size();
    const T = (o.ms || 240) / 1000,
      near = around(o.keep, o.own || { x: 0, y: 0, w: 0, h: 0 });
    let t = 0,
      words = [];
    const s = {
      name: 'weft',
      tick(dt) {
        t += dt;
        words = near(dt);
        if (t > T * 1.35) s.over = 1;
      },
      draw() {
        const u = io(clamp(t / T, 0, 1)),
          f = clamp((t - T * 0.45) / (T * 0.9), 0, 1);
        strand({ a: o.a, b: o.b, mx: (o.a.x + o.b.x) / 2, my: (o.a.y + o.b.y) / 2 + 10 * (1 - u), c: o.color || YARN[1], w: 4, keep: words, upto: u, from: f * f });
      },
      skip: () => (s.over = 1),
    };
    return play(s);
  }

  // a pause that a tap can end
  const wait = (ms) =>
    new Promise((r) => {
      const w = { end: () => (clearTimeout(w.t), waits.delete(w), r()) };
      w.t = setTimeout(w.end, ms / rate);
      waits.add(w);
    });
  // done ahead of time, so the first frame of a death costs nothing: the cloth, the boards and the loom behind
  function warm(src, slot = 'fall') {
    size();
    cloth(src, slot, src.name);
  }
  return {
    FEEL,
    cloth,
    warm,
    fall,
    fight,
    ready,
    link,
    sheet,
    take,
    weft,
    web: weave,
    heed,
    pull,
    loosen,
    tagAt,
    get threads() {
      return web;
    },
    linkMs,
    spill,
    wait,
    skip() {
      for (const s of scenes) s.skip();
      for (const w of [...waits]) w.end();
      for (const i of web) {
        i.free && i.free();
        if (i.go) i.over = 1;
      }
      web = web.filter((i) => !i.over);
      if (cv && (scenes.length || web.length || cv.style.display != 'none')) step(0);
    },
    clear() {
      floorPic = null;
    },
    // your next tap is a move: loose beads that lie on the table are swept off it
    sweep() {
      for (const s of scenes) s.sweep && s.sweep();
    },
    // a new chain begins on a bare table: threads of the last one that still hang there go
    cut() {
      for (const s of scenes) if (s.name == 'link') s.skip();
    },
    get busy() {
      return scenes.length;
    },
    get scenes() {
      return scenes;
    },
    get cost() {
      return cost;
    },
    set calm(v) {
      calm = !!v;
    },
    get calm() {
      return calm;
    },
    // for looking at a movement slowly: a slower clock, or one stepped by hand
    set rate(v) {
      rate = v;
    },
    get rate() {
      return rate;
    },
    byHand(on) {
      manual = !!on;
    },
    step: (ms) => (scenes.length || web.length) && step(ms / 1000),
  };
})();
window.FX = FX;
