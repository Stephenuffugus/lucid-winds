// The SOUND lane's rule tests (no browser). Runs game/sound/test/sound_rules.tscn
// in Godot headless, then checks every sound's every variant from its WAV here,
// with its own FFT (not the engine's numbers):
//   length; peak under full scale with no clipping; no steady offset; a soft
//   start and end (no click); the share of energy a small phone speaker plays
//   (300 Hz to 6 kHz); loudness (that band, the loudest 0.1 s) within 3 dB of
//   its class. Plus the paws in step with the stride and the five minute run.
// files, music (brief 109): run in a COPY of the project with test files made in code
// (test/sound-test-files.mjs; the Ogg/MP3 ones if Blender made them before) dropped
// into sound/files/ and sound/music/: never in the game's own folders.
// Usage: node test/sound-rules.mjs [bake,paws,board,files,music,run]   (tools/check.sh 1 first)
import { spawnSync } from 'child_process';
import fs from 'fs';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const SCR = process.env.BB_SCRATCH || '/tmp/biscuit-scratch-sound';
const PROJ = process.env.BB_PROJ || SCR + '/proj';   // BB_PROJ: a frozen copy for a long run
const WAV = SCR + '/wav/';
const only = process.argv[2] || 'bake,paws,board,files,music';   // 'run' alone: five real minutes
const t0 = Date.now();
// the run case is real time (no --fixed-fps), the others fixed at 60 frames a second
const REAL = ['run', 'steps10', 'pitch', 'mix8', 'beds', 'evening'];   // real time: a sound lasts as long in game time as to the ear
const fixed = only.split(',').some(c => REAL.includes(c)) ? [] : ['--fixed-fps', '60'];
const mainCases = only.split(',').filter(c => c !== 'files' && c !== 'music');
const fileCases = only.split(',').filter(c => c === 'files' || c === 'music');
let out = '';
if (mainCases.length) {
  const r = spawnSync(GODOT, ['--headless', ...fixed, '--quit-after', '60000', '--path', PROJ, 'res://sound/test/sound_rules.tscn', '--', '--only=' + mainCases.join(',')],
    { encoding: 'utf8', timeout: 560000, maxBuffer: 1 << 27 });
  out += (r.stdout || '') + (r.stderr || '');
}
if (fileCases.length) {
  const TF = SCR + '/testfiles', PF = SCR + '/projf';
  const here = new URL('.', import.meta.url).pathname;
  spawnSync('node', [here + 'sound-test-files.mjs', TF], { encoding: 'utf8' });
  // the game's own folder (its import cache kept in the copy), then the test files on top
  spawnSync('rsync', ['-a', '--delete', '--exclude', '.godot/', here + '../game/', PF + '/'], { encoding: 'utf8' });
  const pick = (stem, exts) => exts.map(e => `${TF}/${stem}.${e}`).find(p => fs.existsSync(p));
  const put = (src, dst) => fs.copyFileSync(src, dst);
  fs.mkdirSync(PF + '/sound/files', { recursive: true }); fs.mkdirSync(PF + '/sound/music', { recursive: true });
  put(pick('paw_pavement', ['ogg', 'wav']), PF + '/sound/files/paw_pavement.' + pick('paw_pavement', ['ogg', 'wav']).split('.').pop());
  for (const [k, exts] of [[1, ['wav']], [2, ['mp3', 'wav']], [3, ['ogg', 'wav']]]) { const s = pick('bark_' + k, exts); put(s, `${PF}/sound/files/bark_${k}.${s.split('.').pop()}`); }
  put(TF + '/broken.ogg', PF + '/sound/files/growl.ogg');
  const br = pick('song_short', ['ogg', 'wav']); put(br, PF + '/sound/files/breeze.' + br.split('.').pop());
  put(br, PF + '/sound/files/air_sound_rules.' + br.split('.').pop());   // the bed of the place "sound_rules"

  const sa = pick('song_short', ['ogg', 'wav']), sb = pick('song_short', ['mp3', 'wav']);
  put(sa, PF + '/sound/music/song_a.' + sa.split('.').pop()); put(sb, PF + '/sound/music/song_b.' + sb.split('.').pop());
  spawnSync(GODOT, ['--headless', '--path', PF, '--import'], { encoding: 'utf8', timeout: 300000, maxBuffer: 1 << 26 });
  const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '60000', '--path', PF, 'res://sound/test/sound_rules.tscn', '--', '--only=' + fileCases.join(',')],
    { encoding: 'utf8', timeout: 300000, maxBuffer: 1 << 27 });
  out += (r.stdout || '') + (r.stderr || '');
}
const lines = out.split('\n');
const results = lines.filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const sounds = lines.filter(l => l.startsWith('SOUND ')).map(l => JSON.parse(l.slice(6)));
// the broken test file's own load error is expected (it is the point of the case)
const errors = lines.filter(l => /SCRIPT ERROR|^ERROR/.test(l) && !/growl\.ogg|No loader found for resource|resources still in use at exit/.test(l));   // the last: a quit-time leak note, seen once, not a script error
let fail = 0, n = 0;
const ok = (pass, name, rest) => { n++; if (!pass) fail++; console.log((pass ? 'ok   ' : 'FAIL ') + name.padEnd(26) + JSON.stringify(rest)); };

