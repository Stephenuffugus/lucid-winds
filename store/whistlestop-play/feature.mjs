/* Whistlestop feature graphic 1024 x 500: the game itself at a 1024 x 500 view (device scale 2, then scaled down),
   a puzzle part way through its own answer, the buttons hidden, and the name set the way the title screen sets it
   (weight 800, letter spacing .12em, cream with the title's own shadow) in Roboto, which is what a phone draws for
   the game's system font. Run with the repo served: node store/whistlestop-play/feature.mjs <url> <puzzle> <secs> */
import { createRequire } from 'module';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const HERE = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(HERE, '../../package.json'));
const puppeteer = require('puppeteer');
const url = process.argv[2] || 'http://127.0.0.1:8947/satellites/whistlestop/';
const PZ = +(process.argv[3] || 7), SECS = +(process.argv[4] || 3), SHIFT = +(process.argv[5] || 0);
const ROBOTO = 'https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--force-color-profile=srgb'] });
const p = await b.newPage();
await p.evaluateOnNewDocument((u) => { const add = () => { const s = document.createElement('style'); s.textContent = "@font-face{font-family:'Trebuchet MS';src:url(" + u + ") format('woff2');font-weight:100 900}"; document.head.appendChild(s); }; if (document.head) add(); else document.addEventListener('DOMContentLoaded', add); }, ROBOTO);
await p.setViewport({ width: 1024 - SHIFT, height: 500, deviceScaleFactor: 2 });
await p.goto(url, { waitUntil: 'networkidle2', referer: 'android-app://com.skywolfstudio.whistlestop/' });
await new Promise(r => setTimeout(r, 1500));
await p.evaluate((n) => WHISTLESTOP_TEST.puzzle(n), PZ); await new Promise(r => setTimeout(r, 4200));
const steps = await p.evaluate(() => WHISTLESTOP_TEST.state().puzzle.solution.map(f => ({ atS: f.atS, piece: f.piece, to: f.to })));
for (const f of steps) if (f.atS < 0.5) { const at = await p.evaluate((f) => { const st = WHISTLESTOP_TEST.state(), nid = st.g.pieces[f.piece].nodes[0]; const j = WHISTLESTOP_TEST.junctions().find(x => x.node === nid); return j && j.lever !== f.to ? j.screen : null; }, f); if (at) await p.mouse.click(at.x, at.y); }
await p.click('#btnWhistle'); await p.evaluate((d) => WHISTLESTOP_TEST.advance(d), SECS);
await p.addStyleTag({ content: '#chrome,#hint,#toast{visibility:hidden!important}' });
await new Promise(r => setTimeout(r, 600));
const board = await p.screenshot({ encoding: 'base64' });
const q = await b.newPage(); await q.setViewport({ width: 1024, height: 500, deviceScaleFactor: 1 });
await q.setContent(`<style>@font-face{font-family:R;src:url(${ROBOTO}) format('woff2');font-weight:100 900}
*{margin:0}body{width:1024px;height:500px;overflow:hidden;position:relative;background:#6E5232}
img{position:absolute;right:0;top:0;width:${1024 - SHIFT}px;height:500px}
.t{position:absolute;left:40px;top:186px;font:800 52px/1 R;letter-spacing:.12em;color:#FBF3E2;text-shadow:0 2px 6px rgba(60,40,18,.75)}
.s{position:absolute;left:42px;top:256px;font:500 23px/1.35 R;color:#FBF3E2;text-shadow:0 1px 4px rgba(60,40,18,.75)}</style>
<img src="data:image/png;base64,${board}"><div class="t">WHISTLESTOP</div><div class="s">Flip the switches. Pull the whistle.<br>Get every train home.</div>`, { waitUntil: 'networkidle0' });
await q.evaluate(() => document.fonts.ready);
await q.screenshot({ path: join(HERE, 'feature-graphic-1024x500.png') });
await b.close();
