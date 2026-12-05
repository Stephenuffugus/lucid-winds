// The CAST lane's pictures from the web build of the show scene (game/cast/cast_show.tscn):
// each shot set through the bridge, a few frames drawn, the PICTURE FIRST, then the counters.
// Build: BB_SCRATCH=/tmp/biscuit-scratch-cast BB_SCENE=res://cast/cast_show.tscn tools/build-web.sh
// Serve (outside the lock): BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 tools/serve.sh start
// Run: BB_SCRATCH=/tmp/biscuit-scratch-cast BB_PORT=8962 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/cast-shots.mjs [shot,shot]
import { rafFrames } from './street-frames.mjs';
import { launch, open, q, SHOTS } from './harness.mjs';
import fs from 'fs';
const want = (process.argv[2] || 'lineup,six,two_a,two_b,two_c,kind_cross,cat_gestures,lady_gestures,crowd,worst,worst_cat').split(',');
fs.mkdirSync(SHOTS, { recursive: true });
const out = {};
const browser = await launch();
const tEnd = Date.now() + 170000;
try {
  const o = await open(browser, { width: 844, height: 390, touch: true });
  const page = o.page;
  out.first_frame_ms = Math.round(o.firstFrameMs);
  for (const name of want) {
    if (Date.now() > tEnd - 15000) { console.log('out of time before', name); break; }
    const r = await q(page, 'cast_shot', name);
    await rafFrames(page, name === 'crowd' ? 8 : 5);
    const file = `${SHOTS}/cast-${name}.png`;
    await page.screenshot({ path: file });
    const perf = await q(page, 'perf');
    const inf = await q(page, 'cast_info');
    out[name] = { ok: r && r.ok, draw_calls: perf.draw_calls, triangles: perf.primitives, objects: perf.objects, figures: inf.figures.length };
    console.log(name, file, JSON.stringify(out[name]));
  }
  const errs = o.logs.filter(l => /SCRIPT ERROR|pageerror|ERROR:/.test(l));
  out.console_errors = errs.length;
  console.log('console errors', errs.length, errs.slice(0, 5).join(' | ').slice(0, 600));
  await page.close();
} finally { await browser.close(); }
fs.writeFileSync(`${SHOTS}/cast-shots.json`, JSON.stringify(out, null, 1));
