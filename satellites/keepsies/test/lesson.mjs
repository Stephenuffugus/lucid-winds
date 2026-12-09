/* LESSON (8 Dec 2026): a new player's first shots, end to end in node: the SHIPPED knuckle.js under Chrome's touch events, main.js's own
 * functions by their source text, the real save, practice, beats, rules, physics and render/hand.js. Only the DOM is a stand in.
 * Before: every slow, crooked or late first stroke was no shot (8 of 8), and the practice screen answered it with nothing. */
import { T, makeGame, playTouch, fnSrc, mainSrc } from './inputlab.mjs?v=20261209a';
import { initPhysics, positionOf } from '../src/core/physics.js?v=20261209a';
import { createRinger } from '../src/game/ringer.js?v=20261209a';
import * as SAVE from '../src/meta/save.js?v=20261209a';
import { createCalibration } from '../src/meta/onboarding.js?v=20261209a';
import { createOnboarding, dustyLine } from '../src/meta/beats.js?v=20261209a';
import { createHand } from '../src/render/hand.js?v=20261209a';

let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const node = () => { const a = {}; return { a, kids: [], hidden: false, textContent: '', setAttribute(k, v) { a[k] = String(v); }, removeAttribute(k) { delete a[k]; }, hasAttribute: (k) => k in a, appendChild(c) { this.kids.push(c); } }; };
globalThis.document = { createElementNS: node };
await initPhysics();

/* the first visit of one player. `saved` is what the disk held */
function visit(saved) {
  SAVE.wipe(); if (saved) SAVE.update((s) => saved(s));
  const els = {}, $ = (id) => els[id] || (els[id] = node()), svg = $('hand'); svg.setAttribute('hidden', ''); $('snapCard').hidden = $('toast').hidden = true;
  let touch = null;
  const G = { tuning: T, save: SAVE.load(), screen: 'title', over: false, rig: null, knuckle: { lastStroke: () => touch.G.knuckle.lastStroke(), state: () => ({ bracing: false }) } };
  G.onboard = createOnboarding(T); G.hand = createHand(svg, T.snap.learn.hand);
  const names = ['beginLesson', 'endLesson', 'learning', 'clumsy', 'stillHands', 'updateHand', 'onSnapCancel', 'onAim', 'describe', 'fireBeat', 'say', 'rivalTurn', 'turnBack', 'shootAgain', 'shortRules', 'rivalChat', 'firstMatch', 'startFirstMatch'];
  const F = new Function('G', '$', 'SAVE', 'mayBrace', 'hideAim', 'showSlip', 'matchMedia', 'syncStatues', 'dustyLine', 'buildHouseRules', 'buildAnte', 'beginMatch', 'const CHAT_WAIT = 0.6;' + names.map(n => fnSrc(mainSrc, n)).join('\n') + '\nreturn {' + names.join() + '};')(G, $, SAVE, () => !!G.R && !G.R.state.simulating, () => { }, () => { }, () => ({ matches: false }), () => { G.synced = (G.synced || 0) + 1; }, dustyLine, () => { G.did = 'rules'; }, () => { G.did += ' ante'; }, () => { G.did += ' match at ' + G.onboard.beat().id; });
  /* to rest; `far` is the furthest the shooter got (at rest the game has already put it back for the next try) */
  let far = 0;
  const rest = () => { const id = G.R.shooterTaw().id, a = { ...positionOf(G.R.world, id) }; let k = 0; far = 0;
    while (G.R.state.simulating && k++ < 1500) { G.R.tick(); if (G.R.state.simulating && G.R.world.marbles.has(id)) { const b = positionOf(G.R.world, id); far = Math.max(far, Math.hypot(b.x - a.x, b.z - a.z)); } }
    return k / 120; };
  const ringer = (calib) => { G.R = createRinger({ tuning: T, seed: 20260904, skipLag: calib, bare: calib, forceFirst: 0, houseRules: { slips: true, ringSizeFt: 5 },
    players: calib ? [{ name: 'You', ai: null, tawEntry: 'taw_clearie' }] : [{ name: 'You', ai: null, tawEntry: 'taw_clearie' }, { name: 'Dusty Coyle', ai: 'rookie', tawEntry: 'taw_clearie' }],
    hooks: { onResolve: () => { if (!calib && G.lastShooter === 0) F.fireBeat('brokeTheCross'); } } });
    G.R.doLag(); G.handClean = false; G.hand.tell(null); };
  /* one stroke by touch, from 28 px off the shooter's middle; the aim goes where main.js sends it, pointed up the player's own line */
  const stroke = (deg, len, ms, late) => {
    touch = makeGame({ w: 390, h: 844, phase: 'aim', ringRadius: 0.762, learning: F.learning() }); for (let i = 0; i < 40; i++) touch.frame(1 / 60);
    const t = touch.taw(), a = deg * Math.PI / 180;
    playTouch(touch, (q) => { const f = Math.min(1, Math.max(0, (q - 250) / ms)); return { x: t.x + 20 + Math.sin(a) * len * f, y: t.y + 20 - Math.cos(a) * len * f }; }, 250 + ms + late, { pre: 5 });
    if (touch.cancels.length) { F.onSnapCancel(touch.cancels[0]); return 0; }
    const aim = touch.aims[0], p = positionOf(G.R.world, G.R.shooterTaw().id), az = Math.atan2(-p.x, -p.z); aim.dir = { x: Math.sin(az), y: 0, z: Math.cos(az) };
    F.onAim(aim); return aim;
  };
  const showing = () => { if (F.learning()) { const tw = G.R.tawOnScreen; G.R.tawOnScreen = () => ({ x: 195, y: 600 }); F.updateHand(5000); F.updateHand(5400); G.R.tawOnScreen = tw; } return !svg.hasAttribute('hidden'); };
  return { G, F, $, ringer, rest, far: () => far, stroke, showing, mine: () => svg.kids[0].a.d };
}
const CLUMSY = [30, 140, 900, 500], SNAP = [4, 220, 70, 0];

