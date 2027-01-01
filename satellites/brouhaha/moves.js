/* The move list. A sheet on the right, the ring on the left, and a tap on any move plays it there.
   Opened from the pause panel, from the two portraits at the top of a fight, and from the pick screen. movelist.js knows the moves, this file only draws them.
   The fight behind it is never stepped and never written to: while the sheet is open the picture belongs to a small ring of its own. */
import * as THREE from './vendor/three.module.min.js';
import { FX } from './sim.js';
import { View, fxColor } from './view.js';
import { animOf } from './poses.js';
import { listOf, makeDemo, EARNED } from './movelist.js';

const CSS = `
#ml{position:fixed;inset:0;z-index:6;display:flex;justify-content:flex-end}
#ml .st{position:relative;flex:1;min-width:0}
#ml .cap{position:absolute;left:calc(var(--l) + 10px);right:10px;bottom:calc(var(--b) + 10px);text-align:center;color:var(--cream);font:700 15px/1.2 Atk,sans-serif;-webkit-text-stroke:4px var(--ink);paint-order:stroke fill}
#ml .cap b{display:block;font:400 25px/1 Slab,serif;color:#ffd257;-webkit-text-stroke:6px var(--ink);margin-bottom:4px}
#ml .sh{position:relative;width:62%;background:var(--cream);border-left:4px solid var(--ink);overflow-x:hidden;overflow-y:auto;touch-action:pan-x pan-y;padding:0 calc(var(--r) + 12px) calc(var(--b) + 18px) 12px}
#ml header{position:sticky;top:0;z-index:3;display:flex;gap:8px;align-items:stretch;margin:0 -12px;padding:calc(var(--t) + 8px) 12px 8px;background:var(--cream);border-bottom:3px solid var(--ink)}
#ml .tab{flex:1;display:flex;align-items:center;gap:9px;height:50px;padding:0 10px 0 0;text-align:left;overflow:hidden;background:#ecdcb8}#ml .tab i{flex:none;width:46px;height:100%;background-size:cover;background-position:50% 35%;border-right:3px solid var(--ink)}
#ml .tab b{font:400 17px/1.05 Slab,serif;white-space:nowrap}#ml .tab.lg b{font-size:14px}#ml .tab.lg{gap:7px}#ml .tab.xl b{display:block;white-space:normal;line-height:1}#ml .tab.xl small{margin-bottom:0}#end .row,#hud #specials,#hud #lab{gap:8px}#ml .tab small{display:block;font:700 12px/1.1 Atk,sans-serif;margin-bottom:2px}
#ml .tab[aria-pressed=true]{color:var(--cream);background:var(--red)}#ml .tab.r[aria-pressed=true]{background:var(--teal)}
#ml .x{flex:none;width:50px;height:50px;padding:0;background:var(--gold)}#ml .x svg{display:block;margin:auto;width:26px;height:26px;fill:none;stroke:var(--ink);stroke-width:5.5;stroke-linecap:round}
#ml h3{font:400 19px/1 Slab,serif;margin:14px 0 7px}
#ml .g4{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:10px 8px}#ml .g4 .mv{grid-column:span 3}#ml .g4.odd .mv:nth-child(n+5),#ml .g4.nine .mv{grid-column:span 4}#ml .g4.odd .mv:nth-child(n+5) .ph,#ml .g4.nine .mv .ph{aspect-ratio:1.35}
#ml .mv{display:flex;flex-direction:column;padding:0;min-height:48px;overflow:hidden;background:#fffaf0;text-align:center;font:700 13px/1.12 Atk,sans-serif}
#ml .mv[aria-pressed=true]{outline:4px solid var(--red);outline-offset:-1px}
#ml .ph{display:block;position:relative;width:100%;aspect-ratio:1;background:#e2cfa4 50% 100%/contain no-repeat;overflow:hidden}#ml .g4 .ph{background-size:90%;background-position:100% 100%}#ml .g4.odd .mv:nth-child(n+5) .ph,#ml .g4.nine .mv .ph{background-size:contain;background-position:62% 100%}
#ml .sg{position:absolute;left:4px;top:4px;height:27px;aspect-ratio:1.7;border-radius:22%/36%;border:2px solid var(--ink);background:#3b2733 50%/cover}
#ml .mv b{display:block;font:400 15px/1.02 Slab,serif;padding:6px 3px 0}#ml .mv span.w{display:block;padding:3px 4px 7px;color:#5b3f48}
#ml .co{display:flex;flex-direction:row;align-items:stretch;width:100%;text-align:left}#ml .co+.co{margin-top:10px}
#ml .co .ps{display:flex;flex:none;width:64%}#ml .co .ph{flex:1;border-right:2px solid var(--ink);aspect-ratio:auto;min-height:98px}#ml .co .ph:last-child{flex:1.32;border-right:3px solid var(--ink)}
#ml .co .sg{width:27px;aspect-ratio:1;border-radius:28%}#ml .co .tx{flex:1;padding:8px 9px;align-self:center}#ml .co b{padding:0;font-size:18px}#ml .co .tx span{display:block;margin-top:3px}
#ml .g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#ml .sp .ph{aspect-ratio:1.12}
#ml .nb{position:absolute;left:5px;top:5px;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:var(--gold);border:3px solid var(--ink);font:400 18px/1 Slab,serif;color:var(--cream);-webkit-text-stroke:4px var(--ink);paint-order:stroke fill}
#ml .nb.n3{width:54px;height:54px;left:0;top:0;border:0;border-radius:0;background:var(--ink);clip-path:var(--burst);font-size:21px}#ml .nb.n3::before{content:'';position:absolute;inset:4px;background:radial-gradient(circle at 42% 36%,#ffd257 0 26%,#ff8a2b 27% 54%,var(--red) 55%);clip-path:var(--burst)}#ml .nb em{position:relative;font-style:normal}
#ml .ch{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;padding:0 4px 8px}#ml .co .ch,#ml .nt .ch{justify-content:flex-start;padding:0}#ml .co .ch{padding-top:5px}#ml .ch u{font:700 12.5px/1 Atk,sans-serif;padding:4px 6px;border-radius:6px;border:2px solid var(--ink);background:var(--c);color:var(--ink);text-decoration:none}
#ml .nt{display:grid;grid-template-columns:auto 1fr;gap:7px 10px;align-items:center;font:700 14px/1.25 Atk,sans-serif}#ml p{margin:8px 0 0;font-size:14px;line-height:1.3}#ml h3+p{margin-top:0}
#ml .off{opacity:.5;filter:saturate(.35)}
#hud .pt{position:absolute;z-index:2;top:calc(var(--t) + 6px);width:48px;height:48px;padding:0;pointer-events:auto;border-radius:11px;background-size:cover;background-position:50% 35%}#pt0{left:calc(var(--l) + 8px)}#pt1{right:calc(var(--r) + 8px)}#hud .side.a .name,#hud .side.a .hp,#hud .side.a .pw,#hud .side.a .fx{margin-left:54px}#hud .side.b .name,#hud .side.b .hp{margin-right:54px}#hud .side.b .more{margin-top:9px}
#mv{background:var(--teal);color:var(--cream)}#end .row button{padding:0 7px}
#pick{position:absolute;left:calc(var(--l) + 10px);bottom:calc(var(--b) + 10px);width:calc(100% - min(480px,57%) - var(--l) - 20px);display:flex;justify-content:center;gap:10px;pointer-events:none}#pick button{pointer-events:auto;flex:0 1 150px;display:flex;align-items:center;gap:8px;height:50px;padding:0 10px 0 0;overflow:hidden;background:var(--red);color:var(--cream);font:400 17px/1 Slab,serif}#pick button+button{background:var(--teal)}#pick i{flex:none;width:46px;height:100%;background-size:cover;background-position:50% 35%;border-right:3px solid var(--ink)}
#cnt{position:fixed;inset:0;z-index:6;display:grid;place-items:center;pointer-events:none;font:400 110px/1 Slab,serif;color:var(--gold);-webkit-text-stroke:16px var(--ink);paint-order:stroke fill}#cnt b{font-weight:400;animation:cnt .5s both}@keyframes cnt{0%{transform:scale(1.7) rotate(-8deg);opacity:0}25%{transform:none;opacity:1}100%{transform:scale(.9)}}
/* the smallest phones: a long name takes two lines, and the signs get a strip of their own above the heads */
@media(max-width:760px) and (orientation:landscape),(max-height:760px) and (orientation:portrait){#ml .tab.lg b{display:block;white-space:normal;font-size:13px;line-height:1}#ml .tab.lg small{margin-bottom:0}#ml .tab.xl{gap:5px;padding-right:3px}#ml .tab.xl i{width:38px}#ml .tab.xl b{font-size:12px}#ml .g4 .ph{aspect-ratio:.8}#ml .g4.odd .mv:nth-child(n+5) .ph,#ml .g4.nine .mv .ph{aspect-ratio:1.08;background-size:auto 76%}#ml .g4 .sg{height:24px}}
@media(prefers-reduced-motion:reduce){#cnt b{animation:none}}`;

