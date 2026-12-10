// Writes EQUAL.md from replay.js's JSON: each game's pay, old road and new, moment by moment, and the jar's keys.
'use strict';
const fs = require('fs');
const rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const out = [];
const NAMES = { 'bloom-breaker': 'Bloom Breaker', pong: 'Pong Arena', hues: 'Hues (/satellites/hues/)', 'hues-index': 'Hues (opened as .../hues/index.html)',
  'shell-shuffle': 'Shell Shuffle', 'micro-meadow': 'Think Fast', 'pollen-panic': 'Pollen Panic', 'blooming-words': 'Blooming Words' };
const moments = o => o.out.filter(x => x.paid).map(x => x.t + 's +' + x.paid).join(', ') || '(nothing paid)';
const sum = o => o.out.reduce((s, x) => s + x.paid, 0);
const all = rows.length, ok = rows.filter(r => r.ok).length;
out.push('# Job 341: every corner game pays the same through the one road');
out.push('');
out.push('Made by `scripts/corner-road/replay.js` (node, no browser, no network) and `equal-md.js`, ' + new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC.');
out.push('');
out.push('**Result: ' + ok + ' of ' + all + ' replays equal.** Each replay is played three times: the game\'s OLD helper with the OLD module (base `beam-pass-dec08`), the NEW road (`Sunbeam.pay`) with the NEW module, and OLD for the first half then NEW (the update landing in the middle of a day, the new code reading the jar the old code wrote). Equal means: the same Sunbeams at the same moments, to the unit, the same jar keys byte for byte after every moment, the same run counters, and the new helper\'s own answer (`paid`) adding up to what really landed.');
out.push('');
out.push('What is paid is read where it lands: the guest jar (`sws_pending_sunbeams.amount`) for a guest, the server\'s count (a stand-in `earnHashes`) for a signed-in player. The jar keys compared are every `sw_sb_*`, `pp_pol_sb_day`, `bw_sb_day` and `bw_sb_words`.');
out.push('');
out.push('The five ways each is played: a guest on a fresh day; a guest with 80 of the day\'s 90 already used elsewhere; a guest across UTC midnight (starts 23:58:30); signed in; signed in with 88 of the 90 used and the server failing once.');
out.push('');
for (const g of Object.keys(NAMES)) {
  const rs = rows.filter(r => r.game === g); if (!rs.length) continue;
  out.push('## ' + NAMES[g]);
  out.push('');
  for (const len of ['two', 'ten']) {
    const f = rs.find(r => r.len === len && r.v === 'guest, fresh day');
    out.push('**' + (len === 'two' ? 'Two minutes' : 'Ten minutes') + ', a guest on a fresh day**');
    out.push('');
    out.push('- before (old helper, old module): ' + moments(f.a) + ' = **' + sum(f.a) + '**');
    out.push('- after (Sunbeam.pay, new module): ' + moments(f.b) + ' = **' + sum(f.b) + '**');
    out.push('- jar before: `' + f.a.jar + '`');
    out.push('- jar after: `' + f.b.jar + '`');
    out.push('');
  }
  out.push('| length | way of playing | old | new | old then new | equal |');
  out.push('|---|---|---|---|---|---|');
  for (const r of rs) out.push('| ' + (r.len === 'two' ? '2 min' : '10 min') + ' | ' + r.v + ' | ' + sum(r.a) + ' | ' + sum(r.b) + ' | ' + (r.handover ? 'same' : 'DIFFERENT') + ' | ' + (r.ok ? 'yes' : '**NO**') + ' |');
  out.push('');
}
fs.writeFileSync(process.argv[3], out.join('\n') + '\n');
console.log('wrote', process.argv[3], ok + '/' + all);
