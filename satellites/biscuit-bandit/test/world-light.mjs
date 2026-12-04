// The four lights (WORLD lane): the same views in Morning, Midday, Evening and Night, from the player's
// camera at 844 x 390, with the engine's own draw calls and triangles for each. Pictures and numbers only.
//   street: the Street's opening view in each light (the dog put back, the camera held behind it, the
//           postman held ahead), so the four differ only by the light.
//   close:  first the worst on purpose: night, the back lane (the alley), facing away from every lamp;
//           then the dog close (a held portrait) in each light.
//   costs:  at night, real omni lamps instead of the painted pools; the dog's own light off (night, midday).
//   town:   the Town (raised build budget, pictures only), the market and the shops corner in each light.
// The bridge is asked every 200 ms at most. Pictures: $BB_SCRATCH/shots/light-*.png
//   BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node test/world-light.mjs street|town
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const PART = process.argv[2] || 'street';
const LIGHTS = (process.argv[3] || 'morning,midday,evening,night').split(',');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const T0 = Date.now();
const late = (s) => Date.now() - T0 > s * 1000;
const browser = await launch();
const rows = [];
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, '');
  const shot = async (name) => { const f = `${SHOTS}/light-${name}.png`; await page.screenshot({ path: f }); console.log('picture', f); };
  const state = async () => (await q(page, 'state')) || {};
  const perf = async () => { const p = await q(page, 'perf'); return [p.draw_calls, p.primitives]; };
  // two drawn frames after a change: wait for the game clock to move on, twice
  // (counted by the page's own frames, not by asking the game: the headless page here dies when asked often)
  const settle = async (n = 2) => { await page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n + 1); };
  const num = async (name) => { const p = await perf(); rows.push([name, p[0], p[1]]); console.log(`NUMBERS ${name} ${p[0]} ${p[1]}`); return p; };
  const set = async (l) => { const r = await q(page, 'world_set', { key: 'light', value: l }); console.log('light', l, JSON.stringify(r)); await settle(2); };
  console.log('first frame', Math.round(firstFrameMs), 'ms', JSON.stringify(await q(page, 'light')));
  if (PART === 'street' || PART === 'close' || PART === 'costs') {
    for (let i = 0; i < 300 && ((await state()).t || 0) < 1.0; i++) await sleep(200);
    const pose = await q(page, 'pose');
    const at = pose.dog, yaw = pose.yaw;
    // the same view in every light: the dog put back, the camera behind it, the postman held 7 m ahead
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const home = async () => {
      await q(page, 'debug', { dog: at, yaw, cam_off: 0, cam_hold: 0, person: 'postman', at: [at[0] + fx * 7 + fz * 1.2, at[2] + fz * 7 - fx * 1.2], pyaw: yaw + Math.PI, pause: 60 });
      await q(page, 'cam_shot', { yaw_off: 0, boom: 2.4, h: 0.95, look_h: 0.55, fov: 62 });
    };
    for (const l of (PART === 'street' ? LIGHTS : [])) {
      await set(l); await home(); await settle(1);
      await num('street-' + l); await shot('street-' + l);
    }
    await q(page, 'cam_shot', null);
    if (PART === 'close') {
      await q(page, 'cam_shot', null);
      await set('night');
      // the worst on purpose: the alley between house 5 and the shop, facing north, away from every lamp
      await q(page, 'debug', { dog: [3.2, 0.14, -16.5], yaw: 0.0, cam_off: 0, cam_hold: 0 }); await settle(2);
      await num('backlane-night'); await shot('backlane-night');
    }
    if (PART === 'close') {
    for (const l of (PART === 'close' ? LIGHTS : [])) {
      if (late(150)) { console.log('out of time before close', l); break; }
      await set(l);
      await q(page, 'cam_shot', { yaw_off: 2.5, boom: 1.6, h: 0.55, look_h: 0.4, fov: 50 }); await settle(1);
      await num('close-' + l); await shot('close-' + l);
    }
      await q(page, 'cam_shot', null);
    }
    if (PART === 'costs' && !late(130)) {
      await set('night'); await home(); await settle(1);
      await q(page, 'light_opts', { real: true }); await settle(2);
      await num('street-night-real-lamps'); await shot('street-night-real');
      await q(page, 'light_opts', { real: false, dog: false }); await settle(1);
      await num('street-night-no-dog-light');
      await q(page, 'light_opts', { dog: true });
      await set('midday'); await q(page, 'light_opts', { dog: false }); await settle(1);
      await num('street-midday-no-dog-light');
      await q(page, 'light_opts', { dog: true }); await settle(1);
    }
  } else {
    await q(page, 'world_go', 'town');
    for (let i = 0; i < 300 && (await page.evaluate('window.bbPlace')) !== 'town'; i++) await sleep(200);
    console.log('budget', JSON.stringify(await q(page, 'town_budget', 400000)));
    const view = async (v) => {
      await page.evaluate('window.bbView = null');
      await q(page, 'view', v);
      for (let i = 0; i < 150 && (await page.evaluate('window.bbView')) !== v && !late(170); i++) await sleep(200);
      await settle(1);
    };
    for (const l of LIGHTS) {
      if (late(150)) { console.log('out of time before', l); break; }
      await set(l);
      await view('market'); await num('market-' + l); await shot('market-' + l);
      await view('shops'); await num('shops-' + l); await shot('shops-' + l);
    }
  }
  const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 6).join(' || ') : 'no console errors');
  const over = rows.filter(r => r[1] > 150 || r[2] > 60000);
  console.log('TABLE ' + JSON.stringify(rows));
  console.log(over.length ? 'OVER BUDGET ' + JSON.stringify(over) : 'all under 150 draw calls and 60,000 triangles');
} finally { await browser.close(); }
