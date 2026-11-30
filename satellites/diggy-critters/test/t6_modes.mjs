// game modes: mode picker, Sky Island, One Block, Flat Builder, Treasure Hunt, Peaceful, separate save slots (port of tests/t6_modes.py)
import { browser, newpage, URL, S, eq, suite } from './common.mjs';
const { ok, end } = suite('t6_modes');
const HELP = `()=>{const d=__dbg;
  window.aim=(x,y,z)=>{const dx=x-d.P.x,dy=y-(d.P.y+1.6),dz=z-d.P.z;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
  window.stand=(x,y,z)=>{d.P.x=x+.5;d.P.y=y;d.P.z=z+.5;d.P.vy=0;d.P.fallTop=y};
  window.digAt=(x,y,z,n)=>{for(let i=0;i<(n||12);i++){if(d.getBlock(x,y,z)===0)break;aim(x+.5,y+.5,z+.5);d.act(false)}return d.getBlock(x,y,z)};
}`;
const menu = async (pg, btn) => { await pg.tap('#menub'); await pg.wait_for_timeout(250); await pg.tap(btn); await pg.wait_for_timeout(900) };
const b = await browser(); const [ctx, pg, errs] = await newpage(b);
await pg.goto(URL); await pg.wait_for_timeout(1300);
await pg.screenshot({ path: S + 'm0_start.png' });
// 30 Nov: the start card's nine mode buttons became the + page of the world shelf: seven kinds, three big tiles a page
const n = await pg.evaluate("()=>{__dbg.showScr('kinds');const out=[];for(let p=0;p<3;p++){for(const b of document.querySelectorAll('#kgrid .wcard')){const r=b.getBoundingClientRect();out.push([b.dataset.k,Math.round(r.width),Math.round(r.height)])}document.getElementById('kdnext').click()}__dbg.showScr('start');document.getElementById('backb').click();return out}");
ok('mode_buttons', n.length === 7 && n.every(([_, w, h]) => w > 200 && h >= 100), n);
// ---------- Sky Island ----------
await pg.tap('#mSky'); await pg.wait_for_timeout(1500); await pg.evaluate(HELP);
let r = await pg.evaluate('()=>{const d=__dbg;return {g:d.game,mode:d.mode,voidW:d.voidW,y:d.P.y,ground:d.P.ground,isl:d.skyIsl.length,home:d.home,an:d.animals.map(a=>a.sp.n),below:d.getBlock(64,-3,64),cur:d.worlds.find(w=>w.id===d.wid).kind}}');
ok('sky_enter', r.g === 'sky' && r.mode === 1 && r.voidW && Math.abs(r.y - 31) < .2 && r.ground && r.isl === 4 && r.below === 0 && r.cur === 'sky', r);
ok('sky_has_trader', r.an.includes('Villager') && r.an.length <= 8, r.an);
await pg.screenshot({ path: S + 'm1_sky.png' });
await pg.evaluate('()=>{const d=__dbg;d.P.fly=false;stand(64,31,64);d.P.yaw+=1.57}'); await pg.wait_for_timeout(700); await pg.screenshot({ path: S + 'm1b_sky_turn.png' });
r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;stand(65,31,64);const left=digAt(66,31,65,10);return {left,seeds:d.items[-6],dirt:d.inv[B.DIRT],bed:d.inv[B.BEDB],kit:d.goals.kit}}`);
ok('sky_starter_kit', r.left === 0 && r.seeds === 6 && r.dirt === 12 && r.bed === 1 && r.kit === 1, r);
r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;stand(66,31,63);let tot0=0;for(const k in d.inv)tot0+=d.inv[k];const g0=d.gems;
  for(let i=0;i<120;i++){aim(67.5,30.5,62.5);d.act(false)}
  let tot=0;for(const k in d.inv)tot+=d.inv[k];return {still:d.getBlock(67,30,62)===B.SPRING,got:tot-tot0,gems:d.gems-g0,spring:d.gst.spring,stone:d.inv[B.STONE],goal:d.goals.spring}}`);
