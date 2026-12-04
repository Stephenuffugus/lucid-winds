// Draw calls and triangles at the busiest views, and what each group costs.
// BB_SCRATCH=/tmp/biscuit-scratch-street BB_PORT=8956 flock /tmp/batch-browser.lock timeout 230 node test/street-budget.mjs
import { launch, open, q } from './harness.mjs';
import { rafFrames as frames } from './street-frames.mjs';
const browser = await launch();
try {
  const { page, logs } = await open(browser, { width: 844, height: 390, touch: true }, 'test=1');
  await frames(page, 10);
  const rec = async (label) => { await frames(page, 3); const p = await q(page, 'perf'); console.log(label.padEnd(28), 'draw', p.draw_calls, 'tris', p.primitives, 'objects', p.objects); return p; };
  console.log('meshes', JSON.stringify(await q(page, 'debug', JSON.stringify({ count: 1 }))));
  const views = process.argv[2] ? JSON.parse(process.argv[2]) : { start: null };
  for (const [name, setup] of Object.entries(views)) {
    if (setup) await q(page, 'debug', JSON.stringify(setup));
    await rec(name);
  }
  await rec('all');
  for (const g of (process.argv[3] || 'shadows,world,dog,people,reactors,carries,marker,sky,ui').split(',')) {
    await q(page, 'debug', JSON.stringify({ vis: { [g]: false } }));
    await rec('without ' + g);
    await q(page, 'debug', JSON.stringify({ vis: { [g]: true } }));
  }
  const errs = logs.filter(l => /error/i.test(l));
  if (errs.length) console.log('console:\n' + errs.slice(0, 12).join('\n'));
} finally { await browser.close(); }
