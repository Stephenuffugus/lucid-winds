// Step 10's look (WORLD lane, brief 118): the rules that need no browser. Headless, the phone build's world
// scene with --look-rules (world_look.gd _rules): Home in the full look has the contact shadows and the ground
// shade (one mesh each), every greetable and the dog shaded, the vignette under the buttons at a tenth, a part
// of the day fades and ends exactly on the part, the grade is on, night's lamps pool with at most two real
// lights near her and the rim on, the dream comes and goes, the light look is step 9's, the title's camera
// drifts and Play gives the follow camera back.
// Usage: BB_SCRATCH=/tmp/biscuit-scratch-world node test/world-look-rules.mjs   (tools/check.sh 1 res://world/world.tscn first)
import { spawnSync } from 'child_process';
import fs from 'fs';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world') + '/proj';
// a fresh user:// each run (no save: the title's Play then starts the evening, it does not rebuild Home over a save)
const xdg = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world') + '/xdg-look-' + process.pid;
fs.mkdirSync(xdg, { recursive: true });
const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '900', '--path', PROJ, 'res://world/world.tscn', '--', '--place=street', '--look-rules'],
  { encoding: 'utf8', timeout: 300000, maxBuffer: 64 << 20, env: { ...process.env, XDG_DATA_HOME: xdg } });
fs.rmSync(xdg, { recursive: true, force: true });
const out = (r.stdout || '') + (r.stderr || '');
let pass = 0, fail = 0;
for (const l of out.split('\n')) {
  if (l.startsWith('LOOKRULE ok')) { pass++; console.log(l.slice(9)); }
  else if (l.startsWith('LOOKRULE FAIL')) { fail++; console.log(l.slice(9)); }
}
const errs = out.split('\n').filter(l => /SCRIPT ERROR|Parse Error/.test(l));
if (errs.length) { fail++; console.log('FAIL script errors: ' + errs.slice(0, 4).join(' | ')); } else { pass++; console.log('ok   no script errors'); }
if (!out.includes('LOOKRULES DONE')) { fail++; console.log('FAIL the rules did not finish'); }
// brief 129: the cases a browser measures (the drawn picture), read from the last tours' rows in
// $BB_SCRATCH/shots (test/world-look10.mjs tour:night2, tour:reads1..3). Missing rows FAIL as "not measured".
const SH = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world') + '/shots';
const rows = (n) => { try { return JSON.parse(fs.readFileSync(`${SH}/tour-${n}.json`, 'utf8')); } catch (e) { return null; } };
const POOL_MARGIN = 0.12;     // a pool's heart is at least this much brighter (luminance 0..1) than the ground 5 m from it
const n2 = rows('night2');
const pr = n2 && n2.find(r => r.px && r.px.pool !== undefined);
if (!pr) { fail++; console.log('FAIL night: a lamp\'s pool against the ground 5 m off: not measured (run tour:night2)'); }
else {
  const d = pr.px.pool - pr.px.off5;
  const ok = pr.px.pool >= 0 && pr.px.off5 >= 0 && d >= POOL_MARGIN;
  ok ? pass++ : fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} night, from the chase camera ten metres off: the pool ${pr.px.pool} against the ground 5 m from it ${pr.px.off5} (+${d.toFixed(3)}, margin ${POOL_MARGIN})`);
}
const READS_FLOOR = 0.08;     // brief 118's floor: |her - the ring round her| in luminance
const byPart = {};
const byName = {};           // a later tour's row of the same view and part replaces an earlier one (readsM: midday)
for (const n of ['reads1', 'reads2', 'reads3', 'reads4', 'readsM']) for (const r of (rows(n) || [])) {
  if (r.name && r.name.startsWith('h-')) byName[r.name] = r;
}
for (const r of Object.values(byName)) {
  const part = r.name.split('-').pop();
  byPart[part] = byPart[part] || { pass: 0, n: 0, below: [] };
  byPart[part].n++;
  if (Math.abs(r.d) >= READS_FLOOR) byPart[part].pass++; else byPart[part].below.push(`${r.name.slice(2)} ${r.d >= 0 ? '+' : ''}${r.d.toFixed(3)}`);
}
for (const part of ['morning', 'midday', 'evening', 'night']) {
  const b = byPart[part];
  if (!b) { fail++; console.log(`FAIL she reads first at ${part}: not measured (run tour:reads1..4)`); continue; }
  const ok = b.n === 12 && b.pass >= 11;
  ok ? pass++ : fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} she reads first at ${part}: ${b.pass} of ${b.n} views (at least 11 of 12)${b.below.length ? '; below: ' + b.below.join(', ') : ''}`);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
