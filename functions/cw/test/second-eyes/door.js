/*
 * Second eyes, the front door (shell.js): can ONE signed-in account shut the app for everyone?
 * The Firebase packages are not on this box, so this file hands shell.js small stand-ins for them
 * (the same trick as test/shell.js, which needs the real packages). The database is the memory one.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/door.js
 * TURNED ROUND by job 287 (9 Dec), after the director's ruling 2: the same attacks, and now "HELD" means the
 * door held (the honest person is still served); "BROKE" means the attack still works. Exit 1 if any broke.
 */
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
const { blocks, greysFor, b64, rid } = require('../kit.js')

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
const results = []
const say = (name, held, more) => { results.push(held); console.log((held ? 'HELD  ' : 'BROKE ') + name + (more ? ' (' + more + ')' : '')) }

;(async function () {
  const store = makeStore(), db = standIn(store); let n = 0
  const ask = (uid, data) => shell.forTests.answer({ auth: { uid, token: {} }, data: Object.assign({ requestId: rid(Date.now(), 'door-' + String(++n).padStart(8, '0')) }, data) }, db)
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
  const readsByAttack = store.tally.reads - readsBefore, houseAfterAttack = house.calls
  const honest = await ask('honest', { op: 'addCopy', artId: i.artId })
  say('one account, ' + CAP + ' wrong calls, can no longer shut this copy of the door for everyone',
    honest.ok === true && answers.get('cap') === CAP - shell.forTests.PERSON_CALLS_A_DAY && houseAfterAttack === shell.forTests.PERSON_CALLS_A_DAY + 2 && readsByAttack === 0,
    'the honest person made copy number ' + honest.number + '; the attacker got ' + JSON.stringify([...answers]) + ', the house counted ' + houseAfterAttack + ' calls of ' + CAP + ' (2 of them the honest person\'s); database reads used by the attack: ' + readsByAttack)

  // The same with well-formed calls that the core answers from a receipt: a repeat is never counted either.
  house.calls = 0
  const SAME = rid(Date.now(), 'same-id-forever')
  const first = await shell.forTests.answer({ auth: { uid: 'attacker2', token: {} }, data: { op: 'join', requestId: SAME, displayName: 'Rep Eater', ageOk: true } }, db)
  let repeats = 0
  for (let k = 0; k < 700; k++) { const a = await shell.forTests.answer({ auth: { uid: 'attacker2', token: {} }, data: { op: 'join', requestId: SAME, displayName: 'Rep Eater', ageOk: true } }, db); if (a.ok) repeats++ }
  const lim = store.rows('cwLimits').find(r => r.id.startsWith('attacker2_'))
  say('a repeated request still costs the database nothing, but now counts against its sender at the door',
    first.ok && repeats === shell.forTests.PERSON_CALLS_A_DAY - 1 && lim.data.calls === 1 && house.calls === shell.forTests.PERSON_CALLS_A_DAY, repeats + ' of 700 repeats answered, then "come back tomorrow"; the person\'s count in the database says ' + lim.data.calls + ' call, the house counted ' + house.calls)

  // ATTACK 2. Nobody can leave (delete their account) for the rest of the day: one account with no profile
  // calls "leave" 2,000 times. Each is answered "done" at once and costs the attacker nothing.
  house.calls = 0
  let refused = 0
  for (let k = 0; k < 2000; k++) { const a = await shell.forTests.answer({ auth: { uid: 'nobody-yet', token: {} }, data: { op: 'leave', requestId: rid(Date.now(), 'leave-' + String(k).padStart(6, '0')) } }, db); if (a.code === 'cap') refused++ }
  house.calls = CAP                                                    // and the house is full for everything else
  const other = await ask('honest', { op: 'addCopy', artId: i.artId }), gone = await ask('honest', { op: 'leave' })
  say('one account with no profile, 2,000 "leave" calls, and a full house: the honest person can still delete their account',
    refused === 2000 - shell.forTests.PERSON_LEAVES_A_DAY && other.code === 'cap' && gone.ok === true && gone.done === true && store.read('cwUsers/honest') === null,
    'the attacker was stopped after ' + shell.forTests.PERSON_LEAVES_A_DAY + ' of its own; with the house full, a copy is refused ("' + other.words + '") but leaving answered done')

  // (job 287) What a log line holds when something fails: no body, no picture, no words, no code.
  house.calls = 0
  const pic = b64(blocks(greysFor(Array(64).fill(0)))), words = 'my phone is 555 0123 and my secret is tulip'
  const broken = { doc: () => { throw Object.assign(new Error('down while writing ' + pic.slice(0, 300) + ' ' + words), { code: 'unavailable' }) }, runTransaction: f => f({}) }
  for (const data of [{ op: 'issue', title: words, kind: 'paper', jpegBase64: pic }, { op: 'report', artId: 'f'.repeat(32), reason: 'other', words }, { op: 'tradeJoin', sid: 'a'.repeat(32), code: 'c0de'.repeat(8) }])
    assert.equal((await shell.forTests.answer({ auth: { uid: 'logger', token: {} }, data: Object.assign({ requestId: rid(Date.now(), 'log-' + String(++n).padStart(8, '0')) }, data) }, broken)).code, 'try_again')
  logged.push(shell.forTests.logLine('x'.repeat(5000), new Error('y'.repeat(5000))))
  const leak = logged.filter(l => l.includes(pic.slice(0, 40)) || l.includes('c0dec0de') || l.length > 300 || l.includes('xxxxxxxx'))
  say('a log line holds no body and no picture', logged.length === 4 && leak.length === 0, logged.length + ' lines, the longest ' + Math.max(...logged.map(l => l.length)) + ' signs: ' + JSON.stringify(logged[0]))

  // What it costs the attacker: nothing they own. What it costs the owner: a few seconds of a function.
  console.log('second eyes, the door: ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
