/* Bike physics + AI. Version 2: the back wheel slides, a clean landing pushes, a bad one wobbles (numbers in feel.js). */
/* PHYS_V: the physics version every record is stamped with (v1.8). Bump it in the same change as any physics number, so a
   lap from older physics is never compared with, raced as a ghost against or beaten by a lap from newer physics. */
export const PHYS_V = 4;
import { S, popup } from './state.js';
import { nearestIdx } from './track.js';
import { roost, landing, sparks, splash } from './fx.js';
import { groundOf, locate, dropAt, liftUnder, logUnder, shortState, aim } from './worlds.js';
import { FEEL, shake, airStep } from './feel.js';
import { say } from './audio.js';

export function makeBike(opts) {
  return Object.assign({
    ride: 'pup', gear: null, x: 0, y: 0, heading: 0, speed: 0, z: 0, vz: 0,
    steer: 0, throttle: 0, brake: 0,
    lap: 0, idx: 0, finished: false, finishTime: 0,
    nitro: 0, nitroT: 0, cash: 0, style: 0, air: 0,
    lapStart: 0, bestLap: Infinity,
    isAI: false, skill: 1, look: 26, name: 'You', color: '#e23b2e', plate: 7,
    lastRampF: -1, dustT: 0, landT: 0,
    slip: 0, wob: 0, pushT: 0, pushV: 0, sq: 0, sqK: 1, lean: 0, mud: 0, vz0: 0, wt: 0,
    line: -1, si: 0, fallT: 0, safeT: 0, use: true,
  }, opts);
}

/* ---------- the far worlds: things under the wheels ---------- */
const used = (b, n) => { if (b.isAI || b.lastUse === n && S.race.t - (b.useT || -9) < 1.2) { b.useT = S.race.t; return; } b.lastUse = n; b.useT = S.race.t; b.m_thing = (b.m_thing || 0) + 1; };
const throwUp = (b, vz, push) => { b.vz = b.vz0 = vz; b.z = 0.01; b.air = 0; b.pushT = 0.9; b.pushV = push; };
function hazards(b, near, zone) {
  const T = S.track, t = S.race.t; if (b.safeT > 0 || b.z > 0) return;
  if (near.line >= 0) { const sh = T.shorts[near.line]; if (sh.lip >= 0 && near.si >= sh.lip - 1 && near.si <= sh.lip + 1 && b.speed > 120) { const k = T.world.kick || 1; throwUp(b, Math.min(430, b.speed * 0.95) * k, 60); used(b, 'gap'); if (!b.isAI) say('launch', b.speed / 300); return; }
    if (near.t > 0.45 && near.t < 0.6 && shortState(sh, t) === 'open') used(b, 'short' + near.line); }
  const l = T.lifts.length && liftUnder(b); if (l) { throwUp(b, l.kind === 'vent' ? 470 : 400, 90); b.thrown = 1; b.speed = Math.max(b.speed, 250); used(b, 'lift' + l.i); if (!b.isAI) { say(l.kind === 'vent' ? 'steam' : 'clank', 0.9); popup(b.x, b.y - 30, l.kind === 'vent' ? 'UP YOU GO' : 'OVER THE JUNK', '#F6C928'); } return; }
  if (T.logs.length && logUnder(b) && !(b.logT > t)) { b.logT = t + 1; b.speed *= 0.55; b.wob = FEEL.wobble; b.wt = 0; if (!b.isAI) { say('hit', 0.8); shake.add(FEEL.shakeHit); popup(b.x, b.y - 30, 'BONK', '#D8392B'); } }
  const d = dropAt(b, near, zone); if (d) { b.fallT = b.fall0 = 0.95; b.back = d; b.speed *= 0.3; b.pushT = 0; b.wob = 0; b.nitroT = 0; b.z = 0; if (!b.isAI) { b.m_falls = (b.m_falls || 0) + 1; say('fall', 1); shake.add(FEEL.shakeHit); popup(b.x, b.y - 30, d.kind === 'gap' && b.air < 0.05 ? 'TOO SLOW' : 'OOPS', '#D8392B'); } if (d.kind !== 'edge') splash(b, T.world.id); }
}
function falling(b, dt) {
  if (b.safeT > 0) b.safeT -= dt; if (!(b.fallT > 0)) return false; const T = S.track;
  b.fallT -= dt; b.x += Math.cos(b.heading) * b.speed * dt; b.y += Math.sin(b.heading) * b.speed * dt; b.speed *= Math.exp(-3 * dt);
  if (b.fallT <= 0) { const d = b.back, P = d.sh && !d.main ? d.sh.pts : T.pts, i = d.sh && d.main ? Math.round(d.sh.ia + d.i / d.sh.n * (d.sh.ib - d.sh.ia)) : d.i, n = P.length, p = P[i], q = P[Math.min(n - 1, i + 3)] === p ? P[i - 3] : P[(i + 3) % n];
    b.x = p[0]; b.y = p[1]; b.heading = d.sh && !d.main && i + 3 >= n ? Math.atan2(p[1] - P[i - 3][1], p[0] - P[i - 3][0]) : Math.atan2(q[1] - p[1], q[0] - p[0]);
    b.line = d.sh && !d.main ? d.sh.k : -1; b.si = d.sh && !d.main ? i : 0; b.idx = b.line >= 0 ? Math.round(d.sh.ia + i / d.sh.n * (d.sh.ib - d.sh.ia)) % T.N : i; b.speed = 210; b.slip = 0; b.z = 0; b.fallT = 0; b.safeT = 1.1; b.lastRampF = T.frac(b.idx); if (!b.isAI) say('back', 0.7); }
  return true;
}

