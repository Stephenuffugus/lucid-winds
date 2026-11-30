// Deciding (01 §5-6, M1-3): perception buckets filled at most once per think, and behaviours scored by
// utility; the highest wins, the current one gets +10 so creatures do not dither. Scores are the bible's
// table; what each behaviour does is the prototype's. A behaviour's score reads buckets, never the world.
import { rnd } from '../rng.js';
import { reach, dist, isNight, struct, removeStruct, inB, hiddenIn, terrAt, capOf, feedAt, tileOf, asleep, wake, keptOff, byWater } from '../world.js';
import { nearest, nearestHuman, findStruct, findGrass, fenced } from '../query.js';
import { gatherAny } from '../spatial.js';
import { hunts, huntsKind, armed, balk } from '../combat.js';
import { ent, goalMove, goalEnt, G_MOVE, G_ATTACK, G_ABDUCT, G_GRAZE, G_BUSH, G_HOUSE, G_MATE, G_JOIN, G_FETCH, G_STORE, G_BUILD, G_TAKE, G_CARE, G_WATER, G_DOUSE } from '../ents.js';
import { wander } from './move.js';
import { effect, mark, SRC, BLOCK } from '../harm.js';
import { story, STI, NO, kindIcon } from '../story.js';
import { reactWhile, reactMeet } from '../reactions.js';
import { canFound, maxFolkOf } from '../village.js';

// Scan filters, f(w, e, o): e is the creature deciding, o a candidate (slots). Named functions, not
// per-call closures, so a decision allocates nothing.
export const fHumanGrounded = (w, e, o) => w.E.kind[o] === 'human' && !(w.E.alt[o] > 0);
// Filters are pure, so their tests are ordered cheapest first (the kind tests before reach()).
const fThreat = (w, e, o) => (w.E.hunger[o] > w.R.ai.threatHunger || w.C.S[w.E.kind[o]].diet === 'none' || w.E.anger[o] === w.slotH[e]) && hunts(w, o, e);
const fHuntsMe = (w, e, o) => hunts(w, o, e);
// What an armed person picks a fight with (design 15 A1). Not "anything that could eat me": a danger, by the
// same test everyone else uses to decide what to run from (hungry hunter, a monster, or it already hit me), plus
// anything that is at this moment attacking a person or a pet. That second half is the first helping behaviour in
// the game, and it is what a child expects of somebody holding a sword.
const fArmedTarget = (w, e, o) => fThreat(w, e, o) || (defending(w, o) && reach(w, e, o));
function defending(w, o) {
  const E = w.E;
  if (E.goalKind[o] !== G_ATTACK) return false;
  const kinds = w.C.kinds, k = E.goalB[o];
  if (k < 0 || k >= kinds.length) return false;
  const sp = w.C.S[kinds[k]];
  return (kinds[k] === 'human' || !!sp.pet) && E.kind[o] !== 'human'; // a person defending another person is not a target
}
// A guardian's target: an enemy, a hunt-everything creature, or a non-human after a human. goalB is the
// target's kind even after the target has died, as the prototype read goal.t.kind.
const fGuardTarget = (w, e, o) => (w.C.S[w.E.kind[o]].enemy || w.C.S[w.E.kind[o]].hunts === 'all' ||
  (w.E.goalKind[o] === G_ATTACK && w.E.goalB[o] === w.C.kid.human && w.E.kind[o] !== 'human')) && reach(w, e, o);
const fHurtHuman = (w, e, o) => w.E.kind[o] === 'human' && w.E.hp[o] < w.C.S.human.hp * w.R.ai.healerHurt;
const fHuman = (w, e, o) => w.E.kind[o] === 'human';
const fReachableHuman = (w, e, o) => w.E.kind[o] === 'human' && reach(w, e, o);
// Design 19, the G5.5 + G5.6 + G5.7 review round (flag `scareKeepsPrey`): nor prey standing where a scarecrow keeps the hunter off
// (world.js keptOff: a bird in its ring, a grazer on the crops in it). Asked on every think, so a hunter drops one that crawls in.
const fPrey = (w, e, o) => hunts(w, e, o) && !(w.E.kind[e] === 'human' && w.E.hunger[e] < w.R.needs.humanHunts) && !inCover(w, e, o) && !(w.R.flags.scareKeepsPrey && keptOff(w, e, o));
// Design 15 C1 (Tall grass): something small, or a baby, standing in cover is only found close up.
function inCover(w, e, o) {
  if (!w.R.flags.cover || !hiddenIn(w, o)) return false;
  const E = w.E, dx = E.x[e] - E.x[o], dy = E.y[e] - E.y[o], r = w.R.ai.coverSee;
  return dx * dx + dy * dy > r * r;
}
const fMate = (w, e, o) => w.E.kind[o] === w.E.kind[e] && !w.E.baby[o] && w.E.hunger[o] < w.R.needs.hungry && w.E.breedCd[o] <= 0;
// Thing filters, f(s).
const sFreeHome = (s) => s.def.home && s.occ < s.def.home;
const sFood = (s) => s.def.food && s.food >= 1;
// Design 19 G3.1 (flags.perish): bones are a meal for a bird or an omnivore (CIRCLE-OF-LIFE L1: "any omni finds them",
// and the crow picks them clean), never for a grazer; and the bones of somebody she named are nobody's meal.
// The G3.1 review round (flag `bonesWhose`): nor the bones of the one looking's own kind (a duck never picks a duck's
// bones clean), nor anybody's the bones of a person (humanoid: a villager, a pirate, a wizard), to eat or for the village's
// store (B_GATHER looks through this same filter): a person's bones are left to flower, as her named one's are. As built, in
// a later world (seed 11, 30 min) the villagers ate the bones of 2 of the 3 who died, and a hen picked the third's clean with
// a heart. The bones keep the kind in `who` (combat.js bones).
const ownBones = (w, e, ki) => ki === w.C.kid[w.E.kind[e]] || !!w.C.S[w.C.kinds[ki]].humanoid;
const sMeal = (s, w, e) => s.def.food && s.food >= 1 && !(s.def.perish && (s.name !== undefined || (s.who > 0 && w.R.flags.bonesWhose && ownBones(w, e, s.who - 1))));
const sGreens = (s) => s.def.food && s.food >= 1 && !s.def.perish;
// Design 19, his calls of 30 Sep (flag `shoreKeeps`): one that keeps to the water and its edge (creatures.json `shore`, world.js
// byWater) takes only a meal lying there: it ate the nearest food thing it saw, and walked to her village's wheat. SHF is the filter
// it would have used, a scratch as TW and TE are for B_TAKE, so no closure is made for a think.
let SHF = null;
const sShore = (s, w, e) => SHF(s, w, e) && byWater(w, s.tx, s.ty);
const isBirdKind = (w, e) => { const ki = w.C.kid[w.E.kind[e]]; return ((w.C.tags.kind0[ki] & w.rxBird0) | (w.C.tags.kind1[ki] & w.rxBird1)) !== 0; };



