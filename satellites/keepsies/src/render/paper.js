/**
 * The paper of the lot: the chalk hand, and the pictures the title and the result stand on.
 *
 * CHALK HAND. Capitals and figures drawn by code as strokes (no font file): each letter is a few lines on a
 * four by six grid, bent smooth where a hand would bend them, laid as an SVG path and broken up by one grain
 * filter so it reads as chalk dragged over dirt. A heading keeps its words as text for a reader and for the
 * share card; the strokes are drawn beside them.
 *
 * Drawing only: nothing here is read by a rule.
 */
import { art } from './art.js?v=20261231a';

const O = [[1.6, 0], [0.5, 0.9], [0, 2.4], [0, 3.6], [0.5, 5.1], [1.6, 6], [2.4, 6], [3.5, 5.1], [4, 3.6], [4, 2.4], [3.5, 0.9], [2.4, 0], [1.6, 0]];
const P = [[0, 6], [0, 0], [2.6, 0], [3.7, 0.9], [3.7, 2.4], [2.6, 3.3], [0, 3.3]];
const SIX = [[3.5, 0.8], [2.5, 0], [1.5, 0.2], [0.5, 1.3], [0.1, 3], [0.2, 4.6], [1, 5.8], [2.2, 6], [3.3, 5.4], [3.7, 4.2], [3.2, 3], [2.1, 2.6], [0.9, 3], [0.2, 4]];
/* a stroke that starts with 1 is bent smooth; the rest are straight runs */
const HAND = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.8, 4], [3.2, 4]]],
  B: [[[0, 0], [0, 6]], [1, [0, 0], [2.6, 0], [3.6, 0.8], [3.6, 2.2], [2.6, 3], [0, 3]], [1, [2.6, 3], [3.9, 3.9], [3.9, 5.1], [2.8, 6], [0, 6]]],
  C: [[1, [4, 1.2], [3, 0.2], [1.6, 0], [0.5, 0.9], [0, 2.4], [0, 3.6], [0.5, 5.1], [1.6, 6], [3, 5.8], [4, 4.8]]],
  D: [[[0, 0], [0, 6]], [1, [0, 0], [2, 0], [3.4, 0.9], [4, 2.4], [4, 3.6], [3.4, 5.1], [2, 6], [0, 6]]],
  E: [[[3.7, 0], [0, 0], [0, 6], [3.8, 6]], [[0, 3], [3, 3.05]]],
  F: [[[3.8, 0], [0, 0], [0, 6]], [[0, 3], [3, 3]]],
  G: [[1, [4, 1.2], [3, 0.2], [1.6, 0], [0.5, 0.9], [0, 2.4], [0, 3.6], [0.5, 5.1], [1.6, 6], [3, 5.8], [4, 4.8]], [[4, 4.8], [4, 3.3], [2.3, 3.3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[0.5, 0], [0.5, 6]]],
  J: [[1, [3.2, 0], [3.2, 4.6], [2.6, 5.7], [1.6, 6], [0.6, 5.6], [0, 4.6]]],
  K: [[[0, 0], [0, 6]], [[3.8, 0], [0, 3.5]], [[1.4, 2.4], [4, 6]]],
  L: [[[0, 0], [0, 6], [3.6, 6]]],
  M: [[[0, 6], [0, 0], [2.2, 3.6], [4.4, 0], [4.4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [[1].concat(O)],
  P: [[1].concat(P)],
  Q: [[1].concat(O), [[2.6, 4.6], [4.2, 6.3]]],
  R: [[1].concat(P), [[2, 3.3], [3.9, 6]]],
  S: [[1, [3.8, 1.1], [2.9, 0.2], [1.6, 0], [0.5, 0.6], [0.2, 1.6], [0.8, 2.6], [3, 3.4], [3.8, 4.4], [3.5, 5.4], [2.4, 6], [1.2, 6], [0.1, 5]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[1, [0, 0], [0, 4.2], [0.5, 5.3], [1.6, 6], [2.4, 6], [3.5, 5.3], [4, 4.2], [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1.2, 6], [2.6, 1.6], [4, 6], [5.2, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
  0: [[1].concat(O)],
  1: [[[0.6, 1.2], [1.8, 0], [1.8, 6]]],
  2: [[1, [0.2, 1.3], [1, 0.3], [2.2, 0], [3.3, 0.6], [3.6, 1.7], [3, 2.9], [0, 6]], [[0, 6], [3.8, 6]]],
  3: [[1, [0.3, 0.9], [1.4, 0], [2.6, 0], [3.5, 0.8], [3.5, 2], [2.4, 2.9], [1.4, 2.9]], [1, [2.4, 2.9], [3.7, 3.8], [3.7, 5], [2.7, 6], [1.3, 6], [0.2, 5.1]]],
  4: [[[3, 6], [3, 0], [0, 4.2], [4, 4.2]]],
  5: [[[3.6, 0], [0.5, 0], [0.3, 2.7]], [1, [0.3, 2.7], [1.5, 2.3], [2.6, 2.4], [3.6, 3.3], [3.7, 4.6], [2.8, 5.8], [1.5, 6], [0.2, 5.2]]],
  6: [[1].concat(SIX)],
  7: [[[0, 0], [3.8, 0], [1.4, 6]]],
  8: [[1, [2, 2.9], [0.8, 2.2], [0.6, 1], [1.5, 0], [2.5, 0], [3.4, 1], [3.2, 2.2], [2, 2.9], [0.5, 3.9], [0.3, 5], [1.3, 6], [2.7, 6], [3.7, 5], [3.5, 3.9], [2, 2.9]]],
  9: [[1].concat(SIX.map(p => [3.8 - p[0], 6 - p[1]]))],
  '.': [[[0.4, 5.5], [0.4, 6]]],
  ',': [[[0.7, 5.4], [0.2, 6.7]]],
  "'": [[[0.4, 0], [0.3, 1.3]]]
};
const WIDE = { I: 1, M: 4.4, W: 5.2, 1: 2.4, '.': 0.8, ',': 0.9, "'": 0.8, ' ': 2.2 };

function strokePath(stroke, ox, oy, u, wob) {
  const smooth = stroke[0] === 1, pts = (smooth ? stroke.slice(1) : stroke).map((p, i) => [ox + (p[0] + wob(i)) * u, oy + (p[1] + wob(i + 7)) * u]);
  let d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
  if (!smooth) { for (let i = 1; i < pts.length; i++) d += 'L' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1); return d; }
  for (let i = 0; i < pts.length - 1; i++) {   // Catmull-Rom through the points, as cubics
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' '
      + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
  }
  return d;
}

/** The words as chalk strokes: SVG markup `h` px tall (cap height), no wider than `maxW`. */
export function chalkSvg(text, h, maxW) {
  const s = String(text || '').toUpperCase(), gap = 1.25;
  let units = 0;
  for (const ch of s) units += (WIDE[ch] == null ? 4 : WIDE[ch]) + gap;
  units -= gap;
  let u = h / 6;
  if (maxW && units * u > maxW - 8) u = (maxW - 8) / units;
  const pad = Math.ceil(u * 1.1) + 3, W = Math.ceil(units * u + pad * 2), H = Math.ceil(6 * u + pad * 2);
  let seed = 7 + s.length * 31;
  const wob = (i) => { seed = (Math.imul(seed + i, 1103515245) + 12345) >>> 0; return ((seed >>> 8) / 16777216 - 0.5) * 0.22; };
  let x = pad, d = '';
  for (const ch of s) {
    const g = HAND[ch];
    if (g) for (const st of g) d += strokePath(st, x, pad, u, wob);
    x += ((WIDE[ch] == null ? 4 : WIDE[ch]) + gap) * u;
  }
  const sw = Math.max(1.8, u * 0.62);
  return '<svg class="chalkhand" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">'
    + '<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#chalkGrain)">'
    + '<path d="' + d + '" stroke-width="' + (sw * 1.7).toFixed(1) + '" opacity=".28"/>'
    + '<path d="' + d + '" stroke-width="' + sw.toFixed(1) + '"/></g></svg>';
}

/** A heading in the chalk hand that stays in it whatever the game writes there next. Its words stay readable as text. */
export function chalkHeading(el, h, maxW) {
  if (!el) return;
  const draw = () => {
    const kept = el.querySelector(':scope > .said');
    const t = kept && el.childNodes.length === 2 ? null : el.textContent;
    if (t == null) return;
    const w = typeof maxW === 'function' ? maxW() : maxW;
    el.innerHTML = '<span class="said"></span>' + chalkSvg(t, h, w);
    el.firstChild.textContent = t;
    el.setAttribute('aria-label', t);
  };
  draw();
  new MutationObserver(draw).observe(el, { childList: true });
  addEventListener('resize', () => { const t = el.textContent; el.textContent = t; });
}

const HIS = [1, 5, 8, 3, 7, 4, 2, 6, 9];

/** The lot behind the title and the result, and the marbles a match knocked out standing in a row on a chalk line. */
export function initPaper(doc) {
  const d = doc || document, root = d.documentElement;
  for (const [k, f] of [['--title-up', 'lot/title_up.webp'], ['--title-side', 'lot/title_side.webp'], ['--result-up', 'lot/result_up.webp'], ['--result-side', 'lot/result_side.webp']]) {
    root.style.setProperty(k, 'url(' + art(f) + ')');
  }
  if (!d.getElementById('chalkGrain')) {
    const box = d.createElement('div');
    box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    box.innerHTML = '<svg width="0" height="0"><filter id="chalkGrain" x="-4%" y="-12%" width="108%" height="124%" color-interpolation-filters="sRGB">'
      + '<feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" result="w"/>'
      + '<feDisplacementMap in="SourceGraphic" in2="w" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"/>'
      + '<feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="8" result="g"/>'
      + '<feColorMatrix in="g" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -3.4 2.5" result="gm"/>'
      + '<feComposite in="d" in2="gm" operator="in"/></filter></svg>';
    d.body.insertBefore(box, d.body.firstChild);
  }
  const vw = () => Math.min(innerWidth, 560);
  chalkHeading(d.querySelector('#title .wordmark'), 58, () => (innerWidth > innerHeight ? Math.min(420, innerWidth * 0.46) : vw() - 36));
  chalkHeading(d.getElementById('resultTitle'), 40, () => (innerWidth > innerHeight ? innerWidth * 0.44 : vw() - 40));
  /* the row: as many of the marbles as the player knocked out, read from the result's own line */
  const row = d.getElementById('resultRow'), src = d.getElementById('rPocket');
  if (row && src) {
    const lay = () => {
      const n = Math.max(0, Math.min(13, parseInt(src.textContent, 10) || 0));
      if (row.dataset.n === String(n)) return;
      row.dataset.n = String(n);
      let h = '';
      for (let i = 0; i < n; i++) h += '<img alt="" src="' + art('lot/his_' + HIS[i % 9] + '.webp') + '" style="--i:' + i + '">';
      row.innerHTML = h + '<i class="chalkline"></i>';
      row.classList.toggle('none', n === 0);
    };
    lay();
    new MutationObserver(lay).observe(src, { childList: true, characterData: true, subtree: true });
    /* a match for fair had nothing up: its line is not shown at all */
    const pot = d.getElementById('rPot'), res = d.getElementById('results');
    if (pot && res) {
      const quiet = () => res.classList.toggle('fair', /nothing was up/i.test(pot.textContent));
      quiet();
      new MutationObserver(quiet).observe(pot, { childList: true, characterData: true, subtree: true });
    }
  }
}
