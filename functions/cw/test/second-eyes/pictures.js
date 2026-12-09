/*
 * Finding 1 (the bill), turned into a test by job 287: no picture is ever read straight from the database.
 * The rules text refuses every picture read; may-read.js (the same lines in JavaScript) agrees; no record a phone
 * may read holds a picture; the one door is the "picture" operation, counted per person per day.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/pictures.js
 * "HELD" means the mend holds. "BROKE" means a picture can still be read without a count.
 */
'use strict'
const assert = require('assert'), fs = require('fs'), path = require('path')
const { core, dice, blocks, greysFor, b64, world } = require('../kit.js')
const watch = require('../promise.js'), mayRead = require('../../may-read.js')
const memo = new Map(), d = dice(287), pics = []
const pic = n => { while (pics.length <= n) pics.push(b64(blocks(greysFor(Array.from({ length: 64 }, () => d.int(2)))))); return pics[n] }
const A = 'UID-ann', B = 'UID-bob', C = 'UID-cat', R = 'UID-rev'
const yes = a => { assert.strictEqual(a.ok, true, JSON.stringify(a)); return a }
const results = []
async function check (name, fn) {
  try {
    const w = world({ memo }); w.eye = watch(w.store, [A, B, C])
    for (const u of [A, B, C]) yes(await w.ask(u, { op: 'join', displayName: u.slice(4) + ' smith', ageOk: true }))
    w.s = sid => w.store.read('cwSessions/' + sid)
    const said = await fn(w); w.eye.whole(); results.push(true); console.log('HELD  ' + name + (said ? ' (' + said + ')' : ''))
  } catch (e) { results.push(false); console.log('BROKE ' + name + '\n' + String(e.stack).split('\n').slice(0, 4).join('\n')) }
}
// a picture in a record: bytes, or a long run of base64
const holdsPicture = v => v instanceof Uint8Array || (typeof v === 'string' && /[A-Za-z0-9+/]{200,}/.test(v)) ||
  (v && typeof v === 'object' && Object.keys(v).some(k => holdsPicture(v[k])))

