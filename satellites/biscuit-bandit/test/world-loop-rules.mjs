// The WORLD lane's loop rules (step 10, brief 119), headless, no browser: the page as a phone opens it
// (world_main.gd, its title and place list), the STORY lane's bot through the whole evening both ways with
// the lens checked every frame, Continue, and every drawer place. node test/world-loop-rules.mjs [case,case]
// (first: BB_SCRATCH=/tmp/biscuit-scratch-world tools/check.sh 1 res://world/world.tscn)
import { spawnSync } from 'child_process';
import fs from 'fs';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world') + '/proj';
const only = process.argv[2] ? ['--', '--only=' + process.argv[2]] : [];
const t0 = Date.now();
// its own user:// (the story's save): every headless Godot on this box shares ~/.local/share/godot otherwise
const xdg = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world') + '/xdg-loop-' + process.pid;
fs.mkdirSync(xdg, { recursive: true });
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '2000000', '--path', PROJ, 'res://world/test/world_loop_test.tscn', ...only],
  { encoding: 'utf8', timeout: 2400000, maxBuffer: 1 << 27, env: { ...process.env, XDG_DATA_HOME: xdg } });
fs.rmSync(xdg, { recursive: true, force: true });
const out = (r.stdout || '') + (r.stderr || '');
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, out);   // the whole engine output (DIAG lines)
const results = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
const errors = out.split('\n').filter(l => /SCRIPT ERROR|^ERROR/.test(l) && !/dog_rigged|rigged dog not found/.test(l));
let fail = 0;
for (const res of results) {
  const { case: name, pass, ...rest } = res;
  if (!pass) fail++;
  console.log((pass ? 'ok   ' : 'FAIL ') + name.padEnd(18) + JSON.stringify(rest).slice(0, 1600));
}
if (!out.includes('DONE')) { console.log('runner did not finish'); fail++; }
if (errors.length) { console.log('engine errors:\n' + [...new Set(errors)].slice(0, 20).join('\n')); fail++; }
console.log(`${results.length - fail}/${results.length} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
