// How to play (the director, 3 Dec): four small panels, a picture and one line each, on a sheet styled like the pause sheet.
// Shown once before a player's first night, and any time from the pause sheet's row. The pictures are drawn by the game's own
// drawing (drawHowto in view/draw.js) every frame while the card is open, so baked pieces appear as soon as they are made.
import { drawHowto } from '../view/draw.js';
export const HOWTO_LINES = [
  'Throw a potato at a visitor. It drops what it carries.',
  'What lands keeps changing by itself.',
  'With legs it walks home and knocks. Tap the sill to let it in.',
  'Now it is yours to throw. Nothing is ever lost.',
];
export const HOWTO_FOOT = 'Each night brings one new thing. You will be shown.';
export function makeHowto(root, api) {
  const el = document.createElement('div');
  el.id = 'howto'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'How to play');
  root.appendChild(el);
  const h = document.createElement('div'); h.className = 'sh'; h.textContent = 'How to play';
  const grid = document.createElement('div'); grid.className = 'hg';
  const cans = HOWTO_LINES.map((line, i) => {
    const p = document.createElement('div'); p.className = 'hp';
    const c = document.createElement('canvas'); c.className = 'hc'; c.setAttribute('aria-hidden', 'true');
    const t = document.createElement('div'); t.className = 'ht'; t.textContent = line;
    p.appendChild(c); p.appendChild(t); grid.appendChild(p);
    return c;
  });
  const foot = document.createElement('div'); foot.className = 'hf'; foot.textContent = HOWTO_FOOT;
  const go = document.createElement('button'); go.type = 'button'; go.id = 'howtostart'; go.textContent = 'Start';
  [h, grid, foot, go].forEach((n) => el.appendChild(n));
  go.addEventListener('click', (e) => { e.stopPropagation(); api.done(); });
  for (const t of ['pointerdown', 'pointerup', 'pointermove']) el.addEventListener(t, (e) => e.stopPropagation());
  return {
    el,
    get open() { return el.style.display === 'flex'; },
    show(label) { go.textContent = label || 'Start'; el.style.display = 'flex'; el.scrollTop = 0; },
    hide() { el.style.display = 'none'; },
    // one frame of the four pictures (sized to their boxes)
    draw(now) {
      if (el.style.display !== 'flex') return;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      cans.forEach((c, i) => {
        const w = c.clientWidth, hh = c.clientHeight; if (!w || !hh) return;
        if (c.width !== Math.round(w * dpr) || c.height !== Math.round(hh * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(hh * dpr); }
        const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, hh);
        try { drawHowto(x, i + 1, w, hh, now); } catch (err) { (window.__imagoDrawErrors = window.__imagoDrawErrors || []).push('howto: ' + (err && err.message || err)); }
      });
    },
  };
}
