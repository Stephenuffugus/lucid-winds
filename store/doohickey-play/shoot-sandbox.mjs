import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/doohickey/';
const ROBOTO='https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb']});
const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s); }; if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await p.setViewport({width:915,height:412,deviceScaleFactor:2.1,isMobile:true});
await p.goto('http://127.0.0.1:8947/satellites/doohickey/',{waitUntil:'networkidle2',referer:'android-app://com.skywolfstudio.doohickey/'});
const wait=ms=>new Promise(r=>setTimeout(r,ms)); const shot=async n=>{ await p.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
await wait(2000); await p.click('#btnSandbox'); await wait(1000); await shot('d-slots');
await p.click('#slotList .card'); await wait(1500); await shot('d-sand-empty');
/* a machine made from the parts of three levels' own answers, laid out by hand here (marble, planks, seesaw, dominoes, fan, balloon) */
await p.evaluate(()=>{ const D=Math.PI/180; DOOHICKEY_TEST.place([
 {type:'marble',x:90,y:60},{type:'plank',x:140,y:110,rot:22*D},{type:'plank',x:260,y:170,rot:18*D},{type:'seesaw',x:380,y:250,rot:20*D},
 {type:'domino',x:470,y:390},{type:'domino',x:492,y:390},{type:'domino',x:514,y:390},{type:'domino',x:536,y:390},{type:'domino',x:558,y:390},{type:'domino',x:580,y:390},{type:'domino',x:602,y:390},
 {type:'fan',x:120,y:330},{type:'balloon',x:230,y:330},{type:'marble',x:620,y:120},{type:'plank',x:660,y:170,rot:-15*D},{type:'cat',x:330,y:395}]); });
await wait(800); await shot('d-sand-built');
await p.click('#btnGo'); await wait(100);
for (const t of [0.8,0.8,0.8,0.8]) { await p.evaluate(d=>DOOHICKEY_TEST.advance(d), t); await wait(400); await shot('d-sand-run'+Date.now()%100000); }
console.log('errors',errs); await b.close();