function readWav(p) {
  const b = fs.readFileSync(p);
  let off = 12, rate = 22050, data = null;
  while (off < b.length - 8) {
    const id = b.toString('ascii', off, off + 4), sz = b.readUInt32LE(off + 4);
    if (id === 'fmt ') rate = b.readUInt32LE(off + 12);
    if (id === 'data') { data = b.subarray(off + 8, off + 8 + sz); break; }
    off += 8 + sz + (sz & 1);
  }
  const x = new Float64Array(data.length / 2);
  for (let i = 0; i < x.length; i++) x[i] = data.readInt16LE(i * 2) / 32768;
  return { x, rate };
}
function fft(re, im) {
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) { let bit = N >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= N; len <<= 1) {
    const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < N; i += len) { let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
}
function analyse({ x, rate }, loop) {
  const n = x.length;
  let pk = 0, sum = 0, clip = 0;
  for (const v of x) { pk = Math.max(pk, Math.abs(v)); sum += v; if (Math.abs(v) >= 0.999) clip++; }
  const ms1 = Math.max(1, Math.round(rate * 0.001));
  let s0 = 0, s1 = 0;
  for (let i = 0; i < ms1; i++) { s0 = Math.max(s0, Math.abs(x[i])); s1 = Math.max(s1, Math.abs(x[n - 1 - i])); }
  let N = 1; while (N < n) N <<= 1;
  const re = new Float64Array(N), im = new Float64Array(N); re.set(x); fft(re, im);
  let eAll = 0, eBand = 0;
  for (let k = 1; k < N / 2; k++) { const f = k * rate / N, e = re[k] * re[k] + im[k] * im[k]; eAll += e; if (f >= 300 && f <= 6000) eBand += e; }
  // the band alone, back in time, for loudness (loudest 0.1 s, RMS)
  for (let k = 0; k < N; k++) { const f = Math.min(k, N - k) * rate / N; if (f < 300 || f > 6000) { re[k] = 0; im[k] = 0; } }
  for (let k = 0; k < N; k++) im[k] = -im[k];
  fft(re, im);
  const w = Math.round(rate * 0.1), hop = Math.round(rate * 0.025);
  let best = 0;
  for (let i0 = 0; ; i0 += hop) { const i1 = Math.min(i0 + w, n); let s = 0; for (let i = i0; i < i1; i++) { const v = re[i] / N; s += v * v; } best = Math.max(best, s / w); if (i1 >= n) break; }
  // STEP 10 (his note: "a lot of the sound effects were not good"): three measures of a bad sound.
  const m3 = measures3(x, rate);
  return { ...m3, len: +(n / rate).toFixed(3), peak: +pk.toFixed(3), clip, dc: +(sum / n).toFixed(5), start: +(s0 / pk).toFixed(3), end: +(s1 / pk).toFixed(3),
    seam: loop ? +(Math.abs(x[0] - x[n - 1]) / Math.max(...Array.from({ length: n - 1 }, (_, i) => Math.abs(x[i + 1] - x[i])))).toFixed(3) : null, band: +(eBand / Math.max(eAll, 1e-12)).toFixed(3), loud: +(10 * Math.log10(Math.max(best, 1e-12))).toFixed(2) };
}

