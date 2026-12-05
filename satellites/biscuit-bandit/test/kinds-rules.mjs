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
const want = process.argv[2] ? process.argv[2].split(',') : null;
const ownCases = ['kinds_build', 'ginger_exact', 'ground', 'stride_rates', 'moves_kind', 'temper_data', 'cheap_body', 'town_dog_patch', 'town_dog_hello', 'choice_boot', 'choose_scene', 'choose_no_overlap', 'green_second_one', 'dog_hello_side', 'street_example', 'bulldog_build'];
if (!want || want.some(c => ownCases.includes(c))) run('res://kinds/test/kinds_rules.tscn', want ? ['--', '--only=' + want.filter(c => ownCases.includes(c)).join(',')] : []);
// brief 133: the face rules (face_eyes, face_one_skin) from a head-only dump, drawn by the depth-buffered quick look
import { writeFileSync } from 'fs';
const faceCases = ['face_eyes', 'face_one_skin'];
if (!want || want.some(c => faceCases.includes(c))) {
  const dir = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-kinds');
  const ids = ['bulldog', 'collie', 'corgi', 'ginger', 'great_shaggy', 'hound', 'husky', 'mop', 'poodle', 'pug', 'sausage', 'shepherd', 'spaniel', 'spotted', 'terrier', 'tiny_fluffy', 'whippet'];
  writeFileSync(dir + '/faces-rule-spec.json', JSON.stringify(ids.map(k => ({ key: k, id: k, frames: 20, head_only: true, ch: { blink: 0.0 } }))));
  spawnSync(GODOT, ['--headless', '--path', PROJ, 'res://kinds/test/kinds_dump.tscn', '--', '--spec=' + dir + '/faces-rule-spec.json', '--out=' + dir + '/faces-rule.json'], { encoding: 'utf8', timeout: 240000 });
  const here = new URL('.', import.meta.url).pathname;
  const r = spawnSync('python3', [here + 'kinds-face-rules.py', dir + '/faces-rule.json'], { encoding: 'utf8', timeout: 400000, maxBuffer: 1 << 26 });
  const out = (r.stdout || '');
  const res = out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7)));
  for (const x of res) {
    if (want && !want.includes(x.case)) continue;
    total++; if (!x.pass) fail++;
    const { case: name, pass, ...rest } = x;
    console.log((pass ? 'ok   ' : 'FAIL ') + String(name).padEnd(22) + JSON.stringify(rest).slice(0, process.env.KINDS_FULL ? 1e6 : 700));
  }
  if (res.length < 2) { console.log('face rules did not finish: ' + (r.stderr || '').slice(-400)); fail++; total++; }
}
// brief 133: outline_measured: every kind's chooser wall (data "wall" in kinds.gd) is the one the measured table
// (test/kinds-outline-measured.json, a browser run) found best for it, and its outline's median is 1.5 or better.
if (!want || want.includes('outline_measured')) {
  const here = new URL('.', import.meta.url).pathname;
  const fs = await import('fs');
  const tab = JSON.parse(fs.readFileSync(here + 'kinds-outline-measured.json', 'utf8')).kinds;
  const src = fs.readFileSync(here + '../game/kinds/kinds.gd', 'utf8');
  const bad = [], chosen = {};
  for (const [k, row] of Object.entries(tab)) {
    const m = src.match(new RegExp('\\{"id": "' + k + '", "wall": "(\\w+)"'));
    const w = m ? m[1] : '';
    const best = Object.keys(row).reduce((a, b) => (row[a] >= row[b] ? a : b));
    chosen[k] = [w, row[w]];
    if (w !== best || !(row[w] >= 1.5)) bad.push(k);
  }
  const n = Object.keys(tab).length;
  total++; if (bad.length || n !== 18) fail++;
  const worst = Object.entries(chosen).sort((a, b) => a[1][1] - b[1][1])[0];
  console.log((bad.length || n !== 18 ? 'FAIL ' : 'ok   ') + 'outline_measured'.padEnd(22) + JSON.stringify({ kinds: n, bad, worst }));
}
// The DOG lane's reach, jump and control cases with the smallest and the largest kind as the player's dog.
const REACH = 'speeds,one_mouth,loaf_gap_blocked,loaf_gap_turned,empty_gap,platter_gap,sausages_dangle,deliver,sofa_jump,stool_loaf,full_round,kerb_hop,step_hop,paws_up,give,nose,hello_button,quiet_walk';
// A case that fails only on how the body LOOKS (a lower drawn mouth, a shorter nose push) passes
// if what HAPPENED is what happened with today's dog: these keys, compared with today's run.
const OUTCOME = {
  paws_up: r => [r.table && [r.table.carrying, r.table.took_frame], r.counter && [r.counter.carrying, r.counter.took_frame], r.kitchen_table, r.paws_up_at && [r.paws_up_at.accepted, r.paws_up_at.reached, r.paws_up_at.far_refused], r.too_far && r.too_far.carrying],
  nose: r => [r.noses, r.heard, r.far_refused, r.proud],
  // the sneak drops her nose 4 cm on today's dog; on a dog of 0.42 the same pose drops it 4 cm x size.
  // What HAPPENED: quiet, the gaits, the speed, and the nose lower when she sneaks.
  quiet_walk: r => [r.still_quiet, r.quiet_frames_of_80, r.walk_gait, r.walk_speed <= 1.75, r.sneak > 0.3 && r.sneak < 0.5, r.trot_loud_frames_of_50, r.trot_gait, r.stop_quiet, r.bark_quiet, r.after_quiet, r.bark_soft_still, r.bark_soft_moving, r.nose_sneak < r.nose_trot],
};
function reachRun(k, cases) {
  const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', '60000', '--path', PROJ, 'res://kinds/test/kinds_reach.tscn', '--', '--kind=' + k, '--only=' + cases],
    { encoding: 'utf8', timeout: 420000, maxBuffer: 1 << 27 });
  const out = (r.stdout || '') + (r.stderr || '');
  return { done: out.includes('DONE'), results: out.split('\n').filter(l => l.startsWith('RESULT ')).map(l => JSON.parse(l.slice(7))) };
}
if (process.env.KINDS_REACH !== '0' && (!want || want.includes('reach'))) {
  let today = null;
  for (const k of ['tiny_fluffy', 'great_shaggy']) {
    const { done: ran, results } = reachRun(k, REACH);
    const bad = [], looks = [];
    for (const res of results) {
      if (res.pass) continue;
      if (OUTCOME[res.case]) {
        if (!today) today = reachRun('today', Object.keys(OUTCOME).join(',')).results;
        const t = today.find(x => x.case === res.case);
        if (t && JSON.stringify(OUTCOME[res.case](t)) === JSON.stringify(OUTCOME[res.case](res))) { looks.push(res.case); continue; }
      }
      bad.push(res.case);
    }
    const done = ran && results.length === REACH.split(',').length;
    total++;
    const ok = done && bad.length === 0;
    if (!ok) fail++;
    console.log((ok ? 'ok   ' : 'FAIL ') + ('reach_' + k).padEnd(22) + JSON.stringify({ cases: results.length, failed: bad, same_outcome_other_look: looks, finished: done,
      full_round_won: (results.find(x => x.case === 'full_round') || {}).won, stool_loaf: (results.find(x => x.case === 'stool_loaf') || {}).loaf }));
  }
}
console.log(`${total - fail}/${total} passed in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fail ? 1 : 0);