;(async function () {
  await check('the rules text refuses every picture read', async () => {
    const rules = fs.readFileSync(path.join(__dirname, '../../../../firestore-rules-cw-block.txt'), 'utf8').replace(/\/\/.*/g, '')
    const block = /match \/cwArtworks\/\{artId\}\/pic\/\{size\} \{([^}]*)\}/.exec(rules)
    assert(block, 'no rule for pictures')
    assert.deepEqual(block[1].match(/allow [^;]*;/g), ['allow read: if false;', 'allow write: if false;'])
    assert(!/match \/cwArtworks\/\{[^}]*=\*\*\}/.test(rules), 'a rule that reaches below the artwork')
    return 'pic/{size}: "allow read: if false"'
  })
  await check('no record a phone may read holds a picture, after an issue, a showcase, a table and a trade', async w => {
    const a = yes(await w.ask(A, { op: 'issue', title: 'Cat', medium: 'ink', kind: 'paper', jpegBase64: pic(0) }))
    yes(await w.ask(A, { op: 'showcase', cards: [a.cardId] }))
    const t = yes(await w.ask(A, { op: 'tradeOpen' })); yes(await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code }))
    yes(await w.ask(A, { op: 'tradeTable', sid: t.sid, cards: [a.cardId], rev: w.s(t.sid).rev }))
    yes(await w.ask(A, { op: 'tradeConfirm', sid: t.sid, rev: w.s(t.sid).rev, yes: true }))
    assert.equal(yes(await w.ask(B, { op: 'tradeConfirm', sid: t.sid, rev: w.s(t.sid).rev, yes: true })).traded, true)
    let readable = 0
    for (const p of w.store.paths()) for (const u of [A, B, C, R]) {
      if (!mayRead.throughDoor(w.store.read, u, p)) continue
      readable++
      assert(!holdsPicture(w.store.read(p)), u + ' can read a picture in ' + p)
    }
    for (const size of ['full', 'small']) {
      const p = 'cwArtworks/' + a.artId + '/pic/' + size
      assert(w.store.read(p) && w.store.read(p).jpeg instanceof Uint8Array, 'the ' + size + ' picture is kept')
      for (const u of [A, B, C, R]) { assert.equal(mayRead(w.store.read, u, p), false, u + ' may read ' + p); assert.equal(mayRead.throughDoor(w.store.read, u, p), false, u + ' is handed ' + p) }
    }
    return readable + ' readable (person, record) pairs looked at, not one picture in them; pic/full and pic/small readable by nobody'
  })
  await check('the one door: anyone who may read the artwork gets its picture through the function, and no receipt keeps it', async w => {
    const a = yes(await w.ask(A, { op: 'issue', title: 'Cat', medium: 'ink', kind: 'paper', jpegBase64: pic(1) }))
    const full = yes(await w.ask(C, { op: 'picture', artId: a.artId }))
    assert.equal(full.jpeg, core.toBase64(w.store.read('cwArtworks/' + a.artId + '/pic/full').jpeg))
    const small = yes(await w.ask(C, { op: 'picture', artIds: [a.artId, 'f'.repeat(32)] })).small
    assert.equal(small[0].artId, a.artId); assert(small[0].jpeg.length > 100 && small[0].jpeg.length < 16 * 1024); assert.deepEqual(small[1], { artId: 'f'.repeat(32), gone: true })
    assert.equal(w.store.rows('cwReceipts').filter(r => r.data.op === 'picture').length, 0)
    assert.equal((await w.ask(C, { op: 'picture', artIds: Array.from({ length: 21 }, (x, i) => i.toString(16).padStart(32, '0')) })).code, 'bad_request')
    assert.equal((await w.ask(C, { op: 'picture', artId: 'f'.repeat(32) })).code, 'art_removed')
    return 'big: ' + Math.round(full.jpeg.length * 3 / 4 / 1024) + ' KB, small: ' + Math.round(small[0].jpeg.length * 3 / 4 / 1024) + ' KB; 21 small at once refused'
  })
  await check('counted: 300 asks a day for one person, then "come back tomorrow"; another person is not touched', async w => {
    const a = yes(await w.ask(A, { op: 'issue', title: 'Cat', medium: 'ink', kind: 'paper', jpegBase64: pic(2) }))
    for (let k = 0; k < core.CAPS.pictures; k++) yes(await w.ask(B, k % 2 ? { op: 'picture', artId: a.artId } : { op: 'picture', artIds: [a.artId] }))
    const over = await w.ask(B, { op: 'picture', artId: a.artId })
    assert.equal(over.code, 'cap'); yes(await w.ask(C, { op: 'picture', artId: a.artId }))
    w.time += 864e5; yes(await w.ask(B, { op: 'picture', artId: a.artId }))
    assert.equal(core.CAPS.pictures, 300)
    return 'the 301st: "' + over.words + '"; the next day it works again'
  })
  await check('a take-down shuts the door at once: the big one is refused, the small ones come back "gone"', async w => {
    const a = yes(await w.ask(A, { op: 'issue', title: 'Cat', medium: 'ink', kind: 'paper', jpegBase64: pic(3) }))
    yes(await w.ask(B, { op: 'picture', artId: a.artId }))
    yes(await w.ask(R, { op: 'removeArtwork', artId: a.artId }, { reviewer: true }))
    assert.equal((await w.ask(B, { op: 'picture', artId: a.artId })).code, 'art_removed')
    assert.deepEqual(yes(await w.ask(B, { op: 'picture', artIds: [a.artId] })).small, [{ artId: a.artId, gone: true }])
    assert(w.store.read('cwArtworks/' + a.artId + '/pic/full').jpeg.length > 0, 'the bytes stay for the owner')
  })
  console.log('pictures (finding 1): ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
