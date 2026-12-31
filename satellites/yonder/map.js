/* YONDER's map (plans/yonder/HANDOFF-YONDER.md 3.10; CATALOG-PLAN D8): the country folded as a real map, printed in five
 * strips, one for each length of road, and uncovered one piece a run through CORE's collectOnce, thirty at most.
 *
 * A run is a FLAG run of `count` rounds or a race to square 10. The piece is earned when the run ends, never before, so a
 * reload in the middle of a run earns nothing. The first piece sits at the east end of the top row and every later one
 * goes west of it, the next row starting again in the east. On it stands every place the postman has been, each with its
 * own small printed sign, on the strip of its own road at its own number. When a road's tier is finished (the engine's own
 * word for it, `mastered`) a small poster of that country is printed and kept. Cosmetic only: nothing is unlocked.
 */
import { collectOnce } from '../math/core/core.js?v=20261229a';

export const MAP_PIECES = 30;
const COLS = 6, ROWS = 5, ROADS = [10, 20, 100, 1000, 10000];
/* where each strip's own road stands in its print, and the part of its width the road runs across */
const LINE = 0.735, THICK = 0.063, FROM = 0.08, TO = 0.92;
const load = n => { const im = new Image(); im.src = './art/' + n + '.webp?v=20261229a'; return im; };
const country = load('map'), prints = load('posters');
const INK = '#1f3d36', CREAM = '#fbf3e0', FACE = '"Yonder Poster"';

