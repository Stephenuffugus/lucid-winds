/* GLIMPSE's place: one meadow after the last light, laid behind everything the page shows. It owns the picture (one composed
 * upright, one composed sideways, never the same one stretched), the two sheets of lit grass a flash shows and takes away, the
 * gust, and the sky where the fireflies of right answers stay for a run. It knows no rule and starts nothing by itself.
 *
 * What a flash costs: the lit sheets are painted while the page waits, so the show frame only turns one on and the hide frame
 * only turns it off. Nothing here moves while a child decides (GL3).
 */
const ART = {};
const FILES = { up: 'up.webp', upBack: 'up-back.webp', wide: 'wide.webp', wideBack: 'wide-back.webp', gust: 'gust.webp', stones: 'stones.webp', longstone: 'longstone.webp', basins: 'basins.webp', tray: 'tray.webp', leaf: 'leaf.webp' };
/* the two compositions: size, the horizon's height, and where the gap in the grass stands across the page */
const PLACE = { up: { w: 1000, h: 2200, hz: 400, gap: 0.5 }, wide: { w: 2200, h: 1000, hz: 250, gap: 0.41 } };
/* the tint each kind of light throws on the grass */
const THROW = { blue: ['rgba(150,205,255,.95)', 'rgba(74,144,217,.42)', 'rgba(40,80,170,0)'], amber: ['rgba(255,232,168,.95)', 'rgba(255,190,80,.42)', 'rgba(150,84,30,0)'] };

const load = src => new Promise(resolve => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => resolve(null); i.src = src; });
/* every picture, fetched once before the first round; a picture that will not come leaves its place plain and the game goes on */
export const artReady = Promise.all(Object.entries(FILES).map(([k, f]) => load(new URL('./art/' + f + '?v=20261229a', import.meta.url).href).then(i => { ART[k] = i; })));
export const art = name => ART[name] || null;

const sheet = id => { const c = document.createElement('canvas'); c.id = id; c.className = 'sheet'; c.setAttribute('aria-hidden', 'true'); return c; };
const RATIO = () => Math.min(2, Math.max(1, window.devicePixelRatio || 1));
/* five stars stand as five does on a die */
const FIVE = [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]];