// Nothing alive can hunt creature e (no creature of a kind that hunts its kind is listed, or it is a human while
// the harm table forbids attacking it): a threat scan would find nothing, so it is skipped. The same answer, without visiting a crowd.
function noHunters(w, e) {
  if (effect(w, e, SRC.attack) === BLOCK) return true; // nothing may attack it (harm.js)
  const H = w.C.huntersOf[w.C.kid[w.E.kind[e]]], kc = w.kindCount;
  for (let i = 0; i < H.length; i++) if (kc[H[i]] > 0) return false;
  return true;
}
// No enemy and no hunt-everything creature is listed: then a guardian's only possible targets are non-humans after
// a human, all of them in w.atkList (ents.js goalEnt). They are walked with nearestAt's rule (the least distance,
// ties to the lower id): the same answer as the ring scan, without visiting a crowd of allies.
function noFoes(w) {
  const F = w.C.foeKinds, kc = w.kindCount;
  for (let i = 0; i < F.length; i++) if (kc[F[i]] > 0) return false;
  return true;
}
function guardFromList(w, e, r) {
  const E = w.E, id = E.id, x = E.x[e], y = E.y[e], hk = w.C.kid.human, L = w.atkList, B = w.qp;
  let best = -1, n = 0;
  B[0] = x; B[1] = y; B[2] = r;
  for (let k = 0; k < w.nAtk; k++) {
    const o = L[k];
    if (!(E.goalKind[o] === G_ATTACK && E.goalB[o] === hk && E.kind[o] !== 'human')) { w.atkIn[o] = 0; continue; } // not after a human any more
    L[n++] = o;
    if (o === e || E.dead[o] || E.inside[o] || E.perch[o]) continue;
    const dx = x - E.x[o], dy = y - E.y[o], d = Math.sqrt(dx * dx + dy * dy);
    if (!(d < B[2] || (d === B[2] && best >= 0 && id[o] < id[best]))) continue;
    if (reach(w, e, o)) { B[2] = d; best = o; }
  }
  w.nAtk = n;
  if (w.onScan !== null) w.onScan(e, r, fGuardTarget, best); // tools/nearest-fixture.mjs checks every answer
  return best;
}
function none(w, e, r, f) { if (w.onScan !== null) { w.qp[0] = w.E.x[e]; w.qp[1] = w.E.y[e]; w.onScan(e, r, f, -1); } return -1; }

// ---------- perception: buckets, each computed at most once per think, on first use ----------
const P_THREAT = 0, P_ARMED = 1, P_GUARD = 2, P_HURT = 3, P_HUMAN = 4, P_RAID = 5, P_PREY = 6, P_MATE = 7, P_GROUNDED = 8, P_HOME = 9, P_FOOD = 10, P_GRASS = 11, P_CROP = 12;
const NB = 13;
// The creature a bucket holds (slot or -1), a thing (as its handle, 0 for none) or a grass tile (or -1).
function see(w, e, b) {
  const P = w.perc;
  if (P.stamp[b] === P.think) return P.val[b];
  const A = w.R.ai, S = w.sightM; // (design 20 part 2, flag fogSight: in fog the sight scans are half as long; 1 otherwise, so nothing moves)
  let v;
  if (b === P_THREAT) v = noHunters(w, e) ? none(w, e, A.threatScan * S, fThreat) : nearest(w, e, A.threatScan * S, fThreat);
  else if (b === P_ARMED) {
    // Nothing hunts this creature, so there is nothing to fight — unless the defending rule is on and something
    // is attacking one of ours, which is the one case the "no hunters" shortcut cannot see (design 15 A1).
    const D = w.R.flags.armedDefends, f = D ? fArmedTarget : fHuntsMe;
    v = noHunters(w, e) && !(D && w.nAtk > 0) ? none(w, e, A.armedScan * S, f) : nearest(w, e, A.armedScan * S, f);
  }
  else if (b === P_GUARD) v = noFoes(w) ? guardFromList(w, e, A.allyScan * S) : nearest(w, e, A.allyScan * S, fGuardTarget);
  else if (b === P_HURT) v = nearestHuman(w, e, A.healerScan * S, fHurtHuman);
  else if (b === P_HUMAN) v = nearestHuman(w, e, A.allyFollowScan * S, fHuman);
  else if (b === P_RAID) v = nearestHuman(w, e, A.enemyScan * S, fReachableHuman);
  // A meat eater has no food thing in the world (every food in buildings.json is a plant), so its only hope is
  // what it can see. One that is truly hungry looks right across the field instead of ten tiles.
  else if (b === P_PREY) v = nearest(w, e, (w.R.flags.hungerFair && w.E.hunger[e] > w.R.needs.desperate ? A.huntScanFar : A.huntScan) * S, fPrey);
  else if (b === P_MATE) v = nearest(w, e, w.R.breed.scan * S, fMate);
  else if (b === P_GROUNDED) v = nearestHuman(w, e, w.R.ufo.seekScan * S, fHumanGrounded);
  else if (b === P_HOME) { const s = findStruct(w, e, A.homeScan, sFreeHome); v = s ? s.h : 0; }
  else if (b === P_FOOD) {
    const sp = w.C.S[w.E.kind[e]], herb = sp.diet === 'herb', f0 = !w.R.flags.perish ? sFood : herb && !isBirdKind(w, e) ? sGreens : sMeal;
    const shore = sp.shore > 0 && w.R.flags.shoreKeeps; // (design 19, his calls of 30 Sep: sShore above)
    if (shore) SHF = f0;
    const s = findStruct(w, e, herb ? A.herbFoodScan : A.omniFoodScan, shore ? sShore : f0);
    v = s ? s.h : 0;
  }
  else if (b === P_CROP) v = findGrass(w, e, true); // design 15 C1: a ripe field, for those who do not graze
  else v = findGrass(w, e); // P_GRASS (each candidate tile draws one random number)
  P.val[b] = v; P.stamp[b] = P.think;
  return v;
}
// sc: where a behaviour's score() leaves its score (a number returned from a call the engine does not
// inline would be boxed; score() returns only whether it is available).
export function createPerception(w) { w.perc = { think: 0, val: new Float64Array(NB), stamp: new Float64Array(NB).fill(-1), bad: -1, take: 0, sc: new Float64Array(1) }; }
const put = (w, s) => { w.perc.sc[0] = s; return true; };

// Who it would face: a threat in reach, or whoever last hit it (anger is forgotten once that creature is
// gone, dead, inside, out of range or out of reach, and at once if it cannot be attacked: harm.js).
function badOne(w, e) {
  const E = w.E, A = w.R.ai, ang = ent(w, E.anger[e]);
  if (ang >= 0 && effect(w, ang, SRC.attack) === BLOCK) E.anger[e] = 0;
  if (E.anger[e] && (ang < 0 || E.dead[ang] || E.inside[ang] || dist(w, e, ang) > A.angerRange || !reach(w, e, ang))) E.anger[e] = 0;
  const threat = see(w, e, P_THREAT);
  // Design 15 B3: the first of a group to see it raises the alarm, and its own kind near by take the fright
  // from it rather than waiting for their own think tick. A flock scatters as one.
  if (threat >= 0 && w.R.flags.care && E.beh[e] !== B_FLEE && E.beh[e] !== B_FIGHT) alarm(w, e, threat);
  return threat >= 0 ? threat : E.anger[e] ? ang : -1;
}
function alarm(w, e, threat) {
  const E = w.E, C = w.R.care, h = w.slotH[threat];
  mark(w, 'warn', E.x[e], E.y[e] - 10, w.R.fx.warn);
  story(w, STI.warn, E.x[e], E.y[e], e, threat, -1, kindIcon(w, threat), w.C.whyIcon.hurt, kindIcon(w, e), null);
  const n = gatherAny(w, E.x[e], E.y[e], C.warnRange), kind = E.kind[e];
  // The alarm buys its own kind a moment, not a sixth sense: only those it would have reached anyway take it
  // (within care.warnSee of the danger themselves), and they take it now instead of on their own think tick.
  // Giving it to everyone within earshot halved what wolves caught on the balance gate, which is not a warning,
  // it is a shield (measured: 196 kills to 98 over four seeds of the gate's world).
  const see2 = C.warnSee * C.warnSee;
  for (let k = 0; k < n; k++) {
    const o = w.near[k];
    if (o === e || o === threat || E.dead[o] || E.inside[o] || E.kind[o] !== kind) continue;
    if (E.anger[o] || E.beh[o] === B_FLEE || E.beh[o] === B_FIGHT) continue; // already in it
    const dx = E.x[o] - E.x[threat], dy = E.y[o] - E.y[threat];
    if (dx * dx + dy * dy > see2) continue;
    E.anger[o] = h; // it knows what the fright is about, this step and not the next
    E.think[o] = 0;
  }
}
// Brave enough to fight it? The prototype's rule (species strength, humans only when armed); the bible's
// power formula waits for M2-5's gear engine (QUESTIONS Q12).
function brave(w, e, bad) {
  const S = w.C.S, kind = w.E.kind[e], sp = S[kind], bs = S[w.E.kind[bad]];
  // Design 15 B2: bold creatures need less of an edge before they stand their ground, timid ones want more.
  const ratio = w.R.ai.braveRatio * (1 - dial(w, e, D_BOLD) * w.R.dials.brave);
  return (kind === 'human' && armed(w, e)) || (sp.atk > 0 && kind !== 'human' && sp.atk * sp.hp >= bs.atk * bs.hp * ratio);
}

