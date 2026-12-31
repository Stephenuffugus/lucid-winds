/* CREASE's pictures, all baked by tools/loft.py and tools/art.py and shipped as small files. They are asked for once, before
 * the page says it is ready, so nothing is fetched while a child plays. A picture that never comes leaves its place empty and
 * the game goes on: the ribbon, its folds and its pegs' places are drawn in code.
 */
export const ART = {};
const FILES = {
  peg: './art/peg-a.webp?v=20261229a',
  pegtrue: './art/pegtrue-a.webp?v=20261229a',
  slat: './art/slat-a.webp?v=20261229a',
  rail: './art/rail-a.webp?v=20261229a',
  kites: './art/kites-a.webp?v=20261229a',
  bows: './art/bows-a.webp?v=20261229a',
  signs: './art/signs-a.webp?v=20261229a',
  crumple: './art/crumple-a.webp?v=20261229a'
};
const one = (name, url) => new Promise(done => {
  const im = new Image();
  im.onload = () => { ART[name] = im; done(); };
  im.onerror = () => done();
  im.src = url;
});
/* every picture, or eight seconds, whichever is first */
export const loadArt = () => Promise.race([
  Promise.all(Object.entries(FILES).map(([n, u]) => one(n, u)).concat(
    document.fonts && document.fonts.load ? [document.fonts.load('48px "Crease Tissue"', '0123456789').catch(() => null)] : [])),
  new Promise(done => setTimeout(done, 8000))
]);

/* the three tissues a ribbon is cut from, and the fourth the bows know */
export const TISSUES = Object.freeze(['#e8452c', '#2756c5', '#f6a81c']);
/* the eight kites of the sky, in the order they are earned; each comes in three papers */
export const KITES = Object.freeze(['diamond', 'rokkaku', 'delta', 'swallow', 'star', 'sun', 'fish', 'wing']);
export const KITE_CELL = 288, BOW_CELL = 128;
export const pixels = () => Math.min(2, window.devicePixelRatio || 1);