const h = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(k => k)); return e; };
const CROSS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5 20 19.5M20 4 4.5 20"/></svg>';
const TINT = { L: 0xfff4dc, U: 0xf2b632, D: 0xf2b632, M: 0x7ee0d0, B: 0x7ee0d0, H: 0xf0a493, S: 0xf0a493, G: 0xf0a493, C: 0xf0a493 }, SAY = { L: 'tap', U: 'flick up', D: 'flick down', M: 'swipe at them', B: 'swipe away', H: 'hold' };

/* the pictures: every pose and every sign is made by the game's own renderer, one a frame, and kept */
function studio(view, pics) {
  const kept = {}, queue = [], S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .1, 40), sun = new THREE.DirectionalLight(0xfff0d0, 2.4), bg = new THREE.Color(), INK = 0x2a1a2e; S.background = bg; sun.position.set(3, 5, 6); S.add(new THREE.HemisphereLight(0xfff2dc, 0xb07a5a, 1.9), sun);
  let rig = null, floor = null; const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .72 });
  const press = (s, d, b, c) => new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 }), mat(c));
  const slab = (w, hh, r, d, c) => { const s = new THREE.Shape(), x = w / 2, y = hh / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return press(s, d, .05, c); };
  const cut = (pts, c) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return press(s, .1, .06, c); };
  const ARROW = [[0, .56], [.5, .02], [.19, .02], [.19, -.5], [-.19, -.5], [-.19, .02], [-.5, .02]];
  const dot = r => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(INK)); m.scale.z = .5; return m; };
  const glyph = k => { const q = new THREE.Group(); if (k === 'L') q.add(dot(.3)); else if ('HSGC'.includes(k)) q.add(dot(.24), new THREE.Mesh(new THREE.TorusGeometry(.47, .085, 10, 28), mat(INK))); else { const a = cut(ARROW, INK); a.rotation.z = { U: 0, D: Math.PI, M: -Math.PI / 2, B: Math.PI / 2 }[k]; q.add(a); } return q; };
  const wipe = q => { S.remove(q); q.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); };
  const lens = () => Math.min(208, Math.floor(Math.min(view.w, view.h) * view.r.getPixelRatio()));
  /* drawn in a corner of the game's own canvas and lifted off before the frame goes over it */
  function shoot(n, m) { const r = view.r, p = r.getPixelRatio(), auto = r.shadowMap.autoUpdate, c = document.createElement('canvas'); r.shadowMap.autoUpdate = false; r.setViewport(0, 0, n / p, m / p); r.setScissor(0, 0, n / p, m / p); r.setScissorTest(true); cam.aspect = n / m; cam.updateProjectionMatrix(); r.render(S, cam); r.setScissorTest(false); r.setViewport(0, 0, view.w, view.h); r.shadowMap.autoUpdate = auto;
    c.width = n; c.height = m; c.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - m, n, m, 0, 0, n, m); return c.toDataURL('image/webp', .86); }
  /* a sign: k the gesture, side the half of the phone it is made on, '' for either. No side at all: a plain chip */
  function sign(k, side) { const others = S.children.filter(o => !o.isLight && o.visible); /* a cape hangs in the scene, not on the body */ for (const o of others) o.visible = false; const q = new THREE.Group(), n = lens(), c = TINT[k], a = glyph(k), plain = side === undefined; q.add(a);
    if (plain) { q.add(slab(1.72, 1.72, .4, .12, c)); a.position.z = .2; a.scale.setScalar(1.08); bg.setHex(c); cam.position.set(.25, -.5, 5.2); }
    else { bg.setHex(0x3b2733); for (const s of ['l', 'r']) { const on = !side || side === s, t = slab(1.42, 1.62, .26, .1, on ? c : 0x6b5560); t.position.set(s === 'l' ? -.8 : .8, 0, on ? .06 : -.05); q.add(t); } a.position.set(side === 'l' ? -.8 : side === 'r' ? .8 : 0, 0, .26);
      if (k === 'S') { const d = glyph('L'); d.scale.setScalar(.72); d.position.set(.42, -.42, .3); a.position.set(.98, .16, .26); a.scale.setScalar(.86); q.add(d); }
      if (k === 'C') { const pts = []; for (let i = 0; i < 16; i++) { const t = i / 8 * Math.PI, r = i % 2 ? .28 : .62; pts.push([Math.cos(t) * r, Math.sin(t) * r]); } const s = cut(pts, 0xffd257); s.position.set(.8, 0, .1); q.add(s); } cam.position.set(.2, -.45, 5.35); }
    cam.lookAt(0, 0, 0); S.add(q); const u = shoot(n, plain ? n : Math.round(n / 1.7)); wipe(q); for (const o of others) o.visible = true; return u; }
  /* where the fighter is in the picture: a small one against a colour nobody wears, then the pixels are asked. A box round the bones misses a neck at full stretch */
  const RES = 120, WIDE = 6.4; function find() { bg.setHex(0xff00ff); const n = RES, r = view.r, p = r.getPixelRatio(); r.setViewport(0, 0, n / p, n / p); r.setScissor(0, 0, n / p, n / p); r.setScissorTest(true); r.render(S, cam); const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = n; x.drawImage(r.domElement, 0, r.domElement.height - n, n, n, 0, 0, n, n); const d = x.getImageData(0, 0, n, n).data; let a = n, b = 0, t = n, u = 0;
    for (let i = 0; i < n * n; i++) if (!(d[i * 4] > 225 && d[i * 4 + 1] < 40 && d[i * 4 + 2] > 225)) { const X = i % n, Y = (i - X) / n; a = Math.min(a, X); b = Math.max(b, X + 1); t = Math.min(t, Y); u = Math.max(u, Y + 1); } return b > a ? { a: a / n, b: b / n, t: t / n, u: u / n } : { a: .3, b: .7, t: .3, u: .8 }; }
  /* what a special looks like as it lands is asked of the ring */
  function landing(f, n) { const D = makeDemo(f, f.id === 'goose' ? 'rasputin' : 'goose'); D.show({ k: 's' + n, seq: String(n) }); for (let t = 0; t < 500; t++) { D.w.ev = []; D.step(); const a = D.w.f[0], c = D.w.cine; if (c ? c.t > c.m.hits[0] + 1 : a.st === 'atk' && a.mv && a.mv.cost && a.t > a.mv.su + (a.mv.hits ? a.mv.hits[0] : 0)) return animOf(D.w, a).key; } return 's' + n + 's'; }
  function pose(f, key) { if (!rig || rig.who !== f.id) { if (rig) rig.dispose(); rig = View.prototype.dress.call({ s: S }, { x: 0, vx: 0, y: 0, dir: 1, i: 0, id: f.id, def: f.def, mem: Object.assign({}, f.mem), fx: [], blur: 0, gear: f.gear, loot: [], st: 'idle', hp: f.max, max: f.max }); rig.who = f.id; }
    const k = /^s\d$/.test(key) ? landing(f, key[1]) : key; for (let i = 0; i < 26; i++) rig.update(.05, 'idle', 300, 1); for (let i = 0; i < 26; i++) rig.update(.05, k, 700, .8);
    if (floor) wipe(floor); floor = null; rig.root.visible = true; const back = new THREE.Color(f.def.color).lerp(new THREE.Color(0xfff4dc), .5), d = WIDE / 2 / Math.tan(cam.fov * Math.PI / 360); cam.aspect = 1; cam.clearViewOffset(); cam.position.set(d * .22, 1.6 + d * .12, d); cam.lookAt(0, 1.6, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const B = find(), foot = (1 - new THREE.Vector3(0, 0, 0).project(cam).y) / 2, u = Math.max(B.u, foot + .012), side = Math.max(2 / WIDE, (B.b - B.a) * 1.06, (u - B.t) * 1.1), cx = (B.a + B.b) / 2, n = lens(); bg.copy(back);
    floor = new THREE.Mesh(new THREE.CircleGeometry(side * WIDE * .4, 30), new THREE.MeshBasicMaterial({ color: back.clone().multiplyScalar(.72) })); floor.rotation.x = -Math.PI / 2; floor.scale.y = .5; floor.position.set((cx - .5) * WIDE, .005, 0); S.add(floor);
    cam.setViewOffset(1, 1, cx - side / 2, u + side * .045 - side, side, side); const pic = shoot(n, n); cam.clearViewOffset(); return pic; }
  const want = (el, key, make) => { const put = u => { el.style.backgroundImage = `url(${u})`; }; if (kept[key]) return put(kept[key]); const q = queue.find(q => q.key === key); if (q) q.puts.push(put); else queue.push({ key, make, puts: [put] }); };
  return {
    sign(el, k, side) { want(el, 'sign' + k + (side ?? 'chip'), () => sign(k, side)); el.setAttribute('role', 'img'); el.setAttribute('aria-label', (SAY[k] || 'hold') + (side === 'l' ? ', left side' : side === 'r' ? ', right side' : '')); },
    pose(el, f, key) { want(el, [f.id, (pics[f.id] || '').length, ...f.gear.map(g => g.id || g), key].join(), () => pose(f, key)); },
    one() { const q = queue.shift(); if (!q) return; try { const u = kept[q.key] = q.make(); q.puts.forEach(p => p(u)); } catch (e) { console.warn('move list picture', q.key, e); } },
    get left() { return queue.length; }, drop() { queue.length = 0; if (rig) rig.dispose(); if (floor) wipe(floor); rig = floor = null; }
  };
}

