/* Doohickey raw shots for the Play kit (14 Nov 2026). Serve the repo root on 127.0.0.1:8947, then node dh-shoot.mjs.
   A 915 x 412 phone held sideways at device scale 2.1 (1922 x 865), loaded with an android-app:// referer header (the game's inTWA test does not see it), fresh profile, Roboto for the
   game's system font (this box has none). Every level places the
   level's own authored answer with the game's DOOHICKEY_TEST.solution() hook (the parts a player would drag), then GO
   is tapped and the clock stepped with DOOHICKEY_TEST.advance (the real physics). */
import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/doohickey/';
const ROBOTO='https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const W=+(process.env.DH_W||915), H=+(process.env.DH_H||412);
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb']});
const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s); }; if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await p.setViewport({width:W,height:H,deviceScaleFactor:+(process.env.DH_DPR||2.1),isMobile:true,hasTouch:false});
await p.goto('http://127.0.0.1:8947/satellites/doohickey/',{waitUntil:'networkidle2',referer:'android-app://com.skywolfstudio.doohickey/'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async n=>{ await p.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
await p.evaluate(()=>document.fonts.ready); await wait(2500); await shot('d-title');
await p.click('#btnPlay'); await wait(1200); await shot('d-list0');
const n = await p.evaluate(()=>DOOHICKEY_TEST.levelCount()); console.log('levels', n);
await p.click('#levelList .card, #levelList button'); await wait(2500); await shot('d-l0-board');
for (let i=0;i<n;i++){
  if(i>0){ await p.click('#btnNext'); await wait(2500); await shot('d-l'+i+'-board'); }
  await p.evaluate(()=>DOOHICKEY_TEST.solution()); await wait(600); await shot('d-l'+i+'-built');
  await p.click('#btnGo'); await wait(100); let t=0;
  for (const d of [0.8, 0.7, 0.7, 0.8]) { await p.evaluate(d=>DOOHICKEY_TEST.advance(d), d); t+=d; await wait(350); if(!(await p.evaluate(()=>DOOHICKEY_TEST.result()))) await shot('d-l'+i+'-run'+t.toFixed(1)); }
  await p.evaluate(()=>DOOHICKEY_TEST.advance(12)); await wait(2200); await shot('d-l'+i+'-end');
  console.log('l'+i, JSON.stringify(await p.evaluate(()=>DOOHICKEY_TEST.result())));
}
await p.click('#btnWinMenu'); await wait(1200); await shot('d-after-menu');
await p.evaluate(()=>DOOHICKEY_TEST.showScreen('Select')); await wait(1000); await shot('d-list');
console.log('errors',errs); await b.close();
