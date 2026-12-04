// Node runner for the STREET lane's headless rule tests (no browser): each
// reaction, the paw prints rising and fading, caught, the pat. Runs the REAL
// Node runner for the TOWN lane's headless rule tests (test/town-rules.mjs): the kit placed in town blocks.
// Node runner for the TOWN lane's headless rule tests (test/town-rules.mjs): the kit placed in town blocks.
// Node runner for the TOWN lane's headless rule tests (test/town-rules.mjs): the kit placed in town blocks.
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-town') + '/proj';
const only = process.argv[2] ? ['--', '--only=' + process.argv[2]] : [];
const t0 = Date.now();
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '200000', '--path', PROJ, 'res://town/test/town_test.tscn', ...only],
  { encoding: 'utf8', timeout: 230000, maxBuffer: 1 << 26 });
const out = (r.stdout || '') + (r.stderr || '');
const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR/.test(l));
let fail = 0;
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  if (!pass) fail++;
  console.log((pass ? 'ok   ' : 'FAIL ') + name.padEnd(20) + JSON.stringify(rest).slice(0, 600));
}
if (!out.includes('DONE')) { console.log('runner did not finish'); fail++; }
if (errors.length) { console.log('engine errors:\n' + [...new Set(errors)].slice(0, 20).join('\n')); }
console.log(`${results.length - fail}/${results.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
