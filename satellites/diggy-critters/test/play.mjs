// Part 9: a script that plays the game and measures. Every dig is a real act() on a real block of a generated world; every craft is a real tap.
// It climbs the pickaxe ladder Starter -> Gem, finishes a Treasure Hunt, takes One Block into its second phase, faints and wakes up safe,
// and invents a critter, hatches it and rides it. It prints what it measured.
import { browser, newpage, URL, S, suite } from './common.mjs';
const { ok, end } = suite('play');
const M = {};
const b = await browser(); const [ctx, pg, errs] = await newpage(b, 390, 844);
await pg.goto(URL); await pg.wait_for_timeout(1200);
const HELP = `()=>{const d=__dbg;window.aim=(x,y,z)=>{const dx=x-d.P.x,dy=y-(d.P.y+1.6),dz=z-d.P.z;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
 // find the nearest block of a kind that has open air next to it, stand in that air and dig it with real taps; returns the taps used
 window.mine=(id,from)=>{const B=d.B;let best=null,bd=1e9;const fx=from?from[0]:d.P.x,fz=from?from[1]:d.P.z;
   for(let y=1;y<62;y++)for(let z=2;z<126;z++)for(let x=2;x<126;x++){if(d.getBlock(x,y,z)!==id)continue;const dd=(x-fx)**2+(z-fz)**2+(y-d.P.y)**2;if(dd>=bd)continue;
     for(const[ax,az]of[[1,0],[-1,0],[0,1],[0,-1]]){if(!d.getBlock(x+ax,y,z+az)&&!d.getBlock(x+ax,y+1,z+az)&&d.getBlock(x+ax,y-1,z+az)){best=[x,y,z,x+ax,z+az];bd=dd;break}}}
   if(!best)return -1;const[x,y,z,sx,sz]=best;d.P.x=sx+.5;d.P.z=sz+.5;d.P.y=y;d.P.vy=0;d.P.fallTop=y;d.setSel(0);let n=0;
   while(d.getBlock(x,y,z)===id&&n<20){aim(x+.5,y+.5,z+.5);d.act(false,n>0);n++}return n}}`;
