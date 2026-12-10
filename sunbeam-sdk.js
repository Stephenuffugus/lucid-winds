/* ════════════════════════════════════════════════════════════════════════
 * Sunbeam SDK — Sky Wolf Studio shared currency
 *
 *   Hosted at: https://lucidwinds.com/sunbeam-sdk.js
 *   Version:   2.0.0
 *
 * Drop-in module for constellation games (Sweet Spot, Glyph Forge, Tarot
 * Run, Bar Brawl, etc.) to participate in the shared Sunbeam economy.
 *
 *   <script src="https://lucidwinds.com/sunbeam-sdk.js?v=2"></script>
 *   <script>
 *     Sunbeam.init({ gameId: 'glyphforge' }).then(function(state){
 *       // state = { ready:true, signedIn:bool, uid:string|null }
 *     });
 *
 *     // On a meaningful in-game event:
 *     Sunbeam.earn(3, 'glyphforge:level_complete').then(function(r){
 *       // r = { ok, balance, earned, pending }
 *     });
 *
 *     Sunbeam.onChange(function(state){
 *       updateBalanceUI(state.confirmed, state.pending);
 *     });
 *   </script>
 *
 * IDENTITY MODEL — local-earn + claim-on-signup
 *   - Anonymous players accumulate sunbeams in localStorage under the key
 *     'sws_pending_sunbeams' (client-side, untrusted).
 *   - On Firebase sign-in, Sunbeam.claim() auto-fires and reconciles the
 *     local pending bucket into the player's vault via the server
 *     claimPending Cloud Function. Server enforces low-trust caps and
 *     discards excess.
 *   - Plant minting (Sunbeam.mintPlant) stays account+server gated. An
 *     anonymous call returns { needSignIn:true } instead of an error.
 *
 * BUNDLED CONFIG
 *   The Firebase web config for the focus-grove-fffa8 project is bundled
 *   into this file so host games never see it. Host pages do NOT call
 *   firebase.initializeApp themselves; Sunbeam.init does that.
 *
 * AUTO-LOADING (lazy since 2.2.0, 2026-12-03)
 *   NO ACCOUNT TRAFFIC BEFORE THE FIRST TOUCH. A page that only
 *   loads and calls init() makes no request to any Firebase or Google
 *   address: init() reads only this device (localStorage + the Firebase
 *   IndexedDB session store, opened read-only and never created) and
 *   resolves at once. The Firebase compat scripts (~250 KB gzipped) are
 *   loaded by _wake() on the first touch, click or key press on the page
 *   (once, quietly), or sooner if the game asks for something that needs
 *   the account: earn, balance, claim, mintPlant, the sign-in helpers, or
 *   Sunbeam.wake(). Also on load when this tab is coming back from a Google
 *   sign-in by redirect (and only then). A player with a session on this device waits for the wake
 *   inside earn() so the earn still goes to the server; an anonymous
 *   player's earn lands in the local bucket at once while the wake runs
 *   behind it, and auto-claim moves it up if a session turns up.
 *   Before the wake, snapshots report signedIn/uid from the stored session
 *   and awake:false; confirmed is the last balance this device saw.
 *
 * RATE LIMITS (client-side guards on the anon path; server enforces too)
 *   per-call:     1..200
 *   per-minute:   100 sunbeams (anon)
 *   per-day:      500 sunbeams (anon)
 *   The signed-in path goes straight to the earnHashes Cloud Function
 *   which enforces its own server limits (300/min, 5000/day per uid).
 *
 * ──────────────────────────────────────────────────────────────────────── */

