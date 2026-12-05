// HOME's budget RULE (TOWN lane, step 10 "Home fits"): every named view of HOME measured on the page, with
// everyone in it (the cast's residents on their rounds and eight passers-by), at the parts of the day given;
// FAILS if any measured view passes 60,000 triangles or 150 draw calls. One page load a part (the page here
// dies at 150 to 210 s): the engine's own counters of each drawn frame, read from window.bbSweep.
// One part a run keeps a run under the box's browser rule (timeout 200); run it once for each part:
// BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 BB_SWEEP_VP=422x195 \
//   flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/town-home-budget.mjs evening [views]
// (and again with night). Several parts in one run need a longer timeout.
// (422x195 has the 844x390 frustum and counters, a quarter of the pixels to fill in software.)
// Prints BUDGET <part> <view> calls tris, the worst line, and RESULT {"case":"home_budget",...}.
import { launch, open } from './harness.mjs';
const parts = (process.argv[2] || 'evening,night').split(',');
const views = process.argv[3] || '';
const TRIS = 60000, CALLS = 150;
const [vw, vh] = (process.env.BB_SWEEP_VP || '422x195').split('x').map(Number);
const all = {};
let missing = 0;
for (const part of parts) {
  const T0 = Date.now();
  const browser = await launch();
  let got = {};
  let done = false;
  try {
    const { page } = await open(browser, { width: vw, height: vh, touch: true },
      `test=1&n=5&budget=400000&run=hsweep&hold=2&part=${part}&light=${part}&extras=8&rounds=1${views ? '&views=' + views : ''}`);
    while (Date.now() - T0 < 185000) {
      await new Promise(r => setTimeout(r, 3000));
      const r = await page.evaluate('[window.bbSweep || {}, !!window.bbSweepDone]');
      got = r[0];
      if (r[1]) { done = true; break; }
    }
  } catch (e) { console.log(`${part}: page ended: ` + String(e).slice(0, 120)); }
  finally { await browser.close().catch(() => {}); }
  if (!done) { missing++; console.log(`${part}: not every view was measured (${Object.keys(got).length})`); }
  for (const [k, v] of Object.entries(got)) {
    all[`${part}:${k}`] = v;
    console.log(`BUDGET ${part.padEnd(8)} ${k.padEnd(14)} calls ${String(v[0]).padStart(4)}  tris ${String(v[1]).padStart(6)}`);
  }
}
const rows = Object.entries(all).sort((a, b) => b[1][1] - a[1][1]);
const over = rows.filter(([, v]) => v[1] > TRIS || v[0] > CALLS).map(([k, v]) => [k, v[0], v[1]]);
const worst = rows[0] || ['none', [0, 0]];
const callsWorst = Object.entries(all).sort((a, b) => b[1][0] - a[1][0])[0] || ['none', [0, 0]];
console.log(`worst triangles: ${worst[0]} ${worst[1][0]} / ${worst[1][1]}; worst calls: ${callsWorst[0]} ${callsWorst[1][0]} / ${callsWorst[1][1]}`);
const pass = rows.length > 0 && over.length === 0 && missing === 0;
console.log('RESULT ' + JSON.stringify({ case: 'home_budget', pass, views: rows.length, over, worst: [worst[0], worst[1][0], worst[1][1]], missing }));
process.exit(pass ? 0 : 1);
