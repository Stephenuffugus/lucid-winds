// Proof 1: for a caller that never uses pay()/payLine(), the new module behaves as the old one, byte for byte.
'use strict';
const fs = require('fs');
const { makePage, flush } = require('./env.js');
const OLD = fs.readFileSync(process.argv[3] || (__dirname + '/sdk-old.js'), 'utf8');
const NEW = fs.readFileSync(process.argv[2], 'utf8');
const T0 = Date.UTC(2026, 11, 10, 9, 0, 0);
function dumpLS(p){ return JSON.stringify(Array.from(p.ls._m.entries()).filter(([k]) => k !== 'sws_sunbeam_anon_id').sort()); }
async function scenario(src, sc){
  const clock = { t: T0 }; const log = [];
  const p = makePage({ clock, log, framed: sc.framed, signedIn: sc.signedIn, path: sc.path });
  const S = () => p.win.Sunbeam;
  const rec = (k, v) => log.push([k, JSON.stringify(v)]);
  p.run(src, 'sunbeam-sdk.js');
  rec('keys-old-api', Object.keys(S()).filter(k => k !== 'pay' && k !== 'payLine'));
  rec('version', S().VERSION);
  S().onChange(s => rec('change', s));
  try { await S().earn(3, 'x'); } catch (e) { rec('earn-before-init', e.code); }
  rec('init', await S().init({ gameId: sc.game || 'pong' }).then(r => { delete r.anonId; return r; }));
  rec('init2', await S().init({ gameId: 'other' }).then(r => { delete r.anonId; return r; }));
  for (const bad of [0, -1, 2.5, 201, 'x', NaN]) { try { await S().earn(bad); } catch (e) { rec('bad', [String(bad), e.code]); } }
  for (let i = 0; i < 40; i++) {
    clock.t += sc.step || 7000;
    if (i === 25 && sc.rollover) clock.t = Date.UTC(2026, 11, 11, 0, 0, 5);
    const amt = [1, 3, 4, 5, 12, 30][i % 6];
    try { const r = await S().earn(amt, 'g:' + i); rec('earn', [i, amt, r]); } catch (e) { rec('earn-err', [i, e.code]); }
    await flush();
    rec('ls', dumpLS(p)); rec('snap', S()._snapshot());
  }
  try { rec('balance', await S().balance()); } catch (e) { rec('balance-err', e.code); }
  try { rec('claim', await S().claim()); } catch (e) { rec('claim-err', e.code); }
  rec('setShareImage', S().setShareImage(null));
  rec('shareCard', await S().shareCard({ text: 'hi' }));
  rec('scripts', p.win.document._scripts); rec('head-children', p.win.document.head.children.length);
  rec('final-ls', dumpLS(p));
  return log.map(x => x.join(' | ')).join('\n');
}
(async () => {
  const scs = [
    { name: 'guest, ordinary page', game: 'pong' },
    { name: 'guest, framed (postMessage to parent)', framed: true, game: 'hues' },
    { name: 'guest, a UTC day turns over', rollover: true, game: 'bloombreaker' },
    { name: 'guest, minute guard (fast earns)', step: 500, game: 'shell-shuffle' },
    { name: 'signed in (Firebase stand-in, fake earnHashes)', signedIn: 'u123', game: 'micromeadow' },
    { name: 'signed in, framed, day turns over', signedIn: 'u9', framed: true, rollover: true, game: 'pollen-panic' },
  ];
  let bad = 0;
  for (const sc of scs) {
    const a = await scenario(OLD, sc), b = await scenario(NEW, sc);
    const same = a === b;
    if (!same) { bad++; const al = a.split('\n'), bl = b.split('\n'); for (let i = 0; i < Math.max(al.length, bl.length); i++) if (al[i] !== bl[i]) { console.log('  first difference line', i, '\n  old:', al[i], '\n  new:', bl[i]); break; } }
    console.log((same ? 'SAME ' : 'DIFF ') + sc.name + ' (' + a.split('\n').length + ' trace lines, ' + a.length + ' bytes)');
  }
  console.log(bad ? 'MODULE CHANGED FOR OLD CALLERS: ' + bad : 'MODULE UNCHANGED FOR OLD CALLERS: all ' + scs.length + ' scenarios byte-equal');
  process.exit(bad ? 1 : 0);
})();
