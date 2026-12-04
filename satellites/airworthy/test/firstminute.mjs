/* THE FIRST MINUTE (2026-12-03, the ten second rule). Ten strangers, each from a cleared save at 390x844 with
 * touch, skip the big button and go to THE WORKSHOP (the harder road; TO THE GYM flies a starter plane at once and
 * test/throw.mjs holds it). Each touches whatever glows, CLUMSILY: every tap lands 20 to 30 percent of the target's
 * size off its centre, every crease is pressed when the marker is 20 to 30 percent of the bar away from the middle,
 * and every pause is 20 to 30 percent long. Then NEXT once it turns blue, six times, and a pull back from the plane
 * 20 to 30 percent off the coach's length and angle. The plane must fly (land more than three metres out) inside
 * sixty seconds of the first tap. Ten of ten. Real touch input; nothing calls a handler.
 * Measured before the change on the live tree: a stranger who pressed the crease and then the blue NEXT was held on
 * crease 1 for fifty seconds and never flew (shots/08 LOG.md). */
import { serve, puppeteer, reporter, sleep } from './harness.mjs';

const s = await serve();
const { fails, say } = reporter();
const browser = await puppeteer.launch({ headless: 'new', protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const RUNS = 10;
let pass = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
const sgn = () => (Math.random() < 0.5 ? -1 : 1);
for (let run = 0; run < RUNS; run++) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(s.base + '/index.html?probe=' + run, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.AIRWORTHY_TEST && window.AIRWORTHY_TEST.frames() > 2, { timeout: 30000 });
  const cdp = await page.target().createCDPSession();
  const touch = async (pts, gap) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] });
    for (let i = 1; i < pts.length; i++) { await sleep(gap); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: pts[i][0], y: pts[i][1] }] }); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const rect = sel => page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.x, r.y, r.width, r.height] : null; }, sel);
  const clumsyTap = async r => touch([[r[0] + r[2] * (0.5 + sgn() * rnd(0.2, 0.3) * 0.5), r[1] + r[3] * (0.5 + sgn() * rnd(0.2, 0.3) * 0.5)]], 0);
  const t0 = Date.now();
  await clumsyTap(await rect('#btnWorkshop'));
  await sleep(500);
  let stuck = '', creases = 0;
  while (Date.now() - t0 < 60000) {
    const st = await page.evaluate(() => ({ screen: AIRWORTHY_TEST.screen(), want: !!document.querySelector('#shopChips.want'), bar: !!document.querySelector('#shopBar.want'), wait: document.getElementById('btnShopNext').classList.contains('wait'), marker: AIRWORTHY_TEST.shop().marker, dir: AIRWORTHY_TEST.shop().dir }));
    if (st.screen === 'field') break;
    await sleep(rnd(250, 400) * rnd(1.2, 1.3));
    if (st.want) {
      const chips = await page.evaluate(() => [...document.querySelectorAll('#shopChips .chip:not(.locked)')].map(c => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
      await clumsyTap(chips[Math.floor(Math.random() * chips.length)]);
    } else if (st.bar) {
      /* press when the marker is 20 to 30 percent of the bar off the middle, on either side */
      const want = 0.5 + sgn() * rnd(0.2, 0.3);
      await page.waitForFunction(w => Math.abs(AIRWORTHY_TEST.shop().marker - w) < 0.05, { timeout: 5000, polling: 'raf' }, want).catch(() => {});
      await clumsyTap(await rect('#shopBar'));
    } else if (!st.wait) {
      await clumsyTap(await rect('#btnShopNext'));
      creases++;
    } else { stuck = 'nothing glows and NEXT waits'; break; }
  }
  let dist = 0, flewAt = 0;
  if (await page.evaluate(() => AIRWORTHY_TEST.screen()) === 'field') {
    await sleep(rnd(400, 700) * rnd(1.2, 1.3));
    const h = await page.evaluate(() => AIRWORTHY_TEST.home());
    const len = 110 * (1 + sgn() * rnd(0.2, 0.3)), ang = sgn() * rnd(0.2, 0.3) * 0.6;
    const pts = []; for (let i = 0; i <= 10; i++) pts.push([h.x + 8 - Math.cos(ang) * len * i / 10, h.y - 4 + Math.sin(ang) * len * i / 10]);
    await touch(pts, 25);
    await page.waitForFunction(() => { const r = AIRWORTHY_TEST.result(); return r && r.distance > 0; }, { timeout: 20000 }).catch(() => {});
    const r = await page.evaluate(() => AIRWORTHY_TEST.result());
    dist = r ? r.distance : 0; flewAt = (Date.now() - t0) / 1000;
  }
  const ok = dist > 3 && flewAt <= 60 && !errs.length;
  if (ok) pass++;
  console.log('  run ' + (run + 1) + ': ' + creases + ' creases, flew ' + dist.toFixed(1) + ' m, landed at ' + (flewAt ? flewAt.toFixed(1) + ' s' : 'never') + (stuck ? ', stuck: ' + stuck : '') + (errs.length ? ', errors ' + errs.join(' | ') : ''));
  await ctx.close();
}
say(pass === RUNS, 'a clumsy stranger folds a plane in the workshop and it flies inside a minute, ' + pass + ' of ' + RUNS);
await browser.close();
s.close();
if (fails.length) { console.log('FIRST MINUTE FAILED'); process.exit(1); }
console.log('FIRST MINUTE OK');
