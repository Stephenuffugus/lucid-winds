// flock /tmp/batch-browser.lock node test/sound.mjs  (N56=5 or N56=6: night five or six alone, SKIP56=1 without them; ONLY34=1: nights three and four alone; SKIP34=1: the first two passes alone; each fits a three-minute hold of the lock) (server on 127.0.0.1:8995 from satellites/imago, started outside the lock)
// One browser run on the flat window: a short scripted night with the real audio graph, recorded from a tap on its output.
// Waits only in simulation ticks. Measures: nothing before the first touch, the peak, each family voice in its band,
// the knock taps against the picture's beats, and that mute silences everything. Nobody listens here.
import { createRequire } from 'node:module';
const require = createRequire('/workspaces/sws-tools/package.json');
const puppeteer = require('puppeteer');
const BASE = process.env.BASE || 'http://127.0.0.1:8995/';
// fourth pass: BASE=http://127.0.0.1:9010/ PLOTS=/home/codespace/lw-drafts/imago/sound56 N56=5 node test/sound.mjs
let pass = 0, fail = 0;
const ok = (v, m) => { if (v) { pass++; console.log('ok   ' + m); } else { fail++; console.log('FAIL ' + m); } };
const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-gpu'], protocolTimeout: 180000, timeout: 120000 });
try {
  const errors = [];
  if (!process.env.ONLY34 && !process.env.N56) { // sections 1 to 9 (first and second passes)
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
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

  // 9. night two and three (second sound pass), on a fresh page
  {
    const p2 = await browser.newPage();
    await p2.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    p2.on('pageerror', (e) => errors.push(String(e)));
    await p2.evaluateOnNewDocument(() => { try { localStorage.removeItem('imago.mute.v1'); } catch (_) {} });
    const H = (fn, ...a) => p2.evaluate(fn, ...a);
    await p2.goto(BASE + 'index.html?new&seed=1&speed=4&flat=1&soundlog', { waitUntil: 'load' });
    // night one in a jump, a potato from the sack every 300 ticks (so night two has hands), silent: no touch yet
    await H(() => { const I = window.__imago; for (let i = 0; i < 25 && !I.state().over; i++) { I.skip(300); I.cmd({ k: 'throw', from: 'sack', cell: (i * 5 + 3) % 56 }); } I.skip(8000); });
    ok(await H(() => window.__imago.state().over && !window.__imagoSound.graph()), 'night one over in a jump, still silent');
    // the lamp check below also proves the Next night button reached night two
    await H(() => document.getElementById('next').click()); // the page's own Next night button (a command cannot run on a finished night)
    // throw a few more (night three's echoes) and walk up to the first Moth Choir; lamp in its column, four rows down
    await H(() => { const I = window.__imago; for (let i = 0; i < 4; i++) { I.skip(300); I.cmd({ k: 'throw', from: 'sack', cell: (i * 9 + 7) % 56 }); } I.skip(1440 - I.state().tick); });
    ok(await H(() => window.__imago.cmd({ k: 'lamp', cell: 4 * 7 + 2 })), 'night two: the lamp set down at column 2, row 4');
    const L2 = await H(() => window.__imago.layout());
    await p2.touchscreen.tap(L2.W / 2, L2.footY + 28);
    await p2.waitForFunction(() => { const g = window.__imagoSound.graph(); return g && g.ac.state === 'running'; }, { timeout: 20000, polling: 100 });
    // the recorder on the output and a meter on the choir bus, sampled every frame with the choir's solid flag
    await H(async () => {
      const g = window.__imagoSound.graph(), ac = g.ac;
      const code = `class Rec extends AudioWorkletProcessor { constructor() { super(); this.pk = 0; this.n = 0; this.t = 0; }
        process(ins) { const x = ins[0] && ins[0][0]; if (!x) return true; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > this.pk) this.pk = a; }
          this.n += x.length; if (this.n >= 2048) { this.port.postMessage({ t: currentTime, pk: this.pk }); this.n = 0; this.pk = 0; } return true; } }
        registerProcessor('rec2', Rec);`;
      await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
      const w = new AudioWorkletNode(ac, 'rec2'), z = ac.createGain(); z.gain.value = 0;
      window.__pk = []; w.port.onmessage = (e) => window.__pk.push(e.data);
      g.out.connect(w); w.connect(z); z.connect(ac.destination);
      window.__ch = []; const td = new Float32Array(2048), fd = new Float32Array(1024);
      const loop = () => {
        const S = window.__imago.state(), m = S.visitorIds.map((id) => S.visitors[id]).find((v) => v.kind === 'moths' && v.state === 'walk');
        g.meter.getFloatTimeDomainData(td); g.meter.getFloatFrequencyData(fd);
        let e = 0; for (const x of td) e += x * x; let num = 0, den = 0; for (let k = 1; k < fd.length; k++) { const p = Math.pow(10, fd[k] / 10); num += p * k * ac.sampleRate / 2048; den += p; }
        window.__ch.push({ perf: performance.now(), tick: S.tick, solid: m ? !!m.solid : null, rms: Math.sqrt(e / td.length), cen: den ? num / den : 0 });
        if (!S.over) requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
    // let the Moth Choir walk into the light and on to the lamp (polled from here: the page's frames carry on meanwhile)
    const until = async (fn, ms) => { for (let w = 0; w < ms / 500; w++) { if (await H(fn)) return true; await new Promise((r) => setTimeout(r, 500)); } return false; };
    await until(() => { const c = window.__ch; const i = c.findIndex((x) => x.solid); return i >= 0 && c.slice(i).some((x) => x.solid === false || x.solid === null) && c.length > i + 30; }, 120000);
    await new Promise((r) => setTimeout(r, 1500));
    const C = await H(() => {
      const c = window.__ch, on = c.findIndex((x) => x.solid), off = c.findIndex((x, i) => i > on && x.solid !== true);
      const stat = (a, b) => { const s = c.filter((x) => x.perf >= a && x.perf < b); return { rms: s.reduce((q, x) => q + x.rms, 0) / (s.length || 1), cen: s.reduce((q, x) => q + x.cen, 0) / (s.length || 1) }; };
      const T = c[on].perf, U = c[off].perf, dark = stat(T - 600, T - 50), lit = stat(T + 300, Math.min(U, T + 900)), after = stat(U + 400, U + 900);
      const mid = (a, b) => (a + b) / 2;
      const up = c.find((x) => x.perf >= T && x.rms >= mid(dark.rms, lit.rms) && x.cen >= mid(dark.cen, lit.cen));
      const down = c.find((x) => x.perf >= U && x.rms <= mid(after.rms, lit.rms));
      return { dark, lit, after, upMs: up ? up.perf - T : -1, downMs: down ? down.perf - U : -1, litFrames: off - on, leftAs: c[off].solid };
    });
    console.log('     choir: dark ' + JSON.stringify(C.dark) + ' lit ' + JSON.stringify(C.lit) + ' after ' + JSON.stringify(C.after) + '; up in ' + C.upMs.toFixed(0) + ' ms, down in ' + C.downMs.toFixed(0) + ' ms (' + C.litFrames + ' lit frames, then solid=' + C.leftAs + ')');
    ok(C.lit.rms > 2 * C.dark.rms && C.lit.cen > 1.2 * C.dark.cen, 'the Moth Choir is louder and brighter in the light');
    ok(C.upMs >= 0 && C.upMs <= 250, `its level and brightness step up within 250 ms of solid (${C.upMs.toFixed(0)} ms)`);
    ok(C.downMs >= 0 && C.downMs <= 250, `and step down within 250 ms of leaving the light (${C.downMs.toFixed(0)} ms)`);
    // on to night three; a crowded minute with throws every 2 s; the hands' swells against their falls
    await H(() => { window.__imago.skip(8000); document.getElementById('next').click(); });
    const pk0 = await H(() => window.__pk.length);
    const t3 = await H(() => window.__imago.state().tick);
    for (let k = 0; k < 30; k++) {
      await p2.waitForFunction((n) => window.__imago.state().tick >= n, { timeout: 60000, polling: 'raf' }, t3 + k * 60);
      await H((c) => window.__imago.cmd({ k: 'throw', from: 'sack', cell: c }), (k * 11 + 4) % 56);
    }
    await p2.waitForFunction((n) => window.__imago.state().tick >= n, { timeout: 60000, polling: 'raf' }, t3 + 1800);
    const N = await H((from) => {
      const S = window.__imagoSound, pk = Math.max(0, ...window.__pk.slice(from).map((x) => x.pk));
      const sw = S.debug.swells, errs = [];
      for (const f of sw.filter((x) => x.voice === 'fall' && x.peakAt)) errs.push((f.peakAt - f.at) * 1000); // where the swell's peak finally stood, against the fall's own time
      return { pk, errs, swells: sw.filter((x) => x.voice === 'swell').length, joins: sw.filter((x) => x.voice === 'swellJoin').length, voices: S.debug.log.reduce((m, o) => { m[o.voice] = (m[o.voice] || 0) + 1; return m; }, {}), most: Math.max(0, S.live.swells.size) };
    }, pk0);
    console.log('     night three: peak ' + N.pk.toFixed(3) + '; swells ' + N.swells + ', joins ' + N.joins + '; peak minus fall (ms): ' + N.errs.map((x) => x.toFixed(0)).join(' ') + '\n     voices ' + JSON.stringify(N.voices));
    ok(N.errs.length >= 1 && N.errs.every((x) => Math.abs(x) <= 50), `every hand's swell peaks within 50 ms of its fall (${N.errs.length} falls)`);
    ok(N.pk > 0.01 && N.pk < 0.85, `the whole mix stays under 0.85 through a crowded minute of night three (${N.pk.toFixed(3)})`);
    const r2 = await H(() => window.__imagoSound.muteRect());
    await p2.touchscreen.tap(r2.x + r2.w / 2, r2.y + r2.h / 2);
    const q0 = await H(() => window.__pk.length);
    const tq = await H(() => window.__imago.state().tick);
    await p2.waitForFunction((n) => window.__imago.state().tick >= n, { timeout: 60000, polling: 'raf' }, tq + 240);
    const q = await H((from) => ({ state: window.__imagoSound.graph().ac.state, pk: Math.max(0, ...window.__pk.slice(from + 2).map((x) => x.pk)) }), q0);
    ok(q.state === 'suspended' && q.pk === 0, `mute silences the choirs, the hum and the hands too (context ${q.state}, peak ${q.pk})`);
    await p2.close();
  }
  } // end of sections 1 to 9
  // 10. nights three and four (third sound pass), on a fresh page. ONLY34=1 runs this part alone, SKIP34=1 everything but it.
  if (!process.env.SKIP34 && !process.env.N56) {
    const p3 = await browser.newPage();
    await p3.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    p3.on('pageerror', (e) => errors.push(String(e)));
    p3.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await p3.evaluateOnNewDocument(() => { try { localStorage.removeItem('imago.mute.v1'); } catch (_) {} });
    const H = (fn, ...a) => p3.evaluate(fn, ...a);
    const at = (n) => p3.waitForFunction((n) => window.__imago.state().tick >= n, { timeout: 120000, polling: 'raf' }, n);
    await p3.goto(BASE + 'index.html?new&seed=1&speed=2&flat=1&soundlog', { waitUntil: 'load' });
    // nights one and two in a jump, silent (no touch yet), then night three
    for (let n = 0; n < 2; n++) await H(() => { window.__imago.skip(8000); document.getElementById('next').click(); });
    ok(await H(() => window.__imago.state().night === 3 && !window.__imagoSound.graph()), 'night three reached in a jump, still silent');
    // a Walker and an Egg on the plain, and a few Bones near the twins' path for them to reach (the test puts them there)
    await H(async () => {
      const W = await import('./src/sim/world.js'), P = await import('./src/sim/place.js'), S = window.__imago.state();
      window.__seed = {};
      for (const [fam, cell] of [['Walker', 23], ['Egg', 25], ['Bone', 37], ['Bone', 39], ['Plant', 44], ['Bone', 46], ['Bone', 51], ['Plant', 53]]) { const t = W.newThing(S, fam); P.restAt(S, t, cell, true); window.__seed[fam + cell] = t.id; }
    });
    const L3 = await H(() => window.__imago.layout());
    await p3.touchscreen.tap(L3.W / 2, L3.footY + 28);
    await p3.waitForFunction(() => { const g = window.__imagoSound.graph(); return g && g.ac.state === 'running'; }, { timeout: 20000, polling: 100 });
    // the recorder: the peak of every 2048 samples, and the samples themselves while asked (port message 1 / 0)
    await H(async () => {
      const g = window.__imagoSound.graph(), ac = g.ac;
      const code = `class Rec extends AudioWorkletProcessor { constructor() { super(); this.pk = 0; this.n = 0; this.raw = false; this.b = []; this.t = 0; this.port.onmessage = (e) => { this.raw = !!e.data; };}
        process(ins) { const x = ins[0] && ins[0][0]; if (!x) return true; if (this.n === 0) this.t = currentTime; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > this.pk) this.pk = a; }
          if (this.raw) this.b.push(x.slice(0)); this.n += x.length;
          if (this.n >= 2048) { const d = this.raw ? new Float32Array(this.b.length * x.length) : null; if (d) this.b.forEach((c, i) => d.set(c, i * x.length)); this.port.postMessage({ t: this.t, pk: this.pk, d }); this.n = 0; this.pk = 0; this.b = []; } return true; } }
        registerProcessor('rec3', Rec);`;
      await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
      const w = new AudioWorkletNode(ac, 'rec3'), z = ac.createGain(); z.gain.value = 0;
      window.__pk = []; w.port.onmessage = (e) => window.__pk.push(e.data); window.__w3 = w;
      g.out.connect(w); w.connect(z); z.connect(ac.destination);
    });
    // press the Walker, then (when the finger is ready) the Egg: the thump is scheduled within 50 ms of the press
    const pressAt = async (cell) => H((c) => {
      const S = window.__imagoSound, ac = S.graph().ac, P = performance.now(), ts = ac.getOutputTimestamp(), heard = ts.contextTime + (P - ts.performanceTime) / 1000;
      window.__pressMark = { n: S.debug.log.length, heard };
      // a seeded Thing may have walked off its square by now (night six's build runs the dusk on): press where it is
      const St = window.__imago.state(), id = Object.keys(window.__seed).find((k) => k.endsWith(String(c)) && /^(Walker|Egg)/.test(k)), t = id ? St.things[window.__seed[id]] : null;
      if (t && t.owner.k === 'world') c = t.mode === 'rest' ? t.cell : window.__imago.sim.cellAt(t.x, t.z);
      return window.__imago.cmd({ k: 'press', cell: c });
    }, cell);
    const thumpAfter = () => p3.waitForFunction(() => window.__imagoSound.debug.log.slice(window.__pressMark.n).some((o) => o.voice === 'thump'), { timeout: 20000, polling: 'raf' })
      .then(() => H(() => { const ac = window.__imagoSound.graph().ac, l = window.__imagoSound.debug.log.slice(window.__pressMark.n), th = l.find((o) => o.voice === 'thump'), ts = ac.getOutputTimestamp(), tickHeard = ts.contextTime + (th.perf - ts.performanceTime) / 1000;
        return { ms: (th.t - tickHeard) * 1000, fromCmd: (th.t - window.__pressMark.heard) * 1000, voices: l.map((o) => o.voice + (o.note ? '@' + o.note : '')).join(' ') }; }));
    ok(await pressAt(23), 'night three: the finger pressed on the Walker');
    const pw = await thumpAfter();
    const ready = await H(() => window.__imago.state().finger.readyAt);
    await at(ready + 2);
    const kn = await H(() => window.__imagoSound.debug.log.slice(window.__pressMark.n).some((o) => o.voice === 'knuckle'));
    ok(await pressAt(25), 'and on the Egg once the finger was ready');
    const pe = await thumpAfter();
    console.log('     walker press: thump ' + pw.ms.toFixed(1) + ' ms after the tick that pressed (' + pw.fromCmd.toFixed(1) + ' ms after the command, which waits for the next frame); ' + pw.voices + '\n     egg press: thump ' + pe.ms.toFixed(1) + ' ms (' + pe.fromCmd.toFixed(1) + ' from the command); ' + pe.voices);
    ok(pw.ms >= -5 && pw.ms <= 50 && pe.ms >= -5 && pe.ms <= 50, `the thump is scheduled within 50 ms of the tick that pressed (${pw.ms.toFixed(1)}, ${pe.ms.toFixed(1)} ms; from the command ${pw.fromCmd.toFixed(0)}, ${pe.fromCmd.toFixed(0)} ms)`);
    ok(/creak@74/.test(pw.voices) === false && /round@74/.test(pw.voices) && /creak@62/.test(pw.voices) && /sun@74/.test(pe.voices) && /creak@74/.test(pe.voices) && kn, 'the Walker folds to the Egg\'s D5 after a creak on its own D4; the Egg becomes a Yolk Sun; the ready finger knocked once between');
    // a crowded minute of night three: a throw every 2 s at the nearest walking visitor (twins first), so the twins reach
    const aim = () => H(() => { const I = window.__imago, S = I.state(); const vs = S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk' && v.stack.length && v.z < 7 * 65536).sort((a, b) => (b.kind === 'twins') - (a.kind === 'twins') || a.z - b.z); const v = vs[0]; return v ? I.sim.cellAt(v.x, Math.max(0, v.z - v.speed * (I.sim.FLIGHT + 2))) : 20; });
    const crowded = async (label, extra) => {
      const pk0 = await H(() => window.__pk.length), t0 = await H(() => Math.max(window.__imago.state().tick, 1));
      for (let k = 0; k < 30; k++) { await at(t0 + k * 60); const c = await aim(); await H((c) => window.__imago.cmd({ k: 'throw', from: 'sack', cell: c }), c); if (extra) await extra(k); }
      await at(t0 + 1800);
      return H((from) => ({ pk: Math.max(0, ...window.__pk.slice(from).map((x) => x.pk)), voices: window.__imagoSound.debug.log.reduce((m, o) => { m[o.voice] = (m[o.voice] || 0) + 1; return m; }, {}) }), pk0);
    };
    await at(1150); // the first twins walk on at 40 s
    const N3 = await crowded('three', async (k) => { if (k % 4 === 1) { const S = await H(() => { const S = window.__imago.state(); return S.tick >= S.finger.readyAt; }); if (S) await H(() => { const S = window.__imago.state(); const t = S.thingIds.map((id) => S.things[id]).find((x) => x.owner.k === 'world' && x.mode === 'rest' && !x.fix); if (t) window.__imago.cmd({ k: 'press', cell: t.cell }); }); } });
    console.log('     night three crowded minute: peak ' + N3.pk.toFixed(3) + '\n     voices so far ' + JSON.stringify(N3.voices));
    ok(N3.voices.intake >= 1 && N3.voices.twin >= 4, `the Twins reached (intake ${N3.voices.intake || 0}, twin notes ${N3.voices.twin || 0})`);
    ok(N3.pk > 0.01 && N3.pk < 0.85, `the whole mix stays under 0.85 through a crowded minute of night three (${N3.pk.toFixed(3)})`);
    // night four: on to it (the sound stays awake), let the first Tide walk in, pour on it
    await H(() => { window.__imago.skip(8000); }); // a burst while awake (test hook): the end of night three, not measured
    await p3.waitForFunction(() => window.__imago.state().over, { timeout: 60000, polling: 'raf' });
    await H(() => document.getElementById('next').click());
    ok(await H(() => window.__imago.state().night === 4), 'night four');
    await at(960);
    const tideIn = await H(() => { const S = window.__imago.state(); const v = S.visitorIds.map((id) => S.visitors[id]).find((v) => v.kind === 'tide' && v.state === 'walk'); return v ? { id: v.id, live: window.__imagoSound.live.drones.has('v' + v.id), cell: window.__imago.sim.cellAt(v.x, v.z) } : null; });
    ok(tideIn && tideIn.live, 'a Tide walked in and its water sounds ' + JSON.stringify(tideIn));
    // pour two rows in front of it; meter the rain bed's own level each frame
    const pcell = Math.max(0, tideIn.cell - 14);
    await H((c) => {
      window.__imago.cmd({ k: 'pour', cell: c }); window.__rl = [];
      const S = window.__imagoSound, td = new Float32Array(1024); let an = null;
      const loop = () => { const r = S.live.rain; if (r && !an) { an = r.level.context.createAnalyser(); an.fftSize = 1024; r.level.connect(an); }
        let e = 0; if (an) { an.getFloatTimeDomainData(td); for (const x of td) e += x * x; }
        const St = window.__imago.state(); window.__rl.push({ perf: performance.now(), tick: St.tick, rms: Math.sqrt(e / 1024), raining: St.rains.some((q) => q.at <= St.tick && St.tick < q.until) });
        if (window.__rl.length < 3000 && !St.over) requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }, pcell);
    // while it rains and the Tide walks: a knock, played on the live graph through the same voice and bus as a guest's. The bed (the
    // drone bus: visitors' drones, the Tide's water, rain, suns, breaths, captives; ducking included) is recorded raw from its own bus,
    // the knock is rendered alone offline through the same graph; both compared in the knock's band (450 to 6000 Hz)
    await at(await H(() => window.__imago.state().tick + 3));
    const K = await H(async () => {
      const S = window.__imagoSound, G = S.graph(), ac = G.ac, M = await import('./src/audio/sound.js'), S0 = window.__imago.state();
      const raining0 = S0.rains.some((q) => q.at <= S0.tick && S0.tick < q.until), bed0 = !!(S.live.rain && S.live.rain.on);
      const w = new AudioWorkletNode(ac, 'rec3'), z = ac.createGain(); z.gain.value = 0; const got = [];
      w.port.onmessage = (e) => { if (e.data.d) got.push(e.data); }; G.drones.connect(w); w.connect(z); z.connect(ac.destination); w.port.postMessage(1);
      const ts = ac.currentTime + 0.2, tap = { voice: 'tap', note: 69, dur: 0.18, gain: 0.24 }; M.playOrder(G, tap, ts, S.live);
      await new Promise((r) => setTimeout(r, 750)); w.port.postMessage(0); G.drones.disconnect(w);
      const sr = ac.sampleRate, all = new Float32Array(got.reduce((n, b) => n + b.d.length, 0)); let o = 0; for (const b of got) { all.set(b.d, o); o += b.d.length; }
      const t0 = got.length ? got[0].t : 0;
      const bedAt = (t) => { const i = Math.round((t - t0) * sr); return i >= 0 && i + 2048 <= all.length ? all.subarray(i, i + 2048).map((x) => x * 0.7) : null; }; // the master's 0.7
      const off = new OfflineAudioContext(1, 8192, sr), OG = M.buildGraph(off); M.playOrder(OG, tap, 0.01, { drones: new Map(), mel: [], dropped: 0 });
      const td = (await off.startRendering()).getChannelData(0).subarray(Math.round(0.01 * sr), Math.round(0.01 * sr) + 2048);
      const band = (x) => { if (!x) return -1; const n = x.length; let e = 0; for (let k = Math.ceil(450 * n / sr); k <= Math.floor(6000 * n / sr); k++) { let re = 0, im = 0; for (let i = 0; i < n; i++) { const wn = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n), a = 2 * Math.PI * k * i / n; re += x[i] * wn * Math.cos(a); im -= x[i] * wn * Math.sin(a); } e += re * re + im * im; } return e; };
      const St = window.__imago.state();
      return { tap: band(td), under: band(bedAt(ts)), before: band(bedAt(ts - 0.03 - 2048 / sr)), after: band(bedAt(ts + 0.3)), raining: raining0 && St.rains.some((q) => q.at <= St.tick && St.tick < q.until), tide: St.visitorIds.some((id) => St.visitors[id].kind === 'tide' && St.visitors[id].state === 'walk'), rain: bed0 && !!(S.live.rain && S.live.rain.on) };
    });
    const dB = (a, b) => 10 * Math.log10(a / b);
    console.log('     knock in the rain and the Tide (band 450-6000 Hz): knock ' + K.tap.toExponential(2) + '; bed before ' + K.before.toExponential(2) + ' (' + dB(K.tap, K.before).toFixed(1) + ' dB), under the knock ' + K.under.toExponential(2) + ' (' + dB(K.tap, K.under).toFixed(1) + ' dB), after ' + K.after.toExponential(2) + ' (' + dB(K.tap, K.after).toFixed(1) + ' dB); raining ' + K.raining + ' (bed on ' + K.rain + '), tide ' + K.tide);
    ok(K.raining && K.rain && K.tide && K.before > 0 && K.under > 0 && K.after > 0 && Math.min(dB(K.tap, K.before), dB(K.tap, K.under), dB(K.tap, K.after)) >= 6, `a knock in the rain and a Tide stands at least 6 dB over the bed in its band (${dB(K.tap, K.before).toFixed(1)} before, ${dB(K.tap, K.under).toFixed(1)} under, ${dB(K.tap, K.after).toFixed(1)} after)`);
    // the rain ends: its level gone within 700 ms of rainEnd
    await p3.waitForFunction(() => { const r = window.__rl; const i = r.findIndex((x) => x.raining); return i >= 0 && r.slice(i).some((x) => !x.raining) && r[r.length - 1].perf - r.slice(i).find((x) => !x.raining).perf > 1000; }, { timeout: 60000, polling: 500 });
    const RL = await H(() => {
      const r = window.__rl, on = r.filter((x) => x.raining && x.rms > 0), end = r.find((x, i) => i > 0 && !x.raining && r[i - 1].raining);
      const lvl = on.slice(Math.floor(on.length / 3)).reduce((a, x) => a + x.rms, 0) / Math.max(1, on.length - Math.floor(on.length / 3));
      const gone = r.find((x) => x.perf > end.perf && x.rms < lvl * 0.03);
      return { lvl, goneMs: gone ? gone.perf - end.perf : -1, frames: on.length, rainEnd: window.__imagoSound.debug.rain };
    });
    console.log('     rain: level while falling ' + RL.lvl.toFixed(4) + ' rms (' + RL.frames + ' frames), under 3% of it ' + RL.goneMs.toFixed(0) + ' ms after the rain ended');
    ok(RL.lvl > 0.003 && RL.frames >= 3, `rain's bed sounds while it falls (${RL.lvl.toFixed(4)} rms at the bed)`);
    ok(RL.goneMs >= 0 && RL.goneMs <= 700, `and is gone within 700 ms of rainEnd (${RL.goneMs.toFixed(0)} ms)`);
    // a crowded minute of night four: throws every 2 s, a pour whenever the glass is full
    const N4 = await crowded('four', async () => { await H(() => { const I = window.__imago, S = I.state(); if (I.sim.glassFull && I.sim.glassFull(S)) { const v = S.visitorIds.map((id) => S.visitors[id]).find((v) => v.state === 'walk'); I.cmd({ k: 'pour', cell: v ? I.sim.cellAt(v.x, v.z) : 24 }); } }); });
    console.log('     night four crowded minute: peak ' + N4.pk.toFixed(3) + '\n     voices ' + JSON.stringify(N4.voices));
    ok(N4.pk > 0.01 && N4.pk < 0.85, `the whole mix stays under 0.85 through a crowded minute of night four (${N4.pk.toFixed(3)})`);
    const r3 = await H(() => window.__imagoSound.muteRect());
    await p3.touchscreen.tap(r3.x + r3.w / 2, r3.y + r3.h / 2);
    const q0 = await H(() => window.__pk.length), tq = await H(() => window.__imago.state().tick);
    await at(tq + 240);
    const q = await H((from) => ({ state: window.__imagoSound.graph().ac.state, pk: Math.max(0, ...window.__pk.slice(from + 2).map((x) => x.pk)) }), q0);
    ok(q.state === 'suspended' && q.pk === 0, `mute silences nights three and four too (context ${q.state}, peak ${q.pk})`);
    await p3.close();
  }
  // 11 and 12. nights five and six (fourth sound pass), each on a fresh page: N56=5 runs night five alone, N56=6 night six alone
  // (each fits a four-minute hold of the lock); SKIP56=1 runs everything but them. Plots of each crowded minute go to PLOTS.
  for (const NIGHT of [5, 6]) {
    if (process.env.SKIP56 || (process.env.N56 && +process.env.N56 !== NIGHT) || (!process.env.N56 && (process.env.ONLY34 || process.env.SKIP34))) continue;
    const pg = await browser.newPage();
    await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    pg.on('pageerror', (e) => errors.push(String(e)));
    pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await pg.evaluateOnNewDocument(() => { try { localStorage.removeItem('imago.mute.v1'); } catch (_) {} });
    const H = (fn, ...a) => pg.evaluate(fn, ...a);
    const at = (n) => pg.waitForFunction((n) => window.__imago.state().tick >= n, { timeout: 120000, polling: 'raf' }, n);
    await pg.goto(BASE + 'index.html?new&seed=1&speed=2&flat=1&soundlog', { waitUntil: 'load' });
    for (let n = 1; n < NIGHT; n++) await H(() => { window.__imago.skip(8000); document.getElementById('next').click(); });
    ok(await H((N) => window.__imago.state().night === N && !window.__imagoSound.graph(), NIGHT), 'night ' + NIGHT + ' reached in a jump, still silent (no audio graph before the first touch)');
    // a row of six Things (one of each family) on row 4, and a few more on rows 5 and 6 (the test puts them there: the plain is bare at dusk)
    await H(async () => {
      const W = await import('./src/sim/world.js'), P = await import('./src/sim/place.js'), S = window.__imago.state();
      window.__seed = {};
      for (const [fam, cell] of [['Tuber', 28], ['Fish', 29], ['Walker', 30], ['Egg', 32], ['Bone', 33], ['Plant', 34], ['Walker', 36], ['Egg', 38], ['Tuber', 40], ['Bone', 44], ['Plant', 46]]) { const t = W.newThing(S, fam); P.restAt(S, t, cell, true); window.__seed[fam + cell] = t.id; }
    });
    const L5 = await H(() => window.__imago.layout());
    await pg.touchscreen.tap(L5.W / 2, L5.footY + 28);
    await pg.waitForFunction(() => { const g = window.__imagoSound.graph(); return g && g.ac.state === 'running'; }, { timeout: 20000, polling: 100 });
    await H(async () => {
      const g = window.__imagoSound.graph(), ac = g.ac;
      const code = `class Rec extends AudioWorkletProcessor { constructor() { super(); this.pk = 0; this.n = 0; this.raw = false; this.b = []; this.t = 0; this.port.onmessage = (e) => { this.raw = !!e.data; };}
        process(ins) { const x = ins[0] && ins[0][0]; if (!x) return true; if (this.n === 0) this.t = currentTime; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > this.pk) this.pk = a; }
          if (this.raw) this.b.push(x.slice(0)); this.n += x.length;
          if (this.n >= 2048) { const d = this.raw ? new Float32Array(this.b.length * x.length) : null; if (d) this.b.forEach((c, i) => d.set(c, i * x.length)); this.port.postMessage({ t: this.t, pk: this.pk, d }); this.n = 0; this.pk = 0; this.b = []; } return true; } }
        registerProcessor('rec4', Rec);`;
      await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([code], { type: 'application/javascript' })));
      const w = new AudioWorkletNode(ac, 'rec4'), z = ac.createGain(); z.gain.value = 0;
      window.__pk = []; w.port.onmessage = (e) => { if (!e.data.d) window.__pk.push(e.data); };
      g.out.connect(w); w.connect(z); z.connect(ac.destination);
    });
    // a throw every 2 s at the nearest walking visitor, `extra(k)` on each; then the level over the minute, drawn
    const aim = () => H(() => { const I = window.__imago, S = I.state(); const vs = S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk' && v.stack.length && v.z < 7 * 65536).sort((a, b) => a.z - b.z); const v = vs[0]; return v ? I.sim.cellAt(v.x, Math.max(0, v.z - v.speed * (I.sim.FLIGHT + 2))) : 24; });
    const crowded = async (label, extra) => {
      const pk0 = await H(() => window.__pk.length), log0 = await H(() => window.__imagoSound.debug.log.length), t0 = await H(() => Math.max(window.__imago.state().tick, 1));
      for (let k = 0; k < 30; k++) { await at(t0 + k * 60); const c = await aim(); await H((c) => window.__imago.cmd({ k: 'throw', from: 'sack', cell: c }), c); if (extra) await extra(k); }
      await at(t0 + 1800);
      return H(async ({ from, log0, label }) => {
        const pk = window.__pk.slice(from), log = window.__imagoSound.debug.log.slice(log0);
        const max = pk.reduce((m, x) => (x.pk > m.pk ? x : m), { pk: 0, t: 0 });
        const voices = log.reduce((m, o) => { m[o.voice] = (m[o.voice] || 0) + 1; return m; }, {});
        // what sounds at the peak: orders that started in the 0.6 s before it, loudest first; and the beds that were on
        const near = log.filter((o) => o.t <= max.t + 0.05 && o.t + Math.max(0.3, Math.min(2, o.dur || 0)) >= max.t - 0.05 && o.t >= max.t - 2).sort((a, b) => b.gain - a.gain).slice(0, 5).map((o) => o.voice + '@' + o.note + ' ' + (+o.gain).toFixed(3) + ' (' + (o.t - max.t).toFixed(2) + ' s)');
        const L = window.__imagoSound.live, beds = { drones: L.drones.size, rain: !!(L.rain && L.rain.on), gust: !!(L.gust && L.gust.on), jars: L.jars.size };
        // the plot: peak per 2048 samples over the minute, the 0.85 line, the peak marked, gusts / tocks along the bottom
        const c = document.createElement('canvas'); c.width = 900; c.height = 300; const x = c.getContext('2d');
        x.fillStyle = '#14110d'; x.fillRect(0, 0, 900, 300);
        const T0 = pk.length ? pk[0].t : 0, T1 = pk.length ? pk[pk.length - 1].t : 1, X = (t) => 50 + (t - T0) / Math.max(1e-6, T1 - T0) * 830, Y = (v) => 270 - v * 250;
        x.strokeStyle = '#4a4033'; x.lineWidth = 1; for (const v of [0.2, 0.4, 0.6, 0.8]) { x.beginPath(); x.moveTo(50, Y(v)); x.lineTo(880, Y(v)); x.stroke(); }
        x.fillStyle = '#b8a888'; x.font = '12px sans-serif'; for (const v of [0, 0.2, 0.4, 0.6, 0.8]) x.fillText(v.toFixed(1), 14, Y(v) + 4);
        x.strokeStyle = '#c0504a'; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(50, Y(0.85)); x.lineTo(880, Y(0.85)); x.stroke(); x.setLineDash([]); x.fillStyle = '#c0504a'; x.fillText('0.85', 14, Y(0.85) + 4);
        x.strokeStyle = '#d8c48a'; x.lineWidth = 1.2; x.beginPath(); pk.forEach((p, i) => { if (i) x.lineTo(X(p.t), Y(p.pk)); else x.moveTo(X(p.t), Y(p.pk)); }); x.stroke();
        const marks = { tap: '#7fb0d8', gust: '#9fd8a8', inhale: '#9fd8a8', tock: '#e0a060', coin: '#f0e070', weather: '#a0a0ff', creditor: '#d080d0', thud: '#806050' };
        for (const o of log) { const col = marks[o.voice]; if (!col || o.t < T0 || o.t > T1) continue; x.fillStyle = col; x.fillRect(X(o.t) - 1, o.voice === 'tap' ? 276 : o.voice === 'thud' ? 284 : 292, 2, 6); }
        x.fillStyle = '#f2e5c7'; x.beginPath(); x.arc(X(max.t), Y(max.pk), 4, 0, 7); x.fill();
        x.font = '13px sans-serif'; x.fillText('IMAGO night ' + label + ': a crowded minute, the peak of every 2048 samples at the output (peak ' + max.pk.toFixed(3) + ' at ' + (max.t - T0).toFixed(1) + ' s)', 50, 18);
        x.font = '11px sans-serif'; x.fillStyle = '#b8a888'; x.fillText('one game minute (1800 ticks, run at speed 2: ' + (T1 - T0).toFixed(0) + ' s). Below: knocks (blue), thuds (brown), gusts (green), tocks and knocks of wood (orange), coins (yellow)', 50, 34);
        return { pk: max.pk, at: max.t - T0, secs: T1 - T0, voices, near, beds, png: c.toDataURL('image/png') };
      }, { from: pk0, log0, label });
    };
    const fs = await import('node:fs');
    const plot = (R, name) => { const dir = process.env.PLOTS || '/tmp/imago-snd56'; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(dir + '/' + name, Buffer.from(R.png.split(',')[1], 'base64')); return dir + '/' + name; };
    if (NIGHT === 5) {
      // every new voice renders once, alone, offline: no exception, a finite level
      const V = await H(async () => {
        const M = await import('./src/audio/sound.js'), out = {};
        for (const v of ['inhale', 'lift', 'rumble', 'whistle', 'tock', 'knocks', 'seedfall', 'touch', 'flutter', 'sail', 'tic', 'lid', 'coin', 'hiss', 'drop', 'blink', 'rattle']) {
          const off = new OfflineAudioContext(1, 48000, 48000), G = M.buildGraph(off);
          M.playOrder(G, { voice: v, note: 62, at: 0, dur: 0.5, gain: 0.08, rise: true, back: v === 'drop' }, 0.01, { drones: new Map(), mel: [], dropped: 0, glides: new Map() });
          const d = (await off.startRendering()).getChannelData(0); let p = 0; for (const x of d) if (Math.abs(x) > p) p = Math.abs(x); out[v] = +p.toFixed(4);
        }
        return out;
      });
      console.log('     each new voice alone, peak at the output: ' + JSON.stringify(V));
      ok(Object.values(V).every((p) => p > 0.0005 && p < 0.3), 'every new voice of night five and six sounds alone, none loud');
      // a gust along row 4 from the left: the breath drawn in within 50 ms of the tick that blew, the bed metered each frame
      await H(() => {
        window.__gl = []; const S = window.__imagoSound, td = new Float32Array(1024); let an = null;
        const loop = () => { const r = S.live.gust; if (r && !an) { an = r.level.context.createAnalyser(); an.fftSize = 1024; r.level.connect(an); }
          let e = 0; if (an) { an.getFloatTimeDomainData(td); for (const x of td) e += x * x; }
          const St = window.__imago.state(); window.__gl.push({ perf: performance.now(), tick: St.tick, rms: Math.sqrt(e / 1024), on: St.gusts.some((g) => g.at <= St.tick && St.tick < g.until) });
          if (window.__gl.length < 6000 && !St.over) requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
        window.__mark = { n: S.debug.log.length };
        return window.__imago.cmd({ k: 'gust', cell: 28, dir: 3 });
      });
      await pg.waitForFunction(() => window.__imagoSound.debug.log.slice(window.__mark.n).some((o) => o.voice === 'inhale'), { timeout: 20000, polling: 'raf' });
      const gi = await H(() => { const ac = window.__imagoSound.graph().ac, l = window.__imagoSound.debug.log.slice(window.__mark.n), o = l.find((x) => x.voice === 'inhale'), ts = ac.getOutputTimestamp(); return (o.t - (ts.contextTime + (o.perf - ts.performanceTime) / 1000)) * 1000; });
      ok(gi >= -5 && gi <= 50, `the gust sounds within 50 ms of the tick that starts it (${gi.toFixed(1)} ms)`);
      // the six becomings, the glides and the landings: wait for every Thing of the row to land
      await pg.waitForFunction(() => { const S = window.__imago.state(), ids = [28, 29, 30, 32, 33, 34].map((c) => Object.keys(window.__seed).find((k) => k.endsWith(c))).map((k) => window.__seed[k]); return ids.every((id) => S.things[id] && S.things[id].mode !== 'glide') && S.events !== undefined && window.__imagoSound.debug.log.slice(window.__mark.n).filter((o) => o.voice === 'touch').length >= 4; }, { timeout: 30000, polling: 200 });
      await at(await H(() => window.__imago.state().tick + 20));
      const GV = await H(() => { const l = window.__imagoSound.debug.log.slice(window.__mark.n); return { v: l.map((o) => o.voice + (o.note && o.voice !== 'thud' ? '@' + o.note : '')).join(' '), n: l.reduce((m, o) => { m[o.voice] = (m[o.voice] || 0) + 1; return m; }, {}) }; });
      console.log('     the gust along row 4: ' + GV.v.slice(0, 900));
      ok(GV.n.lift >= 1 && GV.n.lift <= 3 && GV.n.touch >= 4 && (GV.n.whistle || 0) >= 1 && (GV.n.flutter || 0) >= 1, 'wind lifts (three at most), a Whistling Finger and the Addresses sound, four landings or more touch down, each with a family note ' + JSON.stringify(GV.n));
      // the bed: on while it blows, gone within 700 ms of until
      await pg.waitForFunction(() => { const r = window.__gl; const i = r.findIndex((x) => x.on); return i >= 0 && r.slice(i).some((x) => !x.on) && r[r.length - 1].perf - r.slice(i).find((x) => !x.on).perf > 1000; }, { timeout: 30000, polling: 300 });
      const GL = await H(() => { const r = window.__gl, on = r.filter((x) => x.on && x.rms > 0), end = r.find((x, i) => i > 0 && !x.on && r[i - 1].on); const lvl = Math.max(...on.map((x) => x.rms)); const gone = r.find((x) => x.perf > end.perf && x.rms < lvl * 0.03); return { lvl, frames: on.length, goneMs: gone ? gone.perf - end.perf : -1 }; });
      console.log('     gust bed: top level ' + GL.lvl.toFixed(4) + ' rms over ' + GL.frames + ' frames; under 3% of it ' + GL.goneMs.toFixed(0) + ' ms after the gust ended');
      ok(GL.lvl > 0.002 && GL.goneMs >= 0 && GL.goneMs <= 700, `the gust's level is there while it blows and gone within 700 ms of until (${GL.goneMs.toFixed(0)} ms)`);
      // a knock during a gust: the drone bus (every bed: drones, rain, gusts, jars) recorded raw from before the gust to after it;
      // its LOUDEST window in the knock's band (450 to 6000 Hz) against the knock rendered alone through the same graph
      await at(await H(() => Math.max(window.__imago.state().breath.readyAt, window.__imago.state().tick) + 2));
      const K = await H(async () => {
        const S = window.__imagoSound, G = S.graph(), ac = G.ac, M = await import('./src/audio/sound.js');
        const w = new AudioWorkletNode(ac, 'rec4'), z = ac.createGain(); z.gain.value = 0; const got = [];
        w.port.onmessage = (e) => { if (e.data.d) got.push(e.data); }; G.drones.connect(w); w.connect(z); z.connect(ac.destination); w.port.postMessage(1);
        window.__imago.cmd({ k: 'gust', cell: 42, dir: 0 });
        await new Promise((r) => setTimeout(r, 60));
        const ts = ac.currentTime + 0.05, tap = { voice: 'tap', note: 69, dur: 0.18, gain: 0.24 }; M.playOrder(G, tap, ts, S.live);
        await new Promise((r) => setTimeout(r, 900)); w.port.postMessage(0); G.drones.disconnect(w);
        const sr = ac.sampleRate, all = new Float32Array(got.reduce((n, b) => n + b.d.length, 0)); let o = 0; for (const b of got) { all.set(b.d, o); o += b.d.length; }
        const off = new OfflineAudioContext(1, 8192, sr), OG = M.buildGraph(off); M.playOrder(OG, tap, 0.01, { drones: new Map(), mel: [], dropped: 0 });
        const td = (await off.startRendering()).getChannelData(0).subarray(Math.round(0.01 * sr), Math.round(0.01 * sr) + 2048);
        const band = (x) => { const n = x.length; let e = 0; for (let k = Math.ceil(450 * n / sr); k <= Math.floor(6000 * n / sr); k += 1) { let re = 0, im = 0; for (let i = 0; i < n; i += 1) { const wn = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n), a = 2 * Math.PI * k * i / n; re += x[i] * wn * Math.cos(a); im -= x[i] * wn * Math.sin(a); } e += re * re + im * im; } return e; };
        let worst = 0, wAt = 0; for (let i = 0; i + 2048 <= all.length; i += 1024) { const e = band(all.subarray(i, i + 2048).map((x) => x * 0.7)); if (e > worst) { worst = e; wAt = i / sr; } }
        const gusts = S.debug.gust.filter((g) => g.at >= (got.length ? got[0].t : 0)).length;
        return { tap: band(td), worst, wAt, secs: all.length / sr, gusts };
      });
      const dB = (a, b) => 10 * Math.log10(a / b);
      console.log('     knock in a gust (band 450-6000 Hz): knock ' + K.tap.toExponential(2) + ', the loudest window of the bed over ' + K.secs.toFixed(2) + ' s ' + K.worst.toExponential(2) + ' at ' + K.wAt.toFixed(2) + ' s (' + dB(K.tap, K.worst).toFixed(1) + ' dB); gust bed switches seen ' + K.gusts);
      ok(K.gusts >= 1 && K.worst > 0 && dB(K.tap, K.worst) >= 6, `a knock during a gust stands at least 6 dB over the bed's loudest moment in its band (${dB(K.tap, K.worst).toFixed(1)} dB)`);
      // a crowded minute of night five from 30 s (the first Weather): throws every 2 s, the breath whenever it is ready, blown from
      // behind the nearest carrying visitor toward the house
      await at(870);
      const N5 = await crowded('five', async () => { await H(() => { const I = window.__imago, S = I.state(); if (S.tick < S.breath.readyAt || S.tools.breath.sat.length) return; const v = S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk' && v.z < 6 * 65536).sort((a, b) => a.z - b.z)[0]; if (!v) return; const c = I.sim.cellAt(v.x, v.z); const r = Math.min(7, Math.floor(c / 7) + 2); I.cmd({ k: 'gust', cell: (c % 7) + 7 * r, dir: 0 }); }); });
      const f5 = plot(N5, 'night5-crowded-minute.png');
      console.log('     night five crowded minute: peak ' + N5.pk.toFixed(3) + ' at ' + N5.at.toFixed(1) + ' s of ' + N5.secs.toFixed(0) + '; at the peak ' + JSON.stringify(N5.near) + ' beds ' + JSON.stringify(N5.beds) + '\n     voices ' + JSON.stringify(N5.voices) + '\n     plot ' + f5);
      ok((N5.voices.weather || 0) >= 1 && (N5.voices.inhale || 0) >= 2 && (N5.voices.rumble || 0) >= 1 && (N5.voices.knocks || 0) >= 1, `The Weather walked in (${N5.voices.weather || 0}), gusts blew (${N5.voices.inhale || 0} breaths), Spuds rolled (${N5.voices.rumble || 0}), Tumblers tumbled (${N5.voices.knocks || 0})`);
      ok(N5.pk > 0.01 && N5.pk < 0.85, `the whole mix stays under 0.85 through a crowded minute of night five (${N5.pk.toFixed(3)})`);
    } else {
      // night six: wind the clock on row 4 (six Things): the tocks rise along the row; then keep a shelf Thing in the jar
      await H(() => { window.__mark = { n: window.__imagoSound.debug.log.length }; window.__imago.cmd({ k: 'clock', row: 4 }); });
      await pg.waitForFunction(() => window.__imagoSound.debug.log.slice(window.__mark.n).filter((o) => o.voice === 'tock').length >= 3, { timeout: 20000, polling: 'raf' });
      const TK = await H(() => window.__imagoSound.debug.log.slice(window.__mark.n).filter((o) => o.voice === 'tock').map((o) => [o.note, +(o.t).toFixed(3)]));
      console.log('     tocks ' + JSON.stringify(TK));
      ok(TK.length >= 3 && TK.every((x, i) => i === 0 || (x[0] > TK[i - 1][0] && x[1] > TK[i - 1][1])), 'the clock: a tock for each Thing of the row, rising low to high, a step apart in time');
      // the jumped nights leave the shelf bare: the test puts a Fish on its first slot (as a homecomer would sit there)
      const slot = await H(async () => { const W = await import('./src/sim/world.js'), S = window.__imago.state(); let i = S.shelf.findIndex((x) => x); if (i < 0) { i = 0; const t = W.newThing(S, 'Fish'); S.shelf[0] = t.id; t.owner = { k: 'shelf', at: 0 }; t.mode = 'wait'; } return i; });
      if (slot >= 0) {
        await H((s) => { window.__mark = { n: window.__imagoSound.debug.log.length }; window.__imago.cmd({ k: 'jar', from: s }); }, slot);
        await pg.waitForFunction(() => window.__imagoSound.debug.log.slice(window.__mark.n).some((o) => o.voice === 'lid'), { timeout: 20000, polling: 'raf' });
        await at(await H(() => window.__imago.state().tick + 10));
        ok(await H(() => window.__imagoSound.live.jars.size === 1), 'the jar: a glass lid, and its Thing hums inside while it is kept');
      } else ok(false, 'the shelf was empty: no jar test');
      // a crowded minute of night six from 30 s (the first Creditor; the first Appetite at 50 s): throws every 2 s, the clock
      // whenever it is wound on the row of the nearest visitor, the jar thrown out half way
      await at(880);
      // the jar's throw waits for the hand AFTER this turn's sack throw: a command is only queued until the next tick, so the hand
      // is read a tick later (read at once, a quiet box can read the old hand, queue both throws in one tick, and the sim then
      // refuses the second: the jar stays shut and nothing pops; red on 4 Dec, green on a busy box whose round trips are slower)
      let JT = null;
      const N6 = await crowded('six', async (k) => { if (k === 15) { const r0 = await H(() => ({ tick: window.__imago.state().tick, ready: window.__imago.state().throwReadyAt })); await at(r0.tick + 1); const ready = await H(() => window.__imago.state().throwReadyAt); await at(ready + 1); const q = await H(() => { const I = window.__imago, S = I.state(); return { tick: S.tick, jar: S.jar, queued: !!S.jar && I.cmd({ k: 'throw', from: 'jar', cell: 24 }) }; }); await at(q.tick + 2); JT = Object.assign({ readAtOnce: r0.ready, readAfterATick: ready, jarAfter: await H(() => window.__imago.state().jar) }, q); return; } await H((k) => { const I = window.__imago, S = I.state(); if (S.tick < S.clock.readyAt || S.clock.sorry || S.tools.clock.sat.length) return; const v = S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk' && v.z < 7 * 65536).sort((a, b) => a.z - b.z)[0]; I.cmd({ k: 'clock', row: v ? Math.floor(I.sim.cellAt(v.x, v.z) / 7) : 4 }); }, k); });
      const f6 = plot(N6, 'night6-crowded-minute.png');
      console.log('     the jar thrown at k 15: ' + JSON.stringify(JT));
      console.log('     night six crowded minute: peak ' + N6.pk.toFixed(3) + ' at ' + N6.at.toFixed(1) + ' s of ' + N6.secs.toFixed(0) + '; at the peak ' + JSON.stringify(N6.near) + ' beds ' + JSON.stringify(N6.beds) + '\n     voices ' + JSON.stringify(N6.voices) + '\n     plot ' + f6);
      ok((N6.voices.creditor || 0) >= 1 && (N6.voices.tock || 0) >= 3 && (N6.voices.pop || 0) >= 1, `a Creditor walked in (${N6.voices.creditor || 0}), the clock tocked (${N6.voices.tock || 0}), the jar popped (${N6.voices.pop || 0}); coins ${N6.voices.coin || 0}, gulps ${N6.voices.gulp || 0}`);
      ok(N6.pk > 0.01 && N6.pk < 0.85, `the whole mix stays under 0.85 through a crowded minute of night six (${N6.pk.toFixed(3)})`);
    }
    const r5 = await H(() => window.__imagoSound.muteRect());
    await pg.touchscreen.tap(r5.x + r5.w / 2, r5.y + r5.h / 2);
    const q0 = await H(() => window.__pk.length), tq = await H(() => window.__imago.state().tick);
    await at(tq + 240);
    const q = await H((from) => ({ state: window.__imagoSound.graph().ac.state, pk: Math.max(0, ...window.__pk.slice(from + 2).map((x) => x.pk)) }), q0);
    ok(q.state === 'suspended' && q.pk === 0, `mute silences night ${NIGHT} too (context ${q.state}, peak ${q.pk})`);
    await pg.close();
  }
  ok(errors.length === 0, 'no page error' + (errors.length ? ': ' + errors.join(' | ') : ''));
} finally { await browser.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
