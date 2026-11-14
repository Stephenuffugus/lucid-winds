/* Strata feature graphic 1024 x 500: the game's own museum hall, holding the five specimens dug in the shot run
   (museum-save.json, the game's own save as shoot-hall.mjs left it), captured at a 640 x 500 view, with STRATA set as
   the title screen sets it (weight 800, letter spacing .16em, bone on rock, its shadow) and the title screen's own line.
   Run with the repo served: node store/strata-play/feature.mjs <url> */
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const puppeteer = createRequire(join(HERE, '../../package.json'))('puppeteer');
const url = process.argv[2] || 'http://127.0.0.1:8947/satellites/strata/';
const SAVE = readFileSync(join(HERE, 'museum-save.json'), 'utf8');
const ROBOTO = 'https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const p = await b.newPage();
await p.evaluateOnNewDocument((s, u) => { try { localStorage.setItem('lw_strata_v1', s); localStorage.setItem('strata_launches', '5'); } catch (e) {}
  const add = () => { const st = document.createElement('style'); st.textContent = "@font-face{font-family:'Trebuchet MS';src:url(" + u + ") format('woff2');font-weight:100 900}"; document.head.appendChild(st); };
  if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); }, SAVE, ROBOTO);
await p.setViewport({ width: 640, height: 500, deviceScaleFactor: 2 });
await p.goto(url, { waitUntil: 'load', timeout: 60000, referer: 'android-app://com.skywolfstudio.strata/' });
const wait = ms => new Promise(r => setTimeout(r, ms));
await wait(2500); await p.click('#btnMuseum'); await wait(3500);
await p.evaluate(() => { const h = document.getElementById('hall'); h.scrollLeft = (h.scrollWidth - h.clientWidth) * 0.5; });
await p.addStyleTag({ content: '.sws-music-chip,#swsMusicChip{display:none!important}' });
await wait(1200);
const shot = await p.screenshot({ encoding: 'base64', clip: { x: 0, y: 70, width: 640, height: 430 } });
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
await q.setContent(`<style>@font-face{font-family:R;src:url(${ROBOTO}) format('woff2');font-weight:100 900}
*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#6E5335}
img{position:absolute;right:0;top:35px;width:640px;height:430px}
.t{position:absolute;left:40px;top:180px;font:800 62px/1 R;letter-spacing:.16em;color:#F4E8CB;text-shadow:0 2px 8px rgba(28,20,10,.8)}
.s{position:absolute;left:44px;top:262px;width:320px;font:400 23px/1.4 R;color:#F4E8CB;text-shadow:0 1px 4px rgba(28,20,10,.8)}</style>
<img src="data:image/png;base64,${shot}"><div class="t">STRATA</div><div class="s">Dig it out. Mount it. Name it. Hang it in your museum.</div>`, { waitUntil: 'networkidle0' });
await q.evaluate(() => document.fonts.ready);
await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') });
await b.close();
