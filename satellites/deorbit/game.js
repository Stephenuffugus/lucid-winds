/* DEORBIT: input, HUD, sound and match flow. Rules live in engine.js, pictures in world.js. */
import { Match, Bot, RIVALS, PIECES } from './engine.js?v=20261229b';
import { World, LANDS } from './world.js?v=20261229b';

const $ = id => document.getElementById(id), KEY = 'deorbit.v1';
let save = { wins: {}, sound: true, invert: false, rival: 'pip', N: 4, best: 0, taught: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const tell = moment => { try { if (parent !== window) parent.postMessage({ sws: 'earn', moment }, '*'); } catch (e) {} };

/* ---------- sound: all synthesised ---------- */
const snd = {
  on() { if (!this.a) { try { this.a = new (window.AudioContext || window.webkitAudioContext)(); this.o = this.a.createGain(); this.o.gain.value = .5; const c = this.a.createDynamicsCompressor(); this.o.connect(c); c.connect(this.a.destination); const n = this.a.createBuffer(1, this.a.sampleRate, this.a.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.n = n; } catch (e) { return; } } if (this.a.state === 'suspended') this.a.resume(); },
  tone(f, d, v = .2, type = 'triangle', f2 = f, at = 0) { if (!this.a || !save.sound) return; const t = this.a.currentTime + at, o = this.a.createOscillator(), g = this.a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g); g.connect(this.o); o.start(t); o.stop(t + d + .02); },
  hiss(d, v, f1, f2, at = 0) { if (!this.a || !save.sound) return; const t = this.a.currentTime + at, s = this.a.createBufferSource(), b = this.a.createBiquadFilter(), g = this.a.createGain(); s.buffer = this.n; s.loop = true; b.type = 'lowpass'; b.frequency.setValueAtTime(f1, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); s.connect(b); b.connect(g); g.connect(this.o); s.start(t); s.stop(t + d); },
  beat: 0, step: 0,
  music(dt, load) { // a slow pulse that quickens as you get heavier
    if (!this.a || !save.sound) return; this.beat -= dt; if (this.beat > 0) return; this.beat = .46 - .2 * load; const i = this.step++ % 32, root = [55, 55, 65.4, 49][i >> 3], pent = [1, 1.2, 1.5, 1.8, 2, 2.4, 3];
    if (i % 2 === 0) this.tone(root, .3, .13, 'sine'); if (i % 4 === 2) this.hiss(.05, .025, 6000, 3000); if ((i * 7) % 5 < 2 + load * 2) this.tone(root * 4 * pent[(i * 5 + (i >> 3)) % 7], .5, .032, 'triangle');
  }
};
const SCALE = [392, 466, 523, 587, 698, 784, 932, 1046];

/* ---------- little pictures of pieces ---------- */
function mini(cv, type) {
  const s = 104; cv.width = cv.height = s; const x = cv.getContext('2d'); if (type === null || type === undefined) return;
  const p = PIECES[type], a = p.c.map(c => c[0]), b = p.c.map(c => c[1]), h = Math.max(...a) - Math.min(...a) + 1, w = Math.max(...b) - Math.min(...b) + 1, z = Math.min(32, 100 / Math.max(w, h));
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
    const pad = q('.pad'); let d = null;
    pad.addEventListener('pointerdown', ev => { snd.on(); d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: performance.now(), m: 0 }; try { pad.setPointerCapture(ev.pointerId); } catch (e) {} });
    pad.addEventListener('pointermove', ev => {
      if (!d || d.id !== ev.pointerId || !P()) return; const s = (flip ? -1 : 1), z = Math.max(26, Math.min(e.clientWidth, e.clientHeight) * .088), k = save.invert ? -1 : 1; let dx = (ev.clientX - d.x) * s, dy = (ev.clientY - d.y) * s;
      while (Math.abs(dx) >= z || Math.abs(dy) >= z) {
        const h = Math.abs(dx) >= Math.abs(dy), sg = Math.sign(h ? dx : dy); d.m++;
        if (h) { act(i, sg * k > 0 ? 'left' : 'right'); dx -= sg * z; d.x += sg * z * s; d.y += dy * s * .6; dy *= .4; } else { act(i, sg * k > 0 ? 'up' : 'down'); dy -= sg * z; d.y += sg * z * s; d.x += dx * s * .6; dx *= .4; }
      }
    });
    const up = ev => { if (d && d.id === ev.pointerId) { if (!d.m && ev.type === 'pointerup' && performance.now() - d.t < 320 && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 14) act(i, 'turn'); d = null; } };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  }
  pop(a, b) { const p = this.q.pop; p.className = 'pop'; p.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; p.append(s); } void p.offsetWidth; p.className = 'pop run'; }
  say(t) { if (this.said === t) return; this.said = t; this.q.say.textContent = ''; if (t) { const s = document.createElement('span'); s.textContent = t; this.q.say.append(s); } }
  paint(m) {
    const p = m.p[this.i], o = m.p[1 - this.i], q = this.q, l = Math.min(1, p.load()), k = Math.round(l * 100); q.m.style.left = l * 50 + '%'; q.me.textContent = 'You ' + k + '%'; q.orbit.classList.toggle('hot', l > .7);
    q.r.hidden = q.you.hidden = !o; if (o) { const r = Math.min(1, o.load()); q.r.style.left = 100 - r * 50 + '%'; q.you.textContent = (m.bot ? m.bot.r.name : 'Them') + ' ' + Math.round(r * 100) + '%'; }
    q.sun.style.scale = p.crit0 / p.crit(); q.edge.style.opacity = l > .7 ? (l - .7) * 2.4 * (.65 + .35 * Math.sin(performance.now() / 110)) : 0;
    const sig = p.next.join() + '|' + p.hold + p.held; if (sig !== this.sig) { this.sig = sig; mini(q.n[0], p.next[0]); mini(q.n[1], p.next[1]); mini(q.hold, p.hold); q.slot.classList.toggle('off', p.held); }
  }
}

