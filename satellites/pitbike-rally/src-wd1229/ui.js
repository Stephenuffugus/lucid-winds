/* Screens: menu, circuit/track select (variants, medals, fees, featured),
   garage (10 slots, wear/repair, rotating stock), results.
   Circular import with race.js is fine — all cross-calls happen at runtime. */
import { TT_ORDER, S, bikeStats, statPct, fmtTime, partById, configKey, circuitUnlocked, circuitMedalCount, seasonById, seasonUnlocked, seasonStandings, seasonPlace } from './state.js';
import { startRace, dailyFeatured, installDailyTrack, dailyTrackIndex, dailyNumber, titleFor, nextTitle } from './race.js';
import { saveNow } from './save.js';
import { audioInit, audioRace, say } from './audio.js';
import { partWear, repairCost, repairPart, repairAll, repairAllCost, rotatingStock, racesUntilRestock } from './shop.js';
import { VARIANTS, catmull } from './track.js';
import { GROUNDS, rngOf } from './dirt.js';
import { ART_V } from './sprites.js';
import { applyCtl } from './input.js';
import { ridden, RIDES, SUITS, rideById, rideOwned } from './rides.js'; import { rideThumbs } from './ridesart.js';
import { drawRoad, places } from './roadmap.js'; import { WORLDS, worldNo } from './worlds.js';
import { drawShed, bindShed, giftCards, standFirst, podium } from './shed.js';

const screens = ['menu', 'tracks', 'garage', 'race', 'results', 'career'];
const MEDAL_ICON = { gold: '\ue008', silver: '\ue009', bronze: '\ue00a' };

/* wave 0704 art: medal PNGs (emoji fallback if the file is missing) and
   part-slot icons. Slot keys differ from icon names in three places. */
function medalImg(m, cls) {
  return '<img class="' + cls + '" src="assets/art/ui/ui_medal_' + m + '.png?v=' + ART_V + '" alt="' + m +
    '" onerror="this.replaceWith(\'' + MEDAL_ICON[m] + '\')">';
}
const PART_ICON_NAME = { tires: 'tire', susp: 'forks', gears: 'sprocket' };
function partIcon(slot, cls) {
  const n = PART_ICON_NAME[slot] || slot;
  return '<img class="' + cls + '" src="assets/art/ui/ui_part_' + n + '.png?v=' + ART_V + '" alt="" onerror="this.remove()">';
}

/* The delivered bike art is green; approximate the chosen paint with a CSS
   hue shift until tint-mask art lands (see docs/DESIGN.md §Art). */
const PAINT_FILTER = {
  green: 'none',
  red: 'hue-rotate(250deg) saturate(2) brightness(0.82)',
  blue: 'hue-rotate(130deg)',
  yellow: 'hue-rotate(315deg) saturate(1.6) brightness(1.05)',
  orange: 'hue-rotate(285deg) saturate(1.9) brightness(0.95)',
  purple: 'hue-rotate(175deg)',
  white: 'saturate(0.15) brightness(1.35)',
  black: 'saturate(0.25) brightness(0.55)',
  mint: 'hue-rotate(55deg) saturate(0.9)',
};

/* a small drawn map of a track for its card: the ground's colours, the dug line with its edges, the start and the jumps */
const MAPG = ['meadow','desert','meadow','canyon','stadium','swamp','prairie','storm','swamp','prairie','desert','ridge'];
const catmullOpen = P => { const o = [], g = i => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 8; j++) { const t = j / 8, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = m => .5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t); o.push([f(0), f(1)]); } o.push(P[P.length - 1]); return o; };
export function trackMap(c, t, ti) {
  const x = c.getContext('2d'), G = GROUNDS[ti < 12 ? MAPG[ti] : WORLDS[worldNo(ti) - 1].ground], W = c.width, H = c.height, P = catmull(t.pts, 14), xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), kx = (W - 46) / (x1 - x0), ky = Math.min((H - 46) / (y1 - y0), kx * 1.35), at = p => [(p[0] - (x0 + x1) / 2) * kx + W / 2, (p[1] - (y0 + y1) / 2) * ky + H / 2], r = rngOf(ti * 31 + 7), night = ti < 12 && MAPG[ti] === 'stadium';
  x.fillStyle = G.grass[0]; x.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { x.fillStyle = G.grass[1 + i % 2]; x.globalAlpha = 0.5; x.beginPath(); x.ellipse(r() * W, r() * H, 14 + r() * 34, 5 + r() * 9, 0, 0, 7); x.fill(); } x.globalAlpha = 1;
  const path = (dx, dy) => { x.beginPath(); P.forEach((p, i) => { const q = at(p); x[i ? 'lineTo' : 'moveTo'](q[0] + dx, q[1] + dy); }); x.closePath(); }; x.lineJoin = x.lineCap = 'round';
  path(3, 6); x.strokeStyle = 'rgba(23,18,14,.45)'; x.lineWidth = 25; x.stroke(); path(0, 0); x.strokeStyle = '#17120E'; x.lineWidth = 24; x.stroke(); x.strokeStyle = G.hi; x.lineWidth = 18; x.stroke(); path(1, 2.5); x.strokeStyle = G.dirt; x.lineWidth = 14; x.stroke();
  for (const sh of t.shorts || []) { const q = catmullOpen(sh.pts); x.beginPath(); q.forEach((p, i) => { const a = at(p); x[i ? 'lineTo' : 'moveTo'](a[0], a[1]); }); x.setLineDash([7, 8]); x.strokeStyle = '#17120E'; x.lineWidth = 11; x.stroke(); x.strokeStyle = '#F6C928'; x.lineWidth = 6; x.stroke(); x.setLineDash([]); }
  path(0, 1); x.strokeStyle = 'rgba(23,18,14,.35)'; x.lineWidth = 1.6; x.setLineDash([16, 7]); x.stroke(); x.setLineDash([]);
  const bar = (f, w, cols) => { const i = Math.floor(((f % 1) + 1) % 1 * P.length), a = at(P[i]), b = at(P[(i + 1) % P.length]), d = Math.atan2(b[1] - a[1], b[0] - a[0]); x.save(); x.translate(a[0], a[1]); x.rotate(d); for (let j = 0; j < 4; j++) { x.fillStyle = cols[j % 2]; x.fillRect(-w / 2, -10 + j * 5, w, 5); } x.strokeStyle = '#17120E'; x.lineWidth = 2; x.strokeRect(-w / 2, -10, w, 20); x.restore(); };
  for (const z of t.zones) if (/jump|table|ramp/.test(z.type || z.kind || '')) bar(z.a, 5, ['#D8392B', '#EFE3C6']); bar(0, 9, ['#17120E', '#EFE3C6']);
  if (night) { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#8a90ba'; x.fillRect(0, 0, W, H); }
}