// The three measures (step 10), each from the samples alone:
//  tone:  a BARE TONE. Frames of 32 ms (Hann), the band 300 Hz to 6 kHz; in each frame the share of the
//         band's energy within two bins of its strongest peak (a sine gives about 0.9+, a voice of
//         several harmonics 0.3 to 0.6, noise under 0.1); weighted by each frame's energy.
//  harsh: HARSH between 2 and 5 kHz: the share of the band's energy (300 Hz to 6 kHz) that lies in
//         2 to 5 kHz, where the ear is most sensitive and a phone speaker is loudest.
//  click: a CLICK AT THE START: from the first sample at 5 % of the loudest 1 ms, how fast (ms) the
//         1-ms level climbs to half the loudest (rise_ms), and how much of the first 6 ms of sound lies
//         above 3 kHz (onset_hi). A click is a fast climb AND a bright onset.
export function measures3(x, rate) {
  const n = x.length, F = 512, H = 256;
  const win = Float64Array.from({ length: F }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / F));
  let wsum = 0, tsum = 0;
  for (let i0 = 0; i0 < Math.max(1, n - F / 2); i0 += H) {
    const re = new Float64Array(F), im = new Float64Array(F);
    for (let i = 0; i < F && i0 + i < n; i++) re[i] = x[i0 + i] * win[i];
    fft(re, im);
    const e = new Float64Array(F / 2); let tot = 0, kb = 0, best = -1;
    for (let k = 1; k < F / 2; k++) { const f = k * rate / F; if (f < 300 || f > 6000) continue; e[k] = re[k] * re[k] + im[k] * im[k]; tot += e[k]; if (e[k] > best) { best = e[k]; kb = k; } }
    if (tot <= 1e-12) continue;
    let pk = 0; for (let k = Math.max(1, kb - 2); k <= Math.min(F / 2 - 1, kb + 2); k++) pk += e[k];
    wsum += tot; tsum += tot * pk / tot;
  }
  const tone = wsum > 0 ? tsum / wsum : 0;
  let N = 1; while (N < n) N <<= 1;
  const re = new Float64Array(N), im = new Float64Array(N); re.set(x); fft(re, im);
  let eb = 0, eh = 0;
  for (let k = 1; k < N / 2; k++) { const f = k * rate / N, e = re[k] * re[k] + im[k] * im[k]; if (f >= 300 && f <= 6000) eb += e; if (f >= 2000 && f <= 5000) eh += e; }
  const harsh = eb > 0 ? eh / eb : 0;
  const w = Math.max(2, Math.round(rate * 0.001)), env = new Float64Array(n);
  let acc = 0; for (let i = 0; i < n; i++) { acc += x[i] * x[i]; if (i >= w) acc -= x[i - w] * x[i - w]; env[i] = Math.sqrt(Math.max(acc, 0) / w); }
  let emax = 0; for (const v of env) emax = Math.max(emax, v);
  let i5 = 0; while (i5 < n && env[i5] < 0.05 * emax) i5++;
  let i50 = i5; while (i50 < n && env[i50] < 0.5 * emax) i50++;
  const rise_ms = (i50 - i5) * 1000 / rate;
  const M = 128, ro = new Float64Array(M), io = new Float64Array(M), L = Math.min(Math.round(rate * 0.006), M, n - i5);
  for (let i = 0; i < L; i++) ro[i] = x[i5 + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / L));
  fft(ro, io);
  let oa = 0, oh = 0; for (let k = 1; k < M / 2; k++) { const f = k * rate / M, e = ro[k] * ro[k] + io[k] * io[k]; oa += e; if (f >= 3000) oh += e; }
  const onset_hi = oa > 0 ? oh / oa : 0;
  return { tone: +tone.toFixed(3), harsh: +harsh.toFixed(3), rise_ms: +rise_ms.toFixed(2), onset_hi: +onset_hi.toFixed(3) };
}
export const BAD3 = { tone: 0.6, harsh: 0.35, rise_ms: 2.5, onset_hi: 0.25 };
export function bad3(a, loop) {
  const r = [];
  if (a.tone > BAD3.tone) r.push('bare tone');
  if (a.harsh > BAD3.harsh) r.push('harsh 2-5 kHz');
  if (!loop && a.rise_ms < BAD3.rise_ms && a.onset_hi > BAD3.onset_hi) r.push('click at the start');
  return r;
}

