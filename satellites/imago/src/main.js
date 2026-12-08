// The loop: real time -> ticks, commands in, a picture out. Aim time lives here and nowhere else.
import * as sim from './sim/index.js';
import { layout } from './view/layout.js';
import { drawScene, coachBox } from './view/draw.js';
import { makeAnim, feed, shake } from './view/anim.js';
import { makePanel, linesForThing, linesForVisitor, linesForSack } from './view/panel.js';
import { attachPointer, FINGER_COL, BREATH_COL, CLOCK_COL, JAR_COL } from './input/pointer.js';
import { makeDiary } from './input/diary.js';
import { makeSheet, pauseRect } from './input/sheet.js';
import { makeHowto } from './input/howto.js';
import * as project from './view/project.js';
import { makeWindow3D } from './view3d/window3d.js';
import { makeSound } from './audio/sound.js'; // sound (imago-sound branch)
const { tableXY } = project;

export const DEV_LINE = 'In development, 8 Dec';
const PREFS_KEY = 'imago.prefs.v1';
const SAVE_EVERY = 150; // ticks: a night closed in the middle comes back at most five seconds earlier
const SAVE_KEY = 'imago.save.v1';
const TICK_MS = 1000 / 30;
const AIM_SPEED = 1 / 3;
// ?speed=k plays faster for scripted test runs only (1 to 8); it changes how fast ticks come, never what a tick is
const SPEED = Math.max(1, Math.min(8, +(new URLSearchParams(location.search).get('speed') || 1)));