function applyPaintToHeroes() {
  const f = PAINT_FILTER[S.G.color] || 'none';
  for (const id of ['menu-hero']) {
    const el = document.getElementById(id);
    if (el) el.style.filter = f;
  }
}

/* True fullscreen on phones: entering a race is a tap (user gesture), so we
   can hide the browser chrome then. Android/desktop only — iOS Safari has no
   element fullscreen on iPhone. Never inside the portal frame. */
export function tryAutoFullscreen() {
  if (window.SWS_EMBED || document.fullscreenElement) return;
  if (!window.matchMedia('(pointer: coarse)').matches) return;
  const el = document.documentElement;
  if (!el.requestFullscreen) return;
  el.requestFullscreen().then(() => {
    if (innerWidth > innerHeight && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { });
  }).catch(() => { });
}

export function setScreen(name) {
  S.currentScreen = name;
  for (const s of screens) {
    document.getElementById('scr-' + s).classList.toggle('show', s === name);
  }
  document.getElementById('hud').classList.toggle('show', name === 'race');
  document.getElementById('controls').classList.toggle('show', name === 'race');
  if (name === 'menu') renderMenu();
  if (name === 'tracks') renderTracks();
  if (name === 'garage') renderGarage(true);
  if (name === 'career') renderCareer();
}

export function renderMenu() {
  const G = S.G;
  document.getElementById('menu-wallet').textContent = G.wallet.toLocaleString() + ' \ue001';
  const medals = Object.values(G.medals).reduce((n, m) => n + m.length, 0);
  const cups = Object.values(G.trophies || {}).filter(p => p === 1).length;
  document.getElementById('menu-stats').textContent = !G.races ? '' :
    G.wins + ' wins · ' + G.races + ' races · ' + medals + ' medals · ' + (cups ? cups + (cups === 1 ? ' cup · ' : ' cups · ') : '') + G.earnings.toLocaleString() + '\ue001 earned';
  const cb = document.getElementById('btn-career');
  if (G.career) { const sea = seasonById(G.career.id); cb.textContent = 'CAREER \ue002 ' + sea.name.toUpperCase() + ' R' + Math.min(G.career.round + 1, sea.events.length); }
  else cb.textContent = 'CAREER \ue002';
  applyPaintToHeroes();
}

/* ═══ CAREER: seasons of rounds with points, a named rival who talks, a
   prize and a trophy at the end. Rounds are final (no retry), so the season
   is a story you ride once and can ride again for a better trophy. ═══ */
