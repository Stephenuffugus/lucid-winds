/* Windup raw shots for the Play kit (14 Nov 2026). Serves /tmp/kits-serve (play-queue-next5) on 127.0.0.1:8947.
   412 x 641 phone view at device scale 2.62136, as the Play app: a puppeteer referer header never reaches document.referrer, so the game's own session marker
   (sessionStorage windup_twa = 1, which its inTWA test reads) is set before load; fresh profile, Roboto for the system font.
   The crank is turned with real circular drags round its hub; buttons are tapped. The gift is opened from a real link
   made by the game's own packGift (what GIVE IT AWAY makes), through the game's own link opener. */
import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/windup/';
const ROBOTO='https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb','--autoplay-policy=no-user-gesture-required']});
const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.evaluateOnNewDocument(()=>{ try{ sessionStorage.setItem('windup_twa','1'); }catch(e){} });
await p.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900} @font-face{font-family:'Avenir Next';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s); }; if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await p.setViewport({width:412,height:641,deviceScaleFactor:2.62136,isMobile:true});
const go=async(h)=>{ await p.goto('http://127.0.0.1:8947/satellites/windup/'+(h||''),{waitUntil:'load',referer:'android-app://com.skywolfstudio.windup/'}); await wait(2500); };
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async n=>{ await p.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
await go(); await shot('u-first');
const L=await p.evaluate(()=>WINDUP_TEST.layout()); const cx=L.hub.x, cy=L.hub.y;
/* the knob sits on the arm; turn it in circles round the hub */
async function crank(turns, shootAt){
  const R=38; let a=0.9; await p.mouse.move(cx+R*Math.cos(a), cy+R*Math.sin(a)); await p.mouse.down();
  const steps=Math.round(turns*36);
  for(let i=1;i<=steps;i++){ a+=Math.PI*2/36; await p.mouse.move(cx+R*Math.cos(a), cy+R*Math.sin(a)); await wait(28);
    if(shootAt && shootAt.includes(i)) await shot(shootAt.name+i); }
  await p.mouse.up();
}
const sa=(name,arr)=>Object.assign(arr,{name});
await crank(4, sa('u-crank-',[40,90,140]));
console.log('advanceMm', await p.evaluate(()=>WINDUP_TEST.advance()), 'readAt', await p.evaluate(()=>WINDUP_TEST.readAt()));
await wait(1500); await shot('u-after');
/* the punch editor: the tune as paper, then a few holes punched by tapping */
await p.click('#btnPunch'); await wait(1200); await shot('u-punch');
for(const [s,r] of [[96,7],[98,9],[100,11],[102,12],[104,11],[106,9]]){ const q=await p.evaluate((s,r)=>WINDUP_TEST.punchXY(s,r),s,r); if(q&&q.x>0&&q.x<412) await p.mouse.click(q.x,q.y); await wait(150); }
await wait(600); await shot('u-punch-tapped');
await p.click('#btnDice'); await wait(1200); await shot('u-dice');
await p.click('#btnPunchDone'); await wait(1200); await shot('u-dice-box');
await crank(2.5, sa('u-dicecrank-',[60]));
/* the shelf */
await p.click('#btnMenu'); await wait(600); await shot('u-menu'); await p.click('#btnShelf'); await wait(1200); await shot('u-shelf');
/* pick Jingle Bells from the shelf if the cards are buttons */
const picked=await p.evaluate(()=>{ const c=[...document.querySelectorAll('#scrShelf button, #shelfList *')].find(e=>/Jingle/.test(e.textContent)&&e.children.length<4); if(c){ c.click(); return c.tagName; } return null; }); console.log('picked',picked); await wait(1500); await shot('u-jingle');
await crank(2, sa('u-jinglecrank-',[50]));
/* give it away */
await p.click('#btnMenu'); await wait(600); await p.click('#btnGive'); await wait(1000);
await p.evaluate(()=>{ const i=document.getElementById('giveName'); i.value=''; }); await p.click('#giveName'); await p.keyboard.type('For Nan');
await p.evaluate(()=>{ const b=document.querySelector('[data-wrap="snowfall"]'); b&&b.click(); }); await wait(500);
const ded=await p.$('#giveNote, textarea, #giveDed'); if(ded){ await ded.click(); await p.keyboard.type('Wind it up on a rainy day.'); }
await wait(400); await shot('u-give');
await p.click('#btnGiveBack').catch(()=>{}); await wait(500);
await p.click('#btnMenu'); await wait(600); await p.click('#btnExport'); await wait(1000); await shot('u-export');
/* the gift, as a friend opens it: a link the game packs, opened by the game */
const link=await p.evaluate(()=>{ WINDUP_TEST.setStrip([[0,7],[2,7],[4,11],[6,11],[8,12],[10,12],[12,11],[16,10],[18,10],[20,9],[22,9],[24,8],[26,8],[28,7]],'For Nan'); const st=WINDUP_TEST.strip(); st.by='Sam'; st.dedication='Wind it up on a rainy day.'; st.wrap='snowfall'; return WINDUP_TEST.packGift(st); });
const ctx=await b.createBrowserContext(); const q=await ctx.newPage(); await q.evaluateOnNewDocument(()=>{ try{ sessionStorage.setItem('windup_twa','1'); }catch(e){} }); await q.setViewport({width:412,height:641,deviceScaleFactor:2.62136,isMobile:true});
await q.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900} @font-face{font-family:'Avenir Next';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s); }; if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await q.goto('http://127.0.0.1:8947/satellites/windup/#g='+link,{waitUntil:'load',referer:'android-app://com.skywolfstudio.windup/'}); await wait(3500);
await q.screenshot({path:OUT+'u-gift.png'}); console.log('shot u-gift');
/* pull the ribbon: a drag across the parcel */
await q.mouse.move(206,330); await q.mouse.down(); await q.mouse.move(380,330,{steps:20}); await q.mouse.up(); await wait(1800);
await q.screenshot({path:OUT+'u-gift-open.png'}); console.log('shot u-gift-open');
console.log('errors',errs); await b.close();
