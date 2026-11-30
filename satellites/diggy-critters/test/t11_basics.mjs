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
    window.find=(ok)=>{for(let dz=-3;dz>=-5;dz--)for(let dx=-3;dx<=3;dx++)for(let dy=-1;dy<=2;dy++){const s=d.scr(x+dx+.5,y+dy+.5,z+dz+.5);if(s&&ok(s))return {x:x+dx,y:y+dy,z:z+dz}}return null};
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
  let taps = 0;
  for (; taps < 30; taps++) { const q = await p2.evaluate('()=>{const d=__dbg;return d.scr(d.OB[0]+.5,d.OB[1]+.75,d.OB[2]+.5)}'); await tap(p2, q[0], q[1]); if (await p2.evaluate('()=>__dbg.ob') > 0) { taps++; break } }
  r = await p2.evaluate('()=>__dbg.ob');
  ok('one_block_dug_by_taps', r >= 1 && taps <= 12, { ob: r, taps });
  ok('no_page_errors_one', e2.length === 0, e2);
  await c2.close();
}

await b.close();
end();
