#!/usr/bin/env node
/* A clumsy stranger in cave one (2026-12-03, the ten second rule).
 *
 *   node test/clumsy.mjs [runs] [first run]   (ten as 1 to 5 and 6 to 10, under four minutes each)
 *
 * From a cleared save: PLAY, the first cave, then only what the screen shows.
 * Every tap lands 20 to 30 percent of its target's size from the centre and
 * 20 to 30 percent late, with a pause to think. The thumb steers along the
 * gold arrow but 25 degrees off it, lets go every few seconds to look, and
 * throws a stone now and then. The cave must be cleared inside sixty seconds
 * of the first screen, ten runs of ten. State is only READ: the arrow's
 * direction is what a person sees on the screen.
 */
import { serve, puppeteer } from './harness.mjs';

const RUNS = Number(process.argv[2]) || 10;
const FIRST = Number(process.argv[3]) || 1;
const settle = ms => new Promise(r => setTimeout(r, ms));
let seed = 11 + FIRST;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const late = ms => ms * (1.2 + rnd() * 0.1);
/* CLUMSY_PX=30 (2026-12-08): every touch lands anywhere up to 30 px off instead, so some
   miss their button, and the hand tries again the way a person does */
const PX = Number(process.env.CLUMSY_PX) || 0;
const off = size => { const a = rnd() * Math.PI * 2, m = PX ? PX * rnd() : size * (0.2 + rnd() * 0.1); return [Math.cos(a) * m, Math.sin(a) * m]; };

const { base, close } = await serve();
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
let won = 0;
for (let n = FIRST; n < FIRST + RUNS; n++) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.goto(base + '/index.html', { waitUntil: 'load' });
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.reload({ waitUntil: 'load' });
  const t0 = Date.now();
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, Math.min(r.width, r.height)]; }, sel);
  const tapBox = async sel => { const b = await box(sel); const [dx, dy] = off(b[2]); await page.touchscreen.tap(b[0] + dx, b[1] + dy); };
  await settle(late(1500 + (n % 4) * 700));
  const on = sel => page.evaluate(s => { const e = document.querySelector(s); return !!e && e.getBoundingClientRect().width > 0; }, sel);
  for (let k = 0; k < 8 && !(await page.evaluate(() => !!G.st && G.screen === 'play')); k++) {
    if (await on('.card[data-lv="0"]')) { await tapBox('.card[data-lv="0"]'); await settle(late(1500)); }
    else { await tapBox('#btnPlay'); await settle(late(1200)); }
  }
  const look = () => page.evaluate(() => {
    const st = G.st; if (!st) return null; if (st.over) return { over: st.over };
    const T = CONFIG.TILE, path = guidePath(st, G), q = path[Math.min(4, path.length - 1)];
    const mx = sx(st.p.x), my = sy(st.p.y);
    const ang = path.length <= 2 ? Math.atan2(sy(st.exit.y) - my, sx(st.exit.x) - mx) : Math.atan2(sy((q[1] + 0.5) * T) - my, sx((q[0] + 0.5) * T) - mx);
    return { ang, mx, my, stones: st.stones };
  });
  /* a stranger watches the crystal being shown (2026-12-08) */
  for (let k = 0; k < 60 && await page.evaluate(() => !!(window.FATHOM_DEV.show && window.FATHOM_DEV.show())); k++) await settle(100);
  /* the first throw, at the ring the screen shows */
  let s = await look();
  if (s && !s.over) {
    const rx = Math.max(40, Math.min(350, s.mx + Math.cos(s.ang) * 130)), ry = Math.max(80, Math.min(684, s.my + Math.sin(s.ang) * 130));
    const [dx, dy] = off(56); await page.touchscreen.tap(rx + dx, ry + dy); await settle(late(1200));
  }
  let result = null, legs = 0;
  while (Date.now() - t0 < 60000) {
    s = await look();
    if (!s) { await settle(100); continue; }
    if (s.over) { result = s.over; break; }
    /* a leg: thumb down low, steer 25 degrees off the arrow for two to four seconds */
    const O = [195, 620];
    await page.touchscreen.touchStart(O[0], O[1]);
    const legEnd = Date.now() + 2000 + rnd() * 2000;
    while (Date.now() < legEnd && Date.now() - t0 < 60000) {
      s = await look(); if (!s || s.over) break;
      const a = s.ang + (rnd() < 0.5 ? -1 : 1) * (25 * Math.PI / 180);
      await page.touchscreen.touchMove(O[0] + Math.cos(a) * 60, O[1] + Math.sin(a) * 60);
      await settle(late(90));
    }
    await page.touchscreen.touchEnd();
    legs++;
    await settle(late(700));                                    // looks around
    if (legs % 3 === 0 && s && !s.over && s.stones > 0) {        // and throws now and then
      const [dx, dy] = off(56); await page.touchscreen.tap(s.mx + Math.cos(s.ang) * 120 + dx, Math.max(80, s.my + Math.sin(s.ang) * 120 + dy));
      await settle(late(500));
    }
  }
  const secs = (Date.now() - t0) / 1000;
  const ok = result === 'clear' && secs <= 60 && errs.length === 0;
  if (ok) won++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} run ${n}: ${result || 'not cleared'} in ${secs.toFixed(1)} s${errs.length ? ' errors ' + errs.join(' | ') : ''}`);
  await page.close();
}
await browser.close(); await close();
console.log(`\n${won} of ${RUNS} clumsy first runs cleared cave one inside sixty seconds`);
if (won === RUNS) console.log('CLUMSY OK');
process.exit(won === RUNS ? 0 : 1);
