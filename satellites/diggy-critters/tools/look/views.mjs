// The eight fixed views and two worst angles (same seed, same spots every run), then script time at 4x CPU throttle.
// usage: node views.mjs <tag>   -> /tmp/diggy-look/shots/<tag>/*.png and /tmp/diggy-look/<tag>.json
import { launch, page, go, sleep, URL, LOOK } from './lib.mjs';
import { writeFileSync, mkdirSync } from 'fs';
const tag = process.argv[2] || 'test', only = process.argv[3] || '';
const SH = '/tmp/diggy-look/shots/' + tag + '/'; mkdirSync(SH, { recursive: true });
const b = await launch(); const out = { views: {} };
try {
const p = await page(b);
await p.goto(URL, { waitUntil: 'load' }); await sleep(2000);
await p.evaluate(LOOK);
const S = async (n, js, w = 1600) => { if (only && !only.split(',').includes(n)) return; await p.evaluate(js); await sleep(w); await p.screenshot({ path: SH + n + '.png' }); out.views[n] = await p.evaluate(() => [__dbg.P.x, __dbg.P.y, __dbg.P.z].map(v => +v.toFixed(1))) };
await go(p, 'mC'); await p.evaluate(() => __dbg.hero(1));
await S('v1_village', `(()=>{const d=__dbg,v=d.villages[0],h=d.topSolid(v.x,v.z+12);__look(v.x+.5,h+1.01,v.z+12.5,v.x,h+2,v.z)})()`, 2500);
await S('v2_trees', `(()=>{const d=__dbg,B=d.B;for(let z=20;z<100;z++)for(let x=20;x<108;x++){const y=d.topSolid(x,z);if(d.getBlock(x,y,z)!==B.LEAF)continue;const pz=z+15,py=d.topSolid(x,pz);if(d.getBlock(x,py,pz)!==B.GRASS)continue;let ok=true;for(let k=4;k<15&&ok;k++)for(const yy of[py+1,py+2,py+3])if(d.getBlock(x,yy,z+k)!==0&&d.getBlock(x,yy,z+k)!==B.TALLG)ok=false;if(ok){__look(x+.5,py+1.01,pz+.5,x+.5,py+3,z+.5);return}}})()`);
await S('v3_horizon', `(()=>{const d=__dbg,W=d.W;let best=[64,64,0];for(let z=8;z<120;z+=2)for(let x=8;x<120;x+=2){const y=d.heights[z*W+x];if(y>best[2]&&d.getBlock(x,y+1,z)===0&&d.getBlock(x,y+2,z)===0)best=[x,z,y]}__look(best[0]+.5,best[2]+1.01,best[1]+.5,best[0]<64?127:0,best[2]-4,best[1]<64?127:0)})()`, 2500);
await S('v4_pit', `(()=>{const d=__dbg,B=d.B,W=d.W;for(let z=30;z<100;z++)for(let x=30;x<100;x++){const h=d.heights[z*W+x];let ok=true;for(let i=-3;i<=3&&ok;i++)for(let k=-3;k<=3&&ok;k++){if(d.heights[(z+k)*W+x+i]!==h||d.getBlock(x+i,h,z+k)!==B.GRASS)ok=false;for(let yy=h+1;yy<h+9&&ok;yy++){const q=d.getBlock(x+i,yy,z+k);if(q!==0&&q!==B.TALLG)ok=false}}
  if(ok){for(let y=h-4;y<=h;y++)for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++)d.setBlock(x+i,y,z+k,0);__look(x+.5,h-4+.01,z+.5,x+.5,h+3,z-2.2);return}}})()`, 2200);
await S('v5_cave', `(()=>{const d=__dbg,c=d.caves[0];__look(c.x+3.5,c.y-1.99,c.z+2.5,c.x-1,c.y-1.6,c.z)})()`, 2200);
await S('v6_critters', `(()=>{const d=__dbg,v=d.villages[0],hs=v.houses[0],cx=hs.dx+3,cz=hs.dz-4,h=d.topSolid(cx,cz);const names=['Pig','Chicken','Bunny','Sheep','Fox'];const xs=[];for(const n of names){const a=d.animals.find(a=>a.sp.n===n&&!xs.includes(a));if(a)xs.push(a)}
  xs.forEach((a,i)=>{a.x=cx-2+i*1.05+.5;a.z=cz+.5-(i%2)*.7;a.y=d.topSolid(Math.floor(a.x),Math.floor(a.z))+1;a.timer=999;a.moving=false;a.heading=Math.PI*.15*(i-2)});__look(cx+.5,h+1.4,cz+3.3,cx+.5,h+.9,cz-.5)})()`, 1800);
await S('v7_trader', `(()=>{const d=__dbg,a=d.animals.find(a=>a.sp.n==='Villager');a.timer=999;a.moving=false;const x=a.x+Math.sin(a.heading)*2.3,z=a.z+Math.cos(a.heading)*2.3;const h=Math.max(d.topSolid(Math.floor(x),Math.floor(z)),Math.floor(a.y)-1);__look(x,h+1.01,z,a.x,a.y+1.0,a.z)})()`, 1500);
await S('w1_underfloor', `(()=>{const d=__dbg,v=d.villages[0];__look(v.x+.5,d.topSolid(v.x,v.z+12)-6,v.z+12.5,v.x,d.topSolid(v.x,v.z)+4,v.z-10)})()`, 1500);
await S('w2_edge', `(()=>{const d=__dbg,h=d.topSolid(124,64);__look(124.5,h+1.01,64.5,160,h-2,60)})()`, 2500);
await p.evaluate(() => __dbg.hero(0)); await go(p, 'mS'); await p.evaluate(() => __dbg.hero(1));
await S('v8_night', `(()=>{const d=__dbg;d.setTod(.76);const v=d.villages[0],h=d.topSolid(v.x,v.z+12);__look(v.x+.5,h+1.01,v.z+12.5,v.x,h+2,v.z)})()`, 2500);
out.errs = p.errs.slice();
// ---- speed: script time per frame at 4x CPU throttle (Survival, day) ----
if (!only) {
  await p.evaluate(() => { __dbg.setTod(.15); __dbg.hero(0) });
  const cdp = await p.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const med = a => { const s = a.slice().sort((x, y) => x - y); return { n: s.length, median: +s[s.length >> 1].toFixed(2), p95: +s[Math.floor(s.length * .95)].toFixed(2), worst: +s[s.length - 1].toFixed(1) } };
  const M = async (name, js, ms) => { await p.evaluate(js); await sleep(1500); await p.evaluate(() => { window.__ft = [] }); await sleep(ms); out[name] = med(await p.evaluate(() => window.__ft)); console.log(name, JSON.stringify(out[name])) };
  await M('speed_village', `(()=>{const d=__dbg,v=d.villages[0];d.P.x=v.x+.5;d.P.z=v.z+8.5;d.P.y=d.topSolid(v.x,v.z+8)+1.01;d.P.vy=0;d.P.yaw=Math.PI;d.P.pitch=-.15;
    let i=0;for(const a of d.animals){if(a.sp.swim||a.sp.flyer)continue;a.x=v.x-6+(i%8)*1.6;a.z=v.z-3+Math.floor(i/8)*1.6;a.y=d.topSolid(Math.floor(a.x),Math.floor(a.z))+1;i++}})()`, 8000);
  await M('speed_world', `(()=>{const d=__dbg;let best=[64,64,0];for(let z=8;z<120;z+=4)for(let x=8;x<120;x+=4){const y=d.topSolid(x,z);if(y>best[2])best=[x,z,y]}__look(best[0]+.5,best[2]+1.01,best[1]+.5,64,best[2]-6,64)})()`, 8000);
  out.build64 = await p.evaluate(() => { const d = __dbg, t = []; for (let cz = 0; cz < 8; cz++)for (let cx = 0; cx < 8; cx++) { const t0 = performance.now(); d.buildChunk(cx, cz); t.push(performance.now() - t0) } t.sort((a, b) => a - b); return { median: +t[32].toFixed(2), max: +t[63].toFixed(1), total: +t.reduce((a, b) => a + b, 0).toFixed(0) } });
  console.log('build64', JSON.stringify(out.build64));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
}
out.errs2 = p.errs;
} catch (e) { console.log('ERR', e.stack); out.err = String(e) }
writeFileSync('/tmp/diggy-look/' + tag + (only ? '_partial' : '') + '.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
await b.close();
