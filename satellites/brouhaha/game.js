/* Page glue: menus, thumbs, keys, controller, HUD, and the clock that feeds the rules. */
import { makeWorld, step, BAR, FX, stacks, gap, moveOf } from './sim.js';
import { FIGHTERS } from './fighters.js';
import { GEAR, SLOTS } from './gear.js';
import { makeAI } from './ai.js';
import { View, fxColor } from './view.js';
import { wake, play, forEvents, S } from './sound.js';
const $ = q => document.querySelector(q), ids = Object.keys(FIGHTERS), LEVELS = ['Easy', 'Fair', 'Mean'], el = (t, o = {}) => Object.assign(document.createElement(t), o);
let set = { you: 'goose', them: 'rasputin', gear: { hand: 'pan', head: 'party', pocket: 'sauce' }, lv: 0, sound: true, taught: 0 };
try { const s = JSON.parse(localStorage.getItem('brouhaha') || '{}'); if (FIGHTERS[s.you] && FIGHTERS[s.them]) set = Object.assign(set, s); } catch (e) { /* private mode */ }
const save = () => { try { localStorage.setItem('brouhaha', JSON.stringify(set)); } catch (e) { /* fine */ } };
const view = new View($('#gl')); let w, ai, mode = 'menu', acc = 0, last = 0, slow = 1, slowT = 0, seed = Date.now() % 1e6, paused = false, comboT = 0, cardT = 0;
const lab = { foe: 'stand', full: true, slow: false }; S.on = set.sound;
export const input = { block: false, heavy: false, press: null };

/* menu */
const pics = {}; for (const id of ids) pics[id] = view.portrait(id, FIGHTERS[id]);
const fit = () => view.size(innerWidth, innerHeight); addEventListener('resize', fit); fit();
for (const who of ['you', 'them']) for (const id of ids) { const b = el('button', { onclick: () => { set[who] = id; wake(); play('tick'); draw(); } }); b.style.backgroundImage = `url(${pics[id]})`; b.dataset.id = id; b.setAttribute('aria-label', FIGHTERS[id].name); $('#' + who).append(b); }
for (const s of SLOTS) { const b = el('button', { id: 'g-' + s, onclick: () => { const o = Object.keys(GEAR).filter(g => GEAR[g].slot === s).concat(null); set.gear[s] = o[(o.indexOf(set.gear[s]) + 1) % o.length]; play('tick'); draw(); } }); $('#gear').append(b); }
LEVELS.forEach((n, i) => $('#lv').append(el('button', { textContent: n, onclick: () => { set.lv = i; play('tick'); draw(); } })));
function draw() {
  for (const who of ['you', 'them']) document.querySelectorAll('#' + who + ' button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === set[who]));
  const d = FIGHTERS[set.you], r = $('#rule'); r.replaceChildren(el('b', { textContent: `${d.name}, ${d.kind}` }), document.createTextNode(`${d.rule}. ${d.ruleLine}`));
  for (const s of SLOTS) { const g = GEAR[set.gear[s]]; $('#g-' + s).replaceChildren(g ? g.name : 'Empty ' + s, el('small', { textContent: g ? g.line : 'Tap to fill' })); }
  document.querySelectorAll('#lv button').forEach((b, i) => b.setAttribute('aria-pressed', i === set.lv)); save(); build();
}
function build() { w = makeWorld({ id: set.you, gear: SLOTS.map(s => set.gear[s]) }, { id: set.them, gear: mode === 'fight' && set.lv ? rivalGear() : [], hpx: mode === 'fight' ? [.85, 1, 1.1][set.lv] : 1, atkx: mode === 'fight' ? [.75, 1, 1.1][set.lv] : 1 }, ++seed); if (mode === 'menu') { w.f[0].x = -.95; w.f[1].x = .95; } view.load(w); }
const rivalGear = () => SLOTS.map(s => { const o = Object.keys(GEAR).filter(g => GEAR[g].slot === s); return o[(seed * 7 + s.length) % o.length]; });
function start(m) { wake(); mode = m; build(); ai = makeAI(set.lv, seed); paused = false; acc = 0; slow = 1; slowT = 0; input.block = input.heavy = false; input.press = null; $('#menu').hidden = true; $('#end').hidden = true; $('#hud').hidden = $('#specials').hidden = false; $('#coach').hidden = m === 'practice' || set.taught > 1; $('#lab').hidden = m !== 'practice'; $('#combo').hidden = true; $('#card').hidden = true; $('#pops').replaceChildren(); w.f.forEach((f, i) => { side[i].name.textContent = f.def.name; }); if (m === 'practice') { w.intro = 1; drawLab(); } else card('Ready', 1); }
function menu() { mode = 'menu'; $('#menu').hidden = false; $('#end').hidden = true; $('#hud').hidden = true; draw(); }
$('#fight').onclick = () => start('fight'); $('#practice').onclick = () => start('practice'); $('#again').onclick = () => { if (paused && !w.over) resume(); else start(mode); }; $('#change').onclick = menu;
$('#mute').onclick = () => { set.sound = S.on = !S.on; save(); $('#mute').textContent = S.on ? 'Sound on' : 'Sound off'; };
$('#pause').onclick = () => { if (!w.over) panel('Paused', 'Keys: J hit, K dash, L heavy, Space block, S hop back, 1 2 3 specials. A controller works too.', 'Resume'); }; const resume = () => { paused = false; $('#specials').hidden = false; $('#end').hidden = true; };
function panel(h, p, a) { paused = true; $('#specials').hidden = $('#card').hidden = true; $('#end h2').textContent = h; $('#end p').textContent = p; $('#again').textContent = a; $('#mute').textContent = S.on ? 'Sound on' : 'Sound off'; $('#end').hidden = false; }
document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'menu' && !paused && !w.over) $('#pause').click(); });

