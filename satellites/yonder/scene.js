/* YONDER's country: a travel poster in flat inks, printed offline (tools/bake/country.py) as layers and slid past each other
 * here. One country in five lengths: a longer road is the same place seen from further back.
 *
 * Everything hangs from one line, the road's own: scene units are the prints' own px, the road stands at a fixed height
 * upright and at another sideways, and sideways has prints of its own (nothing is stretched or mirrored to fill a side).
 * Nothing in this file scores, measures or knows a target: the engine measures along #road, and this stands behind it.
 */
import { draw, figure } from './draw.js?v=20261229a';
import { FEEL } from './feel.js?v=20261229a';

const V = '?v=20261229a', MAXES = [10, 20, 100, 1000, 10000];
const UP = { road: 640, hor: 478, H: 915, W: 620, k: 1, land: 95, near: 92, front: 28, cloud: [600, 0, 90] };
const SIDE = { road: 272, hor: 172, H: 412, W: 1240, k: 0.74, land: 78, near: 62, front: 14, cloud: [1040, 30, -25] };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const upright = () => innerHeight >= innerWidth;

/* the prints of one way up, asked for together while the page loads; the other way's are asked for when a phone is turned */
const prints = {};
function printsFor(o) {
  if (prints[o]) return prints[o];
  const set = prints[o] = {};
  for (const n of ['sky', 'cloud', 'hills', 'hills-sea', 'front'].concat(MAXES.map(m => 'land' + m), MAXES.map(m => 'near' + m))) {
    const im = new Image();
    im.alt = ''; im.decoding = 'sync'; im.draggable = false;
    im.src = './art/' + n + '-' + o + '.webp' + V;
    set[n] = im;
  }
  return set;
}
/* a print that has arrived and is ready to be laid down; one that failed never holds the game up */
const inked = im => im.complete ? Promise.resolve() : new Promise(done => { im.addEventListener('load', done); im.addEventListener('error', done); });
printsFor(upright() ? 'up' : 'side');

const div = (id, cls) => { const e = document.createElement('div'); if (id) e.id = id; if (cls) e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };

