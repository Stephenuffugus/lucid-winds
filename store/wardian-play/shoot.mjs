/* Wardian raw shots for the Play kit (14 Nov 2026). Serve the repo root on 127.0.0.1:8947, then node wd-shoot.mjs.
   A 412 x 641 phone view at device scale 2.62136 (1080 x 1680), loaded with an android-app:// referer header (the game's inTWA test does not see it), fresh profile.
   Time: the jar runs on the phone's clock. The game's own WARDIAN_TEST.advance(n, 'twoDay') runs n real ten minute
   ticks of the same simulation the jar runs while you are away (misting every two days, the 'twoDay' policy its own
   sim.js tests), and setHour(h) moves the jar's clock to an hour of today. Nothing is placed by hand: every plant and
   bug in these shots arrived through the simulation. Mists are real taps on the jar's mist gesture where noted. */
import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/wardian/';
const ROBOTO='https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb']});
const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s); }; if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await p.setViewport({width:412,height:641,deviceScaleFactor:2.62136,isMobile:true});
await p.goto('http://127.0.0.1:8947/satellites/wardian/',{waitUntil:'load',timeout:60000,referer:'android-app://com.skywolfstudio.wardian/'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async n=>{ await p.screenshot({path:OUT+n+'.png'}); console.log('shot',n, JSON.stringify(await p.evaluate(()=>{ const g=WARDIAN_TEST.state(); return {day:document.getElementById('chipDay').textContent, plants:g.plants.length, agents:g.agents.length, spores:g.spores}; }))); };
await wait(3000); await p.evaluate(()=>WARDIAN_TEST.setHour(10)); await wait(3000); await shot('v-fresh');
const age=async (ticks,h,name)=>{ await p.evaluate((t)=>WARDIAN_TEST.advance(t,'twoDay'),ticks); await p.evaluate(h=>WARDIAN_TEST.setHour(h),h); await wait(4000); if(name) await shot(name); };
await age(1008,10,'v-week');
/* the player spends the spores the jar gathered: real taps in the pouch, then on the soil */
await p.evaluate(()=>WARDIAN_TEST.openPouch()); await wait(1000);
for(const k of ['vine','mushroom','dewsprout','moss','moss']){ await p.evaluate(k=>{ const b=document.querySelector('button[data-buy="seed:'+k+'"]'); if(b) b.click(); },k); await wait(400); }
for(const f of ['warmstone','shell']){ await p.evaluate(f=>{ const b=document.querySelector('button[data-buy="found:'+f+'"]'); if(b && !b.disabled) b.click(); },f); await wait(400); }
await shot('v-pouch');
await p.evaluate(()=>WARDIAN_TEST.closeScreens()); await wait(800);
const plantAt=async (k,gx)=>{ const ok=await p.evaluate(k=>{ const b=document.querySelector('#pouchBar button[data-plant="'+k+'"]'); if(b){ b.click(); return true;} return false; },k); if(!ok) return;
  await wait(300); const pt=await p.evaluate(gx=>WARDIAN_TEST.toScreen(gx*10, WARDIAN_TEST.soilY(gx*10)+3),gx); await p.mouse.click(pt.x,pt.y); await wait(500); };
await plantAt('vine',3); await plantAt('mushroom',11); await plantAt('dewsprout',19); await plantAt('moss',5); await plantAt('moss',21);
await wait(2500); await shot('v-planted');
await age(1008,10,'v-2weeks');
await age(1008,10,'v-3weeks');
await age(1008,11,'v-month');
await p.evaluate(()=>WARDIAN_TEST.setHour(19)); await wait(4000); await shot('v-month-dusk');
await p.evaluate(()=>WARDIAN_TEST.setHour(23)); await wait(4000); await shot('v-month-night');
await p.evaluate(()=>{ WARDIAN_TEST.setHour(9); WARDIAN_TEST.clearCooldown(); }); await wait(2500);
const r=await p.evaluate(()=>{ const c=document.querySelector('canvas'); const b=c.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height*0.25,h:b.height}; });
await p.mouse.move(r.x,r.y); await p.mouse.down(); await p.mouse.move(r.x,r.y+r.h*0.35,{steps:12}); await p.mouse.up(); await wait(350); await shot('v-mist');
await wait(3000);
await p.evaluate(()=>{ WARDIAN_TEST.setHour(11); WARDIAN_TEST.openJournal(); }); await wait(1500); await shot('v-journal');
console.log('species', JSON.stringify(await p.evaluate(()=>{ const g=WARDIAN_TEST.state(); const c={}; g.plants.forEach(x=>c[x.sp]=(c[x.sp]||0)+1); g.agents.forEach(x=>c[x.sp]=(c[x.sp]||0)+1); return {c, moss:g.moss.filter(Boolean).length, props:g.props.length}; })));
console.log('errors',errs); await b.close();
