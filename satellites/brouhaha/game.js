/* Page glue: menus, thumbs, keys, controller, HUD, and the clock that feeds the rules. */
import { makeWorld, step, BAR, FX } from './sim.js';
import { SKILLS, ALL, RIVAL } from './skills.js';
import { look } from './rigs.js';
import { FIGHTERS, ORDER } from './fighters.js';
import { GEAR, SLOTS } from './gear.js';
import { makeAI } from './ai.js';
import { View, fxColor } from './view.js';
import { wake, play, forEvents, S } from './sound.js';
const $ = q => document.querySelector(q), ids = ORDER, LEVELS = ['Easy', 'Fair', 'Mean'], el = (t, o = {}) => Object.assign(document.createElement(t), o);
let set = { you: 'medusa', them: 'horseman', gear: { hand: null, head: null, pocket: null }, v: 2, lv: 0, sound: true, skills: {}, pts: 1, clay: true, own: {}, opts: {} };
try { const s = JSON.parse(localStorage.getItem('brouhaha') || '{}'); if (s.v === 2) { const was = [set.you, set.them]; set = Object.assign(set, s); if (!ORDER.includes(set.you)) set.you = was[0]; if (!ORDER.includes(set.them)) set.them = was[1]; } } catch (e) { /* private mode */ }
const save = () => { try { localStorage.setItem('brouhaha', JSON.stringify(set)); } catch (e) { /* fine */ } };
look.clay = set.clay; const view = new View($('#gl')); let w, ai, mode = 'menu', acc = 0, last = 0, slow = 1, slowT = 0, seed = Date.now() % 1e6, paused = false, comboT = 0, cardT = 0;
const lab = { foe: 'stand', full: false, slow: false, all: true, n: 0 }; S.on = set.sound;
const OWN = { a: 1, b: 1, c: 1, d: 1 };
export const input = { block: false, heavy: false, press: null };
/* The game is always sideways. If the phone is held upright, or its rotation is locked, the page turns itself and the player turns the phone.
   Everything below works in game pixels: VW wide, VH tall, and spot() turns a touch into them. */
export const turned = () => innerHeight > innerWidth, VW = () => Math.max(innerWidth, innerHeight), VH = () => Math.min(innerWidth, innerHeight), spot = e => turned() ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];

/* menu */
const pics = {}; for (const id of ids) pics[id] = view.portrait(id, FIGHTERS[id]);
const fit = () => { const a = $('#app'), t = turned(); a.className = t ? 'turned' : ''; a.style.width = VW() + 'px'; a.style.height = VH() + 'px'; a.style.left = t ? innerWidth + 'px' : 0; view.size(VW(), VH()); };
/* on a phone, ask for the whole screen and hold it sideways. Where that is not allowed the turned page does the job */
const fill = async () => { if (!matchMedia('(pointer:coarse)').matches || document.fullscreenElement) return; try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) { /* fine */ } };
 addEventListener('resize', fit); fit();
