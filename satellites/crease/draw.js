/* CREASE's small pictures on the page: each a canvas of its own holding one named picture, drawn from the baked files at the
 * screen's own fineness. `scale` 1 is the size a 412 pixel wide phone shows.
 */
import { ART, TISSUES, pixels } from './art.js?v=20261229a';

const SIGNS = { foldLess: 0, foldMore: 1, next: 2, play: 3, less: 4, half: 5, more: 6 };
const SIZE = { clip: [44, 78], truthClip: [44, 78], pin: [18, 122], doorFreehand: [104, 70], doorCrease: [104, 70], doorHalfway: [104, 70] };

const poly = (c, pts, fill) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = fill; c.fill(); };
const shadeOf = (hex, k) => 'rgb(' + [1, 3, 5].map(i => Math.round(255 * Math.pow(parseInt(hex.slice(i, i + 2), 16) / 255, k))).join(',') + ')';

/* a door's picture: the one move of its room, in tissue */
function door(c, name) {
  const [V, C, S] = TISSUES;
  c.lineJoin = 'round';
  /* the bamboo */
  c.fillStyle = '#c9a45a'; c.fillRect(4, 21, 96, 5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(4, 21, 96, 1.5); c.fillStyle = 'rgba(28,63,115,.28)'; c.fillRect(4, 24.5, 96, 1.5);
  if (name === 'doorFreehand') {
    poly(c, [[9, 26], [95, 26], [95, 56], [9, 56]], V);
    poly(c, [[9, 26], [95, 26], [9, 50]], 'rgba(255,255,255,.2)');
    if (ART.peg) c.drawImage(ART.peg, 52, -6, 22, 39);
  } else if (name === 'doorCrease') {
    for (let i = 0; i < 6; i++) {
      const x = 14 + i * 12.6, up = i % 2, a = up ? 0 : 5, b = up ? 5 : 0;
      poly(c, [[x, 26 + a], [x + 12.8, 26 + b], [x + 12.8, 57 + b * 1.3], [x, 57 + a * 1.3]], shadeOf(C, up ? 1.5 : 0.72));
    }
  } else {
    poly(c, [[9, 26], [95, 26], [95, 56], [9, 56]], S);
    poly(c, [[9, 26], [52, 26], [52, 56], [9, 56]], shadeOf(S, 1.9));
    c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(51, 22, 1.6, 38); c.fillStyle = 'rgba(28,63,115,.55)'; c.fillRect(52.6, 22, 1.8, 38);
  }
}

/* a canvas holding one picture; its CSS size is set here, so a caller only places it */
export function spriteCanvas(name, scale = 1, className) {
  const size = SIZE[name] || (name in SIGNS ? [64, 48] : null);
  if (!size) throw new Error('crease: no picture ' + name);
  const canvas = document.createElement('canvas'), d = pixels() * scale;
  canvas.width = Math.round(size[0] * d);
  canvas.height = Math.round(size[1] * d);
  canvas.style.width = size[0] * scale + 'px';
  canvas.style.height = size[1] * scale + 'px';
  if (className) canvas.className = className;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.dataset.sprite = name;
  const c = canvas.getContext('2d');
  c.setTransform(canvas.width / size[0], 0, 0, canvas.height / size[1], 0, 0);
  c.imageSmoothingQuality = 'high';
  if (name in SIGNS) { if (ART.signs) c.drawImage(ART.signs, SIGNS[name] * 192, 0, 192, 144, 0, 0, 64, 48); }
  else if (name === 'clip') { if (ART.peg) c.drawImage(ART.peg, 0, 0, 44, 78); }
  else if (name === 'truthClip') { if (ART.pegtrue) c.drawImage(ART.pegtrue, 0, 0, 44, 78); }
  else if (name === 'pin') { if (ART.slat) c.drawImage(ART.slat, 0, 0, 18, 122); }
  else door(c, name);
  return canvas;
}
