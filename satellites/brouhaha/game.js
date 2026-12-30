/* Page glue: menus, thumbs, keys, controller, HUD, and the clock that feeds the rules. */
import { makeWorld, step, BAR, FX, routeFor } from './sim.js';
import { SKILLS, ALL, RIVAL } from './skills.js';
import { look } from './rigs.js';
import { FIGHTERS } from './fighters.js';
import { GEAR, SLOTS } from './gear.js';
import { makeAI } from './ai.js';
import { View, fxColor } from './view.js';
import { wake, play, forEvents, S } from './sound.js';
const $ = q => document.querySelector(q), ids = Object.keys(FIGHTERS), LEVELS = ['Easy', 'Fair', 'Mean'], el = (t, o = {}) => Object.assign(document.createElement(t), o);
let set = { you: 'goose', them: 'rasputin', gear: { hand: 'pan', head: 'party', pocket: 'sauce' }, lv: 0, sound: true, learned: 0, skills: {}, pts: 1, clay: true };
try { const s = JSON.parse(localStorage.getItem('brouhaha') || '{}'); if (FIGHTERS[s.you] && FIGHTERS[s.them]) set = Object.assign(set, s); } catch (e) { /* private mode */ }
const save = () => { try { localStorage.setItem('brouhaha', JSON.stringify(set)); } catch (e) { /* fine */ } };
look.clay = set.clay; const view = new View($('#gl')); let w, ai, mode = 'menu', acc = 0, last = 0, slow = 1, slowT = 0, seed = Date.now() % 1e6, paused = false, comboT = 0, cardT = 0;
const lab = { foe: 'stand', full: true, slow: false, all: true }; S.on = set.sound;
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
function build() { w = makeWorld({ id: set.you, gear: SLOTS.map(s => set.gear[s]), skills: mode === 'practice' && lab.all ? ALL : set.skills }, { id: set.them, skills: mode === 'practice' ? ALL : RIVAL[set.lv], gear: mode === 'fight' && set.lv ? rivalGear() : [], hpx: mode === 'fight' ? [.85, 1, 1.1][set.lv] : 1, atkx: mode === 'fight' ? [.75, 1, 1.1][set.lv] : 1 }, ++seed); if (mode === 'menu') { w.f[0].x = -.95; w.f[1].x = .95; } view.load(w); }
const rivalGear = () => SLOTS.map(s => { const o = Object.keys(GEAR).filter(g => GEAR[g].slot === s); return o[(seed * 7 + s.length) % o.length]; });
function start(m) { wake(); mode = m; build(); ai = makeAI(set.lv, seed); paused = false; acc = 0; slow = 1; slowT = 0; input.block = input.heavy = false; input.press = null; $('#menu').hidden = true; $('#end').hidden = true; $('#hud').hidden = $('#specials').hidden = false; $('#coach').hidden = m === 'practice' || set.learned > 1; paid = false; $('#lab').hidden = m !== 'practice'; $('#combo').hidden = true; $('#card').hidden = true; $('#pops').replaceChildren(); w.f.forEach((f, i) => { side[i].name.textContent = f.def.name; }); if (m === 'practice') { w.intro = 1; drawLab(); } else card('Ready', 1); }
function menu() { mode = 'menu'; paused = false; slow = 1; slowT = 0; $('#menu').hidden = false; $('#end').hidden = true; $('#hud').hidden = true; draw(); }
$('#fight').onclick = () => start('fight'); $('#practice').onclick = () => start('practice'); $('#again').onclick = () => { if (paused && !w.over) resume(); else start(mode); }; $('#change').onclick = menu;
$('#skills').onclick = () => { wake(); $('#tree').hidden = false; tree(); }; $('#done').onclick = () => { $('#tree').hidden = true; draw(); }; $('#refund').onclick = () => { for (const k in set.skills) set.pts += SKILLS[k].cost; set.skills = {}; tree(); };
$('#look').onclick = () => { set.clay = !set.clay; save(); location.reload(); };
$('#mute').onclick = () => { set.sound = S.on = !S.on; save(); $('#mute').textContent = S.on ? 'Sound on' : 'Sound off'; };
$('#pause').onclick = () => { if (!w.over) panel('Paused', 'Keys: J hit, K dash, L heavy, Space block, S hop back, 1 2 3 specials. A controller works too.', 'Resume'); }; const resume = () => { paused = false; $('#specials').hidden = false; $('#end').hidden = true; };
function panel(h, p, a) { paused = true; $('#look').textContent = set.clay ? 'Try ink look' : 'Try clay look'; $('#specials').hidden = $('#card').hidden = true; $('#end h2').textContent = h; $('#end p').textContent = p; $('#again').textContent = a; $('#mute').textContent = S.on ? 'Sound on' : 'Sound off'; $('#end').hidden = false; }
document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'menu' && !paused && !w.over) $('#pause').click(); });

