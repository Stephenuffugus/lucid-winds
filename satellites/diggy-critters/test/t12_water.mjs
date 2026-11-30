// Water (lane 3a, 30 Nov): floating, diving, climbing out, building on water, the bucket, lily pads, water in the flat world, fish in every pond.
// Every wait is in GAME time (wait_game), never wall time: this box draws slowly.
import { browser, newpage, URL, S, suite, sleep } from './common.mjs';
const { ok, end } = suite('t12_water');
const HELP = `()=>{const d=__dbg;
  window.aim=(x,y,z)=>{const dx=x-d.P.x,dy=y-(d.P.y+1.6),dz=z-d.P.z;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
  window.stand=(x,y,z)=>{d.P.x=x+.5;d.P.y=y;d.P.z=z+.5;d.P.vy=0;d.P.fallTop=y};
  // a test pool built by hand in the air above the flat ground: 7 x 7, 4 deep, walled, with a bank on its east side whose top is a block above the water
  window.pool=()=>{const B=d.B;for(let z=40;z<=48;z++)for(let x=80;x<=88;x++)for(let y=31;y<=37;y++){const wall=x===80||x===88||z===40||z===48||y===31;d.setBlock(x,y,z,wall&&y<=35?B.STONE:(y<=35?B.WATER:0))}
    for(let z=41;z<=47;z++)for(let x=88;x<=91;x++)d.setBlock(x,36,z,B.STONE)};
}`;
const b = await browser();
const [ctx, pg, errs] = await newpage(b, 390, 844);
await pg.goto(URL); await sleep(800);
await pg.evaluate(`()=>Promise.resolve(__dbg.newKind('flat')).then(()=>1)`);
await pg.p.waitForFunction('window.__dbg&&__dbg.ready&&!__dbg.coverUp', { timeout: 60000 }).catch(() => {});
await pg.evaluate(HELP);

