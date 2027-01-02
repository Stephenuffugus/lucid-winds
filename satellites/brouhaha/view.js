/* The tent, the camera, the sparks and the big moments. Reads the fight, never writes to it. */
import * as THREE from './vendor/three.module.min.js';
import { RIGS, follow, toon, solid, ball, wear, gearMesh, INK, look, boil } from './rigs.js';
import { animOf, POSES, BASE_POSE } from './poses.js';
import { GEAR } from './gear.js';
import './rigs2.js'; import { gap } from './sim.js';
import './poses2.js';
import { SHOWS } from './shows.js'; import './shows-monster.js'; import './finish-monster.js'; import './shows-mummy.js'; import './finish-mummy.js';
import { ready, load as bring } from './clay/skin.js';
import { Bits, CLAY, bringPhysics, coil, hasPhysics, physics } from './clay/bits.js';
import { Goose, Count } from './clay/bodies.js'; import { Monk } from './clay/body-rasputin.js';
import { Medusa } from './clay/body-medusa.js'; import { Bigfoot } from './clay/body-bigfoot.js'; import { Rider as Horseman, clayHead } from './clay/body-horseman.js'; import { hasHorse, horses, loadHorse } from './clay/horse.js';
import { build, crowd, pool, feet, lamp } from './clay/set.js'; import { duck, duckPose } from './switch.js'; import { finish, finishPose } from './finishshow.js';
import './poses-monster.js'; import './poses-mummy.js';
import './poses-monkey.js'; import './shows-monkey.js'; import './shows-wolf.js'; import './finish-monkey.js'; import './finish-wolf.js'; import './finish-bunyan.js';
import './finish-alien.js';
import './finish-robin.js';
import './poses-wolf.js';
import './poses-alien.js'; import './shows-alien.js';
import './poses-ghost.js';
import './poses-mothman.js';
import './shows-mothman.js';
import './finish-mothman.js';
import './poses-robin.js';
import './shows-robin.js';
import './shows-gingerbread.js';
import './finish-gingerbread.js';
import './poses-baba.js'; import './shows-baba.js'; import './finish-baba.js';
import './poses-bunyan.js'; import './shows-bunyan.js';
import './poses-henry.js'; import './shows-henry.js';
import './finish-henry.js';
import './poses-gingerbread.js';
import './poses-rumpel.js'; import './shows-rumpel.js'; import './finish-rumpel.js';
import './poses-humpty.js'; import './shows-humpty.js'; import './finish-humpty.js';
import './poses-minotaur.js'; import './shows-minotaur.js'; import './finish-minotaur.js';
import './poses-piper.js';
import './shows-piper.js';
import './finish-piper.js';
import './shows-cyclops.js';
import './finish-cyclops.js';
import './poses-cyclops.js';
import './shows-phoenix.js';
import './poses-phoenix.js';
import './poses-kraken.js';
import './finish-phoenix.js';
import { Cinema, loadProps, props } from './clay/cinema.js'; import { THIRDS } from './clay/thirds.js'; import { Air, setLook, react, strikeBody, lookOn, LOOK } from './clay/look.js';
import { Creature } from './clay/body-monster.js'; import { Clerk } from './clay/body-mummy.js';
import { Wukong } from './clay/body-monkey.js';
import { Wolfskin } from './clay/body-wolf.js';
import { Alienskin } from './clay/body-alien.js';
import { Bullskin } from './clay/body-minotaur.js';
import { Shepskin } from './clay/body-cyclops.js';
import { Spinner } from './clay/body-rumpel.js';
import { Firebird } from './clay/body-phoenix.js';
import { Robin } from './clay/body-robin.js';
import { Piperskin } from './clay/body-piper.js';
import { Yagaskin } from './clay/body-baba.js';
import { Woodsman } from './clay/body-bunyan.js';
import { Driver } from './clay/body-henry.js';
import { Gingerskin } from './clay/body-gingerbread.js';
import { Mothskin } from './clay/body-mothman.js';
const BODY = { mummy: Clerk, wolf: Wolfskin, monkey: Wukong, monster: Creature, goose: Goose, dracula: Count, rasputin: Monk, medusa: Medusa, bigfoot: Bigfoot, horseman: Horseman }, bodyOf = (id, def) => ready[id] && BODY[id] || RIGS[def.rig];   // the clay body once it is here, the jointed one until then
BODY.alien = Alienskin;
import { Ghostskin } from './clay/body-ghost.js';
BODY.ghost = Ghostskin;
import './shows-ghost.js'; import './finish-ghost.js';
import './shows-kraken.js';
import './finish-kraken.js';
BODY.minotaur = Bullskin;
BODY.cyclops = Shepskin;
BODY.rumpel = Spinner;
BODY.phoenix = Firebird;
BODY.robin = Robin;
BODY.piper = Piperskin;
BODY.baba = Yagaskin;
BODY.bunyan = Woodsman;
BODY.henry = Driver;
BODY.gingerbread = Gingerskin;
import { Eggskin } from './clay/body-humpty.js';
import { Octoskin } from './clay/body-kraken.js';
BODY.humpty = Eggskin;
BODY.mothman = Mothskin;
BODY.kraken = Octoskin;
const got = new Set(), coming = {}, lost = new Set(), files = id => Promise.all([bring(id), id === 'horseman' && loadHorse()]) /* he is only here once his horses are */, get = id => coming[id] ||= files(id).then(() => { lost.delete(id); got.add(id); }, e => { lost.add(id); delete coming[id]; throw e; });   // one trip for each body, however often it is asked for
const OLD_BODY = []; OLD_BODY.forEach(id => delete BODY[id]);   // an id in this list goes back to its jointed body
const lerp = (a, b, t) => a + (b - a) * t, R = Math.random, V = (x, y, z) => new THREE.Vector3(x, y, z);
const STOP = { carry: .055, creep: .1 };   // a landed blow: seconds both bodies are still carried on at full speed, then how fast they creep until the stop lets go
const PIP = { goose: 0xfbf7ee, medusa: 0x6fae5a, horseman: 0xf47a1f, bigfoot: 0x8a5a34, rasputin: 0x7a4fb0, dracula: 0x3a3b42, monster: 0xe0c67c, mummy: 0xe9dcbb, monkey: 0xc98f3c, wolf: 0x6f87a6 };   // the clay he drinks is the colour of whoever it came from
PIP.alien = 0xf07a2a;
PIP.ghost = 0x9fe0a4;
PIP.mothman = 0xd9542f;
PIP.robin = 0x3f8f3a;
PIP.baba = 0xe3a51f;
PIP.bunyan = 0xc9372c;
PIP.henry = 0xff8a3c;
PIP.gingerbread = 0xff5aa6;
PIP.rumpel = 0xffc53a;
PIP.humpty = 0x8fd6dc;
PIP.minotaur = 0xb5522f;
PIP.piper = 0x9cc62a;
PIP.cyclops = 0x2f9c96;
PIP.phoenix = 0xe2336f;
PIP.kraken = 0xf0764a;
const FXC = { bleed: 0xd8362f, burn: 0xf47a1f, shock: 0x4fd0ff, poison: 0x7ac74f, weak: 0x9a7bd0, crack: 0xa58a6a, healblock: 0x7fae3a, powerlock: 0x4f94c9, fury: 0xe8437a, armor: 0xb9c2c9, regen: 0x5fbf6a, sharp: 0xffd23f, steady: 0xffffff, stone: 0xb5b5ad, brew: 0xffb03a };
const WARM = [0xffb03a, 0xffd27a, 0xc9761b], SWEAT = [0xbfe6ff, 0x9fd4f5], M4 = new THREE.Matrix4(), P3 = V(), Q4 = new THREE.Quaternion(), E3 = new THREE.Euler(), S3 = V();
const beads = s => { const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1, 1), toon(0xffa62e, { emissive: 0xff7a12, emissiveIntensity: .5 }), 40); m.frustumCulled = false; s.add(m); return m; };
export const fxColor = k => '#' + FXC[k].toString(16).padStart(6, '0');

