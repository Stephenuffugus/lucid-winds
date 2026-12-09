/* ════════════════════════════════════════════════════════════════════
   feedback.js — shared "Found a bug or have an idea?" form
   ────────────────────────────────────────────────────────────────────
   ONE definition, loaded by the app (index.html), the portal, and the
   game shells (play/shell.js). Opens a small templated form and POSTs it
   to /api/feedback.php, which emails the studio's designated address.
   No framework, no Firebase — self-contained styling so it looks the same
   on every surface. ES5 for the single-file app's sake.

   API:
     window.LW_Feedback.open({game, surface, account, uid, version})
     window.LW_Feedback.button({game, surface, label})  -> <button> el
   Context can also be supplied globally via window.LW_FB_CONTEXT.
   Endpoint override: window.LW_FB_ENDPOINT. Token: window.LW_FB_TOKEN.
   ════════════════════════════════════════════════════════════════════ */
(function () {
  if (window.LW_Feedback) return;

  /* ==== SWS MANNERS v1 (23 Nov 2026) ====================================================================
     The SAME block sits in feedback.js and music-unlocks.js; whichever loads first defines window.SWSManners
     and the other uses it. The lead's rule (docs/briefs/fleet/FIRST-SCREEN-MANNERS.md): nothing from the
     shared scripts shows until the player has made a FIRST MOVE in this game AND half a minute has passed
     since the page opened; never over a board, a list or a control; one at a time.
       when(fn)       run fn once the gate is open (now, if it already is)
       move()         a game that announces a move or a result opens the move half of the gate
                      (SWSMusic.milestone does; so does a document event 'sws:move')
       claim(name)    the one-at-a-time token for pop-ups (tip, card, toast); release(name) hands it back
       seatFree(r)    true when nothing of the game's is under rect r: no control, no text, no canvas, no
                      tile or panel; only the page or a full screen backdrop
     ?manners=0 in the URL or window.SWS_MANNERS_OFF = true opens the gate at once (tests and the owner). */
  (function () {
    try {
      if (window.SWSManners && window.SWSManners.v >= 1) return;
      var FLOOR = 30000, M = { v: 1, moved: false, floorDone: false, owner: null, waiters: [], armed: false };
      var off = false; try { off = window.SWS_MANNERS_OFF === true || /[?&]manners=0(&|$)/.test(window.location.search || ''); } catch (e) {}
      function ours(t) { try { return !!(t && t.closest && t.closest('[id^="sws-music"],.lwfb-fab,.lwfb-bg,.lwfb-tip')); } catch (e) { return false; } }
      function flush() {
        if (!M.isOpen()) return;
        var w = M.waiters, i; M.waiters = [];
        for (i = 0; i < w.length; i++) { try { w[i](); } catch (e) {} }
      }
      function onMove(ev) {
        if (M.moved) return;
        if (ev && ev.target && ours(ev.target)) return;
        M.moved = true; flush();
      }
      M.arm = function () {
        if (M.armed) return; M.armed = true;
        if (off) { M.moved = true; M.floorDone = true; return; }
        var d = window.document, ev = ['pointerdown', 'keydown'], i;
        for (i = 0; i < ev.length; i++) { try { d.addEventListener(ev[i], onMove, true); } catch (e) {} }
        try { d.addEventListener('sws:move', function () { onMove(null); }); } catch (e) {}
        var n = -1; try { if (window.performance && window.performance.now) n = window.performance.now(); } catch (e) {}
        var left = n >= 0 ? Math.max(0, FLOOR - n) : FLOOR;
        if (left <= 0) M.floorDone = true;
        else window.setTimeout(function () { M.floorDone = true; flush(); }, left);
      };
      M.move = function () { M.arm(); onMove(null); };
      M.isOpen = function () { return M.moved && M.floorDone; };
      M.when = function (fn) { M.arm(); if (M.isOpen()) { try { fn(); } catch (e) {} } else M.waiters.push(fn); };
      M.claim = function (name) { if (M.owner && M.owner !== name) return false; M.owner = name; return true; };
      M.release = function (name) { if (M.owner === name) M.owner = null; };
      M.busy = function () { return M.owner; };
      /* is anything of the game's under this rectangle? 3 rows by 5 columns of probes, our own chrome looked through */
      M.seatFree = function (r) {
        try {
          var d = window.document, W = window.innerWidth || 375, H = window.innerHeight || 667, area = W * H, i, j, k;
          if (!d.elementsFromPoint) return true;
          if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) return false;
          for (j = 0; j < 3; j++) for (i = 0; i < 5; i++) {
            var x = r.left + 4 + (r.right - r.left - 8) * i / 4, y = r.top + 4 + (r.bottom - r.top - 8) * j / 2;
            var stack = d.elementsFromPoint(x, y) || [];
            for (k = 0; k < stack.length; k++) {
              var el = stack[k]; if (!el || ours(el)) continue;
              if (el === d.body || el === d.documentElement) break;                          /* the page itself: free */
              if (el.tagName === 'CANVAS' || el.tagName === 'svg' || el.tagName === 'SVG' || el.tagName === 'IMG' || el.tagName === 'VIDEO') return false;   /* a board or art */
              if (el.closest && el.closest('button,a,input,select,textarea,label,[role="button"],[onclick]')) return false;
              var cs = window.getComputedStyle(el);
              if (cs && cs.cursor === 'pointer') return false;
              var n = el.childNodes, t;
              for (t = 0; t < n.length; t++) if (n[t].nodeType === 3 && (n[t].nodeValue || '').replace(/\s/g, '')) {
                var rg = d.createRange(); rg.selectNodeContents(n[t]); var rs = rg.getClientRects(), q;
                for (q = 0; q < rs.length; q++) if (x >= rs[q].left - 6 && x <= rs[q].right + 6 && y >= rs[q].top - 6 && y <= rs[q].bottom + 6) return false;
              }
              var b = el.getBoundingClientRect();
              if (b.width * b.height >= area * 0.6) continue;                                 /* a full screen backdrop: look under it */
              return false;                                                                   /* a tile, a row, a panel: content */
            }
          }
          return true;
        } catch (e) { return false; }
      };
      window.SWSManners = M;
    } catch (e) {}
  })();
  var MN = window.SWSManners || { when: function (f) { f(); }, move: function () {}, isOpen: function () { return true; }, claim: function () { return true; }, release: function () {}, seatFree: function () { return true; }, arm: function () {} };
  /* ==== end SWS MANNERS v1 ==== */

  // 2026-07-27: reports now go to the swFeedback cloud function (Firestore
  // queue + instant Discord ping) instead of /api/feedback.php — the PHP
  // mail() route delivered to an inbox nobody watches, so player reports
  // from the classics were effectively vanishing.
  var ENDPOINT = window.LW_FB_ENDPOINT || 'https://us-central1-focus-grove-fffa8.cloudfunctions.net/swFeedback';

  function ctx(opts) {
    var g = window.LW_FB_CONTEXT || {};
    opts = opts || {};
    return {
      game:    opts.game    != null ? opts.game    : (g.game    || ''),
      surface: opts.surface != null ? opts.surface : (g.surface || 'app'),
      account: opts.account != null ? opts.account : (g.account || ''),
      uid:     opts.uid     != null ? opts.uid     : (g.uid     || ''),
      version: opts.version != null ? opts.version : (g.version || window.LW_VERSION || '')
    };
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var injected = false;
  function injectCSS() {
    if (injected) return; injected = true;
    var css =
      '.lwfb-bg{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;' +
        'background:rgba(5,8,4,0.82);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:1rem;' +
        'font-family:"DM Mono",ui-monospace,monospace;animation:lwfbIn .2s ease;}' +
      '@keyframes lwfbIn{from{opacity:0}to{opacity:1}}' +
      '.lwfb-card{max-width:380px;width:100%;max-height:88vh;overflow-y:auto;background:linear-gradient(180deg,#161c12,#0d100c);' +
        'border:1.5px solid rgba(200,168,75,0.35);border-radius:14px;padding:1.1rem 1rem 1rem;color:#e8dcc8;box-shadow:0 18px 54px rgba(0,0,0,0.7);}' +
      '.lwfb-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:.7rem;}' +
      '.lwfb-ti{font-family:"Bebas Neue",sans-serif;font-size:1.05rem;letter-spacing:.06em;color:#c8a84b;line-height:1.1;}' +
      '.lwfb-x{flex:0 0 auto;min-width:48px;min-height:48px;border-radius:10px;border:1px solid rgba(122,179,86,.3);' +
        'background:rgba(13,16,12,.5);color:#e8dcc8;font-size:1rem;cursor:pointer;}' +
      '.lwfb-row{margin:.55rem 0;}' +
      '.lwfb-lab{display:block;font-size:.62rem;color:#8a9178;letter-spacing:.04em;margin-bottom:.25rem;}' +
      '.lwfb-seg{display:flex;gap:8px;}' +
      '.lwfb-seg button{flex:1;min-height:48px;border-radius:10px;border:1px solid rgba(122,179,86,.28);' +
        'background:rgba(42,48,37,.5);color:#e8dcc8;font-family:inherit;font-size:.72rem;cursor:pointer;}' +
      '.lwfb-seg button.on{background:rgba(122,179,86,.32);border-color:rgba(122,179,86,.7);color:#fff;}' +
      '.lwfb-inp,.lwfb-ta{width:100%;box-sizing:border-box;background:rgba(13,16,12,.6);border:1px solid rgba(122,179,86,.25);' +
        'border-radius:10px;color:#e8dcc8;font-family:inherit;font-size:.72rem;padding:.6rem .65rem;}' +
      '.lwfb-ta{min-height:96px;resize:vertical;line-height:1.5;}' +
      '.lwfb-inp:focus,.lwfb-ta:focus{outline:none;border-color:rgba(200,168,75,.6);}' +
      '.lwfb-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;}' +
      '.lwfb-go{width:100%;min-height:50px;margin-top:.5rem;border-radius:11px;border:1px solid rgba(200,168,75,.5);' +
        'background:linear-gradient(180deg,rgba(122,179,86,.3),rgba(122,179,86,.18));color:#fff;font-family:"Bebas Neue",sans-serif;' +
        'font-size:.95rem;letter-spacing:.08em;cursor:pointer;}' +
      '.lwfb-go[disabled]{opacity:.5;cursor:default;}' +
      '.lwfb-msg{font-size:.64rem;line-height:1.5;margin-top:.5rem;text-align:center;min-height:1em;}' +
      '.lwfb-msg.err{color:#e0a0a0;} .lwfb-msg.ok{color:#9fd18a;}' +
      '.lwfb-note{font-size:.55rem;color:#8a9178;margin-top:.5rem;line-height:1.5;text-align:center;}' +
      /* hiding the chip for the day lives here, in the open form, since 9 Dec 2026 (see mountFab) */
      '.lwfb-hide{display:block;width:100%;min-height:48px;margin-top:.6rem;border-radius:10px;border:1px solid rgba(138,145,120,.3);' +
        'background:transparent;color:#8a9178;font-family:inherit;font-size:.72rem;cursor:pointer;}' +
      /* Floating launcher button */
      '.lwfb-fab{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147482000;' +
        'min-height:48px;border-radius:24px;border:1px solid rgba(200,168,75,.4);background:rgba(13,16,12,.86);' +
        'color:#e8dcc8;font-family:"DM Mono",monospace;font-size:.72rem;padding:0 14px;cursor:pointer;' +
        'box-shadow:0 6px 20px rgba(0,0,0,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);' +
        'touch-action:none;user-select:none;-webkit-user-select:none;}' +
      /* Jessie/Stephen 7/19 + 7/26: the bug must be clearable — drag it
         anywhere, or tap the x to hide it for the rest of the day. Own class
         (NOT .lwfb-x — that is the form's close button; sharing the class made
         the two rule sets fight and broke both). 48px tap zone hung off the
         fab's top-left corner, small visible dot inside it.

         ⛔ 2026-08-16 — THE CHIP WAS BIGGER THAN IT LOOKED. A 48px tap zone
         hung at -34/-30 put its far corner 34px up and left of a fab that
         reads as a 48px circle: real footprint 82x82 (mini 78x78) behind a
         24px dot. That invisible reach is what landed on Vine Runner's RUN
         button and Sprout Dice's "All Sky Wolf games". The tap zone stays 48px
         (project rule: 48px minimum touch targets, measured rendered), but the
         offset is pulled in to -26 so the zone overlaps the fab's own corner
         instead of hanging free, and the visible dot grows 24->28px. Footprint
         74x74, phantom reach beyond the dot halved (30px -> 14px). One rule for
         both variants now — the mini override is gone, so what the scanner
         below measures is what every surface ships. */
      /* 9 Dec 2026: .lwfb-fab-x is now an inert spacer that keeps this footprint (invisible, never hit); the
         hide control moved into the open form, see mountFab. */
      '.lwfb-fab-x{position:absolute;top:-26px;left:-26px;width:48px;height:48px;' +
        'display:flex;align-items:center;justify-content:center;background:transparent;cursor:pointer;}' +
      '.lwfb-fab-x span{display:block;width:28px;height:28px;border-radius:50%;' +
        'background:rgba(13,16,12,.95);border:1px solid rgba(200,168,75,.5);color:#8a9178;' +
        'font-size:15px;line-height:26px;text-align:center;font-family:sans-serif;}' +
      /* Mini fab for satellites (2026-07-27 QA sweep): the labeled pill sat on
         top of game controls in 7 of 11 games (Inkbound's move arrow, Pop N
         Lock's rotate, shop rows). Satellites get a small translucent circle
         parked above the typical bottom control bar instead. */
      '.lwfb-fab.lwfb-mini{min-height:48px;width:48px;padding:0;border-radius:50%;' +
        'font-size:1.15rem;line-height:48px;text-align:center;opacity:.72;' +
        'bottom:calc(96px + env(safe-area-inset-bottom,0px));}' +
      '.lwfb-fab.lwfb-mini:active{opacity:1;}' +
      /* yielding: a soft fade rather than a pop, so a player who is watching
         the corner sees it step aside instead of blinking out */
      '.lwfb-fab{transition:opacity .18s ease,left .18s ease,top .18s ease;}' +
      '.lwfb-fab[data-lwfb-yield="1"]{opacity:0;pointer-events:none;}' +
      /* parked: the chip is out of the way temporarily, so the dismiss badge
         stands down. That is 74px of footprint back to 48px, which is the
         difference between fitting the gutter beside a centred panel and not.
         It returns the moment the chip is home. */
      '.lwfb-fab[data-lwfb-parked="1"] .lwfb-fab-x{opacity:0;pointer-events:none;}' +
      /* the one time note that says what the bare ladybug is (18 Oct 2026) */
      '.lwfb-tip{position:fixed;z-index:2147482001;max-width:240px;box-sizing:border-box;background:#1d241b;color:#e8dcc8;' +
      'border:1px solid #c8a84b;border-radius:12px;padding:10px 12px;font:600 14px/1.35 system-ui,-apple-system,sans-serif;' +
      'box-shadow:0 6px 18px rgba(0,0,0,.45);transition:opacity .25s ease;cursor:pointer;}';
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  }

  function close() {
    var bg = document.getElementById('lwfb-bg');
    if (bg && bg.parentNode) bg.parentNode.removeChild(bg);
  }

  function open(opts) {
    injectCSS();
    close();
    var c = ctx(opts);
    var state = { type: 'bug' };

    var bg = document.createElement('div');
    bg.id = 'lwfb-bg'; bg.className = 'lwfb-bg';
    bg.addEventListener('click', function (e) { if (e.target === bg) close(); });

    var gameLine = c.game
      ? '<div class="lwfb-row"><label class="lwfb-lab">Game</label>' +
        '<input class="lwfb-inp" id="lwfb-game" value="' + esc(c.game) + '"></div>'
      : '<div class="lwfb-row"><label class="lwfb-lab">Game or screen (optional)</label>' +
        '<input class="lwfb-inp" id="lwfb-game" placeholder="e.g. Glyph Forge, Greenhouse..."></div>';

    bg.innerHTML =
      '<div class="lwfb-card" onclick="event.stopPropagation()">' +
        '<div class="lwfb-hd"><div class="lwfb-ti">Found a bug or have an idea?</div>' +
          '<button class="lwfb-x" id="lwfb-x" aria-label="Close">✕</button></div>' +
        '<div class="lwfb-row"><div class="lwfb-seg" id="lwfb-seg">' +
          '<button data-t="bug" class="on">🐞 Bug</button>' +
          '<button data-t="improvement">💡 Improvement</button>' +
        '</div></div>' +
        gameLine +
        '<div class="lwfb-row"><label class="lwfb-lab">Your name (optional)</label>' +
          '<input class="lwfb-inp" id="lwfb-name" placeholder="What should we call you?"></div>' +
        '<div class="lwfb-row"><label class="lwfb-lab" id="lwfb-dlab">What happened?</label>' +
          '<textarea class="lwfb-ta" id="lwfb-details" placeholder="Tell us what you saw, or the idea you have..."></textarea></div>' +
        '<div class="lwfb-row"><label class="lwfb-lab">Email (optional, so we can tell you when it is fixed)</label>' +
          '<input class="lwfb-inp" id="lwfb-contact" inputmode="email" placeholder="you@example.com"></div>' +
        '<input class="lwfb-hp" id="lwfb-website" tabindex="-1" autocomplete="off" aria-hidden="true" placeholder="Leave this empty">' +
        '<button class="lwfb-go" id="lwfb-go">Send it</button>' +
        '<div class="lwfb-msg" id="lwfb-msg"></div>' +
        '<div class="lwfb-note">Helpful notes can earn a Contributor title and exclusive cosmetics. Thank you for making it better.</div>' +
        (fabOn() ? '<button type="button" class="lwfb-hide" id="lwfb-hide">Hide the ladybug button until tomorrow</button>' : '') +
      '</div>';

    document.body.appendChild(bg);

    /* ⛔⛔ 2026-08-02 — THE FORM COULD NOT BE TYPED IN, AND IT COST US REPORTS.
       A player: "i am not able to type 's' space bar doesnt work ... this
       feedback was first typed on notepad and then pasted on this form! I am not
       even able to type my email address" — their address contains s, a and d.
       Cause: games bind a GLOBAL key handler and preventDefault() their controls
       without checking whether the player is typing. vinewinder:642 does exactly
       that for Space and W/A/S/D. Measured across the fleet: 39 of the 42 games
       that listen for keys are unguarded, so this form was broken on most of the
       arcade — and a broken feedback form silently costs you every OTHER bug
       report. This player only got through by pasting from Notepad; nearly
       everyone else would just leave.
       The fix lives HERE rather than in 39 games: a listener on the panel itself
       runs in the TARGET phase, before any window or document handler, so
       stopPropagation() keeps the keystroke from ever reaching the game. It does
       NOT preventDefault, so the character still types normally. Verified there
       are zero capture-phase key listeners in the fleet, which is the only thing
       that could out-run this. */
    ['keydown', 'keyup', 'keypress'].forEach(function (evt) {
      bg.addEventListener(evt, function (e) {
        var t = e.target;
        if (!t) return;
        var tag = (t.tagName || '').toUpperCase();
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable) {
          e.stopPropagation();
        }
      });
    });

    var seg = document.getElementById('lwfb-seg');
    var dlab = document.getElementById('lwfb-dlab');
    seg.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      state.type = b.getAttribute('data-t');
      [].forEach.call(seg.children, function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      dlab.textContent = state.type === 'improvement' ? "What's your idea?" : 'What happened?';
    });

    document.getElementById('lwfb-x').onclick = close;
    var hideBtn = document.getElementById('lwfb-hide');
    if (hideBtn) hideBtn.onclick = hideToday;

    var go = document.getElementById('lwfb-go');
    var msg = document.getElementById('lwfb-msg');
    go.onclick = function () {
      var details = (document.getElementById('lwfb-details').value || '').trim();
      if (details.length < 6) {
        msg.className = 'lwfb-msg err';
        msg.textContent = 'Please add a little more detail so we can act on it.';
        return;
      }
      if (document.getElementById('lwfb-website').value) { close(); return; } // honeypot
      go.disabled = true; msg.className = 'lwfb-msg'; msg.textContent = 'Sending...';

      // swFeedback wants {game, msg} — fold the form into one readable msg
      var _name = (document.getElementById('lwfb-name').value || '').trim();
      var _contact = (document.getElementById('lwfb-contact').value || '').trim();
      var _game = (document.getElementById('lwfb-game').value || '').trim();
      var payload = {
        game: _game || c.surface || 'unknown',
        msg: '[' + state.type + '] ' + details +
          (_name ? ' — from ' + _name : '') +
          (_contact ? ' <' + _contact + '>' : '') +
          (c.version ? ' (v' + c.version + ')' : '') +
          (c.surface ? ' [' + c.surface + ']' : '')
      };

      var done = false;
      function fail(t) {
        if (done) return; done = true;
        go.disabled = false;
        msg.className = 'lwfb-msg err';
        msg.textContent = t || "Couldn't send that just now. Please try again.";
      }
      try {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', ENDPOINT, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.timeout = 15000;
        xhr.ontimeout = function () { fail('That timed out. Please try again.'); };
        xhr.onerror = function () { fail(); };
        xhr.onload = function () {
          if (done) return;
          var ok = false, errt = '';
          try { var r = JSON.parse(xhr.responseText || '{}'); ok = !!r.ok; errt = r.error || ''; } catch (e) {}
          if (xhr.status >= 200 && xhr.status < 300 && ok) {
            done = true;
            msg.className = 'lwfb-msg ok';
            msg.textContent = 'Got it — thank you! 🌱';
            setTimeout(close, 1400);
          } else {
            fail(errt);
          }
        };
        xhr.send(JSON.stringify(payload));
      } catch (e) { fail(); }
    };

    setTimeout(function () { var d = document.getElementById('lwfb-details'); if (d) d.focus(); }, 60);
  }

  function button(opts) {
    injectCSS();
    var mini = opts && (opts.mini || opts.surface === 'satellite');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = (opts && opts.className) || (mini ? 'lwfb-fab lwfb-mini' : 'lwfb-fab');
    b.textContent = (opts && opts.label) || (mini ? '🐞' : '🐞 Feedback');
    b.setAttribute('aria-label', 'Report a bug or send feedback');
    b.title = 'Found a bug or have an idea? Tell us';
    b.addEventListener('click', function () { open(opts || {}); });
    return b;
  }

  // Day bucket for the fab dismissal: hidden for the rest of the local day,
  // back tomorrow. Feedback matters; permanent removal is too strong.
  function dayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  /* ══════════════════════════════════════════════════════════════════════
     FAB YIELD — 2026-08-16, fleet-wide, one place.
     ──────────────────────────────────────────────────────────────────────
     THE DEFECT (seen in screenshots, not theorised): the fab is fixed to the
     bottom-right gutter at z-index 2147482000 — two billion, nothing in a game
     can out-stack it — and the recurring shape across the arcade is a how-to-
     play / title sheet whose PRIMARY button sits at the bottom of the screen,
     exactly where the fab lives. On Vine Runner both chips sat on top of RUN
     and the game's own exit was underneath, invisible. On Sprout Dice it sat on
     "All Sky Wolf games". `node satellites/_exit_audit.mjs --fab` lists nine
     carded games that mount the fab AND own a full-screen sheet under it.

     Vine Runner had already patched it locally with
        body.vr-how-open .lwfb-fab{display:none!important}
     which is the right behaviour and the wrong home — it needs the game to know
     about the fab. Nine games would need nine of those, and game number ten
     would ship with the bug. So the fab learns to detect it instead.

     HOW IT DECIDES (no game-side cooperation, no selector list):
       Hit-test 5 points inside the fab's own footprint with
       document.elementsFromPoint. That one primitive answers, for free and
       correctly, everything a hand-rolled scan gets wrong: display:none,
       opacity:0, pointer-events:none, z-order, transforms and scroll position
       are all the browser's answer, not ours. It yields when either:
         (a) CONTROL — something tappable is under the footprint (button, a,
             input, [role=button], onclick, a .btn-ish class, or a small element
             with cursor:pointer). This is the defect stated exactly: the fab is
             eating a tap the player meant for the game.
         (b) COVER — an element under the footprint covers most of the viewport,
             is visible, and is LAYERED (something large that is not its own
             ancestor is painted beneath it). That layering test is what keeps a
             full-screen game wrapper or canvas from reading as a modal; without
             it the fab would hide itself on every canvas game forever.

     WHAT IT DOES: parks, it does not vanish. It searches a ring of candidate
     spots around the viewport's edge band, NEAREST FIRST, and takes the first
     that is EMPTY — every probe point resolving to the same big flat surface,
     so the chip is neither on content nor straddling the edge of any. Only if
     nothing on the ring is even control-free does it fade out, and even then a
     hard 20s ceiling brings it back. Two consecutive clear scans return it to
     exactly where it was, including a position the player dragged it to. Every
     move is a 180ms transition, never a teleport — see fyPin for why that
     needed doing on purpose.

     WHAT IT COSTS: one self-rescheduling timeout — 600ms after input, 2s idle,
     nothing at all while the tab is hidden or the form is open — doing at most
     5 hit tests. No MutationObserver (a game that mutates its HUD every frame
     would make that a storm), no per-frame layout reads, no document-wide
     querySelectorAll (that would scale with page size; this does not).

     WHAT IT CANNOT SEE: controls PAINTED ON A CANVAS. There is no DOM node to
     hit-test, so a canvas-drawn button under the fab is invisible to this and
     always will be. Rule (b) catches those cases only when the canvas sits
     under a layered DOM sheet.

     HOW IT FAILS: open. Every path is wrapped; any throw restores the fab
     immediately, and three throws disable the watcher for good, leaving the
     exact behaviour this file had yesterday. `window.LW_FB_NO_YIELD = true`
     turns it off outright.
     ══════════════════════════════════════════════════════════════════════ */

  var FY = {
    ACTIVE_MS:   600,    // scan cadence just after input (a sheet opens on a tap)
    IDLE_MS:    2000,    // scan cadence when nothing has happened
    ACTIVE_FOR: 4000,    // how long an input keeps us in the fast cadence
    CLEAR_STREAK:  2,    // consecutive clear scans before coming home (anti-flicker)
    HIDDEN_MAX_MS: 20000,// hard ceiling on being invisible. Non-negotiable.
    ERR_MAX:       3,    // throws before the watcher retires itself
    PAD:           6,    // probe inset from the footprint edge
    MARGIN:       12,
    TOP_MARGIN:   24,    // notch/status bar room for the top anchors
    COVER_W:    0.70,    // "covers most of the viewport": >=70% wide,
    COVER_H:    0.50,    //   >=50% tall,
    COVER_A:    0.55,    //   >=55% of the viewport's area
    UNDER_A:    0.25,    // "there is real content beneath it": >=25% of area
    STACK_MAX:    14,    // how far down a hit-test stack we bother to look
    RING_STEPS:    5,    // 6 stops per edge of ONE ring: the viewport's rim
    MAX_VERIFY:   12,    // spots given the full 5-probe test (after a 1-probe sift)
    CLEAR_PAD:     8,    // breathing room tested around a candidate spot
    SURF_W:     0.50,    // "a big flat surface to sit on": >=50% of the viewport
    SURF_H:     0.50,    //   in BOTH axes — a panel qualifies, a paragraph does not
    EDGE_BAND:  0.25,    // a park must sit within this fraction of some edge
    SETTLE_MS:   260,    // > the 180ms move, then the stylesheet takes over
    SNOOZE_MS: 60000     // after the ceiling fires: sit still, then try again
  };

  /* ⛔⛔ 2026-08-16, SAME DAY, SECOND PASS — FIVE FIXED ANCHORS WAS TOO COARSE.
     Shot on Bramblewick: the chip left the Reduced motion toggle correctly and
     landed mid-left, STRADDLING the left edge of the game's centred menu panel
     — half the circle on the panel, half on the dark page behind it, sitting
     across a line of body text. Not covering a control, so it obeyed the rule,
     and it still looked like a rendering fault. Independently: a park landed on
     Frost Watch's top-right and on Bramblewick's stage selector.

     That last one is the real lesson. Parking on "no control I can RECOGNISE"
     is not the same as parking on nothing. fyIsControl cannot see a plain div
     with a click handler bound in JS and no role, no class and no pointer
     cursor — and a stage selector is exactly that. So the parking test stopped
     asking "is anything tappable here" and started asking "is anything here at
     all". Anything we cannot identify is content, and content is enough to
     reject a spot. That one change fixes the straddle, the ugly text overlap
     and the unknown control together.

     A ring of candidates around the viewport's edge band, sorted NEAREST FIRST
     to where the chip already is, because the shortest move that works is the
     one a player can follow. */
  function fyRing(out, seen, x0, y0, x1, y1) {
    var i, n = FY.RING_STEPS;
    if (x1 < x0 || y1 < y0) return out;
    function put(x, y) {
      // The four edges share their corners, and a duplicate spot costs a real
      // probe AND a slot in the verify budget — enough of them starved the
      // search of every candidate on the second rank and it faded instead of
      // parking. Dedupe at the source.
      var k = x + ',' + y;
      if (seen[k]) return;
      seen[k] = 1;
      out.push({ x: x, y: y });
    }
    for (i = 0; i <= n; i++) {
      var t = n ? i / n : 0;
      var yy = Math.round(y0 + (y1 - y0) * t), xx = Math.round(x0 + (x1 - x0) * t);
      put(x0, yy); put(x1, yy); put(xx, y0); put(xx, y1);
    }
    return out;
  }
  // The chip may only live on the viewport's rim. Corners and edges read as
  // chrome; the centre reads as content, always.
  function fyInEdgeBand(cx, cy, vw, vh) {
    return cx <= vw * FY.EDGE_BAND || cx >= vw * (1 - FY.EDGE_BAND) ||
           cy <= vh * FY.EDGE_BAND || cy >= vh * (1 - FY.EDGE_BAND);
  }
  function fyCandidates(vw, vh, w, h) {
    var out = [], seen = {}, keep = [], i, ins = fyInsets();
    // ONE ring, the viewport's rim. An inner ring was tried and removed the same
    // day: it offered spots that scored just as well as the gutters and were
    // NEARER to home, so the chip parked dead centre on a settings label. A spot
    // that satisfies the rule and sits in the middle of the screen is worse than
    // no spot at all.
    fyRing(out, seen,
           ins.left + FY.MARGIN,
           Math.max(FY.TOP_MARGIN, ins.top + FY.MARGIN),
           vw - w - FY.MARGIN - ins.right,
           vh - h - FY.MARGIN - ins.bottom);
    for (i = 0; i < out.length; i++) {
      if (fyInEdgeBand(out[i].x + w / 2, out[i].y + h / 2, vw, vh)) keep.push(out[i]);
    }
    return keep;
  }

  /* What is under a candidate spot: 'blocked' | 'busy' | 'empty'.

     ⛔⛔ 2026-08-16, THIRD PASS — READ THE PROGRESSION BEFORE CHANGING THIS.
     Instrumented on Bramblewick, three rounds on the same page:
       round 1, no fix:  bottom right, ON the Reduced motion toggle (a control)
       round 2:          middle left, half on / half off the panel edge, on text
       round 3:          middle centre, directly on "Manual aim (advanced routing)"
     Each round satisfied the rule better than the last and LOOKED WORSE than
     the last. Two causes, both removed:
       - an inner ring of candidates offered spots that scored as well as the
         gutters and were nearer to home, so the chip walked into the middle of
         the screen. The ring is gone; parks are confined to the viewport's rim,
         because corners and edges read as chrome and the centre reads as
         content, always.
       - a "best available" fallback parked on merely-control-free space. On a
         dense settings panel EVERYTHING that is not a control is a word, so the
         fallback could only ever land on a sentence. It is gone too.
     A page is not controls and gaps. It is controls, readable content, and
     actual empty space, and only the third one is somewhere to stand. If
     nothing on the rim is genuinely empty, the honest answer is to FADE until
     the next clear scan — and the 20s ceiling still guarantees the chip comes
     back. A chip that briefly gets out of the way beats a chip on a sentence.

     EMPTY means every probe point resolves to the SAME topmost element, and
     that element is a big flat surface (or there is nothing there at all).
     BUSY means something is there — a label, a card, a row, a sentence. It is
     not somewhere to park; it is a reason to fade.
     One test, three jobs:
       - no content under the chip,
       - no STRADDLING a content edge — if one corner is on the panel and
         another is on the page behind it, the topmost elements differ and the
         spot is rejected. That is the half-on-half-off look, killed by
         definition rather than by a list of anchors,
       - no unknown controls, because anything we cannot identify still counts
         as content.
     Self-exclusion matters here and is easy to get wrong: the badge's visible
     dot is a bare <span> with NO class, so a filter that tests the returned
     node's className misses it and reads our own chrome as harmless surface,
     making an occupied spot look emptier than it is. fyIsOurs walks ANCESTORS,
     so the dot is caught by its parent .lwfb-fab-x. Proven by S14 below. */
  function fySpotClass(rect, fab, vw, vh) {
    var pts = fyProbePoints(rect, vw, vh), i, j;
    var sig = null, haveSig = false, empty = true;
    for (i = 0; i < pts.length; i++) {
      var stack = fyStackAt(pts[i][0], pts[i][1], fab);
      if (stack === null) return 'unavailable';
      var top = null;
      for (j = 0; j < stack.length; j++) {
        var el = stack[j], tag = (el.tagName || '').toUpperCase();
        if (tag === 'BODY' || tag === 'HTML') continue;
        var r = fyRect(el);
        if (!r || !fyVisible(el, r)) continue;
        if (fyIsControl(el, vw, vh)) return 'blocked';
        if (top === null) top = el;
      }
      if (top !== null) {
        var tr = fyRect(top);
        // the thing we would be sitting on has to be a big flat surface, not a
        // paragraph, a card, an icon or a stage selector. Both axes: a centred
        // menu panel is tall and qualifies, a block of body copy is wide but
        // short and does not.
        if (!(tr.width >= vw * FY.SURF_W && tr.height >= vh * FY.SURF_H)) empty = false;
      }
      if (!haveSig) { sig = top; haveSig = true; }
      else if (sig !== top) empty = false;
    }
    return empty ? 'empty' : 'busy';
  }

  var watch = null;   // one fab per page, so one watcher

  /* ⛔ 2026-08-16, FOURTH PASS — THE FOOTPRINT HAS TO STAY ON SCREEN.
     Measured on Flipbook: chip at y=4, so its badge sat at y≈-22, entirely off
     the top of the viewport. A player who wants the chip gone cannot reach the
     control that removes it, and on a real phone y=4 is inside the status bar
     and notch region anyway.

     y=4 is a fingerprint: it is `Math.max(4, ...)` from the DRAG clamp, not
     from parking. So the bad position came from a drag, or from the dragged
     position restored out of sessionStorage on a later page — and neither path
     knew the badge existed or that a notch does. Three code paths could place
     this chip (drag, restore, park) and only one of them clamped anything.
     They all go through fyClamp now, and it knows about both.

     env(safe-area-inset-*) is CSS-only, so measure it rather than guess: a
     throwaway element with the insets as padding, read once and cached, redone
     on resize/orientation. */
  var _insCache = null;
  function fyInsets() {
    if (_insCache) return _insCache;
    var out = { top: 0, right: 0, bottom: 0, left: 0 };
    try {
      var d = document.createElement('div');
      d.className = 'lwfb-sap';
      d.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
        'padding-top:env(safe-area-inset-top,0px);padding-right:env(safe-area-inset-right,0px);' +
        'padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);';
      document.body.appendChild(d);
      var cs = window.getComputedStyle(d);
      out.top = parseFloat(cs.paddingTop) || 0;
      out.right = parseFloat(cs.paddingRight) || 0;
      out.bottom = parseFloat(cs.paddingBottom) || 0;
      out.left = parseFloat(cs.paddingLeft) || 0;
      if (d.parentNode) d.parentNode.removeChild(d);
    } catch (e) {}
    _insCache = out;
    return out;
  }
  // How far the badge sticks out past the chip's own box, per side. Zero while
  // parked, because the badge is hidden then.
  function fyOverhang(fab) {
    var o = { left: 0, top: 0, right: 0, bottom: 0 };
    try {
      var kids = fab.children, badge = null, i;
      for (i = 0; kids && i < kids.length; i++) {
        if ((' ' + fyCls(kids[i]) + ' ').indexOf(' lwfb-fab-x ') > -1) { badge = kids[i]; break; }
      }
      if (!badge) return o;
      var fr = fab.getBoundingClientRect(), br = badge.getBoundingClientRect();
      if (!br || !br.width) return o;   // hidden while parked
      o.left = Math.max(0, fr.left - br.left);
      o.top = Math.max(0, fr.top - br.top);
      o.right = Math.max(0, br.right - fr.right);
      o.bottom = Math.max(0, br.bottom - fr.bottom);
    } catch (e) {}
    return o;
  }
  // The one place a position is made legal: whole footprint on screen, badge
  // included, clear of the notch and the home indicator.
  function fyClamp(x, y, fab, vw, vh) {
    var ins = fyInsets(), o = fyOverhang(fab), fr = fyRect(fab);
    var w = (fr && fr.width) || 48, h = (fr && fr.height) || 48;
    var minX = ins.left + FY.MARGIN + o.left;
    var maxX = vw - ins.right - FY.MARGIN - w - o.right;
    var minY = ins.top + FY.MARGIN + o.top;
    var maxY = vh - ins.bottom - FY.MARGIN - h - o.bottom;
    if (maxX < minX) maxX = minX;      // viewport smaller than the chip: stay legal
    if (maxY < minY) maxY = minY;
    return { x: Math.round(Math.max(minX, Math.min(maxX, x))),
             y: Math.round(Math.max(minY, Math.min(maxY, y))) };
  }

  function fyCS(el) {
    try { return window.getComputedStyle(el) || {}; } catch (e) { return {}; }
  }
  function fyRect(el) {
    try { var r = el.getBoundingClientRect(); return r || null; } catch (e) { return null; }
  }
  function fyContains(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.contains) { try { return !!a.contains(b); } catch (e) {} }
    var n = b, hops = 0;
    while (n && hops++ < 60) { if (n === a) return true; n = n.parentNode; }
    return false;
  }
  function fyCls(el) {
    var cn = el && el.className;
    return typeof cn === 'string' ? cn : (cn && cn.baseVal) || '';
  }
  // Ours = the fab, its badge, or the feedback panel. Never yield to ourselves.
  function fyIsOurs(el, fab) {
    var n = el, hops = 0;
    while (n && hops++ < 40) {
      if (n === fab) return true;
      if (n.id === 'lwfb-bg') return true;
      if ((' ' + fyCls(n) + ' ').indexOf(' lwfb-') > -1) return true;
      n = n.parentNode;
    }
    return false;
  }
  function fyVisible(el, r) {
    var cs = fyCS(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    if (cs.pointerEvents === 'none') return false;   // cannot take a tap = not in our way
    var o = parseFloat(cs.opacity);
    if (!isNaN(o) && o <= 0.05) return false;
    r = r || fyRect(el);
    return !!(r && r.width > 0 && r.height > 0);
  }
  function fyIsControl(el, vw, vh) {
    var tag = (el.tagName || '').toUpperCase();
    if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'SELECT' ||
        tag === 'TEXTAREA' || tag === 'LABEL' || tag === 'SUMMARY') return true;
    var role = null;
    try { role = el.getAttribute && el.getAttribute('role'); } catch (e) {}
    if (role && /^(button|link|menuitem|menuitemcheckbox|tab|checkbox|switch|option|radio)$/.test(role)) return true;
    var oc = null;
    try { oc = (el.getAttribute && el.getAttribute('onclick')) || el.onclick; } catch (e) {}
    if (oc) return true;
    if (/(^|[\s_-])(btn|button|cta|tap|key|pad|chip|tile)([\s_-]|$)/i.test(fyCls(el))) return true;
    // A div with cursor:pointer is a button in every game on this fleet.
    // Guard: a FULL-BLEED surface with a pointer cursor is a tap-anywhere
    // background, and treating that as a control would hide the fab on the
    // whole page. Guard on both axes, not just width — Bramblewick's settings
    // rows are 94% of a phone's width and 7% of its height, and a width-only
    // guard threw them out. They are the exact control this whole change is
    // about, so they have to survive this test.
    if (fyCS(el).cursor === 'pointer') {
      var r = fyRect(el);
      if (r && !(r.width >= vw * 0.9 && r.height >= vh * 0.4)) return true;
    }
    return false;
  }
  // Does this subtree contain anything we can identify as a control? Bounded
  // walk, no selector engine, same predicate as the point test so the two can
  // never disagree. Only ever called when a cover has already been found.
  function fyHasControls(root, vw, vh) {
    var stack = [root], budget = 300, n, i;
    while (stack.length && budget-- > 0) {
      n = stack.pop();
      if (n !== root && fyIsControl(n, vw, vh) && fyVisible(n)) return true;
      var kids = n.children;
      if (kids) for (i = 0; i < kids.length && stack.length < 300; i++) stack.push(kids[i]);
    }
    return false;
  }
  // The elements under a point, topmost first, minus our own. null = the
  // browser gives us no hit testing, so detection is not available at all.
  function fyStackAt(x, y, fab) {
    var list = null;
    if (typeof document.elementsFromPoint === 'function') {
      list = document.elementsFromPoint(x, y);
    } else if (typeof document.elementFromPoint === 'function') {
      // Single-hit fallback: step the fab out of the hit test for one call.
      var prev = fab.style.pointerEvents;
      fab.style.pointerEvents = 'none';
      var one = document.elementFromPoint(x, y);
      fab.style.pointerEvents = prev;
      list = one ? [one] : [];
    } else {
      return null;
    }
    if (!list) return [];
    var out = [];
    for (var i = 0; i < list.length && out.length < FY.STACK_MAX; i++) {
      if (list[i] && !fyIsOurs(list[i], fab)) out.push(list[i]);
    }
    return out;
  }
  /* 4 x 4 probes across the footprint (25 Nov 2026, first screen manners). The old five (four corners and
     the middle) left 20 px gaps: on Dewball at 360 x 640 the corner of "Sound: On" poked 3 px into the
     chip and 15 px under its dismiss badge, between two probes, and the chip sat on the button for good. */
  function fyProbePoints(r, vw, vh) {
    var p = FY.PAD, pts = [], out = [], i, j;
    for (j = 0; j < 4; j++) for (i = 0; i < 4; i++) {
      pts.push([r.left + p + (r.right - r.left - 2 * p) * i / 3, r.top + p + (r.bottom - r.top - 2 * p) * j / 3]);
    }
    for (i = 0; i < pts.length; i++) {
      var x = Math.round(Math.min(vw - 1, Math.max(0, pts[i][0])));
      var y = Math.round(Math.min(vh - 1, Math.max(0, pts[i][1])));
      out.push([x, y]);
    }
    return out;
  }
  // Is `rect` sitting on something the player needs? mode 'control' tests only
  // rule (a) — used when choosing a parking spot, because on a full-screen
  // sheet rule (b) is true everywhere and would leave nowhere to park.
  function fyBlockedAt(rect, fab, vw, vh, mode) {
    var pts = fyProbePoints(rect, vw, vh), i, j;
    var res = { blocked: false, why: null, cover: null, probes: 0, unavailable: false };
    for (i = 0; i < pts.length; i++) {
      var stack = fyStackAt(pts[i][0], pts[i][1], fab);
      res.probes++;
      if (stack === null) { res.unavailable = true; return res; }
      var cover = null, coverIdx = -1;
      for (j = 0; j < stack.length; j++) {
        var el = stack[j], tag = (el.tagName || '').toUpperCase();
        if (tag === 'BODY' || tag === 'HTML') continue;
        var r = fyRect(el);
        if (!r) continue;
        if (!fyVisible(el, r)) continue;
        if (fyIsControl(el, vw, vh)) { res.blocked = true; res.why = 'control'; return res; }
        if (mode === 'control') continue;
        if (cover) continue;
        if (tag === 'CANVAS' || tag === 'VIDEO' || tag === 'IMG' || tag === 'SVG') continue;
        if (r.width >= vw * FY.COVER_W && r.height >= vh * FY.COVER_H &&
            (r.width * r.height) >= vw * vh * FY.COVER_A) { cover = el; coverIdx = j; }
      }
      // A cover only counts as an overlay if it is LAYERED over other content.
      // Without this a full-bleed game wrapper reads as a modal and the fab
      // hides itself for the whole session.
      //
      // ⛔ AND ONLY IF WE CANNOT SEE ITS CONTROLS. This gate was added after the
      // checker caught the rule misfiring: Bramblewick's settings list is a
      // full-bleed sibling sitting over the game wrapper, so "layered cover"
      // was true for the whole time the menu was open and the fab would have
      // camped in the corner it fled to, long after the toggle scrolled away.
      // When a sheet has DOM controls, the point test above is the authority —
      // move only when something is genuinely underneath us. The blunt rule is
      // the fallback for sheets whose buttons we cannot see at all (drawn on a
      // canvas, or exotic enough that fyIsControl misses them), which is
      // exactly the case where being blunt is the only option left.
      if (cover && fyHasControls(cover, vw, vh)) cover = null;
      if (cover) {
        for (j = coverIdx + 1; j < stack.length; j++) {
          var u = stack[j], utag = (u.tagName || '').toUpperCase();
          if (utag === 'BODY' || utag === 'HTML') continue;
          if (fyContains(u, cover) || fyContains(cover, u)) continue;
          var ur = fyRect(u);
          if (ur && (ur.width * ur.height) >= vw * vh * FY.UNDER_A) {
            res.blocked = true; res.why = 'cover'; res.cover = cover; return res;
          }
        }
      }
    }
    return res;
  }

  /* ---- fab state: home / parked / hidden ---------------------------------
     Every one of these is reversible, and `fyGoHome` is reachable from the
     clear branch, the error handler AND the 20s ceiling. There is no path that
     hides the fab and forgets about it. */
  function fyMeasure(w) {
    var fr = fyRect(w.el);
    if (!fr) return null;
    var u = { left: fr.left, top: fr.top, right: fr.right, bottom: fr.bottom };
    if (w.badge) {
      var br = fyRect(w.badge);
      if (br && br.width > 0) {
        if (br.left < u.left) u.left = br.left;
        if (br.top < u.top) u.top = br.top;
        if (br.right > u.right) u.right = br.right;
        if (br.bottom > u.bottom) u.bottom = br.bottom;
      }
    }
    u.width = u.right - u.left; u.height = u.bottom - u.top;
    u.offX = fr.left - u.left; u.offY = fr.top - u.top;   // badge overhang
    u.fabW = fr.right - fr.left; u.fabH = fr.bottom - fr.top;
    return u;
  }
  function fySnapshot(el) {
    return { left: el.style.left, top: el.style.top, right: el.style.right, bottom: el.style.bottom };
  }
  /* A transition from `right/bottom` to `left/top` DOES NOT ANIMATE — the start
     value is `auto`, so the chip teleports: bottom-right one frame, mid-left the
     next, and the player has no way to read what happened. Pin the current
     position in px, flush it, and only then write the target. */
  function fyPin(el) {
    if (el.style.left && el.style.left !== 'auto') return;   // already in px
    var r = fyRect(el);
    if (!r) return;
    el.style.left = Math.round(r.left) + 'px';
    el.style.top = Math.round(r.top) + 'px';
    el.style.right = 'auto'; el.style.bottom = 'auto';
    var flush = el.offsetWidth;   // read forces the pin to land before the move
    return flush;
  }
  function fyGoHome(w, animate) {
    if (!w || !w.el) return;
    var el = w.el, s = w.home || {};
    if (el.removeAttribute) { el.removeAttribute('data-lwfb-yield'); el.removeAttribute('data-lwfb-parked'); }
    if (animate && w.homeRect && w.state === 'parked') {
      fyPin(el);
      el.style.left = Math.round(w.homeRect.left + w.homeRect.offX) + 'px';
      el.style.top = Math.round(w.homeRect.top + w.homeRect.offY) + 'px';
      w.state = 'home'; w.hiddenAt = 0; w.tier = null;
      // Once the move has played, hand the position back to the stylesheet, so
      // env(safe-area-inset) and rotation keep working. Same pixels either way,
      // so there is nothing to see at the swap.
      if (w.settle) { try { clearTimeout(w.settle); } catch (e) {} }
      try {
        w.settle = setTimeout(function () {
          w.settle = null;
          if (!w || w.state !== 'home') return;
          el.style.left = s.left || ''; el.style.top = s.top || '';
          el.style.right = s.right || ''; el.style.bottom = s.bottom || '';
        }, FY.SETTLE_MS);
      } catch (e) {}
      return;
    }
    el.style.left = s.left || ''; el.style.top = s.top || '';
    el.style.right = s.right || ''; el.style.bottom = s.bottom || '';
    w.state = 'home'; w.hiddenAt = 0; w.tier = null;
  }
  function fyMoveTo(w, x, y, size, tier) {
    var el = w.el;
    if (el.setAttribute) el.setAttribute('data-lwfb-parked', '1');   // hides the badge
    fyPin(el);
    el.style.left = Math.round(x + size.offX) + 'px';
    el.style.top = Math.round(y + size.offY) + 'px';
    el.style.right = 'auto'; el.style.bottom = 'auto';
    if (el.removeAttribute) el.removeAttribute('data-lwfb-yield');
    w.state = 'parked'; w.tier = tier; w.hiddenAt = 0;
  }
  function fyFade(w) {
    // Not display:none — the box has to stay measurable so the next scan can
    // still ask "is home clear yet" without guessing at geometry.
    if (w.el.setAttribute) w.el.setAttribute('data-lwfb-yield', '1');
    if (w.state !== 'hidden') w.hiddenAt = Date.now();
    w.state = 'hidden'; w.tier = null;
  }
  // The topmost thing at one point: an element, null for bare page, 'control',
  // or 'unavailable'. Used as a cheap one-probe sift before the real test.
  function fyTopAt(x, y, fab, vw, vh) {
    var stack = fyStackAt(x, y, fab), j;
    if (stack === null) return 'unavailable';
    for (j = 0; j < stack.length; j++) {
      var el = stack[j], tag = (el.tagName || '').toUpperCase();
      if (tag === 'BODY' || tag === 'HTML') continue;
      var r = fyRect(el);
      if (!r || !fyVisible(el, r)) continue;
      if (fyIsControl(el, vw, vh)) return 'control';
      return el;
    }
    return null;
  }

  function fyYield(w, vw, vh) {
    // Park on the FAB'S OWN BOX, not the union with the dismiss badge. The badge
    // is hidden while parked (fyMoveTo sets data-lwfb-parked), which takes the
    // footprint from 74px back to 48px — the difference between fitting the
    // gutter beside a centred panel and not fitting it. The badge comes back the
    // moment the chip is home, which is where anyone reaches for it anyway.
    var size = w.parkSize || w.size;
    if (!size || !size.width) { fyFade(w); return; }
    var cands = fyCandidates(vw, vh, size.width, size.height), i;
    var hx = w.homeRect ? (w.homeRect.left + w.homeRect.right) / 2 : vw;
    var hy = w.homeRect ? (w.homeRect.top + w.homeRect.bottom) / 2 : vh;

    /* PHASE 1 — one probe per candidate, across the whole ring. Cheap, and it
       has to be the whole ring: capping a nearest-first 5-probe search at N
       spots meant the search could stop before it ever reached a clean one and
       settle for a merely-control-free spot instead. That is how it parked
       clipping the corner of a stage selector. Sift everything, then spend the
       expensive test on the best few. */
    var pool = [];
    for (i = 0; i < cands.length; i++) {
      var c = cands[i];
      // Don't "move" to where we already are — that spot is why we are yielding.
      if (w.homeRect && Math.abs(c.x - w.homeRect.left) < 10 &&
          Math.abs(c.y - w.homeRect.top) < 10) continue;
      var top = fyTopAt(Math.round(c.x + size.width / 2), Math.round(c.y + size.height / 2),
                        w.el, vw, vh);
      if (top === 'unavailable') { fyFade(w); return; }
      if (top === 'control') continue;
      var rank = 1;
      if (top === null) rank = 0;
      else {
        var tr = fyRect(top);
        if (tr && tr.width >= vw * FY.SURF_W && tr.height >= vh * FY.SURF_H) rank = 0;
      }
      var dx = c.x + size.width / 2 - hx, dy = c.y + size.height / 2 - hy;
      c.rank = rank; c.d = dx * dx + dy * dy;
      pool.push(c);
    }
    // big flat surfaces first, then nearest — a short move to a clean spot
    pool.sort(function (a, b) { return (a.rank - b.rank) || (a.d - b.d); });

    /* PHASE 2 — the real 5-probe test on the best few, with CLEAR_PAD of
       breathing room. Probes sit 6px inside the box, so without the padding a
       candidate could clip the last two pixels of a button and sail past it. */
    var tried = 0;
    for (i = 0; i < pool.length && tried < FY.MAX_VERIFY; i++) {
      var c2 = pool[i], pad = FY.CLEAR_PAD;
      tried++;
      var cls = fySpotClass({ left: c2.x - pad, top: c2.y - pad,
                              right: c2.x + size.width + pad, bottom: c2.y + size.height + pad,
                              width: size.width + pad * 2, height: size.height + pad * 2 },
                            w.el, vw, vh);
      if (cls === 'unavailable') { fyFade(w); return; }
      if (cls === 'empty') { fyMoveTo(w, c2.x, c2.y, size, 'empty'); return; }
    }
    /* Nothing on the rim is genuinely empty. NO FALLBACK — there used to be one
       and it is what put the chip on a settings label. Fade, and let the next
       clear scan bring it back. The ceiling in fyScan means this can never last
       more than 20 seconds. */
    fyFade(w);
  }

  function fyScan() {
    var w = watch;
    if (!w || w.off || !w.el || !w.el.parentNode) return { skip: 'no-fab' };
    if (document.getElementById && document.getElementById('lwfb-bg')) return { skip: 'form-open' };
    if (document.hidden === true) return { skip: 'doc-hidden' };
    if (w.dragging) return { skip: 'dragging' };
    var vw = window.innerWidth || 0, vh = window.innerHeight || 0;
    if (!vw || !vh) return { skip: 'no-viewport' };

    // Snoozing: the ceiling just fired, so leave the chip alone for a minute
    // rather than fading it again the instant it becomes visible.
    if (w.snoozeUntil && Date.now() < w.snoozeUntil) return { skip: 'snoozed' };
    if (w.state === 'home') {
      var m = fyMeasure(w);
      if (!m || !m.width) return { skip: 'unmeasurable' };
      w.size = m; w.homeRect = m;
      // the parked footprint: the chip alone, badge hidden. offX/offY are 0
      // because with the badge gone there is no overhang to compensate for.
      w.parkSize = { width: m.fabW, height: m.fabH, offX: 0, offY: 0 };
    }
    if (!w.homeRect) return { skip: 'unmeasurable' };

    var home = fyBlockedAt(w.homeRect, w.el, vw, vh, 'full');
    if (home.unavailable) {           // no hit testing on this browser at all
      fyGoHome(w); w.off = true;
      return { skip: 'no-hit-testing' };
    }

    if (!home.blocked) {
      w.clearRun++;
      if (w.state !== 'home' && w.clearRun >= FY.CLEAR_STREAK) fyGoHome(w, true);
      return { blocked: false, state: w.state, probes: home.probes };
    }

    w.clearRun = 0;
    if (w.state === 'home') {
      fyYield(w, vw, vh);
    } else if (w.state === 'parked') {
      // Re-park only if something TAPPABLE has arrived under us. Content
      // drifting past a parked chip is cosmetic; chasing it would make the chip
      // hop on every scroll, which is its own kind of broken.
      var here = fyRect(w.el);
      var ps = w.parkSize || w.size;
      if (here && ps) {
        var cur = { left: here.left, top: here.top,
                    right: here.left + ps.width, bottom: here.top + ps.height,
                    width: ps.width, height: ps.height };
        // Parked spots are only ever EMPTY ones. If this one stops being empty
        // — the list scrolled, a row moved in — go and find another or fade.
        // The old check only re-acted to controls, so the chip sat on whatever
        // text drifted underneath it.
        if (fySpotClass(cur, w.el, vw, vh) !== 'empty') fyYield(w, vw, vh);
      }
    } else if (w.state === 'hidden') {
      // ⛔ THE CEILING. Nothing in this file may leave the fab invisible longer
      // than this. If a page really is wall-to-wall content we hand the player
      // back yesterday's behaviour — a fab sitting on something — because a fab
      // in the way still reports bugs and a fab that is gone reports nothing.
      //
      // It SNOOZES rather than retiring. Fading is common now that there is no
      // "best available" fallback, so retiring the watcher on the first long
      // fade would strand the chip on a control for the rest of the session —
      // round 1 again, permanently. A snooze sits still for a minute and then
      // starts behaving again once the page has moved on.
      if (w.hiddenAt && (Date.now() - w.hiddenAt) >= FY.HIDDEN_MAX_MS) {
        /* First screen manners (25 Nov 2026): the ceiling never puts the chip back ON a control. A page
           whose home corner is a button keeps the chip faded until the screen changes (the form stays
           reachable from the game's own menu); a cover-only block (a canvas sheet) still comes home. */
        if (fyBlockedAt(w.homeRect, w.el, vw, vh, 'control').blocked) { w.hiddenAt = Date.now(); fyYield(w, vw, vh); }
        else { fyGoHome(w); w.snoozeUntil = Date.now() + FY.SNOOZE_MS; w.forced = true; }
      } else {
        fyYield(w, vw, vh);   // an anchor may have freed up
      }
    }
    return { blocked: true, why: home.why, state: w.state, tier: w.tier, probes: home.probes };
  }

  function fyOnError(e) {
    var w = watch;
    if (!w) return;
    w.errRun = (w.errRun || 0) + 1;
    w.lastError = (e && e.message) || String(e);
    try { fyGoHome(w); } catch (e2) {}   // visible first, always
    if (w.errRun >= FY.ERR_MAX) {
      w.off = true;
      if (w.timer) { try { clearTimeout(w.timer); } catch (e3) {} w.timer = null; }
    }
  }
  function fyTick() {
    var w = watch;
    if (!w) return;
    w.timer = null;
    try { w.last = fyScan(); w.errRun = 0; } catch (e) { fyOnError(e); }
    fySchedule();
  }
  function fySchedule() {
    var w = watch;
    if (!w || w.off || w.timer) return;
    var delay = (Date.now() < (w.activeUntil || 0)) ? FY.ACTIVE_MS : FY.IDLE_MS;
    try { w.timer = setTimeout(fyTick, delay); } catch (e) {}
  }
  function fyBump(ev) {
    var w = watch;
    if (!w || w.off) return;
    // A resize invalidates the geometry we parked against, and homeRect was
    // measured in the old viewport. Come home first, re-measure on the next
    // scan, yield again if it is still blocked.
    if (ev && (ev.type === 'resize' || ev.type === 'orientationchange')) {
      _insCache = null;   // the notch moves when the phone turns
      try {
        if (w.state !== 'home') { fyGoHome(w); w.homeRect = null; w.clearRun = 0; }
        // A dragged home was legal on the old viewport; it may be off-screen on
        // the new one. Rotating a phone must not strand the dismiss badge.
        var hm = w.home || {};
        if (hm.left && hm.left !== 'auto') {
          var cp = fyClamp(parseFloat(hm.left), parseFloat(hm.top), w.el,
                           window.innerWidth, window.innerHeight);
          w.home = { left: cp.x + 'px', top: cp.y + 'px', right: 'auto', bottom: 'auto' };
          w.el.style.left = cp.x + 'px'; w.el.style.top = cp.y + 'px';
          w.homeRect = null;
        }
      } catch (e) {}
    }
    var now = Date.now();
    w.activeUntil = now + FY.ACTIVE_FOR;
    if (now - (w.lastBump || 0) < 120) return;   // one reschedule per burst
    w.lastBump = now;
    if (w.timer) { try { clearTimeout(w.timer); } catch (e) {} w.timer = null; }
    try { w.timer = setTimeout(fyTick, 90); } catch (e) {}
  }
  function fyStartWatch(el, badge) {
    if (window.LW_FB_NO_YIELD === true) return null;
    watch = { el: el, badge: badge, state: 'home', home: fySnapshot(el),
              size: null, homeRect: null, clearRun: 0, hiddenAt: 0, errRun: 0,
              off: false, timer: null, activeUntil: Date.now() + FY.ACTIVE_FOR,
              lastBump: 0, dragging: false, tier: null, settle: null, forced: false,
              snoozeUntil: 0, last: null };
    // 'scroll' matters as much as 'pointerdown'. Bramblewick (2026-08-16, shot
    // on screen) has no overlay at all — an ordinary "Reduced motion" toggle in
    // a long settings list scrolls INTO the bottom-right corner and lands under
    // the fab. Nothing opens, nothing is clicked; the page just moves. Capture
    // phase so scrolls inside a nested scroller are heard too. fyBump only
    // stamps a time and reschedules at most once per 120ms, so a flung list
    // costs a handful of timestamp writes, not a scan per frame.
    var evts = ['pointerdown', 'pointerup', 'keydown', 'scroll', 'wheel', 'touchmove',
                'resize', 'orientationchange'];
    for (var i = 0; i < evts.length; i++) {
      try { window.addEventListener(evts[i], fyBump, { capture: true, passive: true }); }
      catch (e) { try { window.addEventListener(evts[i], fyBump, true); } catch (e2) {} }
    }
    try { document.addEventListener('visibilitychange', fyBump, false); } catch (e) {}
    fySchedule();
    return watch;
  }

  var fabWaiting = false;
  var fabEl = null;   // the mounted chip, so the open form can offer to hide it for the day
  function fabOn() { return !!(fabEl && fabEl.parentNode); }
  function hideToday() {
    try { localStorage.setItem('lwfb_hidden_day', dayKey()); } catch (e) {}
    if (fabEl && fabEl.parentNode) fabEl.parentNode.removeChild(fabEl);
    if (watch) { if (watch.timer) { try { clearTimeout(watch.timer); } catch (e2) {} } watch.off = true; watch.timer = null; }
    close();
  }
  function mountFab(opts) {
    if (document.querySelector('.lwfb-fab')) return;
    /* 23 Nov 2026 (first screen manners): in a game (the mini ladybug) nothing shows until the player's first move AND
       half a minute; the hub and the portal keep their labelled button at once. opts.now or window.LW_FB_NOW skips the wait. */
    var inGame = opts && (opts.mini || opts.surface === 'satellite');
    if (inGame && !opts.now && window.LW_FB_NOW !== true && !MN.isOpen()) {
      if (fabWaiting) return; fabWaiting = true;
      MN.when(function () { fabWaiting = false; mountFab(opts); });
      return;
    }
    // Respect a dismissal (Stephen 7/19 + 7/26: full-screen players must be
    // able to clear the button). Hidden until tomorrow, then it returns.
    try { if (localStorage.getItem('lwfb_hidden_day') === dayKey()) return; } catch (e) {}
    var b = button(opts);
    /* opts.home — a game whose controls are PAINTED (canvas/SVG) has nothing
       the yield scanner can detect, so the bottom-right park can sit dead on
       a drawn button and eat its touches. Shot on screen 2026-08-21: Rabbit
       Samurai's JUMP circle at bottom-right, mini fab + badge on top of it,
       every solo jump tap swallowed. Such games opt into a different home.
       40px top clearance = 26px badge overhang + margin. */
    if (opts && opts.home === 'top-right') {
      b.style.bottom = 'auto';
      b.style.top = 'calc(40px + env(safe-area-inset-top,0px))';
    } else if (opts && opts.home === 'top-left') {
      b.style.bottom = 'auto'; b.style.right = 'auto';
      b.style.top = 'calc(40px + env(safe-area-inset-top,0px))';
      b.style.left = '40px';
    }
    /* 9 Dec 2026: the hide badge no longer hides anything. It was a child of the chip with a 48 px zone over the
       chip's corner, and Chrome's touch adjustment gives a tap to the innermost element that answers it: on a phone
       about four taps in ten on the chip hid it for the day and opened nothing. Hiding for the day is now a button in
       the open form (hideToday), so every tap on the chip opens the form. Same storage key, same day stamp.
       Its box stays as an inert spacer (invisible, never hit, no listener, no dot) because the step aside, the drag
       clamp and the pages that restyle .lwfb-fab-x all measure it: without it the chip would rest on screens it
       stepped aside from before (seen on Flipbook and Pollen Panic). */
    var x = document.createElement('span');
    x.className = 'lwfb-fab-x';
    x.setAttribute('aria-hidden', 'true');
    x.style.visibility = 'hidden';
    x.style.pointerEvents = 'none';
    b.appendChild(x);
    fabEl = b;
    // drag anywhere: past a small slop the tap becomes a move; position is
    // remembered for the session so it stays where the player parked it
    var drag = null;
    try {
      var saved = sessionStorage.getItem('lwfb_pos');
      if (saved) {
        var sp = JSON.parse(saved);
        // Clamp on the way IN. sessionStorage survives navigation, so a position
        // dragged on one page (or one screen size) is restored on every later
        // one — which is the likeliest way the chip reached y=4 on Flipbook
        // without anybody dragging it there.
        b.style.left = sp.l + 'px'; b.style.top = sp.t + 'px';
        b.style.right = 'auto'; b.style.bottom = 'auto';
        var rp = fyClamp(sp.l, sp.t, b, window.innerWidth, window.innerHeight);
        b.style.left = rp.x + 'px'; b.style.top = rp.y + 'px';
      }
    } catch (e) {}
    b.addEventListener('pointerdown', function (ev) {
      drag = { sx: ev.clientX, sy: ev.clientY, moved: false,
               bx: b.getBoundingClientRect().left, by: b.getBoundingClientRect().top };
      if (watch) watch.dragging = true;   // the scanner keeps its hands off mid-drag
      b.style.transition = 'none';        // a 180ms ease on a finger drag is lag
    });
    window.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      var dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 10) return;
      drag.moved = true;
      // Clamped so the WHOLE footprint stays on screen — badge included, notch
      // and home indicator excluded. The old clamp was Math.max(4, ...) on the
      // chip's own box, which let the badge hang off the top of the viewport
      // where nobody can reach it. Measured on Flipbook at y=4.
      var np = fyClamp(drag.bx + dx, drag.by + dy, b, window.innerWidth, window.innerHeight);
      b.style.left = np.x + 'px'; b.style.top = np.y + 'px';
      b.style.right = 'auto'; b.style.bottom = 'auto';
      ev.preventDefault();
    });
    window.addEventListener('pointerup', function () {
      if (!drag) return;
      if (drag.moved) {
        // a drag is not a click — swallow the click that follows
        var stop = function (ce) { ce.stopPropagation(); ce.preventDefault(); b.removeEventListener('click', stop, true); };
        b.addEventListener('click', stop, true);
        try { sessionStorage.setItem('lwfb_pos', JSON.stringify({ l: parseInt(b.style.left) || 0, t: parseInt(b.style.top) || 0 })); } catch (e) {}
        // Where the player parked it IS home now. Yielding still applies, and
        // when the way is clear again it comes back HERE, not to the corner.
        if (watch) { watch.home = fySnapshot(b); watch.state = 'home'; watch.homeRect = null; watch.clearRun = 0; }
      }
      if (watch) watch.dragging = false;
      b.style.transition = '';
      drag = null;
    });
    document.body.appendChild(b);
    // Start watching only once the fab is in the document — measuring a
    // detached element gives a 0x0 rect and the first scan would be a no-op.
    try { fyStartWatch(b, x); } catch (e) {}
    // 18 Oct 2026, Stephen: "We need to make the lady bug an explanation". In a game the button is a bare ladybug
    // and nothing says what it is, so the first time a player meets it (once per device) a note beside it says so.
    if (b.classList.contains('lwfb-mini')) { try { explainOnce(b); } catch (e) {} }
  }

  /* 23 Nov 2026 (first screen manners): the note used to land 1.5 s after load wherever the fab was, on Shell Shuffle's
     Start, Cipher Bloom's title, Frost Watch's How button. Now it waits its turn (one shared pop-up at a time), and it is
     placed only where nothing of the game's is under it: above the ladybug, beside it, or below it, whichever is free.
     No free place: it tries again every few seconds for two minutes, then waits for the next visit (not marked seen). */
  function explainOnce(b) {
    try { if (localStorage.getItem('lwfb_explained') === '1') return; } catch (e) { return; }
    var tries = 0;
    function attempt() {
      tries++;
      if (tries > 40 || !b.parentNode) return;
      if (b.getAttribute('data-lwfb-yield') === '1' || !MN.claim('tip')) { setTimeout(attempt, 3000); return; }
      var r = b.getBoundingClientRect();
      if (!r.width) { MN.release('tip'); return; }
      var tip = document.createElement('div');
      tip.className = 'lwfb-tip';
      tip.setAttribute('role', 'status');
      tip.textContent = 'Found a bug or have an idea? Tap the ladybug to tell us.';
      tip.style.visibility = 'hidden'; tip.style.left = '0px'; tip.style.top = '0px';
      document.body.appendChild(tip);
      var tw = tip.offsetWidth, th = tip.offsetHeight, W = window.innerWidth, H = window.innerHeight;
      var spots = [
        { l: r.right - tw, t: r.top - th - 10 },                       // above, right aligned (as before)
        { l: r.left - tw - 10, t: r.top + r.height / 2 - th / 2 },      // to its left
        { l: r.right - tw, t: r.bottom + 10 },                         // below
        { l: r.right + 10, t: r.top + r.height / 2 - th / 2 }           // to its right
      ], i, at = null;
      for (i = 0; i < spots.length && !at; i++) {
        var L = Math.max(8, Math.min(W - tw - 8, spots[i].l)), T = spots[i].t;
        if (T < 8 || T + th > H - 8) continue;
        if (MN.seatFree({ left: L, top: T, right: L + tw, bottom: T + th })) at = { l: L, t: T };
      }
      if (!at) { if (tip.parentNode) tip.parentNode.removeChild(tip); MN.release('tip'); setTimeout(attempt, 3000); return; }
      tip.style.left = at.l + 'px';
      tip.style.top = at.t + 'px';
      tip.style.visibility = '';
      try { localStorage.setItem('lwfb_explained', '1'); } catch (e) {}
      var gone = false;
      var hide = function () {
        if (gone) return;
        gone = true;
        tip.style.opacity = '0';
        setTimeout(function () { if (tip.parentNode) tip.parentNode.removeChild(tip); MN.release('tip'); }, 260);
      };
      tip.addEventListener('click', hide);
      b.addEventListener('pointerdown', hide);
      setTimeout(hide, 7000);
    }
    setTimeout(attempt, 1500);
  }

  window.LW_Feedback = {
    open: open, button: button, mountFab: mountFab, close: close,
    /* Test surface for feedback_check.mjs. There is no browser on the build box
       (ten agents, two cores), so the checker runs THIS logic against a stub
       DOM rather than a mirror of it — the rarity-sim lesson: never hand-mirror
       the thing you are verifying. Nothing in the app calls these. */
    _fab: {
      scan: fyScan, tick: fyTick, bump: fyBump, watcher: function () { return watch; },
      state: function () { return watch ? (watch.off ? 'off:' + watch.state : watch.state) : 'unmounted'; },
      blockedAt: fyBlockedAt, isControl: fyIsControl, visible: fyVisible,
      measure: fyMeasure, goHome: fyGoHome, FY: FY,
      candidates: fyCandidates, spotClass: fySpotClass
    }
  };
})();
