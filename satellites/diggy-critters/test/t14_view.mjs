// Lane 3b part 3 (30 Nov): step back to see what you built. Real taps on View, plus and minus; a real two-finger pinch; place and dig
// by tap from the stepped-back view at three zoom levels and from the big picture; the camera never inside a wall in a small room;
// the view survives a reload. Waits are in GAME time. Run all, or one part: node t14_view.mjs build|room|keep
import { browser, newpage, URL, S, suite, sleep } from './common.mjs';
const { ok, end } = suite('t14_view');
const only = process.argv[2] || '';
const b = await browser();
const tap = async (pg, x, y) => { await pg.p.touchscreen.tap(Math.round(x), Math.round(y)); await sleep(160) };
const kind = async (pg, k) => { await pg.evaluate(`()=>__dbg.newKind(${JSON.stringify(k)})`); try { await pg.p.waitForFunction('!__dbg.coverUp', { timeout: 30000 }) } catch (e) {} await pg.wait_game(300) };
async function fresh(w = 390, h = 844) { const [ctx, pg, errs] = await newpage(b, w, h); await pg.goto(URL); await pg.wait_for_timeout(800); return [ctx, pg, errs] }
const box = sel => `()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height,getComputedStyle(e).display]}`;
const tapSel = async (pg, sel) => { const r = await pg.evaluate(box(sel)); if (!r) return null; await tap(pg, r[0], r[1]); return r };
const YARD = `()=>{const d=__dbg;d.setMode(0);d.P.fly=false;const x=40,z=40,y=d.topSolid(x,z)+1;window.Y=[x,y,z];
  for(let dz=-16;dz<=16;dz++)for(let dx=-16;dx<=16;dx++){for(let dy=0;dy<12;dy++)d.setBlock(x+dx,y+dy,z+dz,0);d.setBlock(x+dx,y-1,z+dz,d.B.GRASS)}
  // no wild critter may wander into the yard and take a tap meant for the test's own
  for(const a of d.animals.slice())if(!a.pet&&!a.kept)d.animals.splice(d.animals.indexOf(a),1);
  d.P.x=x+.5;d.P.y=y;d.P.z=z+.5;d.P.vy=0;d.P.fallTop=y;d.P.yaw=0;d.P.pitch=-.5;
  const btn=s=>[...document.querySelectorAll('button,#pad,#hot,#map,#stats')].some(e=>{const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).display!=='none'&&s[0]>r.left-16&&s[0]<r.right+16&&s[1]>r.top-16&&s[1]<r.bottom+16});
  // a ground cell 3 to 7 ahead whose top face is on screen and away from every button
  window.pickG=()=>{for(const r of[4,5,3,6,7])for(const dx of[0,1,-1,2,-2]){const gx=x+dx,gz=z-r,s=d.scr(gx+.5,y,gz+.5);if(s&&s[0]>30&&s[0]<innerWidth-30&&s[1]>120&&s[1]<innerHeight-150&&!btn(s)&&d.getBlock(gx,y,gz)===0)return {x:gx,y:y-1,z:gz,s}}return null};
  return Y}`;
// place a plank on a ground cell by one tap on its top face, then dig it by one tap on the new block's top face
async function placeDig(pg) {
  const g = await pg.evaluate('()=>{__dbg.setSel(__dbg.B.PLANK);const g=pickG();window.G=g;return g}');
  if (!g) return { g };
  await tap(pg, g.s[0], g.s[1]); await pg.wait_game(150);
  const placed = await pg.evaluate('()=>__dbg.getBlock(G.x,G.y+1,G.z)===__dbg.B.PLANK');
  const s2 = await pg.evaluate('()=>__dbg.scr(G.x+.5,G.y+2,G.z+.5)');
  await pg.evaluate('()=>__dbg.setSel(0)'); await tap(pg, s2[0], s2[1]); await pg.wait_game(150);
  const dug = await pg.evaluate('()=>__dbg.getBlock(G.x,G.y+1,G.z)===0');
  return { g: [g.x, g.y, g.z], placed, dug } }

