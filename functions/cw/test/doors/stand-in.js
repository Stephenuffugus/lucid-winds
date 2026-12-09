/* The shell (shell.js) over the memory database, with small stand-ins for the Firebase packages (as in
 * test/second-eyes/door.js). For the tests in test/doors/ that go through the front door. */
'use strict'
const assert = require('assert'), Module = require('module'), logged = []
const fakes = {
  'firebase-functions/v2/https': { onCall: (opts, fn) => ({ __endpoint: opts, run: fn }), HttpsError: class HttpsError extends Error { constructor (code, m) { super(m); this.code = code } } },
  'firebase-functions/v2': { logger: { error: (...a) => { logged.push(a.join(' ')) } } },
  'firebase-admin/firestore': { getFirestore: () => null, Timestamp: { fromMillis: ms => ({ toMillis: () => ms, isTs: true }) }, FieldPath: { documentId: () => ({ id: true }) } },
}
const load = Module._load
Module._load = function (name) { return fakes[name] || load.apply(this, arguments) }
const shell = require('../../shell.js'), makeStore = require('../../memstore.js')

function standIn (store) {          // the parts of the real client shell.js uses
  const snap = (id, d) => ({ id, exists: d !== null, data: () => Object.assign({}, d, d && d.ttl ? { ttl: { toMillis: () => d.ttl } } : {}) })
  const flat = d => { const o = Object.assign({}, d); if (o.ttl && o.ttl.isTs) o.ttl = o.ttl.toMillis(); return o }
  const query = q => ({ q, where: (f, how, v) => query(Object.assign({}, q, { f, v })), limit: n => query(Object.assign({}, q, { n })), orderBy: (f, dir) => query(Object.assign({}, q, { order: (q.order || []).concat([[f, dir]]) })), startAfter: (...v) => query(Object.assign({}, q, { after: v })) })
  // (job 309) a page: "orderBy(a field, desc)" is the reviewer's newest first, "orderBy(the id)" a page of my own records
  const howOf = q => !q.order ? undefined : typeof q.order[0][0] === 'string' ? { newest: q.order[0][0], after: q.after || null } : { after: q.after ? q.after[0] : null }
  return {
    doc: p => ({ p }), collection: c => query({ c, f: null, v: null }),
    runTransaction: fn => store.run(tx => fn({
      get: async r => r.p ? snap(r.p, await tx.get(r.p)) : { docs: (await tx.list(r.q.c, r.q.f, r.q.v, r.q.n, howOf(r.q))).map(x => snap(x.id, x.data)) },
      create: (r, d) => tx.create(r.p, flat(d)), set: (r, d) => tx.set(r.p, flat(d)), update: (r, d) => tx.update(r.p, flat(d)), delete: r => tx.delete(r.p),
    })),
  }
}
module.exports = { shell, makeStore, standIn, logged }
