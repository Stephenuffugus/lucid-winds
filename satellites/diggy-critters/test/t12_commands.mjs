// Lane 3b part 1 (30 Nov): tell critters what to do. Every command by real taps on the critter and on the wheel's picture buttons;
// commands survive a reload; ten followers queue without piling up and do not hurt frame time; no "Goal done" before the first step.
// Waits are in GAME time (wait_game), never wall time. Run all, or one part: node t12_commands.mjs cmd|ten|goal
import { browser, newpage, URL, S, suite, sleep } from './common.mjs';
const { ok, end } = suite('t12_commands');
const only = process.argv[2] || '';
const b = await browser();
const tap = async (pg, x, y) => { await pg.p.touchscreen.tap(Math.round(x), Math.round(y)); await sleep(160) };
// a new world raises the first-frame cover again; wait for it to lift (game time, at most 30 s of wall time)
const kind = async (pg, k) => { await pg.evaluate(`()=>__dbg.newKind(${JSON.stringify(k)})`); try { await pg.p.waitForFunction('!__dbg.coverUp', { timeout: 30000 }) } catch (e) {} await pg.wait_game(300) };
async function fresh(w = 390, h = 844) { const [ctx, pg, errs] = await newpage(b, w, h); await pg.goto(URL); await pg.wait_for_timeout(800); return [ctx, pg, errs] }
// a clear flat yard, the player at its middle looking north (-z), one wild critter 3 ahead held still
const YARD = `()=>{const d=__dbg;d.setMode(0);d.P.fly=false;const x=40,z=40,y=d.topSolid(x,z)+1;window.Y=[x,y,z];
  for(let dz=-12;dz<=12;dz++)for(let dx=-12;dx<=12;dx++){for(let dy=0;dy<8;dy++)d.setBlock(x+dx,y+dy,z+dz,0);d.setBlock(x+dx,y-1,z+dz,d.B.GRASS)}
  d.P.x=x+.5;d.P.y=y;d.P.z=z+.5;d.P.vy=0;d.P.fallTop=y;d.P.yaw=0;d.P.pitch=-.35;
  // no wild critter may wander into the yard and take a tap meant for the test's own
  for(const a of d.animals.slice())if(!a.pet&&!a.kept)d.animals.splice(d.animals.indexOf(a),1);
  window.crit=(i,ox,oz)=>{const a=d.mk(d.SPECIES[i],x+.5+ox,y,z+.5+oz);a.timer=99;a.heading=Math.PI;d.animals.push(a);return a};
  window.C=crit(0,0,-3);return d.animals.indexOf(C)}`;
const wheel = '()=>{const w=__dbg.cmd.wheel;return w?{ks:w.ks,n:document.querySelectorAll("#cwheel .cwb").length}:null}';
const btnAt = k => `()=>{const e=document.querySelector('#cwheel .cwb[data-c="${k}"]');if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width]}`;
async function tapCrit(pg) { await pg.evaluate('()=>{C.timer=Math.max(C.timer,2)}'); const s = await pg.evaluate('()=>__dbg.scr(C.x,C.y+.45,C.z)'); await tap(pg, s[0], s[1]); return s }
// tap the critter, wait for the wheel to finish popping in, tap the picture; one more try if the tap met the critter mid-hop
async function command(pg, k) { let w = null, p = null;
  for (let i = 0; i < 2 && !p; i++) { if (i) await pg.wait_game(1200); await tapCrit(pg);
    try { await pg.p.waitForFunction('!!__dbg.cmd.wheel', { timeout: 3000 }) } catch (e) {} await sleep(250);
    w = await pg.evaluate(wheel); p = await pg.evaluate(btnAt(k)) }
  if (!p) return { w, p }; await tap(pg, p[0], p[1]); return { w, p, after: await pg.evaluate(wheel) } }