// The three things B_TAKE looks for, as plain functions over a scratch pair (who is looking, in which world), not
// closures made afresh for every creature on every think: those were the biggest thing the step allocated
// (gc-check, Sep 21: 600 to 1,500 bytes a step, over the whole 1 KB budget on their own).
let TW = null, TE = -1;
const tMine = (s) => !TW.R.flags.grabs || canGrab(TW, TE, s.def.item);
const tWeapon = (s) => !!s.def.item && !!TW.C.WEAP[s.def.item] && tMine(s);
// A toy worth fetching: one that is not already lying at somebody's feet. A dog that had just brought the ball
// back picked it straight up again in the same step, so it was never seen on the ground and nobody could throw it.
const tToy = (s) => !!s.def.item && !!TW.C.ITAG[s.def.item] && TW.C.ITAG[s.def.item].has('toy') && tMine(s) && !byAPerson(TW, s);
const tToyAtFeet = (s) => !!s.def.item && !!TW.C.ITAG[s.def.item] && TW.C.ITAG[s.def.item].has('toy') && tMine(s);
function byAPerson(w, s) {
  const E = w.E, x = s.tx * w.T + 4, y = s.ty * w.T + 4, r = w.R.ai.fetchKeep;
  for (let k = 0; k < w.nHumans; k++) { const h = w.humans[k]; if (E.dead[h] || E.inside[h]) continue; const dx = E.x[h] - x, dy = E.y[h] - y; if (dx * dx + dy * dy < r * r) return true; }
  return false;
}
const tOoh = (s) => !!s.def.item && wants(TW, TE, s) && tMine(s);
// Is this worth picking up? Its slot must be empty: a weapon if the hands are empty, a gear piece if that slot is.
export function wants(w, e, s) {
  const id = s.def.item, G = w.E.gear[e], wp = w.C.WEAP[id];
  if (wp) return !G.weapon;
  const g = w.C.GEAR[id];
  return !!g && !G[g.slot];
}
// Design 15 B3: looking after each other. A little one of its own kind that is going hungry while it is full,
// and a grown one of its own kind that is as fed and as safe as it is, to stand about with.
const fLittleOne = (w, e, o) => {
  const E = w.E, C = w.R.care;
  return E.baby[o] && !E.baby[e] && E.kind[o] === E.kind[e] && E.hunger[o] > C.feedHungry && !E.inside[o];
};
const fPlaymate = (w, e, o) => {
  const E = w.E, C = w.R.care;
  return E.kind[o] === E.kind[e] && E.hunger[o] < C.playFull && !E.inside[o] && E.baby[o] === E.baby[e] && E.goalKind[o] !== G_ATTACK;
};
// Design 15 B2: how far a creature will go for its own kind — a sociable one keeps them nearer, a solitary one
// hardly looks (and in a crowd of its own kind, a solitary one leaves: B_IDLE).
const kinScan = (w, e, r) => r * (1 + dial(w, e, D_SOCIABLE) * w.R.dials.kin);
// How many of its own kind are around it (design 15 B2: what a crowd means to a solitary creature).
function kinAround(w, e) {
  const E = w.E, n = gatherAny(w, E.x[e], E.y[e], w.R.care.scan), kind = E.kind[e];
  let c = 0;
  for (let k = 0; k < n; k++) { const o = w.near[k]; if (o !== e && !E.dead[o] && !E.inside[o] && E.kind[o] === kind) c++; }
  return c;
}

// Design 15 B3, second half. Somebody of its own kind who is much hungrier than it is (it is carrying food);
// somebody of its own kind badly hurt, to stand beside.
const fHungrier = (w, e, o) => {
  const E = w.E;
  // Design 15 B2: a generous creature hands food over on a smaller difference, a greedy one wants a bigger one.
  const gap = w.R.care.shareGap - dial(w, e, D_GENEROUS) * w.R.dials.share;
  return E.kind[o] === E.kind[e] && !E.inside[o] && E.hunger[o] >= E.hunger[e] + gap;
};
// Design 15 B3 says "sociable only, until proven cheap": the species that live in flocks and herds, and people.
// A wolf pack that stands by a starving pack-mate starves with it (measured on the balance gate).
const fHurtKin = (w, e, o) => {
  const E = w.E, S = w.C.S;
  return E.kind[o] === E.kind[e] && !E.inside[o] && o !== e && E.hp[o] < S[E.kind[o]].hp * w.R.care.stayHp;
};
const sWater = (w) => (s) => !!s.def.water; // a well, a barrel, a fountain

// The nearest burning tile within r of a creature, or -1 (design 15 B3: the village puts fires out).
function fireNear(w, e, r) {
  const E = w.E, T = w.T;
  let best = -1, bd = r * r;
  for (let k = 0; k < w.burnN; k++) {
    const i = w.burnList[k];
    if (w.burn[i] <= 0) continue;
    const dx = (i % w.cols) * T + 4 - E.x[e], dy = ((i / w.cols) | 0) * T + 4 - E.y[e], d = dx * dx + dy * dy;
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}

// ---------- design 15 B2 stage 1: personality ----------
// Four dials. The species sets the baseline (creatures.json `dials`), and the creature shifts it by at most one
// step, so a bold rabbit is a brave rabbit and not a bear. In stage 1 that step comes from the creature's own
// id: one in six low, four in six middle, one in six high, which is stable for its whole life and needs no save.
// The ground and the company bend what a dial READS, without changing what it is: beside a fire or a flag the
// timid read one step bolder, on cold ground everyone reads one step more sociable.
export const DIALS = ['bold', 'generous', 'sociable', 'curious'];
const DIAL_SALT = [0x9e3779b1, 0x85ebca6b, 0xc2b2ae35, 0x27d4eb2f];
function idStep(w, e, k) {
  let h = Math.imul(w.E.id[e] ^ DIAL_SALT[k], 0x45d9f3b) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x45d9f3b) >>> 0; h ^= h >>> 16;
  const r = h % 6;
  return r === 0 ? -1 : r === 5 ? 1 : 0;
}
// k: an index into DIALS. Returns -2..2 (most creatures are 0, or their species' baseline).
export function dial(w, e, k) {
  if (!w.R.flags.dials) return 0;
  const sp = w.C.S[w.E.kind[e]], base = (sp.dials && sp.dials[DIALS[k]]) || 0;
  let v = base + idStep(w, e, k);
  if (k === 0 && v < 0) { w.pp[0] = w.E.x[e]; w.pp[1] = w.E.y[e]; if (nearWarmth(w)) v += 1; } // a fire or a flag
  if (k === 2) { const t = terrAt(w, w.E.x[e], w.E.y[e]); if (t >= 0 && w.C.TERR[t].cold) v += 1; } // huddling weather
  return v;
}
// A campfire, a torch or the village flag within rules.ai.fireFear of the point in w.pp: what makes the timid
// braver (it is the same reach the fearful keep from a fire).
function nearWarmth(w) {
  const T = w.T, x = w.pp[0], y = w.pp[1], r = w.R.ai.fireFear;
  for (let k = 0; k < w.fires.length; k++) { const f = w.fires[k], dx = f.tx * T + 4 - x, dy = f.ty * T + 4 - y; if (dx * dx + dy * dy < r * r) return true; }
  if (w.vg.flag) { const f = struct(w, w.vg.flag); if (f) { const dx = f.tx * T + 4 - x, dy = f.ty * T + 4 - y; if (dx * dx + dy * dy < r * r) return true; } }
  return false;
}
const D_BOLD = 0, D_GENEROUS = 1, D_SOCIABLE = 2, D_CURIOUS = 3;

