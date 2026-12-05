// Step 1 of brief 109: how the phone build plays sound FILES, proven in the browser.
// Chrome is started with the PHONE's rule (--autoplay-policy=user-gesture-required),
// not the harness's "play without a touch". Web Audio is watched from inside the page:
// every buffer the engine hands the browser (its size), every buffer source started,
// every decodeAudioData, and the level at the speaker (an analyser spliced in before
// the destination).
// Build: OUT=/tmp/biscuit-scratch-sound/webp test/sound-files-build.sh res://sound/test/files_probe.tscn <files>
// Serve: BB_SCRATCH=/tmp/biscuit-scratch-sound/webp BB_PORT=8963 tools/serve.sh start
// Run:   BB_PORT=8963 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/sound-files-probe.mjs
import { puppeteer, BASE, q } from './harness.mjs';
import fs from 'fs';
export const AUDIO_WATCH = `(() => {
  const A = window.__au = { buffers: [], bufferBytes: 0, sources: 0, starts: 0, decodes: 0, log: [], ctx: null };
  const B = BaseAudioContext.prototype;
  const cb = B.createBuffer;
  B.createBuffer = function (c, l, r) { A.buffers.push([c, l, r]); A.bufferBytes += c * l * 4; return cb.apply(this, arguments); };
  const OAB = window.AudioBuffer;
  const NAB = function (o) { A.buffers.push([o.numberOfChannels || 1, o.length, o.sampleRate]); A.bufferBytes += (o.numberOfChannels || 1) * o.length * 4; return new OAB(o); };
  NAB.prototype = OAB.prototype; window.AudioBuffer = NAB;
  const cbs = B.createBufferSource;
  B.createBufferSource = function () { A.sources++; const n = cbs.apply(this, arguments); const st = n.start; n.start = function () { A.starts++; return st.apply(this, arguments); }; return n; };
  const OABS = window.AudioBufferSourceNode;
  const NABS = function (ctx, o) { A.sources++; const n = new OABS(ctx, o); const st = n.start; n.start = function () { A.starts++; return st.apply(this, arguments); }; return n; };
  NABS.prototype = OABS.prototype; window.AudioBufferSourceNode = NABS;
  const dad = B.decodeAudioData;
  B.decodeAudioData = function () { A.decodes++; return dad.apply(this, arguments); };
  const conn = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest) {
    if (dest instanceof AudioDestinationNode && !this.__tap) {
      const ctx = this.context;
      if (!ctx.__an) {
        ctx.__an = ctx.createAnalyser(); ctx.__an.fftSize = 2048; ctx.__an.__tap = true; conn.call(ctx.__an, ctx.destination); A.ctx = ctx;
        const buf = new Float32Array(2048);
        setInterval(() => { ctx.__an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v;
          A.log.push([Math.round(performance.now()), +Math.sqrt(s / buf.length).toFixed(4), ctx.state]); if (A.log.length > 900) A.log.shift(); }, 100);
      }
      return conn.call(this, ctx.__an);
    }
    return conn.apply(this, arguments);
  };
  A.level = (ms) => { const t = performance.now() - ms; const l = A.log.filter(e => e[0] >= t); return { max_rms: Math.max(0, ...l.map(e => e[1])), states: [...new Set(l.map(e => e[2]))], n: l.length }; };
})();`;
export async function launchPhone() {
  return puppeteer.launch({ headless: true, protocolTimeout: 180000, timeout: 120000,
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'] });
}
export async function openPhone(browser) {
  const page = await browser.newPage();
  const logs = [];
  page.on('console', m => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  await page.evaluateOnNewDocument(AUDIO_WATCH);
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true });
  await page.goto(BASE, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  return { page, logs };
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const au = (page, ms) => page.evaluate(ms => ({ level: window.__au.level(ms), buffers: window.__au.buffers.length, buffer_mb: +(window.__au.bufferBytes / 1048576).toFixed(2), sources: window.__au.sources, starts: window.__au.starts, decodes: window.__au.decodes, ctx: window.__au.ctx ? window.__au.ctx.state : 'none', heap_mb: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) }), ms);

if (import.meta.url === 'file://' + process.argv[1]) {
  const browser = await launchPhone();
  const R = {};
  try {
    const { page, logs } = await openPhone(browser);
    R.info = await q(page, 'probe', { info: 1 });
    // before any touch: ask for a sound; the browser must keep it silent
    R.before = await q(page, 'probe', { play: 'res://sound/files/paw_pavement.ogg', mode: 'sample' });
    await wait(1200);
    R.before_au = await au(page, 1100);
    await page.touchscreen.tap(420, 200);
    await wait(600);
    R.after_tap_au = await au(page, 500);
    for (const [k, path, mode] of [['wav', 'res://sound/files/paw_pavement.wav', 'sample'], ['ogg', 'res://sound/files/paw_pavement.ogg', 'sample'], ['mp3', 'res://sound/files/bark_1.mp3', 'sample'],
      ['broken', 'res://sound/files/broken.ogg', 'sample']]) {
      R[k] = await q(page, 'probe', { play: path, mode });
      await wait(500);
      R[k + '_au'] = await au(page, 450);
    }
    // the short song, then the three-minute one: as a Sample (the web default) and as a Stream
    await q(page, 'probe', { worst_reset: 1 });
    R.song3_sample = await q(page, 'probe', { play: 'res://sound/music/song_3min.ogg', mode: 'sample' });
    await wait(1500);
    R.song3_sample_au = await au(page, 1000);
    R.song3_sample_worst = await q(page, 'probe', { worst_reset: 1 });
    await q(page, 'probe', { stop: 1 });
    await wait(300);
    const b0 = await au(page, 100);
    R.song3mp3_stream = await q(page, 'probe', { play: 'res://sound/music/song_3min.mp3', mode: 'stream' });
    await wait(1500);
    R.song3mp3_stream_au = await au(page, 1000);
    R.song3mp3_stream_worst = await q(page, 'probe', { worst_reset: 1 });
    R.song3mp3_stream_new_buffer_mb = +(R.song3mp3_stream_au.buffer_mb - b0.buffer_mb).toFixed(2);
    await q(page, 'probe', { stop: 1 });
    // fetched after the game has started (not in the download): HTTPRequest + load_from_buffer
    await q(page, 'probe', { fetch: 'music/song_3min.ogg', mode: 'stream' });
    for (let i = 0; i < 40; i++) { await wait(250); R.fetch = await q(page, 'probe', { result: 1 }); if (R.fetch.state !== 'fetching') break; }
    await wait(1200);
    R.fetch_au = await au(page, 1000);
    R.fetch_worst = await q(page, 'probe', { worst_reset: 1 });
    await q(page, 'probe', { stop: 1 });
    R.errors = logs.filter(l => /error|warn/i.test(l)).slice(0, 12);
  } finally { await browser.close(); }
  fs.mkdirSync('/tmp/biscuit-scratch-sound', { recursive: true });
  fs.writeFileSync('/tmp/biscuit-scratch-sound/probe.json', JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
}