/* 1. a stranger who only ever pushes */
{
  const v = visit(); v.F.beginLesson(); ok(v.F.learning(), 'a stranger who taps Play is a new player');
  let done; v.G.screen = 'calib'; v.ringer(true);
  v.G.calibrator = createCalibration({ tuning: T, onSay: (t) => { v.$('calibSay').textContent = t; }, onDone: (r) => { done = { r }; } });
  ok(v.showing() && !v.mine(), 'the hand is in the circle before the first touch, with no stroke of theirs yet');
  ok(!v.stroke(0, 0, 100, 0) && v.showing(), 'a tap is no shot and the hand answers it');
  for (let k = 1; k <= 3; k++) {
    const aim = v.stroke(...CLUMSY), s = v.rest(), d = v.far();
    ok(aim && aim.pushed && d > 0.15 && d < 0.45 && v.G.calibrator.state().taken === k, 'practice push ' + k + ' (slow, 30 degrees off, let go late) rolls the marble ' + (d * 100).toFixed(0) + ' cm in ' + s.toFixed(1) + ' s and fills dot ' + k);
    if (k < 3) { if (v.G.R.state.phase === 'place') v.G.R.commitPlace(); ok(v.showing() && /L/.test(v.mine()), 'and the hand shows their stroke, then the good one'); }
  }
  ok(done && done.r === null && !(SAVE.load().profile.calib || {}).max, 'three pushes end the practice and are nobody\'s full strength');
  v.G.calibrator = null; v.G.onboard.fire('calibrated'); v.G.screen = 'match'; v.ringer(false);
  ok(v.showing() && !v.mine(), 'the match opens with the hand in the circle');
  const at = new Map(v.G.R.liveMibs().map(m => [m.id, { ...positionOf(v.G.R.world, m.id) }])); v.stroke(...CLUMSY); v.rest();
  const moved = [...at].filter(([id, a]) => { if (!v.G.R.world.marbles.has(id)) return true; const b = positionOf(v.G.R.world, id); return Math.hypot(a.x - b.x, a.z - b.z) > 0.01; }).length;
  ok(moved > 0 && v.G.said === '', 'their clumsy first shot moves ' + moved + ' marbles of the cross, and no line of text scolds it');
  ok(v.F.learning() && v.G.stickOwed && v.G.onboard.beat().id === 'sticking', 'still a new player; the stick lesson waits its turn');
  v.ringer(false); v.G.R.match.shotNumber = 5; const soft = v.stroke(...CLUMSY); ok(soft.power01 === T.snap.learn.rollPower01 && soft.coneDegOverride === null, 'a later push is a gentle roll, no more'); v.rest();
  v.ringer(false); const snap = v.stroke(...SNAP); ok(!v.F.learning() && SAVE.load().seen.hand === 2 && !v.showing() && v.G.said.length > 5, 'a clean snap (' + snap.thumbSpeed.toFixed(2) + ' m/s) ends the lesson: "' + v.G.said + '"'); v.rest();
  v.F.beginLesson(); ok(!v.F.learning(), 'and it never starts again'); v.ringer(false); ok(v.stroke(...CLUMSY) === 0 && /too soft/.test(v.G.said), 'from then on the old rule: "' + v.G.said + '"');
}
/* 2. saves an older build made: no lesson, the old rules, whatever was reached */
for (const [name, f] of [['half way (rules read, practice done)', (s) => { s.seen.rules = true; s.seen.beats = ['calibrate']; s.profile.calib = { v: 2, max: 1.4, samples: [1.4] }; }], ['finished', (s) => { s.seen.onboarded = true; s.inventory = [{ uid: 'a', id: 'lutz' }]; s.stats.matches = 3; }], ['practice skipped', (s) => { s.seen.beats = ['calibrate']; }]]) {
  const v = visit(f), was = JSON.stringify(SAVE.load()); v.F.beginLesson(); v.G.screen = 'match'; v.ringer(false);
  ok(!v.F.learning() && JSON.stringify(SAVE.load()) === was && !v.showing() && v.stroke(...CLUMSY) === 0 && /too soft/.test(v.G.said), 'an old save, ' + name + ': untouched, no hand, the old rule and its line');
  if (name === 'practice skipped') { v.G.screen = 'calib'; v.stroke(...CLUMSY); ok(/too soft/.test(v.$('calibSay').textContent), 'and the practice screen now says it where it can be read'); }
}
/* 3. whose turn it is: a rival's line ends with the rival's turn, and the short rules card is the new player's alone */
for (const [who, saved] of [['a new player', null], ['a player with a save', (s) => { s.seen.onboarded = true; s.stats.matches = 3; }]]) {
  const v = visit(saved), G = v.G, F = v.F, fresh = !saved; F.beginLesson(); G.screen = 'match'; v.ringer(false);
  F.shortRules(F.learning()); ok(v.$('rulesShort').hidden === !fresh && v.$('rulesMore').hidden === !fresh && v.$('rulesAll').hidden === fresh, who + (fresh ? ': three lines and More' : ': the whole card'));
  F.shortRules(false); ok(!v.$('rulesAll').hidden && v.$('rulesShort').hidden, 'and after More the whole card');
  const R = { state: { simulating: false, phase: 'aim' }, match: { turn: 1, statues: [], players: [{ name: 'You' }, { name: 'Dusty Coyle' }] }, isAiTurn: () => R.match.turn === 1, aiTurn: () => { R.state.simulating = true; return R.out; } }; G.R = R;
  G.lastShooter = -1; F.rivalTurn(); ok(G.said === 'Dusty Coyle won the lag and shoots first.', who + ': "' + G.said + '"');
  F.turnBack(); ok(G.rivalSaid && / first/.test(G.said), 'his line stays while his marble rolls');
  R.state.simulating = false; F.turnBack(); ok(G.rivalSaid, 'and while the turn is still his'); F.rivalTurn(); ok(G.said === 'Dusty Coyle shoots again.', '"' + G.said + '"');
  R.state.simulating = false; R.match.turn = 0; F.turnBack(); ok(G.said === (fresh ? '' : 'Your turn.') && !G.rivalSaid, 'the turn comes back: "' + G.said + '"');
  G.lastShooter = 0; G.said = 'x'; F.shootAgain(); ok(G.said === (fresh ? '' : 'Shoot again.'), 'one out, still their turn: "' + G.said + '"');
  R.match.turn = 1; F.rivalTurn(); ok(G.said === 'Dusty Coyle is shooting.', '"' + G.said + '"');
  R.out = { moved: 0 }; F.rivalTurn(); ok(G.said === 'Dusty Coyle moved a statue. Your turn.' && G.synced === 1 && !G.rivalSaid, '"' + G.said + '", and the stone is drawn where it went');
}
/* 4. the first match at once: a stranger's first gold tap on the card, and nobody else's */
{
  const at = (saved, play = true) => { const v = visit(saved); v.G.seenRules = !!v.G.save.seen.rules; if (play) v.F.beginLesson(); return v; };
  const v = at(null); ok(v.F.firstMatch(), 'a stranger who taps Play goes to the card and then the ring');
  v.G.seenRules = true; v.F.startFirstMatch(); ok(v.G.did === 'rules ante match at break' && !v.F.firstMatch(), 'the game makes the setup screen\'s choices and starts (' + v.G.did + '); once only, so a match left half way comes back to the setup screen');
  ok(at((s) => { s.seen.hand = 1; }).F.firstMatch(), 'a stranger who closed the page on the card meets it again');
  for (const [name, f] of [['new player past the practice on the build before', (s) => { s.seen.hand = 1; s.seen.beats = ['calibrate']; }], ['new player, card read', (s) => { s.seen.hand = 1; s.seen.rules = true; s.seen.beats = ['calibrate', 'break']; }], ['practice skipped', (s) => { s.seen.beats = ['calibrate']; }], ['lesson done', (s) => { s.seen.hand = 2; s.seen.rules = true; s.seen.beats = ['calibrate', 'break']; }], ['finished', (s) => { s.seen.onboarded = true; s.stats.matches = 3; }]]) {
    const w = at(f), was = JSON.stringify(SAVE.load()); ok(!w.F.firstMatch() && JSON.stringify(SAVE.load()) === was, 'a save, ' + name + ': the old way, with the setup screen, untouched'); }
}
/* 5. Dusty is heard: he speaks, waits, shoots; his words end with his turn */
{
  const v = visit(), G = v.G, F = v.F; F.beginLesson(); G.screen = 'match';
  let shots = 0; const R = { state: { simulating: false, phase: 'aim' }, match: { turn: 1, statues: [], players: [{ name: 'You' }, { name: 'Dusty Coyle' }] }, isAiTurn: () => R.match.turn === 1, aiTurn: () => { shots++; R.state.simulating = true; return {}; } }; G.R = R;
  const pass = () => { R.state.simulating = false; R.match.turn = 1; G.lastShooter = 0; G.chatWait = G.chatWait || 0; F.rivalTurn(); return G.said; };
  const back = () => { if (G.chatWait) F.rivalTurn(); R.state.simulating = false; R.match.turn = 0; F.turnBack(); };
  G.chatWait = 0; G.onboard.fire('calibrated'); F.fireBeat('brokeTheCross');
  const a = pass(); ok(a === 'Dusty Coyle: "' + dustyLine(3) + '"' && shots === 0 && G.chatWait === 0.6, 'a new player\'s first miss: ' + a + ' and he has not shot yet');
  F.rivalTurn(); ok(shots === 1 && G.said === a && G.rivalSaid && G.chatWait === 0, 'then he shoots, and his words stay while it rolls');
  R.state.simulating = false; F.rivalTurn(); ok(shots === 2 && G.said === 'Dusty Coyle shoots again.', 'one line a turn: "' + G.said + '"');
  back(); ok(G.said === '' && !G.rivalSaid, 'your turn: his words are gone');
  F.endLesson(); const b = pass(); ok(/Flick from BELOW/.test(b) && !G.stickOwed, 'after their first clean snap, the stick lesson, once: ' + b); back(); ok(G.said === 'Your turn.', 'and gone on your turn');
  v.$('toast').hidden = false; ok(pass() === 'Dusty Coyle is shooting.' && shots === 4, 'a technique\'s card is up: no room, no line, no wait'); back(); v.$('toast').hidden = true;
  R.match.statues = [{}]; ok(pass() === 'Dusty Coyle is shooting.', 'statues out: no line'); back(); R.match.statues = [];
  F.fireBeat('stuck'); ok(/^Dusty Coyle: "/.test(pass()), 'after a stick he goes on talking: ' + G.said); back();
  { const heard = new Set(); for (let i = 0; i < 16; i++) { heard.add(pass()); back(); } ok(heard.size === 8 && ![...heard].some(t => /You go first|you miss this one/.test(t)), 'eight lines in turn, and never one meant for before your shot'); }
  G.onboard.finish(); ok(pass() === 'Dusty Coyle is shooting.', 'and after the first games he is quiet, as before');
}
console.log(fails ? fails + ' FAILED' : 'LESSON OK');
process.exit(fails ? 1 : 0);