/* ---------- match flow ---------- */
const world = new World($('c')); let play = null, demo = null, huds = [], mode = 'menu', paused = false, fall = null, last = 0, lesson = 0, cfg = null, warned = [];
const cur = () => play || demo;
function attract() { demo = new Match({ N: save.N, seed: (Math.random() * 1e9) | 0, two: true }); demo.bots = demo.p.map((p, i) => new Bot(p, RIVALS[2], 7 + i)); world.setMatch(demo); fall = null; }

function start(c) {
  cfg = c; snd.on(); const seed = window.__seed || (Math.random() * 1e9) | 0; play = new Match({ N: save.N, seed, rival: c.rival || null, two: !!c.two }); demo = null; fall = null; warned = [];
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
  if (!play || paused || mode !== 'play') return; if (play.bot && i) return; const p = play.p[i]; if (!p) return;
  if (a === 'turn') p.rotate(); else if (a === 'drop') p.drop(); else if (a === 'hold') p.swap(); else p.move(a);
  if (lesson < 9) { const need = ['move', 'turn', 'drop'][lesson]; if ((need === 'move' && /left|right|up|down/.test(a) && ++act.n > 2) || need === a) lesson++; }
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
      if (e.e === 'move' && mine) snd.tone(330 + Math.random() * 30, .04, .05, 'square'); if (e.e === 'turn' && mine) snd.tone(520, .07, .09, 'triangle', 780); if (e.e === 'bump' && mine) snd.tone(120, .06, .1, 'square', 90); if (e.e === 'hold' && mine) snd.tone(440, .1, .09, 'sine', 660);
      if (e.e === 'lock') { snd.tone(150, .16, .34 * v, 'sine', 48); snd.hiss(.09, .13 * v, 1800, 300); if (e.crushed && h) h.pop('Crushed', 'Too tall. That weight stays in your core'); }
      if (e.e === 'clear') {
        const n = e.bands.length; [0, 2, 4, 7].forEach((k, j) => snd.tone(SCALE[Math.min(7, k > 6 ? 7 : k)] * Math.pow(1.122, (e.chain - 1) * 2), .5, .15 * v, 'triangle', undefined, j * .06)); snd.hiss(.9, .16 * v, 400, 7000);
        if (h) h.pop(e.chain > 1 ? 'Quake x' + e.chain : n > 1 ? n + ' bands' : 'Full band', e.shot && !e.send ? e.shot + ' meteors shot down' : m.solo ? 'Lighter' : e.send + ' meteors away'); if (i === 0 && play && lesson < 9) { lesson = 9; save.taught = true; keep(); }
        if (i === 0 && m.bot && !save.firstBand) { save.firstBand = 1; keep(); tell('first_band'); }
      }
      if (e.e === 'quake') snd.tone(70, .4, .26 * v, 'sine', 34); if (e.e === 'rock') { snd.tone(95, .25, .34 * v, 'sawtooth', 32); snd.hiss(.22, .24 * v, 2400, 120); }
      if (e.e === 'warn' && h) { h.pop('Meteors', e.n + ' coming. Close a band to stop them'); snd.tone(660, .16, .12, 'square', 620); snd.tone(660, .16, .12, 'square', 620, .22); }
      if (e.e === 'dead') { if (h) h.pop('Orbit lost'); snd.tone(300, 2.6, .3, 'sawtooth', 30); snd.hiss(2.8, .3, 200, 2600); }
    }
    if (h && mine) { const l = p.load(); if (l > .8 && l < 1 && !p.dead && !warned[i]) { warned[i] = true; h.pop('Orbit failing', 'Clear some weight'); } if (l < .6) warned[i] = false; }
    p.ev.length = 0;
  });
}
const LESSON = ['Drag to spin your planet under the piece', 'Tap the planet to turn the piece', 'Line it up with a gold gap, then press Drop', 'Fill every gold gap to close the band'];

