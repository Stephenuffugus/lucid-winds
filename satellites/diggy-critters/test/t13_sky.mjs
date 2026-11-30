// Lane 3b part 2 (30 Nov): choose the sky. The Sky button and sheet by real taps: the dial sets the time live, night survives a reload,
// time passes or holds still, every weather draws without errors, every theme, Survival's locked dial, frame time with rain and snow
// at 4x CPU throttle. Waits are in GAME time. Run all, or one part: node t13_sky.mjs dial|wx|surv
import { browser, newpage, URL, S, suite, sleep } from './common.mjs';
const { ok, end } = suite('t13_sky');
const only = process.argv[2] || '';
const b = await browser();
const tap = async (pg, x, y) => { await pg.p.touchscreen.tap(Math.round(x), Math.round(y)); await sleep(160) };
const kind = async (pg, k) => { await pg.evaluate(`()=>__dbg.newKind(${JSON.stringify(k)})`); try { await pg.p.waitForFunction('!__dbg.coverUp', { timeout: 30000 }) } catch (e) {} await pg.wait_game(300) };
async function fresh(w = 390, h = 844) { const [ctx, pg, errs] = await newpage(b, w, h); await pg.goto(URL); await pg.wait_for_timeout(800); return [ctx, pg, errs] }
const box = sel => `()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]}`;
const tapSel = async (pg, sel) => { const r = await pg.evaluate(box(sel)); if (!r) return null; await tap(pg, r[0], r[1]); return r };
// a point on the dial for a time of day (noon at the top, night at the bottom)
const dialPt = (r, t) => { const a = (t - .275) * Math.PI * 2, R = r[2] * 62 / 160; return [r[0] + Math.sin(a) * R, r[1] - Math.cos(a) * R] };
const view = `()=>{const d=__dbg;d.P.yaw=.6;d.P.pitch=.12}`;

if (!only || only === 'dial') {
  const [ctx, pg, errs] = await fresh();
  await kind(pg, 'creative'); await pg.evaluate(view);
  const sb = await pg.evaluate(box('#skyb'));
  const sbsvg = await pg.evaluate('()=>!!document.querySelector("#skyb svg")');
  await tapSel(pg, '#skyb'); await pg.wait_game(200);
  const sh = await pg.evaluate(`()=>({up:__dbg.sky.S&&document.getElementById('skywrap').style.display,wx:[...document.querySelectorAll('#skysheet .skb')].map(e=>e.getBoundingClientRect().width),th:[...document.querySelectorAll('#skysheet .skt')].map(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height]),dial:!!document.getElementById('dialsv')})`);
  ok('sky_button_opens_sheet', sb && sb[2] >= 64 && sbsvg && sh.up === 'block' && sh.dial && sh.wx.length === 7 && sh.wx.every(w => w >= 64) && sh.th.length === 5 && sh.th.every(q => q[0] >= 64 && q[1] >= 64), { sb, sh });
  // a drag around the dial moves the time live, a tap at the bottom makes it night
  let r = await pg.evaluate(box('#dialsv'));
  const c = await pg.p.createCDPSession();
  const tp = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y), id: 3 }] });
  let q = dialPt(r, .3); await tp('touchStart', q[0], q[1]); await sleep(80); const t0 = await pg.evaluate('()=>__dbg.tod');
  for (const t of [.35, .42, .5]) { q = dialPt(r, t); await tp('touchMove', q[0], q[1]); await sleep(80) }
  try { await pg.p.waitForFunction('Math.abs(__dbg.tod-.5)<.03', { timeout: 4000 }) } catch (e) {} const t1 = await pg.evaluate('()=>__dbg.tod'); await tp('touchEnd'); await sleep(100);
  ok('dial_drag_moves_time', Math.abs(t0 - .3) < .03 && Math.abs(t1 - .5) < .03, { t0, t1 });
  await pg.screenshot({ path: S + 's1_sheet_sunset.png' });
  q = dialPt(r, .78); await tap(pg, q[0], q[1]); await pg.wait_game(400);
  r = await pg.evaluate('()=>({tod:__dbg.tod,light:__dbg.light,on:__dbg.sky.S.on,run:__dbg.sky.S.run})');
  ok('dial_tap_sets_night', Math.abs(r.tod - .78) < .03 && r.light < .8 && r.on === 1 && r.run === 0, r);
  await pg.screenshot({ path: S + 's2_sheet_night.png' });
  // tap outside the sheet closes it; then night survives a reload
  await tap(pg, 200, 120); await pg.wait_game(200);
  const closed = await pg.evaluate("()=>document.getElementById('skywrap').style.display");
  await pg.evaluate('()=>__dbg.saveNow()'); await pg.wait_for_timeout(700);
  await pg.reload(); await pg.wait_game(500);
  r = await pg.evaluate('()=>({tod:__dbg.tod,light:__dbg.light,on:__dbg.sky.S.on})');
  ok('night_survives_reload', closed === 'none' && Math.abs(r.tod - .78) < .03 && r.light < .8 && r.on === 1, { closed, r });
  await pg.evaluate(view); await pg.wait_game(300); await pg.screenshot({ path: S + 's3_night_after_reload.png' });
  // let time pass: the clock button; time moves in game time, then holds still again
  await tapSel(pg, '#skyb'); await pg.wait_game(200); await tapSel(pg, '#skysheet [data-s="run"]');
  // (the clock runs a day in 300 s of play: compare with the play time that really passed, the box can be slower than the wait)
  const a0 = await pg.evaluate('()=>[__dbg.tod,__dbg.ptime]'); await pg.wait_game(3000); const a1v = await pg.evaluate('()=>[__dbg.tod,__dbg.ptime]');
  const a1 = a1v[0], want = (a1v[1] - a0[1]) / 300;
  await tapSel(pg, '#skysheet [data-s="run"]'); const b0 = await pg.evaluate('()=>__dbg.tod'); await pg.wait_game(2000); const b1 = await pg.evaluate('()=>__dbg.tod');
  ok('time_passes_then_holds', want > .002 && Math.abs((a1 - a0[0]) - want) < want * .25 + .0005 && Math.abs(b1 - b0) < 1e-6, { a0, a1, want, b0, b1 });
  // every theme: sky, fog, light and weather change together; shot of each with the sheet closed
  const th = [];
  for (let i = 0; i < 5; i++) { await tapSel(pg, `#skysheet [data-s="th${i}"]`); await pg.wait_game(2600);
    th.push(await pg.evaluate('()=>({th:__dbg.sky.S.th,tod:+__dbg.tod.toFixed(3),wx:__dbg.sky.S.wx,tint:document.getElementById("skytint").style.display})'));
    await tap(pg, 200, 120); await pg.wait_game(200); await pg.screenshot({ path: S + 's4_theme' + i + '.png' }); await tapSel(pg, '#skyb'); await pg.wait_game(200) }
  ok('five_themes', th.every((t, i) => t.th === i) && th[3].tod > .7 && th[2].wx === 3 && th[4].wx === 5 && th[0].tint === 'none' && th[1].tint === 'block', th);
  await pg.screenshot({ path: S + 's5_sheet_autumn.png' });
  ok('no_page_errors_dial', errs.length === 0, errs);
  await ctx.close();
}

