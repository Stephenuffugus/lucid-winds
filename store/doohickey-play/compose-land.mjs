/* Doohickey's landscape store shots, 1920 x 1080: a headline band over a real capture of the game held sideways
   (raw 1922 x 865 from shoot.mjs), in the kit's colours. tools/store-kit/compose.mjs only makes portrait shots.
   Run: node store/doohickey-play/compose-land.mjs store/doohickey-play/kit.json */
import { readFileSync } from 'fs';
import { join, dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const puppeteer = createRequire(join(ROOT, 'package.json'))('puppeteer');
const K = JSON.parse(readFileSync(join(ROOT, process.argv[2]), 'utf8')), C = K.colors;
const ROBOTO = 'https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
for (const s of K.shots) {
  const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  const img = 'data:image/png;base64,' + readFileSync(join(ROOT, s.src)).toString('base64');
  await p.setContent(`<style>@font-face{font-family:R;src:url(${ROBOTO}) format('woff2');font-weight:100 900}
  *{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;overflow:hidden;background:${C.bg};font-family:R}
  .h{height:190px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:88px;color:${C.ink}}
  .w{position:absolute;left:50%;top:205px;transform:translateX(-50%);width:1820px;height:819px;border-radius:26px;overflow:hidden;
     box-shadow:0 0 0 6px ${C.accent}}
  .w img{width:100%;height:100%;object-fit:cover;display:block}</style>
  <div class="h">${s.head}</div><div class="w"><img src="${img}"></div>`, { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(ROOT, K.out, s.out) }); await p.close(); console.log('  ' + s.out);
}
await b.close();
