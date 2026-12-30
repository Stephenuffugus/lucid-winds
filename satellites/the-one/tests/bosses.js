// proves each boss power does what its card says
const { Game, D, H, BOSS, LOOT } = require('../engine.js');
const B = Object.values(BOSS).flat();
const T = {};
const mkg = (id, seed = 5) => {
  const g = Game(seed, ['A', 'B', 'C'], ['joan', 'leo', 'hboud'], 1, 'time', 'lab');
  let u = 5000;
  g.U = (i) => ({ u: u++, id: i });
  for (const p of g.players) {
    p.points = 10;
    p.life = 12;
    p.bot = true;
  }
  for (const t of 'WFL') g.rows[t] = ['oak', 'tinker', 'red'].slice(0, 3).map((i) => g.U(i));
  if (id) {
    g.boss = g.U(id);
    g.boss.form = 0;
    g.boss.wait = 0;
    g.boss.rest = 0;
    g.boss.act = 0;
  } else g.boss = null;
  return g;
};
const round = (g) => {
  const r = g.round;
  let k = 0;
  while (g.round == r && k++ < 9 && !g.over) {
    while (g.ask.length) g.answer(0);
    g.endTurn();
  }
  return g;
};
const play = (g, ids) => {
  const p = g.me();
  p.hand = ids.map(g.U);
  for (const c of [...p.hand])
    if (p.hand.includes(c)) {
      g.play(p, c);
      while (g.ask.length) g.answer(0);
    }
  return p;
};
const both = (id, f) => [f(mkg(id)), f(mkg(null))];
const lifeAfter = (g) => {
  for (const p of g.players) p.life = 12;
  round(g);
  return g.players.map((p) => p.life);
};
const isolate = (g) => {
  for (const t of 'WFL') g.rows[t] = g.rows[t].filter((c) => !D[c.id].h);
  return g;
};
T.kraken = () => {
  const g = mkg('kraken');
  round(g);
  return g.boss.held && g.boss.held.length > 0;
};
T.whaleb = () => {
  const g = mkg('whaleb'),
    p = g.me(),
    v = g.U('goblin');
  g.rows.W[0] = v;
  p.T.str = 50;
  const b = p.points;
  g.fight(p, v);
  return p.points == b && g.boss.bank && g.boss.bank[p.i] > 0;
};
T.gale = () => {
  const g = mkg('gale');
  g.players[1].hand = [g.U('odin')];
  const x = g.players[1].hand[0];
  let q = 0;
  while (g.round < 2 && q++ < 9) g.endTurn();
  return g.log.some((e) => /Typhon blew/.test(e.s));
};
T.krakatoa = () => {
  const g = mkg('krakatoa');
  round(g);
  return g.log.some((e) => /Krakatoa burned/.test(e.s));
};
T.nemeanb = () => {
  const g = mkg('nemeanb'),
    p = g.me();
  p.T.str = 99;
  p.T.pow = 0;
  const a = g.canFight(p, g.boss);
  p.T.str = 0;
  p.T.pow = 99;
  return !a && g.canFight(p, g.boss);
};
T.colossus = () => {
  const g = mkg('colossus'),
    p = g.me();
  p.T.str = 0;
  p.T.pow = 99;
  const a = g.canFight(p, g.boss);
  p.T.str = 99;
  return !a && g.canFight(p, g.boss);
};
T.hydrab = () => {
  const g = mkg('hydrab'),
    a = g.hp(g.boss),
    h = g.hits(g.boss);
  round(g);
  return g.hp(g.boss) == a + 4 && g.hits(g.boss) == h + 1;
};
T.wintr = () => {
  const [a, b] = both('wintr', (g) => g.price(g.me(), g.rows.W[0]));
  return a == b + 2;
};
T.spidq = () => {
  const g = mkg('spidq'),
    p = g.me();
  p.T.pow = 99;
  g.buy(p, g.rows.W[0]);
  return !g.buy(p, g.rows.W.find((c) => !D[c.id].h) || g.rows.F[0]) && !!g.cantBuy(p);
};
T.friday = () => {
  const g = mkg('friday'),
    p = play(g, Array(7).fill('grease'));
  return p.play.length == 5;
};
T.algo = () => {
  const [a, b] = both('algo', (g) => {
    play(g, ['tinker', 'bear']);
    return g.me().T.made;
  });
  return a < b;
};
T.customer = () => {
  const g = mkg('customer');
  g.boss.tag = 'Royal';
  const p = play(g, ['bear']);
  return p.T.made <= 1;
};
T.redb = () => {
  const g = isolate(mkg('redb'));
  round(g);
  return g.log.some((e) => /comes around again/.test(e.s));
};
T.blackk = () => {
  const f = (g) => {
    const p = g.me();
    p.armor = [g.U('plate')];
    return g.defense(p);
  };
  const [a, b] = both('blackk', f);
  return a < b;
};
T.davy = () => {
  const f = (g) => {
    const p = g.me();
    p.armor = [g.U('plate')];
    p.weapons = [g.U('sword')];
    return g.defense(p) + g.attackBase(p);
  };
  const [a, b] = both('davy', f);
  return a < b;
};
T.emperb = () => {
  const [a, b] = both('emperb', (g) => {
    const p = g.me();
    g.endTurn();
    return p.hand.length;
  });
  return a == b - 1;
};
T.dragon = () => {
  const g = mkg('dragon');
  round(g);
  return g.boss.hoard == 3;
};
T.zeus = () => {
  const g = mkg('zeus'),
    p = g.me();
  play(g, ['odin']);
  return p.life <= 10;
};
T.kidking = () => {
  const g = isolate(mkg('kidking'));
  g.players[1].points = 30;
  for (const p of g.players) p.life = 12;
  round(g);
  const hit = g.log.filter((e) => /(took|blocked).*Mad King/.test(e.s)).map((e) => e.p);
  return hit.length > 0 && hit.every((i) => i == 1);
};
T.ragna = () => {
  const [a, b] = both('ragna', (g) => g.attackBase(g.me()));
  return a == 2 * b;
};
T.fortuna = () => {
  const s = new Set();
  for (let i = 0; i < 6; i++) {
    const g = mkg('fortuna');
    for (const t of 'WFL')
      for (const c of g.rows[t]) {
        c.u += i;
        s.add(g.price(g.me(), c));
      }
  }
  return s.size > 3;
};
T.fafnir = () => {
  const g = mkg('fafnir'),
    p = g.me();
  p.T.pow = 99;
  g.buy(p, g.rows.W[0]);
  return p.life == 10;
};
T.rasp = () => {
  const g = mkg('rasp'),
    p = g.me();
  p.T.str = 99;
  g.fight(p, g.boss);
  return g.boss.id == 'rasp' && !g.boss.rest && p.loot == 1;
};
T.boogb = () => {
  const g = mkg('boogb'),
    p = play(g, ['grease', 'grease']);
  return p.T.made == 1;
};
T.sharkq = () => {
  const g = isolate(mkg('sharkq'));
  g.players[2].life = 5;
  round(g);
  const h = g.log.filter((e) => /Great White/.test(e.s) && e.p >= 0).map((e) => e.p);
  round(g);
  const n = g.log.filter((e) => /Great White strikes/.test(e.s)).length;
  return h.length == 1 && h[0] == 2 && n == 2;
};
T.wormq = () => {
  const g = mkg('wormq'),
    p = g.players[1],
    c = g.U('jungle');
  p.places = [c];
  round(g);
  return !p.places.length && [...p.discard, ...p.deck, ...p.hand].includes(c);
};
T.plagueq = () => {
  const g = mkg('plagueq'),
    n = () => g.players.reduce((a, p) => a + g.own(p).filter((c) => c.id == 'bad').length, 0),
    a = n();
  round(g);
  return n() == a + 3;
};
T.locustq = () => {
  const g = mkg('locustq'),
    p = g.players[1];
  p.points = 30;
  p.discard = [g.U('odin')];
  g.first = 1;
  let k = 0;
  while (g.round < 2 && k++ < 9) {
    if (g.me() == p && !p.discard.some((c) => c.id == 'odin')) 0;
    g.endTurn();
  }
  return g.log.some((e) => /Locust King/.test(e.s) && e.p == 1);
};
T.swampq = () => {
  const [a, b] = both('swampq', (g) => g.canFlip(g.me(), 'W'));
  return !a && b;
};
T.raptorq = () => {
  const g = isolate(mkg('raptorq')),
    p = g.me();
  p.T.str = 20;
  const a = g.need(p, g.boss).total;
  g.rows.F.push(g.U('goblin'));
  return g.need(p, g.boss).total == a - 2;
};
T.treeq = () => {
  const [a, b] = both('treeq', (g) => {
    const p = g.me();
    p.life = 5;
    play(g, ['resur', 'healh']);
    return p.life;
  });
  return a == 5 && b > 5;
};
T.jerseyq = () => {
  const g = mkg('jerseyq'),
    p = g.me(),
    v = g.U('goblin');
  g.rows.W[0] = v;
  p.T.str = 99;
  p.T.xatk = 3;
  const a = g.canFight(p, g.boss);
  g.fight(p, v);
  while (g.ask.length) g.answer(1);
  return !a && g.canFight(p, g.boss);
};
T.bomberq = () => {
  const g = isolate(mkg('bomberq'));
  round(g);
  const a = g.log.some((e) => /bomb went off/.test(e.s));
  const warn = g.incoming(g.me()).l.some((e) => /bomb/.test(e[0]));
  isolate(g);
  round(g);
  return !a && warn && g.log.some((e) => /bomb went off/.test(e.s)) && g.log.filter((e) => /took 6 from the bomb/.test(e.s)).length > 0;
};
T.caponeq = () => {
  const g = mkg('caponeq');
  g.endTurn();
  const p = play(g, ['grease', 'grease', 'grease']);
  return p.T.made == 1;
};
T.ghosttr = () => {
  const g = isolate(mkg('ghosttr'));
  round(g);
  isolate(g);
  round(g);
  return g.log.filter((e) => /Phantom Train strikes/.test(e.s)).length == 2;
};
T.repoq = () => {
  const g = isolate(mkg('repoq')),
    p = g.players[1];
  p.armor = [g.U('hat')];
  g.boss.us = 9;
  round(g);
  return !p.armor.length && g.log.some((e) => /repossessed/.test(e.s));
};
T.handq = () => {
  const g = mkg('handq'),
    p = g.me(),
    c = g.rows.L[0],
    a = g.price(p, c);
  p.T.pow = 99;
  g.buy(p, g.rows.W[0]);
  const b = g.price(p, c);
  return b == a + 1;
};
T.criticq = () => {
  const [a, b] = both('criticq', (g) => {
    const id = Object.keys(D).find((i) => D[i].c == 2 && D[i].p > 0 && D[i].t == 'W' && D[i].k == 'ally');
    play(g, [id]);
    return g.me().T.made;
  });
  return a < b;
};
T.ringmq = () => {
  const g = mkg('ringmq');
  const p = g.me();
  round(g);
  return g.log.some((e) => /Ringmaster passed/.test(e.s));
};
T.refq = () => {
  const f = (g) => {
    const p = g.me();
    p.lvl = 2;
    return g.attacks(p);
  };
  const [a, b] = both('refq', f);
  return a == 1 && b == 2;
};
T.gmasterq = () => {
  const [a, b] = both('gmasterq', (g) => {
    const p = g.me();
    play(g, ['tinker', 'tinker']);
    return p.life;
  });
  return a == b - 1;
};
T.collq = () => {
  const g = mkg('collq'),
    p = g.me();
  const a = g.need(p, g.boss).total;
  for (let i = 0; i < 10; i++) p.deck.push(g.U('grease'));
  return g.need(p, g.boss).total == a - 2;
};
T.djinnq = () => {
  const [a, b] = both('djinnq', (g) => {
    const p = g.me();
    play(g, ['grease', 'owl', 'qhugin']);
    return p.life;
  });
  return a < b;
};
T.erlq = () => {
  const [a, b] = both('erlq', (g) => {
    play(g, ['odin']);
    return g.me().T.made;
  });
  return a == b - 2;
};
T.fisherq = () => {
  const f = (g) => {
    const p = g.me();
    p.places = [g.U('eden2')];
    play(g, ['oak', 'oak']);
    return p.T.made;
  };
  const [a, b] = both('fisherq', f);
  return a < b;
};
T.osirisq = () => {
  const g = isolate(mkg('osirisq'));
  g.players[1].points = 30;
  g.players[2].points = 1;
  round(g);
  return g.log.some((e) => /scales of Osiris/.test(e.s) && e.p == 1);
};
T.maryq = () => {
  const [a, b] = both('maryq', (g) => {
    play(g, ['grease', 'grease', 'grease', 'grease']);
    return g.me().life;
  });
  return a == b - 2;
};
T.scratchq = () => {
  const g = mkg('scratchq'),
    h = mkg(null),
    p = g.me(),
    q = h.me();
  const a = g.price(p, g.rows.L[0]),
    b = h.price(q, h.rows.L[0]);
  p.T.pow = 99;
  g.buy(p, g.rows.W[0]);
  const c = g.price(p, g.rows.L[0]);
  return a == Math.max(1, b - 4) && c == b && p.life == 9;
};
T.sirenqq = () => {
  const [a, b] = both('sirenqq', (g) => {
    const p = g.me();
    p.hero.id = 'goose';
    return g.attacks(p);
  });
  return a < b;
};
T.redq = () => {
  const g = isolate(mkg('redq'));
  g.boss.us = -9;
  round(g);
  return g.log.some((e) => /Red Death took/.test(e.s)) && g.players.every((p) => p.life <= 10);
};
let bad = 0;
for (const b of B) {
  let o;
  try {
    o = T[b] ? T[b]() : 'no test';
  } catch (e) {
    o = 'ERR ' + e.message;
  }
  if (o !== true) {
    bad++;
    console.log(b, D[b].n, o);
  }
}
console.log(B.length, 'bosses,', Object.values(LOOT).flat().length, 'cards,', bad, 'failing');
const n = {};
for (const k in D) (n[D[k].n] = n[D[k].n] || []).push(k);
console.log(Object.entries(n).filter((e) => e[1].length > 1 && e[1].some((k) => k[0] == 'L' || B.includes(k))));
