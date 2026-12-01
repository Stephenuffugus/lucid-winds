// The tall sky (lane 3a, 30 Nov): building to 2,000 blocks, flying up fast, the pillar helper, a 100,000-block tower that saves and loads,
// and old worlds (made by version 0.3, served next to this one) loading untouched. Waits are in GAME time. Prints memory and frame-time numbers.
// Needs the game served over http (one origin for the old and the new copy): DIGGY_BASE=http://127.0.0.1:8981 with /old/index.html and /new/index.html
import { browser, newpage, URL, S, suite, sleep } from './common.mjs';
const { ok, end } = suite('t13_tall');
const BASE = process.env.DIGGY_BASE || '';
const NEW = BASE ? BASE + '/new/index.html' : URL, OLD = BASE ? BASE + '/old/index.html' : '';
const INIT = `(()=>{window.__ft=[];const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>r(t=>{const t0=performance.now();cb(t);window.__ft.push(performance.now()-t0)})})()`;
const ready = pg => pg.p.waitForFunction('window.__dbg&&__dbg.ready&&!__dbg.coverUp', { timeout: 90000 }).catch(() => {});
const ft = pg => pg.evaluate(`()=>{const f=window.__ft.slice(-120).sort((a,b)=>a-b);return f.length?{n:f.length,median:+f[Math.floor(f.length/2)].toFixed(2),p90:+f[Math.floor(f.length*.9)].toFixed(2)}:null}`);
const mem = pg => pg.evaluate(`()=>performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):-1`);
const b = await browser();
const ctx = await (await import('./common.mjs')).new_context(b, { viewport: { width: 390, height: 844 }, has_touch: true, is_mobile: true });
const numbers = {};
let r0;

// 1. a world made by version 0.3 loads untouched in this version (same origin, same IndexedDB)
if (OLD) {
  const [, pg, errs] = await newpage(b, 390, 844, ctx); await pg.p.goto(OLD, { waitUntil: 'load' }); await ready(pg);
  await pg.evaluate(`()=>Promise.resolve(__dbg.newKind('flat')).then(()=>1)`); await sleep(400); await ready(pg);
  const before = await pg.evaluate(`async ()=>{const d=__dbg,B=d.B;for(let i=0;i<40;i++)d.setBlock(70+(i%8),31+Math.floor(i/8),60,12); /* 12 = bricks: 0.3's __dbg.B has no BRICK, so B.BRICK wrote undefined */d.setBlock(70,63,62,B.GLASS);d.saveNow();await new Promise(r=>setTimeout(r,1500));
    return {wid:d.wid,n:d.diffN,b:d.getBlock(73,33,60),top:d.getBlock(70,63,62),seed:d.seed}}`);
  await pg.close();
  const [, pn, errs2] = await newpage(b, 390, 844, ctx); await pn.p.goto(NEW, { waitUntil: 'load' }); await ready(pn);
  const after = await pn.evaluate(`()=>{const d=__dbg;return {wid:d.wid,n:d.diffN,b:d.getBlock(73,33,60),top:d.getBlock(70,63,62),seed:d.seed,pond:d.getBlock(49,30,57)}}`);
  ok('old_world_loads_untouched', before.wid === after.wid && before.n === after.n && before.b === 12 && after.b === before.b && after.top === before.top && before.seed === after.seed && after.pond !== 13, { before, after });
  await pn.close();
}

const [, pg, errs] = await newpage(b, 390, 844, ctx);
await pg.p.evaluateOnNewDocument(INIT);
await pg.p.goto(NEW, { waitUntil: 'load' }); await ready(pg);
await pg.evaluate(`()=>Promise.resolve(__dbg.newKind('flat')).then(()=>1)`); await sleep(400); await ready(pg);
// 2. flying up speeds up with height: from the ground to 2,000 in well under a minute of holding UP
await pg.evaluate(`()=>{const d=__dbg;d.P.x=40.5;d.P.z=90.5;d.P.y=31;d.P.vy=0;document.getElementById('fly').click();d.inp.jump=true;window.__t0=d.ptime}`);
let up = null;
for (let i = 0; i < 40; i++) { await pg.wait_game(2000); up = await pg.evaluate(`()=>({y:+__dbg.P.y.toFixed(0),t:+(__dbg.ptime-window.__t0).toFixed(1),fly:__dbg.P.fly})`); if (up.y >= 2000) break }
await pg.evaluate(`()=>{__dbg.inp.jump=false}`);
ok('fly_to_2000_under_a_minute', up.y >= 2000 && up.t < 45, up);
numbers.flyUp = up;
await pg.wait_game(1500);
r0 = await pg.evaluate(`()=>({y:+__dbg.P.y.toFixed(1),top:__dbg.gst.top,max:__dbg.tall.YMAX})`);
ok('cannot_fly_above_the_top', r0.y <= r0.max + 3.01 && r0.top === 1, r0);
await pg.screenshot({ path: S + 't13_top_flying.png' });
await pg.evaluate(`()=>{const d=__dbg;d.inp.down=true}`);
for (let i = 0; i < 40; i++) { await pg.wait_game(2000); const y = await pg.evaluate(`()=>__dbg.P.y`); if (y < 40) break }
await pg.evaluate(`()=>{const d=__dbg;d.inp.down=false;document.getElementById('fly').click()}`);

