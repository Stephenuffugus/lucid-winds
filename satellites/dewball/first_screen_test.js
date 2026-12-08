// Dewball FIRST SCREEN test: the big Roll button and the old save. Run: node first_screen_test.js
// OLD was written by the dewball-v37 build itself (two finished runs, all three switches flipped).
// It must load with every field unchanged, the button must name the world played last, and the
// button must never name a locked world.
var H = require('./node_harness.js');
var OLD = '{"v":2,"lifetimeAbsorbs":6887,"unlockedSkins":["dew","moss","honey","rose","amethyst"],"selectedSkin":"dew","grove":[{"w":"Crumb Country","d":325.5,"s":3,"t":1796514254908},{"w":"Toybox Peaks","d":12,"s":0,"t":1796514255860}],"bestZen":0,"sbDate":"20792","sbToday":10,"worlds":{"w1":{"stars":3,"bestD":325.4649750259932,"keeps":[]},"w2":{"stars":0,"bestD":12,"keeps":[]}},"seen":{"w1":1,"w2":1},"muted":true,"camAssist":true,"invertY":true,"reduceMotion":true,"tutSeen":true}';
var fails = [];
function ok(c, m){ if (!c) fails.push(m); }
function boot(raw){ return H.boot({ seed: 12345, prefill: raw === undefined ? {} : { dewball_save: raw } }); }
function el(D, id){ return D._win.document.getElementById(id); }
var was = JSON.parse(OLD), D = boot(OLD), now = D.save();
Object.keys(was).forEach(function(k){ ok(JSON.stringify(was[k]) === JSON.stringify(now[k]), 'old save field changed: ' + k); });
ok(el(D, 'mRollWorld').textContent === 'Last played: Toybox Peaks', 'old save button: ' + el(D, 'mRollWorld').textContent);
ok(el(D, 'mInvY').textContent === 'Invert Y: On', 'Invert Y label');
ok(el(D, 'mMotion').textContent === 'Reduced motion: On', 'Reduced motion label');
ok(el(D, 'mMute').textContent === 'Sound: Off', 'Sound label');
el(D, 'mRoll').onclick();
ok(D.world() === 'w2', 'the button should start w2, got ' + D.world());
var F = boot();
ok(el(F, 'mRollWorld').textContent === 'Crumb Country', 'fresh button: ' + el(F, 'mRollWorld').textContent);
el(F, 'mRoll').onclick();
ok(F.world() === 'w1' && F.save().lastWorld === 'w1', 'fresh button should start w1 and remember it');
F.start('level', 1);
var again = boot(F._win.localStorage.getItem('dewball_save'));
ok(el(again, 'mRollWorld').textContent === 'Last played: Crumb Country', 'after a reload: ' + el(again, 'mRollWorld').textContent);
var L = boot('{"v":2,"lastWorld":"w5","worlds":{}}');
ok(el(L, 'mRollWorld').textContent === 'Crumb Country', 'a locked last world must fall back: ' + el(L, 'mRollWorld').textContent);
if (fails.length) { console.log('FIRST_SCREEN_FAIL ' + fails.length + '\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('FIRST_SCREEN_PASS old v37 save unchanged (' + Object.keys(was).length + ' fields), button names the last world, never a locked one');
