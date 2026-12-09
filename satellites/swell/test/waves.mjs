#!/usr/bin/env node
/* The first three waves (8 Dec 2026), by real pointer events on a fresh page.
 *
 *   node test/waves.mjs
 *
 *   1. a fresh visit has a wave to match and words for it; nothing has sounded
 *   2. a tap is not a wave, and the words say to keep the finger down
 *   3. letting go when yours is as tall is near, three times, and then it is the toy
 *   4. the save is the shape it always was: the waves keep their place in their own key
 *   5. a reload after that shows no wave, and neither does a save from before them
 */
import { serve, open, reporter, sleep } from './harness.mjs';

const { base, close } = await serve();
const { fails, say } = reporter();
const { browser, page, errors } = await open(base, { width: 390, height: 844 });
const dev = (fn, ...a) => page.evaluate(fn, ...a);
const put = (type) => dev((type) => document.getElementById('stage').dispatchEvent(new PointerEvent(type,
  { pointerId: 3, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, clientX: 200, clientY: 700 })), type);
const first = () => dev(() => window.SWELL_DEV.first());
const words = () => dev(() => { const b = document.getElementById('firstWords');
  return b.classList.contains('gone') ? '' : document.getElementById('firstLine').textContent; });

const f0 = await first();
say(!!f0 && f0.n === 0, 'a fresh visit has a wave to match');
say((await words()).length > 20 && !(await dev(() => window.SWELL_DEV.audioReady())), 'and words for it, before any sound: ' + JSON.stringify(await words()));

await dev(() => { const s = document.getElementById('stage'), o = { pointerId: 5, pointerType: 'touch', isPrimary: true,
  bubbles: true, cancelable: true, clientX: 190, clientY: 690 };
  s.dispatchEvent(new PointerEvent('pointerdown', o)); s.dispatchEvent(new PointerEvent('pointerup', o)); });
const f1 = await first();
say(f1.n === 0 && f1.verdict === 'short' && /finger down/.test(await words()), 'a tap is short, and the words say to keep the finger down');

for (let i = 1; i <= 3; i++) {
  await sleep(300);
  await put('pointerdown');
  say((await words()) === '', 'wave ' + i + ': the words leave when a finger lands');
  await page.waitForFunction(() => { const f = window.SWELL_DEV.first(); return f && f.held >= f.target - 0.15; }, { timeout: 20000, polling: 40 });
  await put('pointerup');
  const f = await first();
  say(!!f && f.n === i && f.verdict === 'near', 'wave ' + i + ': let go as tall as the dotted one is near (held '
    + (f ? f.last.toFixed(1) : '?') + ' seconds), and ' + (f ? f.n : '?') + ' of three are met');
}
const kept = await dev(() => ({ save: JSON.parse(localStorage.getItem('lw_swell_v1')), key: localStorage.getItem('lw_swell_first') }));
say(Object.keys(kept.save).sort().join(',') === 'mood,motion,seen,tilt,v' && kept.save.v === 1, 'the save is the shape it always was: ' + JSON.stringify(kept.save));
say(kept.key === '3', 'and the waves keep their place in their own key (' + kept.key + ')');
await page.reload({ waitUntil: 'load' });
await page.waitForFunction(() => window.SWELL_DEV && window.SWELL_DEV.frames() > 2, { timeout: 30000 });
say((await first()) === null && (await words()) === '', 'after a reload it is the toy, with no wave and no words');
say(errors.length === 0, 'nothing landed on the console' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();

const old = await open(base, { known: true });
const o = await old.page.evaluate(() => ({ first: window.SWELL_DEV.first(), key: localStorage.getItem('lw_swell_first'),
  gone: document.getElementById('firstWords').classList.contains('gone') }));
say(o.first === null && o.gone && o.key === null, 'a save from before the waves opens on the toy, and gains no key');
await old.browser.close();
close();
console.log('');
if (fails.length) { console.log(fails.length + ' WAVES FAILURE(S)'); process.exit(1); }
console.log('WAVES OK');
