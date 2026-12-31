/* Yacht-Sea: the game itself. The classic rules and scoring are the ones the
 * live game has always had; the deck, the dice and the log are new. */
(function () {
  'use strict';
  var me = document.currentScript, BASE = me && me.src ? me.src.replace(/[^\/]*$/, '') : '/games/yacht-sea/';
  var G = window._G, D = window.YSDice, A = window.YSSound, SAVE = 'yachtsea_log', IVORY = 'yachtsea_ivory';
  window._gameFns = window._gameFns || {};
  try { if (!localStorage.getItem('sws_dir_yahtzee')) localStorage.setItem('sws_dir_yahtzee', '1'); } catch (e) {}

  /* name, sea name, what it asks for */
  var CATS = [['Ones', 'Buoys', 'count the ones'], ['Twos', 'Oars', 'count the twos'], ['Threes', 'Shells', 'count the threes'], ['Fours', 'Sails', 'count the fours'], ['Fives', 'Compass', 'count the fives'], ['Sixes', 'Anchors', 'count the sixes'],
    ['3 of a Kind', 'School', 'all dice'], ['4 of a Kind', 'Fleet', 'all dice'], ['Full House', 'Full Deck', '25'], ['Small Straight', 'Wake of 4', '30'], ['Large Straight', 'Current of 5', '40'], ['Yacht', '5 of a kind', '50'], ['Chance', 'Tide', 'all dice']];
  var PIPS = { 1: [[12, 12]], 2: [[8, 8], [16, 16]], 3: [[7.6, 7.6], [12, 12], [16.4, 16.4]], 4: [[8, 8], [16, 8], [8, 16], [16, 16]], 5: [[7.6, 7.6], [16.4, 7.6], [12, 12], [7.6, 16.4], [16.4, 16.4]], 6: [[8, 7], [8, 12], [8, 17], [16, 7], [16, 12], [16, 17]] };
  var IC = {
    6: '<path d="M2.5 9.2c3-3.6 7-3.4 9.6 0-2.6 3.4-6.600 3.600-9.6 0zM12.100 9.200l3-2.300c-.5 1.600-.5 3 0 4.600z"/><path d="M8.600 16.800c2.500-3 5.800-2.900 8 0-2.200 2.900-5.500 3-8 0zM16.600 16.800l2.800-2c-.5 1.400-.5 2.600 0 4z"/><circle cx="5.400" cy="8.700" r=".5"/><circle cx="11.200" cy="16.400" r=".5"/>',
    7: '<path d="M2.500 17.500h7l-1.200 2.600H3.800zM6 17V8.500L9 15.600H6M14 19h7.500l-1.300 2.500h-5zM17.500 18.500v-9l3.200 7.600h-3.200M11 11.500h6M12.200 11.500V4l3.400 6"/>',
    8: '<path d="M2.500 14.500h19l-2.200 5.800H5zM5.500 14.300V10.500h4v3.800M9.500 10.500V7h5v7.300M14.500 10.500h4v3.800M12 7V3.500h3.200"/>',
    9: '<path d="M12 3.500c2.200 2.600 2.600 5.300 2 8.500h-4c-.6-3.200-.2-5.900 2-8.500zM9 14.500c-1.200 2-3.200 3.600-6 4.800M15 14.500c1.200 2 3.200 3.600 6 4.800M10.800 15c-.4 2.200-1.400 4-3 5.800M13.200 15c.4 2.200 1.400 4 3 5.800"/>',
    10: '<path d="M2 17.500c4 .4 5.600-1.600 6.400-4.600C9.500 8.600 13 5.600 17 6.800c3 .9 3.800 4.400 1.600 6-1.600 1.100-3.800.2-3.600-1.600M8.600 14.500c1.400 3.400 6.600 4.200 13 3M3 21c5 .8 12 .8 18.500-.3"/>',
    11: '<path d="M3 16.500h18.500c-1 2.800-2.600 4.200-4.800 4.200H7.200c-2 0-3.400-1.400-4.200-4.200zM11.500 16.300V2.500M11.500 4.500c4 2.600 6.400 6 7.300 10.300h-7.300M10 6.500c-1 3.400-2.800 6.200-5.300 8.300H10M11.500 2.600l-3 1 3 1.100"/>',
    12: '<path d="M15.500 3.500a5.600 5.600 0 1 0 4.700 8.300 4.700 4.700 0 0 1-4.700-8.300zM2.500 17c2-1.800 3.800-1.800 5.600 0s3.800 1.800 5.600 0 3.800-1.800 5.600 0l2 1M4.500 21c1.800-1.400 3.400-1.400 5 0s3.400 1.400 5 0 3.200-1.400 4.800 0"/>',
    'new': '<path d="M19.500 8.500A8.300 8.300 0 1 0 20.300 13M19.900 4v4.800h-4.800"/>', die: '<rect x="4" y="4" width="16" height="16" rx="3.600"/><circle cx="8.700" cy="8.700" r="1.100"/><circle cx="12" cy="12" r="1.100"/><circle cx="15.300" cy="15.300" r="1.100"/>'
  };
  function icon(i) {
    if (typeof i === 'number' && i < 6) return '<svg class="ys-ic" viewBox="0 0 24 24"><rect x="3.200" y="3.400" width="17.600" height="17.400" rx="3.400"/>' + PIPS[i + 1].map(function (p) { return '<circle class="f" cx="' + p[0] + '" cy="' + p[1] + '" r="1.750"/>'; }).join('') + '</svg>';
    return '<svg class="ys-ic" viewBox="0 0 24 24">' + IC[i] + '</svg>';
  }
  /* The pen: each figure is a stroke or two, drawn in the order a hand would. */
  var PEN = ['M6.200 1.600C2.600 1 1 5 1 8.600c0 3.800 1.600 6 3.900 6 3 0 4.400-3.600 4.200-7.400C8.900 3.600 7.600 1.800 5.200 2', 'M2.400 4.600C4 3.700 5.200 2.600 6 1.300 5.600 6 5.200 10 5 14.700', 'M1.600 4.200C2 2 3.600 1.200 5.200 1.300c2 .1 3.200 1.600 2.700 3.600C7.200 8 3.400 11 1.200 14.200c2.600-.9 5 .5 7.900-.3', 'M1.800 2.600C3.400 1 7.600.8 7.400 3.800 7.300 6 5 7 3.600 7.200c2.600-.2 5 .8 4.800 3.400-.2 3.400-5 4.800-7.400 2.600', 'M3.600 1.400C3 4.400 2.200 7 1.200 9.300c2.600.5 5.200.2 7.900-.2M6.900 5.600C6.500 8.700 6.100 11.700 5.900 14.800', 'M2.900 1.900C2.500 4 2.100 5.600 1.800 7.400c2.400-1.400 6.400-.6 6.200 2.800-.2 3.600-4.600 5-6.800 3M2.900 1.900c1.800.4 3.900.3 6-.2', 'M7 1.400C3.800 2.600 1.400 6.400 1.300 10.200c-.1 2.800 1.600 4.400 3.600 4.300 2.200-.1 3.600-1.900 3.500-3.900-.1-1.900-1.600-3-3.300-2.800C3.400 8 2 9.400 1.500 11', 'M1.400 2.200c2.400.4 4.800.2 7.200-.4C6.600 5.600 4.800 10 4 14.600M3 8.200c1.600.2 3 .1 4.600-.3', 'M7.400 3C6.400.8 2.400 1 2.400 3.800c0 2.800 5.600 3.600 5.800 7.200.1 3-2.400 3.800-4 3.600-2-.2-3.200-1.800-2.900-3.600C1.800 7.800 7.200 6.400 7.400 3', 'M7.800 4.200C7.200 1.600 5.200 1 3.600 1.700 1.600 2.600 1 5.200 2 6.800c1.200 1.800 4.600 1.200 5.800-2.600C7.800 8 7.200 11.400 5.600 14.800'];
  function figs(n, cls, dly) {
    var s = String(n), w = s.length * 9.4 + 1.6, h = '', i;
    for (i = 0; i < s.length; i++) h += '<path pathLength="1" style="animation-delay:' + ((dly || 0) + i * 0.13).toFixed(2) + 's" transform="translate(' + (i * 9.4 + 0.6).toFixed(1) + ',' + ((i * 7 + n) % 3 * 0.3).toFixed(1) + ') rotate(' + (((n * 3 + i * 5) % 5) - 2) + ' 5 8)" d="' + PEN[+s[i]] + '"/>';
    return '<svg class="ys-fig ' + cls + '" viewBox="0 -.6 ' + w.toFixed(1) + ' 17.200" style="aspect-ratio:' + (w / 17.2).toFixed(3) + '">' + h + '</svg>';
  }
  var RING = '<svg class="ys-best" viewBox="0 0 60 40" preserveAspectRatio="none"><path pathLength="1" d="M48 8C36 1.500 12 2 5.500 13 0 25 16 37 33 36.500 50 36 60 26 55.500 15.500 52 8 40 4 27 5"/></svg>';

  function score(dice, cat) {
    var c = [0, 0, 0, 0, 0, 0, 0], sum = 0, i, v; for (i = 0; i < 5; i++) { c[dice[i]]++; sum += dice[i]; }
    if (cat < 6) return c[cat + 1] * (cat + 1);
    if (cat === 6 || cat === 7) { for (v = 1; v < 7; v++) if (c[v] >= cat - 3) return sum; return 0; }
    if (cat === 8) { var t = false, p = false; for (v = 1; v < 7; v++) { if (c[v] === 3) t = true; if (c[v] === 2) p = true; } return t && p ? 25 : 0; }
    if (cat === 9 || cat === 10) { var run = 0, mx = 0; for (v = 1; v < 7; v++) { run = c[v] ? run + 1 : 0; mx = Math.max(mx, run); } return cat === 9 ? (mx >= 4 ? 30 : 0) : (mx >= 5 ? 40 : 0); }
    if (cat === 11) { for (v = 1; v < 7; v++) if (c[v] === 5) return 50; return 0; }
    return sum;
  }
  function five(d) { return d[0] && d[0] === d[1] && d[1] === d[2] && d[2] === d[3] && d[3] === d[4]; }
  /* What a line is worth now, with the second Yacht rules. */
  function worth(st, cat) { var v = score(st.dice, cat); if (five(st.dice) && st.scores[11] === 50 && v === 0) { if (cat === 8) v = 25; else if (cat === 9) v = 30; else if (cat === 10) v = 40; } return v; }
  function sums(st) { var u = 0, l = 0, i; for (i = 0; i < 6; i++) u += st.scores[i] || 0; for (i = 6; i < 13; i++) l += st.scores[i] || 0; var b = u >= 63 ? 35 : 0; return { up: u, low: l, bonus: b, tot: u + l + b + st.yBonus }; }
  window.YSRules = { score: score, worth: worth, sums: sums };

  window.LW_TABLE = window.LW_TABLE || { win: function () { return true; }, sfx: function () { return true; }, toast: function (m) { return window._ysNote ? window._ysNote(m) : false; } };

  function mount(root) {
    var st = { dice: [1, 2, 3, 4, 5], kept: [false, false, false, false, false], rolls: 0, turn: 1, scores: {}, yBonus: 0 }, over = false, title = true, rolling = null, moment = 0, alive = true, reduce = false, W = 0, Hh = 0, side = false;
    try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    document.documentElement.classList.add('ys-on', 'ys-titling');
    var el = document.createElement('div'); el.className = 'ys title';
    function row(i) { return '<button class="ys-row" data-c="' + i + '" type="button">' + icon(i) + '<span class="ys-nm"><b>' + CATS[i][0] + '</b><i>' + (i < 6 ? CATS[i][1] : CATS[i][1] + ', ' + CATS[i][2]) + '</i></span><span class="ys-v"></span></button>'; }
    el.innerHTML = '<canvas class="ys-cv" aria-hidden="true"></canvas><div class="ys-flat" hidden></div><div class="ys-hits"></div>' +
      '<div class="ys-slip" hidden></div><div class="ys-note" hidden></div>' +
      '<div class="ys-book"><div class="ys-pg l">' + [0, 1, 2, 3, 4, 5].map(row).join('') + '<div class="ys-sum"><span class="ys-bn"><b>Bonus</b><i></i></span><span class="ys-tt"><b>Total</b><span class="ys-tv"></span></span></div></div><div class="ys-pg r">' + [6, 7, 8, 9, 10, 11, 12].map(row).join('') + '</div></div>' +
      '<div class="ys-bar"><button class="ys-knob ys-new" type="button" aria-label="New game">' + icon('new') + '</button><button class="ys-roll" type="button"><span class="ys-rt"></span><span class="ys-rs"></span></button><button class="ys-knob ys-dice" type="button" aria-label="Dice style">' + icon('die') + '</button></div>' +
      '<div class="ys-sheet" hidden></div><div class="ys-live" aria-live="polite"></div>';
    root.appendChild(el);
    function q(s) { return el.querySelector(s); }
    var cv = q('.ys-cv'), hits = q('.ys-hits'), book = q('.ys-book'), rollB = q('.ys-roll'), rt = q('.ys-rt'), rs = q('.ys-rs'), slip = q('.ys-slip'), note = q('.ys-note'), sheet = q('.ys-sheet'), live = q('.ys-live'), flat = q('.ys-flat'), rows = {}, HB = [];
    [].forEach.call(el.querySelectorAll('.ys-row'), function (b) { rows[+b.dataset.c] = b; b.addEventListener('click', function () { window._YS(+b.dataset.c); }); });
    for (var h = 0; h < 5; h++) (function (i) { var b = document.createElement('button'); b.className = 'ys-hit'; b.type = 'button'; b.addEventListener('click', function () { window._YHold(i); }); hits.appendChild(b); HB.push(b); })(h);
    var sunT = document.getElementById('shell-bal'); sunT = sunT && sunT.parentNode; if (sunT && sunT.firstChild && sunT.firstChild.nodeType === 3) { var sv = document.createElement('span'); sv.className = 'ys-sun'; sv.innerHTML = SUN; sunT.replaceChild(sv, sunT.firstChild); }

    var scene = null; try { scene = new window.YSScene(cv, BASE, function () { el.classList.add('ready'); }); } catch (e) { if (window.console) console.warn('Yacht-Sea scene', e); } if (!scene || !scene.ok) scene = null;
    if (!scene) { el.classList.add('noscene', 'ready'); }
    if (scene && reduce) scene.calm = 0.3;

    /* ---- the dice styles: ivory pips, and the studio's two painted sets ---- */
    function styleNow() { var d = 'parchment', iv = '1'; try { d = localStorage.getItem('lw_dice_style') || 'parchment'; iv = localStorage.getItem(IVORY); } catch (e) {} if (d === 'dark') return 'dark'; return iv === '0' ? 'parchment' : 'ivory'; }
    function setStyle() { var s = styleNow(); if (scene) scene.setStyle(s); flat.className = 'ys-flat s-' + s; el.dataset.dice = s; }
    var STY = [['ivory', 'Ivory', 'Classic pips'], ['parchment', 'Parchment', 'Botanical faces'], ['dark', 'Dark Garden', 'Moonlit pips']];
    function openStyles() {
      var c = styleNow(); sheet.innerHTML = '<div class="ys-paper"><h3>Dice</h3>' + STY.map(function (s) { return '<button type="button" class="ys-sty' + (s[0] === c ? ' on' : '') + '" data-s="' + s[0] + '"><span class="ys-fc" style="background-image:url(' + BASE + 'dice-' + s[0] + '.webp?v=2);background-position:50% 100%"></span><span class="ys-fc" style="background-image:url(' + BASE + 'dice-' + s[0] + '.webp?v=2);background-position:100% 0"></span><span class="ys-nm"><b>' + s[1] + '</b><i>' + s[2] + '</i></span></button>'; }).join('') + '<button type="button" class="ys-done">Done</button></div>'; sheet.hidden = false; A.play('page');
      [].forEach.call(sheet.querySelectorAll('.ys-sty'), function (b) { b.onclick = function () { var s = b.dataset.s; try { localStorage.setItem(IVORY, s === 'ivory' ? '1' : '0'); } catch (e) {} if (window._LW_diceSelect) { try { window.LW_DICE.set(s === 'dark' ? 'dark' : 'parchment'); } catch (e) {} } setStyle(); A.play('hold'); openMark(s); }; });
      sheet.querySelector('.ys-done').onclick = function () { sheet.hidden = true; };
    }
    function openMark(s) { [].forEach.call(sheet.querySelectorAll('.ys-sty'), function (b) { b.classList.toggle('on', b.dataset.s === s); }); }
    sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.hidden = true; });
    window.addEventListener('lw-dice-style-change', setStyle);

    /* ---- layout: a book under the deck, or beside it ---- */
    function layout() {
      W = window.innerWidth; Hh = window.innerHeight; side = W > Hh; var hd = document.querySelector('.shell-hdr'), top = hd ? Math.round(hd.getBoundingClientRect().height) : 52; if (top > 70 || top < 30) top = 54;
      el.classList.toggle('side', side); el.style.setProperty('--top', top + 'px'); var bw, bh, bx, by, L = {}, short = false, three = false, rh = 48;
      if (side) { bw = Math.min(520, Math.max(400, W * 0.5 - 4)); bx = W - bw - 8; short = Hh < 500 && bx > 348; var y0 = short ? 2 : top; bh = Math.min(440, Hh - y0 - 3); by = y0 + Math.max(0, (Hh - y0 - 3 - bh) / 2); rh = 48;
        /* a very low screen: three columns of five, so that a line is never under 48 px */
        if ((bh - bw * 0.044 - 1) / 7 < 48) { three = true; bw = Math.min(560, Math.max(400, W - 304)); bx = W - bw - 8; short = Hh < 500 && bx > 348; y0 = short ? 2 : top; bh = Math.min(320, Hh - y0 - 3); by = y0 + Math.max(0, (Hh - y0 - 3 - bh) / 2); }
        L = { sw: bx, sb: Hh - 66, top: top }; }
      else { bw = Math.min(W - 6, 560); bh = Math.max(362, Math.min(440, Hh * 0.415)); bx = (W - bw) / 2; by = Hh - 82 - bh; L = { sw: W, sb: by, top: top }; }
      var R = document.documentElement; R.classList.toggle('ys-short', short); el.classList.toggle('three', three); el.classList.toggle('slim', three && bw < 470); el.classList.toggle('tight', side && bx < 285); R.style.setProperty('--ysr', (W - bx + 6) + 'px');
      var s = el.style; s.setProperty('--rh', rh + 'px'); s.setProperty('--bx', bx + 'px'); s.setProperty('--by', by + 'px'); s.setProperty('--bw', bw + 'px'); s.setProperty('--bh', bh + 'px'); s.setProperty('--sw', L.sw + 'px'); s.setProperty('--sb', L.sb + 'px');
      lay = L; if (scene) scene.resize(W, Hh); else place(); goCam(true);
    }
    var lay = {}, want = null;
    function camFor(m) {
      var w = lay.sw, h = lay.sb, t = lay.top;
      if (m === 'title') return side ? { xc: W / 2, yc: Hh * 0.448, f: Math.min(W * 0.42, Hh * 0.62), pitch: 0 } : { xc: W / 2, yc: Hh * 0.445, f: Math.min(W * 0.84, Hh * 0.52), pitch: 10 };
      /* the nearest rope ring ends just above the book, and the sky opens a little as the harbour nears */
      var v = over ? 1 : voyage(), hz = t + (side ? 8 : 28) + 16 * v, near = h - (side ? 5 : 9), f = Math.min((near - hz) / 1.318, w * 0.645), c = { xc: w / 2, yc: near - f * 0.873, f: f, pitch: -24 };
      /* a moment lifts the eyes to the sail, and the nearest die stays clear of the book */
      if (m === 'yacht' || m === 'end') { hz = t + (side ? 86 : 128); near = h - (side ? 10 : 16); c.pitch = -9; c.f = Math.min((near - hz) / 1.436, w * 0.57); c.yc = near - c.f * 1.278; }
      return c;
    }
    /* 0 at the first turn, 1 at the thirteenth */
    function voyage() { return Math.min(12, st.turn - 1) / 12; }
    function goCam(now) { want = camFor(title ? 'title' : moment === 2 ? 'yacht' : over ? 'end' : 'play'); if (now && scene) for (var k in want) scene.cam[k] = want[k]; }

    /* ---- the log ---- */
    function best() { var b = -1, bi = -1, i; for (i = 0; i < 13; i++) if (st.scores[i] === undefined) { var v = worth(st, i); if (v > b) { b = v; bi = i; } } return b > 0 ? bi : -1; }
    function draw(inked) {
      var showing = st.rolls > 0 && !rolling && !over && !moment, b = showing ? best() : -1, i, n = 0;
      for (i = 0; i < 13; i++) {
        var r = rows[i], done = st.scores[i] !== undefined, v = r.lastChild, key;
        if (done) { key = 'd' + st.scores[i]; if (v.dataset.k !== key) { v.innerHTML = figs(st.scores[i], 'pen' + (inked === i ? ' go' : '')); v.dataset.k = key; } }
        else if (showing) { var w = worth(st, i); key = 'p' + w + (i === b ? 'b' : '') + st.rolls + '.' + st.turn; if (v.dataset.k !== key) { v.innerHTML = figs(w, 'cil go' + (w ? '' : ' nil'), n * 0.03) + (i === b ? RING : ''); v.dataset.k = key; } n++; }
        else if (v.dataset.k !== '') { v.innerHTML = ''; v.dataset.k = ''; }
        r.classList.toggle('done', done); r.classList.toggle('can', showing && !done); r.disabled = done || !showing;
        r.setAttribute('aria-label', CATS[i][0] + (done ? ', scored ' + st.scores[i] : showing ? ', worth ' + worth(st, i) : ', open'));
      }
      var s = sums(st); q('.ys-bn i').textContent = s.bonus ? '35 added' : s.up + ' of 63'; q('.ys-bn').classList.toggle('got', !!s.bonus); var yr = q('.ys-row[data-c="11"]'); yr.classList.toggle('more', st.yBonus > 0); yr.querySelector('i').textContent = st.yBonus ? st.yBonus + ' added' : CATS[11][1] + ', ' + CATS[11][2]; var tv = q('.ys-tv'); if (tv.dataset.k !== '' + s.tot) { tv.innerHTML = figs(s.tot, 'pen' + (inked !== undefined ? ' go' : ''), 0.35); tv.dataset.k = '' + s.tot; }
      bar();
    }
    function bar() {
      var left = moment ? 3 : 3 - st.rolls, m = '', tn = Math.min(13, st.turn + (moment ? 1 : 0));
      for (var i = 0; i < 3; i++) m += '<em' + (i < left ? ' class="on"' : '') + '></em>';
      if (title) { rt.textContent = fresh() ? 'Set sail' : 'Sail on'; var bs = bestSeen(); rs.textContent = fresh() ? (bs ? 'Best ' + bs : 'Five dice, thirteen lines') : 'Turn ' + st.turn + ' of 13'; }
      else if (over) { rt.textContent = 'Sail again'; rs.textContent = 'A clean page'; }
      else if (rolling) { rt.textContent = 'Rolling'; rs.innerHTML = m; }
      else if (moment && st.turn === 13) { rt.textContent = 'The last line'; rs.textContent = 'Turn 13 of 13'; }
      else if (left === 0) { rt.textContent = 'Choose a line'; rs.textContent = 'Turn ' + st.turn + ' of 13'; }
      else { rt.textContent = st.rolls && !moment ? 'Roll again' : 'Roll'; rs.innerHTML = m + '<u>Turn ' + tn + ' of 13</u>'; }
      rollB.classList.toggle('off', !title && !over && left === 0); rollB.setAttribute('aria-label', rt.textContent + (title || over ? '' : ', ' + left + ' rolls left'));
      for (i = 0; i < 5; i++) { var can = st.rolls > 0 && st.rolls < 3 && !moment && !rolling && !title && !over; HB[i].disabled = !can; HB[i].setAttribute('aria-pressed', !!st.kept[i]); HB[i].setAttribute('aria-label', 'Die ' + (i + 1) + ' shows ' + st.dice[i] + (st.kept[i] ? ', held' : ', tap to hold')); }
      if (!scene) { flat.innerHTML = st.dice.map(function (v, i) { return '<span class="ys-fc' + (st.kept[i] ? ' held' : '') + '" style="background-image:url(' + BASE + 'dice-' + styleNow() + '.webp?v=2);background-position:' + (v - 1) % 3 * 50 + '% ' + (v > 3 ? 100 : 0) + '%"></span>'; }).join(''); place(); }
    }
    function fresh() { return st.turn === 1 && st.rolls === 0; }
    function bestSeen() { try { var r = G.gr().yahtzee; return r && r.b || 0; } catch (e) { return 0; } }

    /* ---- a half filled page is still there tomorrow ---- */
    function save() { try { if (over || fresh()) localStorage.removeItem(SAVE); else localStorage.setItem(SAVE, JSON.stringify({ v: 1, dice: st.dice, kept: st.kept, rolls: st.rolls, turn: st.turn, scores: st.scores, yBonus: st.yBonus })); } catch (e) {} }
    function load() {
      try {
        var s = JSON.parse(localStorage.getItem(SAVE)), n = 0, i; if (!s || s.v !== 1) return; for (i = 0; i < 13; i++) if (s.scores[i] !== undefined) { if (!(s.scores[i] >= 0 && s.scores[i] <= 50)) return; n++; }
        if (n !== s.turn - 1 || n > 12 || !(s.rolls >= 0 && s.rolls <= 3) || s.dice.length !== 5 || s.dice.some(function (d) { return !(d >= 1 && d <= 6); })) return;
        st = { dice: s.dice.slice(), kept: s.kept.map(Boolean), rolls: s.rolls, turn: s.turn, scores: s.scores, yBonus: +s.yBonus || 0 };
      } catch (e) {}
    }

    /* ---- rolling ---- */
    window._YR = function () {
      if (moment) endMoment(); if (over || title) return; if (rolling) { rolling.fast = 2.2; return; } if (st.rolls >= 3) { nudge(); return; }
      var i, liveD = []; st.rolls++; if (st.rolls === 1) st.kept = [false, false, false, false, false];
      for (i = 0; i < 5; i++) { liveD.push(!st.kept[i]); if (!st.kept[i]) st.dice[i] = Math.floor(Math.random() * 6) + 1; }
      save(); A.play('scoop');
      if (!scene) { rolling = { flat: true }; bar(); setTimeout(function () { rolling = null; draw(); save(); }, 420); return; }
      var bodies = scene.dice.map(function (d, i) { return { p: d.p.slice(), q: d.q.slice(), live: liveD[i] }; });
      rolling = { t: 0, ph: 0, live: liveD, from: bodies, T: new D.Throw(bodies, st.dice, (Math.random() * 1e9) | 0), res: null, fast: 1, e: 0 };
      if (st.rolls === 1) scene.rings.forEach(function (r) { if (r.on) lift(r); });
      draw();
    };
    function stepRoll(dt) {
      var R = rolling, i, d; if (!R || R.flat) return; R.t += dt * R.fast;
      if (R.ph === 0) {
        var ok = R.T.step(5, 30), u = Math.min(1, R.t / 0.26), e = u * u; for (i = 0; i < 5; i++) if (R.live[i]) { d = R.from[i]; scene.dice[i].p = [d.p[0] * (1 - e * .55), d.p[1] + (0.02 - d.p[1]) * e, d.p[2] + Math.sin(u * 1.57) * .26]; scene.dice[i].q = D.qmul(D.qaxis(1, 0, 0, e * 2.4 + i * .3 * u), d.q); }
        if (u >= 1 && ok) { R.res = R.T.finish(); R.ph = 1; R.t = 0; }
        return;
      }
      var F = R.res.frames, ft = R.t * 1.08 / R.res.dt, k = Math.floor(ft), fr = ft - k, n = F.length - 1;
      while (R.e < R.res.ev.length && R.res.ev[R.e][0] <= R.t * 1.08) { var ev = R.res.ev[R.e++]; if (ev[1] > .16) A.play(ev[2], Math.min(1, ev[1] * 1.15), ev[3] * 1.2); }
      if (k >= n) { for (i = 0; i < 5; i++) if (R.live[i]) { var r = R.res.rest[i]; scene.dice[i].p = r.p.slice(); scene.dice[i].q = r.q; } rolling = null; landed(); return; }
      var end = Math.max(0, Math.min(1, (ft - n + 14) / 14));
      for (i = 0; i < 5; i++) if (R.live[i]) { var a = F[k][i], b = F[k + 1][i], qq = D.qmul(D.qlerp(a[1], b[1], fr), R.res.fix[i]), pz = a[0][2] + (b[0][2] - a[0][2]) * fr; if (end > 0) { qq = D.qlerp(qq, R.res.rest[i].q, end); pz += (D.H - pz) * end; } scene.dice[i].p = [a[0][0] + (b[0][0] - a[0][0]) * fr, a[0][1] + (b[0][1] - a[0][1]) * fr, pz]; scene.dice[i].q = qq; }
    }
    function landed() { save(); draw(); A.play('pencil', 1, 0, 0.05); place(); live.textContent = 'Rolled ' + st.dice.join(', '); if (st.turn === 1 && st.rolls === 1 && !bestSeen()) window._ysNote('Touch a die to hold it'); }
    function place() { if (!scene) { var fc = flat.children, o = el.getBoundingClientRect(); for (var j = 0; j < fc.length; j++) { var r = fc[j].getBoundingClientRect(); HB[j].style.transform = 'translate(' + (r.left - o.left - 1) + 'px,' + (r.top - o.top - 8) + 'px)'; HB[j].style.width = (r.width + 2) + 'px'; HB[j].style.height = (r.height + 16) + 'px'; } return; } for (var i = 0; i < 5; i++) { var p = scene.project([scene.dice[i].p[0], scene.dice[i].p[1], D.H]), s = Math.max(56, Math.min(84, p.s * D.H * 2 * 1.35)); HB[i].style.transform = 'translate(' + (p.x - s / 2).toFixed(1) + 'px,' + (p.y - s / 2).toFixed(1) + 'px)'; HB[i].style.width = HB[i].style.height = s.toFixed(1) + 'px'; } }

    /* ---- holding: a rope ring drops over the die ---- */
    function lift(r) { r.up = 0.0001; }
    window._YHold = function (i) {
      if (rolling || over || title || moment || st.rolls === 0 || st.rolls >= 3) return; st.kept[i] = !st.kept[i];
      if (scene) { var r = scene.rings[i]; if (st.kept[i]) { r.on = 1; r.up = 0; r.z = 0.44; r.v = -0.6; r.s = 1.10; r.a = i * 1.3; r.w = 3.2; r.hit = 0; } else lift(r); }
      A.play(st.kept[i] ? 'hold' : 'release'); if (st.kept[i] && navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} } save(); bar();
    };
    /* ---- five alike: the dice leap one after another, twice, and land as they lay ---- */
    var hop = null;
    function endHop() { if (hop && hop.base && scene) for (var i = 0; i < 5; i++) { scene.dice[i].p[2] = D.H; scene.dice[i].q = hop.base[i]; } hop = null; }
    function stepHop(dt) {
      if (!hop || !hop.base) return; hop.t += dt;
      for (var i = 0; i < 5; i++) {
        var t = hop.t - i * .085, big = t < .62, u = big ? t / .58 : (t - .62) / .30, h = big ? .30 : .055; u = Math.max(0, Math.min(1, u));
        scene.dice[i].p[2] = D.H + h * 4 * u * (1 - u); scene.dice[i].q = big ? D.qmul(D.qaxis(1, 0, 0, -6.28318 * u), hop.base[i]) : hop.base[i];
        if (hop.n === i && t > .58) { hop.n++; A.play('deck', .75, scene.dice[i].p[0] * 1.2); }
      }
    }
    function stepRings(dt) {
      scene.rings.forEach(function (r) {
        if (!r.on) return;
        if (r.up) { r.up += dt; r.z += dt * (1.2 + r.up * 9); r.s += dt * .5; r.a += dt * 4; r.on = Math.max(0, 1 - r.up / .24); if (!r.on) { r.up = 0; r.z = 0; } return; }
        if (r.z > 0 || r.v) { r.v -= 9.5 * dt; r.z += r.v * dt; if (r.z <= 0) { r.z = 0; r.v = r.v < -.7 && r.hit < 2 ? -r.v * .24 : 0; r.hit++; } }
        r.s += (1 - r.s) * Math.min(1, dt * 14); r.w = (r.w || 0) * Math.exp(-dt * (r.z > 0 ? 1 : 11)); r.a += r.w * dt;
      });
    }
    function nudge() { rollB.classList.remove('no'); void rollB.offsetWidth; rollB.classList.add('no'); [].forEach.call(el.querySelectorAll('.ys-row.can'), function (b) { b.classList.remove('hey'); void b.offsetWidth; b.classList.add('hey'); }); A.play('pencil'); }

    /* ---- scoring: the pays and their order are the live game's ---- */
    window._YS = function (cat) {
      if (rolling || over || title || moment || !st.rolls || st.scores[cat] !== undefined) return;
      var bonus = five(st.dice) && st.scores[11] === 50, v = worth(st, cat), was = sums(st); if (bonus) st.yBonus += 100; st.scores[cat] = v;
      var got = !was.bonus && sums(st).bonus; A.play('pen'); if (scene) scene.rings.forEach(function (r) { if (r.on) lift(r); });
      var yacht = bonus || (cat === 11 && v === 50);
      if (yacht) {
        G.e('milestone'); G.playWin(); moment = 2; hop = { t: -.28, base: scene ? scene.dice.map(function (d) { return d.q.slice(); }) : null, n: 0 }; draw(cat); goCam(); say('Yacht', bonus ? '100 more in the log' : 'Five of a kind, fifty'); el.classList.add('hail'); A.play('bell', 1, 0, .15); A.play('flags', 1, 0, .5); A.play('spray', 1, 0, .35); A.play('bell', 1, 0, 1.0);
        if (scene) { scene.flagsTo = 1; scene.spray(90); setTimeout(function () { if (alive && scene) scene.spray(50); }, 450); }
        momT = setTimeout(endMoment, 2500); momC = cat; return;
      }
      if (v >= 25) { G.e('progress'); A.play('good', 1, 0, .4); } if (got) { say('Bonus', 'Thirty five for the upper page', 1500); A.play('bell', 1, 0, .3); }
      next(cat);
    };
    /* a touch on the plate cuts the moment short: nobody waits for a celebration */
    var momT = 0, momC = 0;
    function endMoment() { clearTimeout(momT); if (!alive || !moment) return; moment = 0; endHop(); el.classList.remove('hail'); slip.hidden = true; if (scene) scene.flagsTo = 0; next(momC); }
    function next(cat) {
      st.turn++; st.rolls = 0; st.kept = [false, false, false, false, false];
      if (st.turn > 13) { finish(cat); return; } if (st.turn % 3 === 0) G.e('milestone'); save(); goCam(); draw(cat);
    }
    function say(a, b, ms) { slip.className = 'ys-slip small'; slip.innerHTML = '<b>' + a + '</b><i>' + b + '</i>'; slip.hidden = false; clearTimeout(say.t); if (ms) say.t = setTimeout(function () { if (!over) slip.hidden = true; }, ms); }
    function finish(cat) {
      over = true; var s = sums(st), old = bestSeen(), tot = s.tot; G.e('game_win'); G.playWin(); G.sr('yahtzee', { w: tot >= 150, s: tot }); save(); draw(cat); goCam();
      var head = tot >= 250 ? 'A great score' : tot >= 150 ? 'A good voyage' : 'Home in harbour', near = '';
      if (s.up < 63 && s.up >= 45) near = 'The upper page was ' + (63 - s.up) + ' short of its bonus.'; else if (tot < 150 && tot >= 120) near = (150 - tot) + ' more makes a good voyage.'; else if (tot < 250 && tot >= 215) near = (250 - tot) + ' more makes a great score.'; else if (!st.scores[11]) near = 'The Yacht line is still waiting.'; else if (!s.bonus) near = 'The upper page bonus is still waiting.'; else near = 'Every line in the log is filled.';
      clearTimeout(say.t); slip.className = 'ys-slip'; slip.innerHTML = '<b>' + head + '</b><span class="ys-big">' + figs(tot, 'pen go', .5) + '</span><i>' + (tot > old ? 'Your best voyage yet' : 'Best ' + old) + '</i><p>' + near + '</p>'; slip.hidden = false;
      A.play('bell', 1, 0, .1); A.play('flags', 1, 0, .4); A.play('good', 1, 0, .9); if (scene) { scene.flagsTo = 1; scene.spray(40); } live.textContent = head + ', total ' + tot;
    }
    window._YN = function () { clearTimeout(momT); el.classList.remove('hail'); st = { dice: st.dice, kept: [false, false, false, false, false], rolls: 0, turn: 1, scores: {}, yBonus: 0 }; over = false; moment = 0; rolling = null; endHop(); slip.hidden = true; if (scene) { scene.flagsTo = 0; scene.rings.forEach(function (r) { if (r.on) lift(r); }); } G.st(); save(); goCam(); draw(); };

    window._ysT = function () { return { st: st, rolling: !!rolling, title: title, over: over, scene: scene, moment: moment }; };
    rollB.addEventListener('click', function () {
      A.wake();
      if (title) { title = false; el.classList.remove('title'); document.documentElement.classList.remove('ys-titling'); A.play('sail'); A.play('page', 1, 0, .35); G.st(); goCam(); draw(); return; }
      if (over) { A.play('sail'); A.play('page', 1, 0, .2); window._YN(); return; } window._YR();
    });
    q('.ys-dice').addEventListener('click', openStyles);
    q('.ys-new').addEventListener('click', function () {
      if (over || fresh()) { if (over) window._YN(); return; }
      sheet.innerHTML = '<div class="ys-paper"><h3>A new page</h3><p>Leave this voyage at turn ' + st.turn + ' and start again</p><div class="ys-two"><button type="button" class="ys-done a">Start again</button><button type="button" class="ys-done b">Keep playing</button></div></div>'; sheet.hidden = false; A.play('page');
      sheet.querySelector('.a').onclick = function () { sheet.hidden = true; window._YN(); }; sheet.querySelector('.b').onclick = function () { sheet.hidden = true; };
    });
    window._ysNote = function (m) { note.innerHTML = String(m).replace(/[<>&]/g, '').replace(/\u2600\ufe0f?/g, SUN); note.hidden = false; note.classList.remove('go'); void note.offsetWidth; note.classList.add('go'); clearTimeout(window._ysNote.t); window._ysNote.t = setTimeout(function () { note.hidden = true; }, 1900); return true; };

    /* ---- the clock ---- */
    var last = 0, slow = 0, fast = 0, fpsEl = null, ring = [], wk = 6;
    if (/[?&]fps=1/.test(location.search)) { fpsEl = document.createElement('div'); fpsEl.className = 'ys-fps'; el.appendChild(fpsEl); }
    function frame(now) {
      if (!alive) return; if (!document.body.contains(el)) { stop(); return; } requestAnimationFrame(frame); var ms = now - last; last = now; if (ms > 400) ms = 16; var dt = Math.min(0.05, ms / 1000);
      if (scene) {
        stepRoll(dt); stepHop(dt); stepRings(dt); var k = 1 - Math.exp(-dt * (moment ? 3.2 : 2.6)), c = scene.cam, m = 0; for (var key in want) { var dd = want[key] - c[key]; c[key] += dd * k; m += Math.abs(dd); } if (m > 0.05 || rolling) place();
        var vg = voyage(), td = over ? 1 : .02 + vg * .94, tv = over ? 1.7 : vg, kv = 1 - Math.exp(-dt * 1.1); scene.tod += (td - scene.tod) * kv; scene.voy += (tv - scene.voy) * kv; scene.flags += ((scene.flagsTo || 0) - scene.flags) * (1 - Math.exp(-dt * 2.6)); scene.render(dt);
        if (ms > 24) slow++; else slow = Math.max(0, slow - .5); if (slow > 45 && scene.getScale() > .5) { slow = 0; scene.setScale(scene.getScale() * .8); }
      }
      if (!title && !document.hidden && ac()) { wk -= dt; if (wk < 0) { wk = 5 + Math.random() * 4; A.play('wake'); } }
      if (fpsEl) { ring.push(ms); if (ring.length > 60) ring.shift(); if (ring.length % 10 === 0 || Math.random() < .1) { var s = ring.slice().sort(function (a, b) { return a - b; }); fpsEl.textContent = 'frame ' + s[s.length >> 1].toFixed(1) + ' ms, slowest ' + s[s.length - 1].toFixed(1) + ', detail ' + (scene ? Math.round(scene.getScale() * 100) : 0); } }
    }
    function ac() { return true; }
    if (/[?&]reel=1/.test(location.search)) {
      var rl = document.createElement('div'); rl.className = 'ys-sheet'; rl.innerHTML = '<div class="ys-paper reel"><h3>Every sound, once</h3><button type="button" class="ys-done all">Play them all</button><div class="ys-rl">' + Object.keys(A.names).map(function (n) { return '<button type="button" data-n="' + n + '">' + A.names[n] + '</button>'; }).join('') + '</div><button type="button" class="ys-done x">Close</button></div>'; el.appendChild(rl);
      rl.addEventListener('click', function (e) { var n = e.target.dataset && e.target.dataset.n; if (n) A.play(n); if (e.target.classList.contains('x')) rl.remove(); if (e.target.classList.contains('all')) { [].forEach.call(rl.querySelectorAll('[data-n]'), function (b, i) { setTimeout(function () { [].forEach.call(rl.querySelectorAll('.now'), function (x) { x.classList.remove('now'); }); b.classList.add('now'); A.play(b.dataset.n); }, i * 1500); }); } });
    }
    function stop() { if (!alive) return; alive = false; window.removeEventListener('resize', layout); window.removeEventListener('lw-lock-resize', layout); window.removeEventListener('lw-dice-style-change', setStyle); document.documentElement.classList.remove('ys-on', 'ys-titling', 'ys-short'); }
    if (window._lwRegisterGameCleanup) window._lwRegisterGameCleanup(stop);
    window.addEventListener('resize', layout); window.addEventListener('lw-lock-resize', layout);
    load(); if (scene) { scene.dice = D.still(st.dice).map(function (o) { return { p: o.p, q: o.q }; }); st.kept.forEach(function (k, i) { if (k && st.rolls && st.rolls < 3) { scene.rings[i].on = 1; scene.rings[i].z = 0; scene.rings[i].v = 0; } }); }
    if (scene && fresh()) scene.dice.forEach(function (d, i) { d.p[0] = (i - 2) * (side ? 0.36 : 0.262); d.p[1] = (side ? 1.74 : 1.50) + (i % 2) * 0.17; });
    setStyle(); layout(); draw(); setTimeout(layout, 300); requestAnimationFrame(frame);
  }
  var SUN = '<svg class="ys-s" viewBox="0 0 24 24" aria-label="Sunbeams"><circle cx="12" cy="12" r="4.600"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/></svg>';
  window._gameFns.yahtzee = mount;
})();