// One creature in three is the curious one, always the same one (design 15 A4; personalities take this over in B2).
const curious = (w, e) => {
  const v = dial(w, e, D_CURIOUS);
  return v > 0 || (v === 0 && w.E.id[e] % 3 === 0); // wary ones never stop for a trinket; curious ones always do
};

// Design 15 A4b: will this creature pick THIS item up, right now? Its species list says which items, and each
// rule says when: always, only while Safe is off (monsters arming themselves), or Safe off and after dark (the
// ninja). A species with no list in creatures.json never picks anything up, which is most of them.
export function canGrab(w, e, id) {
  const rules = w.C.GRAB[w.E.kind[e]];
  if (!rules) return false;
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    // when: 0 always · 1 only while Safe is off · 2 Safe off and after dark
    if (!(r.when === 0 || (r.when === 1 ? !w.safe : !w.safe && isNight(w)))) continue;
    if (r.weapons && w.C.WEAP[id]) return true;
    if (r.gear && w.C.GEAR[id]) return true;
    if (r.ids && r.ids.has(id)) return true;
    if (r.tags) { const t = w.C.ITAG[id]; if (t) for (let k = 0; k < r.tags.length; k++) if (t.has(r.tags[k])) return true; }
  }
  return false;
}

// Design 15 B1: is there food here for another mouth? Two readings of the same question, both on the ground
// within rules.graze.searchTiles: enough of it is grass still standing (breed.grazeFrac of every tile in the
// square), and there is enough of that grass to go round the mouths already on it (breed.grazePerHead tiles
// each). The second is what actually holds a flock: grass grows back faster than a few dozen sheep can eat it,
// so without it a field of any size fills to the species cap (measured, tools/balance.mjs).
// Design 19 G2.4 (CIRCLE-OF-LIFE 1.3.1, the pen bug): a grazer takes the grass it can reach over a food thing it cannot
// (a fence or a wall on the straight line to it) or one more than rules.food.grassFirstTiles further than the grass.
// Four penned sheep starved on full grass in every later world, walking at the hay beyond the fence. (Not `blockT`:
// it is back to 0 the moment the sheep takes a step, and a sheep asked on every think flipped between the two.)
function grassFirst(w, e, food) {
  const g = see(w, e, P_GRASS);
  if (g < 0) return false;
  const s = struct(w, food), T = w.T, x = w.E.x[e], y = w.E.y[e];
  if (fenced(w, Math.floor(x / T), Math.floor(y / T), s.tx, s.ty)) return true;
  const gx = (g % w.cols) * T + 4 - x, gy = ((g / w.cols) | 0) * T + 5 - y, fx = s.tx * T + 4 - x, fy = s.ty * T + 5 - y;
  const far = Math.sqrt(gx * gx + gy * gy) + w.R.food.grassFirstTiles * T;
  return fx * fx + fy * fy > far * far;
}
function foodForAnother(w, e) {
  const E = w.E, B = w.R.breed, T = w.T, n = w.R.graze.searchTiles;
  const cx = Math.floor(E.x[e] / T), cy = Math.floor(E.y[e] / T);
  let good = 0;
  for (let y = cy - n; y <= cy + n; y++) for (let x = cx - n; x <= cx + n; x++) {
    if (!inB(w, x, y)) continue;
    const i = y * w.cols + x;
    if (w.C.TERR[w.terr[i]].graze && w.eaten[i] <= 0) good++;
  }
  const side = n * 2 + 1;
  if (good < B.grazeFrac * side * side) return false;
  let mouths = 0;
  if (B.grazePerHead > 0) { // (0 turns this reading off and leaves the first one)
    const r = n * T, kind = E.kind[e], m = gatherAny(w, E.x[e], E.y[e], r);
    for (let k = 0; k < m; k++) { const o = w.near[k]; if (!E.dead[o] && !E.inside[o] && E.kind[o] === kind) mouths++; }
  }
  return good >= mouths * B.grazePerHead;
}
// Design 19 G3.6 (CIRCLE-OF-LIFE L6), the mirror of foodForAnother for a meat eater: it pairs only where what it hunts
// within ai.huntScan numbers rules.breed.preyPerHead (8) for every one of its own kind there, itself too. Two meals
// since the last litter was the only brake, so a fat year made a pack and the pack ate the flock to nothing (twelve
// sheep and three wolves: 39 wolves, then no sheep and no wolves, pasture seed 2). Measured, not by cells.
function preyForAnother(w, e) {
  const E = w.E, r = w.R.ai.huntScan, r2 = r * r, kind = E.kind[e], x = E.x[e], y = E.y[e];
  const m = gatherAny(w, x, y, r);
  let prey = 0, heads = 0;
  for (let k = 0; k < m; k++) {
    const o = w.near[k];
    if (E.dead[o] || E.inside[o]) continue;
    const dx = E.x[o] - x, dy = E.y[o] - y;
    if (dx * dx + dy * dy > r2) continue;
    if (E.kind[o] === kind) heads++;
    else if (hunts(w, e, o)) prey++;
  }
  return prey >= heads * w.R.breed.preyPerHead;
}

// Is there a bed for a baby HERE? The beds under the roofs within rules.breed.bedsScan of this person, against the
// people already living within it. Local on purpose: the first cut counted the whole world, and a village with
// empty houses could then have no children because of a crowd of strangers on the far side of the map (found by
// the coverage scenes, which hold seventy five people at once). Asked only by somebody fed, grown and ready.
function bedFor(w, e) {
  const E = w.E, T = w.T, r = w.R.breed.bedsScan, x = E.x[e], y = E.y[e], r2 = r * r;
  let beds = w.R.breed.bedsSpare;
  for (let k = 0; k < w.structs.length; k++) { const s = w.structs[k], h = s.def.beds === undefined ? s.def.home : s.def.beds; if (!h) continue; const dx = s.tx * T + 4 - x, dy = s.ty * T + 4 - y; if (dx * dx + dy * dy <= r2) beds += h; } // (`beds`: a barn shelters five and is nobody's nursery)
  if (beds <= 0) return false;
  let folk = 0;
  const fr = w.R.breed.folkScan, n = gatherAny(w, x, y, fr); // (a wider look for people than for roofs: they wander off from the houses they sleep in)
  for (let k = 0; k < n; k++) { const o = w.near[k]; if (E.kind[o] !== 'human' || E.dead[o]) continue; const dx = E.x[o] - x, dy = E.y[o] - y; if (dx * dx + dy * dy <= fr * fr) folk++; } // (within fr, not merely in a cell fr touches)
  // (those asleep indoors are not in the spatial lists: they are counted by the houses' own occupancy)
  for (let k = 0; k < w.structs.length; k++) { const s = w.structs[k]; if (!s.def.home || !s.occ) continue; const dx = s.tx * T + 4 - x, dy = s.ty * T + 4 - y; if (dx * dx + dy * dy <= fr * fr) folk += s.occ; }
  return folk < beds;
}
// Standing on ground painted for the village.
function onClaim(w, e) { const i = Math.floor(w.E.y[e] / w.T) * w.cols + Math.floor(w.E.x[e] / w.T); return i >= 0 && i < w.nTiles && (w.claim[i] & 1) === 1; }
// How many people already belong to the village.
function folk(w) { let n = 0; for (let k = 0; k < w.count; k++) if (w.E.vill[w.order[k]]) n++; return n; }