const root = document.getElementById('game');
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const again = document.getElementById('again');
const nextBtn = document.getElementById('next');
const panel = makePanel(root);
// the window in the new 3D look (docs/ART.md). ?flat keeps the plain 2D window; so does a browser without WebGL 2.
const QS0 = new URLSearchParams(location.search);
const win = QS0.has('flat') || location.hash === '#flat' ? null : makeWindow3D(root, canvas);
let L = null, S = null, A = makeAnim(), pending = [], dragging = false, acc = 0, last = 0;
const prev = new Map();
const teach = { hand: null, finger: null, nextHandAt: 0, fingerUntilOpened: true };
const stats = { frames: 0, ticksRun: 0 };
// M5: page-side only, never in the simulation's state
let paused = false, frozen = false; // frozen: a test hook holds the night still without the sheet, for stills
const prefs = (() => { try { return Object.assign({ stillAim: false }, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')); } catch (_) { return { stillAim: false }; } })();
function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (_) {} }
const fps = { times: [] }; // frame times over the last two seconds
let pv = { key: '', foot: [], rest: -1, rings: [], lamp: [], hits: [], press: [] };

function fresh(seed) { const W = sim.newWorld(seed); return W; }
function boot() {
  const qs = new URLSearchParams(location.search);
  let s = null;
  if (!qs.has('new')) { try { const raw = localStorage.getItem(SAVE_KEY); if (raw) s = sim.upgrade(sim.load(raw)); } catch (_) { s = null; } }
  // a save one schema old steps up (save.js); an older one (schema 1, one night only) starts a new week; a save at the end of the week starts again
  if (!s || s.schema !== sim.SCHEMA || (s.over && s.night >= 7 && !s.turned)) s = fresh(+(qs.get('seed') || 0) || ((Date.now() / 1000) >>> 0));
  S = s;
  // a night closed in the middle comes back paused, the sheet saying which night and how far in (M5 part 5)
  if (S.tick > 0 && !S.over) paused = true;
}
function persist() { try { localStorage.setItem(SAVE_KEY, sim.save(S)); } catch (_) {} diary.store(S); }

function resize() {
  const r = root.getBoundingClientRect();
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  L = layout(r.width, r.height);
  nextBtn.style.top = (L.footY + (L.H - L.footY - 48) / 2) + 'px';
  again.style.top = (L.footY + (L.H - L.footY - 48) / 2) + 'px'; // the bottom strip, under every slot (round three)
  if (win) win.resize(L);
}

const api = {
  layout: () => L,
  state: () => S,
  command(cmd, meta) { if (!sim.check(S, cmd)) return false; pending.push(cmd); if (meta && cmd.k === 'throw') diary.sent(cmd, meta); return true; },
  putBack(why) { if (why !== 'gone' && why !== 'same') diary.putBack(S); },
  inHand() {},
  paused: () => paused,
  pick3d: (x, y, r) => (win && !win.isOff() ? win.pick(S, x, y, r) : undefined), // what a tap in the 3D window touches (undefined: the flat window is showing)
  pauseRect: () => (S.over ? null : pauseRect(L)),
  pause() { pause(); },
  refuse(from) { if (from === 'clock') shake(A, 'tool', CLOCK_COL, performance.now()); else if (from === 'jar') shake(A, 'tool', JAR_COL, performance.now()); else if (from === 'breath') shake(A, 'tool', BREATH_COL, performance.now()); else if (from === 'glass') shake(A, 'tool', 3, performance.now()); else if (from === 'finger') shake(A, 'tool', FINGER_COL, performance.now()); else shake(A, from === 'sack' ? 'tool' : 'shelf', from === 'sack' ? 0 : from, performance.now()); },
  setDragging(v) { dragging = v; },
  panelOpen: () => panel.open,
  closePanel: () => panel.hide(),
  inspect(o) {
    if (o.sack) panel.show(L, linesForSack(S));
    else if (o.lamp) panel.show(L, ['The lamp', S.lamp.bent ? 'Bent: it lights a whole row.' : 'It lights the cells around it.', S.tools.lamp.sat.length ? 'The Moth Choir is sitting on it.' : 'Drag it onto the table.']);
    else if (o.finger) panel.show(L, ['The finger', 'It presses a square. What rests there changes.', S.tick < S.finger.readyAt ? 'Resting a moment.' : 'Tap it, then tap a square.']);
    else if (o.glass) panel.show(L, ['The glass', S.glass.bent ? 'Bent: it never empties, but it only drips on one square.' : 'It pours rain on the squares around one square. Wet things change.', S.tools.glass.sat.length ? 'The Tide is sitting in it.' : !sim.glassFull(S) ? 'Filling up again.' : 'Tap it, then tap a square.'].concat(S.glass.drunk ? ['A fish drank it: the next rain leaves a fish behind.'] : []));
    else if (o.breath) panel.show(L, ['The breath', S.breath.bent ? 'Bent: it blows both ways along the line at once.' : 'It blows a wind along a line to the edge. What it touches changes, and some things fly.', S.tools.breath.sat.length ? 'The Weather is sitting on it.' : S.tick < S.breath.readyAt ? 'Catching its breath.' : 'Tap it, then drag across the table the way the wind should blow.']);
    else if (o.clock) panel.show(L, ['The clock', S.clock.bent ? 'Bent: it runs backwards. It says sorry, then turns every Thing in the row one step back.' : 'It makes every Thing in one row one step older.', S.tools.clock.sat.length ? 'The Creditor is sitting on it.' : S.clock.sorry ? 'Saying sorry.' : S.tick < S.clock.readyAt ? 'Winding up again.' : 'Tap it, then tap a row.']);
    else if (o.jar) panel.show(L, S.jar ? ['The jar', 'It keeps one Thing safe. Nothing in it changes or gets older, and no guest can take it.', 'Inside: ' + sim.nameOf(S.things[S.jar]) + '.', 'Drag it out to throw it.'] : ['The jar', 'It keeps one Thing safe. Nothing in it changes or gets older, and no guest can take it.', 'Drag a Thing from the shelf onto the jar.']);
    else if (o.thing) panel.show(L, linesForThing(S.things[o.thing], S));
    else if (o.visitor) panel.show(L, linesForVisitor(S, S.visitors[o.visitor]));
  },
};
const sound = makeSound({ canvas }); sound.attach(window, () => S, () => L); window.__imagoSound = sound; // sound: wakes on the first touch, the speaker
const diary = makeDiary();
const drag = attachPointer(canvas, api);
const sheet = makeSheet(root, {
  goOn() { goOn(); },
  stillAim(v) { if (v === undefined) return prefs.stillAim; prefs.stillAim = v; savePrefs(); return v; },
  sound(v) { if (v === undefined) return !sound.muted(); sound.setMuted(!v); hush(); return v; },
  touched() { hush(); setTimeout(hush, 0); },
  howto() { sheet.hide(); howto.show('Back'); howtoFrom = 'sheet'; }, // the sound wakes on any touch (its own listener): while paused it is put straight back to sleep
});
// How to play: before a player's first night (the night does not tick under it), and from the pause sheet's row (the night stays
// paused; Back returns to the sheet). Skipped with ?new (the tests' and the stills' fresh night).
let howtoFrom = '';
const howto = makeHowto(root, {
  done() {
    howto.hide();
    if (howtoFrom === 'sheet') { howtoFrom = ''; showSheet(); return; }
    howtoFrom = ''; coach.card = true; saveCoach(); last = performance.now(); acc = 0;
  },
});
// the sound is stopped through what makeSound offers: its own context, suspended (and resumed only if it is not muted)
function hush() { const G = sound.graph(); if (G && paused) G.ac.suspend().catch(() => {}); }
function pause() {
  if (S.over) return;
  if (drag.held !== null) drag.putBack('gone');
  paused = true; persist(); hush(); showSheet();
}
function goOn() {
  paused = false; sheet.hide(); last = performance.now(); acc = 0;
  const G = sound.graph(); if (G && !sound.muted() && !document.hidden) G.ac.resume().catch(() => {});
}
function minSec(tick) { const s = Math.floor(tick / 30), m = Math.floor(s / 60), r = s % 60; return (m ? m + (m === 1 ? ' minute ' : ' minutes ') : '') + r + (r === 1 ? ' second' : ' seconds'); }
function pictureLine(short) {
  const n = fps.times.length, f = n > 1 ? Math.round((n - 1) * 1000 / (fps.times[n - 1] - fps.times[0])) : 0;
  if (win && !win.isOff()) { const sc = win.stats().scale; return short ? '3D ' + sc.toFixed(2).replace(/^0/, '') + ' · ' + f + ' fps' : 'Picture: 3D, sharpness ' + sc.toFixed(2) + ', ' + f + ' frames a second'; }
  if (win) return short ? 'flat · ' + f + ' fps' : 'Picture: flat (the 3D window was too slow here), ' + f + ' frames a second';
  return short ? 'flat · ' + f + ' fps' : 'Picture: flat, ' + f + ' frames a second';
}
function showSheet() { sheet.show(L, ['Night ' + S.night + ', ' + minSec(S.tick) + ' in.'].concat(diary.lines(S), [pictureLine(false)], DEV_LINE ? [DEV_LINE + '.'] : [])); }

function runTick(now) {
  for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world' && (t.mode === 'walk' || t.mode === 'glide')) prev.set(id, [t.x, t.z]); else prev.delete(id); } // night five: a blown Thing glides
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; prev.set('v' + vid, [v.x, v.z]); }
  const cmds = pending; pending = [];
  const wasPhase = S.phase;
  sim.step(S, cmds);
  diary.events(S, S.events);
  stats.ticksRun++;
  feed(A, S, S.events, now); // one clock: the frame's own `now` (a stamp newer than the frame once froze night three)
  if (win) win.feed(S, S.events, now);
  sound.feed(S, S.events, performance.now()); // sound: this tick's events
  if (S.tick === 1 || S.tick % SAVE_EVERY === 0 || (S.phase === 'dawn' && wasPhase !== 'dawn') || S.over) persist();
}

// Teaching without words (round two). All of it counts game ticks, never wall time, and none of it touches the simulation.
// 1. From second 4 until the first throw, every 8 s: the hand drags a potato from the sack to the middle of the table.
// 2. Once a visitor has been on the plain for 8 s (2 s on night one: it has been in sight since dusk began, walking in) and
//    nothing has been laid tonight, every 8 s: the hand drags a potato to
//    where that visitor's piece will be when the throw lands. After the first lay the hand never comes back.
// 3. The first guest knocks with the latch never opened: the sill glows and a finger taps it.
const HAND_TICKS = 78, HAND_EVERY = 240, HAND_FIRST = 120, LEAD = sim.FLIGHT + 4;
function handCell() {
  if (S.stats.lays > 0 || S.phase === 'dawn' || S.over) return -1; // over: a turned room ends before dawn, and the hand stood still over its buttons
  const v = S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk' && v.stack.length && S.tick - (v.born || 0) >= (S.night === 1 ? 60 : 240))
    .sort((a, b) => a.z - b.z || a.id - b.id)[0];
  if (v) return sim.cellAt(v.x, Math.max(0, v.z - v.speed * LEAD));
  if (S.stats.throws === 0 && S.tick >= HAND_FIRST) return 24; // column 3, row 3
  return -1;
}
function updateTeach(now) {
  let cell = handCell();
  if (!teach.hand && cell >= 0 && !dragging && S.tick >= teach.nextHandAt) teach.hand = { t0: S.tick, p: 0, to: null, cell };
  if (teach.hand) {
    if (cell < 0 || dragging) { teach.nextHandAt = teach.hand.t0 + HAND_EVERY; teach.hand = null; }
    else {
      teach.hand.cell = cell;
      teach.hand.p = (S.tick + Math.min(1, acc / TICK_MS) - teach.hand.t0) / HAND_TICKS;
      teach.hand.to = [(cell % 7 + 0.5) * L.cw, L.tableTop + (Math.trunc(cell / 7) + 0.5) * L.ch];
      if (teach.hand.p >= 1) { teach.nextHandAt = teach.hand.t0 + HAND_EVERY; teach.hand = null; }
    }
  }
  // the ghost finger on the sill: the first guest knocks and the latch has never been opened
  const everOpened = S.log.tonight.some((c) => c.k === 'latch' && c.open) || S.stats.homecomings > 0;
  if (S.guests.length && !S.latchOpen && !everOpened) { if (!teach.finger) teach.finger = { t0: now, p: 0 }; teach.finger.p = ((now - teach.finger.t0) % 1400) / 1400; }
  else teach.finger = null;
}

// The coach (the director, 3 Dec, "i dont know how to play"): on a player's first night ever the bottom line says the one thing to
// do now, chosen from the night's own state; it ends for good eight seconds after the first throw from the shelf. At dusk of
// nights two to four it names the new tool once, for fifteen seconds. Remembered in localStorage (imago.coach.v1).
const COACH_KEY = 'imago.coach.v1', COACH_END = 240, TOOL_TICKS = 450;
const coach = (() => { let c = null; try { c = JSON.parse(localStorage.getItem(COACH_KEY) || 'null'); } catch (_) { c = null; } return Object.assign({ done: false, card: false, tools: [] }, c || {}); })();
function saveCoach() { try { localStorage.setItem(COACH_KEY, JSON.stringify({ done: coach.done, card: coach.card, tools: coach.tools })); } catch (_) {} }
coach.step = 0;
export const COACH = [
  '',
  'Drag the sack onto the board to throw a potato.',
  'Someone is coming. Throw at them when they step on.',
  'Watch what it dropped. It changes, grows legs and walks home.',
  'It is knocking. Tap the window sill to let it in.',
  'It is yours now. Drag it from the shelf to throw it.',
  'That is the game. What you throw tonight falls from the sky tomorrow.',
];
export const COACH_CARRY = 'Hit the tall visitor. It drops what it carries.';
export const COACH_TOOL = {
  2: 'New tonight: the lamp. Set it down and light falls there.',
  3: 'New tonight: the finger. Press a Thing and it changes.',
  4: 'New tonight: the glass. Pour it and it rains there and all around.',
  5: 'New tonight: the breath. Drag it across the table and the wind blows that way.',
  6: 'New tonight: the clock makes a row older, and the jar keeps one Thing safe.',
  7: 'Tonight: the Landlord. In each row it feels each kind of Thing once, so throw different things.',
};
const everOpenedLatch = () => S.log.tonight.some((c) => c.k === 'latch' && c.open) || S.stats.homecomings > 0;
function coachLine() {
  if (!S || S.over) return '';
  if (!coach.done && S.night > 1) { coach.done = true; saveCoach(); } // a player past night one has had their first night
  if (S.night === 1 && !coach.done) {
    const shelfThrow = S.log.tonight.find((c) => c.k === 'throw' && Number.isInteger(c.from));
    let d;
    if (shelfThrow) d = 6;
    else if (S.shelf.some((id) => id)) d = 5;
    else if (S.guests.length && !S.latchOpen && !everOpenedLatch()) d = 4;
    else if (S.stats.lays > 0) d = 3;
    else if (S.stats.throws > 0) d = 2;
    else d = 1;
    coach.step = Math.max(coach.step, d);
    if (coach.step === 6) {
      if (shelfThrow && S.tick >= shelfThrow.tick + COACH_END) { coach.done = true; coach.step = 7; saveCoach(); return ''; }
      return COACH[6];
    }
    if (coach.step === 4 && d !== 4) return ''; // the latch is open: it walks in by itself
    if (coach.step === 2) return S.visitorIds.some((id) => { const v = S.visitors[id]; return v.state === 'walk' && v.stack.length; }) ? COACH_CARRY : COACH[2];
    return COACH[coach.step];
  }
  const tool = COACH_TOOL[S.night];
  if (tool && coach.tools.indexOf(S.night) < 0) {
    if (S.tick < TOOL_TICKS) return tool;
    coach.tools.push(S.night); saveCoach();
  }
  return '';
}
// the one line of words: what is in hand, else the dev line with the picture's short form
function footLine() {
  const h = drag.heldFrom(S);
  if (h === 'sack') return 'A potato: tap a square';
  if (h === 'lamp') return 'The lamp: tap a square';
  if (h === 'finger') return 'The finger: tap a square';
  if (h === 'glass') return 'The glass: tap a square';
  if (h === 'breath') return 'The breath: drag across the table';
  if (h === 'clock') return 'The clock: tap a row';
  if (h === 'jar') return sim.nameOf(S.things[S.jar]) + ': tap a square';
  if (h !== null) return sim.nameOf(S.things[S.shelf[h]]) + ': tap a square';
  return DEV_LINE ? DEV_LINE + ' · ' + pictureLine(true) : '';
}
// Previews (M5 part 3), always from the rules themselves: a copy of the night is stepped with the throw, FLIGHT ticks on, and
// what it says is drawn: the footprint, where the Thing comes to rest, where each carrying visitor will be at the landing.
// Kept per target and per four ticks, so a still finger costs little (measured 3 Dec: 11 ms a preview on a crowded night four).
function preview() {
  const d = drag;
  if (!d.active || (d.cell < 0 && !d.roof) || S.over) { d.foot = []; pv.key = ''; return null; }
  // every fourth tick is often enough (a visitor moves a twentieth of a square in that time), and a crowded night costs a copy of 160 KB each time
  const key = S.night + '|' + (S.tick >> 2) + '|' + d.cell + '|' + d.roof + '|' + d.from + '|' + (d.dir || 0);
  if (key === pv.key) return pv;
  pv = { key, foot: [], rest: -1, rings: [], lamp: [], hits: [], press: [] };
  if (d.from === 'finger') { pv.press = [d.cell]; d.foot = pv.press; return pv; } // the one square
  if (d.from === 'clock') { const r = Math.trunc(d.cell / 7); pv.clock = [0, 1, 2, 3, 4, 5, 6].map((c) => r * 7 + c); d.foot = pv.clock; return pv; } // night six: the row
  if (d.from === 'breath') { pv.gust = sim.gustParts(d.cell, d.dir || 0, S.breath.bent); d.foot = sim.gustCells(d.cell, d.dir || 0, S.breath.bent); return pv; } // night five: the line, its way
  if (d.from === 'glass') { pv.pour = sim.rainCells(d.cell, S.glass.bent); d.foot = pv.pour; return pv; } // M6b: the 3x3 (one square when Bent)
  if (d.from === 'lamp') {
    pv.lamp = sim.lampCells({ lamp: { cell: d.cell, bent: S.lamp.bent }, tools: { lamp: { sat: [] } } });
    d.foot = pv.lamp; return pv;
  }
  try {
    const C = JSON.parse(JSON.stringify(S));
    C.throwReadyAt = 0; // the preview shows the throw as if the sack were ready
    const cmd = d.roof ? { k: 'throw', from: d.from, roof: true } : { k: 'throw', from: d.from, cell: d.cell };
    if (sim.check(C, cmd)) {
      sim.step(C, [cmd]);
      const ev = C.events.find((e) => e.t === 'throw');
      const id = ev ? ev.id : -1;
      for (let i = 1; i < sim.FLIGHT && !C.over; i++) sim.step(C);
      for (const vid of C.visitorIds) { const v = C.visitors[vid]; if (v.state === 'walk' && v.stack.length) pv.rings.push(sim.cellAt(v.x, v.z)); }
      sim.step(C);
      const land = C.events.find((e) => e.t === 'land' && e.id === id && !e.echo);
      if (land) { pv.rest = land.cell; pv.hits = land.hits || []; }
      if (!d.roof && id >= 0) pv.foot = sim.footprint(C.things[id].gen, d.cell);
    } else if (!d.roof) pv.foot = sim.footprint(d.thing ? d.thing.gen : 1, d.cell);
  } catch (_) { pv.foot = d.roof ? [] : sim.footprint(d.thing ? d.thing.gen : 1, d.cell); }
  d.foot = pv.foot;
  return pv;
}
function frame(now) {
  const dt = Math.min(100, now - (last || now)); last = now;
  if (!paused) { fps.times.push(now); while (fps.times.length > 2 && now - fps.times[0] > 2000) fps.times.shift(); } // paused frames are not the game's frame rate
  drag.expire(now, S);
  // the night stands still while paused, and (the player's choice) while aiming or holding something
  const still = paused || frozen || howto.open || (prefs.stillAim && (dragging || drag.held !== null));
  if (!S.over && !still) {
    acc += dt * SPEED * (dragging ? AIM_SPEED : 1);
    let n = 0;
    while (acc >= TICK_MS && n < 6 * SPEED) { runTick(now); acc -= TICK_MS; n++; }
    if (n === 6 * SPEED) acc = 0;
  }
  updateTeach(now);
  again.style.display = S.over ? 'block' : 'none';
  const turned = S.over && !!S.turned; // night seven: the room turned; the same night again from here, or a new week
  const canNext = S.over && (S.night < 7 || turned);
  nextBtn.style.display = canNext ? 'block' : 'none';
  const nt = turned ? 'Night 7 again' : 'Next night', at = S.over && S.night >= 7 ? 'A new week' : 'Dawn. Again';
  if (nextBtn.textContent !== nt) nextBtn.textContent = nt;
  if (again.textContent !== at) again.textContent = at;
  const gold = turned ? nextBtn : again, paper = turned ? again : nextBtn; // a turned room: trying night seven again is the main button
  if (gold.style.background !== 'rgb(231, 185, 67)') { gold.style.background = '#E7B943'; paper.style.background = '#F2E5C7'; }
  again.style.right = canNext ? 'calc(50% + 4px)' : '12px'; // at dawn: Next night beside Again (after night seven, only Again)
  const p = preview();
  const coachText = S.over || drag.heldFrom(S) !== null ? '' : coachLine();
  const V = { now, coach: coachText, alpha: Math.min(1, acc / TICK_MS), prev, anim: A, drag, teach, footLine: S.over ? '' : footLine(), win3d: win && !win.isOff() ? win : null,
    hold: drag.heldFrom(S), preview: p, pauseRect: S.over ? null : pauseRect(L), paused };
  // A picture that fails must never stop the night: an error in drawing is noted (window.__imagoDrawErrors), the canvas is set
  // straight again, and the next frame is asked for whatever happened. (2 Dec: one negative radius froze night three.)
  try {
    // while paused the 3D window rests on its last picture (a phone should cool down under the sheet); it still draws until its
    // first pictures and the table's pieces exist, so a night opened paused is not blank behind the sheet
    if (V.win3d) { const ws = win.stats(); if (!(paused && ws.frames > 3 && !ws.waiting)) win.render(S, L, V); }
    drawScene(ctx, S, L, V);
    if (!paused) sound.frame(S, now, L);
    sound.draw(ctx, S, L); // sound: guests knock on the picture's beats; the speaker
  } catch (err) {
    const list = (window.__imagoDrawErrors = window.__imagoDrawErrors || []);
    if (list.length < 5) { list.push(String(err && err.message || err)); console.error('draw: ' + (err && err.stack || err)); }
    try { resize(); } catch (_) {}
  }
  if (howto.open) howto.draw(now);
  stats.frames++;
  requestAnimationFrame(frame);
}

nextBtn.addEventListener('click', () => { const k = S.turned ? 'again' : 'next'; if (!sim.check(S, { k })) return; pending = [{ k }]; runTick(performance.now()); diary.open(S); prev.clear(); acc = 0; teach.hand = null; teach.finger = null; persist(); });
again.addEventListener('click', () => { S = fresh((S.seed + 1) >>> 0); diary.open(S); A = makeAnim(); prev.clear(); pending = []; acc = 0; teach.nextHandAt = 0; teach.hand = null; teach.finger = null; persist(); });
// leaving the page pauses the night by itself; coming back shows the sheet and one tap goes on
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!S.over && !paused) pause(); else persist(); } else { last = performance.now(); if (paused) { showSheet(); hush(); } } });
window.addEventListener('pagehide', persist);
window.addEventListener('resize', resize);