export function mountWorld({ reduced }) {
  const world = div('world'), actors = div('actors'), front = div('world-front');
  const track = div('track-way'), grain = div(null, 'grain');
  document.body.prepend(world, actors);
  document.body.append(front);
  const slots = {};
  for (const n of ['sky', 'cloud', 'flock', 'hills', 'train', 'land', 'near']) { slots[n] = div(null, 'layer layer-' + n); world.append(slots[n]); }
  world.append(track, grain);
  slots.front = div(null, 'layer layer-front'); front.append(slots.front);

  /* M is the one measure every figure stands by: the road's height on the screen, its thickness, the scale of a figure */
  const M = { W: 0, H: 0, up: true, u: 1, a: 1, hog: 1, roadY: 0, band: 13, foot: 0, inset: 44 };
  let max = 10, shown = null, slide = 0, way = '';

  const put = (im, w, x, y) => { im.style.width = (w * M.u) + 'px'; im.style.left = (M.W / 2 - w * M.u / 2 + x * M.u) + 'px'; im.style.top = (M.roadY + y * M.u) + 'px'; };
  function layout() {
    M.W = innerWidth; M.H = innerHeight; M.up = M.H >= M.W;
    const G = M.up ? UP : SIDE;
    M.u = Math.max(M.H / G.H, M.W * (M.up ? 1.15 : 1.12) / G.W);
    M.a = M.up ? clamp(M.u, 0.72, 1.6) : clamp(M.u * 0.86, 0.7, 1.6);
    M.hog = M.a * (M.up ? 0.98 : 1.04);
    M.roadY = Math.round(M.H * G.road / G.H);
    M.band = Math.round(13 * M.a);
    M.foot = M.roadY + Math.round(M.band * 0.62);
    M.inset = Math.round((M.up ? 42 : 58) * M.a);
    const o = M.up ? 'up' : 'side', P = printsFor(o);
    if (way !== o) {
      way = o;
      for (const n of ['sky', 'cloud', 'hills', 'land', 'near', 'front']) slots[n].replaceChildren();
      slots.sky.append(P.sky); slots.cloud.append(P.cloud); slots.front.append(P.front);
      shown = null;
    }
    put(P.sky, G.W, 0, -120 - G.road);
    put(P.cloud, G.cloud[0], G.cloud[1], G.cloud[2] - G.road);
    for (const n of ['hills', 'hills-sea']) put(P[n], G.W - (M.up ? 30 : 60), 0, G.hor - 118 * G.k - G.road);
    for (const m of MAXES) { put(P['land' + m], G.W, 0, G.hor - G.land - G.road); put(P['near' + m], G.W + (M.up ? 40 : 60), 0, -G.near); }
    put(P.front, G.W + (M.up ? 90 : 130), 0, G.front);
    track.style.top = M.roadY + 'px'; track.style.height = M.band + 'px';
    const s = document.documentElement.style;
    s.setProperty('--roady', M.roadY + 'px'); s.setProperty('--a', String(M.a)); s.setProperty('--band', M.band + 'px'); s.setProperty('--inset', M.inset + 'px');
    s.setProperty('--hedge', Math.round(M.roadY + (M.up ? 152 : 96) * M.u) + 'px');
    slots.flock.style.top = (M.roadY - (M.up ? 300 : 170) * M.u) + 'px';
    slots.train.style.top = (M.roadY - (M.up ? 176 : 112) * M.u) + 'px';
    show(max, true);
    shift(slide, true);
  }

  /* the country of one road length; a new length is the same country drawn back from, over about a second */
  function show(m, instant) {
    /* a country still on its way is waited for, with the last one left standing: never a bare sky */
    const next = prints[way]['land' + m], near = prints[way]['near' + m];
    if (shown && shown !== way + m && !(next.complete && near.complete)) {
      max = m;
      Promise.all([inked(next), inked(near)]).then(() => { if (max === m) show(m, instant); });
      return;
    }
    const P = prints[way], key = way + m;
    if (shown === key) return;
    const zoom = !instant && shown && !reduced();
    max = m; shown = key;
    for (const [slot, im] of [[slots.land, P['land' + m]], [slots.near, P['near' + m]], [slots.hills, P[m === 10000 ? 'hills-sea' : 'hills']]]) {
      const old = [...slot.children].filter(c => c !== im);
      if (slot.lastChild !== im) slot.append(im);
      im.style.transformOrigin = '50% 100%';
      const gone = () => { if (shown === key) old.forEach(c => c.remove()); };
      if (!zoom || !im.animate) { gone(); continue; }
      const t = { duration: FEEL.zoom, easing: 'cubic-bezier(.3,.7,.2,1)' };
      im.animate([{ opacity: 0, transform: 'scale(1.22)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.35 }, { opacity: 1, transform: 'none' }], t);
      old.forEach(c => { c.style.transformOrigin = '50% 100%'; c.animate([{ transform: 'none' }, { transform: 'scale(.9)' }], t); });
      setTimeout(gone, FEEL.zoom);
    }
  }
  /* each round looks at a new stretch of it: s from -1 to 1, the near ground moving most */
  function shift(s, instant) {
    slide = s;
    const G = M.up ? UP : SIDE, slack = Math.max(0, (G.W * M.u - M.W) / 2 - 2);
    const part = { cloud: 0.24, hills: 0.36, land: 0.68, near: 1, front: 1 };
    for (const n in part) {
      slots[n].style.transition = instant || reduced() ? 'none' : 'transform ' + FEEL.slide + 'ms cubic-bezier(.3,.6,.2,1)';
      slots[n].style.transform = 'translate3d(' + (-s * slack * part[n]).toFixed(1) + 'px,0,0)';
    }
  }

  /* a figure standing in the country: at(x) puts its foot on the road (or dy above it), pose() draws another of its cels */
  function actor(name, scale, opts, cls) {
    const c = figure(name, scale, opts, cls);
    const me = { el: c, x: 0, name, face: 'R',
      at(x, dy) { me.x = x; c.style.left = x + 'px'; c.style.top = (M.foot + (dy || 0)) + 'px'; return me; },
      pose(n, o, s) { me.name = n; draw(c, n, s || scale, Object.assign({}, opts, o)); return me; },
      show(on) { c.hidden = !on; return me; }, gone() { c.remove(); } };
    actors.append(c);
    return me;
  }

  /* what moves for a moment and goes: dust, a letter in the air. One clock, running only while something is on it */
  const going = new Set();
  let raf = 0;
  const turn = now => {
    for (const g of [...going]) { if (g.t0 === null) g.t0 = now; const p = (now - g.t0) / g.ms; if (p >= 1) { going.delete(g); g.end(); } else if (p >= 0) g.to(p); }
    raf = going.size ? requestAnimationFrame(turn) : 0;
  };
  const run = (ms, to, end) => { going.add({ t0: null, ms, to, end: end || (() => {}) }); if (!raf) raf = requestAnimationFrame(turn); };
  function puff(x, dir, big) {
    if (reduced()) return;
    const s = M.a * (big || 0.8), p = actor('puff0', s, { shadow: false }, 'puff').at(x, 1);
    let was = 0;
    run(380, q => { const f = Math.min(2, Math.floor(q * 3)); if (f !== was) { was = f; p.pose('puff' + f, {}, s); } p.at(x + dir * 16 * M.a * q, 1 - 7 * M.a * q); }, () => p.gone());
  }

  /* three close ones running and the country wakes: birds go over and the train crosses under the hills. No word, no count */
  let awake = false;
  function wake(on) {
    if (on === awake) return;
    awake = on;
    document.body.classList.toggle('awake', on);
    if (!on || reduced()) return;
    pass();
  }
  function pass() {
    if (!awake || document.hidden) return;
    const s = M.up ? 0.9 : 0.8, train = figure('train', M.a * 0.9, { shadow: false });
    slots.train.append(train);
    run(9000, q => { train.style.transform = 'translate3d(' + (M.W + 60 - (M.W + 260 * M.a) * q).toFixed(1) + 'px,0,0)'; }, () => train.remove());
    const flock = [[0, 0], [26, 11], [-22, 15], [52, 25], [8, 30]].map(([x, y], i) => ({ x, y, i, c: figure('bird0', s * M.a, { shadow: false }), f: 0 }));
    flock.forEach(b => slots.flock.append(b.c));
    run(6400, q => flock.forEach(b => {
      const f = Math.floor(q * 6400 / FEEL.flutter + b.i) % 4, name = 'bird' + (f === 3 ? 1 : f);
      if (b.f !== f) { b.f = f; draw(b.c, name, s * M.a, { shadow: false }); }
      b.c.style.transform = 'translate3d(' + (-60 + (M.W + 160) * q + b.x * M.a).toFixed(1) + 'px,' + ((b.y - Math.sin(q * 3.1) * 40) * M.a).toFixed(1) + 'px,0)';
    }), () => { flock.forEach(b => b.c.remove()); if (awake) setTimeout(pass, 7000); });
  }

  layout();
  const first = prints[way], drawn = Promise.all(['sky', 'cloud', 'hills', 'front', 'land' + max, 'near' + max].map(n => inked(first[n])));
  return { M, drawn, layout, show, shift, actor, actors, run, puff, wake, isAwake: () => awake, way: () => way };
}