// ---------- behaviours ----------
// id, the most it can score (for stopping early), score(w, e): whether it is available now (its score
// left in w.perc.sc[0]),
// act(w, e): sets the goal. `bad` is computed once per think by the first behaviour that needs it.
export const B_FLEE = 1, B_FIGHT = 2, B_SHELTER = 3, B_RAID = 4, B_GUARD = 5, B_EAT = 6, B_HUNT = 7, B_MATE = 8, B_IDLE = 9, B_FOLLOW = 10;
export const B_JOIN = 11, B_BUILD = 12, B_GATHER = 13; // the village (14 §7 item 13)
export const B_TAKE = 14; // picking something up off the ground (design 15 A4)
export const B_FEED = 15, B_PLAY = 16; // looking after each other (design 15 B3)
export const B_SHARE = 17, B_STAY = 18, B_DOUSE = 19; // and the rest of it (design 15 B3)
export const B_ERRAND = 20; // somewhere a row has sent it (design 17)
const hungerScore = (w, e) => put(w, 35 + w.E.hunger[e] / 2);
const BEHAVIOURS = [
  { id: B_FLEE, max: 90, // run from a threat it will not fight
    score(w, e) { const b = w.perc.bad; return b >= 0 && !(brave(w, e, b) && reach(w, e, b)) ? put(w, 90) : false; },
    act(w, e) {
      const E = w.E, A = w.R.ai, bad = w.perc.bad, ex = E.x[e], ey = E.y[e], dx = ex - E.x[bad], dy = ey - E.y[bad];
      const d = Math.sqrt(dx * dx + dy * dy) || 1; // dist(w, e, bad), written out (see below)
      const fx = ex + (dx / d) * A.fleeDist, fy = ey + (dy / d) * A.fleeDist;
      E.goalKind[e] = G_MOVE; E.goalX[e] = Math.max(4, Math.min(w.W - 4, fx)); E.goalY[e] = Math.max(4, Math.min(w.H - 4, fy)); E.goalRun[e] = 1;
    } },
  { id: B_FOLLOW, max: 90, // a reaction set it following someone (14 §5: the crown's parade)
    // max is only the early-break's upper bound, not what this scores (70): sitting here with a lower max would
    // stop the walk before eating and hunting for a creature that is already scoring well, and change decisions
    // that have nothing to do with following.
    score(w, e) {
      const E = w.E;
      if (!(E.fol[e] && E.folT[e] > 0)) return false;
      // Design 19 (flag bedFirst): on its way to bed it goes to bed. Following scored 70 against the walk's 22, so a dog
      // following her lamb at dusk followed it all the way and lay down wherever the walk ran out, 87 px from her
      // place, under "Pip went to the place it likes best".
      if (w.R.flags.bedFirst && E.errT[e] > 0 && E.sleepT[e] !== 0) return false;
      const lead = ent(w, E.fol[e]);
      if (lead < 0 || E.inside[lead]) { E.fol[e] = 0; E.folT[e] = 0; return false; }
      return put(w, 70);
    },
    act(w, e) {
      const E = w.E, A = w.R.ai, lead = ent(w, E.fol[e]);
      const gx = E.x[lead] + rnd(w, -A.guardJitter, A.guardJitter), gy = E.y[lead] + rnd(w, -A.guardJitter, A.guardJitter);
      E.goalKind[e] = G_MOVE; E.goalX[e] = gx; E.goalY[e] = gy; E.goalRun[e] = 0;
      E.think[e] = A.guardThink;
    } },
  // Design 15 A4: something on the ground it wants. Two reasons, and they are not the same behaviour at all:
  //   92  "grab it!"  unarmed, something dangerous about, and a weapon on the ground nearer than the danger.
  //   20  "ooh"       safe and fed, the slot empty, and curious about it (until personalities land, one creature
  //                   in three, by its own id, so the same one is always the curious one).
  // Nothing is reserved: two may walk to the same sword. Whoever arrives first takes it and the other shrugs.
  { id: B_TAKE, max: 92,
    score(w, e) {
      const E = w.E, R = w.R;
      if (!R.flags.take) return false;
      // A4a was people only. A4b reads the species' own `grabs` list (content.js), so a goblin takes a dagger
      // while Safe is off and a zombie keeps any hat it walks into. With flags.grabs off, only people take.
      if (R.flags.grabs ? !w.C.GRAB[E.kind[e]] : E.kind[e] !== 'human') return false;
      TW = w; TE = e;
      const bad = w.perc.bad;
      if (bad >= 0 && !armed(w, e)) { // grab it
        const s = findStruct(w, e, R.ai.takeGrabScan, tWeapon);
        if (s) {
          const E2 = w.E, dx = E2.x[e] - (s.tx * w.T + 4), dy = E2.y[e] - (s.ty * w.T + 4);
          const toItem = Math.sqrt(dx * dx + dy * dy), toBad = dist(w, e, bad);
          if (toItem < toBad) { w.perc.take = s.h; return put(w, 92); }
        }
      }
      // Design 17: FETCH. A pet that can see a toy lying about goes and gets it, and that beats keeping to heel
      // (guarding scores 50 and would call the dog back the moment the ball landed further off than it likes to be).
      if (bad < 0 && R.flags.pokes && w.C.S[E.kind[e]].pet && !E.gear[e].hand) {
        const toy = findStruct(w, e, R.ai.fetchScan, tToy);
        if (toy) { w.perc.take = toy.h; return put(w, 55); }
      }
      // And a PERSON with a toy lying at their feet picks it up, curious or not, so the ball a dog has just brought
      // back gets thrown again (only one person in three stops for a trinket, and the game of fetch stalled at the
      // first person who was not one of them: the review of Sep 21).
      if (bad < 0 && R.flags.pokes && E.kind[e] === 'human' && !E.gear[e].hand) {
        const toy = findStruct(w, e, R.ai.fetchKeep, tToyAtFeet);
        if (toy) { w.perc.take = toy.h; return put(w, 30); }
      }
      // Design 15 B2: a curious creature will stop for a trinket when it is hungrier than a wary one would.
      if (bad >= 0 || E.hunger[e] > R.needs.hungry + dial(w, e, D_CURIOUS) * R.dials.oohHunger) return false;
      if (!curious(w, e)) return false;
      const s2 = findStruct(w, e, R.ai.takeOohScan, tOoh);
      if (!s2) return false;
      w.perc.take = s2.h;
      return put(w, 20);
    },
    act(w, e) {
      const s = struct(w, w.perc.take);
      if (!s) return;
      w.E.goalKind[e] = G_TAKE; w.E.goalA[e] = s.h; w.E.goalRun[e] = w.perc.bad >= 0 ? 1 : 0;
    } },
  { id: B_FIGHT, max: 85, // a threat it will fight; an armed human: anything that hunts humans; a guardian: its target
    score(w, e) {
      const b = w.perc.bad, E = w.E;
      if (b >= 0) return brave(w, e, b) && reach(w, e, b) ? put(w, 85) : false;
      if (E.kind[e] === 'human' && armed(w, e)) return see(w, e, P_ARMED) >= 0 ? put(w, 85) : false;
      if (w.C.S[E.kind[e]].ally) return see(w, e, P_GUARD) >= 0 ? put(w, 85) : false;
      return false;
    },
    act(w, e) { const b = w.perc.bad; goalEnt(w, e, G_ATTACK, b >= 0 ? b : w.E.kind[e] === 'human' ? see(w, e, P_ARMED) : see(w, e, P_GUARD)); } },
  { id: B_SHELTER, max: 60, // a human, not too hungry, at night or hurt: a house with room
    score(w, e) {
      const E = w.E, R = w.R, A = R.ai;
      if (!(E.kind[e] === 'human' && E.hunger[e] < A.homeHungerBelow)) return false;
      if (!(isNight(w) || E.hp[e] < w.C.S.human.hp * A.homeHpBelow)) return false;
      return see(w, e, P_HOME) ? put(w, 60) : false;
    },
    act(w, e) { const h = see(w, e, P_HOME); w.E.goalKind[e] = G_HOUSE; w.E.goalA[e] = h; } },
  { id: B_RAID, max: 55, // an enemy, Safe off: a human it can reach
    score(w, e) { return w.C.S[w.E.kind[e]].enemy && !w.safe && see(w, e, P_RAID) >= 0 ? put(w, 55) : false; },
    act(w, e) { goalEnt(w, e, G_ATTACK, see(w, e, P_RAID)); } },
  { id: B_GUARD, max: 50, // a guardian: stay within reach of a (hurt, for healers) human
    score(w, e) {
      if (!w.C.S[w.E.kind[e]].ally) return false;
      if (w.R.flags.bedFirst && w.E.errT[e] > 0 && w.E.sleepT[e] !== 0) return false; // on its way to bed, too (design 19, as B_FOLLOW)
      // Design 19, the review of F3.11 (flag `errandNoGuard`): and on its way anywhere a row has sent it. Guarding scores 50
      // against the errand's 22 whenever its person is more than guardDist off, so a dog called to her new door turned back
      // to its person as soon as it had walked 26 px from them, and in her village that is always (her world, dev/f311-door.mjs,
      // `placedCalls` and `errandNoFollow` on and this off: 81 of 112 pets sent got to the door, and the ones that never got
      // nearer were minding their person; with it, 90 of 100). An errand is a few seconds (visitMax); it is back with its
      // person when it is over, and anything it would run from still comes first.
      if (w.R.flags.errandNoGuard && w.E.errT[e] > 0) return false;
      const h = guardHuman(w, e);
      if (h < 0) return false;
      const E = w.E, dx = E.x[e] - E.x[h], dy = E.y[e] - E.y[h];
      return Math.sqrt(dx * dx + dy * dy) > w.R.ai.guardDist ? put(w, 50) : false; // dist(w, e, h)
    },
    act(w, e) {
      const E = w.E, A = w.R.ai, h = guardHuman(w, e);
      const gx = E.x[h] + rnd(w, -A.guardJitter, A.guardJitter), gy = E.y[h] + rnd(w, -A.guardJitter, A.guardJitter);
      E.goalKind[e] = G_MOVE; E.goalX[e] = gx; E.goalY[e] = gy; E.goalRun[e] = 1;
      E.think[e] = A.guardThink;
    } },
  { id: B_EAT, max: 85, // hungry: a food thing, else (grazers) grass
    score(w, e) {
      const E = w.E, sp = w.C.S[E.kind[e]];
      if (!(E.hunger[e] > w.R.needs.hungry && !sp.water) || (sp.diet !== 'herb' && sp.diet !== 'omni')) return false;
      const food = see(w, e, P_FOOD);
      if (sp.diet === 'herb') { const g = see(w, e, P_GRASS); if (!food && g < 0) return false; } // both looked at, as the prototype did
      // Design 15 C1: people and the other omnivores do not graze, but they will pick a ripe field.
      else if (!food && !(w.R.flags.crops && see(w, e, P_CROP) >= 0)) return false;
      return hungerScore(w, e);
    },
    act(w, e) {
      const E = w.E, food = see(w, e, P_FOOD), sp = w.C.S[E.kind[e]];
      if (food && !(w.R.flags.penGrazes && sp.diet === 'herb' && grassFirst(w, e, food))) { E.goalKind[e] = G_BUSH; E.goalA[e] = food; return; }
      const g = sp.diet === 'herb' ? see(w, e, P_GRASS) : see(w, e, P_CROP);
      E.goalKind[e] = G_GRAZE; E.goalX[e] = g % w.cols; E.goalY[e] = (g - E.goalX[e]) / w.cols;
    } },
  { id: B_HUNT, max: 85, // hungry hunters: the nearest prey (humans only above 55)
    score(w, e) {
      const E = w.E;
      // Design 15 B1: enough is enough. After a meal a hunter rests (satedT) even once it is hungry again, so
      // a pack does not take the whole flock in an afternoon.
      if (w.R.flags.sated && E.satedT[e] > 0) return false;
      if (!(E.hunger[e] > w.R.needs.hungry && w.C.S[E.kind[e]].hunts)) return false;
      const p = see(w, e, P_PREY);
      if (p < 0) return false;
      hungerScore(w, e);
      // Design 19 G5.3 (flag `grazersHunt`): a grazer that hunts something small (the hen, the duck and the sparrow a grasshopper;
      // the turtle a jellyfish) goes for the one it sees before the grass at its feet. Eating scores the same as
      // hunting and comes first (the prototype's order), and a grazer always sees grass, so in her world not one grasshopper
      // was eaten in 30 min (dev/g53-g54.mjs, flag off). Not when a fence stands between them: a penned hen that saw one
      // outside would press on the fence and never graze (G2.4's `penGrazes`, the same test).
      if (w.R.flags.grazersHunt && w.C.S[E.kind[e]].diet === 'herb' && !fenced(w, (E.x[e] / w.T) | 0, (E.y[e] / w.T) | 0, (E.x[p] / w.T) | 0, (E.y[p] / w.T) | 0)) w.perc.sc[0] += 1;
      return true;
    },
    act(w, e) { goalEnt(w, e, G_ATTACK, see(w, e, P_PREY)); } },
  { id: B_DOUSE, max: 40, // a villager with water within reach of a fire: the village putting itself out
    score(w, e) {
      const E = w.E, C = w.R.care;
      if (!w.R.flags.douse || !E.vill[e]) return false;
      if (E.carry[e] === 2) return fireNear(w, e, C.douseScan * 3) >= 0 ? put(w, 40) : false;
      if (E.carry[e]) return false; // its arms are full of somebody's dinner
      if (fireNear(w, e, C.douseScan) < 0) return false;
      return findStruct(w, e, C.waterScan, sWater(w)) ? put(w, 40) : false;
    },
    act(w, e) {
      const E = w.E, C = w.R.care, T = w.T;
      if (E.carry[e] === 2) {
        const i = fireNear(w, e, C.douseScan * 3);
        if (i < 0) return;
        E.goalKind[e] = G_DOUSE; E.goalX[e] = (i % w.cols) * T + 4; E.goalY[e] = ((i / w.cols) | 0) * T + 6; E.goalRun[e] = 1;
        return;
      }
      const s = findStruct(w, e, C.waterScan, sWater(w));
      if (!s) return;
      E.goalKind[e] = G_WATER; E.goalX[e] = s.tx * T + 4; E.goalY[e] = s.ty * T + 6; E.goalRun[e] = 1;
    } },
  { id: B_MATE, max: 30, // fed, healthy adults ready to breed, under both caps
    score(w, e) {
      const E = w.E, B = w.R.breed, kind = E.kind[e], sp = w.C.S[kind];
      if (!(sp.breed && !E.baby[e] && E.hunger[e] < w.R.needs.hungry && E.breedCd[e] <= 0 && E.hp[e] >= sp.hp * B.hpFrac)) return false;
      // w.kindCount counts creatures that died this step too, as the prototype's filter did before compaction.
      // Design 17: people have a baby when there is a bed for it. Every roof in the world is so many beds, and a
      // village that builds grows; two people on a bare lawn stay two until somebody puts a house up. His note of
      // Sep 20 ("two humans... pretty quickly a crowd") came back the moment villages began to feed themselves:
      // 36 people at ten minutes in the opening world. It is also a rule a child can SEE: more houses, more people.
      if (kind === 'human' && w.R.flags.beds && !bedFor(w, e)) return false;
      if (!(see(w, e, P_MATE) >= 0 && w.count < B.popCap && w.kindCount[w.C.kid[kind]] < capOf(w, kind))) return false;
      // Design 15 B1: young are born where there is food for them. A hunter has to have caught two meals since
      // its last litter; a grazer wants half the ground round it still standing.
      // Hunters proper (diet carn) and grazers (diet herb) each have their own test. Omnivores — people, bears,
      // pigs — are left with the old rule: they eat anything, so neither reading says much about them, and a
      // village that cannot have children is not what this ticket is for.
      if (w.R.flags.bornFed) {
        if (sp.diet === 'carn') { if (E.feeds[e] < B.feedsPerLitter) return false; }
        else if (sp.diet === 'herb' && !foodForAnother(w, e)) return false;
      }
      // Design 19 G1.3 (WATER-LIFE E2): a filter feeder pairs only where the water feeds it well. Bare water keeps a
      // fish alive (feed 2 against hunger 1 a second) and does not multiply it; the lily pond, the kelp and the swamp
      // do. His sentence, literally: the water plants perpetuate life.
      if (w.R.flags.breedWhereFed && sp.diet === 'filter' && feedAt(w, tileOf(w, e)) < B.filterBreedFeed) return false;
      // Design 19 G3.6 (CIRCLE-OF-LIFE L6): a meat eater pairs only where there is prey enough for one more.
      if (w.R.flags.preyPerHead && sp.diet === 'carn' && !preyForAnother(w, e)) return false;
      return put(w, 30);
    },
    act(w, e) { goalEnt(w, e, G_MATE, see(w, e, P_MATE)); } },
  // Design 15 B3. These sit under eating and above idling, and they are off the moment anything dangerous is
  // about: looking after each other is what a creature does when there is nothing else to do.
  { id: B_FEED, max: 28, // full, and a hungry little one of its own kind near by: it passes a meal across
    score(w, e) {
      const E = w.E, C = w.R.care;
      if (!w.R.flags.care || w.perc.bad >= 0 || E.baby[e] || E.hunger[e] > C.feedFed) return false;
      return nearest(w, e, kinScan(w, e, C.scan), fLittleOne) >= 0 ? put(w, 28) : false;
    },
    act(w, e) { goalEnt(w, e, G_CARE, nearest(w, e, kinScan(w, e, w.R.care.scan), fLittleOne)); } },
  { id: B_SHARE, max: 26, // carrying food, and somebody of its own kind much hungrier: it hands it over
    score(w, e) {
      const E = w.E, C = w.R.care;
      if (!w.R.flags.share || w.perc.bad >= 0 || E.carry[e] !== 1) return false;
      return nearest(w, e, C.scan, fHungrier) >= 0 ? put(w, 26) : false;
    },
    act(w, e) { goalEnt(w, e, G_CARE, nearest(w, e, w.R.care.scan, fHungrier)); } },
  { id: B_STAY, max: 24, // one of its own kind badly hurt near by: it stands with them rather than wandering off
    score(w, e) {
      const E = w.E, C = w.R.care;
      // Only one that has eaten recently can afford to stand about: "not starving yet" was enough to hold a
      // whole wolf pack beside a starving pack-mate until they all went the same way (balance gate, 20 Sep).
      if (!w.R.flags.stay || !w.C.S[E.kind[e]].sociable || w.perc.bad >= 0 || E.hunger[e] > C.playFull) return false;
      return nearest(w, e, kinScan(w, e, C.stayScan), fHurtKin) >= 0 ? put(w, 24) : false;
    },
    act(w, e) {
      goalEnt(w, e, G_CARE, nearest(w, e, kinScan(w, e, w.R.care.stayScan), fHurtKin));
      w.E.think[e] = w.R.care.playSec; // it stands a while, then looks again
    } },
  // The village (design 14 §7 item 13), all below mating and above idling: a person joins a flag it can see,
  // takes the one job that is posted, and carries food to the flag. Nothing here is above eating or fleeing, so a
  // villager still runs from a wolf and still goes to eat.
  { id: B_BUILD, max: 24,
    score(w, e) {
      const E = w.E, vg = w.vg;
      if (vg.site < 0) return false;
      if (!E.vill[e] && !canFound(w, e)) return false; // (while a village is being founded, anybody near may plant its flag)
      if (vg.worker && vg.worker !== w.slotH[e]) return false;
      return put(w, 24);
    },
    act(w, e) {
      const E = w.E, vg = w.vg, i = vg.site;
      vg.worker = w.slotH[e];
      E.goalKind[e] = G_BUILD; E.goalX[e] = (i % w.cols) * w.T + 4; E.goalY[e] = ((i / w.cols) | 0) * w.T + 6; E.goalRun[e] = 0;
    } },
  { id: B_GATHER, max: 22,
    score(w, e) {
      const E = w.E, V = w.R.village;
      if (!E.vill[e] || w.vg.store >= V.storeMax) return false;
      if (E.carry[e] === 1) return put(w, 22);
      return see(w, e, P_FOOD) ? put(w, 22) : false;
    },
    act(w, e) {
      const E = w.E;
      if (E.carry[e] === 1) { const f = struct(w, w.vg.flag); if (!f) return; E.goalKind[e] = G_STORE; E.goalX[e] = f.tx * w.T + 4; E.goalY[e] = f.ty * w.T + 6; E.goalRun[e] = 0; return; }
      const food = see(w, e, P_FOOD);
      if (food) { E.goalKind[e] = G_FETCH; E.goalA[e] = food; }
    } },
  { id: B_JOIN, max: 25,
    score(w, e) {
      const E = w.E, V = w.R.village;
      if (E.kind[e] !== 'human' || E.vill[e] || !w.vg.flag) return false;
      const f = struct(w, w.vg.flag);
      if (!f) return false;
      const dx = E.x[e] - (f.tx * w.T + 4), dy = E.y[e] - (f.ty * w.T + 4);
      // Near the flag, or simply standing on the ground that was painted for the village: the paint is the
      // invitation, however big the child made it.
      if (dx * dx + dy * dy > V.joinScan * V.joinScan && !(w.R.flags.villageFounds && onClaim(w, e))) return false;
      return folk(w) < maxFolkOf(w) ? put(w, 25) : false;
    },
    act(w, e) {
      const E = w.E, f = struct(w, w.vg.flag);
      if (!f) return;
      E.goalKind[e] = G_JOIN; E.goalX[e] = f.tx * w.T + 4; E.goalY[e] = f.ty * w.T + 6; E.goalRun[e] = 0;
    } },
  // Design 17: an errand. A row sent it somewhere (reactions.js `visit`, and `follow` towards a thing), and it goes
  // there and stands a moment, unless anything at all matters more: it scores under eating, mating and every kind of
  // work, and it is off the moment something dangerous is about. When the danger has gone it picks the errand up
  // again if there is still time on it, which is what a flock scattered on its way to the pond ought to do.
  { id: B_ERRAND, max: 22,
    score(w, e) { return w.R.flags.errands && w.E.errT[e] > 0 && w.perc.bad < 0 ? put(w, 22) : false; },
    act(w, e) {
      const E = w.E, dx = E.errX[e] - E.x[e], dy = E.errY[e] - E.y[e];
      if (dx * dx + dy * dy < 36) { E.goalKind[e] = 0; E.think[e] = Math.min(E.errT[e], w.R.ai.think * 2); return; } // there: it stands a moment
      E.goalKind[e] = G_MOVE; E.goalX[e] = E.errX[e]; E.goalY[e] = E.errY[e]; E.goalRun[e] = 0;
    } },
  // 21, not design 15 B3's 12: the engine gives whatever a creature is already doing a +10 so it does not dither,
  // and an idling creature therefore scores 20. 12 could never beat that, so play would only ever have happened
  // in the one tick after a goal ended. 21 is the same intent — above idling, below every kind of work.
  { id: B_PLAY, max: 21, // fed, safe, and one of its own kind to stand with: the sign that all is well
    score(w, e) {
      const E = w.E, C = w.R.care;
      if (!w.R.flags.care || w.perc.bad >= 0 || E.hunger[e] > C.playFull) return false;
      // In the mood only now and then, each creature on its own clock. Without this a fed hunter plays instead
      // of wandering, never finds prey again and starves where it stands: the balance gate went from 16 seeds
      // keeping both species to 7 (measured 20 Sep, 206 kills without play against 97 with it).
      if ((w.tick + E.id[e] * 37) % C.playEvery >= C.playFor) return false;
      return nearest(w, e, kinScan(w, e, C.scan), fPlaymate) >= 0 ? put(w, 21) : false;
    },
    act(w, e) {
      goalEnt(w, e, G_CARE, nearest(w, e, kinScan(w, e, w.R.care.scan), fPlaymate));
      w.E.think[e] = w.R.care.playSec; // a game lasts a few seconds, then it thinks again
    } },
  { id: B_IDLE, max: 10, // nothing to do: stand a while or wander (enemies always wander)
    score(w) { return put(w, 10); },
    act(w, e) {
      const E = w.E, A = w.R.ai, sp = w.C.S[E.kind[e]];
      if (E.carry[e] === 2) E.carry[e] = 0; // nothing left to put out: the water goes on the ground (15 B3)
      // Design 15 B2: in a crowd of its own kind, a solitary creature goes off on its own.
      if (dial(w, e, D_SOCIABLE) < 0 && kinAround(w, e) > w.R.dials.crowd) { wander(w, e); return; }
      if (sp.enemy) { wander(w, e); return; }
      const chance = sp.ally ? A.allyIdleChance : A.idleChance, t = sp.ally ? A.allyIdleThink : A.idleThink;
      // Design 15 B3: a hungry creature with nothing in sight ranges rather than standing about. Without this a
      // wolf that has looked after its cub and found no sheep near by simply waits where it is until it starves,
      // which is what B3's behaviours turned into a habit (the balance gate saw it).
      if (w.R.flags.roam && E.hunger[e] > w.R.needs.hungry) { wander(w, e); return; }
      if (w.rng.float() < chance) { E.goalKind[e] = 0; E.think[e] = rnd(w, t[0], t[1]); }
      else wander(w, e);
    } },
];
const HYSTERESIS = 10;
// The human a guardian stays with: for healers the nearest hurt one within 300 px, else the nearest within 400.
function guardHuman(w, e) {
  let h = w.C.S[w.E.kind[e]].heals ? see(w, e, P_HURT) : -1;
  if (h < 0) h = see(w, e, P_HUMAN);
  return h;
}

