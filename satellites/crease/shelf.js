/* CREASE's sky (plans/crease/HANDOFF-CREASE.md 3.9; CATALOG-PLAN D8): one kite a run through CORE's collectOnce, twenty four
 * at most. The run's own kite is let go in front with its tail of bows; every kite an old save has earned flies behind it.
 *
 * A run is `count` rounds. The kite is earned when the run ends, never before, so a reload in the middle of a run earns
 * nothing. Eight shapes in three papers, shape by the kite's place mod eight and paper by its place mod three, so no two of
 * the twenty four are alike. Cosmetic only: no count is shown and nothing is unlocked.
 */
import { collectOnce } from '../math/core/core.js?v=20261229a';
import { KITES, pixels } from './art.js?v=20261229a';
import { drawKite, drawCord, drawBows, drawTassel, cord, wind, easeOut } from './air.js?v=20261229a';
import { spriteCanvas } from './draw.js?v=20261229a';

export const SHELF_SIZE = 24;
const COLS = 6, RISE = 1900;
/* which kite a place in the sky holds */
export const kiteAt = i => ({ shape: i % KITES.length, paper: i % 3 });
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const spot = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function mountShelf({ host, copy, store, gameId, schema, still, onGo, onLift }) {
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
  go.className = 'lw-btn';
  go.setAttribute('aria-label', copy.again);
  section.append(frame, go);
  host.append(section);
  const ctx = canvas.getContext('2d');
  let cells = [], held = 0, hero = null, bows = [], at = 0, m = null, painted = false;

  /* where everything flies: the new kite in front; the others in places worked out once, in the order they are earned, so a
     kite never moves when the next one comes; nearer ones are higher and larger */
  function place() {
    const vv = window.visualViewport, vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight, d = pixels(), side = vw > vh * 1.05;
    canvas.width = Math.round(vw * d); canvas.height = Math.round(vh * d); canvas.style.width = vw + 'px'; canvas.style.height = vh + 'px';
    const size = side ? Math.min(vh * 0.5, vw * 0.26) : Math.min(vw * 0.56, vh * 0.3);
    const kx = side ? vw * 0.77 : vw * 0.55, ky = side ? 26 + size * 0.5 : 64 + size * 0.62;
    const tail = side ? f => [f, [f[0] - size * 0.1, f[1] + size * 0.7], [vw * 0.44, vh * 0.24], [vw * 0.14, vh * 0.5]]
      : f => [f, [f[0] - size * 0.08, f[1] + size * 0.75], [vw * 0.98, vh * 0.58], [vw * 0.2, vh * 0.7]];
    const base = Math.max(40, Math.min(vw, vh) * (side ? 0.14 : 0.17)), low = vh * (side ? 0.7 : 0.72), foot = [kx, ky + size * 0.4], line = cord(tail(foot), 0, 0).pts, bow = size * (side ? 0.21 : 0.17), places = [];
    for (let i = 0; i < SHELF_SIZE; i++) {
      let best = null;
      for (let j = 0; j < 260; j++) {
        const x = mix(base * 0.55, vw - base * 0.55, spot(i * 97 + j * 3.1)), y = mix(66 + base * 0.4, low, spot(i * 53 + j * 7.7 + 9)), depth = (y - 66) / (low - 66), sz = Math.max(36, base * mix(1.06, 0.68, depth));
        /* `far`: clear of the big kite, its long tail and the bows hanging under it, the words at the top and the cog */
        let far = Math.hypot(x - kx, y - ky) - size * 0.5 - sz * 0.5, near = 1e9;
        for (let l = 0; l < line.length; l += 2) { const q = line[l], dx = x - q[0], dy = y - q[1]; far = Math.min(far, Math.hypot(dx, dy) - sz * 0.5 - bow * 0.45, Math.hypot(dx, dy - bow * 1.3) - sz * 0.5 - bow * 0.15); }
        if (y - sz * 0.55 < 94 && Math.abs(x - vw / 2) < 120 + sz * 0.5) far -= 90;
        if (y - sz * 0.55 < 66 && x > vw - 68 - sz * 0.5) far -= 90;
        /* `near`: clear of one another, which counts for most */
        for (const p of places) near = Math.min(near, Math.hypot(x - p.x, y - p.y) - (sz + p.size) * 0.5);
        const room = Math.min(far < 0 ? far * 0.6 : far, near < 0 ? near * 2.2 : near * 0.8);
        if (!best || room > best.room) best = { x, y, size: sz, room };
      }
      places.push(best);
    }
    m = { vw, vh, d, size, kx, ky, tail, places, side, bow };
    canvas.dataset.cell = String(Math.min(...places.map(p => p.size)) * d);
    painted = false;
  }

  function draw(ms) {
    if (section.hidden || !m) return;
    const calm = still(); if (calm && painted) return; painted = true;
    const t = calm ? 0 : ms / 1000, w = wind(t), p = calm ? 1 : clamp((ms - at) / RISE, 0, 1), up = easeOut(p);
    ctx.setTransform(m.d, 0, 0, m.d, 0, 0); ctx.clearRect(0, 0, m.vw, m.vh);
    for (let i = held - 1; i >= 0; i--) {
      if (i === hero.place) continue;
      const q = m.places[i], k = kiteAt(i), ft = t * 0.8 + i * 1.9, x = q.x + 3 * wind(ft), y = q.y + 3 * Math.sin(ft * 1.1), z = q.size, turn = 0.16 + 0.08 * wind(ft + 1), foot = [x - Math.sin(turn) * z * 0.4, y + Math.cos(turn) * z * 0.4];
      const c = cord([foot, [foot[0] - z * 0.05, foot[1] + z * 0.3], [foot[0] - z * 0.55, foot[1] + z * 0.2], [foot[0] - z * 0.7, foot[1] + z * 0.52]], t, z * 0.05, i);
      drawCord(ctx, c, 1, 1); drawBows(ctx, c, [{ u: 0.4, hue: (i + 1) % 3 }, { u: 0.75, hue: (i + 2) % 3 }], z * 0.2, t); drawKite(ctx, k.shape, k.paper, x, y, z, turn);
    }
    /* the new one lifts from the sill with every bow of the run on its tail */
    const sx = m.side ? m.vw * 0.9 : m.vw * 0.72, sy = m.vh + m.size * 0.3, x = mix(sx, m.kx, up) + 5 * w + 34 * Math.sin(p * Math.PI) * (m.side ? 1 : 0.6), y = mix(sy, m.ky, up) + 5 * Math.sin(t * 1.2), turn = 0.12 + 0.05 * w - 0.35 * Math.sin(p * Math.PI) * (1 - p);
    const foot = [x - Math.sin(turn) * m.size * 0.4, y + Math.cos(turn) * m.size * 0.4], P = m.tail(foot), trail = [foot, [foot[0], foot[1] + m.size * 0.3], [foot[0] - 8, foot[1] + m.size * 0.7], [foot[0] - 14, foot[1] + m.size * 1.1]], open = clamp((p - 0.1) / 0.8, 0, 1);
    const c = cord(P.map((q, i) => [mix(trail[i][0], q[0], easeOut(open)), mix(trail[i][1], q[1], easeOut(open))]), t, m.size * 0.07);
    drawCord(ctx, c, 1, 2.2); drawTassel(ctx, c, m.bow * 0.7);
    drawBows(ctx, c, bows, m.bow, t);
    drawKite(ctx, hero.shape, hero.paper, x, y, m.size, turn);
  }

  /* a run has ended: one more kite, never past twenty four, then the sky */
  function earn(byKey, run) {
    const rec = store.update(gameId, schema, r => {
      const shelf = Array.isArray(r.collect) ? r.collect : [];
      r.collect = shelf.length < SHELF_SIZE ? collectOnce(shelf, 'specimen-' + (shelf.length + 1)) : shelf;
    });
    held = Math.min(SHELF_SIZE, rec.collect.length);
    cells = [];
    for (let i = 0; i < held; i++) cells.push({ row: Math.floor(i / COLS), col: i % COLS, shape: KITES[kiteAt(i).shape], paper: kiteAt(i).paper });
    hero = Object.assign({ place: rec.collect.length > SHELF_SIZE ? -1 : run.place }, kiteAt(run.place));
    bows = run.bows; at = performance.now();
    if (!go.firstChild) go.append(spriteCanvas('play', 1));
    section.hidden = false;
    document.body.classList.add('aloft');
    place(); draw(at);
    if (onLift) onLift();
    /* focus follows a keyboard; a thumb gets no ring it did not ask for */
    if (byKey) go.focus();
    return held;
  }

  go.addEventListener('click', () => { section.hidden = true; document.body.classList.remove('aloft'); if (onGo) onGo(); });
  return { earn, draw, place: () => { if (!section.hidden) place(); }, cells: () => cells.map(c => Object.assign({}, c)), held: () => held, shown: () => !section.hidden };
}