ok('sky_stone_spring', r.still && r.spring === 40 && r.got + 0 >= 25 && r.stone > 5 && r.goal === 1, r);
await pg.wait_for_timeout(500); await pg.evaluate('()=>{__dbg.P.y=-11}'); await pg.wait_game(900);
r = await pg.evaluate('()=>{const d=__dbg;return {y:d.P.y,x:d.P.x,t:document.getElementById("toast").textContent,stone:d.inv[d.B.STONE]}}');
ok('sky_fall_returns_home', Math.abs(r.y - 31) < .3 && Math.abs(r.x - 64.5) < .1 && r.t.includes('floated back') && r.stone > 5, r);
await pg.evaluate(`()=>{const d=__dbg;for(let y=29;y>=24;y--)d.setBlock(64,y,64,0);d.setBlock(64,30,64,0);d.P.y=-11;return 1}`); await pg.wait_game(1500);
r = await pg.evaluate('()=>{const d=__dbg;return {y:d.P.y,ground:d.P.ground,under:d.getBlock(64,30,64)}}');
ok('sky_home_regrows', r.ground && Math.abs(r.y - 31) < .3 && r.under === 1, r);
r = await pg.evaluate('()=>{const d=__dbg,s=d.skyIsl[0];stand(s.x,s.y+1,s.z);return s}'); await pg.wait_game(1200);
await pg.screenshot({ path: S + 'm2_sky_trader.png' });
let r2 = await pg.evaluate('()=>{const d=__dbg;return {goal:d.goals.trader,y:d.P.y,ground:d.P.ground}}');
ok('sky_reach_trader_goal', r2.goal === 1 && r2.ground, [r, r2]);
await pg.wait_game(5000);
r = await pg.evaluate('()=>{const d=__dbg;return d.animals.map(a=>[a.sp.n,+a.y.toFixed(1)])}');
ok('sky_animals_stay_on_islands', r.length >= 2 && r.every(([_, y]) => y > 20), r);
await pg.evaluate('()=>{const d=__dbg,s=d.skyIsl[1];stand(s.x-1,s.y+6,s.z-3);d.P.fly=false;aim(s.x+.5,s.y+1,s.z+.5)}'); await pg.wait_for_timeout(1200); await pg.screenshot({ path: S + 'm3_sky_crystal.png' });
await pg.evaluate('()=>{stand(66,31,66);__dbg.saveNow()}');
// ---------- One Block ----------
await menu(pg, '#mOne'); await pg.evaluate(HELP);
r = await pg.evaluate('()=>{const d=__dbg;return {g:d.game,y:d.P.y,ground:d.P.ground,ob:d.ob,blk:d.getBlock(...d.OB),an:d.animals.length,mode:d.mode}}');
ok('one_enter', r.g === 'one' && Math.abs(r.y - 31) < .2 && r.ground && r.ob === 0 && r.blk === 1 && r.an === 0 && r.mode === 1, r);
await pg.screenshot({ path: S + 'm4_one.png' });
// 30 Nov: new One Block worlds start on a cloud porch 4 blocks from the block (looking at it); these checks stand on the block, as after bridging to it
r = await pg.evaluate(`()=>{const d=__dbg,B=d.B,[x,y,z]=d.OB;stand(x,y+1,z);d.P.pitch=-1.55;let air=0;const seen={};
  for(let i=0;i<400&&d.ob<45;i++){d.act(false);const b=d.getBlock(x,y,z);if(b===0)air++;seen[b]=1}
  let tot=0;for(const k in d.inv)tot+=d.inv[k];return {ob:d.ob,air,kinds:Object.keys(seen).length,tot,phase:d.obPhase(),py:d.P.y,goal:d.goals.ob10,ph2:d.goals.ph2,stats:document.getElementById("stats").textContent}}`);
ok('one_block_regrows', r.ob === 45 && r.air === 0 && r.kinds >= 4 && r.tot >= 25 && r.phase === 1 && Math.abs(r.py - 31) < .3 && r.goal === 1 && r.ph2 === 1, r);
await pg.wait_for_timeout(700);
r = await pg.evaluate('()=>document.getElementById("stats").textContent'); ok('one_hud_phase', r.includes('Forest'), r);
r = await pg.evaluate(`()=>{const d=__dbg,[x,y,z]=d.OB;const b=+Object.keys(d.inv).find(k=>d.inv[k]>=3&&k!=String(d.B.LEAF));d.setSel(b);const n0=d.inv[b];
  d.P.yaw=0;d.P.pitch=-1.55;d.act(true);const north=d.getBlock(x,y,z-1);
  stand(x,y+1,z-1);d.P.yaw=0;d.P.pitch=-1.55;d.act(true);const north2=d.getBlock(x,y,z-2);
  stand(x,y+1,z);d.P.yaw=Math.PI/2;d.act(true);const east=d.getBlock(x+1,y,z);d.setSel(0);
  return {b,north,north2,east,used:n0-d.inv[b],py:d.P.y}}`);
