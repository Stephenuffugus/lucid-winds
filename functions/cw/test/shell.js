/* The real shell and the real Firebase packages, over a stand-in for the database. No network, no project. node test/shell.js */
'use strict'
const assert = require('assert'), fs = require('fs'), path = require('path')
const { Timestamp } = require('firebase-admin/firestore')
const shell = require('../shell.js'), makeStore = require('../memstore.js'), core = require('../core.js')
const { blocks, greysFor, b64, rid } = require('./kit.js')

// looks like the real client to the shell: doc, collection, where, limit, runTransaction
function standIn (store, seen) {
  const snap = (id, d) => ({ id, exists: d !== null, data: () => { const o = Object.assign({}, d); if (o.ttl) o.ttl = Timestamp.fromMillis(o.ttl); return o } })
  const flat = d => { const o = Object.assign({}, d); if ('ttl' in o) { assert(o.ttl instanceof Timestamp, 'ttl must be a database time'); o.ttl = o.ttl.toMillis() } if (o.jpeg) assert(Buffer.isBuffer(o.jpeg)); return o }
  const query = q => ({ q, where: (f, how, v) => { assert.equal(how, '=='); return query(Object.assign({}, q, { f, v })) }, limit: n => query(Object.assign({}, q, { n })), orderBy: (f, dir) => query(Object.assign({}, q, { order: (q.order || []).concat([[f, dir]]) })), startAfter: (...v) => query(Object.assign({}, q, { after: v })) })
  // (job 309) a page: "orderBy(a field, desc)" is the reviewer's newest first, "orderBy(the id)" a page of my own records
  const howOf = q => !q.order ? undefined : typeof q.order[0][0] === 'string' ? { newest: q.order[0][0], after: q.after || null } : { after: q.after ? q.after[0] : null }
  return {
    doc: p => { seen.add(p.split('/')[0]); return { p } }, collection: c => { seen.add(c.split('/')[0]); return query({ c, f: null, v: null }) },
    runTransaction: fn => store.run(tx => fn({
      get: async r => r.p ? snap(r.p, await tx.get(r.p)) : { docs: (await tx.list(r.q.c, r.q.f, r.q.v, r.q.n, howOf(r.q))).map(x => snap(x.id, x.data)) },
      create: (r, d) => tx.create(r.p, flat(d)), set: (r, d) => tx.set(r.p, flat(d)), update: (r, d) => tx.update(r.p, flat(d)), delete: r => tx.delete(r.p),
    })),
  }
}
;(async function () {
  const store = makeStore(), seen = new Set(), db = standIn(store, seen); let n = 0
  const ask = (uid, data, token) => shell.forTests.answer({ auth: uid ? { uid, token: token || {} } : null, data: data && Object.assign({ requestId: rid(Date.now(), 'shell-000' + ++n) }, data) }, db)
  const yes = a => { assert.equal(a.ok, true, JSON.stringify(a)); return a }
  await assert.rejects(ask(null, { op: 'tradeOpen' }), e => e.code === 'unauthenticated')
  assert.equal((await ask('ann', null)).code, 'bad_request')
  for (const u of ['ann', 'bob']) yes(await ask(u, { op: 'join', displayName: u, ageOk: true }))
  const i = yes(await ask('ann', { op: 'issue', title: 'Cat', kind: 'paper', jpegBase64: b64(blocks(greysFor(Array(64).fill(1)))) }))
  const t = yes(await ask('ann', { op: 'tradeOpen' })); yes(await ask('bob', { op: 'tradeJoin', sid: t.sid, code: t.code }))
  yes(await ask('ann', { op: 'tradeTable', sid: t.sid, cards: [i.cardId], rev: 1 })); yes(await ask('ann', { op: 'tradeConfirm', sid: t.sid, rev: 2, yes: true }))
  assert.equal(yes(await ask('bob', { op: 'tradeConfirm', sid: t.sid, rev: 2, yes: true })).traded, true); assert.equal(store.read('cwCards/' + i.cardId).holderUid, 'bob')
  assert.equal((await ask('ann', { op: 'removeArtwork', artId: i.artId })).code, 'not_reviewer'); yes(await ask('rev', { op: 'removeArtwork', artId: i.artId }, { cwReviewer: true }))
  assert.equal(yes(await ask('ann', { op: 'leave' })).done, true)
  for (let k = 0; k < 601; k++) await ask('bob', { op: 'addCopy', artId: i.artId })
  const reads = store.tally.reads; assert.equal((await ask('bob', { op: 'tradeOpen' })).code, 'cap'); assert.equal(store.tally.reads, reads)   // no database any more
  shell.forTests.house.calls = shell.forTests.HOUSE_CALLS_A_DAY; assert.equal((await ask('dan', { op: 'tradeOpen' })).code, 'cap'); yes(await ask('bob', { op: 'leave' })); assert.equal(store.tally.reads > reads, true); shell.forTests.house.per.get('bob').leaves = shell.forTests.PERSON_LEAVES_A_DAY; assert.equal((await ask('bob', { op: 'leave' })).code, 'cap')   // (job 287: no house count for leaving any more, only the same person again and again)
  shell.forTests.house.calls = 0; const bad = { doc: () => { throw new Error('down') }, runTransaction: f => f({}) }; assert.equal((await shell.forTests.answer({ auth: { uid: 'eve' }, data: { op: 'tradeOpen', requestId: rid(Date.now(), 'down-0001') } }, bad)).code, 'try_again')
  assert([...seen].every(c => /^cw[A-Z]/.test(c) && c !== 'cwRooms'), [...seen].join())
  const e = shell.cw.__endpoint; assert.deepEqual([e.maxInstances, e.concurrency, e.timeoutSeconds, e.availableMemoryMb], [2, 1, 20, 512], JSON.stringify(e))
  console.log('ok    the shell: sign-in, a whole trade, a reviewer, leaving, the caps. It touched only ' + [...seen].sort().join(', '))

  // nothing sends it out by accident, and the rules let no phone write
  const root = path.join(__dirname, '../../..')
  assert(!/cw\//.test(fs.readFileSync(path.join(root, 'functions/index.js'), 'utf8'))); console.log('ok    functions/index.js does not know of it')
  const rules = fs.readFileSync(path.join(root, 'firestore-rules-cw-block.txt'), 'utf8').replace(/\/\/.*/g, '')
  const allows = rules.match(/allow [^;]*;/g), writes = allows.filter(a => /\b(write|create|update|delete)\b/.test(a.split(':')[0]))
  assert(writes.every(a => /^allow write: if false;$/.test(a)), writes.join()); assert.equal(writes.length, (rules.match(/match \/cw/g) || []).length)
  assert.equal((rules.match(/{/g) || []).length, (rules.match(/}/g) || []).length)
  const used = [...seen].filter(c => !rules.includes('match /' + c + '/')); assert.deepEqual(used, [], 'no rule for ' + used)
  console.log('ok    the rules block (read as text, not run): ' + writes.length + ' collections, every one "allow write: if false"')
})().catch(e => { console.log('FAIL  ' + e.stack); process.exit(1) })
