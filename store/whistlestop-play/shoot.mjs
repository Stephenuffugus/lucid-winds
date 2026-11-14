/* Whistlestop raw shots for the Play kit (14 Nov 2026). Serve the repo root on 127.0.0.1:8947, then node ws-shoot.mjs.
   A 412 x 641 phone (1080 x 1680, the kit's band layout) at device scale 2.62136, loaded with an android-app:// referer header (the game's inTWA test does not see it), fresh profile.
   Levers are TAPPED where the player sees them; the clock between flips is stepped with the game's own
   WHISTLESTOP_TEST.advance (the real sim), the way the game's tools/shots.mjs plays each puzzle's own answer. */
import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/whistlestop/';
const ROBOTO='https://fonts.gstatic.com/s/roboto/v51/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2';
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb']});
const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
/* this box has no Roboto and no colour emoji (the Trains button is U+1F684); a Pixel draws system-ui as Roboto, so the game's "Trebuchet MS" fallback is pointed at it */
await p.evaluateOnNewDocument((u)=>{ const add=()=>{ const s=document.createElement('style'); s.textContent="@font-face{font-family:'Trebuchet MS';src:url("+u+") format('woff2');font-weight:100 900}"; document.head.appendChild(s);
  const e=document.createElement('style'); e.textContent="@import url('https://fonts.googleapis.com/css2?family=Noto+Color+Emoji&display=block'); #btnTrains{font-family:'Noto Color Emoji',sans-serif!important}"; document.head.appendChild(e); }; if(document.head) add(); else document.addEventListener('DOMContentLoaded',add); }, ROBOTO);
await p.setViewport({width:412,height:+(process.env.WS_H||641),deviceScaleFactor:2.62136,isMobile:true,hasTouch:false});
await p.goto('http://127.0.0.1:8947/satellites/whistlestop/',{waitUntil:'networkidle2',referer:'android-app://com.skywolfstudio.whistlestop/'});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const shot=async n=>{ await p.screenshot({path:OUT+n+'.png'}); console.log('shot',n); };
await p.evaluate(()=>document.fonts.ready); await wait(2500);
await shot('w-title');
const flipNow = async (f) => {
  const at = await p.evaluate((f) => { const st = WHISTLESTOP_TEST.state(), nid = st.g.pieces[f.piece].nodes[0];
    const j = WHISTLESTOP_TEST.junctions().find(x => x.node === nid); return j && j.lever !== f.to ? j.screen : null; }, f);
  if (at) await p.mouse.click(Math.round(at.x), Math.round(at.y));
};
/* plays the open puzzle's own answer; shoots `mid` seconds after the last flip if asked; returns after the win card */
async function solve(name, mid, early){
  const steps = await p.evaluate(() => WHISTLESTOP_TEST.state().puzzle.solution.map(f => ({ atS: f.atS, piece: f.piece, to: f.to })));
  for (const f of steps) if (f.atS < 0.5) await flipNow(f);
  await p.click('#btnWhistle'); let t=0;
  if (early) { await p.evaluate(d=>WHISTLESTOP_TEST.advance(d), early); t=early; await wait(400); await shot(name+'-early'); }
  for (const f of steps) { if (f.atS < 0.5) continue; await p.evaluate(d=>WHISTLESTOP_TEST.advance(d), Math.max(0,f.atS - t)); t = Math.max(t,f.atS); await flipNow(f); }
  if (mid) { await p.evaluate(d=>WHISTLESTOP_TEST.advance(d), mid); await wait(400); await shot(name+'-run'); }
  await p.evaluate(()=>WHISTLESTOP_TEST.advance(40)); await wait(2500);
}
if(!process.env.WS_BUILD_ONLY){
await p.click('#btnPuzzles'); await wait(1000);
await p.click('#puzzleList .card'); await wait(1500);
await shot('w-p0-board');
await solve('w-p0', 1.2);
await shot('w-p0-win');
const n = await p.evaluate(()=>WHISTLESTOP_TEST.puzzleCount());
const plan = { 1:{mid:1.5}, 2:{mid:2.0}, 3:{mid:2.0}, 4:{mid:2.5}, 5:{mid:1.0}, 6:{mid:2.0}, 7:{mid:2.0,early:3}, 8:{mid:1.5,early:2.5}, 9:{mid:1.5}, 10:{mid:2.0,early:3} };
for (let i=1;i<n-2;i++){
  const ok = await p.evaluate(()=>{ const b=document.getElementById('btnNext'); if(b && !b.hidden && b.offsetParent){ b.click(); return true; } return false; });
  if(!ok){ await p.evaluate(i=>WHISTLESTOP_TEST.puzzle(i), i); }
  await wait(4200);
  await shot('w-p'+i+'-board');
  const pl = plan[i]||{};
  await solve('w-p'+i, pl.mid, pl.early);
  await shot('w-p'+i+'-end');
}
await p.click('#btnWinMenu').catch(()=>{}); await wait(1200); await shot('w-after-menu');
}
/* the list, through the menu as a player goes */
await p.evaluate(()=>WHISTLESTOP_TEST.showScreen('Select')).catch(()=>{}); await wait(1000); await shot('w-list');
await p.goto('http://127.0.0.1:8947/satellites/whistlestop/',{waitUntil:'networkidle2',referer:'android-app://com.skywolfstudio.whistlestop/'}); await wait(2500);
await shot('w-title2');
await p.click('#btnPuzzles'); await wait(1200); await shot('w-list2');
await p.click('#btnSelectBack'); await wait(800);
await p.click('#btnBuild'); await wait(1000); await shot('w-rugs');
await p.click('#slotList .card'); await wait(1500); await shot('w-build-empty');
await p.evaluate(() => { WHISTLESTOP_TEST.buildOps([['at', 4.4, 2.6, 0], ['rep', 2, 'straight'], ['rep', 4, 'curveR'], ['rep', 2, 'straight'], ['rep', 4, 'curveR']]); });
await wait(1500); await shot('w-build-loop');
await p.click('#btnTrains'); await wait(900); await shot('w-tray');
/* the tray says "Drag an engine onto the track", but the code is tap an engine, then tap the track ("Now tap the track.") */
const pt = (k)=>p.evaluate((k)=>{ const S=WHISTLESTOP_TEST.state(); const e=S.g.edges[k]; return WHISTLESTOP_TEST.toScreen((e.ax+e.bx)/2,(e.ay+e.by)/2); }, k);
await p.click('#engineRow [data-colour="red"]'); await wait(700); let t1=await pt(0); await p.mouse.click(t1.x,t1.y); await wait(800);
await shot('w-build-placed');
await p.click('#btnTrains'); await wait(700); await p.click('#engineRow [data-colour="blue"]'); await wait(700); let t2=await pt(6); await p.mouse.click(t2.x,t2.y); await wait(800);
await p.click('#btnWhistle'); await wait(2500); await shot('w-build-run'); await wait(2000); await shot('w-build-run2');
console.log('errors',errs); await b.close();
