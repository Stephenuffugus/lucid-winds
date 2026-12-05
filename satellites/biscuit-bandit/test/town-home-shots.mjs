// HOME's pictures and counters in as few page loads as this box allows (TOWN lane, 5 Dec): opens the page
// ONCE and shoots named HOME views until 185 s are spent (town-look.mjs reopens the page every 90 s, and a
// load costs a minute when the box is busy). Each view: the dog put there, the section settled, two frames,
// a picture, the engine's counters. Results merge into $SHOTS/home-shots.json (the top view's spot labels too).
// BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 flock -w 1500 /tmp/batch-browser.lock timeout 200 node test/town-home-shots.mjs green,bench_back,...
// BB_Q='place=home' to shoot the world page's HOME (the build the owner gets); pictures then end -w.png.
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const views = (process.argv[2] || 'green_street').split(',');
const T0 = Date.now();
const file = `${SHOTS}/home-shots.json`;
fs.mkdirSync(SHOTS, { recursive: true });
const tag = process.env.BB_Q ? '-w' : '';
const frames = (page, n) => page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const browser = await launch();
try {
  const { page, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true }, `test=1&n=5&budget=400000${process.env.BB_Q ? '&' + process.env.BB_Q : ''}`);
  console.log(`page up in ${((Date.now() - T0) / 1000).toFixed(0)} s (first frame ${Math.round(firstFrameMs)} ms)`);
  for (const v of views) {
    if (Date.now() - T0 > 170000) { console.log('out of time before', v); break; }
    const name = 'h:' + v;
    await page.evaluate('window.bbView = ""');
    await q(page, 'view', name);
    try {
      await page.waitForFunction(`window.bbView === ${JSON.stringify(name)}`, { timeout: Math.max(5000, 180000 - (Date.now() - T0)), polling: 300 });
    } catch (e) { console.log('no settle for', v); break; }
    await frames(page, 2);
    const shot = `${SHOTS}/home-${v}${tag}.png`;
    await page.screenshot({ path: shot });
    const t = await q(page, 'town');
    const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
    all[v + tag] = { perf: t.perf, labels: t.labels, shot, at: new Date().toISOString() };
    fs.writeFileSync(file, JSON.stringify(all, null, 1));
    console.log(`${((Date.now() - T0) / 1000).toFixed(0)}s SHOT ${v}${tag} calls ${t.perf[0]} tris ${t.perf[1]}`);
  }
} finally { await browser.close(); }
