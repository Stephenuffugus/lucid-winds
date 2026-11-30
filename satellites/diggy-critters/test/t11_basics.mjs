// The basics (30 Nov): taps dig what you tap, the stick does not swallow taps, every first view is inviting.
// Run all, or one part: node t11_basics.mjs tap|views
import { browser, newpage, URL, S, suite, sleep } from './common.mjs';
const { ok, end } = suite('t11_basics');
const only = process.argv[2] || '';
const HELP = `()=>{const d=__dbg;
  window.aim=(x,y,z)=>{const dx=x-d.P.x,dy=y-(d.P.y+1.6),dz=z-d.P.z;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
  window.stand=(x,y,z)=>{d.P.x=x+.5;d.P.y=y;d.P.z=z+.5;d.P.vy=0;d.P.fallTop=y};
}`;
// open a world kind in a fresh page; ENTER(pg, kind) is the only place that knows how a world is entered
export async function enterKind(pg, kind) {
  const ids = { creative: '#mC', survival: '#mS', peaceful: '#mP', sky: '#mSky', one: '#mOne', flat: '#mFlat', hunt: '#mHunt' };
  if (await pg.evaluate('()=>!!(window.__dbg&&__dbg.newKind)')) { await pg.evaluate(`()=>__dbg.newKind(${JSON.stringify(kind)})`); await pg.wait_for_timeout(900); return }
  await pg.tap(ids[kind]); await pg.wait_for_timeout(900);
}
const tap = async (pg, x, y) => { await pg.p.touchscreen.tap(Math.round(x), Math.round(y)); await sleep(140) };
const b = await browser();
async function fresh(w = 390, h = 844) { const [ctx, pg, errs] = await newpage(b, w, h); await pg.goto(URL); await pg.wait_for_timeout(1200); return [ctx, pg, errs] }

