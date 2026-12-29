/* DEORBIT: input, HUD, sound and match flow. Rules live in engine.js, pictures in world.js. */
import { Match, Bot, RIVALS, PIECES, MAX } from './engine.js?v=20261229e';
import { World, LANDS } from './world.js?v=20261229e';

const $ = id => document.getElementById(id), KEY = 'deorbit.v1';
let save = { wins: {}, sound: true, invert: false, rival: 'pip', N: 4, best: 0, taught: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const tell = moment => { try { if (parent !== window) parent.postMessage({ sws: 'earn', moment }, '*'); } catch (e) {} };

/* ---------- the thumb: every number that decides how a drag feels ----------
   step   one step of the planet, as a part of the view's short side, never under min CSS px
   slack  px of travel swallowed before the planet starts to follow, so a tap does not wobble it
   take   how far into a step the finger must be before the outline moves over (a little past half, so a resting finger never flickers)
   tap    px a tap may slip and ms it may last and still turn the piece
   bias   how much longer one direction must be before a drag changes its mind about which way it goes
   cross  what is left of sideways drift after a step
   wall   how far the planet gives when something is in the way */
const FEEL = { step: .088, min: 26, slack: 5, take: .55, tap: 16, tapMs: 320, bias: 1.3, cross: .4, wall: .28 };
const ASK = new URLSearchParams(location.search);

/* ---------- sound: all synthesised ---------- */
const snd = {
  on() { if (!this.a) { try { this.a = new (window.AudioContext || window.webkitAudioContext)(); this.o = this.a.createGain(); this.o.gain.value = .5; const c = this.a.createDynamicsCompressor(); this.o.connect(c); c.connect(this.a.destination); const n = this.a.createBuffer(1, this.a.sampleRate, this.a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.n = n; } catch (e) { return; } } if (this.a.state === 'suspended') this.a.resume(); },
  tone(f, d, v = .2, type = 'triangle', f2 = f, at = 0) { if (!this.a || !save.sound) return; const t = this.a.currentTime + at, o = this.a.createOscillator(), g = this.a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g); g.connect(this.o); o.start(t); o.stop(t + d + .02); },
  hiss(d, v, f1, f2, at = 0) { if (!this.a || !save.sound) return; const t = this.a.currentTime + at, s = this.a.createBufferSource(), b = this.a.createBiquadFilter(), g = this.a.createGain(); s.buffer = this.n; s.loop = true; b.type = 'lowpass'; b.frequency.setValueAtTime(f1, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b); b.connect(g); g.connect(this.o); s.start(t); s.stop(t + d); },
  beat: 0, step: 0,
  // every sound the game makes, by name: the match and the ?sounds=1 reel both play them from here. v: how near it is, c: how far into a chain
  all: {
    move: s => s.tone(330 + Math.random() * 30, .05, .1, 'square'), turn: s => s.tone(520, .07, .09, 'triangle', 780), bump: s => s.tone(120, .06, .1, 'square', 90), hold: s => s.tone(440, .1, .09, 'sine', 660),
    land: (s, v) => { s.tone(150, .16, .34 * v, 'sine', 48); s.hiss(.09, .13 * v, 1800, 300); },
    band: (s, v, c) => { [0, 2, 4, 7].forEach((k, j) => s.tone(SCALE[k] * Math.pow(1.122, (c - 1) * 2), .5, .15 * v, 'triangle', undefined, j * .06)); s.hiss(.9, .16 * v, 400, 7000); },
    quake: (s, v) => s.tone(70, .4, .26 * v, 'sine', 34), rock: (s, v) => { s.tone(95, .25, .34 * v, 'sawtooth', 32); s.hiss(.22, .24 * v, 2400, 120); },
    warn: s => { s.tone(660, .16, .12, 'square', 620); s.tone(660, .16, .12, 'square', 620, .22); },
    orbit: s => { s.tone(300, 2.6, .3, 'sawtooth', 30); s.hiss(2.8, .3, 200, 2600); }, crash: s => { s.tone(60, 1.8, .5, 'sine', 24); s.hiss(1.6, .4, 5000, 100); }
  },
  hit(n, v = 1, c = 1) { this.all[n](this, v, c); },
  music(dt, load) { // a slow pulse that quickens as you get heavier
    if (!this.a || !save.sound) return; this.beat -= dt; if (this.beat > 0) return; this.beat = .46 - .2 * load; const i = this.step++ % 32, root = [55, 55, 65.4, 49][i >> 3], pent = [1, 1.2, 1.5, 1.8, 2, 2.4, 3];
    if (i % 2 === 0) this.tone(root, .3, .13, 'sine'); if (i % 4 === 2) this.hiss(.05, .025, 6000, 3000); if ((i * 7) % 5 < 2 + load * 2) this.tone(root * 4 * pent[(i * 5 + (i >> 3)) % 7], .5, .032, 'triangle');
  }
};
const SCALE = [392, 466, 523, 587, 698, 784, 932, 1046];

/* ---------- little pictures of pieces ---------- */
function mini(cv, type) {
  const s = 104; cv.width = cv.height = s; const x = cv.getContext('2d'); if (type === null || type === undefined) return;
  const p = PIECES[type], a = p.c.map(c => c[0]), b = p.c.map(c => c[1]), h = Math.max(...a) - Math.min(...a) + 1, w = Math.max(...b) - Math.min(...b) + 1, z = Math.min(34, 98 / Math.max(w, h));
  for (const [f, r] of p.c) { const X = s / 2 + (r - Math.min(...b) - w / 2) * z, Y = s / 2 + (Math.max(...a) - f - h / 2) * z; x.fillStyle = LANDS[p.land]; x.beginPath(); x.roundRect(X + 1.5, Y + 1.5, z - 3, z - 3, 6); x.fill(); x.fillStyle = '#0003'; x.beginPath(); x.roundRect(X + 1.5, Y + z - 8, z - 3, 6.5, [0, 0, 6, 6]); x.fill(); }
}

/* ---------- one HUD per player ---------- */
class Hud {
  constructor(i, flip) {
    this.i = i; const e = this.e = document.createElement('div'); e.className = 'hud' + (flip ? ' flip' : ''); this.flip = flip;
    e.innerHTML = `<div class="edge"></div><div class="pad"></div><div class="orbit"><i></i><div class="sun"></div><b class="r"></b><b class="m"></b><span class="me"></span><span class="you"></span></div>
    <div class="pop"></div><div class="say" aria-live="polite"></div>
    <div class="bay l"><button class="slot" aria-label="Hold this piece"><small>Hold</small><canvas></canvas></button><div class="next"><small>Next</small><canvas></canvas><canvas></canvas></div></div>
    <div class="bay r"><button class="act turn">Turn</button><button class="act drop">Drop</button></div>
    ${i ? '' : '<button class="menu-b" aria-label="Pause"><svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 3h4v16H5zM13 3h4v16h-4z" fill="#fff3dc"/></svg></button>'}`;
    $('huds').append(e); const q = s => e.querySelector(s); this.q = { orbit: q('.orbit'), m: q('.orbit .m'), r: q('.orbit .r'), me: q('.me'), you: q('.you'), say: q('.say'), pop: q('.pop'), edge: q('.edge'), slot: q('.slot'), hold: q('.slot canvas'), n: e.querySelectorAll('.next canvas'), sun: q('.sun') };
    const hit = (b, f) => b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); snd.on(); f(); }); const P = () => play && play.p[i];
    hit(q('.turn'), () => act(i, 'turn')); hit(q('.drop'), () => act(i, 'drop')); hit(this.q.slot, () => act(i, 'hold')); if (!i) q('.menu-b').onclick = () => pause(true);
    const pad = q('.pad'), s = flip ? -1 : 1; let d = null; this.lean = null;
    // the finger's place against its anchor. The anchor walks along one step at a time, so the
    // planet is always exactly as far round as the finger is, and the outline is the nearest step
    const follow = (ev, end) => {
      const px = (ev.clientX - d.ox) * s, py = (ev.clientY - d.oy) * s; d.far = Math.max(d.far, Math.hypot(px, py)); if (!d.go && d.far <= FEEL.slack) return;
      if (!d.go) { d.go = true; const l = Math.hypot(px, py) || 1; d.x = px / l * FEEL.slack; d.y = py / l * FEEL.slack; }
      const z = Math.max(FEEL.min, Math.min(e.clientWidth, e.clientHeight) * FEEL.step), k = save.invert ? -1 : 1, name = (h, v) => h ? v * k > 0 ? 'left' : 'right' : v * k > 0 ? 'up' : 'down'; let dx = px - d.x, dy = py - d.y;
      for (let guard = 0; guard < 24; guard++) {
        const ax = Math.abs(dx), ay = Math.abs(dy); if (d.h === undefined || ax > ay * FEEL.bias) d.h = ax >= ay; else if (ay > ax * FEEL.bias) d.h = false;
        const v = d.h ? dx : dy, sg = Math.sign(v), take = end ? .5 : FEEL.take; if (Math.abs(v) < z * take) break;
        if (act(i, name(d.h, v))) { d.m++; if (d.h) { dx -= sg * z; dy *= FEEL.cross; } else { dy -= sg * z; dx *= FEEL.cross; } } else { d.m++; dx = dy = 0; }
      }
      d.x = px - dx; d.y = py - dy; const v = d.h ? dx : dy, p = P(), dir = name(d.h, v); this.lean = p && v && !end ? { d: dir, k: Math.min(1, Math.abs(v) / z) * (p.fits(dir) ? 1 : FEEL.wall) } : null;
    };
    pad.addEventListener('pointerdown', ev => { snd.on(); if (d) return; d = { id: ev.pointerId, ox: ev.clientX, oy: ev.clientY, x: 0, y: 0, t: performance.now(), m: 0, far: 0 }; try { pad.setPointerCapture(ev.pointerId); } catch (e) {} });
    pad.addEventListener('pointermove', ev => { if (d && d.id === ev.pointerId && P()) follow(ev, false); });
    const up = ev => {
      if (!d || d.id !== ev.pointerId) return; const ok = ev.type === 'pointerup' && P(); if (ok) follow(ev, true);   // where the finger left counts too, so a swipe's last step is never lost
      if (ok && !d.m && performance.now() - d.t < FEEL.tapMs && d.far < FEEL.tap) act(i, 'turn'); d = null; this.lean = null;
    };
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(k, up); this.set = {};
  }
  pop(a, b) { const p = this.q.pop; p.className = 'pop'; p.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; p.append(s); } void p.offsetWidth; p.className = 'pop run'; }
  say(t) { if (this.said === t) return; this.said = t; this.q.say.textContent = ''; if (t) { const s = document.createElement('span'); s.textContent = t; this.q.say.append(s); } }
  paint(m) {
    // the page is only touched when a number on it really changed
    const p = m.p[this.i], o = m.p[1 - this.i], q = this.q, l = Math.min(1, p.load()), k = Math.round(l * 100), was = this.set, put = (n, v, f) => { if (was[n] !== v) { was[n] = v; f(v); } };
    put('m', Math.round(l * 500) / 10, v => q.m.style.left = v + '%'); put('me', k, v => q.me.textContent = 'You ' + v + '%'); put('hot', l > .7, v => q.orbit.classList.toggle('hot', v)); put('o', !o, v => q.r.hidden = q.you.hidden = v);
    if (o) { const r = Math.min(1, o.load()); put('r', Math.round(1000 - r * 500) / 10, v => q.r.style.left = v + '%'); put('you', Math.round(r * 100), v => q.you.textContent = (m.bot ? m.bot.r.name : 'Them') + ' ' + v + '%'); }
    put('sun', Math.round(p.crit0 / p.crit() * 100) / 100, v => q.sun.style.scale = v); put('edge', l > .7 ? Math.round((l - .7) * 2.4 * (.65 + .35 * Math.sin(performance.now() / 110)) * 50) / 50 : 0, v => q.edge.style.opacity = v);
    const sig = p.next.join() + '|' + p.hold + p.held; if (sig !== this.sig) { this.sig = sig; mini(q.n[0], p.next[0]); mini(q.n[1], p.next[1]); mini(q.hold, p.hold); q.slot.classList.toggle('off', p.held); }
  }
}