function rivalLine(sea, car) {
  if (!car || car.round === 0) return sea.rival.intro;
  return car.pts[0] >= car.pts[1] ? sea.rival.ahead : sea.rival.behind;
}
function standingsHtml(car) {
  return '<div class="standings">' + seasonStandings(car).map((r, i) =>
    '<div class="srow' + (r.you ? ' me' : '') + (r.rival ? ' rival' : '') + '"><span>' + (i + 1) + '. ' + r.name +
    (r.rival ? ' <em>rival</em>' : '') + '</span><b>' + r.pts + ' pts</b></div>').join('') + '</div>';
}
export function renderCareer() {
  const G = S.G;
  const wrap = document.getElementById('career-body');
  const SEA = S.DATA.seasons.seasons;
  document.getElementById('career-wallet').textContent = G.wallet.toLocaleString() + ' \ue001';
  wrap.innerHTML = '';
  const car = G.career;
  if (car) {
    const sea = seasonById(car.id);
    const done = car.round >= sea.events.length;
    const card = document.createElement('div');
    card.className = 'season-card active';
    if (!done) {
      const ev = sea.events[car.round];
      const t = S.DATA.tracks[ev[0]];
      card.innerHTML = '<span class="tnum">SEASON IN PROGRESS · ROUND ' + (car.round + 1) + ' OF ' + sea.events.length + '</span>' +
        '<span class="tname">' + sea.name + '</span>' +
        '<span class="tmeta">' + sea.sub + '</span>' +
        standingsHtml(car) +
        '<span class="rival-line">' + rivalLine(sea, car) + '</span>' +
        '<span class="tmeta">Next: <b>' + t.name + '</b> · ' + VARIANTS[ev[1]].label + ' · ' + t.laps + ' laps</span>' +
        '<div class="season-btns"><button class="plate-btn" data-round="1">START ROUND ' + (car.round + 1) + '</button>' +
        '<button class="ghost-btn" data-abandon="1">ABANDON SEASON</button></div>';
      card.querySelector('[data-round]').addEventListener('click', () => {
        audioInit(); tryAutoFullscreen();
        startRace(ev[0], ev[1], { career: true });
      });
      card.querySelector('[data-abandon]').addEventListener('click', () => {
        if (card.dataset.sure) { G.career = null; saveNow(); renderCareer(); return; }
        card.dataset.sure = '1'; card.querySelector('[data-abandon]').textContent = 'TAP AGAIN TO ABANDON';
      });
    } else {
      const place = seasonPlace(car);
      const share = S.DATA.seasons.prizeShare[place - 1] || 0;
      const prize = Math.round(sea.prize * share);
      const won = place === 1;
      card.innerHTML = '<span class="tnum">SEASON COMPLETE</span>' +
        '<span class="tname">' + sea.name + '</span>' +
        '<span class="res-place banner ' + (won ? 'p0' : 'p' + (place - 1)) + '" style="font-size:30px;text-align:left;">' +
        ['CHAMPION', '2nd overall', '3rd overall', '4th overall'][place - 1] + '</span>' +
        standingsHtml(car) +
        '<span class="rival-line">' + (won ? sea.rival.won : sea.rival.lost) + '</span>' +
        '<span class="tmeta">Season prize: <b>' + prize.toLocaleString() + ' \ue001</b>' + (won ? ' · trophy to the garage' : '') + '</span>' +
        '<div class="season-btns"><button class="plate-btn" data-collect="1">COLLECT ' + prize.toLocaleString() + ' \ue001</button></div>';
      card.querySelector('[data-collect]').addEventListener('click', () => {
        G.wallet += prize; G.earnings += prize;
        if (!G.trophies[sea.id] || place < G.trophies[sea.id]) G.trophies[sea.id] = place;
        G.career = null; saveNow(); renderCareer();
      });
    }
    wrap.appendChild(card);
    return;
  }
  for (const sea of SEA) {
    const open = seasonUnlocked(sea);
    const best = G.trophies[sea.id];
    const card = document.createElement('div');
    card.className = 'season-card' + (open ? '' : ' locked');
    const need = sea.unlock ? seasonById(sea.unlock).name : '';
    card.innerHTML = '<span class="tnum">' + sea.events.length + ' ROUNDS · PRIZE ' + sea.prize.toLocaleString() + ' \ue001' +
      (best ? ' · <b class="trophy">' + (best === 1 ? '\ue00e CHAMPION' : 'BEST ' + best + ['st', 'nd', 'rd', 'th'][best - 1]) + '</b>' : '') + '</span>' +
      '<span class="tname">' + sea.name + '</span>' +
      '<span class="tmeta">' + sea.sub + '</span>' +
      '<span class="rival-line">' + sea.rival.intro + '</span>' +
      (open ? '<div class="season-btns"><button class="plate-btn" data-start="1">' + (best ? 'RIDE IT AGAIN' : 'START SEASON') + '</button></div>'
            : '<span class="tmeta">\ue004 Finish the ' + need + ' first</span>');
    if (open) card.querySelector('[data-start]').addEventListener('click', () => {
      G.career = { id: sea.id, round: 0, pts: [0, 0, 0, 0], log: [] };
      saveNow(); renderCareer();
    });
    wrap.appendChild(card);
  }
}

function unlockedTrackList() {
  const out = [];
  for (const c of S.DATA.economy.circuits) {
    if (circuitUnlocked(c)) out.push(...c.tracks.filter(ti => ti < S.DATA.tracks.length));
  }
  return out;
}

function tryStart(ti, variant, featured) {
  audioInit();
  tryAutoFullscreen();
  const ok = startRace(ti, variant, { featured });
  if (!ok) flashWallet('tracks-wallet');
  else saveNow();
  return ok;
}

/* the stop that is nearest to opening, and what it takes, said in one line */
let stopAt = null, roadLay = null; window.addEventListener('resize', () => { if (S.currentScreen === 'tracks' && roadLay) roadLay(); });
export const showStop = ti => { stopAt = ti == null ? null : S.DATA.economy.circuits.findIndex(c => c.tracks.includes(ti)); if (stopAt < 0) stopAt = null; };
export const nextStop = () => { let best = null, need = 1e9; for (const c of S.DATA.economy.circuits) { if (circuitUnlocked(c)) continue; const from = S.DATA.economy.circuits.find(q => q.id === c.unlock.circuit), n = c.unlock.medals - circuitMedalCount(c.unlock.circuit) + (circuitUnlocked(from) ? 0 : 99); if (n < need) { need = n; best = c; } } return best; };
const nextWords = c => { const from = S.DATA.economy.circuits.find(q => q.id === c.unlock.circuit), n = c.unlock.medals - circuitMedalCount(c.unlock.circuit); return c.name + ' opens with ' + n + ' more ' + from.name.replace(/^The /, '') + (n === 1 ? ' medal. ' : ' medals. ') + 'A race there costs ' + c.fee + '\ue001'; };