if (!only || only === 'tap') {
  const [ctx, pg, errs] = await fresh();
  await enterKind(pg, 'survival'); await pg.evaluate(HELP);
  // a stone block 3 ahead and 1.6 to the right, well away from the crosshair, in open air
  const setup = `()=>{const d=__dbg,B=d.B;d.setTod(.25);let x=40,z=40;const y=d.topSolid(x,z)+1;
    for(let dz=-6;dz<=6;dz++)for(let dx=-6;dx<=6;dx++)for(let dy=0;dy<6;dy++)d.setBlock(x+dx,y+dy,z+dz,0);
    stand(x,y,z);d.P.yaw=0;d.P.pitch=-.15;d.setSel(0);d.tier=0;
    // pick a cell 3 to 4 ahead whose middle lands well off the crosshair and away from every button
    window.find=(ok)=>{for(let dz=-3;dz>=-5;dz--)for(let dx=-3;dx<=3;dx++)for(let dy=0;dy<=2;dy++){const s=d.scr(x+dx+.5,y+dy+.5,z+dz+.5);if(s&&ok(s))return {x:x+dx,y:y+dy,z:z+dz}}return null};
    const btn=s=>[...document.querySelectorAll('button,#pad')].some(e=>{const r=e.getBoundingClientRect();return r.width&&s[0]>r.left-20&&s[0]<r.right+20&&s[1]>r.top-20&&s[1]<r.bottom+20});
    window.T=find(s=>Math.hypot(s[0]-innerWidth/2,s[1]-innerHeight/2)>100&&s[0]>40&&s[0]<innerWidth-40&&s[1]>160&&s[1]<innerHeight-200&&!btn(s));
    d.setBlock(T.x,T.y,T.z,B.STONE);return [x,y,z]}`;
  await pg.evaluate(setup); await pg.wait_for_timeout(500);
  let s = await pg.evaluate('()=>__dbg.scr(T.x+.5,T.y+.5,T.z+.5)');
  const offc = Math.hypot(s[0] - 195, s[1] - 422);
  for (let i = 0; i < 3; i++) await tap(pg, s[0], s[1]);
  const mid = await pg.evaluate('()=>({b:__dbg.getBlock(T.x,T.y,T.z),prog:document.getElementById("prog").style.display,need:__dbg.needHits(__dbg.B.STONE)})');
  for (let i = 0; i < 7; i++) await tap(pg, s[0], s[1]);
  let r = await pg.evaluate('()=>__dbg.getBlock(T.x,T.y,T.z)');
  ok('ten_offcentre_taps_break_stone', offc > 80 && mid.b === 3 && mid.need === 4 && mid.prog === 'block' && r === 0, { offc, mid, after: r });
  // forgotten after 2 s without a hit: 3 taps, a pause, 3 taps does not break a 4-hit stone
  await pg.evaluate('()=>{__dbg.setBlock(T.x,T.y,T.z,__dbg.B.STONE)}'); await pg.wait_for_timeout(300);
  for (let i = 0; i < 3; i++) await tap(pg, s[0], s[1]);
  await pg.wait_for_timeout(2600);
  for (let i = 0; i < 3; i++) await tap(pg, s[0], s[1]);
  r = await pg.evaluate('()=>__dbg.getBlock(T.x,T.y,T.z)');
  ok('hits_forgotten_after_2s', r === 3, r);
  await pg.screenshot({ path: S + 'b_a1_damage.png' });
  // a quick still tap in the lower left (the stick's corner) digs the block there
  r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;d.setBlock(T.x,T.y,T.z,0);const L=find(s=>s[0]<innerWidth*.4&&s[0]>30&&s[1]>innerHeight*.45&&s[1]<innerHeight-150);window.L=L;d.setBlock(L.x,L.y,L.z,B.LEAF);return d.scr(L.x+.5,L.y+.5,L.z+.5)}`);
  await pg.wait_for_timeout(300);
  s = await pg.evaluate('()=>__dbg.scr(L.x+.5,L.y+.5,L.z+.5)');
  const inZone = s[0] < 390 * .45 && s[1] > 844 * .4;
  await tap(pg, s[0], s[1]);
  r = await pg.evaluate('()=>({b:__dbg.getBlock(L.x,L.y,L.z),ring:document.getElementById("ring").style.display})');
  ok('quick_tap_lower_left_digs', inZone && r.b === 0 && r.ring !== 'block', { s, inZone, r });
  // the stick still walks: a touch that moves in the corner becomes the stick
  const c = await pg.p.createCDPSession();
  const tp = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 7 }] });
  await tp('touchStart', 80, 700); await sleep(60); await tp('touchMove', 82, 690); await sleep(60); await tp('touchMove', 84, 650); await sleep(200);
  const st = await pg.evaluate('()=>({mf:__dbg.inp.mf,ring:document.getElementById("ring").style.display})');
  await tp('touchEnd'); await sleep(100);
  const st2 = await pg.evaluate('()=>({mf:__dbg.inp.mf,ring:document.getElementById("ring").style.display})');
  ok('stick_walks_once_moved', st.mf > .5 && st.ring === 'block' && st2.mf === 0 && st2.ring === 'none', [st, st2]);
  // held still a moment, it is the stick too (and nothing is dug)
  await tp('touchStart', 80, 700); await sleep(600);
  const st3 = await pg.evaluate('()=>document.getElementById("ring").style.display'); await tp('touchEnd'); await sleep(100);
  const pad = await pg.evaluate('()=>{const r=document.getElementById("pad").getBoundingClientRect();return [r.left,r.top,r.width,getComputedStyle(document.getElementById("pad")).display]}');
  ok('stick_on_hold_and_pad_visible', st3 === 'block' && pad[2] >= 100 && pad[3] !== 'none', { st3, pad });
  ok('no_page_errors_tap', errs.length === 0, errs);
  await ctx.close();

  // One Block: the magic block is dug by plain taps from its opening view
  const [c2, p2, e2] = await fresh();
  await enterKind(p2, 'one'); await p2.wait_for_timeout(600);
  r = await p2.evaluate('()=>{const d=__dbg,h=d.raycast([d.P.x,d.P.y+1.6,d.P.z],d.fwd(),6);return {h:h&&[h.x,h.y,h.z],OB:d.OB,ob:d.ob,clear:d.viewClear(d.P.x,d.P.y,d.P.z,d.P.yaw,d.P.pitch)}}');
  ok('one_block_under_aim', r.h && r.h.join() === r.OB.join() && r.clear, r);
  let taps = 0;
  for (; taps < 30; taps++) { const q = await p2.evaluate('()=>{const d=__dbg;return d.scr(d.OB[0]+.5,d.OB[1]+.75,d.OB[2]+.5)}'); await tap(p2, q[0], q[1]); if (await p2.evaluate('()=>__dbg.ob') > 0) { taps++; break } }
  r = await p2.evaluate('()=>__dbg.ob');
  ok('one_block_dug_by_taps', r >= 1 && taps <= 12, { ob: r, taps });
  ok('no_page_errors_one', e2.length === 0, e2);
  await c2.close();
}

if (!only || only === 'views') {
  const shots = [];
  for (const kind of ['creative', 'survival', 'peaceful', 'sky', 'one', 'flat', 'hunt']) {
    const [ctx, pg, errs] = await fresh();
    await enterKind(pg, kind); await pg.wait_for_timeout(1500);
    const r = await pg.evaluate(`()=>{const d=__dbg,P=d.P,eye=[P.x,P.y+1.6,P.z];
      const inView=(x,y,z,m,sl)=>{const s=d.scr(x,y,z);return !!s&&s[0]>(m||10)&&s[0]<innerWidth-(m||10)&&s[1]>(m||10)&&s[1]<innerHeight-90&&d.seesPoint(eye[0],eye[1],eye[2],x,y,z,sl||1.3)};
      const crit=d.animals.filter(a=>!a.hostile&&Math.hypot(a.x-P.x,a.z-P.z)<16&&inView(a.x,a.y+.6,a.z,20)).map(a=>a.sp.n);
      let land=null;const w=d.game;
      if(w==='classic'||w==='hunt'){const v=d.villages[0];land=v&&inView(v.x+.5,d.heights[v.z*d.W+v.x]+3.5,v.z+.5,20,2.5)}
      else if(w==='sky'){land=d.skyIsl.some(s=>inView(s.x+.5,s.y+1.5,s.z+.5,20,2.5))}
      else if(w==='one'){const h=d.raycast(eye,d.fwd(),6);land=!!h&&[h.x,h.y,h.z].join()===d.OB.join()}
      else if(w==='flat'){land=inView(63.5,33.5,58.5,20)}
      return {w,clear:d.viewClear(P.x,P.y,P.z,P.yaw,P.pitch),crit,land,pos:[+P.x.toFixed(1),+P.y.toFixed(1),+P.z.toFixed(1),+P.yaw.toFixed(2),+P.pitch.toFixed(2)]}}`);
    const needCrit = kind !== 'one' && kind !== 'sky';
    ok('first_view_' + kind, r.clear && r.land && (!needCrit || r.crit.length >= 1), r);
    const f = S + 'b_first_' + kind + '.png'; await pg.screenshot({ path: f }); shots.push([kind, f]);
    ok('no_page_errors_' + kind, errs.length === 0, errs);
    await ctx.close();
  }
  // a contact sheet of the seven first frames
  const [cs, sp] = await newpage(b, 7 * 280, 640);
  const { readFileSync } = await import('fs');
  await sp.set_content('<body style="margin:0;background:#222;display:flex;gap:4px;font:16px sans-serif;color:#fff">' + shots.map(([k, f]) => '<div><div style="height:24px">' + k + '</div><img style="width:276px" src="data:image/png;base64,' + readFileSync(f).toString('base64') + '"></div>').join('') + '</body>');
  await sp.screenshot({ path: S + 'b_first_views_sheet.png' }); await cs.close();
}

if (!only || only === 'menus') {
  // ---------- C: a cold first launch is the world; the shelf, the + page, sleeping, sizes ----------
  const [ctx, pg, errs] = await fresh();
  let r = await pg.evaluate(`()=>{const vis=id=>getComputedStyle(document.getElementById(id)).display!=='none';
    return {game:__dbg.game,mode:__dbg.mode,paused:__dbg.paused,menus:['start','kinds','more','help','sleepy','panel'].filter(vis),hint:vis('hint'),words:document.body.innerText.split(/\s+/).filter(w=>/[a-z]{2}/i.test(w)).length,n:__dbg.worlds.length}}`);
  ok('cold_launch_is_the_world', r.game === 'classic' && r.mode === 0 && !r.paused && r.menus.length === 0 && r.hint && r.n === 1, r);
  await pg.screenshot({ path: S + 'c1_first_launch.png' });
  // taps from the cold launch to the first dug block: tap the ground a few steps ahead
  let taps = 0;
  for (; taps < 6; taps++) {
    // the nearest block a child would tap: straight ahead and a little down, the first that is within reach
    const q = await pg.evaluate(`()=>{const d=__dbg,P=d.P;for(const dp of[-.35,-.5,-.25,-.7,-.9]){const cp=Math.cos(P.pitch+dp),h=d.raycast([P.x,P.y+1.6,P.z],[Math.sin(P.yaw)*cp,Math.sin(P.pitch+dp),-Math.cos(P.yaw)*cp],6);
      if(h)return [d.scr(h.x+.5,h.y+.9,h.z+.5),d.gst.dug|0]}return null}`);
    if (!q) break; await tap(pg, q[0][0], q[0][1]);
    if ((await pg.evaluate('()=>__dbg.gst.dug|0')) > q[1]) { taps++; break }
  }
  const dug = await pg.evaluate('()=>__dbg.gst.dug|0');
  ok('first_dig_taps', dug >= 1 && taps <= 2, { taps, dug });
  await pg.screenshot({ path: S + 'c2_hint_after_dig.png' });
  const c = await pg.p.createCDPSession();
  const tp = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 3 }] });
  await tp('touchStart', 80, 640); await sleep(50); await tp('touchMove', 80, 600); for (let i = 0; i < 12; i++) { await sleep(100); await tp('touchMove', 81 + (i & 1), 598) } await tp('touchEnd'); await pg.wait_for_timeout(900);
  r = await pg.evaluate('()=>({hint:getComputedStyle(document.getElementById("hint")).display,set:__dbg.sets.hint})');
  ok('hint_gone_after_dig_and_walk', r.hint === 'none' && r.set === 1, r);
  // sizes of the main controls, and nothing important on the very bottom edge
  const sizes = async () => pg.evaluate(`()=>{const q=s=>[...document.querySelectorAll(s)].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').filter(e=>getComputedStyle(e).display!=='none').map(e=>{const r=e.getBoundingClientRect();return [s,Math.round(r.width),Math.round(r.height),Math.round(innerHeight-r.bottom)]});return [...q('#worldsb'),...q('#jump'),...q('#fly'),...q('.slot')].slice(0,6)}`);
  r = await sizes();
  ok('main_controls_64px_and_off_the_edge', r.every(([s, w, h, gap]) => w >= 64 && h >= 64 && gap >= 12), r);
  // the shelf: one world and the + card
  await pg.tap('#worldsb'); await pg.wait_for_timeout(600);
  r = await pg.evaluate('()=>[...document.querySelectorAll("#shelf .wcard")].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.w===__dbg.wid?"cur":e.dataset.w,Math.round(r.width),Math.round(r.height)]})');
  ok('shelf_one_world_and_plus', r.length === 2 && r[0][0] === 'cur' && r[1][0] === '+' && r.every(([_, w, h]) => w >= 200 && h >= 120), r);
  await pg.screenshot({ path: S + 'c3_shelf.png' });
  // + : the kinds, three to a page; make a Sky Island, a Flat and a second Creative
  const make = async (k) => { await pg.tap('#worldsb'); await pg.wait_for_timeout(400); await pg.evaluate("()=>{__dbg.showScr('start')}"); const pg_ = await pg.evaluate('()=>Math.ceil(document.querySelectorAll("#shdots i").length||1)');
    for (let i = 0; i < 4; i++) { if (await pg.evaluate('()=>!!document.querySelector("#shelf .plus")')) break; await pg.tap('#shnext'); await pg.wait_for_timeout(150) }
    await pg.tap('#shelf .plus'); await pg.wait_for_timeout(300);
    for (let i = 0; i < 3; i++) { if (await pg.evaluate(`()=>!!document.querySelector('#kgrid [data-k=${k}]')`)) break; await pg.tap('#kdnext'); await pg.wait_for_timeout(150) }
    await pg.tap(`#kgrid [data-k=${k}]`); await pg.wait_for_timeout(1300) };
  await pg.tap('.wcard.plus'); await pg.wait_for_timeout(400);
  r = await pg.evaluate('()=>[...document.querySelectorAll("#kgrid .wcard")].map(e=>e.dataset.k)');
  ok('kinds_three_to_a_page', r.length === 3, r);
  await pg.screenshot({ path: S + 'c4_kinds.png' });
  await pg.tap('#kback'); await pg.wait_for_timeout(200); await pg.tap('#backb'); await pg.wait_for_timeout(300);
  await make('sky'); r = await pg.evaluate('()=>[__dbg.game,__dbg.worlds.length]'); ok('plus_makes_sky', r[0] === 'sky' && r[1] === 2, r);
  await make('flat'); await make('creative');
  r = await pg.evaluate('()=>__dbg.worlds.map(w=>w.kind).sort()');
  ok('two_worlds_of_one_kind', r.filter(k => k === 'creative').length === 2 && r.length === 4, r);
  await pg.tap('#worldsb'); await pg.wait_for_timeout(500);
  r = await pg.evaluate('()=>({n:document.querySelectorAll("#shelf .wcard").length,dots:document.querySelectorAll("#shdots i").length,next:getComputedStyle(document.getElementById("shnext")).visibility})');
  ok('shelf_pages_of_three', r.n === 3 && r.dots === 2 && r.next === 'visible', r);
  await pg.screenshot({ path: S + 'c5_shelf_more.png' });
  // a 2 s hold on the second card asks; yes puts it to sleep; it waits on the sleeping shelf; one tap wakes it
  const sid = await pg.evaluate('()=>document.querySelectorAll("#shelf .wcard")[1].dataset.w');
  const box = await pg.evaluate('()=>{const r=document.querySelectorAll("#shelf .wcard")[1].getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}');
  await tp('touchStart', box[0], box[1]); await sleep(900);
  const early = await pg.evaluate('()=>document.getElementById("confirm").style.display'); await sleep(1500);
  await pg.screenshot({ path: S + 'c6_confirm.png' });
  await tp('touchEnd'); await sleep(200);
  r = await pg.evaluate('()=>document.getElementById("confirm").style.display');
  ok('hold_two_seconds_asks', early !== 'flex' && r === 'flex', { early, r });
  await pg.tap('#cyes'); await pg.wait_for_timeout(300);
  r = await pg.evaluate(`()=>({sleep:!!__dbg.worlds.find(w=>w.id===${JSON.stringify(sid)}).sleep,onShelf:[...document.querySelectorAll('#shelf .wcard')].some(e=>e.dataset.w===${JSON.stringify(sid)})})`);
  ok('world_goes_to_sleep', r.sleep && !r.onShelf, r);
  await pg.tap('#moreb'); await pg.wait_for_timeout(200); await pg.screenshot({ path: S + 'c7_more.png' });
  await pg.tap('#sleepb'); await pg.wait_for_timeout(300); await pg.screenshot({ path: S + 'c8_sleeping.png' });
  await pg.tap('#sgrid .wcard'); await pg.wait_for_timeout(300);
  r = await pg.evaluate(`()=>!__dbg.worlds.find(w=>w.id===${JSON.stringify(sid)}).sleep`);
  ok('one_tap_wakes_it', r, r);
  await pg.tap('#sback'); await pg.wait_for_timeout(200); await pg.tap('#mback'); await pg.wait_for_timeout(200); await pg.tap('#helpb'); await pg.wait_for_timeout(1200);
  await pg.screenshot({ path: S + 'c9_help.png' });
  r = await pg.evaluate('()=>document.querySelectorAll("#help .demo").length'); ok('help_four_demos', r === 4, r);
  // every screen: at most three main choices (big buttons)
  r = await pg.evaluate(`()=>{const out={};for(const id of['start','kinds','more']){__dbg.showScr(id);out[id]=[...document.querySelectorAll('#'+id+' .wcard,#'+id+' .mode')].filter(e=>e.getBoundingClientRect().height>0).length}__dbg.showScr('start');return out}`);
  ok('three_main_choices_a_screen', r.start <= 3 && r.kinds <= 3 && r.more <= 3, r);
  // reload: straight back into the last world, exactly where it was left
  await pg.tap('#backb'); await pg.wait_for_timeout(300);
  const before = await pg.evaluate('()=>{__dbg.saveNow();return [__dbg.wid,+__dbg.P.x.toFixed(2),+__dbg.P.z.toFixed(2),+__dbg.P.yaw.toFixed(2)]}'); await pg.wait_for_timeout(600);
  await pg.reload(); await pg.wait_for_timeout(1200);
  r = await pg.evaluate('()=>({w:[__dbg.wid,+__dbg.P.x.toFixed(2),+__dbg.P.z.toFixed(2),+__dbg.P.yaw.toFixed(2)],menus:["start","more"].filter(id=>getComputedStyle(document.getElementById(id)).display!=="none"),hint:getComputedStyle(document.getElementById("hint")).display,paused:__dbg.paused})');
  ok('reload_back_where_left', JSON.stringify(r.w) === JSON.stringify(before) && !r.menus.length && r.hint === 'none' && !r.paused, { before, r });
  ok('no_page_errors_menus', errs.length === 0, errs);
  // 360 x 640: the same controls still fit and still are 64 px
  await pg.set_viewport_size({ width: 360, height: 640 }); await pg.wait_for_timeout(500);
  r = await sizes(); ok('controls_at_360x640', r.every(([s, w, h, gap]) => w >= 64 && h >= 64 && gap >= 12), r);
  await pg.screenshot({ path: S + 'c10_hud_360.png' });
  await pg.tap('#worldsb'); await pg.wait_for_timeout(500); await pg.screenshot({ path: S + 'c11_shelf_360.png' });
  await pg.tap('#moreb'); await pg.wait_for_timeout(300); await pg.screenshot({ path: S + 'c12_more_360.png' });
  await ctx.close();
}

