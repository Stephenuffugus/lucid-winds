/*
 * Second eyes, the front door (shell.js): can ONE signed-in account shut the app for everyone?
 * The Firebase packages are not on this box, so this file hands shell.js small stand-ins for them
 * (the same trick as test/shell.js, which needs the real packages). The database is the memory one.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/door.js
 */
'use strict'
const assert = require('assert'), Module = require('module')
const fakes = {
  'firebase-functions/v2/https': { onCall: (opts, fn) => ({ __endpoint: opts, run: fn }), HttpsError: class HttpsError extends Error { constructor (code, m) { super(m); this.code = code } } },
  'firebase-functions/v2': { logger: { error: () => {} } },
  'firebase-admin/firestore': { getFirestore: () => null, Timestamp: { fromMillis: ms => ({ toMillis: () => ms, isTs: true }) } },
}
const load = Module._load
Module._load = function (name) { return fakes[name] || load.apply(this, arguments) }
const shell = require('../../shell.js'), makeStore = require('../../memstore.js')
const { blocks, greysFor, b64 } = require('../kit.js')

function standIn (store) {          // the parts of the real client shell.js uses
  const snap = (id, d) => ({ id, exists: d !== null, data: () => Object.assign({}, d, d && d.ttl ? { ttl: { toMillis: () => d.ttl } } : {}) })
  const flat = d => { const o = Object.assign({}, d); if (o.ttl && o.ttl.isTs) o.ttl = o.ttl.toMillis(); return o }
  const query = q => ({ q, where: (f, how, v) => query(Object.assign({}, q, { f, v })), limit: n => query(Object.assign({}, q, { n })) })
  return {
    doc: p => ({ p }), collection: c => query({ c, f: null, v: null }),
    runTransaction: fn => store.run(tx => fn({
      get: async r => r.p ? snap(r.p, await tx.get(r.p)) : { docs: (await tx.list(r.q.c, r.q.f, r.q.v, r.q.n)).map(x => snap(x.id, x.data)) },
      create: (r, d) => tx.create(r.p, flat(d)), set: (r, d) => tx.set(r.p, flat(d)), update: (r, d) => tx.update(r.p, flat(d)), delete: r => tx.delete(r.p),
    })),
  }
}
const results = []
const say = (name, ok, more) => { results.push(ok); console.log((ok ? 'ok    ' : 'FAIL  ') + name + (more ? ' (' + more + ')' : '')) }

;(async function () {
  const store = makeStore(), db = standIn(store); let n = 0
  const ask = (uid, data) => shell.forTests.answer({ auth: { uid, token: {} }, data: Object.assign({ requestId: 'door-' + String(++n).padStart(8, '0') }, data) }, db)
  const house = shell.forTests.house, CAP = shell.forTests.HOUSE_CALLS_A_DAY

  // An honest person joins and makes a card, so we can see the door close on them.
  assert.equal((await ask('honest', { op: 'join', displayName: 'Honest Hal', ageOk: true })).ok, true)
  const i = await ask('honest', { op: 'issue', title: 'Cat', kind: 'paper', jpegBase64: b64(blocks(greysFor(Array(64).fill(1)))) })
  assert.equal(i.ok, true)

  // ATTACK 1. One account, no profile even, sends calls that are wrong on purpose (a request id with a "_").
  // The core says "bad_request" before it ever counts them against the person, so the person's own 600 never
  // fills, and the account is never put on the "over" list. But the house count goes up on every one.
  const readsBefore = store.tally.reads
  let answers = new Map()
  for (let k = 0; k < CAP; k++) {
    const a = await shell.forTests.answer({ auth: { uid: 'attacker', token: {} }, data: { op: 'addCopy', requestId: 'bad_' + k } }, db)
    answers.set(a.code, (answers.get(a.code) || 0) + 1)
  }
  const honest = await ask('honest', { op: 'addCopy', artId: i.artId })
  say('one account, ' + CAP + ' wrong calls, shuts this copy of the door for everyone for the rest of the day',
    honest.ok === false && honest.code === 'cap' && !house.over.has('attacker') && store.tally.reads === readsBefore,
    'the honest person is told "' + honest.words + '"; the attacker got ' + JSON.stringify([...answers]) + '; database reads used by the attack: ' + (store.tally.reads - readsBefore))

  // The same with well-formed calls that the core answers from a receipt: a repeat is never counted either.
  house.calls = 0
  const first = await shell.forTests.answer({ auth: { uid: 'attacker2', token: {} }, data: { op: 'join', requestId: 'same-id-forever', displayName: 'Rep Eater', ageOk: true } }, db)
  let repeats = 0
  for (let k = 0; k < 700; k++) { const a = await shell.forTests.answer({ auth: { uid: 'attacker2', token: {} }, data: { op: 'join', requestId: 'same-id-forever', displayName: 'Rep Eater', ageOk: true } }, db); if (a.ok) repeats++ }
  const lim = store.rows('cwLimits').find(r => r.id.startsWith('attacker2_'))
  say('a repeated request is answered from its receipt and never counted: past the person\'s 600 without being stopped',
    first.ok && repeats === 700 && lim.data.calls === 1 && !house.over.has('attacker2'), repeats + ' repeats answered, the person\'s count says ' + lim.data.calls + ' call, house count ' + house.calls)

  // ATTACK 2. Nobody can leave (delete their account) for the rest of the day: one account with no profile
  // calls "leave" 2,000 times. Each is answered "done" at once and costs the attacker nothing.
  house.calls = 0; house.leaves = 0
  for (let k = 0; k < shell.forTests.HOUSE_CALLS_A_DAY && house.leaves < 2000; k++) await shell.forTests.answer({ auth: { uid: 'nobody-yet', token: {} }, data: { op: 'leave', requestId: 'leave-' + String(k).padStart(6, '0') } }, db)
  const gone = await ask('honest', { op: 'leave' })
  say('one account with no profile, 2,000 "leave" calls: nobody else can delete their account today',
    gone.ok === false && gone.code === 'cap' && store.read('cwUsers/honest').status === 'active', 'the honest person asking to leave is told "' + gone.words + '"')

  // What it costs the attacker: nothing they own. What it costs the owner: a few seconds of a function.
  console.log('second eyes, the door: ' + results.filter(Boolean).length + ' of ' + results.length + ' attacks worked')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