/* practice: what the builders use to feel a change */
function drawLab() { const L = $('#lab'); L.replaceChildren(...[[{ stand: 'They stand', block: 'They block', hit: 'They attack', ai: 'They fight' }[lab.foe], () => { const o = ['stand', 'block', 'hit', 'ai']; lab.foe = o[(o.indexOf(lab.foe) + 1) % 4]; }], [lab.full ? 'Power full' : 'Power normal', () => { lab.full = !lab.full; }], [lab.slow ? 'Slow' : 'Full speed', () => { lab.slow = !lab.slow; }]].map(([t, f]) => el('button', { textContent: t, onclick: () => { f(); drawLab(); } })), el('p', { id: 'read' })); }
function dummy() { const f = w.f[1], o = {}; if (lab.foe === 'ai') return ai(w, f); if (lab.foe === 'block') o.block = true; if (lab.foe === 'hit' && w.t % 95 === 0) o.press = 'medium'; return o; }

/* thumbs */
const hold = {}; const gl = $('#gl');
gl.addEventListener('pointerdown', e => { wake(); if (mode === 'menu' || paused) return; const left = e.clientX < innerWidth * .45; try { gl.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } const h = hold[e.pointerId] = { left, x: e.clientX, y: e.clientY, used: false, t: 0, age: 0, seen: 0 }; if (left) input.block = true; });
/* asked once a frame, after the moves of that frame are in, so a slow frame can never turn a swipe into a heavy */
function holds(now) { for (const h of Object.values(hold)) if (h.t = h.t || now, h.age = now - h.t, !h.left && !h.used && ++h.seen > 3 && h.age > 160) { h.used = true; input.heavy = true; } }
gl.addEventListener('pointermove', e => { const h = hold[e.pointerId]; if (!h || h.used) return; const d = Math.hypot(e.clientX - h.x, e.clientY - h.y); if (h.left ? d > 30 && h.age < 260 : d > 24) { h.used = true; if (h.left) { input.block = false; input.press = 'back'; } else { input.press = 'medium'; } } });
const lift = e => { const h = hold[e.pointerId]; if (!h) return; delete hold[e.pointerId]; if (h.left) input.block = Object.values(hold).some(q => q.left && !q.used); else { if (!h.used && e.type === 'pointerup') input.press = 'light'; input.heavy = false; } }; gl.addEventListener('pointerup', lift); gl.addEventListener('pointercancel', lift); gl.addEventListener('contextmenu', e => e.preventDefault());
[1, 2, 3].forEach(n => $('#s' + n).addEventListener('pointerdown', e => { e.preventDefault(); wake(); input.press = 's' + n; })); [1, 2, 3].forEach(n => $('#s' + n).addEventListener('keydown', e => { if (e.key === 'Enter') input.press = 's' + n; }));
/* keys and controller */
const KEY = { KeyJ: 'light', KeyK: 'medium', KeyS: 'back', ArrowDown: 'back', Digit1: 's1', Digit2: 's2', Digit3: 's3' };
addEventListener('keydown', e => { if (e.repeat || mode === 'menu' || paused) return; if (KEY[e.code]) input.press = KEY[e.code]; if (e.code === 'KeyL') input.heavy = true; if (e.code === 'Space') { e.preventDefault(); input.block = true; } if (e.code === 'Escape') $('#pause').click(); });
addEventListener('keyup', e => { if (e.code === 'KeyL') input.heavy = false; if (e.code === 'Space') input.block = false; });
const PAD = { 0: 'back', 2: 'light', 3: 'medium', 12: 's3', 14: 's1', 15: 's2' }; let was = [];
function pad() { const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null; if (!p) return; const now = p.buttons.map(b => b.pressed), dn = i => now[i] && !was[i], ch = i => !!now[i] !== !!was[i]; if (mode === 'menu') { if (dn(0) || dn(9)) start('fight'); } else if (paused) { if (dn(0) || dn(9)) $('#again').click(); if (dn(1)) menu(); } else { for (const i in PAD) if (dn(i)) input.press = PAD[i]; if (ch(1)) input.heavy = now[1]; if (ch(4) || ch(6)) input.block = now[4] || now[6]; if (dn(9)) $('#pause').click(); } was = now; }