const tapCraft = async o => { await pg.tap('#craftb'); await pg.wait_for_timeout(250); const i = await pg.evaluate(`()=>__dbg.RECIPES.findIndex(r=>${o})`); await pg.tap('#pbody button[data-c="' + i + '"]'); await pg.wait_for_timeout(200); await pg.tap('#pclose'); await pg.wait_for_timeout(100) };
// ---------- 1. the pickaxe ladder by real digging and real crafting (Survival, classic world) ----------
await pg.tap('#mS'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
const t0 = await pg.evaluate('()=>__dbg.ptime'); let taps = 0; const ladder = [];
const dig = async (id, times) => { for (let k = 0; k < times; k++) { const n = await pg.evaluate(`()=>mine(${id})`); if (n < 0) return false; taps += n } return true };
const B = await pg.evaluate('()=>__dbg.B');
await dig(B.WOOD, 2); for (let k = 0; k < 2; k++) await tapCraft('r.o===' + B.PLANK);
await tapCraft('r.tool===1'); ladder.push(await pg.evaluate('()=>[__dbg.tier,__dbg.needHits(__dbg.B.STONE)]'));
await dig(B.WOOD, 1); await tapCraft('r.o===' + B.PLANK); await dig(B.STONE, 3); for (let k = 0; k < 3; k++) await tapCraft('r.o===' + B.COBBLE);
await tapCraft('r.tool===2'); ladder.push(await pg.evaluate('()=>[__dbg.tier,__dbg.needHits(__dbg.B.STONE)]'));
let ores = 0; while ((await pg.evaluate('()=>__dbg.gems')) < 15 && ores < 40) { const g = await pg.evaluate('()=>__dbg.gems'); await dig(g < 8 ? B.COAL : B.GOLD, 1); ores++ }
await dig(B.WOOD, 1); await tapCraft('r.o===' + B.PLANK); await tapCraft('r.tool===3'); ladder.push(await pg.evaluate('()=>[__dbg.tier,__dbg.needHits(__dbg.B.STONE)]'));
while ((await pg.evaluate('()=>__dbg.gems')) < 30 && ores < 80) { await dig(B.GEM, 1) || await dig(B.GOLD, 1); ores++ }
await dig(B.CRYSTAL, 2); await tapCraft('r.tool===4'); ladder.push(await pg.evaluate('()=>[__dbg.tier,__dbg.needHits(__dbg.B.STONE)]'));
M.pickaxe = { ladder_tier_and_stone_hits: ladder, digTaps: taps, oreBlocks: ores, gameMinutesIncludingTeleports: +((await pg.evaluate('()=>__dbg.ptime')) - t0).toFixed(1) };
ok('pickaxe_ladder_starter_to_gem', ladder.length === 4 && ladder[3][0] === 4 && ladder.map(l => l[1]).join() === '3,2,1,1', M.pickaxe);
// ---------- 2. a whole Treasure Hunt: stand by each chest and dig it; and how far the chests are apart ----------
await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mHunt'); await pg.wait_for_timeout(1200); await pg.evaluate(HELP);
const hunt = await pg.evaluate(`()=>{const d=__dbg,sp=d.huntSpots.slice();let x=d.P.x,z=d.P.z,route=0,taps=0;const left=sp.slice();
  while(left.length){left.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));const s=left.shift();route+=Math.hypot(s.x-x,s.z-z);x=s.x;z=s.z;
    for(let k=0;k<3;k++)d.setBlock(s.x,s.y+1+k,s.z,0);d.P.x=s.x+.5;d.P.z=s.z+.5;d.P.y=s.y+1.01;d.P.vy=0;d.P.fallTop=d.P.y;d.P.pitch=-1.55;let n=0;while(d.getBlock(s.x,s.y,s.z)===d.B.GCHEST&&n<6){d.act(false,n>0);n++}taps+=n}
  return {found:d.huntCount(),fin:d.hunt.fin,taps,routeBlocks:Math.round(route),walkMinutesAt4_4:+(route/4.4/60).toFixed(1),goals:['h1','h5','h10'].map(g=>d.goals[g])}}`);
M.treasureHunt = hunt; ok('treasure_hunt_finished', hunt.found === 10 && hunt.fin === 1, hunt);
// ---------- 3. One Block into its second phase ----------
await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mOne'); await pg.wait_for_timeout(1200);
// 30 Nov: new One Block worlds start on a cloud porch; the block is dug from there, aimed at like a child would
const one = await pg.evaluate(`()=>{const d=__dbg;d.setSel(0);let taps=0;const t0=d.ptime;while(d.obPhase()<1&&taps<400){const[x,y,z]=d.OB;const dx=x+.5-d.P.x,dy=y+.5-(d.P.y+1.6),dz=z+.5-d.P.z;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));d.act(false,taps>0);taps++}
  let blocks=0;for(const k in d.inv)blocks+=d.inv[k];return {phase:d.PHASES[d.obPhase()].n,ob:d.ob,taps,blocks,gems:d.gems,animals:d.animals.length}}`);
M.oneBlock = one; ok('one_block_second_phase', one.phase === 'Forest' && one.ob === 40, one);
// ---------- 4. a faint and a safe wake-up (falls in Survival) ----------
await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mS'); await pg.wait_for_timeout(1000);
const inv0 = await pg.evaluate('()=>JSON.stringify(__dbg.inv)');
let falls = 0, fainted = null;
for (; falls < 8; falls++) {
  await pg.evaluate('()=>{const d=__dbg;d.P.y=d.topSolid(Math.floor(d.P.x),Math.floor(d.P.z))+14;d.P.vy=0;d.P.fallTop=d.P.y;d.P.safe=false;window.hp0=d.hp}');
  await pg.wait_game(2600); const t = await pg.evaluate('()=>[__dbg.hp,document.getElementById("toast").textContent,hp0]');
  if (t[1].includes('fainted')) { fainted = t; break } }
const after = await pg.evaluate('()=>{const d=__dbg,v=d.villages[0];return {hp:d.hp,nearVillage:Math.round(Math.hypot(d.P.x-v.x,d.P.z-v.z)),inv:JSON.stringify(d.inv)}}');
M.faint = { fallsOf14Blocks: falls + 1, toast: fainted && fainted[1], hpAfter: after.hp, blocksFromVillage: after.nearVillage, keptEverything: after.inv === inv0 };
ok('faint_and_wake_up_safe', fainted && after.hp === 10 && after.nearVillage < 16 && after.inv === inv0, M.faint);
// ---------- 5. invent a critter, hatch it, ride it ----------
await pg.tap('#makeb'); await pg.wait_for_timeout(250); await pg.tap('[data-a="omaker:0"]'); await pg.wait_for_timeout(500);
await pg.tap('[data-a="mkrand:0"]'); await pg.wait_for_timeout(200); await pg.tap('[data-a="mkcyc:13"]'); await pg.wait_for_timeout(150);
await pg.tap('[data-a="hatch:0"]'); await pg.wait_for_timeout(900); await pg.evaluate(HELP);
await pg.evaluate('()=>{const d=__dbg,a=d.pets.find(a=>a.sp.custom);a.moving=false;a.timer=20;a.follow=0;d.P.x=a.x;d.P.z=a.z+2.2;d.P.y=a.y;aim(a.x,a.y+a.sp.leg+a.sp.bh*.5,a.z);d.setSel(0);d.act(false)}');
await pg.wait_for_timeout(300); await pg.tap('[data-a="tride:0"]'); await pg.wait_for_timeout(400);
const ride = await pg.evaluate('()=>{const d=__dbg;return {riding:!!d.P.ride,name:d.P.ride&&d.P.ride.sp.n,rideSpeed:+d.P.rs.toFixed(2),walkSpeed:4.4,jump:d.P.rj,glides:!!d.P.rg}}');
M.critterRide = ride; ok('invented_critter_ridden', ride.riding && ride.name && ride.rideSpeed > 0, ride);
await pg.screenshot({ path: S + 'p_ride.png' });
console.log('MEASURED ' + JSON.stringify(M, null, 1));
ok('no_errors', !errs.length, errs);
end(); await b.close();
