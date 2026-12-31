/* BRIM's bottles (plans/brim/HANDOFF-BRIM.md 3.9; CATALOG-PLAN D8; CREASE's shelf.js): one bottle a run through CORE's
 * collectOnce, twenty four at most, standing on the kiosk's glass shelves with the sun through them on to the wall.
 *
 * A run is `count` rounds. The bottle is earned when the run ends, never before, so a reload in the middle of a run earns
 * nothing. Bottle n is always the same bottle: its picture is cell n of art/bottles, and shape and glass name it, eight
 * shapes in three glasses, so no two of the twenty four are alike and a save from the old shelf fills this one the same.
 * Cosmetic only: no count is shown and nothing is unlocked.
 */
import { collectOnce } from '../math/core/core.js?v=20261229a';
import { BOTTLES } from './sprites.js?v=20261229a';
import { place, pic } from './stage.js?v=20261229a';

export const SHELF_SIZE = 24;
/* where the shelves stand in the wall's own picture, in its units: the glass each row stands on, the first place and the last */
const WALL = { up: { pic: 'wall-up', cols: 6, rows: [258, 372, 486, 600], x0: 24, x1: 388, foot: 602 }, side: { pic: 'wall-side', cols: 12, rows: [196, 340], x0: 28, x1: 692, foot: 0 } };
/* the sheet: six by four, each place 110 by 190 of its units, the bottle's foot 175 down */
const CW = 110, CH = 190, FOOT = 175, SCALE = 0.6, TALL = 112;
const LIGHT = ['60,200,205', '225,140,215', '255,120,95', '255,200,80'];

/* the bottles' coloured light, once: every shape small, so it draws soft, and filled with its own glass's colour */
let casts = null;
function castOf(sheet) {
  if (casts) return casts;
  const k = 0.16; casts = document.createElement('canvas'); casts.width = Math.round(CW * 6 * k); casts.height = Math.round(CH * 4 * k);
  const c = casts.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(sheet, 0, 0, casts.width, casts.height);
  c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 24; i++) { const x = i % 6, y = Math.floor(i / 6); c.fillStyle = 'rgba(' + LIGHT[(x + y) % 4] + ',0.8)'; c.fillRect(x * CW * k, y * CH * k, CW * k, CH * k); }
  /* at half its brightness, because hard light doubles it again: the wall keeps its grain under the colour */
  c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(0, 0, casts.width, casts.height);
  return casts;
}