// Design 14 §6: a blocked attack shows. A creature that would go for a guarded one close by (a person under Safe, a pet
// under Pets safe, within rules.harm.balkRadius), and is hostile or hungry enough to, balks instead of ignoring it:
// "?" over it (one at a time), then it wanders off. It never sets out after one (01: under Safe the hunt reads as ignore).
// Who it would have gone for, or -1 (design 18 E5: the one it balked at is told, so a village can learn from it).
function balkTarget(w, e) {
  const E = w.E, sp = w.C.S[E.kind[e]];
  if (!(sp.enemy || sp.hunts === 'all' || E.hunger[e] > w.R.needs.hungry)) return -1;
  return nearest(w, e, w.R.harm.balkRadius, fBalk);
}
const fBalk = (w, a, b) => huntsKind(w, a, b) && effect(w, b, SRC.attack) === BLOCK;

// e: the deciding creature's slot.
export function decide(w, e) {
  const E = w.E, sp = w.C.S[E.kind[e]];
  E.think[e] = w.R.ai.think;
  if (sp.ufo) { ufo(w, e); return; }
  if (w.C.canBalk[w.C.kid[E.kind[e]]] && (w.safe || w.petsSafe) && E.goalKind[e] !== G_ATTACK) { const t = balkTarget(w, e); if (t >= 0) { balk(w, e, t); return; } }
  const P = w.perc;
  P.think++;
  // A row set off from here may take this very creature's goal (a rabbit that has seen a giant runs). It is in the
  // middle of deciding, so whatever it picked below would overwrite that one step later: the rabbit set off at a
  // wander TOWARDS the giant. If a verb took its goal, that is its decision for this think (design 17).
  const RX = w.rx;
  RX.thinker = e; RX.took = false;
  reactWhile(w, e); // design 14 §5: `while` rows are re-checked on the wearer's think tick and nowhere else
  // Design 18 A5: a sleeping creature notices nobody (everybody else still notices IT, on their own think), but
  // what it is WEARING goes on working: a lantern in a sleeping hand still keeps the undead off.
  const naps = w.R.flags.sleeps && asleep(w, e);
  if (!naps) reactMeet(w, e); // who it has noticed standing near it (the seventh trigger)
  RX.thinker = -1;
  if (RX.took && w.R.flags.pokes) return;
  P.bad = badOne(w, e);
  // ITS EYES STAY OPEN (the law: a blind walk is a cull). The threat scan above ran exactly as it does awake, and
  // it wakes when it WOULD RUN — B_FLEE's own test, so a sheep is up and running before the wolf arrives while a
  // goblin sleeps through a villager it was never afraid of — or when it is hungry. Otherwise it stays where it
  // is: no grazing, no herding, no wandering.
  if (naps) {
    const run = P.bad >= 0 && !(brave(w, e, P.bad) && reach(w, e, P.bad));
    if (!run && E.hunger[e] <= w.R.needs.hungry) { E.goalKind[e] = 0; return; } // (0 is G_NONE: ents.js)
    wake(w, e, false);
  }
  // Behaviours in order of the most they can score; stop once none left could beat the best (a later one
  // could still be the current one, +10). Equal scores keep the earlier one: the prototype's order.
  const cur = E.beh[e];
  let best = -1, pick = null;
  for (let k = 0; k < BEHAVIOURS.length; k++) {
    const b = BEHAVIOURS[k];
    if (best >= b.max + HYSTERESIS) break;
    if (E.calm[e] > 0 && (b.id === B_FIGHT || b.id === B_HUNT || b.id === B_RAID)) continue; // peaceful (14 §5)
    if (!b.score(w, e)) continue;
    let s = P.sc[0];
    if (b.id === cur) s += HYSTERESIS;
    if (s > best) { best = s; pick = b; }
  }
  E.beh[e] = pick.id;
  pick.act(w, e);
  if (pick.id !== cur) why(w, e, pick.id);
}

