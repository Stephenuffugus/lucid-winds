{
  const $ = (i) => document.getElementById(i),
    lack = new Set(), // icons asked for before their file was in
    ic = (k) => (IC[k] || lack.add(k), `<svg viewBox="0 0 512 512" aria-hidden="true">${IC[k] || ''}</svg>`),
    V = 'v38', // v24 had batch two, v25 batch three as well, v26 batch four, v27 batch five, v28 the new names, tags and six new rules, v29 batch six, v30 batch seven and the open deal, v31 batch eight and two rules, v32 batch nine, v33 batch ten, v34 the link cards, 49 tags and the leaning deal, v35 the second forty one
    SAME = ['v21', 'v22', 'v23', 'v24', 'v25', 'v26', 'v27', 'v28', 'v29', 'v30', 'v31', 'v32', 'v33', 'v34', 'v35', 'v36', 'v37', V], // saves the rules still play back move for move. The engine deals each one the cards, tags and rules of its own version
    ver = (document.currentScript?.src || '').split('?')[1] || '',
    ls = {
      get(k) {
        try {
          return JSON.parse(localStorage.getItem('theone.' + k));
        } catch (e) {
          return null;
        }
      },
      set(k, v) {
        try {
          localStorage.setItem('theone.' + k, JSON.stringify(v));
        } catch (e) {}
      },
    };
  let g = null,
    rec = null,
    seen = 0,
    quiet = false,
    modal = null,
    known = ls.get('found') || {},
    sel = { f: ls.get('fin') || 'any', h: null, n: 2, l: ls.get('lvl') || ((ls.get('rec') || {}).w ? 1 : 0.6), opts: [] };
  // icons-more.js comes after the first screen is up. A game that could need it waits for it, the taught first game does not
  let whole = false,
    next = null;
  const rest = new Promise((ok) => {
    const load = (again) => {
      const e = document.createElement('script');
      e.src = `icons-more.js?${ver}`;
      e.onload = () => ok((whole = true));
      e.onerror = () => (again ? setTimeout(load, 2500) : ok((whole = true)));
      document.body.append(e);
    };
    setTimeout(load, 60, true);
  });
  rest.then(() => {
    const some = lack.size;
    lack.clear();
    if (!some) return;
    if (!g) pickDraw();
    else if (!stage && !flow && !watch && !diceOn) draw();
  });
  // the very first game is dealt by hand: three beasts that wake each other, in place of three plain cards
  function firstHand() {
    const p = g.players[0],
      a = p.hand.filter((c) => c.id == 'grease');
    ['beeswarm', 'spider', 'frog1'].forEach((id, i) => a[i] && (a[i].id = id));
    const b = p.deck.find((c) => c.id == 'grease'),
      c = p.deck.find((c) => c.id == 'bad');
    if (b) b.id = 'duck';
    if (c) c.id = 'wolfpack';
  }
  const FIRST = { k: 1, t: 'boat', s: 26, l: 0.6, f: 'time', h: ['joan', 'sasquatch', 'baba'] };
  // and while its title is read, the pictures of the table it will open on come in, so the first thing you see is beads
  rest.then(() => {
    if (g || !firstEver()) return;
    const w = Game(FIRST.s, NAMES.slice(0, 3), FIRST.h, FIRST.l, FIRST.f, FIRST.t);
    new Set([...'WFL'].flatMap((t) => w.rows[t].map((c) => c.id)).concat(w.boss ? w.boss.id : [], 'beeswarm', 'spider', 'frog1', 'grease')).forEach(artIn);
  });
  const NAMES = ['You', 'Mags', 'Otis', 'Pickle'],
    me = () => g.players[0],
    mine = () => g && !g.over && g.turn == 0;
  const KN = { ally: 'Ally', item: 'Item', deed: 'Deed', place: 'Place', weapon: 'Weapon', armor: 'Armor', villain: 'Villain', boss: 'Boss' };
  function save() {
    const s = g && !g.over ? rec : null;
    if (!quiet) ls.set('game', s);
  }
  function needText(s) {
    return s
      .split('|')
      .map((q) => (q[0] == '#' ? D[q.slice(1)].n : q == '=villain' ? 'captured villain' : 'any ' + q))
      .join(' or ');
  }
  // finished pictures: look/art.js names the ids that have one. A picture is fetched the first time its card or hero is seen and
  // takes the icon's place when it is in. Everything that has none keeps its icon
  const ART = window.ART || {},
    pics = {}; // id to its picture, once that is in
  function pic(id) {
    const o = H[id] || D[id],
      e = pics[id];
    if (e) return `<img class="pict${e.naturalWidth > 1.6 * e.naturalHeight ? ' wide' : ''}" alt="" decoding="sync" draggable="false"${ART[id][2] ? ` style="--eye:${ART[id][2]}%"` : ''} src="${e.src}">`;
    if (!ART[id]) return ic(o.i);
    artIn(id);
    return ic(o.i).replace('<svg', `<svg data-pict="${id}"${lost[id] ? ' class="late"' : ''}`);
  }
  const asked = {},
    lost = {}; // could not be fetched: until it is in, its icon stands there
  function artIn(id) {
    if (quiet || !ART[id]) return Promise.resolve();
    beadsIn(id);
    return (asked[id] =
      asked[id] ||
      new Promise((done) => {
        const e = new Image();
        e.src = `look/art/${id}.webp?v=${ART[id][0]}`;
        e.decode().then(
          () => {
            pics[id] = e;
            delete lost[id];
            for (const q of document.querySelectorAll(`svg[data-pict="${id}"]`)) q.outerHTML = pic(id);
            done(e);
          },
          // no way through just now: the icon stays, and it is asked for again later
          () => {
            lost[id] = 1;
            for (const q of document.querySelectorAll(`svg[data-pict="${id}"]`)) q.classList.add('late');
            setTimeout(() => delete asked[id], 2e4);
            done();
          },
        );
      }));
  }
  // everything that may come up in a turn is asked for before it is needed, so no effect has to wait for its picture
  function fetchAll() {
    if (quiet || !g) return;
    const l = [g.final, g.boss, ...Object.values(g.rows).flat()];
    for (const p of g.players) l.push(p.hero, ...p.weapons, ...p.armor, ...p.places, ...p.play, ...(p == g.players[0] ? [...p.hand, ...p.deck, ...p.discard] : []));
    for (const c of l) c && !asked[c.id] && artIn(c.id);
  }
  // what is about to be shown large, with its picture and its beads in. A slow line holds the game up for a second at the most
  const inHand = (...l) => Promise.race([Promise.all(l.filter(Boolean).map((id) => Promise.all([artIn(id), beadsIn(id)]))), new Promise((r) => setTimeout(r, 1000))]);
  // the picture small, on a cloth of its own that can fly
  function woven(e, w) {
    const c = document.createElement('canvas'),
      k = Math.min(3, devicePixelRatio || 1),
      f = w / Math.max(e.naturalWidth, e.naturalHeight),
      x = e.naturalWidth * f,
      y = e.naturalHeight * f;
    c.width = c.height = w * k;
    const g2 = c.getContext('2d');
    g2.imageSmoothingQuality = 'high';
    g2.drawImage(e, ((w - x) / 2) * k, ((w - y) / 2) * k, x * k, y * k);
    c.className = 'plate';
    c.style.width = c.style.height = w + 'px';
    return c;
  }
  const angry = (c) => D[c.id].k == 'villain' && !['hippo', 'train', 'shark', 'grudge'].includes(kindOf(c)) && (c.age || 0) >= RULE.angryAt;
  const TC = {
    Beast: '#8a4b1f',
    Plant: '#2c7a2c',
    Storm: '#2467b8',
    Fire: '#c5321c',
    Machine: '#5a6670',
    Mind: '#0d7f86',
    Royal: '#7a3aa8',
    Trickster: '#b8267c',
    Spirit: '#4a4fb5',
    Feast: '#a86400',
  };
  const TI = {
      Beast: 'paw',
      Plant: 'three-leaves',
      Storm: 'lightning-trio',
      Fire: 'flame',
      Machine: 'gears',
      Mind: 'brain',
      Royal: 'crown',
      Trickster: 'domino-mask',
      Spirit: 'ghost',
      Feast: 'meal',
    },
    ti = (t) => `<span class="ti" style="background:${TC[t]}" title="${t}">${ic(TI[t])}</span>`;
  const chip = (t, x) => `<i class="tg" style="background:${TC[t]}">${x || t}</i>`;
  const tx = (x) => x.replace(/\b(Beast|Plant|Storm|Fire|Machine|Mind|Royal|Trickster|Spirit|Feast)(s?)\b/g, (m, t) => chip(t, m));
  const worth = (c) => (D[c.id].fin ? RULE.blow : D[c.id].v + (c.b || 0) + (c.hoard || 0) + (c.act || 0));
  const shown = new Set();
  // a very long word may break where a reader would break it
  const BREAK = 'Rumpel-stiltskin Flame-thrower Tutan-khamun Victor-ville Wide-combe Bronto-saurus Bander-snatch Warden-clyffe Charle-magne Franken-stein Sledge-hammer Schehera-zade Quasi-modo Shoe-maker Necro-nomicon Mephis-topheles Tumble-weeds Humming-bird Passe-partout Philo-sopher Execu-tioner Remem-bered Station-master Shah-maran'.split(' ').map((w) => [w.replace('-', ''), w.replace('-', '\u00ad')]),
    soft = (n) => BREAK.reduce((s, [a, b]) => s.replace(a, b), n);
  function card(c, o = {}) {
    const fresh = o.z == 'm' && !shown.has(c.u) && !(bare && bare.u == c.u);
    if (o.z == 'm') shown.add(c.u);
    const ov = o.z == 'm' ? empty(c) : '';
    const d = D[c.id],
      foe = !!d.h && !o.own;
    return `<button class="card ${fresh ? 'new ' : ''}${foe ? 'foe ' : ''}${d.k == 'boss' ? 'boss ' : ''}${!foe && d.c >= 7 ? 'leg ' : ''}${o.can ? 'can ' : ''}${o.glow || ''}" data-u="${c.u}" data-z="${o.z || ''}"><div class="art b${d.t}">${pic(c.id)}</div>${ov}${(o.z == 'm' || o.z == 'h') && g && g.players[0].ch < 3 && taleFit(g.players[0].tale, c.id) ? '<span class="bk" title="Fits your tale"></span>' : ''}<div class="nm${/\w{10}/.test(d.n) ? ' lw' : ''}${d.n.length > 19 ? ' ln' : ''}${d.n.length > 25 ? ' xl' : ''}">${soft((o.z == 'm' || (o.z == 'h' && innerHeight <= 700)) && d.n.length > 13 && (innerHeight <= 700 || (g && ['W', 'F', 'L'].some((t) => g.rows[t].length > 3 && g.rows[t].includes(c)))) ? d.n.replace(/^The /, '') : d.n)}</div><div class="sub">${foe ? `<span class="ht">Hits ${g.hits(c, me())} · ${worth(c)}pt</span><br>` : ''}${foe && !d.mn && angry(c) ? '<b class="mn ang">Angry</b>' : ''}${foe && d.mn ? `<b class="mn ${angry(c) ? 'ang' : ''}">${g && g.grows(c) ? g.grows(c).join(' ') + ' next' : (angry(c) && innerHeight > 700 ? 'Angry. ' : '') + d.mn}${c.fuse ? ' ' + c.fuse : ''}${c.tag ? ' ' + c.tag : ''}${c.held && c.held.length ? ' ' + c.held.length : ''}${c.bank ? ' ' + Object.values(c.bank).reduce((a, b) => a + b, 0) : ''}</b>` : ''}${d.tags.length ? `<span class="tgs">${d.tags.map((t) => (o.z || o.sm ? ti(t) : chip(t))).join('')}</span>` : ''}</div>${o.rib ? `<div class="rib ${o.dimrib ? 'sec' : ''}" ${o.ribc ? `style="background:${o.ribc};color:#fff"` : ''}>${o.rib}</div>` : foe && c.mk && c.mk[0] ? `<div class="rib" style="background:#fff">Your marks +${c.mk[0]}</div>` : ''}<span class="c ${!foe && d.c >= 7 ? 't7' : !foe && d.c >= 5 ? 't5' : ''}">${foe ? g.hp(c) : (o.cost ?? '')}</span>${foe ? '' : `<span class="q">${d.a ? 'Atk ' + d.a : d.d ? 'Def ' + d.d : d.k == 'place' ? 'Stays' : '+' + (d.p || 0)}</span>`}</button>`.replace(
      /<span class="c[^"]*"><\/span>/,
      '',
    );
  }
  // ---- taking. What is taken leaves its seat empty and the next card is woven into that same seat, so nothing else in the row moves
  let seat = {}, // lane: the numbers of its cards, by where they hang
    bare = null, // the empty seat: who is woven in, since when, when that starts and how long it takes
    bought = { T: null, n: 0 };
  const since = (q) => performance.now() - q.t;
  function seated(t) {
    const row = g.rows[t],
      has = new Set(row.map((c) => c.u)),
      was = seat[t] || [],
      neu = row.filter((c) => !was.includes(c.u)).map((c) => c.u);
    seat[t] = was.map((u) => (has.has(u) ? u : neu.shift())).filter((u) => u != null).concat(neu);
    return seat[t].map((u) => row.find((c) => c.u == u));
  }
  // what stands over a card that is not all there yet
  function empty(c) {
    const h = bare && bare.u == c.u && since(bare) < bare.from + bare.ms + 160 ? bare : null;
    if (!h) return '';
    const curl = [...Array(9)].map((_, i) => {
      const x = 6 + i * 11 + ((c.u * 7 + i * 5) % 5),
        l1 = 9 + ((c.u + i * 13) % 11),
        b = i % 2 ? 5 : -4;
      return `<path d="M${x} 0q${b * 0.2} ${l1 * 0.6} ${b} ${l1}M${x + 3} 100q${-b * 0.2} ${-l1 * 0.5} ${-b} ${-l1 * 0.8}"/>`;
    });
    return `<i class="hole" style="--from:${(h.from - since(h)) | 0}ms;--ms:${h.ms | 0}ms">${'<b></b>'.repeat(6)}<svg viewBox="0 0 104 100" preserveAspectRatio="none">${curl.join('')}</svg></i>`;
  }
  // a row of four closes up instead: the empty seat stays while the taken one is on its way, then its neighbours draw together
  const gap = (t) => bare && bare.t0 == t && since(bare) < bare.from + bare.ms;
  function with0(t, l) {
    if (gap(t)) l.splice(bare.i, 0, `<i class="card none" style="--shut:${(bare.from - since(bare)) | 0}ms;--ms:${bare.ms | 0}ms"><div class="art"></div>${empty(bare)}</i>`);
    return l;
  }
  // the seat a card has just left: who comes next. What was said of the one that is gone stands in the story bar, never on a picture
  function leaves(q, o) {
    const u = (seated(q.t), seat[q.t][q.i]);
    bare = null;
    const none = u == null || u == q.u || q.row.includes(u),
      t = performance.now(),
      k = 1 / FX.rate,
      from = o.from * k;
    if (none) {
      if (hush || hurry) return Promise.resolve();
      const h = (bare = { u: -1, t0: q.t, i: q.i, t, from, ms: 200 * k });
      setTimeout(() => {
        if (bare != h) return;
        bare = null;
        shut();
      }, from + h.ms);
      return Promise.resolve();
    }
    if (calm || hush || hurry) return Promise.resolve();
    const h = (bare = { u, t, from, ms: o.ms * k });
    return FX.wait(o.from).then(() => {
      if (bare != h || !g) return;
      const a = at(`#lanes [data-flip="${q.t}"]`),
        b = at(`#lanes [data-u="${u}"] .art`);
      if (!a || !b) return;
      const c = at(`#lanes [data-u="${u}"]`),
        seat = { x: c.left, y: c.top, w: c.width, h: c.height };
      if (o.say) snd('loom', { pan: side(mid(b).x), vol: o.vol || 1, soft: 1 });
      return FX.weft({ a: { x: a.right - 6, y: a.top + a.height / 2 }, b: { x: b.right - 5, y: b.bottom - 4 }, ms: o.ms, keep: () => words(), own: seat, color: TB[q.t] == TB.W ? '#8fbf5a' : q.t == 'F' ? '#e58a3c' : '#7fa0e0' }).then(() => {
        if (bare != h) return;
        bare = null;
        shut();
      });
    });
  }
  function shut() {
    for (const e of document.querySelectorAll('.card.none')) {
      const l = e.parentNode;
      e.remove();
      l.className = 'lc n' + l.children.length;
    }
    for (const e of document.querySelectorAll('.hole')) e.remove();
  }
  // the thread finds it, tugs, and it comes away
  function pull(q, to, o = {}) {
    const w = at(to);
    if (!q.a || !w || hush || hurry) return Promise.resolve();
    // a card open to be read stands wider than its seat: the cloth is cut to the seat, so it covers no neighbour's name
    const e = bare && (at('#lanes .card.none .art') || at(`#lanes [data-u="${bare.u}"] .art`)),
      p = pics[q.id],
      a = box(e && e.height > 20 && e.width < q.a.width && Math.abs(mid(e).x - mid(q.a).x) < q.a.width && Math.abs(mid(e).y - mid(q.a).y) < 40 ? e : q.a),
      C = p && p.naturalWidth ? FX.sheet(p, a.w, a.h, ART[q.id][2] || undefined, o.dark) : FX.cloth(src(q.id), [a.w, a.h], q.id + ' taken'),
      pan = side(mid(q.a).x);
    if (calm) {
      // no movement: it fades where it hung while it comes up on the pile
      const put = (r, k, ms) => {
        const e = document.createElement('canvas');
        e.width = C.pic.width;
        e.height = C.pic.height;
        e.getContext('2d').drawImage(C.pic, 0, 0);
        e.className = 'fly2';
        Object.assign(e.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', opacity: 0 });
        document.body.append(e);
        e.animate(k.map((opacity) => ({ opacity })), { duration: ms }).finished.catch(() => {}).then(() => e.remove());
      };
      put(q.a, [1, 0], 260);
      put(w, [0, 1, 1, 0], 620);
      return Promise.resolve();
    }
    return FX.take({
      C,
      at: a,
      to: box(w),
      keep: () => words(),
      ...o,
      on(n) {
        if (n == 'tight') snd('tight', { pan, vol: o.vol || 1, soft: 1 });
        if (n == 'give' && !o.quick) snd('give', { pan, vol: (o.vol || 1) * (o.dear || o.dark ? 1 : 0.6), soft: 1 });
        if (n == 'give' && o.dear) for (const e of document.querySelectorAll(`#lanes [data-flip="${q.t}"] ~ .lc > .card`)) +e.dataset.u != (bare && bare.u) && go1(e, [0, 2, -2, 1, 0].map((x) => ({ transform: `translateX(${x}px)` })), 180);
        if (n == 'snap') snd('snap', { pan, vol: (o.vol || 1) * (o.dear || o.dark ? 0.9 : 0.6), soft: 1 });
        if (n == 'in' && g) {
          kick(to, 1.12);
          snd('drop', { vol: 0.6 * (o.vol || 1), soft: 1 });
        }
      },
    });
  }
  function draw() {
    const s0 = before();
    if (s0) for (const k of ['pow', 'str']) s0[k] = +$(k).textContent;
    fetchAll();
    // the card you are reading was played, or taken from you
    if (reading() && (watch || !me().hand.includes(pickd.c))) unpick();
    const p = watch ? g.me() : me(),
      on = !watch && mine() && !p.dead;
    const mx = Math.max(...g.players.map((q) => q.points)),
      R = (c) => {
        if (!pickd)
          return on && D[c.id].h && g.canFight(p, c) && !D[c.id].fin && g.boss != c ? { rib: 'Can beat', ribc: '#d3202f', glow: '' } : { glow: '' };
        if (c == pickd.c) return { glow: 'pick' };
        if (reading()) return { glow: '' }; // the threads say it
        const l = rel(pickd.c, c);
        return l ? { rib: l.t, ribc: l.c, dimrib: l.q, glow: '' } : { glow: 'dim' };
      },
      hr = (c) => {
        if (pickd) return R(c);
        const k = on ? wouldCombo(p, c) : null;
        return k ? { rib: k.t, dimrib: k.q } : {};
      };
    $('top').innerHTML = g.players
      .map(
        (q) =>
          `<button id="w${q.i}" class="who ${watch && g.turn == q.i ? 'now' : ''} ${q.points == mx && mx ? 'lead' : ''} ${q.dead ? 'dead' : ''}" data-p="${q.i}">${pic(q.hero.id)}<b>${q.points} <small style="font-size:14px;font-weight:600">${q.dead ? 'fell' : '♥' + q.life}</small></b><span>${q.n}</span></button>`,
      )
      .join('');
    $('bm').innerHTML = ic('hamburger-menu');
    $('rd').textContent = g.doom != null ? `${g.doom} round${g.doom == 1 ? '' : 's'} left` : `Round ${g.round}`;
    {
      const q = g.goal(p),
        T = TALES[p.tale],
        e = $('tl');
      e.innerHTML = q
        ? `${ic(T.i)}<span class="gt"><b>${p == me() ? '' : p.n + ': '}${goalShort(TALES[p.tale].ch[p.ch][1])}</b></span><span class="n">${q.have}/${q.need}</span>`
        : `${ic(T.i)}<span class="gt"><b>${T.n}</b> told</span>`;
      const kk = p.i + '.' + p.ch;
      if (tlast && tlast != kk && tlast.split('.')[0] == p.i) {
        e.classList.remove('up');
        void e.offsetWidth;
        e.classList.add('up');
      }
      tlast = kk;
    }
    {
      const x = g.riddle && X.find((o) => o.id == g.riddle),
        e = $('ev');
      e.hidden = !g.ev;
      e.innerHTML = g.ev ? g.ev.n : '';
    }
    $('lanes').innerHTML = ['W', 'F', 'L']
      .map(
        (t) =>
          `<div class="lane"><button class="lb b${t} ${on && g.canFlip(p, t) ? 'can' : ''}" data-flip="${t}" aria-label="Flip a ${TN[t]} card">${on && g.canFlip(p, t) ? `Flip ${TN[t]}` : TN[t]} ${g.decks[t].length}</button><div class="lc n${g.rows[t].length + (gap(t) ? 1 : 0)}">${with0(t, seated(t).map((c) => card(c, { ...R(c), z: 'm', cost: g.price(p, c), can: on && (D[c.id].h ? g.canFight(p, c) : !g.cantBuy(p) && g.price(p, c) <= p.T.pow) }))).join('')}</div></div>`,
      )
      .join('');
    document.body.classList.toggle('fin', !!g.final);
    {
      const B = g.final || g.boss,
        e = $('final');
      e.className = 'sm';
      e.hidden = !B;
      if (B) {
        const d = D[B.id],
          fin = B == g.final,
          L = LOOT[B.id],
          w = !fin && D[L[B.form]],
          can = on && g.canFight(p, B),
          q = R(B),
          hot = !fin && !B.rest && g.bossHits(g.round + 1);
        e.innerHTML = `<button class="bbar ${can ? 'can' : ''} ${B.rest ? 'rest' : ''} ${q.glow || ''}" data-u="${B.u}" data-z="m"><span class="ba b${d.t}">${pic(B.id)}<span class="hpb">${g.hp(B)}</span></span><span><b class="t">${d.n}</b><span class="l ${hot ? 'hot' : ''} ${fin ? 'two' : ''}">${fin ? `Beat it in ${g.doom} round${g.doom == 1 ? '' : 's'} or everybody loses. Weak to ${TN[g.weak]} now.` : B.rest ? 'Beaten. Back next round.' : hot ? `Hits for ${g.hits(B, me())} next round` : `${d.mn}${B.tag ? ' ' + B.tag : ''}`}</span></span>${fin ? '' : `<span class="pz">Win<span class="b${w.t}" style="color:var(--cream)">${pic(L[B.form])}</span></span>`}</button>`;
      }
    }
    $('hb').textContent = 'Your hero';
    $('sets').hidden = watch || !p.play.length;
    if (!watch) {
      const m = Object.entries(g.tagCount(p))
          .sort((a, b) => b[1] - a[1])
          .slice(0, innerWidth < 370 ? 2 : 3),
        ears = (c) => D[c.id].ear || (D[c.id].w && /whenever/i.test(D[c.id].x || ''));
      // every card you played, like beads on a thread. A ring marks the ones that still listen
      $('sets').innerHTML =
        `<span class="ln1">${p.play.map((c) => `<span class="w b${D[c.id].t} ${ears(c) ? 'ear' : ''}" data-i="${c.id}">${pic(c.id)}</span>`).join('')}</span>` +
        m
          .map(
            ([t, n]) =>
              `<span class="s ${n > 4 ? 'big' : n > 2 ? 'on' : ''}">${ic(TI[t]).replace('<svg', `<svg style="background:${TC[t]}"`)}${n}/${n > 2 ? 5 : 3}</span>`,
          )
          .join('');
    }
    $('tray').classList.toggle('min', !watch && !p.hand.length);
    mineRow();
    $('hand').innerHTML = watch
      ? p.play.map((c) => card(c, { own: 1, sm: 1 })).join('') || '<div class="card ghost"></div>'
      : p.hand.map((c) => card(c, { z: 'h', own: 1, ...hr(c) })).join('') || '<span style="grid-column:1/-1">Nothing left in your hand.</span>';
    {
      const nb = p.hand.filter((c) => BASIC.includes(c.id)).length,
        ok = on && !g.ask.length && !g.cantPlay(p);
      const q = ok && p.hand.length;
      $('all').hidden = !q;
      $('basic').hidden = !q || !nb || nb == p.hand.length;
      $('basic').textContent = 'Basics';
      $('all').textContent = `Play all ${p.hand.length}`;
      const more =
        ok &&
        [g.final, g.boss, ...Object.values(g.rows).flat()].some(
          (c) => c && (D[c.id].h ? g.canFight(p, c) : !g.cantBuy(p) && g.price(p, c) <= p.T.pow),
        );
      $('end').className = 'btn ' + (q || more ? 'quiet' : 'go');
      requestAnimationFrame(() => {
        const h = $('dock').offsetHeight;
        if (!reading()) $('peek').style.bottom = h - 1 + 'px';
        $('heroP').style.bottom = h + 'px';
      });
    }
    {
      const p = me();
      const rb = (c) => {
          const q = R(c);
          return q.rib ? `<div class="rib ${q.dimrib ? 'sec' : ''}">${q.rib}</div>` : '';
        },
        G = (c, w, i) =>
          c
            ? `<button class="g ${w ? 'w' : 'd'} ${R(c).glow == 'dim' ? 'dimd' : R(c).glow}" data-u="${c.u}" data-z="g"><span class="ic b${D[c.id].t}">${pic(c.id)}</span><b class="hi ${i == 0 ? 'dim' : ''}">${w ? D[c.id].a : D[c.id].d}</b><b class="lo ${i == 0 ? '' : 'dim'}">${w ? D[c.id].a : D[c.id].d}</b><span class="t">${D[c.id].n}</span>${rb(c)}</button>`
            : `<div class="g e">${w ? 'Weapon' : 'Armor'}</div>`;
      const h = H[p.hero.id],
        hs = g.hero(p),
        nw = Math.max(g.slots(p, 'weapon'), p.weapons.length),
        na = Math.max(g.slots(p, 'armor'), p.armor.length),
        nx = RULE.lvl[p.lvl];
      $('board').innerHTML =
        `<div class="slot">${[...Array(nw)].map((_, i) => G(p.weapons[i], 1, i)).join('')}</div><button class="hero" data-z="hero"><span class="ic b${h.t}">${pic(p.hero.id)}</span><b class="A">${hs.a}</b><b class="B">${hs.d}</b><span class="t">${h.n}<span style="font-weight:500">${p.dead ? 'Fallen' : `${p.life} of ${hs.l} life`}</span><span class="lvl">${p.lvl < 3 ? `Level ${p.lvl} · ${nx - p.xp} XP to go` : 'Level 3'}</span></span></button><div class="slot">${[...Array(na)].map((_, i) => G(p.armor[i], 0, i)).join('')}</div>`;
      $('sum').innerHTML = `<span>Attack ${p.dead ? 0 : g.attackBase(p)}</span><span>Defense ${p.dead ? 0 : g.defense(p)}</span>`;
      $('places').innerHTML =
        p.places.map((c) => `<button class="b${D[c.id].t}" data-u="${c.u}" data-z="g">${pic(c.id)}${D[c.id].n}${rb(c)}</button>`).join('') ||
        '<span style="font-size:15px">No places out yet. You can have two.</span>';
    }
    $('fast').textContent = fast ? 'Slower' : 'Faster';
    $('pow').textContent = p.T ? p.T.pow : 0;
    $('str').textContent = p.T && !p.dead ? p.T.str : 0;
    $('atk').textContent = on ? Math.max(0, g.attacks(p)) : 0;
    $('atl').textContent = on && g.attacks(p) == 1 ? 'swing' : 'swings';
    $('ls').hidden = !on || !g.canLS(p);
    $('turn').hidden = watch;
    $('watch').hidden = !watch;
    $('end').textContent = p.T && p.T.ls ? 'End turn and fall' : 'End turn';
    dockRead();
    wove = null;
    if (reading() && !$('peek').hidden && !opening) peek();
    // a hand that fits needs no scrolling, so a card can be dragged out of it any way you like
    $('hand').classList.toggle('fits', $('hand').scrollWidth <= $('hand').clientWidth + 2);
    if (left) glide();
    if (!opening) knit();
    if (coach || !cueE.hidden) cue();
    after(s0);
    if (modal || watch || diceOn || stage || flow) return;
    if (g.over) return ending();
    if (g.ask.length && !g.ask[0].p.bot) askSheet();
  }
  let pickd = null,
    auto = null;
  const BASIC = ['grease', 'bad', 'stick', 'lid'];
  let show = null, // the last move being told, as a promise
    running = false;
  // plays cards one by one: gear and set-up cards first. Pauses for a question, then carries on.
  async function run() {
    if (running) return;
    const G = g;
    running = true;
    hurry = false;
    let n = 0;
    try {
      await show;
      while (auto && g && g === G && n++ < 60) {
        const p = me();
        if (!mine() || p.dead) {
          auto = null;
          break;
        }
        if (g.ask.length) {
          if (auto == 'basic' && g.ask[0].want == 'swap') {
            act(['a', -1]);
            await show;
            continue;
          }
          break;
        }
        const l = p.hand
          .filter((c) => auto == 'all' || BASIC.includes(c.id))
          .sort((a, b) => isGear(b.id) - isGear(a.id) || Bot.order(a) - Bot.order(b));
        if (!l.length || !act(['p', l[0].u])) {
          if (l.length && g.cantPlay(p)) toast([{ s: g.cantPlay(p) }]);
          auto = null;
          break;
        }
        await show;
      }
    } finally {
      running = false;
      if (g === G) settle();
    }
  }
  // the show is over: take the thread off the table and ask whatever is waiting
  function settle() {
    if (flow || running || !g) return;
    if (linked >= SHOW.long && !hurry && !hush) {
      SND.play('stop');
      kick('#pow', 1.35);
    }
    linked = 0;
    unband();
    if (!modal && !watch && !diceOn && !stage && (g.over || (g.ask.length && !g.ask[0].p.bot))) draw();
    else if (coach) cue();
  }

  // what playing this card would set off right now
  function wouldCombo(p, c) {
    const n = wakes(p, c).length;
    if (n) return { t: n + (n > 1 ? ' react' : ' reacts') };
    if (g.out('fog')) return null;
    p.play.push(c);
    const l = X.filter((x) => !p.T.x[x.id] && g.metX(p, x));
    p.play.pop();
    if (!l.length) return null;
    const z = l.sort((a, b) => b.set - a.set)[0];
    return { t: `${z.set} ${z.tag == 'villain' ? 'villains' : z.tag}` };
  }
  const short = (w) => (w[0] == '#' ? D[w.slice(1)].n : w[0] == '@' ? TN[w[1]] : w[0] == '=' ? KN[w.slice(1)] : w);
  const an = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w,
    isA = (w) => (w[0] == '#' ? '' : w[0] == '@' ? `${an(TN[w[1]])} card` : w[0] == '=' ? an(KN[w.slice(1)].toLowerCase()) : `a ${chip(w)}`);
  const fits = (id, s) => s.split('|').some((q) => matchCard(id, q));
  const DOES = {
    dr: 'draws',
    he: 'heals',
    ba: 'banishes',
    st: 'steals',
    sh: 'gives you a shield',
    di: 'takes a card back',
    fl: 'flips cards',
    hu: 'costs you life',
    at: 'gives you more attacks',
    al: 'is an ally',
    it: 'is an item',
    de: 'is a deed',
    ge: 'is gear',
    sm: 'costs 2 or less',
    bg: 'costs 5 or more',
  };
  function rel(a, b) {
    if ([a, b].some((c) => D[c.id].k == 'boss')) return null;
    const A = D[a.id],
      B = D[b.id],
      l = links(a.id, b.id),
      lk = l.find((o) => o.type == 'likes'),
      ld = l.find((o) => o.type == 'liked'),
      e1 = setsOff(a.id, b.id),
      e2 = setsOff(b.id, a.id);
    if (e1) return { t: 'Sets this off', c: '#8a1230', n: 4, why: `<b>${B.n}</b> ${DOES[e1]}, and this card reacts to that: “${tx(A.x)}”` };
    if (e2) return { t: 'Reacts to this', c: '#8a1230', n: 4, why: `This card ${DOES[e2]}, and <b>${B.n}</b> reacts to that: “${tx(B.x)}”` };
    if (lk)
      return {
        t: 'Helps this',
        c: TC[lk.why],
        n: 3,
        why: `<b>${B.n}</b> helps this card.${isA(lk.why) ? ` It's ${isA(lk.why)}, and` : ' It works because'} ${A.n} says: “${tx(A.x)}”`,
      };
    if (ld)
      return {
        t: 'Gets help',
        c: TC[ld.why],
        n: 3,
        why: `<b>${B.n}</b> gets better with this card.${isA(ld.why) ? ` This is ${isA(ld.why)}, and` : ' It works because'} ${B.n} says: “${tx(B.x)}”`,
      };
    return null;
  }
  let tlast = '';
  const boonLine = (q) =>
    q.boons.length ? `<p><b>What the story has given ${q == me() ? 'you' : q.n}</b><br>${q.boons.map((b) => tx(D[b.id].x)).join('<br>')}</p>` : '';
  function taleBody(q) {
    const T = TALES[q.tale];
    return `${T.ch
      .map((c, i) => {
        const now = i == q.ch,
          x = now ? g.goal(q) : null;
        return `<div class="ch ${i < q.ch ? 'done' : ''}"><b>${i + 1}. ${c[0]}</b>${i < q.ch ? ' (done)' : ''}<br>${goalText(c[1])}${now ? ` <b>(${x.have} of ${x.need})</b>` : ''}<br>${[2, 3, 6][i]} points. ${tx(i ? D['bn_' + q.tale + i].x : 'Draw 2 cards.')}</div>`;
      })
      .join('')}`;
  }
  function taleSheet(q) {
    const T = TALES[q.tale],
      x = g.riddle && X.find((o) => o.id == g.riddle);
    open(
      `<h2>${T.n}</h2><p><i>${T.e}</i></p><p style="font-size:18px">${T.how}</p>${taleBody(q)}<p>Finish a chapter to start the next one. Cards with a gold bookmark fit this tale. Finished chapters keep helping you for the rest of the game.</p><div class="acts"><button class="btn" data-do="close">Back</button></div>`,
    );
  }
  function taleFor(h) {
    const L = new Set(LIKES[h] || []),
      k = Object.keys(TALES),
      g = (ls.get('rec') || {}).g || 0,
      fit = k.filter((t) => TALES[t].tags.some((x) => L.has(x))),
      easy = ['boat', 'band', 'crown'],
      l = fit.length ? fit : g < 5 ? easy : k;
    return l[(Math.random() * l.length) | 0];
  }
  const FACT = {
    sasquatch:
      'The name comes from a word used by First Nations people of British Columbia. "Bigfoot" only caught on in 1958, when a California newspaper wrote about giant footprints at a work site.',
    goose:
      "Geese make real guards. Roman legend says sacred geese honked in the night and saved the city's citadel from a sneak attack, after the dogs slept through it.",
    darwin:
      'At Cambridge he belonged to a club that ate animals nobody normally ate. It fell apart after a brown owl, which he called "indescribable."',
    raccoon:
      "A raccoon sees with its hands. Its front paws are so sensitive that wetting them helps it feel what it's holding, which is why it seems to wash its food.",
    tesla: 'In his last years in New York he fed pigeons every day, and said he loved one white pigeon the way a man loves a woman.',
    leo: 'He bought caged birds at the market just to let them go. He also wrote his notes backward, so you need a mirror to read them.',
    lincoln: "He's the only U.S. president with a patent. It was for lifting riverboats over sandbars, and nobody ever built it.",
    curie: "Her notebooks are still radioactive more than a century later. They're kept in lead-lined boxes.",
    joan: 'She was about 17 when she rode with the French army. She told people to dig behind a church altar for her sword, and the story says it was there.',
    wukong:
      "He hatched from a stone, learned to somersault across the world, and crossed his own name out of the book of the dead so he couldn't die.",
    baba: 'She flies in a giant mortar, steers with the pestle, and sweeps away her tracks with a broom. Her house walks around on chicken legs.',
    arthur: "In many versions, the sword he pulled from the stone isn't Excalibur. That one came later, from the Lady of the Lake.",
    badger: 'Its skin is so thick and loose that when something grabs it, it can twist around inside its own skin and bite back.',
    apples: 'He was real, and his name was John Chapman. The apples he planted were mostly too sour to eat. People wanted them for hard cider.',
    hermit: "In old Rome, priests called augurs read the will of the gods in the flight of birds. No war could start until the birds agreed.",
    catlady: 'The Greek writer Herodotus said that when a cat died in Egypt, the whole household shaved off their eyebrows.',
    sherlock: 'He never says "Elementary, my dear Watson" in any of the original stories.',
    amelia: "When money was tight she designed her own clothing line. She made the shirts extra long so they'd stay tucked in.",
    houdini: 'He spent years exposing fake psychics, sometimes going to seances in disguise to catch them.',
    hercules: "He was only supposed to do ten labors. Two didn't count, one because he had help and one because he asked to be paid.",
    merlin: 'He fell for a student, taught her his magic, and she used it to lock him away forever. He even saw it coming.',
    gawain:
      "In the old poem, a knight chops off the Green Knight's head. He picks it up, reminds the knight about their next appointment, and rides away.",
    baron: 'In the 1730s, army doctors were sent to a Serbian village to look into vampires. They dug up graves and filed an official report.',
    sequoia: 'Leafy stone faces hide in old churches all over Europe, and nobody is sure why. The name "Green Man" is from 1939.',
    candlew:
      "Catalina de Erauso ran away from a Spanish convent, dressed as a man and fought as a soldier in Chile. The Pope himself is said to have given leave to go on wearing men's clothes.",
    thirt:
      'In the 1880s, a New York club met in groups of 13, walked under a ladder and spilled salt on purpose, just to prove nothing would happen.',
    jhenry:
      'The song says he beat a steam drill in a race through a mountain and died with the hammer in his hand. He may have been a real railroad worker.',
    perseph:
      "She ate a few pomegranate seeds in the underworld, so she has to go back for part of every year. The Greeks said that's why we have winter.",
    icarus: 'Everybody remembers "don\'t fly too high." His father also told him not to fly too low, or the sea spray would soak his wings.',
    musashi:
      "He said he fought more than 60 duels and never lost. In the most famous one, he's said to have used a wooden sword carved from a boat oar.",
    hanumanh: "Sent to a mountain to fetch one healing herb, he couldn't tell which one it was. So he brought the whole mountain.",
    anubish: "He weighed each dead person's heart against a feather. If the heart was heavier, a monster ate it.",
    athenah: 'He tried to dodge the Trojan War by pretending to be insane. He plowed his field with mismatched animals and planted salt.',
    thorh: 'When a giant stole his hammer, he got it back by dressing up as the bride and going to the wedding.',
    drach: 'His father joined the Order of the Dragon and was called Dracul. "Dracula" just means the son of Dracul.',
    zorroh: 'He first appeared in a magazine in 1919. His name is Spanish for "fox."',
    quetzh: 'His name means "feathered serpent." One of the largest flying animals that ever lived, nearly as tall as a giraffe, is named after him.',
    pelehh: "Visitors who take rocks from Hawaii's volcanoes sometimes mail them back with a letter, sure that the rocks brought them bad luck.",
    wereh: "Between 1764 and 1767 something killed about a hundred people in the hills of Gévaudan in France. The king sent his own gunman after it. Nobody ever proved what it was.",
    druidh: 'Training could take 20 years, and they refused to write any of it down. Most of what we know was written by the Romans who fought them.',
    beasth: 'In 1252, the King of England kept a polar bear at the Tower of London. It wore a long rope so it could fish in the Thames.',
    genghis: 'He ran a pony express across Asia, with fresh horses waiting at every station. A message could cover more than 100 miles in a day.',
    nemoh: '"Nemo" is Latin for "nobody." Readers had to wait for a second book to find out who he really was.',
    frankh: 'The author was 18 when she started writing him, on a rainy vacation, during a contest to see who could tell the best ghost story.',
    cowboy:
      "Bass Reeves was born a slave and became one of the first Black deputy marshals west of the Mississippi. By his own count he arrested more than 3,000 people.",
    finalg: 'A film professor came up with the name in the 1980s for the one person who is still alive when the credits roll.',
    kungfu: 'The words originally meant any skill you earn through hard work and time. A great cook has kung fu, too.',
    marine: 'The suits worn on the Moon were sewn by a company best known for bras and girdles. The seams had to be nearly perfect.',
    gamer: 'The first home video game console came out in 1972. It had no sound and no color, so you taped plastic pictures onto your TV.',
    hboud: 'She burned Roman London to the ground. If you dig deep enough under the city today, the layer of burned earth is still there.',
    hcrus: 'A Scottish sailor argued with his captain and demanded to be left on an island. He got his wish, and spent more than four years there.',
    hbarb: 'The Greeks thought foreign languages sounded like "bar bar bar." That\'s where the word comes from.',
    hmowg: 'His stories are set in India, but the author wrote them in snowy Vermont.',
    hplumb: '"Plumber" comes from the Latin word for lead, because the Romans made their pipes out of it.',
    hbount: 'An 1872 Supreme Court case said American bounty hunters could chase someone across state lines and even break into their house.',
    hvigil: 'A hero with a mask, a secret identity and a rich, useless daytime act was already a hit on stage in London by 1905.',
    hthief:
      'The most famous gentleman thief is French, and his author once had him outwit a British detective. After a complaint, the detective got a silly fake name.',
    hachil: "The story about his heel isn't in Homer's Iliad. That part was added by later writers.",
    hmul: 'The oldest version is a short ballad. She serves for twelve years, and her army friends only find out when she goes home and changes clothes.',
    hleon: "The famous 300 weren't alone. Around 7,000 Greeks started the battle, and more than a thousand stayed for the end.",
    hbeow: 'Only one old copy of his story survived, and it was nearly lost in a library fire in 1731. The edges are still burned.',
    kraken: "Sailors' stories were probably about giant squid. Nobody got a photo of a live one in the deep sea until 2004.",
    whaleb: 'A sea monster in the Bible. In modern Hebrew, the same word just means "whale."',
    gale: "He was so dangerous that Zeus dropped a mountain on him. The Greeks said Mount Etna erupts because he's still under there.",
    krakatoa: 'When it erupted in 1883, people heard it almost 3,000 miles away. They thought it was cannons.',
    nemeanb: 'No blade could cut its hide, so Hercules choked it, then skinned it with its own claws and wore it.',
    hydrab: 'Every time a head came off, two grew back. Hercules only won because his nephew burned each neck shut.',
    wintr: "London's river used to freeze so hard that people held fairs on the ice. In 1814 an elephant is said to have walked across it.",
    spidq: 'In the Greek story, Arachne beat a goddess at weaving, or came close enough to make her furious. She was turned into the first spider.',
    sharkq: 'Sharks are older than trees. They were swimming around millions of years before the first forest.',
    wormq: 'People in the Gobi Desert have long told stories of a fat red worm that spits poison. Expeditions keep looking. Nobody has found one.',
    plagueq: 'A "rat king" is a knot of rats stuck together by their tails. A museum in Germany has one made of 32.',
    locustq:
      'By one estimate, a swarm that crossed the American plains in 1875 was bigger than California. Less than 30 years later, that kind of locust was extinct.',
    swampq:
      'Bogs can preserve a body for thousands of years. In 1950, two brothers in Denmark called the police about one that turned out to be from the Iron Age.',
    raptorq: 'The real animal was about the size of a turkey and covered in feathers.',
    treeq: 'In 1874 a New York newspaper reported a tree in Madagascar that ate people. It was completely made up, and explorers still went looking.',
    jerseyq: 'In one week of January 1909, hundreds of people said they saw it. Schools and mills closed.',
    colossus:
      'The giant statue at Rhodes stood for only about 54 years before an earthquake knocked it over. People came to look at the pieces for centuries.',
    friday: 'Scientists started this clock in 1947. The artist set it at seven minutes to midnight mostly because it looked good.',
    algo: "The page that never ends was thought up in 2006 so that nobody would have to click for the next one. The man who made it has since said he is sorry.",
    customer:
      'The hobby grew out of war games with toy soldiers. The first big rule set came out in 1974, and the first copies were put together by hand.',
    redb: 'The most famous one was a real German pilot credited with 80 victories. When he was shot down, his enemies buried him with full honors.',
    blackk: "A knight in plain black often had no lord, or didn't want you to know who he was. Black paint also kept the armor from rusting.",
    emperb: '"Emperor" comes from a Latin title that soldiers shouted at a general after a big win.',
    bomberq: "New York hunted a real one for 16 years. A psychiatrist predicted he'd be wearing a buttoned double-breasted suit, and he was.",
    caponeq: 'They never got him for murder. They got him for not paying his taxes. During the Depression, he ran a free soup kitchen.',
    ghosttr: "Railroad workers told of Lincoln's funeral train rolling silently through New York every April. They said clocks stopped as it passed.",
    repoq: 'Some people do this job with airplanes. They sneak in, check the fuel, and fly the plane away.',
    handq: 'This is the most famous idea in economics, yet Adam Smith used the phrase only once in his biggest book.',
    criticq: 'One of the most admired American novels, the one about the whale, got rough reviews and sold badly. Its author died mostly forgotten.',
    ringmq: "A circus ring is about 42 feet across because that's the best size for standing up on a galloping horse.",
    refq: 'Yellow and red cards were invented by a referee who was sitting in traffic, looking at a stoplight.',
    gmasterq: 'There are more possible games of chess than there are atoms in the part of the universe we can see.',
    collq: 'Rich collectors once filled rooms with wonders like unicorn horns. The horns were real. They came from narwhals.',
    dragon:
      'Old maps almost never said "Here be dragons." The phrase shows up on a tiny copper globe from the early 1500s, and hardly anywhere else.',
    zeus: 'He once had such a terrible headache that he asked for his skull to be split open. A full-grown goddess climbed out in armor.',
    kidking: "Roman writers say he marched an army to the edge of the sea and ordered the men to fill their helmets with shells, as treasure taken from the ocean.",
    ragna: 'The Norse knew exactly how their gods would die. A few survive, along with two humans who hide in a tree and start over.',
    davy: 'Sailors have talked about his locker at the bottom of the sea since the 1700s. Nobody knows who Jones was.',
    fortuna: 'The Romans pictured her turning a wheel that lifts some people up and drops others. It never stops for long.',
    fafnir: "He wasn't born a dragon. He killed his own father for a pile of cursed gold, and guarding it turned him into one.",
    rasp: 'Poisoned, shot, and still running? Most of that came from the memoir of the man who killed him. The autopsy pointed to a bullet.',
    boogb: "Almost every country has one. In Spain and Latin America it's El Coco, and parents have been singing about him for hundreds of years.",
    djinnq: "In the old stories they weren't trapped in lamps. They were made of smokeless fire, and lived in a world right beside ours.",
    erlq: 'He may exist because of a mistake. The Danish words for "elf king" were translated into German as "alder king."',
    fisherq: 'A young knight could have healed him just by asking what was wrong. He was too polite to ask.',
    osirisq: 'His brother cut him into 14 pieces and scattered them along the Nile. His wife went and found them.',
    maryq: "There's a real reason the mirror game works. Stare at your own face in dim light and your brain starts to change it.",
    scratchq: '"Old Scratch" is an old nickname for the Devil. It probably comes from a Norse word for a goblin.',
    sirenqq: "The first sirens weren't mermaids. They were part bird.",
    redq: "In the 1842 story, a prince throws a masked ball to hide from a plague. The clock strikes midnight, and there's one guest too many.",
    time: "He's a mix-up. The Greek word for time sounded like the name of a god with a harvest blade, so people blended them into one old man.",
    sandman: "He's supposed to leave the grit in your eyes after a good sleep. In an 1816 story, he throws the sand so he can steal your eyes.",
    paler: "Of the four horsemen, he's the only one the text calls by name. His name is Death.",
    devour: 'Fall into a black hole feet first and your feet get pulled harder than your head. Scientists really do call it spaghettification.',
    shadowb: 'The psychologist Carl Jung used "the shadow" for the parts of ourselves we\'d rather not look at.',
    echidna: 'Half woman, half snake, and the mother of half the monsters in Greek myth. A small spiky animal in Australia shares her name.',
    excalib: "In the oldest full tellings, the scabbard is worth more than the sword. Whoever wears it can't bleed to death.",
    hammer: 'The handle is too short. Loki, disguised as a fly, bit the dwarf who was making it.',
    pandora: 'It was a jar. A translator in the 1500s wrote "box," and it stuck.',
    midas: 'He also judged a music contest and picked the wrong god. He was given donkey ears.',
    medusa: 'When she died, a winged horse jumped out of her neck.',
    trojan: 'The war took ten years. The horse took one night.',
    cleo: 'She lived closer in time to the Moon landing than to the building of the Great Pyramid.',
    ben: 'He invented swim fins as a kid, and never patented any of his inventions. He thought they should be free for everybody.',
    ada: 'She published what many call the first computer program in 1843. The computer it was for was never finished.',
    hopper: 'Her team really did find a moth stuck in a computer, and taped it into the logbook.',
    wright: "They flipped a coin to see who'd fly first. Wilbur won and stalled it. Three days later, Orville made history.",
    turing: 'He was a runner good enough to try for the Olympics, with a marathon time of 2 hours and 46 minutes.',
    newton: 'Later in life he ran the Royal Mint and went undercover in taverns to catch counterfeiters.',
    archim: 'He supposedly shouted "Eureka!" and ran naked through the streets. He\'d just worked out how to test a crown for fake gold.',
    bbeard: 'He stuck slow-burning fuses under his hat so his face was wrapped in smoke. It often scared crews into giving up.',
    galileo: 'His middle finger is on display in a museum in Florence.',
    imhotep: 'He designed the first Egyptian pyramid. Two thousand years after his death, people worshiped him as a god of healing.',
    dynamite:
      "A newspaper printed its inventor's obituary by mistake and called him a merchant of death. Many say that's why he started the peace prize.",
    coffee: "Legend says a goat herder in Ethiopia found it when his goats ate some berries and wouldn't stop dancing.",
    powder: 'Chinese alchemists found it by accident. They were trying to make a potion for living forever.',
    bolt: 'A bolt of lightning is about five times hotter than the surface of the Sun.',
    honey: 'Honey almost never spoils. Jars found in ancient Egyptian tombs were still good.',
    hum: 'Hummingbirds are the only birds that can really fly backward.',
    octo: 'An octopus has three hearts and blue blood.',
    narwhal: "That isn't a horn. It's a tooth that grows out through its lip.",
    mycel: 'This fungus is real. It takes over an ant, makes it climb a plant, and grows out of its head. It only does this to insects.',
    pistol: "It snaps its claw so fast that the bubble it makes is, for an instant, nearly as hot as the Sun's surface.",
    tornado: 'Some storms really do rain fish and frogs. A waterspout can lift them out of a pond and drop them somewhere else.',
    dachs: "In the 1980s, a cartoon dog popped out of the grass to laugh whenever you missed. Millions of kids tried to shoot him. You couldn't.",
    cheat: 'The most famous cheat code exists because the programmer thought his own game was too hard to test.',
    qblow: "Blowing on the cartridge didn't fix anything. Pulling it out and putting it back in did.",
    qturkey: 'In old castle games, breaking a wall might reveal a roast dinner. Nobody asked how long it had been in there.',
    qdysen: "This wasn't just a joke on a school computer. Disease killed far more people on the wagon trails than anything else did.",
    qlongp:
      'The famous falling-block game was made in Moscow in 1984. The programmer worked for the Soviet government, so for years he earned nothing from it.',
    qpellet: 'The designer said the round yellow hero came to him when he looked at a pizza with a slice missing.',
    qboxarm: 'Hiding under a cardboard box sounds silly, but it has worked for a certain sneaky soldier since the 1980s.',
    whitewh: 'There was a real white whale named Mocha Dick. He was said to have survived about 100 fights with whalers.',
    lamp: "This story wasn't in the original Arabic collection. A French translator added it, and it's set in China.",
    pin: "In the original book, he throws a hammer at the talking cricket and kills it. That's in chapter four.",
    quasi: 'The novel was written partly to save the cathedral, which was falling apart. It worked.',
    donq: 'This was one of the first modern novels. When someone else published a fake sequel, the author wrote a real one that makes fun of it.',
    sleip: "Odin's horse has eight legs, and its mother is Loki. It's a long story.",
    yggd: 'A squirrel runs up and down this tree all day, carrying insults between an eagle and a dragon.',
    qratat: 'His whole job is carrying insults up and down the world tree, between an eagle and a dragon.',
    qjabber: 'The poem is mostly made-up words, but one of them stuck. We got "chortle" from it.',
    qrur: 'The word "robot" comes from a 1920 Czech play. It\'s from a word for forced labor.',
    qmoonr: "One of the first science fiction films, from 1902, shows a rocket landing right in the Moon's eye.",
    qhamlet: 'A pianist left his own skull to a theater company so he could be in the play after he died. In 2008, he finally was.',
    qsamsa: "The author didn't want the bug drawn on the cover, not even from far away.",
    qromeo: 'The whole romance, from first meeting to the end, takes less than a week.',
  };
  Object.assign(FACT, STORY); // engine.js
  const taken = (id) => (TAKEN[id] ? `<p class="tk">${TAKEN[id]}</p>` : ''); // the read view's last quiet line
  const without = (id) => (WITHOUT[id] ? `<p class="wo"><b>Without them</b>${WITHOUT[id]}</p>` : ''), // the story side's last line
    told = (id) => FACT[id] || WITHOUT[id],
    story = (id) => (FACT[id] ? `<p class="lx">${FACT[id]}</p>` : '') + without(id),
    COUNT = 'No One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve'.split(' ');
  // each hero lost gets fewer words than the one before
  const fell = (p) => `${H[p.hero.id].n}.`,
    lasted = (p) => ((n) => `${COUNT[n] || n} round${n == 1 ? '' : 's'}.`)((p.hero.age || 0) + 1),
    fallHead = (p) => `<h2 class="fell">${fell(p)}${p.fallen < 2 ? ` <span>${lasted(p)}</span>` : ''}</h2>`;
  let pend = null;
  function taleAsk(r) {
    pend = r;
    const k = Object.keys(TALES).sort(() => Math.random() - 0.5),
      L = new Set([...(LIKES[r.h[0]] || [])]),
      fit = k.find((t) => TALES[t].tags.some((x) => L.has(x))),
      l = [...new Set([fit, ...k].filter(Boolean))].slice(0, 3);
    open(
      `<h2>What fate will you weave?</h2><p>Pick a tale. It has three chapters, and each one you finish scores points and makes you stronger.</p>${l.map((t) => `<button class="tale" data-t="${t}"><span class="a">${ic(TALES[t].i)}</span><span><b>${TALES[t].n}</b><i>${TALES[t].e}</i>${TALES[t].how}${t == fit ? ` <strong>Suits ${H[r.h[0]].n}.</strong>` : ''}</span></button>`).join('')}<div class="acts"><button class="btn" data-do="close">Back</button></div>`,
      'tale',
    );
  }
  function open(html, m = 'x') {
    unpick(); // a card left open would lie on top of the sheet
    modal = m;
    const neu = $('veil').hidden;
    $('veil').className = '';
    if ($('last')) $('last').remove();
    $('sheet').innerHTML = html;
    $('veil').hidden = false;
    $('sheet').scrollTop = 0;
    const b = $('sheet').querySelector('button');
    b && b.focus({ preventScroll: true });
    if (coach) cue(); // the teaching bubble keeps quiet over a sheet
    // it comes up like a cloth drawn over the table, or is let down from above on a wide screen. Some sheets have a way of their own
    if (neu && !still())
      queueMicrotask(() => {
        if ($('veil').hidden || $('veil').className) return;
        move($('veil'), [{ backgroundColor: '#1a050900' }, {}], MV.sheet[0], { easing: 'linear' });
        move($('sheet'), narrow() ? [{ transform: 'translateY(101%)' }, { transform: 'none' }] : [{ transform: UP }, { transform: 'none' }], MV.sheet[0]);
        snd('lift', { vol: 0.3 });
      });
  }
  function close() {
    modal = null;
    shutVeil();
    if (g) draw();
    greet();
  }
  // what a chain or a deed came to, in one line that has one place: the story bar under the scores. Never over a card, a boss or a button
  function line(e) {
    const s = e.s,
      ch = s.match(/^finished chapter (\d+), .*?for (\d+) points/i),
      lv = s.match(/^reached level (\d+) with [^,]+(, and gets (.+))?/i),
      lost = s.match(/^lost (.+?) \(.*?\)(?: and (\d+) points?)?/i),
      bits = s.replace(/! /, ': ').split(/(?<=\.) /);
    if (ch) return `Chapter ${ch[1]} finished: +${ch[2]} points`;
    if (lv) return `Level ${lv[1]}` + (lv[3] ? `: ${lv[3]}` : '');
    if (lost) return `${lost[1]} has fallen` + (lost[2] ? `: ${lost[2]} point${lost[2] > 1 ? 's' : ''} lost` : '');
    let o = bits.shift();
    while (bits.length && (o + bits[0]).length < 46) o += ' ' + bits.shift();
    return cap(o.replace(/\.$/, ''));
  }
  // a rival's deed in at most six words. The picture tells the rest
  function brief(e, who) {
    const s = e.s,
      hit = s.match(/^took (\d+) from/),
      ch = s.match(/^finished chapter (\d+)/),
      lv = s.match(/^reached level (\d+)/),
      co = s.match(/^(.+?)! /),
      you = who == 'You',
      v = (a, b) => `${who} ${you ? a : b}`.trim();
    let o;
    if (hit) o = v('lose', 'loses') + ` ${hit[1]} life`;
    else if (e.k == 'block') o = v('block', 'blocks') + ' it';
    else if (e.k == 'die' && /blaze of glory/.test(s)) o = v('make', 'makes') + ' a last stand';
    else if (e.k == 'die') o = who ? v('lose', 'loses') + ' a hero' : cap(s);
    else if (/^BOSS: /.test(s)) o = 'New boss: ' + s.slice(6).split(/[.,:(]/)[0];
    else if (ch) o = v('finish', 'finishes') + ' chapter ' + ch[1];
    else if (lv) o = v('reach', 'reaches') + ' level ' + lv[1];
    else if (co && who) o = `${who}: ${co[1]}`;
    else o = cap(`${who} ${s}`.trim()).split(/[.,:(]/)[0];
    return o.split(' ').length > 6 ? '' : o;
  }
  const says = (s) => {
    if (!s) return;
    const e = $('cap');
    e.textContent = s;
    e.classList.toggle('lng', s.length > 24);
  };
  // one headline at a time: the next waits until this one could be read, and all of them are gone at your next tap
  const heads = [];
  let head = 0,
    headAt = 0,
    headFor = 900;
  function toast(l) {
    heads.push(...l);
    while (heads.length > 2) heads.shift();
    if (!l.length) return;
    if (!head) return nextHead();
    clearTimeout(head);
    head = setTimeout(nextHead, Math.max(0, headAt + headFor - performance.now()));
  }
  function nextHead() {
    const e = heads.shift();
    offHead();
    head = 0;
    if (!e) return;
    const d = document.createElement('div');
    d.textContent = e.k == 'arr' ? e.s : line(e);
    if (['hit', 'die'].includes(e.k)) d.className = 'bad';
    if (e.k == 'arr') d.className = 'arr';
    $('toast').style.left = $('rd').offsetWidth + 6 + 'px';
    $('toast').append(d);
    headAt = performance.now();
    // two short lines take longer to read than one, also when something else is waiting to be said
    headFor = e.k == 'arr' ? 2400 : 900;
    head = setTimeout(nextHead, heads.length ? headFor : e.k == 'arr' ? 4200 : 2600);
  }
  // what a hero was in the middle of. Said once, in the story bar, gone at your next tap
  const arrives = (id) => (TAKEN[id] ? [{ s: TAKEN[id], k: 'arr' }] : []);
  // a new game says it when the table is yours: after the rivals who go first, and after a card that tells of a threat is put away
  let start = null;
  function greet() {
    const id = start;
    if (!id || !g || modal) return;
    start = null;
    if (!coach && !g.over && g.round == 1 && me().hero.id == id && !me().dead) toast(arrives(id));
  }
  function noHeads() {
    heads.length = 0;
    clearTimeout(head);
    head = 0;
    offHead();
  }
  // the line that was there is drawn up out of its bar, under the next one
  function offHead() {
    for (const d of $('toast').querySelectorAll('div:not(.gone)')) {
      if (still() || !d.isConnected || !d.offsetWidth) {
        d.remove();
        continue;
      }
      d.classList.add('gone');
      move(d, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90%)', opacity: 0 }], MV.toast, { easing: 'ease-in' }).then(() => d.remove());
    }
  }
  addEventListener(
    'pointerdown',
    () => {
      if (head || heads.length) noHeads();
      window.FX && FX.sweep();
    },
    true,
  );
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  function news() {
    const l = g.log.slice(seen);
    seen = g.log.length;
    return l;
  }
  function learn() {}
  function act(a) {
    if (watch || stage || diceOn) return false;
    const p = me(),
      by = (l, u) => l.find((c) => c.u == u),
      mk = () => [g.final, g.boss, ...Object.values(g.rows).flat()].filter(Boolean),
      c = a[0] == 'p' ? by(p.hand, a[1]) : 'bf'.includes(a[0]) ? by(mk(), a[1]) : null,
      o = quiet
        ? null
        : { was: { pow: p.T ? p.T.pow : 0, str: p.T ? p.T.str : 0 }, n: p.play.length, r: c && at(a[0] == 'p' && reading() && pickd.c == c && !(held && !held.leaf) ? '#peek .lp' : `[data-u="${c.u}"]`), dmg: a[0] == 'f' && c ? Math.min(g.need(p, c).total, D[c.id].fin ? 1e9 : g.hp(c)) : 0 };
    // where it hangs, before the move takes it away
    if (o && c && a[0] != 'p')
      for (const t in g.rows)
        if (g.rows[t].includes(c)) {
          seated(t);
          o.gone = { id: c.id, u: c.u, t, i: seat[t].indexOf(c.u), row: seat[t].slice(), a: at(`#lanes [data-u="${c.u}"] .art`) };
        }
    const prize = o && a[0] == 'f' && c && c == g.boss && LOOT[c.id] ? LOOT[c.id][c.form] : null;
    if (o && a[0] == 'f' && c) o.fight = { hero: p.hero.id, weapon: (p.weapons.slice().sort((x, y) => D[y.id].a - D[x.id].a)[0] || {}).id, foe: c.id, at: o.r, dmg: o.dmg, full: wide(c) };
    pulling = !!o && a[0] == 'p';
    if (pulling) FX.heed(words);
    unpick(); // every move goes through here so a saved game can be replayed
    const kind = c && kindOf(c);
    let ok = false;
    if (a[0] == 'p') ok = c && g.play(p, c);
    if (a[0] == 'b') ok = c && g.buy(p, c);
    if (a[0] == 'f') ok = c && g.fight(p, c);
    if (a[0] == 'f' && ok) fought.add(kind);
    if (a[0] == 'l') ok = g.lastStand(p);
    if (a[0] == 'x') ok = g.flip(p, a[1]);
    if (a[0] == 'a') {
      g.answer(a[1]);
      ok = true;
    }
    if (a[0] == 'e' && !g.ask.length) {
      ok = true;
      news();
      g.endTurn();
      if (quiet || sumOnly) rivals();
      else {
        rec.a.push(a);
        learn();
        save();
        snd('drop');
        rivals().then(() => {
          if (g && !g.over) save();
        });
        return true;
      }
    }
    if (!ok) {
      if (pulling) {
        pulling = false;
        knit();
      }
      return false;
    }
    did[a[0]] = 1;
    if (c && a[0] == 'p') did[isGear(c.id) ? 'g' : g.round > 1 ? 'w' : 'p'] = 1;
    rec.a.push(a);
    learn();
    save();
    const rolls = g.rolls.splice(0),
      trig = g.trig.splice(0).filter((t) => t.p == 0);
    if (quiet) return true;
    if (a[0] == 'e') {
      recap();
      return true;
    }
    o.news = news().filter((e) => e.p == 0 || e.k == 'flip');
    o.trig = trig;
    if (rolls.length && optOn('dice')) o.rolls = rolls;
    if (a[0] == 'p') o.play = { id: c.id, r: o.r, u: c.u };
    if (a[0] == 'b') o.buy = { id: c.id, r: o.r, dear: D[c.id].c >= 5 };
    if (a[0] == 'x') o.flip = 1;
    if (a[0] == 'a') o.spoil = spoil;
    spoil = null;
    if (o.fight) {
      o.fight.kill = o.news.some((e) => e.k == 'kill');
      o.fight.big = D[c.id].k == 'boss' || !!D[c.id].fin;
      o.fight.prize = o.fight.kill && prize;
    }
    show = out(o);
    return true;
  }
  let trayMin = false;
  let watch = false,
    fast = ls.get('fast') || false,
    sumOnly = ls.get('sum') || false,
    hush = false,
    lastNews = [];
  // still: the phone asks for less motion, or the player turned the animations off in the menu
  const less = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let calm = less || ls.get('anim') === false;
  const at = (q) => document.querySelector(q)?.getBoundingClientRect();
  // ---- the show. Every move is made and saved first. This only tells what happened, so a tap can always cut it short
  const SHOW = {
    plate: 56, // px, a card or hero as a small beaded cloth
    toLine: 210, // ms, a card from your hand to its place
    kick: 230,
    num: 400, // a number on its way to your pool
    long: 3, // links before a chain gets its full stop
    rival: 6500, // ms, the most one rival's turn may take
    rivalFast: 1800,
  };
  const TB = { W: '#2f7d43', F: '#c4661a', L: '#3558ad', N: '#75655b' },
    BEADS = {}, // hero or card id to its own bead chart, once that is loaded
    own1 = (id) => {
      const o = H[id] || D[id];
      const i = ART[id] && !lost[id] ? '' : IC[o.i]; // a plain cloth until its beads are in, never an old drawing
      return { icon: i || '<g/>', bg: TB[o.t] || TB.N, name: i ? id : id + ' bare' };
    },
    src = (id) => BEADS[id] || own1(id);
  let stage = false, // a fight or a fall is on: the table waits
    flow = 0, // a chain is running over the table
    hurry = false,
    linked = 0,
    eat = false,
    pace = 1;
  const setCalm = () => {
    FX.calm = calm = less || ls.get('anim') === false;
    document.documentElement.classList.toggle('calm', calm);
  };
  setCalm();
  FX.rate = fast ? 1.7 : 1;
  const snd = (n, o) => quiet || hush || (hurry && o && o.soft) || SND.play(n, o),
    tempo = (ms) => (hush || hurry ? 0 : ms * (fast ? 0.55 : 1)),
    nap = (t) => (hush ? Promise.resolve() : FX.wait(hurry ? 0 : t * pace * (fast || calm ? 1 : 1.5))),
    box = (r) => r && { x: r.left, y: r.top, w: r.width, h: r.height },
    mid = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }),
    side = (x) => Math.max(-0.8, Math.min(0.8, (x / innerWidth) * 1.6 - 0.8)),
    live = new Set();
  // one element, one movement. It ends early on a tap and always cleans up after itself
  function go1(e, k, ms, o = {}) {
    ms = tempo(ms);
    if (!ms || !e.animate || calm) return Promise.resolve();
    const a = e.animate(k, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)', fill: o.keep ? 'both' : 'none', delay: tempo(o.delay || 0), ...o.a });
    live.add(a);
    const end = () => live.delete(a);
    return Promise.race([a.finished.catch(() => {}), new Promise((r) => setTimeout(r, ms + tempo(o.delay || 0) + 250))]).then(end);
  }
  function cut() {
    hurry = true;
    for (const a of live) {
      try {
        a.finish();
      } catch (e) {}
    }
    FX.skip();
    // the seat fills at once. The words stay their time
    bare = null;
    shut();
  }
  const plates = {};
  function plate(id, w = SHOW.plate) {
    if (pics[id]) return woven(pics[id], w);
    const o = own1(id),
      k = o.name + w,
      C = plates[k] || (plates[k] = FX.cloth(o, [w, w], o.name)),
      c = document.createElement('canvas');
    c.width = C.pic.width;
    c.height = C.pic.height;
    c.getContext('2d').drawImage(C.pic, 0, 0);
    c.className = 'plate';
    c.style.width = c.style.height = w + 'px';
    artIn(id).then((e) => {
      if (!e) return;
      const n = woven(e, w);
      c.width = n.width;
      c.height = n.height;
      c.getContext('2d').drawImage(n, 0, 0);
    });
    return c;
  }
  // a beaded plate goes from one place to another. back: it strikes there and comes home
  function fly(id, from, to, o = {}) {
    if (!from || !to || hush || hurry || calm) {
      o.hit && o.hit();
      return Promise.resolve();
    }
    const w = SHOW.plate,
      e = plate(id),
      a = mid(from),
      b = mid(to),
      x = b.x - a.x,
      y = b.y - a.y,
      s0 = Math.min(1.15, Math.max(0.6, from.width / w)),
      s1 = o.end || Math.min(1, Math.max(0.5, to.width / w)),
      T = (s, u = 1, r = 0) => `translate(${x * u}px,${y * u}px) scale(${s}) rotate(${r}deg)`,
      tilt = x > 0 ? 9 : -9;
    e.classList.add('fly2');
    e.style.left = a.x - w / 2 + 'px';
    e.style.top = a.y - w / 2 + 'px';
    document.body.append(e);
    const ms = o.ms || 480;
    if (o.hit) setTimeout(o.hit, tempo(o.back ? ms * 0.52 : ms * 0.92));
    const k = o.back
      ? [
          { transform: T(s0, 0), easing: 'ease-out' },
          { transform: T(1.12, -0.1, -tilt), offset: 0.26, easing: 'cubic-bezier(.6,0,.9,.4)' },
          { transform: T(1.2, 0.94, tilt), offset: 0.52 },
          { transform: T(1.16, 0.97, tilt), offset: 0.64, easing: 'ease-in-out' },
          { transform: T(s0, 0), opacity: 0.4 },
        ]
      : [
          { transform: T(s0, 0), easing: 'cubic-bezier(.45,.05,.6,.95)' },
          { transform: T(1.1, 0.5, tilt * 0.6).replace(/translate\([^)]*\)/, `translate(${x * 0.5}px,${y * 0.5 - Math.min(40, 12 + Math.abs(x) * 0.12)}px)`), offset: 0.5, easing: 'cubic-bezier(.4,.05,.7,.95)' },
          { transform: T(s1, 1) },
        ];
    return go1(e, k, ms).then(() => e.remove());
  }
  function pop(t, r, cls = '') {
    if (!r || hush) return;
    const e = document.createElement('div');
    e.className = `pop ${cls} ${/[a-z]/i.test(t) ? 'say' : ''}`; // words stand on a strip of felt, numbers stand alone
    e.textContent = t;
    document.body.append(e);
    e.style.left = Math.max(4, Math.min(innerWidth - e.offsetWidth - 4, r.left + r.width / 2 - e.offsetWidth / 2)) + 'px';
    e.style.top = Math.max(4, r.top + r.height / 2 - 18) + 'px';
    if (!calm)
      e.animate(
        [{ transform: 'scale(.5)' }, { transform: 'scale(1.18)', offset: 0.14 }, { transform: 'none', offset: 0.26 }, { transform: 'translateY(-6px)', offset: 0.7 }, { transform: 'translateY(-26px)', opacity: 0 }],
        { duration: 1500 },
      );
    setTimeout(() => e.remove(), 1480);
  }
  const el1 = (q) => (typeof q == 'string' ? document.querySelector(q) : q);
  function shake(q, n = 7) {
    const e = el1(q);
    if (e && !hush && !calm && !hurry)
      e.animate(
        [0, -n, n, -n * 0.7, n * 0.5, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 300 },
      );
  }
  function kick(q, s = 1.16) {
    const e = el1(q);
    if (e && !hush && !calm && e.animate)
      e.animate([{ transform: 'scale(.93)' }, { transform: `scale(${s})`, offset: 0.35 }, { transform: 'scale(.98)', offset: 0.7 }, { transform: 'none' }], {
        duration: SHOW.kick + 60,
      });
  }
  const num = (q, v) => {
    const e = $(q),
      was = +e.textContent;
    if (was != v) {
      e.textContent = v;
      roll(e.firstChild, was, v);
      kick(e, 1.3);
    }
  };
  // ---- between two states of the table. draw() writes the new table whole, at once: that is the truth, and it is there when the
  // animations are off. What stands below looks at the table just before and just after, and lets things travel from where they were
  const MV = FX.FEEL.move;
  // a page, a sheet, a line of words: it moves whatever the show is doing. A tap ends it like all the rest
  function move(e, k, ms, o = {}) {
    if (calm || quiet || !e || !e.animate) return Promise.resolve();
    ms *= fast ? 0.7 : 1;
    const a = e.animate(k, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both', ...o });
    live.add(a);
    return Promise.race([a.finished.catch(() => {}), new Promise((r) => setTimeout(r, ms + (o.delay || 0) + 250))]).then(() => {
      live.delete(a);
      a.cancel();
    });
  }
  // a number runs to what it is worth now. The new one is already written: it is put back for a moment, and counted up
  let counted = {};
  const due = {}; // when a number may start: a second look at the same table does not start it sooner
  function roll(n, a, b, o = {}) {
    if (!n || a == b || !isFinite(a) || !isFinite(b) || quiet || hush || hurry || calm) return;
    const f = o.f || ((v) => v),
      ms = tempo(Math.min(MV.count[1], MV.count[0] + Math.abs(b - a) * 14));
    let t0 = 0,
      last;
    const put = (v) => {
        if (o.key) counted[o.key] = v;
        const s = f(v) + '';
        if (s != last) n.data = last = s;
      },
      step = (t) => {
        if (!n.isConnected || n.data != last) return; // the table was written again: that one goes on from here
        if (hurry || hush || calm) return put(b);
        t0 = t0 || t + tempo(o.wait || 0);
        const u = Math.max(0, Math.min(1, (t - t0) / ms));
        put(Math.round(a + (b - a) * u * (2 - u)));
        if (u < 1) requestAnimationFrame(step);
      };
    put(a);
    requestAnimationFrame(step);
  }
  const tally = (key, n, v, o = {}) => {
    const was = counted[key];
    counted[key] = v;
    const d = due[key],
      now = performance.now(),
      wait = d && d.v == v ? Math.max(o.wait || 0, d.t - now) : o.wait || 0;
    due[key] = { v, t: now + wait };
    if (was != null && was != v) roll(n, was, v, { key, ...o, wait });
    return was != null && was != v;
  };
  // a card that leaves the table goes as its own small beadwork, in an arc, onto the pile it belongs to
  function send(id, r, q, o = {}) {
    const to = at(q);
    if (!r || !to || !r.width || hush || hurry || calm) return Promise.resolve();
    const w = Math.round(Math.max(26, Math.min(r.width, r.height || r.width, 74))),
      e = plate(id, w),
      a = mid(r),
      b = mid(to),
      x = b.x - a.x,
      y = b.y - a.y,
      s = Math.min(1, 30 / w);
    e.classList.add('fly2', 'sweep');
    e.style.left = a.x - w / 2 + 'px';
    e.style.top = a.y - w / 2 + 'px';
    document.body.append(e);
    return go1(
      e,
      [
        { transform: 'none', easing: 'cubic-bezier(.4,0,.7,.6)' },
        { transform: `translate(${x * 0.45}px,${y * 0.45 - 16}px) scale(${(1 + s) / 2}) rotate(${x > 0 ? 7 : -7}deg)`, offset: 0.5, easing: 'cubic-bezier(.3,.3,.5,1)' },
        { transform: `translate(${x}px,${y}px) scale(${s})`, opacity: 1, offset: 0.94 },
        { transform: `translate(${x}px,${y}px) scale(${s})`, opacity: 0 },
      ],
      o.ms || MV.gather[0],
      { delay: o.delay, keep: 1 },
    ).then(() => e.remove());
  }
  // the discard pile goes back under the deck, backs up
  function riffle(wait) {
    const a = at('#pdis span'),
      b = at('#pdeck span');
    if (!a || !b || hush || hurry || calm) return;
    for (let i = 0; i < 4; i++) {
      const e = document.createElement('i');
      e.className = 'sent gbk';
      Object.assign(e.style, { left: mid(a).x - 13 + 'px', top: mid(a).y - 18 + 'px', width: '26px', height: '36px' });
      document.body.append(e);
      const x = mid(b).x - mid(a).x,
        y = mid(b).y - mid(a).y;
      go1(
        e,
        [{ transform: 'rotate(-6deg)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${x * 0.5}px,${y * 0.5 - 22 + i * 4}px) rotate(${i * 5 - 8}deg)`, offset: 0.5 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: 0.95 }, { transform: `translate(${x}px,${y}px)`, opacity: 0 }],
        MV.riffle[0],
        { delay: wait + i * MV.riffle[1], keep: 1 },
      ).then(() => e.remove());
    }
    setTimeout(() => g && snd('turn', { vol: 0.35, soft: 1 }), tempo(wait));
  }
  let prev = null, // what the last table showed, and where its cards lay
    given = null; // what the show of this very move brings in itself
  const ids = (l) => l.map((c) => ({ u: c.u, id: c.id })),
    gearOf = (p) => [p.weapons, p.armor, p.places];
  function before() {
    if (!prev || prev.g !== g || quiet || hush || hurry || calm || $('game').hidden) return null;
    const s = { hand: new Map(), play: [], gear: new Map() },
      on = (r) => r.width && r.right > 4 && r.left < innerWidth - 4;
    if (!left && !bare && !opening) left = { l: spots(), t: performance.now() };
    [...$('hand').children].forEach((e, i) => {
      const c = prev.hand[i],
        r = c && e.getBoundingClientRect();
      if (r && on(r)) s.hand.set(c.u, { id: c.id, r, a: e.firstElementChild ? e.firstElementChild.getBoundingClientRect() : r });
    });
    if (!prev.watch && watch) s.play = [...document.querySelectorAll('#sets .w')].map((e) => e.getBoundingClientRect());
    if (!watch)
      for (const e of document.querySelectorAll('#kit [data-i]')) {
        const c = prev.gear.find((c) => c.id == e.dataset.i && !s.gear.has(c.u));
        if (c) s.gear.set(c.u, { id: c.id, r: e.getBoundingClientRect() });
      }
    return s;
  }
  function after(s) {
    const me0 = me(),
      was = prev && prev.g === g ? prev : null,
      o = given || {},
      dis = new Set(me0.discard.map((c) => c.u)),
      mk = new Set(Object.values(g.rows).flat().map((c) => c.u)),
      held0 = watch ? me0.hand.length : 0;
    prev = {
      g,
      watch,
      turn: g.turn,
      round: g.round,
      ev: g.ev && g.ev.n,
      hand: ids(watch ? g.me().play : me0.hand),
      play: ids(me0.play),
      gear: ids(gearOf(me0).flat()),
      dis,
      mk,
      deck: me0.deck.length + held0,
    };
    // the numbers run, each in its own place
    let wait = 0;
    if (s && was && !was.watch && watch) wait = MV.gather[0] * 0.7;
    const pile = o.buy ? 700 : wait;
    for (const q of g.players) {
      const b = document.querySelector(`#w${q.i} b`);
      if (!b) continue;
      if (tally('pt' + q.i, b.firstChild, q.points, { f: (v) => v + ' ' }) && s) kick(b, 1.2);
      if (!q.dead) tally('li' + q.i, b.lastElementChild && b.lastElementChild.firstChild, q.life, { f: (v) => '♥' + v });
      else delete counted['li' + q.i];
    }
    {
      const e = document.querySelector('#strip .hpn');
      if (e && !me0.dead) tally('hp', e.firstChild, me0.life);
      else delete counted.hp;
      const up = was && prev.deck > was.deck && me0.discard.length < was.dis.size + (was.watch != watch ? was.play.length : 0);
      tally('deck', document.querySelector('#pdeck b').firstChild, prev.deck, { wait: up ? pile + 120 : 0 });
      tally('dis', document.querySelector('#pdis b').firstChild, me0.discard.length, { wait: pile });
      if (s && up) riffle(wait);
    }
    {
      const e = document.querySelector('#tl .n'),
        m = e && e.textContent.match(/^(-?\d+)\/(.+)$/),
        p = watch ? g.me() : me0;
      if (m) tally('tl' + p.i + '.' + p.ch, e.firstChild, +m[1], { f: (v) => v + '/' + m[2] });
    }
    if (!s || !was) return;
    if (was.watch == watch && !watch && s.pow != null) for (const k of ['pow', 'str']) roll($(k).firstChild, s[k], +$(k).textContent);
    const late = [...$('hand').children];
    if (was.watch && (was.turn != g.turn || !watch)) {
      // a rival sweeps up what he laid down
      [...s.hand.values()].slice(0, 8).forEach((c, i) => send(c.id, c.a, '#w' + was.turn, { ms: 250, delay: i * 14 }));
      if (s.hand.size) snd('lift', { vol: 0.2, soft: 1 });
    } else if (!was.watch && watch) {
      // your turn is over: what you played, and what you still held, goes to your pile
      const stay = new Set(prev.gear.map((c) => c.u)),
        l = [...was.play.map((c, i) => ({ u: c.u, id: c.id, a: s.play[i] })), ...[...s.hand].map(([u, c]) => ({ u, id: c.id, a: c.a }))].filter((c) => c.a && !stay.has(c.u));
      l.slice(0, 16).forEach((c, i) => send(c.id, c.a, '#pdis span', { delay: i * MV.gather[1] }));
      if (l.length) {
        snd('lift', { vol: 0.4, soft: 1 });
        setTimeout(() => {
          if (!g || hush || hurry) return;
          kick('#pdis', 1.12);
          snd('drop', { vol: 0.4, soft: 1 });
        }, tempo(MV.gather[0]));
      }
    } else if (!watch && was.round == g.round) {
      const now = new Map(me0.hand.map((c, i) => [c.u, late[i]])),
        mine1 = new Set([...me0.play, ...gearOf(me0).flat()].map((c) => c.u)),
        neu = [];
      for (const [u, e] of now) {
        const w = s.hand.get(u);
        if (!w) {
          if (!was.hand.some((c) => c.u == u)) neu.push([u, e]);
          continue;
        }
        const r = e.getBoundingClientRect(),
          x = w.r.left - r.left,
          y = w.r.top - r.top;
        if (r.width && Math.abs(x) + Math.abs(y) > 2) go1(e, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], MV.slide);
      }
      // what you draw comes off your deck. What you take back comes off the other pile
      if (neu.length && !o.spoil) {
        neu[neu.length - 1][1].scrollIntoView({ block: 'nearest', inline: 'nearest' });
        neu.forEach(([u, e], i) => dealt(e, was.dis.has(u) ? '#pdis' : '#pdeck', i * MV.draw[1]));
      }
      // what you did not play yourself: thrown away it goes to the pile, and banished it comes apart
      let n = 0;
      const out1 = (u, c, r) => {
        if (u == o.play || mine1.has(u) || now.has(u)) return;
        if (dis.has(u)) send(c.id, r, '#pdis span', { delay: n++ * 60 });
        else if (!me0.deck.some((c) => c.u == u)) {
          loose(c.id, r, 26, { floor: r.bottom + 70 });
          snd('snap', { vol: 0.4, soft: 1 });
        }
      };
      for (const [u, c] of s.hand) out1(u, c, c.a);
      for (const [u, c] of s.gear) out1(u, c, c.r);
      if (n) snd('drop', { vol: 0.35, soft: 1 });
    }
    // what is new in the rows comes off its deck and is turned over on the way
    let k = 0;
    for (const t in g.rows)
      for (const c of g.rows[t]) if (!was.mk.has(c.u) && !(bare && bare.u == c.u)) arrive(c.u, t, k++ * 70);
    if (was.round != g.round && g.doom == null) move($('rd'), [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'none', opacity: 1 }], MV.word);
    if (g.ev && was.ev != prev.ev) {
      $('ev').style.transformOrigin = '0 50%';
      move($('ev'), [{ transform: 'scaleX(.05)', opacity: 0.4 }, { transform: 'scaleX(1.04)', opacity: 1, offset: 0.7 }, { transform: 'none' }], MV.word * 1.3);
      snd('thread', { vol: 0.35, soft: 1 });
    }
    if (was.watch != watch) move($(watch ? 'watch' : 'turn'), [{ transform: `translateY(${watch ? 14 : -14}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], MV.dock);
  }
  // one card, off its pile and into your hand
  function dealt(e, q, delay) {
    const d = at(q + ' span') || at(q),
      r = e.getBoundingClientRect();
    if (!d || !r.width) return Promise.resolve();
    const a = mid(d),
      b = mid(r),
      x = a.x - b.x,
      y = a.y - b.y;
    setTimeout(() => !hurry && g && snd('lift', { vol: 0.3, soft: 1 }), tempo(delay));
    return go1(
      e,
      [
        { transform: `translate(${x}px,${y}px) scale(.35) rotate(8deg)`, opacity: 0 },
        { transform: `translate(${x * 0.9}px,${y * 0.9 - 6}px) scale(.42) rotate(7deg)`, opacity: 1, offset: 0.12 },
        { transform: 'translateY(-5px) scale(1.02)', opacity: 1, offset: 0.8 },
        { transform: 'none' },
      ],
      MV.draw[0],
      { delay, a: { fill: 'backwards' } },
    );
  }
  function arrive(u, t, delay) {
    const e = document.querySelector(`#lanes [data-u="${u}"]`),
      d = at(`#lanes [data-flip="${t}"]`),
      r = e && e.getBoundingClientRect();
    if (!r || !d || !r.width) return;
    const x = mid(d).x - mid(r).x,
      y = mid(d).y - mid(r).y;
    go1(
      e,
      [
        { transform: `perspective(700px) translate(${x}px,${y}px) scale(.3) rotateY(-100deg)`, opacity: 0 },
        { transform: `perspective(700px) translate(${x * 0.55}px,${y * 0.55 - 14}px) scale(.8) rotateY(-70deg)`, opacity: 1, offset: 0.35 },
        { transform: 'perspective(700px) translateY(-5px) scale(1.04) rotateY(0deg)', offset: 0.78 },
        { transform: 'none' },
      ],
      MV.arrive,
      { delay, a: { fill: 'backwards' } },
    );
  }
  // the first table: the rows are let down on their threads, then your hand is dealt
  function setOut() {
    if (calm || hush || quiet) return;
    [...document.querySelectorAll('#lanes .card, #final .bbar')].forEach((e, i) =>
      go1(e, [{ transform: 'translateY(-46px) rotate(-3deg)', opacity: 0 }, { transform: 'translateY(4px) rotate(.6deg)', opacity: 1, offset: 0.65 }, { transform: 'none' }], MV.table[0], { delay: 190 + i * MV.table[1], a: { fill: 'backwards' } }),
    );
    for (let i = 0; i < 4; i++) setTimeout(() => g && snd('thread', { vol: 0.25, soft: 1 }), tempo(210 + i * 100));
    if (!watch) deal(360);
  }
  // what goes away leaves a copy that takes no taps: the real one is gone at once, so nothing waits for it
  function copy(el) {
    const many = el.getElementsByTagName('*').length > 900, // a very long list goes as its empty cloth
      c = el.cloneNode(!many);
    if (many) c.style.minHeight = el.offsetHeight + 'px';
    const a = el.matches('canvas') ? [el] : el.querySelectorAll('canvas');
    (el.matches('canvas') ? [c] : c.querySelectorAll('canvas')).forEach((v, i) => {
      const r = a[i].getBoundingClientRect(); // only what is on the screen is worth painting twice
      if (el.offsetWidth ? !a[i].offsetWidth || r.bottom < 0 || r.top > innerHeight : a[i].id != 'hang') v.width = v.height = 1; // a title still out of sight brings its one big picture
      else if (v.width && v.height) v.getContext('2d').drawImage(a[i], 0, 0);
    });
    for (const e of [c, ...c.querySelectorAll('*')]) {
      e.classList.add('gone');
      for (const k of ['data-u', 'data-i', 'data-do']) e.removeAttribute(k);
    }
    c.inert = true;
    c.setAttribute('aria-hidden', 'true');
    return c;
  }
  // it lies exactly where the real one lay
  function lift(el) {
    const r = el.getBoundingClientRect(),
      c = copy(el);
    Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', right: 'auto', bottom: 'auto', width: r.width + 'px', height: r.height + 'px', maxWidth: 'none', maxHeight: 'none', margin: 0, transform: 'none', transformOrigin: '0 0' });
    document.body.append(c);
    c.scrollTop = el.scrollTop;
    return [c, r];
  }
  const UP = 'translateY(calc(-52vh - 52%)) rotate(-.6deg)', // sideways a sheet hangs in the middle: it is let down from above
    still = () => calm || quiet,
    narrow = () => innerWidth < 700;
  function shutVeil() {
    const v = $('veil');
    if (v.hidden) return;
    const was = !still() && copy(v),
      up = $('sheet').scrollTop,
      plain = !v.className,
      tall = plain && narrow();
    v.hidden = true;
    if (!was) return;
    document.body.append(was);
    const s = was.lastElementChild;
    if (s) s.scrollTop = up;
    if (s && plain) move(s, [{ transform: 'none' }, { transform: tall ? 'translateY(102%)' : UP }], MV.sheet[1], { easing: 'cubic-bezier(.4,0,.9,.7)' });
    move(was, plain ? [{}, { backgroundColor: '#1a050900' }] : [{ opacity: 1 }, { opacity: 0 }], MV.sheet[1], { easing: plain ? 'linear' : 'ease-in' }).then(() => was.remove());
    if (plain) snd('lift', { vol: 0.2 });
  }
  function showHero(on) {
    const e = $('heroP');
    if (e.hidden == !on) return;
    if (on) {
      e.hidden = false;
      move(e, [{ transform: 'translateY(-101%)' }, { transform: 'none' }], MV.hero[0]); // let down from above, and the dock stays yours
      return snd('lift', { vol: 0.25 });
    }
    const c = !still() && lift(e)[0];
    e.hidden = true;
    if (c) move(c, [{ transform: 'none' }, { transform: 'translateY(-101%)' }], MV.hero[1], { easing: 'cubic-bezier(.4,0,.9,.7)' }).then(() => c.remove());
  }
  // title and table: one is a cloth hung before the other
  function curtain(el) {
    const e = document.createElement('div');
    e.className = 'curtain gone';
    if (el) {
      const c = copy(el);
      c.hidden = false;
      if (!el.hidden) c.style.marginTop = -scrollY + 'px';
      e.append(c);
    }
    document.body.append(e);
    return e;
  }
  const upIt = (e) => move(e, [{ transform: 'none', easing: 'cubic-bezier(.5,0,.5,1)' }, { transform: 'translateY(-103%)' }], MV.curtain[1]).then(() => e.remove());
  // the title comes down over the table, already woven on its cloth
  let hungFor; // the game whose next title picture hangs ready already
  function hangNext() {
    if (still() || hungFor == g) return;
    hungFor = g;
    front();
    hang(1);
  }
  function toTitle() {
    if (still() || !g) return home();
    const G = g;
    shutVeil();
    modal = 'leaving';
    front(hungFor == g);
    hungFor = null;
    const hasArt = () => $('hang').dataset.h == sel.h;
    return Promise.race([hang(1), new Promise((r) => setTimeout(r, 200))]).then(() => {
      if (g !== G) return;
      let t = 0;
      const ok = hasArt();
      if (!ok) $('hang').width = $('hang').width; // a picture that is late is let down when it comes: nobody else's face stands over the name
      const e = curtain($('start'));
      e.onpointerdown = () => live.forEach((a) => a.finish());
      snd('wind', { vol: 0.25 });
      return move(e, [{ transform: 'translateY(-103%)', easing: 'cubic-bezier(.3,0,.5,1)' }, { transform: 'translateY(0)' }], MV.curtain[0]).then(() => {
        if (t++ || g !== G) return e.remove();
        home(1);
        e.remove();
        if (!ok) {
          delete $('hang').dataset.h;
          hang();
        }
        snd('tick', { vol: 0.3 });
      });
    });
  }
  // where a card of yours sits right now: on the line of cards you played, in a gear slot, or it is your hero
  function seats(id) {
    const l = [...document.querySelectorAll(`#sets [data-i="${id}"], #kit [data-i="${id}"]`)];
    return l.length ? l : [document.querySelector('#strip .hi')];
  }
  const NUM = /([+-]\d+) (power|attack)/;
  // the chain: a bright thread runs from the card you played to each card it wakes. Every link comes sooner and sounds a step higher
  async function chain(id, from, trig) {
    const hr = at('#hrow'),
      G = g;
    if (!hr) return;
    FX.cut();
    let bd = $('chain');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'chain';
      document.body.append(bd);
      go1(bd, [{ opacity: 0 }, { opacity: 1 }], 90);
    }
    bd.style.cssText = `left:${hr.left}px;width:${hr.width}px;top:${hr.top - 2}px;height:${hr.height + 28}px`;
    const w = SHOW.plate,
      n = trig.length + (id ? 1 : 0),
      step = n > 1 ? Math.min(78, (hr.width - w - 14) / (n - 1)) : 0,
      x0 = hr.left + (hr.width - step * (n - 1)) / 2,
      cy = hr.top + hr.height / 2 + 8,
      pos = (i) => ({ x: x0 + step * i, y: cy + (n > 1 ? (i % 2 ? -7 : 5) : 0) }),
      made = [],
      used = {},
      node = (i, id, seat) => {
        const e = plate(id),
          p = pos(i),
          a = seat ? mid(seat) : p;
        e.classList.add('link');
        e.style.left = p.x - w / 2 + 'px';
        e.style.top = p.y - w / 2 + 'px';
        e.style.zIndex = 20 + i;
        document.body.append(e);
        made.push({ e, a, p });
        const s = seat ? Math.max(0.4, Math.min(1.2, seat.width / w)) : 0.6;
        go1(e, [{ transform: `translate(${a.x - p.x}px,${a.y - p.y}px) scale(${s})` }, { transform: 'scale(1.1)', offset: 0.75 }, { transform: 'none' }], 170);
        return p;
      };
    let last = null,
      k = 0;
    if (id) {
      last = node(k++, id, from);
      await nap(150);
    }
    const seen1 = {};
    for (const t of trig) {
      if (g !== G || hush) break;
      const l = seats(t.id),
        j = (seen1[t.id] = (seen1[t.id] || 0) + 1),
        s = l[(j - 1) % l.length],
        i = linked++,
        ms = FX.linkMs(i),
        p = node(k++, t.id, s && s.getBoundingClientRect()),
        e = made[made.length - 1].e;
      if (last) {
        if (!hurry) SND.play('thread', { vol: 0.5, pan: side(p.x) });
        await (hurry ? 0 : FX.link(last, p, { i, color: '#ffbe48', keep: () => words() }));
      }
      if (!hurry) SND.note(Math.min(i, 4), { pan: side(p.x) });
      kick(e, 1.22);
      kick(s);
      last = p;
      // its number lands in the pool
      const m = t.s.match(NUM),
        c = document.createElement('div');
      c.className = 'gain';
      c.textContent = cap(t.s);
      document.body.append(c);
      const cw = c.offsetWidth,
        cx = Math.max(4, Math.min(innerWidth - cw - 4, p.x - cw / 2)),
        cyy = p.y + w / 2 - 17;
      c.style.left = cx + 'px';
      c.style.top = cyy + 'px';
      const to = m && at(m[2] == 'power' ? '#pow' : '#str');
      const land = () => {
        c.remove();
        if (m && g === G && flow) num(m[2] == 'power' ? 'pow' : 'str', +$(m[2] == 'power' ? 'pow' : 'str').textContent + +m[1]);
      };
      if (hurry || calm) setTimeout(land, hurry ? 0 : 500);
      else {
        go1(c, [{ transform: 'scale(.5)', easing: 'ease-out' }, { transform: 'scale(1.12)', offset: 0.3 }, { transform: 'none' }], SHOW.num);
        // the words stay in the band. What flies over the hand to the pool is one bright bead
        nap(SHOW.num * 0.6).then(() => {
          if (!to || !c.isConnected) return setTimeout(land, tempo(320));
          const b = document.createElement('i');
          b.className = 'mote';
          Object.assign(b.style, { left: p.x - 8 + 'px', top: cyy + 'px' });
          document.body.append(b);
          const X = to.left + to.width / 2 - p.x,
            Y = to.top + to.height / 2 - cyy - 8;
          go1(b, [{ transform: 'none', easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${X}px,${Y}px)` }], 260).then(() => {
            b.remove();
            land();
          });
        });
      }
      if (calm) await nap(320);
    }
    if (linked >= SHOW.long && !auto) {
      await nap(90);
      made.forEach((o) => kick(o.e, 1.14));
      kick('#pow', 1.35);
      await nap(260);
    } else await nap(170);
    // everyone goes back where they sit
    made.forEach((o, i) => {
      const x = o.a.x - o.p.x,
        y = o.a.y - o.p.y;
      go1(o.e, [{ transform: 'none' }, { transform: `translate(${x}px,${y}px) scale(.45)`, opacity: 0.3 }], 150).then(() => o.e.remove());
    });
    if (!auto) unband();
  }
  // you played it with its threads up: they are pulled tight one after another, and each bonus lands as its thread goes taut
  async function tighten(o, trig) {
    const G = g,
      hr = at('#hrow'),
      w = 84;
    if (!hr) return;
    const f = o.r ? mid(o.r) : { x: innerWidth / 2, y: hr.top - 150 },
      L = lying.matches,
      P = L ? { x: Math.min(f.x, hr.left - 110), y: Math.max(90, Math.min(innerHeight - 90, f.y)) } : { x: Math.max(60, Math.min(innerWidth - 60, f.x)), y: Math.max(120, Math.min(f.y, hr.top - 118)) },
      e = plate(o.id, w),
      nth = {},
      T = trig.map((t) => {
        const j = (nth[t.id] = (nth[t.id] || 0) + 1),
          l = seats(t.id),
          s = l[(j - 1) % l.length],
          b = s ? mid(s.getBoundingClientRect()) : mid(hr),
          m = t.s.match(NUM),
          c = (LIKES[t.id] || []).find((q) => matchCard(o.id, q));
        return { k: `${o.u} ${t.id} ${j}`, s, m, a: { x: P.x + Math.max(-30, Math.min(30, (b.x - P.x) * 0.25)), y: P.y + (L ? 0 : w / 2 - 8) }, b, up: true, c: TC[c] || '#e8a21c', w: 8.5, say: m ? m[0] : cap(t.s), sub: '' };
      });
    e.classList.add('link');
    Object.assign(e.style, { left: P.x - w / 2 + 'px', top: P.y - w / 2 + 'px' });
    document.body.append(e);
    go1(e, [{ transform: `translate(${f.x - P.x}px,${f.y - P.y}px) scale(${o.r ? Math.max(0.7, Math.min(2.4, o.r.width / w)) : 1})` }, { transform: 'none' }], 150);
    FX.web(T, { drop: 1, keep: words });
    await nap(calm ? 60 : 170);
    for (const t of T) {
      if (g !== G || hush) break;
      const i = linked++,
        z = side(t.b.x);
      if (!hurry) {
        SND.play('thread', { vol: 0.5, pan: z });
        await FX.pull(t.k, tempo(FX.linkMs(i)), { say: t.say });
        SND.note(Math.min(i, 4), { pan: z });
      }
      kick(e, 1.12);
      kick(t.s);
      const d = $(t.m && t.m[2] == 'power' ? 'pow' : 'str'),
        land = () => t.m && g === G && flow && num(d.id, +d.textContent + +t.m[1]),
        tag = FX.tagAt(t.k) || t.b;
      if (hurry || calm || !t.m) setTimeout(land, hurry ? 0 : 400);
      else {
        const b = document.createElement('i'),
          q = mid(d.getBoundingClientRect());
        b.className = 'mote';
        Object.assign(b.style, { left: tag.x - 8 + 'px', top: tag.y - 8 + 'px' });
        nap(130)
          .then(() => {
            document.body.append(b);
            return go1(b, [{ transform: 'none', easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${q.x - tag.x}px,${q.y - tag.y}px)` }], 260);
          })
          .then(() => {
            b.remove();
            land();
          });
      }
      if (calm) await nap(320);
    }
    if (linked >= SHOW.long) {
      await nap(90);
      kick(e, 1.2);
      kick('#pow', 1.35);
    }
    await nap(300);
    // then the card itself goes to its place on your table
    const q = seats(o.id).pop(),
      v = q && mid(q.getBoundingClientRect());
    if (v && g === G && !hush && !hurry) {
      await go1(e, [{ transform: 'none', easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `translate(${v.x - P.x}px,${v.y - P.y}px) scale(.3)` }], 190);
      kick(q);
      snd('drop', { vol: 0.5, soft: 1 });
    }
    e.remove();
  }
  function unband() {
    const b = $('chain');
    if (!b) return;
    b.id = '';
    b.className = 'chainoff';
    go1(b, [{ opacity: 1 }, { opacity: 0 }], 140).then(() => b.remove());
  }
  // your hero falls: the beads run off the threads. The loom waits, bare, for the next one
  async function falls() {
    const G = g;
    const h = hush;
    stage = true;
    hush = hurry = false;
    document.querySelectorAll('.pop').forEach((e) => e.remove());
    await inHand(me().hero.id);
    if (g !== G) return;
    await FX.fall({ old: src(me().hero.id), home: box(at('#strip .hi')) });
    if (g !== G) return;
    stage = false;
    hush = h;
  }
  async function strung() {
    const G = g;
    stage = true;
    draw();
    await inHand(me().hero.id);
    if (g !== G) return;
    await FX.fall({ neu: src(me().hero.id), home: box(at('#strip .hi')) });
    FX.clear();
    if (g !== G) return;
    stage = false;
    kick('#strip .hi', 1.2);
  }
  const loose = (id, r, n, o) => {
    if (!r || hush || hurry || calm) return;
    const t = (H[id] || D[id]).t,
      m = mid(r);
    FX.spill(m.x, m.y, [TB[t], '#e8d9b4', t == 'F' ? '#7c2f16' : t == 'W' ? '#7f8f3d' : '#6d93b8', '#d99a2b'], n, o);
  };
  // what a move of yours looks like, from first to last
  async function out(o) {
    const G = g;
    flow++;
    if (coach) cue();
    if (!running) hurry = false;
    FX.rate = fast ? 1.7 : 1;
    // the threads that will be pulled stay up. If nothing answers, or the dice come first, they all fall off
    if (o.play && (!o.trig.length || o.rolls || auto)) FX.loosen();
    try {
      if (o.fight) {
        const f = o.fight;
        stage = true;
        await inHand(f.hero, f.weapon, f.foe);
        if (g !== G) return;
        await FX.fight({
          hero: src(f.hero),
          weapon: f.weapon && src(f.weapon),
          foe: src(f.foe),
          dmg: f.dmg,
          kill: f.kill,
          big: f.big,
          full: f.full,
          from: box(at('#strip .hi')),
          to: box(f.at),
        });
        if (g !== G) return;
        stage = false;
      }
      if (o.rolls) {
        const t = [...me().play].pop();
        await throwDice(o.rolls, t ? D[t.id].n : 'Roll');
        if (g !== G) return;
        diceOn = false;
      }
      const l = o.news,
        die = l.some((e) => e.k == 'die'),
        neu = l.some((e) => e.k == 'hero');
      if (die) await falls();
      if (g !== G) return;
      if (neu) await strung();
      if (g !== G) return;
      let wove = null;
      if (o.buy && o.gone) {
        const T = me().T;
        if (bought.T != T) bought = { T, n: 0 };
        const quick = ++bought.n > 2;
        o.buy.quick = quick;
        wove = leaves(o.gone, { say: 1, free: quick ? 90 : o.buy.dear ? 420 : 220, from: 760 * (quick ? 0.7 : 1), ms: 250, vol: quick ? 0.6 : 1 });
      }
      // a beaten villain is pulled out as well, on a dark thread, and he does not come easily
      const dark = o.fight && o.fight.kill && !o.fight.big && !neu && o.gone;
      if (dark) wove = leaves(dark, { free: 420, from: 800, ms: 260 });
      given = { play: o.play && o.play.u, buy: !!o.buy, spoil: !!o.spoil };
      draw();
      given = null;
      if (dark && !hush && !hurry) {
        stage = !!g.ask[0]; // his choice is coming anyway. With none to come, the next tap is yours at once
        await pull(dark, '#strip .hi', { dark: 1 });
        if (g !== G) return;
        stage = false;
      }
      if (o.fight && o.fight.prize) await prizeTurn(o.fight.prize, o.fight.at);
      if (g !== G) return;
      if (o.spoil) await spoils(o.spoil, o.was);
      if (g !== G) return;
      const T = me().T,
        now = { pow: T ? T.pow : 0, str: T ? T.str : 0 },
        sum = { power: 0, attack: 0 };
      for (const t of o.trig) {
        const m = t.s.match(NUM);
        if (m) sum[m[2]] += +m[1];
      }
      if (o.trig.length && !calm) {
        // the pool starts from what the card itself gave, and the chain fills it up
        $('pow').textContent = Math.max(0, now.pow - sum.power);
        $('str').textContent = Math.max(0, now.str - sum.attack);
      }
      if (o.play) {
        const q = seats(o.play.id).pop();
        snd('play', { pan: side(o.play.r ? mid(o.play.r).x : innerWidth / 2) });
        if (!o.trig.length) {
          const f = fly(o.play.id, o.play.r, q && q.getBoundingClientRect(), { ms: SHOW.toLine + 60 }).then(() => {
            if (g !== G) return;
            kick(q);
            snd('drop', { vol: 0.5, soft: 1 });
          });
          if (now.pow != o.was.pow) kick('#pow', 1.3);
          if (now.str != o.was.str) kick('#str', 1.3);
          await (auto ? nap(Math.max(45, 105 - o.n * 9)) : f);
        }
      }
      if (o.buy) {
        snd('coin', { pan: side(mid(o.buy.r).x), vol: 0.7 });
        pull(o.gone, '#pdis', { dear: o.buy.dear, quick: o.buy.quick });
        toast(arrives(o.gone && o.gone.id));
        await nap(o.trig.length ? 260 : 120);
      }
      if (o.flip) snd('turn');
      for (const e of l) {
        const m = e.k == 'hit' && e.s.match(/^took (\d+)/);
        if (m) hurtMe(+m[1]);
      }
      if (o.trig.length) {
        const s = o.play || o.buy || o.fight;
        if (o.play && !auto && !hurry && !hush) await tighten(o.play, o.trig);
        else await chain(s ? s.id || s.foe : null, s ? s.r || s.at : null, o.trig);
      }
      if (g !== G) return;
      toast(l.filter((e) => ['combo', 'die', 'life'].includes(e.k)).map((e) => ({ s: cap(e.s), k: e.k })).concat(neu ? arrives(me().hero.id) : []));
      if (T && me().T == T) {
        num('pow', T.pow);
        num('str', me().dead ? 0 : T.str);
      }
      if (wove) await wove;
      if (g !== G) return;
      await meet();
    } finally {
      flow--;
      if (!flow && !watch && !running) hurry = false; // the tap that cut this show short does not cut the next thing you do
      if (o.play) {
        pulling = false;
        FX.loosen();
      }
      if (g === G) {
        stage = false;
        settle();
      }
    }
  }
  // what you chose really goes where it goes: the recruit onto your pile, the loot into your hand and your life, the ransom into your power
  async function spoils(s, was) {
    if (hush || hurry || calm) return;
    const bit = (cls, html, r) => {
        const e = document.createElement('div');
        e.className = 'sent ' + cls;
        e.innerHTML = html;
        Object.assign(e.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
        document.body.append(e);
        return e;
      },
      // it lifts a little first, so the eye has it before it goes
      go = (e, to, ms, end = 0.6, wait = 0) => {
        const r = e.getBoundingClientRect(),
          x = to.left + to.width / 2 - r.left - r.width / 2,
          y = to.top + to.height / 2 - r.top - r.height / 2;
        return go1(e, [{ transform: 'none', easing: 'ease-out' }, { transform: `translate(${x * 0.06}px,${y * 0.06 - 16}px) scale(1.14)`, offset: 0.3, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: `translate(${x}px,${y}px) scale(${end})` }], ms, { delay: wait, a: { fill: 'both' } }).then(() => e.remove());
      };
    if (s.i == 0) {
      const q = s.now ? '#hand .card:last-child' : '#pdis',
        el = document.querySelector(q),
        html = el && el.innerHTML;
      if (!el) return;
      if (s.now) el.style.opacity = 0;
      else el.innerHTML = s.dis;
      const e = bit('', '', s.foe);
      e.append(plate(s.id, s.foe.width));
      snd('lift');
      await go(e, at(q + (s.now ? '' : ' span')), 520, 0.8);
      if (!el.isConnected) return;
      if (s.now) el.style.opacity = '';
      else el.innerHTML = html;
      kick(q, 1.24);
      snd('drop');
      return;
    }
    // the beaten one is gone from the table for now
    const f = bit('', '', s.foe);
    f.append(plate(s.id, s.foe.width));
    go1(f, [{ transform: 'none', opacity: 0.9 }, { transform: 'translateY(26px) scale(.6) rotate(10deg)', opacity: 0 }], 240, { a: { fill: 'both' } }).then(() => f.remove());
    if (s.i == 2) {
      const now = $('pow').textContent;
      $('pow').textContent = was.pow;
      snd('coin');
      await go(bit('gpw', '+2', s.pow), at('#pow'), 520, 0.7);
      $('pow').textContent = was.pow;
      num('pow', now);
      snd('drop', { vol: 0.6, soft: 1 });
      return;
    }
    const neu = [...document.querySelectorAll('#hand [data-u]')].filter((e) => !s.had.has(+e.dataset.u)),
      all = [];
    // a long hand moves along first, so the new cards land where the eye can see them
    if (neu.length) $('hand').scrollLeft = 1e4;
    neu.forEach((e, i) => {
      const r = s.cards[i] || s.cards[0];
      if (!r) return;
      e.style.opacity = 0;
      const b = bit('gbk', '', r);
      setTimeout(() => snd('lift', { vol: 0.5 }), tempo(i * 90));
      all.push(
        go(b, e.getBoundingClientRect(), 480, 1.3, i * 90).then(() => {
          e.style.opacity = '';
          snd('drop', { vol: 0.4, soft: 1 });
          return go1(e, [{ transform: 'scale(.6)', opacity: 0.4 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.6 }, { transform: 'none' }], 170);
        }),
      );
    });
    const hp = document.querySelector('#strip .hpn');
    if (s.heart && hp) {
      const v = hp.innerHTML,
        t = hp.firstChild;
      if (t && t.nodeType == 3) t.textContent = s.life;
      all.push(
        go(bit('ght', ic('hearts'), s.heart), hp.getBoundingClientRect(), 520, 0.7, 60).then(() => {
          if (!hp.isConnected) return;
          hp.innerHTML = v;
          kick(hp, 1.3);
        }),
      );
    }
    await Promise.all(all);
  }
  // a boss is beaten: its treasure is turned over where it stood, and goes to your pile
  async function prizeTurn(id, r) {
    if (hush || hurry || calm || !D[id]) return;
    const e = document.createElement('div'),
      w = 104,
      to = at('#pdis'),
      x = innerWidth / 2 - w / 2,
      y = Math.min(innerHeight * 0.3, 250),
      f = r ? mid(r) : { x: innerWidth / 2, y: 100 };
    e.className = 'prize';
    e.innerHTML = `<div class="pf"></div><div class="pbk"></div><b>${D[id].n}</b>`;
    e.firstChild.append(plate(id, w));
    Object.assign(e.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: w + 'px' });
    document.body.append(e);
    const c = [...e.children],
      dx = f.x - x - w / 2,
      dy = f.y - y - w / 2;
    snd('lift');
    setTimeout(() => e.isConnected && snd('turn'), tempo(200));
    setTimeout(() => e.isConnected && snd('taut', { vol: 0.7 }), tempo(470));
    go1(e, [{ transform: `translate(${dx}px,${dy}px) scale(.4)` }, { transform: 'translateY(-12px) scale(1.05)', offset: 0.6 }, { transform: 'none' }], 380);
    const turn = (a, b, q) => go1(q, [{ transform: `perspective(500px) rotateY(${a}deg)` }, { transform: `perspective(500px) rotateY(${a}deg)`, offset: 0.36 }, { transform: `perspective(500px) rotateY(${b + (b > a ? 14 : -14)}deg)`, offset: 0.8 }, { transform: `perspective(500px) rotateY(${b}deg)` }], 560, { a: { fill: 'both' } });
    turn(180, 0, c[0]);
    turn(0, -180, c[1]);
    go1(c[2], [{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], 640, { a: { fill: 'both' } });
    await nap(1150);
    if (to) await go1(e, [{ transform: 'none' }, { transform: `translate(${to.left + to.width / 2 - x - w / 2}px,${to.top + to.height / 2 - y - w / 2}px) scale(.35)`, opacity: 0.6 }], 260);
    e.remove();
    kick('#pdis', 1.12);
    snd('drop', { vol: 0.5, soft: 1 });
  }
  function hurtMe(n) {
    const r = at('#strip .hi');
    pop('-' + n, r, 'bad');
    snd('hurt');
    shake('#strip', 5);
    loose(me().hero.id, r, Math.min(18, 5 + n * 2), { floor: r && r.bottom + 60 });
  }
  const foeCard = (n) => [g.final, g.boss, ...Object.values(g.rows).flat()].filter(Boolean).find((c) => D[c.id].n == n);
  // what the others' turn changed, one movement each. Only what touches you, or the whole table, takes any time
  async function tell(l) {
    for (const e of l) {
      if (!g) return;
      if (e.k == 'die' && e.p == 0) {
        draw();
        says(brief(e, 'You'));
        await falls();
        continue;
      }
      if (hush) continue;
      if (['play', 'flipped', 'gear', 'buy', 'kill', 'pt'].includes(e.k)) continue;
      const w = brief(e, e.p < 0 ? '' : e.p == 0 ? 'You' : g.players[e.p].n);
      const m = e.k == 'hit' && e.s.match(/^took (\d+) from (.+?)(\.|$)/);
      if (m) {
        const c = foeCard(m[2]),
          a = c && at(`[data-u="${c.u}"]`),
          me0 = e.p == 0,
          q = me0 ? '#strip .hi' : '#w' + e.p;
        says(w);
        const hit = () => {
          if (me0) hurtMe(+m[1]);
          else {
            pop('-' + m[1], at(q), 'bad');
            shake(q, 4);
            snd('hit', { vol: 0.35, soft: 1 });
          }
        };
        if (c && !calm) fly(c.id, a, at(q), { back: 1, ms: me0 ? 900 : 560, hit });
        else hit();
        await nap(me0 ? 700 : 340);
      } else if (e.k == 'block') {
        if (e.p == 0) {
          says(w);
          kick('#strip .hi', 1.2);
          snd('cord');
          await nap(300);
        }
      } else if (e.k == 'die' && e.p >= 0) {
        // time running out is nobody's own: it is only said, below
        const q = g.players[e.p];
        says(w);
        snd('snap');
        loose(q.hero.id, at('#w' + e.p), 60, { vx: 300, vy: 260, floor: innerHeight * 0.42 });
        for (let i = 0; i < 6; i++) setTimeout(() => !hush && SND.bead(0.5 - i * 0.06, side(mid(at('#w' + e.p) || { left: 0, width: 0, top: 0, height: 0 }).x)), 260 + i * 70);
        await nap(620);
      } else if (/^BOSS: /.test(e.s)) {
        says(w);
        drop('#final .bbar');
        snd('beam');
        await nap(620);
      } else if (e.p <= 0 && e.k != 'hero') {
        says(w);
        await nap(e.p == 0 ? 420 : 130);
      } else if (e.k == 'combo') says(w);
    }
  }
  // something heavy is let down onto the table on its threads
  function drop(q) {
    const e = el1(q);
    if (!e || hush || calm || !e.animate) return;
    go1(
      e,
      [
        { transform: 'translateY(-90px) rotate(-2deg)', opacity: 0, easing: 'cubic-bezier(.5,0,.9,.5)' },
        { transform: 'translateY(9px)', opacity: 1, offset: 0.5 },
        { transform: 'translateY(-4px) rotate(.6deg)', offset: 0.7 },
        { transform: 'none' },
      ],
      460,
    );
  }
  // numbers that got worse since the last look are kicked, so a growing enemy is seen growing
  let sizes = {},
    doomWas = null;
  function grown() {
    if (!g) return;
    if (g.doom != doomWas && g.doom != null && !quiet && !hush) {
      // the last rounds close in: the count is struck, a little harder each time
      kick('#rd', 1.35);
      if (doomWas != null) pop(g.doom == 1 ? 'Last round' : `${g.doom} rounds left`, at('#rd'), 'bad');
      snd('beam', { vol: g.doom < 3 ? 0.9 : 0.55 });
    }
    doomWas = g.doom;
    const was = sizes;
    sizes = {};
    for (const c of foesUp()) {
      const n = [g.hp(c), g.hits(c, me())],
        o = was[c.u];
      sizes[c.u] = n;
      if (!o || quiet || hush || (n[0] <= o[0] && n[1] <= o[1])) continue;
      const e = document.querySelector(`[data-u="${c.u}"]`);
      if (!e) continue;
      const q = e.querySelector(n[1] > o[1] ? '.ht' : '.c') || e.querySelector('.hpb, .l');
      if (q) kick(q, 1.4);
      pop('+' + (n[1] > o[1] ? n[1] - o[1] : n[0] - o[0]), (q || e).getBoundingClientRect(), 'bad');
      snd('wind', { vol: 0.35, soft: 1 });
    }
  }
  let lifting = 0; // ms until the table shows from under the title
  async function rivals() {
    if (quiet || sumOnly) {
      let n = 0;
      while (!g.over && g.turn != 0 && n++ < 8) Bot.turn(g);
      g.rolls.length = g.trig.length = 0;
      if (quiet) metAll();
      else setTimeout(() => meet(2));
      return;
    }
    const G = g;
    watch = true;
    noHeads();
    hush = hurry = false;
    FX.rate = fast ? 1.7 : 1;
    scrollTo(0, 0);
    const all = [];
    const grab = () => {
      const l = news();
      all.push(...l);
      return l;
    };
    pace = fast ? 0.5 : 1;
    draw();
    // the title is still on its way up: the table has just been laid under it, so nothing is told, and the first rival begins as the title clears him
    const first = grab();
    if (lifting && first.every((e) => /^BOSS: /.test(e.s))) await nap(lifting);
    else await tell(first);
    lifting = 0;
    if (g !== G) return;
    grown();
    await meet();
    while (g === G && !g.over && g.turn != 0) {
      const p = g.me(),
        t0 = performance.now(),
        most = fast ? SHOW.rivalFast : SHOW.rival,
        // the longer a turn runs, the faster it is told, so the whole of it fits
        beat = () => (pace = Math.max(0.12, Math.min(1, (most - (performance.now() - t0)) / most)) * (fast ? 0.5 : 1)),
        W = '#w' + p.i;
      let n = 0,
        row = [];
      hurry = false;
      draw();
      says(`${p.n}'s turn`);
      kick(W, 1.08);
      snd('cord', { vol: 0.35 });
      await nap(220);
      // cards in a row are laid out in one sweep
      const lay = async () => {
        if (!row.length || hush) return (row = []);
        const k = row.length;
        beat();
        draw();
        says(`${p.n} plays ${k > 1 ? k + ' cards' : D[row[0]].n}`);
        const h = [...$('hand').children].slice(-k),
          s = Math.min(55, 330 / k) * pace;
        h.forEach((e, i) => {
          go1(e, [{ transform: 'translateY(-46px) scale(.8) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 170, { delay: i * s, a: { fill: 'backwards' } });
          if (i < 6) setTimeout(() => !hurry && snd('play', { vol: 0.28, soft: 1 }), tempo(i * s));
        });
        row = [];
        await nap(k * s + 200);
      };
      while (g === G && !g.over && !p.dead && n++ < 200) {
        const o = Bot.choose(g, p);
        if (!o) break;
        const q = o.c && `[data-u="${o.c.u}"]`,
          id = o.c && o.c.id;
        if (o.a != 'p') await lay();
        if (g !== G) return;
        beat();
        let r = null,
          gone = null;
        if (!hush && (o.a == 'f' || o.a == 'b')) {
          const e = document.querySelector(q);
          e && e.classList.add('next');
          r = at(q);
          gone = { id, t: D[id].t, a: at(q + ' .art') };
          says(`${p.n} ${o.a == 'f' ? 'attacks' : 'buys'} ${D[id].n}`);
          await nap(o.a == 'f' ? 170 : 110);
          if (o.a == 'f') {
            await fly(p.hero.id, at(W), r, {
              back: 1,
              ms: 760 * Math.max(0.55, pace),
              hit: () => {
                shake(q);
                snd('hit', { vol: 0.5, soft: 1 });
              },
            });
          }
        }
        if (g !== G) return;
        const pt = p.points;
        if (!Bot.do(g, p, o)) break;
        const l = grab();
        g.rolls.length = 0;
        if (o.a == 'p') row.push(id);
        if (!hush) {
          const won = o.a == 'f' && l.find((e) => e.k == 'kill' && e.p == p.i);
          if (o.a == 'b' || won) {
            draw();
            if (o.a == 'b') snd('coin', { vol: 0.4, soft: 1 });
            // they pull it out as you do, only smaller and shorter
            await pull(gone, W, { quick: 1, dark: !!won, vol: 0.35, ms: 380 * Math.max(0.5, pace) });
            if (g !== G) return;
            if (won) pop('+' + (p.points - pt), at(W));
            await nap(60);
          } else if (o.a != 'p') draw();
          const big = l.filter((e) => e.k != 'play');
          if (big.some((e) => ['hit', 'die', 'flip'].includes(e.k) || e.p == 0)) await lay();
          await tell(big);
          if (g !== G) return;
          await meet();
        } else if (l.some((e) => e.k == 'die' && e.p == 0)) await falls();
      }
      await lay();
      if (g !== G) return;
      if (!g.over) {
        g.endTurn();
        const l = grab();
        beat();
        if (!hush) {
          draw();
          await tell(l);
          if (g !== G) return;
          grown();
          await meet();
        } else if (l.some((e) => e.k == 'die' && e.p == 0)) await falls();
      }
    }
    if (g !== G) return;
    watch = hurry = false;
    pace = 1;
    lastNews = all;
    noHeads();
    draw();
    g.rolls.length = g.trig.length = 0;
    if (!g.over) {
      if (hush) recap(all);
      else deal();
      meet(2).then(greet);
    }
    hush = false;
  }
  // your new hand slides up from the deck
  function deal(wait = 0) {
    if (calm || hush) return;
    [...$('hand').children].forEach((e, i) => dealt(e, '#pdeck', wait + i * MV.draw[1]));
  }
  function recap(given) {
    noHeads();
    const raw = given || news();
    if (raw.length) lastNews = raw;
    const l = raw.filter((e) => !['play', 'block', 'gear', 'flipped'].includes(e.k) || (e.k == 'block' && e.p == 0));
    draw();
    if (g.over || !l.length) return;
    let last = null;
    open(
      `<h2>${me().dead ? 'Your hero fell' : 'Your turn'}</h2><p>Here's what happened since your last one.</p>${l
        .map((e) => {
          const w = e.p < 0 ? '' : e.p == 0 ? 'You' : g.players[e.p].n;
          return `<div class="ln ${e.k == 'hero' ? '' : e.k}" ${e.p < 0 ? 'style="margin-top:8px"' : ''}>${w ? w + ' ' : ''}${e.p == 0 ? e.s : e.s}</div>`;
        })
        .join('')}<div class="acts"><button class="btn go" data-do="close">${me().dead ? 'Choose a new hero' : 'Take my turn'}</button></div>`,
      'recap',
    );
    // the first game's hint waits under the sheet, not on top of it
    if (coach) cue();
  }
  // ---- reading a card from your hand. It opens over the hand, the table makes room for it, and nothing is played
  // until you press the button in the dock or drag the card up
  let opening = false,
    readAt = 0;
  const reading = () => !!(pickd && pickd.z == 'h'),
    lying = matchMedia('(orientation: landscape) and (max-height: 540px) and (min-width: 600px)');
  // the table gives up room, or takes it back, in one short movement: every card slides to its new place, none is ever stretched
  let left = null; // where everything lay when the movement began, kept until it ends: a card you play redraws the table halfway
  const spots = () => new Map([...$('mk').querySelectorAll('.lane, .lane .card, #final .bbar')].map((e, i) => [e.dataset.u || 'lane' + i, [e, e.getBoundingClientRect()]]));
  function room(f) {
    const l = calm || quiet ? null : spots();
    f();
    if (!l) return;
    left = { l, t: performance.now() };
    glide();
  }
  function glide() {
    const gone = left ? performance.now() - left.t : 999;
    if (gone > tempo(190)) return (left = null);
    for (const a of $('mk').getAnimations({ subtree: true })) if (a.id == 'glide') a.cancel();
    const rows = new Map();
    for (const [k, [e, q]] of spots()) {
      const w = left.l.get(k);
      if (!w || !q.height || !w[1].height) continue;
      const row = e.closest('.lane'),
        dy = w[1].top - q.top;
      if (e == row) rows.set(e, dy);
      const x = e == row ? 0 : w[1].left - q.left,
        y = e == row || !row ? dy : dy - (rows.get(row) || 0);
      if (Math.abs(x) + Math.abs(y) > 1.5) go1(e, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], 190, { a: { id: 'glide', delay: -gone } });
    }
  }
  function read(c) {
    if (reading() && pickd.c == c) {
      if (performance.now() - readAt < 420) return; // the second half of a double tap
      unpick();
      return draw();
    }
    const l = me().hand,
      was = reading() ? l.indexOf(pickd.c) : -1,
      r = at(`#hand [data-u="${c.u}"]`);
    readAt = performance.now();
    room(() => info(c, 'h'));
    const el = $('peek'),
      q = el.getBoundingClientRect();
    if (was >= 0) go1(el, [{ transform: `translateX(${l.indexOf(c) > was ? 46 : -46}px)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }], 130);
    else if (r && q.width) {
      el.style.transformOrigin = '0 0';
      go1(el, [{ transform: `translate(${r.left - q.left}px,${r.top - q.top}px) scale(${r.width / q.width},${r.height / q.height})`, opacity: 0.5 }, { transform: 'none', opacity: 1 }], 170);
    }
    follow(220);
  }
  // ---- the threads. From the card you read, or hold up, a real thread runs to everything it goes with
  let wove = null, // the card and its ties, worked out once until the table changes
    pulling = false; // the card was played: its threads belong to the chain now
  const LATE = /whenever|\bnext\b|\bfirst\b/i, // it listens to what comes after it
    EARLY = /if you've|just before|played this turn/i, // it looks back at what came before it
    GIVES = [
      [/([+-]\d+) (power|attack|defense)/, (m) => m[0]],
      [/draws? (?:you )?(?:a card|(\d+))/i, (m) => `Draw ${m[1] || 1}`],
      [/heals? (\d+)/i, (m) => `Heal ${m[1]}`],
      [/steals? (\d+)/i, (m) => `Steal ${m[1]}`],
      [/(\d+) points?/, (m) => `+${m[1]} point${m[1] > 1 ? 's' : ''}`],
      [/shield/i, () => 'A shield'],
      [/twice/i, () => 'Plays twice'],
      [/costs? (\d+) less/i, (m) => `${m[1]} cheaper`],
      [/from your discard/i, () => 'Take one back'],
      [/banish/i, () => 'Banish one'],
      [/put (\d+) marks?/i, (m) => `${m[1]} mark${m[1] > 1 ? 's' : ''}`],
      [/one more attack/i, () => '1 more attack'],
      [/save a card/i, () => 'Save a card'],
    ];
  // what it listens for, as its text says it
  const HEAR = { dr: 'draw a card', al: 'ally', sh: 'shield', ca: 'capture', st: 'steal', he: 'you heal', bu: 'buy', fl: 'flip', hu: 'lose life', de: 'deed', ba: 'banish', at: 'attack', sm: '2 or less', di: 'back from', it: 'an item', ge: 'put on gear', bg: '5 or more' },
    // playing the card only lets you do these. The label says what is still up to you
    STILL = { fl: 'when you flip', at: 'when you attack', ba: 'if you banish', di: 'if you take one', ge: 'if you put it on' },
    IFFY = /whenever|\bnext\b|^if\b|just before|\bfirst\b|\bbet\b|choose|each other|when you|at the start|any turn/i;
  // the sentences of a card that answer to something, cut in two: what each waits for, and what it gives
  const heard = {};
  function answers(a) {
    return (heard[a] =
      heard[a] ||
      ((H[a] || D[a]).x || '')
        .replace(/\([^)]*\)/g, '')
        .split(/(?<=\.)\s+/)
        .map((s) => {
          let i = s.search(/whenever|when you|\bnext\b|\bfirst\b|if you've|just before|for each|any turn you/i);
          if (i < 0) i = s.search(/\b(every|each) \w+ you play/i);
          if (i < 0) return null;
          const back = /if you've|just before|played this turn|for each other/i.test(s),
            n = s.slice(i).search(/[:,]/);
          return /for each|any turn you/i.test(s) && n < 0 ? { on: s, get: s, back } : n < 0 ? { on: s.slice(i), get: s.slice(i), back } : { on: s.slice(i, i + n), get: s.slice(i + n), back };
        })
        .filter(Boolean));
  }
  // what a sentence gives, in two or three words
  function inShort(s) {
    const hit =
      s &&
      GIVES.map(([re, f]) => [s.get.match(re), f])
        .filter((e) => e[0])
        .sort((a, b) => a[0].index - b[0].index)[0];
    return hit ? hit[1](hit[0]) : '';
  }
  const word = (q) => (q == '=ally' ? 'ally' : q == '=item' ? 'an item' : q);
  // does b really do what others listen for, or only if something else happened first?
  function does(b, e) {
    const m = MADE.find((q) => q[0] == e),
      t = (D[b].x || '')
        .split(/(?<=\.)\s+/)
        .filter((s) => !IFFY.test(s))
        .join(' ');
    return (MAKES[b] || []).includes(e) && (!m || m[1].test(t));
  }
  const hasRoom = (p, id) => (D[id].k == 'weapon' ? p.weapons : p.armor).length < g.slots(p, D[id].k),
    canDraw = (p) => p.T.drew < RULE.maxDraw && p.deck.length + p.discard.length > 0,
    canSteal = (p) => {
      const q = g.players.filter((z) => z != p).sort((x, y) => y.points - x.points)[0];
      return !!q && q.points > 0 && (p.T.stole || 0) < RULE.maxSteal;
    },
    // what it would give can't come any more this turn: nothing left to draw, or to steal
    dry = (say, p) => !!p && ((/^Draw/.test(say) && !canDraw(p)) || (/^Steal/.test(say) && !canSteal(p)));
  // what card a gives when b is played, and nothing that will not happen. p: a lies on your table now, so what it has
  // already used up counts too. Without p the two are still in your hand or for sale. w: whose limits this turn count.
  // {say, sub}, or null: no promise
  function gives(a, b, p, w = p) {
    const o = p && a,
      c = p && b,
      A = p ? a.id : a,
      B = p ? b.id : b,
      l = answers(A),
      now = (H[A] || D[A]).x.match(/^(\w+)s give .* on odd rounds\. (\w+)s do/),
      out = [];
    if (now) {
      // one card likes Plants in odd rounds and Spirits in even ones
      const m = (H[A] || D[A]).x.match(GIVES[0][0]);
      return matchCard(B, now[g && !(g.round % 2) ? 2 : 1]) ? { say: m[0], sub: '' } : null;
    }
    for (const q of LIKES[A] || []) {
      if (!(p && /^\w/.test(q) ? g.tagsOf(c).includes(q) : matchCard(B, q))) continue;
      const s = l.find((s) => !s.back && s.on.includes(word(q))) || (l.length ? null : { on: '', get: '' });
      if (!s) continue;
      if (p) {
        // "your first Fire each turn" is spent once a Fire has been played, and "the next" once it came
        const m = s.on.match(/first two|first|second|any turn/i),
          n = m && g.played(p).filter((z) => (z != o || m[0] == 'second') && g.tagsOf(z).some((t) => s.on.includes(t))).length;
        if ((o.once && o.once['u' + q]) || (/\b(next|first|second)\b/i.test(s.on) && o.used)) continue;
        if (m && (m[0] == 'second' ? n < 1 : n >= (m[0].length > 8 ? 2 : 1))) continue;
      }
      out.push({ say: inShort(s), sub: '' });
    }
    for (const e of EARS[A] || []) {
      if (!does(B, e) || (e == 'ge' && !isGear(B))) continue;
      const s = l.find((s) => !s.back && s.on.includes(HEAR[e]));
      let sub = STILL[e] || '';
      if (e == 'ge' && (!w || hasRoom(w, B))) sub = '';
      if (w) {
        if ((e == 'dr' && !canDraw(w)) || (e == 'st' && !canSteal(w)) || (e == 'he' && g.out('stepmom'))) continue;
        if ((e == 'di' && !w.discard.length) || (e == 'ba' && w.hand.length + w.discard.length < 2)) continue;
      }
      out.push({ say: inShort(s), sub });
    }
    const can = out.filter((r) => !dry(r.say, w)),
      swap = !p && w && isGear(A) && !hasRoom(w, A);
    // gear with no room on you only answers once you have traded something in for it
    if (swap) for (const r of can) r.sub = STILL.ge;
    return can.find((r) => r.say && !r.sub) || can.find((r) => r.say) || can[0] || null;
  }
  // the cards on your table that will certainly answer this one
  function wakes(p, c) {
    return g.stir(p, c).filter((o) => {
      const v = gives(o, c, p);
      return v && !v.sub;
    });
  }
  // what card a gives because b was played before it
  function backs(a, b, p, w = p) {
    const q = (LIKES[a] || []).filter((q) => matchCard(b.id, q)).map(word),
      s = answers(a).find((s) => s.back && (q.some((w) => s.on.includes(w)) || /just before/i.test(s.on))),
      v = inShort(s);
    return !s || (p && /just before/i.test(s.on) && p.T.lastC != b) || dry(v, w) ? '' : v;
  }
  function ties(c) {
    const p = me(),
      L = [],
      nth = {},
      x = (id) => (H[id] || D[id]).x,
      on = mine() && !p.dead && !g.cantPlay(p),
      // a seat is a small icon on your table. The same card twice has two seats
      seat = (id, o) => {
        const j = (nth[id] = (nth[id] || 0) + 1);
        if (!L.some((e) => e.k == `${c.u} ${id} ${j}`)) L.push({ k: `${c.u} ${id} ${j}`, id, j, ...o });
      },
      own = (id) => (H[id] ? 'Your hero' : nm(id).length > 17 ? '' : nm(id));
    if (on) {
      // what answers the moment you play it
      for (const o of g.stir(p, c)) {
        const v = gives(o, c, p);
        if (!v) continue;
        const t = (LIKES[o.id] || []).find((w) => matchCard(c.id, w));
        seat(o.id, { say: v.say || 'Answers', sub: v.sub || own(o.id), c: TC[t] || '#e8a21c', w: v.sub ? 6 : 8.5 });
      }
      // what it finds already played
      if (EARLY.test(x(c.id) || ''))
        for (const o of p.play) {
          const l = rel(c, o),
            v = backs(c.id, o, p);
          if (!l || !v || L.length > 3) continue;
          const t = (LIKES[c.id] || []).find((w) => matchCard(o.id, w));
          seat(o.id, { say: v, sub: own(o.id), c: l.c || '#e8a21c', w: 8.5 });
        }
      // a set it completes
      if (!g.out('fog')) {
        p.play.push(c);
        const z = X.filter((q) => !p.T.x[q.id] && g.metX(p, q)).sort((a, b) => b.set - a.set)[0];
        p.play.pop();
        if (z)
          p.play
            .filter((o) => (z.tag == 'villain' ? D[o.id].k == 'villain' : z.tag && D[o.id].tags.includes(z.tag)))
            .slice(-2)
            .forEach((o, i) => seat(o.id, { say: i ? '' : (z.r.match(NUM) || [cap(z.n)])[0], sub: i ? '' : `${z.set} ${z.tag}${z.tag == 'villain' ? 's' : ''}`, c: TC[z.tag] || '#e8a21c', w: 7 }));
      }
    }
    // in your hand: what it gives, and which of the two goes first
    const hand = [];
    for (const o of p.hand) {
      const l = o != c && rel(c, o);
      if (!l) continue;
      const mineX = l.t == 'Sets this off' || l.t == 'Helps this',
        a = mineX ? c : o,
        b = mineX ? o : c,
        q = x(a.id) || '',
        aFirst = isGear(a.id) || D[a.id].k == 'place' || (LATE.test(q) && !EARLY.test(q)),
        first = EARLY.test(q) || aFirst ? (aFirst ? a : b) : null,
        turn = first ? (first == o ? 'Play it first' : 'Play it next') : 'Goes with it',
        v = first == b ? { say: backs(a.id, b, null, on ? p : null) } : gives(a.id, b.id, null, on ? p : null) || {};
      hand.push({ k: `${c.u} ${o.u}`, u: o.u, id: o.id, say: v.say || (first ? turn : 'Goes with it'), sub: v.say ? v.sub || turn : '', c: l.c || '#e8a21c', w: l.n > 3 ? 8.5 : 7, n: l.n });
    }
    L.push(...hand.sort((a, b) => b.n - a.n));
    // your hero likes it, though nothing happens yet
    const hw = !p.dead && (LIKES[p.hero.id] || []).find((w) => matchCard(c.id, w));
    if (hw && !nth[p.hero.id]) L.push({ k: c.u + ' hero', id: p.hero.id, j: 1, say: 'Likes it', sub: 'Your hero', c: TC[hw] || '#e8a21c', w: 4.5 });
    const far = Object.values(g.rows)
      .flat()
      .map((o) => ({ o, l: rel(c, o) }))
      .filter((e) => e.l)
      .sort((a, b) => b.l.n - a.l.n);
    for (const { o, l } of far.slice(0, Math.max(0, Math.min(2, 6 - L.length)))) L.push({ k: `${c.u} ${o.u}`, u: o.u, id: o.id, say: D[o.id].h ? 'If you beat it' : 'If you buy it', sub: '', c: l.c || '#e8a21c', w: 4.5 });
    return L.slice(0, 6);
  }
  // a card on the table that you could buy: what you own that it would join. Thinner, for it isn't yours yet
  function joins(c) {
    const p = me(),
      L = [],
      put = (o, t) => {
        const l = rel(c, o);
        if (l && !L.some((e) => e.id == o.id)) L.push({ ...t(l), id: o.id, c: l.c || '#e8a21c', w: l.n > 3 ? 5 : 4, n: l.n });
      };
    for (const o of [...p.weapons, ...p.armor, ...p.places]) put(o, (l) => ({ k: `${c.u} ${o.id}`, j: 1, say: (gives(o.id, c.id) || {}).say || l.t, sub: nm(o.id).length > 17 ? '' : nm(o.id) }));
    for (const o of p.hand) put(o, (l) => ({ k: `${c.u} ${o.u}`, u: o.u, say: ((a, b) => (gives(a.id, b.id) || {}).say || backs(a.id, b) || l.t)(...(l.t == 'Sets this off' || l.t == 'Helps this' ? [c, o] : [o, c])), sub: '' }));
    L.sort((a, b) => b.n - a.n).splice(4);
    const hw = !p.dead && (LIKES[p.hero.id] || []).find((w) => matchCard(c.id, w)),
      n = [...p.deck, ...p.discard].filter((o) => rel(c, o)).length;
    if (hw) L.push({ k: c.u + ' hero', id: p.hero.id, j: 1, say: (gives(p.hero.id, c.id) || {}).say || 'Likes it', sub: 'Your hero', c: TC[hw] || '#e8a21c', w: 5 });
    if (n) L.push({ k: c.u + ' deck', at: '#pdeck', id: c.id, say: `${n} more here`, sub: '', c: '#e8a21c', w: 5 });
    return L;
  }
  // where the thread of one tie ends, on the glass
  const small = {};
  // the words and numbers on the table. A thread always runs behind them, never over them: [left, top, right, bottom, corner]
  function words(lift) {
    const l = [],
      put = (q, c, v) => {
        const a = v ? [Math.max(q.left, v.left), Math.max(q.top, v.top), Math.min(q.right, v.right), Math.min(q.bottom, v.bottom), c] : [q.left, q.top, q.right, q.bottom, c];
        if (a[2] - a[0] > 3 && a[3] - a[1] > 3) l.push(a);
      };
    for (const e of document.querySelectorAll('#hand .card[data-u], #lanes .card[data-u]')) {
      const v = e == lift ? null : e.parentElement.getBoundingClientRect(),
        q = e.getBoundingClientRect(),
        a = e.querySelector('.art');
      if (v && (q.right < v.left || q.left > v.right)) continue;
      // the plate with the name on it, the two numbers on the picture, and its ribbon
      if (e == lift) put(e.querySelector('.nm').getBoundingClientRect(), 4);
      else put({ left: q.left, right: q.right, top: a.getBoundingClientRect().bottom, bottom: q.bottom }, 4, v);
      for (const b of e.querySelectorAll('.c, .q, .rib')) put(b.getBoundingClientRect(), 11, v);
    }
    for (const e of document.querySelectorAll('#pdeck, #pdis, #lanes .lb, #final .bbar, #sets .s, #dock, .hd > *, .bar2 > *')) {
      const q = e.getBoundingClientRect();
      if (q.width) put({ left: q.left - 2, top: q.top, right: q.right + 2, bottom: q.bottom }, 4);
    }
    // these lines are wider than their words: only the words count
    for (const e of document.querySelectorAll('#strip .hpn, #strip .ad, #strip .cm')) {
      const o = document.createRange();
      o.selectNodeContents(e);
      const q = o.getBoundingClientRect();
      if (q.width) put({ left: q.left - 4, top: q.top, right: q.right + 4, bottom: q.bottom }, 4);
    }
    return l;
  }
  function endOf(t, dr) {
    const e = t.at ? document.querySelector(t.at) : t.u ? document.querySelector(`#hand [data-u="${t.u}"], #lanes [data-u="${t.u}"]`) : seats(t.id)[(t.j - 1) % seats(t.id).length];
    if (!e) return null;
    const q = e.getBoundingClientRect(),
      box = e.closest('#hand') || e.closest('#lanes');
    if (!q.width) return null;
    let x = q.left + q.width / 2,
      y = q.top + q.height / 2,
      up = true,
      pic = null,
      snug = false,
      foot = 0,
      r = null;
    if (t.at) y = q.top - 4; // the tag sits over the deck, its number stays clear
    else if (e.closest('#hand')) {
      // sideways the thread is sewn on under the card and its tag lies on the little signs, clear of the name and of the buttons below
      snug = lying.matches && !dr;
      // upright the thread is sewn into the picture and the tag lies at the card's foot, clear of the name.
      // On a short phone the picture is a sliver, so there the thread takes its top edge
      up = snug || (!lying.matches && q.height < 100);
      if (!lying.matches && !dr) {
        snug = true;
        foot = Math.min(q.bottom + 16, at('#dock').top - 1);
      }
      y = snug && !foot ? q.bottom + 5 : up ? q.top + 7 : q.top + 26;
      if (foot) x = q.left + q.width * 0.26; // beside the number, not on it
    } else if (box) {
      // on the picture, clear of the name. A low picture upright holds no more than the tag, which then stands on its lower edge
      r = e.querySelector('.art').getBoundingClientRect();
      y = r.bottom - 11;
      if (!lying.matches && r.height < 56) {
        snug = true;
        foot = r.bottom;
      }
    }
    if (box) {
      // off the edge of the row: the thread runs to the edge, and a small picture of the card waits there
      const v = box.getBoundingClientRect(),
        l = Math.max(0, v.left),
        z = Math.min(innerWidth, v.right);
      if (x < l + 8 || x > z - 8) {
        x = x < l + 8 ? l + 20 : z - 20;
        r = null;
        y = q.top + q.height / 2;
        pic = small[t.id] || (small[t.id] = plate(t.id, 34));
      }
    }
    return { b: { x, y }, up, pic, r, snug, foot };
  }
  function light(c, T) {
    const on = new Set((T || []).map((t) => String(t.u)));
    document.querySelectorAll('#hand .card[data-u], #lanes .card[data-u], #final .bbar').forEach((e) => {
      const u = e.dataset.u;
      e.classList.toggle('tied', on.has(u));
      e.classList.toggle('dull', !!c && u != c.u && !on.has(u));
    });
  }
  function knit() {
    if (pulling) return;
    const dr = held && held.z == 'h' && held.drag,
      shop = !dr && !!pickd && pickd.z == 'm' && !D[pickd.c.id].h,
      c = dr ? held.c : (reading() || shop) && !$('peek').hidden ? pickd.c : null;
    if (!c || !g || stage || diceOn || modal || flow) {
      if (FX.threads.length || wove) {
        wove = null;
        light(null);
        FX.web(null);
      }
      return;
    }
    if (!wove || wove.c != c) wove = { c, T: shop ? joins(c) : ties(c) };
    light(shop ? null : c, wove.T); // for a table card the old dimming stays, only the tied hand cards lift
    const e = dr && !held.leaf ? held.b : $('peek'),
      q = e.getBoundingClientRect(),
      pad = dr ? 14 : 0,
      under = (b) => b.y > q.top - pad && b.y < q.bottom + pad && b.x > q.left - pad && b.x < q.right + pad,
      l = [];
    for (const t of wove.T) {
      const o = endOf(t, dr);
      if (dr && o && o.r && under(o.b)) {
        // your card lies on this end: sew it to a part of the picture that shows
        const { left: x0, right: x1, top: y0, bottom: y1 } = o.r,
          l = [[x0 + 24, y1 - 11], [x1 - 24, y1 - 11], [(x0 + x1) / 2, y0 + 30], [x0 + 24, y0 + 34], [x1 - 24, y0 + 34]].map(([x, y]) => ({ x, y })).filter((b) => !under(b));
        if (l[0]) o.b = l[0];
      }
      if (!o || under(o.b)) continue; // the open card lies on it
      const cx = q.left + q.width / 2,
        cy = q.top + q.height / 2,
        a = { x: Math.max(q.left + 22, Math.min(q.right - 22, o.b.x * 0.86 + cx * 0.14)), y: o.b.y < cy ? q.top - 3 : q.bottom + 2 };
      if (o.b.x < q.left || o.b.x > q.right) {
        // beside the card, not over or under it
        const over = o.b.y < q.top - 30 || o.b.y > q.bottom + 30;
        if (!over) {
          a.x = o.b.x < q.left ? q.left - 2 : q.right;
          a.y = Math.max(q.top + 22, Math.min(q.bottom - 22, o.b.y * 0.8 + cy * 0.2));
        }
      }
      const lay = lying.matches && !dr;
      l.push({ ...t, ...o, a, hi: lay && o.b.x < q.left ? q.left : 0, lo: lay && o.b.x > q.right ? q.right : 0 });
    }
    // four tags or more in the hand, or a phone upright under 900 high: one short line each, so all of them fit and the names stay clear
    const s = l.filter((t) => t.snug && !t.r);
    if (s.length > 3 || (!lying.matches && innerHeight < 900)) for (const t of s) t.sub = '';
    // two threads never share a hole
    for (const d of ['x', 'y']) {
      const z = d == 'x' ? 'y' : 'x',
        w = l.filter((t) => (d == 'x' ? t.a.x > q.left && t.a.x < q.right : t.a.x <= q.left || t.a.x >= q.right)).sort((a, b) => a.a[z] - b.a[z] || a.a[d] - b.a[d] || a.b[d] - b.b[d]);
      w.forEach((t, i) => {
        const v = w[i - 1];
        if (v && v.a[z] == t.a[z] && t.a[d] - v.a[d] < 20) t.a = { ...t.a, [d]: v.a[d] + 20 };
      });
    }
    FX.web(l, { keep: words(dr && !held.leaf ? held.b : null) });
  }
  // while the panel opens and the table makes room, the threads keep to their cards
  let till = 0,
    trail = 0;
  function follow(ms) {
    till = Math.max(till, performance.now() + ms);
    if (trail) return;
    const f = () => {
      if (hold(held)) till = Math.max(till, performance.now() + 90);
      knit();
      trail = g && performance.now() < till ? requestAnimationFrame(f) : 0;
    };
    f();
  }
  addEventListener('scroll', () => (reading() || (held && held.drag)) && knit(), { capture: true, passive: true });
  // the dock says what happens next: the button that plays the card, or why it can't be played
  function dockRead() {
    const p = me(),
      r = reading(),
      dr = held && held.drag,
      no = !r && !dr ? '' : p.dead ? 'Your hero has fallen' : !mine() || watch ? 'Wait for your turn' : g.cantPlay(p);
    $('turn').classList.toggle('rd', !!(r || dr));
    $('back').hidden = !r || !!dr;
    $('put').hidden = !r || !!dr || !!no;
    $('cannot').hidden = !(dr || (r && no));
    if (r) $('put').textContent = isGear(pickd.c.id) ? 'Equip it' : 'Play it';
    $('cannot').textContent = no || (dr ? (dr > 1 ? 'Let go to play it' : 'Drag it up to play it') : '');
  }
  function info(c, z) {
    const was = !$('peek').hidden,
      r = z == 'h' ? null : at(`#game [data-u="${c.u}"]`);
    pickd = { c, z };
    opening = true;
    draw();
    opening = false;
    peek();
    if (r && r.width && !still()) {
      // like a card of your hand: it opens out of the seat it hangs in
      const e = $('peek'),
        q = e.getBoundingClientRect();
      e.style.transformOrigin = '0 0';
      move(e, was ? [{ transform: 'translateY(-10px)', opacity: 0.3 }, { transform: 'none', opacity: 1 }] : [{ transform: `translate(${r.left - q.left}px,${r.top - q.top}px) scale(${r.width / q.width},${r.height / q.height})`, opacity: 0.5 }, { transform: 'none', opacity: 1 }], MV.peek[0]);
      follow(MV.peek[0] + 60);
      snd('lift', { vol: 0.3, soft: 1 });
    }
    document.querySelector(`[data-u="${c.u}"]`)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    follow(60);
    // on a slow phone the panel may still be settling: measure once more when it has
    setTimeout(knit, 400);
    setTimeout(knit, 900);
  }
  // ---- under your thumb. A card lifts the moment you touch it. Let go and it opens to be read. Drag it up to play it
  let held = null;
  const nm = (id) => (D[id] || H[id]).n,
    onTable = () => [g.final, g.boss, ...Object.values(g.rows).flat()].filter(Boolean);
  function will(p, c) {
    const d = D[c.id],
      l = [],
      no = g.cantPlay(p);
    if (no) return no;
    if (d.p) l.push(`+${d.p} power`);
    if (d.a) l.push(`+${d.a} attack`);
    if (d.d) l.push(`+${d.d} defense`);
    const w = wakes(p, c),
      x = w.length ? null : wouldCombo(p, c);
    if (w.length) l.push(`wakes ${nm(w[0].id)}${w.length > 1 ? ` and ${w.length - 1} more` : ''}`);
    else if (x) l.push(`makes ${x.t}`);
    return l.join(', ');
  }
  // why you cannot have it, in three words
  function lacks(p, c) {
    if (D[c.id].h) {
      if (g.canFight(p, c)) return '';
      const q = g.need(p, c);
      return c.rest ? 'Beaten. Back next round' : g.attacks(p) < 1 ? 'No swings left' : q.total < q.hp ? `${q.hp - q.total} more attack` : 'Not right now';
    }
    const n = g.price(p, c) - p.T.pow;
    return g.cantBuy(p) ? 'No buying now' : n > 0 ? `${n} more power` : '';
  }
  // while you hold a card up, the row of your hand lets it out. The other cards stay where they were
  function letOut(on) {
    const e = $('hand');
    if (e.classList.contains('loose') == on) return;
    if (on) {
      e.sl = e.scrollLeft;
      e.style.setProperty('--sl', -e.sl + 'px');
    }
    e.classList.toggle('loose', on);
    $('tray').classList.toggle('loose', on);
    if (!on) e.scrollLeft = e.sl;
  }
  function lets() {
    const h = held;
    if (!h) return;
    held = null;
    letOut(false);
    h.b.classList.remove('up');
    if (h.leaf && h.drag && !calm) go1(h.b, [{ transform: h.b.style.transform }, { transform: 'none' }], 140);
    h.b.style.transform = '';
    if (h.drag && g) {
      dockRead();
      if (h.leaf) follow(180);
      else knit();
    }
  }
  // the card under your thumb steps aside, and gets a little smaller, when it would lie on a card it is tied to.
  // One step of that movement; true while there is more to come
  function hold(h) {
    if (!h || h.leaf || !h.drag) return false;
    const x = h.px,
      y = h.py,
      w = h.r.width,
      t = h.r.height,
      cx = h.r.left + w / 2 + x,
      cy = h.r.top + t / 2 + y - 14,
      T = (wove && wove.c == h.c ? wove.T : []).map((i) => i.u && document.querySelector(`#lanes [data-u="${i.u}"]`)).filter(Boolean).map((e) => e.getBoundingClientRect());
    let best = 1e9,
      to = [0, 0, 1.08];
    if (T.some((q) => Math.abs(q.left + q.width / 2 - cx) < (q.width + w * 1.1) / 2 && Math.abs(q.top + q.height / 2 - cy) < (q.height + t * 1.1) / 2))
      for (const k of [1.08, 0.86])
        for (const a of [0, -0.3, 0.3, -0.55, 0.55])
          for (const b of [0, -0.3, 0.3, -0.55, -0.8, -1.05]) {
            const l = cx + a * w - (w * k) / 2,
              u = cy + b * t - (t * k) / 2;
            let n = Math.abs(a) + Math.abs(b) * (b < 0 ? 0.6 : 1) + (k < 1 ? 0.35 : 0) + (h.to && h.to[0] == a && h.to[1] == b && h.to[2] == k ? -0.5 : 0);
            if (l < 2 || l + w * k > innerWidth - 2 || u < 2) n += 3;
            for (const q of T) n += (12 * Math.max(0, Math.min(l + w * k, q.right) - Math.max(l, q.left)) * Math.max(0, Math.min(u + t * k, q.bottom) - Math.max(u, q.top))) / (q.width * q.height);
            if (n < best) {
              best = n;
              to = [a, b, k];
            }
          }
    h.to = to;
    const f = calm ? 1 : 0.24,
      d = [to[0] * w - h.ox, to[1] * t - h.oy, to[2] - h.k];
    h.ox += d[0] * f;
    h.oy += d[1] * f;
    h.k += d[2] * f;
    h.b.style.transform = `translate(${x + h.ox}px,${y - 14 + h.oy}px) scale(${h.k}) rotate(${Math.max(-9, Math.min(9, x * 0.08))}deg)`;
    return Math.abs(d[0]) + Math.abs(d[1]) > 1;
  }
  // every button gives under the thumb, for long enough to be seen
  function down(b) {
    if (!b || b.disabled || b.matches('.card, .bbar')) return;
    const t = performance.now(),
      up = () => {
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', up);
        setTimeout(() => b.classList.remove('dn'), Math.max(0, 90 - performance.now() + t));
      };
    b.classList.add('dn');
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  }
  function press(e) {
    lets();
    const leaf = reading() && !e.target.closest('button, summary, #cx') && e.target.closest('#peek'),
      b = leaf || e.target.closest('#hand .card[data-z="h"], #lanes .card, #final .bbar');
    if (!b || e.button || !mine() || watch || stage || diceOn || modal || me().dead) return;
    const z = leaf ? 'h' : b.dataset.z,
      p = me(),
      c = leaf ? pickd.c : (z == 'h' ? p.hand : onTable()).find((c) => c.u == b.dataset.u);
    if (!c) return;
    const r = b.getBoundingClientRect();
    held = { b, c, z, leaf, r, x: e.clientX, y: e.clientY, far: 0, ox: 0, oy: 0, k: 1.08, t: performance.now() };
    if (leaf) return;
    b.style.setProperty('--r', ((r.left + r.width / 2 - e.clientX) / r.width) * 8 + 'deg');
    b.classList.add('up');
    snd('lift', { vol: 0.5, pan: side(e.clientX) });
  }
  addEventListener(
    'pointermove',
    (e) => {
      const h = held;
      if (!h || h.z != 'h') return;
      const x = e.clientX - h.x,
        y = e.clientY - h.y;
      h.far = Math.max(h.far, Math.hypot(x, y));
      if (h.far <= 12) return;
      if (!h.b.isConnected) {
        // the table was redrawn under your thumb: take hold of the same card again
        h.b = document.querySelector(h.leaf ? '#peek' : `#hand [data-u="${h.c.u}"]`);
        if (!h.b) return (held = null);
        h.b.classList.add('up');
      }
      if (!h.leaf) letOut(true); // the row would cut the card off where it ends
      const was = h.drag;
      // up plays it. Sideways the table lies beside your hand, so out onto the table plays it as well
      h.drag = (y < (h.leaf ? -56 : -30) && (!h.leaf || -y > Math.abs(x))) || (!h.leaf && lying.matches && e.clientX < $('hand').getBoundingClientRect().left - 20) ? 2 : 1;
      h.px = x;
      h.py = y;
      if (h.leaf) h.b.style.transform = `translate(${x * 0.8}px,${Math.min(y, 0) * 0.8}px)`;
      else hold(h);
      if (was != h.drag) dockRead();
      follow(180); // the card trails your finger a little, and its threads with it
    },
    { passive: true },
  );
  addEventListener('pointerup', (e) => {
    const h = held;
    if (!h) return;
    const x = e.clientX - h.x,
      l = me().hand;
    if (h.z == 'h' && h.far > 12) {
      eat = true;
      if (h.drag > 1) {
        const no = g.cantPlay(me());
        if (no) nope(no, h.c);
        else if (act(['p', h.c.u])) ls.set('howp', 1);
      } else if (h.leaf && Math.abs(x) > 36) {
        // the next card of your hand, in the order you hold them
        const c = l[l.indexOf(h.c) + (x < 0 ? 1 : -1)];
        lets();
        if (c) read(c);
        return;
      } else snd('drop', { vol: 0.3 });
    } else if (h.z == 'h' && !h.leaf) {
      // a tap opens the card, also when the table was redrawn under your thumb. It never plays it
      eat = true;
      lets();
      if (l.includes(h.c)) read(h.c);
      return;
    }
    lets();
  });
  addEventListener('pointercancel', lets);
  document.addEventListener('contextmenu', (e) => e.target.closest?.('.card, .bbar') && e.preventDefault());
  // the bead file of one hero or card, for its falls and its fights. Joan's was there first and lies by itself
  const beading = {};
  function beadsIn(id) {
    const a = ART[id],
      from = id == 'joan' ? `beads/joan-fall.json?${ver}` : a && a[1] ? `look/beads/${a[1]}.json?v=${a[0]}` : '';
    if (BEADS[id] || !from) return Promise.resolve();
    return (beading[id] =
      beading[id] ||
      fetch(from)
        .then((r) => r.json())
        .then((c) => {
          BEADS[id] = { ...c, name: id + ' beads' };
          if (H[id]) FX.warm(BEADS[id]);
        })
        .catch(() => delete beading[id]));
  }
  function nope(t, c) {
    const q = `[data-u="${c.u}"]`;
    snd('no', { vol: 0.6 });
    shake(q, 4);
    toast([{ s: t, k: 'hit' }]); // in the one place for words, never over the card itself
  }
  function unpick() {
    if (!pickd) return;
    const r = reading(),
      c = pickd.c,
      shut1 = !$('peek').hidden && !pulling && !still() && !hush && g ? lift($('peek')) : null;
    pickd = null;
    room(() => {
      $('peek').hidden = true;
      $('peek').classList.remove('leaf');
      document.body.classList.remove('pk', 'rd');
    });
    if (r && g) dockRead();
    knit();
    if (!shut1) return;
    // it goes back to the seat it came from
    const [e, q] = shut1,
      w = at(r ? `#hand [data-u="${c.u}"]` : `#game [data-u="${c.u}"]`),
      to = w && w.width && w.right > 0 && w.left < innerWidth ? `translate(${w.left - q.left}px,${w.top - q.top}px) scale(${w.width / q.width},${w.height / q.height})` : 'translateY(40px)';
    move(e, [{ transform: 'none', opacity: 1 }, { opacity: 0.85, offset: 0.6 }, { transform: to, opacity: 0 }], MV.peek[1], { easing: 'cubic-bezier(.4,0,.5,1)' }).then(() => e.remove());
    snd('lift', { vol: 0.25, soft: 1 });
  }
  // the always-visible line about your hero, with a warning of what is about to land
  function mineRow() {
    const p = me(),
      h = H[p.hero.id],
      hs = g.hero(p),
      inc = g.incoming(p),
      fat = !p.dead && inc.n >= p.life,
      el = $('strip'),
      at = p.dead ? 0 : g.attackBase(p),
      df = p.dead ? 0 : g.defense(p),
      low = !p.dead && p.life <= 5;
    el.className = p.dead ? '' : fat ? 'fatal' : inc.n || low ? 'warn' : '';
    el.innerHTML = `<span class="hi b${h.t}">${pic(p.hero.id)}</span><span class="nmx"><span class="hpn">${p.dead ? 0 : p.life}<small>/${hs.l} life</small></span><span class="ad">${at} atk, ${df} def</span><span class="cm">${p.dead ? 'Fallen' : fat ? `${inc.n} will kill you` : inc.n ? `${inc.n} coming` : low ? 'Low life' : p.shield ? `${p.shield} shield${p.shield > 1 ? 's' : ''}` : h.n.replace(/^The /, '')}</span></span>`;
    const c = (o, i) => (o ? `<span class="b${D[o.id].t}" data-i="${o.id}" title="${D[o.id].n}">${pic(o.id)}</span>` : `<span class="e">${ic(i)}</span>`),
      n = Math.max(2, p.weapons.length, p.armor.length, p.places.length);
    let k = '';
    for (let i = 0; i < Math.min(n, 3); i++) k += c(p.weapons[i], 'broadsword') + c(p.armor[i], 'shield') + c(p.places[i], 'castle');
    $('kit').innerHTML = k;
    $('kit').setAttribute('aria-label', `Weapons ${p.weapons.length} of 2, armor ${p.armor.length} of 2, places ${p.places.length} of 2`);
    const t = p.discard[p.discard.length - 1],
      hot = mine() && p.hand.some((c) => /from your discard/.test(D[c.id].x || ''));
    $('pdeck').innerHTML = `<span>${ic('card-draw')}<b>${p.deck.length + (watch ? p.hand.length : 0)}</b></span>Deck`;
    $('pdis').className = 'pile' + (hot ? ' hot' : '');
    $('pdis').innerHTML = `<span ${t ? `class="b${D[t.id].t}"` : ''}>${t ? pic(t.id) : ic('card-discard')}<b>${p.discard.length}</b></span>Discard`;
    $('hp1').innerHTML = tx(h.x) + (inc.l.length && !p.dead ? `<br><b>Coming next round:</b> ${inc.l.map((e) => `${e[0]} ${e[1]}`).join(', ')}` : '');
  }
  function pileSheet(k) {
    const p = me(),
      row = (l) => {
        const m = {};
        l.forEach((c) => (m[c.id] = (m[c.id] || 0) + 1));
        return Object.entries(m)
          .sort((a, b) => (D[b[0]].c || 0) - (D[a[0]].c || 0))
          .map(([i, n]) => {
            const d = D[i],
              v = d.a ? `${d.a} attack. ` : d.d && !d.h ? `${d.d} defense. ` : d.p ? `+${d.p} power. ` : '';
            return `<div class="pl"><span class="a b${d.t}">${pic(i)}</span><span><b>${d.n}${n > 1 ? ' ×' + n : ''}</b>${v}${tx(d.x || '')} ${d.tags.map((t) => chip(t)).join(' ')}</span></div>`;
          })
          .join('');
      },
      dis = k == 'dis',
      l = dis ? p.discard : watch ? p.deck.concat(p.hand) : p.deck; // your next hand is not dealt yet
    open(
      `<h2>${dis ? 'Your discard pile' : 'Your deck'}: ${l.length}</h2><p>${dis ? 'Cards you buy land here. When your deck runs out, this pile gets shuffled and becomes your new deck.' : 'These are still to come. You draw 5 each turn. The order is a secret.'}</p>${row(l) || '<p><b>Empty right now.</b></p>'}<div class="acts"><button class="btn" data-pile="${dis ? 'deck' : 'dis'}">See ${dis ? 'deck' : 'discard'} (${dis ? p.deck.length : p.discard.length})</button><button class="btn go" data-do="close">Back</button></div>`,
    );
  }
  // ---- close-ups. Anything with a power gets shown big once, so nobody is surprised by it later
  let met = new Set(),
    metK = new Set(),
    fought = new Set(), // kinds you have struck in this game. A saved game plays its moves again, so this comes back with it
    showing = null;
  const foesUp = () =>
      [
        g.final,
        g.boss && !g.boss.rest ? g.boss : null,
        ...Object.values(g.rows)
          .flat()
          .filter((c) => D[c.id].h),
      ].filter(Boolean),
    nasty = (c) => D[c.id].fin || D[c.id].k == 'boss' || D[c.id].mn;
  const optOn = (k) => ls.get(k) !== false,
    // a fight fills the screen only for the final boss and for what gets worse every round, once per kind per game
    wide = (c) => optOn('zoom') && (!!D[c.id].fin || !!g.grows(c)) && !fought.has(kindOf(c));
  function metAll() {
    for (const c of foesUp()) met.add(c.u);
  }
  async function meet() {
    if (!g) return;
    const G = g,
      l = foesUp().filter((c) => !met.has(c.u));
    metAll();
    if (!optOn('zoom') || (coach && g.round == 1)) return;
    const c = l.find((c) => D[c.id].fin) || l.find((c) => g.grows(c) && !metK.has(kindOf(c)));
    if (c && g === G) await reveal(c);
  }
  async function reveal(c) {
    const G = g;
    await inHand(c.id);
    if (g !== G) return;
    return new Promise((done) => {
      const d = D[c.id],
        k = kindOf(c),
        first = !metK.has(k);
      metK.add(k);
      const p = me(),
        h = g.hits(c, p),
        df = g.defense(p),
        from = at(`[data-u="${c.u}"]`),
        e = document.createElement('button');
      e.id = 'threat';
      e.setAttribute('aria-label', 'Close');
      e.innerHTML = `<span class="tc"><span class="ta b${d.t}"><span class="kd">${d.fin ? 'Final boss' : 'Gets worse every round'}</span></span><h2>${d.n}</h2><span class="sr"><span class="r"><b>${g.hp(c)}</b>health</span><span class="r"><b>${h}</b>hits for</span><span><b>${worth(c)}</b>points</span></span><p>${d.mn ? `<b>${d.mn}.</b> ${d.mt}` : ''}</p><p style="font-size:15px;opacity:.85">${p.dead ? '' : h > df ? `After your armor, each hit costs you ${h - df} life.` : 'Your armor stops its hits, for now.'}</p><span class="ok">Got it</span></span>`;
      document.body.append(e);
      // its cloth fills the whole head of the card, hem to hem
      const ta = e.querySelector('.ta'),
        W = ta.offsetWidth,
        H = ta.offsetHeight,
        v = document.createElement('canvas');
      if (pics[c.id]) ta.insertAdjacentHTML('afterbegin', pic(c.id));
      else {
        const C = FX.cloth({ ...own1(c.id), cols: Math.round(W / 6.6), rows: Math.round(H / 7.9), cap: 1300 }, [W, H], c.id);
        v.width = C.base.width;
        v.height = C.base.height;
        v.getContext('2d').drawImage(C.base, 0, 0);
        ta.prepend(v);
      }
      const t = e.firstChild;
      let over = false;
      const end = () => {
        if (over) return;
        over = true;
        showing = null;
        done();
        if (calm || !t.animate) return e.remove();
        // it is drawn up again on its cords. The table is yours at once
        e.classList.add('gone');
        t.getAnimations().forEach((a) => a.cancel());
        move(t, [{ transform: 'none', easing: 'cubic-bezier(.3,0,.6,1)' }, { transform: 'translateY(10px)', offset: 0.22, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(-105vh) rotate(-2deg)' }], MV.threat * 1.3);
        move(e, [{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], MV.threat * 1.3, { easing: 'linear' }).then(() => e.remove());
        snd('wind', { vol: 0.2, soft: 1 });
      };
      showing = end;
      if (!calm && t.animate) {
        // let down on its two cords: it drops, the cords pull tight, it swings and hangs still
        const k = d.fin ? 1.25 : 1;
        t.animate(
          [
            { transform: 'translateY(-105vh) rotate(-3deg)', easing: 'cubic-bezier(.45,0,.9,.55)' },
            { transform: `translateY(${26 * k}px) rotate(${2 * k}deg)`, offset: 0.42, easing: 'cubic-bezier(.2,.7,.4,1)' },
            { transform: `translateY(${-11 * k}px) rotate(${-1.5 * k}deg)`, offset: 0.62, easing: 'ease-in-out' },
            { transform: `translateY(3px) rotate(${0.7 * k}deg)`, offset: 0.82, easing: 'ease-in-out' },
            { transform: 'none' },
          ],
          { duration: 1150 },
        );
        setTimeout(() => !over && snd('beam', { vol: d.fin ? 1 : 0.7 }), 460);
        setTimeout(() => !over && snd('taut', { vol: 0.6 }), 640);
        if (first) navigator.vibrate?.(35);
      }
      e.onclick = (v) => {
        v.stopPropagation();
        end();
      };
      if (!d.fin) setTimeout(end, 12000); // time to read all of it. A tap goes on at once
    });
  }
  // ---- dice. The number is already decided by the game's seed. This is the fun part
  const mulV = (q, v) => {
      const [w, x, y, z] = q,
        [a, b, c] = v,
        tx = 2 * (y * c - z * b),
        ty = 2 * (z * a - x * c),
        tz = 2 * (x * b - y * a);
      return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
    },
    mulQ = (a, b) => [
      a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
      a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
      a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
      a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
    ],
    nrm = (v) => {
      const l = Math.hypot(...v) || 1;
      return v.map((x) => x / l);
    },
    cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    axQ = (v, t) => {
      const s = Math.sin(t / 2),
        n = nrm(v);
      return [Math.cos(t / 2), n[0] * s, n[1] * s, n[2] * s];
    };
  function slerp(a, b, t) {
    let d = a.reduce((s, x, i) => s + x * b[i], 0);
    if (d < 0) {
      b = b.map((x) => -x);
      d = -d;
    }
    if (d > 0.9995) return nrm(a.map((x, i) => x + (b[i] - x) * t));
    const o = Math.acos(d),
      s = Math.sin(o);
    return a.map((x, i) => (x * Math.sin((1 - t) * o) + b[i] * Math.sin(t * o)) / s);
  }
  const SOLID = (() => {
    const mkS = (V, F, num) => {
      const f = F.map((ix, i) => {
        const c = [0, 1, 2].map((k) => ix.reduce((s, j) => s + V[j][k], 0) / ix.length);
        let n = nrm(c),
          u = nrm(V[ix[0]].map((x, k) => x - c[k]));
        if (ix.length == 4) u = nrm(V[ix[0]].map((x, k) => (x + V[ix[1]][k]) / 2 - c[k]));
        return { ix, c, n, u, v: cross(n, u), num: num[i] };
      });
      return { V, F: f };
    };
    const q = 0.62,
      C = [
        [-q, -q, q],
        [q, -q, q],
        [q, q, q],
        [-q, q, q],
        [-q, -q, -q],
        [q, -q, -q],
        [q, q, -q],
        [-q, q, -q],
      ],
      cube = mkS(
        C,
        [
          [0, 1, 2, 3],
          [5, 4, 7, 6],
          [4, 0, 3, 7],
          [1, 5, 6, 2],
          [4, 5, 1, 0],
          [3, 2, 6, 7],
        ],
        [1, 6, 3, 4, 2, 5],
      );
    const p = (1 + Math.sqrt(5)) / 2,
      I = [];
    for (const a of [-1, 1]) for (const b of [-p, p]) I.push([0, a, b], [a, b, 0], [b, 0, a]);
    const W = I.map((v) => v.map((x) => x * 0.56)),
      T = [];
    for (let i = 0; i < 12; i++)
      for (let j = i + 1; j < 12; j++)
        for (let k = j + 1; k < 12; k++) {
          const d = (a, b) => Math.hypot(...I[a].map((x, z) => x - I[b][z]));
          if (Math.abs(d(i, j) - 2) < 0.01 && Math.abs(d(j, k) - 2) < 0.01 && Math.abs(d(i, k) - 2) < 0.01) T.push([i, j, k]);
        }
    return { 6: cube, 20: mkS(W, T, [1, 20, 7, 14, 3, 18, 9, 12, 5, 16, 2, 19, 8, 13, 4, 17, 10, 11, 6, 15]) };
  })();
  const PIP = {
    1: [[0, 0]],
    2: [
      [-1, -1],
      [1, 1],
    ],
    3: [
      [-1, -1],
      [0, 0],
      [1, 1],
    ],
    4: [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    5: [
      [-1, -1],
      [1, -1],
      [0, 0],
      [-1, 1],
      [1, 1],
    ],
    6: [
      [-1, -1],
      [1, -1],
      [-1, 0],
      [1, 0],
      [-1, 1],
      [1, 1],
    ],
  };
  let diceOn = false;
  function throwDice(list, title) {
    return new Promise((done) => {
      diceOn = true;
      const e = document.createElement('div');
      e.id = 'dice';
      e.innerHTML = `<canvas></canvas><div class="dt"><h2>${title}</h2><p id="dp">Swipe the ${list.length > 1 ? 'dice' : 'die'} around to charge up, then fling it at the wall</p></div><button id="dq">Quick roll</button>`;
      document.body.append(e);
      move(e, [{ transform: 'translateY(-101%)' }, { transform: 'none' }], MV.dice[0]);
      snd('wind', { vol: 0.2, soft: 1 });
      const cv = e.querySelector('canvas'),
        x = cv.getContext('2d'),
        R = Math.min(devicePixelRatio || 1, 2),
        W = innerWidth,
        Ht = innerHeight;
      cv.width = W * R;
      cv.height = Ht * R;
      x.scale(R, R);
      const size = Math.min(W * 0.19, 86) * (list.length > 1 ? 0.86 : 1),
        cx = W / 2,
        hy = Ht * 0.3,
        home = Ht * 0.72,
        far = 950,
        foc = 620,
        rnd = (a, b) => a + Math.random() * (b - a);
      let phase = 'wait',
        t0 = 0,
        charge = 0,
        last = null,
        held = false,
        parts = [],
        flash = 0,
        shk = 0,
        big = null,
        raf = 0,
        over = false,
        prev = performance.now(),
        trail = [],
        downAt = 0;
      const COL = ['#ffd23f', '#ff6b4a', '#3ec7a0', '#5b8cff', '#ff5fa8', '#fbf0d9'];
      const dice = list.map((r, i) => ({
        r,
        S: SOLID[r.d],
        o: (i - (list.length - 1) / 2) * size * 2.5,
        q: nrm([rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)]),
        w: [rnd(-1, 1), rnd(0.8, 1.6), 0],
        x: 0,
        y: 0,
        z: 0,
        c: ['#fbf0d9', '#ffd23f'][i % 2],
      }));
      // which way up shows the right number
      for (const d of dice) {
        const f = d.S.F.find((f) => f.num == d.r.n),
          z = [0, 0, 1],
          y = [0, -1, 0];
        const a = f.n,
          ax = cross(a, z),
          an = Math.acos(Math.max(-1, Math.min(1, dot(a, z))));
        let q = an < 0.001 ? [1, 0, 0, 0] : an > 3.14 ? axQ([0, 1, 0], Math.PI) : axQ(ax, an);
        const u = mulV(q, f.u),
          an2 = Math.atan2(cross(u, y)[2], dot(u, y));
        q = mulQ(axQ(z, an2), q);
        d.tq = mulQ(axQ([1, 0.5, 0], -0.24), q);
      }
      const pr = (X, Y, Z) => {
        const s = foc / (foc + Z);
        return [cx + X * s, hy + (Y + home - hy) * s, s];
      };
      const burst = (X, Y, n, sp) => {
        for (let i = 0; i < n; i++) {
          const a = rnd(0, 6.28),
            v = rnd(0.2, 1) * sp;
          parts.push({
            x: X,
            y: Y,
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v - sp * 0.25,
            l: 1,
            d: rnd(0.7, 1.6),
            s: rnd(3, 9),
            c: COL[i % 6],
            r: rnd(0, 6),
          });
        }
      };
      function die(d) {
        const [px, py, s] = pr(d.o + d.x, d.y, d.z),
          k = size * s,
          V = d.S.V.map((v) => mulV(d.q, v)),
          P = V.map((v) => {
            const m = 1 + v[2] * 0.16;
            return [px + v[0] * k * m, py + v[1] * k * m];
          });
        if (d.z < 900) {
          const g0 = pr(d.o + d.x, size * 1.05, d.z);
          x.fillStyle = '#0006';
          x.beginPath();
          const h = Math.max(0.35, 1 + d.y / 500);
          x.ellipse(g0[0], g0[1], k * 0.8 * h, k * 0.2 * h, 0, 0, 7);
          x.fill();
        }
        for (const f of d.S.F.map((f) => ({ f, n: mulV(d.q, f.n) }))
          .filter((o) => o.n[2] > 0.02)
          .sort((a, b) => a.n[2] - b.n[2])) {
          const l = Math.max(0, dot(f.n, nrm([-0.35, -0.65, 0.75])));
          x.beginPath();
          f.f.ix.forEach((i, j) => (j ? x.lineTo(...P[i]) : x.moveTo(...P[i])));
          x.closePath();
          x.fillStyle = d.c;
          x.fill();
          x.fillStyle = `rgba(60,8,18,${0.52 - 0.52 * l})`;
          x.fill();
          x.strokeStyle = '#23130f';
          x.lineWidth = Math.max(1, k * 0.035);
          x.lineJoin = 'round';
          x.stroke();
          const c = mulV(d.q, f.f.c),
            u = mulV(d.q, f.f.u),
            v = mulV(d.q, f.f.v),
            m = 1 + c[2] * 0.16;
          x.save();
          x.transform(v[0] * k * m, v[1] * k * m, -u[0] * k * m, -u[1] * k * m, px + c[0] * k * m, py + c[1] * k * m);
          x.fillStyle = '#23130f';
          if (d.r.d == 6)
            for (const [a, b] of PIP[f.f.num]) {
              x.beginPath();
              x.arc(a * 0.31, b * 0.31, 0.105, 0, 7);
              x.fill();
            }
          else {
            x.font = '400 .36px "Alfa Slab One",Georgia,serif';
            x.scale(0.02, 0.02);
            x.font = '400 19px "Alfa Slab One",Georgia,serif';
            x.textAlign = 'center';
            x.textBaseline = 'middle';
            x.fillText(f.f.num, 0, 1);
          }
          x.restore();
        }
      }
      function room() {
        const a = pr(-W * 1.1, -Ht * 0.9, far),
          b = pr(W * 1.1, size * 1.05, far),
          l = pr(-W * 1.1, size * 1.05, -250),
          r2 = pr(W * 1.1, size * 1.05, -250);
        x.fillStyle = '#4a0f1c';
        x.fillRect(0, 0, W, Ht);
        x.fillStyle = '#6b1a2a';
        x.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
        x.fillStyle = '#8a2636';
        x.beginPath();
        x.moveTo(a[0], b[1]);
        x.lineTo(b[0], b[1]);
        x.lineTo(r2[0], Ht + 9);
        x.lineTo(l[0], Ht + 9);
        x.fill();
        x.strokeStyle = '#ffffff1c';
        x.lineWidth = 2;
        for (let i = -4; i <= 4; i++) {
          const p = pr(i * W * 0.27, size * 1.05, far),
            q = pr(i * W * 0.27, size * 1.05, -250);
          x.beginPath();
          x.moveTo(p[0], p[1]);
          x.lineTo(q[0], q[1]);
          x.stroke();
        }
        if (flash > 0) {
          const [fx, fy] = pr(0, -Ht * 0.12, far),
            gr = x.createRadialGradient(fx, fy, 0, fx, fy, W * 0.7);
          gr.addColorStop(0, `rgba(255,230,140,${flash})`);
          gr.addColorStop(1, 'rgba(255,120,60,0)');
          x.fillStyle = gr;
          x.fillRect(0, 0, W, Ht);
        }
      }
      function ring() {
        const [px, py] = pr(0, 0, 0),
          r = size * (list.length > 1 ? 2.7 : 1.65);
        x.lineWidth = 9;
        x.strokeStyle = '#ffffff26';
        x.beginPath();
        x.arc(px, py, r, 0, 7);
        x.stroke();
        if (charge > 0) {
          x.strokeStyle = charge >= 1 ? '#fff' : COL[0];
          x.lineCap = 'round';
          x.beginPath();
          x.arc(px, py, r, -1.57, -1.57 + 6.283 * Math.min(1, charge));
          x.stroke();
        }
      }
      function toss(vx = 0) {
        if (phase != 'wait') return;
        phase = 'out';
        t0 = performance.now();
        charge = Math.max(0.4, Math.min(1, charge));
        dice.forEach((d, i) => {
          d.sp = [rnd(-1, 1) * 4 - 10 * charge, vx * 0.02 + rnd(-3, 3), rnd(-3, 3)];
          d.hx = Math.max(-W * 0.3, Math.min(W * 0.3, vx * 0.12 + rnd(-30, 30)));
        });
        e.querySelector('#dp').textContent = '';
        e.querySelector('#dq').textContent = 'Skip';
        navigator.vibrate?.(20);
      }
      function finish() {
        if (phase == 'show' || over) return;
        phase = 'show';
        dice.forEach((d) => {
          d.x = 0;
          d.y = 0;
          d.z = 0;
          d.q = d.tq;
        });
        const b = document.createElement('div');
        b.className = 'big';
        b.innerHTML = `${list.map((r) => r.n).join(' + ')}<small>${title2()}</small>`;
        e.append(b);
        e.querySelector('#dp').textContent = '';
        e.querySelector('#dq').hidden = true;
        const [px, py] = pr(0, 0, 0);
        if (!calm) burst(px, py, 60 + 70 * charge, 420);
        navigator.vibrate?.([30, 40, 60]);
        t0 = performance.now();
        setTimeout(end, 1700);
      }
      const title2 = () => list.map((r) => r.x).join('<br>');
      function end() {
        if (over) return;
        over = true;
        cancelAnimationFrame(raf);
        diceOn = false;
        e.classList.add('gone'); // the room is drawn up, and the table is already yours
        move(e, [{ transform: 'none' }, { transform: 'translateY(-101%)' }], MV.dice[1], { easing: 'cubic-bezier(.4,0,.9,.7)' }).then(() => e.remove());
        done();
      }
      function step(now) {
        const dt = Math.min(0.04, (now - prev) / 1000);
        prev = now;
        const spin = (d, w) => {
          const m = Math.hypot(...w);
          if (m > 0.001) d.q = nrm(mulQ(axQ(w, m * dt), d.q));
        };
        if (phase == 'wait') {
          if (held) charge = Math.min(1, charge + dt * 0.16);
          dice.forEach((d) => {
            spin(d, d.w);
            const f = held ? 0.995 : 0.985;
            d.w = d.w.map((v, i) => v * f + (i == 1 ? 0.02 : 0));
            d.y = -6 * Math.sin(now / 420) - (held ? 14 : 0);
            d.x = held ? rnd(-1, 1) * charge * 5 : 0;
          });
          if (held && charge > 0.3 && Math.random() < charge) {
            const [px, py] = pr(0, 0, 0),
              a = rnd(0, 6.28),
              r = size * 1.7;
            parts.push({
              x: px + Math.cos(a) * r,
              y: py + Math.sin(a) * r,
              vx: -Math.cos(a) * 160,
              vy: -Math.sin(a) * 160,
              l: 1,
              d: 2.4,
              s: 4,
              c: COL[(Math.random() * 5) | 0],
              r: 0,
              g: 0,
            });
          }
        }
        if (phase == 'out') {
          const T = 430 - 170 * charge,
            k = Math.min(1, (now - t0) / T);
          dice.forEach((d) => {
            spin(d, d.sp);
            d.z = far * k;
            d.x = d.hx * k;
            d.y = -Ht * 0.28 * Math.sin(k * 1.7);
          });
          if (k >= 1) {
            phase = 'back';
            t0 = now;
            flash = 0.9;
            shk = 14 * charge + 5;
            dice.forEach((d) => {
              const [px, py] = pr(d.o + d.x, d.y, far);
              burst(px, py, 50 + 90 * charge, 300 + 420 * charge);
              d.q0 = d.q;
              d.y0 = d.y;
              d.sp = [9, rnd(-5, 5), rnd(-5, 5)];
            });
            navigator.vibrate?.(60);
          }
        } else if (phase == 'back') {
          const T = 1250,
            k = Math.min(1, (now - t0) / T),
            z = 1 - Math.pow(k, 0.8);
          dice.forEach((d) => {
            d.z = far * z;
            d.x = d.hx * z * (1 - k * 0.2);
            const b =
              k < 0.42
                ? 1 - Math.pow(k / 0.42, 2)
                : k < 0.74
                  ? 0.34 * (1 - Math.pow((k - 0.58) / 0.16, 2))
                  : 0.1 * (1 - Math.pow((k - 0.87) / 0.13, 2));
            d.y = Math.min(0, k < 0.42 ? d.y0 * b : -Ht * 0.42 * b);
            spin(
              d,
              d.sp.map((v) => v * (1 - k)),
            );
            if (k > 0.45) {
              const m = (k - 0.45) / 0.55;
              d.q = nrm(slerp(d.q, d.tq, Math.min(1, m * m * 0.35 + (k >= 1 ? 1 : 0))));
            }
          });
          for (const b of [0.42, 0.74])
            if (k >= b && !step['b' + b]) {
              step['b' + b] = 1;
              shk = b < 0.5 ? 7 : 4;
              dice.forEach((d) => {
                const [px, py] = pr(d.o + d.x, size, d.z);
                burst(px, py, 14, 150);
              });
              navigator.vibrate?.(15);
            }
          if (k >= 1) finish();
        }
        flash = Math.max(0, flash - dt * 2);
        shk *= 0.88;
        x.save();
        if (shk > 0.5) x.translate(rnd(-shk, shk), rnd(-shk, shk));
        room();
        if (phase == 'wait') ring();
        if (phase == 'show') {
          const [px, py] = pr(0, 0, 0);
          x.save();
          x.translate(px, py);
          x.rotate(now / 2600);
          x.fillStyle = '#ffd23f2e';
          for (let i = 0; i < 12; i++) {
            x.beginPath();
            x.moveTo(0, 0);
            x.arc(0, 0, Ht, i * 0.5236, i * 0.5236 + 0.26);
            x.fill();
          }
          x.restore();
        }
        dice
          .slice()
          .sort((a, b) => b.z - a.z)
          .forEach(die);
        parts = parts.filter((p) => (p.l -= dt * p.d) > 0);
        for (const p of parts) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.g !== 0) p.vy += 620 * dt;
          p.r += dt * 6;
          x.save();
          x.globalAlpha = Math.min(1, p.l * 1.6);
          x.translate(p.x, p.y);
          x.rotate(p.r);
          x.fillStyle = p.c;
          x.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7);
          x.restore();
        }
        x.restore();
        if (!over) raf = requestAnimationFrame(step);
      }
      e.onpointerdown = (v) => {
        if (v.target.id == 'dq') return;
        if (phase == 'show') return end();
        if (phase != 'wait') return;
        held = true;
        downAt = performance.now();
        last = [v.clientX, v.clientY];
        trail = [[v.clientX, v.clientY, v.timeStamp]];
        e.setPointerCapture?.(v.pointerId);
      };
      e.onpointermove = (v) => {
        if (!held || phase != 'wait') return;
        const dx = v.clientX - last[0],
          dy = v.clientY - last[1];
        last = [v.clientX, v.clientY];
        charge = Math.min(1, charge + Math.hypot(dx, dy) / 1500);
        for (const d of dice) d.w = [Math.max(-24, Math.min(24, d.w[0] - dy * 0.22)), Math.max(-24, Math.min(24, d.w[1] + dx * 0.22)), d.w[2]];
        trail.push([v.clientX, v.clientY, v.timeStamp]);
        if (trail.length > 6) trail.shift();
      };
      e.onpointerup = e.onpointercancel = () => {
        if (!held) return;
        held = false;
        const a = trail[0],
          b = trail[trail.length - 1],
          s = Math.max(0.016, (b[2] - a[2]) / 1000);
        const vy = (b[1] - a[1]) / s,
          vx = (b[0] - a[0]) / s;
        if (vy < -250 || performance.now() - downAt < 220 || charge >= 1) toss(vx);
      };
      e.querySelector('#dq').onclick = (v) => {
        v.stopPropagation();
        charge = Math.max(charge, 0.4);
        finish();
      };
      if (calm) {
        step(performance.now());
        finish();
      } else raf = requestAnimationFrame(step);
    });
  }
  function lsAsk() {
    const k = g.attackBase(me()) + (H[me().hero.id].ls || 0);
    open(
      `<h2>Last Stand?</h2><p><b>This will kill ${H[me().hero.id].n} at the end of this turn.</b></p><p>You get +${k} attack and one extra attack right now. You keep your points, your deck and anything you capture, and lose no points. Worn gear drops into your discard pile, and your next hero gets no extra cards.</p><div class="acts"><button class="btn" data-do="close">Not yet</button><button class="btn go" data-do="ls">Do it</button></div>`,
    );
  }
  let cxOpen = ls.get('cx') === true;
  document.addEventListener(
    'toggle',
    (e) => {
      if (e.target.id == 'cx' && !reading()) {
        cxOpen = e.target.open;
        ls.set('cx', cxOpen);
      }
    },
    true,
  );
  function peekBack() {
    const { c } = pickd,
      d = D[c.id];
    $('peek').innerHTML =
      `<div class="back b${d.t}"><div class="bi">${pic(c.id)}</div><h2><span>${d.n}</span></h2>${story(c.id)}<div class="bb"><button data-do="flip" class="fl">Back to the card</button><button data-do="unpick" class="fl">Close</button></div></div>`;
  }
  // everything of yours that goes with a card, and why
  function works(c) {
    const p = me(),
      d = D[c.id];
    const own = [...p.deck, ...p.discard, ...p.hand, ...p.play, ...p.weapons, ...p.armor, ...p.places, ...p.stash].filter(
        (o) => o != c && o.id != c.id,
      ),
      m = {};
    for (const o of own) {
      const l = rel(c, o);
      if (l && !m[o.id]) m[o.id] = l;
    }
    const hw = !p.dead && d.k != 'boss' && (LIKES[p.hero.id] || []).find((w) => matchCard(c.id, w)),
      L = Object.values(m)
        .sort((a, b) => b.n - a.n)
        .filter((e, i, l) => e.n != 2 || l.findIndex((o) => o.t == e.t && o.n == 2) == i),
      nice = L.filter((e) => !e.q),
      odd = Object.entries(m)
        .filter((e) => e[1].q)
        .map((e) => D[e[0]].n);
    const w = [
      hw
        ? `<div class="why"><b>${H[p.hero.id].n}</b>, your hero, likes this${isA(hw) ? ` because it's ${isA(hw)}` : ''}: “${tx(H[p.hero.id].x)}”</div>`
        : '',
      ...nice.slice(0, 3).map((e) => `<div class="why">${e.why}</div>`),
      nice.length > 3
        ? `<div class="why">${nice.length - 3} more of your cards connect with this too. They're lit up if they're on screen.</div>`
        : '',
    ].join('');
    return { w, nice, hw };
  }
  // the page you read a card from your hand on: its picture, its whole text, what it does right now and what it goes with
  function leaf() {
    const { c } = pickd,
      d = D[c.id],
      p = me(),
      el = $('peek'),
      on = mine() && !watch && !p.dead,
      no = !on || !!g.cantPlay(p),
      now = no ? '' : will(p, c),
      { w, nice, hw } = works(c),
      open = !!(el.classList.contains('leaf') && el.dataset.u == c.u && $('cx') && $('cx').open);
    if (el.hidden) noHeads();
    el.hidden = false;
    el.dataset.u = c.u;
    el.classList.remove('up');
    el.classList.add('leaf');
    document.body.classList.add('pk', 'rd');
    let more = '';
    if (d.k == 'place') more += `<p><b>Places stay out. You have ${p.places.length} of 2.</b>${p.places.length > 1 ? ` A new one sends ${D[p.places[0].id].n} to your discard pile.` : ''}</p>`;
    if (/from your discard/.test(d.x || '')) more += `<p><b>In your discard pile now:</b> ${[...new Set(p.discard.map((o) => D[o.id].n))].join(', ') || 'nothing yet'}.</p>`;
    el.innerHTML = pickd.back
      ? `<div class="lp b${d.t}">${pic(c.id)}</div><div class="lt"><h2><span>${d.n}</span><button data-do="flip" class="fl">Back</button></h2>${story(c.id)}</div>`
      : `<div class="lp b${d.t}">${pic(c.id)}</div><div class="lt"><h2><span>${d.n}</span>${told(c.id) ? '<button data-do="flip" class="fl">Story</button>' : ''}</h2><div class="tags"><span class="b${d.t}">${TN[d.t]} ${KN[d.k].toLowerCase()}${d.c ? `, cost ${d.c}` : ''}</span>${d.tags.map((t) => `<span style="background:${TC[t]}">${t}</span>`).join('')}</div><p class="lx">${d.a ? `<b>${d.a} attack.</b> ` : ''}${d.d ? `<b>${d.d} defense.</b> ` : ''}${d.p ? `<b>+${d.p} power.</b> ` : ''}${tx(d.x || '')}</p>${more}${now ? `<p class="ln0"><b>Right now:</b> ${now}</p>` : ''}${taken(c.id)}${!ls.get('howp') && !(coach && g.round < 3) && !no ? `<p class="how">Press ${isGear(c.id) ? 'Equip' : 'Play'} it, or drag it up.</p>` : w ? `<details id="cx" ${open ? 'open' : ''}><summary>Goes with ${nice.length + (hw ? 1 : 0)} of yours</summary><div class="cxb">${w}</div></details>` : ''}</div>`;
    seatLeaf();
  }
  // upright it stands on your hero's row, sideways between the table and your hand
  function seatLeaf() {
    const el = $('peek'),
      h = at('#hrow');
    if (lying.matches) {
      el.style.bottom = '';
      document.body.classList.remove('fold');
      document.body.style.setProperty('--rx', innerWidth - h.left + 8 + 'px');
    } else {
      el.style.bottom = innerHeight - h.top + 5 + 'px';
      // too little room left for the rows: it covers them whole, from under the boss down
      const room = h.top - at('#lanes').top - 1,
        tight = document.body.classList;
      tight.remove('fold');
      el.style.setProperty('--fold', room + 'px');
      tight.toggle('fold', room - el.offsetHeight < 174);
      document.body.style.setProperty('--rd', el.offsetHeight + 8 + 'px');
    }
  }
  addEventListener('resize', () => {
    if (!g || !reading()) return;
    peek();
    knit();
  });
  function peek() {
    if (reading()) return leaf();
    if (pickd.back) return peekBack();
    const { c, z } = pickd,
      d = D[c.id],
      p = me(),
      on = mine() && !p.dead && !g.ask.length,
      foe = !!d.h;
    let b = '',
      why = '';
    if (z == 'm' && foe) {
      const q = g.need(p, c),
        h = on ? q.total : 0;
      const bl = on ? g.blocked(p, c) : '';
      why = on && c.rest // no sum for a boss that nobody can hit again this round
        ? `<p><b>${bl}</b></p>`
        : on
        ? `<p>${bl ? `<b>${bl}</b><br>` : ''}<b>${D[c.id].fin ? `You would hit for ${h}. ${q.hp} left:` : `You have ${h} of ${q.hp}:`}</b> ${p.T.str} attack, ${p.T.pow} power${q.wheel ? (D[c.id].fin ? `, ${q.wheel} from ${TN[g.weak]} cards you played` : `, ${q.wheel} from ${TN[g.weakTo(d.t)]} beating ${TN[d.t]}`) : ''}${q.marks ? `, ${q.marks} from your marks` : ''}${q.bonus + (q.wary || 0) + (q.pen || 0) - q.wheel - q.marks ? `, ${q.bonus + (q.wary || 0) + (q.pen || 0) - q.wheel - q.marks} from ${c.id == 'kidking' ? 'other bonuses' : 'your weapons and cards'}` : ''}${q.wary ? `, minus ${q.wary} because you've beaten bosses before and they know your tricks` : ''}${q.pen ? `, minus ${q.pen} from its power` : ''}</p>`
        : '';
      if (on && g.canFight(p, c)) {
        const w = p.weapons.slice().sort((x, y) => D[y.id].a - D[x.id].a)[0];
        if (!quiet) setTimeout(() => g && pickd && pickd.c == c && FX.ready({ hero: src(p.hero.id), weapon: w && own1(w.id), foe: own1(c.id), big: d.k == 'boss' || !!d.fin, full: wide(c) }), 260);
        b = `<button class="btn go" data-act="f" data-u="${c.u}">${
          D[c.id].fin
            ? 'Attack (uses all your attack and power)'
            : (() => {
                const nd = Math.max(0, q.hp - q.bonus),
                  at = c.id == 'nemeanb' ? 0 : Math.min(nd, p.T.str),
                  pw = nd - at;
                return `Attack (uses ${[at ? `${at} attack` : '', pw ? `${pw} power` : ''].filter(Boolean).join(' and ') || 'nothing'})`;
              })()
        }</button>`;
      } else if (on && g.canLS(p) && c.id != 'nemeanb' && !g.blocked(p, c) && h + g.attackBase(p) + (H[p.hero.id].ls || 0) >= q.hp) {
        why += '<p>A Last Stand would do it, but your hero dies after.</p>';
        b = '<button class="btn" data-do="lsask">Last Stand</button>';
      }
    }
    if (c == g.boss && foe) {
      const L = LOOT[c.id],
        w = D[L[c.form]],
        aw = w.a ? w.a + ' attack. ' : w.d ? w.d + ' defense. ' : w.p ? '+' + w.p + ' power. ' : '';
      why =
        `<div class="win"><span class="a b${w.t}">${pic(L[c.form])}</span><span><b>Win ${w.n}</b><br>${aw}${tx(w.x || '')}</span></div><p>Card ${c.form + 1} of ${L.length} in this stack. ${g.bossHits(g.round + 1) ? 'It strikes next round.' : 'It strikes every other round.'}</p>` +
        why;
    }
    if (z == 'm' && !foe && on) {
      const k = g.price(p, c);
      if (g.cantBuy(p)) why = `<p><b>${g.cantBuy(p)}</b></p>`;
      else if (k <= p.T.pow) b = `<button class="btn go" data-act="b" data-u="${c.u}">Buy for ${k}</button>`;
      else why = `<p>Costs ${k}. You have ${p.T.pow} power.</p>`;
    }
    if (!foe && d.k == 'place' && z != 'g')
      why += `<p><b>Places stay out. You have ${p.places.length} of 2.</b>${p.places.length > 1 ? ` A new one sends ${D[p.places[0].id].n} to your discard pile.` : ''}</p>`;
    const { w, nice, hw } = works(c);
    if ($('peek').hidden) noHeads(); // never over an open card
    $('peek').hidden = false;
    $('peek').classList.toggle('up', z == 'm' && (g.rows.L.includes(c) || (!foe && on))); // your hand stays in sight, for the threads
    document.body.classList.add('pk');
    $('peek').innerHTML =
      `<h2><span>${d.n}</span><span class="pb">${told(c.id) ? `<button data-do="flip" class="fl">Story</button>` : ''}<button data-do="unpick">Close</button></span></h2><div class="tags"><span class="b${d.t}">${d.c ? tier(d.c) + ' ' : ''}${d.fin ? 'Final' : TN[d.t]} ${KN[d.k].toLowerCase()}</span>${d.tags.map((t) => `<span style="background:${TC[t]}">${t}</span>`).join('')}</div><p style="font-size:17px">${foe && z == 'm' ? `<b>${g.hp(c)} health, hits for ${g.hits(c, me())}, worth ${worth(c)}${c.b ? ` with +${c.b} bounty` : ''}.</b> ${d.mn ? `<br><b>${d.mn}:</b> ${d.mt}${c.tag ? ` Right now he wants ${chip(c.tag)}.` : ''}${c.fuse ? ` ${c.fuse} round${c.fuse > 1 ? 's' : ''} left.` : ''}${c.held && c.held.length ? ` Holding: ${c.held.map((k) => D[k.id].n).join(', ')}.` : ''}<br>` : ''}${d.k == 'villain' && !CALM.includes(kindOf(c)) ? (angry(c) ? '<b>Angry:</b> strikes everyone every round.<br>' : `Turns angry ${RULE.angryAt - (c.age || 0) == 1 ? 'next round' : 'in 2 rounds'} if nobody captures it.<br>`) : ''}${d.k == 'villain' ? 'If you recruit it: ' : ''}` : ''}${d.a ? `${d.a} attack. ` : ''}${d.d ? `${d.d} defense. ` : ''}${d.p && d.k != 'boss' ? `+${d.p} power. ` : ''}${tx(d.x || '')}</p>${why}${taken(c.id)}${b ? `<div class="acts" style="bottom:-12px;padding-bottom:12px;margin-bottom:-12px">${b}</div>` : ''}${w ? `<details id="cx" ${cxOpen ? 'open' : ''}><summary>Works with (${nice.length + (hw ? 1 : 0)})</summary>${w}</details>` : d.k == 'boss' ? '' : `<div class="why">None of your cards work with this yet.${d.tags.length ? ` Look for cards that mention ${d.tags.map((t) => chip(t)).join(' or ')}.` : ''}</div>`}`;
    if (coach) cue();
  }
  function heroInfo(id, q) {
    const h = H[id];
    open(
      `<div class="big"><div class="a b${h.t}">${pic(id)}</div><div><h2>${h.n}</h2><p>${TN[h.t]} hero. ${h.a} attack, ${h.d} defense, ${h.l} life</p></div></div><p style="font-size:18px">${tx(h.x)}</p>${FACT[id] ? `<div class="hist"><b>The story behind it</b><br>${FACT[id]}${without(id)}</div>` : ''}${q && !q.dead ? `<h3>Level ${q.lvl}</h3><p>${q.lvl < 3 ? `${q.xp} of ${RULE.lvl[q.lvl]} XP. Capturing gives 1 XP for a small villain, 2 for one with a power and 3 for a boss.` : 'As high as it goes.'} Level 2: +1 attack, +1 defense and a second attack every turn. Level 3: +1 and +1 again, and you choose a power.</p>` : ''}${
        q
          ? `<h3>${q == me() ? 'Your' : q.n + "'s"} tale: ${TALES[q.tale].n}</h3>${q.ch > 2 ? '<p>All three chapters told.</p>' : ((x) => `<p>Chapter ${q.ch + 1}, <b>${x.n}.</b> ${x.text} (${x.have} of ${x.need}). Worth ${x.pts} points.</p>`)(g.goal(q))}${boonLine(q)}<h3>${q.n}</h3><p>${q.points} points, ${q.fallen} fallen hero${q.fallen == 1 ? '' : 'es'}</p><p>Gear: ${
              g
                .gearOf(q)
                .map((c) => D[c.id].n)
                .join(', ') || 'none'
            }</p><p>Places: ${q.places.map((c) => D[c.id].n).join(', ') || 'none'}</p><p>Captured: ${q.captured.map((c) => D[c].n).join(', ') || 'nothing yet'}</p>`
          : ''
      }<div class="acts"><button class="btn" data-do="close">Back</button></div>`,
    );
  }
  function askSheet() {
    putAsk();
    if (coach) cue();
  }
  function putAsk() {
    const q = g.ask[0],
      l = q.list();
    unpick();
    if (q.want == 'hero')
      return open(
        `${fallHead(q.p)}<div class="pick pull">${l.map((c, i) => hp(c.id, `data-ans="${i}"`, `Pull ${H[c.id].n.replace(/^The /, 'the ')}`)).join('')}</div>`,
        'ask',
      );
    if (q.want == 'swap') {
      const n = D[q.gear.id],
        p = q.p,
        wp = n.k == 'weapon',
        now = wp ? g.attackBase(p) : g.defense(p),
        v = (o) => (wp ? D[o.id].a : D[o.id].d),
        wd = wp ? 'attack' : 'defense',
        line = (o) => `${v(o)} ${wd}. ${tx(D[o.id].x)}`;
      return open(
        `<h2>You drew ${n.n}</h2><div class="big"><div class="a b${n.t}">${pic(q.gear.id)}</div><div><p style="font-size:18px"><b>${v(q.gear)} ${wd}.</b> ${tx(n.x)}</p><p>Your ${n.k} slots are taken. Tap the piece you want to take off.</p></div></div><div class="opts">${l.map((o, i) => `<button data-ans="${i}" style="display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center"><span class="b52 b${D[o.id].t}" style="color:var(--cream);border-radius:8px;padding:8px">${pic(o.id)}</span><span><b>Take off ${D[o.id].n}</b>${line(o)}<br>Your ${wd} goes from ${now} to <b style="display:inline;font-size:17px">${now - v(o) + v(q.gear)}</b>.</span></button>`).join('')}<button data-ans="-1"><b>Keep what I have</b>Trade ${n.n} in for +2 power this turn.</button></div><p>Whatever you take off goes to your discard pile, so you can draw it again.</p>`,
        'ask',
      );
    }
    if (q.want == 'mark')
      return open(
        `<h2>${q.title}</h2><p>Marks stay until it's captured, but the final boss shakes them off after one hit. Only yours help you.</p><div class="opts">${l
          .map((c, i) => {
            const n = g.need(q.p, c);
            return `<button data-ans="${i}" style="display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center"><span class="b52 b${D[c.id].t}" style="color:var(--cream);border-radius:8px;padding:8px">${pic(c.id)}</span><span><b>${D[c.id].n}</b>You have ${n.total} of ${n.hp}. Worth ${worth(c)}${c.mk && c.mk[0] ? `. Marked +${c.mk[0]}` : ''}.</span></button>`;
          })
          .join('')}</div>`,
        'ask',
      );
    if (q.want == 'spoils') return places(q, l);
    if (l[0].t)
      return open(
        `<h2>${q.title}</h2>${q.want == 'bet' ? '<p>A plain card is always a miss, and goes to your discard pile. Anything else stays on top, so you know what is coming.</p>' : ''}<div class="opts">${l.map((o, i) => `<button data-ans="${i}"><b>${o.t}</b>${tx(o.x)}</button>`).join('')}</div>`,
        'ask',
      );
    open(
      `<h2>${q.title}</h2><div class="choose">${l.map((c, i) => card(c, { own: 1 }).replace('data-u', `data-ans="${i}" data-u`)).join('')}</div>${
        `<div style="margin-top:8px">${
              l.length < 9
                ? l
                    .filter((c, i) => l.findIndex((o) => o.id == c.id) == i)
                    .map((c) => `<div class="ln"><b>${D[c.id].n}</b> ${D[c.id].p ? `+${D[c.id].p} power. ` : ''}${tx(D[c.id].x)}</div>`)
                    .join('')
                : ''
            }</div>`
      }${q.opt ? `<div class="acts"><button class="btn" data-ans="-1">${q.opt === 1 ? 'Skip this' : q.opt}</button></div>` : ''}`,
      'ask',
    );
  }
  // a foe is yours: what each choice gives is shown before you tap, as a picture with its number. Nothing here is typed in by
  // hand: cards and life are counted the way the rules will count them, and a choice that gives nothing is left out
  function gains(p) {
    const n = Math.max(0, Math.min(2, RULE.maxDraw - p.T.drew, p.deck.length + p.discard.length)),
      // with Monkey's Paw about, every card you draw costs a life
      paid = n && g.out('mpaw') && p.T.cards ? Math.max(1, p.life - n) : p.life,
      life = (g.out('stepmom') ? paid : Math.min(g.hero(p).l, paid + 1)) - p.life;
    return { n, life, pow: 2 };
  }
  function places(q, l) {
    const d = D[q.foe.id],
      p = q.p,
      h = $('hrow').getBoundingClientRect(),
      side = innerWidth > innerHeight,
      w = gains(p),
      now = p.hero.id == 'fungusc',
      does = `${d.p ? `+${d.p} power. ` : ''}${tx(d.x)}`,
      n = `${w.n} card${w.n == 1 ? '' : 's'}`,
      loot = [w.n && n, w.life > 0 && `${w.life} life`].filter(Boolean).join(' and ') + ' now' + (w.life < 0 ? `, costs ${-w.life} life` : ''),
      face = [
        `<span class="gpc"><i class="gpl"></i><i class="gpl"></i></span><span class="gtt"><b>Recruit</b><em>${now ? 'yours, in your hand now' : 'yours, comes back later'}</em><small>${does}</small></span>`,
        `<span class="gpc">${`<i class="gbk"></i>`.repeat(w.n)}${w.life ? `<i class="ght">${ic('hearts')}<b>${w.life > 0 ? '+' : ''}${w.life}</b></i>` : ''}</span><span class="gtt"><b>Loot</b><em>${loot}</em></span>`,
        `<span class="gpc"><i class="gpw">+${w.pow}</i></span><span class="gtt"><b>Ransom</b><em>${w.pow} power this turn</em></span>`,
      ],
      say = [`Recruit. ${d.n} is yours and ${now ? 'goes to your hand now' : 'comes back later'}. ${does.replace(/<[^>]*>/g, '')}`, `Loot. ${loot}`, `Ransom. ${w.pow} power this turn`],
      show = [0, 1, 2].filter((i) => i != 1 || w.n || w.life);
    open(
      `<div class="got" style="left:${h.left}px;width:${h.width}px;${side ? `top:${h.bottom + 8}px` : `bottom:${innerHeight - h.top + 8}px`}"><h2>${d.n} beaten. Choose one</h2>${show.map((i) => `<button data-ans="${i}" class="spot s${i}${i && show.length < 3 ? ' lone' : ''}" aria-label="${say[i]}">${face[i]}</button>`).join('')}</div>`,
      'ask',
    );
    $('sheet').querySelector('.s0 .gpc').append(plate(q.foe.id, 52));
    $('veil').classList.add('spoil');
    // the tap that hurried the fight along is not an answer
    born = performance.now();
  }
  let born = 0,
    spoil = null;
  // what you tapped, and how the table looked before it: the show starts from there
  function sent(i) {
    if (quiet || !g.ask[0] || !g.ask[0].foe) return;
    const p = me(),
      r = (q) => [...$('sheet').querySelectorAll(`.s${i} ${q}`)].map((e) => e.getBoundingClientRect());
    spoil = {
      i: +i,
      id: g.ask[0].foe.id,
      foe: r('.plate')[0] || $('sheet').querySelector('.s0 .plate').getBoundingClientRect(),
      cards: r('.gbk'),
      heart: r('.ght')[0],
      pow: r('.gpw')[0],
      had: new Set(p.hand.map((c) => c.u)),
      life: p.life,
      now: p.hero.id == 'fungusc',
      deck: $('pdeck').innerHTML,
      dis: $('pdis').innerHTML,
    };
  }
  const hp = (id, a, go) =>
    `<button class="hpick" ${a}><div class="a b${H[id].t}">${pic(id)}</div><div><b>${H[id].n}</b>${TN[H[id].t]} · ${H[id].a}&nbsp;atk · ${H[id].d}&nbsp;def · ${H[id].l}&nbsp;life<br>${tx(H[id].x)}</div>${go ? `<span class="go2">${go}</span>` : ''}</button>`;
  function journal() {
    const p = g && me(),
      L = p
        ? [...(p.hero && !p.dead ? [p.hero] : []), ...p.weapons, ...p.armor, ...p.places, ...p.play].filter((o) => {
            const d = H[o.id] || D[o.id];
            return H[o.id] || d.ear || d.w || d.kill || p.places.includes(o);
          })
        : [],
      own = p ? [...g.own(p), ...p.weapons, ...p.armor, ...p.places] : [],
      rows = Object.keys(EV2)
        .map((e) => ({
          e,
          m: own.filter((c) => (MAKES[c.id] || []).includes(e)).length,
          r: own.filter((c) => (EARS[c.id] || []).includes(e)).length,
        }))
        .filter((o) => o.r)
        .sort((a, b) => b.r * 9 + b.m - a.r * 9 - a.m);
    const always = ['bu', 'ca', 'at', 'fl', 'al', 'it', 'de', 'sm', 'bg'];
    open(`<h2>What's working</h2>${
      L.length
        ? `<h3>Right now</h3>${L.map((o) => {
            const d = H[o.id] || D[o.id];
            return `<div class="pl"><span class="a b${d.t}">${pic(o.id)}</span><span><b>${d.n}</b>${tx(d.x || '')}${o.fz ? ` <b style="display:inline;font-size:15px">(${o.fz} of ${RULE.earMax} used)</b>` : ''}</span></div>`;
          }).join('')}`
        : ''
    }${rows.length ? `<h3>In your whole deck</h3><p>What your cards react to, and how many of your cards make it happen.</p>${rows.map((o) => `<div class="x"><b>Whenever you ${EV2[o.e]}</b><br>${o.r} card${o.r > 1 ? 's react' : ' reacts'}. ${always.includes(o.e) && !o.m ? 'You do this yourself.' : o.m ? `${o.m} card${o.m > 1 ? 's do' : ' does'} it.` : 'Nothing you own does it yet.'}</div>`).join('')}` : p ? '<p>Nothing in your deck reacts to anything yet. Look for cards that say “whenever.”</p>' : ''}
 <h3>Sets</h3><p>Play 3 of a tag in one turn. Play 5 and you get the second bonus too.</p>${Object.keys(SETS)
   .map((t) => `<div class="st">${ti(t)}<span><b>${t}</b><br>3: ${SETS[t][1]}<br>5: ${SETS[t][3]}</span></div>`)
   .join(
     '',
   )}<div class="st"><span class="ti" style="background:#1d100e">${ic('crossed-swords')}</span><span><b>Recruited villains</b><br>3: ${X.find((x) => x.id == 'mash').r}</span></div><div class="acts"><button class="btn" data-do="close">Back</button></div>`);
  }
  function rules() {
    open(
      `<h2>How to play</h2><p style="font-size:18px"><b>1.</b> Play your cards. They make power.<br><b>2.</b> Spend power to buy better cards.<br><b>3.</b> Attack an enemy when your attack plus power is at least its health. That number is in the red circle.<br><b>4.</b> End your turn. Your rivals go, then the enemies strike.</p><p><b>Most points wins, but only if somebody beats the final boss.</b> If nobody does, everybody loses.</p><p>That's enough to start. Tap a topic when you want more.</p><details class="fold"><summary>Reading and playing a card</summary><p>Tap a card in your hand to open it. Opening a card never plays it, so you can read them all first and pick the best order. Swipe the open card sideways, or tap another one, to move on.</p><p>Press Play it, or drag the card up, to play it. Tap anywhere else to put it back.</p></details><details class="fold"><summary>Buying</summary><p>Cards you buy go to your discard pile. When your deck runs out, that pile gets shuffled and becomes your deck, so everything you buy comes back around. A new card replaces the one you bought. If it's an enemy, it strikes everyone.</p><p>Once a turn, tap a deck's name to flip an extra card. If that's an enemy it hits only you, but it's worth 1 more point.</p></details><details class="fold"><summary>What stays out</summary><p>Two weapons, two pieces of armor and two places. They work every turn. The six little boxes next to your hero show what you have.</p><p>If your weapon or armor slots are full, you pick which piece comes off, or trade the new one in for 2 power. A third place pushes out your oldest. Anything that comes off goes to your discard pile.</p><p>Everything else is used once, then goes to your discard pile.</p></details><details class="fold"><summary>Attacking</summary><p>You get one swing a turn. Level 2 heroes get two, and some cards give more. Enemies you beat are worth points, and you can recruit them into your deck or scrap them for 2 cards or 2 power.</p><p>Wild beats Lore, Lore beats Forge, Forge beats Wild. Each card, weapon or hero of yours that beats the target adds 1, up to ${RULE.wheelMax}.</p></details><details class="fold"><summary>Building an engine</summary><p>Lots of cards react to things you do. One might say “whenever you play a Beast: draw a card.” Another says “whenever you draw a card: +1 power.” Put both to work and every Beast draws you a card and pays you a power.</p><p>There's no list of these to learn. Read what a card does, look for cards that react to it, and stack them up. Weapons, armor, places and heroes react every turn. Other cards react for the rest of the turn you play them, so play those first. Play all does that for you.</p><p>Open a card and threads run from it to everything it works with. The label on each thread says what you get. One card can go off up to ${RULE.earMax} times a turn. In one turn cards can draw you ${RULE.maxDraw} more at most, and steal ${RULE.maxSteal} points at most. The cards you start your turn with don't count as drawing. Healing counts even at full life.</p></details><details class="fold"><summary>Sets</summary><p>Play 3 cards with the same tag in one turn and you get a bonus. Play 5 and you get a bigger one on top. The row under your hero counts them as you play. Tap that row to see what each tag gives, and everything that's working for you right now.</p></details><details class="fold"><summary>Enemies</summary><p>A villain strikes everyone when it turns up, except in round one. Leave it for two rounds and it gets angry and strikes every round. The orange words say what trouble it causes while it's out.</p><p>Some do more harm every round. One kind takes 1 point from everyone, then 2, then 3, and never stops. Get those first.</p><p>Villains gain a bounty of 1 point a round, up to ${RULE.bountyMax}. New ones arrive tougher as the game goes on.</p></details><details class="fold"><summary>Bosses</summary><p>One boss is always out. It bends the rules while it's there and strikes every other round. Beat it to win the card shown beside it. It rests a round, then comes back tougher with a new card, until its stack of 2 to 5 is gone. If nobody beats it for ${RULE.bored} rounds, it leaves.</p><p>So nobody can grab them all, every boss card you own makes bosses ${RULE.knowsYou} harder for you, and whoever beats a boss goes last next round.</p></details><details class="fold"><summary>Getting hit and falling</summary><p>Defense soaks up each hit. The line by your hero says what's coming. A shield blocks one whole hit, and you can hold ${RULE.shieldMax}.</p><p>If your hero falls you lose ${RULE.deathCost} points, your gear goes to your discard pile, and you send in a new hero with 2 extra cards. Nobody ever sits out.</p></details><details class="fold"><summary>Last Stand</summary><p>Add your hero and weapon attack a second time and swing once more. Your hero falls when the turn ends, but you lose no points. A hero has to live through two turns first, except against the final boss. Tap your hero to find it.</p></details><details class="fold"><summary>Leveling up</summary><p>Beating enemies gives your hero XP. Level 2 adds 1 attack, 1 defense and a second swing. Level 3 adds more and lets you choose a power. A new hero starts at level 1.</p></details><details class="fold"><summary>Your tale</summary><p>Your hero brings a story with three chapters, worth 2, 3 and 6 points. The cream button at the top shows the one you're on. The first draws you 2 cards, and the other two help you for the rest of the game. Cards with a gold bookmark fit it. You can ignore it and just play.</p></details><details class="fold"><summary>Events</summary><p>From round 3, something odd happens every round. It's in the yellow button. Tap it to read it.</p></details><details class="fold"><summary>The end</summary><p>The final boss arrives in round ${RULE.finalRound}. Every hit on it counts and scores 1 point per ${RULE.hitPer} damage, up to ${RULE.maxHit} a hit. The last hit scores ${RULE.blow} more. You have ${RULE.doom} rounds. A tie goes to whoever hurt it most.</p></details><details class="fold"><summary>Keeping it close</summary><p>From round ${RULE.catchFrom}, you start with 1 extra power for every ${RULE.behind} points you're behind, up to ${RULE.behindMax}. Enemies hit whoever is alone in first a little harder. Nobody can steal more than ${RULE.maxSteal} points in a turn, or draw more than ${RULE.maxDraw} extra cards.</p></details><details class="fold"><summary>Words on cards</summary><p><b>Mark:</b> adds 1 every time you attack that enemy.<br><b>Bet:</b> call Wild, Forge or Lore, then check your top card.<br><b>Chain:</b> works if the card you played just before shares a tag.<br><b>Save:</b> keep a card on top of your next hand.<br><b>Banish:</b> the card leaves the game.<br><b>Story:</b> tap a card, then Story, for the true story behind it.</p></details><div class="acts"><button class="btn go" data-do="close">Got it</button></div>`,
    );
  }
  function overTip(o) {
    const p = me(),
      w = o[0] == p ? o[1] : o[0];
    if (!w || (o[0] == p && g.over.win)) return '';
    const c = w.captured.length - p.captured.length,
      f = (w.finP || 0) - (p.finP || 0);
    const t = !g.over.win
      ? `Nobody beat ${D[g.finId].n} in time. Save your biggest cards and a Last Stand for the final rounds, and play cards of the type it is weak to.`
      : c >= 4
        ? `${w.n} captured ${c} more enemies than you. Attack on almost every turn, even if the enemy is small.${p.fallen < 1 ? ' You never lost a hero, and losing one only costs 2 points, so you can afford more risk.' : ''}`
        : f >= 6
          ? `${w.n} got ${f} more points from the final boss. Build for big turns late, and hit it every round.`
          : (p.combos || 0) < (w.combos || 0)
            ? `${w.n} finished ${w.combos} sets and you finished ${p.combos || 0}. Tap a card before you buy it to see what it works with.`
            : 'This one was close. A single extra capture could change it.';
    return `<div class="x"><b>Try this next time</b><br>${t}</div>`;
  }
  const low = (n) => n.replace(/^The /, 'the ');
  let logged = null;
  function overSheet() {
    const o = g.rank();
    if (!logged || logged.G !== g) logged = { G: g, ...logGame(o) };
    const L = logged,
      mep = me(),
      big = g
        .own(mep)
        .concat(mep.places, mep.weapons, mep.armor)
        .filter((c) => D[c.id].c)
        .sort((a, b) => D[b.id].c - D[a.id].c)[0],
      nx = ['', 'first', 'second', 'third', 'last'],
      tie = o[0].points == o[1].points,
      w = g.over.win && o[0].i == 0;
    const won = !!g.over.win,
      F = D[g.finId],
      left = g.final && g.hp ? Math.max(0, g.hp(g.final)) : 0,
      kept = !!$('sheet').querySelector('#whole[open]'),
      three = [
        won ? [['', '1st', '2nd', '3rd', '4th'][L.pl], `of ${o.length}`] : [left, 'life it had left'],
        [mep.points, mep.points == 1 ? 'point' : 'points'],
        [mep.best || 0, 'power, best turn'],
      ];
    open(
      `<h2>${!won ? 'Everybody loses' : w ? 'You win' : o[0].n + ' wins'}</h2><p>${won ? `${F.n} is beaten in round ${g.round}` : `It all came unraveled. ${F.n} was still standing`}</p><div class="three">${three.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div><p class="used">Heroes used: ${me().fallen + (me().dead ? 0 : 1)}. Returned: 0.</p><button class="btn go" data-do="again">Play again</button><details class="fold" id="whole"${kept ? ' open' : ''}><summary>The whole game</summary>${!won ? '<p>Nobody beat the final boss in time.</p>' : `<p>Only one fate holds, and it's ${w ? 'yours' : o[0].n + "'s"}.</p>`}${tie && won ? `<p>It was a tie on points, so it goes to whoever did the most damage to ${F.n}.</p>` : ''}${o.map((p) => `<div class="x"><b>${p.n}: ${p.points}</b>${p.dealt ? ` (${p.dealt} damage to ${F.n})` : ''}<br>${p.captured.length} captured, ${p.fallen} hero${p.fallen == 1 ? '' : 'es'} lost<br>Points: ${p.capP || 0} from captures, ${p.finP || 0} from the final boss, ${p.taleP || 0} from the tale, ${((n) => (n < 0 ? `${-n} lost to thieves, falls and enemies` : `${n} from cards and thefts`))(p.points - (p.capP || 0) - (p.finP || 0) - (p.taleP || 0))}</div>`).join('')}${overTip(o)}<h3>The fate you wove</h3><p class="saga"><b>${TALES[mep.tale].n}.</b> ${mep.saga.join(' ')} ${!won ? `Nobody stopped ${low(F.n)}. Every thread came loose, and none of this ever hap` : w ? `${F.n} was beaten, and yours is the fate that held.` : `${F.n} was beaten, but ${o[0].n}'s is the fate that held.`}</p><h3>Your game</h3><p>You finished ${nx[L.pl]}. Your biggest turn made ${mep.best || 0} power${mep.bestR ? ` in round ${mep.bestR}` : ''}${L.nt ? ', your best ever' : ''}.${L.nb ? ' That score is a new personal best.' : ''} You set off ${mep.combos || 0} combo${mep.combos == 1 ? '' : 's'}${big ? `, and the biggest card you owned was ${D[big.id].n}` : ''}.</p><p>${L.k.w} win${L.k.w == 1 ? '' : 's'} in ${L.k.g} game${L.k.g == 1 ? '' : 's'}${
        Object.keys(L.k.l).length
          ? ` (${Object.entries(L.k.l)
              .map(([a, b]) => `${b} on ${a}`)
              .join(', ')})`
          : ''
      }.</p></details>`,
      'over',
    );
    if (!kept && !still())
      $('sheet')
        .querySelectorAll('.three b')
        .forEach((b, i) => roll(b.firstChild, 0, +b.textContent, { wait: 260 + i * 130 }));
    // behind it hangs what the game came to: the cloth that was finished, or bare threads and beads
    const pic = ended && ended.G == g && ended.pic;
    if (pic) {
      pic.id = 'last';
      $('veil').prepend(pic);
      $('veil').classList.add('end');
    }
    hangNext();
  }
  // ---- the first game teaches by playing. It reads the table and not a script, so whatever you do, the next line catches up
  let coach = false,
    did = {};
  const firstEver = () => {
    const s = ls.get('game');
    return !ls.get('taught') && !ls.get('rec') && (!s || !!s.k);
  };
  const sayE = document.createElement('div'),
    cueE = document.createElement('div');
  sayE.id = 'coach';
  cueE.id = 'cue';
  sayE.hidden = cueE.hidden = true;
  document.body.append(cueE, sayE);
  function taught() {
    coach = false;
    ls.set('taught', 1);
    cue();
  }
  function guide() {
    if (coach && mine() && modal == 'ask' && g.round == 1 && g.ask[0] && (g.ask[0].list()[0] || {}).t == 'Recruit') return ['#sheet [data-ans="0"]', 'Recruit it. It comes back in your hand, to fight for you'];
    if (!coach || !mine() || watch || stage || diceOn || modal || flow || running || g.ask.length || me().dead) return null;
    const p = me(),
      l = p.hand,
      u = (c) => `[data-u="${c.u}"]`,
      go = '#peek .btn.go',
      real = l.filter((c) => !BASIC.includes(c.id));
    if (g.round == 1) {
      const open = reading() && pickd.c;
      if (!p.T.cards && l.length) return open ? ['#put', 'Read it, then play it here. Dragging it up plays it too'] : [u(real[0] || l[0]), 'Tap this card to read it'];
      const next = real.find((c) => wakes(p, c).length);
      if (next) {
        const w = wakes(p, next);
        if (open == next) return ['#put', w.length > 1 ? `Play it. ${w.length} cards will answer` : `Play it. ${nm(w[0].id)} will answer`];
        return [u(next), w.length > 1 ? `Now this one. ${w.length} cards wait for it` : `Now this one. ${nm(w[0].id)} waits for it`];
      }
      if (l.length) return [$('all').hidden ? u(l[0]) : '#all', 'Play the rest'];
      const buys = onTable()
          .filter((c) => !D[c.id].h && !lacks(p, c))
          .sort((a, b) => (b.id == 'kazoo') - (a.id == 'kazoo') || g.price(p, b) - g.price(p, a)),
        foes = onTable()
          .filter((c) => D[c.id].h && !D[c.id].fin && g.canFight(p, c))
          .sort((a, b) => g.hp(a) - g.hp(b));
      if (!did.b && buys[0]) return pickd && pickd.c == buys[0] ? [go, 'Buy it. It joins your deck'] : [u(buys[0]), `You have ${p.T.pow} power. Buy this one`];
      if (!did.f && foes[0]) return pickd && pickd.c == foes[0] ? [go, 'Hit it, and it is yours'] : [u(foes[0]), 'You can beat this one'];
      return ['#end', 'End your turn'];
    }
    if (g.round == 2) {
      const gear = l.find((c) => isGear(c.id));
      if (gear && !did.g) return reading() && pickd.c == gear ? ['#put', 'Put it on'] : [u(gear), 'Weapons and armor stay out. Tap it, then put it on'];
      if (!did.w) return ['#w0', 'Most points wins, but only if somebody beats the final boss', 1];
    }
    if (g.round > 1) taught();
    return null;
  }
  function cue() {
    const q = coach && guide(),
      e = q && document.querySelector(q[0]),
      r = e && e.getBoundingClientRect();
    // they went their own way and opened something else: say nothing over it, and pick up the thread after
    const other = r && e.id != 'put' && ['peek', 'veil', 'heroP'].some((i) => !$(i).hidden && !$(i).contains(e));
    document.body.classList.toggle('led', !!(r && r.width && !other));
    if (!r || !r.width || other) {
      sayE.hidden = cueE.hidden = true;
      return;
    }
    // the panel with the three choices is still coming up: speak when it stands, and over it
    const got = e.closest('.got'),
      comes = got && got.getAnimations()[0];
    if (comes && comes.playState == 'running') {
      sayE.hidden = cueE.hidden = true;
      comes.finished.then(cue, () => {});
      return;
    }
    sayE.style.zIndex = cueE.style.zIndex = got ? 43 : '';
    if (sayE.dataset.t != q[1]) {
      sayE.dataset.t = q[1];
      sayE.innerHTML = `<span>${q[1]}</span><button data-do="taught">Skip</button>`;
    }
    const was = sayE.hidden ? '' : sayE.dataset.q;
    sayE.hidden = cueE.hidden = false;
    sayE.dataset.q = q[0];
    Object.assign(cueE.style, { left: r.left - 5 + 'px', top: r.top - 5 + 'px', width: r.width + 10 + 'px', height: r.height + 10 + 'px' });
    // beside the whole open card or sheet, never over its own words; with no room for that, just under the button
    const h = sayE.offsetHeight,
      box = (got || ['sheet', 'peek'].map($).find((i) => i.contains(e)) || e).getBoundingClientRect(),
      under = [box, r].find((b) => b.bottom + 26 + h < innerHeight),
      up = box.top - h - 18 > 60 || !under,
      y = !up ? under.bottom + 18 : (box.top - h - 18 > 60 ? box : r).top - h - 18,
      x = Math.max(8, Math.min(innerWidth - sayE.offsetWidth - 8, r.left + r.width / 2 - sayE.offsetWidth / 2));
    sayE.className = up ? 'above' : 'below';
    sayE.style.left = x + 'px';
    sayE.style.top = y + 'px';
    // its own button covers as little as it can of anything else you can tap: it changes sides, or the bubble moves along
    const B = sayE.lastElementChild,
      W = sayE.offsetWidth,
      near = ['strip', 'kit', 'pdeck', 'pdis', 'bm', 'ev', 'end', 'all', 'basic'].map((i) => $(i).getBoundingClientRect()).filter((b) => b.width),
      on = () => {
        const a = B.getBoundingClientRect();
        return near.reduce((n, b) => n + Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) / (b.width * b.height), 0);
      };
    let least = 1 / 0,
      to;
    for (const left of [x, 8, innerWidth - W - 8])
      for (const turn of [false, true]) {
        sayE.style.left = left + 'px';
        sayE.classList.toggle('turned', turn);
        const n = on();
        if (n < least - 0.02 && r.left + r.width / 2 > left + 8 && r.left + r.width / 2 < left + W - 8) [least, to] = [n, [left, turn]];
      }
    if (!to) to = [x, false];
    sayE.style.left = to[0] + 'px';
    sayE.classList.toggle('turned', to[1]);
    sayE.style.setProperty('--x', Math.max(18, Math.min(W - 18, r.left + r.width / 2 - to[0])) + 'px');
    if (was != q[0]) go1(sayE, [{ transform: `translateY(${up ? 10 : -10}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 160);
  }
  addEventListener('resize', () => cue());
  // the end of it all: the fate that holds is strung bead by bead, or everything comes off the threads
  let ended = null;
  async function ending() {
    const G = g;
    if (ended && ended.G == G) return ended.done && overSheet();
    const E = (ended = { G }),
      o = g.rank(),
      won = !!g.over.win,
      mineWon = won && o[0].i == 0;
    stage = true;
    const now = quiet || hush,
      of = (won ? o[0] : me()).hero.id;
    if (!BEADS[of]) await inHand(of); // a game taken up again in its last turn has not fetched this picture yet
    if (g !== G) return;
    const cloth = won ? { neu: src(of) } : { old: src(of) };
    E.wide = innerWidth;
    E.show = (now) => FX.fall({ ...cloth, keep: 1, now });
    hurry = false;
    if (!now) SND.tune(mineWon ? 'win' : 'lose');
    E.pic = await E.show(now);
    if (g !== G) return;
    FX.clear();
    stage = false;
    E.done = 1;
    overSheet();
  }
  // turned round: the last picture is made again for the new shape
  addEventListener('resize', async () => {
    const E = ended;
    if (modal == 'ask' && $('veil').classList.contains('spoil')) return putAsk();
    if (modal != 'over' || !E || E.G != g || !E.done || E.wide == innerWidth) return;
    E.wide = innerWidth;
    E.pic = await E.show(1);
    if (modal == 'over' && E.G == g) overSheet();
  });
  function begin(r) {
    if (!r.k && !whole) {
      $('begin').textContent = 'Threading the loom';
      next = r;
      return rest.then(() => next == r && begin(r));
    }
    logged = null;
    ended = start = null;
    coach = firstEver();
    did = {};
    watch = false;
    hush = false;
    met = new Set();
    metK = new Set();
    fought = new Set();
    diceOn = stage = hurry = running = false;
    flow = linked = 0;
    auto = show = null;
    sizes = {};
    seat = {};
    bare = null;
    doomWas = null;
    pace = 1;
    FX.clear();
    rec = { v: SAME.includes(r.v) ? r.v : V, s: r.s, h: r.h, l: r.l || 1, a: [] };
    rec.f = r.f || 'time';
    rec.t = r.t;
    if (r.k) rec.k = 1;
    tlast = '';
    g = Game(r.s, NAMES.slice(0, r.h.length), r.h, r.l || 1, rec.f, rec.t, +rec.v.slice(1));
    if (r.k) firstHand();
    seen = 0;
    prev = given = null;
    counted = {};
    const cloth = $('start').hidden || calm ? null : curtain($('start'));
    lifting = cloth ? MV.curtain[1] * 0.73 : 0;
    $('start').hidden = true;
    $('game').hidden = $('dock').hidden = false;
    document.body.classList.add('play');
    const later = !(r.a && r.a.length);
    quiet = !later;
    if (quiet) rivals();
    learn();
    if (!later) {
      quiet = true;
      for (const a of r.a) if (!act(a)) break;
      quiet = false;
      metAll();
      g.rolls.length = 0;
      news();
      save();
      draw();
    } else {
      save();
      watch = g.turn != 0 && !sumOnly; // a rival goes first: his show writes the table itself, and your hand stays where it is
      if (!watch) draw();
      start = r.h[0];
      if (g.turn != 0)
        rivals().then(() => {
          if (!sumOnly) return;
          recap();
          greet();
        });
      else meet().then(greet);
    }
    scrollTo(0, 0);
    setOut();
    if (cloth) {
      upIt(cloth);
      snd('wind', { vol: 0.25 });
    }
    beadsIn(r.h[0]).then(() => g && setTimeout(() => g && FX.warm(src(me().hero.id)), 600));
  }
  $('exit').onclick = () => window.SWS_EXIT();
  function home(hung) {
    auto = null;
    watch = false;
    hush = true;
    pulling = false;
    unpick();
    FX.web(null);
    g = null;
    FX.skip();
    FX.clear();
    document.querySelectorAll('#chain, .link, .gain, .fly2, .pop, .sent, #threat').forEach((e) => e.remove());
    modal = null;
    $('veil').hidden = true;
    $('game').hidden = $('dock').hidden = $('heroP').hidden = true;
    document.body.classList.remove('play');
    $('start').hidden = false;
    sayE.hidden = cueE.hidden = true;
    coach = false;
    if (hung === 1) return; // the cloth that came down has shown it
    front();
    hang();
  }
  function front(same) {
    if (!same) {
      const k = Object.keys(H).sort(() => Math.random() - 0.5);
      // Joan is the one who steps in first. The other two are whoever time throws up
      sel.opts = ['joan', ...k.filter((i) => i != 'joan').slice(0, 2)];
      if (ls.get('rec')) sel.opts = k.slice(0, 3);
      sel.h = sel.opts[0];
      sel.left = k.filter((i) => !sel.opts.includes(i));
    }
    pickDraw();
    const s = ls.get('game');
    $('resume').hidden = !(s && SAME.includes(s.v) && s.a);
    $('begin').textContent = $('resume').hidden ? 'Start weaving' : 'Weave a new fate';
    $('begin').className = $('resume').hidden ? 'btn go' : 'btn line';
  }
  // your record across games, kept on this device
  const LN = { 0.6: 'Easy', 1: 'Normal', 1.5: 'Hard' };
  const EARNED = ls.get('earned') || {};
  function earn(moment, key, detail) {
    const k = moment + ':' + (key || '');
    if (!window.SWS_EMBED || EARNED[k]) return;
    EARNED[k] = 1;
    ls.set('earned', EARNED);
    try {
      parent.postMessage({ sws: 'earn', moment, detail: detail || {} }, '*');
    } catch (e) {}
  }
  function earnGame(won) {
    const p = me(),
      day = new Date().toISOString().slice(0, 10);
    earn('daily_done', day);
    if (won) earn('win', LN[rec.l] || 'Normal', { level: LN[rec.l] || 'Normal' });
    if (g.over.win) earn('final_boss', g.finId);
    if (p.ch > 2) earn('tale_told', p.tale);
    for (const i of p.captured) if (D[i].k == 'boss') earn('new_boss', i);
  }
  function logGame(o) {
    const p = me(),
      k = ls.get('rec') || { g: 0, w: 0, best: 0, turn: 0, h: {}, l: {} },
      old = { ...k };
    k.g++;
    const pl = o.indexOf(p) + 1,
      won = g.over.win && pl == 1;
    if (won) {
      k.w++;
      const l = LN[rec.l] || 'Normal';
      k.l[l] = (k.l[l] || 0) + 1;
      const h = H[rec.h[0]].n;
      k.h[h] = (k.h[h] || 0) + 1;
    }
    earnGame(won);
    const nb = p.points > k.best && old.g > 0,
      nt = (p.best || 0) > k.turn && old.g > 0;
    k.best = Math.max(k.best, p.points);
    k.turn = Math.max(k.turn, p.best || 0);
    ls.set('rec', k);
    return { pl, nb, nt, k };
  }
  function recDraw() {
    const k = ls.get('rec');
    $('recd').hidden = !k;
    if (k)
      $('recd').innerHTML = [
        [k.g, k.g == 1 ? 'game' : 'games'],
        [k.w, k.w == 1 ? 'win' : 'wins'],
        [k.best, 'best score'],
        [k.turn, 'best turn'],
      ]
        .map(([a, b]) => `<span><b>${a}</b>${b}</span>`)
        .join('');
  }
  $('fb').innerHTML = [['any', 'Surprise me'], ...FINAL.map((i) => [i, `${D[i].n}: ${D[i].mn.toLowerCase()}`])]
    .map(([v, n]) => `<option value="${v}">${n}</option>`)
    .join('');
  $('fb').value = sel.f;
  $('fb').onchange = (e) => {
    sel.f = e.target.value;
    ls.set('fin', sel.f);
  };
  // three other heroes. Nobody comes round again until everybody has been offered once
  $('optS').textContent = `Change hero or rules (${Object.keys(H).length} heroes)`;
  $('deal3').onclick = () => {
    if (sel.left.length < 3) sel.left.push(...Object.keys(H).filter((i) => !sel.opts.includes(i) && !sel.left.includes(i)).sort(() => Math.random() - 0.5));
    sel.opts = sel.left.splice(0, 3);
    sel.h = sel.opts[0];
    hang();
    pickDraw();
    [...$('picks').children].forEach((e, i) => move(e, [{ transform: 'translateY(-22px) rotate(-1.5deg)', opacity: 0 }, { transform: 'translateY(3px)', opacity: 1, offset: 0.65 }, { transform: 'none' }], MV.picks[0], { delay: i * MV.picks[1] }));
    snd('thread', { vol: 0.3 });
  };
  function pickDraw() {
    recDraw();
    $('picks').innerHTML = sel.opts.map((i) => hp(i, `data-h="${i}" aria-pressed="${sel.h == i}"`)).join('');
    $('nr').innerHTML = [1, 2, 3].map((n) => `<button data-n="${n}" aria-pressed="${sel.n == n}">${n}</button>`).join('');
    $('lv').innerHTML = [
      [0.6, 'Easy'],
      [1, 'Normal'],
      [1.5, 'Hard'],
    ]
      .map(([v, n]) => `<button data-l="${v}" style="padding:0 10px" aria-pressed="${sel.l == v}">${n}</button>`)
      .join('');
  }
  // your hero hangs on the loom behind the title, in beads
  function hang(still1) {
    const id = sel.h;
    $('whoH').textContent = H[id].n;
    return Promise.all([artIn(id), IC[H[id].i] || id == 'joan' || ART[id] ? beadsIn(id) : rest]).then(([a]) => {
      if ((g && !still1) || sel.h != id || (still1 && document.querySelector('.curtain'))) return;
      const c = a || FX.cloth(src(id), 'fall', src(id).name).base,
        e = $('hang'),
        old = !still1 && !still() && e.dataset.h && e.dataset.h != id && e.offsetWidth && !document.querySelector('.hung') ? lift(e)[0] : null;
      e.dataset.h = id;
      if (old) {
        // the one that hung there is drawn up as the next comes down
        old.classList.add('hung');
        move(old, [{ transform: 'none' }, { transform: 'translateY(-112%) rotate(-1.2deg)' }], MV.picks[0], { easing: 'cubic-bezier(.4,0,.9,.7)' }).then(() => old.remove());
      }
      e.width = a ? a.naturalWidth : c.width;
      e.height = a ? a.naturalHeight : c.height;
      e.style.aspectRatio = `${e.width} / ${e.height}`;
      e.getContext('2d').drawImage(c, 0, 0);
      if (!calm && !still1 && !old && e.animate) e.animate([{ transform: 'translateY(-40px)', opacity: 0.2 }, { transform: 'translateY(6px)', opacity: 1, offset: 0.55 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
    });
  }
  // a touch while something is being told ends the telling. It never costs you a turn or a card
  document.addEventListener(
    'pointerdown',
    (e) => {
      eat = false;
      SND.unlock();
      down(e.target.closest('button'));
      if (!g || e.target.closest('#dice, #threat, #veil')) return lets();
      if (stage || (flow && auto)) {
        cut();
        eat = true;
      } else {
        if (flow || (watch && !e.target.closest('#dock, .hd, .bar2, #hrow'))) cut();
        press(e);
      }
    },
    true,
  );
  document.addEventListener(
    'click',
    (e) => {
      if (!eat) return;
      eat = false;
      e.stopPropagation();
      e.preventDefault();
    },
    true,
  );
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) {
      if (e.target.id == 'veil' && !['ask', 'over'].includes(modal)) close();
      // a tap beside an open card closes it
      if (g && pickd && !modal && !e.target.closest('#peek, #veil, #heroP, #dice, #threat')) {
        unpick();
        draw();
      }
      if (modal == 'ask' && $('veil').classList.contains('spoil')) for (const b of document.querySelectorAll('.spot')) go1(b, [{ transform: 'none' }, { transform: 'scale(1.06)' }, { transform: 'none' }], 220);
      return;
    }
    const s = b.dataset;
    if (s.t && pend) {
      const q = pend;
      pend = null;
      q.t = s.t;
      modal = null;
      shutVeil();
      return begin(q);
    }
    if (s.h) {
      sel.h = s.h;
      hang();
      return pickDraw();
    }
    if (s.n) {
      sel.n = +s.n;
      return pickDraw();
    }
    if (s.l) {
      sel.l = +s.l;
      ls.set('lvl', sel.l);
      return pickDraw();
    }
    if (s.ans != null) {
      if (b.classList.contains('spot')) {
        if (performance.now() - born < 220) return;
        sent(s.ans);
      }
      modal = null;
      shutVeil();
      act(['a', +s.ans]);
      return run();
    }
    if (s.do == 'flip' && pickd) {
      const el = $('peek');
      el.classList.remove('fa', 'fb');
      void el.offsetWidth;
      el.classList.add('fa');
      setTimeout(
        () => {
          if (!pickd) return;
          pickd.back = !pickd.back;
          peek();
          el.classList.remove('fa');
          el.classList.add('fb');
        },
        calm ? 0 : 150,
      );
      return;
    }
    if (s.tog) {
      ls.set(s.tog, !optOn(s.tog));
      if (s.tog == 'anim') setCalm();
      return $('bm').click();
    }
    if (s.do == 'taught') return taught();
    if (s.do == 'mute') {
      SND.mute(!SND.muted);
      snd('coin');
      return $('bm').click();
    }
    if (s.do == 'unpick') {
      unpick();
      return draw();
    }
    if (s.flip) {
      if (mine() && g.canFlip(me(), s.flip)) return act(['x', s.flip]);
      return toast([
        {
          s: me().dead
            ? 'Choose a new hero first'
            : g.flips(me()) < 1
              ? 'You already flipped this turn'
              : (() => {
                  const q = 'WFL'
                    .split('')
                    .flatMap((t) => g.rows[t])
                    .find((m) => kindOf(m) == 'quick');
                  return q
                    ? `${D[q.id].n} stops all flips. Capture it first`
                    : g.rows[s.flip].length >= RULE.laneMax
                      ? 'That row is full'
                      : 'That deck is out of cards';
                })(),
        },
      ]);
    }
    if (s.act) {
      modal = null;
      shutVeil();
      return act([s.act, +s.u]);
    }
    if (s.do == 'close') return g ? close() : (shutVeil(), (modal = null));
    if (s.do == 'again') return toTitle();
    if (s.do == 'ls') {
      modal = null;
      shutVeil();
      return act(['l']);
    }
    if (s.do == 'quit') return toTitle();
    if (s.do == 'lsask') return lsAsk();
    if (s.do == 'endnow') {
      modal = null;
      shutVeil();
      showHero(false);
      return act(['e']);
    }
    if (s.do == 'sum0' || s.do == 'sum1') {
      sumOnly = s.do == 'sum1';
      ls.set('sum', sumOnly);
      return close();
    }
    if (
      watch &&
      !['skip', 'fast', 'bq', 'br', 'bj', 'bl', 'bm', 'strip', 'kit', 'sets', 'pdeck', 'pdis', 'hx', 'ev', 'tl'].includes(b.id) &&
      !s.do &&
      !s.p &&
      !s.pile
    )
      return;
    if (s.pile) return pileSheet(s.pile);
    if (s.p) return heroInfo(g.players[+s.p].hero.id, g.players[+s.p]);
    if (s.z == 'hero') {
      const q = watch ? g.me() : me();
      return heroInfo(q.hero.id, q);
    }
    if (s.z) {
      const p = me(),
        c = [...p.hand, ...p.places, ...p.weapons, ...p.armor, g.final, g.boss, ...Object.values(g.rows).flat()]
          .filter(Boolean)
          .find((c) => c.u == s.u);
      if (!c) return;
      const on = mine() && !watch && !p.dead && !g.ask.length;
      if (s.z == 'h') return read(c);
      // a second tap on the card you are looking at buys it, or hits it
      if (pickd && pickd.c == c) {
        if (s.z == 'm' && on && !lacks(p, c)) return act([D[c.id].h ? 'f' : 'b', c.u]);
        unpick();
        return draw();
      }
      info(c, s.z);
      const no = s.z == 'm' && on && lacks(p, c);
      if (no) nope(no, c);
      return;
    }
    if (b.id == 'put') {
      // never the tail of the tap that opened the card
      if (!reading() || performance.now() - readAt < 250) return;
      if (act(['p', pickd.c.u])) ls.set('howp', 1);
      return;
    }
    if (pickd) {
      unpick();
      draw();
    }
    switch (b.id) {
      case 'begin': {
        // nobody has played on this phone yet, and nothing was changed: the dealt first game
        if (firstEver() && sel.h == 'joan' && sel.n == 2 && sel.l == 0.6 && sel.f == 'any')
          return begin({ ...FIRST });
        const o = Object.keys(H)
          .filter((h) => h != sel.h)
          .sort(() => Math.random() - 0.5);
        return begin({
          t: taleFor(sel.h),
          s: (Math.random() * 1e9) | 0,
          l: sel.l,
          f: sel.f == 'any' ? FINAL[(Math.random() * FINAL.length) | 0] : sel.f,
          h: [sel.h, ...o.slice(0, sel.n)],
        });
      }
      case 'resume':
        return begin(ls.get('game'));
      case 'rules0':
      case 'br':
        return rules();
      case 'sets':
      case 'bj':
        return journal();
      case 'bq':
        hangNext();
        return open(
          '<h2>Leave this game?</h2><p>It stays saved, so you can continue it from the front page.</p><div class="acts"><button class="btn go" data-do="quit">Leave</button><button class="btn" data-do="close">Keep playing</button></div>',
        );
      case 'tl':
        return taleSheet(watch ? g.me() : me());
      case 'ev': {
        const x = g.riddle && X.find((o) => o.id == g.riddle);
        return open(
          `${g.ev ? `<h2>${g.ev.n}</h2><p style="font-size:18px">${tx(g.ev.x)}</p><p>Things like this happen in every round after the second.</p>` : ''}${x ? `<h3>This round's riddle</h3><p style="font-size:18px">${x.h}</p><p>The first player to solve it this round gets 3 points instead of 1. Both halves are in this game somewhere.</p>` : ''}<div class="acts"><button class="btn" data-do="close">Back</button></div>`,
        );
      }
      case 'strip':
      case 'kit':
        showHero(true);
        cue();
        return;
      case 'pdeck':
        return pileSheet('deck');
      case 'pdis':
        return pileSheet('dis');
      case 'hx':
        showHero(false);
        cue();
        return;
      case 'end': {
        const p = me(),
          inc = g.incoming(p);
        if (!p.dead && !p.T.ls && inc.n >= p.life)
          return open(
            `<h2>${H[p.hero.id].n} may not survive</h2><p>${inc.n} damage is coming and you have ${p.life} life.</p>${inc.l.map((e) => `<div class="ln hit">${e[0]} hits you for ${e[1]}</div>`).join('')}<p>Capture one of them, put on armor or heal first. If you can't, a Last Stand costs no points.</p><div class="acts"><button class="btn go" data-do="close">Keep playing</button><button class="btn" data-do="endnow">End turn anyway</button></div>`,
          );
        showHero(false);
        return act(['e']);
      }
      case 'all':
      case 'basic':
        auto = b.id;
        return run();
      case 'ls':
        return lsAsk();
      case 'bm':
        return open(
          `<h2>Menu</h2><p>This game leans on ${g.threads.map((t) => chip(t)).join(' ')}</p><p>Round ${g.round}. The final boss comes by round ${RULE.finalRound}. Threat is ${Math.round(g.threat())}, and enemies toughen as it climbs.</p><div class="opts"><button id="bj"><b>What's working</b>Cards that react to each other, and your sets.</button><button id="bl"><b>What happened last round</b></button><button data-do="mute"><b>Sound: ${SND.muted ? 'off' : 'on'}</b></button><button data-tog="anim"><b>Animations: ${optOn('anim') ? 'on' : 'off'}</b>Off is for when you know the cards. Everything just happens.</button><button data-tog="zoom"><b>Enemy close-ups: ${optOn('zoom') ? 'on' : 'off'}</b>Only the final boss and enemies that get worse every round.</button><button data-tog="dice"><b>Throw the dice yourself: ${optOn('dice') ? 'on' : 'off'}</b></button><button id="br"><b>How to play</b>The rules, in short.</button><button data-do="sum0"><b>Watch rival turns${sumOnly ? '' : ' (on)'}</b>See each card and attack happen.</button><button data-do="sum1"><b>Summary only${sumOnly ? ' (on)' : ''}</b>Jump straight to a short list.</button><button id="bq"><b>Leave this game</b>It stays saved.</button></div><div class="acts"><button class="btn" data-do="close">Back</button></div>`,
        );
      case 'skip':
        hush = true;
        cut();
        showing && showing();
        return;
      case 'fast':
        fast = !fast;
        ls.set('fast', fast);
        FX.rate = fast ? 1.7 : 1;
        return draw();
      case 'bl': {
        const l = lastNews.filter((e) => e.k != 'block' || e.p == 0);
        return open(
          `<h2>Last round</h2>${l.map((e) => `<div class="ln ${e.k == 'hero' ? '' : e.k}">${e.p < 0 ? '' : e.p == 0 ? 'You ' : g.players[e.p].n + ' '}${e.s}</div>`).join('') || '<p>Nothing yet.</p>'}<div class="acts"><button class="btn" data-do="close">Back</button></div>`,
        );
      }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key == 'Escape' && pickd) {
      unpick();
      draw();
    } else if (e.key == 'Escape' && modal && !['ask', 'over'].includes(modal)) g ? close() : (shutVeil(), (modal = null));
  });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ game: g && !g.over ? rec : null }));
  const go = (d) => {
    home();
    if (d && d.game && SAME.includes(d.game.v)) begin(d.game);
  };
  hot?.ready ? hot.ready(go) : go(hot?.data);
  window.__t = {
    get g() {
      return g;
    },
    draw,
    reveal,
    get busy() {
      return !!(stage || flow || watch);
    },
  };
}