export function updateBike(b, dt) {
  const { track, race } = S;
  if (b.landT > 0) b.landT -= dt;
  if (b.sq > 0) b.sq -= dt;
  b.lean += (b.steer - b.lean) * (1 - Math.exp(-14 * dt));
  if (b.finished) { b.throttle = 0.45; } // cruise after finish
  const st = b.stats;
  const W = track.world, near = nearestIdx(b.x, b.y, b.idx); if (W) { if (falling(b, dt)) return; locate(b, near); b.line = near.line; b.si = near.si; }
  const zoneI = near.line >= 0 ? null : track.zoneInfo(track.frac(b.idx)), zone = zoneI ? zoneI.type : null; track.zoneNow = zoneI;
  const off = near.dist > (W ? near.hw : track.width / 2);
  const gr = W ? groundOf(b, near, zone, st.grip) : null, grav = W && W.g || 1150;
  b.flip = zone === 'flip' && b.z <= 0;
  if (!b.isAI && b.z <= 0) {
    if (off) b.m_offtrack = true;
    if (zone === 'sand') b.m_sandThisLap = true;
  }

  // target speed
  let top = st.top, accel = st.accel;
  if (b.nitroT > 0) { top *= 1.55; accel *= 1.7; b.nitroT -= dt; }
  let envMul = 1;
  if (b.z <= 0) {
    if (off)                envMul = Math.max(0.36, Math.min(0.98, 0.50 + (st.grip - (st.rideMud || 0) * .7) * 1.1));
    else if (zone === 'mud' || zone === 'sand') envMul = Math.max(0.42, Math.min(1, 0.60 + st.grip * 1.2));
  }
  if (gr) { if (b.z <= 0) { envMul *= gr.top; if (gr.boost && !(b.pushT > 0.5)) { b.pushT = 0.95 * (1 + (st.sure || 0) * 0.8); b.pushV = 190; b.speed = Math.min(top * 1.5, b.speed + 95); if (!b.isAI) say('boost', 0.8); used(b, 'boost'); }
      if (gr.carry) { const i = near.idx, q = track.normals[i]; b.x += q[1] * gr.carry * dt; b.y -= q[0] * gr.carry * dt; if (gr.carry > 0) used(b, 'belt'); } } hazards(b, near, zone); if (b.fallT > 0) return; }
  // a clean landing: a short push past the top speed. A bad one: a wobble that calms sooner with the bars held straight
  if (b.pushT > 0) { b.pushT -= dt; top += b.pushV; accel *= 2.2; }
  if (b.wob > 0) {
    b.wt += dt; top *= 1 - 0.14 * b.wob;
    if (b.z <= 0) b.heading += Math.sin(b.wt * FEEL.wobbleRate) * b.wob * FEEL.wobbleSwing * dt * Math.min(1, b.speed / 160);
    b.wob = Math.max(0, b.wob - (FEEL.wobbleFall * (1 + (st.calm || 0)) + (Math.abs(b.steer) < 0.25 ? FEEL.wobbleCalm : 0)) * dt);
  }
  if (b.z <= 0 && st.corner) top *= 1 + st.corner * Math.abs(b.steer);          // some rides carry their speed round a bend, long ones lose it there
  const target = b.throttle * top * envMul;

  if (b.speed < target) b.speed = Math.min(target, b.speed + accel * (b.z > 0 ? 0.25 : 1) * dt);
  else b.speed = Math.max(target, b.speed - (off ? 330 : 240) * dt);
  if (b.brake > 0 && b.z <= 0) b.speed = Math.max(0, b.speed - 520 * (1 + (st.brake || 0) * 0.5) * b.brake * dt);
  if (b.throttle === 0 && b.brake === 0) b.speed = Math.max(0, b.speed - 140 * (1 + b.stats.brake * 0.8) * dt);

  // steering (reduced in air, scaled with speed)
  const spdF = Math.min(1, b.speed / 140 + 0.15) * (0.6 + 0.4 * Math.min(1, 320 / Math.max(80, b.speed)));
  const airF = b.z > 0 ? FEEL.airSteer * (1 + (st.air || 0)) * (W && W.air || 1) : 1;
  const turn = b.steer * st.steer * spdF * airF * dt;
  b.heading += turn;
  // the back wheel steps out as the bike turns, and the tyres pull it back: less so in mud and sand, or held hard over
  b.slip -= b.speed * turn;
  const held = Math.abs(b.steer) > FEEL.slideHoldAt && b.speed > FEEL.slideHoldSpeed;
  const bite = b.z > 0 ? 2.2 : (held ? FEEL.gripHeld : FEEL.grip) * (0.9 + st.grip * 0.4) * (zone === 'mud' ? FEEL.gripWet : zone === 'sand' ? FEEL.gripSand : off ? FEEL.gripOff : 1) * (gr ? gr.grip : 1);
  b.slip *= Math.exp(-bite * (st.slide || 1) * dt);

  // corner scrub: hard steering bleeds speed; better brakes hold the line
  if (b.z <= 0 && b.speed > 120) {
    const hold = 1 - Math.min(0.6, (st.brake || 0) * 0.6);
    b.speed -= Math.abs(b.steer) * b.speed * 0.055 * hold * dt;
  }

  // ramps
  if (b.z <= 0 && zone === 'ramp' && b.speed > 140) {
    const f = track.frac(b.idx);
    if (Math.abs(f - b.lastRampF) > 0.03) {
      b.lastRampF = f;
      b.vz = b.vz0 = Math.min(430, b.speed * 0.95) * (W && W.kick || 1);
      if (!b.isAI) say('launch', b.speed / 300);
      b.z = 0.01;
      b.air = 0;
    }
  }
  if (b.z > 0) {
    b.vz -= grav * dt; b.z += b.vz * dt; b.air += dt;
    if (b.z <= 0) {
      b.z = 0;
      const N = track.N, sh = near.line >= 0 ? track.shorts[near.line] : null, A = sh ? sh.pts[Math.max(0, Math.min(near.si, sh.n - 7))] : track.pts[b.idx], B = sh ? sh.pts[Math.min(sh.n - 1, Math.max(0, Math.min(near.si, sh.n - 7)) + 6)] : track.pts[(b.idx + 6) % N], line = Math.atan2(B[1] - A[1], B[0] - A[0]);
      let off0 = b.heading - line; off0 = Math.abs(Math.atan2(Math.sin(off0), Math.cos(off0)));
      const lim = FEEL.crooked * (W && W.crooked || 1) * (1 + (st.sure || 0)), heavy = b.vz < -330 && st.land < 0.6 && !b.thrown, askew = off0 > lim, hard = heavy || askew, step = airStep(b.air);
      if (heavy) b.speed *= (0.55 + st.land * 0.35);
      else if (askew) b.speed *= FEEL.crookedLoss + (1 - FEEL.crookedLoss) * Math.min(1, st.land) * 0.5;
      b.thrown = 0;
      b.landT = 0.28;                     // suspension-compressed sprite pose
      b.sq = FEEL.squashT; b.sqK = 0.7 + step * 0.2;
      if (hard) { b.wob = FEEL.wobble; b.wt = 0; b.pushT = 0; }
      else if (b.throttle > 0.3) { b.pushT = FEEL.pushT * (1 + (st.push || 0)); b.pushV = Math.min(FEEL.pushMax, FEEL.pushBase + FEEL.pushAir * b.air) * (W && W.push || 1) * (1 + (st.sure || 0) * 0.5); b.speed += b.pushV * 0.5; }
      b.mud = Math.min(0.9, b.mud + (hard ? 0.18 : 0.07));
      landing(b, b.isAI ? FEEL.dust[step] * 0.6 : FEEL.dust[step], hard, zone);
      if (!b.isAI) { shake.add(FEEL.shakeLand[step] + (hard ? FEEL.shakeHard : 0)); say(hard ? 'rough' : 'land', 0.45 + step * 0.2); if (!hard && b.pushT > 0) say('push', 0.5 + step * 0.17); }
      if (!b.isAI) {
        const pts = Math.round(b.air * 22 + (hard ? 0 : 12));
        b.style += pts;
        b.m_airtime = (b.m_airtime || 0) + b.air;
        if (!hard) b.m_cleanJumps = (b.m_cleanJumps || 0) + 1;
        popup(b.x, b.y - 30, (hard ? 'ROUGH +' : 'CLEAN +') + pts, hard ? '#D8392B' : '#F6C928');
      }
      b.vz = 0; if (W) { hazards(b, near, zone); if (b.fallT > 0) return; }
    }
  }

  // roost off the back wheel: more on the gas, more in a slide, wet clods in mud
  b.dustT -= dt;
  const skid = Math.abs(b.slip);
  if (b.z <= 0 && b.speed > 70 && b.dustT <= 0) {
    const loose = zone === 'mud' || zone === 'sand';
    roost(b, 0.35 + b.throttle * 0.35 + (loose ? 0.6 : 0) + Math.min(1, skid / 90) * 0.9, zone, Math.max(-1, Math.min(1, b.slip / 90)));
    b.dustT = (b.isAI ? 0.13 : 0.075) * (skid > FEEL.slipRoost || loose ? 0.6 : 1);
  }
  if (b.mud > 0 && zone !== 'mud') b.mud = Math.max(0, b.mud - (0.012 + (st.wipe || 0) * 0.05) * dt);      // it dries and drops off, sooner with a wipe
  if (zone === 'mud' && b.z <= 0 && b.speed > 60) b.mud = Math.min(0.9, b.mud + 0.5 * dt);
  // a rival's roost lands on whoever follows close
  for (const o of S.bikes) if (o !== b && o.speed > 140 && o.z <= 0) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy); if (d < 95 && dx * Math.cos(o.heading) + dy * Math.sin(o.heading) > d * 0.8) b.mud = Math.min(0.9, b.mud + 0.12 * dt); }

  // integrate
  b.x += (Math.cos(b.heading) * b.speed - Math.sin(b.heading) * b.slip) * dt;
  b.y += (Math.sin(b.heading) * b.speed + Math.cos(b.heading) * b.slip) * dt;
  b.x = Math.max(10, Math.min(1590, b.x));
  b.y = Math.max(10, Math.min(890, b.y));

  // progress & laps
  const prevIdx = b.idx;
  b.idx = near.idx;
  const N = track.N;
  if (prevIdx > N - 70 && b.idx < 70 && !b.finished) {
    b.lap++;
    if (!b.isAI) {
      const lapT = race.t - b.lapStart;
      if (b.lap >= 2 && lapT < b.bestLap) { b.bestLap = lapT; b.bestLapStream = b.lapStream; }
      b.lapStream = [];
      if (b.lap >= 2 && !b.m_sandThisLap) b.m_cleanSandLap = true;
      b.m_sandThisLap = false;
      if (b.lap === race.laps) {
        // entering the final lap — remember position for the comeback medal
        b.m_finalLapPos = racePositions().indexOf(b) + 1;
      }
      b.lapStart = race.t;
      if (track.hasShiftZones) track.shiftZones(b.lap);
    }
    if (b.lap > race.laps) {
      b.finished = true; b.finishTime = race.t;
      race.finishOrder.push(b);
      if (b === S.bikes[0]) { race.over = true; race.pauseAfter = 2.4; }
    }
  } else if (prevIdx < 70 && b.idx > N - 70) {
    b.lap = Math.max(0, b.lap - 1); // crossed backwards
  }

  // golden sprocket — player only, one per race
  if (!b.isAI && b.z <= 0 && race.golden && race.golden.active) {
    const g = race.golden;
    if ((g.x - b.x) ** 2 + (g.y - b.y) ** 2 < 30 * 30) {
      g.active = false;
      b.goldenCash = (b.goldenCash || 0) + S.DATA.economy.golden.value;
      popup(g.x, g.y, 'GOLDEN +' + S.DATA.economy.golden.value, '#F6C928');
      sparks(g.x, g.y, 16, '#F6C928'); say('gold', 1);
    }
  }

  // pickups (player + AI can take nitro; only player takes cash)
  if (b.z <= 0 && race.active) {
    for (const p of track.pickups) {
      if (!p.active) { continue; }
      const d = (p.x - b.x) ** 2 + (p.y - b.y) ** 2;
      if (d < 26 * 26) {
        if (p.type === 'cash') {
          if (!b.isAI) {
            const EC = S.DATA.economy;
            const amt = Math.round((EC.pickupCash[0] + Math.floor(Math.random() * (EC.pickupCash[1] - EC.pickupCash[0]))) * (1 + (st.cash || 0)));
            b.cash += amt; b.m_pickupsTaken = (b.m_pickupsTaken || 0) + 1;
            popup(p.x, p.y, '+' + amt, '#E3BE62');
            sparks(p.x, p.y, 8, '#E3BE62'); say('cog', 1);
            p.active = false; p.timer = 9;
          }
        } else {
          b.nitro = Math.min(6, b.nitro + 1);
          if (!b.isAI) {
            b.m_nitroGrabs = (b.m_nitroGrabs || 0) + 1;
            b.m_pickupsTaken = (b.m_pickupsTaken || 0) + 1;
            popup(p.x, p.y, 'NITRO +1', '#A9CFDA');
            sparks(p.x, p.y, 8, '#D8392B'); say('can', 1);
          }
          p.active = false; p.timer = 9;
        }
      }
    }
  }
}

