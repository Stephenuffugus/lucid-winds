/*
 * Second eyes, edges around a take-down and a review request.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/edges.js
 * "ok" means the attack (or the slip) is real.
 */
'use strict'
const assert = require('assert')
const { dice, blocks, greysFor, b64, world } = require('../kit.js')
const memo = new Map(), d = dice(4242)
const bits = Array.from({ length: 64 }, () => d.int(2))
const art = b64(blocks(greysFor(bits)))
const near = (() => { const b = bits.slice(); b[3] ^= 1; b[40] ^= 1; return b64(blocks(greysFor(b))) })()
const A = 'UID-thief', B = 'UID-artist', R = 'UID-rev'
const yes = a => { assert.strictEqual(a.ok, true, JSON.stringify(a)); return a }
const issue = (p, more) => Object.assign({ op: 'issue', title: 'My Drawing', medium: 'ink', kind: 'paper', jpegBase64: p }, more)
const results = []
async function check (name, fn) {
  try { const w = world({ memo }); for (const u of [A, B]) yes(await w.ask(u, { op: 'join', displayName: u.slice(4) + ' one', ageOk: true })); const said = await fn(w); results.push(1); console.log('ok    ' + name + (said ? ' (' + said + ')' : '')) } catch (e) { console.log('HELD  ' + name + ' (' + String(e.message).split('\n')[0].slice(0, 200) + ')') }
}
;(async function () {
  await check('after a thief\'s copy is taken down, the true artist\'s own file is refused for ever, with no way to ask', async w => {
    const t = yes(await w.ask(A, issue(art)))                                           // the thief issues the artist's drawing first
    yes(await w.ask(R, { op: 'removeArtwork', artId: t.artId }, { reviewer: true }))     // reported "not their art", taken down
    const mine = await w.ask(B, issue(art)), ask = await w.ask(B, issue(art, { askReview: true }))
    assert.equal(mine.code, 'same_picture'); assert.equal(ask.code, 'same_picture'); assert(!mine.canAsk)
    const resaved = await w.ask(B, issue(near))                                          // saved again a little differently
    return 'the same file: "' + mine.words + '" even when asking for review; saved again: ' + resaved.code + (resaved.canAsk ? ' (with "ask us")' : '')
  })
  await check('a review request deleted on its own leaves its picture behind, and that picture can then never be sent to review again', async w => {
    yes(await w.ask(B, issue(art)))
    assert.equal((await w.ask(A, issue(near, { askReview: true }))).code, 'in_review')
    const r = w.store.rows('cwReports')[0]; assert(/^same-/.test(r.id))
    w.store.plant('cwReports/' + r.id, null)                                             // the record removed, its picture record not
    let out; try { out = await w.ask(A, issue(near, { askReview: true })) } catch (e) { out = { thrown: e.message } }
    assert(out.thrown, JSON.stringify(out))
    return 'the next ask fails inside the database ("' + out.thrown.slice(0, 60) + '"); the shell turns that into "try again", every time'
  })
  await check('an artist can bury the reviewer\'s list: 20 reports a day of their own junk, each its own record', async w => {
    const mine = []
    for (let k = 0; k < 20; k++) mine.push(yes(await w.ask(A, issue(b64(blocks(greysFor(Array.from({ length: 64 }, () => d.int(2)))))))))
    for (const m of mine) yes(await w.ask(A, { op: 'report', artId: m.artId, cardId: m.cardId, reason: 'other', words: 'look at this' }))
    assert.equal(w.store.rows('cwReports').length, 20)
    return '20 reports from one account in a day, all about their own cards; nothing groups them or weighs who sent them'
  })
  console.log('second eyes, edges: ' + results.length + ' of 3 are real')
})().catch(e => { console.error(e); process.exit(2) })