let who = 'you'; for (const q of ['you', 'them']) $('#pk-' + q).onclick = () => { who = q; play('tick'); draw(); };
for (const id of ids) { const b = el('button', { onclick: () => { set[who] = id; wake(); play('tick'); draw(); } }); b.style.backgroundImage = `url(${pics[id]})`; b.dataset.id = id; b.setAttribute('aria-label', FIGHTERS[id].name); $('#cast').append(b); }
for (const s of SLOTS) { const b = el('button', { id: 'g-' + s, onclick: () => { const o = Object.keys(GEAR).filter(g => GEAR[g].slot === s).concat(null); set.gear[s] = o[(o.indexOf(set.gear[s]) + 1) % o.length]; play('tick'); draw(); } }); $('#gear').append(b); }
LEVELS.forEach((n, i) => $('#lv').append(el('button', { textContent: n, onclick: () => { set.lv = i; play('tick'); draw(); } })));
function draw() {
  for (const q of ['you', 'them']) { $('#pk-' + q).replaceChildren(el('b', { textContent: q === 'you' ? 'You' : 'Them' }), FIGHTERS[set[q]].name); $('#pk-' + q).setAttribute('aria-pressed', q === who); }
  document.querySelectorAll('#cast button').forEach(b => { b.className = (b.dataset.id === set.you ? 'you ' : '') + (b.dataset.id === set.them ? 'them' : ''); b.setAttribute('aria-pressed', b.dataset.id === set[who]); });
  const d = FIGHTERS[set[who]], r = $('#rule'); r.replaceChildren(el('b', { textContent: `${d.name}, ${d.kind}` }), document.createTextNode(`${d.rule}. ${d.ruleLine}`), el('span', { className: 'why', textContent: d.why }), el('span', { className: 'why' })); r.lastChild.append(glyphs(d.routes[0].seq), ` ${d.routes[0].name}. ${d.routes[0].line}.`);
  for (const s of SLOTS) { const g = GEAR[set.gear[s]]; $('#g-' + s).replaceChildren(g ? g.name : 'Empty ' + s, el('small', { textContent: g ? g.line : 'Tap to fill' })); }
  document.querySelectorAll('#lv button').forEach((b, i) => b.setAttribute('aria-pressed', i === set.lv)); save(); build();
}
function build() { w = makeWorld({ id: set.you, gear: SLOTS.map(s => set.gear[s]), skills: mode === 'practice' && lab.all ? ALL : set.skills, own: mode === 'practice' && lab.all ? OWN : set.own[set.you] || {} }, { id: set.them, skills: mode === 'practice' ? ALL : RIVAL[set.lv], own: mode === 'fight' && set.lv === 2 ? OWN : {}, gear: mode === 'fight' && set.lv ? rivalGear() : [], hpx: mode === 'fight' ? [.85, 1, 1.1][set.lv] : 1, atkx: mode === 'fight' ? [.75, 1, 1.1][set.lv] : 1 }, ++seed); if (mode === 'menu') { w.f[0].x = -.95; w.f[1].x = .95; } view.load(w); }
const rivalGear = () => SLOTS.map(s => { const o = Object.keys(GEAR).filter(g => GEAR[g].slot === s); return o[(seed * 7 + s.length) % o.length]; });
let told = false;
function start(m) { wake(); told = false; fill(); mode = m; build(); view.under = m === 'practice' ? 1 : 0; ai = makeAI(set.lv, seed); paused = false; acc = 0; slow = 1; slowT = 0; input.block = input.heavy = false; input.press = null; trail = []; lab.n = 0; $('#menu').hidden = true; $('#end').hidden = true; $('#hud').hidden = $('#specials').hidden = false; paid = false; $('#lab').hidden = m !== 'practice'; $('#combo').hidden = true; $('#card').hidden = true; $('#pops').replaceChildren(); w.f.forEach((f, i) => { side[i].name.textContent = f.def.name; }); if (m === 'practice') { w.intro = 1; drawLab(); } else card('Ready', 1); }
function menu() { mode = 'menu'; paused = false; slow = 1; slowT = 0; $('#menu').hidden = false; $('#end').hidden = true; $('#hud').hidden = true; draw(); }
$('#fight').onclick = () => start('fight');
$('#practice').onclick = () => start('practice'); $('#again').onclick = () => { if (paused && !w.over) resume(); else start(mode); }; $('#change').onclick = menu;
$('#skills').onclick = () => { wake(); $('#tree').hidden = false; tab = 'own'; pick = 'a'; tree(); }; $('#done').onclick = () => { $('#tree').hidden = true; draw(); }; $('#refund').onclick = () => { if (tab === 'own') { const o = set.own[set.you] || {}; for (const k in o) set.opts[set.you] = (set.opts[set.you] || 0) + FIGHTERS[set.you].own.find(q => q.k === k).cost; set.own[set.you] = {}; } else { for (const k in set.skills) set.pts += SKILLS[k].cost; set.skills = {}; } tree(); };
$('#tab-own').onclick = () => { tab = 'own'; pick = 'a'; tree(); }; $('#tab-all').onclick = () => { tab = 'all'; pick = 'counter'; tree(); };
$('#look').onclick = () => { set.clay = !set.clay; save(); location.reload(); };
$('#mute').onclick = () => { set.sound = S.on = !S.on; save(); $('#mute').textContent = S.on ? 'Sound on' : 'Sound off'; };
$('#pause').onclick = () => { if (!w.over) panel('Paused', 'Left side: hold to block. Right side: tap to hit, flick up for an up hit, hold for a heavy. Hold after a hit lands to shove them off their feet. Swipe at them to dash in, away from them to hop back.', 'Resume'); }; const resume = () => { paused = false; $('#specials').hidden = false; $('#end').hidden = true; };
function panel(h, p, a) { paused = true; $('#look').textContent = set.clay ? 'Try ink look' : 'Try clay look'; $('#specials').hidden = $('#card').hidden = true; $('#end h2').textContent = h; $('#end p').textContent = p; $('#again').textContent = a; $('#mute').textContent = S.on ? 'Sound on' : 'Sound off'; $('#end').hidden = false; }
document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'menu' && !paused && !w.over) $('#pause').click(); });