export function renderTracks() {
  const G = S.G;
  const wrap = document.getElementById('track-list');
  wrap.innerHTML = '';
  const unlocked = unlockedTrackList();
  const feat = dailyFeatured(unlocked);

  // ── DAILY RALLY — generated fresh every day, same track for everyone ──
  {
    const G2 = S.G;
    const today = new Date().toISOString().slice(0, 10);
    const doneToday = G2.dailyLast === today;
    const nt = nextTitle(G2.dailyStreak || 0);
    const streakLine = (G2.dailyStreak ? ('\ue011 streak ' + G2.dailyStreak) : 'Start a streak')
      + (G2.title ? (' · ' + G2.title.toUpperCase()) : '')
      + (nt ? (' · next title at ' + nt.at + ': ' + nt.name) : '');
    const card = document.createElement('div');
    card.className = 'track-card daily-card';
    card.innerHTML = '<div class="track-name banner" >\ue00d DAILY RALLY #' + dailyNumber()
      + (doneToday ? ' \ue00c' : '') + '</div>'
      + '<div class="track-sub" style="opacity:.85;">A brand new track every day, the same for every rider. Finish it to grow your streak.</div>'
      + '<div class="track-sub" >' + streakLine + '</div>'
      + '<button class="plate-btn" data-daily="1">RACE THE DAILY</button>';
    card.querySelector('[data-daily]').addEventListener('click', () => {
      const ti = installDailyTrack();
      startRace(ti, 0, {});
    });
    wrap.appendChild(card);
  }

  const list = S.DATA.economy.circuits, openAt = list.map(circuitUnlocked), next = nextStop();
  if (stopAt == null) { const last = list.findIndex(c => c.tracks.includes(S.race.trackIndex)); stopAt = S.race.trackIndex != null && last >= 0 && S.race.started ? last : openAt.lastIndexOf(true); }
  // ── THE ROAD — one drawn page with every stop on it ──
  { const road = document.createElement('div'); road.className = 'road'; road.innerHTML = '<canvas aria-hidden="true"></canvas>'
      + list.map((c, i) => '<button class="stop' + (openAt[i] ? '' : ' shut') + (i === stopAt ? ' on' : '') + '" data-stop="' + i + '"><b>' + c.name + '</b><i>' + (openAt[i] ? medalImg('gold', 'medal-chip') + circuitMedalCount(c.id) : c === next ? '\ue004 ' + circuitMedalCount(c.unlock.circuit) + ' of ' + c.unlock.medals : '\ue004') + '</i></button>').join('');
    wrap.appendChild(road); const say1 = document.createElement('p'); say1.className = 'nextline'; say1.textContent = next ? nextWords(next) : 'Every stop on the road is open. Now win them all.'; wrap.appendChild(say1);
    const lay = () => { const w = road.clientWidth; if (!w) return; const cols = w < 560 ? 3 : 5, q = places(list.length, cols), ch = w < 560 ? 132 : Math.max(120, Math.min(150, w / 5 * .8)), d = Math.min(2, window.devicePixelRatio || 1); road.style.height = q.rows * ch + 'px'; const step = 100 * Math.min(...q.at.slice(1).map((p, i) => Math.abs(p[0] - q.at[i][0])).filter(v => v > .1)); /* neighbours stay 8 px apart */ const cv = road.firstChild; if (cv.width === Math.round(w * d) && cv.dataset.o === openAt.join()) return; cv.width = Math.round(w * d); cv.height = Math.round(q.rows * ch * d); cv.dataset.o = openAt.join(); road.querySelectorAll('.stop').forEach((b, i) => { b.style.left = q.at[i][0] * 100 + '%'; b.style.top = q.at[i][1] * 100 + '%'; b.style.width = 'calc(' + step + '% - 9px)'; }); drawRoad(cv, list.map(c => c.id), openAt, cols); };
    lay(); roadLay = lay; road.querySelectorAll('.stop').forEach(b => b.addEventListener('click', () => { stopAt = +b.dataset.stop; audioInit(); say('empty'); renderTracks(); const h = wrap.querySelector('.circuit-head'); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); })); }

  for (const circuit of [list[stopAt]]) {
    const open = openAt[stopAt];
    const head = document.createElement('div');
    head.className = 'circuit-head' + (open ? '' : ' locked');
    const W = WORLDS.find(w => w.id === circuit.id);
    head.innerHTML = '<span class="circuit-name banner">' + circuit.name + '</span><span class="circuit-sub">' + (open ? (circuit.fee ? 'Each race costs ' + circuit.fee + '\ue001' : 'Racing here is free') : '\ue004 ' + nextWords(circuit)) + (W ? '<br>' + W.tip : '') + '</span>';
    wrap.appendChild(head);
    if (!open) { for (const ti of circuit.tracks) { const t = S.DATA.tracks[ti], card = document.createElement('div'); card.className = 'track-card shut'; card.innerHTML = '<canvas class="tmap" width="520" height="176" aria-hidden="true"></canvas><span class="tnum">' + String(ti + 1).padStart(2, '0') + '</span><span class="tname">' + t.name + '</span><span class="tmeta">\ue004 Not open yet</span>'; wrap.appendChild(card); trackMap(card.firstChild, t, ti); } continue; }

    for (const ti of circuit.tracks) {
      const t = S.DATA.tracks[ti];
      if (!t) continue;
      const card = document.createElement('div');
      card.className = 'track-card';
      const isFeat = feat && feat.trackIndex === ti;
      const variantChips = VARIANTS.map(v => {
        const key = configKey(ti, v.id);
        const medals = (G.medals[key] || []).map(m => medalImg(m, 'medal-chip')).join('');
        const best = G.best[key];
        const featHere = isFeat && feat.variant === v.id;
        return '<button class="vbtn' + (featHere ? ' feat' : '') + '" data-ti="' + ti + '" data-v="' + v.id + '" ' +
          'title="' + v.label + (best ? ' · best ' + fmtTime(best / 1000) : '') + '">' +
          (v.tag || '\ue002') + (featHere ? '\ue011' : '') + (medals ? '<i>' + medals + '</i>' : '') + '</button>';
      }).join('');
      const ttChips = t.targetLap ? VARIANTS.map(v => {
        const key = configKey(ti, v.id);
        const rec = G.tt[key];
        const dots = TT_ORDER.map(k => '<b class="ttm ' + k[0] + (rec && rec.medals.includes(k) ? ' on' : '') + '"></b>').join('');
        return '<button class="vbtn tt" data-ti="' + ti + '" data-v="' + v.id + '" data-tt="1" ' +
          'title="Time trial, ' + v.label + (rec && rec.best ? ', best lap ' + fmtTime(rec.best / 1000) : '') + '">' +
          '\ue007' + (v.tag || '') + '<i>' + dots + '</i></button>';
      }).join('') : '';
      const bestN = G.best[configKey(ti, 0)];
      card.innerHTML = '<canvas class="tmap" width="520" height="176" aria-hidden="true"></canvas>' +
        '<span class="tnum">' + String(ti + 1).padStart(2, '0') + (isFeat ? ' <b class="feat-tag">\ue011 2× TODAY</b>' : '') + '</span>' +
        '<span class="tname">' + t.name + '</span>' +
        '<span class="tmeta">' + t.laps + ' laps · purse ×' + t.purse.toFixed(1) +
          (circuit.fee ? ' · fee ' + circuit.fee + '\ue001' : '') +
          (t.targetLap ? ' · target ' + t.targetLap.toFixed(1) + 's' : '') + '</span>' +
        '<span class="tlike"><em>Good rides here</em>' + (SUITS[ti] || SUITS[0]).map(id => { const r = rideById(id); return '<button class="tride' + (rideOwned(r) ? '' : ' no') + (G.ride === id ? ' on' : '') + '" data-ride="' + id + '" aria-label="' + r.name + '"><canvas width="140" height="140"></canvas></button>'; }).join('') + '</span>' +
        (t.special ? '<span class="tspecial">\ue00a ' + t.special.label + '</span>' : '') +
        '<span class="tbest">' + (bestN ? 'BEST ' + fmtTime(bestN / 1000) : 'NO TIME SET') + '</span>' +
        '<span class="vrow">' + variantChips + '</span>' +
        (ttChips ? '<span class="ttlab">\ue007 TIME TRIAL · solo, your best lap vs the clock</span><span class="vrow">' + ttChips + '</span>' : '');
      wrap.appendChild(card); trackMap(card.firstChild, t, ti);
    }
  }
  wrap.querySelectorAll('.vbtn').forEach(b => {
    b.addEventListener('click', () => {
      const ti = +b.dataset.ti, v = +b.dataset.v;
      if (b.dataset.tt) { audioInit(); startRace(ti, v, { tt: true }); return; }
      const featHere = feat && feat.trackIndex === ti && feat.variant === v;
      tryStart(ti, v, featHere);
    });
  });
  // the rides that suit it: tap one you own to ride it here, tap a dark one to go and see it in the shed
  rideThumbs((S.DATA.cosmetics.colors.find(c => c.id === G.color) || { hex: '#D8392B' }).hex).then(im => { for (const b of wrap.querySelectorAll('.tride')) b.firstChild.getContext('2d').drawImage(im, RIDES.findIndex(r => r.id === b.dataset.ride) * 140, 0, 140, 140, 0, 0, 140, 140); }).catch(() => { });
  wrap.querySelectorAll('.tride').forEach(b => b.addEventListener('click', () => { const id = b.dataset.ride; audioInit(); if (rideOwned(rideById(id))) { G.ride = id; saveNow(); say('go'); wrap.querySelectorAll('.tride').forEach(q => q.classList.toggle('on', q.dataset.ride === id)); } else { standFirst(id); setScreen('garage'); } }));
  document.getElementById('tracks-wallet').textContent = G.wallet.toLocaleString() + ' \ue001';
}

