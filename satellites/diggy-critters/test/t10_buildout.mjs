// The part 8 build-out (29 Nov 2026): sticker book, light, three new places, weather, pet care, chests, music blocks, villager jobs, photo album, friends hardening.
// Run all of it, or one feature: node t10_buildout.mjs book
import { browser, newpage, new_context, URL, S, eq, suite, mockFirebase } from './common.mjs';
const { ok, end } = suite('t10_buildout');
const ONLY = process.argv[2] || '';
const HELP = `()=>{const d=__dbg;window.aim=(x,y,z)=>{const dx=x-d.P.x,dy=y-(d.P.y+1.6),dz=z-d.P.z;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz))};
  window.stand=(x,y,z)=>{d.P.x=x+.5;d.P.y=y;d.P.z=z+.5;d.P.vy=0;d.P.fallTop=y};window.toastTxt=()=>document.getElementById('toast').textContent;
  window.face=(a)=>{for(const o of d.animals)if(o!==a&&Math.hypot(o.x-a.x,o.z-a.z)<5)o.x+=12;const ax=Math.floor(a.x),az=Math.floor(a.z),ay=Math.floor(a.y);for(let z=az-1;z<=az+3;z++)for(let x=ax-2;x<=ax+2;x++)for(let y=ay;y<=ay+3;y++)d.setBlock(x,y,z,0);a.moving=false;a.timer=30;a.vy=0;d.P.x=a.x;d.P.z=a.z+2.4;d.P.y=a.y;d.P.vy=0;aim(a.x,a.y+a.sp.leg+a.sp.bh*.5,a.z)}}`;