/* the skill board */
let pick = 'a', tab = 'own', paid = false; const KEYS = { L: 'tap', U: 'up and tap', D: 'down and tap', M: 'swipe in', H: 'hold', B: 'swipe back' }, spell = q => [...q].map(k => KEYS[k]).join(', ');
/* one small picture per press, the same everywhere a combo is written down */
const DRAW = { L: 'M12 7a5 5 0 1 0 .01 0z', U: 'M12 4l7 8h-4.5v8h-5v-8H5z', D: 'M12 20l7-8h-4.5V4h-5v8H5z', M: 'M20 12l-8 7v-4.5H4v-5h8V5z', B: 'M4 12l8 7v-4.5h8v-5h-8V5z', H: 'M12 3a9 9 0 1 0 .01 0zM12 7a5 5 0 1 1-.01 0z' };
const glyphs = (q, lit = 0) => { const s = el('span', { className: 'gl' }); s.setAttribute('role', 'img'); s.setAttribute('aria-label', spell(q)); s.innerHTML = [...q].map((k, i) => `<i class="${k}${i < lit ? ' lit' : ''}"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${DRAW[k]}"/></svg></i>`).join(''); return s; };
let trail = [], trailT = 0;
const about = k => { const d = FIGHTERS[set.you]; if (k === 'counter') return `${SKILLS.counter.line} ${d.name}: ${d.counter.name}. ${d.counter.line}`; return k === 'route2' || k === 'route3' ? `${SKILLS[k].line} ${d.name}: ${d.routes[0].name}.` : SKILLS[k].line; };
/* two boards drawn by one function: the basics everyone shares, and four skills that bend this fighter's own rule */
const SPOT = { a: [50, 13], b: [25, 50], c: [75, 50], d: [50, 87] }, OWNNEED = { b: 'a', c: 'a', d: 'b' };
function tree() {
  const d = FIGHTERS[set.you], mine = tab === 'own', got = mine ? set.own[set.you] || (set.own[set.you] = {}) : set.skills, list = mine ? Object.fromEntries(d.own.map(o => [o.k, Object.assign({ need: OWNNEED[o.k] }, o)])) : SKILLS, pts = mine ? set.opts[set.you] || 0 : set.pts;
  const B = $('#board'), at = k => mine ? SPOT[k] : [16.7 + list[k].col * 33.3, list[k].row ? 28 + (list[k].row - 1) * 21.5 : 9], own = k => !!got[k], open = k => !list[k].need || own(list[k].need) || (mine && k === 'd' && own('c')), can = k => !own(k) && open(k);
  $('#pts').textContent = pts + (pts === 1 ? ' point' : ' points'); $('#tab-own').textContent = d.name; $('#tab-own').setAttribute('aria-pressed', mine); $('#tab-all').setAttribute('aria-pressed', !mine); B.className = mine ? 'own' : '';
  $('#why').replaceChildren(el('b', { textContent: mine ? d.rule : 'The basics' }), mine ? d.ruleLine + ' Points here come from fighting as ' + d.name + '.' : 'These work for every fighter you play.');
  const links = Object.keys(list).filter(k => list[k].need).map(k => [list[k].need, k]).concat(mine ? [['c', 'd']] : []);
  B.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">' + links.map(([p, k]) => { const a = at(p), b = at(k); return `<path vector-effect="non-scaling-stroke" class="${own(k) && own(p) ? 'on' : ''}" d="M${a[0]} ${a[1]} C${a[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${(a[1] + b[1]) / 2} ${b[0]} ${b[1]}"/>`; }).join('') + '</svg>';
  for (const [k, s] of Object.entries(list)) { const [x, y] = at(k), b = el('button', { className: (own(k) ? 'own ' : can(k) ? 'can ' : '') + (mine || s.row ? '' : 'root'), onclick: () => { pick = k; play('tick'); tree(); } }); b.append(s.name, el('small', { textContent: own(k) ? 'Yours' : s.cost + (s.cost === 1 ? ' point' : ' points') })); b.style.left = x + '%'; b.style.top = y + '%'; b.setAttribute('aria-pressed', k === pick); B.append(b); }
  const s = list[pick], ok = can(pick) && pts >= s.cost, buy = el('button', { id: 'buy', textContent: own(pick) ? 'Learned' : ok ? 'Learn it' : !can(pick) ? 'Learn ' + list[s.need].name + ' first' : 'Fight for more points', disabled: !ok, onclick: () => { if (mine) set.opts[set.you] = pts - s.cost; else set.pts -= s.cost; got[pick] = 1; play('revive'); save(); tree(); } });
  $('#what').replaceChildren(el('b', { textContent: s.name }), el('p', { textContent: mine ? s.line : about(pick) }), buy);
  const row = (n, t, no) => { const li = el('li', { className: no ? 'no' : '' }), v = el('span'); v.append(t); li.append(el('b', { textContent: n }), v); if (no) v.append(' Locked'); return li; };
  $('#moves').innerHTML = '<h3>How they fight</h3><p></p><ul></ul>'; $('#moves p').textContent = d.style; $('#moves p').after(el('p', { className: 'gram', textContent: d.why })); const q = d.routes[0], sp = row(q.name, glyphs(q.seq)); sp.lastChild.append(el('small', { textContent: q.line })); $('#moves ul').append(sp, row(d.counter.name, 'Block just before a hit', !set.skills.counter), ...[1, 2, 3].map(n => row(d.moves['s' + n].name, ['One bar', 'Two bars', 'Three bars'][n - 1]))); save();
}
/* practice: what the builders use to feel a change */
function drawLab() { const L = $('#lab'); L.replaceChildren(...[[{ stand: 'They stand', block: 'They block', hit: 'They attack', ai: 'They fight' }[lab.foe], () => { const o = ['stand', 'block', 'hit', 'ai']; lab.foe = o[(o.indexOf(lab.foe) + 1) % 4]; }], [lab.full ? 'Power full' : 'Power builds', () => { lab.full = !lab.full; if (!lab.full) w.f[0].pw = 0; }], [lab.slow ? 'Slow' : 'Full speed', () => { lab.slow = !lab.slow; }], [lab.all ? 'All skills' : 'My skills', () => { lab.all = !lab.all; w.f[0].skills = lab.all ? ALL : set.skills; w.f[0].own = lab.all ? OWN : set.own[set.you] || {}; }]].map(([t, f]) => el('button', { textContent: t, onclick: () => { f(); drawLab(); } })), el('button', { id: 'read', onclick: () => { lab.n++; readSig = ''; play('tick'); } })); readSig = ''; }
function dummy() { const f = w.f[1], o = {}; if (lab.foe === 'ai') return ai(w, f); if (lab.foe === 'block') o.block = true; if (lab.foe === 'hit' && w.t % 95 === 0) o.press = 'medium'; return o; }

/* thumbs */
/* Toward them is always the dash and away is always the hop, whichever side you stand on. A flick already begun when the two change places keeps the way it was meant. */
const inward = () => w.f[1].x >= w.f[0].x ? 1 : -1;
const hold = {}; const gl = $('#gl');
gl.addEventListener('pointerdown', e => { wake(); if (mode === 'menu' || paused) return; const [px, py] = spot(e), left = px < VW() * .5; try { gl.setPointerCapture(e.pointerId); } catch (x) { /* synthetic */ } const h = hold[e.pointerId] = { left, x: px, y: py, nx: px, ny: py, used: false, rest: 0, t: 0, age: 0, seen: 0, way: inward() };
  if (left) input.block = true; });
/* asked once a frame, after the moves of that frame are in, so a slow frame can never turn a swipe into a heavy */
function holds(now) { for (const h of Object.values(hold)) {
  h.x += (h.nx - h.x) * .22; h.y += (h.ny - h.y) * .22;   // the anchor drifts after the thumb, so only a flick counts as a swipe
  if (h.left && h.used && ++h.rest > 12) { h.used = false; input.block = true; }   // keep holding after a swipe and you are blocking again
  if (h.t = h.t || now, h.age = now - h.t, !h.left && !h.used && ++h.seen > 3 && h.age > 160) { h.used = true; input.heavy = true; input.press = 'heavy'; } } }
gl.addEventListener('pointermove', e => { const h = hold[e.pointerId]; if (!h) return; [h.nx, h.ny] = spot(e); const dx = h.nx - h.x, dy = h.ny - h.y;
  if (h.used) return;
  if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy)) { h.used = true; h.rest = 0; h.x = h.nx; h.y = h.ny; if (h.left) input.block = false; input.press = dx * (h.age < 250 ? h.way : inward()) > 0 ? 'medium' : 'back'; }
  else if (!h.left && dy < -26) { h.used = true; input.press = 'up'; } });
