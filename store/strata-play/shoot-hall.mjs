/* Strata raw shots for the Play kit (14 Nov 2026). Serve the repo root on 127.0.0.1:8947, then node st-shoot.mjs.
   A 412 x 641 phone view at device scale 2.62136 (1080 x 1680), loaded with an android-app:// referer header (the game's inTWA test does not see it), fresh profile.
   Real states only: the cliff is cleared with real pointer strokes (as the game's tools/shots.mjs does) or with the
   game's STRATA_TEST.clean/liftAll hooks, which run the game's own brush stroke over a bone; every screen after that is
   reached by tapping the game's own buttons (MOUNT IT, ALL, NAME IT, KEEP IT, a plinth). Sites are chosen by seed with
   STRATA_TEST.site(seed, depth), the same generator DIG calls. */
import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/strata/';
const ROBOTO='https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const W=+(process.env.W||412), H=+(process.env.H||641);
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb']});
const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
/* this box has no Roboto and no colour emoji (the four tool icons are emoji); a Pixel has both */
await p.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s);
  const e=document.createElement('style'); e.textContent="@import url('https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=block'); .tool .gl{font-family:'Noto Color Emoji',sans-serif!important}"; document.head.appendChild(e); };
  if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await p.setViewport({width:W,height:H,deviceScaleFactor:+(process.env.DPR||2.62136),isMobile:true});
await p.goto('http://127.0.0.1:8947/satellites/strata/',{waitUntil:'load',timeout:60000,referer:'android-app://com.skywolfstudio.strata/'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async n=>{ await p.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
const tap=async sel=>{ await p.click(sel); await wait(700); };
await p.evaluate(()=>document.fonts.ready); await wait(2500); await shot('s-title');
const sweep=(pts,dwell)=>p.evaluate(async (pts,dwell)=>{ const cv=document.getElementById('board'); const r=cv.getBoundingClientRect();
  const at=(x,y)=>({pointerId:5,pointerType:'touch',isPrimary:true,bubbles:true,cancelable:true,clientX:r.left+x,clientY:r.top+y});
  cv.dispatchEvent(new PointerEvent('pointerdown',at(pts[0].x,pts[0].y)));
  for(let i=1;i<pts.length;i++){ cv.dispatchEvent(new PointerEvent('pointermove',at(pts[i].x,pts[i].y))); if(dwell) await new Promise(res=>setTimeout(res,dwell)); }
  cv.dispatchEvent(new PointerEvent('pointerup',at(pts[pts.length-1].x,pts[pts.length-1].y))); }, pts, dwell||0);
const line=(a,b,n)=>{ const o=[]; for(let i=0;i<=n;i++) o.push({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}); return o; };
async function brushBone(){
  const bn=await p.evaluate(()=>STRATA_TEST.reachableBone()); if(!bn) return;
  const pts=await p.evaluate(id=>{ const b=STRATA_TEST.boneById(id); return {a:STRATA_TEST.toScreen(b.spine[0].x,b.spine[0].y), z:STRATA_TEST.toScreen(b.spine[b.spine.length-1].x,b.spine[b.spine.length-1].y)}; }, bn.id);
  await sweep(line(pts.a,pts.z,14),22);
  for(let k=0;k<26;k++){ const t0=0.1+(k%3)*0.24, t1=t0+0.3;
    const a2={x:pts.a.x+(pts.z.x-pts.a.x)*t0,y:pts.a.y+(pts.z.y-pts.a.y)*t0-8+(k%5)*4}, z2={x:pts.a.x+(pts.z.x-pts.a.x)*t1,y:pts.a.y+(pts.z.y-pts.a.y)*t1-8+(k%5)*4};
    await sweep(line(a2,z2,6)); }
}
const SITES=[[4242,0,'Penny'],[90210,1,''],[31337,2,'Rosa'],[777,3,''],[5150,1,'']];
let idx=0;
await tap('#btnDig');
for(const [seed,depth,ded] of SITES){
  if(idx>0){ await tap('#btnHallBack'); await tap('#btnDig'); }
  await p.evaluate((s,d)=>STRATA_TEST.site(s,d),seed,depth); await wait(600);
  await p.evaluate(()=>STRATA_TEST.liftAll()); await wait(400);
  await tap('#btnMount'); await wait(800); await tap('#btnPlaceAll'); await wait(500);
  await tap('#btnKeepIt'); if(ded){ await p.click('#dedField'); await p.keyboard.type(ded); }
  await tap('#btnKeep'); idx++;
}
await wait(3800);
for(const x of [0,0.35,0.7,1]){ await p.evaluate(x=>{ const h=document.getElementById('hall'); h.scrollLeft=(h.scrollWidth-h.clientWidth)*x; },x); await wait(900); await shot('s-hallscroll-'+x); }
const plinths=await p.evaluate(()=>document.querySelectorAll('#hall .plinth').length); console.log('plinths',plinths);
await p.evaluate(()=>{ const h=document.getElementById('hall'); h.scrollLeft=(h.scrollWidth-h.clientWidth)*0.35; }); await wait(600);
await p.evaluate(()=>document.querySelectorAll('#hall .plinth')[2].click()); await wait(1500); await shot('s-placard-rosa');
console.log('save', JSON.stringify(await p.evaluate(()=>STRATA_TEST.save())).length);
require('fs').writeFileSync('/tmp/kits-shots/strata/save.json', JSON.stringify(await p.evaluate(()=>STRATA_TEST.save())));
console.log('errors',errs); await b.close();
