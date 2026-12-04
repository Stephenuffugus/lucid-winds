/* THE FIRST MINUTE (2026-12-03, the ten second rule). Ten strangers, each from a cleared save on a fresh site of
 * its own, at 390x844 with touch, press DIG and then brush where the drawn hand is, CLUMSILY: every stroke lands
 * up to 25 percent of its own length off the hand, at a wrong angle, after a pause that is 20 to 30 percent off.
 * Each must touch bone inside ten seconds of the cliff opening and lift a bone inside sixty. Ten of ten.
 * The strokes are real touch input (Chrome's own touch events), nothing calls a handler.
 * Not watched red as a gate. Measured before the change by a random stranger on the live tree: first bone at about
 * 20 s (shots/08 LOG.md), which this gate would fail. */
import { serve, puppeteer, reporter, sleep } from './harness.mjs';

const s = await serve();
const { fails, say } = reporter();
const browser = await puppeteer.launch({ headless: 'new', protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const RUNS = 10;
let pass = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
for (let run = 0; run < RUNS; run++) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(s.base + '/index.html?probe=' + run, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.STRATA_TEST && window.STRATA_TEST.frames() > 2, { timeout: 30000 });
  const cdp = await page.target().createCDPSession();
  const touch = async (pts, gap) => {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: pts[0][0], y: pts[0][1] }] });
    for (let i = 1; i < pts.length; i++) { await sleep(gap); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: pts[i][0], y: pts[i][1] }] }); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const b = await page.evaluate(() => { const r = document.getElementById('btnDig').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  await touch([[b[0] + b[2] * rnd(0.25, 0.75), b[1] + b[3] * rnd(0.25, 0.75)]], 0);
  await page.waitForFunction(() => window.STRATA_TEST.screen() === 'Dig', { timeout: 10000 });
  const t0 = Date.now();
  let clinkAt = 0, liftAt = 0, strokes = 0;
  while (Date.now() - t0 < 60000 && !liftAt) {
    await sleep(rnd(300, 700) * rnd(1.2, 1.3));
    const th = await page.evaluate(() => window.STRATA_TEST.teach());
    if (!th.on || th.hx === undefined) { await sleep(200); continue; }
    const len = th.clink ? rnd(90, 130) : rnd(60, 100);
    const off = len * rnd(0.2, 0.3), oa = rnd(0, Math.PI * 2);
    const cx = th.hx + Math.cos(oa) * off, cy = th.hy + Math.sin(oa) * off;
    const a = rnd(0, Math.PI), pts = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10 - 0.5; pts.push([cx + Math.cos(a) * len * u, cy + Math.sin(a) * len * u]); }
    await touch(pts, 20);
    strokes++;
    const now = await page.evaluate(() => window.STRATA_TEST.teach());
    if (now.clink && !clinkAt) clinkAt = (Date.now() - t0) / 1000;
    if (now.lifted > 0) liftAt = (Date.now() - t0) / 1000;
  }
  const ok = clinkAt > 0 && clinkAt <= 10 && liftAt > 0 && liftAt <= 60 && !errs.length;
  if (ok) pass++;
  console.log('  run ' + (run + 1) + ': bone touched at ' + (clinkAt || 'never') + ' s, first lift at ' + (liftAt || 'never') + ' s, ' + strokes + ' strokes' + (errs.length ? ', errors ' + errs.join(' | ') : ''));
  await ctx.close();
}
say(pass === RUNS, 'a clumsy stranger touches bone inside ten seconds and lifts one inside a minute, ' + pass + ' of ' + RUNS);
await browser.close();
s.close();
if (fails.length) { console.log('FIRST MINUTE FAILED'); process.exit(1); }
console.log('FIRST MINUTE OK');
