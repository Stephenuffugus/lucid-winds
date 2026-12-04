// Quick look: load at a size, wait N game frames, shoot. Usage:
// node test/look.mjs name WxH [touch=1] [frames=40] [query]
import { launch, open, q, frames, SHOTS } from './harness.mjs';
import fs from 'fs';
const [name = 'look', size = '844x390', touch = '1', nfr = '40', query = ''] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
try {
  const { page, logs, firstFrameMs } = await open(browser, { width: w, height: h, touch: touch === '1' }, query);
  await frames(page, +nfr);
  const file = `${SHOTS}/${name}.png`;
  await page.screenshot({ path: file });
  const st = await q(page, 'state');
  console.log(file, 'first frame', Math.round(firstFrameMs), 'ms');
  console.log(JSON.stringify({ dog: st.dog, cam: st.cam, watcher: st.watcher }).slice(0, 900));
  const errs = logs.filter(l => /error|warn/i.test(l));
  if (errs.length) console.log('console:\n' + errs.slice(0, 15).join('\n'));
} finally { await browser.close(); }
