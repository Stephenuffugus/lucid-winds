/* Marrowdeep feature graphic 1024 x 500: two real screens from the game's own walk (raw/4, a surging WITS check, and
   raw/5, the boss The Iron Sluice), cropped to their cards, with MARROWDEEP set as the title sets it (wide tracked
   capitals, bone on near black) in Roboto and the title's own line. Run: node store/marrowdeep-play/feature.mjs */
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(join(HERE, '../../package.json'))('puppeteer');
const ROBOTO = 'https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const img = f => 'data:image/png;base64,' + readFileSync(join(HERE, 'raw', f)).toString('base64');
const k = 2.62136;
/* crops as fractions of the raw (read off the shots): the surge card with its line, and the boss sheet */
const crop = (f, fx, fy, fw, fh, W) => `<div style="width:${W}px;height:${Math.round(W * fh * 1680 / (fw * 1080))}px;overflow:hidden;position:relative;border-radius:10px">
  <img src="${img(f)}" style="position:absolute;max-width:none;width:${W / fw}px;left:${-fx * W / fw}px;top:${-fy * 1680 * W / (fw * 1080)}px"></div>`;
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500 });
await q.setContent(`<style>@font-face{font-family:R;src:url(${ROBOTO}) format('woff2');font-weight:100 900}
*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#0c0a10;font-family:R}
.row{position:absolute;right:24px;top:58px;display:flex;gap:18px;align-items:center}
.t{position:absolute;left:44px;top:196px;font-weight:800;font-size:42px;letter-spacing:.16em;color:#E8DFCB}
.s{position:absolute;left:46px;top:254px;width:300px;font-size:20px;line-height:1.45;color:#8C8597}</style>
<div class="row">${crop('4-A-result-surge.png', 0.04, 0.22, 0.92, 0.58, 300)}${crop('5-A-boss-r1-assigned.png', 0.0, 0.08, 1.0, 0.66, 300)}</div>
<div class="t">MARROWDEEP</div><div class="s">Bone and salt under the world, and the dice you send down into it.</div>`, { waitUntil: 'networkidle0' });
await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') }); await b.close();