const lift = e => { const h = hold[e.pointerId]; if (!h) return; delete hold[e.pointerId]; if (h.left) { input.block = Object.values(hold).some(q => q.left && !q.used); } else { if (!h.used && e.type === 'pointerup') input.press = 'light'; input.heavy = false; } }; gl.addEventListener('pointerup', lift); gl.addEventListener('pointercancel', lift); gl.addEventListener('contextmenu', e => e.preventDefault());
[1, 2, 3].forEach(n => $('#s' + n).addEventListener('pointerdown', e => { e.preventDefault(); wake(); input.press = 's' + n; })); [1, 2, 3].forEach(n => $('#s' + n).addEventListener('keydown', e => { if (e.key === 'Enter') input.press = 's' + n; }));
/* keys and controller */
const SIDE = { KeyD: 1, ArrowRight: 1, KeyA: -1, ArrowLeft: -1 }, KEY = { KeyK: 'medium', KeyJ: 'light', KeyI: 'up', KeyW: 'up', ArrowUp: 'up', Digit1: 's1', Digit2: 's2', Digit3: 's3' };
addEventListener('keydown', e => { if (e.repeat || mode === 'menu' || paused) return; if (KEY[e.code]) input.press = KEY[e.code]; if (SIDE[e.code]) input.press = SIDE[e.code] * inward() > 0 ? 'medium' : 'back'; if (e.code === 'KeyL') { input.heavy = true; input.press = 'heavy'; } if (e.code === 'Space') { e.preventDefault(); input.block = true; } if (e.code === 'Escape') $('#pause').click(); });
addEventListener('keyup', e => { if (e.code === 'KeyL') input.heavy = false; if (e.code === 'Space') input.block = false; });
const PAD = { 0: 'back', 2: 'light', 5: 'up', 3: 'medium', 12: 's3', 14: 's1', 15: 's2' }; let was = [];
function pad() { const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null; if (!p) return; const now = p.buttons.map(b => b.pressed), dn = i => now[i] && !was[i], ch = i => !!now[i] !== !!was[i]; if (mode === 'menu') { if (dn(0) || dn(9)) start('fight'); } else if (paused) { if (dn(0) || dn(9)) $('#again').click(); if (dn(1)) menu(); } else { for (const i in PAD) if (dn(i)) input.press = PAD[i]; if (ch(1)) { input.heavy = now[1]; if (now[1]) input.press = 'heavy'; } if (ch(4) || ch(6)) input.block = now[4] || now[6]; if (dn(9)) $('#pause').click(); } was = now; }

