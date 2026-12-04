// Pictures of the town with its mischief (TOWN lane, afternoon). One browser, a few
// views; for each: move the dog (view command), wait until the town is built and its
// people are out, optionally make the reactions within R metres react ("poke"), wait
// some drawn frames, take the PICTURE FIRST, then read the engine's counters once.
// Usage (server on 8960 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 flock -w 600 /tmp/batch-browser.lock timeout 200 \
//     node test/town-alive.mjs 'name=view[@pokeR[+frames]]' ... [844x390]
// e.g. market=market@14+8  harbour=look:10:140:150:210  first=first
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const args = process.argv.slice(2);
const size = args.find(a => /^\d+x\d+$/.test(a)) || '844x390';
const [w, h] = size.split('x').map(Number);
const views = args.filter(a => a.includes('='));
fs.mkdirSync(SHOTS, { recursive: true });
const pf = `${SHOTS}/town-alive.json`;
const out = fs.existsSync(pf) ? JSON.parse(fs.readFileSync(pf)) : {};
const browser = await launch();
const tEnd = Date.now() + 170000;
try {
  let page = null, born = 0;
  for (const v of views) {
    const [name, rest] = v.split('=');
    if (Date.now() > tEnd - 30000) { console.log('out of time before', name); break; }
    const file = `${SHOTS}/alive-${name}.png`;
    if (rest === 'first') {
      const o = await open(browser, { width: w, height: h, touch: true }, `test=1&n=5`);
      await rafFrames(o.page, 60);
      await o.page.screenshot({ path: file });
      const t = await q(o.page, 'town');
      const m = await q(o.page, 'mischief');
      out[name] = { perf: t.perf, counts: t.counts, people: m.people, reactors: m.reactors, first_frame_ms: Math.round(o.firstFrameMs) };
      console.log(name, file, JSON.stringify(out[name]));
      await o.page.close();
      continue;
    }
    const [spec, pk] = rest.split('@');
    if (!page || Date.now() - born > 80000) {
      if (page) await page.close();
      const o = await open(browser, { width: w, height: h, touch: true }, `test=1&n=5&budget=400000`);
      page = o.page; born = Date.now();
    }
    await page.evaluate('window.bbView = ""');
    await q(page, 'view', spec);
    // a view may hand over to another (runk: and look: become at:), so wait for any finished view
    await page.waitForFunction(`typeof window.bbView === 'string' && window.bbView.length > 0`, { timeout: 80000, polling: 500 });
    await rafFrames(page, 3);
    if (pk) {
      const [r, fr] = pk.split('+');
      await q(page, 'poke', r);
      await rafFrames(page, +(fr || 6));
    }
    await page.screenshot({ path: file });
    const t = await q(page, 'town');
    const m = await q(page, 'mischief');
    out[name] = { view: rest, perf: t.perf, counts: t.counts, dog: t.dog, people: m.people, reactors: m.reactors, heat: m.heat.tier, stamps: m.stamps };
    console.log(name, file, JSON.stringify(out[name]));
  }
  if (page) await page.close();
} finally { await browser.close(); }
fs.writeFileSync(pf, JSON.stringify(out, null, 1));
