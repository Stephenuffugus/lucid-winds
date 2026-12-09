/**
 * The card app's one server function, "cw" (v2 onCall). NOT exported from functions/index.js: see WIRING.md.
 *
 * Client call:   const fn = httpsCallable(functions, 'cw');  await fn({ op: 'tradeOpen', requestId: '...' })
 * Answer:        {ok: true, ...} or {ok: false, code, words}. Only "not signed in" is thrown.
 *
 * This is a thin shell: it says who is calling, hands the core one real transaction, and holds the spending
 * caps. Every rule is in core.js. It reads and writes cw collections only.
 *
 * A reviewer is an account with the custom claim cwReviewer: true.
 */
'use strict'
const { onCall, HttpsError } = require('firebase-functions/v2/https')
const { logger } = require('firebase-functions/v2')
const { getFirestore, Timestamp, FieldPath } = require('firebase-admin/firestore')
const { randomBytes } = require('crypto')

// THE SPENDING CAPS. Two small copies, one call at a time each: that is the most that can ever run.
// (512 MiB: reading pictures back to back was measured at 413 MB. "gcf_gen1" gives it a third of a processor.)
const OPTIONS = { region: 'us-central1', maxInstances: 2, concurrency: 1, cpu: 'gcf_gen1', memory: '512MiB', timeoutSeconds: 20 }
// And in each copy, a day, kept in the copy's own memory (a fresh copy starts again: a fence, not a wall):
//  - EACH PERSON is counted first, every call, before anything is looked at: a wrong call, a repeat answered
//    from its receipt, a call over a cap all count against the person who sent it. So one account can never
//    use up the house (second eyes, finding 2).
//  - then the HOUSE: after this many calls it says "come back tomorrow" without touching the database. It is
//    there to stop a bill, and it is sized from the people it must not shut out (job 309, ruling 2): it is
//    HOUSE_PEOPLE times one person's day, so no group of fewer than 500 accounts, each inside its own day,
//    can get a stranger refused, and 500 can (the worst day this lets through is in WIRING.md part 5).
//    The person's allowance and the house are both per copy: with three copies running (a new version rolling
//    out beside the old one), each counts on its own, so it still takes 500 accounts to fill any one copy, and
//    the most the house lets through in a day is three copies' worth instead of two.
//  - two LANES, each with its own person's day and its own house: CALLS (everything that writes, and pictures)
//    and LOOKS ("tradeLook", following a table every second or two, and the asks that only read records: me,
//    artworks, cards, mine, reports). Looks are cheap and many; counted with the calls, an hour at a table
//    would use up a person's day.
//  - "leave" (delete my account) is NEVER refused by a shared count. Only the same person asking to leave
//    again and again in one day is stopped (an honest leave needs one to three asks).
const HOUSE_PEOPLE = 500
const PERSON_CALLS_A_DAY = 700, PERSON_LEAVES_A_DAY = 100
const PERSON_LOOKS_A_DAY = 4000                                  // 3000 looks at a table (more than an hour, every 1.5 s) + 1000 reads
const HOUSE_CALLS_A_DAY = HOUSE_PEOPLE * PERSON_CALLS_A_DAY      // 350,000
const HOUSE_LOOKS_A_DAY = HOUSE_PEOPLE * PERSON_LOOKS_A_DAY      // 2,000,000
const LOOKS = { tradeLook: true, me: true, artworks: true, cards: true, mine: true, reports: true }
const PEOPLE_REMEMBERED = 50000                                  // so the memory of who called stays small (100 times HOUSE_PEOPLE)
const house = { day: 0, calls: 0, looks: 0, over: new Set(), per: new Map() }
const no = function (core, code) { return { ok: false, code: code, words: core.SAY[code] } }
// The door: is this call let through to the core? Counts it on the way.
function letIn (uid, op) {
  let me = house.per.get(uid)
  if (!me && house.per.size < PEOPLE_REMEMBERED) { me = { calls: 0, leaves: 0, looks: 0 }; house.per.set(uid, me) }
  if (op === 'leave') return !me || ++me.leaves <= PERSON_LEAVES_A_DAY
  if (!me) return false                                          // a flood of new accounts: only the house is left to protect
  if (LOOKS[op] === true) return ++me.looks <= PERSON_LOOKS_A_DAY && house.looks++ < HOUSE_LOOKS_A_DAY
  if (++me.calls > PERSON_CALLS_A_DAY || house.over.has(uid)) return false
  if (house.calls >= HOUSE_CALLS_A_DAY) return false
  house.calls++
  return true
}

