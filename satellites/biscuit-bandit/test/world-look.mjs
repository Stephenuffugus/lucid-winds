// A quick look at the phone build: second one, the drawer opened by a real touch on the
// "In development" line, each place chosen from it by touch. Reads the world and the numbers.
//   BB_URL=http://127.0.0.1:8959/ flock /tmp/batch-browser.lock timeout 220 node test/world-look.mjs
import { launch, open, q, frames, Touch, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
const log = (...a) => console.log(...a);
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: 844, height: 390, touch: true });
  const t = await new Touch(page).init();
  log('first frame', Math.round(firstFrameMs), 'ms');
  const tapEl = async (sel) => {
    const r = await page.$eval(sel, e => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.width, b.height]; });
    await t.down(3, r[0], r[1]); await new Promise(res => setTimeout(res, 60)); await t.up(3);
    return r;
  };
  await frames(page, 2);
  await page.screenshot({ path: SHOTS + '/world-look-start.png' });
  let w = await q(page, 'world');
  log('world', JSON.stringify(w));
  log('perf', JSON.stringify(await q(page, 'perf')));
  log('readout', await page.$eval('#readout', e => e.textContent));
  const r = await tapEl('#devtag');
  log('devtag box', r.map(Math.round).join(' '));
  await frames(page, 1);
  log('drawer open', await page.$eval('#drawer', e => !e.hidden), 'buttons', await page.$$eval('#drawer button', bs => bs.map(b => b.textContent + ' ' + Math.round(b.getBoundingClientRect().height) + 'px').join(', ')));
  await page.screenshot({ path: SHOTS + '/world-look-drawer.png' });
  for (const p of w.places) {
    if (p.id === w.current) continue;
    if (await page.$eval('#drawer', e => e.hidden)) await tapEl('#devtag');
    const sel = await page.evaluateHandle((name) => [...document.querySelectorAll('#d-places button')].find(b => b.textContent === name), p.name);
    const box = await sel.boundingBox();
    await t.down(3, box.x + box.width / 2, box.y + box.height / 2); await new Promise(res => setTimeout(res, 60)); await t.up(3);
    await page.waitForFunction((id) => window.bbPlace === id, { timeout: 60000 }, p.id);
    await frames(page, 3);
    const s = await q(page, 'state');
    const pf = await q(page, 'perf');
    log('place', p.id, 'world', JSON.stringify((await q(page, 'world')).switch_ms), 'ms; dog', JSON.stringify(s && s.dog && s.dog.pos), 'perf', pf.draw_calls, 'draws', pf.primitives, 'tris');
    await page.screenshot({ path: SHOTS + '/world-look-' + p.id + '.png' });
  }
  const errs = logs.filter(l => /^(error|pageerror)/.test(l) || /SCRIPT ERROR|ERROR:/.test(l));
  log('console errors', errs.length ? errs.slice(0, 8).join(' || ') : 'none');
} finally { await browser.close(); }
