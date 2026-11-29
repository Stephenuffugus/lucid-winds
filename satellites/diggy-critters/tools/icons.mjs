#!/usr/bin/env node
/* Diggy Critters: the three app icons, painted by the game's own code.
 *
 *   node satellites/diggy-critters/tools/icons.mjs
 *
 * The game paints its block atlas and its critters itself, so the icon is made by the game:
 * this opens index.html in headless Chrome, takes the grass block from the game's own atlas
 * (as the top of a round grassy hill; a grass cube would be another game's famous icon), and a critter from the Critter Maker's live preview
 * (its plain sky backdrop keyed out), and puts them on a sky to grass background.
 * Full bleed squares, no transparent corners (they turn black on some home screens).
 * The maskable one keeps everything inside the middle 80 percent.
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const puppeteer = createRequire('/workspaces/sws-tools/package.json')('puppeteer');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CRITTER = [3, 2, 2, 0, 2, 3, 3, 0, 1, 1, 1, 15, 10, 1, 0, 15, 5, 3]; // a chunky orange hopper with long ears and a fluffy tail
const b = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage(); await pg.setViewport({ width: 600, height: 900 });
await pg.goto(pathToFileURL(join(ROOT, 'index.html')).href); await new Promise(r => setTimeout(r, 1200));
await pg.evaluate(q => { document.getElementById('mFlat').click(); const d = __dbg; d.MKR.q = q; d.makeAct('omaker', 0) }, CRITTER);
await new Promise(r => setTimeout(r, 1500));
const out = await pg.evaluate(async () => {
  // wait for the turning preview to show the critter's face, three quarters on
  await new Promise(r => { const f = ts => { const a = (ts / 1000 * .9) % 6.2832; if (a > .3 && a < .5) r(); else requestAnimationFrame(f) }; requestAnimationFrame(f) });
  const atlas = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = __dbg.atlasURL });
  // the critter, with the preview's flat sky colour keyed out
  const pv = document.getElementById('prev'), cr = document.createElement('canvas'); cr.width = pv.width; cr.height = pv.height;
  const cx = cr.getContext('2d'); cx.drawImage(pv, 0, 0); const im = cx.getImageData(0, 0, cr.width, cr.height), k = im.data.slice(0, 3);
  const keys = [k, ...[1, .8, .65, .5].map(m => [.5 * 255 * m, .78 * 255 * m, .46 * 255 * m])]; // the sky backdrop and the preview's green stand
  for (let i = 0; i < im.data.length; i += 4) for (const q of keys) if (Math.abs(im.data[i] - q[0]) < 7 && Math.abs(im.data[i + 1] - q[1]) < 7 && Math.abs(im.data[i + 2] - q[2]) < 7) im.data[i + 3] = 0;
  cx.putImageData(im, 0, 0);
  const make = (S, safe) => {
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    const sky = g.createLinearGradient(0, 0, 0, S); sky.addColorStop(0, '#7cc8ff'); sky.addColorStop(.62, '#c4ecff'); sky.addColorStop(.62, '#78c058'); sky.addColorStop(1, '#4f9a3a');
    g.fillStyle = sky; g.fillRect(0, 0, S, S);
    const u = S * safe / 100; // the drawing lives in the middle "safe" box
    // a round sun, like the game's
    g.fillStyle = '#ffe58a'; g.beginPath(); g.arc(S / 2 + u * .3, S / 2 - u * .3, u * .1, 0, 7); g.fill();
    // a round grassy hill (not a cube: a grass cube is another game's famous icon), its top painted with the game's own grass tile
    const pat = document.createElement('canvas'); pat.width = pat.height = 16; pat.getContext('2d').drawImage(atlas, 0, 0, 16, 16, 0, 0, 16, 16);
    const hx = S / 2, hy = S / 2 + u * .22, rx = u * .44, ry = u * .16;
    g.fillStyle = '#3f7f2f'; g.beginPath(); g.ellipse(hx, hy + u * .03, rx, ry, 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(hx, hy, rx, ry, 0, 0, 7); g.clip(); const P = g.createPattern(pat, 'repeat'); P.setTransform(new DOMMatrix().scale(u / 160)); g.fillStyle = P; g.fillRect(0, 0, S, S); g.restore();
    const x0 = 0, y0 = hy - u * .12, h = 0;
    // the critter standing on top
    const cw = u * .74; g.drawImage(cr, 0, 0, cr.width, cr.height, S / 2 - cw / 2, hy + u * .04 - cw * .8, cw, cw);
    return c.toDataURL('image/png') };
  return { i192: make(192, 100), i512: make(512, 100), m512: make(512, 76) };
});
for (const [k, f] of [['i192', 'icon-192.png'], ['i512', 'icon-512.png'], ['m512', 'icon-maskable-512.png']]) writeFileSync(join(ROOT, f), Buffer.from(out[k].split(',')[1], 'base64'));
console.log('icons written'); await b.close();