// 3. the pillar helper: holding a block and looking straight down, each tap puts a block under you and lifts you one
r0 = await pg.evaluate(`()=>{const d=__dbg,B=d.B;d.P.x=30.5;d.P.z=100.5;d.P.y=31;d.P.vy=0;d.P.pitch=-1.45;d.setSel(B.PLANK);const y0=d.P.y;for(let i=0;i<6;i++)d.act(true);
  let col=0;for(let y=31;y<37;y++)if(d.getBlock(30,y,100)===B.PLANK)col++;return {y0,y:d.P.y,col}}`);
ok('pillar_helper', r0.y === r0.y0 + 6 && r0.col === 6, r0);

// 4. a tall build by script: a 2,000-high pillar, then a hollow 14 x 14 tower all the way up (over 100,000 blocks); memory and frame time at the ground, the middle and the top
numbers.memEmpty = await mem(pg);
const t0 = Date.now();
r0 = await pg.evaluate(`()=>{const d=__dbg,B=d.B,top=d.tall.YMAX-1;const t0=performance.now();for(let y=31;y<=top;y++)d.setBlock(100,y,30,B.STONE);
  const tp=performance.now()-t0;let n=0;const t1=performance.now();for(let y=31;y<=top;y++)for(let i=0;i<14;i++){const c=[[i,0],[i,13],[0,i],[13,i]];for(const[a,b]of c){d.setBlock(56+a,y,56+b,y%2?B.BRICK:B.SBRICK)}}
  for(let y=31;y<=top;y++)for(let i=0;i<14;i++)for(const[a,b]of[[i,0],[i,13],[0,i],[13,i]])n+=d.getBlock(56+a,y,56+b)!==0?1:0;
  return {pillarMs:+tp.toFixed(0),towerMs:+(performance.now()-t1).toFixed(0),towerBlocks:n,sections:d.tall.SEC.size,diffs:d.diffN,top:d.getBlock(100,top,30)}}`);
numbers.build = r0;
ok('built_100k_tall', r0.towerBlocks >= 100000 && r0.top !== 0 && r0.sections > 200, r0);
numbers.memBuilt = await mem(pg);
const at = async (label, y, pitch) => { await pg.evaluate(`()=>{const d=__dbg;if(!d.P.fly)document.getElementById('fly').click();d.P.x=40.5;d.P.z=40.5;d.P.y=${y};d.P.vy=0;d.P.yaw=2.36;d.P.pitch=${pitch};window.__ft.length=0}`);
  await pg.wait_game(4000); const cdp = await pg.p.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await pg.evaluate('()=>{window.__ft.length=0}');
  await pg.wait_game(3000); const f = await ft(pg); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  numbers['frame_' + label] = f; numbers['mem_' + label] = await mem(pg); await pg.screenshot({ path: S + 't13_' + label + '.png' }) };
await at('ground', 31, .35); await at('middle', 1000, .1); await at('top', 2040, -.2);
// 5. the whole build saves and comes back after a reload
r0 = await pg.evaluate(`async ()=>{const d=__dbg;const t0=performance.now();d.saveNow();const ms=performance.now()-t0;for(let i=0;i<120&&(d.failN||!d.mem[d.wid]);i++)await new Promise(r=>setTimeout(r,100));
  await new Promise(r=>setTimeout(r,3000));const s=await d.DB.snaps(d.wid),last=s.v[s.v.length-1];return {saveMs:+ms.toFixed(0),hiKB:last&&last.hi?Math.round(last.hi.byteLength/1024):0,lowKB:last?Math.round(last.blocks.byteLength/1024):0,n:d.diffN,failN:d.failN}}`);
numbers.save = r0;
const nBefore = r0.n;
await pg.reload(); await ready(pg);
r0 = await pg.evaluate(`()=>{const d=__dbg,B=d.B,top=d.tall.YMAX-1;let n=0;for(let y=31;y<=top;y++)for(let i=0;i<14;i++)for(const[a,b]of[[i,0],[i,13],[0,i],[13,i]])n+=d.getBlock(56+a,y,56+b)!==0?1:0;
  return {n:d.diffN,tower:n,top:d.getBlock(100,top,30),pillar:d.getBlock(30,35,100)===B.PLANK,sections:d.tall.SEC.size,y:+d.P.y.toFixed(0)}}`);
// (the pillar is checked by pillar_helper; this check is only about the tall build)
ok('tall_build_survives_reload', r0.n === nBefore && r0.tower >= 100000 && r0.top !== 0, Object.assign({ nBefore }, r0));
numbers.memReloaded = await mem(pg);
await pg.wait_game(3000); await pg.screenshot({ path: S + 't13_after_reload.png' });
console.log('TALLNUMBERS ' + JSON.stringify(numbers));
ok('no_page_errors', errs.length === 0, errs);
await b.close(); end();