/* HUD */
const side = ['.a', '.b'].map(s => { const q = $('.side' + s); return { name: q.querySelector('.name'), hp: q.querySelector('.hp'), v: q.querySelector('.v'), g: q.querySelector('.g'), pw: [...q.querySelectorAll('.pw i')], fx: q.querySelector('.fx'), sig: '' }; });
const CHIP = { pigeons: m => { const k = Object.keys(m.know).filter(q => m.know[q] >= (q === 'L' ? 7 : 2)); return k.length ? 'Seen it coming' : 'Watching'; }, grandma: m => 'Guilt ' + Math.max(0, Math.min(99, m.guilt | 0)), horseman: m => m.head ? 'Headless' : 'Head on', bigfoot: (m, f) => f.blur > 0 ? 'Out of focus' : '', mime: m => m.wall > 0 ? 'Wall up' : '', vending: m => 'Hits to snack ' + (8 - m.n % 8), dracula: m => m.full ? 'Full' : m.youth > .66 ? 'Feeling young' : m.youth > .3 ? 'Perking up' : 'Thirsty', flamingo: m => m.stand + (m.stand === 1 ? ' bend left' : ' bends left') };
function hud() { w.f.forEach((f, i) => { const s = side[i], k = Math.max(0, f.hp / f.max); s.v.style.transform = s.g.style.transform = `scaleX(${k})`; s.hp.classList.toggle('low', k < .25); s.pw.forEach((b, n) => { b.style.width = Math.max(0, Math.min(1, f.pw / BAR - n)) * 100 + '%'; });
    const L = {}, brew = f.fx.find(e => e.k === 'brew'); f.fx.forEach(e => { if (e !== brew) L[e.k] = (L[e.k] || 0) + 1; }); const chips = Object.entries(L).map(([k, n]) => [FX[k].name + (n > 1 ? ' ' + n : ''), fxColor(k)]);
    if (brew) chips.unshift([FX.brew.name + ' ' + Math.ceil(brew.t / 60), '#ffb03a']); if (f.mem.flavor) chips.push(['Soaked: ' + FX[f.mem.flavor].name, fxColor(f.mem.flavor)]); if (f.mem.lives !== undefined) chips.unshift([f.mem.lives ? 'Gets up ' + (f.mem.lives > 1 ? 'twice' : 'once') : 'Last life', '#cdb4f0']); if (CHIP[f.id]) { const c = CHIP[f.id](f.mem, f); if (c) chips.unshift([c, '#cdb4f0']); } f.loot.forEach(l => chips.push(['Stole ' + l.g.name, '#f2b632'])); const sig = JSON.stringify(chips); if (sig !== s.sig) { s.sig = sig; s.fx.replaceChildren(...chips.map(([t, c]) => { const b = el('b', { textContent: t }); b.style.setProperty('--c', c); return b; })); } });
  [1, 2, 3].forEach(n => { const b = $('#s' + n), k = Math.max(0, Math.min(1, w.f[0].pw / BAR - n + 1)); b.style.setProperty('--p', (k * 100).toFixed(1) + '%'); b.classList.toggle('on', k >= 1); });
  if (trailT > 0 && --trailT === 0) { trail = []; drawTrail(); } if (comboT > 0 && --comboT === 0) $('#combo').hidden = true; if (cardT > 0 && --cardT === 0) $('#card').hidden = true;
  if (mode === 'practice' && $('#read')) { const f = w.f[0], g = f.def.routes[0]; let lit = Math.min(f.hist.length, g.seq.length); while (lit && !f.hist.endsWith(g.seq.slice(0, lit))) lit--; const sig = g.name + lit; if (sig !== readSig) { readSig = sig; $('#read').replaceChildren(el('b', { textContent: g.name }), glyphs(g.seq, lit)); } } }
