/* HUSH's wood of those who stayed (plans/hush/HANDOFF-HUSH.md 3.10; CATALOG-PLAN D8; docs/DECISIONS.md, the lit wood): one
 * creature earned per settle through CORE's collectOnce, twenty four places at most. It is the same birch wood at sunrise, and it
 * warms a little with each one that stays. The places are set by hand in three groups (by the frozen pool, in the open, along the
 * far trunks), the near ones large; whoever lies down lifts its head now and then, and all of them breathe. With less motion the
 * wood holds still.
 *
 * The creature is earned when a settle ends, never before, so a reload in the middle of an approach earns nothing. The species go
 * deer, hare, fox in turn and a place is always the same creature's. Cosmetic only: no count is shown and nothing is unlocked.
 */
import { collectOnce } from '../math/core/core.js?v=20261229a';
import { SPECIES } from './art.js?v=20261229a';
import { createGlade } from './render.js?v=20261229a';

export const CLEARING_SIZE = 24;
const IDLE_MS = 1400;

/* across (from the left edge to the right, minus one to one), metres away, what it does. Deer, hare, fox in turn */
const PLACES = [
  [-0.22, 3.0, 'lie'], [0.62, 2.35, 'up'], [0.52, 3.9, 'lie'],
  [0.10, 5.4, 'graze'], [-0.70, 2.5, 'lie'], [-0.62, 4.2, 'lie'],
  [0.66, 6.2, 'lie'], [0.20, 2.5, 'graze'], [0.04, 6.9, 'graze'],
  [-0.66, 6.0, 'graze'], [0.84, 3.2, 'graze'], [0.86, 5.0, 'lie'],
  [0.40, 7.8, 'up'], [-0.36, 4.5, 'up'], [-0.24, 5.6, 'lie'],
  [-0.30, 8.4, 'lie'], [0.24, 4.4, 'lie'], [-0.88, 5.2, 'graze'],
  [0.82, 8.6, 'graze'], [-0.92, 3.3, 'up'], [0.46, 5.4, 'up'],
  [-0.78, 8.8, 'up'], [-0.05, 3.7, 'lie'], [0.62, 7.4, 'lie']
];
const SIZE = { deer: 1, hare: 1.2, fox: 1.12 };

/* the place's species and spot, the same for a place every time */
export function spotOf(i) {
  const [x, d, pose] = PLACES[i % PLACES.length];
  return { species: SPECIES[i % SPECIES.length], x, y: Number((1 / d).toFixed(4)), d, pose };
}

export function mountLiving({ host, copy, store, gameId, schema, onGo, reduced, arrow }) {
  const section = document.createElement('section');
  section.id = 'living';
  section.hidden = true;
  const canvas = document.createElement('canvas');
  canvas.id = 'living-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const go = document.createElement('button');
  go.id = 'living-go';
  go.type = 'button';
  go.className = 'lw-btn slice';
  go.setAttribute('aria-label', copy.again);
  go.innerHTML = arrow;
  section.append(canvas, go);
  host.append(section);
  const glade = createGlade({ canvas, reduced });
  let spots = [], held = 0, idle = 0, tick = 0;

  function draw() {
    const W = innerWidth, H = innerHeight, tall = H >= W;
    glade.build(20261301, spots.map(s => ({ species: s.species, pose: s.pose, u: s.x, d: s.d, fit: SIZE[s.species], flip: s.x < -0.5 })), held / CLEARING_SIZE,
      { reach: 6.6, cam: 1.95, hz: tall ? 0.34 : 0.36, pool: { u: 0.44, d: 4.7, r: 0.75 }, scale: tall ? 0.92 : 1 });
  }
  function breathe(now) {
    if (section.hidden) { tick = 0; return; }
    if (!reduced()) { if (now - tick >= IDLE_MS) { tick = now; idle = (idle + 1) % 2; } glade.frame(now); }
    requestAnimationFrame(breathe);
  }
  function fill(rec) {
    held = rec.collect.length;
    spots = Array.from({ length: Math.min(held, CLEARING_SIZE) }, (_, i) => spotOf(i));
  }

  /* a settle has ended: one more creature, never past twenty four, then the wood */
  function earn(byKey) {
    fill(store.update(gameId, schema, r => {
      const kept = Array.isArray(r.collect) ? r.collect : [];
      r.collect = kept.length < CLEARING_SIZE ? collectOnce(kept, 'creature-' + (kept.length + 1)) : kept;
    }));
    idle = 0;
    section.hidden = false;
    draw();
    requestAnimationFrame(now => { tick = now; requestAnimationFrame(breathe); });
    /* focus follows a keyboard; a thumb gets no ring it did not ask for */
    if (byKey) go.focus();
  }

  window.addEventListener('resize', () => { if (!section.hidden) draw(); });
  go.addEventListener('click', () => { section.hidden = true; if (onGo) onGo(); });
  /* held: what the store keeps, which the drawing caps at twenty four and so cannot report past it (CREASE's plant sp3) */
  return { earn, spots: () => spots.map(s => Object.assign({}, s)), held: () => held, shown: () => !section.hidden, frame: () => idle };
}
