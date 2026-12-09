/**
 * THE HAND (8 Dec 2026): how to snap, told by a picture and not by a line of text.
 *
 * A ghost thumb waits in the circle BESIDE the marble, holds, and flicks up. After a clumsy shot it first
 * traces the player's own stroke, dim and at the pace it was made, and then shows the good one, so the
 * difference (too slow, or crooked) is the thing you see. Only a new player ever meets it: main.js asks
 * `learning()` once a frame and this file is not called at all for anybody else.
 *
 * 9 Dec: it stood ON the marble and hid the thing you are asked to touch. Beside and not below, because where the thumb lands is the spin
 * (knuckle.js contactOffset): measured over 40 seeds at 0.3 power, a snap copied from 36 px below the middle is backspin and never met the
 * cross (0 of 40, against 23 from the middle), and one from 37 or 57 px to the side met it exactly as often as the middle (23, 23).
 */
const NS = 'http://www.w3.org/2000/svg';
const ease = (f) => f * f * (3 - 2 * f);
const EDGE = 33;   // px: a bigger marble (the practice screen's) is met on its rim, so the pad stays well inside the 77 px circle
const part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export function createHand(svg, cfg) {
  const make = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; };
  const mine = make('path', { fill: 'none', stroke: '#e0806f', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '1 10' });
  const go = make('path', { fill: 'none', stroke: '#c8a84b', 'stroke-width': 9, 'stroke-linecap': 'round' });
  const thumb = make('g', {});
  /* a thumb from above, its tip's pad at 0,0, reaching in from the lower right and fading out where the hand would be; a dark edge first,
     because its chalk line is lost on the chalk ring */
  const fade = (id, c, o) => '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="26" x2="0" y2="84"><stop stop-color="' + c + '" stop-opacity="' + o + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></linearGradient>';
  const BODY = '<path d="M-17 84V0a17 19 0 0 1 34 0V84" ';
  thumb.innerHTML = fade('handDark', '#0d100c', 0.62) + fade('handLine', '#eadfc9', 1)
    + BODY + 'fill="url(#handDark)" stroke="url(#handDark)" stroke-width="8"/>' + BODY + 'fill="none" stroke="url(#handLine)" stroke-width="3"/>'
    + '<path d="M-9 -2a9 10 0 0 1 18 0v7a9 7 0 0 1 -18 0z" fill="rgba(234,223,201,.45)" stroke="#eadfc9" stroke-width="2"/>';
  let t0 = 0, stroke = null;
  const at = (x, y, o) => { thumb.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(-24)'); thumb.setAttribute('opacity', o.toFixed(2)); };
  return {
    /** the stroke a clumsy shot was made with, [[dx, dy, ms], ...] from where the thumb landed; null forgets it */
    tell(s) { stroke = s && s.length > 1 ? s : null; t0 = 0; },
    hide() { if (!svg.hasAttribute('hidden')) svg.setAttribute('hidden', ''); t0 = 0; },
    /** mx, y the marble's middle and r its edge (tawOnScreen): the thumb's pad, its flick and their own stroke all start clear of it */
    draw(now, mx, y, r, still) {
      const x = mx + Math.min(r, EDGE) + 17;
      if (!t0) { t0 = now; svg.removeAttribute('hidden'); }
      const up = cfg.flickPx, last = stroke && stroke[stroke.length - 1];
      mine.setAttribute('d', stroke ? 'M' + stroke.map(p => (x + p[0]).toFixed(1) + ' ' + (y + p[1]).toFixed(1)).join('L') : '');
      if (still) { mine.setAttribute('opacity', '.8'); go.setAttribute('opacity', '.8'); go.setAttribute('d', 'M' + x + ' ' + y + 'V' + (y - up)); at(x, y, 0.9); return; }
      /* their stroke first (at their pace, two seconds at most), then hold, flick, rest */
      const own = stroke ? Math.min(cfg.ownMaxMs, Math.max(300, last[2])) + 350 : 0;
      let t = (now - t0) % (own + cfg.holdMs + cfg.flickMs + cfg.restMs);
      if (t < own) {
        const want = last[2] * part(t, 0, own - 350); let i = 1; while (i < stroke.length - 1 && stroke[i][2] < want) i++;
        const a = stroke[i - 1], b = stroke[i], f = part(want, a[2], Math.max(a[2] + 1, b[2]));
        mine.setAttribute('opacity', '.95'); go.setAttribute('opacity', '0');
        at(x + a[0] + (b[0] - a[0]) * f, y + a[1] + (b[1] - a[1]) * f, 0.45 * (1 - part(t, own - 250, own)));
        return;
      }
      t -= own;
      const f = ease(part(t, cfg.holdMs, cfg.holdMs + cfg.flickMs)), out = part(t, cfg.holdMs + cfg.flickMs, cfg.holdMs + cfg.flickMs + cfg.restMs * 0.7);
      mine.setAttribute('opacity', '.3');
      go.setAttribute('d', 'M' + x + ' ' + y + 'V' + (y - up * f).toFixed(1)); go.setAttribute('opacity', f > 0 ? (0.95 * (1 - out)).toFixed(2) : '0');
      at(x, y - up * f, Math.min(part(t, 0, 200), 1 - out) * 0.95);
    }
  };
}