if (!only || only === 'cmd') {
  const [ctx, pg, errs] = await fresh();
  await kind(pg, 'flat'); await pg.evaluate(YARD); await pg.wait_game(300);
  // a wild critter says hi on the first tap and opens no wheel
  // (on a loaded box a tap on a critter placed a moment ago now and then lands before its first frame: one retry, and the log says so)
  await tapCrit(pg); if (!await pg.evaluate('()=>C.hi')) { console.log('RETRY first tap'); await pg.wait_game(800); await tapCrit(pg) }
  let w = await pg.evaluate(wheel);
  ok('first_tap_says_hi_only', w === null && await pg.evaluate('()=>C.hi===true'), w);
  // the second tap opens the wheel: five picture buttons, each 64 px or more, nothing to read (after the happy hop has landed)
  await pg.wait_game(1200); await tapCrit(pg); try { await pg.p.waitForFunction('!!__dbg.cmd.wheel', { timeout: 3000 }) } catch (e) {}
  if (!await pg.evaluate(wheel)) { console.log('RETRY second tap'); await pg.wait_game(1200); await tapCrit(pg) } await sleep(250); w = await pg.evaluate(wheel);
  const sz = await pg.evaluate('()=>[...document.querySelectorAll("#cwheel .cwb")].map(e=>[e.offsetWidth,e.textContent.trim().length,!!e.querySelector("svg")])');
  ok('second_tap_opens_wheel', w && w.n === 5 && w.ks.join() === 'sit,stay,fol,home,dance' && sz.every(q => q[0] >= 64 && q[1] === 0 && q[2]), { w, sz });
  await pg.screenshot({ path: S + 'c1_wheel.png' });
  // a tap elsewhere closes it and digs nothing
  const before = await pg.evaluate('()=>__dbg.getBlock(Y[0]-2,Y[1]-1,Y[2]-3)');
  await tap(pg, 60, 300); w = await pg.evaluate(wheel);
  ok('tap_elsewhere_closes', w === null && await pg.evaluate('()=>__dbg.getBlock(Y[0]-2,Y[1]-1,Y[2]-3)') === before, w);
  // SIT: it sits where it is and stays sat while you walk away; it looks at you
  let r = await command(pg, 'sit');
  const p0 = await pg.evaluate('()=>[C.x,C.z]');
  await pg.evaluate('()=>{__dbg.P.x+=5}'); await pg.wait_game(2500);
  await pg.evaluate('()=>{__dbg.P.x-=5}'); await pg.wait_game(300);
  r = await pg.evaluate('()=>({cmd:C.cmd,sit:C.sit,k:__dbg.cmd.cmdKey(C),x:C.x,z:C.z,badge:[...document.querySelectorAll("#cbadges .cbg")].filter(e=>e.style.display==="block").length})');
  ok('sit_lasts', r.cmd === 1 && r.sit && r.k === 'sit' && Math.hypot(r.x - p0[0], r.z - p0[1]) < .05 && r.badge >= 1, r);
  await pg.evaluate('()=>{__dbg.P.yaw=0;__dbg.P.z+=3;__dbg.P.pitch=-.25}'); await pg.wait_game(300);
  await pg.screenshot({ path: S + 'c2_sitting.png' }); await pg.evaluate('()=>{__dbg.P.z-=3;__dbg.P.pitch=-.35}'); await pg.wait_game(200);
  // STAY: stands, waits, does not wander
  await command(pg, 'stay'); await pg.evaluate('()=>{C.timer=0}'); await pg.wait_game(4000);
  r = await pg.evaluate('()=>({cmd:C.cmd,sit:C.sit,stay:C.stay,x:C.x,z:C.z})');
  ok('stay_lasts', r.cmd === 2 && !r.sit && r.stay && Math.hypot(r.x - p0[0], r.z - p0[1]) < .05, r);
  // FOLLOW: walk 9 blocks away; it trots after you
  await command(pg, 'fol'); await pg.evaluate('()=>{__dbg.P.x+=9}'); await pg.wait_game(5000);
  r = await pg.evaluate('()=>({cmd:C.cmd,d:Math.hypot(C.x-__dbg.P.x,C.z-__dbg.P.z),k:__dbg.cmd.cmdKey(C)})');
  ok('follow_keeps_up', r.cmd === 3 && r.d < 3.6 && r.k === 'fol', r);
  // far away while flying: it pops up on the ground near you, not in the air
  await pg.evaluate('()=>{const d=__dbg;d.P.fly=true;d.P.x=Y[0]+.5;d.P.z=Y[2]+.5-11;d.P.y=Y[1]+6;C.x=Y[0]+.5+11;C.z=Y[2]+.5+11}'); await pg.wait_game(800);
  await pg.evaluate('()=>{__dbg.P.z-=30}'); await pg.wait_game(1200);
  r = await pg.evaluate('()=>({d:Math.hypot(C.x-__dbg.P.x,C.z-__dbg.P.z),y:C.y,g:C.ground,top:__dbg.topSolid(Math.floor(C.x),Math.floor(C.z))})');
  ok('follow_never_lost_when_flying', r.d < 6 && Math.abs(r.y - (r.top + 1)) < .3, r);
  await pg.evaluate('()=>{const d=__dbg;d.P.fly=false;d.P.x=Y[0]+.5;d.P.z=Y[2]+.5;d.P.y=Y[1];d.P.vy=0;C.x=Y[0]+.5;C.z=Y[2]-2.5;C.y=Y[1];C.vy=0;d.P.yaw=0}'); await pg.wait_game(400);
  // GO HOME: it walks back to the place it was first greeted (its nest) and sits there
  const nest = await pg.evaluate('()=>C.nest');
  await pg.evaluate('()=>{C.x=Y[0]+.5+1;C.z=Y[2]+.5-3;C.nest=[C.x+5,Y[1],C.z]}');
  await command(pg, 'home'); await pg.wait_game(6000);
  r = await pg.evaluate('()=>({cmd:C.cmd,at:C.atHome,d:Math.hypot(C.x-C.nest[0],C.z-C.nest[2]),sit:C.sit,k:__dbg.cmd.cmdKey(C)})');
  ok('go_home_walks_there', r.cmd === 4 && r.at && r.d < 1 && r.sit && r.k === 'home', { r, nest });
  // DANCE: a short happy loop, then back to what it was doing
  await pg.evaluate('()=>{C.x=Y[0]+.5;C.z=Y[2]+.5-3;C.nest=[C.x,Y[1],C.z];C.home=C.nest.slice()}'); await pg.wait_game(200);
  await command(pg, 'dance'); r = await pg.evaluate('()=>__dbg.cmd.cmdKey(C)');
  const h0 = await pg.evaluate('()=>C.heading'); await pg.wait_game(1000); const h1 = await pg.evaluate('()=>C.heading');
  await pg.wait_game(3000);
  const r2 = await pg.evaluate('()=>({k:__dbg.cmd.cmdKey(C),cmd:C.cmd})');
  ok('dance_then_back', r === 'dance' && Math.abs(h1 - h0) > 2 && r2.k === 'home' && r2.cmd === 4, { r, h0, h1, r2 });
  // a pet (told to stay, so it does not trot up to you between the look and the tap) gets the same wheel plus ride, jobs and its card; jobs opens four job pictures
  await pg.evaluate('()=>{const a=crit(1,1,-4);a.hi=true;a.pet=true;a.cmd=2;a.stay=true;window.PT=a}'); await pg.wait_game(400);
  let s;
  for (let i = 0; i < 2; i++) { s = await pg.evaluate('()=>__dbg.scr(PT.x,PT.y+.45,PT.z)'); await tap(pg, s[0], s[1]);
    try { await pg.p.waitForFunction('!!__dbg.cmd.wheel', { timeout: 3000 }) } catch (e) {} if (await pg.evaluate(wheel)) break; console.log('RETRY pet tap', JSON.stringify(await pg.evaluate(`()=>({s:__dbg.scr(PT.x,PT.y+.45,PT.z),PT:[PT.x,PT.y,PT.z,PT.hi,PT.pet],C:[C.x,C.y,C.z],P:[__dbg.P.x,__dbg.P.y,__dbg.P.z,__dbg.P.yaw,__dbg.P.pitch],paused:__dbg.paused,panel:document.getElementById('panel').style.display,toast:document.getElementById('toast').textContent})`))); await pg.screenshot({ path: S + 'c9_pet_retry.png' }); await pg.wait_game(1200) }
  await sleep(250); w = await pg.evaluate(wheel);
  let jb = await pg.evaluate(btnAt('jobs')); if (jb) await tap(pg, jb[0], jb[1]);
  const wj = await pg.evaluate(wheel);
  const j2 = await pg.evaluate(btnAt('j2')); if (j2) await tap(pg, j2[0], j2[1]);
  ok('pet_wheel_ride_jobs', w && w.n === 8 && w.ks.slice(5).join() === 'ride,jobs,more' && wj && wj.ks.join() === 'j0,j1,j2,j3,back' && await pg.evaluate('()=>PT.job===2'), { w, wj });
  // the command survives a save and a reload (the wild critter is now a kept friend)
  await pg.evaluate('()=>{__dbg.cmd.setCmd(PT,"sit");__dbg.saveNow()}'); await pg.wait_for_timeout(700);
  await pg.reload(); await pg.wait_game(500);
  const ldr = await pg.evaluate('()=>__dbg.coverUp');
  r = await pg.evaluate('()=>__dbg.animals.filter(a=>a.pet||a.kept).map(a=>({pet:!!a.pet,kept:!!a.kept,cmd:a.cmd,sit:!!a.sit,at:!!a.atHome,job:a.job|0,k:__dbg.cmd.cmdKey(a)}))');
  ok('commands_survive_reload', r.length === 2 && r.some(q => q.kept && q.cmd === 4 && q.at && q.k === 'home') && r.some(q => q.pet && q.cmd === 1 && q.sit && q.job === 2), r);
  ok('no_page_errors_cmd', errs.length === 0, errs);
  await ctx.close();
}

