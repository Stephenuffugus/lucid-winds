/* Wardian feature graphic 1024 x 500: the game's own jar, grown by the game's simulation for four weeks of ticks
   (WARDIAN_TEST.advance, the twoDay mist policy) at evening, captured at a 520 x 500 view, with WARDIAN in Noto Serif
   (what a phone draws for the game's ui-serif) and the game's own line. Run with the repo served:
   node store/wardian-play/feature.mjs <url> */
import { createRequire } from 'module';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(join(HERE, '../../package.json'))('puppeteer');
const url = process.argv[2] || 'http://127.0.0.1:8947/satellites/wardian/';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const p = await b.newPage(); await p.setViewport({ width: 520, height: 500, deviceScaleFactor: 2 });
await p.goto(url, { waitUntil: 'load', timeout: 60000, referer: 'android-app://com.skywolfstudio.wardian/' });
const wait = ms => new Promise(r => setTimeout(r, ms));
await wait(2500);
await p.evaluate(() => WARDIAN_TEST.advance(4032, 'twoDay')); await p.evaluate(() => WARDIAN_TEST.setHour(19)); await wait(4500);
await p.addStyleTag({ content: '#chipDay,#btnMenu,#btnPhoto,.hint,#hint,[class*=hint]{visibility:hidden!important}' }); await wait(600);
const jar = await p.screenshot({ encoding: 'base64' });
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
await q.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;700&display=block">
<style>*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#17120E;font-family:'Noto Serif',serif;color:#EFE6D2}
img{position:absolute;right:0;top:0;width:520px;height:500px}
.t{position:absolute;left:56px;top:176px;font-weight:700;font-size:58px;letter-spacing:.14em;color:#C9A24B}
.s{position:absolute;left:58px;top:262px;width:400px;font-size:22px;line-height:1.45}</style>
<img src="data:image/png;base64,${jar}"><div class="t">WARDIAN</div><div class="s">A sealed jar that grows on your time. Nothing in it can die.</div>`, { waitUntil: 'networkidle0' });
await q.evaluate(() => document.fonts.ready);
await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') });
await b.close();
