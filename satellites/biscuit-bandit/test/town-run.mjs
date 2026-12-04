// The measuring run (TOWN lane): the dog is set down every 2 m along a road route
// from the north-west corner of the town to the south-east corner; each sample's
// frame is drawn after all building is done, and the engine's own counters of that
// drawn frame are logged (draw calls, triangles, objects, memory). The headless tab
// here dies after about 150 s, so the run goes in segments, one fresh page each;
// results are merged into $SHOTS/town-run-<n>.json. No bridge polling while it runs.
// Usage (server on 8960 started outside the lock), samples K0..K1 in pages of SEG:
//   BB_SCRATCH=/tmp/biscuit-scratch-town BB_PORT=8960 flock /tmp/batch-browser.lock timeout 230 node test/town-run.mjs 5 0 130 [SEG=45] [480x222]
//   node test/town-run.mjs 5 sum        (prints the summary of what is merged)
import { launch, open, SHOTS } from './harness.mjs';
import fs from 'fs';
const n = process.argv[2] || '5';
// BB_TOWN_Q adds to the page's query (evening: 'route=north&step=12' measures inside one section) and to the file's name
const extra = process.env.BB_TOWN_Q || '';
const tag = extra ? '-' + extra.replace(/[^a-z0-9]+/gi, '_') : '';
const file = `${SHOTS}/town-run-${n}${tag}.json`;
fs.mkdirSync(SHOTS, { recursive: true });
let all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : { n: +n, segs: [], log: {} };
function summary() {
  const log = Object.values(all.log).sort((a, b) => a[0] - b[0]);
  if (!log.length) return {};
  const worst = (i) => log.reduce((a, b) => (b[i] > a[i] ? b : a));
  const wd = worst(1), wt = worst(2);
  return { n: all.n, path_m: all.path_m, samples: log.length, of: all.path_m / (all.step || 2) + 1,
    draw_calls: { max: wd[1], at_m: wd[0] * (all.step || 2), mean: Math.round(log.reduce((a, b) => a + b[1], 0) / log.length) },
    triangles: { max: wt[2], at_m: wt[0] * (all.step || 2), mean: Math.round(log.reduce((a, b) => a + b[2], 0) / log.length) },
    objects_max: worst(3)[3], mem_static_mb_max: worst(4)[4], video_mb_max: worst(5)[5],
    over_150_calls: log.filter(x => x[1] > 150).length, over_60k_tris: log.filter(x => x[2] > 60000).length,
    segs: all.segs };
}
if (process.argv[3] === 'sum') { console.log(JSON.stringify(summary())); process.exit(0); }
const K0 = +(process.argv[3] || 0), K1 = +(process.argv[4] || 100000), SEG = +(process.argv[5] || 45);
const [w, h] = (process.argv[6] || '480x222').split('x').map(Number);
const browser = await launch();
const tEnd = Date.now() + 200000;
try {
  for (let k0 = K0; k0 < K1 && Date.now() < tEnd - 60000; k0 += SEG) {
    const k1 = Math.min(K1, k0 + SEG);
    const t0 = Date.now();
    const { page, logs, firstFrameMs } = await open(browser, { width: w, height: h, touch: true }, `test=1&n=${n}&run=1&k0=${k0}&k1=${k1}${extra ? '&' + extra : ''}`);
    try {
      await page.waitForFunction('window.bbTown', { timeout: 130000, polling: 1000 });
    } catch (e) {
      const at = await page.evaluate('window.bbTownK').catch(() => 'dead');
      console.log(`segment ${k0}..${k1} did not finish (at ${at})`); await page.close().catch(() => {}); break;
    }
    const r = await page.evaluate('window.bbTown');
    for (const row of r.log) all.log[row[0]] = row;
    all.path_m = r.path_m; all.step = r.step || 2;
    all.segs.push({ k0, k1, wall_s: Math.round((Date.now() - t0) / 1000), first_frame_ms: Math.round(firstFrameMs), stream: r.stream, table_bytes: r.table_bytes, base_ms: r.base_ms });
    fs.writeFileSync(file, JSON.stringify(all));
    console.log(`segment ${k0}..${k1}: ${r.log.length} samples, ${Math.round((Date.now() - t0) / 1000)} s, worst calls ${Math.max(...r.log.map(x => x[1]))}, worst tris ${Math.max(...r.log.map(x => x[2]))}`);
    const errs = logs.filter(l => /error/i.test(l));
    if (errs.length) console.log('console:\n' + errs.slice(0, 6).join('\n'));
    await page.close();
    if (k1 >= r.path_m / (r.step || 2) + 1) break;
  }
} finally { await browser.close(); }
console.log(JSON.stringify(summary()));