boot();
resize();
diary.open(S);
if (paused) showSheet();
else if (!QS0.has('new') && !coach.card && S.night === 1 && S.tick === 0) { howtoFrom = 'first'; howto.show('Start'); }
requestAnimationFrame(frame);

// for the one browser test: read-only views of the game, no way to change it except commands
window.__imago = { win, cmd: (c) => api.command(c), skip: (n) => { const t = performance.now(); for (let i = 0; i < n && !S.over; i++) runTick(t); }, state: () => S, layout: () => L, stats, drag, dragging: () => dragging, aimSpeed: AIM_SPEED, DEV_LINE, sim, project, panel: () => panel.open, teach,
  anim: () => A, restore: (str) => { S = sim.upgrade(sim.load(str)); A = makeAnim(); prev.clear(); pending = []; }, paused: () => paused, pause: () => pause(), goOn: () => goOn(), freeze: (v) => { frozen = !!v; }, prefs, diary, preview: () => pv, footLine: () => footLine(), picture: () => pictureLine(false),
  coach: () => { const text = S.over || drag.heldFrom(S) !== null ? '' : coachLine(); return { text, step: coach.step, done: coach.done, box: text ? coachBox() : null }; }, COACH, COACH_CARRY, COACH_TOOL, howto: () => howto.open };
