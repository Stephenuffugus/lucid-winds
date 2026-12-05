// Brief 117's browser proof of the LIMITER in the phone build (the board export, Chrome with the
// phone's touch rule). The level is read at the speaker: an analyser spliced in before the output
// (brief 109's watch), every 50 ms, its peak and the samples past full scale. Checks: eight barks in
// one frame with the limiter OFF, then ON; and whether easing a sound that is ALREADY PLAYING (the
// limiter's way with older voices) reaches the speaker: a steady hum turned down 20 dB mid-play.
// Build: OUT=/tmp/biscuit-scratch-sound/webm test/sound-files-build.sh res://sound/board.tscn
// Serve: BB_SCRATCH=/tmp/biscuit-scratch-sound/webm BB_PORT=8963 tools/serve.sh start
// Run:   BB_PORT=8963 flock -w 1200 /tmp/batch-browser.lock timeout 200 node test/sound-mix-proof.mjs
import { q } from './harness.mjs';
import { AUDIO_WATCH, launchPhone } from './sound-files-probe.mjs';
import { puppeteer, BASE } from './harness.mjs';
const wait = ms => new Promise(r => setTimeout(r, ms));
// the analyser's window at its widest (32768 samples, 0.68 s at 48 kHz): the page reads it only a few
// times a second on this box, so a short window missed most of the sound (the first runs)
const WATCH = AUDIO_WATCH.replace("ctx.__an.fftSize = 2048;", "ctx.__an.fftSize = 32768; A.pk = [];").replace("const buf = new Float32Array(2048);", "const buf = new Float32Array(32768);")
  .replace("A.log.push([Math.round(performance.now()), +Math.sqrt(s / buf.length).toFixed(4), ctx.state]);",
    "A.log.push([Math.round(performance.now()), +Math.sqrt(s / buf.length).toFixed(4), ctx.state]); let p = 0, o = 0; for (const v of buf) { const a = Math.abs(v); if (a > p) p = a; if (a > 1.0) o++; } A.pk.push([Math.round(performance.now()), p, o]); if (A.pk.length > 900) A.pk.shift();")
  .replace("}, 100);", "}, 50);");
const peak = (page, ms) => page.evaluate(ms => { const t = performance.now() - ms; const l = window.__au.pk.filter(e => e[0] >= t); const r = window.__au.log.filter(e => e[0] >= t);
  const p = Math.max(0, ...l.map(e => e[1])); return { peak_dbfs: +(20 * Math.log10(p + 1e-9)).toFixed(2), over_full_samples: l.reduce((s, e) => s + e[2], 0), max_rms: Math.max(0, ...r.map(e => e[1])), reads: l.length }; }, ms);
const browser = await launchPhone();
const R = {};
try {
  const page = await browser.newPage();
  const logs = [];
  page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  await page.evaluateOnNewDocument(WATCH);
  await page.setViewport({ width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true });
  await page.goto(BASE, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.bbFirstFrame || window.bbFailed', { timeout: 150000, polling: 250 });
  await wait(1500);
  await page.touchscreen.tap(110, 88);           // a board button (brief 109's tap): arms the sound (it is "Trot on seven grounds": its ten seconds of paws play under the first measures)
  await wait(2500);
  R.armed = (await q(page, 'board', {})).armed;
  R.quiet = await peak(page, 800);
  await q(page, 'board', { limit: false });
  R.one_bark = await q(page, 'board', { burst: { name: 'bark', n: 1 } });
  await wait(1300);
  R.one = await peak(page, 1250);
  await wait(800);
  R.burst_off = await q(page, 'board', { burst: { name: 'bark', n: 8 } });
  await wait(1300);
  R.off = await peak(page, 1250);
  await wait(800);
  await q(page, 'board', { limit: true });
  R.burst_on = await q(page, 'board', { burst: { name: 'bark', n: 8 } });
  await wait(1300);
  R.on = await peak(page, 1250);
  await wait(800);
  R.hum_start = await q(page, 'board', { level_test: 'start' });
  await wait(1500);
  R.hum_full = await peak(page, 1000);
  R.hum_down = await q(page, 'board', { level_test: 'down' });
  await wait(1500);
  R.hum_after = await peak(page, 1000);
  await q(page, 'board', { level_test: 'stop' });
  R.logs = logs.slice(0, 10);
} finally { await browser.close(); }
const drop = R.hum_full.max_rms > 0 ? +(20 * Math.log10(R.hum_after.max_rms / R.hum_full.max_rms + 1e-9)).toFixed(1) : null;
// the web path's gain: one bark's peak at the speaker against its buffer's peak at the volume asked
const expect1 = R.one_bark.volume_db.length ? 20 * Math.log10(R.one_bark.buffer_peak) + R.one_bark.volume_db[0] : null;
R.web_path_gain_db = expect1 === null ? null : +(R.one.peak_dbfs - expect1).toFixed(2);
const checks = {
  barks_off_louder: R.off.peak_dbfs > R.on.peak_dbfs,
  no_clip_with_limiter: R.on.over_full_samples === 0,
  // it reaches the speaker, but not in full as measured (5 Dec: -13.5 dB and -5.3 dB RMS for about -19 asked, two runs): said so
  a_playing_sound_eased_reaches_the_speaker: drop !== null && drop < -3,
};
console.log(JSON.stringify({ ...R, hum_drop_db: drop, checks }, null, 1));
console.log(Object.values(checks).every(Boolean) ? 'PASS' : 'FAIL');
