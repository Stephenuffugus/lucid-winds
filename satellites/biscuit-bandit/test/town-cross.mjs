// THE TIMER on the page (TOWN lane, evening): the dog is steered through the funnels by the game
// itself (run=cross, game/town/town_cross.gd); this page keeps its own meter, exactly the one the
// owner's "worst N ms" pill uses (the time between two drawn frames), tagged by leg and by
// in-funnel or not. Results merge into $SHOTS/town-cross-web.json.
// Usage (server on 8960 outside the lock):
//   BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 flock -w 600 /tmp/batch-browser.lock timeout 200 node test/town-cross.mjs arch_trot,arch_sprint 2
//   node test/town-cross.mjs sum
import { launch, open, SHOTS } from './harness.mjs';
import fs from 'fs';
const file = `${SHOTS}/town-cross-web.json`;
fs.mkdirSync(SHOTS, { recursive: true });
const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { runs: [] };
const pc = (a, q) => { if (!a.length) return 0; const b = [...a].sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(b.length * q))]; };
if (process.argv[2] === 'sum') {
  for (const r of all.runs) for (const [leg, v] of Object.entries(r.page)) console.log(leg.padEnd(22), JSON.stringify(v));
  process.exit(0);
}
const legs = process.argv[2] || 'arch_sprint';
const trips = process.argv[3] || '2';
const [w, h] = (process.argv[4] || '844x390').split('x').map(Number);
const browser = await launch();
try {
  const { page, logs } = await open(browser, { width: w, height: h, touch: true }, `test=1&run=cross&legs=${legs}&trips=${trips}`);
  await page.evaluate(() => {
    window.bbMeter = []; let last = 0;
    function tick(now) { if (last) window.bbMeter.push([window.bbCrossTag || 'start', Math.round((now - last) * 10) / 10]); last = now; if (window.bbCrossTag !== 'done') requestAnimationFrame(tick); }
    requestAnimationFrame(tick);
  });
  let partial = null;
  try {
    await page.waitForFunction('window.bbCross', { timeout: +(process.env.BB_CROSS_WAIT || 150000), polling: 1000 });
  } catch (e) {
    console.log('no result in time; last tag', await page.evaluate('window.bbCrossTag').catch(() => '?'));
    partial = await page.evaluate("window.bbQuery ? window.bbQuery('cross_now') : null").catch(() => null);
    console.log('partial', JSON.stringify(partial));
  }
  const res = await page.evaluate('window.bbCross || null');
  const meter = await page.evaluate('window.bbMeter');
  const page_ = {};
  for (const [tag, dt] of meter) {
    const [leg, where] = tag.split(':');
    if (!where) continue;
    const k = leg + (where === 'in' ? ' in funnel' : '');
    (page_[k] = page_[k] || []).push(dt);
    (page_[leg + ' all'] = page_[leg + ' all'] || []).push(dt);
  }
  const sum = {};
  for (const [k, a] of Object.entries(page_)) sum[k] = { frames: a.length, worst_ms: Math.max(...a), p99_ms: pc(a, 0.99), median_ms: pc(a, 0.5) };
  for (const [k, v] of Object.entries(sum)) console.log(k.padEnd(24), JSON.stringify(v));
  if (res) for (const l of res.legs) console.log('engine', l.leg, JSON.stringify({ worst_ms: l.worst_ms, p99_ms: l.p99_ms, slice_max_ms: l.slice_max_ms, slices_over_4ms: l.slices_over_4ms, two_out: l.two_sections_outside_funnel_frames, unbuilt: l.frames_out_of_funnel_in_unbuilt_block, crossings: l.crossings.map(c => [c.dir, c.ready_s, c.letgo_s, c.frames_in, c.here_whole_at_exit, c.both_alive_at_exit]) }));
  all.runs.push({ legs, trips, at: new Date().toISOString(), page: sum, engine: res, partial });
  fs.writeFileSync(file, JSON.stringify(all, null, 1));
} finally { await browser.close(); }
