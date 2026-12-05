// HOME's budget, split by owner, on the page (measuring only): at each named view, the engine's counters
// with everything, then with one group hidden at a time (the difference is that group's cost, both passes).
// BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/town-home-split.mjs green_street,gate
// The page must be the HOME build (BB_SCENE=res://town/home/home.tscn).
import { launch, open, q } from './harness.mjs';
const views = (process.argv[2] || 'green_street').split(',');
const groups = ['corner', 'home', 'dog', 'people', 'reacts', 'base', 'south', 'sky', 'extras'];
const extra = process.argv[3] || '';   // page options, e.g. part=evening&light=evening&extras=8
const [vw, vh] = (process.env.BB_SWEEP_VP || '844x390').split('x').map(Number);
const frames = (page, n) => page.evaluate((n) => new Promise(r => { let k = 0; const f = () => (++k > n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const T0 = Date.now();
const browser = await launch();
try {
  const { page } = await open(browser, { width: vw, height: vh, touch: true }, 'test=1&n=5&budget=400000' + (extra ? '&' + extra : ''));
  for (const v of views) {
    if (Date.now() - T0 > 160000) { console.log('out of time before', v); break; }
    const name = 'h:' + v;
    await page.evaluate('window.bbView = ""');
    await q(page, 'view', name);
    await page.waitForFunction(`window.bbView === ${JSON.stringify(name)}`, { timeout: 60000, polling: 500 });
    await frames(page, 3);
    const all = (await q(page, 'town')).perf;
    const row = { view: v, all: [all[0], all[1], all[2]] };
    for (const g of groups) {
      await q(page, 'hide_group', g);
      await frames(page, 2);
      const p = (await q(page, 'town')).perf;
      row[g] = [all[0] - p[0], all[1] - p[1]];
    }
    await q(page, 'hide_group', '');
    console.log('SPLIT ' + JSON.stringify(row));
  }
} finally { await browser.close(); }
