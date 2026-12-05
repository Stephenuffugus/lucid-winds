// Step 10's look (WORLD lane, brief 118). Jobs (argv[2], comma separated):
//   probe   step 1: what the Compatibility renderer gives in the web build, BY TEST. In the Street at
//           Evening, each effect alone: does the drawn picture change (read back in the game), the engine's
//           draw calls and triangles, and the frame time here (requestAnimationFrame; relative only: this
//           box draws in software on two shared cores). Prints PROBE lines and writes $BB_SCRATCH/shots/probe.json
//   BB_URL=http://127.0.0.1:8959/ flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/world-look10.mjs probe
import { launch, open, q, SHOTS, rafTimes } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const JOBS = (process.argv[2] || 'probe').split(',');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const T0 = Date.now();
const late = (s) => Date.now() - T0 > s * 1000;
// THE TOURS: each runs inside the game (look_tour), the page asks every 4 s; pictures come back as PNG.
const H12 = ['green_street', 'gate', 'street_mid', 'postman', 'child', 'baker', 'arch_street', 'lane_join', 'green', 'gardener', 'lane', 'along_viaduct'];
const PARTS = ['morning', 'midday', 'evening', 'night'];
const SHEET3 = ['gate', 'street_mid', 'green_street'];      // the three views of Home on the sheet
function readsTour(views) {
  const st = [];
  for (const v of views) { st.push({ view: 'h:' + v, settle: 2 }); for (const p of PARTS) st.push({ part: p, [SHEET3.includes(v) ? 'shot' : 'num']: `h-${v}-${p}` }); }
  return st;
}
const TOURS = {
  // Home: the twelve views at the four parts (the reads table), the three sheet views shot
  // four views a run: the page here lives about 150 s after its first frame, a view and its four parts ~35 s
  // brief 132: three views a run (a view's four parts ~40 s here; four views a run lost the last view twice)
  reads1: { q: '?place=home&title=0&light=evening', steps: readsTour(H12.slice(0, 3)) },
  reads2: { q: '?place=home&title=0&light=evening', steps: readsTour(H12.slice(3, 6)) },
  reads3: { q: '?place=home&title=0&light=evening', steps: readsTour(H12.slice(6, 9)) },
  reads4: { q: '?place=home&title=0&light=evening', steps: readsTour(H12.slice(9)) },
  // brief 132: midday alone, all twelve views, numbers only (W=422, the same frustum: twelve rows fit one page's life);
  // the rules read these rows after reads1..4 (they replace the midday rows of a build before a midday-only change)
  readsM: { q: '?place=home&title=0&light=evening', steps: [].concat(...H12.map(v => [{ view: 'h:' + v, settle: 2 }, { part: 'midday', num: `h-${v}-midday` }])) },
  // the specials: light beside full, the dream, night close and far, the worst angles
  special: { q: '?place=home&title=0&light=evening', steps: [
    { view: 'h:gate', settle: 2 }, { part: 'evening', look: 'light', shot: 'light-gate-evening' }, { look: 'full' },
    { view: 'h:street_mid', settle: 2 }, { part: 'night', look: 'light', shot: 'light-street_mid-night' }, { look: 'full', shot: 'full-street_mid-night' },
    { part: 'dream', shot: 'dream-street_mid' },
    { view: 'h:postman', settle: 2 }, { part: 'night', cam: { yaw_off: 0.5, boom: 2.2, h: 0.9, look_h: 0.35, fov: 55 }, shot: 'night-close-lamp' },
    { cam: { yaw_off: 3.14, boom: 1.0, h: 0.25, look_h: 3.8, fov: 70 }, shot: 'worst-under-lamp-up' },
    { cam: null, view: 'h:arch_street', settle: 2 }, { part: 'night', shot: 'night-far-street' },
    { view: 'h:lane', settle: 2 }, { part: 'night', shot: 'worst-darkest-lane-night' },
    { view: 'h:green_street', settle: 2 }, { part: 'evening', cam: { yaw_off: 3.14, boom: 3.0, h: 1.2, look_h: 0.8, fov: 62 }, shot: 'worst-into-evening-sun' },
    { cam: { yaw_off: 0.9, boom: 0.9, h: 0.35, look_h: 0.05, fov: 45 }, part: 'midday', shot: 'paw-contact' },
    { cam: null, view: 'h:gate', settle: 2 }, { part: 'midday', cam: { yaw_off: 0.0, boom: 2.4, h: 0.9, look_h: 0.6, fov: 60 }, shot: 'doorway-shade' },
  ] },
  // the second look at the night (after 03cb7c0fe and the night's darker ground), the doorway first
  special2: { q: '?place=home&title=0&light=evening', steps: [
    { view: 'h:gate', settle: 2 }, { part: 'midday', cam: { yaw_off: 0.0, boom: 2.4, h: 0.9, look_h: 0.6, fov: 60 }, shot: 'doorway-shade' },
    { cam: null, view: 'h:street_mid', settle: 2 }, { part: 'night', look: 'light', shot: 'light-street_mid-night' }, { look: 'full', shot: 'full-street_mid-night' },
    { part: 'dream', shot: 'dream-street_mid' },
    { view: 'h:postman', settle: 2 }, { part: 'night', cam: { yaw_off: 0.5, boom: 2.2, h: 0.9, look_h: 0.35, fov: 55 }, shot: 'night-close-lamp' },
    { cam: null, view: 'h:arch_street', settle: 2 }, { part: 'night', shot: 'night-far-street' },
    { view: 'h:lane', settle: 2 }, { part: 'night', shot: 'worst-darkest-lane-night' },
  ] },
  // brief 129 (night is night): from her gate, from the green, standing in the middle lamp's pool (HOME's
  // lamp at x 17, z 4.75: she stands 1.5 m from its foot looking east, then west), the worst of the night
  night2: { q: '?place=home&title=0&light=evening', steps: [
    { view: 'h:gate', settle: 2 }, { part: 'night', shot: 'n-gate' },
    { view: 'h:green', settle: 2 }, { part: 'night', shot: 'n-green' },
    { hat: [15.6, 6.2, 1, 0], settle: 3 }, { part: 'night', shot: 'n-pool-east' },
    { hat: [24.5, 7.0, -1, 0], settle: 3 }, { part: 'night', shot: 'n-pool-from-10m', px: [['pool', 17.0, 5.6], ['off5', 12.0, 5.6]] },
    { view: 'h:green_street', settle: 2 }, { part: 'night', shot: 'n-green_street' },
    { view: 'h:lane', settle: 2 }, { part: 'night', shot: 'n-worst-lane' },
    { view: 'h:along_viaduct', settle: 2 }, { part: 'night', shot: 'n-worst-viaduct' },
  ] },
  // brief 129: midday's three views, the evening gate (the red wall), the dream, the worst angle of the night
  special3: { q: '?place=home&title=0&light=evening', steps: [
    { view: 'h:gate', settle: 2 }, { part: 'midday', shot: 'm-gate' }, { part: 'evening', shot: 'e-gate' },
    { view: 'h:street_mid', settle: 2 }, { part: 'midday', shot: 'm-street_mid' }, { part: 'dream', shot: 'dream-street_mid' },
    { part: 'evening' }, { view: 'h:green_street', settle: 2 }, { part: 'midday', shot: 'm-green_street' },
    { view: 'h:baker', settle: 2 }, { part: 'night', cam: { yaw_off: 2.6, boom: 4.5, h: 0.35, look_h: 2.2, fov: 70 }, shot: 'n-worst-shopfront-low' },
  ] },
  // brief 132 item 1: Home's twelve views at evening and at night, numbers only (run at W=422: the same frustum,
  // a quarter of the pixels, so 12 rows fit the page's life); the cast's rounds are in Home by default
  hb1: { q: '?place=home&title=0&light=evening', steps: [].concat(...H12.slice(0, 6).map(v => [{ view: 'h:' + v, settle: 2 }, { part: 'evening', num: `hb-${v}-evening` }, { part: 'night', num: `hb-${v}-night` }])) },
  hb2: { q: '?place=home&title=0&light=evening', steps: [].concat(...H12.slice(6).map(v => [{ view: 'h:' + v, settle: 2 }, { part: 'evening', num: `hb-${v}-evening` }, { part: 'night', num: `hb-${v}-night` }])) },
  // brief 132: what the evening sun's shadow costs where Home is over (green_street) and at the gate
  hbx: { q: '?place=home&title=0&light=evening', steps: [].concat(...['green_street', 'gate'].map(v => [{ view: 'h:' + v, settle: 2 }, { part: 'evening', num: `hbx-${v}-7.5` },
    { reach: 5, num: `hbx-${v}-5` }, { reach: 3.5, num: `hbx-${v}-3.5` }, { reach: 0, num: `hbx-${v}-off` }, { reach: 7.5, part: 'night', num: `hbx-${v}-night` }, { reach: 0, num: `hbx-${v}-night-off` }, { reach: 7.0 }])) },
  // brief 132: on a picture-only build with the TOWN lane's lamps (HomeLamps: porch lights) and kitchen: the pool from
  // her gate, the night street from the green, the evening gate, the night along the green street
  trial1: { q: '?place=home&title=0&light=evening', steps: [
    { view: 'h:gate', settle: 2 }, { part: 'night', shot: 'x-n-gate' }, { part: 'evening', shot: 'x-e-gate' },
    { view: 'h:green', settle: 2 }, { part: 'night', shot: 'x-n-green' },
    { view: 'h:green_street', settle: 2 }, { part: 'night', shot: 'x-n-green_street' }, { part: 'evening', num: 'x-e-green_street' },
  ] },
  // brief 132: what the evening sun's HEIGHT costs (a low sun's casters reach far toward it): green_street, gate, lane
  hbs: { q: '?place=home&title=0&light=evening', steps: [].concat(...['green_street', 'gate', 'lane'].map(v => [{ view: 'h:' + v, settle: 2 }, { part: 'evening', num: `hbs-${v}-now` },
    { sun_x: -11, num: `hbs-${v}-11` }, { sun_x: -15, num: `hbs-${v}-15` }, { sun_x: -19, num: `hbs-${v}-19` }, { sun_x: -24, num: `hbs-${v}-24` }, { part: 'night', num: `hbs-${v}-night` }])) },
  // the budget, full look, evening and night, every place in the drawer (cast present where the place has one)
  budget: { q: '?place=street&title=0&light=evening', steps: [].concat(...['street', 'corner', 'town', 'lineup', 'kitchen', 'garden', 'meet'].map(pl => [
    { place: pl }, { part: 'evening', num: `b-${pl}-evening` }, { part: 'night', num: `b-${pl}-night` }, { look: 'light', num: `b-${pl}-night-light` }, { look: 'full' }])) },
};
const settle = async (n = 2) => { await globalThis.__page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n + 1); };
const browser = await launch();
try {
  const tourName = JOBS[0].startsWith('tour:') ? JOBS[0].slice(5) : '';
  const W = +(process.env.W || 844), H = Math.round(W * 390 / 844);
  if (JOBS[0] === 'play') {
    // brief 132: second one after Play, from a page that starts on the title and gets a REAL touch on Play
    // (no page screenshot in this run: the page died after one in briefs 118 and 129); the game's own pictures
    const { page, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, '?title=1');
    globalThis.__page = page;
    console.log('first frame', Math.round(firstFrameMs), 'ms');
    for (let i = 0; i < 60 && !(await page.evaluate('window.bbTitleOn === true')); i++) await sleep(500);
    await settle(3);
    const b = await page.$eval('#t-play', e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width, r.height]; });
    console.log('PLAY at', JSON.stringify(b.map(Math.round)));
    await page.touchscreen.tap(b[0], b[1]);
    await q(page, 'look_tour', [{ shot: 'after-play' }, { frames: 2 }, { shot: 'after-play-2' }, { frames: 8 }, { shot: 'after-play-3' }]);
    let tr = null;
    for (let i = 0; i < 30 && !late(170); i++) { await sleep(3000); tr = await q(page, 'look_tour', null); if (tr && tr.done) break; }
    const tall = await q(page, 'look_tour', { png: 1 });
    for (const row of (tall && tall.rows) || []) {
      if (row.png !== undefined && tall.png[row.png]) fs.writeFileSync(`${SHOTS}/t-${row.name}.png`, Buffer.from(tall.png[row.png], 'base64'));
      delete row.png; console.log('TOUR', JSON.stringify(row));
    }
    console.log('TITLE after play', JSON.stringify(await q(page, 'title', null)), 'title hidden', await page.$eval('#title', e => e.hidden));
  } else if (JOBS[0] === 'title') {
    // the title: the page's layer over the corner at evening, then Play; every button measured (48 px and more)
    const { page, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, '?title=1');
    globalThis.__page = page;
    console.log('first frame', Math.round(firstFrameMs), 'ms');
    for (let i = 0; i < 60 && !(await page.evaluate('window.bbTitleOn === true')); i++) await sleep(500);
    await settle(3);
    await page.screenshot({ path: `${SHOTS}/t-title.png` });
    const sizes = await page.$$eval('#title button', bs => bs.map(b => { const r = b.getBoundingClientRect(); return [b.id, b.hidden || r.width === 0 ? 'hidden' : Math.round(r.width) + 'x' + Math.round(r.height)]; }));
    console.log('TITLE buttons', JSON.stringify(sizes), 'look', JSON.stringify(await q(page, 'title', null)));
    await page.click('#t-play');
    // second one after Play: the game's own picture (a page screenshot after Play killed the page in brief 118)
    await q(page, 'look_tour', [{ shot: 'after-play' }, { frames: 2 }, { shot: 'after-play-2' }]);
    let tr = null;
    for (let i = 0; i < 20 && !late(170); i++) { await sleep(3000); tr = await q(page, 'look_tour', null); if (tr && tr.done) break; }
    const tall = await q(page, 'look_tour', { png: 1 });
    for (const row of (tall && tall.rows) || []) {
      if (row.png !== undefined && tall.png[row.png]) fs.writeFileSync(`${SHOTS}/t-${row.name}.png`, Buffer.from(tall.png[row.png], 'base64'));
      delete row.png; console.log('TOUR', JSON.stringify(row));
    }
    console.log('TITLE after play', JSON.stringify(await q(page, 'title', null)), 'title hidden', await page.$eval('#title', e => e.hidden));
  } else if (tourName) {
    const tour = TOURS[tourName];
    const { page, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, tour.q + (process.env.EXTRA || ''));
    console.log('first frame', Math.round(firstFrameMs), 'ms', tourName, tour.steps.length, 'steps');
    await q(page, 'look_tour', tour.steps);
    let r = null;
    for (let i = 0; i < 90 && !late(178); i++) { await sleep(4000); r = await q(page, 'look_tour', null); if (r && r.done) break; }
    const all = await q(page, 'look_tour', { png: 1 });
    for (const row of all.rows || []) {
      if (row.png !== undefined && all.png[row.png]) { fs.writeFileSync(`${SHOTS}/t-${row.name}.png`, Buffer.from(all.png[row.png], 'base64')); row.file = `t-${row.name}.png`; }
      console.log('TOUR', JSON.stringify(row));
    }
    console.log('done', all.done, (all.rows || []).length, 'rows of', tour.steps.filter(s => s.shot || s.num).length);
    fs.writeFileSync(`${SHOTS}/tour-${tourName}.json`, JSON.stringify(all.rows || [], null, 1));
    if (tourName === 'special' && !late(185)) {
      // the title: the page's own layer over the corner at evening (a page screenshot, the HTML is not in the game's picture)
    }
    process.exitCode = 0;
  } else {
  const { page, firstFrameMs } = await open(browser, { width: W, height: H, touch: true }, '?test=1&light=evening&look=' + (process.env.LOOK || 'light'));
  const settle = async (n = 2) => { await page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n + 1); };
  // the time of the next n frames, in the page (the game draws inside requestAnimationFrame)
  const frameMs = async (n = 2) => page.evaluate((n) => new Promise(r => { const ts = []; const f = (t) => { ts.push(t); if (ts.length > n) r((ts[n] - ts[0]) / n); else requestAnimationFrame(f); }; requestAnimationFrame(f); }), n);
  const state = async () => (await q(page, 'state')) || {};
  await settle(2);
  console.log('first frame', Math.round(firstFrameMs), 'ms');
  for (const job of JOBS) {
    if (job === 'probe') {
      const out = [];
      // hold the world still: the dog put back, the people paused, the player's camera held where the chase
      // camera stands (three-quarter behind her right shoulder), so a change in the picture is the effect's
      const pose = await q(page, 'pose');
      if (pose && pose.dog) await q(page, 'debug', { dog: pose.dog, yaw: pose.yaw, cam_off: 0, cam_hold: 0, pause: 240 });
      await q(page, 'cam_shot', { yaw_off: 0.44, boom: 3.0, h: 1.5, look_h: 0.45, fov: 62 });
      await settle(2);
      const one = async (fx, how) => {
        if (late(178)) { console.log('out of time before', fx); return; }
        const r = await q(page, 'look_probe', fx);
        const ms = await frameMs(2);      // the first frame draws the change, the second is timed with it
        const s = await q(page, 'look_snap', how === 'store' ? { store: true } : {});
        const p = await q(page, 'perf');
        const row = { fx, draws: p.draw_calls, tris: p.primitives, ms: Math.round(ms), ...s, said: r.said || r.error || '' };
        out.push(row);
        console.log('PROBE', JSON.stringify(row));
        if (['glow', 'screen', 'shadow_soft', 'ssao'].includes(fx)) await page.screenshot({ path: `${SHOTS}/probe-${fx}.png` });
      };
      // the whole list runs inside the game (look_probe_all); the page asks every 3 s whether it is done
      const list = (process.env.FX || 'base,glow,ssao,lut,adjust,screen,vignette,fog_off,omni2,shadow_off,shadow_hard,shadow_soft,base').split(',');
      await q(page, 'look_probe_all', list);
      let r = null;
      for (let i = 0; i < 80 && !late(185); i++) { await sleep(3000); r = await q(page, 'look_probe_all', null); if (r && r.done) break; }
      for (const row of (r && r.rows) || []) { out.push(row); console.log('PROBE', JSON.stringify(row)); }
      console.log('done', r && r.done, (r && r.rows || []).length, 'of', list.length);
      fs.writeFileSync(`${SHOTS}/probe.json`, JSON.stringify(out, null, 1));
    }
  }
  }
} finally {
  await browser.close();
  console.log('run', Math.round((Date.now() - T0) / 1000), 's');
}
