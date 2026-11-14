/* Windup feature graphic 1024 x 500: the game's own music box at a 560 x 500 view (device scale 2), cranked with real
   drags so a tune is on the comb, the buttons hidden; WINDUP and the game's own menu line ("Punch a song. Crank it.
   Give it away.") in Roboto, what a phone draws for its system font, in the brass of the box.
   Run with play-queue-next5 served: node store/windup-play/feature.mjs <url> */
import { createRequire } from 'module';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(join(HERE, '../../package.json'))('puppeteer');
const url = process.argv[2] || 'http://127.0.0.1:8947/satellites/windup/';
const ROBOTO = 'https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const p = await b.newPage(); await p.setViewport({ width: 560, height: 500, deviceScaleFactor: 2 });
await p.evaluateOnNewDocument(() => { try { sessionStorage.setItem('windup_twa', '1'); } catch (e) {} });
await p.goto(url, { waitUntil: 'load', referer: 'android-app://com.skywolfstudio.windup/' });
const wait = ms => new Promise(r => setTimeout(r, ms)); await wait(2500);
const L = await p.evaluate(() => WINDUP_TEST.layout()); const cx = L.hub.x, cy = L.hub.y, R = 38; let a = 0.9;
await p.mouse.move(cx + R * Math.cos(a), cy + R * Math.sin(a)); await p.mouse.down();
for (let i = 0; i < 100; i++) { a += Math.PI * 2 / 36; await p.mouse.move(cx + R * Math.cos(a), cy + R * Math.sin(a)); await wait(28); }
await p.addStyleTag({ content: '#nameChip,#btnMenu,#btnPunch,#hint,.hint{visibility:hidden!important}' }); await wait(200);
const box = await p.screenshot({ encoding: 'base64' }); await p.mouse.up();
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
await q.setContent(`<style>@font-face{font-family:R;src:url(${ROBOTO}) format('woff2');font-weight:100 900}
*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#2A1D16;font-family:R}
img{position:absolute;right:0;top:0;width:560px;height:500px}
.t{position:absolute;left:52px;top:180px;font-weight:800;font-size:64px;letter-spacing:.12em;color:#C9A227}
.s{position:absolute;left:54px;top:262px;width:420px;font-size:24px;line-height:1.4;color:#EFE3C8}</style>
<img src="data:image/png;base64,${box}"><div class="t">WINDUP</div><div class="s">Punch a song. Crank it. Give it away.</div>`, { waitUntil: 'networkidle0' });
await q.evaluate(() => document.fonts.ready); await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') }); await b.close();
