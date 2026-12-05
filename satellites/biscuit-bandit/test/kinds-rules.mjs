// The KINDS lane's headless rule tests (no browser). Build the scratch project first:
//   BB_SCRATCH=/tmp/biscuit-scratch-kinds tools/check.sh 1
// Usage: node test/kinds-rules.mjs [case,case]   (scratch from BB_SCRATCH, default /tmp/biscuit-scratch-kinds)
// Also runs the reach cases (game/kinds/test/kinds_reach.tscn) unless KINDS_REACH=0.
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-kinds') + '/proj';
const t0 = Date.now();
let fail = 0, total = 0;
function run(scene, args) {
  const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '60000', '--path', PROJ, scene, ...args],
    { encoding: 'utf8', timeout: 420000, maxBuffer: 1 << 27 });
  const out = (r.stdout || '') + (r.stderr || '');
  const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
  const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR|Parse Error/.test(l));
  for (const res of results) {
    const { case: name, pass, ...rest } = res;
    total++;
    if (!pass) fail++;
    const s = JSON.stringify(rest);
    console.log((pass ? 'ok   ' : 'FAIL ') + String(name).padEnd(22) + (process.env.KINDS_FULL ? s : s.slice(0, 700)));
  }
  if (!out.includes('DONE')) { console.log(scene + ': runner did not finish'); fail++; total++; }
  if (errors.length) { console.log('engine errors:\n' + errors.slice(0, 20).join('\n')); }
}
const only = process.argv[2] ? ['--', '--only=' + process.argv[2]] : [];
run('res://kinds/test/kinds_rules.tscn', only);
console.log(`${total - fail}/${total} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