/* the skill board */
let pick = 'counter', paid = false; const KEYS = { L: 'tap', M: 'swipe right', H: 'hold', B: 'swipe left' }, spell = q => { const s = [...q].map(k => KEYS[k]).join(', '); return s[0].toUpperCase() + s.slice(1); };
const about = k => { const d = FIGHTERS[set.you]; if (k === 'counter') return `${SKILLS.counter.line} ${d.name}: ${d.counter.name}. ${d.counter.line}`; const n = { route2: 1, route3: 2 }[k]; return n ? `${d.name}: ${d.routes[n].name}. ${spell(d.routes[n].seq)}. Every fighter has their own.` : SKILLS[k].line; };
function tree() {
  const B = $('#board'), at = s => [16.7 + s.col * 33.3, s.row ? 28 + (s.row - 1) * 21.5 : 9], own = k => !!set.skills[k], can = k => !own(k) && (!SKILLS[k].need || own(SKILLS[k].need)); $('#pts').textContent = set.pts + (set.pts === 1 ? ' point' : ' points');
  B.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + Object.entries(SKILLS).filter(([, s]) => s.need).map(([k, s]) => { const a = at(SKILLS[s.need]), b = at(s); return `<path vector-effect="non-scaling-stroke" class="${own(k) ? 'on' : ''}" d="M${a[0]} ${a[1]} C${a[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}"/>`; }).join('') + '</svg>';
  for (const [k, s] of Object.entries(SKILLS)) { const [x, y] = at(s), b = el('button', { className: (own(k) ? 'own ' : can(k) ? 'can ' : '') + (s.row ? '' : 'root'), onclick: () => { pick = k; play('tick'); tree(); } }); b.append(s.name, el('small', { textContent: own(k) ? 'Yours' : s.cost + (s.cost === 1 ? ' point' : ' points') })); b.style.left = x + '%'; b.style.top = y + '%'; b.setAttribute('aria-pressed', k === pick); B.append(b); }
  const s = SKILLS[pick], ok = can(pick) && set.pts >= s.cost, buy = el('button', { id: 'buy', textContent: own(pick) ? 'Learned' : ok ? 'Learn it' : !can(pick) ? 'Learn ' + SKILLS[s.need].name + ' first' : 'Win fights for more points', disabled: !ok, onclick: () => { set.pts -= s.cost; set.skills[pick] = 1; play('revive'); save(); tree(); } }); $('#what').replaceChildren(el('b', { textContent: s.name }), el('p', { textContent: about(pick) }), buy);
  const d = FIGHTERS[set.you]; $('#moves').innerHTML = '<h3></h3><ul></ul>'; $('#moves h3').textContent = d.name + ': combos'; d.routes.forEach((r, n) => { const has = !n || own('route' + (n + 1)), li = el('li', { className: has ? '' : 'no' }); li.append(el('b', { textContent: r.name }), el('span', { textContent: spell(r.seq) + (has ? '' : ' (locked)') })); $('#moves ul').append(li); }); save();
}
/* practice: what the builders use to feel a change */
function drawLab() { const L = $('#lab'); L.replaceChildren(...[[{ stand: 'They stand', block: 'They block', hit: 'They attack', ai: 'They fight' }[lab.foe], () => { const o = ['stand', 'block', 'hit', 'ai']; lab.foe = o[(o.indexOf(lab.foe) + 1) % 4]; }], [lab.full ? 'Power full' : 'Power normal', () => { lab.full = !lab.full; }], [lab.slow ? 'Slow' : 'Full speed', () => { lab.slow = !lab.slow; }], [lab.all ? 'All skills' : 'My skills', () => { lab.all = !lab.all; w.f[0].skills = lab.all ? ALL : set.skills; }]].map(([t, f]) => el('button', { textContent: t, onclick: () => { f(); drawLab(); } })), el('p', { id: 'read' })); }
function dummy() { const f = w.f[1], o = {}; if (lab.foe === 'ai') return ai(w, f); if (lab.foe === 'block') o.block = true; if (lab.foe === 'hit' && w.t % 95 === 0) o.press = 'medium'; return o; }

