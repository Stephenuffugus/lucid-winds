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
const PROJ = SCR + '/proj';
const WAV = SCR + '/wav/';
const only = process.argv[2] || 'bake,paws,board,files,music';   // 'run' alone: five real minutes
const t0 = Date.now();
// the run case is real time (no --fixed-fps), the others fixed at 60 frames a second
const fixed = only.split(',').includes('run') ? [] : ['--fixed-fps', '60'];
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
const errors = lines.filter(l => /SCRIPT ERROR|^ERROR/.test(l) && !/growl\.ogg|No loader found for resource/.test(l));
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
  return { len: +(n / rate).toFixed(3), peak: +pk.toFixed(3), clip, dc: +(sum / n).toFixed(5), start: +(s0 / pk).toFixed(3), end: +(s1 / pk).toFixed(3),
    seam: loop ? +(Math.abs(x[0] - x[n - 1]) / Math.max(...Array.from({ length: n - 1 }, (_, i) => Math.abs(x[i + 1] - x[i])))).toFixed(3) : null, band: +(eBand / Math.max(eAll, 1e-12)).toFixed(3), loud: +(10 * Math.log10(Math.max(best, 1e-12))).toFixed(2) };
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
    table.push({ name: `${s.name}_${v}`, group: s.group, cls: s.class, target: s.target, ...a, bake_ms: v === 1 ? +(s.us / 1000).toFixed(1) : null, bad: reasons });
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
  ok(bad.length === 0, 'every_sound', { slowest_variant_ms: slow, sounds: sounds.length, buffers: table.length, failing: bad.map(t => t.name), loudness_spread_db_by_class: spread,
    band_share_min: bands[0], band_share_median: bands[bands.length >> 1], longest_s: Math.max(...table.map(t => t.len)) });
}
for (const res of results) { const { case: name, pass, ...rest } = res; ok(pass, name, rest); }
if ((out.match(/^DONE$/mg) || []).length < (mainCases.length ? 1 : 0) + (fileCases.length ? 1 : 0)) { console.log('runner did not finish'); fail++; }
if (errors.length) console.log('engine errors:\n' + errors.slice(0, 20).join('\n'));
console.log(`${n - fail}/${n} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
