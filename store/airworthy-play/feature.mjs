/* Airworthy feature graphic 1024 x 500: the game's own Canyon at a 600 x 500 view (device scale 2), a real pull and
   release, captured 1.2 s into the flight with the top bar hidden; AIRWORTHY and the title screen's own line in Roboto.
   Run with play-queue-next5 served: node store/airworthy-play/feature.mjs <url> */
import { createRequire } from 'module';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(join(HERE, '../../package.json'))('puppeteer');
const url = process.argv[2] || 'http://127.0.0.1:8947/satellites/airworthy/';
const ROBOTO = 'https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const p = await b.newPage(); await p.setViewport({ width: 600, height: 500, deviceScaleFactor: 2 });
await p.goto(url, { waitUntil: 'load' }); const wait = ms => new Promise(r => setTimeout(r, ms)); await wait(2500);
await p.click('[data-course="canyon"]'); await wait(600); await p.click('#btnFly'); await wait(1500);
const h = await p.evaluate(() => AIRWORTHY_TEST.home()); await p.mouse.move(h.x + 60, h.y); await p.mouse.down();
await p.mouse.move(h.x - 40, h.y + 55, { steps: 15 }); await p.mouse.up(); await wait(1200);
await p.addStyleTag({ content: '#btnBack,#btnMenu,#hud,.hud,#topCard,#resultCard{visibility:hidden!important}' });
const shot = await p.screenshot({ encoding: 'base64' });
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
await q.setContent(`<style>@font-face{font-family:R;src:url(${ROBOTO}) format('woff2');font-weight:100 900}
*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#EFE9DC;font-family:R}
img{position:absolute;right:0;top:0;width:600px;height:500px}
.t{position:absolute;left:46px;top:186px;font-weight:800;font-size:50px;letter-spacing:.08em;color:#33302A}
.s{position:absolute;left:48px;top:254px;width:340px;font-size:23px;line-height:1.4;color:#33302A}</style>
<img src="data:image/png;base64,${shot}"><div class="t">AIRWORTHY</div><div class="s">Every crease counts. Fold it, throw it, trim it.</div>`, { waitUntil: 'networkidle0' });
await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') }); await b.close();