function finish() {
  mode = 'over'; const i = play.over, p = play.p[0], win = i !== 0, m = Math.floor(play.t / 60), s = String(Math.floor(play.t % 60)).padStart(2, '0');
  if (cfg.two) $('ot').textContent = 'Player ' + (i ? 1 : 2) + ' is still in orbit'; else if (play.solo) { $('ot').textContent = 'You rode it out for ' + m + ':' + s; if (play.t > save.best) { save.best = play.t; tell('storm_best'); } } else { $('ot').textContent = win ? play.bot.r.name + ' fell into the star' : 'Your world fell into the star'; if (win) { const id = play.bot.r.id; if (!save.wins[id]) tell('beat_' + id); save.wins[id] = (save.wins[id] || 0) + 1; } }
  keep(); const rows = [['Time', m + ':' + s], ['Bands closed', p.stat.bands], ['Best quake', 'x' + p.stat.best]]; if (!play.solo) rows.splice(2, 0, ['Meteors thrown', p.stat.sent]); if (fps && fps.ms > 2000) rows.push(['Frames a second', Math.round(fps.n * 1000 / fps.ms) + ', low ' + Math.min(fps.low, 999)]); fps = null; $('od').textContent = ''; rows.forEach(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; $('od').append(t, d); });
  huds.forEach(h => h.say('')); show();
}