/* Progression ladder: a tier-N part unlocks only once you own a tier N-1
   part in the same slot (rotating stock included — its tier gates it too).
   Stops the "save up and buy the fastest part first" shortcut: upgrades are
   earned slot by slot, race by race. */
function partLockedBy(part) {
  const G = S.G;
  if (G.owned.has(part.id) || !part.price) return null;
  const need = (part.tier || 1) - 1;
  if (need <= 0) return null;
  const slotParts = S.DATA.parts.parts.filter(p => p.slot === part.slot);
  let maxOwned = 0;
  for (const p of slotParts) {
    if ((!p.price || G.owned.has(p.id)) && (p.tier || 0) > maxOwned) maxOwned = p.tier || 0;
  }
  if (maxOwned >= need) return null;
  const prev = slotParts.find(p => !p.rot && (p.tier || 0) === need);
  return prev ? prev.name : 'a tier ' + need + ' part';
}

function partCard(part, opts) {
  const G = S.G;
  const owned = G.owned.has(part.id);
  const equipped = G.equipped[part.slot] === part.id;
  const lockedBy = partLockedBy(part);
  const wear = partWear(part.id);
  const b = document.createElement('button');
  b.className = 'part r-' + part.r + (equipped ? ' equipped' : owned ? ' owned' : '') + (lockedBy ? ' locked' : '');
  let priceLine = equipped ? 'EQUIPPED' : owned ? 'TAP TO EQUIP'
    : lockedBy ? '\ue004 OWN ' + lockedBy.toUpperCase() + ' FIRST'
    : part.price.toLocaleString() + ' \ue001';
  let wearLine = '';
  if (owned && part.price > 0) {
    const cls = wear >= 70 ? 'bad' : wear >= 35 ? 'mid' : '';
    wearLine = '<span class="pwear"><i class="' + cls + '" style="width:' + wear + '%"></i></span>';
    if (wear > 0) priceLine += ' · ' + wear + '% worn';
  }
  b.innerHTML =
    '<span class="pname">' + partIcon(part.slot, 'picon') + part.name + (part.r !== 'c' ? ' <em class="rtag r-' + part.r + '">' + S.DATA.parts.rarityLabels[part.r] + '</em>' : '') + '</span>' +
    wearLine +
    '<span class="pprice">' + priceLine + '</span>' +
    (owned && wear > 0 ? '<span class="pfix" data-id="' + part.id + '">\ue00b REPAIR ' + repairCost(part) + '\ue001</span>' : '');
  b.addEventListener('click', (e) => {
    if (e.target.classList.contains('pfix')) {
      if (repairPart(part)) { saveNow(); renderGarage(); }
      else flashWallet('garage-wallet');
      return;
    }
    if (equipped) return;
    if (owned) { G.equipped[part.slot] = part.id; saveNow(); renderGarage(); return; }
    if (partLockedBy(part)) { flashWallet('garage-wallet'); return; }
    if (G.wallet >= part.price) {
      G.wallet -= part.price; G.owned.add(part.id); G.equipped[part.slot] = part.id; saveNow(); renderGarage();
    } else flashWallet('garage-wallet');
  });
  return b;
}