// 1. the new flat world has a pond near the start, a sea bay, lily pads, and fish in the pond
let r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;let pond=0,lily=0,bay=0;for(let z=45;z<70;z++)for(let x=38;x<62;x++){const b=d.getBlock(x,30,z);if(b===B.WATER)pond++;if(b===B.LILY)lily++}
  for(let z=40;z<100;z++)for(let x=0;x<30;x++)if(d.getBlock(x,d.WL,z)===B.WATER)bay++;
  const fishPond=d.animals.filter(a=>a.sp.swim&&a.x>38&&a.x<62&&a.z>45&&a.z<70).length,fishAll=d.animals.filter(a=>a.sp.swim).length;return {pond,lily,bay,fishPond,fishAll,wv:d.gst.wv}}`);
ok('flat_world_has_pond_bay_lilies_fish', r.pond > 40 && r.lily >= 2 && r.bay > 400 && r.fishPond >= 1 && r.wv === 3, r);

// 2. floating: dropped into deep water you come up and rest with your eyes just above the surface (surface of the pool = 35.88)
await pg.evaluate(`()=>{pool();__dbg.P.fly=false;stand(84,32.2,44);__dbg.inp.down=false;__dbg.inp.jump=false}`);
await pg.wait_game(4000);
r = await pg.evaluate(`()=>{const d=__dbg;return {y:+d.P.y.toFixed(2),eye:+(d.P.y+1.6).toFixed(2),swim:!!d.P.swim,dive:document.getElementById('down').style.display,label:document.getElementById('down').textContent,uw:d.getBlock(Math.floor(d.P.x),Math.floor(d.P.y+1.6),Math.floor(d.P.z))===d.B.WATER}}`);
ok('floats_at_surface', r.eye > 35.95 && r.eye < 36.6 && r.swim && !r.uw, r);
ok('dive_button_shows_in_water', r.dive === 'block' && r.label === 'DIVE', r);
const dv = await pg.evaluate(`()=>{const e=document.getElementById('down').getBoundingClientRect();return [e.left+e.width/2,e.top+e.height/2,e.width]}`);
// 3. DIVE held (a real touch on the button) takes you down; let go and you rise again
const c = await pg.p.createCDPSession();
await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: dv[0], y: dv[1], id: 3 }] });
await pg.wait_game(1500);
const deep = await pg.evaluate(`()=>+__dbg.P.y.toFixed(2)`);
await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await pg.wait_game(3000);
const back = await pg.evaluate(`()=>+(__dbg.P.y+1.6).toFixed(2)`);
ok('dive_down_then_rise', deep < 33.2 && back > 35.95 && back < 36.6 && dv[2] >= 48, { deep, back, btn: dv });
await pg.screenshot({ path: S + 'w_swim_test.png' });
// 4. swim into the one-block bank and you climb out onto it
await pg.evaluate(`()=>{const d=__dbg;d.P.yaw=Math.PI/2;d.P.pitch=0;d.inp.mf=1}`);
for (let i = 0; i < 30; i++) { await pg.wait_game(200); if (await pg.evaluate(`()=>__dbg.P.x>89.2`)) break }
r = await pg.evaluate(`()=>{const d=__dbg;d.inp.mf=0;return {x:+d.P.x.toFixed(2),y:+d.P.y.toFixed(2),swim:!!d.P.swim}}`);
ok('climbs_out_onto_bank', r.x > 88.5 && r.y >= 36.9 && !r.swim, r);

// 5. holding a block and pointing at the water's surface puts the block ON the water (in the top water cell)
await pg.evaluate(`()=>{const d=__dbg,B=d.B;stand(89,37,44);aim(86.5,35.9,44.5);d.setSel(B.PLANK);d.act(true)}`);
r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;return {top:d.getBlock(86,35,44),above:d.getBlock(86,36,44),below:d.getBlock(86,34,44),P:B.PLANK,Wt:B.WATER}}`);
ok('block_goes_on_water', r.top === r.P && r.above === 0 && r.below === r.Wt, r);
// and a second one on its side, out over the water (a raft grows)
await pg.evaluate(`()=>{const d=__dbg,B=d.B;aim(85.2,35.5,44.5);d.act(true)}`);
r = await pg.evaluate(`()=>[__dbg.getBlock(85,35,44),__dbg.B.PLANK]`);
ok('raft_grows_sideways', r[0] === r[1], r);
// 6. under water: blocks go on the pool floor
await pg.evaluate(`()=>{const d=__dbg,B=d.B;stand(83,32,46);d.P.vy=0;aim(83.5,31.9,43.5);d.setSel(B.BRICK);d.act(true)}`);
r = await pg.evaluate(`()=>[__dbg.getBlock(83,32,43),__dbg.getBlock(83,32,44),__dbg.B.BRICK]`);
ok('block_placed_under_water', r[0] === r[2] || r[1] === r[2], r);
// 7. the bucket: scoop a surface block of water, then pour it on dry ground; the bucket is in the creative bar, the Water block too
await pg.evaluate(`()=>{const d=__dbg,B=d.B;stand(89,37,46);aim(86.5,35.95,46.5);d.setSel(-9);d.act(true)}`);
r = await pg.evaluate(`()=>({cell:__dbg.getBlock(86,35,46),full:__dbg.gst.bk,inBar:__dbg.hotList.includes(-9)&&__dbg.hotList.includes(__dbg.B.WATER)&&__dbg.hotList.includes(__dbg.B.LILY)})`);
ok('bucket_scoops', r.cell === 0 && r.full === 1 && r.inBar, r);
await pg.evaluate(`()=>{const d=__dbg;aim(90.5,37,43.5);d.act(true)}`);
r = await pg.evaluate(`()=>({cell:__dbg.getBlock(90,37,43),full:__dbg.gst.bk,W:__dbg.B.WATER})`);
ok('bucket_pours_still_water', r.cell === r.W && !r.full, r);
await pg.wait_game(1500);
r = await pg.evaluate(`()=>[__dbg.getBlock(90,37,43),__dbg.getBlock(91,37,43),__dbg.getBlock(90,37,42)]`);
ok('poured_water_stays_still', r[0] === 13 && r[1] === 0 && r[2] === 0, r);
// 8. lily pads: placed on water only, and you can stand on one
await pg.evaluate(`()=>{const d=__dbg,B=d.B;stand(89,37,42);aim(86.5,35.95,42.5);d.setSel(B.LILY);d.act(true)}`);
r = await pg.evaluate(`()=>[__dbg.getBlock(86,35,42),__dbg.B.LILY]`);
ok('lily_placed_on_water', r[0] === r[1], r);
await pg.evaluate(`()=>{stand(86,36.6,42)}`); await pg.wait_game(1500);
r = await pg.evaluate(`()=>({y:+__dbg.P.y.toFixed(2),swim:!!__dbg.P.swim})`);
ok('stand_on_lily_pad', r.y > 35.8 && r.y < 36.2 && !r.swim, r);
await pg.evaluate(`()=>{const d=__dbg,B=d.B;stand(89,37,46);aim(91.5,37,44.5);d.setSel(B.LILY);d.act(true)}`);
r = await pg.evaluate(`()=>__dbg.getBlock(91,37,44)`);
ok('lily_refused_on_ground', r === 0, r);
// 9. the old flat world (world version 2) keeps its land exactly: no pond appears under an old build
r = await pg.evaluate(`async ()=>{const d=__dbg;d.gst.wv=2;d.enterWorld();await new Promise(r=>setTimeout(r,300));let w=0;for(let z=45;z<70;z++)for(let x=38;x<62;x++)if(d.getBlock(x,30,z)===d.B.WATER)w++;d.gst.wv=3;d.enterWorld();return w}`);
ok('old_flat_world_untouched', r === 0, r);
ok('no_page_errors', errs.length === 0, errs);
await b.close(); end();