export function mountMeadow(wrap) {
  const root = document.createElement('div');
  root.id = 'place';
  root.setAttribute('aria-hidden', 'true');
  const ground = sheet('ground'), litA = sheet('lit-there'), litB = sheet('lit-home'), gust = sheet('gust'), sky = sheet('sky'), flight = sheet('flight');
  root.append(ground, litA, litB, gust, sky, flight);
  document.body.prepend(root);
  /* a sheet that shows nothing is taken off the page whole, so it costs a frame nothing */
  const show = (c, on) => { const o = on === true ? 1 : on || 0; c.style.opacity = o; c.style.display = o ? 'block' : 'none'; };
  for (const c of [litA, litB, gust, flight]) show(c, 0);
  let box = { x: 0, y: 0, w: 1, h: 1, s: 1, pic: 'up', vw: 0, vh: 0 }, stars = [], crowd = 20;

  const size = (c, k, x, y, w, h, solid) => {
    c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.width = w + 'px'; c.style.height = h + 'px';
    const g = c.getContext('2d', solid ? { alpha: false } : undefined);
    g.setTransform(k, 0, 0, k, -x * k, -y * k);
    return g;
  };

  /* where the picture lies: its horizon just over the square the lights come in, its gap behind that square */
  function fit() {
    const vw = innerWidth, vh = innerHeight, r = wrap.getBoundingClientRect(), side = vw > vh, pic = side ? 'wide' : 'up', P = PLACE[pic];
    const seen = r.width > 0, y0 = Math.max(30, seen ? r.top + r.width * (side ? 0.05 : document.body.dataset.mode === 'frame' ? -0.11 : -0.03) : vh * (side ? 0.2 : 0.2)), cx = seen ? r.left + r.width / 2 : vw / 2;
    const s = Math.max(vw / P.w, y0 / P.hz, (vh - y0) / (P.h - P.hz));
    box = { x: Math.min(0, Math.max(vw - P.w * s, cx - P.gap * P.w * s)), y: y0 - P.hz * s, w: P.w * s, h: P.h * s, s, pic, vw, vh, top: r.top };
    const k = RATIO();
    size(ground, k, 0, 0, vw, vh, true);
    /* the sky sheet is no taller than the sky */
    size(sky, k, 0, 0, vw, Math.min(vh, Math.ceil(box.y + P.hz * s) + 24));
    light(litA, []); light(litB, []);
    const g = ground.getContext('2d');
    g.fillStyle = '#171f44'; g.fillRect(0, 0, vw, vh);
    if (ART[pic]) { g.imageSmoothingQuality = 'high'; g.drawImage(ART[pic], box.x, box.y, box.w, box.h); }
    drawSky();
  }

  /* a sheet of grass, reeds and water lit by these lights: pools of their colour, cut to what the place sends back */
  function light(c, lights) {
    if (!lights.length) { size(c, 1, 0, 0, 1, 1); return; }
    /* only as much of the page as these lights reach */
    const far = l => 46 + l.r * 9, x0 = Math.max(0, Math.floor(Math.min(...lights.map(l => l.x - far(l))))), y0 = Math.max(0, Math.floor(Math.min(...lights.map(l => l.y - far(l)))));
    const x1 = Math.min(box.vw, Math.ceil(Math.max(...lights.map(l => l.x + far(l))))), y1 = Math.min(box.vh, Math.ceil(Math.max(...lights.map(l => l.y + far(l)))));
    const x = size(c, 1, x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
    x.globalCompositeOperation = 'lighter';
    const many = Math.max(0.5, Math.min(1, 3.2 / Math.sqrt(lights.length)));
    for (const l of lights) {
      const R = 46 + l.r * 9, g = x.createRadialGradient(l.x, l.y, 0, l.x, l.y, R), T = THROW[l.kind];
      g.addColorStop(0, T[0]); g.addColorStop(0.34, T[1]); g.addColorStop(1, T[2]);
      x.globalAlpha = many;
      x.fillStyle = g; x.fillRect(l.x - R, l.y - R, 2 * R, 2 * R);
    }
    x.globalAlpha = 1;
    const back = ART[box.pic + 'Back'];
    if (back) { x.globalCompositeOperation = 'destination-in'; x.drawImage(back, box.x, box.y, box.w, box.h); }
    /* the air itself holds a little of it */
    x.globalCompositeOperation = 'destination-over';
    for (const l of lights) {
      const R = 30 + l.r * 5, g = x.createRadialGradient(l.x, l.y, 0, l.x, l.y, R), T = THROW[l.kind];
      g.addColorStop(0, T[1]); g.addColorStop(1, T[2]);
      x.globalAlpha = 0.34 * many;
      x.fillStyle = g; x.fillRect(l.x - R, l.y - R, 2 * R, 2 * R);
    }
    x.globalAlpha = 1;
  }

  /* the gust, well wider than the square and with the square in its middle; the part inside the square is drawn on the meadow's own
     canvas as well, so the square is covered whole on the frame it comes */
  function readyGust(W) {
    const r = wrap.getBoundingClientRect(), size = Math.round(W * 1.72), k = Math.min(1.25, RATIO()); /* it is seen for 200 ms and on the move: fine enough, and light enough to come on its frame */
    if (gust.width !== Math.round(size * k)) {
      gust.width = gust.height = Math.round(size * k);
      const g = gust.getContext('2d');
      g.imageSmoothingQuality = 'high';
      if (ART.gust) g.drawImage(ART.gust, 0, 0, gust.width, gust.height);
    }
    gust.style.width = gust.style.height = size + 'px';
    gust.style.left = Math.round(r.left - W * 0.36) + 'px'; gust.style.top = Math.round(r.top - W * 0.36) + 'px';
  }
  /* a sheet's first painting is slow, and on the hide frame it would hold the lights up long after their time. So while the page
     waits, the gust and the lit grass stand on it for a few frames, far too faint to see: every sheet is painted before the flash
     begins. Then they are clear again, so the frame that shows the lights has nothing else to do */
  function warm() {
    const all = [gust, litA, litB];
    for (const c of all) show(c, 0.003);
    let left = 4;
    const cool = () => { if (left--) requestAnimationFrame(cool); else for (const c of all) if (c.style.opacity === '0.003') c.style.opacity = 0; };
    requestAnimationFrame(cool);
  }
  /* p from 0 to 1: the grass runs a hand's breadth and is still at 1 */
  function blow(ctx, W, p) {
    const e = 1 - Math.pow(1 - p, 3), dx = Math.round((e - 1) * W * 0.13), dy = Math.round((1 - e) * W * 0.05);
    gust.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1b4038';
    ctx.fillRect(0, 0, W, W);
    if (ART.gust) ctx.drawImage(gust, -Math.round(W * 0.36) + dx, -Math.round(W * 0.36) + dy, Math.round(W * 1.72), Math.round(W * 1.72));
  }

  /* the sky: slots for fives from the hills upward, clear of the count and the settings */
  function slot(n) {
    const side = box.vw > box.vh, top = side ? 6 : 58, foot = Math.max(top + 30, box.y + PLACE[box.pic].hz * box.s - (side && box.vh < 500 ? 8 : 26));
    /* as large as the sky allows while it still holds a run's worth of fives */
    const room = foot - top; let pitch = 38;
    while (pitch > 13 && Math.floor(room / pitch) * Math.floor(((side ? box.vw - 280 : box.vw - 52)) / (pitch * 1.18)) < crowd) pitch--;
    const x0 = side ? 150 : 26, x1 = side ? box.vw - 130 : box.vw - 26;
    const cols = Math.max(4, Math.floor((x1 - x0) / (pitch * 1.18))), rows = Math.max(1, Math.floor(room / pitch)), five = Math.floor(n / 5) % (cols * rows), row = Math.floor(five / cols), col = five % cols;
    /* the sky fills from its middle outward, so a short run is still a small bright cluster over the hills */
    const at = Math.floor(cols / 2) + (col % 2 ? -1 : 1) * Math.ceil(col / 2), cx = x0 + (Math.max(0, Math.min(cols - 1, at)) + 0.5) * (x1 - x0) / cols, cy = foot - (row + 0.5) * pitch, d = pitch * 0.25, f = FIVE[n % 5];
    return { x: cx + f[0] * d, y: cy + f[1] * d, r: Math.max(1.5, pitch * 0.08) };
  }
  const star = (x, s, p, a) => {
    const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.2), amber = s.kind === 'amber';
    g.addColorStop(0, amber ? 'rgba(255,214,120,.62)' : 'rgba(120,190,255,.62)'); g.addColorStop(1, amber ? 'rgba(255,190,80,0)' : 'rgba(74,144,217,0)');
    x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, p.r * 4.2, 0, 7); x.fill();
    x.fillStyle = amber ? '#fff0c4' : '#e2f1ff'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.globalAlpha = 1;
  };
  /* `rising`: the last `rising.from.length` stars are on their way from the grass, p from 0 to 1, a five leaving at a time */
  let leaving = null;
  function drawSky(rising) {
    const x = sky.getContext('2d'), still = rising ? stars.length - rising.from.length : stars.length;
    /* the settled stars are drawn once; the ones on their way have a sheet of their own while they fly */
    if (!rising || leaving !== rising.from) {
      x.clearRect(0, 0, box.vw, box.vh);
      for (let i = 0; i < still; i++) star(x, stars[i], slot(i), 1);
      if (rising) size(flight, 1, 0, 0, box.vw, Math.min(box.vh, Math.ceil(Math.max(...rising.from.map(a => a.y))) + 40));
    }
    leaving = rising ? rising.from : null;
    show(flight, !!rising);
    if (!rising) return;
    const f = flight.getContext('2d'), n = rising.from.length, most = Math.floor((n - 1) / 5) * 0.16 + 0.12;
    f.clearRect(0, 0, box.vw, box.vh);
    for (let j = 0; j < n; j++) {
      const to = slot(still + j), lag = Math.floor(j / 5) * 0.16 + (j % 5) * 0.03;
      const q = Math.max(0, Math.min(1, (rising.p * (1 + most) - lag))), e = q * q * (3 - 2 * q), a = rising.from[j];
      star(f, stars[still + j], { x: a.x + (to.x - a.x) * e + Math.sin(q * 5 + j) * 9 * (1 - e) * q, y: a.y + (to.y - a.y) * e, r: a.r * 0.62 * (1 - e) + to.r * e }, 1);
    }
  }

  /* every star in its place, at once */
  const settle = () => drawSky();

  return {
    settle, fit, light, blow, readyGust, warm, drawSky,
    there: on => show(litA, on), home: on => show(litB, on), wind: on => show(gust, on),
    litThere: l => light(litA, l), litHome: l => light(litB, l),
    keep: kinds => { for (const kind of kinds) stars.push({ kind }); },
    stars: () => stars.length,
    expect: n => { crowd = n; },
    clearSky: () => { stars = []; drawSky(); },
    box: () => Object.assign({}, box)
  };
}
