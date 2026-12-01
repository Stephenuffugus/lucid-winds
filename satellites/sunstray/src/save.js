/* SUNSTRAY game: SAVING. Everything stays on the phone: IndexedDB, with localStorage as the fallback. Versioned; saved
   after every change; the last three snapshots are kept (a bad save can fall back to the one before). */
(function (W) {
  'use strict';
  var KEY = 'sunstray-save', DBN = 'sunstray', db = null, mem = null;
  function openDb() { return new Promise(function (res) { setTimeout(function () { res(null); }, 1500); /* a preview frame may never answer */ try { var r = indexedDB.open(DBN, 1); r.onupgradeneeded = function () { r.result.createObjectStore('kv'); }; r.onsuccess = function () { db = r.result; res(db); }; r.onerror = function () { res(null); }; } catch (e) { res(null); } }); }
  function idbGet(k) { return new Promise(function (res) { if (!db) return res(null); try { var q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; } catch (e) { res(null); } }); }
  function idbPut(k, v) { return new Promise(function (res) { if (!db) return res(false); try { var t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); }; } catch (e) { res(false); } }); }
  function lsGet() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function lsPut(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var SunSave = {
    init: function () { return openDb().catch(function () { return null; }); },
    /* returns the newest snapshot that reads */
    load: function (deserialize) { return idbGet(KEY).then(function (v) { var box = v || lsGet(); mem = box; if (!box || !box.snaps) return null;
      for (var i = box.snaps.length - 1; i >= 0; i--) { try { return deserialize(box.snaps[i]); } catch (e) { } } return null; }); },
    save: function (text) { try { var box = mem && mem.snaps ? mem : { v: 1, snaps: [] }; box.snaps.push(text); while (box.snaps.length > 3) box.snaps.shift(); mem = box; lsPut(box); return idbPut(KEY, box); } catch (e) { return Promise.resolve(false); } },
    wipe: function () { mem = null; try { localStorage.removeItem(KEY); } catch (e) { } return idbPut(KEY, null); }
  };
  W.SunSave = SunSave;
})(window);