(function(global){
  'use strict';

  /* ⛔⛔ TYPING GUARD — 2026-08-02.
     A player could not type "s" or a space into the feedback form, and could not
     enter their own email address. Games bind a GLOBAL key handler and
     preventDefault() their controls without asking whether the player is typing:
     vinewinder does it for Space and W/A/S/D, and 39 of the 42 games in the
     fleet that listen for keys do the same. Every text field on those pages was
     affected, not only the feedback form — name entry, code redemption, search.
     This guard sits on DOCUMENT in the BUBBLE phase. Key events go
     target → ... → document → window, so it always runs BEFORE a window-level
     game handler no matter which script registered first, and stopPropagation
     here keeps the game from ever seeing the keystroke. It never calls
     preventDefault, so the character still types normally. Verified: zero
     capture-phase key listeners exist in the fleet, which is the only thing that
     could out-run this. Eight games listen on document itself; those registered
     before this SDK still fire, which is why feedback.js ALSO guards its own
     panel at the target phase. Belt and braces, because the cost of getting it
     wrong is losing every bug report a player ever tries to send. */
  (function(){
    if (!global.document || global.__swsTypingGuard) return;
    global.__swsTypingGuard = true;
    var editable = function (t) {
      if (!t) return false;
      var tag = (t.tagName || '').toUpperCase();
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable === true;
    };
    ['keydown', 'keyup', 'keypress'].forEach(function (evt) {
      global.document.addEventListener(evt, function (e) {
        if (editable(e.target)) e.stopPropagation();
      });
    });
  })();

  var VERSION = '2.2.0';   // 2.2.0 (2026-12-03) asleep until the first touch; 2.1.0 (2026-08-01) the shared share card

  // ── Bundled Firebase config (public; only identifies the project) ──
  var FIREBASE_CONFIG = {
    apiKey:            'AIzaSyBAE_JvPixhHwt4ziu8LdZ7HAszd9T58zY',
    authDomain:        'focus-grove-fffa8.firebaseapp.com',
    projectId:         'focus-grove-fffa8',
    storageBucket:     'focus-grove-fffa8.firebasestorage.app',
    messagingSenderId: '739627513827',
    appId:             '1:739627513827:web:3d4088a90fd388730652d6'
  };
  var FUNCTIONS_REGION = 'us-central1';
  var FIREBASE_COMPAT_VERSION = '10.7.0';
  var FIREBASE_COMPAT_BASE = 'https://www.gstatic.com/firebasejs/' + FIREBASE_COMPAT_VERSION + '/';
  var FIREBASE_COMPAT_MODULES = ['firebase-app-compat.js','firebase-auth-compat.js','firebase-functions-compat.js','firebase-firestore-compat.js'];

  // ── Client-side anon guards (server enforces final caps independently) ──
  var MAX_PER_CALL = 200;
  var MAX_PER_MINUTE_ANON = 100;
  var MAX_PER_DAY_ANON = 500;
  // ── Fleet-wide daily earn cap (2026-07-08, Stephen) ──
  // Every same-origin studio game shares THIS SDK + localStorage, so the
  // dailyBucket below is a fleet-wide daily total. Per-game caps (30/day) don't
  // bound the aggregate across ~20 games — a player hopping games could grind
  // plants far faster than the 30-sunbeams-per-plant anchor intends. This caps
  // total sunbeams earned/day across ALL same-origin games (≈3 plants/day) and
  // applies to the signed-in AND anonymous paths.
  var MAX_PER_DAY_GLOBAL = 90;

  // ── localStorage keys ──
  var KEY_PENDING = 'sws_pending_sunbeams';
  var KEY_ANON_ID = 'sws_sunbeam_anon_id';
  var KEY_CONFIRMED_CACHE = 'sws_sunbeam_confirmed_cache';
  // No session note of our own: the only record of "signed in on this device"
  // is Firebase's own store, which every copy of this file (old ones served by
  // a game's service worker included) reads and writes the same way. A note of
  // our own could say "signed in" after an old copy signed the player out.
  // Our mark that THIS tab left for a Google sign-in by redirect (sessionStorage,
  // set just before leaving, cleared once the sign-in is finished).
  var KEY_REDIRECT_MARK = 'sws_sunbeam_redirect';
  var REDIRECT_MARK_MAX_MS = 30 * 60000;
  var APP_NAME = 'sunbeam-sdk';
  // Where Firebase itself keeps the session for this app.
  var FB_USER_KEY = 'firebase:authUser:' + FIREBASE_CONFIG.apiKey + ':' + APP_NAME;
  var FB_REDIRECT_KEY = 'firebase:pendingRedirect:' + FIREBASE_CONFIG.apiKey + ':' + APP_NAME;

  // ── Internal state ──
  var _gameId = null;
  var _initialized = false;
  var _initPromise = null;
  var _firebase = null;
  var _auth = null;
  var _functions = null;
  var _firestore = null;
  var _earnFn = null;
  var _claimFn = null;
  var _mintFn = null;
  var _listeners = [];
  var _autoClaimInFlight = false;
  var _hint = null;          // { uid } when this device holds a session; null otherwise
  var _awake = false;        // Firebase loaded and first auth state known
  var _wakePromise = null;

  function _now(){ return Date.now(); }
  function _dayBucket(ms){ return Math.floor(ms / 86400000); }
  function _minuteBucket(ms){ return Math.floor(ms / 60000); }

  function _err(code, msg){
    var e = new Error(msg); e.code = code; return e;
  }

  function _safeGet(key){
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
    catch(e) { return null; }
  }
  function _safeSet(key, val){
    try { localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch(e) { return false; }
  }
  function _safeRemove(key){
    try { localStorage.removeItem(key); } catch(e) {}
  }

  function _readPending(){
    var p = _safeGet(KEY_PENDING);
    if (!p || typeof p !== 'object') {
      p = { amount: 0, dailyBucket: { day: 0, earned: 0 }, minuteBucket: { minute: 0, earned: 0 }, lastEarnAt: 0, lastSource: '' };
    }
    if (typeof p.amount !== 'number' || !isFinite(p.amount) || p.amount < 0) p.amount = 0;
    return p;
  }
  function _writePending(p){
    _safeSet(KEY_PENDING, p);
  }

  function _getOrCreateAnonId(){
    var id = (_safeGet(KEY_ANON_ID) || {}).id;
    if (typeof id === 'string' && id.length > 6) return id;
    // RFC4122-ish v4 (good enough for an opaque correlation id; not security-sensitive)
    var rnd;
    try {
      rnd = new Uint8Array(16);
      (global.crypto || global.msCrypto).getRandomValues(rnd);
    } catch (e) {
      rnd = [];
      for (var i = 0; i < 16; i++) rnd.push(Math.floor(Math.random() * 256));
    }
    rnd[6] = (rnd[6] & 0x0f) | 0x40;
    rnd[8] = (rnd[8] & 0x3f) | 0x80;
    var hex = '';
    for (var j = 0; j < 16; j++) hex += ('0' + rnd[j].toString(16)).slice(-2);
    id = 'anon-' + hex.slice(0,8) + '-' + hex.slice(8,12) + '-' + hex.slice(12,16) + '-' + hex.slice(16,20) + '-' + hex.slice(20);
    _safeSet(KEY_ANON_ID, { id: id, createdAt: _now() });
    return id;
  }

  function _readConfirmedCache(){
    var c = _safeGet(KEY_CONFIRMED_CACHE);
    if (!c || typeof c !== 'object') return { earned: 0, spent: 0, balance: 0, at: 0 };
    return c;
  }
  function _writeConfirmedCache(c){ _safeSet(KEY_CONFIRMED_CACHE, c); }

  function _emit(reason){
    var snap;
    try { snap = _snapshotSync(); } catch (e) { return; }
    snap.lastChange = reason || 'unknown';
    for (var i = 0; i < _listeners.length; i++) {
      try { _listeners[i](snap); } catch (e) {}
    }
  }

  function _snapshotSync(){
    var pending = _readPending().amount;
    var conf = _readConfirmedCache();
    return {
      confirmed: conf.balance || 0,
      pending: pending,
      uid: _awake ? ((_auth && _auth.currentUser) ? _auth.currentUser.uid : null) : (_hint ? _hint.uid : null),
      signedIn: _awake ? !!(_auth && _auth.currentUser) : !!_hint,
      awake: _awake,
      gameId: _gameId
    };
  }

  // ── Stored session hint: this device only, never the network ──
  function _hintFromLocal(){
    var f = _safeGet(FB_USER_KEY);     // Firebase's localStorage fallback persistence
    if (f && typeof f.uid === 'string' && f.uid) return { uid: f.uid };
    return null;
  }
  // Firebase's default web persistence is IndexedDB. Open it WITHOUT creating
  // it: on a device that never signed in, onupgradeneeded fires and we abort,
  // so no empty database is left for Firebase to trip over later.
  function _hintFromIdb(){
    return new Promise(function(resolve){
      var done = false;
      var fin = function(v){ if (!done) { done = true; resolve(v || null); } };
      setTimeout(function(){ fin(null); }, 1500);
      try {
        if (!global.indexedDB) return fin(null);
        var req = global.indexedDB.open('firebaseLocalStorageDb');
        req.onupgradeneeded = function(){ try { req.transaction.abort(); } catch(e){} fin(null); };
        req.onerror = function(){ fin(null); };
        req.onblocked = function(){ fin(null); };
        req.onsuccess = function(){
          var db = req.result;
          try {
            if (!db.objectStoreNames.contains('firebaseLocalStorage')) { db.close(); return fin(null); }
            var g = db.transaction('firebaseLocalStorage', 'readonly').objectStore('firebaseLocalStorage').get(FB_USER_KEY);
            g.onsuccess = function(){
              var r = g.result, v = r && r.value;
              try { db.close(); } catch(e){}
              fin((v && typeof v.uid === 'string' && v.uid) ? { uid: v.uid } : null);
            };
            g.onerror = function(){ try { db.close(); } catch(e){} fin(null); };
          } catch(e){ try { db.close(); } catch(e2){} fin(null); }
        };
      } catch(e){ fin(null); }
    });
  }
  function _readHint(){
    var h = _hintFromLocal();
    if (h) return Promise.resolve(h);
    return _hintFromIdb();
  }
  function _redirectPending(){
    try {
      if (!global.sessionStorage) return false;
      var m = parseInt(sessionStorage.getItem(KEY_REDIRECT_MARK) || '0', 10);
      if (m && _now() - m < REDIRECT_MARK_MAX_MS) return true;
      return !!sessionStorage.getItem(FB_REDIRECT_KEY);   // Firebase's own flag, same meaning
    } catch(e){ return false; }
  }
  function _markRedirect(){ try { sessionStorage.setItem(KEY_REDIRECT_MARK, String(_now())); } catch(e){} }
  function _clearRedirect(){ try { sessionStorage.removeItem(KEY_REDIRECT_MARK); } catch(e){} }

  // ── Lazy-load Firebase compat from gstatic if not already loaded ──
  function _loadScript(src){
    return new Promise(function(resolve, reject){
      var s = document.createElement('script');
      s.src = src; s.async = false;   // preserve load order
      s.onload = function(){ resolve(src); };
      s.onerror = function(){ reject(_err('script-load', 'Failed to load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function _ensureFirebaseCompat(){
    // Our stand-in (see _installDeferredApp) gives way to the real thing.
    if (global.firebase && global.firebase.__swsDeferred) {
      try { delete global.firebase; } catch(e){}
      if (global.firebase) global.firebase = undefined;
    }
    if (global.firebase && typeof global.firebase.initializeApp === 'function'
        && typeof global.firebase.auth === 'function'
        && typeof global.firebase.functions === 'function'
        && typeof global.firebase.firestore === 'function') {
      return Promise.resolve(global.firebase);
    }
    var chain = Promise.resolve();
    FIREBASE_COMPAT_MODULES.forEach(function(m){
      chain = chain.then(function(){ return _loadScript(FIREBASE_COMPAT_BASE + m); });
    });
    return chain.then(function(){
      if (!global.firebase) throw _err('no-firebase', 'firebase global missing after compat load');
      return global.firebase;
    });
  }

  // ── LW localStorage queue mirror ────────────────────────────────────
  // LW (lucidwinds.com/) computes its on-screen sunbeam total from
  // localStorage keys `pw_readyHashes` (queue of pre-minted plant hashes)
  // and `pw_hashFilled` (progress toward next 30). The SDK lives at the
  // same origin, so when a signed-in user earns sunbeams via the SDK we
  // can mirror those into the same keys to keep LW's display in sync.
  // We never SUBTRACT — only push state up to match the server. LW remains
  // the authority for mint consumption (which removes from the queue).
  function _genRandomHash(){
    var bytes;
    try {
      bytes = new Uint8Array(32);
      (global.crypto || global.msCrypto).getRandomValues(bytes);
    } catch (e) {
      bytes = new Array(32);
      for (var i = 0; i < 32; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    var hex = '';
    for (var k = 0; k < 32; k++) hex += ('0' + bytes[k].toString(16)).slice(-2);
    return hex;
  }
  function _readLwQueueState(){
    var ready = [], filled = 0;
    try {
      var rRaw = localStorage.getItem('pw_readyHashes');
      if (rRaw) { var r = JSON.parse(rRaw); if (Array.isArray(r)) ready = r; }
    } catch (e) {}
    try {
      var f = parseInt(localStorage.getItem('pw_hashFilled') || '0', 10);
      if (Number.isFinite(f) && f >= 0) filled = f;
    } catch (e) {}
    return { ready: ready, filled: filled };
  }
  function _writeLwQueueState(ready, filled){
    try { localStorage.setItem('pw_readyHashes', JSON.stringify(ready)); } catch (e) {}
    try { localStorage.setItem('pw_hashFilled', String(filled)); } catch (e) {}
  }
  // Reconcile LW queue UP to the server balance. Called on signed-in
  // refresh. Never reduces.
  function _reconcileLwQueueToServer(serverEarned, serverSpent){
    try {
      var serverBalance = (serverEarned || 0) - (serverSpent || 0);
      var st = _readLwQueueState();
      var localBalance = (st.ready.length * 30) + st.filled;
      if (serverBalance <= localBalance) return;
      var target = serverBalance;
      var targetReady = Math.floor(target / 30);
      var targetFilled = target - (targetReady * 30);
      while (st.ready.length < targetReady) st.ready.push(_genRandomHash());
      _writeLwQueueState(st.ready, targetFilled);
      // Also sync the legacy hashLedger localStorage key so LW's
      // getHashLedger() reads consistent values.
      try {
        localStorage.setItem('sws_hash_ledger', JSON.stringify({
          earned: serverEarned || 0,
          spent: serverSpent || 0
        }));
      } catch (e) {}
    } catch (e) {}
  }
  // Mirror a single SDK earn into the LW queue (signed-in only).
  function _mirrorEarnToLwQueue(amount){
    if (!amount || amount < 1) return;
    try {
      var st = _readLwQueueState();
      var filled = st.filled + amount;
      while (filled >= 30) {
        st.ready.push(_genRandomHash());
        filled -= 30;
      }
      _writeLwQueueState(st.ready, filled);
    } catch (e) {}
  }

  // ── Server-side ledger refresh (read-only) ──
  function _refreshConfirmed(){
    if (!_auth || !_auth.currentUser || !_firestore) return Promise.resolve(_readConfirmedCache());
    var uid = _auth.currentUser.uid;
    return _firestore.collection('vaults').doc(uid).get().then(function(doc){
      var data = doc.exists ? (doc.data() || {}) : {};
      var ledger = data.hashLedger || { earned: 0, spent: 0 };
      var snap = {
        earned: ledger.earned || 0,
        spent: ledger.spent || 0,
        balance: (ledger.earned || 0) - (ledger.spent || 0),
        at: _now()
      };
      _writeConfirmedCache(snap);
      // Reconcile LW's local queue UP to the server balance. One-way
      // (never reduces); LW remains authority for mint consumption.
      _reconcileLwQueueToServer(snap.earned, snap.spent);
      return snap;
    }).catch(function(){ return _readConfirmedCache(); });
  }

  // ── Auto-claim hook ──
  function _maybeAutoClaim(){
    if (_autoClaimInFlight) return Promise.resolve(null);
    var p = _readPending();
    if (!p.amount || p.amount <= 0) return Promise.resolve(null);
    if (!_auth || !_auth.currentUser) return Promise.resolve(null);
    _autoClaimInFlight = true;
    return claim().then(function(r){
      _autoClaimInFlight = false;
      return r;
    }).catch(function(e){
      _autoClaimInFlight = false;
      // Silent — manual Sunbeam.claim() still available
      return null;
    });
  }

  // ── Wake: load Firebase and learn the auth state. The ONLY place that
  // touches the network for the account. Called on the first action that
  // needs it, never from init(). Resolves (never rejects) with true when
  // awake, false when Firebase could not be reached; a later action retries.
  function _wake(){
    if (_awake) return Promise.resolve(true);
    if (_wakePromise) return _wakePromise;
    _wakePromise = _ensureFirebaseCompat().then(function(fb){
      _firebase = fb;
      // initializeApp is idempotent only if the same name. Use a SDK-specific app name to avoid clobbering host pages that may also use Firebase.
      var app;
      try {
        app = _firebase.app(APP_NAME);
      } catch (e) {
        app = _firebase.initializeApp(FIREBASE_CONFIG, APP_NAME);
      }
      _auth = _firebase.auth(app);
      _functions = _firebase.functions(app);
      try { _functions = _firebase.app(APP_NAME).functions(FUNCTIONS_REGION) || _functions; } catch(e){}
      _firestore = _firebase.firestore(app);
      _earnFn = _functions.httpsCallable('earnHashes');
      _claimFn = _functions.httpsCallable('claimPending');
      _mintFn = _functions.httpsCallable('mintPlant');

      return new Promise(function(resolve){
        var first = true;
        // Back from a Google sign-in by redirect: Firebase finishes it while it
        // starts up; asking for the result makes sure, then the mark goes.
        if (_redirectPending()) {
          try { _auth.getRedirectResult().then(_clearRedirect, _clearRedirect); } catch(e){ _clearRedirect(); }
        }
        _auth.onAuthStateChanged(function(user){
          _hint = user ? { uid: user.uid } : null;
          if (first) {
            // Wait for first auth state resolve (signed-in or not) before reporting awake
            first = false;
            var refresh = user ? _refreshConfirmed() : Promise.resolve(null);
            refresh.then(function(){
              _awake = true;
              resolve(true);
              _flushAwakeWaiters();
              _emit('auth');
              if (user) _maybeAutoClaim().then(function(r){ if (r) _emit('claim'); });
            });
            return;
          }
          _emit('auth');
          if (user) {
            _refreshConfirmed().then(_maybeAutoClaim).then(function(r){
              if (r) _emit('claim');
            });
          }
        });
      });
    }).then(null, function(){
      _wakePromise = null;   // offline or blocked: stay asleep, try again next action
      return false;
    });
    return _wakePromise;
  }

  // Callers that must not START a wake, only follow one (the deferred app).
  var _awakeWaiters = [];
  function _whenAwake(){
    if (_awake) return Promise.resolve();
    return new Promise(function(r){ _awakeWaiters.push(r); });
  }
  function _flushAwakeWaiters(){
    var w = _awakeWaiters; _awakeWaiters = [];
    for (var i = 0; i < w.length; i++) { try { w[i](); } catch(e){} }
  }

  // ── The first touch wakes the wallet ──
  // Once, on the first pointer, touch or key press anywhere on the page, so the
  // wallet is awake (or seconds from it) before a player can reach a sign-in
  // button. Passive and capture: it never delays, blocks or sees anything the
  // game does with the event. A page that never calls init() never arms it.
  var _touchArmed = false;
  function _armTouchWake(){
    if (_touchArmed || _awake) return;
    _touchArmed = true;
    try {
      var ua = global.navigator && navigator.userActivation;
      if (ua && ua.hasBeenActive) { _wake(); return; }   // init came after a touch already
    } catch(e){}
    var evs = ['pointerdown', 'touchstart', 'mousedown', 'keydown'];
    var opts = { capture: true, passive: true };
    var fire = function(){
      for (var i = 0; i < evs.length; i++) { try { global.removeEventListener(evs[i], fire, opts); } catch(e){} }
      _wake();
    };
    for (var i = 0; i < evs.length; i++) { try { global.addEventListener(evs[i], fire, opts); } catch(e){} }
  }

  // ── A stand-in for games that read the SDK's Firebase app themselves ──
  // stream-hop pulls its cloud save with firebase.app('sunbeam-sdk') 1.2 s
  // after load and never asks again. With the wallet asleep that found no
  // app and the save was never pulled (nor pushed) that session. For those
  // games only, until the wallet wakes, window.firebase is this stand-in: its
  // calls WAIT for the wake (they never start one), then run on the real app.
  // So the pull happens the moment the first touch has woken the wallet.
  // Only the calls those games make exist here; anything else throws exactly
  // like a missing Firebase app, which those games already catch.
  var DEFERRED_APP_GAMES = { streamhop: 1 };
  function _installDeferredApp(){
    if (!DEFERRED_APP_GAMES[_gameId] || global.firebase || _awake) return;
    var later = function(fn){
      return _whenAwake().then(function(){ return fn(_firebase.app(APP_NAME)); });
    };
    var docOf = function(c, id){
      return {
        get: function(){ return later(function(a){ return a.firestore().collection(c).doc(id).get(); }); },
        set: function(d, o){ return later(function(a){ return a.firestore().collection(c).doc(id).set(d, o); }); },
        onSnapshot: function(next, err){
          var un = null, dead = false;
          later(function(a){ if (!dead) un = a.firestore().collection(c).doc(id).onSnapshot(next, err); })
            .then(null, function(e){ if (typeof err === 'function') err(e); });
          return function(){ dead = true; if (un) un(); };
        }
      };
    };
    var app = {
      name: APP_NAME,
      firestore: function(){ return { collection: function(c){ return { doc: function(id){ return docOf(c, id); } }; } }; },
      functions: function(region){ return { httpsCallable: function(n){ return function(d){
        return later(function(a){ return a.functions(region).httpsCallable(n)(d); }); }; } }; }
    };
    global.firebase = {
      __swsDeferred: true,
      app: function(n){ if (n === APP_NAME) return app; throw _err('app/no-app', 'No Firebase App ' + n); }
    };
  }

  // ── Public: wake ── for a game opening a wallet or account screen.
  function wake(){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init({gameId}) first.'));
    return _wake().then(function(){ return _snapshotSync(); });
  }

  // ── Public: init ── reads this device only; no network (see AUTO-LOADING).
  function init(opts){
    opts = opts || {};
    if (_initPromise) return _initPromise;
    if (typeof opts.gameId !== 'string' || !opts.gameId) {
      return Promise.reject(_err('invalid-argument', 'init({gameId}) requires a string gameId.'));
    }
    _gameId = opts.gameId.slice(0, 32);

    _installDeferredApp();
    _initPromise = _readHint().then(function(h){
      if (!_awake) _hint = h;
      _initialized = true;
      _armTouchWake();
      if (_redirectPending()) _wake();     // also done at load, below; harmless twice
      var sn = _snapshotSync();
      return {
        ready: true,
        signedIn: sn.signedIn,
        uid: sn.uid,
        gameId: _gameId,
        version: VERSION,
        anonId: _getOrCreateAnonId(),
        awake: _awake
      };
    });
    return _initPromise;
  }

  // ── Public: earn ──
  function earn(amount, source){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init({gameId}) first.'));

    // Argument validation
    if (typeof amount !== 'number' || !isFinite(amount) || amount !== Math.floor(amount) || amount < 1) {
      return Promise.reject(_err('invalid-argument', 'earn(amount) must be a positive integer.'));
    }
    if (amount > MAX_PER_CALL) {
      return Promise.reject(_err('invalid-argument', 'earn(amount) exceeds per-call cap of ' + MAX_PER_CALL + '.'));
    }
    var src = (typeof source === 'string' && source) ? source.slice(0, 32) : (_gameId || 'sdk-unknown');

    // ── Cross-origin host bridge ──────────────────────────────────────
    // When this game is embedded in an iframe by a host on another origin
    // (e.g. Lucid Winds' GAME tab loading a github.io / Vercel game), the
    // local credit paths below land in THIS origin's storage/auth, which
    // the host wallet can't read (per-origin localStorage). Report the earn
    // up to the host so it can credit the signed-in host player. We send the
    // gameId + an EVENT label (the `source` arg, e.g. 'win'/'combo'); the host
    // is authoritative on the payout — it ignores `amount` and looks the
    // reward up in its own rate card. Harmless standalone (no parent) or when
    // the host ignores it. `amount` still drives the local/standalone paths
    // below, so keep passing a sensible number for when this game runs alone.
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ source: 'sunbeam-sdk', type: 'earn', game: (_gameId || ''), event: src, amount: amount, src: src }, '*');
      }
    } catch (e) {}

    if (!_awake) {
      // A session on this device: wait for the wake so the earn reaches the
      // server exactly as before. If the wake fails it falls to the local
      // bucket below, which auto-claim moves up later. No session: credit the
      // local bucket now and wake behind it (a session the hint missed is
      // found there and the bucket is claimed).
      if (_hint) return _wake().then(function(){ return _earnNow(amount, src); });
      _wake();
    }
    return _earnNow(amount, src);
  }

  function _earnNow(amount, src){
    // ── FLEET-WIDE daily earn cap (shared dailyBucket across all same-origin
    // games) — clamp BEFORE the signed-in/anon split so both paths are bound. ──
    var _gp = _readPending();
    var _gDayB = _dayBucket(_now());
    if (_gp.dailyBucket.day !== _gDayB) { _gp.dailyBucket = { day: _gDayB, earned: 0 }; _writePending(_gp); }
    var _allowedToday = Math.max(0, MAX_PER_DAY_GLOBAL - _gp.dailyBucket.earned);
    if (_allowedToday <= 0) {
      // Soft cap — shells surface this as "cap reached" (r.ok === false).
      return Promise.resolve({ ok: false, capped: true, reason: 'daily-cap',
        balance: (_readConfirmedCache().balance || 0), earned: 0, pending: _gp.amount });
    }
    if (amount > _allowedToday) amount = _allowedToday;

    if (_auth && _auth.currentUser) {
      // ── Signed-in path: server is the source of truth ──
      return _earnFn({ amount: amount, source: src }).then(function(res){
        var data = res && res.data ? res.data : {};
        var conf = _readConfirmedCache();
        if (typeof data.balance === 'number') {
          conf.balance = data.balance;
          conf.earned = data.earned || conf.earned;
          conf.at = _now();
          _writeConfirmedCache(conf);
        }
        // Mirror this earn into LW's localStorage queue so LW's
        // keeper-bar display stays in sync without a vault reload.
        _mirrorEarnToLwQueue(amount);
        // Count this server earn toward the shared fleet-wide daily cap so the
        // signed-in path is bound by MAX_PER_DAY_GLOBAL like the anon path.
        var _ap = _readPending(); var _adB = _dayBucket(_now());
        if (_ap.dailyBucket.day !== _adB) _ap.dailyBucket = { day: _adB, earned: 0 };
        _ap.dailyBucket.earned += amount; _writePending(_ap);
        _emit('earn');
        return {
          ok: !!data.ok,
          balance: data.balance || conf.balance || 0,
          earned: data.earned || 0,
          pending: _readPending().amount
        };
      });
    }

    // ── Anonymous path: increment localStorage pending bucket with guards ──
    var p = _readPending();
    var now = _now();
    var minB = _minuteBucket(now);
    var dayB = _dayBucket(now);
    if (p.minuteBucket.minute !== minB) p.minuteBucket = { minute: minB, earned: 0 };
    if (p.dailyBucket.day !== dayB)     p.dailyBucket  = { day: dayB,  earned: 0 };

    var allowedByMinute = Math.max(0, MAX_PER_MINUTE_ANON - p.minuteBucket.earned);
    var allowedByDay    = Math.max(0, MAX_PER_DAY_ANON    - p.dailyBucket.earned);
    var credit = Math.min(amount, allowedByMinute, allowedByDay);

    if (credit > 0) {
      p.amount += credit;
      p.minuteBucket.earned += credit;
      p.dailyBucket.earned += credit;
      p.lastEarnAt = now;
      p.lastSource = src;
      _writePending(p);
    }
    _emit('earn');

    return Promise.resolve({
      ok: credit > 0,
      balance: _readConfirmedCache().balance || 0,
      earned: credit,
      pending: p.amount
    });
  }

  // ── Public: balance ──
  function balance(opts){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init({gameId}) first.'));
    if (!_awake) {
      return _wake().then(function(ok){
        if (ok) return balance(opts);
        // Could not reach the account: the last balance this device saw for
        // a session, never a made-up number.
        return { confirmed: _hint ? (_readConfirmedCache().balance || 0) : 0, pending: _readPending().amount };
      });
    }
    var pendingNow = _readPending().amount;
    if (!_auth || !_auth.currentUser) {
      return Promise.resolve({ confirmed: 0, pending: pendingNow });
    }
    var force = opts && opts.refresh;
    var cache = _readConfirmedCache();
    var cacheAge = _now() - (cache.at || 0);
    if (!force && cacheAge < 60000) {
      return Promise.resolve({ confirmed: cache.balance || 0, pending: pendingNow });
    }
    return _refreshConfirmed().then(function(snap){
      return { confirmed: snap.balance || 0, pending: _readPending().amount };
    });
  }

  // ── Public: claim ──
  function claim(){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init({gameId}) first.'));
    if (!_awake) return _wake().then(function(ok){
      if (!ok) throw _err('unavailable', 'The studio account could not be reached.');
      return claim();
    });
    if (!_auth || !_auth.currentUser) return Promise.reject(_err('unauthenticated', 'claim() requires a signed-in user.'));

    var p = _readPending();
    if (!p.amount || p.amount <= 0) {
      return Promise.resolve({ ok: true, credited: 0, discarded: 0, balance: _readConfirmedCache().balance || 0, pending: 0 });
    }
    var anonId = _getOrCreateAnonId();
    var pendingToSend = p.amount;
    return _claimFn({ pending: pendingToSend, anonId: anonId, gameId: _gameId }).then(function(res){
      var data = res && res.data ? res.data : {};
      // Drain only what the server actually credited. Anything refused by
      // the per-call/daily caps STAYS in the local bucket and rolls over
      // to a future claim — previously it was silently discarded, so a
      // 15-40-sunbeam session arriving past the 50/day cap simply
      // evaporated (Jun-10 audit HIGH). The server re-applies its caps on
      // every claim, so keeping the remainder client-side grants nothing
      // by itself.
      var remaining = _readPending();
      var raceDelta = remaining.amount > pendingToSend ? remaining.amount - pendingToSend : 0;
      var unCredited = pendingToSend - (typeof data.credited === 'number' ? data.credited : 0);
      if (unCredited < 0) unCredited = 0;
      remaining.amount = raceDelta + unCredited;
      _writePending(remaining);
      if (typeof data.balance === 'number') {
        var conf = _readConfirmedCache();
        conf.balance = data.balance;
        conf.earned = data.earned || conf.earned;
        conf.at = _now();
        _writeConfirmedCache(conf);
      }
      _emit('claim');
      return {
        ok: !!data.ok,
        credited: data.credited || 0,
        discarded: data.discarded || 0,
        balance: data.balance || 0,
        pending: _readPending().amount
      };
    });
  }

  // ── Public: mintPlant ──
  function mintPlant(opts){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init({gameId}) first.'));
    if (!_awake) return _wake().then(function(ok){
      if (!ok) throw _err('unavailable', 'The studio account could not be reached.');
      return mintPlant(opts);
    });
    if (!_auth || !_auth.currentUser) {
      return Promise.resolve({ ok: false, needSignIn: true, reason: 'sign-in-required' });
    }
    var src = (opts && typeof opts.source === 'string') ? opts.source.slice(0, 32) : (_gameId || 'sdk-mint');
    return _mintFn({ source: src }).then(function(res){
      var data = res && res.data ? res.data : {};
      // Server has spent 30; refresh local confirmed
      _refreshConfirmed().then(function(){ _emit('mint'); });
      return data;
    });
  }

  // ── Public: onChange ──
  function onChange(cb){
    if (typeof cb !== 'function') throw _err('invalid-argument', 'onChange(cb) requires a function.');
    _listeners.push(cb);
    // Fire one immediate snapshot so UIs render initial state
    try { cb(_snapshotSync()); } catch(e){}
    return function unsubscribe(){
      var i = _listeners.indexOf(cb);
      if (i >= 0) _listeners.splice(i, 1);
    };
  }

  // ── Auth helpers (optional but commonly needed by host pages) ──
  // The helpers wake first. Google sign-in keeps its pop-up window even when
  // the wallet is still asleep: while the click's user activation is live, an
  // empty window is opened at once, inside the click, and Firebase's pop-up is
  // put into it once the wallet is awake. When the browser refuses even that
  // window, the redirect fallback runs exactly as it always has.
  function _popupFeatures(){
    var w = 500, h = 600, sc = global.screen || {};
    var top = Math.max(((sc.availHeight || h) - h) / 2, 0), left = Math.max(((sc.availWidth || w) - w) / 2, 0);
    return 'location=yes,resizable=yes,statusbar=yes,toolbar=no,width=' + w + ',height=' + h + ',top=' + top + ',left=' + left;
  }
  function _openHoldingWindow(){
    try {
      var nav = global.navigator || {};
      var ua = String(nav.userAgent || '');
      // A home screen app on iOS: Firebase opens its pop-up another way there.
      if (nav.standalone === true && /iP(hone|od|ad)/.test(ua)) return null;
      if (nav.userActivation && !nav.userActivation.isActive) return null;   // not inside a click
      var win = global.open('', '_blank', _popupFeatures());
      if (!win) return null;
      try {
        win.document.title = 'Sign in';
        win.document.body.style.cssText = 'margin:0;background:#0d100c;color:#e8dcc8;font:16px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh';
        win.document.body.textContent = 'Opening sign in...';
      } catch(e){}
      return win;
    } catch(e){ return null; }
  }
  function _closeHolding(win){ try { if (win && !win.closed) win.close(); } catch(e){} }
  function _googlePopup(provider, holding){
    if (!holding) return _auth.signInWithPopup(provider);
    if (holding.closed) return Promise.reject(_err('auth/popup-closed-by-user', 'The sign-in window was closed.'));
    // Firebase opens its pop-up with window.open; hand it the window we already have.
    var orig = global.open, used = false, settled = false;
    var restore = function(){
      if (global.open === patched) global.open = orig;
      if (!used) _closeHolding(holding);
    };
    var patched = function(url){
      if (!used && !holding.closed) {
        used = true; global.open = orig;
        try { holding.location.replace(url || 'about:blank'); } catch(e){ holding.location.href = url; }
        return holding;
      }
      return orig.apply(global, arguments);
    };
    global.open = patched;
    setTimeout(function(){ if (!settled) restore(); }, 20000);   // never leave it patched
    var done = function(){ settled = true; restore(); };
    var pr = _auth.signInWithPopup(provider);
    pr.then(done, done);
    return pr;
  }
  function _awakeOrFail(){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init first.'));
    return _wake().then(function(ok){
      if (!ok) throw _err('unavailable', 'The studio account could not be reached.');
    });
  }
  function signInWithGoogle(){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init first.'));
    if (!_awake) {
      var holding = _openHoldingWindow();   // now, while the click still counts
      return _awakeOrFail().then(function(){ return _signInGoogleAwake(holding); },
        function(e){ _closeHolding(holding); throw e; });
    }
    return _signInGoogleAwake(null);
  }
  function _signInGoogleAwake(holding){
    var p = new _firebase.auth.GoogleAuthProvider();
    p.addScope('email');
    return _googlePopup(p, holding).catch(function(err){
      if (err && err.code === 'auth/popup-blocked') {
        _markRedirect();   // so the page we come back to wakes and finishes it
        return _auth.signInWithRedirect(p);
      }
      throw err;
    });
  }
  function signInWithEmail(email, password){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init first.'));
    if (!_awake) return _awakeOrFail().then(function(){ return signInWithEmail(email, password); });
    return _auth.signInWithEmailAndPassword(email, password);
  }
  function createAccount(email, password){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init first.'));
    if (!_awake) return _awakeOrFail().then(function(){ return createAccount(email, password); });
    return _auth.createUserWithEmailAndPassword(email, password);
  }
  function signOut(){
    if (!_initialized) return Promise.reject(_err('not-initialized', 'Call Sunbeam.init first.'));
    if (!_awake) return _awakeOrFail().then(signOut);
    return _auth.signOut();
  }

  /* ══════════════════════════════════════════════════════════════════════
   * SHARE CARD (2026-08-01)
   *
   * WHY IT LIVES HERE
   *   Stephen: "make sure the share card for each game is representative of the
   *   game itself. It either uses something from the win or the thumbnail for
   *   the game." Nearly every game already had a share button, and about 45 of
   *   them called navigator.share({text,url}) — a sentence and a link, no
   *   picture. On a phone that posts as a grey line of text, so a win the player
   *   was proud of looks like nothing at all.
   *
   *   Sharing is not a per-game problem. 152 pages already load THIS file (86
   *   satellites + 66 /play/ shells + the portal), so the picture gets attached
   *   here, once, by wrapping navigator.share — instead of editing 152 games.
   *
   * WHERE THE PICTURE COMES FROM, in order
   *   1. files the caller already passed  — a game that built its own card wins,
   *      untouched (Hues, Sproing, Flipbook, Doodle Pad, Stop Motion).
   *   2. Sunbeam.setShareImage(canvas) or window.SWS_SHARE_IMAGE — "something
   *      from the win". A game sets it on its win screen and the share becomes
   *      that frame.
   *   3. the page's own og:image — the per-game 1200x630 card that
   *      scripts/make_og_cards.py built out of that game's thumbnail art.
   *   4. window.LW_PLAY.id -> /play/og/<id>.jpg, for the portal jukebox srcdoc
   *      frame, which is assembled in JS and carries no meta tags.
   *
   *   Reading og:image beats keeping a slug table here: it is already right for
   *   the odd ones out (Hues, The Attic and Jimothy all point somewhere custom)
   *   and any new game that copies the house <head> gets a share card free.
   *
   * WHY EVERYTHING AT SHARE TIME IS SYNCHRONOUS
   *   navigator.share needs transient user activation. Awaiting a fetch inside
   *   the click spends it and Safari throws NotAllowedError, so the card is
   *   fetched ahead of the click (first pointerdown, at idle) and a canvas is
   *   encoded down the synchronous toDataURL path, never toBlob.
   *
   * SAFE BY DESIGN
   *   Any failure anywhere falls through to the exact payload the game passed,
   *   so this can never make sharing worse than it already was. Desktop, where
   *   no browser can share a file, never even downloads the card.
   * ══════════════════════════════════════════════════════════════════════ */

  var _shareWinBlob = null;    // "something from the win", set by the game
  var _shareCardBlob = null;   // the game's own card, warmed before the click
  var _shareArmed = false;
  var _shareCanFiles = null;
  var _nativeShare = null;

  function _canShareFiles(){
    if (_shareCanFiles !== null) return _shareCanFiles;
    _shareCanFiles = false;
    try {
      if (!global.File || !global.Blob || !global.navigator || !navigator.canShare) return false;
      var probe = new File([new Blob(['x'], { type: 'image/jpeg' })], 'card.jpg', { type: 'image/jpeg' });
      _shareCanFiles = !!navigator.canShare({ files: [probe] });
    } catch(e){ _shareCanFiles = false; }
    return _shareCanFiles;
  }

  function _shareCardUrl(){
    try {
      var m = document.querySelector('meta[property="og:image"]')
           || document.querySelector('meta[name="twitter:image"]');
      var c = m && m.getAttribute('content');
      if (c) return c;
      // Jukebox srcdoc frame: no meta tags, but the shell always declares LW_PLAY.
      if (global.LW_PLAY && LW_PLAY.id) return '/play/og/' + LW_PLAY.id + '.jpg';
    } catch(e){}
    return null;
  }

  function _dataUrlToBlob(u){
    var comma = u.indexOf(',');
    if (comma < 0) return null;
    var head = u.slice(0, comma), body = u.slice(comma + 1);
    var type = (head.match(/data:([^;,]+)/) || [])[1] || 'image/jpeg';
    if (head.indexOf('base64') < 0) return new Blob([decodeURIComponent(body)], { type: type });
    var bin = atob(body), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: type });
  }

  // Canvas / data URL / Blob only. Anything needing the network is refused here:
  // it would cost the click its user activation and the share would never open.
  function _shareBlobSync(src){
    try {
      if (!src) return null;
      if (global.Blob && src instanceof Blob) return src;              // Blob or File
      if (typeof src === 'string' && src.slice(0, 5) === 'data:') return _dataUrlToBlob(src);
      if (src.tagName && String(src.tagName).toLowerCase() === 'canvas') {
        return _dataUrlToBlob(src.toDataURL('image/jpeg', 0.9));       // throws if tainted
      }
    } catch(e){}
    return null;
  }

  function _warmShareCard(){
    if (_shareCardBlob || !global.fetch) return;
    var u = _shareCardUrl();
    if (!u) return;
    try {
      fetch(u, { mode: 'cors', credentials: 'omit' }).then(function(r){
        return (r && r.ok) ? r.blob() : null;
      }).then(function(b){
        // The og cards are ~70 KB. A multi-megabyte hit means we grabbed the
        // wrong thing, and share sheets choke on those anyway.
        if (b && b.size && b.size < 5000000 && /^image\//.test(b.type || '')) _shareCardBlob = b;
      })['catch'](function(){});
    } catch(e){}
  }

  function _armShareCard(){
    if (_shareArmed) return;
    _shareArmed = true;
    if (!_canShareFiles()) return;   // desktop never pays for a download it cannot use
    var fire = function(){
      global.removeEventListener('pointerdown', fire, true);
      global.removeEventListener('keydown', fire, true);
      var go = function(){ _warmShareCard(); };
      // At idle, so the card never competes with the game's own first frames.
      if (global.requestIdleCallback) global.requestIdleCallback(go, { timeout: 5000 });
      else setTimeout(go, 1500);
    };
    global.addEventListener('pointerdown', fire, true);
    global.addEventListener('keydown', fire, true);
  }

  function _shareFileName(blob){
    var t = (blob && blob.type) || 'image/jpeg';
    var ext = t.indexOf('png') > -1 ? 'png' : (t.indexOf('webp') > -1 ? 'webp' : 'jpg');
    var raw = _gameId || (global.LW_PLAY && LW_PLAY.id) || (document.title || '').split('·')[0] || 'card';
    var slug = String(raw).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
    return (slug || 'card') + '.' + ext;
  }

  function _installShareCard(){
    try {
      if (!global.navigator || !navigator.share || navigator.share.__sws) return;
      _nativeShare = navigator.share.bind(navigator);
      var wrapped = function(data){
        var payload = data;
        try {
          var d = data || {};
          if (!(d.files && d.files.length) && _canShareFiles()) {
            var blob = _shareWinBlob || _shareBlobSync(global.SWS_SHARE_IMAGE) || _shareCardBlob;
            if (blob) {
              var next = { files: [ new File([blob], _shareFileName(blob), { type: blob.type || 'image/jpeg' }) ] };
              // Several share targets reject url alongside files, and Android's
              // sheet quietly drops one of them, so the link rides in the text.
              var txt = d.text || '';
              if (d.url && txt.indexOf(d.url) < 0) txt = txt ? (txt + '\n' + d.url) : d.url;
              if (d.title) next.title = d.title;
              if (txt) next.text = txt;
              if (navigator.canShare(next)) payload = next;
            }
          }
        } catch(e){ payload = data; }
        return _nativeShare(payload);
      };
      wrapped.__sws = 1;
      navigator.share = wrapped;
    } catch(e){}
  }

  // ── Public: setShareImage — "something from the win" ──
  // Hand it the canvas you drew the win screen on (or a Blob/File/data URL) and
  // every share from this page carries that picture instead of the game's card.
  // Pass null to go back to the card. Encodes immediately, on purpose: doing it
  // here keeps the later share click synchronous.
  function setShareImage(src){
    _shareWinBlob = src ? _shareBlobSync(src) : null;
    return !!_shareWinBlob;
  }

  // ── Public: shareCard — the whole share in one call ──
  // Falls back to the clipboard where there is no share sheet, so a desktop
  // tester still gets something they can paste.
  function shareCard(opts){
    var o = opts || {};
    if (o.image) setShareImage(o.image);
    var text = o.text || '';
    var url = o.url || (global.location ? location.href : '');
    var payload = {};
    if (o.title) payload.title = o.title;
    if (text) payload.text = text;
    if (url) payload.url = url;
    try {
      if (navigator.share) {
        return Promise.resolve(navigator.share(payload)).then(function(){ return true; }, function(){ return false; });
      }
    } catch(e){}
    try {
      if (navigator.clipboard) {
        return navigator.clipboard.writeText(text + (url ? '\n' + url : '')).then(function(){ return true; }, function(){ return false; });
      }
    } catch(e){}
    return Promise.resolve(false);
  }

  /* ════════════════════════════════════════════════════════════════════
   * ONE ROAD FOR THE CORNER'S SUNBEAMS (added 2026-12-10, nothing above changed)
   *
   *   var t = Sunbeam.pay('pong', 4, 'pong:play');
   *     t.held  the part the game's own 30 a day let through, known at once
   *             (Think Fast counts its run by it, Blooming Words marks a word
   *             paid by it)
   *     t.done  a Promise of { game, asked, held, paid, limit, gameLeft, dayLeft }
   *             paid   what really reached the player after the 90
   *             limit  'game' (its 30) or 'day' (the 90) when one of them
   *                    stopped part of it; 'other' when the sending failed
   *                    (offline, the server said no); null when all was paid
   *   Sunbeam.payLine(el, 'below' | 'above' | 'top' | 'bottom')
   *             draws the round's one quiet line ("+N Sunbeams", or the words
   *             for the 30 and the 90) on the game's result, out of the flow
   *             (it moves nothing and takes no touch), and starts a new round.
   *             payLine(null) starts a new round and draws nothing.
   *
   * AMOUNTS ARE THE OWNER'S, NOT THIS CODE'S. Each game still works out what a
   * round pays; this only counts it. The game's 30 is kept under the key and in
   * the shape that game used before this road (PAY_GAMES), so a player half way
   * through a day loses and gains nothing when the update lands. The amount then
   * goes to earn() exactly as the game's own helper used to send it, and earn()
   * counts the 90 as it always has. Nothing above calls anything here, and
   * nothing here runs until a game calls pay() or payLine(): a page that never
   * does sees this file behave as 2.2.0 did, byte for byte (the CSS goes in on
   * the first payLine only).
   * ════════════════════════════════════════════════════════════════════ */
  var PAY_PER_GAME_DAY = 30;
  // The words, in ONE place (the director's, 10 Dec; the owner may change them).
  var PAY_WORDS = {
    paid: function(n){ return '+' + n + (n === 1 ? ' Sunbeam' : ' Sunbeams'); },
    game: "That is today's 30 from this game. More tomorrow.",
    day:  "That is today's 90. More tomorrow."
  };
  var PAY_SUN = '☀︎';   // ☀, drawn as text: the mark the arcade's wallet and the /play/ pages use
  // gameId -> where that game counted its 30 before 10 Dec 2026, and the day's shape:
  //   'n'   {d: whole UTC days since 1970, n}    (the copied helper, Pollen Panic)
  //   'iso' {d: 'YYYY-MM-DD', the UTC date, n}   (Blooming Words)
  // A game not listed counts under 'sw_sb_' + its id, in the 'n' shape.
  var PAY_GAMES = {
    'bloombreaker':   { key: 'sw_sb_bloombreaker',  day: 'n' },
    'pong':           { key: 'sw_sb_pong',          day: 'n' },
    'hues':           { key: null,                  day: 'n' },   // named from the address, as Hues always did
    'shell-shuffle':  { key: 'sw_sb_shell-shuffle', day: 'n' },
    'micromeadow':    { key: 'sw_sb_micromeadow',   day: 'n' },
    'pollen-panic':   { key: 'pp_pol_sb_day',       day: 'n' },
    'blooming-words': { key: 'bw_sb_day',           day: 'iso' }
  };

  function _payKey(g){
    var e = PAY_GAMES[g];
    if (e && e.key) return e.key;
    if (g === 'hues') {
      // Hues' own helper: 'sw_sb_' + the last part of the address. Kept as it
      // was (opened as .../hues/index.html it counts under sw_sb_index.html;
      // fault 13 of the corner paper, left for a ruling, not mended here).
      var seg = '';
      try { seg = global.location.pathname.split('/').filter(Boolean).pop() || ''; } catch(e){}
      return 'sw_sb_' + (seg || 'game');
    }
    return 'sw_sb_' + g;
  }
  function _payDay(shape){
    var ms = _now();
    return shape === 'iso' ? new Date(ms).toISOString().slice(0, 10) : _dayBucket(ms);
  }
  // The game's 30: read, hold, write, and read the write back (a write that did
  // not land pays nothing: Shell Shuffle's rule of 16 Aug, now every game's).
  function _payHold(g, n){
    var e = PAY_GAMES[g] || { day: 'n' };
    var k = _payKey(g), d = _payDay(e.day);
    var out = { held: 0, used: 0, key: k };
    try {
      var s = null;
      try { s = JSON.parse(localStorage.getItem(k) || '{}'); } catch(e1){}
      if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
      if (s.d !== d) s = { d: d, n: 0 };
      out.used = s.n || 0;
      var want = Math.min(n, Math.max(0, PAY_PER_GAME_DAY - out.used));
      if (!(want > 0)) return out;
      s.n = out.used + want;
      localStorage.setItem(k, JSON.stringify(s));
      var back = JSON.parse(localStorage.getItem(k) || 'null');
      if (!back || back.n !== s.n) return out;
      out.held = want;
    } catch(e2){ out.held = 0; }
    return out;
  }
  // Room left in the 90, read the way _earnNow reads it.
  function _payRoom(){
    var p = _readPending(), d = _dayBucket(_now());
    var b = p.dailyBucket || {};
    var used = (b.day === d) ? (b.earned || 0) : 0;
    return Math.max(0, MAX_PER_DAY_GLOBAL - used);
  }

  var _payRound = null;   // what the round on screen has paid so far
  function _payNewRound(){ return { paid: 0, open: 0, game: false, day: false, draw: null }; }

  // ── Public: pay ──
  function pay(gameId, amount, reason){
    var g = (typeof gameId === 'string' && gameId) ? gameId.slice(0, 32) : (_gameId || 'game');
    var n = (typeof amount === 'number' && isFinite(amount)) ? amount : 0;
    var hold = (n > 0) ? _payHold(g, n) : { held: 0, used: 0 };
    var held = hold.held;
    var gameLeft = Math.max(0, PAY_PER_GAME_DAY - hold.used - held);
    var round = _payRound || (_payRound = _payNewRound());
    var t = { held: held, done: null };
    var answer = { game: g, asked: n, held: held, paid: 0, limit: null, gameLeft: gameLeft, dayLeft: _payRoom() };

    if (!(held > 0)) {
      if (n > 0) answer.limit = 'game';
      if (gameLeft === 0) round.game = true;
      if (answer.dayLeft === 0) round.day = true;
      if (round.draw) round.draw();
      t.done = Promise.resolve(answer);
      return t;
    }

    // The 90 is counted by earn() itself; read the room at the moment it will
    // (at once, or just after the wake when earn waits for one), so the answer
    // says what earn really let through.
    var room = 0, signed = false;
    function look(){ room = _payRoom(); signed = !!(_auth && _auth.currentUser); }
    var looked;
    if (_initialized && !_awake && _hint) looked = _wake().then(look);
    else { look(); looked = Promise.resolve(); }

    round.open++;
    var sent;
    try { sent = earn(held, reason); }   // exactly the call each game's own helper made
    catch(e){ sent = Promise.reject(e); }
    t.done = Promise.all([looked, sent]).then(function(rs){
      var r = rs[1] || {};
      if (r.capped) return 0;
      if (signed) return r.ok ? Math.min(held, room) : 0;
      return (typeof r.earned === 'number' && r.earned > 0) ? Math.min(held, r.earned) : 0;
    }, function(){ return 0; }).then(function(paid){
      answer.paid = paid;
      answer.dayLeft = Math.max(0, room - paid);
      if (paid < n) answer.limit = (held < n) ? 'game' : ((room < held) ? 'day' : 'other');
      round.open--;
      round.paid += paid;
      if (gameLeft === 0) round.game = true;
      if (answer.dayLeft === 0 || room < held) round.day = true;
      if (round.draw) round.draw();
      return answer;
    });
    return t;
  }

  // ── Public: payLine ── the round's one quiet line on the result.
  var _payCssIn = false;
  function _payCss(){
    if (_payCssIn) return;
    _payCssIn = true;
    try {
      var st = document.createElement('style');
      st.setAttribute('data-sws', 'payline');
      st.textContent =
        '.sws-payline{position:absolute;left:0;right:0;z-index:1;pointer-events:none;text-align:center;' +
        'font-size:13px;line-height:1.35;font-weight:600;letter-spacing:.01em;color:inherit;opacity:.88;' +
        'text-transform:none;white-space:normal;padding:0 8px;box-sizing:border-box}' +
        '.sws-payline[hidden]{display:none}' +
        '.sws-payline.below{top:100%;margin-top:6px}.sws-payline.above{bottom:100%;margin-bottom:6px}' +
        '.sws-payline.top{top:6px}.sws-payline.bottom{bottom:6px}' +
        '.sws-payline .sws-sun{color:#f2c14e;margin-right:.3em}' +
        '.sws-payline .sws-note{display:block;font-weight:500;opacity:.85;text-wrap:balance}';
      (document.head || document.documentElement).appendChild(st);
    } catch(e){}
  }
  function payLine(host, where){
    var round = _payRound || _payNewRound();
    _payRound = null;
    if (!host || !host.appendChild || !global.document) return null;
    _payCss();
    var el = null;
    for (var i = 0; i < host.children.length; i++) {
      if ((' ' + host.children[i].className + ' ').indexOf(' sws-payline ') >= 0) { el = host.children[i]; break; }
    }
    if (!el) {
      el = document.createElement('div');
      el.setAttribute('aria-live', 'polite');
      try { if (global.getComputedStyle && getComputedStyle(host).position === 'static') host.style.position = 'relative'; } catch(e){}
      host.appendChild(el);
    }
    var place = (where === 'above' || where === 'top' || where === 'bottom') ? where : 'below';
    el.className = 'sws-payline ' + place;
    el.__swsRound = round;
    round.draw = function(){
      if (el.__swsRound !== round) return;   // a newer round owns this line now
      var note = round.day ? PAY_WORDS.day : (round.game ? PAY_WORDS.game : '');
      if (!(round.paid > 0) && !note) { el.hidden = true; el.textContent = ''; return; }
      el.hidden = false;
      el.textContent = '';
      if (round.paid > 0) {
        var a = document.createElement('span');
        var sun = document.createElement('span');
        sun.className = 'sws-sun'; sun.textContent = PAY_SUN;
        a.appendChild(sun);
        a.appendChild(document.createTextNode(PAY_WORDS.paid(round.paid)));
        el.appendChild(a);
      }
      if (note) {
        var b = document.createElement('span');
        b.className = 'sws-note'; b.textContent = note;
        el.appendChild(b);
      }
    };
    round.draw();
    return el;
  }

  _installShareCard();
  _armShareCard();

  // Coming back from a Google sign-in by redirect: wake now, with no touch, so
  // the sign-in completes. Only then; every other load stays asleep.
  if (_redirectPending()) _wake();

  // ── Export ──
  global.Sunbeam = {
    VERSION: VERSION,
    init: init,
    wake: wake,
    earn: earn,
    balance: balance,
    claim: claim,
    mintPlant: mintPlant,
    onChange: onChange,
    // Optional helpers
    signInWithGoogle: signInWithGoogle,
    signInWithEmail: signInWithEmail,
    createAccount: createAccount,
    signOut: signOut,
    // Share card
    shareCard: shareCard,
    setShareImage: setShareImage,
    // One road for the corner's Sunbeams (2026-12-10)
    pay: pay,
    payLine: payLine,
    // Read-only diagnostic
    _snapshot: _snapshotSync,
    _getAnonId: _getOrCreateAnonId
  };

})(typeof window !== 'undefined' ? window : this);