/* ---------- match flow ---------- */
const world = new World($('c')); let play = null, demo = null, huds = [], mode = 'menu', paused = false, fall = null, last = 0, lesson = 0, cfg = null, warned = [];
const cur = () => play || demo;
function attract() { demo = new Match({ N: save.N, seed: (Math.random() * 1e9) | 0, two: true }); demo.bots = demo.p.map((p, i) => new Bot(p, RIVALS[2], 7 + i)); world.guest = save.rival; world.setMatch(demo); fall = null; demo.p.forEach(settle); }
// the title shows worlds people have lived on: a few lands already grown, never a whole band
function settle(p, w) {
  const g = p.g, C = g.C, at = world.balls[w].stand, home = [[.5, .5, .7], [-.8, .1, .55], [.1, -.75, .6], [.85, -.3, .3], [-.35, .9, -.1], [-.3, -.4, -.85], [.6, .5, -.6]];
  const near = home.map(() => [9, 0]), order = []; for (let c = 0; c < C; c++) { const d = at[c].d; let b = 9, k = 0; home.forEach((h, i) => { const l = Math.hypot(...h), q = 1 - (d.x * h[0] + d.y * h[1] + d.z * h[2]) / l; if (q < b) { b = q; k = i; } }); order.push([b, c, 1 + (k + w * 3) % 7]); }
  order.sort((a, b) => a[0] - b[0]).slice(0, C * .46 | 0).forEach(([, c, v], i) => { p.cells[c] = v; if (i < C * .13) p.cells[C + c] = v; });
  for (const b of g.bands) if (b.every(c => p.cells[c])) p.cells[b[0]] = p.cells[C + b[0]] = 0;
  p.rev++;
}