export class View {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.s = new THREE.Scene(); this.s.background = new THREE.Color(0x6d2a35); this.cam = new THREE.PerspectiveCamera(40, 1, .1, 60); this.c = { x: 0, y: 1.7, z: 11, tx: 0, ty: 1.3, tz: 0, roll: 0, shake: 0, punch: 0 };
    this.s.add(this.sky = new THREE.HemisphereLight(0xffeedd, 0x7d4a44, 1.35)); const back = this.back = new THREE.DirectionalLight(0xbfd2ff, 1.25); back.position.set(4.5, 5, -6); this.s.add(back); const d = this.sun = new THREE.DirectionalLight(0xffecc8, 2.9); d.position.set(-4.2, 7, 5.6); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -7, right: 7, top: 6, bottom: -4, near: 1, far: 22 }); d.shadow.bias = -.002; d.shadow.normalBias = .03; this.s.add(d);
    this.bits = []; this.rigs = []; this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches; this.seats = []; build(this); this.film = new Cinema(this); this.heap = new Bits(this.s); this.air = new Air(this); setLook(this, 1); this.shots = []; this.cheer = 0; this.clock = 0;
  }
  /* Camera moves for the moments worth it. k: orbit swings round them, over looks past the winner's shoulder,
     face goes in close, low drops to the floor, wall slides along the boards. They cut in and ease back out. */
  shoot(k, i, len, soft) { if (this.calm) return; const p = this.shotNow; if (p && p.t < p.len * .6 && k === 'low') return; this.shotNow = { k, i, t: 0, len, cut: soft ? 0 : 1, s: R() < .5 ? -1 : 1 }; }
  /* called when a phone falls behind: a little less sharp beats a little less smooth */
  ease() { if (!this.air.off) { this.air.off = this.arena.lite = true; /* the beams and the dust go first: they cost the most and say the least */ return true; } const p = this.r.getPixelRatio(); if (p > 1) { this.r.setPixelRatio(Math.max(1, p - .35)); this.size(this.w, this.h); return true; } if (this.sun.castShadow) { this.sun.castShadow = false; if (this.did) this.did.clear(); /* every program changes with it */ return true; } return false; }
  size(w, h) { this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 44 : 34; this.cam.updateProjectionMatrix(); }
  load(w) { const old = this.rigs; this.still = 0; this.fixed = this.empty = false; this.bits.forEach(b => this.s.remove(b.m)); this.shots.forEach(q => this.free(q.m)); this.bits = []; this.shots = []; this.heap.clear(); (this.sets || []).forEach(S => S && this.free(S.g)); this.sets = [null, null]; this.world = w; this.jump = 1; this.shotNow = null;
    this.arena.dress(w.f.map(f => f.id)); this.rigs = w.f.map(f => { f.vx = f.px = f.x; f.vy2 = f.py = 0; return this.dress(f); });
    /* the new two are made ready before the old two are thrown away: what the phone built for one pair is then still there for the next, and a rematch opens at once */ this.rigs.forEach(r => this.r.compile(r.root, this.cam, this.s)); old.forEach(r => r.dispose()); if (this.awake) this.fetch(); }
  /* all that a fight will want for the first time: the lumps and their physics, the film's cloth, cards and props for these two and nobody else. One small piece a picture, only while nobody has the controls,
     so that the first blow and the first film cost no more than any other. Gives back what puts the piece away after the picture */
  warm(w) { const did = this.did || (this.did = new Set()), F = this.film, H = this.heap, once = (k, ready = true) => ready && !did.has(k) && !!did.add(k); physics(); /* ask for every program at once: a phone builds them beside the game, and each piece below then finds its own ready */ if (once('build', F.dressed)) { this.r.compile(this.s, this.cam); return; } if (once('world', hasPhysics())) { H.begin(); return; }
    const hide = o => { o.scale.setScalar(1e-5); o.position.set(0, .5, 0); o.traverse(q => { q.frustumCulled = false; }); this.s.add(o); return () => this.s.remove(o); };
    for (let k = 0; k < 7; k++) if (once('heap' + k)) return H.taste(k); if (once('ring')) return hide(this.flat('ring', 0xfff3da)); if (once('wave')) return hide(this.flat('wave', 0xfff3da)); if (once('stars')) { const z = [0, 1].map(i => H.stars(i)); z.forEach(g => { g.visible = true; g.scale.setScalar(1e-5); }); return () => z.forEach(g => { g.visible = false; g.scale.setScalar(1); }); }
    const ids = w.f.map(f => f.id); F.only(ids); for (const k of did) if (k.startsWith('card') && !ids.includes(k.slice(4))) did.delete(k);
    for (const f of w.f) if (f.def.moves.s3 && once('card' + f.id)) { F.cardOf(f, f.def.moves.s3); did.delete('film2'); did.delete('film3'); return; } if (F.dressed) for (let k = 0; k < 4; k++) if (once('film' + k)) return F.taste(k);
    if (look.clay) for (const id of ids) if (THIRDS[id] && once('props' + id, !!props())) return hide(THIRDS[id].taste());
    if (look.clay && ids.includes('horseman')) for (const k of [0, 1]) if (once('horse' + k, hasHorse())) return hide(horses(k)); }
  /* the sculpted bodies come in behind the first screen: the two who stand there first, together, and whoever is picked after that at once. Everybody else waits until that screen has settled, and while a fight runs nothing is unpacked beside it */
  async clays(seen) { const told = new Set(), done = this.seen = id => { if (told.has(id)) return; told.add(id); seen && seen(id); }; this.awake = true; this.fetch(); let calm = 0; const near = this.world ? this.world.f.map(f => f.id) : [], all = Object.keys(BODY).sort((a, b) => near.includes(b) - near.includes(a)), quiet = async () => { while (this.fixed) await new Promise(ok => setTimeout(ok, 400)); };
    for (const id of all) { if (!near.includes(id) && !calm++) { await this.rest(); await new Promise(ok => setTimeout(ok, 2500)); } if (!near.includes(id)) await quiet(); try { await get(id); } catch (e) { continue; } await quiet(); done(id); } if (!this.near) await this.rest(); }
  fetch() { for (const f of this.world.f) if (BODY[f.id] && !got.has(f.id)) get(f.id).then(() => { if (this.fixed) return; this.change(); this.seen(f.id); }, () => 0); }
  /* are the two of them as they should be? One whose files cannot be had counts too: nobody waits for that */
  here() { return !this.awake || this.world.f.every(f => !BODY[f.id] || got.has(f.id) || lost.has(f.id)); }
  change() { if (this.fixed) return; this.world.f.forEach((f, i) => { if (!BODY[f.id] || !ready[f.id] || this.rigs[i] instanceof BODY[f.id]) return; this.rigs[i].dispose(); this.rigs[i] = this.dress(f); if (this.empty) this.puff(f.x, 9, 1.3); }); }
  real(r) { return !BODY[r.f.id] || r instanceof BODY[r.f.id]; }
  /* whoever is still on the way is not in the ring yet; the other one waits there alone (game.js decides how long). From the moment both stand in it nobody changes body before the next fight */
  hold() { this.empty = true; }
  open() { if (this.empty) { this.empty = false; this.rigs.forEach(r => { if (!this.real(r)) { r.show(true); this.puff(r.f.x, 9, 1.3); } }); } this.fixed = true; }
  /* the menu stands: now the big things, once the page has nothing else to do */
  async rest() { this.near = true; await new Promise(ok => window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 1500 }) : setTimeout(ok, 300)); bringPhysics(); loadProps(); }
  /* the Horseman's own head to throw, in the same clay as the one he wears */
  pump(size, held) { return BODY.horseman && ready.horseman ? clayHead(size, held) : null; }
  /* off the stage and out of the picture card's memory too. What is kept for the next one stays: the shapes every bit is cut from, and the clay ones, which all carry a tone */
  free(o) { this.s.remove(o); const kept = Object.values(this._g || {}); o.traverse(m => { const g = m.geometry; if (g && !g.attributes.tone && !kept.includes(g)) g.dispose(); }); }
  dress(f) { if (f.id === 'horseman' && this.pump && !(this.tossed && this.tossed.clay)) { const m = this.pump(1, .2); if (m) { if (this.tossed) this.free(this.tossed); this.tossed = m; m.visible = false; } } const r = new (bodyOf(f.id, f.def))(this.s, f); r.gear = f.gear.map(g => ({ g, m: wear(r, g.id, g.g.slot) })); r.lootM = {}; r.seen = -1; return r; }
  bit(m, o) { this.s.add(m); this.bits.push(Object.assign({ m, age: 0, life: .5, v: V(0, 0, 0), g: 0, spin: 0, s0: 1, s1: 1 }, o)); if (this.bits.length > 130) { const b = this.bits.shift(); this.s.remove(b.m); } return m; }
  geo(k) { const G = this._g || (this._g = {}); if (G[k]) return G[k]; const star = (n, a, b) => { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const t = i / n * Math.PI, r = i % 2 ? b : a * (i % 4 ? .8 : 1); s[i ? 'lineTo' : 'moveTo'](Math.cos(t) * r, Math.sin(t) * r); } return new THREE.ShapeGeometry(s); };
    return G[k] = k === 'star' ? star(8, .62, .27) : k === 'star2' ? star(8, .42, .17) : k === 'puff' ? new THREE.SphereGeometry(.16, 8, 6) : k === 'ring' ? coil() : k === 'wave' ? coil(.38) : k === 'feather' ? new THREE.SphereGeometry(.09, 6, 5).scale(1.7, .25, .7) : new THREE.ConeGeometry(.12, .5, 5); }
  flat(k, c, top) { const M = this._m || (this._m = {}), i = c + (top ? 't' : '') + (k === 'ring' || k === 'wave' ? 'r' : ''); return new THREE.Mesh(this.geo(k), M[i] || (M[i] = k === 'ring' || k === 'wave' ? new THREE.MeshStandardMaterial({ color: c, roughness: .7, emissive: c, emissiveIntensity: .1, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, depthTest: !top, transparent: !!top }))); }
  star(x, y, big, c = 0xffd23f, front = 1, dir = 0, wide = 0) { this.heap.star(x, y, big, c, front, dir, wide); }
  /* a scuff: sawdust off the floor and a wisp of pulled cotton that is gone in half a second */
  puff(x, n = 5, pow = 1, c = null, y = .1) { if (y < .6) this.heap.sawdust(x, n * 3, pow, y); this.heap.cotton(x, y, Math.ceil(n / 3), pow, c); }
  /* a voice or a stare on its way: one thin loop that leaves the mouth or the eyes, opens as it goes and closes on the one it is meant for. Never past him, and never a fence in front of him */
  wave(x0, y0, x1, y1, c, s, life) { if (this.world && this.world.cine) return; const m = this.flat('wave', c); m.position.set(x0, y0, .15); m.rotation.y = 1.2 * Math.sign(x1 - x0 || 1); this.bit(m, { life, s0: .25, s1: s, pop: 1, v: V((x1 - x0) / life, (y1 - y0) / life, 0) }); }
  ring(x, y, z, c, s0, s1, life, vx = 0, side = 0, slow = 0) { if (this.world && this.world.cine) return; /* no drawn circles in a film */ const m = this.flat('ring', c); m.position.set(x, y, z); if (side) m.rotation.y = 1.25; this.bit(m, { life, s0, s1, v: V(vx, 0, 0), slow }); }
  chip(k, x, y, c, n = 6, dir = 0) { if (k === 'feather') this.heap.feathers(x, y, n, c); else this.heap.lumps(x, y, .35, [c], n, dir, .8); }
  throwAt(kind, f, o, ticks, from, high, to) { const m = new THREE.Group(); if (kind === 'can') { m.add(solid(new THREE.CylinderGeometry(.09, .09, .24, 10), toon([0xc7432f, 0x4f94c9, 0x7fae3a][R() * 3 | 0]), .02)); } else if (kind === 'bone') { m.add(solid(new THREE.CapsuleGeometry(.035, .34, 2, 6), toon(0xf6ecd6), .018), ball(.07, 0xf6ecd6, 0, .2, 0, .018), ball(.06, 0xf6ecd6, 0, -.2, 0, .018)); } else if (kind === 'cup') { m.add(solid(new THREE.CylinderGeometry(.13, .05, .2, 10), toon(0xe0a92e), .02), solid(new THREE.CylinderGeometry(.02, .08, .16, 8), toon(0xe0a92e), .02)); m.children[1].position.y = -.17; } else if (kind === 'candy') { m.add(ball(.12, [0xe8437a, 0x5fbf6a, 0xf2b632][R() * 3 | 0])); for (const x of [-1, 1]) { const c = solid(new THREE.ConeGeometry(.09, .14, 7), toon(0xfff0d2), .014); c.position.x = x * .17; c.rotation.z = x * 1.57; m.add(c); } } else if (kind === 'plop') { const b = ball(.12, 0xffffff); b.scale.set(.9, 1.4, .9); m.add(b); } else if (kind === 'pip') { m.add(ball(.085, PIP[f.id] || FXC.bleed, 0, 0, 0, .016)); } else if (kind === 'soda') m.add(solid(new THREE.CylinderGeometry(.09, .09, .24, 10), toon(0x3d7fc4), .02)); else m.add(ball(.17, 0xe0522d));
    this.s.add(m); this.shots.push({ m, f, o, a: from || V(f.x + f.dir * .8, 1.45, .2), t: 0, n: ticks, h: high ?? (from ? 1.3 : .35), kind, to }); }

  /* called once per rules tick, before the page clears w.ev */
  tick(w) {
    for (const e of w.ev) this.on(w, e);
  }
  on(w, e) {
    const f = e.i >= 0 ? w.f[e.i] : null, rig = f && this.rigs[e.i], o = f && w.f[1 - e.i], C = this.c;
    if (e.k === 'hit') { const film = w.cine, far = film && rig.root ? rig.root.position : null, x = far ? far.x : f.x + (o.x - f.x) * .28, y = far ? Math.min(far.y + 1.1, film.t > film.m.hits[0] + 1 ? .95 : 1.5) : e.mk === 'U' ? 1.85 : e.mk === 'D' ? .5 : e.mk === 'L' ? 1.2 + R() * .4 : 1.25; const by = this.rigs[o.i], hand = Math.max(.6, Math.min(1.7, by && by.on ? (by.on.y + by.on.dy) * (by.size || 1) : e.mk === 'U' ? 1.6 : 1.05)), broad = !film && e.big && e.mk !== 'C' && o.def.rig === 'squatch'; /* the big one hides whatever is behind him, so his star stands wider and nearer to the one he struck */ f.seqHit = (f.seqHit || 0) + 1; f.aloft = 0; f.blow = blowOf(f, rig, e, film, hand, w, o); /* a move that lands many times builds up: a little comes off him at each, and the burst, the big lumps and the kick of the camera belong to the last. All of it at every one buried him in his own clay */ const mv = o.mv, part = !film && e.big && mv && mv.cost && mv.hits.length > 2 && o.t < mv.su + mv.hits[mv.hits.length - 1] - 1; if (part) e = { ...e, big: 0, part: 1 }; if (!film || rig.grey < .6 /* stone does not bruise */ && (film.t <= film.m.hits[0] + 1 || film.t >= film.m.hits[film.m.hits.length - 1])) /* the star opens behind the hand that lands, at its own height, so fist, face and place are all seen in front of it: small for a tap, wide only for a heavy. The counter keeps its own */ this.star(film || e.mk === 'C' ? x : broad ? f.x + (o.x - f.x) * .22 : /* where he is drawn, at his skin */ (f.vx ?? f.x) + Math.sign(o.x - f.x) * (e.big ? .5 : .34), film ? (e.big && e.mk !== 'U' ? y - .22 : y) : e.mk === 'C' ? y : hand, (e.big || e.crit) && e.mk !== 'C', e.caught ? 0x7ee0d0 : e.crit ? 0xff7a2f : 0xffd23f, film, -f.dir, !film && e.mk === 'C' ? 2.15 : broad ? 1.5 : film ? .7 /* close to the lens a full one covered the blow */ : e.big ? (lookOn() ? .62 : 1.1) : e.mk === 'L' || e.mk === 'U' ? .85 : 1); rig.flash = film ? .35 : 1; strikeBody(this, rig, by, f, o, e, hand, film); this.air.hit((f.vx ?? f.x) + Math.sign(o.x - f.x) * .34, hand, e.big || e.crit, -f.dir, film); /* what is knocked off him leaves on his far side, behind both */ this.heap.lumps(film ? x : f.x - f.dir * .12, film ? y : hand, film ? .3 : -.42, CLAY[f.id] || [0xcfa27a], e.big ? 13 : e.part ? 2 : e.crit ? 8 : film ? 2 : 4, -f.dir, e.big ? 1.45 : e.part ? 1.2 : .85); if (rig.struck) rig.struck(e.mk, e.big || e.crit); this.shook = { i: e.i, a: e.big ? .095 : e.crit ? .07 : .035 }; C.shake = Math.max(C.shake, e.big ? .3 : .1); C.punch = Math.max(C.punch, e.big ? .8 : .25); this.cheer = Math.max(this.cheer, e.big ? 1 : .3); if (e.big) this.puff(f.x, 8, 1.4); if (f.id === 'goose') this.heap.feathers(film ? f.x : f.x - f.dir * .45, 1.3, e.big ? 7 : 2, 0xffffff, film ? .1 : -.55); if (rig.jv !== undefined) rig.jv += e.big ? 22 : 12; }
    /* four answers, four shapes. A star is always a wound. A block is a pale plate seen edge on and a skid of the back foot. A clean block is one wide ring and his blow thrown back (see animOf). A slip is a ring left behind him */
    if (e.k === 'blocked') { this.ring(f.x + f.dir * .72, 1.35, .3, 0xb9d7e8, .75, 1.15, .15, -f.dir * .6, 1, 1); this.chip('cone', f.x + f.dir * .72, 1.35, 0xb9d7e8, 3, -f.dir); this.puff(f.x - f.dir * .45, 3, .7); C.shake = Math.max(C.shake, .05); } if (e.k === 'parry') { this.ring((f.x + o.x) / 2, 1.4, .5, 0xffffff, .4, 3, .35); this.star((f.x + o.x) / 2, 1.4, 1, 0x7ee0d0); C.punch = 1; }
    if (e.k === 'counter') this.cheer = 1.4; if (e.k === 'counter' && e.name !== 'Duck') { const q = ['orbit', 'over', 'face'].filter(k => k !== this.lastShot), k = q[R() * q.length | 0]; this.lastShot = k; this.shoot(k, e.i, .95); this.ring(f.x + f.dir * .4, 1.4, .5, 0x7ee0d0, .2, 1.1, .3); this.star(f.x + f.dir * .6, 1.4, 0, 0x7ee0d0); }
    if (e.k === 'counterhit') { C.shake = .35; this.puff(o.x, 8, 1.4); } if (e.k === 'clean') { const x = f.x + f.dir * .85; this.ring(x, 1.45, -.8, 0xfff3da, 1, 2.5, .26, 0, 0, 1); this.ring(x - f.dir * .1, 1.4, .3, 0x7ee0d0, .5, 1, .16, 0, 1, 1); this.chip('cone', x, 1.4, 0xfff3da, 7, f.dir); this.puff(o.x, 6, 1.1); C.punch = Math.max(C.punch, .6); this.cheer = Math.max(this.cheer, .8); }
    if (e.k === 'launch') { this.puff(f.x, 7, 1.3); if (!w.snap) this.shoot('low', e.i, .8); } if (e.k === 'splat') { f.aloft = 2; this.puff(f.x, 14, 1.8, null, 1.2); this.star(f.x + f.dir * .3, 2.1, 0, 0xffffff); C.shake = .55; this.cheer = 2; this.shoot('wall', e.i, .75); } if (e.k === 'thud' || e.k === 'slam') { f.aloft = 1; this.puff(f.x, e.k === 'slam' ? 16 : 8, 1.5); C.shake = Math.max(C.shake, .3); } if (e.k === 'swap' && !this.pass && !this.past) { this.puff(f.x, 9, 1.2); this.mine = 1.5; } if (e.k === 'splat' || e.k === 'thud' || e.k === 'slam') { rig.press = 1; rig.wall = e.k === 'splat'; }
    if (e.k === 'evade') { this.ring(f.x + f.dir * .35, 1.05, -.75, 0x7ee0d0, .9, 1.9, .32); this.puff(f.x + f.dir * .5, 6, 1.1); } if (e.k === 'clash') { this.star((w.f[0].x + w.f[1].x) / 2, 1.4, 1, 0xffffff); C.shake = .25; } if (e.k === 'break') { /* the guard bursts on his hands, not over his face */ const x = f.x + (o.x - f.x) * .3; this.star(x, 1.3, 1, 0xff7a2f, 1, 0, .5); this.chip('cone', x, 1.3, 0xb9d7e8, 12); C.shake = .3; }
    if (e.k === 'dash' || e.k === 'back') this.puff(f.x, 5, .9); if (e.k === 'split') { this.puff(f.x, 14, 1.7); this.cheer = 1; } if (e.k === 'revive') { this.ring(f.x, .3, 0, 0xb06cff, .5, 5, .8); C.shake = .35; this.cheer = 1; } if (e.k === 'ko') { this.cheer = 3; C.punch = 1.2; C.shake = .5; }
    if (e.k === 'lob' && this.rigs[e.i].loose.length) { const g = this.rigs[e.i].loose[w.t % (3 - f.mem.n)] || this.rigs[e.i].loose[0]; g.throwT = 0; this.throwAt(R() < .5 ? 'can' : 'bone', f, o, 30, V(g.position.x, .9, -.6)); } if (e.k === 'lobhit') { this.star(f.x, 1.5, 0); rig.flash = .6; }
    if (e.k === 'petrify') { rig.stoned = f.rocked = 1; this.cheer = 1.2; } if (e.k === 'learned' && rig.burst !== undefined) rig.burst = 1; if (e.k === 'miss') { this.puff(f.x, 5, 1); if (rig.blur) { rig.blur.part = 0; rig.blur.by = this.rigs[1 - e.i]; } } if (e.k === 'blur' && !rig.blur) this.ring(f.x, 1.1, .3, 0xffffff, .5, 1.8, .4);
    if (e.k === 'shatter') { this.chip('cone', f.x + f.dir * .75, 1.2, 0xdff4fa, e.by ? 22 : 9); C.shake = Math.max(C.shake, .22); } if (e.k === 'wall') this.ring(f.x + f.dir * .7, 1.1, .2, 0xffffff, .3, 1.3, .3, 0, 1); if (e.k === 'guilt') { this.ring(f.x, 1.4, .3, 0xe8437a, .4, 3, .5); this.chip('puff', o.x, 1.8, 0x9a7bd0, 9); } if (e.k === 'nip') this.star(f.x, o.id === 'monkey' && f.st !== 'down' ? 1.4 : .45, 0); if (e.k === 'snack') this.chip('puff', f.x, 1.2, { soda: 0x7ee0d0, crisps: 0x5fbf6a, candy: 0xe8437a }[e.what], 8); if (e.k === 'wobble') { rig.v.lean = -9; this.ring(f.x, .4, .3, 0xf7a8c6, .3, 1.6, .3); } if (e.k === 'behead' || e.k === 'rehead') this.puff(f.x, 7, 1.2, 0xcdb4f0, 1.6);
    if (e.k === 'fed') this.chip('puff', w.f[1 - e.i].x, 1.45, 0xe8772e, 5); if (e.k === 'spilt') { this.chip('puff', f.x + f.dir * .4, .6, 0xe8772e, 11); this.puff(f.x + f.dir * .3, 5, .9); }
    if (e.k === 'soak') this.chip('puff', f.x, 1.3, FXC[e.fx], 7); if (e.k === 'fx' && FXC[e.fx]) this.chip('puff', f.x, 1.5, e.fx === 'bleed' && o.def.rig === 'count' ? PIP[f.id] || 0xf4e6cc : FXC[e.fx], 3); if (e.k === 'sip') for (let i = 0; i < Math.min(3, e.n); i++) this.throwAt('pip', o, f, 20 + i * 6, V(o.x + (R() - .5) * .3, 1.2 + R() * .5, .35)); if (e.k === 'younger') { this.cheer = 1; } if (e.k === 'letgo') this.chip('puff', f.x, 1.4, FXC.bleed, 9);
    if (e.k === 'lured') { rig.lure = w.t; this.heap.sawdust(f.x, 8, .7); } if (e.k === 'shove') rig.shoved = f.seq;
    if (e.k === 'spill') { rig.brew = 0; if (e.why !== 'spent') { this.heap.lumps(f.x, 1.25, .3, WARM, 20, -f.dir * .5, 1.3); this.puff(f.x, 6, 1.1); C.shake = Math.max(C.shake, .22); this.cheer = Math.max(this.cheer, 1); } }
    if (e.k === 'steal') { this.cheer = .7; if (e.gear && GEAR[e.gear].slot !== 'pocket') { const m = gearMesh(e.gear); this.s.add(m); (this.loose = this.loose || []).push({ m, id: e.gear, slot: GEAR[e.gear].slot, i: e.i, t: 0 }); } }
  }
  /* four things the rules say and only a body can show. A special about to come: one held breath, tall and still. The shove: both hands. A special that hit nothing: hands on knees */
  sign(w, r, f) { const q = duckPose(this, w, f) || finishPose(this, w, f); if (q) return q; const a = animOf(w, f), b = this.signs(w, r, f, a); return POSES[f.def.rig][b.key] ? b : a; }
  signs(w, r, f, a) {
    if (r.lure !== undefined && (f.st !== 'idle' || w.t - r.lure > 26 || w.t < r.lure || w.cine || w.snap)) r.lure = undefined; if (r.lure !== undefined) return { key: 'lurew', k: 1100, z: .6 };
    if (f.st !== 'atk' || !f.mv || w.cine) return a; if (f.mk === 'H' && r.shoved === f.seq) return /^charge/.test(a.key) ? { key: 'shovew', k: 1500, z: .8 } : a.key === 'Hs' ? { key: 'shoves', k: 1700, z: .5 } : a;
    return f.wasted && f.mv.cost ? { key: 'puffed', k: 210, z: .5 } : a;
  }
  /* and the fourth, a brew: warm beads climb off the floor into the chest, the body swells and glows with each one. The longer it is left the more there are */
  brews(w, r, f, i, dt) {
    const e = w.cine ? null : f.fx.find(q => q.k === 'brew'), n = Math.floor(this.clock * 12), up = e ? 1 : 0; if (e && !(r.brew > 0)) r.pot = e.t; r.brew = up ? Math.min(1, (r.brew || 0) + dt * 4) : 0; if (!e && !this.beads) return; const m = this.beads ||= beads(this.s), full = e ? 1 - e.t / (r.pot || e.t) : 0;
    /* two strings of beads wind up round him from the floor, fat at the bottom, and run out at the chest */
    for (let j = 0; j < 20; j++) { const u = ((j >> 1) + (n / 12 * 5.5) % 1) / 10, a = (j & 1) * Math.PI + u * 5.2 + n / 12 * 2.6, q = 1.02 * (1 - u) ** .55 + .2, s = e && r.root.visible ? Math.min(1, u * 5) * (1.25 - u * .85) * (.75 + full * .45) * r.brew : 0; M4.compose(P3.set(f.vx + Math.cos(a) * q, (f.vy2 || 0) + .08 + u * 1.55, Math.sin(a) * q * .85 + .1), Q4.setFromEuler(E3.set(j, j * 2, n * .2)), S3.setScalar(s)); m.setMatrixAt(i * 20 + j, M4); } m.instanceMatrix.needsUpdate = true; m.visible = (i ? m.visible : false) || !!e;
    if (!e) return; const beat = .5 + .5 * Math.sin(n * 1.05); r.fat = (r.fat || 1) * (1 + r.brew * (.04 + .05 * beat + full * .06)); r.heat = r.brew * (.08 + .17 * beat + full * .1);
  }
  /* run whatever special is playing, and put every borrowed body back when it stops */
  stage(w) {
    this.silent = false; this.want = null; this.rigs.forEach(r => { Object.assign(r, { lift: 0, fly: 0, big: 1, spin: 0, flat: 0, swarm: null, wild: 0, hold: 0, tip: 0, tip2: 0, jolt: 0, squeeze: 1, fat: 1, away: 0, spin2: 0, shrink: 1, mirror: 0, bare: 0 }); const away = this.empty && !this.real(r); if (r.root.visible === away) r.show(!away); const q = r.f.mem.rattle; if (q) r.tip = Math.sin(this.clock * 24) * .24 * q;
      const f = r.f, n = f.fx.reduce((q, e) => q + (e.k === 'stone' ? 1 : 0), 0); if (r.stoned && f.st !== 'stun') r.stoned = f.rocked = 0; /* he throws his hands up, is caught like that and does not stir; near the end it splits */ r.grey = r.stoned ? 1 : n * .15; r.hold = r.stoned && f.t > 5; r.crack = r.stoned ? Math.max(0, Math.min(1, (f.t - f.dur + 30) / 28)) : 0; r.foggy = f.blur > 0 && !r.blur; });
    w.f.forEach((f, i) => { const cs = w.snap && w.snap.i === i && SHOWS[f.id] && SHOWS[f.id].c, on = cs || (w.cine ? w.cine.i === i : f.st === 'atk' && f.mv && f.mv.cost), key = on ? (cs ? 'c' : f.seq + f.mk) : null; let S = this.sets[i]; if (S && S.key !== key) { this.free(S.g); S = this.sets[i] = null; } if (!on) return; const show = cs || (SHOWS[f.id] && SHOWS[f.id][f.mk]); if (!show) return;
      if (!S) { S = this.sets[i] = { key, g: new THREE.Group(), d: {}, did: new Set() }; this.s.add(S.g); if (i === 0 && !cs && f.mk === 's2') this.shoot('face', 0, Math.max(.1, (f.def.moves.s2.su - 11) / 60), 1); }
      const m = cs ? { su: f.def.counter.at, hits: [0], len: f.def.counter.len } : w.cine ? w.cine.m : f.mv, beat = cs ? w.snap : w.cine || f, go = this.glide, t = Math.max(0, beat.t - 1 + go), tk = Math.floor(t + .001), o = w.f[1 - i], far = m.reach ? m.reach + (f.def.wide + o.def.wide) / 2 : 99, short = !w.cine && !cs && !w.link && Math.abs(o.vx - f.vx) > far + .15; S.at = (n, fn) => { const k = typeof n === 'number' ? 't' + n : n; if ((typeof n === 'number' && t < n) || S.did.has(k)) return; S.did.add(k); fn(); };
      const film = w.cine && look.clay && THIRDS[f.id], C = { f, o, me: this.rigs[i], foe: this.rigs[1 - i], t, tk, R: short ? f.vx + f.dir * far : o.vx, short, m, hits: m.hits, H: (w.cine ? 0 : m.su) + m.hits[0], d: f.dir, X: o.vx, Y: f.vx }; if (!film || !film(this, S, C)) show(this, S, C); });
    if (this.silent !== this.was) { this.was = this.silent; this.r.domElement.style.filter = this.silent ? 'grayscale(1) contrast(1.15)' : ''; }
  }
  /* stolen gear really crosses the ring, turning over once on the way */
  fly(dt, w) { if (!this.loose) return; this.loose = this.loose.filter(q => { const at = n => { const r = this.rigs[n], v = new THREE.Vector3(); (q.slot === 'head' ? r.head : r.hand).getWorldPosition(v); if (q.slot === 'head') v.y += .3; return v; }, R = this.rigs[q.i]; if (!R || w.f[q.i] !== R.f) { this.free(q.m); return false; } q.t = Math.min(1, q.t + dt / .42); const a = at(1 - q.i), b = at(q.i), t = q.t; q.m.position.lerpVectors(a, b, t); q.m.position.y += Math.sin(t * Math.PI) * 1.1; q.m.rotation.z = R.f.dir * t * Math.PI * 2; q.m.scale.setScalar(1 + Math.sin(t * Math.PI) * .7); const worn = R.lootM[q.id]; if (worn) worn.visible = t >= 1; if (t < 1) return true; this.free(q.m); return false; }); }
  frame(dt, w, alpha, menu) {
    this.clock += dt; const C = this.c, cn = w.cine; w.f.forEach(f => { f.vx = lerp(f.px, f.x, alpha); f.vy2 = lerp(f.py || 0, f.y || 0, alpha); }); { /* nose to nose they are drawn a little further apart than the rules hold them, so neither face covers the other */ const [p, q] = w.f, d = q.vx - p.vx, no = cn || w.snap || p.st === 'air' || q.st === 'air', blow = p.st === 'atk' || q.st === 'atk' || p.st === 'hit' || q.st === 'hit', near = no ? 0 : blow ? Math.min(.27, Math.max(0, 1.86 - Math.abs(d)) * .5) : Math.min(.2, Math.max(0, 1.42 - Math.abs(d)) * .42), A = this.apart || (this.apart = [0, 0]); /* while a blow is thrown and taken there is more room still, and the one who is hurt gives most of it */ [p, q].forEach((f, i) => { A[i] = lerp(A[i], near * (f.st === 'hit' ? 1.2 : 1), Math.min(1, dt * 12)); f.vx += A[i] * (d < 0 ? 1 : -1) * (i ? -1 : 1); }); } boil.value = Math.floor(this.clock * 6) % 97;
    this.glide = w.stop > 0 && !cn ? 1 : alpha;   /* how far between two ticks this picture is: a show and the film's camera move on every picture, never only on every tick */
    this.stage(w); duck(this, w, alpha, dt); finish(this, w, alpha, dt);
    const moving = !(w.stop > 0 && !cn); this.stopT = moving ? 0 : this.stopT + dt; const rdt = moving ? dt : dt * .06, bdt = moving ? rdt : this.stopT < STOP.carry ? dt : dt * STOP.creep;   // bdt: a landed blow stops the feet at once, while both bodies are carried on into it and only then creep
    this.rigs.forEach((r, i) => { const f = w.f[i], a = this.sign(w, r, f); let ov = null; const T = this.clock; this.brews(w, r, f, i, dt); if (f.st === 'dash') { /* the foot in the air goes forward, the foot on the floor goes back about as fast as he runs. He stands with one foot ahead, so the one behind goes first */ const s = (f.t + (moving ? alpha : 0)) * .46 + 2.8, on = Math.min(.05, BASE_POSE[f.def.rig].ffy); ov = { ffx: .08 - Math.cos(s) * .42, ffy: on + Math.max(0, Math.sin(s)) * .3, fbx: .08 + Math.cos(s) * .42, fby: on + Math.max(0, -Math.sin(s)) * .3, y: Math.abs(Math.sin(s)) * .09 }; if (moving && 'ffx' in r.p) for (const k of ['ffx', 'ffy', 'fbx', 'fby']) r.p[k] += (ov[k] - r.p[k]) * .5; } else if (a.key === 'idle' && f.st !== 'atk' && !cn) { const b = Math.sin(T * 4.6 + i * 2); const q0 = Object.assign({}, BASE_POSE[f.def.rig], POSES[f.def.rig].idle); ov = 'poke' in r.p ? { sq: 1 + b * .028 } : 'ny' in r.p ? { ny: q0.ny + b * .035, hy: q0.hy + b * .018, nx: q0.nx + Math.sin(T * 2.1 + i) * .05 } : { hy: q0.hy + b * .022, y: 0 }; } else if (f.st === 'win' && !a.own) ov = { y: Math.abs(Math.sin(T * 7)) * .28 + ('poke' in r.p ? .1 : 0) }; else if (f.st === 'stun' && !f.rocked) ov = { head: .35 + Math.sin(T * 6) * .4 }; else if (f.st === 'charge') ov = { hx: ('ny' in r.p ? -.2 : -.12) + Math.sin(T * 60) * .02 * f.charge }; if (a.key === 'lurew') ov = { hx: ('ny' in r.p ? -.14 : -.04) + (Math.floor(T * 12) % 2 ? .04 : -.04) }; else if (a.key === 'puffed') { const s = Math.sin(T * 11), q = POSES[f.def.rig].puffed; ov = 'ny' in r.p ? { ny: q.ny + s * .1, nx: q.nx + s * .04, puff: q.puff + s * .13, beak: s > 0 ? 1 : .35 } : { hy: q.hy + s * .035, lean: q.lean - s * .07, head: q.head + s * .1, jaw: .55 + s * .25 }; const n = Math.floor(T * 1.75); if (n !== r.pant) { r.pant = n; r.head.getWorldPosition(P3); this.heap.cotton(P3.x + f.dir * .35, P3.y - .1, 1, .8); this.heap.lumps(P3.x - f.dir * .1, P3.y + .25, .3, SWEAT, 3, -f.dir * .15, .5); } } if (r.flat) ov = { sq: .3, rot: 0, y: 0 };
      if (f.st === 'air') ov = { rot: Math.min(5.2, ('poke' in r.p ? .5 : .7) + (f.t + (moving ? alpha : 0)) * .075) };
      if ((f.st === 'down' || f.st === 'ko') && moving && !cn) { const n = f.t < 7 ? 0 : f.t < 14 ? 1 : 2; if (n > (r.felt || 0) && !f.aloft) this.puff(f.x - f.dir * (n > 1 ? 1.25 : .6), n > 1 ? 6 : 5, n > 1 ? 1.15 : .9); r.felt = n; } else r.felt = 0;   /* the floor answers each part of him: first the seat, then the shoulders */
      if (a.ov) ov = a.ov; if (ov) for (const k in ov) if (!(k in r.p)) delete ov[k];
      r.pace = a.pace; ov = follow(r, this.rigs[1 - i], a.key, ov, bdt, cn || w.snap || r.mirror || this.pass || f.mv && f.mv.thrown ? null /* a special that is thrown leaves the body where it stands: only what is thrown goes to him */ : f.mv ? Math.max(0, Math.min(1, 1 - (gap(w) - f.mv.reach - .05) / .3)) : 0);   // a blow ends on the body it is thrown at
      // the clay moves on every drawn frame, in a fight and in a film alike, and no change of pose is ever handed over in one picture. (The films were once shot on held poses. Slowed down, that was ten pictures a second, and it looked like missing frames)
      r.free = !!(cn || w.snap); const film = r.free, fresh = r.key !== a.key || r.hitN !== f.seqHit; r.wait = (r.wait || 0) + bdt; r.foeX = w.f[1 - i].vx; r.slack = film ? .8 : Math.max(0, (r.slack || 0) - bdt * 4); /* after a film the keep off rule comes back over a fifth of a second, so no face jumps */ r.gap = film || r.mirror ? 0 : (r.foeX - f.vx) * f.dir + r.slack; if (f.def.rig === 'flock' && (f.st === 'dash' || f.st === 'back' || (w.snap && w.snap.i === i && w.snap.t < f.def.counter.at) || f.st === 'splat')) r.burst = Math.max(r.burst, f.st === 'splat' ? .9 : w.snap ? .8 : .28); if (r.hold) r.key = a.key; if (r.hold && r.wait < 9) r.slide(); else { r.update(fresh && (film || moving) ? Math.max(r.wait, .022) : r.wait, a.key, a.k, a.z, ov); r.wait = 0; r.key = a.key; r.hitN = f.seqHit; } r.glow(dt); if (r.shed) { const q = r.shed; r.shed = null; this.heap.shards(r.root.position.x, r.root.position.y + Math.max(q.low, 1.9 * (1 - q.k)) + .1, .2, q.n, -f.dir * .5); } if (r.brew > 0 && r.flash < .2) for (const m of r.mats) if (m.emissive) { m.emissive.setHex(0xffa02c); m.emissiveIntensity = r.heat; }
      react(this, r, f, dt, rdt, cn || w.snap || w.slip || this.pass);
      if (r.lift || r.tip || r.tip2 || r.jolt || r.squeeze !== 1 || r.fat !== 1 || r.away || r.fly || r.shrink !== 1 || r.mirror || r.bent) { r.bent = 1; const D = r.mirror || f.dir; r.root.scale.set(D * r.squeeze * r.fat * r.shrink, r.shrink, r.squeeze * r.fat * r.shrink); r.root.rotation.z = -f.dir * (r.tip2 || 0) + f.dir * ((r.tip || 0) + (r.jolt || 0) - (r.spin2 || 0)); r.root.position.x = f.vx + r.away; r.root.position.y = (f.vy2 || 0) + r.fly; if (!r.lift && !r.fly && !r.tip && !r.tip2 && !r.jolt && r.squeeze === 1 && r.fat === 1 && !r.away && r.shrink === 1 && !r.mirror) { r.bent = 0; r.root.rotation.z = 0; } }
      /* clay gives. A body that lands hard is flat for a moment, comes back past itself and settles; a struck one is shaken by the hand while the blow is held */
      if (r.press > 0) { r.press = Math.max(0, r.press - rdt * 2.6); const n = (1 - r.press) * 5, j = Math.floor(n), S = [1, .92, .1, -.2, .07, 0, 0], e = n - j, k = S[j] + (S[j + 1] - S[j]) * e * e * (3 - 2 * e), thin = 1 - .42 * k, wide = 1 + .24 * k; r.root.scale.set(f.dir * (r.wall ? thin : wide), r.wall ? wide : thin, wide); }
      if (!moving && this.shook && this.shook.i === i && f.st !== 'atk') { const j = (Math.floor(this.clock * 24) % 2 ? 1 : -1) * this.shook.a; if (r.step) { r.root.rotation.z += j * .75; r.bent = 1; } else r.root.position.x += j; }   // a clay body is shaken over its own feet
      r.gear.forEach(q => { if (q.m) { q.m.visible = !q.g.gone; if (r.hat && q.g.g.slot === 'head') r.hat.visible = !!q.g.gone; } }); f.loot.forEach(l => { if (!r.lootM[l.id] && GEAR[l.id].slot !== 'pocket') r.lootM[l.id] = wear(r, l.id, GEAR[l.id].slot); }); for (const k in r.lootM) r.lootM[k].visible = f.loot.some(l => l.id === k);
      if (f.st === 'dash' && moving && f.t % 6 === 0 && r.seen !== f.t) { r.seen = f.t; this.puff(f.vx - f.dir * .3, 1, .5); } this.heap.dizzy(i, stunned(f) && !f.rocked && r.root.visible ? r.head : null, this.clock, r.crown || .4); });
    for (let i = this.shots.length - 1; i >= 0; i--) { const q = this.shots[i]; q.t += dt * 60 * (moving ? 1 : 0); const k = Math.min(1, q.t / q.n), b = q.to ?? q.o.vx + (q.kind === 'pip' ? q.o.dir * .3 : 0); q.m.position.set(lerp(q.a.x, b, k), lerp(q.a.y, q.kind === 'pip' ? 1.72 : 1.35, k) + Math.sin(k * 3.14) * q.h, lerp(q.a.z, .2, k)); q.m.rotation.z += dt * 16; q.m.rotation.x += dt * 9; if (k >= 1) { this.free(q.m); this.shots.splice(i, 1); if (q.kind === 'pip') { const g = this.rigs[q.o.i]; g.gulp = Math.min(1, (g.gulp || 0) + .6); } else this.chip('puff', b, 1.35, q.kind === 'blob' ? 0xe0522d : q.kind === 'plop' ? 0xffffff : q.kind === 'candy' ? 0xe8437a : q.kind === 'cup' ? 0x8a1f4a : 0xb9c2c9, 4); } }
    for (let i = this.bits.length - 1; i >= 0; i--) { const b = this.bits[i], d = b.slow ? dt : rdt; b.age += d; const k = b.age / b.life; if (k >= 1) { this.s.remove(b.m); this.bits.splice(i, 1); continue; } if (b.drag) b.v.multiplyScalar(1 - b.drag * d); b.v.y -= b.g * d; b.m.position.addScaledVector(b.v, d); if (b.m.position.y < .04 && b.g) { b.m.position.y = .04; b.v.y *= -.3; b.v.x *= .7; } if (b.spin) { b.m.rotation.x += b.spin * d; b.m.rotation.z += b.spin * .7 * d; } const e = b.pop ? 1 - (1 - k) ** 4 : k; b.m.scale.setScalar(Math.max(.001, lerp(b.s0, b.s1, e) * (b.pop && k > .6 ? (1 - k) / .4 : 1))); }
    this.heap.update(dt, rdt, w.f.map(f => ({ x: f.vx, y: f.vy2 || 0 })));
    this.cheer = Math.max(0, this.cheer - dt * .8); crowd(this, dt); pool(this, w, dt); feet(this, rdt); this.air.frame(dt, w, lamp.x.value, menu); this.arena.frame(dt, lamp.x.value, this.cheer, this.film.k);
    this.fly(dt, w); this.camera(dt, w, menu); this.film.frame(dt, w); this.still += dt; const calm = menu ? this.near && this.still > 1.2 && !(this.turn = ((this.turn || 0) + 1) % 5) : w.intro > 0 || w.t < 14 || w.over && w.t - w.over.t > 170, had = this.did ? this.did.size : 0, away = calm && this.warm(w); this.warmed = calm && this.did.size !== had; /* smooth.js does not judge a phone by such a picture */ this.r.render(this.s, this.cam); if (away) away();
  }
  /* how high the winner reaches: a few points of the skin as it stands now, looked at ten times a second. It only grows, so the picture never pumps */
  peak(i) { if (this.high && (this.look10 = (this.look10 || 0) + 1) % 6) return this.high; const r = this.rigs[i], p = P3; let h = 1.6; r.root.updateMatrixWorld(true); for (const g of [r.root, ...r.ropes.map(q => q.t.m)]) g.traverse(o => { if (!o.isMesh || !o.visible || o.material.side === THREE.BackSide) return; const n = o.geometry.attributes.position.count; for (let j = 0; j < n; j += Math.max(1, n / 400 | 0)) { o.getVertexPosition(j, p); p.applyMatrix4(o.matrixWorld); if (p.y > h && p.y < 4) h = p.y; } }); if (r.stature) h = Math.max(h, r.stature()); /* a clay body moves on the graphics chip, so it has to say itself how tall it stands */ return this.high = Math.max(this.high || 0, h); }
  /* how far along d from x he who lies there reaches, by his bones and the clay round them. It only grows, so the picture never pumps */
  reach(i, d, x) { const r = this.rigs[i], A = r.skin && r.skin.now, p = P3; let far = (this.world.f[i].vx - x) * d + .75; if (A) { const M = r.skin.mesh.matrixWorld; for (let o = 9; o < A.length; o += 12) far = Math.max(far, (p.set(A[o], A[o + 1], A[o + 2]).applyMatrix4(M).x - x) * d + .5); } else far += 1.3; return this.lain = Math.max(this.lain || 0, far); }
  /* a shot of a film steps back until nobody in it loses the top of his head or half of himself at a side. Settled on the cut itself, and after it only ever a little further back, slowly, so the picture never pumps */
  whole(G, w, tan, asp, cut, dt) {
    const F = this.fit || (this.fit = { s: 1, to: 1, n: 0, top: [0, 0] }); const dx = G.x - G.tx, dy = G.y - G.ty, dz = G.z - G.tz, far = Math.hypot(dx, dy, dz), flat = Math.hypot(dx, dz) || 1, rx = dz / flat, rz = -dx / flat /* to the right of the lens */, fx = -dx / far, fy = -dy / far, fz = -dz / far, ux = -fy * -dx / flat, uy = flat / far, uz = -fy * -dz / flat, least = asp < 1 ? Math.min(1, Math.max(.6, 13.5 / far)) : 1, most = asp < 1 ? 1.1 : 1.4;
    /* on a tall screen the other way too: the shots are cut for a wide one and left two small bodies over a dark floor, so there it comes in until the two fill the width */ if (cut) { F.n = 0; F.to = least; }
    if (F.n++ % 4 === 0) this.rigs.forEach((r, i) => { if (!r.head || !r.root.visible) return; const h = r.head.getWorldPosition(P3), x = h.x - G.tx, y = (r.stature ? Math.min(r.stature(), h.y + .9) : h.y + .5) - G.ty, z = h.z - G.tz, a = x * rx + z * rz, b = x * ux + y * uy + z * uz, c = x * fx + y * fy + z * fz, W = tan * asp * (far + c), side = Math.abs(a) / W;
      if (far + c < .5 || side > 1.05) return; F.to = Math.max(F.to, Math.min(most, (b / (.93 * tan) - c) / far)); if (side < .97) F.to = Math.max(F.to, Math.min(most, ((Math.abs(a) + (asp < 1 ? .72 : .5)) / (.98 * tan * asp) - c) / far)); });
    F.s = cut ? F.to : lerp(F.s, F.to, 1 - Math.exp(-5 * dt)); G.x = G.tx + dx * F.s; G.z = G.tz + dz * F.s;
  }
  camera(dt, w, menu) {
    const C = this.c, [a, b] = w.f, long = f => f.st === 'down' || f.st === 'air' || f.st === 'splat' ? -f.dir * .8 : f.st === 'ko' || f.st === 'down' ? -f.dir * 1.35 /* his head lies that far off, and it stays in the picture */ : 0, ax = a.vx + long(a), bx = b.vx + long(b), mid = (ax + bx) / 2 + (menu ? 0 : this.lead || 0), asp = this.w / this.h, tan = Math.tan(this.cam.fov * Math.PI / 360), port = asp < 1; let span = Math.max(port ? 3.7 : 4.8, Math.abs(ax - bx) + (port ? 2.8 : 3.4) + (menu || !this.ending ? 0 : this.ending.s.k === 'B' ? .8 : this.ending.wide || 0)), G, k = menu || !this.ending ? 7 : 12; if (menu) span = Math.max(3.8, menu.span); const near = menu ? 0 : LOOK.closer * lookOn(); if (!menu && !port) span = Math.max(4.8 - near, span - near * .7); const z = Math.max(span / 2 / (tan * asp), port ? 0 : 4.7 / 2 / tan * (.77 - .09 * near));
    if (w.cine) { const o = w.f[1 - w.cine.i]; const q = lerp(w.f[w.cine.i].vx, o.x, port ? .62 : .75), zz = port ? z * 1.16 : z * .98; G = { x: q * .85, y: 1.2, z: zz, tx: q, ty: port ? 2.1 : 1.6, tz: 0 }; k = 12; }
    else { const p = this.calm ? 0 : C.punch * (.06 + .05 * near) + (w.link ? .07 : 0), up = menu ? 0 : Math.max(...this.rigs.map(r => (r.tall || 0) * (r.y || 0))), u = menu ? 0 : this.under || 0;   /* under: practice keeps a row of buttons on the floor, so everyone stands that much higher, and a step farther off, or the snakes stand in the power bar */ G = { x: mid * .86, y: 1.75 + z * .02 + up * .4 - u * .18, z: z * (1 - p + up * .16 + u * .16), tx: mid, ty: menu ? menu.ty : (port ? 1.85 : 1.38 + .07 * near) + up * .42 - u * .18, tz: 0 };   // he stands up straighter as he feeds, so the shot rises with him
      if (!menu) { const m = Math.max(0, ...this.rigs.map(r => r.room || 0)); G.z *= 1 + m; G.ty += m * .5; G.y += m * .5; }   /* head room for the two tall ones, the same all fight long so the picture never pumps */
      if (menu) { const m = Math.max(0, ...this.rigs.map(r => r.lower || 0)); G.ty += m; G.y += m; G.z *= 1 + m * .65; }   /* a very tall one on the menu: lower and a step back, or the title sits on his face */
      if (menu && menu.dx) { G.x += menu.dx; G.tx += menu.dx; } if (w.over && w.t - w.over.t > 4 && !menu) { const f = w.f[w.over.win]; /* whole, from the ground to the top of whatever he holds up, and under the words */ const H = this.peak(w.over.win), low = u ? .7 : .86, c = H * low / (low + .5), on = w.t - w.over.t > 40; if (on) { G.x = f.vx + f.dir * .8; G.tx = f.vx; } G.z = Math.max(z * (on ? .72 : 1), H / (low + .5) / tan); if (on || port) { /* and the one on the floor whole too, head and all: the shot slides along to him, and steps back only when the two are wider than it */ const d = f.dir, near = 1.15, far = this.reach(1 - w.over.win, d, f.vx), hw = G.z * tan * asp, was = (G.tx - f.vx) * d; if (far - was > hw) { const e = Math.min(far - hw, (far - near) / 2) - was; G.tx += d * e; G.x += d * e; G.z = Math.max(G.z, (far + near) / 2 / (tan * asp)); } } G.y = c + G.z * .06; G.ty = c; k = on ? 4 : 7; } else if (!w.over) this.high = this.lain = 0; }
    let W = null; if (this.want) { const q = this.want, zz = Math.max(q.span / 2 / (tan * asp), 4.2 / 2 / tan * .74); const u = this.under || 0; G = W = { x: q.x * .9, y: q.y - u * .22, z: zz * (1 + u * .24), tx: q.x, ty: q.ty - u * .22, tz: 0 }; k = q.k || 7; }   // a show may ask for its own framing
    const film = menu ? null : this.film.shot(w, W, G); if (film) { const far = Math.max(1, 1.85 / asp); G = { x: film.x, y: film.y, z: film.tz + (film.z - film.tz) * far, tx: film.tx, ty: film.ty, tz: film.tz, roll: this.calm ? 0 : film.roll || 0 }; k = 30; if (film.cut) this.jump = 1; this.whole(G, w, tan, asp, film.cut, dt); } else if (w.cine && this.film.back()) this.jump = 1;
    const sh = this.shotNow; if (sh) { sh.t += dt; if (sh.t > sh.len || menu || w.cine) this.shotNow = null; else {
      const f = w.f[sh.i], o = w.f[1 - sh.i], u = sh.t / sh.len, e = u * u * (3 - 2 * u), P = port ? 1.45 : 1, up = this.rigs[sh.i].tall || 0;
      if (sh.k === 'orbit') { const h = sh.s * (-.95 + e * 1.5); G = { x: mid + Math.sin(h) * 4.4 * P, y: 1.15 + e * .7, z: Math.cos(h) * 4.4 * P, tx: mid, ty: 1.25, tz: 0 }; }
      if (sh.k === 'over') G = { x: f.vx - f.dir * (2.5 - e * .5) * P, y: 2.15, z: 3.3 * P, tx: o.vx - f.dir * .35, ty: 1.2, tz: 0 };
      if (sh.k === 'face') { /* a push in on him: the top of whatever he wears or holds up stays under the power bars, his hands stay in it, and the other one is never cut out of it, so nothing has to jump when it ends */
        const r = this.rigs[sh.i], hd = r.head.getWorldPosition(P3); if ((sh.n = (sh.n || 0) + 1) % 5 === 1) sh.top = Math.min(3.5, Math.max(sh.top || 0, r.stature ? r.stature() : hd.y + .5)); sh.up = sh.up ? lerp(sh.up, sh.top, 1 - Math.exp(-10 * dt)) : sh.top;
        const q = Math.min(Math.abs(o.vx - f.vx), 2.6), tall = Math.max(2.95 - e * .45, (q + 2.3) / asp, sh.up * .84), ty = sh.up + tall * (.16 - .5), tx = f.vx + f.dir * q * .44; G = { x: tx + f.dir * .5 * e, y: ty + .12, z: tall / 2 / tan, tx, ty, tz: 0 }; }
      if (sh.k === 'low') G = { x: mid + sh.s * .8, y: .5, z: z * (port ? 1.02 : .85), tx: mid, ty: 1.35 + (f.vy2 || 0) * .45 + (port ? .5 : 0), tz: 0 };
      if (sh.k === 'wall') { G = { x: f.vx + f.dir * (2 + e) * P, y: 1.3, z: (4.6 + e * .6) * P, tx: f.vx + f.dir * .1, ty: 1.35, tz: 0 }; if (port) { /* on a tall screen he who struck was cut in half at the edge: look between the two and stand back until both are whole */ const m = (a.vx + b.vx) / 2 - f.dir * .22; G.tx = m; G.x = m + f.dir * .8; G.y = 1.75; G.z = Math.max(5.8 + e * .6, (Math.abs(a.vx - b.vx) / 2 + 1.02) / (tan * asp)); G.ty = 1.5; } }
      k = 14; if (sh.cut && sh.k !== 'low') Object.assign(C, G); sh.cut = 0; } }
    const q = this.jump ? 1 : 1 - Math.exp(-k * dt); this.jump = 0; G.roll = G.roll || 0; for (const i in G) C[i] = lerp(C[i], G[i], q); if (!film && !W && !menu && !this.shotNow && !w.over) C.z = Math.max(C.z, (Math.max(Math.abs(a.vx - C.tx), Math.abs(b.vx - C.tx)) + 1.05) / (tan * asp));   /* nobody is ever thrown out of the picture */ if (!menu) { /* a tall screen is narrow, and a big throw outruns a wide one: whoever is knocked flat reaches a body's length past his own feet, so the shot slides along to keep his head and draws back only when it must */ const L = this.laid || (this.laid = [0, 0, 0, 0]); let lo = 1e9, hi = -1e9; w.f.forEach((f, i) => { L[i + 2] = lerp(L[i + 2], long(f) ? 1 : 0, 1 - Math.exp(-13 * dt)); L[i] = lerp(L[i], L[i + 2], 1 - Math.exp(-13 * dt)); /* eased twice, so it neither starts nor ends with a jolt */ const h = f.vx - f.dir * 2.3 * L[i]; lo = Math.min(lo, f.vx - .75, h); hi = Math.max(hi, f.vx + .75, h); });
      if (Math.max(L[0], L[1]) > .02 && !film && !W && !this.shotNow && !w.over) { C.z = Math.max(C.z, (hi - lo) / 2 / (tan * asp)); const hw = C.z * tan * asp, most = 6.5 * dt, d = Math.max(-most, Math.min(most, Math.min(lo + hw, Math.max(hi - hw, C.tx)) - C.tx)); C.tx += d; C.x += d; } }
    const E = !menu && !film && !W ? this.ending : null; if (E && w.f[E.i].def.rig === 'bird') { /* she is long from beak to tail when she runs, and he lies a body's length past his feet: in her endings the shot asks the bones how far each of the two reaches, and keeps both whole */
      const Q = E.reach || (E.reach = []), y = 1 - Math.exp(-20 * dt), p = P3; let lo = 1e9, hi = -1e9; w.f.forEach((f, i) => { const sk = this.rigs[i].skin; let l = -.8, h = .8; if (sk) { const A = sk.now, M = sk.mesh; M.updateWorldMatrix(true, false); l = 9; h = -9; for (let o = 9; o < A.length; o += 12) { const x = p.set(A[o], A[o + 1], A[o + 2]).applyMatrix4(M.matrixWorld).x - f.vx; l = Math.min(l, x); h = Math.max(h, x); } l = Math.max(-3, l) - .22; h = Math.min(3, h) + .22; }
        const q = Q[i] || (Q[i] = [Math.max(l, -.9), Math.min(h, .9)]); q[0] = lerp(q[0], l, y); q[1] = lerp(q[1], h, y); lo = Math.min(lo, f.vx + q[0]); hi = Math.max(hi, f.vx + q[1]); });
      C.z = Math.max(C.z, (hi - lo) / 2 / (tan * asp) / .92); const hw = C.z * tan * asp * .92, d = Math.min(lo + hw, Math.max(hi - hw, C.tx)) - C.tx; C.tx += d; C.x += d; }
    C.shake = Math.max(0, C.shake - dt * 1.5); C.punch = Math.max(0, C.punch - dt * 4); const s = this.calm ? 0 : C.shake * C.shake * 1.6, t = this.clock * 55;
    this.cam.position.set(C.x + Math.sin(t) * s, C.y + Math.sin(t * 1.3) * s, C.z); this.cam.lookAt(C.tx + Math.sin(t * .9) * s, C.ty, C.tz); if (C.roll) this.cam.rotateZ(C.roll);
  }
  portrait(id, def, n = 176) { const s = new THREE.Scene(), f = { x: 0, vx: 0, dir: 1, t: 0, def, id, mem: { n: 3, items: [], wall: 0, stand: 3 }, fx: [], blur: 0 }, r = new (bodyOf(id, def))(s, f), c = new THREE.PerspectiveCamera(24, 1, .1, 20); s.background = new THREE.Color(def.color).lerp(new THREE.Color(0xfff4dc), .45); s.add(new THREE.HemisphereLight(0xfff2dc, 0xb07a5a, 1.9)); const d = new THREE.DirectionalLight(0xfff0d0, 2.4); d.position.set(3, 5, 6); s.add(d); for (let i = 0; i < 40; i++) r.update(.016, 'idle', 300, 1); const h = r.head.getWorldPosition(V(0, 0, 0)), b = { block: 1.45, machine: 2, flock: 1.75, squatch: 1.35, flamingo: 1.15 }[def.rig] || 1, low = { machine: -.62, flock: -.3, block: -.04, count: -.2 }[def.rig] || -.05; c.position.set(h.x + 1.3, h.y + .1 + low * .5, 3.4 * b); c.lookAt(h.x - (b > 1.2 ? .15 : 0), h.y + low, 0); const pr = this.r.getPixelRatio(); this.r.setPixelRatio(1); this.r.setSize(n, n, false); this.r.render(s, c); const u = this.r.domElement.toDataURL('image/jpeg', .85); this.r.setPixelRatio(pr); /* the page shares this canvas: give it back its size and its picture, or the fight goes on in a 176 px square */ if (this.w) { this.r.setSize(this.w, this.h, false); if (this.world) this.r.render(this.s, this.cam); } r.dispose(); return u; }
  /* for the look tests: fighter i as a flat black shape on white, one still */
  shape(i) { const r = this.rigs[i], mine = new Set(), black = new THREE.MeshBasicMaterial({ color: 0, side: 2 }), was = []; r.root.traverse(o => mine.add(o)); r.ropes.forEach(q => q.t.m.traverse(o => mine.add(o))); this.s.traverse(o => { if (!o.isMesh && !o.isSprite && !o.isPoints && !o.isLine) return; was.push([o, o.layers.mask, o.material]); if (mine.has(o) && o.material.side !== THREE.BackSide) o.material = black; else o.layers.set(5); }); const bg = this.s.background, fog = this.s.fog; this.s.background = new THREE.Color(0xffffff); this.s.fog = null; this.r.render(this.s, this.cam); this.s.background = bg; this.s.fog = fog; was.forEach(([o, m, q]) => { o.layers.mask = m; o.material = q; }); }
  /* where the two faces are on the glass, and how far each reaches */
  faces() { return this.rigs.filter(r => r.head).map(r => { const v = r.head.getWorldPosition(new THREE.Vector3()), a = this.toScreen(v.x, v.y + .12, v.z), b = this.toScreen(v.x + .4, v.y + .12, v.z); return [a[0], a[1], Math.abs(b[0] - a[0])]; }); }
  toScreen(x, y, z = 0) { const v = V(x, y, z).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
}
const stunned = f => f.st === 'stun';
/* where a blow landed and how hard, for struck() in poses.js: only how he takes it, never what it costs him */
const blowOf = (f, rig, e, film, hand, w, o) => { const n = f.seqHit, big = e.big || e.crit && e.mk !== 'L', l = e.mk === 'L' ? (Math.max(1, o.chain) - 1) % 4 : -1; let top = 1.4; try { const m = rig.marks()[0]; top = m[1] - m[2] * .95 - (f.vy2 || 0); } catch (_) {}
  const at = film || e.mk[0] === 's' ? ['head', 'belly', 'hook', 'chin'][n % 4] : e.mk === 'U' ? 'chin' : e.mk === 'D' ? 'leg' : l === 1 || l === 3 ? 'hook' : hand < top ? 'belly' : e.mk === 'M' || e.mk === 'L' || big ? 'head' : 'hook';
  return { where: film && big && e.mk === 's3' && film.t >= film.m.hits[film.m.hits.length - 1] ? 'chin' : at, w: big || film ? 2 : e.mk === 'L' || e.mk[0] === 's' ? 0 : 1, side: n % 2 ? 1 : -1, film: film ? film.t : -1 }; };