export function mountShelf({ host, copy, store, gameId, schema, onGo, onOpen, reduced }) {
  const section = document.createElement('section');
  section.id = 'shelf';
  section.hidden = true;
  const wall = document.createElement('canvas');
  wall.id = 'shelf-wall';
  wall.setAttribute('aria-hidden', 'true');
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
  go.innerHTML = '<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M10 5.5v19l16-9.5z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>';
  section.append(wall, frame, go);
  host.append(section);
  let cells = [], held = 0, count = 0, born = 0;

  function draw(now) {
    const w = innerWidth, h = innerHeight, L = place(w, h), way = L.g.up ? WALL.up : WALL.side, u = L.u, dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const left = L.X(way.x0), top = L.Y(way.rows[0] - TALL), wide = (way.x1 - way.x0) * u, high = (way.rows[way.rows.length - 1] + 6 - way.rows[0] + TALL) * u, pitch = (way.x1 - way.x0) / way.cols;
    /* the wall and the coloured light on it */
    wall.width = Math.round(w * dpr); wall.height = Math.round(h * dpr);
    const g = wall.getContext('2d'), im = pic[way.pic];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingQuality = 'high';
    if (im && im.width) {
      const x = L.X(L.g.px), y = L.Y(L.g.py), pw = L.g.pw * u, ph = L.g.ph * u;
      if (y + ph < h) g.drawImage(im, 0, im.height - 3, im.width, 3, x, y + ph - 1, pw, h - y - ph + 2);
      if (y > 0) g.drawImage(im, 0, 0, im.width, 2, x, 0, pw, y + 1);
      g.drawImage(im, x, y, pw, ph);
    }
    Object.assign(frame.style, { left: left + 'px', top: top + 'px', width: wide + 'px', height: high + 'px' });
    canvas.width = Math.round(wide * dpr); canvas.height = Math.round(high * dpr);
    canvas.dataset.cell = String(pitch * u * dpr);
    const c = canvas.getContext('2d'), sheet = pic.bottles, q = sheet && sheet.width ? sheet.width / (CW * 6) : 0;
    c.setTransform(dpr * u, 0, 0, dpr * u, 0, 0);
    c.imageSmoothingQuality = 'high';
    cells = [];
    for (let i = 0; i < count; i++) {
      /* the shelves fill from the left of the top one, as the old shelf did; sideways two old rows stand on one glass */
      const col = i % way.cols, row = Math.floor(i / way.cols), sx = i % 6, sy = Math.floor(i / 6);
      const age = i === count - 1 && born ? Math.min(1, (now - born) / 620) : 1, fall = age >= 1 ? 0 : age < 0.45 ? -46 * (1 - Math.pow(age / 0.45, 2)) : -7 * Math.sin((age - 0.45) / 0.55 * Math.PI) * (1 - age);
      const cx = (col + 0.5) * pitch, foot = way.rows[row] - way.rows[0] + TALL;
      if (q) {
        const x = L.X(way.x0 + cx), y = L.Y(way.rows[row]), a = age >= 1 ? 1 : Math.max(0, (age - 0.4) / 0.6), rgb = LIGHT[(sx + sy) % 4];
        /* the sun comes over the left shoulder: the bottle's own shape falls on the wall in its colour, with a bright heart */
        const cast = castOf(sheet), k = cast.width / (CW * 6), bx = x - CW * SCALE * u / 2 + 17 * u, by = y - FOOT * SCALE * u + 19 * u;
        g.save();
        g.globalCompositeOperation = 'hard-light'; g.globalAlpha = 0.74 * a;
        g.drawImage(cast, sx * CW * k, sy * CH * k, CW * k, CH * k, bx, by, CW * SCALE * u, CH * SCALE * u);
        g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.62 * a;
        const hx = x + 21 * u, hy = y - 8 * u, m = g.createRadialGradient(0, 0, 0, 0, 0, 19 * u);
        m.addColorStop(0, 'rgba(255,248,214,0.95)'); m.addColorStop(0.35, 'rgba(' + rgb + ',0.6)'); m.addColorStop(1, 'rgba(' + rgb + ',0)');
        g.translate(hx, hy); g.scale(0.62, 1); g.fillStyle = m; g.fillRect(-20 * u, -20 * u, 40 * u, 40 * u);
        g.restore();
        c.drawImage(sheet, sx * CW * q, sy * CH * q, CW * q, CH * q, cx - CW * SCALE / 2, foot - FOOT * SCALE + fall, CW * SCALE, CH * SCALE);
      }
      cells.push({ row: sy, col: sx, shape: BOTTLES[i % BOTTLES.length], glass: i % 3 });
    }
    /* each shelf's bright front edge stands before the light it lets fall behind it */
    if (im && im.width) for (const r of way.rows) { const k = im.height / L.g.ph, a = way.x0, b = way.x1; g.drawImage(im, (a - L.g.px) * k, (r - L.g.py + 5) * k, (b - a) * k, 7.4 * k, L.X(a), L.Y(r + 5), (b - a) * u, 7.4 * u); }
    const pad = L.g.up ? { paddingTop: Math.round(L.Y(way.foot)) + 'px', paddingLeft: '16px' } : { paddingTop: '64px', paddingLeft: Math.round(L.X(way.x1) + 8) + 'px' };
    Object.assign(section.style, pad);
  }
  function settle(now) {
    draw(now);
    if (section.hidden || now - born > 640) { born = 0; return; }
    requestAnimationFrame(settle);
  }

  /* a run has ended: one more bottle, never past twenty four, then the shelf */
  function earn(byKey) {
    let grew = false;
    const rec = store.update(gameId, schema, r => {
      const shelf = Array.isArray(r.collect) ? r.collect : [];
      grew = shelf.length < SHELF_SIZE;
      r.collect = grew ? collectOnce(shelf, 'bottle-' + (shelf.length + 1)) : shelf;
    });
    held = rec.collect.length;
    count = Math.min(held, SHELF_SIZE);
    born = grew && !reduced() ? performance.now() + 60 : 0;
    section.hidden = false;
    draw(performance.now());
    if (born) requestAnimationFrame(settle);
    if (onOpen) onOpen(true);
    /* focus follows a keyboard; a thumb gets no ring it did not ask for */
    if (byKey) go.focus();
  }

  go.addEventListener('click', () => { section.hidden = true; if (onOpen) onOpen(false); if (onGo) onGo(); });
  /* held: what the store keeps, which the drawing caps at twenty four and so cannot report past it (CREASE's plant sp3) */
  return { earn, layout: () => { if (!section.hidden) draw(performance.now()); }, cells: () => cells.map(c => Object.assign({}, c)), held: () => held, shown: () => !section.hidden };
}