function start(c) {
  cfg = c; snd.on(); const seed = window.__seed || (Math.random() * 1e9) | 0; play = new Match({ N: c.N || save.N, seed, rival: c.rival || null, two: !!c.two }); demo = null; fall = null; warned = [];
  huds.forEach(h => h.e.remove()); huds = []; world.setMatch(play); mode = 'play'; paused = false; lesson = save.taught || c.two ? 9 : 0;
  layout(); show(); huds.forEach(h => h.pop(c.two ? 'Ready' : c.rival ? 'You and ' + c.rival.name : 'Hold on', c.two ? 'One world will fall' : c.rival ? 'One world will fall' : 'The storm keeps coming'));
}
function layout() {
  const W = innerWidth, H = innerHeight; if (!play) { huds.forEach(h => h.e.remove()); huds = []; return; }
  const two = cfg.two, tall = H > W, flip = two && tall && !matchMedia('(pointer:fine)').matches || (two && tall); const want = two ? 2 : 1;
  if (huds.length !== want || (huds[1] && huds[1].flip !== flip)) { huds.forEach(h => h.e.remove()); huds = []; for (let i = 0; i < want; i++) huds.push(new Hud(i, i === 1 && flip)); }
  const box = i => !two ? [0, 0, W, H] : tall ? (i ? [0, 0, W, H / 2] : [0, H / 2, W, H / 2]) : (i ? [W / 2, 0, W / 2, H] : [0, 0, W / 2, H]);
  huds.forEach((h, i) => { const [x, y, w, k] = box(i); h.rect = [x, H - y - k, w, k]; Object.assign(h.e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: k + 'px' }); if (two && tall) h.e.style.setProperty('--t', '0px'); });
}
function resize() { world.size(innerWidth, innerHeight); layout(); }
addEventListener('resize', resize);
function show() { $('title').hidden = mode !== 'menu'; $('over').hidden = mode !== 'over'; $('pause').hidden = !(paused && mode === 'play'); $('huds').hidden = mode === 'menu'; }
function pause(v) { if (mode !== 'play') return; paused = v; show(); }
function menu() { mode = 'menu'; play = null; layout(); attract(); draw(); show(); }