ok('bridge_helper', r.north === r.b && r.north2 === r.b && r.east === r.b && r.used === 3, r);
r = await pg.evaluate(`()=>{const d=__dbg,B=d.B,[x,y,z]=d.OB;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(dx||dz)d.setBlock(x+dx,y,z+dz,B.PLANK);
  d.P.pitch=-1.55;for(let i=0;i<300&&d.ob<75;i++)d.act(false);
  return {ob:d.ob,an:d.animals.map(a=>[a.sp.n,Math.floor(a.x),Math.floor(a.z)]),obv:d.gst.obv}}`);
await pg.wait_game(2500);
r2 = await pg.evaluate('()=>__dbg.animals.map(a=>[a.sp.n,+a.y.toFixed(1)])');
ok('one_creatures_pop_beside', r.obv === 1 && r.an.some(([n]) => n === 'Villager') && r.an.every(([_, x, z]) => !(x === 64 && z === 64)) && r2.every(([_, y]) => y > 25), [r, r2]);
await pg.evaluate('()=>{__dbg.P.pitch=-.5;__dbg.P.yaw=2.4}'); await pg.wait_for_timeout(600); await pg.screenshot({ path: S + 'm5_one_platform.png' });
r = await pg.evaluate(`()=>{const d=__dbg,[x,y,z]=d.OB;const o=d.ob;d.setBlock(x,y,z,0);return o}`); await pg.wait_game(700);
r2 = await pg.evaluate('()=>{const d=__dbg;return [d.ob,d.getBlock(...d.OB)]}'); ok('one_block_never_missing', r2[1] !== 0 && r2[0] === r + 1, [r, r2]);
await pg.evaluate('()=>__dbg.saveNow()');
// ---------- Flat Builder ----------
await menu(pg, '#mFlat'); await pg.evaluate(HELP);
r = await pg.evaluate('()=>{const d=__dbg;return {g:d.game,mode:d.mode,y:d.P.y,h:d.heights[64*d.W+10],top:d.getBlock(10,30,10),an:d.animals.length,fly:getComputedStyle(document.getElementById("fly")).display}}');
ok('flat_enter', r.g === 'flat' && r.mode === 0 && Math.abs(r.y - 31) < .2 && r.h === 30 && r.top === 1 && 6 <= r.an && r.an <= 24 && r.fly === 'block', r);
await pg.screenshot({ path: S + 'm6_flat.png' });
r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;d.setSel(B.SBRICK);let n=0;for(let i=0;i<60;i++){const x=70+(i%10),z=60+Math.floor(i/10);aim(x+.5,31,z+.5);stand(x-2,31,z);aim(x+.5,31,z+.5);d.act(true);if(d.getBlock(x,31,z)===B.SBRICK)n++}
  return {n,placed:d.gst.placed,goal:d.goals.placed}}`);
ok('flat_place_goal', r.n >= 20 && r.placed >= 50 && r.goal === 1, r);
await pg.evaluate('()=>{const d=__dbg,B=d.B;for(let y=31;y<=52;y++)d.setBlock(40,y,40,B.STONE);stand(40,53,40);return 1}'); await pg.wait_game(1200);
r = await pg.evaluate('()=>__dbg.goals.high'); ok('flat_high_goal', r === 1, r);
await pg.evaluate('()=>{stand(66,31,70);aim(74,32,62);__dbg.saveNow()}'); await pg.wait_for_timeout(500); await pg.screenshot({ path: S + 'm7_flat_built.png' });
// ---------- Treasure Hunt ----------
await menu(pg, '#mHunt'); await pg.evaluate(HELP);
r = await pg.evaluate('()=>{const d=__dbg,B=d.B;return {g:d.game,mode:d.mode,tier:d.tier,n:d.huntSpots.length,all:d.huntSpots.every(s=>d.getBlock(s.x,s.y,s.z)===B.GCHEST),spots:d.huntSpots.map(s=>[s.x,s.y,s.z]),peace:d.GAMES.hunt.peace}}');
ok('hunt_enter', r.g === 'hunt' && r.mode === 1 && r.tier === 4 && r.n === 10 && r.all, r);
let far = 1e9; r.spots.forEach((a, i) => r.spots.slice(i + 1).forEach(c => { far = Math.min(far, Math.abs(a[0] - c[0]) + Math.abs(a[2] - c[2])) }));
ok('hunt_spots_spread', far >= 13, far);
await pg.wait_for_timeout(1600);
let st = await pg.evaluate('()=>document.getElementById("stats").innerText'); ok('hunt_hud', st.includes('0/10') && st.includes('0:0'), st);
await pg.screenshot({ path: S + 'm8_hunt.png' });
await pg.evaluate(`()=>{const d=__dbg,s=d.huntSpots[d.huntSpots.length-1];stand(s.x-3,s.y+1.2,s.z);aim(s.x+.5,s.y+.5,s.z+.5)}`); await pg.wait_for_timeout(900);
st = await pg.evaluate('()=>document.getElementById("stats").innerText'); ok('hunt_hot_when_close', st.includes('Burning') || st.includes('Hot'), st);
await pg.screenshot({ path: S + 'm9_hunt_chest.png' });
r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;const g0=d.gems;const sp=d.huntSpots;
  for(let i=sp.length-1;i>=1;i--){const s=sp[i];stand(s.x,s.y+1.01,s.z);for(let k=0;k<4&&d.getBlock(s.x,s.y,s.z)!==0;k++){d.P.pitch=-1.55;d.setBlock(s.x,s.y+1,s.z,0);d.setBlock(s.x,s.y+2,s.z,0);d.act(false)}}
  return {found:d.huntCount(),gems:d.gems-g0,fin:d.hunt.fin,h5:d.goals.h5,inv:d.inv[B.GCHEST]||0}}`);
