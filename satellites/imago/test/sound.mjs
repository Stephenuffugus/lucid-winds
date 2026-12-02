// flock /tmp/batch-browser.lock node test/sound.mjs  (server on 127.0.0.1:8995 from satellites/imago, started outside the lock)
// One browser run on the flat window: a short scripted night with the real audio graph, recorded from a tap on its output.
// Waits only in simulation ticks. Measures: nothing before the first touch, the peak, each family voice in its band,
// the knock taps against the picture's beats, and that mute silences everything. Nobody listens here.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8995/';
let pass = 0, fail = 0;
const ok = (v, m) => { if (v) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 180000, timeout: 120000 });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.evaluateOnNewDocument(() => { try { if (!sessionStorage.getItem('cleared')) { localStorage.removeItem('imago.mute.v1'); sessionStorage.setItem('cleared', '1'); } } catch (_) {} });
  const G = (fn, ...a) => page.evaluate(fn, ...a);
  const untilTick = (n) => page.waitForFunction((n) => window.__imago.state().tick >= n, { timeout: 120000, polling: 'raf' }, n);
  const tick = () => G(() => window.__imago.state().tick);
  await page.goto(BASE + 'index.html?new&seed=1&speed=2&flat=1&soundlog', { waitUntil: 'load' });

  // 1. a visitor walks on (a drone would start) and nothing sounds: no touch yet
  await untilTick(700);
  const before = await G(() => ({ graph: !!window.__imagoSound.graph(), orders: window.__imagoSound.debug.orders, visitors: window.__imago.state().visitorIds.length }));
  ok(!before.graph && before.orders === 0 && before.visitors > 0, `nothing sounds before the first touch (graph ${before.graph}, orders ${before.orders}, a visitor on the plain)`);

  // 2. the first touch: on the words in the bottom strip, which do nothing in the game
  const L = await G(() => window.__imago.layout());
  await page.touchscreen.tap(L.W / 2, L.footY + 28);
  await page.waitForFunction(() => { const g = window.__imagoSound.graph(); return g && g.ac.state === 'running'; }, { timeout: 20000, polling: 100 });
  // the recorder: an AudioWorklet on the master output that stamps each block with the context's own time (no extra delay)
  await G(async () => {
    const g = window.__imagoSound.graph(), ac = g.ac;
    const code = `class Rec extends AudioWorkletProcessor { constructor() { super(); this.b = new Float32Array(2048); this.n = 0; this.t = 0; }
      process(ins) { const x = ins[0] && ins[0][0]; if (!x) return true; if (this.n === 0) this.t = currentTime;
        this.b.set(x, this.n); this.n += x.length; if (this.n >= 2048) { this.port.postMessage({ t: this.t, d: this.b.slice(0) }); this.n = 0; } return true; } }
      registerProcessor('rec', Rec);`;
    await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
    const w = new AudioWorkletNode(ac, 'rec'), z = ac.createGain(); z.gain.value = 0;
    window.__rec = []; w.port.onmessage = (e) => window.__rec.push(e.data);
    g.out.connect(w); w.connect(z); z.connect(ac.destination); window.__w = w;
  });
  ok(true, 'the first touch woke the sound; a recorder sits on the master output');

  // 3. a potato at the Usher (aimed where it will be when the throw lands, as the teaching hand does)
  const aimUsher = () => G(() => { const I = window.__imago, S = I.state(); const v = S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk' && v.stack.length)[0]; return v ? I.sim.cellAt(v.x, Math.max(0, v.z - v.speed * (I.sim.FLIGHT + 2))) : -1; });
  await untilTick(900);
  let cell = await aimUsher();
  ok(await G((c) => window.__imago.cmd({ k: 'throw', from: 'sack', cell: c }), cell), `a potato thrown at the Usher (cell ${cell})`);
  // 4. the homecomer knocks with the latch shut for 300 ticks
  await page.waitForFunction(() => window.__imago.state().guests.length > 0, { timeout: 180000, polling: 'raf' });
  const knockFrom = await G(() => ({ tick: window.__imago.state().tick, now: performance.now(), guest: window.__imago.state().guests[0] }));
  await untilTick(knockFrom.tick + 300);
  const knockTo = await G(() => performance.now());
  await G(() => window.__imago.cmd({ k: 'latch', open: true }));
  await page.waitForFunction(() => window.__imago.state().shelf.some((x) => x), { timeout: 60000, polling: 'raf' });
  // 5. thrown back at the Usher
  await page.waitForFunction(() => window.__imago.state().tick >= window.__imago.state().throwReadyAt, { timeout: 60000, polling: 'raf' });
  cell = await aimUsher();
  const slot = await G(() => window.__imago.state().shelf.findIndex((x) => x));
  ok(cell >= 0 && await G((a) => window.__imago.cmd({ k: 'throw', from: a[0], cell: a[1] }), [slot, cell]), `the homecomer thrown back at the Usher (slot ${slot}, cell ${cell})`);
  const t5 = await tick();
  await untilTick(t5 + 200);

  // 6. what the recorder heard
  const R = await G(async (ko) => {
    const rec = window.__rec, S = window.__imagoSound, ac = S.graph().ac;
    let peak = 0; for (const b of rec) for (const x of b.d) { const a = Math.abs(x); if (a > peak) peak = a; }
    const voices = {}; for (const o of S.debug.log) voices[o.voice] = (voices[o.voice] || 0) + 1;
    // the picture's own knock function, read from draw.js, sampled every ms over the waiting window: the tops of the leans
    const src = await (await fetch('src/view/draw.js')).text();
    const knockLean = new Function('return ' + src.match(/function knockLean[\s\S]*?\n}\n/)[0])();
    const g = window.__imago.state().things[ko.guest];
    const beats = []; let p1 = 0, p2 = 0;
    for (let ms = ko.now; ms < ko.end; ms += 1) { const b = knockLean(g.knock, (ms + g.id * 977) % 3600); if (p1 > p2 && p1 >= b && p1 > 0.99) beats.push(ms - 1); p2 = p1; p1 = b; }
    const ts = ac.getOutputTimestamp(), toA = (ms) => ts.contextTime + (ms - ts.performanceTime) / 1000;
    // onsets in the recording: energy of the first difference (the dry taps are bright, the drones are dark), 2 ms frames
    const sr = ac.sampleRate, fr = Math.round(sr * 0.002), env = [];
    for (const b of rec) for (let i = 0; i + fr <= b.d.length; i += fr) { let e = 0; for (let j = i + 1; j < i + fr; j++) { const d = b.d[j] - b.d[j - 1]; e += d * d; } env.push({ t: b.t + i / sr, e }); }
    const onsets = [];
    for (let i = 10; i < env.length; i++) { let m = 0; for (let j = i - 10; j < i; j++) m += env[j].e; m /= 10; if (env[i].e > 1e-4 && env[i].e > 6 * m && (!onsets.length || env[i].t - onsets[onsets.length - 1] > 0.06)) onsets.push(env[i].t); }
    const lead = 0.25; // the window's first knock cycle may begin before the recorder is told; skip the first 250 ms
    const errs = beats.filter((ms) => ms > ko.now + lead * 1000).map((ms) => { const a = toA(ms); let best = 9; for (const o of onsets) if (Math.abs(o - a) < Math.abs(best)) best = o - a; return best * 1000; });
    const taps = S.debug.taps.filter((x) => x.perf >= ko.now && x.perf < ko.end);
    const schedErr = taps.map((x) => Math.min(...beats.map((b) => Math.abs(b - x.perf))));
    return { peak, voices, seconds: rec.length * 2048 / sr, beats: beats.length, taps: taps.length, errs, schedErr: Math.max(0, ...schedErr), dropped: S.live.dropped, orders: S.debug.orders, sr };
  }, { now: knockFrom.now, end: knockTo, guest: knockFrom.guest });
  console.log('     recorded ' + R.seconds.toFixed(1) + ' s (AudioWorklet tap) at ' + R.sr + ' Hz; orders ' + R.orders + '; voices ' + JSON.stringify(R.voices) + '; melodic dropped by the live cap ' + R.dropped);
  ok(R.peak > 0.01 && R.peak < 0.9, `the peak stays under 0.9 (${R.peak.toFixed(3)})`);
  const absE = R.errs.map(Math.abs).sort((a, b) => a - b);
  console.log('     knock: ' + R.beats + ' picture beats, ' + R.taps + ' taps scheduled (worst schedule error ' + R.schedErr.toFixed(1) + ' ms); heard onset minus beat (ms): ' + R.errs.map((x) => x.toFixed(0)).join(' '));
  ok(R.beats >= 3 && R.taps >= R.beats - 1 && R.schedErr <= 30, `every knock tap is scheduled on a picture beat (${R.taps} taps for ${R.beats} beats, worst ${R.schedErr.toFixed(1)} ms)`);
  ok(absE.length >= 3 && absE[absE.length - 1] <= 30, `every heard tap lands within 30 ms of the picture's beat (median ${absE[absE.length >> 1].toFixed(1)} ms, worst ${absE[absE.length - 1].toFixed(1)} ms)`);

  // 7. each family voice that played, rendered alone offline at the note it played: energy in its own band
  const B = await G(async () => {
    const M = await import('./src/audio/sound.js'), S = window.__imagoSound, out = {};
    for (const v of ['tuber', 'fish', 'plant', 'walker', 'egg', 'bone', 'tap']) {
      const o = S.debug.log.find((x) => x.voice === v); if (!o) continue;
      const sr = 44100, N = 16384, ac = new OfflineAudioContext(1, N, sr), G = M.buildGraph(ac);
      M.playOrder(G, { voice: v, note: o.note, dur: o.dur, gain: o.gain }, 0.01, { drones: new Map(), mel: [], dropped: 0 });
      const d = (await ac.startRendering()).getChannelData(0);
      // energy by frequency (a plain DFT over 4096 samples, bins to 8 kHz)
      const n = 4096, s0 = 200, band = M.BANDS[v]; let inB = 0, all = 0;
      for (let k = 1; k < n / 2 && k * sr / n < 8000; k++) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const w = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n), x = d[s0 + i] * w, a = 2 * Math.PI * k * i / n; re += x * Math.cos(a); im -= x * Math.sin(a); } const e = re * re + im * im, f = k * sr / n; all += e; if (f >= band[0] && f <= band[1]) inB += e; }
      out[v] = { note: o.note, band, share: inB / (all || 1) };
    }
    return out;
  });
  for (const [v, b] of Object.entries(B)) ok(b.share > 0.6, `${v} (MIDI ${b.note}) puts ${(100 * b.share).toFixed(0)}% of its energy in ${b.band[0]}-${b.band[1]} Hz`);
  ok(['tuber', 'fish', 'plant', 'walker', 'egg'].every((v) => B[v]), 'the night triggered tuber, fish, plant, walker and egg (' + Object.keys(B).join(', ') + ')');

  // 8. mute: tap the speaker; then a night goes on and nothing is heard; the choice is remembered
  const r = await G(() => window.__imagoSound.muteRect());
  await page.touchscreen.tap(r.x + r.w / 2, r.y + r.h / 2);
  const m0 = await G(() => ({ muted: window.__imagoSound.muted(), rec: window.__rec.length, orders: window.__imagoSound.debug.orders, stored: localStorage.getItem('imago.mute.v1'), panel: window.__imago.panel() }));
  const t8 = await tick();
  await untilTick(t8 + 240);
  const m1 = await G((from) => { const g = window.__imagoSound.graph(); let pk = 0; for (const b of window.__rec.slice(from)) for (const x of b.d) pk = Math.max(pk, Math.abs(x)); return { state: g.ac.state, orders: window.__imagoSound.debug.orders, recAfter: window.__rec.length, gain: g.master.gain.value, pk }; }, m0.rec + 2);
  console.log('     muted: ' + JSON.stringify(m0) + ' then ' + JSON.stringify(m1));
  ok(m0.muted && m0.stored === '1' && !m0.panel, 'the speaker mutes, the choice is stored, and the touch went no further');
  ok(m1.orders === m0.orders && m1.state === 'suspended' && m1.gain === 0 && m1.pk === 0, `mute silences everything (context ${m1.state}, ${m1.orders - m0.orders} new orders, master ${m1.gain}, peak since ${m1.pk})`);
  await page.reload({ waitUntil: 'load' });
  ok(await G(() => window.__imagoSound.muted()), 'the mute is remembered after a reload');
  ok(errors.length === 0, 'no page error' + (errors.length ? ': ' + errors.join(' | ') : ''));
} finally { await browser.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
