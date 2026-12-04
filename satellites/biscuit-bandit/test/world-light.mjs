// The four lights (WORLD lane): the same views in Morning, Midday, Evening and Night, from the player's
// camera at 844 x 390, with the engine's own draw calls and triangles for each. Pictures and numbers only.
// Jobs (argv[2], comma separated, done in order):
//   street:<light>  the Street's opening view (the dog put back, the camera held behind it, the postman
//                   held ahead), so the four differ only by the light
//   close:<light>   the dog close (a held portrait)
//   backlane        the worst on purpose: night, the back lane (the alley), facing away from every lamp
//   costs           at night: the painted pools, then real omni lamps, then the dog's own light off (and at midday)
//   market:<light>, shops:<light>   the Town's corners (raised build budget, pictures only)
//   shopsall        the shops corner (the busiest) settled once, measured in all four lights
// The bridge is asked every 200 ms at most. Pictures: $BB_SCRATCH/shots/light-*.png
//   BB_URL=http://127.0.0.1:8959/ flock -w 600 /tmp/batch-browser.lock timeout 200 node test/world-light.mjs street:evening,street:night
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const PART = process.argv[2] || 'street';
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const T0 = Date.now();
const late = (s) => Date.now() - T0 > s * 1000;
const browser = await launch();
const rows = [];
try {
  // ?test=1: the street's "debug" (put the dog and the postman in place) answers only on test pages.
  // A town run opens IN the town in its first job's light: entering the town and settling a corner take
  // most of the page's two minutes here.
  const first = PART.split(',')[0].split(':');
  const inTown = /^(market|shops|shopsall)$/.test(first[0]);
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true },
    '?test=1' + (inTown ? '&place=town&light=' + (first[1] || 'night') : ''));
  const shot = async (name) => { const f = `${SHOTS}/light-${name}.png`; await page.screenshot({ path: f }); console.log('picture', f); };
  const state = async () => (await q(page, 'state')) || {};
  const perf = async () => { const p = await q(page, 'perf'); return [p.draw_calls, p.primitives]; };
  // two drawn frames after a change: wait for the game clock to move on, twice
  // (counted by the page's own frames, not by asking the game: the headless page here dies when asked often)
  const settle = async (n = 2) => { await page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n + 1); };
  const num = async (name) => { const p = await perf(); rows.push([name, p[0], p[1]]); console.log(`NUMBERS ${name} ${p[0]} ${p[1]}`); return p; };
  const set = async (l) => { const r = await q(page, 'world_set', { key: 'light', value: l }); console.log('light', l, JSON.stringify(r)); await settle(2); };
  console.log('first frame', Math.round(firstFrameMs), 'ms', JSON.stringify(await q(page, 'light')));
  // PART is a list of jobs, done in order: street:<light>  close:<light>  backlane  costs  market:<light>  shops:<light>
  // (two or three a run: the headless page here lives about two minutes and draws a light in about 50 s)
  const jobs = PART.split(',');
  const town = jobs.some(j => /^(market|shops)/.test(j));   // shopsall too
  let at = null, yaw = 0, fx = 0, fz = 0;
  if (!town) {
    for (let i = 0; i < 300 && ((await state()).t || 0) < 1.0; i++) await sleep(200);
    const pose = await q(page, 'pose');
    at = pose.dog; yaw = pose.yaw; fx = -Math.sin(yaw); fz = -Math.cos(yaw);
  } else {
    for (let i = 0; i < 300 && (await page.evaluate('window.bbPlace')) !== 'town'; i++) await sleep(200);
    console.log('budget', JSON.stringify(await q(page, 'town_budget', 400000)));
  }
  // the same view in every light: the dog put back, the player's camera behind it, the postman held 7 m ahead
  // (he walked past and the dog turned to him, so the four first pictures were four different views)
  const home = async () => {
    await q(page, 'debug', { dog: at, yaw, cam_off: 0, cam_hold: 0, person: 'postman', at: [at[0] + fx * 7 + fz * 1.2, at[2] + fz * 7 - fx * 1.2], pyaw: yaw + Math.PI, pause: 60 });
    await q(page, 'cam_shot', null);   // the player's own follow camera, put behind the dog by "debug"
  };
  const view = async (v) => {
    await page.evaluate('window.bbView = null');
    await q(page, 'view', v);
    for (let i = 0; i < 150 && (await page.evaluate('window.bbView')) !== v && !late(170); i++) await sleep(200);
    await settle(1);
  };
  for (const job of jobs) {
    if (late(140)) { console.log('out of time before', job); break; }
    const [kind, l] = job.split(':');
    if (kind === 'street') { await set(l); await home(); await settle(1); await num('street-' + l); await shot('street-' + l); }
    else if (kind === 'close') {
      await set(l); await home();
      await q(page, 'cam_shot', { yaw_off: 2.5, boom: 1.6, h: 0.55, look_h: 0.4, fov: 50 }); await settle(1);
      await num('close-' + l); await shot('close-' + l);
    } else if (kind === 'backlane') {
      // the worst on purpose: night, the alley between house 5 and the shop, facing north, away from every lamp
      await q(page, 'cam_shot', null); await set('night');
      await q(page, 'debug', { dog: [3.2, 0.14, -16.5], yaw: 0.0, cam_off: 0, cam_hold: 0 }); await settle(2);
      await num('backlane-night'); await shot('backlane-night');
    } else if (kind === 'costs') {
      await set('night'); await home(); await settle(1); await num('street-night-pools');
      await q(page, 'light_opts', { real: true }); await settle(2);
      await num('street-night-real-lamps'); await shot('street-night-real');
      await q(page, 'light_opts', { real: false, dog: false }); await settle(1);
      await num('street-night-no-dog-light');
      await q(page, 'light_opts', { dog: true });
      await set('midday'); await q(page, 'light_opts', { dog: false }); await settle(1);
      await num('street-midday-no-dog-light');
      await q(page, 'light_opts', { dog: true });
    } else if (kind === 'reallamps') {
      // do real omni lamps draw at all here? ten times the energy, twice the range, a picture each
      await set('night'); await home(); await settle(1);
      await q(page, 'light_opts', { real: true, energy: 22, range: 15 }); await settle(2);
      await num('street-night-real-x10'); await shot('street-night-real-x10');
      await q(page, 'light_opts', { real: false }); await settle(1);
      await num('street-night-pools-now'); await shot('street-night-pools-now');
    } else if (kind === 'shopsall') {
      // the busiest corner settled once, then measured in every light (only the first light is shot)
      await view('shops');
      for (const x of ['night', 'evening', 'morning', 'midday']) {
        await set(x); await num('shops-' + x);
        if (x === 'night') await shot('shops-night');
      }
    } else if (kind === 'market' || kind === 'shops') {
      await set(l); await view(kind); await num(kind + '-' + l); await shot(kind + '-' + l);
    }
  }
  const errs = logs.filter(l => /^pageerror|SCRIPT ERROR|USER ERROR|\bERROR:/.test(l));
  console.log(errs.length ? 'ERRORS ' + errs.slice(0, 6).join(' || ') : 'no console errors');
  const over = rows.filter(r => r[1] > 150 || r[2] > 60000);
  console.log('TABLE ' + JSON.stringify(rows));
  console.log(over.length ? 'OVER BUDGET ' + JSON.stringify(over) : 'all under 150 draw calls and 60,000 triangles');
} finally { await browser.close(); }
