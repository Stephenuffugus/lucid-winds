/* SUNSTRAY game RULES: every number the owner rules on (ECON), the save state, and every rule about Sunbeams, strays,
   pairing, growing up, beds and requests. Pure: no DOM, no clock of its own (every call takes `now` in ms), no
   Math.random (randomness comes from the player's salt and the engine's hashes). Node: require('./rules.js');
   page: a plain <script> after the engine files, defines the global SunRules. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../engine/src/index.js'));
  else root.SunRules = factory(root.SUNSTRAY);
})(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  /* ================= ECON: every default the owner will rule on ================= */
  const ECON = {
    BEAMS_PER_CAT: 30,          // Sunbeams that bring one stray in
    FIRST_MOTES: 5,             // five warm motes in the first minute
    NAP_MINUTES: 25,            // warmth on a cat napping in the sun reaches full (one Sunbeam to collect) in this long
    LAMP_SHARE: 1 / 3,          // the lamp at night warms a third as fast
    NAP_PER_CAT_DAY: 3,         // each cat gives up to 3 nap Sunbeams a day
    SUN_SPOTS: 3,               // cats that fit in the sun patch at once
    LAMP_SPOTS: 2,              // cats that fit in the lamp pool
    FIRST_VISIT: 3,             // the first visit of the day
    CARE_EACH: 1, CARE_PER_DAY: 3,   // play and feeding, 1 each, 3 a day together
    REQUEST_MIN: 10, REQUEST_MAX: 20,
    STRAYS_PER_DAY: 1,
    SHY_DAYS: 2,                // a shy stray needs visits on this many different days
    SHY_BELOW: 2,               // a stray whose bold level (0..6) is below this is shy
    LITTER_CAP: 4,              // later litters keep at most this many kittens (the engine's sizes, capped); the first is always three
    LITTER_HOURS: 4,            // later litters take this long (the first is instant)
    QUEEN_REST_DAYS: 1,
    KITTEN_DAYS: 2, ADULT_DAYS: 4,   // kitten 0..2, young 2..4, adult from day 4
    START_BEDS: 6, MAX_BEDS: 14, BED_COST: 20,   // a bed costs 20 Sunbeams
    SECOND_ROOM_COST: 90,
    PAIR_COST: 0,               // pairing is free (a number for the owner to rule on)
    MAX_REQUESTS: 3, REQUEST_HOURS: 8,   // a new note arrives at most every 8 hours while fewer than 3 wait
    HOME_CELL: null,            // strays at the window come from the player's home cell; until one is picked, central London (set below)
    /* the street (build 2) */
    STREET_REACH_M: 100,        // a stray or a sun patch this close can be met or tapped
    STREET_REACH_MAX_M: 150,    // when the phone's own accuracy is worse than ACCURACY_OK_M, reach widens kindly up to this
    ACCURACY_OK_M: 60,
    SPEED_LIMIT_KMH: 20,        // above this nothing can be met or collected
    SUN_PATCH_DAY_CAP: 10,
    FIRST_WALK_GIFT: true,      // the director's call (1 Dec): the first cat met on the first walk comes home free, once per save; false = thirty like any stray      // Sunbeams a day from sun patches, all of them together (each patch gives 1 to 3, once a day)
  };
  ECON.HOME_CELL = S.cellAt(51.5074, -0.1278);
  const DAY = 864e5, HOUR = 36e5, MIN = 6e4;
  /* gifts a request can bring: ids from the art kit's SunArt.furniture (art/src/furniture.js); tests check every one exists */
  const GIFTS = ['cushion', 'basket', 'cattree', 'post', 'armchair', 'rug', 'floorlamp', 'plant', 'bookcase', 'shelfsteps', 'sidetable', 'clock',
    'radio', 'teapot', 'yarn', 'box', 'bag', 'blanket', 'windowbox', 'catbed', 'bowls', 'mouse', 'curtain'];

  /* ================= time ================= */
  const pad = n => (n < 10 ? '0' : '') + n;
  function dayKey(now) { const d = new Date(now); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hourOf(now) { const d = new Date(now); return d.getHours() + d.getMinutes() / 60; }
  const isDay = now => { const h = hourOf(now); return h >= 7 && h < 19; };
  function ageDays(cat, now) { return Math.max(0, (now - (cat.born || 0)) / DAY); }
  function stage(cat, now) { const a = ageDays(cat, now); return a < ECON.KITTEN_DAYS ? 'kitten' : a < ECON.ADULT_DAYS ? 'young' : 'adult'; }
  /* the age the ART is asked to draw: a game kitten looks about six weeks old, a young cat about five months, an adult grown */
  function lifeDays(cat, now) { const a = ageDays(cat, now); return a < ECON.KITTEN_DAYS ? 30 + 15 * a : a < ECON.ADULT_DAYS ? 120 + 30 * (a - 2) : 400 + a; }

  /* ================= cats ================= */
  const P = c => S.pheno(c);
  const layers = c => S.layersOf(S.pheno(c));
  function catOf(st, id) { return st.cats[id] || null; }
  const byId = st => id => st.cats[id] || null;
  function owned(st) { return st.order.map(id => st.cats[id]).filter(c => c && c.home !== 'gone' && c.home !== 'window'); }
  function everyone(st) { return st.order.map(id => st.cats[id]).filter(c => c && c.home !== 'window'); }
  function inRoom(st) { return owned(st).filter(c => c.home === 'room'); }
  function boldOf(cat, now) { const t = P(cat).traits.bold, h = Object.keys(cat.handled || {}).length; return Math.min(6, t + Math.min(2, h * .5)); }

  /* ================= the constructed first pair =================
     Opposite sexes (he is already home, she is at the window), clearly different coats (colour differs and so does
     pattern or white), and both carry the same hidden recessive, chosen from ones that change the look a lot. The first
     litter's seed is then searched so the litter shows something from her, something from him and one surprise. */
  const SURPRISE = [['C', '02', 'point', 'points'], ['L', '01', 'longhair', 'coat'], ['D', '01', 'dilute', 'colour']];
  const MAIN = ['colour', 'pattern', 'white', 'points', 'coat', 'tail', 'toes', 'curl', 'eyes'];
  function differs(a, b) { const A = layers(a), B = layers(b); return MAIN.filter(k => A[k] !== B[k]); }
  function firstPair(salt) {
    for (let i = 0; i < 400; i++) {
      const sur = SURPRISE[S.hash32(salt + '/surprise') % SURPRISE.length];
      const tom = S.newCat(S.sha256('SS5/first/tom|' + salt + '|' + i), { sex: 'M' });
      const queen = S.newCat(S.sha256('SS5/first/queen|' + salt + '|' + i), { sex: 'F' });
      for (const c of [tom, queen]) { c.g = S.setPair(c.g, sur[0], sur[1]); c.g = S.setPair(c.g, 'K', c === queen ? '12' : '22'); c.g = S.setPair(c.g, 'X', '00'); }
      // he: no white; she: some white. Neither may be all white (that hides everything)
      // only ONE shared hidden trait: any other recessive both carry is made plain in him
      for (const name of S.carries(tom)) if (name !== sur[2] && S.carries(queen).includes(name)) { const k = S.CARRY_LOCUS[name]; tom.g = S.setPair(tom.g, k, k === 'K' ? '22' : '00'); }
      const pt = P(tom), pq = P(queen); if (pt.white || pq.white || pt.lucid || pq.lucid) continue;
      if (pt.showCp || pq.showCp) continue;
      const d = differs(tom, queen); if (!d.includes('colour') || d.length < 3) continue;
      if (!S.carries(tom).includes(sur[2]) || !S.carries(queen).includes(sur[2])) continue;
      if (tom.name === queen.name) continue;
      const seed = firstLitterSeed(queen, tom); if (!seed) continue;
      return { tom, queen, surprise: sur[2], litterSeed: seed };
    }
    throw new Error('no first pair for ' + salt);
  }
  /* the first litter: exactly three kittens, each one lesson. One plainly takes after HER in a visible way, one plainly
     after HIM, and one shows the hidden thing both carried (and is the only one that shows it). Returns the order to show
     them in (her kitten, his kitten, the surprise last) or null. */
  const PLAIN = 8;   // a tag this visible (coat colour 10, pattern and points 9, white 8) counts as plain: eyes and ears are too small to teach the first lesson
  function firstLitterPlan(queen, tom, L) {
    if (!L || L.size !== 3) return null;
    const names = new Set([queen.name, tom.name]); for (const k of L.kittens) { if (names.has(k.name)) return null; names.add(k.name); }
    const info = L.kittens.map(k => ({ k, co: S.carriedOn(k, queen, tom) }));
    const sur = info.filter(x => x.co.hidden.length); if (sur.length !== 1 || sur[0].co.hidden.length !== 1) return null;
    const rest = info.filter(x => !x.co.hidden.length), top = (x, f) => x.co[f][0] && x.co[f][0].score >= PLAIN ? x.co[f][0] : null;
    for (const [a, b] of [[rest[0], rest[1]], [rest[1], rest[0]]]) {
      const ta = top(a, 'fromDam'), tb = top(b, 'fromSire');
      if (ta && tb && ta.layer !== tb.layer) return [a.k.id, b.k.id, sur[0].k.id];
    }
    return null;
  }
  function firstLitterOK(queen, tom, L) { return !!firstLitterPlan(queen, tom, L); }
  function firstLitterSeed(queen, tom) {
    for (let j = 0; j < 300; j++) { const seed = 'first/' + j, L = S.litter(queen, [tom], seed); if (firstLitterOK(queen, tom, L)) return seed; }
    return null;
  }
  /* ================= the state ================= */
  const VERSION = 1;
  function newState(now, salt) {
    const fp = firstPair(salt), st = {
      v: VERSION, salt, created: now, cats: {}, order: [], beams: ECON.BEAMS_PER_CAT - ECON.FIRST_MOTES,   /* the ring starts the first minute five short (25 of 30) */ beamsEver: 0,
      step: 'motes', motes: ECON.FIRST_MOTES, firstPair: { tom: fp.tom.id, queen: fp.queen.id, surprise: fp.surprise, litterSeed: fp.litterSeed },
      beds: ECON.START_BEDS, rooms: ['front'], furniture: { rug: { id: 'rug', from: '' }, 'floor-c': { id: 'cushion', from: '' } }, store: [], litters: [], pending: [], requests: [], requestsDone: 0, lastRequestAt: 0,
      strays: { day: null, cat: null, given: 0, visits: [], gone: [] }, daily: {}, nap: {}, mute: false, log: [],
    };
    ensureStreet(st);
    addCat(st, Object.assign(fp.tom, { born: now - 30 * DAY, home: 'room', from: 'your first cat' }));
    addCat(st, Object.assign(fp.queen, { born: now - 20 * DAY, home: 'window', from: 'came in from the window' }));
    return st;
  }
  function addCat(st, cat) { if (!st.cats[cat.id]) st.order.push(cat.id); st.cats[cat.id] = cat; cat.handled = cat.handled || {}; return cat; }

  /* ================= Sunbeams ================= */
  function earn(st, n, why, now) { st.beams += n; st.beamsEver += n; st.log.push({ t: now, n, why }); if (st.log.length > 60) st.log.shift(); return n; }
  function daily(st, now) { const k = dayKey(now); if (!st.daily[k]) { st.daily = { [k]: { first: false, care: 0, nap: {} } }; } return st.daily[k]; }
  /* a visit: the first of the day pays 3 */
  function visit(st, now) { const d = daily(st, now); if (d.first) return 0; d.first = true; return earn(st, ECON.FIRST_VISIT, 'first visit of the day', now); }
  /* first minute: one mote tapped */
  function tapMote(st, now) {
    if (st.step !== 'motes' || st.motes <= 0) return { ok: false };
    st.motes--; earn(st, 1, 'a warm mote', now);
    let cameIn = false;
    if (st.beams >= ECON.BEAMS_PER_CAT) { st.beams -= ECON.BEAMS_PER_CAT; const q = st.cats[st.firstPair.queen]; q.home = 'room'; q.cameIn = now; st.step = 'pair'; cameIn = true; }
    return { ok: true, cameIn, left: st.motes };
  }
  /* who naps where: the warmest spots go to the cats that have been home longest (adults and young first, kittens tumble) */
  function nappers(st, now) {   /* each room has its own warm patch */
    const sun = isDay(now), spots = sun ? ECON.SUN_SPOTS : ECON.LAMP_SPOTS, out = [];
    for (const r of st.rooms) out.push(...inRoom(st).filter(c => (c.room || 'front') === r && stage(c, now) !== 'kitten').slice(0, spots).map(c => c.id));
    return out;
  }
  /* warmth 0..1 on a napping cat */
  function warmth(st, id, now) {
    const n = st.nap[id]; if (!n) return 0; const rate = isDay(now) ? 1 : ECON.LAMP_SHARE;
    return Math.min(1, (now - n) / (ECON.NAP_MINUTES * MIN) * rate);
  }
  function tickNaps(st, now) { const ids = nappers(st, now); for (const id of ids) if (!st.nap[id]) st.nap[id] = now; for (const id in st.nap) if (!ids.includes(id)) delete st.nap[id]; return ids; }
  function napLeft(st, id, now) { const d = daily(st, now); return ECON.NAP_PER_CAT_DAY - (d.nap[id] || 0); }
  /* petting a glowing cat collects one */
  function pet(st, id, now) {
    const c = st.cats[id]; if (!c) return 0; tickNaps(st, now);
    if (stage(c, now) === 'kitten') { c.handled[dayKey(now)] = 1; }
    if (warmth(st, id, now) < 1 || napLeft(st, id, now) <= 0) return 0;
    daily(st, now).nap[id] = (daily(st, now).nap[id] || 0) + 1; st.nap[id] = now; return earn(st, 1, 'warm from a nap', now);
  }
  /* play or feed: 1 each, 3 a day together */
  function care(st, id, kind, now) {
    const c = st.cats[id], d = daily(st, now); if (!c) return 0; if (stage(c, now) === 'kitten') c.handled[dayKey(now)] = 1;
    if (d.care >= ECON.CARE_PER_DAY) return 0; d.care++; return earn(st, ECON.CARE_EACH, kind === 'feed' ? 'fed ' + c.name : 'played with ' + c.name, now);
  }

  /* ================= strays at the window ================= */
  const slotWeight = { dawn: .35, dusk: .35, day: .15, night: .15 };
  /* today's stray (at most one a day): it appears at a time of day picked from the player's salt, most likely dawn or dusk */
  function strayToday(st, now) {
    const k = dayKey(now), s = st.strays;
    if (k === dayKey(st.created) && !s.gift) return null;   // the first day asks nothing more of the player than the first minute
    if (s.gift && s.from && k < s.from) return { arrivesAt: 6, slot: 'dawn' };   // the first-walk gift comes to the window the next morning
    if (s.day !== k && !(s.cat && s.given > 0)) {   // a stray you have started feeding stays until it comes in
      if (s.gone.includes(k)) return null;
      const u = (S.hash32('SS5/strayslot|' + st.salt + '|' + k) % 1000) / 1000; let slot = 'dawn', x = u;
      for (const n of ['dawn', 'day', 'dusk', 'night']) { x -= slotWeight[n]; if (x < 0) { slot = n; break; } }
      const at = { dawn: 6, day: 12, dusk: 18, night: 21 }[slot] + (S.hash32('SS5/strayhour|' + st.salt + '|' + k) % 60) / 60;
      if (hourOf(now) < at && !(s.cat && s.day === null)) return { arrivesAt: at, slot };
      const list = S.strays(homeCell(st), k + '/' + slot, st.salt); if (!list.length) return null;
      const c = list[0]; c.born = now - (10 + S.hash32(c.id) % 300) * DAY; c.home = 'window';
      s.day = k; s.cat = c; s.given = 0; s.visits = [k]; s.slot = slot;
    }
    if (s.cat && !s.visits.includes(k)) s.visits.push(k);
    return s.cat ? { cat: s.cat, given: s.given, need: ECON.BEAMS_PER_CAT, shy: isShy(s.cat), visits: s.visits.length } : null;
  }
  const isShy = c => P(c).traits.bold < ECON.SHY_BELOW;
  /* give Sunbeams to the stray; at thirty (and, for a shy one, on its second different day) it comes in */
  function giveStray(st, now, n) {
    const t = strayToday(st, now); if (!t || !t.cat) return { ok: false };
    const want = Math.min(n === undefined ? ECON.BEAMS_PER_CAT : n, ECON.BEAMS_PER_CAT - st.strays.given, st.beams);
    st.beams -= want; st.strays.given += want;
    if (st.strays.given >= ECON.BEAMS_PER_CAT && (!isShy(t.cat) || st.strays.visits.length >= ECON.SHY_DAYS)) {
      const c = t.cat; c.home = 'room'; c.cameIn = now; c.from = 'came in from the window'; addCat(st, c); placeCats(st);
      st.strays.gone.push(dayKey(now)); st.strays.cat = null; st.strays.given = 0; st.strays.day = dayKey(now);
      return { ok: true, gave: want, cameIn: c };
    }
    return { ok: true, gave: want, waiting: st.strays.given >= ECON.BEAMS_PER_CAT ? 'shy' : null };
  }

  /* ================= the street (build 2): state, meeting, sun patches, field notes =================
     The save keeps cell ids, block ids and spot indexes only: never a coordinate. */
  function ensureStreet(st) { if (!st.street) st.street = { home: null, homeHow: null, homeName: null, opened: false, walkEver: false, first: null, met: {}, patches: { day: null, ids: [], beams: 0 }, cells: {}, floor: { slot: null, blocks: [] } }; return st.street; }
  function homeCell(st) { return (st.street && st.street.home) || ECON.HOME_CELL; }
  function setHome(st, cell, how, name, now) { const s = ensureStreet(st); if (!S.cellInfo(cell)) return false; s.home = cell; s.homeHow = how; if (name) s.homeName = name;
    const c = s.cells[cell] || (s.cells[cell] = { name: name || null, first: dayKey(now), met: [], home: true }); c.home = true; if (name && !c.name) c.name = name; return true; }
  /* a cell the player has stood in: it gets a page in the field notes */
  function noteCell(st, cell, name, now) { const s = ensureStreet(st); if (!S.cellInfo(cell)) return null; const c = s.cells[cell] || (s.cells[cell] = { name: null, first: dayKey(now), met: [] }); if (name && !c.name) c.name = name; c.last = dayKey(now); return c; }
  /* meeting a street stray (it must be within reach and the walker slow enough: the page checks with SunStreet.reachM and
     speedKmh before calling). Records the visit; returns what the card shows. */
  function streetMeet(st, stray, now, where) {
    const s = ensureStreet(st), k = dayKey(now); if (st.cats[stray.id] && st.cats[stray.id].home !== 'window') return { ok: false, why: 'already yours' };
    let m = s.met[stray.id];
    if (!m) m = s.met[stray.id] = { id: stray.id, cat: stray.cat, cell: stray.cell, block: stray.block, spot: stray.spot, kind: stray.kind, given: 0, visits: [], where: where || null, first: !!stray.first, colony: stray.colony || null };
    if (m.visits.indexOf(k) < 0) m.visits.push(k); m.last = now;
    const c = noteCell(st, stray.cell, null, now); if (c && c.met.indexOf(stray.id) < 0) c.met.push(stray.id);
    return { ok: true, met: m, given: m.given, need: ECON.BEAMS_PER_CAT, shy: isShy(m.cat), visits: m.visits.length };
  }
  /* giving Sunbeams to a met stray: the SAME rule as the stray at the window (thirty, and a shy one needs a second day) */
  function streetGive(st, id, now, n) {
    const s = ensureStreet(st), m = s.met[id]; if (!m || m.home) return { ok: false };
    const want = Math.min(n === undefined ? ECON.BEAMS_PER_CAT : n, ECON.BEAMS_PER_CAT - m.given, st.beams);
    st.beams -= want; m.given += want;
    if (m.given >= ECON.BEAMS_PER_CAT && (!isShy(m.cat) || m.visits.length >= ECON.SHY_DAYS)) {
      const c = m.cat; c.born = c.born || now - (10 + S.hash32(c.id) % 300) * DAY; c.home = 'room'; c.cameIn = now; c.from = 'met in ' + (m.where || 'the street'); c.metCell = m.cell;
      addCat(st, c); placeCats(st); m.home = now; delete s.met[id]; return { ok: true, gave: want, cameIn: c };
    }
    return { ok: true, gave: want, waiting: m.given >= ECON.BEAMS_PER_CAT ? 'shy' : null };
  }
  /* the first-walk cat is a gift (ECON.FIRST_WALK_GIFT), once per save. With a free bed she comes home now; with none she
     is at the window tomorrow, already given for (still free). */
  function isFirstGift(st, id) { const s = ensureStreet(st), m = s.met[id]; return !!(ECON.FIRST_WALK_GIFT && m && m.first && !s.giftUsed); }
  function streetGift(st, id, now) {
    const s = ensureStreet(st), m = s.met[id]; if (!isFirstGift(st, id)) return { ok: false };
    const c = m.cat; c.born = c.born || now - (10 + S.hash32(c.id) % 300) * DAY; c.metCell = m.cell; s.giftUsed = now; delete s.met[id];
    const free = owned(st).filter(x => x.home === 'room').length < st.beds, w = st.strays;
    if (free || (w.cat && w.given > 0)) { c.home = 'room'; c.cameIn = now; c.from = 'followed you home from ' + (m.where || 'the street'); addCat(st, c); placeCats(st); return { ok: true, cameIn: c }; }
    c.home = 'window'; c.from = 'followed you home from ' + (m.where || 'the street'); st.strays = { day: null, cat: c, given: ECON.BEAMS_PER_CAT, visits: [dayKey(now)], gone: w.gone || [], slot: 'dawn', from: dayKey(now + DAY), gift: true };
    return { ok: true, window: c };
  }
  /* strays you have met wait at their spot (block + spot index) for MET_DAYS after your last visit */
  function metWaiting(st, now, metDays) { const s = ensureStreet(st), out = []; for (const id in s.met) { const m = s.met[id]; if (now - (m.last || 0) <= (metDays || 3) * DAY) out.push(m); } return out; }
  /* a sun patch: once a day each, one daily cap for them all */
  function collectPatch(st, patch, now) {
    const s = ensureStreet(st), k = dayKey(now); if (s.patches.day !== k) s.patches = { day: k, ids: [], beams: 0 };
    if (s.patches.ids.indexOf(patch.id) >= 0) return { ok: false, why: 'taken today' };
    const left = ECON.SUN_PATCH_DAY_CAP - s.patches.beams; if (left <= 0) return { ok: false, why: 'enough sun for today' };
    const n = Math.min(left, patch.beams); s.patches.ids.push(patch.id); s.patches.beams += n; earn(st, n, 'a sun patch', now); return { ok: true, n };
  }
  function patchTaken(st, id, now) { const s = ensureStreet(st); return s.patches.day === dayKey(now) && s.patches.ids.indexOf(id) >= 0; }

  /* ================= beds and the basket ================= */
  const BACK_BEDS = 4;
  function placeCats(st) { const back = st.rooms.length > 1 ? BACK_BEDS : 0, front = st.beds - back; let n = 0;
    for (const c of owned(st)) { if (n < st.beds) { c.home = 'room'; c.room = n < front ? 'front' : 'back'; n++; } else { c.home = 'basket'; c.room = null; } } }
  function buyBed(st) { if (st.beds >= ECON.MAX_BEDS || st.beams < ECON.BED_COST) return false; st.beams -= ECON.BED_COST; st.beds++; placeCats(st); return true; }
  function buyRoom(st) { if (st.rooms.length > 1 || st.beams < ECON.SECOND_ROOM_COST) return false; st.beams -= ECON.SECOND_ROOM_COST; st.rooms.push('back'); st.beds += BACK_BEDS; placeCats(st); return true; }

  /* ================= pairing ================= */
  /* THE FAMILY RULE: close family never pairs (the engine's closeFamily: parents and children, grandparents and
     grandchildren, siblings and half-siblings, aunts, uncles, nieces, nephews, first cousins, and anything as close by
     blood). A cat whose parents are unknown counts as unrelated. It is asked HERE, inside canPair, so pair() can never
     start such a litter whatever the screen shows; deliver() and the engine's litter() refuse again. Cats born of
     relatives in an older save stay as they are: the rule only stops new litters. FAMILY is the one line a player
     reads when two of one family are pointed at. */
  const FAMILY = "They're family. They'd rather nap together.";
  const famMemo = new WeakMap();   /* one pedigree per house, rebuilt whenever a cat is added */
  function familyOf(st) { let m = famMemo.get(st); if (!m || m.n !== st.order.length) { m = { n: st.order.length, fam: S.makeFamily(byId(st)) }; famMemo.set(st, m); } return m.fam; }
  function isFamily(st, a, b) { return !!(a && b) && S.closeFamily(a, b, byId(st), familyOf(st)); }
  /* who the Pair screen may offer a cat: grown cats of the other sex at home, never its family */
  function matesFor(st, cat, now) { return !cat ? [] : owned(st).filter(c => c.sex !== cat.sex && stage(c, now) === 'adult' && !isFamily(st, cat, c)); }
  function canPair(st, q, t, now) {
    if (!q || !t || q.sex !== 'F' || t.sex !== 'M') return { ok: false, why: 'A queen and a tom' };
    if (isFamily(st, q, t)) return { ok: false, why: FAMILY, family: true };
    if (q.home === 'gone' || t.home === 'gone' || q.home === 'window' || t.home === 'window') return { ok: false, why: 'Both must be home' };
    if (stage(q, now) !== 'adult' || stage(t, now) !== 'adult') return { ok: false, why: 'Both must be grown (day ' + ECON.ADULT_DAYS + ')' };
    if (q.restUntil && now < q.restUntil) return { ok: false, why: q.name + ' is resting', until: q.restUntil };
    if (st.pending.some(p => p.dam === q.id)) return { ok: false, why: q.name + ' is expecting' };
    return { ok: true };
  }
  function relation(st, a, b) { return S.relation(a, b, byId(st)); }
  /* odds for the screen: most visible layers first, hidden carriers under "may also appear" */
  const ODDS_ORDER = ['colour', 'pattern', 'white', 'points', 'coat', 'eyes', 'tail', 'toes', 'curl', 'earSize', 'build', 'bold'];
  function oddsFor(q, t) {
    const o = S.pairOdds(q, t, ODDS_ORDER.filter(k => k !== 'sex'));
    const rows = ODDS_ORDER.map(k => ({ layer: k, name: S.LAYERS[k].name, bars: o[k].filter(x => x.p >= .005) })).filter(r => r.bars.length > 1 || (r.bars[0] && r.bars[0].label !== layers(q)[r.layer]));
    return { rows, carries: o.carries };
  }
  function pair(st, qid, tid, now) {
    const q = st.cats[qid], t = st.cats[tid], ok = canPair(st, q, t, now); if (!ok.ok) return ok;
    if (st.beams < ECON.PAIR_COST) return { ok: false, why: 'Not enough Sunbeams' };
    st.beams -= ECON.PAIR_COST;
    const first = st.step === 'pair' && qid === st.firstPair.queen && tid === st.firstPair.tom;
    const seed = first ? st.firstPair.litterSeed : 'L|' + st.salt + '|' + now;
    const p = { dam: qid, sire: tid, seed, at: now, readyAt: first ? now : now + ECON.LITTER_HOURS * HOUR, first };
    st.pending.push(p); if (first) st.step = 'litter';
    const L = deliver(st, now); return { ok: true, pending: p, litter: L[0] || null };
  }
  /* any litter whose time has come is born now */
  function deliver(st, now) {
    const out = [];
    for (const p of st.pending.slice()) {
      const q = st.cats[p.dam], t = st.cats[p.sire];
      /* the family rule: a litter of close family is never born. One an older save has on the way is quietly let go
         (the queen is simply not expecting; no cat is lost, none existed yet). */
      if (!q || !t || isFamily(st, q, t)) { st.pending.splice(st.pending.indexOf(p), 1); continue; }
      if (now < p.readyAt) continue;
      const L = S.litter(q, [t], p.seed, { byId: byId(st) });
      if (!L) { st.pending.splice(st.pending.indexOf(p), 1); continue; }
      if (p.first) { const plan = firstLitterPlan(q, t, L); if (plan) L.kittens = plan.map(id => L.kittens.find(k => k.id === id)); }
      else if (L.kittens.length > ECON.LITTER_CAP) { L.kittens = L.kittens.slice(0, ECON.LITTER_CAP); }
      st.pending.splice(st.pending.indexOf(p), 1); q.restUntil = p.readyAt + ECON.QUEEN_REST_DAYS * DAY;
      for (const k of L.kittens) addCat(st, Object.assign(k, { born: p.readyAt, home: 'basket', from: 'born at home' }));
      const rec = { id: L.id, dam: p.dam, sire: p.sire, at: p.readyAt, kittens: L.kittens.map(k => k.id), lost: L.lost, seen: false, first: !!p.first, kin: relation(st, q, t).level };
      st.litters.push(rec); placeCats(st); out.push(rec);
    }
    return out;
  }
  /* the tags a litter page shows: at most two per kitten, the most visible and surprising first, never the same
     (layer, parent) tag twice on one page when the kitten has anything else; "new" only on a kitten that shows it, and
     kittens that show something new come last so the surprise lands. The first litter: one lesson per kitten. */
  function litterTags(st, L) {
    const q = st.cats[L.dam], t = st.cats[L.sire], used = new Set(), out = [];
    const ks = L.kittens.map(id => st.cats[id]).filter(Boolean).map(k => ({ k, co: S.carriedOn(k, q, t) }));
    const ordered = ks.filter(x => !x.co.hidden.length).concat(ks.filter(x => x.co.hidden.length));
    const word = it => it.kind === 'new' ? 'new: ' + it.look + ', both carried it' : it.text;
    const tone = it => it.kind === 'new' ? 'new' : it.from === 'dam' ? 'her' : 'his';
    ordered.forEach((x, i) => {
      let pick;
      if (L.first) pick = x.co.hidden.length ? [x.co.hidden[0]] : [i === 0 ? x.co.fromDam[0] : x.co.fromSire[0]];
      else {
        const cands = x.co.hidden.slice(0, 1).concat(x.co.fromDam, x.co.fromSire).sort((a, b) => b.score - a.score);
        pick = cands.filter(c => !used.has(c.layer + c.from)).slice(0, 2); if (!pick.length && cands.length) pick = [cands[0]];
      }
      pick = pick.filter(Boolean); pick.forEach(c => used.add(c.layer + c.from));
      out.push({ id: x.k.id, tags: pick.map(c => ({ text: word(c), tone: tone(c), item: c })) });
    });
    return out;
  }
  function welcome(st, litterId) { const L = st.litters.find(l => l.id === litterId); if (!L) return false; L.seen = true; if (L.first) st.step = 'home'; return true; }

  /* ================= plain words (round 4) =================
     The engine names coats in the fancy's words (bicolor, van, torbie, blue, seal point...). Everything the player READS
     goes through plain(): colours as people say them ("black and white", "grey", "ginger"), white patterns described,
     the colourpoint family by the breed everyone knows. The engine's own text is never changed (its tests read it). */
  const POINTS_W = { point: 'Siamese points', sepia: 'Burmese shading', mink: 'Tonkinese shading' };
  const WHITE_W = { bicolor: 'half white', tuxedo: 'tuxedo (a white bib and paws)', van: 'white but for the head and tail', harlequin: 'mostly white, with patches', mitted: 'white mittens', locket: 'a white chest spot' };
  const PLAIN_W = [
    [/\b(bicolor|tuxedo|van|harlequin|mitted|locket|smoke) coats\b/gi, (m, k) => ({ bicolor: 'half-white coats', tuxedo: 'tuxedo coats', van: 'mostly white coats', harlequin: 'mostly white coats', mitted: 'white mittens', locket: 'white chest spots', smoke: 'smoky coats' })[k.toLowerCase()]],
    [/ \(dilute\)/gi, ''], [/\b(point|sepia|mink) (colouring|cats)\b/gi, (m, k, w) => (w === 'cats' ? 'cats with ' : '') + POINTS_W[k.toLowerCase()]], [/\borange\b/gi, 'ginger'], [/\bsmoke cats\b/gi, 'smoky cats'],
    [/\b(black|blue|red|cream|chocolate|lilac|cinnamon|fawn|tortie|tortoiseshell|blue-cream|amber|calico|caliby|torbie) smoke\b/gi, (m, c) => 'smoky ' + c.toLowerCase()], [/^smoke$/i, 'smoky (pale roots)'], [/\bcameo\b/gi, 'silver ginger'],
    [/ bicolor\b/gi, ' and white'], [/ tuxedo\b/gi, ' and white tuxedo'], [/^(longhair )?(.+?) harlequin\b/i, (m, l, c) => (l || '') + 'white with ' + c.toLowerCase() + ' patches'], [/^(longhair )?(.+?) van\b/i, (m, l, c) => (l || '') + 'white with ' + c.toLowerCase() + ' on the head and tail'],
    [/with white locket/gi, 'with a white chest spot'], [/^(bicolor|tuxedo|van|harlequin|mitted|locket)$/i, m => WHITE_W[m.toLowerCase()]],
    [/\btorbie\b/gi, 'tortoiseshell tabby'], [/\bcaliby\b/gi, 'calico tabby'], [/\btortie\b/gi, 'tortoiseshell'],
    [/\bdilute calico\b/gi, 'pale calico'], [/\bdilute \(soft grey or cream\)/gi, 'soft grey or cream colours'], [/\bblue-cream\b/gi, 'grey and cream'],
    [/\bblue\b(?!\s+eyes)(?![^()]*\))/gi, 'grey'], [/\bred\b/gi, 'ginger'], [/\bseal\b/gi, 'dark brown'],
    [/(\w)( lynx)? (point|sepia|mink)\b/gi, (m, a, l, k) => a + (l ? ' tabby' : '') + ', ' + POINTS_W[k.toLowerCase()]], [/\b(point|sepia|mink)\b/gi, m => POINTS_W[m.toLowerCase()]],
    [/\bcolourpoint\b/gi, 'Siamese points'], [/^solid$/i, 'one colour, no stripes'], [/\bdilute\b/gi, 'pale']];
  function plain(text) { let t = String(text === null || text === undefined ? '' : text); const cap = /^[A-Z]/.test(t);
    for (const [re, to] of PLAIN_W) t = t.replace(re, to); return cap ? t.charAt(0).toUpperCase() + t.slice(1) : t; }

  /* ================= requests ================= */
  const REQ_LAYERS = ['colour', 'pattern', 'white', 'coat', 'points', 'eyes', 'tail', 'toes', 'curl'];
  const WORD = { colour: v => ({ black: 'a black cat', red: 'a ginger cat', cream: 'a cream cat', blue: 'a grey-blue cat', tortie: 'a tortoiseshell', 'blue-cream': 'a grey and cream cat', chocolate: 'a chocolate cat', lilac: 'a lilac cat', cinnamon: 'a cinnamon cat', fawn: 'a fawn cat', amber: 'an amber cat', 'light amber': 'a light amber cat', 'all white': 'an all white cat' }[v] || 'a ' + v + ' cat'),
    pattern: v => v === 'solid' ? 'no stripes' : v.replace(' tabby', ' stripes').replace('classic stripes', 'swirled stripes'), white: v => v === 'none' ? 'no white' : v === 'mitted' ? 'white socks' : v === 'white gloves' ? 'white gloves' : v === 'locket' ? 'a white chest spot' : v === 'bicolor' ? 'half white' : v === 'tuxedo' ? 'a white bib and paws' : v === 'van' ? 'white all over but the head and tail' : v === 'harlequin' ? 'mostly white, with patches' : v + ' white',
    coat: v => v.replace('hair', ' coat').replace('short coat', 'a short coat').replace('long coat', 'a long coat'), points: v => v === 'none' ? 'no points' : plain(v), eyes: v => v + ' eyes', tail: v => v === 'full tail' ? 'a full tail' : 'a ' + v, toes: v => v, curl: v => v, bold: () => 'bold' };
  function wantText(want) { const ks = Object.keys(want); const head = ks.find(k => k === 'colour'); const parts = ks.filter(k => k !== 'colour' && k !== 'bold').map(k => WORD[k](want[k]));
    return (want.bold ? 'a bold ' : '') + (head ? WORD.colour(want.colour).replace(/^an? /, want.bold ? '' : 'a ').replace(/^a ([aeiou])/, 'an $1') : (want.bold ? 'cat' : 'a cat')) + (parts.length ? ' with ' + parts.join(' and ') : ''); }
  function matches(cat, want, now) { const L = layers(cat); for (const k in want) { if (k === 'bold') { if (boldOf(cat, now) < 4) return false; } else if (L[k] !== want[k]) return false; } return true; }
  /* features reachable from the player's own cats within one litter (any adult or growing queen and tom who may pair:
     never close family, so no note asks for a kitten only relatives could have) */
  function reachable(st) {
    const cats = owned(st), qs = cats.filter(c => c.sex === 'F'), ts = cats.filter(c => c.sex === 'M'), out = {};
    for (const q of qs.slice(0, 4)) for (const t of ts.slice(0, 4)) { if (isFamily(st, q, t)) continue; const o = S.pairOdds(q, t, REQ_LAYERS); for (const k of REQ_LAYERS) for (const x of o[k]) if (x.p >= .05) { const key = k + '=' + x.label; out[key] = Math.max(out[key] || 0, x.p); } }
    return out;
  }
  function makeRequest(st, now) {
    const shown = new Set(); for (const c of owned(st)) { const L = layers(c); for (const k of REQ_LAYERS) shown.add(k + '=' + L[k]); }
    const R = reachable(st), r = S.rngFrom(S.sha256('SS5/request|' + st.salt + '|' + st.requestsDone + '|' + st.requests.length), 'req');
    const near = Object.keys(R).filter(k => !shown.has(k) && !/=none$|=usual toes|=straight ears|=full tail|=shorthair/.test(k));
    const have = [...shown].filter(k => !/=none$|=usual toes|=straight ears|=full tail|=shorthair/.test(k));
    let want = {}, reach = 'near';
    const long = st.requests.every(q => q.reach !== 'long') && (st.requestsDone % 3 === 2);
    if (long) { const sh = S.shares(k => null, ['points', 'toes', 'curl', 'tail', 'coat']), pool = [];
      for (const k in sh) for (const x of sh[k]) if (x.p < .08 && x.p > .001 && !R[k + '=' + x.label]) pool.push(k + '=' + x.label);
      if (pool.length) { const [k, v] = pool[Math.floor(r() * pool.length)].split('='); want[k] = v; reach = 'long'; } }
    if (!Object.keys(want).length) {
      const src = near.length ? near : have; if (!src.length) return null; const [k, v] = src[Math.floor(r() * src.length)].split('='); want[k] = v; reach = near.length ? 'near' : 'home';
      if (r() < .5 && have.length) { const [k2, v2] = have[Math.floor(r() * have.length)].split('='); if (k2 !== k) want[k2] = v2; }
      if (r() < .25) want.bold = true;
    }
    const n = Object.keys(want).length, gift = Math.min(ECON.REQUEST_MAX, ECON.REQUEST_MIN + (n - 1) * 4 + (reach === 'long' ? 6 : 0));
    const FURN = GIFTS;
    const req = { id: S.sha256('SS5/req|' + st.salt + '|' + now + '|' + st.requestsDone).slice(0, 10), want, text: wantText(want), reach, gift, furniture: FURN[Math.floor(r() * FURN.length)], at: now,
      family: ['the Okafor family', 'Mrs Lindqvist', 'the baker on the corner', 'two sisters at number 9', 'a retired teacher', 'the Nguyen family', 'a lighthouse keeper', 'the flat upstairs'][Math.floor(r() * 8)] };
    return req;
  }
  function tickRequests(st, now) {
    if (st.step !== 'home' && st.step !== 'done') return [];
    const added = [];
    while (st.requests.length < ECON.MAX_REQUESTS && (st.requests.length === 0 || now - st.lastRequestAt >= ECON.REQUEST_HOURS * HOUR)) {
      const q = makeRequest(st, now); if (!q) break; st.requests.push(q); st.lastRequestAt = now; added.push(q); if (added.length >= 1 && st.requests.length > 1) break;
    }
    return added;
  }
  /* send a matching cat to a request: Sunbeams and a piece of furniture that remembers who earned it */
  function fulfil(st, reqId, catId, now) {
    const q = st.requests.find(x => x.id === reqId), c = st.cats[catId];
    if (!q || !c || c.home === 'gone' || c.home === 'window') return { ok: false, why: 'No such cat' };
    if (stage(c, now) === 'kitten') return { ok: false, why: 'Too young to leave home' };
    if (!matches(c, q.want, now)) return { ok: false, why: c.name + ' is not ' + q.text };
    c.home = 'gone'; c.left = now; c.leftTo = q.family;
    earn(st, q.gift, 'a request answered', now);
    const item = { id: q.furniture, from: c.name + "'s new family", catId: c.id, at: now };
    st.store.push(item); st.requests.splice(st.requests.indexOf(q), 1); st.requestsDone++; placeCats(st);
    return { ok: true, gift: q.gift, item };
  }
  function placeFurniture(st, storeIdx, slotId) { const it = st.store[storeIdx]; if (!it) return false; if (st.furniture[slotId]) st.store.push(st.furniture[slotId]); st.furniture[slotId] = it; st.store.splice(storeIdx, 1); return true; }

  /* ================= save ================= */
  function serialize(st) { return JSON.stringify(st); }
  function deserialize(s) { const st = JSON.parse(s); if (!st || st.v !== VERSION || !st.cats || !st.order) throw new Error('bad save'); ensureStreet(st); return st; }
  function catCode(c) { return S.encodeCat(c); }
  function readCode(code, now) { const c = S.decodeCat(code); if (!c) return null; c.born = now - 30 * DAY; return c; }

  /* tick: everything time does */
  function tick(st, now) { const born = deliver(st, now); tickNaps(st, now); const reqs = tickRequests(st, now); return { born, reqs }; }

  return { plain, GIFTS, litterTags, firstLitterPlan, ECON, DAY, HOUR, MIN, dayKey, hourOf, isDay, ageDays, stage, lifeDays, layers, owned, everyone, inRoom, catOf, boldOf, firstPair, firstLitterOK,
    newState, addCat, earn, visit, tapMote, nappers, warmth, tickNaps, napLeft, pet, care, strayToday, giveStray, isShy, placeCats, buyBed, buyRoom,
    canPair, relation, isFamily, matesFor, FAMILY, oddsFor, pair, deliver, welcome, reachable, makeRequest, tickRequests, matches, wantText, fulfil, placeFurniture,
    serialize, deserialize, catCode, readCode, tick, VERSION,
    ensureStreet, homeCell, setHome, isFirstGift, streetGift, noteCell, streetMeet, streetGive, metWaiting, collectPatch, patchTaken };
});
