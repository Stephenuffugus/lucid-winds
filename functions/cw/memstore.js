/*
 * A database in memory, for tests and the test server. It behaves like the real one where that matters:
 *   - a transaction reads ONE snapshot: what others save meanwhile is not seen;
 *   - if anything it read was changed by someone else before it saves, it is run again from the start;
 *   - create fails if the record exists; update fails if it does not; a failed save saves nothing;
 *   - every read comes before every write; no undefined values, no list in a list; a record is at most 1 MiB.
 *
 *   store.run(fn, label)            runs fn(tx) as one transaction (this is env.run)
 *   store.race([fnA, fnB], pick)    runs several against each other one database step at a time.
 *                                   pick(waiting) is given the numbers of those waiting and names who goes next.
 *                                   Each fn is given its own "run". Answers like Promise.allSettled.
 *   store.read(path), store.rows(collection)   look without a transaction (not copies: do not change them)
 *   store.plant(path, data)         put a record there by force (tests only); null takes it away
 *   store.onSave                    called after every save with (label, [{path, before, after}])
 */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make()
  else root.CWMemStore = make()
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict'
  function copy (v, where) {
    if (v === null || typeof v === 'string' || typeof v === 'boolean') return v
    if (typeof v === 'number' && Number.isFinite(v)) return v
    if (v instanceof Uint8Array) return v.slice()
    if (Array.isArray(v)) return v.map(function (x) { if (Array.isArray(x)) throw new Error('a list in a list at ' + where); return copy(x, where) })
    if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach(function (k) { o[k] = copy(v[k], where + '.' + k) }); return o }
    throw new Error('the database can not keep ' + typeof v + ' at ' + where)
  }
  function sizeOf (v) {
    if (v === null || typeof v === 'boolean') return 1
    if (typeof v === 'number') return 8
    if (typeof v === 'string') { let n = v.length + 1; for (let i = 0; i < v.length; i++) if (v.charCodeAt(i) > 127) n += 2; return n }
    if (v instanceof Uint8Array) return v.length
    if (Array.isArray(v)) return v.reduce(function (n, x) { return n + sizeOf(x) }, 0)
    return Object.keys(v).reduce(function (n, k) { return n + k.length + 1 + sizeOf(v[k]) }, 32)
  }
  function fail (code, path) { const e = new Error(code + ': ' + path); e.code = code; return e }
  const parentOf = function (path) { return path.slice(0, path.lastIndexOf('/')) }

  return function makeStore () {
    let version = 0
    const docs = new Map()                                   // path -> [{v, data}], newest last
    const colls = new Map()                                  // collection -> {v, ids: Map of id -> that record's history}
    const tally = { reads: 0, writes: 0, deletes: 0, again: 0, biggest: 0 }
    const store = { onSave: null, tally: tally }

    function at (path, v) {
      const h = docs.get(path)
      if (!h) return null
      for (let i = h.length - 1; i >= 0; i--) if (h[i].v <= v) return h[i].data
      return null
    }
    const newest = function (path) { const h = docs.get(path); return h ? h[h.length - 1] : { v: 0, data: null } }
    function save (path, data) {
      const c = parentOf(path)
      if (!colls.has(c)) colls.set(c, { v: 0, ids: new Map() })
      const h = docs.get(path) || []
      colls.get(c).v = version
      colls.get(c).ids.set(path.slice(c.length + 1), h)
      h.push({ v: version, data: data })
      if (h.length > 40) h.shift()                           // no transaction in a test is that old
      docs.set(path, h)
    }
    function checkPath (path, parts) {
      if (typeof path !== 'string' || !path.split('/').every(function (p) { return p && p !== '.' && p !== '..' && !/^__.*__$/.test(p) })) throw new Error('a bad path: ' + path)
      if (path.split('/').length % 2 !== parts) throw new Error('not a record, or not a collection: ' + path)
    }

    async function once (fn, turn) {
      let snap = -1
      const readPaths = new Set(), readColls = new Set(), writes = []
      const begin = function () { if (writes.length) throw new Error('a read after a write'); if (snap < 0) snap = version }
      const write = function (how) { return function (path, data) { checkPath(path, 0); writes.push({ how: how, path: path, data: how === 'delete' ? null : copy(data, path) }) } }
      const tx = {
        get: async function (path) {
          checkPath(path, 0)
          if (turn) await turn()
          begin(); readPaths.add(path); tally.reads++
          const v = at(path, snap)
          return v === null ? null : copy(v, path)
        },
        list: async function (coll, field, value, limit, how) {
          checkPath(coll, 1)
          if (turn) await turn()
          begin(); readColls.add(coll)
          const out = [], c = colls.get(coll)
          let ids = c ? Array.from(c.ids.keys()) : []
          const after = how ? how.after : null
          if (how && how.newest) {                           // the biggest value first, then the biggest id
            const k = how.newest, val = function (id) { const v = at(coll + '/' + id, snap); return v === null ? undefined : v[k] }
            ids = ids.filter(function (id) { const x = val(id); return x !== undefined && x !== null })
            ids.sort(function (p, q) { return val(q) - val(p) || (q < p ? -1 : q > p ? 1 : 0) })
            if (after) ids = ids.filter(function (id) { const x = val(id); return x < after[0] || (x === after[0] && id < after[1]) })
          } else if (how) {                                  // in the order of the ids
            ids.sort()
            if (after !== null && after !== undefined) ids = ids.filter(function (id) { return id > after })
          }
          for (const id of ids) {
            if (out.length >= limit) break
            const v = at(coll + '/' + id, snap)
            if (v !== null && (field === null || v[field] === value)) out.push({ id: id, data: copy(v, id) })
          }
          tally.reads += Math.max(1, out.length)
          return out
        },
        create: write('create'), set: write('set'), update: write('update'), delete: write('delete'),
      }
      const answer = await fn(tx)
      if (turn) await turn()
      for (const p of readPaths) if (newest(p).v > snap) return { again: true }
      for (const c of readColls) if (colls.has(c) && colls.get(c).v > snap) return { again: true }
      // work the whole save out first: if one write can not be done, none is
      const after = new Map()
      for (const w of writes) {
        const was = after.has(w.path) ? after.get(w.path) : newest(w.path).data
        if (w.how === 'create' && was !== null) throw fail('already-exists', w.path)
        if (w.how === 'update' && was === null) throw fail('not-found', w.path)
        const now = w.how === 'update' ? Object.assign({}, was, w.data) : w.data
        if (now !== null) { const n = sizeOf(now); if (n > 1048576) throw fail('too-big', w.path); if (n > tally.biggest) tally.biggest = n }
        after.set(w.path, now)
        if (w.how === 'delete') tally.deletes++; else tally.writes++
      }
      const changes = []
      if (after.size) version++
      after.forEach(function (data, path) { changes.push({ path: path, before: newest(path).data, after: data }); save(path, data) })
      return { answer: answer, changes: changes }
    }
    async function run (fn, label, turn) {
      for (let tries = 0; tries < 50; tries++) {
        const r = await once(fn, turn)
        if (r.again) { tally.again++; continue }
        if (store.onSave && r.changes.length) store.onSave(label, r.changes, r.answer)
        return r.answer
      }
      throw fail('aborted', 'lost the race 50 times')
    }

    store.run = function (fn, label) { return run(fn, label, null) }
    store.race = async function (fns, pick) {
      const waiting = fns.map(function () { return [] }), done = fns.map(function () { return false }), out = []
      fns.forEach(function (fn, i) {
        const turn = function () { return new Promise(function (go) { waiting[i].push(go) }) }
        Promise.resolve().then(function () { return fn(function (f, label) { return run(f, label, turn) }) }).then(
          function (value) { out[i] = { status: 'fulfilled', value: value }; done[i] = true },
          function (reason) { out[i] = { status: 'rejected', reason: reason }; done[i] = true })
      })
      const settle = function () { return new Promise(function (go) { setImmediate(go) }) }
      for (;;) {
        await settle()                                       // everyone has now asked for their next step, or finished
        const who = fns.map(function (f, i) { return i }).filter(function (i) { return waiting[i].length })
        if (!who.length) { if (done.every(Boolean)) return out; continue }
        const next = pick(who)
        waiting[next].shift()()
      }
    }
    store.read = function (path) { return newest(path).data }
    store.rows = function (coll) {
      const c = colls.get(coll), out = []
      if (c) c.ids.forEach(function (h, id) { const d = h[h.length - 1].data; if (d !== null) out.push({ id: id, data: d }) })
      return out
    }
    store.paths = function () { return Array.from(docs.keys()).filter(function (p) { return newest(p).data !== null }) }
    store.plant = function (path, data) { version++; save(path, data === null ? null : copy(data, path)) }
    return store
  }
})
