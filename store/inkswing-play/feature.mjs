/* Inkswing feature graphic 1024 x 500: two of the game's own kept drawings, cut from the raw captures of this kit
   (raw/4-c-bare.png and raw/6-d-bare.png, the paper only, rig hidden), on the game's ink dark ground, with INKSWING in
   Roboto (what a phone draws for its system font) in the brass of the bob, and the game's own menu line.
   Run: node store/inkswing-play/feature.mjs */
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(join(HERE, '../../package.json'))('puppeteer');
const ROBOTO = 'https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const img = f => 'data:image/png;base64,' + readFileSync(join(HERE, 'raw', f)).toString('base64');
/* the paper sits at x 38..318, y 108..455 css px of the 412 x 641 view (measured on the shot); the raw is 2.62136x */
const k = 2.62136, P = { x: 38 * k, y: 108 * k, w: 280 * k, h: 347 * k };
const tile = f => `<div style="width:270px;height:335px;overflow:hidden;position:relative;border-radius:6px;box-shadow:0 18px 40px -16px #000">
  <img src="${img(f)}" style="position:absolute;width:${1080 * 270 / P.w}px;left:${-P.x * 270 / P.w}px;top:${-P.y * 270 / P.w}px"></div>`;
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
await q.setContent(`<style>@font-face{font-family:R;src:url(${ROBOTO}) format('woff2');font-weight:100 900}
*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#151A2B;font-family:R}
.row{position:absolute;right:36px;top:82px;display:flex;gap:22px}
.t{position:absolute;left:48px;top:186px;font-weight:800;font-size:46px;letter-spacing:.08em;color:#C9A24B}
.s{position:absolute;left:50px;top:258px;width:300px;font-size:22px;line-height:1.4;color:#F0E8D5}</style>
<div class="row">${tile('4-c-bare.png')}${tile('6-d-bare.png')}</div><div class="t">INKSWING</div><div class="s">Throw the pendulum. Keep the drawing.</div>`, { waitUntil: 'networkidle0' });
await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') }); await b.close();
