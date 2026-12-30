{
  const $ = (i) => document.getElementById(i),
    ic = (k) => `<svg viewBox="0 0 512 512" aria-hidden="true">${IC[k] || ''}</svg>`,
    V = 'v21',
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
  function card(c, o = {}) {
    const fresh = o.z == 'm' && !shown.has(c.u);
    if (o.z == 'm') shown.add(c.u);
    const d = D[c.id],
      foe = !!d.h && !o.own;
    return `<button class="card ${fresh ? 'new ' : ''}${foe ? 'foe ' : ''}${d.k == 'boss' ? 'boss ' : ''}${!foe && d.c >= 7 ? 'leg ' : ''}${o.can ? 'can ' : ''}${o.glow || ''}" data-u="${c.u}" data-z="${o.z || ''}"><div class="art b${d.t}">${ic(d.i)}</div>${(o.z == 'm' || o.z == 'h') && g && g.players[0].ch < 3 && taleFit(g.players[0].tale, c.id) ? '<span class="bk" title="Fits your tale"></span>' : ''}<div class="nm">${o.z == 'm' && d.n.length > 13 && innerHeight <= 700 ? d.n.replace(/^The /, '') : d.n}</div><div class="sub">${foe ? `<span class="ht">Hits ${g.hits(c, me())} · ${worth(c)}pt</span><br>` : ''}${foe && !d.mn && angry(c) ? '<b class="mn ang">Angry!</b>' : ''}${foe && d.mn ? `<b class="mn ${angry(c) ? 'ang' : ''}">${g && g.grows(c) ? g.grows(c).join(' ') + ' next' : (angry(c) ? 'Angry! ' : '') + d.mn}${c.fuse ? ' ' + c.fuse : ''}${c.tag ? ' ' + c.tag : ''}${c.held && c.held.length ? ' ' + c.held.length : ''}${c.bank ? ' ' + Object.values(c.bank).reduce((a, b) => a + b, 0) : ''}</b>` : ''}${d.tags.length ? `<span class="tgs">${d.tags.map((t) => (o.z ? ti(t) : chip(t))).join('')}</span>` : ''}</div>${o.rib ? `<div class="rib ${o.dimrib ? 'sec' : ''}" ${o.ribc ? `style="background:${o.ribc};color:#fff"` : ''}>${o.rib}</div>` : foe && c.mk && c.mk[0] ? `<div class="rib" style="background:#fff">Your marks +${c.mk[0]}</div>` : ''}<span class="c ${!foe && d.c >= 7 ? 't7' : !foe && d.c >= 5 ? 't5' : ''}">${foe ? g.hp(c) : (o.cost ?? '')}</span>${foe ? '' : `<span class="q">${d.a ? 'Atk ' + d.a : d.d ? 'Def ' + d.d : d.k == 'place' ? 'Stays' : '+' + (d.p || 0)}</span>`}</button>`.replace(
      /<span class="c[^"]*"><\/span>/,
      '',
    );
  }
  function draw() {
    const p = watch ? g.me() : me(),
      on = !watch && mine() && !p.dead;
    const mx = Math.max(...g.players.map((q) => q.points)),
      R = (c) => {
        if (!pickd)
          return on && D[c.id].h && g.canFight(p, c) && !D[c.id].fin && g.boss != c ? { rib: 'Can beat', ribc: '#d3202f', glow: '' } : { glow: '' };
        if (c == pickd.c) return { glow: 'pick' };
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
          `<button id="w${q.i}" class="who ${watch && g.turn == q.i ? 'now' : ''} ${q.points == mx && mx ? 'lead' : ''} ${q.dead ? 'dead' : ''}" data-p="${q.i}">${ic(H[q.hero.id].i)}<b>${q.points} <small style="font-size:14px;font-weight:600">${q.dead ? 'fell' : '♥' + q.life}</small></b><span>${q.n}</span></button>`,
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
          `<div class="lane"><button class="lb b${t} ${on && g.canFlip(p, t) ? 'can' : ''}" data-flip="${t}" aria-label="Flip a ${TN[t]} card">${on && g.canFlip(p, t) ? `Flip ${TN[t]}` : TN[t]} ${g.decks[t].length}</button><div class="lc">${g.rows[t].map((c) => card(c, { ...R(c), z: 'm', cost: g.price(p, c), can: on && (D[c.id].h ? g.canFight(p, c) : !g.cantBuy(p) && g.price(p, c) <= p.T.pow) })).join('')}</div></div>`,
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
        e.innerHTML = `<button class="bbar ${can ? 'can' : ''} ${B.rest ? 'rest' : ''} ${q.glow || ''}" data-u="${B.u}" data-z="m"><span class="ba b${d.t}">${ic(d.i)}<span class="hpb">${g.hp(B)}</span></span><span><b class="t">${d.n}</b><span class="l ${hot ? 'hot' : ''} ${fin ? 'two' : ''}">${fin ? `Beat it in ${g.doom} round${g.doom == 1 ? '' : 's'} or everybody loses. Weak to ${TN[g.weak]} now.` : B.rest ? 'Beaten. Back next round.' : hot ? `Hits for ${g.hits(B, me())} next round` : `${d.mn}${B.tag ? ' ' + B.tag : ''}`}</span></span>${fin ? '' : `<span class="pz">Win<span class="b${w.t}" style="color:var(--cream)">${ic(w.i)}</span></span>`}</button>`;
      }
    }
    $('hb').textContent = 'Your hero';
    $('sets').hidden = watch || !p.play.length;
    if (!watch) {
      const m = Object.entries(g.tagCount(p))
          .sort((a, b) => b[1] - a[1])
          .slice(0, innerWidth < 370 ? 3 : 4),
        W = p.play.filter((c) => D[c.id].ear || (D[c.id].w && /whenever/i.test(D[c.id].x || '')));
      $('sets').innerHTML =
        '<i>Sets</i>' +
        m
          .map(
            ([t, n]) =>
              `<span class="s ${n > 4 ? 'big' : n > 2 ? 'on' : ''}">${ic(TI[t]).replace('<svg', `<svg style="background:${TC[t]}"`)}${n}/${n > 2 ? 5 : 3}</span>`,
          )
          .join('') +
        (W.length
          ? '<span class="bar"></span>' +
            W.slice(-6)
              .map((c) => `<span class="w b${D[c.id].t}">${ic(D[c.id].i)}</span>`)
              .join('')
          : '');
    }
    $('tray').classList.toggle('min', !watch && !p.hand.length);
    mineRow();
    $('hand').innerHTML = watch
      ? p.play.map((c) => card(c, { own: 1 })).join('') || '<span style="grid-column:1/-1">Nothing yet.</span>'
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
        $('peek').style.bottom = h - 1 + 'px';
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
            ? `<button class="g ${w ? 'w' : 'd'} ${R(c).glow == 'dim' ? 'dimd' : R(c).glow}" data-u="${c.u}" data-z="g"><span class="ic b${D[c.id].t}">${ic(D[c.id].i)}</span><b class="hi ${i == 0 ? 'dim' : ''}">${w ? D[c.id].a : D[c.id].d}</b><b class="lo ${i == 0 ? '' : 'dim'}">${w ? D[c.id].a : D[c.id].d}</b><span class="t">${D[c.id].n}</span>${rb(c)}</button>`
            : `<div class="g e">${w ? 'Weapon' : 'Armor'}</div>`;
      const h = H[p.hero.id],
        hs = g.hero(p),
        nw = Math.max(g.slots(p, 'weapon'), p.weapons.length),
        na = Math.max(g.slots(p, 'armor'), p.armor.length),
        nx = RULE.lvl[p.lvl];
      $('board').innerHTML =
        `<div class="slot">${[...Array(nw)].map((_, i) => G(p.weapons[i], 1, i)).join('')}</div><button class="hero" data-z="hero"><span class="ic b${h.t}">${ic(h.i)}</span><b class="A">${hs.a}</b><b class="B">${hs.d}</b><span class="t">${h.n}<span style="font-weight:500">${p.dead ? 'Fallen' : `${p.life} of ${hs.l} life`}</span><span class="lvl">${p.lvl < 3 ? `Level ${p.lvl} · ${nx - p.xp} XP to go` : 'Level 3'}</span></span></button><div class="slot">${[...Array(na)].map((_, i) => G(p.armor[i], 0, i)).join('')}</div>`;
      $('sum').innerHTML = `<span>Attack ${p.dead ? 0 : g.attackBase(p)}</span><span>Defense ${p.dead ? 0 : g.defense(p)}</span>`;
      $('places').innerHTML =
        p.places.map((c) => `<button class="b${D[c.id].t}" data-u="${c.u}" data-z="g">${ic(D[c.id].i)}${D[c.id].n}${rb(c)}</button>`).join('') ||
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
    if (modal || watch || diceOn) return;
    if (g.over) return overSheet();
    if (g.ask.length && !g.ask[0].p.bot) askSheet();
  }
  let pickd = null,
    auto = null;
  const BASIC = ['grease', 'bad', 'stick', 'lid'];
  // plays cards one by one: gear and set-up cards first. Pauses for a question, then carries on.
  function run() {
    let n = 0;
    while (auto && !diceOn && n++ < 60) {
      const p = me();
      if (!mine() || p.dead) {
        auto = null;
        break;
      }
      if (g.ask.length) {
        if (auto == 'basic' && g.ask[0].want == 'swap') {
          act(['a', -1]);
          continue;
        }
        return;
      }
      const l = p.hand
        .filter((c) => auto == 'all' || BASIC.includes(c.id))
        .sort((a, b) => isGear(b.id) - isGear(a.id) || Bot.order(a) - Bot.order(b));
      if (!l.length || !act(['p', l[0].u])) {
        if (l.length && g.cantPlay(p)) toast([{ s: g.cantPlay(p) }]);
        auto = null;
        break;
      }
    }
  }

  // what playing this card would set off right now
  function wouldCombo(p, c) {
    const n = g.stir(p, c).length;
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
    hermit: 'One of the largest living things on Earth is a fungus in Oregon. It covers more than three square miles, almost all of it underground.',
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
      'The oldest known European sword-fighting manual, from around 1300, shows a priest training students. One of them is a woman named Walpurgis.',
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
    wereh: 'The word "lycanthrope" goes back to Lycaon, a king who served Zeus human flesh to test him. Zeus turned him into a wolf.',
    druidh: 'Training could take 20 years, and they refused to write any of it down. Most of what we know was written by the Romans who fought them.',
    beasth: 'In 1252, the King of England kept a polar bear at the Tower of London. It wore a long rope so it could fish in the Thames.',
    genghis: 'He ran a pony express across Asia, with fresh horses waiting at every station. A message could cover more than 100 miles in a day.',
    nemoh: '"Nemo" is Latin for "nobody." Readers had to wait for a second book to find out who he really was.',
    frankh: 'The author was 18 when she started writing him, on a rainy vacation, during a contest to see who could tell the best ghost story.',
    cowboy:
      'Many towns in the Old West made you hand over your guns when you arrived. The shootout at the O.K. Corral started over exactly that rule.',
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
    algo: "A 1966 program just repeated people's words back as questions. The inventor's own secretary asked him to leave the room so she could talk to it in private.",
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
    kidking: "King Charles VI of France sometimes believed he was made of glass. He had iron rods sewn into his clothes so he wouldn't break.",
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
    modal = m;
    $('sheet').innerHTML = html;
    $('veil').hidden = false;
    $('sheet').scrollTop = 0;
    const b = $('sheet').querySelector('button');
    b && b.focus({ preventScroll: true });
  }
  function close() {
    modal = null;
    $('veil').hidden = true;
    if (g) draw();
  }
  function toast(l) {
    for (const e of l) {
      const d = document.createElement('div');
      d.textContent = e.s;
      if (['hit', 'die'].includes(e.k)) d.className = 'bad';
      $('toast').append(d);
      while ($('toast').children.length > 3) $('toast').firstChild.remove();
      setTimeout(() => d.remove(), 2600 + e.s.length * 22);
    }
  }
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  function news() {
    const l = g.log.slice(seen);
    seen = g.log.length;
    return l;
  }
  function learn() {}
  function act(a) {
    if (watch) return false;
    const tgt = a[0] == 'f' && !quiet && [g.final, g.boss, ...Object.values(g.rows).flat()].filter(Boolean).find((c) => c.u == a[1]);
    const bc =
        a[0] == 'b' &&
        !quiet &&
        Object.values(g.rows)
          .flat()
          .find((c) => c.u == a[1]),
      buyAt = bc ? { c: bc, r: at(`[data-u="${bc.u}"]`) } : null;
    if (diceOn) return false;
    if (tgt) {
      const p = me();
      attackFx(p, tgt);
    }
    unpick(); // every move goes through here so a saved game can be replayed
    const p = me();
    let ok = false;
    const by = (l, u) => l.find((c) => c.u == u),
      mk = () => [g.final, g.boss, ...Object.values(g.rows).flat()].filter(Boolean);
    if (a[0] == 'p') {
      const c = by(p.hand, a[1]);
      ok = c && g.play(p, c);
    }
    if (a[0] == 'b') {
      const c = by(mk(), a[1]);
      ok = c && g.buy(p, c);
    }
    if (a[0] == 'f') {
      const c = by(mk(), a[1]);
      ok = c && g.fight(p, c);
    }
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
        rivals().then(() => {
          if (g && !g.over) save();
        });
        return true;
      }
    }
    if (!ok) return false;
    rec.a.push(a);
    learn();
    save();
    const rolls = g.rolls.splice(0),
      trig = g.trig.splice(0).filter((t) => t.p == 0);
    if (quiet) return true;
    feed(trig);
    if (buyAt) fly(D[buyAt.c.id].i, D[buyAt.c.id].t, buyAt.r, at('#pdis'), 0, 520);
    if (rolls.length && a[0] != 'e' && optOn('dice')) {
      const G = g,
        t = [...g.players[0].play].pop();
      diceOn = true;
      throwDice(rolls, t ? D[t.id].n : 'Roll').then(() => {
        if (g !== G) return;
        const l = news()
          .filter((e) => e.p == 0 && ['combo', 'die', 'life', 'kill', 'hit', 'block'].includes(e.k))
          .map((e) => ({ s: cap(e.s), k: e.k }));
        toast(l);
        draw();
        run();
      });
      return true;
    }
    if (a[0] != 'e') {
      const l = news()
        .filter((e) => e.p == 0 && ['combo', 'die', 'life', 'kill', 'hit', 'block'].includes(e.k))
        .map((e) => ({ s: cap(e.s), k: e.k }));
      toast(l);
      draw();
      meet();
    } else recap();
    return true;
  }
  let trayMin = false;
  let watch = false,
    fast = ls.get('fast') || false,
    sumOnly = ls.get('sum') || false,
    hush = false,
    lastNews = [];
  const nap = (t) => new Promise((k) => setTimeout(k, hush ? 0 : fast ? t * 0.45 : t)),
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    at = (q) => document.querySelector(q)?.getBoundingClientRect();
  // simple motion for now: a token flies from one place to another, and numbers pop
  function fly(icon, col, from, to, back, ms = 420) {
    if (!from || !to || hush || calm || !document.body.animate) return;
    const e = document.createElement('div'),
      z = 46;
    e.className = 'fly b' + col;
    e.innerHTML = ic(icon);
    e.style.cssText = `width:${z}px;height:${z}px;left:${from.left + from.width / 2 - z / 2}px;top:${from.top + from.height / 2 - z / 2}px`;
    document.body.append(e);
    const x = to.left + to.width / 2 - from.left - from.width / 2,
      y = to.top + to.height / 2 - from.top - from.height / 2,
      k = [{ transform: 'none' }, { transform: `translate(${x}px,${y}px) scale(1.35)`, offset: back ? 0.5 : 0.85 }];
    k.push(back ? { transform: 'none' } : { transform: `translate(${x}px,${y}px) scale(.6)`, opacity: 0.2 });
    e.animate(k, { duration: fast ? ms * 0.6 : ms, easing: 'ease-in' }).onfinish = () => e.remove();
    setTimeout(() => e.remove(), 1200);
  }
  function pop(t, r) {
    if (!r || hush || calm) return;
    const e = document.createElement('div');
    e.className = 'pop';
    e.textContent = t;
    e.style.left = r.left + r.width / 2 - 14 + 'px';
    e.style.top = r.top + r.height / 2 - 14 + 'px';
    document.body.append(e);
    e.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.3)', offset: 0.3 }, { transform: 'translateY(-26px)', opacity: 0 }], {
      duration: 900,
    }).onfinish = () => e.remove();
    setTimeout(() => e.remove(), 1400);
  }
  function shake(q) {
    const e = document.querySelector(q);
    if (e && !hush && !calm)
      e.animate(
        [0, -7, 7, -5, 5, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 320 },
      );
  }
  // hero and weapons hit the target together
  function attackFx(p, c) {
    const to = at(`[data-u="${c.u}"]`),
      from = at('#w' + p.i),
      h = H[p.hero.id];
    fly(h.i, h.t, from, to, 1, 520);
    p.weapons.forEach((w, i) => setTimeout(() => fly(D[w.id].i, D[w.id].t, from, to, 1, 460), 90 * (i + 1)));
    setTimeout(() => shake(`[data-u="${c.u}"]`), 260);
  }
  let feedN = 0,
    feedT = 0; // every reaction pops up beside your hand, one after another, and never stops you
  function feed(l) {
    if (!l.length || hush || g.over) return;
    let e = $('feed');
    if (!e) {
      e = document.createElement('div');
      e.id = 'feed';
      document.body.append(e);
    }
    const h = at('#hrow');
    e.style.bottom = innerHeight - (h ? h.top : 400) + 8 + 'px';
    feedN += l.length;
    const sum = {};
    for (const t of l) {
      const k = t.id + t.s;
      (sum[k] = sum[k] || { ...t, n: 0 }).n++;
    }
    Object.values(sum)
      .sort((a, b) => b.n - a.n)
      .slice(0, 3)
      .forEach((t, i) =>
        setTimeout(() => {
          const o = D[t.id] || H[t.id];
          if (!o) return;
          const d = document.createElement('div');
          d.innerHTML = `<span class="b${o.t}">${ic(o.i)}</span>${cap(t.s)}${t.n > 1 ? ' ×' + t.n : ''}`;
          e.append(d);
          while (e.children.length > 3) e.firstChild.remove();
          if (!calm && d.animate)
            d.animate(
              [
                { transform: 'translateX(60px) scale(.8)', opacity: 0 },
                { transform: 'translateX(-6px) scale(1.05)', opacity: 1, offset: 0.7 },
                { transform: 'none' },
              ],
              { duration: 240 },
            );
          setTimeout(() => d.remove(), 1700);
        }, i * 130),
      );
    clearTimeout(feedT);
    feedT = setTimeout(
      () => {
        if (feedN > 4) {
          const d = document.createElement('div');
          d.className = 'n';
          d.textContent = `${feedN} reactions!`;
          e.append(d);
          if (!calm && d.animate)
            d.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.15)', opacity: 1, offset: 0.6 }, { transform: 'none' }], {
              duration: 320,
            });
          setTimeout(() => d.remove(), 1800);
        }
        feedN = 0;
      },
      Math.min(900, l.length * 130 + 200),
    );
  }
  const foeCard = (n) => [g.final, g.boss, ...Object.values(g.rows).flat()].filter(Boolean).find((c) => D[c.id].n == n);
  async function tell(l) {
    for (const e of l) {
      if (hush || !g) return;
      if (['play', 'flipped', 'gear'].includes(e.k) && e.p == 0) continue;
      const w = e.p < 0 ? '' : e.p == 0 ? 'You ' : g.players[e.p].n + ' ';
      $('cap').textContent = w ? w + e.s : e.s;
      const m = e.k == 'hit' && e.s.match(/^took (\d+) from (.+?)(\.|$)/);
      if (m) {
        const c = foeCard(m[2]),
          a = c && at(`[data-u="${c.u}"]`),
          b = at('#w' + e.p);
        if (c) fly(D[c.id].i, D[c.id].t, a, b, 1, 380);
        setTimeout(() => {
          pop('-' + m[1], b);
          shake('#w' + e.p);
        }, 200);
        await nap(620);
      } else if (e.k == 'block') {
        pop('Block', at('#w' + e.p));
        await nap(420);
      } else await nap(e.k == 'combo' || e.k == 'kill' || e.k == 'die' || e.p < 0 ? 1050 : e.s.startsWith('played') ? 0 : 560);
    }
  }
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
    $('toast').innerHTML = '';
    hush = false;
    let start = g.log.length;
    scrollTo(0, 0);
    const all = [];
    const grab = () => {
      const l = news();
      all.push(...l);
      return l;
    };
    draw();
    await tell(grab());
    await meet();
    while (g === G && !g.over && g.turn != 0) {
      const p = g.me();
      let n = 0;
      draw();
      $('cap').textContent = `${p.n}'s turn`;
      await nap(500);
      while (g === G && !g.over && !p.dead && n++ < 200) {
        const o = Bot.choose(g, p);
        if (!o) break;
        const q = o.c && `[data-u="${o.c.u}"]`;
        if (!hush) {
          if (o.a == 'f') {
            const e = document.querySelector(q);
            e && e.classList.add('next');
            $('cap').textContent = `${p.n} attacks ${D[o.c.id].n}`;
            await nap(520);
            attackFx(p, o.c);
            await nap(620);
          } else if (o.a == 'b') {
            const e = document.querySelector(q);
            e && e.classList.add('next');
            await nap(330);
            fly(D[o.c.id].i, D[o.c.id].t, at(q), at('#w' + p.i), 0);
          }
        }
        if (g !== G) return;
        if (!Bot.do(g, p, o)) break;
        const l = grab();
        if (!hush) {
          draw();
          if (o.a == 'p') {
            $('cap').textContent = `${p.n} played ${D[o.c.id].n}`;
            await nap(300);
          }
          await tell(l.filter((e) => e.k != 'play'));
          await meet();
        }
      }
      if (g !== G) return;
      if (!g.over) {
        g.endTurn();
        const l = grab();
        if (!hush) {
          draw();
          await tell(l);
          await meet();
        }
      }
    }
    if (g !== G) return;
    watch = false;
    lastNews = all;
    $('toast').innerHTML = '';
    draw();
    g.rolls.length = g.trig.length = 0;
    if (!g.over) {
      if (hush) recap(all);
      meet(2);
    }
    hush = false;
  }
  function recap(given) {
    $('toast').innerHTML = '';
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
  }
  function info(c, z) {
    pickd = { c, z };
    draw();
    peek();
    document.querySelector(`[data-u="${c.u}"]`)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }
  function unpick() {
    if (!pickd) return;
    pickd = null;
    $('peek').hidden = true;
    document.body.classList.remove('pk');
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
    el.innerHTML = `<span class="hi b${h.t}">${ic(h.i)}</span><span class="nmx"><span class="hpn">${p.dead ? 0 : p.life}<small>/${hs.l} life</small></span><span class="ad">${at} atk, ${df} def</span><span class="cm">${p.dead ? 'Fallen' : fat ? `${inc.n} will kill you` : inc.n ? `${inc.n} coming` : low ? 'Low life' : p.shield ? `${p.shield} shield${p.shield > 1 ? 's' : ''}` : h.n}</span></span>`;
    const c = (o, i) => (o ? `<span class="b${D[o.id].t}" title="${D[o.id].n}">${ic(D[o.id].i)}</span>` : `<span class="e">${ic(i)}</span>`),
      n = Math.max(2, p.weapons.length, p.armor.length, p.places.length);
    let k = '';
    for (let i = 0; i < Math.min(n, 3); i++) k += c(p.weapons[i], 'broadsword') + c(p.armor[i], 'shield') + c(p.places[i], 'castle');
    $('kit').innerHTML = k;
    $('kit').setAttribute('aria-label', `Weapons ${p.weapons.length} of 2, armor ${p.armor.length} of 2, places ${p.places.length} of 2`);
    const t = p.discard[p.discard.length - 1],
      hot = mine() && p.hand.some((c) => /from your discard/.test(D[c.id].x || ''));
    $('pdeck').innerHTML = `<span>${ic('card-draw')}<b>${p.deck.length}</b></span>Deck`;
    $('pdis').className = 'pile' + (hot ? ' hot' : '');
    $('pdis').innerHTML = `<span ${t ? `class="b${D[t.id].t}"` : ''}>${ic(t ? D[t.id].i : 'card-discard')}<b>${p.discard.length}</b></span>Discard`;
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
            return `<div class="pl"><span class="a b${d.t}">${ic(d.i)}</span><span><b>${d.n}${n > 1 ? ' ×' + n : ''}</b>${v}${tx(d.x || '')} ${d.tags.map((t) => chip(t)).join(' ')}</span></div>`;
          })
          .join('');
      },
      dis = k == 'dis',
      l = dis ? p.discard : p.deck;
    open(
      `<h2>${dis ? 'Your discard pile' : 'Your deck'}: ${l.length}</h2><p>${dis ? 'Cards you buy land here. When your deck runs out, this pile gets shuffled and becomes your new deck.' : 'These are still to come. You draw 5 each turn. The order is a secret.'}</p>${row(l) || '<p><b>Empty right now.</b></p>'}<div class="acts"><button class="btn" data-pile="${dis ? 'deck' : 'dis'}">See ${dis ? 'deck' : 'discard'} (${dis ? p.deck.length : p.discard.length})</button><button class="btn go" data-do="close">Back</button></div>`,
    );
  }
  // ---- close-ups. Anything with a power gets shown big once, so nobody is surprised by it later
  let met = new Set(),
    metK = new Set(),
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
  const optOn = (k) => ls.get(k) !== false;
  function metAll() {
    for (const c of foesUp()) met.add(c.u);
  }
  async function meet() {
    if (!g) return;
    const G = g,
      l = foesUp().filter((c) => !met.has(c.u));
    metAll();
    if (!optOn('zoom')) return;
    const c = l.find((c) => D[c.id].fin) || l.find((c) => g.grows(c) && !metK.has(kindOf(c)));
    if (c && g === G) await reveal(c);
  }
  function reveal(c) {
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
      e.innerHTML = `<span class="tc"><span class="ta b${d.t}">${ic(d.i)}<span class="kd">${d.fin ? 'Final boss' : 'Gets worse every round'}</span></span><h2>${d.n}</h2><span class="sr"><span class="r"><b>${g.hp(c)}</b>health</span><span class="r"><b>${h}</b>hits for</span><span><b>${worth(c)}</b>points</span></span><p>${d.mn ? `<b>${d.mn}.</b> ${d.mt}` : ''}</p><p style="font-size:15px;opacity:.85">${p.dead ? '' : h > df ? `After your armor, each hit costs you ${h - df} life.` : 'Your armor stops its hits, for now.'}</p><span class="ok">Got it</span></span>`;
      document.body.append(e);
      const t = e.firstChild;
      let over = false;
      const end = () => {
        if (over) return;
        over = true;
        showing = null;
        e.remove();
        done();
      };
      showing = end;
      if (!calm && t.animate) {
        const r = t.getBoundingClientRect(),
          x = from ? from.left + from.width / 2 - r.left - r.width / 2 : 0,
          y = from ? from.top + from.height / 2 - r.top - r.height / 2 : 0;
        t.animate(
          [
            { transform: `translate(${x}px,${y}px) scale(.22)`, opacity: 0.3 },
            { transform: 'scale(1.07)', opacity: 1, offset: 0.7 },
            { transform: 'none' },
          ],
          { duration: 480, easing: 'cubic-bezier(.2,.8,.3,1)' },
        );
        if (first) navigator.vibrate?.(35);
      }
      e.onclick = (v) => {
        v.stopPropagation();
        end();
      };
      if (!d.fin) setTimeout(end, 3200);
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
        e.remove();
        diceOn = false;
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
      if (e.target.id == 'cx') {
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
      `<div class="back b${d.t}"><div class="bi">${ic(d.i)}</div><h2><span>${d.n}</span></h2><p>${FACT[c.id]}</p><div class="bb"><button data-do="flip" class="fl">Back to the card</button><button data-do="unpick" class="fl">Close</button></div></div>`;
  }
  function peek() {
    if (pickd.back) return peekBack();
    const { c, z } = pickd,
      d = D[c.id],
      p = me(),
      on = mine() && !p.dead && !g.ask.length,
      foe = !!d.h;
    let b = '',
      why = '';
    if (z == 'h' && on && g.cantPlay(p)) why = `<p><b>${g.cantPlay(p)}</b></p>`;
    else if (z == 'h' && on) b = `<button class="btn go" data-act="p" data-u="${c.u}">${d.a || d.d ? 'Equip it' : 'Play it'}</button>`;
    if (z == 'm' && foe) {
      const q = g.need(p, c),
        h = on ? q.total : 0;
      const bl = on ? g.blocked(p, c) : '';
      why = on
        ? `<p>${bl ? `<b>${bl}</b><br>` : ''}<b>${D[c.id].fin ? `You would hit for ${h}. ${q.hp} left:` : `You have ${h} of ${q.hp}:`}</b> ${p.T.str} attack, ${p.T.pow} power${q.wheel ? (D[c.id].fin ? `, ${q.wheel} from ${TN[g.weak]} cards you played` : `, ${q.wheel} from ${TN[g.weakTo(d.t)]} beating ${TN[d.t]}`) : ''}${q.marks ? `, ${q.marks} from your marks` : ''}${q.bonus + (q.wary || 0) + (q.pen || 0) - q.wheel - q.marks ? `, ${q.bonus + (q.wary || 0) + (q.pen || 0) - q.wheel - q.marks} from ${c.id == 'kidking' ? 'other bonuses' : 'your weapons'}` : ''}${q.wary ? `, minus ${q.wary} because you've beaten bosses before and they know your tricks` : ''}${q.pen ? `, minus ${q.pen} from its power` : ''}</p>`
        : '';
      if (on && g.canFight(p, c))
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
      else if (on && g.canLS(p) && c.id != 'nemeanb' && !g.blocked(p, c) && h + g.attackBase(p) + (H[p.hero.id].ls || 0) >= q.hp) {
        why += '<p>A Last Stand would do it, but your hero dies after.</p>';
        b = '<button class="btn" data-do="lsask">Last Stand</button>';
      }
    }
    if (c == g.boss && foe) {
      const L = LOOT[c.id],
        w = D[L[c.form]],
        aw = w.a ? w.a + ' attack. ' : w.d ? w.d + ' defense. ' : w.p ? '+' + w.p + ' power. ' : '';
      why =
        `<div class="win"><span class="a b${w.t}">${ic(w.i)}</span><span><b>Win ${w.n}</b><br>${aw}${tx(w.x || '')}</span></div><p>Card ${c.form + 1} of ${L.length} in this stack. ${g.bossHits(g.round + 1) ? 'It strikes next round.' : 'It strikes every other round.'}</p>` +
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
    if (z == 'h' && /from your discard/.test(d.x || ''))
      why += `<p><b>In your discard pile now:</b> ${[...new Set(p.discard.map((o) => D[o.id].n))].join(', ') || 'nothing. Buy something first and you could take it right back'}.</p>`;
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
    $('peek').hidden = false;
    $('peek').classList.toggle('up', z == 'h' || (z == 'm' && g.rows.L.includes(c)));
    document.body.classList.add('pk');
    $('peek').innerHTML =
      `<h2><span>${d.n}</span><span class="pb">${FACT[c.id] ? `<button data-do="flip" class="fl">Story</button>` : ''}<button data-do="unpick">Close</button></span></h2><div class="tags"><span class="b${d.t}">${d.c ? tier(d.c) + ' ' : ''}${d.fin ? 'Final' : TN[d.t]} ${KN[d.k].toLowerCase()}</span>${d.tags.map((t) => `<span style="background:${TC[t]}">${t}</span>`).join('')}</div><p style="font-size:17px">${foe && z == 'm' ? `<b>${g.hp(c)} health, hits for ${g.hits(c, me())}, worth ${worth(c)}${c.b ? ` with +${c.b} bounty` : ''}.</b> ${d.mn ? `<br><b>${d.mn}:</b> ${d.mt}${c.tag ? ` Right now he wants ${chip(c.tag)}.` : ''}${c.fuse ? ` ${c.fuse} round${c.fuse > 1 ? 's' : ''} left.` : ''}${c.held && c.held.length ? ` Holding: ${c.held.map((k) => D[k.id].n).join(', ')}.` : ''}<br>` : ''}${d.k == 'villain' && !CALM.includes(kindOf(c)) ? (angry(c) ? '<b>Angry:</b> strikes everyone every round.<br>' : `Turns angry ${RULE.angryAt - (c.age || 0) == 1 ? 'next round' : 'in 2 rounds'} if nobody captures it.<br>`) : ''}${d.k == 'villain' ? 'If you recruit it: ' : ''}` : ''}${d.a ? `${d.a} attack. ` : ''}${d.d ? `${d.d} defense. ` : ''}${d.p && d.k != 'boss' ? `+${d.p} power. ` : ''}${tx(d.x || '')}</p>${why}${b ? `<div class="acts" style="bottom:-12px;padding-bottom:12px;margin-bottom:-12px">${b}</div>` : ''}${w ? `<details id="cx" ${cxOpen ? 'open' : ''}><summary>Works with (${nice.length + (hw ? 1 : 0)})</summary>${w}</details>` : d.k == 'boss' ? '' : `<div class="why">None of your cards work with this yet.${d.tags.length ? ` Look for cards that mention ${d.tags.map((t) => chip(t)).join(' or ')}.` : ''}</div>`}`;
  }
  function heroInfo(id, q) {
    const h = H[id];
    open(
      `<div class="big"><div class="a b${h.t}">${ic(h.i)}</div><div><h2>${h.n}</h2><p>${TN[h.t]} hero. ${h.a} attack, ${h.d} defense, ${h.l} life</p></div></div><p style="font-size:18px">${tx(h.x)}</p>${FACT[id] ? `<div class="hist"><b>The story behind it</b><br>${FACT[id]}</div>` : ''}${q && !q.dead ? `<h3>Level ${q.lvl}</h3><p>${q.lvl < 3 ? `${q.xp} of ${RULE.lvl[q.lvl]} XP. Capturing gives 1 XP for a small villain, 2 for one with a power and 3 for a boss.` : 'As high as it goes.'} Level 2: +1 attack, +1 defense and a second attack every turn. Level 3: +1 and +1 again, and you choose a power.</p>` : ''}${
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
    const q = g.ask[0],
      l = q.list();
    unpick();
    if (q.want == 'swap') {
      const n = D[q.gear.id],
        p = q.p,
        wp = n.k == 'weapon',
        now = wp ? g.attackBase(p) : g.defense(p),
        v = (o) => (wp ? D[o.id].a : D[o.id].d),
        wd = wp ? 'attack' : 'defense',
        line = (o) => `${v(o)} ${wd}. ${tx(D[o.id].x)}`;
      return open(
        `<h2>You drew ${n.n}</h2><div class="big"><div class="a b${n.t}">${ic(n.i)}</div><div><p style="font-size:18px"><b>${v(q.gear)} ${wd}.</b> ${tx(n.x)}</p><p>Your ${n.k} slots are taken. Tap the piece you want to take off.</p></div></div><div class="opts">${l.map((o, i) => `<button data-ans="${i}" style="display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center"><span class="b${D[o.id].t}" style="color:var(--cream);border-radius:8px;padding:8px">${ic(D[o.id].i)}</span><span><b>Take off ${D[o.id].n}</b>${line(o)}<br>Your ${wd} goes from ${now} to <b style="display:inline;font-size:17px">${now - v(o) + v(q.gear)}</b>.</span></button>`).join('')}<button data-ans="-1"><b>Keep what I have</b>Trade ${n.n} in for +2 power this turn.</button></div><p>Whatever you take off goes to your discard pile, so you can draw it again.</p>`,
        'ask',
      );
    }
    if (q.want == 'mark')
      return open(
        `<h2>${q.title}</h2><p>Marks stay until it's captured, but the final boss shakes them off after one hit. Only yours help you.</p><div class="opts">${l
          .map((c, i) => {
            const n = g.need(q.p, c);
            return `<button data-ans="${i}" style="display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center"><span class="b${D[c.id].t}" style="color:var(--cream);border-radius:8px;padding:8px">${ic(D[c.id].i)}</span><span><b>${D[c.id].n}</b>You have ${n.total} of ${n.hp}. Worth ${worth(c)}${c.mk && c.mk[0] ? `. Marked +${c.mk[0]}` : ''}.</span></button>`;
          })
          .join('')}</div>`,
        'ask',
      );
    if (l[0].t)
      return open(
        `<h2>${q.title}</h2>${q.want == 'bet' ? '<p>A plain card is always a miss, and goes to your discard pile. Anything else stays on top, so you know what is coming.</p>' : ''}<div class="opts">${l.map((o, i) => `<button data-ans="${i}"><b>${o.t}</b>${tx(o.x)}</button>`).join('')}</div>`,
        'ask',
      );
    open(
      `<h2>${q.title}</h2>${q.title.startsWith('Send') ? '<p>Your old gear is in your discard pile. Your points and places are still yours.' + (q.p.nob ? '' : ' You draw 2 extra cards this turn.') + '</p>' : ''}<div class="${l[0].hero ? 'pick' : 'choose'}">${l.map((c, i) => (c.hero ? hp(c.id, `data-ans="${i}"`) : card(c, { own: 1 }).replace('data-u', `data-ans="${i}" data-u`))).join('')}</div>${
        l[0].hero
          ? ''
          : `<div style="margin-top:8px">${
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
  const hp = (id, a) =>
    `<button class="hpick" ${a}><div class="a b${H[id].t}">${ic(H[id].i)}</div><div><b>${H[id].n}</b>${TN[H[id].t]} · ${H[id].a} atk · ${H[id].d} def · ${H[id].l} life<br>${tx(H[id].x)}</div></button>`;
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
            return `<div class="pl"><span class="a b${d.t}">${ic(d.i)}</span><span><b>${d.n}</b>${tx(d.x || '')}${o.fz ? ` <b style="display:inline;font-size:15px">(${o.fz} of ${RULE.earMax} used)</b>` : ''}</span></div>`;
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
      `<h2>How to play</h2><p style="font-size:18px"><b>1.</b> Play your cards. They make power.<br><b>2.</b> Spend power to buy better cards.<br><b>3.</b> Attack an enemy when your attack plus power is at least its health. That number is in the red circle.<br><b>4.</b> End your turn. Your rivals go, then the enemies strike.</p><p><b>Most points wins, but only if somebody beats the final boss.</b> If nobody does, everybody loses.</p><p>That's enough to start. Tap a topic when you want more.</p><details class="fold"><summary>Buying</summary><p>Cards you buy go to your discard pile. When your deck runs out, that pile gets shuffled and becomes your deck, so everything you buy comes back around. A new card replaces the one you bought. If it's an enemy, it strikes everyone.</p><p>Once a turn, tap a deck's name to flip an extra card. If that's an enemy it hits only you, but it's worth 1 more point.</p></details><details class="fold"><summary>What stays out</summary><p>Two weapons, two pieces of armor and two places. They work every turn. The six little boxes next to your hero show what you have.</p><p>If your weapon or armor slots are full, you pick which piece comes off, or trade the new one in for 2 power. A third place pushes out your oldest. Anything that comes off goes to your discard pile.</p><p>Everything else is used once, then goes to your discard pile.</p></details><details class="fold"><summary>Attacking</summary><p>You get one swing a turn. Level 2 heroes get two, and some cards give more. Enemies you beat are worth points, and you can recruit them into your deck or scrap them for 2 cards or 2 power.</p><p>Wild beats Lore, Lore beats Forge, Forge beats Wild. Each card, weapon or hero of yours that beats the target adds 1, up to ${RULE.wheelMax}.</p></details><details class="fold"><summary>Building an engine</summary><p>Lots of cards react to things you do. One might say “whenever you play a Beast: draw a card.” Another says “whenever you draw a card: +1 power.” Put both to work and every Beast draws you a card and pays you a power.</p><p>There's no list of these to learn. Read what a card does, look for cards that react to it, and stack them up. Weapons, armor, places and heroes react every turn. Other cards react for the rest of the turn you play them, so play those first. Play all does that for you.</p><p>Tap a card and everything that works with it lights up. One card can go off up to ${RULE.earMax} times a turn. The cards you start your turn with don't count as drawing. Healing counts even at full life.</p></details><details class="fold"><summary>Sets</summary><p>Play 3 cards with the same tag in one turn and you get a bonus. Play 5 and you get a bigger one on top. The row under your hero counts them as you play. Tap that row to see what each tag gives, and everything that's working for you right now.</p></details><details class="fold"><summary>Enemies</summary><p>A villain strikes everyone when it turns up, except in round one. Leave it for two rounds and it gets angry and strikes every round. The orange words say what trouble it causes while it's out.</p><p>Some do more harm every round. A Loan Shark takes 1 point from everyone, then 2, then 3, and never stops. Get those first.</p><p>Villains gain a bounty of 1 point a round, up to ${RULE.bountyMax}. New ones arrive tougher as the game goes on.</p></details><details class="fold"><summary>Bosses</summary><p>One boss is always out. It bends the rules while it's there and strikes every other round. Beat it to win the card shown beside it. It rests a round, then comes back tougher with a new card, until its stack of 2 to 5 is gone. If nobody beats it for ${RULE.bored} rounds, it leaves.</p><p>So nobody can grab them all, every boss card you own makes bosses ${RULE.knowsYou} harder for you, and whoever beats a boss goes last next round.</p></details><details class="fold"><summary>Getting hit and falling</summary><p>Defense soaks up each hit. The line by your hero says what's coming. A shield blocks one whole hit, and you can hold ${RULE.shieldMax}.</p><p>If your hero falls you lose ${RULE.deathCost} points, your gear goes to your discard pile, and you send in a new hero with 2 extra cards. Nobody ever sits out.</p></details><details class="fold"><summary>Last Stand</summary><p>Add your hero and weapon attack a second time and swing once more. Your hero falls when the turn ends, but you lose no points. A hero has to live through two turns first, except against the final boss. Tap your hero to find it.</p></details><details class="fold"><summary>Leveling up</summary><p>Beating enemies gives your hero XP. Level 2 adds 1 attack, 1 defense and a second swing. Level 3 adds more and lets you choose a power. A new hero starts at level 1.</p></details><details class="fold"><summary>Your tale</summary><p>Your hero brings a story with three chapters, worth 2, 3 and 6 points. The cream button at the top shows the one you're on. The first draws you 2 cards, and the other two help you for the rest of the game. Cards with a gold bookmark fit it. You can ignore it and just play.</p></details><details class="fold"><summary>Events</summary><p>From round 3, something odd happens every round. It's in the yellow button. Tap it to read it.</p></details><details class="fold"><summary>The end</summary><p>The final boss arrives in round ${RULE.finalRound}. Every hit on it counts and scores 1 point per ${RULE.hitPer} damage, up to ${RULE.maxHit} a hit. The last hit scores ${RULE.blow} more. You have ${RULE.doom} rounds. A tie goes to whoever hurt it most.</p></details><details class="fold"><summary>Keeping it close</summary><p>From round ${RULE.catchFrom}, you start with 1 extra power for every ${RULE.behind} points you're behind, up to ${RULE.behindMax}. Enemies hit whoever is alone in first a little harder. Nobody can steal more than ${RULE.maxSteal} points in a turn, or draw more than ${RULE.maxDraw} extra cards.</p></details><details class="fold"><summary>Words on cards</summary><p><b>Mark:</b> adds 1 every time you attack that enemy.<br><b>Bet:</b> call Wild, Forge or Lore, then check your top card.<br><b>Chain:</b> works if the card you played just before shares a tag.<br><b>Save:</b> keep a card on top of your next hand.<br><b>Banish:</b> the card leaves the game.<br><b>Story:</b> tap a card, then Story, for the true story behind it.</p></details><div class="acts"><button class="btn go" data-do="close">Got it</button></div>`,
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
    open(
      `<h2>${!g.over.win ? 'It all came unraveled. Everybody loses.' : w ? 'You win!' : o[0].n + ' wins'}</h2>${g.over.win ? `<p>Only one fate holds, and it's ${w ? 'yours' : o[0].n + "'s"}.</p>` : ''}${tie && g.over.win ? `<p>It was a tie on points, so it goes to whoever did the most damage to ${D[g.finId].n}.</p>` : ''}${o.map((p) => `<div class="x"><b>${p.n}: ${p.points}</b>${p.dealt ? ` (${p.dealt} damage to ${D[g.finId].n})` : ''}<br>${p.captured.length} captured, ${p.fallen} hero${p.fallen == 1 ? '' : 'es'} lost<br>Points: ${p.capP || 0} from captures, ${p.finP || 0} from the final boss, ${p.taleP || 0} from the tale, ${((n) => (n < 0 ? `${-n} lost to thieves, falls and enemies` : `${n} from cards and thefts`))(p.points - (p.capP || 0) - (p.finP || 0) - (p.taleP || 0))}</div>`).join('')}${overTip(o)}<h3>The fate you wove</h3><p class="saga"><b>${TALES[mep.tale].n}.</b> ${mep.saga.join(' ')} ${!g.over.win ? `Nobody stopped ${low(D[g.finId].n)}. Every thread came loose, and none of this ever hap` : w ? `${D[g.finId].n} was beaten, and yours is the fate that held.` : `${D[g.finId].n} was beaten, but ${o[0].n}'s is the fate that held.`}</p><h3>Your game</h3><p>You finished ${nx[L.pl]}. Your biggest turn made ${mep.best || 0} power${mep.bestR ? ` in round ${mep.bestR}` : ''}${L.nt ? ', your best ever' : ''}.${L.nb ? ' That score is a new personal best.' : ''} You set off ${mep.combos || 0} combo${mep.combos == 1 ? '' : 's'}${big ? `, and the biggest card you owned was ${D[big.id].n}` : ''}.</p><p>${L.k.w} win${L.k.w == 1 ? '' : 's'} in ${L.k.g} game${L.k.g == 1 ? '' : 's'}${
        Object.keys(L.k.l).length
          ? ` (${Object.entries(L.k.l)
              .map(([a, b]) => `${b} on ${a}`)
              .join(', ')})`
          : ''
      }.</p><div class="acts"><button class="btn go" data-do="again">Play again</button></div>`,
      'over',
    );
  }
  function begin(r) {
    logged = null;
    watch = false;
    hush = false;
    met = new Set();
    metK = new Set();
    diceOn = false;
    rec = { v: V, s: r.s, h: r.h, l: r.l || 1, a: [] };
    rec.f = r.f || 'time';
    rec.t = r.t;
    tlast = '';
    g = Game(r.s, NAMES.slice(0, r.h.length), r.h, r.l || 1, rec.f, rec.t);
    seen = 0;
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
      draw();
      toast([{ s: `${H[me().hero.id].n} is yours. Play your cards and see what happens.` }]);
      if (g.turn != 0)
        rivals().then(() => {
          if (sumOnly) recap();
        });
      else meet();
    }
    scrollTo(0, 0);
  }
  $('exit').onclick = () => window.SWS_EXIT();
  function home() {
    auto = null;
    watch = false;
    hush = true;
    unpick();
    g = null;
    modal = null;
    $('veil').hidden = true;
    $('game').hidden = $('dock').hidden = $('heroP').hidden = true;
    document.body.classList.remove('play');
    $('start').hidden = false;
    const k = Object.keys(H).sort(() => Math.random() - 0.5);
    sel.opts = k.slice(0, 3);
    sel.h = sel.opts[0];
    pickDraw();
    const s = ls.get('game');
    $('resume').hidden = !(s && s.v == V && s.a);
    $('begin').textContent = $('resume').hidden ? 'Start weaving' : 'Weave a new fate';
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
  $('cast').innerHTML = [
    ['kraken-tentacle', 150, 'right:-20px;bottom:-26px', '#2f7d43'],
    ['sasquatch', 150, 'left:-14px;bottom:-22px', '#5a1522'],
    ['top-hat', 86, 'left:38%;bottom:58px', '#23130f'],
    ['tesla-coil', 120, 'left:33%;bottom:-34px', '#c4661a'],
    ['dragon-head', 120, 'right:21%;bottom:-10px', '#3558ad'],
  ]
    .map(([k, s, p, c]) => ic(k).replace('<svg', `<svg style="width:${s}px;height:${s}px;${p};color:${c}"`))
    .join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) {
      if (e.target.id == 'veil' && !['ask', 'over'].includes(modal)) close();
      return;
    }
    const s = b.dataset;
    if (s.t && pend) {
      const q = pend;
      pend = null;
      q.t = s.t;
      modal = null;
      $('veil').hidden = true;
      return begin(q);
    }
    if (s.h) {
      sel.h = s.h;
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
      modal = null;
      $('veil').hidden = true;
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
        matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 150,
      );
      return;
    }
    if (s.tog) {
      ls.set(s.tog, !optOn(s.tog));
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
      $('veil').hidden = true;
      return act([s.act, +s.u]);
    }
    if (s.do == 'close') return g ? close() : (($('veil').hidden = true), (modal = null));
    if (s.do == 'again') return home();
    if (s.do == 'ls') {
      modal = null;
      $('veil').hidden = true;
      return act(['l']);
    }
    if (s.do == 'quit') return home();
    if (s.do == 'lsask') return lsAsk();
    if (s.do == 'endnow') {
      modal = null;
      $('veil').hidden = true;
      $('heroP').hidden = true;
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
      if (pickd && pickd.c == c) {
        unpick();
        return draw();
      }
      return info(c, s.z);
    }
    unpick();
    switch (b.id) {
      case 'begin': {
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
        $('heroP').hidden = false;
        return;
      case 'pdeck':
        return pileSheet('deck');
      case 'pdis':
        return pileSheet('dis');
      case 'hx':
        $('heroP').hidden = true;
        return;
      case 'end': {
        const p = me(),
          inc = g.incoming(p);
        if (!p.dead && !p.T.ls && inc.n >= p.life)
          return open(
            `<h2>${H[p.hero.id].n} may not survive</h2><p>${inc.n} damage is coming and you have ${p.life} life.</p>${inc.l.map((e) => `<div class="ln hit">${e[0]} hits you for ${e[1]}</div>`).join('')}<p>Capture one of them, put on armor or heal first. If you can't, a Last Stand costs no points.</p><div class="acts"><button class="btn go" data-do="close">Keep playing</button><button class="btn" data-do="endnow">End turn anyway</button></div>`,
          );
        $('heroP').hidden = true;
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
          `<h2>Menu</h2><p>This game leans on ${g.threads.map((t) => chip(t)).join(' ')}</p><p>Round ${g.round}. The final boss comes by round ${RULE.finalRound}. Threat is ${Math.round(g.threat())}, and enemies toughen as it climbs.</p><div class="opts"><button id="bj"><b>What's working</b>Cards that react to each other, and your sets.</button><button id="bl"><b>What happened last round</b></button><button data-tog="zoom"><b>Enemy close-ups: ${optOn('zoom') ? 'on' : 'off'}</b>Only the final boss and enemies that get worse every round.</button><button data-tog="dice"><b>Throw the dice yourself: ${optOn('dice') ? 'on' : 'off'}</b></button><button id="br"><b>How to play</b>The rules, in short.</button><button data-do="sum0"><b>Watch rival turns${sumOnly ? '' : ' (on)'}</b>See each card and attack happen.</button><button data-do="sum1"><b>Summary only${sumOnly ? ' (on)' : ''}</b>Jump straight to a short list.</button><button id="bq"><b>Leave this game</b>It stays saved.</button></div><div class="acts"><button class="btn" data-do="close">Back</button></div>`,
        );
      case 'skip':
        hush = true;
        showing && showing();
        return;
      case 'fast':
        fast = !fast;
        ls.set('fast', fast);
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
    } else if (e.key == 'Escape' && modal && !['ask', 'over'].includes(modal)) g ? close() : (($('veil').hidden = true), (modal = null));
  });
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ game: g && !g.over ? rec : null }));
  const go = (d) => {
    home();
    if (d && d.game && d.game.v == V) begin(d.game);
  };
  hot?.ready ? hot.ready(go) : go(hot?.data);
  window.__t = {
    get g() {
      return g;
    },
  };
}
