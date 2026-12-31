/* GAUGE's instrument case (plans/gauge/HANDOFF-GAUGE.md section 4; CATALOG-PLAN D8): one instrument a run through CORE's collectOnce,
 * twenty four at most, each in the hollow the velvet was cut for.
 *
 * A run is a session: twenty comparisons, ten values to find, or twelve pairs. The instrument is earned when the run ends, never
 * before, so a reload in the middle of a run earns nothing. Eight instruments in three metals, the instrument by its place mod
 * eight and the metal by its place mod three, so no two of the twenty four are alike. Cosmetic only: no count is shown, nothing
 * is unlocked, and nothing in the case says what a child got right or which rule a child holds (GA7).
 *
 * The velvet, the wood and the empty hollows are one picture (art/case-u.webp upright, art/case-s.webp on its side); the canvas over it
 * holds instruments and nothing else, cut from art/instruments.webp: eight across, brass, steel and copper down.
 */
import { collectOnce } from '../math/core/core.js?v=20261229a';
import { picture } from './art.js?v=20261229a';

export const CASE_SIZE = 24;
export const INSTRUMENTS = Object.freeze(['loupe', 'needle', 'tweezers', 'micrometer', 'slides', 'dividers', 'calipers', 'dial']);
const RIM = 0.42;            /* the wood round the velvet, in cells: the same number the picture was cut with (LOOK.md) */

export function mountCase({ host, copy, store, gameId, schema, onGo, sfx, still }) {
  const section = document.createElement('section');
  section.id = 'case';
  section.hidden = true;
  const frame = document.createElement('div');
  frame.className = 'case-frame';
  const canvas = document.createElement('canvas');
  canvas.id = 'case-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  frame.append(canvas);
  const go = document.createElement('button');
  go.id = 'case-go';
  go.type = 'button';
  go.className = 'lw-btn';
  go.setAttribute('aria-label', copy.again);
  go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
  const fresh = document.createElement('canvas');
  fresh.id = 'case-new';
  fresh.setAttribute('aria-hidden', 'true');
  fresh.hidden = true;
  section.append(frame, go, fresh);
  host.append(section);
  let cells = [], held = 0, coming = false, flight = null;

  function put(ctx, i, x, y, size) {
    const atlas = picture('instruments');
    if (!atlas || !atlas.naturalWidth) return;
    const s = atlas.naturalWidth / INSTRUMENTS.length;
    ctx.drawImage(atlas, (i % INSTRUMENTS.length) * s, (i % 3) * s, s, s, x, y, size, size);
  }
  function draw() {
    const side = innerWidth > innerHeight, cols = side ? 6 : 4, rows = CASE_SIZE / cols;
    const roomX = innerWidth - (side ? 300 : 24), roomY = innerHeight - (side ? 24 : 300);
    const cell = Math.floor(Math.min(150, roomX / (cols + 2 * RIM), roomY / (rows + 2 * RIM)));
    const k = Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1)));
    frame.style.width = Math.round(cell * (cols + 2 * RIM)) + 'px';
    frame.style.height = Math.round(cell * (rows + 2 * RIM)) + 'px';
    canvas.style.left = canvas.style.top = Math.round(cell * RIM) + 'px';
    canvas.style.width = cols * cell + 'px';
    canvas.style.height = rows * cell + 'px';
    canvas.width = cols * cell * k;
    canvas.height = rows * cell * k;
    canvas.dataset.cell = String(cell * k);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    cells = [];
    for (let i = 0; i < Math.min(held, CASE_SIZE); i++) {
      const col = i % cols, row = Math.floor(i / cols);
      /* the one on its way down is a faint shade in its hollow until it lies there */
      ctx.globalAlpha = coming && i === held - 1 ? 0.16 : 1;
      put(ctx, i, col * cell * k, row * cell * k, cell * k);
      cells.push({ row, col, shape: INSTRUMENTS[i % INSTRUMENTS.length], metal: i % 3 });
    }
    ctx.globalAlpha = 1;
    return cell;
  }
  /* the new instrument is held up to the light, large, then laid in the hollow cut for it */
  function lay() {
    const i = Math.min(held, CASE_SIZE) - 1;
    if (still && still()) return;
    coming = true;
    const cell = draw(), at = cells[i], b = canvas.getBoundingClientRect(), big = Math.min(innerWidth, innerHeight) * 0.74;
    fresh.width = fresh.height = Math.round(big * Math.min(2, window.devicePixelRatio || 1));
    fresh.style.width = fresh.style.height = big + 'px';
    fresh.style.left = fresh.style.top = '0';
    fresh.hidden = false;
    put(fresh.getContext('2d'), i, 0, 0, fresh.width);
    const f = frame.getBoundingClientRect(), x = f.left + f.width / 2 - big / 2, y = f.top + f.height / 2 - big / 2, s = cell / big;
    const tx = b.left + at.col * cell - (big - cell) / 2, ty = b.top + at.row * cell - (big - cell) / 2;
    flight = fresh.animate([
      { transform: 'translate(' + x + 'px,' + (y + 90) + 'px) scale(.5) rotate(-14deg)', opacity: 0, easing: 'cubic-bezier(.2,1.5,.4,1)' },
      { transform: 'translate(' + x + 'px,' + y + 'px) scale(1) rotate(0deg)', opacity: 1, offset: 0.3 },
      { transform: 'translate(' + x + 'px,' + (y - 6) + 'px) scale(1.02) rotate(2deg)', opacity: 1, offset: 0.66, easing: 'cubic-bezier(.6,0,.3,1)' },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + s * 0.94 + ')', opacity: 1, offset: 0.93 },
      { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')', opacity: 1 }
    ], { duration: 1500 });
    flight.onfinish = land;
  }
  function land() {
    if (!coming) return;
    coming = false;
    if (flight) { flight.onfinish = null; flight.cancel(); flight = null; }
    fresh.hidden = true;
    draw();
    if (sfx) sfx.play('velvet');
  }

  /* a run has ended: one more instrument, never past twenty four, then the case */
  function earn(byKey) {
    let more = false;
    const rec = store.update(gameId, schema, r => {
      const kept = Array.isArray(r.collect) ? r.collect : [];
      more = kept.length < CASE_SIZE;
      r.collect = more ? collectOnce(kept, 'instrument-' + (kept.length + 1)) : kept;
    });
    held = rec.collect.length;
    section.hidden = false;
    draw();
    if (more) lay();
    /* focus follows a keyboard; a thumb gets no ring it did not ask for */
    if (byKey) go.focus();
  }

  window.addEventListener('resize', () => { if (section.hidden) return; if (coming) land(); else draw(); });
  section.addEventListener('pointerdown', land);
  go.addEventListener('click', () => { land(); section.hidden = true; if (onGo) onGo(); });
  /* held: what the store keeps, which the drawing caps at twenty four and so cannot report past it (CREASE's plant sp3) */
  return { earn, cells: () => cells.map(c => Object.assign({}, c)), held: () => held, shown: () => !section.hidden };
}