export function renderGarage(open) {
  const G = S.G;
  const DATA = S.DATA;
  document.getElementById('garage-wallet').textContent = G.wallet.toLocaleString() + ' \ue001';
  drawShed(open === true);
  // the whole machine: ride, parts and gear together
  const st = statPct(ridden(bikeStats(), G.ride, G.gear));
  const bars = {
    'st-top': st.top, 'st-acc': st.accel, 'st-han': st.steer, 'st-jmp': st.land,
    'st-nit': st.nitro, 'st-brk': st.brake, 'st-tuf': st.tough,
  };
  for (const k in bars) {
    const el = document.getElementById(k);
    if (el) el.style.width = Math.round(8 + Math.max(0, Math.min(1, bars[k])) * 92) + '%';
  }

  const pw = document.getElementById('parts-wrap');
  pw.innerHTML = '';

  // rotating rare stock — the retention hook
  const rot = rotatingStock();
  const rbox = document.createElement('div');
  rbox.className = 'slot-box rot-box';
  rbox.innerHTML = '<div class="slot-title">\ue010 Rotating rare stock <span class="rot-count">restocks in ' +
    racesUntilRestock() + ' race' + (racesUntilRestock() === 1 ? '' : 's') + '</span></div>';
  const rrow = document.createElement('div');
  rrow.className = 'slot-row';
  for (const part of rot) rrow.appendChild(partCard(part));
  rbox.appendChild(rrow);
  pw.appendChild(rbox);

  // repair-all bar
  const rac = repairAllCost();
  if (rac > 0) {
    const fixbar = document.createElement('button');
    fixbar.className = 'ghost-btn fix-all';
    fixbar.textContent = '\ue00b REPAIR ALL PARTS · ' + rac.toLocaleString() + ' \ue001';
    fixbar.addEventListener('click', () => {
      if (repairAll()) { saveNow(); renderGarage(); } else flashWallet('garage-wallet');
    });
    pw.appendChild(fixbar);
  }

  // permanent stock by slot
  for (const slot of DATA.parts.slots) {
    const box = document.createElement('div'); box.className = 'slot-box';
    box.innerHTML = '<div class="slot-title">' + partIcon(slot, 'slot-icon') + DATA.parts.slotLabels[slot] + '</div>';
    const row = document.createElement('div'); row.className = 'slot-row';
    for (const part of DATA.parts.parts.filter(p => p.slot === slot && (!p.rot || S.G.owned.has(p.id)))) {
      row.appendChild(partCard(part));
    }
    box.appendChild(row); pw.appendChild(box);
  }

  // colors
  const cw = document.getElementById('color-wrap');
  cw.innerHTML = '';
  for (const col of DATA.cosmetics.colors) {
    const owned = G.ownedColors.has(col.id);
    const sel = G.color === col.id;
    const b = document.createElement('button');
    b.className = 'swatch' + (sel ? ' sel' : '');
    b.style.backgroundColor = col.hex;
    b.innerHTML = owned ? '' : '<span>' + col.price.toLocaleString() + '\ue001</span>';
    b.title = col.name;
    b.addEventListener('click', () => {
      if (owned) { G.color = col.id; saveNow(); renderGarage(); return; }
      if (G.wallet >= col.price) { G.wallet -= col.price; G.ownedColors.add(col.id); G.color = col.id; saveNow(); renderGarage(); }
      else flashWallet('garage-wallet');
    });
    cw.appendChild(b);
  }
  document.getElementById('plate-num').textContent = G.plate;
}

function flashWallet(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}

