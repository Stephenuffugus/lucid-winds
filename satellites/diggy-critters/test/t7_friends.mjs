// play with friends: rooms over the three transports (local tabs, mock Claude room, mock Firebase REST) (port of tests/t7_friends.py)
import { browser, newpage, new_context, URL, S, eq, suite, mockFirebase, GAME_DIR } from './common.mjs';
import { readFileSync } from 'fs';
const { ok, end } = suite('t7_friends');
const FAKE_CLAUDE = readFileSync(GAME_DIR + '/test/fake_claude.js', 'utf8');
const PORT = +(process.env.DIGGY_MOCK_PORT || 8947);
const open_friends = async pg => {
  if (await pg.evaluate('()=>!!__dbg.panel')) { await pg.tap('#pclose'); await pg.wait_for_timeout(200) }
  await pg.tap('#menub'); await pg.wait_for_timeout(250);
  await pg.tap('#mF'); await pg.wait_for_timeout(350) };
const host = async pg => { await open_friends(pg); await pg.tap('[data-n=host]'); await pg.wait_for_timeout(700); return pg.evaluate('()=>__dbg.Net.code') };
const join = async (pg, code, wait = 5000) => { await open_friends(pg); await pg.fill('#codein', code); await pg.tap('[data-n=join]'); await pg.wait_for_timeout(wait) };
const near = (t, m) => Math.abs(t[0] - m[0]) < .3 && Math.abs(t[1] - m[1]) < .6 && Math.abs(t[2] - m[2]) < .3;
async function pair(A, B, tag, fresh = true) {
  await A.evaluate(`()=>{const d=__dbg,B=d.B;d.setMode(0);const x=Math.floor(d.P.x),z=Math.floor(d.P.z),y=Math.floor(d.P.y);window.base=[x,y,z];
    for(let i=0;i<40;i++)d.setBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3,B.RED);d.saveNow()}`);
  if (fresh) { await B.evaluate('()=>__dbg.newWorld()'); await B.wait_for_timeout(300) }
  const seeds = [await A.evaluate('()=>__dbg.seed'), await B.evaluate('()=>__dbg.seed')];
  const code = await host(A);
  const a = await A.evaluate('()=>{const n=__dbg.Net;return {on:n.on,host:n.host,code:n.code,kind:n.tr&&n.tr.kind,frb:getComputedStyle(document.getElementById("frb")).display,panel:document.getElementById("pbody").innerText}}');
  ok(tag + 'host_opens_room', a.on && a.host && code.length === 5 && /^[A-Za-z]+$/.test(code) && a.frb !== 'none' && a.panel.includes(code), a);
  await A.screenshot({ path: S + 'n_' + tag + 'host_panel.png' });
  await A.tap('#pclose'); await A.wait_for_timeout(300);
  await join(B, code.toLowerCase());
  const bb = await B.evaluate('()=>{const d=__dbg,n=d.Net;return {on:n.on,guest:d.netGuest,game:d.game,seed:d.seed,mode:d.mode,pl:n.pl.size,paused:d.paused,start:document.getElementById("start").style.display,err:n.err,busy:n.busy}}');
  ok(tag + 'guest_joins', bb.on && bb.guest && bb.game === 'classic' && bb.seed === seeds[0] && bb.seed !== seeds[1] && bb.mode === 0 && !bb.paused && bb.start === 'none', bb);
  const w = await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;const o=[];for(let i=0;i<40;i++)o.push(d.getBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3));return [base,o.join("")]}');
  const wb = await B.evaluate('([x,y,z])=>{const d=__dbg;const o=[];for(let i=0;i<40;i++)o.push(d.getBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3));return [o.join(""),d.diffN]}', w[0]);
  ok(tag + 'guest_gets_world_edits', w[1] === wb[0] && w[1].includes('15') && wb[1] >= 40, [w[1].slice(0, 20), wb]);
  await A.wait_for_timeout(800);
  const PL = '()=>{const d=__dbg;return {n:d.Net.pl.size,them:[...d.Net.pl.values()].map(p=>[+p.tx.toFixed(1),+p.ty.toFixed(1),+p.tz.toFixed(1),p.host,d.nickName(p.nick)]),me:[d.P.x,d.P.y,d.P.z]}}';
  const pa = await A.evaluate(PL), pb = await B.evaluate(PL);
  ok(tag + 'players_see_each_other', pa.n === 1 && pb.n === 1 && near(pa.them[0], pb.me) && near(pb.them[0], pa.me) && pb.them[0][3] && !pa.them[0][3], [pa, pb]);
  await A.evaluate('()=>{const d=__dbg;d.P.fly=true;d.P.x+=2;d.P.y+=3}'); await B.wait_for_timeout(900);
  const pb2 = await B.evaluate('()=>[...__dbg.Net.pl.values()].map(p=>[p.tx,p.ty,p.tz])'), pa2 = await A.evaluate('()=>[__dbg.P.x,__dbg.P.y,__dbg.P.z]');
  ok(tag + 'movement_syncs', near(pb2[0], pa2), [pb2, pa2]);
  await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;d.setBlock(x+1,y+12,z,d.B.CRYSTAL);d.setBlock(x+2,y+12,z,d.B.LAMP)}');
  await B.evaluate('([x,y,z])=>{const d=__dbg;d.setBlock(x-1,y+12,z,d.B.CRYSP)}', w[0]); await A.wait_for_timeout(1100);
  const ea = await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;return [d.getBlock(x+1,y+12,z),d.getBlock(x+2,y+12,z),d.getBlock(x-1,y+12,z)]}');
  const eb = await B.evaluate('([x,y,z])=>{const d=__dbg;return [d.getBlock(x+1,y+12,z),d.getBlock(x+2,y+12,z),d.getBlock(x-1,y+12,z)]}', w[0]);
  ok(tag + 'edits_sync_both_ways', eq(ea, eb) && !ea.includes(0), [ea, eb]);
  await B.evaluate(`([x,y,z])=>{const d=__dbg,B=d.B;d.P.fly=true;d.setBlock(x+5,y+9,z+2,B.BOOM);d.P.x=x+5.5;d.P.y=y+9.2;d.P.z=z-.5;d.P.yaw=Math.PI;d.P.pitch=-.35;d.setSel(0)}`, w[0]);
  await B.wait_for_timeout(250); await B.evaluate('()=>__dbg.act(false)'); await A.wait_for_timeout(1200);
  const ba = await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;let n=0;for(let i=0;i<40;i++)if(d.getBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3)===15)n++;return [n,d.getBlock(x+5,y+9,z+2)]}');
  const bb2 = await B.evaluate('([x,y,z])=>{const d=__dbg;let n=0;for(let i=0;i<40;i++)if(d.getBlock(x+3+(i%8),y+8+Math.floor(i/8),z+3)===15)n++;return [n,d.getBlock(x+5,y+9,z+2)]}', w[0]);
  ok(tag + 'boom_syncs', eq(ba, bb2) && ba[0] < 40 && ba[1] === 0, [ba, bb2]);
  await B.tap('#frb'); await B.wait_for_timeout(300); await B.screenshot({ path: S + 'n_' + tag + 'emotes.png' }); await B.tap('[data-e="0"]'); await A.wait_for_timeout(700);
  const t = await A.evaluate('()=>({toast:document.getElementById("toast").textContent,tags:[...document.querySelectorAll(".tag")].map(e=>e.textContent),em:[...__dbg.Net.pl.values()][0].em})');
  ok(tag + 'emote_arrives', t.toast.includes('Hi!') && t.em === 0, t);
  await A.evaluate('()=>{const d=__dbg;const a=d.animals.find(a=>!a.hostile&&!a.sp.swim&&!a.sp.flyer);window.an=a;d.P.x=a.x+2;d.P.z=a.z+2;d.P.y=a.y+3}');
  await A.wait_for_timeout(300);
  const apos = await A.evaluate('()=>[an.id,an.sp.n,an.x,an.y,an.z]');
  await B.evaluate('([id,n,x,y,z])=>{const d=__dbg;d.P.x=x+1.5;d.P.z=z-2;d.P.y=y+3}', apos); await B.wait_for_timeout(1800);
  const an = await B.evaluate('([id])=>{const d=__dbg;const a=d.animals.find(q=>q.id===id);return {n:d.animals.length,pup:d.animals.every(a=>a.puppet),a:a&&[a.sp.n,a.x,a.y,a.z]}}', apos);
  const apos2 = await A.evaluate('()=>[an.id,an.sp.n,an.x,an.y,an.z]');
  ok(tag + 'animals_are_shared', an.n >= 1 && an.pup && an.a && an.a[0] === apos2[1] && Math.abs(an.a[1] - apos2[2]) < 2.5 && Math.abs(an.a[3] - apos2[4]) < 2.5, [an, apos2]);
  await A.evaluate('()=>{const d=__dbg,[x,y,z]=base;d.P.fly=true;d.P.x=x+.5;d.P.y=y+9;d.P.z=z+.5;d.P.yaw=0;d.P.pitch=-.1}');
  await B.evaluate('([x,y,z])=>{const d=__dbg;d.P.fly=true;d.P.x=x+.5;d.P.y=y+9;d.P.z=z-4.5;d.P.yaw=Math.PI;d.P.pitch=-.05}', w[0]); await A.wait_for_timeout(1300);
  await A.screenshot({ path: S + 'n_' + tag + 'A_sees_B.png' }); await B.screenshot({ path: S + 'n_' + tag + 'B_sees_A.png' });
  const tg = await A.evaluate('()=>[...document.querySelectorAll(".tag")].filter(e=>e.style.display!=="none").map(e=>e.textContent)');
  ok(tag + 'name_tag_shown', tg.length === 1 && tg[0].length > 3, tg);
  return [code, w[0], seeds];
}
const mock = await mockFirebase(PORT);
try {
  const b = await browser();
  let ctx, A, errsA, B, errsB, C, errsC, note, code, base, seeds, e, r;
  if (!process.env.DIGGY_ONLY_FIRE) { // (set DIGGY_ONLY_FIRE=1 to run only part 3 while debugging)
  // ---------- 1. local transport: two tabs of one browser ----------
  [ctx, A, errsA] = await newpage(b); [, B, errsB] = await newpage(b, 390, 780, ctx);
  await A.goto(URL); await B.goto(URL); await A.wait_for_timeout(1400);
  note = await A.evaluate('()=>{document.getElementById("mF").click();return new Promise(r=>setTimeout(()=>r(document.getElementById("pbody").innerText),300))}');
  ok('local_note_is_honest', note.includes('not switched on') && note.includes('two tabs'), note.slice(-220));
  await A.screenshot({ path: S + 'n_friends_panel.png' }); await A.tap('#pclose'); await A.tap('#menub'); await A.wait_for_timeout(200);
  [code, base, seeds] = await pair(A, B, 'local_');
  [, C, errsC] = await newpage(b, 390, 780, ctx); await C.goto(URL); await C.wait_for_timeout(1200);
  await open_friends(C); await C.fill('#codein', 'AB'); await C.tap('[data-n=join]'); await C.wait_for_timeout(300);
  e = await C.evaluate('()=>__dbg.Net.err'); ok('short_code_rejected', e.includes('5 letters'), e);
  await C.fill('#codein', 'QQQQQ'); await C.tap('[data-n=join]'); await C.wait_for_timeout(13500);
  e = await C.evaluate('()=>({err:__dbg.Net.err,on:__dbg.Net.on,j:__dbg.Net.joining,g:__dbg.netGuest})'); ok('unknown_room_times_out', e.err.includes('No room found') && !e.on && !e.j && !e.g, e);
  await C.close();
  await B.tap('#frb'); await B.wait_for_timeout(250); await B.tap('[data-n=room]'); await B.wait_for_timeout(300); await B.screenshot({ path: S + 'n_room_panel_guest.png' });
  await B.tap('[data-n=leave]'); await B.wait_for_timeout(1200);
  r = await B.evaluate('()=>{const d=__dbg;return {on:d.Net.on,guest:d.netGuest,seed:d.seed,game:d.game,an:d.animals.length,pup:d.animals.some(a=>a.puppet)}}');
  ok('guest_leaves_room', !r.on && !r.guest && r.an > 10 && !r.pup, r);
  await A.wait_for_timeout(600); r = await A.evaluate('()=>({n:__dbg.Net.pl.size,on:__dbg.Net.on,t:document.getElementById("toast").textContent})'); ok('host_sees_guest_leave', r.n === 0 && r.on && r.t.includes('left'), r);
  await A.tap('#menub'); await A.wait_for_timeout(200); await A.tap('#mSky'); await A.wait_for_timeout(500);
  r = await A.evaluate('()=>__dbg.game'); ok('host_cannot_switch_world_in_room', r === 'classic', r);
  await join(B, code); r = await B.evaluate('()=>__dbg.netGuest'); ok('guest_can_rejoin', r, r);
  await A.evaluate('()=>__dbg.netLeave()'); await B.wait_for_timeout(1500);
  r = await B.evaluate('()=>{const d=__dbg;return {guest:d.netGuest,on:d.Net.on,seed:d.seed,t:document.getElementById("toast").textContent}}');
  ok('room_closing_sends_guests_home', !r.guest && !r.on && r.t.includes('own world'), r);
  ok('local_no_errors', !errsA.length && !errsB.length, errsA.concat(errsB));
  await ctx.close();
  // ---------- 2. Claude room capability (mocked to its documented contract) ----------
  ctx = await new_context(b, { viewport: { width: 390, height: 780 }, has_touch: true, is_mobile: true }); await ctx.add_init_script(FAKE_CLAUDE);
  [, A, errsA] = await newpage(b, 390, 780, ctx); [, B, errsB] = await newpage(b, 390, 780, ctx);
  await A.goto(URL); await B.goto(URL); await A.wait_for_timeout(1500);
  await A.evaluate('()=>{const d=__dbg,B=d.B;d.setMode(0);for(let i=0;i<3000;i++)d.setBlock(20+(i%50),50+Math.floor(i/2500),20+Math.floor(i/50)%50,B.LAMP)}');
  note = await A.evaluate('()=>{document.getElementById("mF").click();return new Promise(r=>setTimeout(()=>r(document.getElementById("pbody").innerText),300))}');
  ok('claude_note_online', note.includes('Online rooms are ready'), note.slice(-80)); await A.tap('#pclose'); await A.tap('#menub'); await A.wait_for_timeout(200);
  [code, base, seeds] = await pair(A, B, 'claude_');
  const k = await A.evaluate('()=>__dbg.Net.tr.kind'), f = await A.evaluate('()=>__fake'), fb = await B.evaluate('()=>__fake');
  ok('claude_transport_used', k === 'claude', k);
  ok('claude_within_4KiB', f.rejected === 0 && fb.rejected === 0 && 2000 < f.maxEmit && f.maxEmit <= 4096 && f.maxPres <= 4096 && f.emits >= 8, [f, fb]);
  const big = await B.evaluate('()=>{const d=__dbg;let n=0;for(let i=0;i<3000;i++)if(d.getBlock(20+(i%50),50+Math.floor(i/2500),20+Math.floor(i/50)%50)===d.B.LAMP)n++;return n}');
  ok('claude_big_world_arrives', big === 3000, big);
  ok('claude_no_errors', !errsA.length && !errsB.length, errsA.concat(errsB));
  await ctx.close();
  }
  // ---------- 3. Firebase REST transport (against the mock server), two separate browsers' worth of storage ----------
  const INIT = "window.DIGGY_FIREBASE={databaseURL:'http://127.0.0.1:" + PORT + "'}";
  const cA = await new_context(b, { viewport: { width: 390, height: 780 }, has_touch: true, is_mobile: true }); await cA.add_init_script(INIT);
  const cB = await new_context(b, { viewport: { width: 780, height: 390 }, has_touch: true, is_mobile: true }); await cB.add_init_script(INIT);
  [, A, errsA] = await newpage(b, 390, 780, cA); [, B, errsB] = await newpage(b, 390, 780, cB);
  await A.goto(URL); await B.goto(URL); await A.wait_for_timeout(1500);
  // (the visitor's own world gets its place goals ticked first: when the home spawn lands in snow, 'Visit the snowy land' paid +5 after coming home and its toast hid the one being checked)
  await B.evaluate('()=>{const d=__dbg;d.newWorld();d.gems=77;d.setBlock(5,60,5,d.B.GOLD);for(const k of ["snow","bottom","crystal","tower","wreck","temple","igloo"])d.goals[k]=1;d.saveNow()}');
  await B.wait_for_timeout(600); const mine = await B.evaluate('async ()=>JSON.stringify(await __dbg.loadWorld(__dbg.wid))');
  [code, base, seeds] = await pair(A, B, 'fire_', false);
  const k2 = await A.evaluate('()=>__dbg.Net.tr.kind'); ok('fire_transport_used', k2 === 'fire', k2);
  const tree = (await mock.tree('diggy/' + code)) || {};
  const sk = Object.keys(tree.s || {});
  ok('fire_database_layout', Object.keys(tree).every(k => k === 'm' || k === 's') && sk.some(k => k.endsWith('_p')) && sk.some(k => k.endsWith('_h')), [Object.keys(tree), sk]);
  await B.wait_for_timeout(1200);
  const after = await B.evaluate('async ()=>JSON.stringify(await __dbg.loadWorld(__dbg.wid))');
  const strip = t => { const o = JSON.parse(t); for (const k of ['at', 'P', 'ptime']) delete o[k]; return o };
  ok('visitor_save_untouched', eq(strip(mine), strip(after)) && JSON.parse(after).gems === 77 && Object.keys(JSON.parse(after).diffs).length === 1, [mine.length, after.length]);
  const gb = await B.evaluate('()=>[__dbg.gems,__dbg.getBlock(5,60,5)]'); ok('visitor_starts_fresh_in_room', gb[0] < 20 && gb[1] === 0, gb);
  await B.evaluate('([x,y,z])=>{__dbg.setBlock(x,y+14,z,__dbg.B.GEM)}', base); await A.wait_for_timeout(1500);
  await B.screenshot({ path: S + 'n_fire_landscape_guest.png' });
  await A.evaluate('()=>{const n=__dbg.Net;for(let i=0;i<4;i++)n.pl.set("fake"+i,{x:0,y:0,z:0,tx:0,ty:0,tz:0,yaw:0,tyaw:0,nick:[i,i],em:-1,emT:0,ph:0,last:performance.now()+60000})}');
  const cC = await new_context(b, { viewport: { width: 390, height: 780 }, has_touch: true, is_mobile: true }); await cC.add_init_script(INIT);
  [, C, errsC] = await newpage(b, 390, 780, cC); await C.goto(URL); await C.wait_for_timeout(1200); await join(C, code, 3000);
  e = await C.evaluate('()=>({err:__dbg.Net.err,on:__dbg.Net.on})'); ok('room_full_at_six', e.err.includes('full') && !e.on, e); await cC.close();
  await A.evaluate('()=>{for(let i=0;i<4;i++)__dbg.Net.pl.delete("fake"+i)}');
  await A.evaluate('()=>__dbg.saveNow()'); await A.wait_for_timeout(600); const sa = await A.evaluate('async ([x,y,z])=>{const o=await __dbg.loadWorld(__dbg.wid);return o.diffs[(( (y+14)*__dbg.D+z)*__dbg.W+x)]}', base);
  ok('owner_world_keeps_visitor_blocks', sa === 9, sa);
  await A.evaluate('()=>{const t=__dbg.Net.tr;t.send=()=>{};t.state=()=>{};t.close=()=>{}}'); await B.wait_for_timeout(11500);
  r = await B.evaluate('()=>{const d=__dbg;return {guest:d.netGuest,on:d.Net.on,gems:d.gems,blk:d.getBlock(5,60,5),t:document.getElementById("toast").textContent}}');
  ok('owner_vanishes_visitor_goes_home', !r.guest && !r.on && r.gems === 77 && r.blk === 8 && r.t.includes('owner left'), r);
  ok('fire_no_errors', !errsB.length && !errsA.length, errsB.concat(errsA));
  await cA.close(); await cB.close();
  end(); await b.close();
} finally { mock.stop() }