export function updateAI(b, dt) {
  const { track } = S;
  const N = track.N;
  const look = Math.round(9 + b.speed * 0.035);
  const ti = (b.idx + look) % N;
  if (track.world && b.useLap !== b.lap) { b.useLap = b.lap; b.use = b.useAll != null ? b.useAll : Math.random() < 0.25 + (b.skill || 0.8) * 0.45; }
  const tp = track.world && aim(b, look) || track.pts[ti];
  let want = Math.atan2(tp[1] - b.y, tp[0] - b.x);
  let dh = want - b.heading - Math.atan2(b.slip, Math.max(80, b.speed)) * 0.6;   // aims the way it travels, not the way it points
  while (dh > Math.PI) dh -= 2 * Math.PI;
  while (dh < -Math.PI) dh += 2 * Math.PI;
  b.steer = Math.max(-1, Math.min(1, dh * 2.1));

  // corner-aware throttle: measure curvature ahead
  const far = Math.round(24 + b.speed * 0.08), sh = b.line >= 0 ? track.shorts[b.line] : null, road = k => { if (!sh) return track.pts[(b.idx + k) % N]; const j = b.si + k; return j < sh.n ? sh.pts[j] : track.pts[(sh.ib + j - sh.n) % N]; };
  const a1 = road(0), a2 = road(16), a3 = road(far);
  const h1 = Math.atan2(a2[1] - a1[1], a2[0] - a1[0]);
  const h2 = Math.atan2(a3[1] - a2[1], a3[0] - a2[0]);
  let turn = Math.abs(h2 - h1); if (turn > Math.PI) turn = 2 * Math.PI - turn;
  const cornerMul = Math.max(0.55, 1 - turn * 0.6);
  // mild rubber-band vs player
  const player = S.bikes[0];
  const gap = ((player.lap * N + player.idx) - (b.lap * N + b.idx)) / N;
  const rb = (b.lap - 1 + b.idx / N) / (S.race.laps || 3) > 0.8 ? 1 : Math.max(0.92, Math.min(1.06, 1 + gap * (gap < 0 ? 0.3 : 0.12)));   // a little help either way, none near the flag
  b.throttle = Math.min(1, b.skill * cornerMul * rb + 0.06);
  b.brake = (turn > 1.3 && b.speed > 270) ? 0.6 : 0;

  if (b.nitro > 0 && b.nitroT <= 0 && turn < 0.18 && Math.random() < 0.006) { b.nitro--; b.nitroT = 1.5 * (1 + (b.stats.burn || 0)); }
}