function act(i, a) {
  if (!play || paused || mode !== 'play') return false; if (play.bot && i) return false; const p = play.p[i]; if (!p) return false;
  const went = a === 'turn' ? p.rotate() : a === 'drop' ? p.drop() : a === 'hold' ? p.swap() : p.move(a);
  if (lesson < 9) { const need = ['move', 'turn', 'drop'][lesson]; if ((need === 'move' && /left|right|up|down/.test(a) && ++act.n > 2) || need === a) lesson++; }
  return went;
}
act.n = 0;
const K1 = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', KeyX: 'turn', KeyF: 'turn', KeyR: 'turn', Space: 'drop', KeyC: 'hold' };
const K2 = [{ KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', KeyF: 'turn', KeyG: 'drop', KeyH: 'hold' }, { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Comma: 'turn', Period: 'drop', Slash: 'hold' }];
addEventListener('keydown', e => {
  if (e.code === 'Escape') { if (!$('how').hidden) $('how').hidden = true; else pause(!paused); return; }
  if (mode !== 'play' || paused) return; snd.on();
  (cfg.two ? K2 : [K1]).forEach((k, i) => { const a = k[e.code]; if (!a) return; e.preventDefault(); if (e.repeat && !/left|right|up|down/.test(a)) return; act(i, a); });
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });

function hear(m) {
  m.p.forEach((p, i) => {
    const mine = !m.bot || i === 0, v = mine ? 1 : .22, h = huds[i];
    for (const e of p.ev) {
      if (mine && (e.e === 'move' || e.e === 'turn' || e.e === 'bump' || e.e === 'hold')) snd.hit(e.e);
      if (e.e === 'lock') { snd.hit('land', v); if (e.crushed && h) h.pop('Crushed', 'Too tall there. That weight stays in your core'); }
      if (e.e === 'clear') {
        const n = e.bands.length; snd.hit('band', v, e.chain);
        if (h) h.pop(n > 1 ? n + ' bands at once' : e.chain > 1 ? e.chain + ' in a row' : 'Full band', e.shot && !e.send ? e.shot + ' meteors shot down' : m.solo ? 'Lighter' : e.send + ' meteors away'); if (i === 0 && play && lesson < 9) { lesson = 9; save.taught = true; keep(); }
        if (i === 0 && m.bot && !save.firstBand) { save.firstBand = 1; keep(); tell('first_band'); }
      }
      if (e.e === 'quake') snd.hit('quake', v); if (e.e === 'rock') snd.hit('rock', v);
      if (e.e === 'warn' && h) { h.pop('Meteors', e.n + ' coming. Close a band to stop them'); snd.hit('warn'); }
      if (e.e === 'dead') { if (h) h.pop('Orbit lost'); snd.hit('orbit'); }
    }
    if (h && mine) { const l = p.load(); if (l > .8 && l < 1 && !p.dead && !warned[i]) { warned[i] = true; h.pop('Orbit failing', 'Clear some weight'); } if (l < .6) warned[i] = false; }
    p.ev.length = 0;
  });
}
const LESSON = ['Drag to spin your planet under the piece', 'Tap the planet to turn the piece', 'Fill the gold gaps to close a band, then press Drop', 'Outline turns gold? That drop closes a band'];

function finish() {
  mode = 'over'; const i = play.over, p = play.p[0], win = i !== 0, m = Math.floor(play.t / 60), s = String(Math.floor(play.t % 60)).padStart(2, '0');
  if (cfg.two) $('ot').textContent = 'Player ' + (i ? 1 : 2) + ' is still in orbit'; else if (play.solo) { $('ot').textContent = 'You rode it out for ' + m + ':' + s; if (play.t > save.best) { save.best = play.t; tell('storm_best'); } } else { $('ot').textContent = win ? play.bot.r.name + ' fell into the star' : 'Your world fell into the star'; if (win) { const id = play.bot.r.id; if (!save.wins[id]) tell('beat_' + id); save.wins[id] = (save.wins[id] || 0) + 1; } }
  keep(); const rows = [['Time', m + ':' + s], ['Bands closed', p.stat.bands], ['Bands in a row', p.stat.best]]; if (!play.solo) rows.splice(2, 0, ['Meteors thrown', p.stat.sent]); if (fps && fps.ms > 2000) rows.push(['Frames a second', Math.round(fps.n * 1000 / fps.ms) + ', low ' + Math.min(fps.low, 999)]); fps = null; $('od').textContent = ''; rows.forEach(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; $('od').append(t, d); });
  huds.forEach(h => h.say('')); show();
}

// frames a second, counted on the phone itself while a match runs: the whole match and its worst second
let fps = null; function speed(t) { if (!fps) { fps = { n: 0, ms: 0, was: t, sn: 0, st: t, low: 999 }; return; } const d = t - fps.was; fps.was = t; if (d > 400) { fps.sn = 0; fps.st = t; return; } fps.n++; fps.ms += d; fps.sn++; if (t - fps.st >= 1000) { fps.low = Math.min(fps.low, Math.round(fps.sn * 1000 / (t - fps.st))); fps.sn = 0; fps.st = t; } }
const STEP = 1 / 60; let acc = 0;
function tick(dt) {
  const m = cur(); if (!m) return;
  if (!(paused && mode === 'play')) {
    acc = Math.min(acc + dt, .1); while (acc >= STEP) { if (m.bots) m.bots.forEach(b => b.step(STEP)); m.step(STEP); acc -= STEP; }
    if (m.over !== null && !fall) fall = { i: m.over, k: 0 };
    if (fall) { const was = fall.k; fall.k = Math.min(1, fall.k + dt / 3.4); if (was < 1 && fall.k >= 1) { if (!play) world.flash = 1.4; if (play) { world.hit(); snd.hit('crash'); } fall.t = 0; } if (fall.k >= 1) { fall.t += dt; if (fall.t > 1.3) { if (play && mode === 'play') finish(); else if (!play) attract(); } } }
    world.balls.forEach((b, i) => { b.lean = play && huds[i] && !fall ? huds[i].lean : null; }); world.step(cur(), dt); if (play) { hear(play); if (mode === 'play' && !fall) snd.music(dt, Math.min(1, play.p[0].load())); } else m.p.forEach(p => p.ev.length = 0);
  }
  if (play && mode === 'play') huds.forEach((h, i) => {
    h.paint(play); if (h.fell !== !!fall) h.e.classList.toggle('fall', h.fell = !!fall);
    const tall = play.p[i].cur && world.balls[i].crush; h.say(fall ? '' : tall ? 'Too tall here. The red blocks get crushed' : lesson < 9 && !i ? LESSON[world.balls[i].ready ? 3 : Math.min(lesson, 3)] : '');
  });
  const views = play ? huds.map(h => ({ i: h.i, rect: h.rect, flip: h.flip})) : [{ i: 0, rect: [0, 0, innerWidth, innerHeight], ...(innerHeight > innerWidth ? { zoom: 1.5, shift: [0, .045] } : { zoom: 1.75, shift: [.27, -.17], side: true }) }];
  world.draw(cur(), views, dt, fall, !play);
}
function loop(t) {
  requestAnimationFrame(loop); const ms = t - last, dt = Math.min(.05, ms / 1000); last = t; if (window.__hold) return;
  if (!document.hidden && !paused && !fall) world.frame(ms); tick(dt);
  if (play && mode === 'play' && !paused && !document.hidden) speed(t);
}

/* ---------- the heaviest moments, on purpose: for tests, and on a phone with ?fps=1&worst=tall ---------- */
function worst(name) {
  const two = name === 'two'; start({ N: name === 'giant' ? 5 : 4, ...(two ? { two: true } : { rival: RIVALS[0] }) }); lesson = 9; const g = play.grid;
  play.p.slice(0, two ? 2 : 1).forEach(p => {
    for (let l = 0; l < (name === 'meteors' ? 2 : MAX); l++) { for (let c = 0; c < g.C; c++) p.cells[l * g.C + c] = (c * 7 + l * 3) % 29 ? 1 + (c * 5 + l * 2 + (c >> 2)) % 7 : 0; for (const b of g.bands) if (b.every(c => p.cells[l * g.C + c])) p.cells[l * g.C + b[l * 5 % b.length]] = 0; }
    p.rev++; p.crit0 = p.mass() * 2; if (name === 'meteors') p.receive(24);
  });
}
// ?fps=1: frames a second now, the worst whole second so far, the quality step, and what the last frame cost
if (ASK.get('fps') === '1') {
  const o = document.createElement('div'); o.id = 'fps'; document.body.append(o); let n = 0, from = 0, was = 0, low = 999;
  const count = t => {
    requestAnimationFrame(count); if (document.hidden || t - was > 1000) { n = 0; from = t; } was = t; n++; if (t - from < 1000) return;
    const f = Math.round((n - 1) * 1000 / (t - from)), c = world.cost(); if (t > 5000) low = Math.min(low, f); n = 1; from = t; o.textContent = f + ' a second, worst ' + (low === 999 ? f : low) + ', step ' + c.step + ' of ' + world.pace.last + ', ' + c.draws + ' draws, ' + Math.round(c.triangles / 1000) + 'k triangles, ' + (c.pixels / 1e6).toFixed(2) + ' Mpx';
  }; requestAnimationFrame(count);
}

// ?sounds=1: every sound once, in order, each named, then ten seconds of the pulse. For listening, never linked from the game
if (ASK.get('sounds') === '1') {
  const b = document.createElement('button'), NAMES = { move: 'Step', turn: 'Turn', bump: 'Blocked', hold: 'Hold', land: 'Piece lands', band: 'Band closed', quake: 'Quake', rock: 'Meteor hits', warn: 'Meteors coming', orbit: 'Orbit lost', crash: 'Into the star' }; b.id = 'reel'; b.textContent = 'Play every sound'; document.body.append(b);
  b.onclick = async () => {
    if (b.busy) return; b.busy = true; snd.on(); const was = save.sound, wait = s => new Promise(r => setTimeout(r, s * 1000)); save.sound = true; let i = 0;
    for (const n in NAMES) { b.textContent = ++i + ' of 12. ' + NAMES[n]; snd.hit(n); await wait(n === 'orbit' ? 3.2 : n === 'crash' ? 2.4 : 1.3); }
    b.textContent = '12 of 12. The pulse, calm to heavy'; for (let t = 0; t < 10; t += .05) { snd.music(.05, t / 10); await wait(.05); } save.sound = was; b.textContent = 'Play every sound'; b.busy = false;
  };
}

/* ---------- menu ---------- */
function draw() {
  $('rivals').textContent = ''; RIVALS.forEach(r => { const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', r.id === save.rival); b.textContent = r.name; const e = document.createElement('em'); e.textContent = save.wins[r.id] ? save.wins[r.id] + (save.wins[r.id] > 1 ? ' wins' : ' win') : 'New'; b.append(e); b.onclick = () => { save.rival = world.guest = r.id; if (world.balls[1]) world.balls[1].crown(r.id); keep(); draw(); }; $('rivals').append(b); });
  $('rl').textContent = RIVALS.find(r => r.id === save.rival).line;
  $('sizes').textContent = ''; [[3, 'Moonlet', 'quick'], [4, 'World', 'classic'], [5, 'Giant', 'long']].forEach(([n, a, s]) => { const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', n === save.N); b.textContent = a; const e = document.createElement('em'); e.textContent = s; b.append(e); b.onclick = () => { save.N = n; keep(); draw(); attract(); }; $('sizes').append(b); });
  $('snd').textContent = save.sound ? 'Sound on' : 'Sound off'; $('drag').textContent = save.invert ? 'Drag moves the piece' : 'Drag spins the planet';
}
$('play').onclick = () => start({ rival: RIVALS.find(r => r.id === save.rival) }); $('two').onclick = () => start({ two: true }); $('solo').onclick = () => start({ solo: true });
$('help').onclick = () => { $('how').hidden = false; }; document.querySelector('[data-close]').onclick = () => { $('how').hidden = true; }; $('exit').onclick = () => window.SWS_EXIT();
$('resume').onclick = () => pause(false); $('quit').onclick = $('home').onclick = menu; $('again').onclick = () => start(cfg);
$('snd').onclick = () => { save.sound = !save.sound; keep(); draw(); }; $('drag').onclick = () => { save.invert = !save.invert; keep(); draw(); };
draw(); attract(); resize(); requestAnimationFrame(t => { last = t; loop(t); });
if (ASK.get('fps') === '1' && ASK.get('worst')) worst(ASK.get('worst'));
window.__deorbit = { get m() { return cur(); }, tick, world, start, worst, get huds() { return huds; }, get fall() { return fall; }, get mode() { return mode; } };   // for test/shots.mjs