// frames a second, counted on the phone itself while a match runs: the whole match and its worst second
let fps = null; function speed(t) { if (!fps) { fps = { n: 0, ms: 0, was: t, sn: 0, st: t, low: 999 }; return; } const d = t - fps.was; fps.was = t; if (d > 400) { fps.sn = 0; fps.st = t; return; } fps.n++; fps.ms += d; fps.sn++; if (t - fps.st >= 1000) { fps.low = Math.min(fps.low, Math.round(fps.sn * 1000 / (t - fps.st))); fps.sn = 0; fps.st = t; } }
let slow = 0, frames = 0; const STEP = 1 / 60; let acc = 0;
function tick(dt) {
  const m = cur(); if (!m) return;
  if (!(paused && mode === 'play')) {
    acc = Math.min(acc + dt, .1); while (acc >= STEP) { if (m.bots) m.bots.forEach(b => b.step(STEP)); m.step(STEP); acc -= STEP; }
    if (m.over !== null && !fall) fall = { i: m.over, k: 0 };
    if (fall) { const was = fall.k; fall.k = Math.min(1, fall.k + dt / 3.4); if (was < 1 && fall.k >= 1) { world.flash = 1.4; if (play) { snd.tone(60, 1.8, .5, 'sine', 24); snd.hiss(1.6, .4, 5000, 100); } fall.t = 0; } if (fall.k >= 1) { fall.t += dt; if (fall.t > 1.3) { if (play && mode === 'play') finish(); else if (!play) attract(); } } }
    world.step(cur(), dt); if (play) { hear(play); if (mode === 'play' && !fall) snd.music(dt, Math.min(1, play.p[0].load())); } else m.p.forEach(p => p.ev.length = 0);
  }
  if (play && mode === 'play') { huds.forEach(h => { h.paint(play); h.e.classList.toggle('fall', !!fall); }); if (lesson < 9) huds[0].say(LESSON[Math.min(lesson, 3)]); else huds[0] && huds[0].say(''); }
  const views = play ? huds.map(h => ({ i: h.i, rect: h.rect, flip: h.flip, zoom: fall ? 1 + .22 * Math.min(1, fall.k * 2) : 1, look: fall ? Math.min(1, fall.k * 2) : 0 })) : [{ i: 0, rect: [0, 0, innerWidth, innerHeight], look: 0, ...(innerHeight > innerWidth ? { zoom: 1.5, shift: [0, .045] } : { zoom: 1.75, shift: [.27, -.17], side: true }) }];
  world.draw(cur(), views, dt, fall, !play);
}
function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000); last = t; if (window.__hold) return; tick(dt);
  if (++frames > 90 && !document.hidden) { slow = slow * .97 + dt * .03; if (slow > .0185 && frames > 240) { world.slower(); frames = 91; slow = .0165; } }
  if (play && mode === 'play' && !paused && !document.hidden) speed(t);
}

/* ---------- menu ---------- */
function draw() {
  $('rivals').textContent = ''; RIVALS.forEach(r => { const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', r.id === save.rival); b.textContent = r.name; const e = document.createElement('em'); e.textContent = save.wins[r.id] ? save.wins[r.id] + (save.wins[r.id] > 1 ? ' wins' : ' win') : 'New'; b.append(e); b.onclick = () => { save.rival = r.id; keep(); draw(); }; $('rivals').append(b); });
  $('rl').textContent = RIVALS.find(r => r.id === save.rival).line;
  $('sizes').textContent = ''; [[3, 'Moonlet', 'quick'], [4, 'World', 'classic'], [5, 'Giant', 'long']].forEach(([n, a, s]) => { const b = document.createElement('button'); b.className = 'chip'; b.setAttribute('aria-pressed', n === save.N); b.textContent = a; const e = document.createElement('em'); e.textContent = s; b.append(e); b.onclick = () => { save.N = n; keep(); draw(); attract(); }; $('sizes').append(b); });
  $('snd').textContent = save.sound ? 'Sound on' : 'Sound off'; $('drag').textContent = save.invert ? 'Drag moves the piece' : 'Drag spins the planet';
}
$('play').onclick = () => start({ rival: RIVALS.find(r => r.id === save.rival) }); $('two').onclick = () => start({ two: true }); $('solo').onclick = () => start({ solo: true });
$('help').onclick = () => { $('how').hidden = false; }; document.querySelector('[data-close]').onclick = () => { $('how').hidden = true; }; $('exit').onclick = () => window.SWS_EXIT();
$('resume').onclick = () => pause(false); $('quit').onclick = $('home').onclick = menu; $('again').onclick = () => start(cfg);
$('snd').onclick = () => { save.sound = !save.sound; keep(); draw(); }; $('drag').onclick = () => { save.invert = !save.invert; keep(); draw(); };
draw(); attract(); resize(); requestAnimationFrame(t => { last = t; loop(t); });
window.__deorbit = { get m() { return cur(); }, tick, world, start, get mode() { return mode; } };   // for test/shots.mjs