if (!only || only === 'build') {
  const [ctx, pg, errs] = await fresh();
  await kind(pg, 'flat'); await pg.evaluate(YARD); await pg.wait_game(300);
  const vb = await pg.evaluate(box('#viewb')), vsvg = await pg.evaluate('()=>!!document.querySelector("#viewb svg")');
  ok('view_button', vb && vb[2] >= 64 && vsvg && await pg.evaluate('()=>__dbg.view.VIEW.on===0'), vb);
  await tapSel(pg, '#viewb'); await pg.wait_game(1500);
  let r = await pg.evaluate('()=>({on:__dbg.view.VIEW.on,cd:__dbg.view.camDist,d:__dbg.view.VIEW.d,zin:getComputedStyle(document.getElementById("zin")).display,zw:document.getElementById("zin").getBoundingClientRect().width})');
  ok('step_back_on', r.on === 1 && Math.abs(r.cd - r.d) < .3 && r.zin === 'flex' && r.zw >= 64, r);
  // a two-finger pinch: spreading the fingers brings the camera closer
  const c = await pg.p.createCDPSession();
  const t2 = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const d0 = await pg.evaluate('()=>__dbg.view.VIEW.d');
  await t2('touchStart', [[200, 330, 1]]); await sleep(50); await t2('touchStart', [[200, 330, 1], [250, 330, 2]]); await sleep(50);
  for (const x of [270, 300, 330]) { await t2('touchMove', [[200, 330, 1], [x, 330, 2]]); await sleep(50) }
  await t2('touchEnd', []); await sleep(120);
  const d1 = await pg.evaluate('()=>__dbg.view.VIEW.d');
  ok('pinch_zooms', d1 < d0 * .6, { d0, d1 });
  // a one-finger drag orbits around the player: the eye moves, its distance stays
  await pg.evaluate('()=>{__dbg.view.VIEW.d=6}'); await pg.wait_game(800);
  const e0 = await pg.evaluate('()=>__dbg.view.EYE.slice()');
  await t2('touchStart', [[220, 330, 4]]); for (const x of [240, 270, 300, 330]) { await t2('touchMove', [[x, 330, 4]]); await sleep(40) } await t2('touchEnd', []); await pg.wait_game(400);
  const e1 = await pg.evaluate('()=>({e:__dbg.view.EYE.slice(),P:[__dbg.P.x,__dbg.P.y+1.5,__dbg.P.z]})');
  const dist = (a, q) => Math.hypot(a[0] - q[0], a[1] - q[1], a[2] - q[2]);
  ok('drag_orbits', dist(e0, e1.e) > 2 && Math.abs(dist(e1.e, e1.P) - 6) < .4, { e0, e1 });
  // place and dig by tap at three zoom levels, the plus and minus buttons by real taps
  const lv = {};
  await pg.evaluate('()=>{__dbg.P.yaw=0;__dbg.P.pitch=-.5}');
  for (const [name, want] of [['near', 3.5], ['mid', 8], ['far', 14]]) {
    for (let i = 0; i < 8; i++) { const d = await pg.evaluate('()=>__dbg.view.VIEW.d'); if (Math.abs(d - want) < .6 || (want === 14 && d >= 13.9)) break; await tapSel(pg, d < want ? '#zout' : '#zin') }
    await pg.wait_game(1200); lv[name] = Object.assign({ d: await pg.evaluate('()=>+__dbg.view.VIEW.d.toFixed(2)') }, await placeDig(pg));
    if (name === 'mid') { await pg.evaluate('()=>{__dbg.setSel(__dbg.B.PLANK)}'); const g = await pg.evaluate('()=>{const g=pickG();window.G2=g;return g}'); await tap(pg, g.s[0], g.s[1]); await pg.wait_game(300); await pg.screenshot({ path: S + 'v3_placed_from_step_back.png' }) } }
  ok('place_dig_three_zooms', ['near', 'mid', 'far'].every(k => lv[k].placed && lv[k].dug), lv);
  // past the far end, minus snaps to the big picture: straight down from high up; place and dig there too; View snaps back
  await tapSel(pg, '#zout'); await pg.wait_game(1500);
  r = await pg.evaluate('()=>({top:__dbg.view.VIEW.top,pitch:__dbg.P.pitch,cd:__dbg.view.camDist})');
  const td = await placeDig(pg);
  await pg.screenshot({ path: S + 'v4_top_down.png' });
  await tapSel(pg, '#viewb'); await pg.wait_game(300);
  const back = await pg.evaluate('()=>({top:__dbg.view.VIEW.top,on:__dbg.view.VIEW.on,pitch:__dbg.P.pitch})');
  ok('big_picture_notch', r.top === 1 && r.pitch < -1.4 && r.cd > 20 && td.placed && td.dug && back.top === 0 && back.on === 1 && back.pitch > -1.2, { r, td, back });
  // tap View again: back to my eyes
  await tapSel(pg, '#viewb'); await pg.wait_game(200);
  ok('view_back_to_eyes', await pg.evaluate('()=>__dbg.view.VIEW.on===0&&getComputedStyle(document.getElementById("zin")).display==="none"'), null);
  ok('no_page_errors_build', errs.length === 0, errs);
  await ctx.close();
}