/* g: what the page lends. $, view, play, pics, fit, resume, spot, VH, and w, mode, paused as they are at that moment */
export function makeMoves(g) {
  const { $, view, play, pics } = g, gl = $('#gl'), art = studio(view, pics), M = { EARNED }; let open = null, counting = 0, touched = -1e9;
  document.head.append(h('style', { textContent: CSS }));
  const cap = h('div', { className: 'cap' }), sheet = h('div', { className: 'sh' }), box = h('div', { id: 'ml', hidden: true }, h('div', { className: 'st' }, cap), sheet), cnt = h('div', { id: 'cnt', hidden: true }); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Moves'); $('#app').append(box, cnt);
  const face = (e, id) => { e.style.backgroundImage = `url(${pics[id]})`; return e; };

  /* the ways in. A portrait never answers within a third of a second of a touch on the ring: that was a punch */
  $('#mute').before(h('button', { id: 'mv', textContent: 'Moves', onclick: () => M.open(0, 'pause') }));
  const pts = [0, 1].map(i => { const b = h('button', { id: 'pt' + i, className: 'pt', onclick: ev => { if (g.mode === 'menu' || g.w.over || ev.timeStamp - touched < 350) return; M.open(i, 'fight'); } }); $('#hud').append(b); return b; });
  const pk = [0, 1].map(i => h('button', { onclick: () => M.open(i, 'menu') }, h('i'), 'Moves')); $('#menu').append(h('div', { id: 'pick' }, ...pk));
  /* whose clay is under this finger. Only asked on the pick screen and behind the pause panel, never while the fight runs */
  const who = e => { const [x, y] = g.spot(e), at = g.w.f.map((f, i) => { const [a] = view.toScreen(f.vx, 1.1, 0), [c] = view.toScreen(f.vx + .75, 1.1, 0), [, t] = view.toScreen(f.vx, 2.5, 0), [, u] = view.toScreen(f.vx, 0, 0); return { i, d: Math.abs(x - a), ok: Math.abs(x - a) < Math.abs(c - a) && y > t && y < u }; }).filter(q => q.ok).sort((a, b) => a.d - b.d)[0]; return at && at.i; };
  gl.addEventListener('pointerdown', e => { touched = e.timeStamp; if (g.mode !== 'menu' || open) return; const [x, y] = g.spot(e), i = who(e);
    if (i != null) addEventListener('pointerup', q => { const [a, b] = g.spot(q); if (Math.hypot(a - x, b - y) < 14 && g.mode === 'menu') M.open(i, 'menu'); }, { once: true }); });
  $('#end').addEventListener('click', e => { if (e.target !== $('#end') || g.w.over || !g.paused) return; const p = pts.findIndex(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }), i = p < 0 ? who(e) : p; if (i != null) M.open(i, 'pause'); });
  for (const k of ['pointerup', 'pointercancel']) gl.addEventListener(k, e => { touched = e.timeStamp; });
  let sig = ''; setInterval(() => { const w = g.w; if (!w) return; const s = w.f.map(f => f.id + (pics[f.id] || '').length).join(); if (s === sig) return; const late = sig && open && open.ids === s.replace(/\d+/g, ''); sig = s; if (late) { const at = sheet.scrollTop; draw(); sheet.scrollTop = at; } w.f.forEach((f, i) => [face(pts[i], f.id), pk[i]].forEach(b => { if (b === pk[i]) face(b.firstChild, f.id); b.setAttribute('aria-label', 'Moves of ' + f.def.name); })); }, 250);

  const chips = (fx, words = []) => { const c = [...fx.map(k => [FX[k].name, fxColor(k)]), ...words.map(t => [t, '#fff'])]; return c.length && h('span', { className: 'ch' }, ...c.map(([t, q]) => { const u = h('u', { textContent: t }); u.style.setProperty('--c', q); return u; })); };
  const tint = f => '#' + new THREE.Color(f.def.color).lerp(new THREE.Color(0xfff4dc), .5).getHexString();
  const ph = (f, key, on) => { const p = h('span', { className: 'ph' }, on); p.style.backgroundColor = tint(f); art.pose(p, f, key); return p; };
  const sg = (k, side) => { const s = h('span', { className: 'sg' }); art.sign(s, k, side); return s; };
  const press = (b, it) => { b.onclick = () => { play('tick'); show(it); }; open.btn.set(it, b); return b; };
  const row = (f, it) => press(h('button', { className: 'mv co' + (it.locked ? ' off' : '') }, h('span', { className: 'ps' }, ...it.poses.map((p, i) => ph(f, p, sg(it.seq[i])))), h('span', { className: 'tx' }, h('b', { textContent: it.name }), h('span', { textContent: it.locked ? it.rank : it.line }), !it.locked && chips(it.fx))), it);

  function draw() { const f = g.w.f[open.i], l = open.l = listOf(f), d = f.def; open.btn = new Map(); art.drop();
    const tab = i => { const q = g.w.f[i], b = h('button', { className: 'tab' + (i ? ' r' : '') + (q.def.name.length > 11 ? ' lg' : '') + (q.def.name.length > 18 ? ' xl' : ''), onclick: () => { if (open.i === i) return; open.i = i; play('tick'); draw(); } }, face(h('i'), q.id), h('span', {}, h('small', { textContent: i ? 'Them' : 'You' }), h('b', { textContent: q.def.name }))); b.setAttribute('aria-pressed', open.i === i); return b; };
    const x = h('button', { className: 'x', innerHTML: CROSS, onclick: () => { play('tick'); M.shut(); } }); x.setAttribute('aria-label', 'Close');
    const title = t => h('h3', { textContent: t }), word = t => h('span', { className: 'w', textContent: t }), name = t => h('b', { textContent: t });
    sheet.replaceChildren(h('header', {}, tab(0), tab(1), x),
      title('Hands'), h('div', { className: 'g4' + ({ 7: ' odd', 9: ' odd nine' }[l.basics.length] || '') }, ...l.basics.map(it => press(h('button', { className: 'mv' }, ph(f, it.poses[0], sg(it.sign || it.k, it.side)), name(it.name), word(it.word)), it))),
      title('In a row'), row(f, l.combo), row(f, l.classic), row(f, l.taps),
      title('Specials'), h('div', { className: 'g3' }, ...l.specials.map(it => press(h('button', { className: 'mv sp' }, ph(f, it.poses[0], h('span', { className: 'nb n' + it.n }, h('em', { textContent: it.n }))), name(it.name), word(it.word), chips(it.fx, it.words)), it))),
      ...(l.earned.length ? [title('Earned moves'), ...l.earned.map(it => row(f, it))] : []),
      title(d.rule), h('p', { textContent: d.ruleLine }), title('Tough and tender'),
      h('div', { className: 'nt' }, ...[['Shrugs off', l.immune], ['Fears', l.fears]].flatMap(([t, q]) => q.length ? [h('span', { textContent: t }), chips(q)] : [])), h('p', { textContent: d.why })); sheet.scrollTop = 0;
    if (open.live) { const o = g.w.f[1 - open.i]; open.D = makeDemo(f, o.id !== f.id ? o.id : f.id === 'goose' ? 'dracula' : 'goose'); view.load(open.D.w); }
    show(l.combo); }
  function show(it) { open.it = it; open.btn.forEach((b, q) => b.setAttribute('aria-pressed', q === it)); cap.replaceChildren(h('b', { textContent: it.name }), (it.locked ? it.rank : it.line) || ''); if (open.live) { open.D.show(it.locked ? open.l.combo : it); clear(); } }
  /* between two goes nothing of the last one is left lying about */
  const clear = () => { view.bits.forEach(b => view.s.remove(b.m)); view.shots.forEach(q => view.s.remove(q.m)); view.bits = []; view.shots = []; view.jump = 1; open.D.w.f.forEach(f => { f.vx = f.px = f.x; }); };

  /* the ring on the left has the picture while the sheet is open, on a clock of its own */
  const size = () => { if (!open || !open.live) return; const W = box.clientWidth - sheet.offsetWidth; gl.style.width = W + 'px'; view.size(W, g.VH()); };
  let last = 0, acc = 0; const film = () => { const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!open || (open.from === 'menu' ? g.mode !== 'menu' : !g.paused || g.mode === 'menu')) return M.shut(true);
    if (art.left) art.one(); if (!open.live) return View.prototype.frame.call(view, 0, g.w, 1);
    const D = open.D, w = D.w, k = w.cine ? .6 : D.it.k[0] === 's' ? .85 : .5; acc += dt * k; while (acc >= 1 / 60) { acc -= 1 / 60; w.ev = []; if (D.step()) { D.again(); clear(); } else view.tick(w); w.ev = []; }
    View.prototype.frame.call(view, dt * k, w, acc * 60); };
  addEventListener('resize', () => setTimeout(size));

  /* from: 'pause' the panel, 'fight' a portrait, 'menu' the pick screen. A film or a flying thing in the fight stays as it is: then the list has pictures only */
  M.open = (i, from) => { const w = g.w; if (open || w.over && from !== 'menu') return; stop();
    open = { i, from, ids: w.f.map(f => f.id).join(), live: !w.cine && !w.snap && !w.slip && !view.shots.length && w.f.every(f => !(f.st === 'atk' && f.mv && f.mv.cost)), was: w.f.map(f => [f, f.px, f.vx]), hid: ['#hud', '#menu', '#end'].filter(q => !$(q).hidden) };
    if (from === 'fight') g.paused = true; play('tick'); open.hid.forEach(q => { $(q).hidden = true; }); box.hidden = false; last = performance.now(); acc = 0; view.frame = film; draw(); size(); };
  /* lost: the page went somewhere else by itself, a controller for one. Then only the sheet goes */
  M.shut = lost => { if (!open) return; const o = open; open = null; box.hidden = true; sheet.replaceChildren(); art.drop(); delete view.frame; gl.style.width = ''; if (o.live) { view.load(g.w); o.was.forEach(([f, x, v]) => { f.px = x; f.vx = v; }); } g.fit(); if (lost) { if (g.mode !== 'menu') $('#hud').hidden = false; return; } o.hid.forEach(q => { $(q).hidden = false; }); if (o.from === 'fight') count(3); };
  const stop = () => { clearTimeout(counting); counting = 0; cnt.hidden = true; };
  function count(n) { if (!g.paused || g.mode === 'menu' || !$('#end').hidden) return stop(); if (!n) { stop(); g.resume(); return; } cnt.hidden = false; cnt.replaceChildren(h('b', { textContent: n })); play('tick'); counting = setTimeout(() => count(n - 1), 520); }
  document.addEventListener('visibilitychange', () => { if (document.hidden && counting) { stop(); $('#pause').click(); } }); $('#pause').addEventListener('click', stop);
  addEventListener('keydown', e => { if (e.code === 'Escape' && open) { e.stopImmediatePropagation(); M.shut(); } }, true);
  Object.defineProperties(M, { now: { get: () => open }, counting: { get: () => !!counting }, left: { get: () => art.left } }); setTimeout(() => { if (window.BH) window.BH.moves = M; }); return M;
}