export function mountMap({ host, copy, store, gameId, schema, reduced, onGo }) {
  const make = (tag, id, cls) => { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; return e; };
  const section = make('section', 'map');
  section.hidden = true;
  const frame = make('div', null, 'map-frame'), canvas = make('canvas', 'map-canvas'), signs = make('canvas', 'map-signs');
  canvas.setAttribute('aria-hidden', 'true'); signs.setAttribute('aria-hidden', 'true');
  /* the whole country is on the paper from the first, printed faint, stronger where he has been; a piece earned is that piece in its colours */
  const paper = make('canvas', null, 'map-paper');
  frame.append(paper, canvas, make('div', null, 'map-folds'), signs); /* the signs stand on the paper, above its folds */
  const line = make('p', 'map-line'), shelf = make('div', 'posters');
  const go = make('button', 'map-go', 'tick');
  go.type = 'button';
  go.setAttribute('aria-label', copy.again);
  go.innerHTML = '<svg viewBox="0 0 40 28" aria-hidden="true"><path d="M0 10h22V0l18 14-18 14V18H0z"/></svg>';
  section.append(frame, line, shelf, go);
  host.append(section);
  let cells = [], last = null;

  const size = (c, w, h) => { const k = Math.min(2.6, Math.max(1, devicePixelRatio || 1)); c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.width = w + 'px'; c.style.height = h + 'px'; const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); return x; };

  /* one tiny sign: a post, a board and the number on it, standing on its road with the sun behind it */
  function sign(x, n, px, py, s, fresh, tier) {
    const t = String(n), f = Math.max(9, 11 * s);
    x.font = f + 'px ' + FACE;
    const w = x.measureText(t).width + 6 * s, h = f * 1.12, top = py - 9 * s - h - tier * (h + 2 * s);
    x.fillStyle = 'rgba(31,61,54,.35)';
    x.beginPath(); x.moveTo(px, py); x.lineTo(px - 14 * s, py + 3 * s); x.lineTo(px - 12 * s, py + 3 * s); x.lineTo(px + 2, py); x.fill();
    x.fillStyle = INK; x.fillRect(px - s * 0.8, top, 1.6 * s, py - top);
    x.fillStyle = fresh ? '#db4a2f' : CREAM; x.fillRect(px - w / 2, top, w, h);
    x.fillStyle = fresh ? CREAM : INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, px, top + h * 0.54);
    return [px - w / 2, px + w / 2];
  }

  function draw(rec, fresh) {
    const count = rec.collect.length, up = innerHeight >= innerWidth, posters = Array.isArray(rec.posters) ? rec.posters : [];
    const roomW = up ? innerWidth - 40 : innerWidth - 300, tall = innerHeight >= 760, pw = up ? (tall ? 84 : 52) : innerHeight >= 400 ? 56 : 44, roomH = innerHeight - (up ? 392 + (posters.length ? pw * 1.43 + 12 : 0) : 48);
    const cw = Math.max(36, Math.min(Math.floor(roomW / COLS), 170)), cell = Math.max(36, Math.min(Math.floor(roomH / ROWS), Math.floor(cw * 1.5), 150)), W = cw * COLS, H = cell * ROWS;
    const x = size(canvas, W, H), q = size(signs, W, H), k = canvas.width / W;
    canvas.dataset.cell = String(cell * k); canvas.dataset.cellw = String(cw * k); canvas.dataset.cols = String(COLS); canvas.dataset.rows = String(ROWS);
    x.clearRect(0, 0, W, H);
    cells = [];
    /* each strip keeps its own proportions: a tall cell shows less of its width, never a squeezed hill */
    const sh = country.naturalHeight / ROWS, sw = Math.min(country.naturalWidth, W * sh / cell), hh = Math.min(sh, sw * cell / W), sx = (country.naturalWidth - sw) / 2;
    const piece = (g, col, row) => { if (sh) g.drawImage(country, sx + col * sw / COLS, row * sh + (sh - hh), sw / COLS, hh, col * cw, row * cell, cw, cell); };
    const g = size(paper, W, H);
    const been = rec.places || {};
    for (let i = 0; i < MAP_PIECES; i++) {
      const row = Math.floor(i / COLS), on = Array.isArray(been[ROADS[row]]) && been[ROADS[row]].length;
      g.globalAlpha = on ? 0.62 : 0.3;
      piece(g, i % COLS, row);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < Math.min(count, MAP_PIECES); i++) {
      const col = COLS - 1 - (i % COLS), row = Math.floor(i / COLS);
      piece(x, col, row);
      cells.push({ row, col });
    }
    /* the five roads run right across the paper, uncovered or not, so the map says how much country there is */
    const s = Math.max(0.95, Math.min(1.7, Math.min(cw * 1.2, cell) / 52)), places = rec.places || {};
    ROADS.forEach((m, row) => {
      const y = row * cell + cell * (hh ? (LINE * sh - (sh - hh)) / hh : LINE), t = hh ? cell * THICK * sh / hh : 4, a = W * FROM, b = W * TO;
      q.fillStyle = CREAM; q.fillRect(a, y, b - a, t);
      q.fillStyle = INK; q.fillRect(a - 1.5 * s, y - 3 * s, 3 * s, t + 5 * s); q.fillRect(b - 1.5 * s, y - 3 * s, 3 * s, t + 5 * s);
      q.font = Math.max(9, 10 * s) + 'px ' + FACE; q.textBaseline = 'middle'; q.textAlign = 'left';
      q.fillText('0', a + 3 * s, y + t + 6 * s); q.textAlign = 'right'; q.fillText(String(m), b - 3 * s, y + t + 6 * s);
      const news = new Set((fresh || []).filter(p => p.max === m).map(p => p.target)), all = (Array.isArray(places[m]) ? places[m] : []).filter(n => Number.isFinite(n) && n >= 0 && n <= m);
      /* the newest boards come first, a crowded one standing on a taller post; one with no room left keeps only its post */
      const taken = [[], [], []], full = [];
      for (const n of all.slice().reverse().sort((p, r) => news.has(r) - news.has(p))) {
        const px = a + (b - a) * n / m, w = (String(n).length * 6.6 + 8) * s / 2 + 1;
        const tier = taken.findIndex(t => !t.some(([l, r]) => px - w < r && px + w > l));
        if (tier < 0) { q.fillStyle = INK; q.fillRect(px - 0.8 * s, y - 7 * s, 1.6 * s, 8 * s); continue; }
        taken[tier].push([px - w, px + w]); full.push([n, tier]);
      }
      full.sort((p, r) => r[1] - p[1]).forEach(([n, tier]) => sign(q, n, a + (b - a) * n / m, y + 2 * s, s, news.has(n), tier));
    });
    shelf.replaceChildren();
    posters.forEach(m => shelf.append(poster(m, posters.length > 3 && up ? Math.min(pw, 62) : posters.length > 3 ? 40 : pw, m === last)));
  }

  /* the poster of one country: its own print under two numbers in capitals */
  function poster(m, w, isNew) {
    const c = make('canvas', null, isNew ? 'new' : ''), h = w * 1.43, x = size(c, w, h), i = ROADS.indexOf(m);
    if (prints.naturalWidth) x.drawImage(prints, i * prints.naturalWidth / 5, 0, prints.naturalWidth / 5, prints.naturalHeight, 0, 0, w, h);
    x.strokeStyle = CREAM; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, h - 3);
    x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'top';
    /* the title is as tall as the paper's width lets it be */
    const title = '0' + copy.posterOf + m;
    x.font = '100px ' + FACE;
    x.font = Math.floor(Math.min(w * 0.3, 100 * w * 0.8 / x.measureText(title).width)) + 'px ' + FACE;
    x.fillText(title, w / 2, h * 0.08);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', '0' + copy.posterOf + m);
    return c;
  }

  /* one line naming what the child did: counted, never judged */
  function said(done) {
    if (!done || !done.length) return copy.racedLine;
    const on = [...new Set(done.map(p => p.max))];
    return on.length === 1 ? done.length + (done.length === 1 ? copy.postedOne : copy.postedMany) + on[0] : done.length + copy.postedAll + on.length + copy.roadsWord;
  }

  /* a run has ended: one more piece, never past thirty, then the map */
  function earn(byKey, done) {
    last = null;
    const rec = store.update(gameId, schema, r => {
      const have = Array.isArray(r.collect) ? r.collect : [];
      r.collect = have.length < MAP_PIECES ? collectOnce(have, 'piece-' + (have.length + 1)) : have;
      const roads = r.adapt && r.adapt.session && r.adapt.session.roads || {};
      /* a save from before the map had signs keeps the last twenty places of each road in its record: they stand here too */
      const places = r.places && typeof r.places === 'object' && !Array.isArray(r.places) ? r.places : {};
      for (const m of ROADS) {
        const old = roads[m] && Array.isArray(roads[m].estimates) ? roads[m].estimates.map(e => e.target).filter(Number.isFinite) : [];
        const now = Array.isArray(places[m]) ? places[m] : [];
        const all = [...new Set(old.filter(n => !now.includes(n)).concat(now))];
        if (all.length) places[m] = all.slice(-60);
      }
      r.places = places;
      const shelfOf = Array.isArray(r.posters) ? r.posters.filter(m => ROADS.includes(m)) : [];
      for (const m of ROADS) if (roads[m] && roads[m].mastered && !shelfOf.includes(m)) { shelfOf.push(m); last = m; }
      r.posters = shelfOf;
    });
    line.textContent = said(done);
    section.hidden = false;
    draw(rec, done);
    /* focus follows a keyboard; a thumb gets no ring it did not ask for */
    if (byKey) go.focus();
  }

  window.addEventListener('resize', () => { if (!section.hidden) { const keep = last; last = null; draw(store.load(gameId, schema), null); last = keep; } });
  go.addEventListener('click', () => { section.hidden = true; if (onGo) onGo(); });
  return { earn, cells: () => cells.map(c => Object.assign({}, c)), shown: () => !section.hidden };
}
