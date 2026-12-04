// Pictures of the town (TOWN lane). Usage (server on 8960 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 flock /tmp/batch-browser.lock timeout 230 node test/town-look.mjs first,map,homes,shops [n=5] [844x390]
// "first" is a fresh page shot after 60 game frames (one second at 60 a second) with the
// normal per-frame budget. Every other view moves the dog there, lets the town finish
// building (a big budget so the box's slow frames do not matter), waits 3 frames, shoots,
// and reads the engine's counters once.
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const want = (process.argv[2] || 'first,map,homes,shops,market,harbour,edge,join').split(',');
const n = process.argv[3] || '5';
const [w, h] = (process.argv[4] || '844x390').split('x').map(Number);
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/town-perf-${n}${process.env.BB_TOWN_Q ? '-' + process.env.BB_TOWN_Q.replace(/[^a-z0-9]+/gi, '_') : ''}.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const browser = await launch();
const tEnd = Date.now() + 200000;
try {
  let page = null, born = 0;
  for (const name of want) {
    if (Date.now() > tEnd - 25000) { console.log('out of time before', name); break; }
    if (name === 'first') {
      const o = await open(browser, { width: w, height: h, touch: true }, `test=1&n=${n}`);
      await rafFrames(o.page, 60);
      await o.page.screenshot({ path: `${SHOTS}/town-${n}-first.png` });
      const t = await q(o.page, 'town');
      out.first = { perf: t.perf, counts: t.counts, first_frame_ms: Math.round(o.firstFrameMs) };
      console.log('first', JSON.stringify(out.first));
      await o.page.close();
      continue;
    }
    if (!page || Date.now() - born > 90000) {
      if (page) await page.close();
      const o = await open(browser, { width: w, height: h, touch: true }, `test=1&n=${n}&budget=400000${process.env.BB_TOWN_Q ? '&' + process.env.BB_TOWN_Q : ''}`);
      page = o.page; born = Date.now();
    }
    await page.evaluate('window.bbView = ""');
    await q(page, 'view', name);
    await page.waitForFunction(`window.bbView === ${JSON.stringify(name)}`, { timeout: 90000, polling: 500 });
    const file = `${SHOTS}/town-${n}-${name}${process.env.BB_TOWN_Q ? '-' + process.env.BB_TOWN_Q.replace(/[^a-z0-9]+/gi, '_') : ''}.png`;
    await page.screenshot({ path: file });
    const t = await q(page, 'town');
    out[name] = { perf: t.perf, counts: t.counts, dog: t.dog, block: t.block, labels: t.labels };
    console.log(name, file, JSON.stringify(out[name]));
  }
  if (page) await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