if (!only || only === 'save') {
  // ---------- D: old saves come across once, untouched; several worlds survive a reload; snapshots; a file round trip; warnings ----------
  const [ctx, pg, errs] = await newpage(b, 390, 844);
  // an old-format save (as the live game writes it today) in Classic (Survival) and Sky Island, last played Sky
  const W = 128, D = 128, I = (x, y, z) => (y * D + z) * W + x;
  const old = { diggy3: { v: 3, game: 'classic', seed: 4242, diffs: { [I(60, 40, 60)]: 11, [I(61, 40, 60)]: 12 }, gems: 7, mode: 1, inv: { 3: 5 }, items: { '-1': 2 }, hp: 9, tod: .3, tier: 2, goals: { dig: 1 }, gst: { dug: 30 }, crops: {}, ptime: 100, peace: 0, ob: 0, hunt: { t: 0, fin: 0 }, at: Date.now() - 5000, P: { x: 60.5, y: 41, z: 62.5, yaw: 1, pitch: 0 }, pets: [] },
    diggy3_sky: { v: 3, game: 'sky', seed: 777, diffs: { [I(64, 32, 66)]: 11 }, gems: 1, mode: 1, inv: {}, items: {}, hp: 10, tod: .1, tier: 0, goals: {}, gst: {}, crops: {}, ptime: 5, peace: 0, ob: 0, hunt: { t: 0, fin: 0 }, at: Date.now() - 1000, P: { x: 64.5, y: 31, z: 64.5, yaw: .5, pitch: -.1 }, pets: [] } };
  await pg.p.goto('about:blank');
  await pg.p.goto(URL.replace(/index\.html$/, 'privacy.html'));
  await pg.evaluate(`()=>{const o=${JSON.stringify(old)};for(const k in o)localStorage.setItem(k,JSON.stringify(o[k]));localStorage.setItem('diggycur','sky');return 1}`);
  await pg.goto(URL); await pg.wait_for_timeout(1200);
  let r = await pg.evaluate(`async ()=>{const d=__dbg;const ws=d.worlds.map(w=>[w.kind,w.game]);const c=d.worlds.find(w=>w.game==='classic');const o=await d.loadWorld(c.id);
    return {ws,game:d.game,seed:d.seed,plank:d.getBlock(64,32,66),cls:[o.seed,o.diffs[${I(60, 40, 60)}],o.diffs[${I(61, 40, 60)}],o.gems,o.tier,o.kind||'',o.mode],oldKept:!!localStorage.getItem('diggy3')&&!!localStorage.getItem('diggy3_sky')}}`);
  ok('old_saves_come_across', r.ws.length === 2 && r.ws.some(w => w[0] === 'survival') && r.game === 'sky' && r.seed === 777 && r.plank === 11 && r.cls[0] === 4242 && r.cls[1] === 11 && r.cls[2] === 12 && r.cls[3] === 7 && r.cls[4] === 2 && r.oldKept, r);
  // again: the move happens once only
  await pg.reload(); await pg.wait_for_timeout(800);
  r = await pg.evaluate('()=>__dbg.worlds.length'); ok('migration_runs_once', r === 2, r);
  // build in three kinds plus a second world of a kind already there, reload, everything is there
  const build = async (kind, n) => { await pg.evaluate(`()=>__dbg.newKind(${JSON.stringify(kind)})`); await pg.wait_for_timeout(700);
    return pg.evaluate(`()=>{const d=__dbg;for(let i=0;i<${n};i++)d.setBlock(20+i,50,20,${n % 2 ? 11 : 12});d.saveNow();return [d.wid,d.diffN]}`) };
  const made = [await build('flat', 5), await build('one', 7), await build('hunt', 9), await build('sky', 11)];
  await pg.wait_for_timeout(1200);
  const tick = await pg.evaluate('()=>document.getElementById("savetick").className');
  await pg.reload(); await pg.wait_for_timeout(1000);
  r = await pg.evaluate(`async ()=>{const out=[];for(const [id,n] of ${JSON.stringify(made)}){const o=await __dbg.loadWorld(id);out.push([id,n,o?Object.keys(o.diffs).length:-1])}return {out,cur:__dbg.wid,n:__dbg.worlds.length}}`);
  ok('four_worlds_survive_reload', r.n === 6 && r.out.every(([id, n, m]) => n === m) && r.cur === made[3][0], r);
  // the saved tick shows after a change (a picture, no words): place a block by a real tap in Creative
  await pg.evaluate('()=>{window.__t=0;new MutationObserver(()=>{if(document.getElementById("savetick").classList.contains("on"))window.__t=1}).observe(document.getElementById("savetick"),{attributes:true})}');
  const q = await pg.evaluate('()=>{const d=__dbg,P=d.P;d.setMode(0);d.P.fly=true;d.P.yaw=0;d.P.pitch=0;const x=Math.floor(P.x),z=Math.floor(P.z)-3,y=Math.floor(P.y)+1;d.setBlock(x,y,z,11);d.setSel(0);return d.scr(x+.5,y+.5,z+.5)}');
  await pg.wait_for_timeout(300); await tap(pg, q[0], q[1]); await pg.wait_for_timeout(1500);
  r = await pg.evaluate('()=>window.__t'); ok('saved_tick_shows', r === 1, { tickClass: tick, seen: r });
  await pg.screenshot({ path: S + 'd1_after_save.png' });
  // a save that fails shows a picture warning and keeps trying; it clears once saving works again
  await pg.evaluate('()=>{__dbg.DB.db.close();__dbg.setBlock(32,50,30,11);__dbg.saveNow()}'); await pg.wait_for_timeout(900);
  const warn = await pg.evaluate('()=>({w:getComputedStyle(document.getElementById("savewarn")).display,f:__dbg.failN,e:__dbg.saveErr})');
  await pg.screenshot({ path: S + 'd2_save_warning.png' });
  await pg.evaluate('()=>__dbg.DB.open()'); await pg.wait_for_timeout(5000);
  const back = await pg.evaluate('()=>({w:getComputedStyle(document.getElementById("savewarn")).display,f:__dbg.failN})');
  ok('failed_save_warns_and_retries', warn.w !== 'none' && warn.f >= 1 && back.w === 'none' && back.f === 0, { warn, back });
  // the newest snapshot cannot be read: the one before it comes back
  r = await pg.evaluate(`async ()=>{const d=__dbg,id=d.wid;d.setBlock(40,50,40,11);d.saveNow();await new Promise(r=>setTimeout(r,500));d.setBlock(41,50,40,11);d.saveNow();await new Promise(r=>setTimeout(r,500));
    const s=await d.DB.snaps(id);const k=s.k[s.k.length-1];await d.DB.put('snaps',k,{junk:1});return {id,keys:s.k.length,before:d.diffN}}`);
  await pg.reload(); await pg.wait_for_timeout(1000);
  const r2 = await pg.evaluate('()=>({id:__dbg.wid,n:__dbg.diffN,b40:__dbg.getBlock(40,50,40),b41:__dbg.getBlock(41,50,40)})');
  ok('falls_back_to_previous_snapshot', r.keys === 3 && r2.id === r.id && r2.n === r.before - 1 && r2.b40 === 11 && r2.b41 !== 11, { r, r2 });
  // a world through the file format and back (the "Save a copy" text and "Bring a copy back")
  r = await pg.evaluate(`()=>{const d=__dbg,o=d.buildSave(),m=d.worlds.find(w=>w.id===d.wid),txt=d.worldFile(o,m),f=d.readWorldFile(txt);
    const a=JSON.stringify(Object.keys(o.diffs).sort().map(k=>[k,o.diffs[k]])),b=JSON.stringify(Object.keys(f.save.diffs).sort().map(k=>[k,f.save.diffs[k]]));
    window.__file=txt;return {same:a===b,seed:f.save.seed===o.seed,kind:f.kind===m.kind,len:txt.length,bad:d.readWorldFile('{"diggy":"world"}')===null&&d.readWorldFile('nope')===null}}`);
  ok('file_round_trip', r.same && r.seed && r.kind && r.bad, r);
  const { writeFileSync } = await import('fs'); const fp = '/tmp/diggy-basics/copy-test.json';
  writeFileSync(fp, await pg.evaluate('()=>window.__file'));
  const n0 = await pg.evaluate('()=>[__dbg.worlds.length,__dbg.diffN,__dbg.seed]');
  await pg.tap('#worldsb'); await pg.wait_for_timeout(300); await pg.tap('#moreb'); await pg.wait_for_timeout(300);
  const inp = await pg.p.$('#bringf'); await inp.uploadFile(fp); await pg.wait_for_timeout(1500);
  r = await pg.evaluate('()=>[__dbg.worlds.length,__dbg.diffN,__dbg.seed]');
  ok('bring_a_copy_back', r[0] === n0[0] + 1 && r[1] === n0[1] && r[2] === n0[2], { n0, r });
  ok('no_page_errors_save', errs.filter(e => !/snapshot/.test(e)).length === 0, errs);
  // 100,000 edits: how long a save takes and how big it is
  r = await pg.evaluate(`async ()=>{const d=__dbg;let n=0;for(let y=2;y<62&&n<100000;y++)for(let z=1;z<127&&n<100000;z++)for(let x=1;x<127&&n<100000;x+=1){if((x+z+y)%3)continue;d.setBlock(x,y,z,(x+y)%2?11:12);n++}
    const N=d.diffN;const t0=performance.now();d.saveNow();const t1=performance.now();const p=d.packDiffs(d.mem[d.wid].diffs);
    await new Promise(r=>{const c=()=>{if(!d.failN)r()};setTimeout(c,3000)});const t2=performance.now();
    const s=await d.DB.snaps(d.wid);const last=s.v[s.v.length-1];return {edits:N,buildMs:+(t1-t0).toFixed(1),bytes:last.blocks.byteLength,bytesPerEdit:+(last.blocks.byteLength/N).toFixed(2),fail:d.failN}}`);
  ok('hundred_thousand_edits', r.edits >= 100000 && r.bytesPerEdit <= 4.01 && r.fail === 0, r);
  const t0 = Date.now(); await pg.reload(); await pg.wait_for_timeout(300); const back2 = await pg.evaluate('()=>__dbg.diffN'); const ms = Date.now() - t0;
  ok('hundred_thousand_reload', back2 >= 100000, { back2, reloadMs: ms });
  await ctx.close();
}
await b.close();
end();
