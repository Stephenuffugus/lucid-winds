/*
 * Second eyes, edges around a take-down and a review request.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/edges.js
 * "ok" means the attack (or the slip) is real.
 * Job 287 (9 Dec) turned two round: findings 14 (the left-behind review picture) and 15 (the buried list) now
 * print "HELD" when the mend holds. Finding 16 was left (the owner's call): its check still prints "ok" (real).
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
const held = []
async function mend (name, fn) {     // (job 287) the mend holds: "HELD"; else "BROKE"
  try { const w = world({ memo }); for (const u of [A, B, 'UID-cat']) yes(await w.ask(u, { op: 'join', displayName: u.slice(4) + ' one', ageOk: true })); const said = await fn(w); held.push(true); console.log('HELD  ' + name + (said ? ' (' + said + ')' : '')) } catch (e) { held.push(false); console.log('BROKE ' + name + ' (' + String(e.stack).split('\n').slice(0, 3).join(' ').slice(0, 300) + ')') }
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
  await mend('a review request deleted on its own leaves its picture behind: the next ask still goes to review (finding 14)', async w => {
    yes(await w.ask(B, issue(art)))
    assert.equal((await w.ask(A, issue(near, { askReview: true }))).code, 'in_review')
    const r = w.store.rows('cwReports')[0]; assert(/^same-/.test(r.id))
    w.store.plant('cwReports/' + r.id, null)                                             // the record removed, its picture record not
    let out; try { out = await w.ask(A, issue(near, { askReview: true })) } catch (e) { out = { thrown: e.message } }
    assert.equal(out.code, 'in_review', JSON.stringify(out))
    return 'asked again: "' + out.words + '"'
  })
  await mend('one account can no longer bury the reviewer\'s list (finding 15)', async w => {
    const mine = []
    for (let k = 0; k < 20; k++) mine.push(yes(await w.ask(A, issue(b64(blocks(greysFor(Array.from({ length: 64 }, () => d.int(2)))))))))
    for (const m of mine) assert.equal((await w.ask(A, { op: 'report', artId: m.artId, cardId: m.cardId, reason: 'other', words: 'look at this' })).code, 'report_own')
    assert.equal(w.store.rows('cwReports').length, 0)
    // two people who hold one artwork's cards: each says it as often as they like; it stays one line, "2 people"
    const t = mine[0], c2 = yes(await w.ask(A, { op: 'addCopy', artId: t.artId }))
    for (const [u, card] of [[B, t.cardId], ['UID-cat', c2.cardId]]) {
      const s = yes(await w.ask(A, { op: 'tradeOpen' })); yes(await w.ask(u, { op: 'tradeJoin', sid: s.sid, code: s.code }))
      yes(await w.ask(A, { op: 'tradeTable', sid: s.sid, cards: [card], rev: w.store.read('cwSessions/' + s.sid).rev }))
      yes(await w.ask(A, { op: 'tradeConfirm', sid: s.sid, rev: w.store.read('cwSessions/' + s.sid).rev, yes: true })); yes(await w.ask(u, { op: 'tradeConfirm', sid: s.sid, rev: w.store.read('cwSessions/' + s.sid).rev, yes: true }))
    }
    const told = []
    for (let k = 0; k < 5; k++) told.push(yes(await w.ask(B, { op: 'report', artId: t.artId, cardId: t.cardId, reason: k ? 'rude' : 'other', words: 'again ' + k })))
    assert(!told[0].already && told.slice(1).every(a => a.already === true))   // (job 309, ruling 6: the first stays, the rest are told "already in")
    yes(await w.ask('UID-cat', { op: 'report', artId: t.artId, cardId: c2.cardId, reason: 'unkind' }))
    const sum = w.store.read('cwReports/art-' + t.artId), lines = w.store.rows('cwReports').filter(r => !/^art-/.test(r.id))
    assert.equal(sum.people, 2); assert.equal(lines.length, 2); assert.equal(lines.find(r => r.data.by === B).data.words, 'again 0')
    return 'own work: "You can not report your own card."; 6 reports by 2 people are 2 lines under one artwork that says "2 people"'
  })
  console.log('second eyes, edges: ' + results.length + ' of 1 still real (finding 16: left, the owner\'s), ' + held.filter(Boolean).length + ' of ' + held.length + ' mends held')
  if (!held.every(Boolean)) process.exitCode = 1
})().catch(e => { console.error(e); process.exit(2) })