let readSig = '';
function drawTrail(name) { const T = $('#trail'); T.hidden = !trail.length; if (trail.length) T.replaceChildren(glyphs(trail.join('')), ...(name ? [el('b', { textContent: name })] : [])); }
function pop(t, x, y, c = '') { const [a, b] = view.toScreen(x, y), P = $('#pops'); if (P.children.length > 12) P.firstChild.remove(); const e = el('div', { className: 'pop ' + c, textContent: t }); e.style.left = Math.max(44, Math.min(VW() - 44, a)) + 'px'; e.style.top = Math.max(c.startsWith('word') ? 128 : 104, b) + 'px'; e.onanimationend = () => e.remove(); P.append(e); }
function card(t, s = 1.2, low, px) { const c = $('#card'); c.hidden = true; c.style.fontSize = px ? px + 'px' : ''; c.className = low ? 'low' : ''; c.textContent = t; void c.offsetWidth; c.hidden = false; cardT = s * 60 | 0; }
function events() { for (const e of w.ev) { const f = e.i >= 0 ? w.f[e.i] : null, y = 2.1;
    if (mode === 'practice' && e.i === 0 && e.k === 'swing' && e.mk !== 'H') { const k = e.mk[0] === 'R' ? f.def.routes[+e.mk[1]].seq.slice(-1) : e.mk === 'E' ? 'L' : e.mk; if (f.hist.length <= 1 && f.hist !== '*') trail = []; trail.push(k); trail = trail.slice(-7); trailT = 75; drawTrail(); }
    if (e.i === 0 && e.k === 'route' && mode === 'practice') { drawTrail(e.name); play('revive'); }
    if (e.k === 'bar') { const b = e.i ? side[1].pw[e.n - 1].parentNode : $('#s' + e.n); for (const q of [b, side[e.i].pw[e.n - 1].parentNode]) { q.classList.remove('ping'); void q.offsetWidth; q.classList.add('ping'); } }
    if (e.k === 'hit') { pop(e.v, f.x + (Math.random() - .5) * .5, y + Math.random() * .35, e.big || e.crit ? 'big' : ''); if (e.caught) pop('Caught!', f.x, 2.75, 'word'); if (e.i === 1) { const c = $('#combo'); if (e.combo > 1) { c.replaceChildren(String(e.combo), el('small', { textContent: 'hits' })); c.hidden = false; comboT = 90; } } else $('#combo').hidden = true; }
    if (e.k === 'reached' && e.i === 1 && mode === 'fight' && !told) { told = true; card('They have three. Make them waste it.', 2.6, false, 30); } if (e.k === 'wasted') pop('Wasted', f.x, 2.7, 'word'); if (e.k === 'spill' && e.why !== 'spent') pop('Brew spilled', f.x, 2.9, 'word');
    if (e.k === 'blocked') pop(e.v, f.x, y); if (e.k === 'counter') { card(e.name, 1, view.rigs[e.i] && view.rigs[e.i].tall); slow = .8; slowT = .3; } if (e.k === 'clean') pop('Clean block', f.x, 2.5, 'word'); if (e.k === 'route') pop(e.name, f.x, 2.75, 'word'); if (e.k === 'splat') { pop('Off the boards!', f.x, 2.4, 'word'); slow = .35; slowT = .22; } if (e.k === 'launch' && !w.snap) { slow = .55; slowT = .16; } if (e.k === 'evade') { pop('Dodged!', f.x, 2.5, 'word'); slow = .3; slowT = .3; } if (e.k === 'clash') pop('Clash!', (w.f[0].x + w.f[1].x) / 2, 2.4, 'word'); if (e.k === 'break') pop('Guard broken', f.x, 2.6, 'word'); if (e.k === 'immune') pop('Immune: ' + FX[e.fx].name, f.x, 2.6, 'word'); if (e.k === 'dot') pop(e.v, f.x - f.dir * .4, 1.7, 'bad');
    if (e.k === 'steal') pop('Stole ' + (FX[e.what] ? FX[e.what].name : e.what), f.x, 2.7, 'word'); if (e.k === 'special') card(e.name, e.n === 3 ? 1.5 : .8, view.rigs[e.i] && view.rigs[e.i].tall); if (e.k === 'revive') { card('Not dead yet', 1.2); slow = .4; slowT = .5; } if (e.k === 'split') pop('One fell out!', f.x, 2.5, 'word'); if (e.k === 'miss') pop('Missed!', f.x, 2.4, 'word'); if (e.k === 'learned') pop('They saw that coming', f.x, 2.75, 'word'); if (e.k === 'petrify') { pop('Set in stone!', f.x, 2.6, 'word'); slow = .5; slowT = .25; } if (e.k === 'guilt') { pop('Guilt trip!', f.x, 2.7, 'word'); } if (e.k === 'shatter') pop(e.by ? 'Wall smashed!' : 'Bonk!', f.x, 2.5, 'word'); if (e.k === 'wobble') pop('Boing!', f.x, 2.6, 'word'); if (e.k === 'snack') pop({ soda: 'Soda! Power', crisps: 'Crisps! Health', candy: 'Candy! Fury' }[e.what], f.x, 2.5, 'word'); if (e.k === 'nip') pop(e.v, f.x, 1, 'bad'); if (e.k === 'sip' && (e.first || e.dry)) pop(e.dry ? 'Dry, but it helps' : 'Feeding', f.x - (e.dry ? f.dir * .9 : 0), e.dry ? 1.5 : 2.75, 'word'); if (e.k === 'younger') pop(e.n > 1 ? 'Fifty years younger' : 'Ten years younger', f.x, 2.9, 'word'); if (e.k === 'full') pop('Full', f.x, 2.75, 'word'); if (e.k === 'letgo') pop('Bleed gone', f.x, 2.6, 'word'); if (e.k === 'copy') pop('Copied ' + e.name, f.x, 2.9, 'word'); if (e.k === 'soak') pop('Soaked ' + FX[e.fx].name, f.x, 2.5, 'word'); if (e.k === 'bell') card('Go', .5); if (e.k === 'ko') { slow = .22; slowT = 1.1; card('Down and out', 1.6); } } }

