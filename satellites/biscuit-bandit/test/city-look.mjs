// Pictures and the engine's own counters of the city (CITY lane). Server on 8964 outside the lock:
//   BB_SCRATCH=/tmp/biscuit-scratch-city BB_PORT=8964 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/city-look.mjs first,cross,up [844x390]
// "first" is a fresh page shot after 60 game frames (second one), as a player sees it. Every other view
// puts the dog there (the chunk it needs built at once), waits a few frames, shoots, reads the counters.
// Each view's numbers are added to $SHOTS/city-perf.json.
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const want = (process.argv[2] || 'first').split(',');
const [w, h] = (process.argv[3] || '844x390').split('x').map(Number);
const extra = process.env.CITY_Q || '';
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/city-perf.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const browser = await launch();
const tEnd = Date.now() + 190000;
try {
  let page = null, born = 0;
  for (const name of want) {
    if (Date.now() > tEnd - 30000) { console.log('out of time before', name); break; }
    if (name === 'first' || name === 'firstquay') {
      const o = await open(browser, { width: w, height: h, touch: true }, `test=1&open=${name === 'first' ? 'street' : 'quay'}${extra}`);
      await rafFrames(o.page, 6);
      await o.page.screenshot({ path: `${SHOTS}/city-${name}.png` });
      const t = await q(o.page, 'city');
      out[name] = { perf: t.perf, place: t.place, first_frame_ms: Math.round(o.firstFrameMs) };
      console.log(name, JSON.stringify(out[name]), JSON.stringify(t.far), JSON.stringify(t.windows));
      fs.writeFileSync(pf, JSON.stringify(out, null, 1));
      await o.page.close();
      continue;
    }
    if (!page || Date.now() - born > 100000) {
      if (page) await page.close();
      const o = await open(browser, { width: w, height: h, touch: true }, `test=1&open=street${extra}`);
      page = o.page; born = Date.now();
    }
    await page.evaluate('window.bbView = ""');
    await q(page, 'view', name);
    await page.waitForFunction(`window.bbView === ${JSON.stringify(name)}`, { timeout: 60000, polling: 400 });
    await rafFrames(page, 1);
    const file = `${SHOTS}/city-${name}.png`;
    await page.screenshot({ path: file });
    const t = await q(page, 'city');
    out[name] = { perf: t.perf, place: t.place, dog: t.dog };
    console.log(name, JSON.stringify(out[name]));
    fs.writeFileSync(pf, JSON.stringify(out, null, 1));
  }
  if (page) await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
