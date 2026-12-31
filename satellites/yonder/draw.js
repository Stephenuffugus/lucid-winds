/* YONDER's figures on the page: every one is cut from the three baked sheets (tools/bake/actors.py) into its own canvas,
 * standing on its foot point, with its long morning shadow laid down flat to the left of it. The sun is low on the right in
 * every picture of the country, so every figure throws the same shadow, one flat colour, never blurred.
 *
 * Nothing here is round and nothing turns (Y1): the sheets hold drawn poses, and the lint reads this file like the rest.
 */
import { ATLAS } from './atlas.js?v=20261229a';

const WHERE = {};
for (const sheet of Object.keys(ATLAS)) for (const name of Object.keys(ATLAS[sheet].at)) WHERE[name] = sheet;
export const has = name => !!WHERE[name];
const SHADE = '#1f3d36', SHADE_ALPHA = 0.36, REACH = 0.95, FALL = 0.12;
const sheets = {}, shades = {};
const load = name => new Promise(done => {
  const im = new Image();
  im.onload = () => { sheets[name] = im; done(); };
  im.onerror = () => done();
  im.src = './art/' + name + '.webp?v=20261229a';
});
/* asked for while the page loads, so nothing is fetched afterwards */
export const figures = Promise.all(Object.keys(ATLAS).map(load));

/* one sheet as flat shade, at half size: made once, the first time a shadow is wanted */
function shadeOf(name) {
  if (shades[name] || !sheets[name]) return shades[name];
  const im = sheets[name], c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = Math.ceil(im.naturalWidth / 2); c.height = Math.ceil(im.naturalHeight / 2);
  x.drawImage(im, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = SHADE; x.fillRect(0, 0, c.width, c.height);
  return (shades[name] = c);
}
const dpr = () => Math.min(2.6, Math.max(1, window.devicePixelRatio || 1));

/* draw a figure into a canvas at a scale; the canvas is laid so that its CSS left and top are the figure's foot.
   lift raises the figure off its shadow (a hop), flip turns it to face the other way.
   A figure on the move (one given a lift) keeps the largest canvas it has needed and is drawn again only when its cel or its
   height has changed by half a point: a canvas made anew at every frame was what the walk cost most */
export function draw(canvas, name, scale, { shadow = true, flip = false, lift, sink = 0 } = {}) {
  const sheet = WHERE[name], im = sheets[sheet];
  if (!im) return canvas;
  const moving = lift !== undefined;
  lift = moving ? Math.round(lift * 2) / 2 : 0;
  const key = [name, scale, shadow, flip, lift, sink, dpr(), moving].join();
  if (canvas.drawn === key) return canvas;
  canvas.drawn = key;
  const [sx, sy, w, h, ox, oy] = ATLAS[sheet].at[name], fx = flip ? w - ox : ox;
  /* a pole throws one short sliver along the road: laid out at full length it was a hairline over the grass and the stone */
  const pole = /^(flag|post$)/.test(name), reach = pole ? 38 : oy * REACH - ox * 0.2;
  const left = shadow ? Math.max(fx, reach) : fx, top = oy + lift, below = shadow ? Math.max(h - oy, oy * FALL + 2) : h - oy;
  const cw = (left + (w - fx)) * scale, ch = (top + below) * scale, k = dpr();
  const pw = Math.max(Math.ceil(cw * k), moving ? canvas.width : 0), ph = Math.max(Math.ceil(ch * k), moving ? canvas.height : 0);
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; canvas.style.width = pw / k + 'px'; canvas.style.height = ph / k + 'px'; }
  const x = canvas.getContext('2d'), s = scale * k, r = im.naturalWidth / ATLAS[sheet].w;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, pw, ph);
  canvas.style.marginLeft = (-left * scale) + 'px';
  canvas.style.marginTop = (-top * scale) + 'px';
  canvas.dataset.sprite = name.replace(/[RL]$/, '');
  canvas.dataset.foot = String(top * scale);
  if (shadow && pole) {
    x.setTransform(s, 0, 0, s, left * s, top * s);
    x.globalAlpha = SHADE_ALPHA; x.fillStyle = SHADE;
    x.beginPath(); x.moveTo(1, -2); x.lineTo(-36, 1); x.lineTo(-36, 4); x.lineTo(1, 1.5); x.fill();
    x.globalAlpha = 1;
  } else if (shadow) {
    const sh = shadeOf(sheet), q = sh.width / ATLAS[sheet].w;
    x.globalAlpha = SHADE_ALPHA;
    x.setTransform((flip ? -1 : 1) * s, 0, REACH * s, -FALL * s, left * s, top * s);
    x.drawImage(sh, sx * q, sy * q, w * q, oy * q, -ox, -oy, w, oy);
    x.globalAlpha = 1;
  }
  x.setTransform((flip ? -1 : 1) * s, 0, 0, s, left * s, (oy) * s);
  const keep = sink > 0 ? Math.max(0, oy - sink) : h;
  x.drawImage(im, sx * r, sy * r, w * r, keep * r, -ox, -oy + sink, w, keep);
  x.setTransform(1, 0, 0, 1, 0, 0);
  return canvas;
}

/* a canvas holding one figure */
export function figure(name, scale, opts, className) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fig' + (className ? ' ' + className : '');
  canvas.setAttribute('aria-hidden', 'true');
  return draw(canvas, name, scale, opts);
}

/* a card's face: as many letters as steps, side by side */
export function drawLetters(canvas, n, scale) {
  const im = sheets.bits, k = dpr(), [sx, sy, w, h] = ATLAS.bits.at.letter, gap = 5, r = im ? im.naturalWidth / ATLAS.bits.w : 1;
  const cw = (n * w + (n - 1) * gap) * scale, ch = h * scale;
  canvas.width = Math.ceil(cw * k); canvas.height = Math.ceil(ch * k);
  canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  canvas.dataset.sprite = 'letters' + n;
  if (im) for (let i = 0; i < n; i++) canvas.getContext('2d').drawImage(im, sx * r, sy * r, w * r, h * r, i * (w + gap) * scale * k, 0, w * scale * k, h * scale * k);
}
export const WALK_FRAMES = 8;