/* thumbs */
const hold = {}; const gl = $('#gl');
gl.addEventListener('pointerdown', e => { wake(); if (mode === 'menu' || paused) return; const left = e.clientX < innerWidth * .45; try { gl.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } const h = hold[e.pointerId] = { left, x: e.clientX, y: e.clientY, nx: e.clientX, ny: e.clientY, used: false, rest: 0, t: 0, age: 0, seen: 0 }; if (left) input.block = true; });
/* asked once a frame, after the moves of that frame are in, so a slow frame can never turn a swipe into a heavy */
function holds(now) { for (const h of Object.values(hold)) {
  h.x += (h.nx - h.x) * .22; h.y += (h.ny - h.y) * .22;   // the anchor drifts after the thumb, so only a flick counts as a swipe
  if (h.left && h.used && ++h.rest > 12) { h.used = false; input.block = true; }   // keep holding after a swipe and you are blocking again
  if (h.t = h.t || now, h.age = now - h.t, !h.left && !h.used && ++h.seen > 3 && h.age > 160) { h.used = true; input.heavy = true; input.press = 'heavy'; } } }
gl.addEventListener('pointermove', e => { const h = hold[e.pointerId]; if (!h || h.used) return; h.nx = e.clientX; h.ny = e.clientY; const dx = h.nx - h.x; if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(h.ny - h.y)) { h.used = true; h.rest = 0; h.x = h.nx; h.y = h.ny; if (h.left) input.block = false; input.press = dx > 0 ? 'medium' : 'back'; } });
const lift = e => { const h = hold[e.pointerId]; if (!h) return; delete hold[e.pointerId]; if (h.left) input.block = Object.values(hold).some(q => q.left && !q.used); else { if (!h.used && e.type === 'pointerup') input.press = 'light'; input.heavy = false; } }; gl.addEventListener('pointerup', lift); gl.addEventListener('pointercancel', lift); gl.addEventListener('contextmenu', e => e.preventDefault());
[1, 2, 3].forEach(n => $('#s' + n).addEventListener('pointerdown', e => { e.preventDefault(); wake(); input.press = 's' + n; })); [1, 2, 3].forEach(n => $('#s' + n).addEventListener('keydown', e => { if (e.key === 'Enter') input.press = 's' + n; }));
/* keys and controller */
const KEY = { KeyJ: 'light', KeyK: 'medium', KeyS: 'back', ArrowDown: 'back', Digit1: 's1', Digit2: 's2', Digit3: 's3' };
addEventListener('keydown', e => { if (e.repeat || mode === 'menu' || paused) return; if (KEY[e.code]) input.press = KEY[e.code]; if (e.code === 'KeyL') { input.heavy = true; input.press = 'heavy'; } if (e.code === 'Space') { e.preventDefault(); input.block = true; } if (e.code === 'Escape') $('#pause').click(); });
addEventListener('keyup', e => { if (e.code === 'KeyL') input.heavy = false; if (e.code === 'Space') input.block = false; });
const PAD = { 0: 'back', 2: 'light', 3: 'medium', 12: 's3', 14: 's1', 15: 's2' }; let was = [];
function pad() { const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null; if (!p) return; const now = p.buttons.map(b => b.pressed), dn = i => now[i] && !was[i], ch = i => !!now[i] !== !!was[i]; if (mode === 'menu') { if (dn(0) || dn(9)) start('fight'); } else if (paused) { if (dn(0) || dn(9)) $('#again').click(); if (dn(1)) menu(); } else { for (const i in PAD) if (dn(i)) input.press = PAD[i]; if (ch(1)) { input.heavy = now[1]; if (now[1]) input.press = 'heavy'; } if (ch(4) || ch(6)) input.block = now[4] || now[6]; if (dn(9)) $('#pause').click(); } was = now; }