const table = [];
for (const s of sounds) {
  for (let v = 1; v <= s.variants; v++) {
    const a = analyse(readWav(`${WAV}${s.name}_${v}.wav`), s.loop);
    const reasons = [];
    if (a.peak > 0.95 || a.clip) reasons.push('peak');
    if (Math.abs(a.dc) > 0.002) reasons.push('offset');
    if (!s.loop && (a.start > 0.2 || a.end > 0.2)) reasons.push('click at an end');
    if (s.loop && a.seam > 1.0) reasons.push('loop seam');   // the jump across the seam is no bigger than the biggest jump inside
    if (a.band < 0.6) reasons.push('band');
    if (Math.abs(a.loud - s.target) > 3) reasons.push('loudness');
    if (a.len > 7.5) reasons.push('long');
    // step 10: a made sound that fails one of the three measures is mended, or turned well down
    const b3 = bad3(a, s.loop);
    if (b3.length && !(s.turned <= s.well_down)) reasons.push(...b3);
    table.push({ name: `${s.name}_${v}`, group: s.group, cls: s.class, target: s.target, turned: s.turned, mended: s.mended, fails3: b3, ...a, bake_ms: v === 1 ? +(s.us / 1000).toFixed(1) : null, bad: reasons });
  }
}
if (sounds.length) {
  fs.writeFileSync(SCR + '/sound-table.json', JSON.stringify(table, null, 1));
  const bad = table.filter(t => t.bad.length);
  for (const t of bad) console.log('  bad: ' + t.name + ' ' + t.bad.join(', ') + ' ' + JSON.stringify(t));
  const byCls = {};
  for (const t of table) (byCls[t.cls] ||= []).push(t.loud);
  const spread = Object.fromEntries(Object.entries(byCls).map(([k, v]) => [k, +(Math.max(...v) - Math.min(...v)).toFixed(2)]));
  const bands = table.map(t => t.band).sort((a, b) => a - b);
  const slow = sounds.map(s => [s.name, +(s.us / s.variants / 1000).toFixed(1)]).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const down = [...new Set(table.filter(t => t.fails3.length).map(t => t.name.replace(/_\d+$/, '') + ' ' + t.turned + ' dB'))];
  ok(bad.length === 0, 'every_sound', { three_measures: BAD3, mended: sounds.filter(s => s.mended).length, still_failing_turned_down: down, worst_tone: Math.max(...table.map(t => t.tone)), worst_harsh_not_down: Math.max(...table.filter(t => !(t.turned <= -8)).map(t => t.harsh)), slowest_variant_ms: slow, sounds: sounds.length, buffers: table.length, failing: bad.map(t => t.name), loudness_spread_db_by_class: spread,
    band_share_min: bands[0], band_share_median: bands[bands.length >> 1], longest_s: Math.max(...table.map(t => t.len)) });
}
// ---------------------------------------------------------------- step 10: the offline mixdown
// Every play the engine made (its made buffer: the bake case's WAV of that variant), at its pitch,
// from its start, times its gain frame by frame (the master, its group, the duck, the limiter and
// the distance, as the engine set them), summed in mono at 16 kHz: what the browser sums.
const MIXRATE = 16000;
const wavCache = {};
function mixdown(path) {
  const d = JSON.parse(fs.readFileSync(path, 'utf8'));
  const gains = {};          // id -> [[t, g], ...]
  for (const fr of d.frames) { const t = fr[0]; for (let i = 1; i < fr.length; i++) (gains[fr[i][0]] ||= []).push([t, fr[i][1]]); }
  // the recording starts at its first frame (the engine's clock may have run before it)
  let tStart = Infinity; for (const fr of d.frames) tStart = Math.min(tStart, fr[0]); for (const p of d.plays) tStart = Math.min(tStart, p[3]);
  if (!isFinite(tStart)) tStart = 0;
  for (const id in gains) for (const g of gains[id]) g[0] -= tStart;
  for (const fr of d.frames) fr[0] -= tStart;
  for (const p of d.plays) p[3] -= tStart;
  let tEnd = 0; for (const fr of d.frames) tEnd = Math.max(tEnd, fr[0]);
  const plays = d.plays.filter(p => p[2] > 0);
  for (const p of plays) { const w = wavCache[p[1] + '_' + p[2]] ||= readWav(`${WAV}${p[1]}_${p[2]}.wav`); if (!p[6]) tEnd = Math.max(tEnd, p[3] + w.x.length / w.rate / p[4]); }
  const out = new Float64Array(Math.ceil((tEnd + 0.1) * MIXRATE));
  const layers = {};
  for (const [id, nm, v, t0, pitch, rate, loop] of plays) {
    const w = wavCache[nm + '_' + v], g = gains[id] || [];
    if (!g.length) continue;
    const step = w.rate * pitch / MIXRATE, last = g[g.length - 1][0] + 1 / 60;
    const n0 = Math.floor(t0 * MIXRATE);
    let gi = 0, e = 0;
    for (let n = n0; n < out.length; n++) {
      const t = n / MIXRATE, sp = (n - n0) * step;
      if (loop ? t > last : sp >= w.x.length - 1) break;
      while (gi + 1 < g.length && g[gi + 1][0] <= t) gi++;
      let i = Math.floor(sp), fr = sp - i; if (loop) i %= (w.x.length - 1);
      const v2 = (w.x[i] * (1 - fr) + w.x[i + 1] * fr) * g[gi][1];
      out[n] += v2; e += v2 * v2;
    }
    layers[nm] = (layers[nm] || 0) + e;
  }
  return { x: out, layers, extra: d };
}
function levels(x) {
  const W = MIXRATE; let best = { peak: 0, rms: 0, t: 0 }, clip = 0, peak = 0; const perSec = [];
  for (const v of x) { if (Math.abs(v) >= 1.0) clip++; peak = Math.max(peak, Math.abs(v)); }
  for (let i0 = 0; i0 + 1 <= x.length; i0 += W / 4) { let p = 0, s = 0; const i1 = Math.min(i0 + W, x.length); for (let i = i0; i < i1; i++) { p = Math.max(p, Math.abs(x[i])); s += x[i] * x[i]; }
    const r = Math.sqrt(s / Math.max(1, i1 - i0)); if (i0 % W === 0) perSec.push([+(20 * Math.log10(p + 1e-9)).toFixed(2), +(20 * Math.log10(r + 1e-9)).toFixed(2)]); if (p > best.peak) best = { peak: p, rms: r, t: i0 / W }; if (i1 >= x.length) break; }
  const db = v => +(20 * Math.log10(v + 1e-9)).toFixed(2);
  return { loudest_second_at_s: best.t, loudest_second_peak_dbfs: db(best.peak), loudest_second_rms_dbfs: db(best.rms), peak_dbfs: db(peak), clipped_samples: clip, perSec };
}
function writeWav16(path, x) {
  const b = Buffer.alloc(44 + x.length * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(MIXRATE, 24); b.writeUInt32LE(MIXRATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(path, b);
}
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  let good = pass;
  // the strongest spectral peak (Hann, zero-padded to 65536, parabolic between bins), in Hz
  function peakHz(x, rate) {
    const N = 65536, re = new Float64Array(N), im = new Float64Array(N), L = Math.min(x.length, N);
    for (let i = 0; i < L; i++) re[i] = x[i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / L));
    fft(re, im);
    let kb = 1, best = 0; const m = new Float64Array(N / 2);
    for (let k = 1; k < N / 2; k++) { m[k] = Math.hypot(re[k], im[k]); const f = k * rate / N; if (f >= 150 && f <= 6000 && m[k] > best) { best = m[k]; kb = k; } }
    const a = Math.log(m[kb - 1] + 1e-12), b = Math.log(m[kb] + 1e-12), c = Math.log(m[kb + 1] + 1e-12);
    return (kb + 0.5 * (a - c) / (a - 2 * b + c)) * rate / N;
  }
  if (name === 'steps10') {
    // each paw rendered alone through its recorded gain: its peak (dBFS), its length (ms, above -40 dB
    // of its peak) and its spectral centroid (Hz); grouped by ground and gait
    const d = JSON.parse(fs.readFileSync(`${SCR}/steps10.json`, 'utf8'));
    const gains = {}; for (const fr of d.frames) for (let i = 1; i < fr.length; i++) (gains[fr[i][0]] ||= []).push(fr[i][1]);
    const by = {};
    d.plays.filter(p => p[1].startsWith('paw_')).forEach((p, k) => {
      const [id, nm, v, t0, pitch] = p, lab = d.labels[k]; if (!lab) return;
      const w = readWav(`${WAV}${nm}_${v}.wav`), n = Math.floor(w.x.length / pitch), y = new Float64Array(n), g = (gains[id] || [0])[0];
      for (let j = 0; j < n; j++) { const sp = j * pitch, i = Math.floor(sp), f = sp - i; y[j] = ((w.x[i] || 0) * (1 - f) + (w.x[i + 1] || 0) * f) * g; }
      let pk = 0; for (const q of y) pk = Math.max(pk, Math.abs(q));
      let a = 0, b = n - 1; while (a < b && Math.abs(y[a]) < pk * 0.01) a++; while (b > a && Math.abs(y[b]) < pk * 0.01) b--;
      const N = 4096, re = new Float64Array(N), im = new Float64Array(N); re.set(y.subarray(0, Math.min(n, N))); fft(re, im);
      let num = 0, den = 0; for (let kk = 1; kk < N / 2; kk++) { const e = re[kk] * re[kk] + im[kk] * im[kk], f = kk * w.rate / N; num += e * f; den += e; }
      const key = lab[0] + '/' + lab[1]; (by[key] ||= []).push({ peak: 20 * Math.log10(pk + 1e-9), len: (b - a) * 1000 / w.rate, cen: num / Math.max(den, 1e-12), gait: lab[2] });
    });
    const avg = (a, f) => +(a.reduce((s2, o) => s2 + o[f], 0) / a.length).toFixed(1);
    rest.measured = Object.fromEntries(Object.entries(by).map(([k, a]) => [k, { plays: a.length, peak_dbfs: avg(a, 'peak'), length_ms: avg(a, 'len'), centroid_hz: avg(a, 'cen'), gait_played: a[0].gait }]));
    const M = rest.measured, pv = M['pavement/walk'], gr = M['grass/walk'];
    rest.grounds_differ = { centroid_pct: +((pv.centroid_hz / gr.centroid_hz - 1) * 100).toFixed(1), length_ms: +(gr.length_ms - pv.length_ms).toFixed(1) };
    rest.sneak_under_walk_db = { pavement: +(pv.peak_dbfs - M['pavement/sneak'].peak_dbfs).toFixed(1), grass: +(gr.peak_dbfs - M['grass/sneak'].peak_dbfs).toFixed(1) };
    good = good && Math.abs(rest.grounds_differ.centroid_pct) >= 10 && rest.sneak_under_walk_db.pavement >= 6 && rest.sneak_under_walk_db.grass >= 6;
  }
  if (name === 'pitch') {
    // each play rendered alone at the rate the engine asked of it, its pitch measured from the sound:
    // its strongest spectral peak against the buffer's own; and the gain asked
    const d = JSON.parse(fs.readFileSync(`${SCR}/pitch.json`, 'utf8')); rest.measured = {};
    const gains = {}; for (const fr of d.frames) for (let i = 1; i < fr.length; i++) (gains[fr[i][0]] ||= []).push(fr[i][1]);
    for (const [g, nm] of Object.entries(d.one)) {
      const ps = [], gs = [];
      for (const [id, n2, v, t0, pitch] of d.plays.filter(p => p[1] === nm)) {
        const w = readWav(`${WAV}${n2}_${v}.wav`), n = Math.floor(w.x.length / pitch), y = new Float64Array(n);
        for (let k = 0; k < n; k++) { const sp = k * pitch, i = Math.floor(sp), f = sp - i; y[k] = (w.x[i] || 0) * (1 - f) + (w.x[i + 1] || 0) * f; }
        ps.push(peakHz(y, w.rate) / peakHz(w.x, w.rate)); gs.push(20 * Math.log10((gains[id] || [1])[0]));
      }
      const mn = Math.min(...ps), mx = Math.max(...ps), gmn = Math.min(...gs), gmx = Math.max(...gs);
      rest.measured[g] = { sound: nm, plays: ps.length, pitch_min: +mn.toFixed(4), pitch_max: +mx.toFixed(4), range_pct: +((mx / mn - 1) * 100).toFixed(2), loud_range_db: +(gmx - gmn).toFixed(2) };
      good = good && ps.length === 50 && (mx / mn - 1) >= 0.045 && (mx / mn - 1) <= 0.105;
    }
  }
  if (name === 'mix8') {
    for (const w of ['before', 'after']) { const m = mixdown(`${SCR}/mix8-${w}.json`); const L = levels(m.x); delete L.perSec; rest[w] = L; writeWav16(`${SCR}/mix8-${w}.wav`, m.x);
      // the sum before any clamp, as min and max per millisecond (the WAV is clamped at full scale), for the sheet
      const env = []; for (let i = 0; i < m.x.length; i += 16) { let lo = 0, hi = 0; for (let j = i; j < Math.min(i + 16, m.x.length); j++) { lo = Math.min(lo, m.x[j]); hi = Math.max(hi, m.x[j]); } env.push([+lo.toFixed(4), +hi.toFixed(4)]); }
      fs.writeFileSync(`${SCR}/mix8-${w}-env.json`, JSON.stringify({ levels: L, env })); }
    good = good && rest.after.clipped_samples === 0 && rest.after.peak_dbfs <= -2.5 && rest.before.peak_dbfs > rest.after.peak_dbfs;
  }
  if (name === 'beds') {
    rest.mix = {};
    for (const pt of (process.env.BB_BED_PARTS || 'morning,midday,evening,night,evening_indoors').split(',')) { const m = mixdown(`${SCR}/bed-${pt}.json`); const L = levels(m.x); writeWav16(`${SCR}/bed-${pt}.wav`, m.x);
      fs.writeFileSync(`${SCR}/bed-${pt}-layers.json`, JSON.stringify(m.layers)); rest.mix[pt] = { loudest_second_rms_dbfs: L.loudest_second_rms_dbfs, peak_dbfs: L.peak_dbfs, quiet_seconds: L.perSec.filter(s => s[1] < -60).length }; }
    if (rest.mix.evening_indoors && rest.mix.evening) good = good && rest.mix.evening_indoors.loudest_second_rms_dbfs < rest.mix.evening.loudest_second_rms_dbfs;
  }
  if (name === 'evening') {
    const m = mixdown(`${SCR}/evening.json`); const L = levels(m.x); writeWav16(`${SCR}/evening.wav`, m.x);
    fs.writeFileSync(`${SCR}/evening-level.json`, JSON.stringify(L.perSec)); delete L.perSec; rest.mix = L;
    good = good && L.clipped_samples === 0;
  }
  ok(good, name, rest);
}
if ((out.match(/^DONE$/mg) || []).length < (mainCases.length ? 1 : 0) + (fileCases.length ? 1 : 0)) { console.log('runner did not finish'); fail++; }
if (errors.length) { console.log('engine errors (a fail):\n' + errors.slice(0, 20).join('\n')); fail++; }
console.log(`${n - fail}/${n} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