if (!only || only === 'ten') {
  const [ctx, pg, errs] = await fresh();
  await kind(pg, 'flat'); await pg.evaluate(YARD); await pg.evaluate('()=>{const i=__dbg.animals.indexOf(C);__dbg.animals.splice(i,1)}');
  await pg.wait_game(1500);
  // frame script time with nobody following, then with ten followers walking behind you
  const meas = async () => { await pg.evaluate('()=>__dbg.perf.reset()'); await pg.wait_game(3000); return pg.evaluate('()=>({avg:__dbg.perf.sum/Math.max(1,__dbg.perf.n),n:__dbg.perf.n})') };
  await pg.evaluate('()=>{window.walk=setInterval(()=>{__dbg.inp.mf=1},50)}');
  const base = await meas();
  await pg.evaluate('()=>{for(let i=0;i<10;i++){const a=crit(i%8,(i%5)-2,2+Math.floor(i/5));a.hi=true;a.timer=0;__dbg.cmd.setCmd(a,"fol")}}');
  await pg.evaluate('()=>{__dbg.P.yaw=Math.PI/2}');
  await pg.wait_game(2000);
  const ten = await meas();
  await pg.evaluate('()=>{clearInterval(walk);__dbg.inp.mf=0}'); await pg.wait_game(3000);
  const r = await pg.evaluate(`()=>{const L=__dbg.cmd.followers();let close=9;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)close=Math.min(close,Math.hypot(L[i].x-L[j].x,L[i].z-L[j].z));
    return {n:L.length,close,far:Math.max(...L.map(a=>Math.hypot(a.x-__dbg.P.x,a.z-__dbg.P.z))),badges:[...document.querySelectorAll("#cbadges .cbg")].filter(e=>e.style.display==="block").length}}`);
  ok('ten_followers_queue', r.n === 10 && r.close > .45 && r.far < 22, r);
  await pg.evaluate('()=>{const d=__dbg,L=d.cmd.followers(),a=L[4];d.P.yaw=Math.atan2(a.x-d.P.x,-(a.z-d.P.z));d.P.pitch=-.3}'); await pg.wait_game(300);
  const bd = await pg.evaluate('()=>[...document.querySelectorAll("#cbadges .cbg")].filter(e=>e.style.display==="block").length');
  ok('follower_badges_show', bd >= 2, bd);
  ok('ten_followers_frame_time', ten.avg < Math.max(base.avg * 1.5, base.avg + 3), { base, ten });
  await pg.evaluate('()=>{const d=__dbg;d.P.yaw=-Math.PI/2+.25;d.P.pitch=-.3;const L=d.cmd.followers();for(const a of L.slice(3))d.cmd.setCmd(a,"stay")}'); await pg.wait_game(300);
  await pg.evaluate('()=>{const d=__dbg,L=d.cmd.followers();for(const a of d.animals)if(a.kept&&!L.includes(a)){a.x+=40}}'); await pg.wait_game(2500);
  // walk a few steps so the three line up behind, then turn round to look at them
  await pg.evaluate('()=>{const d=__dbg;d.P.yaw=Math.PI/2;window.walk=setInterval(()=>{d.inp.mf=1},50)}'); await pg.wait_game(2500); await pg.evaluate('()=>{clearInterval(walk);__dbg.inp.mf=0}'); await pg.wait_game(1500);
  // seen from a step back and above, so the line shows (from the player's own eyes it lines up behind the first one)
  await pg.evaluate('()=>{const d=__dbg,L=d.cmd.followers();let x=0,z=0;for(const a of L){x+=a.x;z+=a.z}x/=L.length;z/=L.length;d.P.yaw=Math.atan2(x-d.P.x,-(z-d.P.z));d.view.setView(1,0);d.view.VIEW.d=7;d.P.pitch=-.8}'); await pg.wait_game(1200);
  await pg.screenshot({ path: S + 'c3_three_following.png' }); await pg.evaluate('()=>__dbg.view.setView(0,0)');
  ok('no_page_errors_ten', errs.length === 0, errs);
  await ctx.close();
}

