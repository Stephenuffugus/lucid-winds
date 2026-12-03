// The loop: real time -> ticks, commands in, a picture out. Aim time lives here and nowhere else.
import * as sim from './sim/index.js';
import { layout } from './view/layout.js';
import { drawScene } from './view/draw.js';
import { makeAnim, feed, shake } from './view/anim.js';
import { makePanel, linesForThing, linesForVisitor, linesForSack } from './view/panel.js';
import { attachPointer } from './input/pointer.js';
import * as project from './view/project.js';
import { makeWindow3D } from './view3d/window3d.js';
import { makeSound } from './audio/sound.js'; // sound (imago-sound branch)
const { tableXY } = project;

export const DEV_LINE = 'In development, M4';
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

function fresh(seed) { const W = sim.newWorld(seed); return W; }
function boot() {
  const qs = new URLSearchParams(location.search);
  let s = null;
  if (!qs.has('new')) { try { const raw = localStorage.getItem(SAVE_KEY); if (raw) s = sim.load(raw); } catch (_) { s = null; } }
  // an older save (schema 1, one night only) starts a new week; a save at the end of the week starts again
  if (!s || s.schema !== sim.SCHEMA || (s.over && s.night >= 7)) s = fresh(+(qs.get('seed') || 0) || ((Date.now() / 1000) >>> 0));
  S = s;
}
function persist() { try { localStorage.setItem(SAVE_KEY, sim.save(S)); } catch (_) {} }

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
  command(cmd) { if (!sim.check(S, cmd)) return false; pending.push(cmd); return true; },
  refuse(from) { shake(A, from === 'sack' ? 'tool' : 'shelf', from === 'sack' ? 0 : from, performance.now()); },
  setDragging(v) { dragging = v; },
  panelOpen: () => panel.open,
  closePanel: () => panel.hide(),
  inspect(o) {
    if (o.sack) panel.show(L, linesForSack(S));
    else if (o.lamp) panel.show(L, ['The lamp', S.lamp.bent ? 'Bent: it lights a whole row.' : 'It lights the cells around it.', S.tools.lamp.sat.length ? 'The Moth Choir is sitting on it.' : 'Drag it onto the table.']);
    else if (o.thing) panel.show(L, linesForThing(S.things[o.thing], S));
    else if (o.visitor) panel.show(L, linesForVisitor(S, S.visitors[o.visitor]));
  },
};
const sound = makeSound({ canvas }); sound.attach(window, () => S, () => L); window.__imagoSound = sound; // sound: wakes on the first touch, the speaker
const drag = attachPointer(canvas, api);

function runTick(now) {
  for (const id of S.thingIds) { const t = S.things[id]; if (t.owner.k === 'world' && t.mode === 'walk') prev.set(id, [t.x, t.z]); else prev.delete(id); }
  for (const vid of S.visitorIds) { const v = S.visitors[vid]; prev.set('v' + vid, [v.x, v.z]); }
  const cmds = pending; pending = [];
  const wasPhase = S.phase;
  sim.step(S, cmds);
  stats.ticksRun++;
  feed(A, S, S.events, now); // one clock: the frame's own `now` (a stamp newer than the frame once froze night three)
  if (win) win.feed(S, S.events, now);
  sound.feed(S, S.events, performance.now()); // sound: this tick's events
  if (S.tick === 1 || (S.phase === 'dawn' && wasPhase !== 'dawn') || S.over) persist();
}

// Teaching without words (round two). All of it counts game ticks, never wall time, and none of it touches the simulation.
// 1. From second 4 until the first throw, every 8 s: the hand drags a potato from the sack to the middle of the table.
// 2. Once a visitor has been on the plain for 8 s and nothing has been laid tonight, every 8 s: the hand drags a potato to
//    where that visitor's piece will be when the throw lands. After the first lay the hand never comes back.
// 3. The first guest knocks with the latch never opened: the sill glows and a finger taps it.
const HAND_TICKS = 78, HAND_EVERY = 240, HAND_FIRST = 120, LEAD = sim.FLIGHT + 4;
function handCell() {
  if (S.stats.lays > 0 || S.phase === 'dawn') return -1;
  const v = S.visitorIds.map((id) => S.visitors[id]).filter((v) => v.state === 'walk' && v.stack.length && S.tick - (v.born || 0) >= 240)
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

function frame(now) {
  const dt = Math.min(100, now - (last || now)); last = now;
  if (!S.over) {
    acc += dt * SPEED * (dragging ? AIM_SPEED : 1);
    let n = 0;
    while (acc >= TICK_MS && n < 6 * SPEED) { runTick(now); acc -= TICK_MS; n++; }
    if (n === 6 * SPEED) acc = 0;
  }
  updateTeach(now);
  again.style.display = S.over ? 'block' : 'none';
  const canNext = S.over && S.night < 7;
  nextBtn.style.display = canNext ? 'block' : 'none';
  again.style.right = canNext ? 'calc(50% + 4px)' : '12px'; // at dawn: Next night beside Again (after night seven, only Again)
  const V = { now, alpha: Math.min(1, acc / TICK_MS), prev, anim: A, drag, teach, footLine: S.over ? '' : DEV_LINE, win3d: win && !win.isOff() ? win : null };
  // A picture that fails must never stop the night: an error in drawing is noted (window.__imagoDrawErrors), the canvas is set
  // straight again, and the next frame is asked for whatever happened. (2 Dec: one negative radius froze night three.)
  try {
    if (V.win3d) win.render(S, L, V);
    drawScene(ctx, S, L, V);
    sound.frame(S, now, L); sound.draw(ctx, S, L); // sound: guests knock on the picture's beats; the speaker
  } catch (err) {
    const list = (window.__imagoDrawErrors = window.__imagoDrawErrors || []);
    if (list.length < 5) { list.push(String(err && err.message || err)); console.error('draw: ' + (err && err.stack || err)); }
    try { resize(); } catch (_) {}
  }
  stats.frames++;
  requestAnimationFrame(frame);
}

nextBtn.addEventListener('click', () => { if (!sim.check(S, { k: 'next' })) return; pending = [{ k: 'next' }]; runTick(performance.now()); prev.clear(); acc = 0; teach.hand = null; teach.finger = null; persist(); });
again.addEventListener('click', () => { S = fresh((S.seed + 1) >>> 0); A = makeAnim(); prev.clear(); pending = []; acc = 0; teach.nextHandAt = 0; teach.hand = null; teach.finger = null; persist(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); else last = performance.now(); });
window.addEventListener('pagehide', persist);
window.addEventListener('resize', resize);

boot();
resize();
requestAnimationFrame(frame);

// for the one browser test: read-only views of the game, no way to change it except commands
window.__imago = { win, cmd: (c) => api.command(c), skip: (n) => { const t = performance.now(); for (let i = 0; i < n && !S.over; i++) runTick(t); }, state: () => S, layout: () => L, stats, drag, dragging: () => dragging, aimSpeed: AIM_SPEED, DEV_LINE, sim, project, panel: () => panel.open, teach };