// Design 14 §4: a creature that changes what it is doing for a reason shows the reason (a story record, output only): the
// threat it flees, hunger, night or its wounds (going home), love.
function why(w, e, b) {
  const E = w.E, W = w.C.whyIcon, x = E.x[e], y = E.y[e];
  if (b === B_FLEE) { const bad = w.perc.bad; story(w, STI.fled, x, y, e, bad, -1, bad >= 0 ? kindIcon(w, bad) : NO, NO, NO, null); }
  else if (b === B_EAT || b === B_HUNT) story(w, STI.hungry, x, y, e, -1, -1, W.hungry, NO, NO, null);
  else if (b === B_SHELTER) story(w, STI.shelter, x, y, e, -1, -1, isNight(w) ? W.night : W.hurt, NO, NO, null);
  else if (b === B_MATE) story(w, STI.love, x, y, e, -1, -1, W.love, NO, NO, null);
  // Design 15 B3: a game, told when it starts rather than on every heart.
  else if (b === B_PLAY) { const o = ent(w, E.goalA[e]); story(w, STI.play, x, y, e, o, -1, kindIcon(w, e), W.love, o >= 0 ? kindIcon(w, o) : NO, null); }
}

// A UFO (keep exactly): carrying someone, fly to a random point; cooling down, wander; else go for the
// nearest human not in the air, anywhere within 600 px.
function ufo(w, e) {
  const E = w.E, R = w.R;
  if (E.cargo[e]) {
    if (!E.goalKind[e]) goalMove(w, e, rnd(w, R.ufo.cargoMargin, w.W - R.ufo.cargoMargin), rnd(w, R.ufo.cargoMargin, w.H - R.ufo.cargoMargin), 1);
    return;
  }
  if (E.abCd[e] > 0) { wander(w, e); return; }
  const P = w.perc;
  P.think++;
  const h = see(w, e, P_GROUNDED);
  if (h >= 0) { goalEnt(w, e, G_ABDUCT, h); return; }
  wander(w, e);
}
