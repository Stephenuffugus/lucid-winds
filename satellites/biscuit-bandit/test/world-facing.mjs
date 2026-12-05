// Step 9, the WORLD lane's rules that cannot rot: which way she faces, and the portrait drift.
//   facing    every place in the drawer where the player steers her (Home, Her lunch, Town, Street, Meet the
//             neighbours, Kitchen, Garden), at SECOND ONE: her forward and the lens's forward agree (dot
//             above 0.7), her head is farther from the lens than her middle (the player sees the back of
//             her head), and with the stick held forward one second she moves AWAY from the lens and still
//             agrees. Not covered, with reason: "Sounds" (a board, no dog) and "Meet the dog" (a model
//             stand: no stick, the player drags round her face on purpose).
//   portrait  the chase camera's slow drift to her face never puts the lens behind a solid (STEP8-LOOK 4):
//             her still for eight seconds in the open garden (the portrait must still come) and three
//             times facing the cat's wall (where it went over the wall at step 8).
// Usage: BB_SCRATCH=/tmp/biscuit-scratch-world node test/world-facing.mjs [facing,portrait]
// (copy and import first: tools/check.sh 1 res://world/world.tscn)
import { spawnSync } from 'child_process';
const GODOT = process.env.GODOT || '/tmp/godot/bin/Godot_v4.7.2-stable_linux.x86_64';
const PROJ = (process.env.BB_SCRATCH || '/tmp/biscuit-scratch-world') + '/proj';
const only = (process.argv[2] || 'facing,portrait').split(',');
const PLACES = ['home', 'corner', 'town', 'street', 'lineup', 'kitchen', 'garden'];
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? 'ok   ' : 'FAIL ') + m); };
const godot = (frames, args) => {
  const r = spawnSync(GODOT, ['--headless', '--fixed-fps', '60', '--quit-after', String(frames), '--path', PROJ, 'res://world/world.tscn', '--', ...args],
    { encoding: 'utf8', timeout: 400000, maxBuffer: 64 << 20 });
  return (r.stdout || '') + (r.stderr || '');
};
const errors = (out) => out.split('\n').filter(l => /SCRIPT ERROR|Parse Error|USER ERROR/.test(l));
if (only.includes('facing')) {
  const out = godot(4000, ['--facing=' + PLACES.join(',')]);
  const rows = out.split('\n').filter(l => l.startsWith('FACING ')).map(l => JSON.parse(l.slice(7)));
  for (const id of PLACES) {
    const r = rows.find(x => x.place === id);
    if (!r || !r.second_one || r.second_one.error) { ok(false, `${id}: measured at second one (${r ? JSON.stringify(r.second_one) : 'no line'})`); continue; }
    const a = r.second_one, b = r.after_push || {};
    ok(a.dot > 0.7, `${id}: second one, her forward . the lens's forward = ${a.dot} (above 0.7; camera ${a.cam})`);
    ok(a.head_farther_m > 0.1, `${id}: second one, her head ${a.head_farther_m} m farther from the lens than her middle`);
    ok(r.moved_m > 0.5 && r.moved_away > 0.7, `${id}: the stick held forward 1 s: she went ${r.moved_m} m, ${r.moved_away} of it away from the lens`);
    ok(b.dot > 0.7 && b.head_farther_m > 0.1, `${id}: after the push, forward . lens ${b.dot}, head ${b.head_farther_m} m farther`);
    if (id === 'lineup') {
      // STEP8-LOOK 2: Meet the neighbours is about faces: at second one a face 40 px tall or more at 844 x 390
      // (heights scale with the screen's height; this headless screen is 1280 x 720, the lens keeps its height)
      const on = (r.faces || []).filter(f => f.on && f.at && Math.abs(f.at[0] - 0.5) * (1280 / 720) / (844 / 390) < 0.5);
      const best = on.reduce((m, f) => f.px > m.px ? f : m, { px: 0 });
      ok(best.px >= 40, `lineup: second one, the biggest face on screen is ${best.role} at ${best.px} px (40 at least)`);
    }
  }
  const e = errors(out); ok(e.length === 0, 'facing: no script errors' + (e.length ? ': ' + e.slice(0, 3).join(' | ') : ''));
}
if (only.includes('portrait')) {
  // [x, z, heading]: the open front garden (the portrait must come), then facing the cat's wall three ways
  // (a fourth value: the lens starts that far round her, as the world's three-quarter start view does)
  const spots = [[2.6, -0.6, -0.3], [3.9, -3.2, -1.5708], [5.3, -3.2, 1.5708], [4.05, -1.5, -1.5708], [2.6, -0.6, -0.3, 0.44], [3.6, -1.0, -0.3, 0.44]];
  const arg = '--portrait=corner:' + spots.map(s => s.join(',')).join(';');
  const out = godot(8000, [arg]);   // brief 119: 20 s for the place to settle, then 12 s a spot (the drift comes after 8 s still)
  const rows = out.split('\n').filter(l => l.startsWith('PORTRAIT ')).map(l => JSON.parse(l.slice(9)));
  ok(rows.length === spots.length, `portrait: ${rows.length} of ${spots.length} spots measured`);
  if (rows[0]) ok(rows[0].front_w_max > 0.9, `portrait: in the open garden the drift to her face still comes (front ${rows[0].front_w_max})`);
  for (const r of rows) ok(r.frames_lens_behind_a_solid === 0, `portrait at ${JSON.stringify(r.spot)}: lens behind a solid ${r.frames_lens_behind_a_solid} frames of 480 (held ${r.held} times, front ${r.front_w_max})`);
  const e = errors(out); ok(e.length === 0, 'portrait: no script errors' + (e.length ? ': ' + e.slice(0, 3).join(' | ') : ''));
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
