const { D, H, X, Game, Bot, NK } = require('../engine.js');
const N = +process.argv[2] || 300,
  off = +process.argv[3] || 0;
const rng = (s) => () => {
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  return s / 4294967296;
};
const bad = {},
  st = { maxPow: 0, maxDraw: 0, maxCards: 0, maxPt: 0, maxHit: 0, capLoss: 0 };
const flag = (k, s) => {
  (bad[k] = bad[k] || []).push(s);
};
const t0 = Date.now();
let games = 0;
function zones(g) {
  const z = [];
  const a = (n, l) => l && l.forEach((c) => z.push([n, c]));
  for (const p of g.players) for (const k of ['hand', 'deck', 'discard', 'play', 'stash', 'weapons', 'armor', 'places']) a(k + p.i, p[k]);
  a('grave', g.grave);
  if (g.boss && g.boss.held) a('bheld', g.boss.held);
  for (const p of g.players) if (p.asleep) a('asleep' + p.i, p.asleep);
  for (const t of 'WFL') {
    a('row', g.rows[t]);
    a('dk', g.decks[t]);
    g.rows[t].forEach((m) => a('held', m.held));
  }
  for (const q of g.ask) if (q.foe) a('foe', [q.foe]);
  return z;
}
function run(s, check, recT) {
  const r = rng(s * 77 + 5),
    ids = Object.keys(H),
    h = [];
  const np = 2 + (s % 3);
  while (h.length < np) {
    const z = ids[(r() * ids.length) | 0];
    if (!h.includes(z)) h.push(z);
  }
  const g = Game(
    s * 991 + 3,
    ['You', 'B', 'C', 'D'].slice(0, np),
    h,
    1 + (s % 3) * 0.3,
    undefined,
    undefined,
    ['lab', 'home', 'heist', 'boat', 'woods', 'crown', 'band', 'enemy', 'house', 'life', 'smart', 'fire'][s % 12],
  );
  let seen = null,
    k = 0,
    turnActs = 0;
  const chk = (w) => {
    if (!check) return;
    const z = zones(g),
      m = new Map();
    for (const [n, c] of z) {
      if (m.has(c.u)) flag('dup ' + w, [s, g.round, c.id, m.get(c.u), n]);
      m.set(c.u, n);
    }
    if (seen) for (const [u, n] of seen) if (!m.has(u)) flag('lost ' + w, [s, g.round, u, n, k]);
    seen = m;
    for (const p of g.players) {
      for (const f of ['points', 'life', 'shield', 'xp']) if (p[f] < 0 || p[f] !== p[f]) flag('neg ' + f, [s, g.round, p[f]]);
      if (!p.dead && p.life <= 0) flag('life0 alive', s);
      for (const f of ['pow', 'str']) if (p.T[f] < 0 || p.T[f] !== p.T[f]) flag('neg ' + f, [s, w, p.T[f]]);
      st.maxPow = Math.max(st.maxPow, p.T.made);
      st.maxDraw = Math.max(st.maxDraw, p.T.drew);
      st.maxCards = Math.max(st.maxCards, p.T.cards || 0);
      if (p.weapons.length > g.slots(p, 'weapon') || p.armor.length > g.slots(p, 'armor')) flag('overslots', [s, g.round, w]);
      if (p.places.length > 2) flag('overplaces', s);
    }
    for (const m of 'WFL'.split('').flatMap((t) => g.rows[t])) if (D[m.id].h && g.hp(m) <= 0) flag('hp0', [s, m.id]);
  };
  chk('start');
  while (!g.over && k++ < 4000) {
    const p = g.me();
    if (g.ask.length) {
      const q = g.ask[0],
        l = q.list();
      if (q.p.bot) flag('bot ask stuck', s);
      if (!l.length) flag('empty ask', [s, q.title]);
      const i = q.opt && r() < 0.25 ? -1 : (r() * l.length) | 0,
        n = g.ask.length,
        q0 = q;
      g.answer(i);
      if (g.ask[0] === q0) flag('ask stuck', [s, q.title]);
      chk('answer ' + q.want + ' ' + ((l[i] && l[i].o) || i));
      continue;
    }
    if (p.bot) {
      let n = 0;
      while (!g.over && !p.dead && g.me() == p && n++ < 200 && Bot.step(g, p)) chk('botstep');
      if (n > 150) flag('long bot turn', s);
      if (!g.over) g.endTurn();
      chk('botend');
      continue;
    }
    if (p.dead) {
      flag('dead me', [s, g.round]);
      break;
    }
    const o = [];
    p.hand.forEach((c) => {
      if (!g.cantPlay(p)) o.push(['play', c], ['play', c], ['play', c]);
    });
    for (const t of 'WFL') {
      if (g.canFlip(p, t)) o.push(['flip', t]);
      for (const c of g.rows[t]) {
        if (D[c.id].h) {
          if (g.canFight(p, c)) o.push(['fight', c], ['fight', c]);
        } else if (g.price(p, c) <= p.T.pow && !g.cantBuy(p)) o.push(['buy', c], ['buy', c]);
      }
    }
    if (g.final && g.canFight(p, g.final)) o.push(['fight', g.final]);
    if (g.boss && g.canFight(p, g.boss)) o.push(['fight', g.boss]);
    if (r() < 0.02 && !p.T.ls) o.push(['lastStand']);
    if (!o.length || r() < 0.03) {
      g.endTurn();
      chk('end');
      continue;
    }
    const [a, c] = o[(r() * o.length) | 0];
    const res = a == 'lastStand' ? g.lastStand(p) : g[a](p, c);
    if (!res) flag('legal refused ' + a, [s, c && c.id]);
    chk(a + ' ' + ((c && c.id && D[c.id].k) || ''));
  }
  if (!g.over) flag('no finish', [s, g.round]);
  return JSON.stringify([g.round, g.log.map((l) => l.s), g.players.map((p) => [p.points, p.life])]);
}
for (let s = off; s < off + N && Date.now() - t0 < 80000; s++) {
  games++;
  let a;
  try {
    a = run(s, true);
    const b = run(s, false);
    if (a !== b) flag('nondeterministic', s);
  } catch (e) {
    flag('throw ' + e.message, [s, e.stack.split('\n').slice(1, 4).join('|')]);
  }
}
console.log('games', games, st);
for (const k in bad) console.log(k, bad[k].length, JSON.stringify(bad[k].slice(0, 3)));
