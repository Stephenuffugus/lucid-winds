// Part 4: script time at the heaviest moments with the CPU slowed 4 times. SwiftShader draws in software, so drawing time says nothing about a phone:
// this reports only JavaScript time measured inside the page (frame body, chunk builds) and the size of the per-frame creature buffer.
import { browser, newpage, URL } from './common.mjs';
const b = await browser(); const [ctx, pg, errs] = await newpage(b, 390, 844);
await pg.goto(URL); await pg.wait_for_timeout(1200); await pg.tap('#mS'); await pg.wait_for_timeout(2500);
const cdp = await pg.p.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const out = {};
const P = async (name, setup, ms) => { await pg.evaluate(setup); await pg.evaluate('()=>__dbg.perf.reset()'); await pg.wait_for_timeout(ms);
  const r = await pg.evaluate('()=>{const p=__dbg.perf;return {frames:p.n,avgMs:+(p.sum/Math.max(1,p.n)).toFixed(2),maxMs:+p.max.toFixed(1),dynFloats:p.dynMax,dynKB:+(p.dynMax*4/1024).toFixed(0),builds:p.bn,buildAvgMs:+(p.bsum/Math.max(1,p.bn)).toFixed(2),buildMaxMs:+p.bmax.toFixed(1)}}');
  out[name] = r; console.log(name, JSON.stringify(r)) };
// every chunk rebuilt once, timed one by one (the cost of a world arriving: 64 chunks, 4 per frame)
const all = await pg.evaluate(`()=>{const d=__dbg,t=[];for(let cz=0;cz<8;cz++)for(let cx=0;cx<8;cx++){const t0=performance.now();d.buildChunk(cx,cz);t.push(performance.now()-t0)}t.sort((a,b)=>a-b);return {n:t.length,median:+t[32].toFixed(2),max:+t[63].toFixed(1),total:+t.reduce((a,b)=>a+b,0).toFixed(0)}}`);
console.log('buildChunk_all_64', JSON.stringify(all)); out.buildChunk_all_64 = all;
await P('village_with_animals', `()=>{const d=__dbg,v=d.villages[0];d.setTod(.15);d.P.x=v.x+.5;d.P.z=v.z+8.5;d.P.y=d.topSolid(v.x,v.z+8)+1.01;d.P.vy=0;d.P.yaw=Math.PI;d.P.pitch=-.15;
  let i=0;for(const a of d.animals){if(a.sp.swim||a.sp.flyer)continue;a.x=v.x-6+(i%8)*1.6;a.z=v.z-3+Math.floor(i/8)*1.6;a.y=d.topSolid(Math.floor(a.x),Math.floor(a.z))+1;i++}}`, 6000);
await P('boom_chain', `()=>{const d=__dbg,B=d.B,x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-6;for(let i=0;i<5;i++)for(let k=0;k<5;k++)d.setBlock(x-2+i,y+1,z-k,B.BOOM);
  const ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,dx=x+.5-ex,dy=y+1.5-ey,dz=z+.5-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));d.setSel(0);d.act(false)}`, 8000);
await P('world_arrives', `()=>{const d=__dbg,B=d.B;for(let i=0;i<3000;i++)d.setBlock(20+(i%50),50+Math.floor(i/2500),20+Math.floor(i/50)%50,B.LAMP);const t0=performance.now();d.enterWorld();window.__ew=performance.now()-t0}`, 8000);
out.enterWorldMs = +(await pg.evaluate('()=>__ew')).toFixed(0); console.log('enterWorld_ms (gen + spawn, CPU x4)', out.enterWorldMs);
await P('night_gloops_walk', `()=>{const d=__dbg;d.setTod(.75);d.inp.mf=1}`, 6000);
await pg.evaluate('()=>{__dbg.inp.mf=0}');
console.log('PERF ' + JSON.stringify(out)); console.log('ERRS', JSON.stringify(errs)); await b.close();