/* Time trial results: the lap, the four targets, what paid, run it again. */
function showTTResults(r) {
  const G = S.G;
  setScreen('results');
  const t = S.DATA.tracks[S.race.trackIndex];
  const el = document.getElementById('res-place');
  el.textContent = r.tier ? r.tier.toUpperCase() + (r.record ? ' · NEW BEST' : '') : 'NO MEDAL YET';
  el.className = 'res-place banner ' + (r.tier ? 'p0' : 'p3');
  podium(r.tier === 'platinum' || r.tier === 'gold' ? 0 : 1);
  const rec = G.tt[configKey(S.race.trackIndex, S.race.variant)] || { medals: [] };
  const rows = [['\ue007 Best lap' + (r.record ? ', new record' : ''), r.bestMs ? fmtTime(r.bestMs / 1000) : 'no full lap']];
  // one ladder row: four dots, lit when owned, each with its target time
  rows.push(['Targets', '<span class="ttlad">' + TT_ORDER.map(k =>
    '<span class="' + (rec.medals.includes(k) ? 'on' : '') + '"><b class="ttm ' + k[0] + (rec.medals.includes(k) ? ' on' : '') + '"></b>' + fmtTime(r.targets[k]) + '</span>').join('') + '</span>']);
  if (r.medals.length === 1) rows.push([r.medals[0].toUpperCase() + ' time trial medal · ' + t.name, '+' + r.medalPay.toLocaleString() + ' \ue001']);
  else if (r.medals.length > 1) rows.push([r.medals.length + ' time trial medals · ' + t.name, '+' + r.medalPay.toLocaleString() + ' \ue001']);
  document.getElementById('res-rows').innerHTML = rows.map(x => '<div class="rrow"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>').join('');
  document.getElementById('res-total').textContent = '+' + r.total.toLocaleString() + ' \ue001';
  document.getElementById('res-wallet').textContent = G.wallet.toLocaleString() + ' \ue001';
  document.getElementById('res-order').innerHTML = '';
  const ni = S.race.trackIndex + 1;
  const nextBtn = document.getElementById('res-next');
  const nextOk = ni < 48 && unlockedTrackList().includes(ni) && !!(S.DATA.tracks[ni] && S.DATA.tracks[ni].targetLap);
  nextBtn.style.display = nextOk ? 'block' : 'none';
  nextBtn.textContent = 'NEXT: ' + (nextOk ? S.DATA.tracks[ni].name.toUpperCase() : '');
  document.getElementById('res-again').textContent = 'RUN IT AGAIN';
  document.getElementById('res-again').style.display = 'block';
}

export function showResults(r) {
  if (r.tt) { showTTResults(r); return; }
  const G = S.G;
  setScreen('results');
  document.getElementById('res-again').textContent = 'RACE AGAIN';
  const placeTxt = ['1st PLACE', '2nd PLACE', '3rd PLACE', '4th PLACE'][r.place];
  document.getElementById('res-place').textContent = placeTxt;
  document.getElementById('res-place').className = 'res-place banner p' + r.place;
  podium(r.place);

  const t = S.DATA.tracks[S.race.trackIndex];
  const rows = [
    ['Finish payout' + (r.featured ? ' \ue011 FEATURED 2×' : ''), r.basePay],
    ['Style bonus', r.stylePay],
    ['Track pickups', r.cash],
    ['Best lap bonus', r.bestLapBonus],
  ];
  if (r.golden) rows.push(['\ue011 Golden Sprocket', r.golden]);
  if (r.daily) rows.push(['\ue011 Daily streak ' + r.daily.streak + (r.daily.newTitle ? (' · NEW TITLE: ' + r.daily.newTitle.toUpperCase()) : (r.daily.title ? (' · ' + r.daily.title) : '')), 0]);
  if (r.medals.length) rows.push([r.medals.map(m => medalImg(m, 'medal-row')).join('') + ' ' + (r.medals.length > 1 ? 'New medals' : r.medals[0].toUpperCase() + ' medal'), r.medals.reduce((n, m) => n + S.DATA.economy.medals[m], 0)]);
  if (r.setPay) rows.push(['Race set completion bonus', r.setPay]);
  if (r.career) rows.push(['\ue00f Season points · round ' + r.career.round + ' of ' + r.career.rounds + ' · you ' + r.career.pts[0] + ', ' + r.career.rival + ' ' + r.career.pts[1] + ' · ' + ['leading', '2nd', '3rd', '4th'][r.career.place - 1], '+' + r.career.gained + ' pts']);
  const tb = document.getElementById('res-rows');
  tb.innerHTML = rows.map(x => '<div class="rrow"><span>' + x[0] + '</span><b>' + (typeof x[1] === 'string' ? x[1] : '+' + x[1].toLocaleString() + ' \ue001') + '</b></div>').join('')
    + (r.fee ? '<div class="rrow fee"><span>Entry fee</span><b>−' + r.fee.toLocaleString() + ' \ue001</b></div>' : '');
  giftCards(r.gifts, tb);
  document.getElementById('res-total').textContent = '+' + r.total.toLocaleString() + ' \ue001';
  document.getElementById('res-wallet').textContent = G.wallet.toLocaleString() + ' \ue001';
  document.getElementById('res-order').innerHTML = r.order.map((b, i) =>
    '<div class="orow' + (b.isAI ? '' : ' me') + (b.rival ? ' rival' : '') + '"><i style="background:' + b.color + '"></i>' + (i + 1) + '. ' + b.name + (b.rival ? ' · rival' : '') +
    (b.finished ? ' · ' + fmtTime(b.finishTime) : ' · still riding') + '</div>').join('');

  const ni = S.race.trackIndex + 1;
  const nextBtn = document.getElementById('res-next');
  const againBtn = document.getElementById('res-again');
  if (r.career) {
    // a round is final: no race again; the next button carries the season
    againBtn.style.display = 'none';
    nextBtn.style.display = 'block';
    nextBtn.textContent = r.career.last ? 'SEASON RESULTS' : 'NEXT ROUND';
    return;
  }
  againBtn.style.display = 'block';
  const nextOk = ni < 48 && unlockedTrackList().includes(ni);
  nextBtn.style.display = nextOk ? 'block' : 'none';
  nextBtn.textContent = 'NEXT: ' + (S.DATA.tracks[ni] ? S.DATA.tracks[ni].name.toUpperCase() : '');
}

