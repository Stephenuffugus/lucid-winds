// Node runner for the CAST lane's headless rule tests (no browser): the cat's
// and the people's channels, acts, poses, gaits, costs and a crowd of ten.
// Runs game/cast/test/cast_test.tscn in Godot headless at a fixed 60 fps.
// Usage: node test/cast-rules.mjs [case,case]
// (first: rsync game/ to $BB_SCRATCH/rules and import; test/cast-rules.sh does both; never the build's proj folder)
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-cast') + '/rules';
const only = process.argv[2] ? ['--', '--only=' + process.argv[2]] : [];
const t0 = Date.now();
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '200000', '--path', PROJ, 'res://cast/test/cast_test.tscn', ...only],
  { encoding: 'utf8', timeout: 300000, maxBuffer: 1 << 26 });
const out = (r.stdout || '') + (r.stderr || '');
const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR|Parse Error/.test(l));
let fail = 0;
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  if (!pass) fail++;
  console.log((pass ? 'ok   ' : 'FAIL ') + name.padEnd(16) + JSON.stringify(rest).slice(0, 900));
}
if (!out.includes('DONE')) { console.log('runner did not finish'); fail++; }
if (errors.length) { console.log('engine errors:\n' + [...new Set(errors)].slice(0, 20).join('\n')); fail++; }
console.log(`${results.length - fail}/${results.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
