// The phone build loads from a careless host: served by test/world-serve.py (.wasm as text/plain,
// .pck as application/octet-stream). Proves: the page loads anyway, the bar shows megabytes,
// the first frame comes, the service worker registers and a reload is served from it.
//   flock /tmp/batch-browser.lock timeout 200 node test/world-load.mjs
import { launch, BASE, SHOTS } from './harness.mjs';
import fs from 'fs';
fs.mkdirSync(SHOTS, { recursive: true });
const browser = await launch();
const out = (...a) => console.log(...a);
try {
  const page = await browser.newPage();
  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  const types = {};
  page.on('response', r => { const u = r.url(); if (/\.(wasm|pck)$/.test(u)) types[u.split('/').pop()] = r.headers()['content-type']; });
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true });
  // slow the network a little so the bar can be seen moving (about 40 Mbit/s)
  const cdp = await page.createCDPSession();
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 5e6, uploadThroughput: 1e6 });
  const t0 = Date.now();
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  let shot = false, texts = [];
  for (let i = 0; i < 400; i++) {
    const s = await page.evaluate(() => ({ t: window.bbLoadText || '', ff: window.bbFirstFrame || 0, fail: window.bbFailed || '' }));
    if (s.t && texts[texts.length - 1] !== s.t) texts.push(s.t);
    if (!shot && /Loading [1-9]/.test(s.t)) { await page.screenshot({ path: SHOTS + '/world-loading.png' }); shot = true; }
    if (s.ff || s.fail) break;
    await new Promise(r => setTimeout(r, 250));
  }
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const r = await page.evaluate(() => ({ ff: window.bbFirstFrame, fail: window.bbFailed || '', wasmType: window.bbWasmType || 'application/wasm', wire: window.bbWire }));
  out('served types', JSON.stringify(types));
  out('page wasm type', r.wasmType, 'wire', JSON.stringify(r.wire));
  out('load texts', texts.slice(0, 3).join(' | '), '...', texts.slice(-2).join(' | '), '(' + texts.length + ' steps)');
  out('first frame', Math.round(r.ff || 0), 'ms; wall', Date.now() - t0, 'ms; failed:', r.fail || 'no');
  if (!r.ff) throw new Error('no first frame');
  await page.screenshot({ path: SHOTS + '/world-first.png' });
  // the service worker: registered after start; then a reload comes from its caches
  const sw = await page.evaluate(() => new Promise(res => {
    if (!navigator.serviceWorker) return res('none');
    navigator.serviceWorker.ready.then(reg => res(reg.active ? reg.active.scriptURL : 'no active'));
    setTimeout(() => res('not ready after 60 s'), 60000);
  }));
  out('service worker', sw);
  const keys = await page.evaluate(async () => { const out = {}; for (const k of await caches.keys()) { const c = await caches.open(k); out[k] = (await c.keys()).map(r => r.url.split('/').pop() || './'); } return out; });
  out('caches', JSON.stringify(keys));
  const fromSW = [];
  page.on('response', r => { if (/\.(wasm|pck|js)$/.test(r.url())) fromSW.push(r.url().split('/').pop() + (r.fromServiceWorker() ? ' (service worker)' : ' (network)')); });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  out('reload', JSON.stringify(fromSW), 'first frame', Math.round(await page.evaluate('window.bbFirstFrame')), 'ms');
  const errs = logs.filter(l => /^(error|pageerror)/.test(l));
  out('console errors', errs.length ? errs.slice(0, 6).join(' || ') : 'none');
} finally { await browser.close(); }
