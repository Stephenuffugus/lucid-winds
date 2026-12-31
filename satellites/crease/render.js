/* CREASE's strip, the exact things on it (plans/crease/HANDOFF-CREASE.md section 4): the two end slats, and the reveal's
 * truth peg, the light in the gap and the creases. DOM only; nothing here knows a rule. main.js hands in every number. The
 * tissue that bends to these places is ribbon.js's, on a canvas behind.
 *
 * ⛔ C2 and C8: a crease is made in one place, buildReveal, which runs only after the clip is down. FREEHAND's strip holds
 * no crease, tick or label before that, and tools/lint.mjs refuses a crease made anywhere else.
 */
import { fromNormalized } from '../math/core/core.js?v=20261229a';
import { spriteCanvas } from './draw.js?v=20261229a';

const make = (tag, cls, id) => { const e = document.createElement(tag); if (cls) e.className = cls; if (id) e.id = id; return e; };
const clamp01 = x => Math.min(1, Math.max(0, x));
/* the reveal's three beats as shares of its time: the creases snap in from left to right, the truth's peg lands, light fills the gap */
export const BEATS = Object.freeze({ snaps: 0.5, one: 0.08, land: 0.5, light: 0.4 });

/* an end slat at each end of the strip, at this round's geometry */
export function placePins(strip, geom, scale = 1) {
  strip.querySelectorAll('.pin').forEach(p => p.remove());
  const W = strip.getBoundingClientRect().width;
  for (const x of [0, 1]) {
    const pin = make('div', 'pin');
    pin.append(spriteCanvas('pin', scale));
    pin.style.left = fromNormalized(x, geom, W) + 'px';
    strip.append(pin);
  }
}

/* CREASE mode: the strip folded into `parts` equal parts, creases and nothing else, no label (C6, C8); every perUnit-th
   crease is a whole's end */
export function clearFolds(strip) {
  strip.querySelectorAll('.crease').forEach(c => c.remove());
}
export function foldTo(strip, geom, parts, perUnit) {
  clearFolds(strip);
  const W = strip.getBoundingClientRect().width;
  for (let k = 1; k < parts; k++) {
    const crease = make('div', 'crease');
    if (k % perUnit === 0) crease.classList.add('unit');
    crease.style.left = fromNormalized(k / parts, geom, W) + 'px';
    strip.append(crease);
  }
}

/* HALFWAY: the strip's middle fold, a mark of its own kind (not a crease, which is the reveal's) */
export function markMiddle(strip, geom) {
  strip.querySelectorAll('.middle-fold').forEach(m => m.remove());
  const mark = make('div', 'middle-fold');
  mark.style.left = fromNormalized(0.5, geom, strip.getBoundingClientRect().width) + 'px';
  strip.append(mark);
}

/* the strip back to a plain strip: no truth, no gap, no creases */
export function clearReveal(strip) {
  strip.querySelectorAll('#truth-clip, #gap, #stack, .crease').forEach(e => e.remove());
}

/* the reveal's pieces, all at opacity 0 until setReveal: the gap from the child's clip to the truth, the truth's peg, and
   `parts` equal creases (parts minus one lines), the crease at `trueK` carrying `label`; with `stack` (C4, a chain's third
   round) the chain's equal fractions in one column under the one point they share */
export function buildReveal(strip, { geom, parts, trueK, label, clipNorm, truthNorm, perUnit = parts, stack = [], scale = 1 }) {
  clearReveal(strip);
  const W = strip.getBoundingClientRect().width;
  const clipX = fromNormalized(clipNorm, geom, W), truthX = fromNormalized(truthNorm, geom, W);
  const gap = make('div', null, 'gap');
  gap.style.left = Math.min(clipX, truthX) + 'px';
  gap.style.width = Math.abs(truthX - clipX) + 'px';
  gap.style.opacity = '0';
  const truth = make('div', null, 'truth-clip');
  truth.append(spriteCanvas('truthClip', scale));
  truth.style.left = truthX + 'px';
  truth.style.opacity = '0';
  strip.append(gap, truth);
  strip.classList.toggle('stacked', !!stack.length);
  if (stack.length) {
    const col = make('div', null, 'stack');
    col.style.left = truthX + 'px';
    col.style.opacity = '0';
    for (const s of stack) { const tag = make('span', 'stack-label'); tag.textContent = s; col.append(tag); }
    strip.append(col);
  }
  for (let k = 1; k < parts; k++) {
    const crease = make('div', 'crease');
    /* a whole's end on a strip longer than one */
    if (k % perUnit === 0) crease.classList.add('unit');
    crease.style.left = fromNormalized(k / parts, geom, W) + 'px';
    crease.style.opacity = '0';
    crease.dataset.at = String(k / parts);
    if (k === trueK) {
      const tag = make('span', 'crease-label');
      tag.textContent = label;
      tag.style.opacity = '0';
      crease.append(tag);
    }
    strip.append(crease);
  }
}

/* the reveal at progress p, 0 to 1, the same curve on every path: the strip creases itself from left to right in the first
   half, one snap a part; then the truth's peg lands, its fraction and the light in the gap with it */
export function setReveal(strip, p) {
  const front = clamp01(p / BEATS.snaps), land = clamp01((p - BEATS.snaps) / BEATS.land), light = clamp01((p - BEATS.snaps - 0.05) / BEATS.light);
  const truth = strip.querySelector('#truth-clip'), gap = strip.querySelector('#gap'), stack = strip.querySelector('#stack');
  if (truth) { truth.style.opacity = String(land); truth.style.transform = land < 1 ? 'translateY(' + (-22 * (1 - land) * (1 - land)).toFixed(2) + 'px)' : ''; }
  if (gap) gap.style.opacity = String(light);
  if (stack) stack.style.opacity = String(land);
  strip.querySelectorAll('.crease').forEach(c => {
    c.style.opacity = String(clamp01((front - Number(c.dataset.at)) / BEATS.one + (front >= 1 ? 1 : 0)));
    const tag = c.querySelector('.crease-label'); if (tag) tag.style.opacity = String(land);
  });
  return front;
}

/* the window has changed size: everything standing on the lane keeps its place on it */
export function rescale(strip, k) {
  strip.querySelectorAll('.crease, .pin, .middle-fold, #truth-clip, #stack, .lw-stone').forEach(n => { if (n.style.left) n.style.left = parseFloat(n.style.left) * k + 'px'; });
  const gap = strip.querySelector('#gap');
  if (gap) { gap.style.left = parseFloat(gap.style.left) * k + 'px'; gap.style.width = parseFloat(gap.style.width) * k + 'px'; }
}