if (!only || only === 'room') {
  const [ctx, pg, errs] = await fresh();
  await kind(pg, 'flat'); await pg.evaluate(YARD);
  // a small room: 3 x 3 inside, walls and a roof of stone
  await pg.evaluate(`()=>{const d=__dbg,[x,y,z]=Y;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)for(let dy=0;dy<=3;dy++){const wall=Math.abs(dx)===2||Math.abs(dz)===2||dy===3;d.setBlock(x+dx,y+dy,z+dz,wall?d.B.STONE:0)}
    d.view.setView(1,0);d.view.VIEW.d=14}`);
  await pg.wait_game(800);
  const bad = await pg.evaluate(`async()=>{const d=__dbg,out=[];for(let i=0;i<24;i++){d.P.yaw=i*.2618;d.P.pitch=[-1.2,-.6,-.1,.4][i%4];
      for(let k=0;k<12;k++)d.view.camUpdate(.05);const e=d.view.EYE;
      const pts=[[0,0,0],[.06,0,0],[-.06,0,0],[0,.06,0],[0,-.06,0],[0,0,.06],[0,0,-.06]];if(pts.some(o=>d.view.camSolid(e[0]+o[0],e[1]+o[1],e[2]+o[2])))out.push([i,e.map(v=>+v.toFixed(2))]);
      if(Math.hypot(e[0]-d.P.x,e[2]-d.P.z)>1.95||e[1]>Y[1]+3)out.push(['outside',i,e])}return out}`);
  await pg.evaluate('()=>{__dbg.P.yaw=.5;__dbg.P.pitch=-.5}'); await pg.wait_game(500);
  await pg.screenshot({ path: S + 'v5_small_room.png' });
  ok('camera_never_in_wall_small_room', bad.length === 0, bad);
  // outdoors with the ground behind and below: looking up, the camera stays above the grass
  await pg.evaluate(`()=>{const d=__dbg,[x,y,z]=Y;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)for(let dy=0;dy<=3;dy++)d.setBlock(x+dx,y+dy,z+dz,0);d.P.pitch=.5}`); await pg.wait_game(600);
  const e = await pg.evaluate('()=>({e:__dbg.view.EYE,y:Y[1]})');
  ok('camera_above_ground_looking_up', e.e[1] > e.y + .2, e);
  ok('no_page_errors_room', errs.length === 0, errs);
  await ctx.close();
}

if (!only || only === 'keep') {
  const [ctx, pg, errs] = await fresh();
  await kind(pg, 'creative');
  // the village, stepped back far: the build seen whole, and the player's own figure
  await pg.evaluate(`()=>{const d=__dbg,v=d.villages[0];if(!v)return;const x=v.x+10,z=v.z+10;d.P.x=x+.5;d.P.z=z+.5;d.P.y=d.topSolid(x,z)+1.01;d.P.vy=0;d.P.yaw=Math.atan2(v.x-x,-(v.z-z));d.P.pitch=-.42;d.view.setView(1,0);d.view.VIEW.d=12}`);
  await pg.wait_game(2500); await pg.screenshot({ path: S + 'v1_village_step_back.png' });
  await pg.evaluate('()=>{__dbg.view.VIEW.d=4.5}'); await pg.wait_game(1500); await pg.screenshot({ path: S + 'v2_figure_close.png' });
  await pg.evaluate('()=>{__dbg.view.VIEW.d=9;__dbg.saveNow()}'); await pg.wait_for_timeout(700);
  await pg.reload(); await pg.wait_game(800);
  const r = await pg.evaluate('()=>({on:__dbg.view.VIEW.on,d:__dbg.view.VIEW.d,top:__dbg.view.VIEW.top})');
  ok('reload_keeps_view', r.on === 1 && Math.abs(r.d - 9) < .01 && r.top === 0, r);
  // a brand new world starts in my eyes
  await kind(pg, 'flat');
  ok('new_world_my_eyes', await pg.evaluate('()=>__dbg.view.VIEW.on===0'), null);
  ok('no_page_errors_keep', errs.length === 0, errs);
  await ctx.close();
}
await b.close(); end();