/* HUD */
const side = ['.a', '.b'].map(s => { const q = $('.side' + s); return { name: q.querySelector('.name'), hp: q.querySelector('.hp'), v: q.querySelector('.v'), g: q.querySelector('.g'), pw: [...q.querySelectorAll('.pw i')], fx: q.querySelector('.fx'), sig: '' }; });
function hud() { w.f.forEach((f, i) => { const s = side[i], k = Math.max(0, f.hp / f.max); s.v.style.transform = s.g.style.transform = `scaleX(${k})`; s.hp.classList.toggle('low', k < .25); s.pw.forEach((b, n) => { b.style.width = Math.max(0, Math.min(1, f.pw / BAR - n)) * 100 + '%'; });
    const L = {}; f.fx.forEach(e => { L[e.k] = (L[e.k] || 0) + 1; }); const chips = Object.entries(L).map(([k, n]) => [FX[k].name + (n > 1 ? ' ' + n : ''), fxColor(k)]); if (f.mem.flavor) chips.push(['Soaked: ' + FX[f.mem.flavor].name, fxColor(f.mem.flavor)]); if (f.mem.lives !== undefined) chips.unshift([f.mem.lives ? 'Gets up ' + (f.mem.lives > 1 ? 'twice' : 'once') : 'Last life', '#cdb4f0']); f.loot.forEach(l => chips.push(['Stole ' + l.g.name, '#f2b632'])); const sig = JSON.stringify(chips); if (sig !== s.sig) { s.sig = sig; s.fx.replaceChildren(...chips.map(([t, c]) => { const b = el('b', { textContent: t }); b.style.setProperty('--c', c); return b; })); } });
  [1, 2, 3].forEach(n => $('#s' + n).classList.toggle('on', w.f[0].pw >= n * BAR)); if (comboT > 0 && --comboT === 0) $('#combo').hidden = true; if (cardT > 0 && --cardT === 0) $('#card').hidden = true;
  if (mode === 'practice') { const f = w.f[0], m = f.mv; $('#read').textContent = `gap ${gap(w).toFixed(2)}, ${f.st}${m ? ' ' + f.mk + ' ' + f.t : ''}, combo ${f.combo}, light reach ${moveOf(f, 'L').reach}`; } }
