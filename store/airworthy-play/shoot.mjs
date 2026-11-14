/* Airworthy raw shots for the Play kit (14 Nov 2026), play-queue-next5 0ce9441e2 served from /tmp/kits-serve on 8947.
   412 x 641 at device scale 2.62136, fresh profile, Roboto for the system font, an android-app:// referer header (the
   game has no inTWA test). Throws are real mouse pulls on the field (down, pull back, let go); the flight then runs in
   real time. Screens are reached by tapping the game's buttons. */
import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/airworthy/';
const ROBOTO='https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb']});
const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900} @font-face{font-family:'Avenir Next';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s); }; if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await p.setViewport({width:412,height:641,deviceScaleFactor:2.62136,isMobile:true});
await p.goto('http://127.0.0.1:8947/satellites/airworthy/',{waitUntil:'load',referer:'android-app://com.skywolfstudio.airworthy/'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async n=>{ await p.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
const click=async s=>{ await p.click(s); await wait(1000); };
await wait(3000); await shot('a-title');
await click('#btnFly'); await wait(1500); await shot('a-field');
async function pull(name, dx, dy, flyShots){
  const h=await p.evaluate(()=>AIRWORTHY_TEST.home()); const x0=h.x+60, y0=h.y;
  await p.mouse.move(x0,y0); await p.mouse.down(); await p.mouse.move(x0+dx,y0+dy,{steps:15}); await wait(300); await shot(name+'-pull');
  await p.mouse.up();
  for(const t of flyShots){ await wait(t); await shot(name+'-fly'+t); }
  for(let i=0;i<40;i++){ if(await p.evaluate(()=>document.getElementById('resultCard').classList.contains('on'))) break; await wait(500); }
  await wait(800); await shot(name+'-result'); console.log(name, JSON.stringify(await p.evaluate(()=>AIRWORTHY_TEST.result())));
}
await pull('a-gym1', -90, 60, [700, 1000]);
await click('#btnAgain'); await pull('a-gym2', -110, 40, [900]);
/* the trim screen */
await click('#btnTrim'); await shot('a-trim'); await click('#btnTrimDone'); await wait(500);
await p.evaluate(()=>{ const r=document.getElementById('resultCard'); if(r) r.classList.remove('on'); });
/* the other courses: tap a course chip if the field has them */
const courses=await p.evaluate(()=>[...document.querySelectorAll('[data-course]')].map(e=>e.getAttribute('data-course')+(e.offsetParent?'':'(hidden)'))); console.log('courses', courses);
await click('#btnBack'); await wait(800); await shot('a-title2');
for(const c of ['yard','canyon','stadium']){ const ok=await p.evaluate(c=>{ const e=document.querySelector('[data-course="'+c+'"]'); if(e&&e.offsetParent){ e.click(); return true;} return false; },c); console.log('course',c,ok); if(ok){ await wait(800); await click('#btnFly'); await wait(1200); await shot('a-'+c); await pull('a-'+c, -100, 55, [1200]); await click('#btnBack'); } }
await click('#btnWorkshop'); await wait(1200); await shot('a-workshop'); await click('#btnShopNext').catch(()=>{}); await wait(800); await shot('a-workshop2'); await click('#btnShopBack').catch(()=>{});
await p.evaluate(()=>AIRWORTHY_TEST.closeAll && 0);
await p.goto('http://127.0.0.1:8947/satellites/airworthy/',{waitUntil:'load'}); await wait(2500);
await click('#btnTunnel'); await wait(1500); await shot('a-tunnel'); await click('#btnTunFly').catch(()=>{}); await wait(2000); await shot('a-tunnel-fly');
await p.goto('http://127.0.0.1:8947/satellites/airworthy/',{waitUntil:'load'}); await wait(2500);
await click('#btnChallenges'); await wait(1000); await shot('a-challenges');
await p.goto('http://127.0.0.1:8947/satellites/airworthy/',{waitUntil:'load'}); await wait(2500);
await click('#btnHangar'); await wait(1000); await shot('a-hangar');
console.log('errors',errs); await b.close();
