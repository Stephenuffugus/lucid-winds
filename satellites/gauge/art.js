/* EVERY PICTURE AND THE LETTERS, in hand before the first round: each is fetched once, kept as a blob, and given to the page as a CSS value
 * (--a-<name>), so turning the phone or falling a level never asks the network for anything. A picture that does not come leaves its
 * place dark and the game goes on. */
export const ART = Object.freeze([
  'w0u', 'w1u', 'w2u', 'w3u', 'w0s', 'w1s', 'w2s', 'w3s',
  'f0u', 'f1u', 'f2u', 'f3u', 'f0s', 'f1s', 'f2s', 'f3s',
  'snail', 'mite', 'rotifer', 'diatom', 'pollen',
  'k1', 'k2', 'k3', 'ring', 'wheel', 'cap', 'plate', 'dust', 'instruments', 'case-u', 'case-s'
]);
const WAIT = 9000;
const kept = [];
async function one(name) {
  const r = await fetch('./art/' + name + '.webp?v=20261229a');
  if (!r.ok) return;
  const url = URL.createObjectURL(await r.blob());
  document.documentElement.style.setProperty('--a-' + name, 'url(' + url + ')');
  const im = new Image();
  im.dataset.name = name;
  im.src = url;
  kept.push(im);
  try { await im.decode(); } catch (e) { /* drawn when it is first needed */ }
}
/* a picture the page has not shown yet would be asked for (from its own blob) at its first showing, in the middle of a fall: so each one is
 * shown once here, in a speck nobody sees, before the first round */
function warm() {
  const d = document.createElement('div');
  d.setAttribute('aria-hidden', 'true');
  d.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:.004;pointer-events:none;z-index:-9;background:' + kept.map(im => 'url(' + im.src + ') 0 0 / 1px 1px no-repeat').join(',');
  document.body.appendChild(d);
  return new Promise(r => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 60))); setTimeout(r, 400); });
}
export const picture = name => kept.find(im => im.dataset.name === name) || null;
export function ready() {
  const letters = document.fonts ? document.fonts.load('600 20px Gauge') : Promise.resolve();
  return Promise.race([Promise.allSettled([letters, ...ART.map(one)]).then(warm), new Promise(r => setTimeout(r, WAIT))]);
}
