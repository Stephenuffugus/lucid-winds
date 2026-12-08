#!/usr/bin/env node
/* A clumsy stranger's first minute (2026-12-03, the ten second rule).
 *
 *   node test/clumsy.mjs [runs] [first run]   (ten as 1 to 5 and 6 to 10, under four minutes each)
 *
 * From a cleared save: GOT IT, then the star the gold ring breathes around,
 * then two more bright stars, then the first again to close the shape, DONE,
 * SAVE IT, KEEP IT. Every tap lands 20 to 30 percent of its target's size from
 * the centre (for a star, of the 28 px pick reach) and 20 to 30 percent late,
 * with a pause to think. Odd runs are a noon sky, the thinnest one there is;
 * even runs are a night sky. A shape must be in the almanac inside sixty
 * seconds, ten of ten. State is only READ: where the ring and the stars are.
 */
import { serve, puppeteer } from './harness.mjs';

const RUNS = Number(process.argv[2]) || 10;
const FIRST = Number(process.argv[3]) || 1;
const settle = ms => new Promise(r => setTimeout(r, ms));
let seed = 13 + FIRST;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const late = ms => ms * (1.2 + rnd() * 0.1);
/* CLUMSY_PX=30 (2026-12-08): every touch lands anywhere up to 30 px off instead, so some
   miss their button, and the hand tries again the way a person does */
const PX = Number(process.env.CLUMSY_PX) || 0;
const off = size => { const a = rnd() * Math.PI * 2, m = PX ? PX * rnd() : size * (0.2 + rnd() * 0.1); return [Math.cos(a) * m, Math.sin(a) * m]; };

const { base, close } = await serve();
const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
let won = 0;
for (let n = FIRST; n < FIRST + RUNS; n++) {
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const when = n % 2 ? '2026-12-03T17:30:00Z' : '2026-12-04T03:00:00Z';
  await page.goto(base + '/index.html?t=' + when, { waitUntil: 'load' });
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.reload({ waitUntil: 'load' });
  const t0 = Date.now();
  const box = sel => page.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.x + r.width / 2, r.y + r.height / 2, Math.min(r.width, r.height)] : null; }, sel);
  const tapBox = async sel => { const b = await box(sel); if (!b) return false; const [dx, dy] = off(b[2]); await page.touchscreen.tap(b[0] + dx, b[1] + dy); return true; };
  const tapStar = async v => { const [dx, dy] = off(28); await page.touchscreen.tap(v[0] + dx, v[1] + dy); };
  await page.waitForFunction(() => window.G && G.visible && G.visible.length > 0, { timeout: 20000 });
  await settle(late(2500));                                       // reads the four lines
  /* press it, and again if the press missed */
  const press = async (sel, done, wait) => { for (let k = 0; k < 8; k++) { await tapBox(sel); await settle(wait); if (await page.evaluate(done)) return; } };
  await press('#btnHowOk', () => G.screen === 'sky', late(1500));
  /* the ring, and the two brightest stars a person would reach for next */
  const pick = await page.evaluate(() => {
    const ok = v => v.alt >= 5 && v.p === undefined && v.x > 30 && v.x < CSSW - 30 && v.y > 90 && v.y < CSSH * 0.62;
    const vis = G.visible.filter(ok).sort((a, b) => a.mag - b.mag);
    const ring = vis.filter(v => v.x >= CSSW * 0.18 && v.x <= CSSW * 0.82 && v.y >= CSSH * 0.16 && v.y <= CSSH * 0.6)[0];
    if (!ring) return null;
    const others = vis.filter(v => v !== ring && Math.hypot(v.x - ring.x, v.y - ring.y) > 70).slice(0, 6);
    let b = others[0], c = others.find(v => v !== b && Math.hypot(v.x - b.x, v.y - b.y) > 70);
    return [[ring.x, ring.y], [b.x, b.y], [c.x, c.y]];
  });
  let kept = false;
  if (pick) {
    for (const v of [pick[0], pick[1], pick[2], pick[0]]) {
      const before = await page.evaluate(() => G.draw.acts.length);
      for (let k = 0; k < 6; k++) { await tapStar(v); await settle(late(900)); if (await page.evaluate(b => G.draw.acts.length > b, before)) break; }
    }
    await settle(late(800));
    await press('#btnDraw', () => G.screen === 'scrName', late(1200));
    await press('#btnNameSave', () => G.screen === 'scrMyth', late(3500));   // reads the story as it writes
    await press('#btnMythKeep', () => G.save.entries.length > 0, 800);
    kept = await page.evaluate(() => G.save.entries.length > 0 && G.save.entries[0].e.length >= 3);
  }
  const secs = (Date.now() - t0) / 1000;
  const ok = kept && secs <= 60 && errs.length === 0;
  if (ok) won++;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} run ${n} (${n % 2 ? 'noon' : 'night'} sky): ${kept ? 'a shape kept' : 'nothing kept'} in ${secs.toFixed(1)} s${errs.length ? ' errors ' + errs.join(' | ') : ''}`);
  await page.close();
}
await browser.close(); await close();
console.log(`\n${won} of ${RUNS} clumsy first visits kept a shape inside sixty seconds`);
if (won === RUNS) console.log('CLUMSY OK');
process.exit(won === RUNS ? 0 : 1);