function tick() { const f = w.f[0]; w.f.forEach(q => { q.px = q.x; q.py = q.y; }); let mine = { block: input.block, heavy: input.heavy, press: input.press }; input.press = null; if (mode === 'menu') mine = {};
  if (mode === 'menu') { w.intro = 0; w.f.forEach(q => { q.t++; }); return; }
  if (mode === 'practice') { w.f.forEach(q => { if (lab.full) { q.pw = q.i ? q.pw : 300; } if (q.hp < q.max * .3 && lab.foe !== 'ai') { q.hp = q.max; if (q.mem.n) { q.mem.n = 3; q.spd = 1; } } }); }
  step(w, mine, mode === 'practice' ? dummy() : ai(w, w.f[1])); view.tick(w); forEvents(w); events(); w.ev = [];
  if (w.over && w.t - w.over.t > 170 && !paused) { const me = w.over.win === 0, s = f.stats, d = w.f[w.over.win].def, won = mode !== 'practice' && !paid ? (me ? 2 + set.lv : 1) : 0; paid = true; set.pts += won; if (won) set.opts[f.id] = (set.opts[f.id] || 0) + (me ? 2 : 1); save(); panel(me ? 'You win' : d.name + ' wins', `Longest combo ${f.best}. Counters ${s.parry}, dodges ${s.evade}, catches ${s.intercept}.` + (won ? ` You earned ${won} skill ${won === 1 ? 'point' : 'points'}, and ${f.def.name} earned ${me ? 2 : 1}.` : ''), 'Rematch'); } }
let ms = 16, lag = 0; function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; ms = ms * .95 + dt * 50; if (mode !== 'menu' && !paused && ms > 21 && ++lag > 90) { lag = -60; view.ease(); } else if (ms < 19) lag = 0; pad(); holds(now); if (paused) { view.frame(w.over ? dt : 0, w, 1); return; }
  if (slowT > 0 && (slowT -= dt) <= 0) slow = 1; const k = slow * (mode === 'practice' && lab.slow ? .3 : 1); acc += dt * k; let n = 0; while (acc >= 1 / 60 && n++ < 5) { acc -= 1 / 60; tick(); if (paused) break; } if (mode !== 'menu') hud(); view.frame(dt * k, w, Math.min(1, acc * 60), mode === 'menu' ? { span: 9, ty: 1.2, dx: 2.3 } : null); }
draw(); requestAnimationFrame(loop);
window.BH = { spot, turned, VW, VH, get w() { return w; }, view, input, start, set, get ms() { return ms; }, tick, lab, hud };   // for the test scripts and the console