if (!only || only === 'goal') {
  const [ctx, pg, errs] = await fresh();
  await kind(pg, 'creative');
  // a goal finished before the first step waits; its toast comes after the first step
  const r0 = await pg.evaluate('()=>{const d=__dbg;const g=d.GOALS?null:null;d.done("tame");return {acted:d.cmd.acted,q:d.cmd.goalQ(),t:document.getElementById("toast").textContent}}');
  await pg.wait_game(800);
  const t1 = await pg.evaluate('()=>({t:document.getElementById("toast").textContent,o:document.getElementById("toast").style.opacity})');
  await pg.evaluate('()=>{window.walk=setInterval(()=>{__dbg.inp.mf=1},50)}'); await pg.wait_game(1500); await pg.evaluate('()=>{clearInterval(walk);__dbg.inp.mf=0}');
  await pg.wait_game(800);
  const t2 = await pg.evaluate('()=>({t:document.getElementById("toast").textContent,acted:__dbg.cmd.acted,q:__dbg.cmd.goalQ()})');
  ok('goal_toast_waits_for_first_step', !r0.acted && r0.q >= 1 && !/Goal done/.test(t1.t) && t2.acted && /Goal done/.test(t2.t) && t2.q === 0, { r0, t1, t2 });
  ok('no_page_errors_goal', errs.length === 0, errs);
  await ctx.close();
}
await b.close(); end();