ok('hunt_find_nine', r.found === 9 && r.gems >= 90 && r.fin === 0 && r.h5 === 1 && r.inv === 0, r);
await pg.wait_for_timeout(1200);
r = await pg.evaluate(`()=>{const d=__dbg,s=d.huntSpots[0];stand(s.x,s.y+1.01,s.z);d.setBlock(s.x,s.y+1,s.z,0);d.setBlock(s.x,s.y+2,s.z,0);d.P.pitch=-1.55;for(let k=0;k<4&&d.getBlock(s.x,s.y,s.z)!==0;k++)d.act(false);
  return {found:d.huntCount(),fin:d.hunt.fin,t:d.hunt.t,best:d.sets.best,h10:d.goals.h10,fast:d.goals.fast}}`);
ok('hunt_finish', r.found === 10 && r.fin === 1 && r.best >= 1 && r.h10 === 1 && r.fast === 1, r);
await pg.wait_for_timeout(4200);
let t = await pg.evaluate('()=>[document.getElementById("toast").textContent,document.getElementById("stats").innerText]'); ok('hunt_finish_toast', t[0].includes('ALL the treasure') && t[1].includes('🏆'), t);
const t1 = await pg.evaluate('()=>__dbg.hunt.t'); await pg.wait_for_timeout(1200); const t2 = await pg.evaluate('()=>__dbg.hunt.t'); ok('hunt_timer_stops', t1 === t2, [t1, t2]);
await pg.tap('#worldsb'); await pg.wait_for_timeout(300);
t = await pg.evaluate('()=>[...document.querySelectorAll("#shelf .wcard")].map(e=>e.textContent).join("|")'); ok('hunt_best_on_menu', t.includes('⏱'), t);
await pg.screenshot({ path: S + 'm10_menu_hunt.png' });
// ---------- Peaceful (classic world) ----------
await pg.tap('#mP'); await pg.wait_for_timeout(1500);
r = await pg.evaluate('()=>{const d=__dbg;d.setTod(.72);return {g:d.game,mode:d.mode,peace:d.peace,cur:d.worlds.find(w=>w.id===d.wid).kind,v:d.villages.length}}');
ok('peaceful_enter', r.g === 'classic' && r.mode === 1 && r.peace === 1 && r.cur === 'peaceful' && r.v >= 1, r);
await pg.wait_game(13000);
r = await pg.evaluate('()=>{const d=__dbg;return {light:d.light,host:d.animals.filter(a=>a.hostile).length}}'); ok('peaceful_no_gloops', r.light < .7 && r.host === 0, r);
await pg.screenshot({ path: S + 'm11_peaceful_night.png' });
await menu(pg, '#mS');
r = await pg.evaluate('()=>{const d=__dbg;d.setTod(.72);return [d.peace,d.mode]}'); await pg.wait_game(8000);
const h = await pg.evaluate('()=>__dbg.animals.filter(a=>a.hostile).length'); ok('survival_still_has_gloops', eq(r, [0, 1]) && h >= 1, [r, h]);
// ---------- separate save slots + reload ----------
await pg.evaluate('()=>{__dbg.setTod(.1);__dbg.saveNow()}');
await pg.wait_for_timeout(600);
// 30 Nov: worlds live on the shelf (IndexedDB), one record each
const keys = await pg.evaluate('()=>__dbg.worlds.map(w=>w.game).sort()');
ok('save_slots', ['classic', 'hunt', 'one', 'flat', 'sky'].every(k => keys.includes(k)) && keys.length === 5, keys);
const seeds = await pg.evaluate('async ()=>{const out=[];for(const g of ["classic","sky","one","flat","hunt"]){const w=__dbg.worlds.find(w=>w.game===g);const o=await __dbg.loadWorld(w.id);out.push([o.game,o.seed,o.mode,Object.keys(o.diffs).length])}return out}');
ok('slots_hold_own_worlds', eq(seeds.map(s => s[0]), ['classic', 'sky', 'one', 'flat', 'hunt']) && new Set(seeds.map(s => s[1])).size === 5, seeds);
await menu(pg, '#mSky');
r = await pg.evaluate('()=>{const d=__dbg,B=d.B;return {g:d.game,x:d.P.x,z:d.P.z,stone:d.inv[B.STONE],kit:d.goals.kit,spring:d.gst.spring,trader:d.goals.trader}}');
ok('sky_state_kept_after_switching', r.g === 'sky' && Math.abs(r.x - 66.5) < .1 && Math.abs(r.z - 66.5) < .1 && r.stone > 5 && r.kit === 1 && r.spring === 40 && r.trader === 1, r);
await pg.reload(); await pg.wait_for_timeout(1500);
r = await pg.evaluate('()=>{const d=__dbg;return {g:d.game,x:d.P.x,voidW:d.voidW,paused:d.paused,cur:d.worlds.find(w=>w.id===d.wid).kind}}');
ok('reload_returns_to_last_game', r.g === 'sky' && Math.abs(r.x - 66.5) < .1 && r.voidW && !r.paused && r.cur === 'sky', r);
await pg.tap('#mOne'); await pg.wait_for_timeout(1200);
r = await pg.evaluate('()=>{const d=__dbg;return {ob:d.ob,blk:d.getBlock(...d.OB),vill:d.animals.filter(a=>a.sp.n==="Villager").length,plank:d.getBlock(65,30,64)}}');
ok('one_block_state_after_reload', r.ob >= 76 && r.blk !== 0 && r.vill === 1 && r.plank === 11, r);
// 30 Nov: "start over" is gone; a new One Block world sits beside the old one, and nothing else changes
await pg.evaluate('()=>__dbg.newWorld()'); await pg.wait_for_timeout(900);
r = await pg.evaluate('async ()=>{const d=__dbg;const sw=d.worlds.find(w=>w.game==="sky");const sky=await d.loadWorld(sw.id);const ones=d.worlds.filter(w=>w.game==="one");const old=await d.loadWorld(ones[0].id);return {g:d.game,ob:d.ob,blk:d.getBlock(...d.OB),plank:d.getBlock(65,30,64),skykit:sky.goals.kit,an:d.animals.length,ones:ones.length,oldob:old.ob}}');
ok('start_over_resets_only_this_game', r.g === 'one' && r.ob === 0 && r.blk === 1 && r.plank === 0 && r.skykit === 1 && r.an === 0 && r.ones === 2 && r.oldob >= 76, r);
await pg.set_viewport_size({ width: 780, height: 390 }); await pg.wait_for_timeout(500); await pg.screenshot({ path: S + 'm12_menu_landscape.png' });
ok('no_errors', !errs.length, errs);
end(); await b.close();
