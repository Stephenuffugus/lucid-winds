/* Doohickey feature graphic 1024 x 500: the game's own board (a sandbox machine running, buttons hidden) captured at a
   600 x 500 view on the right, and the name set as the title screen sets it (weight 800, letter spacing .10em, ink on
   paper) in Roboto, what a phone draws for the game's system font, with the title screen's own line under it.
   Run with the repo served: node store/doohickey-play/feature.mjs <url> */
import { createRequire } from 'module';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(join(HERE, '../../package.json'))('puppeteer');
const url = process.argv[2] || 'http://127.0.0.1:8947/satellites/doohickey/';
const ROBOTO = 'https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const p = await b.newPage();
await p.setViewport({ width: 600, height: 500, deviceScaleFactor: 2 });
await p.goto(url, { waitUntil: 'networkidle2', referer: 'android-app://com.skywolfstudio.doohickey/' });
const wait = ms => new Promise(r => setTimeout(r, ms));
await wait(1500); await p.click('#btnSandbox'); await wait(800); await p.click('#slotList .card'); await wait(1200);
await p.evaluate(() => { const D = Math.PI / 180; DOOHICKEY_TEST.place([
  { type: 'marble', x: 90, y: 60 }, { type: 'plank', x: 140, y: 110, rot: 22 * D }, { type: 'plank', x: 260, y: 170, rot: 18 * D }, { type: 'seesaw', x: 380, y: 250, rot: 20 * D },
  { type: 'domino', x: 470, y: 390 }, { type: 'domino', x: 492, y: 390 }, { type: 'domino', x: 514, y: 390 }, { type: 'domino', x: 536, y: 390 }, { type: 'domino', x: 558, y: 390 }, { type: 'domino', x: 580, y: 390 }, { type: 'domino', x: 602, y: 390 },
  { type: 'fan', x: 120, y: 330 }, { type: 'balloon', x: 230, y: 330 }, { type: 'marble', x: 620, y: 120 }, { type: 'plank', x: 660, y: 170, rot: -15 * D }, { type: 'cat', x: 330, y: 395 }]); });
await wait(500); await p.click('#btnGo'); await p.evaluate(() => DOOHICKEY_TEST.advance(1.6)); await wait(400);
await p.addStyleTag({ content: '#chrome,#toast{visibility:hidden!important}' }); await wait(300);
const board = await p.screenshot({ encoding: 'base64' });
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
await q.setContent(`<style>@font-face{font-family:R;src:url(${ROBOTO}) format('woff2');font-weight:100 900}
*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#F4EBD3}
img{position:absolute;right:0;top:0;width:600px;height:500px}
.t{position:absolute;left:44px;top:190px;font:800 54px/1 R;letter-spacing:.10em;color:#2C2418}
.s{position:absolute;left:46px;top:262px;width:360px;font:400 22px/1.45 R;color:#2C2418}</style>
<img src="data:image/png;base64,${board}"><div class="t">DOOHICKEY</div><div class="s">Build something needlessly complicated. Watch it almost work.</div>`, { waitUntil: 'networkidle0' });
await q.evaluate(() => document.fonts.ready);
await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') });
await b.close();
