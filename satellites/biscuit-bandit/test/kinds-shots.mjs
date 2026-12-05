// The KINDS lane's browser pictures (the "Dogs" green or the chooser), one run each, under two minutes.
// Serve the build first (OUTSIDE the lock): BB_SCRATCH=/tmp/biscuit-scratch-kinds BB_PORT=8965 tools/serve.sh start
// Usage: BB_PORT=8965 BB_SCRATCH=/tmp/biscuit-scratch-kinds flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/kinds-shots.mjs green|choose [w x h]
import { launch, open, q, frames } from './harness.mjs';
import fs from 'fs';
const what = process.argv[2] || 'green';
const [W, H] = (process.argv[3] || '844x390').split('x').map(Number);
const OUT = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-kinds') + '/shots';
fs.mkdirSync(OUT, { recursive: true });
const t0 = Date.now();
const browser = await launch();
const log = {};
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: W, height: H, touch: true });
  log.first_frame_ms = Math.round(firstFrameMs);
  const shot = async (name) => { await page.screenshot({ path: `${OUT}/${what}-${name}.png` }); console.log('shot', name, ((Date.now() - t0) / 1000).toFixed(0) + ' s'); };
  if (what === 'green') {
    await frames(page, 3);
    await shot('first');
    log.perf_first = await q(page, 'perf');
    log.state_first = (await q(page, 'state')).town.length;
    // the busiest view: looking along the ring with several patches ahead
    for (const a of [20, 200]) {
      await q(page, 'dogs_at', { a, off: 0 });
      await frames(page, 4);
      log['perf_' + a] = await q(page, 'perf');
      await shot('view' + a);
    }
    // three greetings: a bold one (a play bow), a tiny one (yaps, hides), a shy one; then an old one
    const st = await q(page, 'state');
    const kinds = st.town.map(t => t.kind);
    for (const k of ['spotted', 'tiny_fluffy', 'great_shaggy']) {
      const i = kinds.indexOf(k);
      const n = kinds.length;
      const deg = (360 * (i + 0.5) / n) - 8;
      await q(page, 'dogs_at', { a: deg, off: (i % 2 === 0 ? 1 : -1) * 0.9 });
      await frames(page, 30);
      const h = await q(page, 'dogs_hello');
      log['hello_' + k] = h;
      await frames(page, 160);
      await shot('hello-' + k);
      if (Date.now() - t0 > 150000) break;
    }
    log.state_end = await q(page, 'state');
  } else {
    await frames(page, 6);
    await shot('first');
    log.perf = await q(page, 'perf');
    log.state = await q(page, 'state');
  }
  log.errors = logs.filter(l => /error/i.test(l)).slice(0, 10);
} catch (e) {
  log.fail = String(e).slice(0, 500);
} finally {
  await browser.close();
}
fs.writeFileSync(`${OUT}/${what}-log.json`, JSON.stringify(log, null, 1));
console.log(JSON.stringify(log).slice(0, 1500));
