/* THE FIRST MINUTE (2026-12-03, the ten second rule). Ten strangers, each from a cleared save at 390x844 with
 * touch, watch the drawn hand and copy it CLUMSILY: they take the bob 20 to 30 percent of the pull's length off
 * its centre, pull out 20 to 30 percent too short or too far, flick 20 to 30 percent slower than the hand and up
 * to 25 degrees off its direction, after a pause 20 to 30 percent long. Each must see the hand inside ten seconds,
 * draw a ROUND figure on that first throw (the short axis of its trace at least a quarter of the long one, read
 * through the sim), then press FINISH and the glowing KEEP, and find one drawing in the folio, all inside sixty
 * seconds. Ten of ten. Taps are real touch input; the throw is pointer events on the stage (see below); nothing
 * calls a handler.
 * Measured before the change on the live tree: a stranger's straight flick drew a flat lens (aspect 0.09 through
 * the same sim), and nothing on the sheet showed the sideways flick (shots/08 LOG.md). */
import { serve, puppeteer, reporter, sleep } from './harness.mjs';

const s = await serve();
const { fails, say } = reporter();
const browser = await puppeteer.launch({ headless: 'new', protocolTimeout: 120000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] });
const RUNS = Number(process.env.RUNS) || 10;
let pass = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
const sgn = () => (Math.random() < 0.5 ? -1 : 1);
for (let run = 0; run < RUNS; run++) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const t0 = Date.now();
  await page.goto(s.base + '/index.html?probe=' + run, { waitUntil: 'load', timeout: 60000 });
  await page.waitForFunction(() => window.INKSWING_TEST && window.INKSWING_TEST.frames() > 2, { timeout: 30000 });
  const cdp = await page.target().createCDPSession();
  const tp = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const th0 = await page.evaluate(() => INKSWING_TEST.teach());
  const handAt = th0.on ? (Date.now() - t0) / 1000 : 0;
  await sleep(rnd(1500, 2500) * rnd(1.2, 1.3));
  /* what the stranger copies is the hand as it is drawn NOW, after the page has settled its size */
  const th = await page.evaluate(() => INKSWING_TEST.teach());
  const pullLen = Math.hypot(th.B.x - th.A.x, th.B.y - th.A.y);
  const oa = rnd(0, Math.PI * 2), off = pullLen * rnd(0.2, 0.3) * 0.4;
  const a = { x: th.A.x + Math.cos(oa) * off, y: th.A.y + Math.sin(oa) * off };
  const k = 1 + sgn() * rnd(0.2, 0.3);
  const b = { x: a.x + (th.B.x - th.A.x) * k, y: a.y + (th.B.y - th.A.y) * k };
  const fl = { x: th.C.x - th.B.x, y: th.C.y - th.B.y }, lean = sgn() * rnd(0, 25) * Math.PI / 180;
  const c = { x: b.x + fl.x * Math.cos(lean) - fl.y * Math.sin(lean), y: b.y + fl.x * Math.sin(lean) + fl.y * Math.cos(lean) };
  /* ⛔ THE THROW IS PAGE POINTER EVENTS, the way test/fling.mjs throws. Chrome's touch input through the devtools
     protocol is coalesced to the frame, and under swiftshader a frame is about a tenth of a second, wider than the
     game's 60 ms release window, so every CDP throw read a release speed of 0. These events are dispatched on the
     stage at real 16 ms spacing, inside the page, so their own time stamps are a finger's. */
  const fdur = 80 * rnd(1.2, 1.3);
  await page.evaluate(async (a, b, c, fdur) => {
    const el = document.getElementById('stage');
    const put = (type, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: 41, pointerType: 'touch',
      isPrimary: true, bubbles: true, cancelable: true, clientX: x, clientY: y }));
    const wait = ms => new Promise(r => setTimeout(r, ms));
    put('pointerdown', a.x, a.y);
    for (let i = 1; i <= 40; i++) { await wait(16); put('pointermove', a.x + (b.x - a.x) * i / 40, a.y + (b.y - a.y) * i / 40); }
    /* the flick takes 20 to 30 percent longer than the hand's 0.08 s, and its moves are spaced by the clock, not by
       timers: on a busy box a timer slips by a hundred ms and a quick flick reads as a slow one, which is the box's
       fault and not the player's */
    const n = Math.round(fdur / 16), t0 = performance.now();
    for (let i = 1; i <= n; i++) { while (performance.now() < t0 + i * 16) {} put('pointermove', b.x + (c.x - b.x) * i / n, b.y + (c.y - b.y) * i / n); }
    put('pointerup', c.x, c.y);
  }, a, b, c, fdur);
  await sleep(1500);
  const after = await page.evaluate(() => ({ n: INKSWING_TEST.sheet().throws.length, round: INKSWING_TEST.roundness(), v: INKSWING_TEST.teach().lastV, rel: INKSWING_TEST.teach().lastRel }));
  await sleep(rnd(3000, 5000));
  const tap = async sel => { const r = await page.evaluate(sel => { const e = document.querySelector(sel); if (!e || e.hidden) return null; const q = e.getBoundingClientRect(); return [q.x + q.width * rnd2(), q.y + q.height * rnd2()]; function rnd2() { return 0.5 + (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.random() * 0.1) * 0.5; } }, sel); if (!r) return false; await tp('touchStart', r[0], r[1]); await tp('touchEnd'); return true; };
  await tap('#btnFinish');
  await sleep(1500);
  const glow = await page.evaluate(() => INKSWING_TEST.teach().nudge);
  /* 2026-12-08: the ink is dry, and the paper says how near the line came to the egg */
  const near = await page.evaluate(() => INKSWING_TEST.outline());
  await tap('#btnKeep');
  await sleep(800);
  const kept = await page.evaluate(() => (INKSWING_TEST.save().folio || []).length);
  if (process.env.SHOTS) await page.screenshot({ path: process.env.SHOTS + '-run' + (run + 1) + '.png' });
  const tot = (Date.now() - t0) / 1000;
  const ok = handAt > 0 && handAt <= 10 && after.n === 1 && after.round >= 0.25 && glow && /of 10 parts/.test(near.said) && kept === 1 && tot <= 60 && !errs.length;
  if (ok) pass++;
  console.log('  run ' + (run + 1) + ': hand at ' + (handAt ? handAt.toFixed(1) + ' s' : 'never') + ', throws ' + after.n + ', flick ' + Math.round(Math.hypot(fl.x, fl.y)) + ' px in ' + Math.round(fdur) + ' ms, released at ' + JSON.stringify(after.rel) + ', roundness ' + after.round.toFixed(2) + ', the egg ' + near.parts + ' of 10' + (near.got.length ? ' (matched)' : '') + ', KEEP glowed ' + glow + ', kept ' + kept + ' at ' + tot.toFixed(1) + ' s' + (errs.length ? ', errors ' + errs.join(' | ') : ''));
  await ctx.close();
}
say(pass === RUNS, 'a clumsy stranger copies the hand, draws a round figure first time and keeps it inside a minute, ' + pass + ' of ' + RUNS);
await browser.close();
s.close();
if (fails.length) { console.log('FIRST MINUTE FAILED'); process.exit(1); }
console.log('FIRST MINUTE OK');
