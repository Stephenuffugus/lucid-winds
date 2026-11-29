// Part 5: every visible control at 360 x 640 is 48 px or more (buttons, inputs, the paint grid's colour squares), in every panel; plus the three small-hands switches.
import { browser, newpage, URL, S } from './common.mjs';
const b = await browser(); const [ctx, pg, errs] = await newpage(b, 360, 640);
const small = [];
const audit = async where => { const r = await pg.evaluate(`()=>[...document.querySelectorAll('button,input,canvas#map,canvas#pcv')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0&&!e.closest('[style*="display: none"]')}).map(e=>{const r=e.getBoundingClientRect();return [e.id||e.dataset.a||e.dataset.n||e.dataset.c||e.dataset.b||e.className,Math.round(r.width),Math.round(r.height)]}).filter(x=>x[1]<48||x[2]<48)`);
  for (const x of r) small.push(where + ': ' + x.join(' ')); };
await pg.goto(URL); await pg.wait_for_timeout(1200); await audit('start');
await pg.tap('#mS'); await pg.wait_for_timeout(1200); await audit('survival hud');
for (const [btn, kind] of [['#goalb', 'goals'], ['#craftb', 'craft']]) { await pg.tap(btn); await pg.wait_for_timeout(300); await audit(kind); await pg.tap('#pclose') }
await pg.evaluate('()=>{const d=__dbg;const v=d.animals.find(a=>a.sp.n==="Villager");d.openPanel("shop")}'); await pg.wait_for_timeout(300); await audit('shop'); await pg.tap('#pclose');
await pg.tap('#makeb'); await pg.wait_for_timeout(300); await audit('make');
await pg.tap('[data-a="omaker:0"]'); await pg.wait_for_timeout(600); await audit('maker');
await pg.evaluate('()=>{__dbg.MKR.q=__dbg.decCrit("DCCACCDFCBKNLDFEEB");__dbg.makeAct("mksave",0)}'); await pg.wait_for_timeout(300); await audit('maker saved');
await pg.tap('#pclose'); await pg.tap('#makeb'); await pg.wait_for_timeout(200); await pg.tap('[data-a="opaint:0"]'); await pg.wait_for_timeout(400); await audit('paint');
await pg.screenshot({ path: S + 'h1_paint_360.png' });
await pg.tap('#pclose'); await pg.tap('#makeb'); await pg.wait_for_timeout(200); await pg.tap('[data-a="orace:0"]'); await pg.wait_for_timeout(300); await audit('race'); await pg.tap('#pclose');
await pg.evaluate('()=>{const d=__dbg;const a=d.animals.find(a=>a.sp.n==="Pig"||a.sp.n==="Sheep");a.pet=true;d.openPanel("pet");}');
await pg.evaluate('()=>{}'); await pg.tap('#pclose');
await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mCard'); await pg.wait_for_timeout(300); await audit('world card'); await pg.tap('#pclose');
await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mF'); await pg.wait_for_timeout(300); await audit('friends'); await pg.tap('#pclose');
await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mC'); await pg.wait_for_timeout(800); await audit('creative hud');
// small hands: switches remembered, bigger buttons, left hand moves the buttons and the walking stick
await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#bigb'); await pg.tap('#leftb'); await pg.tap('#calmb'); await pg.wait_for_timeout(200);
await pg.reload(); await pg.wait_for_timeout(1200);
const st = await pg.evaluate('()=>({sets:__dbg.sets,cls:document.body.className,txt:[bigb.textContent,leftb.textContent,calmb.textContent]})');
await pg.tap('#mC'); await pg.wait_for_timeout(800);
const lay = await pg.evaluate(`()=>{const r=id=>document.getElementById(id).getBoundingClientRect();return {jump:[r('jump').left,r('jump').width],fly:[r('fly').left,r('fly').width],slot:document.querySelector('.slot').getBoundingClientRect().width}}`);
// the walking stick on the right in left-hand mode
const joy = await pg.evaluate(`()=>{const d=__dbg,cv=document.getElementById('cv');const T=(x,y)=>new Touch({identifier:5,target:cv,clientX:x,clientY:y});let t=T(innerWidth*.8,innerHeight*.75);
  cv.dispatchEvent(new TouchEvent('touchstart',{changedTouches:[t],touches:[t],cancelable:true}));t=T(innerWidth*.8,innerHeight*.75-40);cv.dispatchEvent(new TouchEvent('touchmove',{changedTouches:[t],touches:[t],cancelable:true}));
  const mf=d.inp.mf;cv.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t],touches:[],cancelable:true}));return mf}`);
await pg.screenshot({ path: S + 'h2_big_left_360.png' });
// calm: a Boom pops with only a little puff
const calm = await pg.evaluate(`()=>{const d=__dbg,B=d.B,x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-3;d.setBlock(x,y,z,B.BOOM);const ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,dx=x+.5-ex,dy=y+.5-ey,dz=z+.5-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));d.setSel(0);d.act(false);return d.parts}`);
console.log('SMALL', JSON.stringify(small, null, 0));
console.log('HANDS', JSON.stringify({ st, lay, joy, calmParticles: calm }));
console.log('ERRS', JSON.stringify(errs)); await b.close();