// What a log line holds: which operation (a plain word, else "other"), the error's code, and the first 200 signs
// of its message with every long run of letters and digits cut out. Never the request: no body, no picture,
// no words a person wrote, no code (second eyes, finding 3). One line, only when something failed.
function logLine (op, err) {
  const name = typeof op === 'string' && /^[A-Za-z]{1,20}$/.test(op) ? op : 'other'
  const code = err && (typeof err.code === 'string' || typeof err.code === 'number') ? String(err.code).slice(0, 30) : ''
  const message = String((err && err.message) || err).slice(0, 200).replace(/[A-Za-z0-9+/=_-]{32,}/g, '[cut]').replace(/[\r\n]+/g, ' ')
  return '[cw] op=' + name + ' failed: ' + code + ' ' + message
}
// The core keeps times as plain numbers. The database's own clean-up wants its own kind of time in "ttl".
function toDb (data) {
  const out = Object.assign({}, data)
  if ('ttl' in out) out.ttl = Timestamp.fromMillis(out.ttl)
  if (out.jpeg) out.jpeg = Buffer.from(out.jpeg)
  return out
}
function fromDb (data) {
  if (data.ttl && typeof data.ttl.toMillis === 'function') data.ttl = data.ttl.toMillis()
  return data
}
// The small transaction object the core asks for, over a real one.
function txFor (db, tx) {
  return {
    get: async function (path) { const s = await tx.get(db.doc(path)); return s.exists ? fromDb(s.data()) : null },
    list: async function (coll, field, value, limit, how) {
      let q = field ? db.collection(coll).where(field, '==', value) : db.collection(coll)
      if (how && how.newest) {                       // the reviewer's list: newest first (WIRING.md part 3: its index)
        q = q.orderBy(how.newest, 'desc').orderBy(FieldPath.documentId(), 'desc')
        if (how.after) q = q.startAfter(how.after[0], how.after[1])
      } else if (how) {                              // a page of my own records, in the order of their ids
        q = q.orderBy(FieldPath.documentId())
        if (how.after) q = q.startAfter(how.after)
      }
      const s = await tx.get(q.limit(limit))
      return s.docs.map(function (d) { return { id: d.id, data: fromDb(d.data()) } })
    },
    create: function (path, data) { tx.create(db.doc(path), toDb(data)) },
    set: function (path, data) { tx.set(db.doc(path), toDb(data)) },
    update: function (path, fields) { tx.update(db.doc(path), toDb(fields)) },
    delete: function (path) { tx.delete(db.doc(path)) },
  }
}

async function answer (request, db) {
  if (!request.auth || !request.auth.uid) throw new HttpsError('unauthenticated', 'Please sign in first.')
  const core = require('./core.js'), pictures = require('./pictures.js')   // here, so no other function loads them
  const uid = request.auth.uid, day = Math.floor(Date.now() / 86400000), req = request.data || {}
  if (house.day !== day) { house.day = day; house.calls = 0; house.looks = 0; house.over.clear(); house.per.clear() }
  if (!letIn(uid, req.op)) return no(core, 'cap')
  const env = {
    run: function (fn) { return db.runTransaction(function (tx) { return fn(txFor(db, tx)) }) },
    now: Date.now, random: function (n) { return new Uint8Array(randomBytes(n)) }, pictures: pictures,
  }
  try {
    const out = await core.handle(env, { uid: uid, reviewer: request.auth.token && request.auth.token.cwReviewer === true }, req)
    if (out.calls === 'over') house.over.add(uid)
    return out
  } catch (err) {
    logger.error(logLine(req.op, err))
    return no(core, 'try_again')
  }
}

exports.cw = onCall(OPTIONS, function (request) { return answer(request, getFirestore()) })
exports.forTests = {
  answer: answer, logLine: logLine, house: house, OPTIONS: OPTIONS, HOUSE_PEOPLE: HOUSE_PEOPLE,
  HOUSE_CALLS_A_DAY: HOUSE_CALLS_A_DAY, PERSON_CALLS_A_DAY: PERSON_CALLS_A_DAY, PERSON_LEAVES_A_DAY: PERSON_LEAVES_A_DAY,
  HOUSE_LOOKS_A_DAY: HOUSE_LOOKS_A_DAY, PERSON_LOOKS_A_DAY: PERSON_LOOKS_A_DAY,
}