function pop(t, x, y, c = '') { const [a, b] = view.toScreen(x, y), P = $('#pops'); if (P.children.length > 12) P.firstChild.remove(); const e = el('div', { className: 'pop ' + c, textContent: t }); e.style.left = Math.max(44, Math.min(innerWidth - 44, a)) + 'px'; e.style.top = b + 'px'; e.onanimationend = () => e.remove(); P.append(e); }
function card(t, s = 1.2) { const c = $('#card'); c.hidden = true; c.textContent = t; void c.offsetWidth; c.hidden = false; cardT = s * 60 | 0; }
function events() { for (const e of w.ev) { const f = e.i >= 0 ? w.f[e.i] : null, y = 2.1;
    if (e.k === 'hit') { pop(e.v, f.x + (Math.random() - .5) * .5, y + Math.random() * .35, e.big || e.crit ? 'big' : ''); if (e.caught) pop('Caught!', f.x, 2.75, 'word'); if (e.i === 1) { const c = $('#combo'); if (e.combo > 1) { c.replaceChildren(String(e.combo), el('small', { textContent: 'hits' })); c.hidden = false; comboT = 90; } if (set.taught < 3 && !$('#coach').hidden && w.f[0].combo > 4) { $('#coach').hidden = true; set.taught++; save(); } } else $('#combo').hidden = true; }
    if (e.k === 'blocked') pop(e.v, f.x, y); if (e.k === 'parry') { pop('Parry!', f.x, 2.6, 'word'); slow = .35; slowT = .28; } if (e.k === 'evade') { pop('Dodged!', f.x, 2.5, 'word'); slow = .3; slowT = .3; } if (e.k === 'clash') pop('Clash!', (w.f[0].x + w.f[1].x) / 2, 2.4, 'word'); if (e.k === 'break') pop('Guard broken', f.x, 2.6, 'word'); if (e.k === 'immune') pop('No ' + FX[e.fx].name, f.x, 2.6, 'bad'); if (e.k === 'dot') pop(e.v, f.x - f.dir * .4, 1.7, 'bad');
    if (e.k === 'steal') pop('Stole ' + (FX[e.what] ? FX[e.what].name : e.what), f.x, 2.7, 'word'); if (e.k === 'special') card(e.name, e.n === 3 ? 1.5 : .8); if (e.k === 'revive') { card('Not dead yet', 1.2); slow = .4; slowT = .5; } if (e.k === 'split') pop('One fell out!', f.x, 2.5, 'word'); if (e.k === 'soak') pop('Soaked ' + FX[e.fx].name, f.x, 2.5, 'word'); if (e.k === 'bell') card('Go', .5); if (e.k === 'ko') { slow = .22; slowT = 1.1; card('Down and out', 1.6); } } }

function tick() { const f = w.f[0]; f.px = f.x; w.f[1].px = w.f[1].x; let mine = { block: input.block, heavy: input.heavy, press: input.press }; input.press = null; if (mode === 'menu') mine = {};
  if (mode === 'menu') { w.intro = 0; w.f.forEach(q => { q.t++; }); return; }
  if (mode === 'practice') { w.f.forEach(q => { if (lab.full) { q.pw = q.i ? q.pw : 300; } if (q.hp < q.max * .3 && lab.foe !== 'ai') { q.hp = q.max; if (q.mem.n) { q.mem.n = 3; q.spd = 1; } } }); }
  step(w, mine, mode === 'practice' ? dummy() : ai(w, w.f[1])); view.tick(w); forEvents(w); events(); w.ev = [];
  if (w.over && w.t - w.over.t > 170 && !paused) { const me = w.over.win === 0, s = f.stats, d = w.f[w.over.win].def; panel(me ? 'You win' : d.name + ' wins', `Longest combo ${f.best}. Parries ${s.parry}, dodges ${s.evade}, catches ${s.intercept}.`, 'Again'); } }
let ms = 16; function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; ms = ms * .95 + dt * 50; pad(); holds(now); if (paused) { view.frame(w.over ? dt : 0, w, 1); return; }
  if (slowT > 0 && (slowT -= dt) <= 0) slow = 1; const k = slow * (mode === 'practice' && lab.slow ? .3 : 1); acc += dt * k; let n = 0; while (acc >= 1 / 60 && n++ < 5) { acc -= 1 / 60; tick(); if (paused) break; } if (mode !== 'menu') hud(); view.frame(dt * k, w, Math.min(1, acc * 60), mode === 'menu' ? { span: innerWidth < innerHeight ? 4.4 : 9, ty: innerWidth < innerHeight ? -.75 : 1.2, dx: innerWidth < innerHeight ? 0 : 2.3 } : null); }
draw(); requestAnimationFrame(loop);
window.BH = { get w() { return w; }, view, input, start, set, get ms() { return ms; }, tick, lab, hud };   // for the test scripts and the console
