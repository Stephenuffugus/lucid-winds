/* Bandit's Box raw shots (14 Nov 2026). Serve the repo root on 127.0.0.1:8947, then: node store/bandits-box-play/shoot.mjs [toy,toy...]
   Writes s-*.png to /tmp/kits-shots/bandits-box/; the eight chosen were copied into raw/ (kit.json). */
import { createRequire } from 'module';
const require = createRequire('/workspaces/lucid-winds/package.json');
const puppeteer = require('puppeteer');
const OUT='/tmp/kits-shots/bandits-box/';
const only = process.argv[2] ? process.argv[2].split(',') : null;
const W=412,H=641;
const b = await puppeteer.launch({headless:'new',args:['--no-sandbox','--force-color-profile=srgb','--autoplay-policy=no-user-gesture-required']});
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.setViewport({width:W,height:H,deviceScaleFactor:2.62136,isMobile:true,hasTouch:false});
await p.goto('http://127.0.0.1:8947/satellites/bandits-box/',{waitUntil:'networkidle2',referer:'android-app://com.skywolfstudio.banditsbox/'});
/* this box has no font with U+26F6 (the full screen glyph); a phone does. Shots only: give the icon buttons a symbol font */
await p.addStyleTag({content:"@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Symbols&display=block'); .iconbtn{font-family:'Noto Sans Symbols',var(--round)!important}"});
await new Promise(r=>setTimeout(r,1200));
await p.evaluate(()=>document.fonts.ready);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
await p.mouse.click(206,320); await wait(1200);
const box=async sel=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};},sel);
async function toy(id){ await p.evaluate(id=>document.querySelector('[data-id="'+id+'"]').click(), id); await wait(1600); }
async function drag(pts,{steps=12,hold=false,shot=null,pause=0}={}){
  await p.mouse.move(pts[0][0],pts[0][1]); await p.mouse.down();
  for(let i=1;i<pts.length;i++){ await p.mouse.move(pts[i][0],pts[i][1],{steps}); if(pause) await wait(pause); }
  if(shot){ const sv=await settleStrip(); await wait(120); await p.screenshot({path:OUT+shot}); console.log('shot',shot,'strip',JSON.stringify(sv)); }
  if(!hold) await p.mouse.up();
}
/* the toy strip is a sideways scroller that centres the open toy, so a word is cut at each screen edge. Before each
   shot the strip is scrolled (as a thumb would) to the position, among those that keep the open toy's label whole,
   with the least of any label cut at either edge. */