export function bikeCollisions() {
  const bikes = S.bikes;
  for (let i = 0; i < bikes.length; i++) for (let j = i + 1; j < bikes.length; j++) {
    const a = bikes[i], c = bikes[j];
    if (a.z > 0 || c.z > 0 || a.fallT > 0 || c.fallT > 0 || a.safeT > 0 || c.safeT > 0) continue;
    if (S.track.onBridge && S.track.onBridge(a.idx) !== S.track.onBridge(c.idx)) continue;
    const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy);
    if (d > 0 && d < 26) {
      const ma = (a.stats && a.stats.mass) || 1, mc = (c.stats && c.stats.mass) || 1, pa = (26 - d) * mc / (ma + mc), pc = (26 - d) * ma / (ma + mc), ux = dx / d, uy = dy / d;   // the light one moves more
      a.x -= ux * pa; a.y -= uy * pa; c.x += ux * pc; c.y += uy * pc;
      a.speed *= 1 - 0.06 * mc / (ma + mc); c.speed *= 1 - 0.06 * ma / (ma + mc);
      const rel = Math.abs(a.speed - c.speed);
      if (rel > 150) {
        // hard hit: the slower bike takes an extra knock, armor absorbs it
        const slow = a.speed < c.speed ? a : c;
        const tough = (slow.stats && slow.stats.tough) || 0;
        slow.speed *= 0.82 + Math.min(0.15, tough * 0.12);
      }
      if (rel > 120) { sparks((a.x + c.x) / 2, (a.y + c.y) / 2, 6, '#F6C928'); if (!a.isAI) { shake.add(FEEL.shakeHit); say('hit', Math.min(1, rel / 220)); } }
    }
  }
}

export function racePositions() {
  const N = S.track.N;
  return S.bikes.slice().sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1; if (b.finished) return 1;
    return (b.lap * N + b.idx) - (a.lap * N + a.idx);
  });
}
