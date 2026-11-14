/* Bandit's Box feature graphic 1024 x 500: the game's own raccoon (the #coon SVG lifted from the running page) and the
   game's own toy shelf icons, the name in Nunito (the first web font in the game's own --round stack).
   Run with the game served: node store/bandits-box-play/feature.mjs http://127.0.0.1:<port>/satellites/bandits-box/ */
import { createRequire } from 'module';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(HERE, '../../package.json'));
const puppeteer = require('puppeteer');
const url = process.argv[2] || 'http://127.0.0.1:8947/satellites/bandits-box/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const p = await b.newPage(); await p.setViewport({ width: 412, height: 800, deviceScaleFactor: 1 });
await p.goto(url, { waitUntil: 'networkidle2', referer: 'android-app://com.skywolfstudio.banditsbox/' });
await p.mouse.click(206, 320); await new Promise(r => setTimeout(r, 1200));
const art = await p.evaluate(() => {
  const c = document.querySelector('#coon'); const r = c.getBoundingClientRect();
  const icons = [...document.querySelectorAll('#homeGrid .card svg')].map(s => s.outerHTML);
  return { w: r.width, h: r.height, icons };
});
/* the raccoon is styled by the page's own CSS, so it is captured in place on a transparent page, not lifted as markup */
await p.addStyleTag({ content: '*{background:transparent!important;box-shadow:none!important} .topbar,.hint,#coonHint,[class*=strip],nav{visibility:hidden!important}' });
await p.setViewport({ width: 412, height: 800, deviceScaleFactor: 2 }); await new Promise(r => setTimeout(r, 800));
const el = await p.$('#coon');
art.coon = '<img src="data:image/png;base64,' + (await el.screenshot({ omitBackground: true, encoding: 'base64' })) + '" style="width:100%;height:100%;object-fit:contain">';
const pick = [3, 5, 2, 11, 6, 14, 9, 16].map(i => art.icons[i]).filter(Boolean);
const html = `<meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;900&display=block">
<style>*{margin:0;box-sizing:border-box}body{width:1024px;height:500px;overflow:hidden;position:relative;
background:radial-gradient(70% 90% at 72% 40%,#3a3348 0%,#272233 38%,#1B1822 75%);font-family:Nunito,sans-serif;color:#EDE6DB}
#coonBox{position:absolute;right:-10px;top:10px;width:440px;height:490px}#coonBox svg{width:100%!important;height:100%!important}
.t{position:absolute;left:64px;top:118px;font-weight:900;font-size:88px;line-height:1;letter-spacing:-.01em}
.s{position:absolute;left:68px;top:236px;font-weight:600;font-size:30px;color:#9A92A8}
.row{position:absolute;left:62px;top:322px;display:flex;gap:12px}
.row div{width:54px;height:54px;border-radius:16px;background:#312B40;display:flex;align-items:center;justify-content:center}
.row svg{width:38px;height:38px}</style>
<div id="coonBox">${art.coon}</div><div class="t">Bandit's Box</div><div class="s">A quiet box of fidget toys</div>
<div class="row">${pick.map(s => '<div>' + s + '</div>').join('')}</div>`;
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
await q.setContent(html, { waitUntil: 'networkidle0' }); await q.evaluate(() => document.fonts.ready);
await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') });
console.log('icons found', art.icons.length, 'coon', art.w, art.h);
await b.close();