const b = await browser(); const [ctx, pg, errs] = await newpage(b, 390, 844);
await pg.goto(URL); await pg.wait_for_timeout(1200);
const want = k => !ONLY || ONLY === k;
// ---------- a. sticker book ----------
if (want('book')) {
  await pg.tap('#mS'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  let r = await pg.evaluate(`()=>{const d=__dbg;const out=[];for(const n of ['Pig','Cow','Sheep','Chicken','Villager']){const a=d.animals.find(a=>a.sp.n===n);if(!a)continue;face(a);d.setSel(0);d.act(false);if(d.panel)d.closePanel();out.push(n)}return {out,keys:Object.keys(d.stick),goal:d.goals.stk5,ls:localStorage.getItem('diggystick')}}`);
  ok('book_records_critters_you_say_hi_to', r.keys.length >= 5 && r.goal === 1 && r.ls && r.ls.includes('"v"'), r);
  await pg.wait_for_timeout(400); await pg.tap('#goalb'); await pg.wait_for_timeout(300); await pg.tap('[data-a="obook:0"]'); await pg.wait_for_timeout(300);
  r = await pg.evaluate('()=>({k:__dbg.panel,cards:document.querySelectorAll("#pbody .stk").length,met:document.querySelectorAll("#pbody .stk.done").length,t:document.getElementById("pbody").innerText.slice(0,160)})');
  ok('book_panel_shows_every_critter', r.k === 'book' && r.cards === 13 && r.met >= 5, r);
  await pg.screenshot({ path: S + 'x_a1_book.png' });
  await pg.tap('[data-a="bpage:0"]'); await pg.wait_for_timeout(300);
  r = await pg.evaluate('()=>({k:__dbg.panel,t:document.getElementById("pbody").innerText})');
  ok('book_page_per_critter', r.k === 'bpage' && r.t.includes('Pig') && r.t.includes('Lives') && r.t.includes('said hi'), r.t.slice(0, 200));
  await pg.screenshot({ path: S + 'x_a2_page.png' }); await pg.tap('#pclose');
  // an invented critter of your own, and a friend's invention
  r = await pg.evaluate(`()=>{const d=__dbg;d.MKR.q=d.decCrit('DCCACCDFCBKNLDFEEB');d.makeAct('hatch',0);const fr=d.hatch(d.encCrit([1,0,3,1,0,1,2,2,3,0,5,2,14,2,3,13,13,0]),d.P.x+2,d.P.y,d.P.z,false);fr.puppet=true;fr.tx=fr.x;fr.ty=fr.y;fr.tz=fr.z;fr.th=0;d.meet(fr);
    return Object.entries(d.stick).filter(([k])=>k[0]==='c').map(([k,v])=>v.o)}`);
  ok('book_keeps_invented_and_friends_critters', r.includes('mine') && r.includes('friend'), r);
  await pg.reload(); await pg.wait_for_timeout(1200);
  r = await pg.evaluate('()=>Object.keys(__dbg.stick).length'); ok('book_survives_reload_across_worlds', r >= 7, r);
}
// ---------- b. simple light ----------
if (want('light')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mC'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  const r = await pg.evaluate(`()=>{const d=__dbg,B=d.B,x=40,z=40,cx=x>>4,cz=z>>4;for(let y=1;y<60;y++)for(let zz=z-24;zz<=z+24;zz++)for(let xx=x-24;xx<=x+24;xx++){const b=d.getBlock(xx,y,zz);if(b===B.LAMP||b===B.CRYSTAL||b===B.CRYSP)d.setBlock(xx,y,zz,B.STONE)}
    for(let y=8;y<=12;y++)for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++)d.setBlock(x+dx,y,z+dz,(Math.abs(dx)===3||Math.abs(dz)===3||y===8||y===12)?B.STONE:0);
    for(let y=13;y<50;y++)if(!d.getBlock(x,y,z))d.setBlock(x,y,z,B.STONE);
    d.buildChunk(cx,cz);const top=d.topSolid(x+12,z);const sky=d.lit(x+12-0,top+1,z),deep=d.lit(x,9,z);
    d.setBlock(x+2,9,z,B.LAMP);d.buildChunk(cx,cz);const lamp=d.lit(x+1,9,z),far=d.lit(x-2,9,z+2);
    const t0=performance.now();for(let i=0;i<8;i++)d.buildChunk(i,cz);const ms=(performance.now()-t0)/8;
    d.P.fly=true;stand(x-2,9,z-2);d.P.yaw=2.36;d.P.pitch=-.1;return {sky,deep,lamp,far,ms}}`);
  ok('light_caves_dimmer_never_dark', r.sky >= 1 && r.deep >= .5 && r.deep < .8, r);
  ok('light_lamp_glows_nearby', r.lamp > r.deep + .2 && r.far >= r.deep, r);
  ok('light_build_still_quick', r.ms < 40, r.ms);
  await pg.wait_for_timeout(1200); await pg.screenshot({ path: S + 'x_b4_lamp_room.png' });
}
// ---------- c. three new places ----------
if (want('places')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mC'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  const r = await pg.evaluate(`()=>{const d=__dbg,out=[];for(let i=0;i<4;i++){if(i)d.newWorld();const ps=d.places.map(p=>{let chest=0;for(let y=p.y-1;y<p.y+4;y++)for(let z=p.z-4;z<=p.z+4;z++)for(let x=p.x-4;x<=p.x+4;x++)if(d.getBlock(x,y,z)===d.B.CHEST)chest++;return [p.k,chest]});out.push({seed:d.seed,ps})}return out}`);
  ok('places_three_each_with_a_chest', r.every(w => w.ps.length === 3 && eq(w.ps.map(p => p[0]), ['wreck', 'temple', 'igloo']) && w.ps.every(p => p[1] >= 1)), r);
  const det = await pg.evaluate(`()=>{const d=__dbg,a=JSON.stringify(d.places);d.enterWorld();return [a,JSON.stringify(d.places)]}`);
  ok('places_same_for_the_same_seed', det[0] === det[1] && det[0].length > 10, det[0].slice(0, 120));
  for (const [i, k] of [[0, 'wreck'], [1, 'temple'], [2, 'igloo']]) {
    await pg.evaluate(`()=>{const d=__dbg,p=d.places[${i}];d.P.fly=true;d.P.x=p.x+.5;d.P.z=p.z+8.5;d.P.y=p.y+10;d.P.yaw=0;d.P.pitch=-.85;d.setTod(.2)}`);
    await pg.wait_for_timeout(1300); await pg.screenshot({ path: S + 'x_c_' + k + '.png' }) }
  const g = await pg.evaluate(`()=>{const d=__dbg;d.setMode(1);d.P.fly=false;for(const p of d.places){stand(p.x+1,p.y+0.01,p.z+4)}return 1}`);
  const got = [];
  for (let i = 0; i < 3; i++) { await pg.evaluate(`()=>{const d=__dbg,p=d.places[${i}];d.P.x=p.x+.5;d.P.z=p.z+3.2;d.P.y=p.y+1;d.P.vy=0;d.P.fallTop=d.P.y}`); await pg.wait_game(900); got.push(await pg.evaluate(`()=>__dbg.goals[__dbg.places[${i}].k]`)) }
  ok('places_goals_when_you_get_there', eq(got, [1, 1, 1]), got);
}
// ---------- d. weather ----------
if (want('weather')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mFlat'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  await pg.evaluate('()=>{const d=__dbg;d.wx.k=1;d.wx.t=4;d.wx.rb=0;d.P.yaw=.67;d.P.pitch=.12}'); await pg.wait_game(3200);
  let r = await pg.evaluate('()=>({k:__dbg.wx.k,amt:__dbg.wx.amt,n:__dbg.wx.n})');
  await pg.screenshot({ path: S + 'x_d1_rain.png' });
  ok('weather_rain_falls_on_grass', r.k === 1 && r.amt > .8 && r.n > 20, r);
  await pg.wait_game(4500);
  r = await pg.evaluate('()=>({k:__dbg.wx.k,rb:__dbg.wx.rb,t:__dbg.wx.t})');
  ok('weather_rainbow_after_rain', r.k === 0 && r.rb > 15 && r.t > 100, r);
  await pg.wait_game(3000); await pg.screenshot({ path: S + 'x_d2_rainbow.png' });
  // snow in the snowy land (a classic world, standing on snow)
  await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mC'); await pg.wait_for_timeout(1200); await pg.evaluate(HELP);
  r = await pg.evaluate(`()=>{const d=__dbg;let s=null;for(let z=8;z<120&&!s;z+=3)for(let x=8;x<120;x+=3)if(d.biome[z*d.W+x]===1&&d.getBlock(x,d.heights[z*d.W+x],z)===d.B.SNOWG){s=[x,z];break}
    if(!s)return null;d.P.fly=false;stand(s[0],d.topSolid(s[0],s[1])+1,s[1]);d.wx.k=1;d.wx.t=20;d.P.pitch=.1;return s}`);
  await pg.wait_game(3500);
  const sn = await pg.evaluate('()=>({cur:__dbg.wx.cur,n:__dbg.wx.n})'); await pg.screenshot({ path: S + 'x_d3_snow.png' });
  ok('weather_snow_in_the_snowy_land', r && sn.cur === 2 && sn.n > 10, [r, sn]);
  await pg.evaluate('()=>{__dbg.sets.calm=1}'); await pg.wait_game(600);
  r = await pg.evaluate('()=>({k:__dbg.wx.k,amt:__dbg.wx.amt,n:__dbg.wx.n,rb:__dbg.wx.rb})');
  ok('weather_off_in_calm', r.k === 0 && r.amt === 0 && r.n === 0 && r.rb === 0, r);
  await pg.evaluate('()=>{delete __dbg.sets.calm}');
}
// ---------- e. pet care ----------
if (want('pets')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mFlat'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  await pg.evaluate(`()=>{const d=__dbg;stand(64,31,64);const a=d.animals.find(a=>a.sp.n==='Bunny'||a.sp.n==='Pig'||a.sp.n==='Sheep');a.x=64.5;a.z=62.5;a.y=31;window.PP=a;d.items[-8]=2;d.feed(a,-8);face(a);d.setSel(0);d.act(false)}`);
  await pg.wait_for_timeout(300);
  let r = await pg.evaluate('()=>({k:__dbg.panel,t:document.getElementById("pbody").innerText})');
  ok('pets_panel_has_name_sit_and_bed', r.k === 'pet' && r.t.includes('Name') && r.t.includes('Sit!') && r.t.includes('Go to bed'), r.t.slice(0, 160));
  await pg.tap('[data-a="tname:0"]'); await pg.wait_for_timeout(150); const n1 = await pg.evaluate('()=>PP.nm');
  await pg.tap('[data-a="tname:0"]'); await pg.wait_for_timeout(150); const n2 = await pg.evaluate('()=>PP.nm');
  ok('pets_name_from_the_list_never_typed', n1 >= 0 && n2 === (n1 + 1) % 24 && !(await pg.evaluate('()=>!!document.querySelector("#pbody input")')), [n1, n2]);
  await pg.screenshot({ path: S + 'x_e1_pet_panel.png' });
  await pg.tap('[data-a="tsit:0"]'); await pg.wait_for_timeout(150); await pg.tap('#pclose');
  await pg.evaluate('()=>stand(76,31,64)'); await pg.wait_game(2500);
  r = await pg.evaluate('()=>({sit:PP.sit,stay:PP.stay,d:Math.hypot(PP.x-64.5,PP.z-62.5)})'); ok('pets_sit_and_stay', r.sit && r.stay && r.d < 1.5, r);
  await pg.evaluate(`()=>{const d=__dbg;d.setBlock(70,31,58,d.B.PETBED);face(PP);d.setSel(0);d.act(false)}`); await pg.wait_for_timeout(200); await pg.tap('[data-a="tbed:0"]');
  await pg.wait_game(6000);
  r = await pg.evaluate('()=>({x:PP.x,z:PP.z,sit:PP.sit,t:toastTxt()})'); ok('pets_walk_to_their_bed', Math.abs(r.x - 70.5) < .6 && Math.abs(r.z - 58.5) < .6 && r.sit, r);
  await pg.evaluate('()=>{const d=__dbg;stand(70,31,61);aim(70.5,31.3,58.5)}'); await pg.wait_for_timeout(900); await pg.screenshot({ path: S + 'x_e2_pet_bed.png' });
  await pg.evaluate('()=>__dbg.saveNow()'); await pg.reload(); await pg.wait_for_timeout(1300);
  r = await pg.evaluate('()=>__dbg.pets.map(a=>[a.nm,a.sit])'); ok('pets_name_and_sit_survive_reload', r.some(([nm, si]) => nm === n2 && si), r);
}
// ---------- f. chests that open, and the keepsake chest ----------
if (want('chests')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mS'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  let r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;d.P.fly=false;const x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-2;for(let k=0;k<3;k++)d.setBlock(x,y+k,z,0);d.setBlock(x,y-1,z,B.STONE);
    d.inv[B.CHEST]=1;d.inv[B.PLANK]=9;d.items[-1]=3;d.renderHot();d.setSel(B.CHEST);aim(x+.5,y-.02,z+.5);d.act(true);window.CH=[x,y,z];const i=(y*d.D+z)*d.W+x;
    d.setSel(0);aim(x+.5,y+.5,z+.5);d.act(false);return {placed:d.getBlock(x,y,z)===B.CHEST,pc:!!(d.gst.pc&&d.gst.pc[i]),panel:d.panel}}`);
  ok('chest_placed_opens_a_panel', r.placed && r.pc && r.panel === 'chest', r);
  await pg.tap('[data-a="cin:11"]'); await pg.wait_for_timeout(150); await pg.tap('[data-a="cin:-1"]'); await pg.wait_for_timeout(150);
  r = await pg.evaluate('()=>{const d=__dbg,[x,y,z]=CH,i=(y*d.D+z)*d.W+x;return {box:d.gst.box[i],plank:d.inv[d.B.PLANK],apples:d.items[-1]}}');
  ok('chest_keeps_your_things', r.box && r.box['11'] === 9 && r.box['-1'] === 3 && r.plank === 0 && r.apples === 0, r);
  await pg.screenshot({ path: S + 'x_f1_chest.png' }); await pg.tap('#pclose');
  r = await pg.evaluate(`()=>{const d=__dbg,[x,y,z]=CH;d.tier=4;aim(x+.5,y+.5,z+.5);for(let k=0;k<6;k++)d.act(false,true);return [d.getBlock(x,y,z)===d.B.CHEST,toastTxt()]}`);
  ok('full_chest_is_not_dug_by_accident', r[0] && r[1].includes('Take your things out'), r);
  await pg.evaluate('()=>{__dbg.saveNow()}'); await pg.reload(); await pg.wait_for_timeout(1200); await pg.tap('#mS'); await pg.wait_for_timeout(800); await pg.evaluate(HELP);
  r = await pg.evaluate(`()=>{const d=__dbg;const k=Object.keys(d.gst.box||{})[0];return k?d.gst.box[k]:null}`);
  ok('chest_contents_survive_reload', r && r['11'] === 9, r);
  // the keepsake chest: put a favourite in here, find it in another world
  r = await pg.evaluate(`()=>{const d=__dbg,B=d.B,x=Math.floor(d.P.x),y=Math.floor(d.P.y),z=Math.floor(d.P.z)-2;for(let k=0;k<3;k++)d.setBlock(x,y+k,z,0);d.setBlock(x,y-1,z,B.STONE);d.setBlock(x,y,z,B.KEEP);
    d.inv[B.CRYSTAL]=2;d.renderHot();d.setSel(0);aim(x+.5,y+.5,z+.5);d.act(false);return d.panel}`);
  await pg.tap('[data-a="cin:41"]'); await pg.wait_for_timeout(150); await pg.screenshot({ path: S + 'x_f2_keepsake.png' }); await pg.tap('#pclose');
  await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#mSky'); await pg.wait_for_timeout(1200); await pg.evaluate(HELP);
  r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;d.setBlock(63,31,66,B.KEEP);stand(63,31,64);d.setSel(0);aim(63.5,31.5,66.5);d.act(false);return {panel:d.panel,keep:d.keep,ls:localStorage.getItem('diggykeep')}}`);
  ok('keepsake_chest_follows_you_to_every_world', r.panel === 'chest' && r.keep['41'] === 2 && r.ls.includes('41'), r);
  await pg.tap('#pclose');
}
// ---------- g. music blocks ----------
if (want('music')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mFlat'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  await pg.evaluate(`()=>{const d=__dbg,B=d.B;for(let i=0;i<8;i++){d.setBlock(50+i,30,70,B.NOTE0+i);d.setBlock(50+i,31,70,0);d.setBlock(50+i,32,70,0)}stand(48,31,70);d.P.yaw=Math.PI/2;d.P.pitch=-.5;d.P.fly=false;d.inp.mf=1}`);
  await pg.wait_game(2600);
  let r = await pg.evaluate('()=>{const d=__dbg;d.inp.mf=0;return {n:d.tune.n,x:d.P.x,goal:d.goals.tune}}');
  ok('music_blocks_play_a_tune_when_you_walk_on_them', r.n >= 5 && r.goal === 1, r);
  await pg.evaluate('()=>{const d=__dbg;stand(53,31,74);aim(54,30.8,70.5)}'); await pg.wait_for_timeout(700); await pg.screenshot({ path: S + 'x_g1_music.png' });
  r = await pg.evaluate(`()=>{const d=__dbg;d.setSel(0);stand(52,31,72);aim(52.5,30.95,70.5);d.act(false);return [d.getBlock(52,30,70),toastTxt()]}`);
  ok('music_block_tap_plays_hold_digs', r[0] === 81 && r[1].includes('Mi'), r);
}
// ---------- h. villager jobs ----------
if (want('jobs')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mS'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  const shops = [];
  for (let j = 0; j < 3; j++) { await pg.evaluate('(j)=>{const d=__dbg;d.gems=50;d.shopJob=j;d.openPanel("shop")}', j); await pg.wait_for_timeout(150);
    shops.push(await pg.evaluate('()=>({t:document.getElementById("ptitle").textContent,b:[...document.querySelectorAll("#pbody [data-b]")].map(e=>+e.dataset.b),sell:document.querySelectorAll("#pbody [data-a^=sell]").length})'));
    if (j === 0) await pg.screenshot({ path: S + 'x_h1_farmer_shop.png' }); await pg.tap('#pclose') }
  ok('jobs_three_different_shops', shops[0].t.includes('Farmer') && shops[1].t.includes('Builder') && shops[2].t.includes('Baker') && !eq(shops[0].b, shops[1].b) && !eq(shops[1].b, shops[2].b) && shops.every(s => s.b.includes(3)), shops);
  ok('jobs_only_the_farmer_buys_crops', shops[0].sell === 5 && shops[1].sell === 0 && shops[2].sell === 0, shops.map(s => s.sell));
  await pg.evaluate('()=>{const d=__dbg;d.items[-5]=6;d.gems=0;d.shopJob=0;d.openPanel("shop")}'); await pg.wait_for_timeout(150); await pg.tap('[data-a="sell:0"]'); await pg.wait_for_timeout(150);
  let r = await pg.evaluate('()=>[__dbg.gems,__dbg.items[-5],toastTxt()]'); ok('jobs_sell_crops_for_treasure', r[0] === 1 && r[1] === 3 && r[2].includes('Sold'), r); await pg.tap('#pclose');
  // a real tap on a builder opens the builder's shop
  r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;const x0=Math.floor(d.P.x),z0=Math.floor(d.P.z),y=Math.floor(d.P.y);for(let z=z0-6;z<=z0+3;z++)for(let x=x0-4;x<=x0+4;x++){d.setBlock(x,y-1,z,B.GRASS);for(let k=0;k<5;k++)d.setBlock(x,y+k,z,0)}
    for(const o of d.animals)if(Math.hypot(o.x-x0,o.z-z0)<8)o.x+=20;const v=d.animals.find(a=>a.sp.n==='Villager');v.ci=1;v.x=x0+.5;v.z=z0-2;v.y=y;v.vy=0;v.moving=false;v.timer=9;d.P.x=x0+.5;d.P.z=z0+.5;d.P.y=y;aim(v.x,v.y+v.sp.leg+v.sp.bh*.5,v.z);d.setSel(0);d.act(false);return [d.panel,document.getElementById('ptitle').textContent]}`);
  ok('jobs_tapping_a_trader_opens_their_shop', r[0] === 'shop' && r[1].includes('Builder'), r); await pg.tap('#pclose');
  await pg.evaluate(`()=>{const d=__dbg,vs=d.animals.filter(a=>a.sp.n==='Villager').slice(0,3);const x=Math.floor(d.P.x),z=Math.floor(d.P.z),y=d.topSolid(x,z-3)+1;vs.forEach((v,i)=>{v.ci=i;v.x=x-1.3+i*1.3+.5;v.z=z-3+.5;v.y=d.topSolid(Math.floor(v.x),z-3)+1;v.moving=false;v.timer=60;v.heading=0;d.animals.forEach(o=>{if(o!==v&&!vs.includes(o)&&Math.hypot(o.x-v.x,o.z-v.z)<4)o.x+=12})});
    d.P.pitch=-.15;d.P.yaw=0;aim(x+.5,y+.9,z-2.5)}`);
  await pg.wait_for_timeout(1000); await pg.screenshot({ path: S + 'x_h2_traders.png' });
}
// ---------- i. photo album ----------
if (want('photos')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mFlat'); await pg.wait_for_timeout(1200); await pg.evaluate(HELP);
  await pg.evaluate('()=>{const d=__dbg;stand(64,31,70);d.P.yaw=0;d.P.pitch=-.05}');
  await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#photob'); await pg.wait_for_timeout(300); await pg.tap('[data-a="phsnap:0"]'); await pg.wait_for_timeout(800);
  let r = await pg.evaluate('()=>({n:__dbg.photos.length,kb:__dbg.photos[0]&&Math.round(__dbg.photos[0].d.length/1024),jpeg:__dbg.photos[0]&&__dbg.photos[0].d.slice(0,15),t:toastTxt()})');
  ok('photo_taken_and_kept_small', r.n === 1 && r.jpeg === 'data:image/jpeg' && r.kb < 40 && r.t.includes('album'), r);
  const px = await pg.evaluate(`()=>new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data;const s=new Set();for(let k=0;k<d.length;k+=64)s.add(d[k]>>4<<8|d[k+1]>>4<<4|d[k+2]>>4);res([i.width,i.height,s.size])};i.src=__dbg.photos[0].d})`);
  ok('photo_shows_the_world_not_a_blank', px[2] > 20, px);
  await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#photob'); await pg.wait_for_timeout(300); await pg.screenshot({ path: S + 'x_i1_album.png' });
  await pg.tap('[data-a="phview:0"]'); await pg.wait_for_timeout(300); await pg.screenshot({ path: S + 'x_i2_photo.png' });
  r = await pg.evaluate('()=>({k:__dbg.panel,dl:document.querySelectorAll("#pbody a[download],#pbody [data-a^=phsave]").length})'); ok('photo_view_has_no_download', r.k === 'photo' && r.dl === 0, r);
  await pg.reload(); await pg.wait_for_timeout(1200);
  r = await pg.evaluate('()=>__dbg.photos.length'); ok('photos_survive_reload', r === 1, r);
  r = await pg.evaluate(`()=>{const d=__dbg;for(let i=0;i<6;i++)d.photos.push(d.photos[0]);return d.photos.length}`);
  await pg.tap('#mFlat'); await pg.wait_for_timeout(800); await pg.evaluate(HELP); await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#photob'); await pg.wait_for_timeout(300); await pg.evaluate('()=>__dbg.photos.splice(6)'); await pg.tap('[data-a="phsnap:0"]'); await pg.wait_for_timeout(800);
  r = await pg.evaluate('()=>({n:__dbg.photos.length,t:toastTxt()})'); ok('album_stops_at_six', r.n === 6 && r.t.includes('full'), r);
  await pg.tap('#menub'); await pg.wait_for_timeout(200); await pg.tap('#photob'); await pg.wait_for_timeout(300); await pg.tap('[data-a="phview:0"]'); await pg.wait_for_timeout(200); await pg.tap('[data-a="phdel:0"]'); await pg.wait_for_timeout(200);
  r = await pg.evaluate('()=>[__dbg.photos.length,JSON.parse(localStorage.getItem("diggyphoto")).length]'); ok('photo_delete', eq(r, [5, 5]), r); await pg.tap('#pclose');
}
// ---------- j. friends hardening (mocks only: there is no real project) ----------
if (want('friends')) {
  const PORT = +(process.env.DIGGY_MOCK_PORT || 8947), mock = await mockFirebase(PORT);
  try {
    // sign-in token refresh: a fake sign-in service hands out a token that runs out after 8 s; the game must renew it and keep writing with the new one
    const INIT = "window.DIGGY_FIREBASE={databaseURL:'http://127.0.0.1:" + PORT + "',apiKey:'test',authURL:'/fake-auth/signup',tokenURL:'/fake-auth/token'};" +
      "window.__au=[];window.__es=[];const F=window.fetch.bind(window);window.fetch=(u,o)=>{u=String(u);window.__au.push(u.replace(/^http:\\/\\/127.0.0.1:\\d+/,'').slice(0,90));" +
      "if(u.indexOf('/fake-auth/signup')===0)return Promise.resolve(new Response(JSON.stringify({idToken:'tok1',refreshToken:'r1',expiresIn:'8'})));" +
      "if(u.indexOf('/fake-auth/token')===0)return Promise.resolve(new Response(JSON.stringify({id_token:'tok2',refresh_token:'r2',expires_in:'3600'})));return F(u,o)};" +
      "const E=window.EventSource;window.EventSource=function(u){window.__es.push(String(u).slice(-30));return new E(u)};";
    const cA = await new_context(b, { viewport: { width: 390, height: 780 }, has_touch: true, is_mobile: true }); await cA.add_init_script(INIT);
    const [, A, eA] = await newpage(b, 390, 780, cA); await A.goto(URL); await A.wait_for_timeout(1200);
    await A.tap('#menub'); await A.wait_for_timeout(200); await A.tap('#mF'); await A.wait_for_timeout(300); await A.tap('[data-n=host]'); await A.wait_for_timeout(1500);
    let r = await A.evaluate('()=>({on:__dbg.Net.on,kind:__dbg.Net.tr&&__dbg.Net.tr.kind,auth:__dbg.Net.tr&&__dbg.Net.tr.auth})');
    ok('friends_signed_in_with_a_token', r.on && r.kind === 'fire' && r.auth === '?auth=tok1', r);
    await A.wait_for_timeout(9000);
    r = await A.evaluate(`()=>({auth:__dbg.Net.tr.auth,renew:__au.filter(u=>u.indexOf('/fake-auth/token')===0).length,writes2:__au.filter(u=>u.indexOf('auth=tok2')>=0).length,es2:__es.filter(u=>u.indexOf('tok2')>=0).length})`);
    ok('friends_token_renewed_before_it_runs_out', r.auth === '?auth=tok2' && r.renew === 1 && r.writes2 > 3 && r.es2 === 2, r);
    await A.evaluate('()=>__dbg.netLeave()'); await cA.close();
    // the owner leaves while a visitor is still downloading the world: the visitor is told, and stays in their own world
    await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mC'); await pg.wait_for_timeout(800);
    const seed0 = await pg.evaluate('()=>__dbg.seed');
    await pg.evaluate(`()=>{const d=__dbg;d.Net.force='local';d.netJoin('ZZZZZ')}`); await pg.wait_for_timeout(500);
    await pg.evaluate(`()=>{const d=__dbg;d.netEv('owner1',{t:'w0',w:'s1',game:'classic',wc:'',seed:123,mode:0,peace:0,tod:.2,ob:0,obv:0,n:3});d.netEv('owner1',{t:'w1',w:'s1',i:0,k:''});d.netEv('owner1',{t:'bye'})}`);
    r = await pg.evaluate('()=>({err:__dbg.Net.err,j:__dbg.Net.joining,on:__dbg.Net.on,g:__dbg.netGuest,seed:__dbg.seed})');
    ok('friends_owner_leaves_during_download', r.err.includes('closed the room before') && !r.j && !r.on && !r.g && r.seed === seed0, r);
    await pg.evaluate('()=>{__dbg.Net.force=null}');
  } finally { mock.stop() }
}
// ---------- the t2 'tame' miss: a butterfly fluttering through the line took the cookie tap ----------
if (want('feed')) {
  await pg.goto(URL); await pg.wait_for_timeout(1000); await pg.tap('#mS'); await pg.wait_for_timeout(1000); await pg.evaluate(HELP);
  const r = await pg.evaluate(`()=>{const d=__dbg,B=d.B;const x0=Math.floor(d.P.x),z0=Math.floor(d.P.z),y=Math.floor(d.P.y);for(let z=z0-5;z<=z0+2;z++)for(let x=x0-3;x<=x0+3;x++){d.setBlock(x,y-1,z,B.GRASS);for(let k=0;k<5;k++)d.setBlock(x,y+k,z,0)}
    for(const o of d.animals)if(Math.hypot(o.x-x0,o.z-z0)<8)o.x+=20;d.P.x=x0+.5;d.P.z=z0+.5;d.P.y=y;d.P.vy=0;
    const a=d.animals.find(a=>a.sp.n==='Pig'||a.sp.n==='Sheep'||a.sp.n==='Cow');a.x=d.P.x;a.z=d.P.z-2.2;a.y=y;a.vy=0;a.moving=false;a.timer=9;
    const ex=d.P.x,ey=d.P.y+1.6,ez=d.P.z,ty=a.y+a.sp.leg+a.sp.bh*.5,dx=a.x-ex,dy=ty-ey,dz=a.z-ez;d.P.yaw=Math.atan2(dx,-dz);d.P.pitch=Math.atan2(dy,Math.hypot(dx,dz));
    const bf=d.animals.find(q=>q.sp.n==='Butterfly');bf.x=ex+dx*.45;bf.y=ey+dy*.45-(bf.sp.leg+bf.sp.bh*.5);bf.z=ez+dz*.45;bf.timer=9;bf.hx=bf.x;bf.hz=bf.z;
    d.items[-8]=2;d.setSel(-8);d.act(true);return [a.pet===true,d.items[-8],toastTxt()]}`);
  ok('feed_reaches_past_a_butterfly', r[0] && r[1] === 1, r);
}
ok('no_errors', !errs.length, errs);
end(); await b.close();
