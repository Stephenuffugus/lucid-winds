/* Inkswing raw shots for the Play kit (14 Nov 2026), against play-queue-next5 served from /tmp/kits-serve on 8947.
   412 x 641 at device scale 2.62136, fresh profile, Roboto for the system font. The bob is THROWN with a real mouse
   drag (grab, swing, let go); the clock of the swing is then run forward with the game's own INKSWING_TEST.advance (the
   real pendulum, the method of its tools/shots.mjs); FINISH, KEEP, the ink rail, the rig chip, the menu are tapped.
   Rigs past The Single are opened the honest way: by keeping drawings until the game unlocks them. */
import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/inkswing/';
const ROBOTO='https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb']});
const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900} @font-face{font-family:'Avenir Next';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s); }; if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await p.setViewport({width:412,height:641,deviceScaleFactor:2.62136,isMobile:true});
await p.goto('http://127.0.0.1:8947/satellites/inkswing/',{waitUntil:'load',referer:'android-app://com.skywolfstudio.inkswing/'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async n=>{ await p.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
await wait(3000); await shot('i-first');
async function throwBob(dx,dy){ const b0=await p.evaluate(()=>INKSWING_TEST.penScreen()); await p.mouse.move(b0.x,b0.y); await p.mouse.down();
  await p.mouse.move(b0.x+dx*0.5,b0.y+dy*0.5,{steps:6}); await p.mouse.move(b0.x+dx,b0.y+dy,{steps:4}); await p.mouse.up(); }
const vis=async id=>p.evaluate(id=>{ const e=document.getElementById(id); return !!e && !e.hidden && e.offsetParent!==null; },id);
async function draw(name, throws, ink, secs){
  if(ink){ await p.click('#ink-'+ink).catch(()=>{}); await wait(400); }
  for(const [dx,dy,t] of throws){ await throwBob(dx,dy); await wait(300); await p.evaluate(s=>INKSWING_TEST.advance(s), t); await wait(300); }
  await p.evaluate(s=>INKSWING_TEST.advance(s), secs*0.4); await wait(600); await shot(name+'-mid');
  await p.evaluate(s=>INKSWING_TEST.advance(s), secs*0.6); await wait(600);
  if(await vis('btnFinish')) { await p.click('#btnFinish'); await wait(1000); }
  await shot(name+'-done');
  await p.click('#btnRigHide'); await wait(700); await shot(name+'-bare'); await p.click('#btnRigHide'); await wait(500);
}
const keep=async()=>{ if(await vis('btnKeep')){ await p.click('#btnKeep'); await wait(1200);} if(await vis('btnTear')){ await p.click('#btnTear'); await wait(700); await p.click('#btnTear'); await wait(1200);} await shot('i-after-keep'); };
await draw('i-a',[[-110,60,0.1]],null,24); await keep();
await draw('i-b',[[90,90,0.1]],'oxblood',24); await keep();
await draw('i-c',[[-60,-100,0.1],[100,40,8]],'indigo',28); await keep();
console.log('folio', await p.evaluate(()=>INKSWING_TEST.folio().length));
await p.click('#rigChip'); await wait(1000); await shot('i-rigs');
const clickCrossed=()=>p.evaluate(()=>{ const c=[...document.querySelectorAll('button,.card')].find(e=>/Crossed/.test(e.textContent)&&e.offsetParent); if(c){ c.click(); return true;} return false; }); const okc=await clickCrossed(); await wait(500); await clickCrossed(); console.log('crossed',okc); await wait(600); await shot('i-rig-crossed');
await p.click('#btnRigBack').catch(()=>{}); await wait(800);
await draw('i-d',[[-120,70,0.1]],'verdigris',30); await keep();
await draw('i-e',[[110,-60,0.1],[-90,80,10]],'sepia',30); await keep();
await p.click('#btnMenu'); await wait(700); await shot('i-menu'); await p.click('#btnFolio'); await wait(4000); await shot('i-folio'); console.log('folio dom', await p.evaluate(()=>document.getElementById('scrFolio') ? document.getElementById('scrFolio').innerHTML.length : -1));
await p.click('#btnFolioBack').catch(()=>{}); await wait(600);
await p.click('#btnMenu'); await wait(700); await p.click('#btnPoster'); await wait(1500); await shot('i-poster');
await p.click('#btnPosterBack').catch(()=>{}); await wait(600);
await p.click('#btnMenu'); await wait(700); await p.click('#btnDaily'); await wait(2000); await shot('i-daily');
console.log('rig now', await p.evaluate(()=>INKSWING_TEST.sheet().rig), 'folio', await p.evaluate(()=>INKSWING_TEST.folio().length));
console.log('errors',errs); await b.close();