if (!only || only === 'wx') {
  const [ctx, pg, errs] = await fresh();
  await kind(pg, 'creative'); await pg.evaluate(view); await pg.evaluate('()=>{__dbg.tod=.2}');
  const c = await pg.p.createCDPSession();
  const res = {};
  for (const k of [1, 2, 3, 4, 5]) {
    await tapSel(pg, '#skyb'); await pg.wait_game(150); await tapSel(pg, `#skysheet [data-s="wx${k}"]`); await tap(pg, 200, 120); await pg.wait_game(1000);
    // the weather fades in over 2 s of play: wait for it (on a busy box the game runs slower than the clock)
    try { await pg.p.waitForFunction(k => { const w = __dbg.sky.wx; return (k === 1 || k === 4) ? w.amt < .02 : w.amt > .95 }, { timeout: 25000 }, k) } catch (e) {}
    const st = await pg.evaluate('()=>{const w=__dbg.sky.wx;return {k:__dbg.sky.S.wx,amt:+w.amt.toFixed(2),cur:w.cur,rb:w.rb>0,n:w.n}}');
    await pg.screenshot({ path: S + 's6_weather' + k + '.png' });
    // frame time at 4x CPU throttle (the phone check)
    await c.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await pg.evaluate('()=>__dbg.perf.reset()'); await pg.wait_game(1500);
    // the mean without the single slowest frame (one chunk build or collection would otherwise decide the number)
    st.ms = await pg.evaluate('()=>+((__dbg.perf.sum-__dbg.perf.max)/Math.max(1,__dbg.perf.n-1)).toFixed(2)'); st.frames = await pg.evaluate('()=>__dbg.perf.n'); st.max = await pg.evaluate('()=>+__dbg.perf.max.toFixed(1)');
    await c.send('Emulation.setCPUThrottlingRate', { rate: 1 }); res[k] = st }
  ok('each_weather_draws', res[1].amt === 0 && res[2].cur === 1 && res[2].amt > .9 && res[2].n > 20 && res[3].cur === 2 && res[3].n > 20 && res[4].rb && res[5].cur === 3 && res[5].n > 10, res);
  ok('weather_frame_time_4x', res[2].ms < Math.max(res[1].ms * 1.6, res[1].ms + 3) && res[3].ms < Math.max(res[1].ms * 1.6, res[1].ms + 3), res);
  ok('no_page_errors_wx', errs.length === 0, errs);
  await ctx.close();
}

if (!only || only === 'surv') {
  const [ctx, pg, errs] = await fresh(360, 640);
  await kind(pg, 'survival'); await pg.evaluate(view);
  await tapSel(pg, '#skyb'); await pg.wait_game(200);
  const r = await pg.evaluate(box('#dialsv')); const t0 = await pg.evaluate('()=>__dbg.tod');
  const q = dialPt(r, .78); await tap(pg, q[0], q[1]); await pg.wait_game(200);
  const st = await pg.evaluate('()=>({tod:__dbg.tod,lk:document.getElementById("dial").className,locked:__dbg.sky.skyLocked(),toast:document.getElementById("toast").textContent})');
  // the sheet fits at 360 x 640: every tile inside the screen width or in a row that scrolls, nothing cut off at the bottom
  const fit = await pg.evaluate('()=>{const s=document.getElementById("skysheet").getBoundingClientRect();return {top:s.top,bottom:s.bottom,h:innerHeight}}');
  await pg.screenshot({ path: S + 's7_survival_360.png' });
  ok('survival_dial_locked', st.locked && /lk/.test(st.lk) && Math.abs(st.tod - t0) < .01, { t0, st });
  ok('sheet_fits_360', fit.bottom <= fit.h + 1 && fit.top > 60, fit);
  // weather and themes still work in Survival
  await tapSel(pg, '#skysheet [data-s="wx2"]'); await pg.wait_game(1500);
  ok('survival_weather_free', await pg.evaluate('()=>__dbg.sky.S.wx===2&&__dbg.sky.wx.cur===1'), null);
  ok('no_page_errors_surv', errs.length === 0, errs);
  await ctx.close();
}
await b.close(); end();
