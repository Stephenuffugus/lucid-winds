// HOME's pictures in ONE page load (TOWN lane, 5 Dec, step 10): the sweep (?run=hsweep&shoot=1) puts the dog and the
// player's camera at each named view, holds two frames and says window.bbSweepReady = name; this takes the picture
// (844 x 390) and answers window.bbSweepGo = name. "name~" is the same view one game second later (the idle life
// moving). Counters of every view land in $SHOTS/home-shoot<tag>.json; pictures $SHOTS/hs-<tag>-<name>.png.
// BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/town-home-shoot.mjs a,b,c~ [extra query]
import { launch, open, SHOTS } from './harness.mjs';
import fs from 'fs';
const views = process.argv[2];
const extra = process.argv[3] || '';
const tag = extra ? extra.replace(/[^a-z0-9]+/gi, '_') : 'midday';
const file = `${SHOTS}/home-shoot-${tag}.json`;
fs.mkdirSync(SHOTS, { recursive: true });
const T0 = Date.now();
const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
const browser = await launch();
try {
  const { page, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true },
    `test=1&n=5&budget=400000&run=hsweep&shoot=1&hold=2&views=${views}${extra ? '&' + extra : ''}`);
  console.log(`page up in ${((Date.now() - T0) / 1000).toFixed(0)} s (first frame ${Math.round(firstFrameMs)} ms)`);
  let last = '';
  while (Date.now() - T0 < 188000) {
    let ready = '';
    try {
      await page.waitForFunction((l) => window.bbSweepReady && window.bbSweepReady !== l, { timeout: Math.max(2000, 188000 - (Date.now() - T0)), polling: 400 }, last);
      ready = await page.evaluate('window.bbSweepReady');
    } catch (e) { console.log('no more views in time'); break; }
    const shot = `${SHOTS}/hs-${tag}-${ready.replace('~', '_b')}.png`;
    await page.screenshot({ path: shot });
    await page.evaluate((n) => { window.bbSweepGo = n; }, ready);
    last = ready;
    await new Promise(r => setTimeout(r, 600));
    const sw = await page.evaluate('window.bbSweep || {}');
    all[ready] = { perf: sw[ready] || null, shot };
    fs.writeFileSync(file, JSON.stringify(all, null, 1));
    console.log(`${((Date.now() - T0) / 1000).toFixed(0)}s SHOT ${ready} ${JSON.stringify(sw[ready] || '')}`);
    if (await page.evaluate('!!window.bbSweepDone')) break;
  }
} catch (e) { console.log('page ended: ' + String(e).slice(0, 140)); }
finally { await browser.close().catch(() => {}); }