/* HUD */
const side = ['.a', '.b'].map(s => { const q = $('.side' + s); return { name: q.querySelector('.name'), hp: q.querySelector('.hp'), v: q.querySelector('.v'), g: q.querySelector('.g'), pw: [...q.querySelectorAll('.pw i')], fx: q.querySelector('.fx'), cr: q.querySelector('.cr i'), sig: '' }; });
function hud() { w.f.forEach((f, i) => { const s = side[i], k = Math.max(0, f.hp / f.max); s.v.style.transform = s.g.style.transform = `scaleX(${k})`; s.hp.classList.toggle('low', k < .25); s.pw.forEach((b, n) => { b.style.width = Math.max(0, Math.min(1, f.pw / BAR - n)) * 100 + '%'; });
    s.cr.style.width = f.hype + '%'; const L = {}; f.fx.forEach(e => { L[e.k] = (L[e.k] || 0) + 1; }); const chips = Object.entries(L).map(([k, n]) => [FX[k].name + (n > 1 ? ' ' + n : ''), fxColor(k)]); if (f.mem.flavor) chips.push(['Soaked: ' + FX[f.mem.flavor].name, fxColor(f.mem.flavor)]); if (f.mem.lives !== undefined) chips.unshift([f.mem.lives ? 'Gets up ' + (f.mem.lives > 1 ? 'twice' : 'once') : 'Last life', '#cdb4f0']); f.loot.forEach(l => chips.push(['Stole ' + l.g.name, '#f2b632'])); const sig = JSON.stringify(chips); if (sig !== s.sig) { s.sig = sig; s.fx.replaceChildren(...chips.map(([t, c]) => { const b = el('b', { textContent: t }); b.style.setProperty('--c', c); return b; })); } });
  [1, 2, 3].forEach(n => $('#s' + n).classList.toggle('on', w.f[0].pw >= n * BAR)); if (comboT > 0 && --comboT === 0) $('#combo').hidden = true; if (cardT > 0 && --cardT === 0) $('#card').hidden = true;
  if (mode === 'practice') { const f = w.f[0]; $('#read').textContent = f.def.routes.filter(r => routeFor(f, r.seq) >= 0).map(r => r.name + ': ' + spell(r.seq).toLowerCase()).join('. ') + '.'; } }
function pop(t, x, y, c = '') { const [a, b] = view.toScreen(x, y), P = $('#pops'); if (P.children.length > 12) P.firstChild.remove(); const e = el('div', { className: 'pop ' + c, textContent: t }); e.style.left = Math.max(44, Math.min(innerWidth - 44, a)) + 'px'; e.style.top = b + 'px'; e.onanimationend = () => e.remove(); P.append(e); }
function card(t, s = 1.2) { const c = $('#card'); c.hidden = true; c.textContent = t; void c.offsetWidth; c.hidden = false; cardT = s * 60 | 0; }
function events() { for (const e of w.ev) { const f = e.i >= 0 ? w.f[e.i] : null, y = 2.1;
    if (e.k === 'hit') { pop(e.v, f.x + (Math.random() - .5) * .5, y + Math.random() * .35, e.big || e.crit ? 'big' : ''); if (e.caught) pop('Caught!', f.x, 2.75, 'word'); if (e.i === 1) { const c = $('#combo'); if (e.combo > 1) { c.replaceChildren(String(e.combo), el('small', { textContent: 'hits' })); c.hidden = false; comboT = 90; } if (set.learned < 3 && !$('#coach').hidden && w.f[0].combo > 4) { $('#coach').hidden = true; set.learned++; save(); } } else $('#combo').hidden = true; }
    if (e.k === 'blocked') pop(e.v, f.x, y); if (e.k === 'counter') { card(e.name, 1); slow = .8; slowT = .3; } if (e.k === 'clean') pop('Clean block', f.x, 2.5, 'word'); if (e.k === 'route') pop(e.name, f.x, 2.75, 'word'); if (e.k === 'stale' && e.i === 0) pop('Seen it', f.x, 2.4, 'bad'); if (e.k === 'fresh' && e.i === 0 && f.hype > 55) pop('Ooh!', f.x - f.dir * .6, 2.5, 'word'); if (e.k === 'splat') { pop('Off the boards!', f.x, 2.4, 'word'); slow = .35; slowT = .22; } if (e.k === 'launch' && !w.snap) { slow = .55; slowT = .16; } if (e.k === 'evade') { pop('Dodged!', f.x, 2.5, 'word'); slow = .3; slowT = .3; } if (e.k === 'clash') pop('Clash!', (w.f[0].x + w.f[1].x) / 2, 2.4, 'word'); if (e.k === 'break') pop('Guard broken', f.x, 2.6, 'word'); if (e.k === 'immune') pop('No ' + FX[e.fx].name, f.x, 2.6, 'bad'); if (e.k === 'dot') pop(e.v, f.x - f.dir * .4, 1.7, 'bad');
    if (e.k === 'steal') pop('Stole ' + (FX[e.what] ? FX[e.what].name : e.what), f.x, 2.7, 'word'); if (e.k === 'special') card(e.name, e.n === 3 ? 1.5 : .8); if (e.k === 'revive') { card('Not dead yet', 1.2); slow = .4; slowT = .5; } if (e.k === 'split') pop('One fell out!', f.x, 2.5, 'word'); if (e.k === 'soak') pop('Soaked ' + FX[e.fx].name, f.x, 2.5, 'word'); if (e.k === 'bell') card('Go', .5); if (e.k === 'ko') { slow = .22; slowT = 1.1; card('Down and out', 1.6); } } }