async function settleStrip(){
  return p.evaluate(()=>{
    const st=document.getElementById('strip'); if(!st) return null; st.style.scrollBehavior='auto';
    const tabs=[...st.querySelectorAll('[data-id]')], W=st.clientWidth, max=st.scrollWidth-W;
    const base=st.scrollLeft, r0=st.getBoundingClientRect().left;
    const pos=tabs.map(t=>{ const r=t.getBoundingClientRect(); return {a:r.left-r0+base,b:r.right-r0+base,on:t.getAttribute('aria-selected')==='true'}; });
    const act=pos.find(q=>q.on); let best=null;
    for(let x=0;x<=max;x+=1){
      if(act && (act.a<x+2 || act.b>x+W-2)) continue;
      let cut=0; for(const q of pos){ const vis=Math.min(q.b,x+W)-Math.max(q.a,x); if(vis>0 && vis<q.b-q.a) cut+=Math.min(vis,q.b-q.a-vis); }
      if(!best||cut<best.cut) best={x,cut};
    }
    if(best) st.scrollLeft=best.x; return best;
  });
}
const shoot=async n=>{ const s=await settleStrip(); await new Promise(r=>setTimeout(r,250)); await p.screenshot({path:OUT+n}); console.log('shot',n,'strip',JSON.stringify(s)); };
const S={
 async coon(){ await toy('coon'); const e=await box('#pEarL'); const r=await box('#strRing');
   await drag([[e.x+e.w/2,e.y+e.h/2],[e.x+e.w/2-40,e.y-40]],{steps:15,shot:'s-coon-ear.png'});
   await wait(300);
   await drag([[r.x+r.w/2,r.y+r.h/2],[r.x+r.w/2+10,r.y+r.h/2+90]],{steps:15,shot:'s-coon-ring.png'});
   await wait(200); const t=await box('#pTail'); await drag([[t.x+t.w*0.3,t.y+t.h*0.3],[t.x-30,t.y-40]],{steps:15,shot:'s-coon-tail.png'}); },
 async pop(){ await toy('pop'); const g=await box('#popGrid'); const rows=await p.evaluate(()=>document.querySelectorAll('#popGrid .bub').length/7); const cw=g.w/7, rh=g.h/rows;
   for(const rr of [1,2,4]){ const y=g.y+rh*(rr+0.5); await drag([[g.x+cw/2,y],[g.x+g.w-cw/2,y]],{steps:25}); await wait(200);} 
   await drag([[g.x+cw*0.5,g.y+rh*5.5],[g.x+cw*3.5,g.y+rh*5.5],[g.x+cw*3.5,g.y+rh*6.5]],{steps:20}); await wait(500); await shoot('s-pop.png'); },
 async wrap(){ await toy('wrap'); const g=await box('#toy-wrap');
   for(const f of [0.2,0.35,0.5]){ await drag([[g.x+10,g.y+g.h*f],[g.x+g.w-10,g.y+g.h*f+30]],{steps:30}); await wait(150);} await wait(500); await shoot('s-wrap.png'); },
 async slime(){ await toy('slime'); const g=await box('#toy-slime'); const cx=g.x+g.w/2, cy=g.y+g.h*0.4;
   await drag([[cx,cy],[cx+70,cy+60],[cx+130,cy+150]],{steps:15,shot:'s-slime-pull.png'}); await wait(400);
   await drag([[cx-20,cy],[cx-120,cy-100]],{steps:15,shot:'s-slime-pull2.png'}); },
 async sand(){ await toy('sand'); await p.evaluate(()=>{const b=[...document.querySelectorAll('#toy-sand button')].find(x=>/rake/.test(x.textContent)); b&&b.click();}); await wait(300);
   const g=await box('#sandSvg'); const pts=[]; for(let i=0;i<=40;i++){ const t=i/40; pts.push([g.x+20+t*(g.w-40), g.y+g.h*0.3+Math.sin(t*Math.PI*2)*g.h*0.15]); }
   await drag(pts,{steps:3}); const pts2=pts.map(([x,y])=>[x,y+g.h*0.35]); await drag(pts2,{steps:3});
   await p.evaluate(()=>{const b=[...document.querySelectorAll('#toy-sand button')].find(x=>/finger/.test(x.textContent)); b&&b.click();}); await wait(200);
   const sp=[]; for(let i=0;i<=60;i++){ const a=i/60*Math.PI*5, rr=8+i*1.3; sp.push([g.x+g.w/2+Math.cos(a)*rr, g.y+g.h*0.62+Math.sin(a)*rr*0.8]); } await drag(sp,{steps:2});
   await wait(400); await shoot('s-sand.png'); },
 async seq(){ await toy('seq'); const g=await box('#toy-seq'); for(let k=0;k<5;k++){ const y=g.y+g.h*(0.08+k*0.14); await drag([[g.x+5,y],[g.x+g.w*0.5,y+60],[g.x+g.w-5,y]],{steps:20}); }
   await wait(600); await shoot('s-seq.png'); },
 async wall(){ await toy('wall'); const g=await box('#toy-wall'); for(const f of [0.12,0.42,0.72]){ await drag([[g.x+5,g.y+g.h*f],[g.x+g.w-5,g.y+g.h*f]],{steps:25}); }
   await wait(500); await shoot('s-wall.png'); },
 async gear(){ await toy('gear'); const g=await box('#toy-gear'); await drag([[g.x+g.w*0.3,g.y+g.h*0.2],[g.x+g.w*0.55,g.y+g.h*0.35],[g.x+g.w*0.3,g.y+g.h*0.5]],{steps:10}); await wait(300); await shoot('s-gear.png'); },
 async cradle(){ await toy('cradle'); const g=await box('#toy-cradle'); await drag([[g.x+g.w*0.2,g.y+g.h*0.62],[g.x+g.w*0.02,g.y+g.h*0.45]],{steps:15}); await wait(260); await shoot('s-cradle.png'); await wait(500); await shoot('s-cradle2.png'); },
 async pup(){ await toy('pup'); const g=await box('#toy-pup'); await drag([[g.x+g.w*0.5,g.y+g.h*0.5],[g.x+g.w*0.5,g.y+g.h*0.2],[g.x+g.w*0.5,g.y+g.h*0.6],[g.x+g.w*0.5,g.y+g.h*0.25]],{steps:4,shot:'s-pup.png'}); },
 async choc(){ await toy('choc'); const g=await box('#toy-choc'); await drag([[g.x+g.w*0.95,g.y+g.h*0.3],[g.x+g.w*0.3,g.y+g.h*0.4]],{steps:25}); await wait(500); await shoot('s-choc1.png');
   await p.mouse.click(g.x+g.w*0.5,g.y+g.h*0.4); await wait(300); await p.mouse.click(g.x+g.w*0.5,g.y+g.h*0.4); await wait(700); await shoot('s-choc2.png'); },
 async spin(){ await toy('spin'); const g=await box('#toy-spin'); await drag([[g.x+g.w*0.3,g.y+g.h*0.3],[g.x+g.w*0.7,g.y+g.h*0.35]],{steps:3}); await wait(400); await shoot('s-spin.png'); },
 async eda(){ await toy('eda'); const g=await box('#toy-eda'); await drag([[g.x+g.w*0.3,g.y+g.h*0.45],[g.x+g.w*0.3,g.y+g.h*0.2]],{steps:12}); await wait(500); await shoot('s-eda.png'); },
 async bln(){ await toy('bln'); const g=await box('#toy-bln'); await p.mouse.move(g.x+g.w/2,g.y+g.h*0.4); await p.mouse.down(); await wait(2500); await shoot('s-bln.png'); await p.mouse.up(); },
 async latch(){ await toy('latch'); const g=await box('#toy-latch'); await drag([[g.x+30,g.y+40],[g.x+g.w*0.6,g.y+40]],{steps:20}); await wait(300); await shoot('s-latch.png'); },
 async shelf(){ await p.evaluate(()=>document.querySelector('#homeBtn').click()); await wait(1200); await shoot('s-shelf.png'); await p.evaluate(()=>document.querySelector('#homeEl, .home')&&0); },
};
for(const k of Object.keys(S)){ if(only && !only.includes(k)) continue; try{ await S[k](); }catch(e){ console.log('fail',k,e.message); } }
console.log('errors',errs); await b.close();
