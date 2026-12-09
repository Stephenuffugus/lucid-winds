/* THE FIRST MINUTE (2026-12-03, the ten second rule). Ten strangers, each from a cleared save, at 390x844 with
 * touch, wait for the drawn hand and copy its swipe CLUMSILY: the start lands 20 to 30 percent of the swipe's
 * length off the hand, the swipe is 20 to 30 percent shorter or longer than the hand's and leans up to 25 degrees,
 * and they wait 20 to 30 percent longer than the hand takes to appear. Each must see the hand inside ten seconds,
 * mist on that first swipe, and see the sprouts grow inside five seconds of it (the summed growth of the jar's
 * stems up by at least 0.4 per plant). Ten of ten. Real touch input; nothing calls a handler.
 * Not watched red as a gate. Measured before the change on the live tree: after a swipe down the stems' growth was
 * still 0.00 thirty seconds later and there was no hand (shots/08 LOG.md), which this gate would fail. */
import { serve, puppeteer, reporter, sleep } from './harness.mjs';

const s = await serve();
const { fails, say } = reporter();
const browser = await puppeteer.launch({ headless: 'new', protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const RUNS = Number(process.env.RUNS) || 10;
let pass = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
for (let run = 0; run < RUNS; run++) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const t0 = Date.now();
  await page.goto(s.base + '/index.html?probe=' + run, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.WARDIAN_TEST && window.WARDIAN_TEST.frames() > 2, { timeout: 30000 });
  let handAt = 0;
  try {
    await page.waitForFunction(() => { const h = document.getElementById('mistHand'); return h && h.classList.contains('on') && getComputedStyle(h).display !== 'none'; }, { timeout: 10000 });
    handAt = (Date.now() - t0) / 1000;
  } catch (e) {}
  await sleep(rnd(1500, 2500) * rnd(1.2, 1.3));
  const h = await page.evaluate(() => { const r = document.getElementById('mistHand').getBoundingClientRect(); const st = getComputedStyle(document.getElementById('mistHand')); return { x: parseFloat(st.left), y: parseFloat(st.top) }; });
  const grow = () => page.evaluate(() => { const st = window.WARDIAN_TEST.state(); let g = 0; st.plants.forEach(p => p.segs.forEach(q => { g += q.g; })); return { g, n: st.plants.length, fresh: st.fresh }; });
  const g0 = await grow();
  const len = 130 * (Math.random() < 0.5 ? rnd(0.7, 0.8) : rnd(1.2, 1.3));
  const off = len * rnd(0.2, 0.3), oa = rnd(0, Math.PI * 2), lean = rnd(-25, 25) * Math.PI / 180;
  const x0 = h.x + Math.cos(oa) * off, y0 = h.y + 20 + Math.sin(oa) * off;
  const cdp = await page.target().createCDPSession();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  for (let i = 1; i <= 10; i++) {
    await sleep(rnd(18, 30));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + Math.sin(lean) * len * i / 10, y: y0 + Math.cos(lean) * len * i / 10 }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(5000);
  const g1 = await grow();
  const rose = g1.g - g0.g;
  const ok = handAt > 0 && handAt <= 10 && g1.fresh === 0 && rose >= 0.4 * g0.n && !errs.length;
  if (ok) pass++;
  console.log('  run ' + (run + 1) + ': hand at ' + (handAt ? handAt.toFixed(1) + ' s' : 'never') + ', swipe ' + Math.round(len) + ' px leaning ' + Math.round(lean * 180 / Math.PI) + ' deg, misted ' + (g1.fresh === 0) + ', growth up ' + rose.toFixed(3) + ' over ' + g0.n + ' plants' + (errs.length ? ', errors ' + errs.join(' | ') : ''));
  await ctx.close();
}
say(pass === RUNS, 'a clumsy stranger copies the hand, mists on the first swipe and sees the sprouts grow, ' + pass + ' of ' + RUNS);
await browser.close();
s.close();
if (fails.length) { console.log('FIRST MINUTE FAILED'); process.exit(1); }
console.log('FIRST MINUTE OK');
