// A fake browser page for the Sunbeam module: storage, clock, parent, Firebase stand-in.
'use strict';
const vm = require('vm');
function makeStore(shared){
  const m = shared || new Map();
  return { _m: m, throwOnSet: false,
    getItem(k){ return m.has(k) ? m.get(k) : null; },
    setItem(k, v){ if (this.throwOnSet) throw new Error('QuotaExceeded'); m.set(k, String(v)); },
    removeItem(k){ m.delete(k); },
    key(i){ return Array.from(m.keys())[i] || null; },
    get length(){ return m.size; } };
}
function makeEl(tag){
  const el = { tagName: String(tag).toUpperCase(), children: [], style: {}, attrs: {}, className: '', textContent: '', hidden: false,
    appendChild(c){ this.children.push(c); c.parentNode = this; if (c.tagName === 'SCRIPT' && el._doc) { el._doc._scripts.push(c.src); setTimeout(() => { if (c.onerror) c.onerror(new Error('offline')); }, 1); } return c; },
    setAttribute(k, v){ this.attrs[k] = String(v); }, removeChild(c){ this.children = this.children.filter(x => x !== c); },
    addEventListener(){}, querySelector(){ return null; } };
  return el;
}
// opts: { clock:{t}, store:Map, framed:bool, signedIn:uid|null, server:{...}, path, log:[] }
function makePage(opts){
  const log = opts.log || [];
  const clock = opts.clock;
  const RealDate = Date;
  function FakeDate(...a){ if (!(this instanceof FakeDate)) return new RealDate(clock.t).toString(); return a.length ? new RealDate(...a) : new RealDate(clock.t); }
  FakeDate.now = () => clock.t; FakeDate.UTC = RealDate.UTC; FakeDate.parse = RealDate.parse; FakeDate.prototype = RealDate.prototype;
  const ls = makeStore(opts.store); const ss = makeStore();
  const doc = { _scripts: [], head: null, documentElement: null, title: 'Test',
    createElement(t){ const e = makeEl(t); e._doc = doc; return e; }, createTextNode(s){ return { nodeType: 3, textContent: s }; },
    addEventListener(){}, };
  doc.head = makeEl('head'); doc.head._doc = doc; doc.documentElement = makeEl('html');
  const win = { localStorage: ls, sessionStorage: ss, document: doc, navigator: {}, console,
    location: { pathname: opts.path || '/satellites/test/', href: 'https://lucidwinds.com' + (opts.path || '/satellites/test/'), search: '' },
    Math: (function(){ const M = Object.create(Math); let x = 12345; M.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; return M; })(), setTimeout: (f, ms) => setTimeout(f, Math.min(ms || 0, 5)), clearTimeout, Promise, JSON, Date: FakeDate, Array, Object, String, Number, Error, isFinite, parseInt, Set, Map,
    addEventListener(){}, removeEventListener(){}, getComputedStyle(){ return { position: 'static' }; }, };
  win.window = win; win.self = win; win.globalThis = win;
  if (opts.framed) win.parent = { postMessage(m, o){ log.push(['postMessage', JSON.stringify(m), o]); } };
  else win.parent = win;
  win.postMessage = function(){};
  if (opts.signedIn) {
    // Firebase's localStorage persistence: the module's hint reads it.
    ls.setItem('firebase:authUser:AIzaSyBAE_JvPixhHwt4ziu8LdZ7HAszd9T58zY:sunbeam-sdk', JSON.stringify({ uid: opts.signedIn }));
    const srv = opts.server || (opts.server = { earned: 0, spent: 0, calls: [] });
    const user = { uid: opts.signedIn, getIdToken(){ return Promise.resolve('x'); } };
    const auth = { currentUser: user, onAuthStateChanged(cb){ setTimeout(() => cb(user), 0); return () => {}; },
      getRedirectResult(){ return Promise.resolve(null); } };
    const fns = { httpsCallable(name){ return function(data){ srv.calls.push([name, JSON.stringify(data)]); log.push(['server', name, JSON.stringify(data)]);
      if (name === 'earnHashes') { if (srv.fail) return Promise.reject(Object.assign(new Error('fail'), { code: 'unavailable' }));
        srv.earned += data.amount; return Promise.resolve({ data: { ok: true, balance: srv.earned - srv.spent, earned: srv.earned, source: data.source } }); }
      if (name === 'claimPending') return Promise.resolve({ data: { ok: true, claimed: 0, balance: srv.earned - srv.spent } });
      return Promise.resolve({ data: {} }); }; } };
    const fsdoc = { get(){ return Promise.resolve({ exists: true, data(){ return { hashLedger: { earned: srv.earned, spent: srv.spent } }; } }); } };
    const app = { functions(){ return fns; } };
    win.firebase = { initializeApp(){ return app; }, app(n){ return app; }, auth(){ return auth; }, functions(){ return fns; },
      firestore(){ return { collection(){ return { doc(){ return fsdoc; } }; } }; } };
  }
  const ctx = vm.createContext(win);
  return { win, ctx, log, ls, run(code, name){ return vm.runInContext(code, ctx, { filename: name || 'page.js' }); } };
}
function flush(){ return new Promise(r => setTimeout(r, 12)); }
module.exports = { makePage, flush, makeStore };