function tick() { const f = w.f[0]; w.f.forEach(q => { q.px = q.x; q.py = q.y; }); let mine = { block: input.block, heavy: input.heavy, press: input.press }; input.press = null; if (mode === 'menu') mine = {};
  if (mode === 'menu') { w.intro = 0; w.f.forEach(q => { q.t++; }); return; }
  if (mode === 'practice') { w.f.forEach(q => { if (lab.full) { q.pw = q.i ? q.pw : 300; } if (q.hp < q.max * .3 && lab.foe !== 'ai') { q.hp = q.max; if (q.mem.n) { q.mem.n = 3; q.spd = 1; } } }); }
  step(w, mine, mode === 'practice' ? dummy() : ai(w, w.f[1])); view.tick(w); forEvents(w); events(); w.ev = [];
  if (w.over && w.t - w.over.t > 170 && !paused) { const me = w.over.win === 0, s = f.stats, d = w.f[w.over.win].def, won = mode === 'fight' && !paid ? (me ? 2 + set.lv : 1) : 0; paid = true; set.pts += won; save(); panel(me ? 'You win' : d.name + ' wins', `Longest combo ${f.best}. Counters ${s.parry}, dodges ${s.evade}, catches ${s.intercept}.` + (won ? ` You earned ${won} skill ${won === 1 ? 'point' : 'points'}.` : ''), 'Again'); } }
let ms = 16, lag = 0; function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; ms = ms * .95 + dt * 50; if (mode !== 'menu' && !paused && ms > 21 && ++lag > 90) { lag = -60; view.ease(); } else if (ms < 19) lag = 0; pad(); holds(now); if (paused) { view.frame(w.over ? dt : 0, w, 1); return; }
  if (slowT > 0 && (slowT -= dt) <= 0) slow = 1; const k = slow * (mode === 'practice' && lab.slow ? .3 : 1); acc += dt * k; let n = 0; while (acc >= 1 / 60 && n++ < 5) { acc -= 1 / 60; tick(); if (paused) break; } if (mode !== 'menu') hud(); view.frame(dt * k, w, Math.min(1, acc * 60), mode === 'menu' ? { span: innerWidth < innerHeight ? 4.4 : 9, ty: innerWidth < innerHeight ? -.75 : 1.2, dx: innerWidth < innerHeight ? 0 : 2.3 } : null); }
draw(); requestAnimationFrame(loop);
window.BH = { get w() { return w; }, view, input, start, set, get ms() { return ms; }, tick, lab, hud };   // for the test scripts and the console
