// HOME's budget SWEEP (TOWN lane, 5 Dec, step 10): ONE page load visits every named view (or the list given)
// with the player's camera and logs the engine's own counters of each drawn frame (draw calls, triangles,
// objects). The page here dies at 150 to 210 s: results are read from window.bbSweep every 3 s and merged into
// $SHOTS/home-sweep<tag>.json as they come. Server on 8960 started OUTSIDE the lock.
// BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/town-home-sweep.mjs [views|all] [extra query]
import { launch, open, SHOTS } from './harness.mjs';
import fs from 'fs';
const views = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : '';
const extra = process.argv[3] || '';
const tag = extra ? '-' + extra.replace(/[^a-z0-9]+/gi, '_') : '';
const file = `${SHOTS}/home-sweep${tag}.json`;
fs.mkdirSync(SHOTS, { recursive: true });
const T0 = Date.now();
const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
const browser = await launch();
let got = {};
try {
  // BB_SWEEP_VP=422x195: the same aspect (so the same frustum and the same counters), a quarter of the pixels to
  // fill in software: about twice the views a page load (step 10, "Home fits")
  const [vw, vh] = (process.env.BB_SWEEP_VP || '844x390').split('x').map(Number);
  const { page, firstFrameMs } = await open(browser, { width: vw, height: vh, touch: true },
    `test=1&n=5&budget=400000&run=hsweep${views ? '&views=' + views : ''}${extra ? '&' + extra : ''}`);
  console.log(`page up in ${((Date.now() - T0) / 1000).toFixed(0)} s (first frame ${Math.round(firstFrameMs)} ms)`);
  while (Date.now() - T0 < 185000) {
    await new Promise(r => setTimeout(r, 3000));
    const r = await page.evaluate('[window.bbSweep || {}, !!window.bbSweepDone]');
    got = r[0];
    Object.assign(all, got);
    fs.writeFileSync(file, JSON.stringify(all, null, 0));
    if (r[1]) break;
  }
} catch (e) { console.log('page ended: ' + String(e).slice(0, 120)); }
finally { await browser.close().catch(() => {}); }
const rows = Object.entries(all).sort((a, b) => b[1][1] - a[1][1]);
console.log(`${Object.keys(got).length} views this run, ${rows.length} in ${file}`);
for (const [k, v] of rows.slice(0, 40)) console.log(`${k.padEnd(16)} calls ${String(v[0]).padStart(4)}  tris ${String(v[1]).padStart(6)}  objects ${v[2]}`);
const over = rows.filter(([, v]) => v[0] > 150 || v[1] > 60000);
console.log(`over 150 calls or 60,000 triangles: ${over.length}${over.length ? ' (' + over.map(o => o[0]).join(', ') + ')' : ''}`);