export function bindUI() {
  const G = S.G;
  document.getElementById('btn-race').addEventListener('click', () => { audioInit(); tryAutoFullscreen(); setScreen('tracks'); });
  document.getElementById('btn-garage').addEventListener('click', () => setScreen('garage'));
  document.getElementById('btn-career').addEventListener('click', () => { audioInit(); setScreen('career'); });
  document.getElementById('career-back').addEventListener('click', () => setScreen('menu'));
  document.getElementById('tracks-back').addEventListener('click', () => setScreen('menu'));
  document.getElementById('garage-back').addEventListener('click', () => setScreen('menu'));
  document.getElementById('res-again').addEventListener('click', () => {
    if (S.race.tt) { startRace(S.race.trackIndex, S.race.variant, { tt: true, quick: true }); return; }
    if (!tryStart(S.race.trackIndex, S.race.variant, S.race.featured)) setScreen('tracks');   // keeps today's 2x (review)
  });
  document.getElementById('res-next').addEventListener('click', () => {
    if (S.race.career) { setScreen('career'); return; }
    const ni = Math.min(47, S.race.trackIndex + 1);
    if (S.race.tt) { startRace(ni, 0, { tt: true }); return; }
    if (!tryStart(ni, 0, false)) setScreen('tracks');
  });
  document.getElementById('res-garage').addEventListener('click', () => setScreen('garage'));
  document.getElementById('res-menu').addEventListener('click', () => setScreen('menu'));
  document.getElementById('btn-sws-exit').addEventListener('click', () => window.SWS_EXIT());

  bindShed(() => renderGarage());
  document.getElementById('plate-up').addEventListener('click', () => { G.plate = (G.plate % 99) + 1; saveNow(); renderGarage(); });
  document.getElementById('plate-dn').addEventListener('click', () => { G.plate = ((G.plate + 97) % 99) + 1; saveNow(); renderGarage(); });

  // time trial: instant restart from the HUD (one second countdown)
  document.getElementById('btn-restart').addEventListener('click', () => {
    if (!S.race.tt || !S.race.active) return;
    startRace(S.race.trackIndex, S.race.variant, { tt: true, quick: true });
  });
  // pause
  document.getElementById('btn-pause').addEventListener('click', () => { S.paused = true; document.getElementById('pause-ov').classList.add('show'); audioRace(false); });
  document.getElementById('pause-resume').addEventListener('click', () => { S.paused = false; document.getElementById('pause-ov').classList.remove('show'); audioRace(true); });
  document.getElementById('pause-restart').addEventListener('click', () => {
    S.paused = false; document.getElementById('pause-ov').classList.remove('show');
    if (S.race.tt) { startRace(S.race.trackIndex, S.race.variant, { tt: true, quick: true }); return; }
    // v1.9 (review): a career round restarts as the same career round (no fee, no wear), before its result commits
    if (S.race.career) { startRace(S.race.trackIndex, S.race.variant, { career: true, quick: true }); return; }
    if (!tryStart(S.race.trackIndex, S.race.variant, S.race.featured)) setScreen('tracks');   // keeps today's 2x (review)
  });
  // v1.9: the controls, Analog (the stick under the right thumb) or Classic (the GAS button)
  const ctlLabel = () => { document.getElementById('pause-ctl').textContent = G.ctl === 'classic' ? 'GAS: HOLD THE BUTTON' : 'GAS: PULL THE STICK'; };
  document.getElementById('pause-ctl').addEventListener('click', () => { G.ctl = G.ctl === 'classic' ? 'analog' : 'classic'; applyCtl(); ctlLabel(); saveNow(); });
  applyCtl(); ctlLabel();
  document.getElementById('pause-quit').addEventListener('click', () => { S.paused = false; S.race.active = false; document.getElementById('pause-ov').classList.remove('show'); audioRace(false); setScreen('menu'); });

  document.getElementById('btn-mute').addEventListener('click', e => {
    G.muted = !G.muted;
    e.target.textContent = G.muted ? '\ue006' : '\ue005';
    saveNow();
    if (G.muted) audioRace(false); else if (S.race.active) audioRace(true);
  });
  document.getElementById('btn-fs').addEventListener('click', () => {
    if (window.SWS_EMBED) return; // never toggle fullscreen inside the portal frame
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().then(() => {
        if (innerWidth > innerHeight && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { });
      }).catch(() => { });
    } else if (document.exitFullscreen) document.exitFullscreen();
  });
  if (window.SWS_EMBED) document.getElementById('btn-fs').style.display = 'none';
  document.getElementById('btn-mute').textContent = G.muted ? '\ue006' : '\ue005';
}
