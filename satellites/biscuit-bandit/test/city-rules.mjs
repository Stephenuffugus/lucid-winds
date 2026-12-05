// Node runner for the CITY lane's headless rule tests and native timer (no browser):
//   BB_SCRATCH=/tmp/biscuit-scratch-city node test/city-rules.mjs [case,case]
//   node test/city-rules.mjs timer_lift   |   node test/city-rules.mjs timer_ferry
// Copies game/ to the scratch project first (as tools/check.sh does).
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const SCR = process.env.BB_SCRATCH || '/tmp/biscuit-scratch-city';
const PROJ = SCR + '/proj';
const SAT = new URL('..', import.meta.url).pathname;
spawnSync('rsync', ['-a', '--delete', '--exclude', '.godot/', SAT + 'game/', PROJ + '/']);
spawnSync(GODOT, ['--headless', '--path', PROJ, '--import'], { encoding: 'utf8', timeout: 200000 });
const only = process.argv[2] ? ['--', '--only=' + process.argv[2]] : [];
const t0 = Date.now();
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '400000', '--path', PROJ, 'res://city/test/city_test.tscn', ...only],
  { encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26 });
const out = (r.stdout || '') + (r.stderr || '');
const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR/.test(l));
let fail = 0;
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  if (!pass) fail++;
  console.log((pass ? 'ok   ' : 'FAIL ') + name.padEnd(14) + JSON.stringify(rest).slice(0, 1400));
}
if (!out.includes('DONE')) { console.log('runner did not finish'); console.log(out.slice(-3000)); fail++; }
if (errors.length) { console.log('engine errors:\n' + [...new Set(errors)].slice(0, 20).join('\n')); }
console.log(`${results.length - fail}/${results.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
