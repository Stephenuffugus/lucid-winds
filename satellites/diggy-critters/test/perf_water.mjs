// Lane 3a step 1.5: script time per frame looking across the biggest lake of the same Classic world, CPU slowed 4 times,
// before (version 0.3, a copy given as argv[2]) and after (this file), and after with the Simple look. Median and 90th percentile of the JS time of each frame.
import { browser, newpage, URL, sleep } from './common.mjs';
import { pathToFileURL } from 'url';
const OLD = process.argv[2] ? pathToFileURL(process.argv[2]).href : null;
const INIT = `(()=>{let a=12345;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  window.__ft=[];const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>r(t=>{const t0=performance.now();cb(t);window.__ft.push(performance.now()-t0)})})()`;
const LAKE = `()=>{const d=__dbg,W=d.W,WL=d.WL,B=d.B;let best=null;
  for(let z=8;z<d.D-8;z+=2)for(let x=8;x<W-8;x+=2){const t=d.topSolid(x,z);if(t<WL+1||t>WL+3||d.getBlock(x,t+1,z)!==0)continue;
    for(let a=0;a<8;a++){const ax=Math.cos(a*.785),az=Math.sin(a*.785);let n=0;for(let r=2;r<40;r++){const xx=Math.round(x+ax*r),zz=Math.round(z+az*r);if(d.getBlock(xx,WL,zz)===B.WATER)n++}
      if(!best||n>best.n)best={n,x,z,y:t+1,yaw:Math.atan2(ax,-az)}}}
  d.P.x=best.x+.5;d.P.z=best.z+.5;d.P.y=best.y;d.P.vy=0;d.P.yaw=best.yaw;d.P.pitch=-.18;d.setTod(.2);return best}`;
const b = await browser(); const out = {};
for (const [label, url, simple] of [['before_0.3', OLD, 0], ['after', URL, 0], ['after_simple', URL, 1]]) {
  if (!url) continue;
  const [ctx, pg, errs] = await newpage(b, 390, 844); await pg.p.evaluateOnNewDocument(INIT);
  await pg.p.goto(url, { waitUntil: 'load', timeout: 120000 }); await pg.p.waitForFunction('window.__dbg&&__dbg.ready&&!__dbg.coverUp', { timeout: 60000 }).catch(() => {});
  // the first launch makes a Creative world; with Math.random seeded the same, its seed (and so its land) is the same in both versions
  await pg.p.waitForFunction('window.__dbg&&__dbg.ready&&!__dbg.coverUp', { timeout: 60000 }).catch(() => {});
  const lake = await pg.evaluate(LAKE);
  if (simple) await pg.evaluate('()=>__dbg.look.setSimple(1)');
  await pg.wait_game(3000); // let every chunk build
  const cdp = await pg.p.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await pg.evaluate('()=>{window.__ft.length=0;const w=__dbg.water;if(w){w.WS.ms=0;w.WS.n=0}}'); await pg.wait_game(6000);
  const r = await pg.evaluate(`()=>{const f=window.__ft.slice().sort((a,b)=>a-b),q=p=>+f[Math.min(f.length-1,Math.floor(f.length*p))].toFixed(2),w=__dbg.water;return {frames:f.length,median:q(.5),p90:q(.9),max:q(.999),waterMsPerFrame:w?+(w.WS.ms/Math.max(1,w.WS.n)).toFixed(2):null}}`);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await pg.screenshot({ path: '/tmp/diggy-3a/shots/perf_' + label + '.png' });
  out[label] = Object.assign({ lake: lake.n, at: [lake.x, lake.z] }, r); console.log(label, JSON.stringify(out[label]), errs.join('|').slice(0, 300));
  await ctx.close();
}
console.log('PERFWATER ' + JSON.stringify(out)); await b.close();
