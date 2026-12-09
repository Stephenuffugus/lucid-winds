/*
 * Second eyes, orders of events: two things at once, retries with the same and a changed body, the clock.
 * Each race is run in many orders of database steps; after every save the builder's own watcher
 * (test/promise.js) checks every line of the promise over the whole store.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/orders.js [orders per race, default 60]
 * "HELD" means the server held. "BROKE" means the attack worked.
 * Job 287 (9 Dec) turned the "take back my yes" retry round (finding 9): it now expects the server to refuse it.
 * The late "leave" (finding 10) now prints HELD; the late addCopy prints HELD since job 309 (a request id is good
 * for one day). Job 309 also chose the first two orders of every race on purpose (see race()).
 */
'use strict'
const assert = require('assert')
const { core, dice, blocks, greysFor, b64, world, rid } = require('../kit.js')
const watch = require('../promise.js')
const ORDERS = Number(process.argv[2]) || 60
const memo = new Map(), d = dice(280)
const bitsOf = () => Array.from({ length: 64 }, () => d.int(2)), base = bitsOf()
const near = flips => { const b = base.slice(); flips.forEach(i => { b[i] ^= 1 }); return b64(blocks(greysFor(b))) }
const pics = [b64(blocks(greysFor(base)))]; while (pics.length < 12) pics.push(b64(blocks(greysFor(bitsOf()))))
const A = 'UID-ann', B = 'UID-bob', C = 'UID-cat', R = 'UID-rev'
const yes = a => { assert.strictEqual(a.ok, true, JSON.stringify(a)); return a }
const issue = (p, title) => ({ op: 'issue', title: title || 'Cat', medium: '', kind: 'paper', jpegBase64: p })

async function start () {
  const w = world({ memo }); w.eye = watch(w.store, [A, B, C])
  for (const u of [A, B, C]) yes(await w.ask(u, { op: 'join', displayName: u.slice(4) + ' smith', ageOk: true }))
  w.s = sid => w.store.read('cwSessions/' + sid); w.pid = u => w.store.read('cwUsers/' + u).pid; w.card = id => w.store.read('cwCards/' + id)
  w.sit = async (host, guest) => { const t = yes(await w.ask(host, { op: 'tradeOpen' })); yes(await w.ask(guest, { op: 'tradeJoin', sid: t.sid, code: t.code })); return t.sid }
  w.put = (uid, sid, cards) => w.ask(uid, { op: 'tradeTable', sid, cards, rev: w.s(sid).rev })
  w.say = (uid, sid, y) => w.ask(uid, { op: 'tradeConfirm', sid, rev: w.s(sid).rev, yes: y !== false })
  w.go = (uid, req, reviewer) => ({ uid, reviewer, req: Object.assign({ requestId: w.id() }, req) })
  return w
}
const tally = { held: 0, broke: 0 }
// Job 309 (ruling 7): the first two orders of every race are chosen on purpose: in order 1 the first request takes
// every database step it can before the others move, in order 2 the last one does. Random orders follow. A request
// with many steps (the deciding yes reads a dozen records) almost never finished first against one with few in
// random orders; now each race also runs "this one whole, then that one" both ways. "endings" (optional): words
// that must each appear in some order's outcome, or the race is BROKE: the test must reach them all.
async function race (name, setup, check, endings) {
  const seen = new Map()
  try {
    for (let k = 0; k < ORDERS; k++) {
      const w = await start(), list = await setup(w), di = dice(1000 + k)
      const pick = k === 0 ? who => who[0] : k === 1 ? who => who[who.length - 1] : who => di.pick(who)
      const out = (await w.race(list, pick)).map(o => o.status === 'fulfilled' ? o.value : { thrown: String(o.reason) })
      w.eye.whole(); w.eye.tables(core.isLive, w.time)
      const key = await check(w, out); seen.set(key, (seen.get(key) || 0) + 1)
    }
    ;(endings || []).forEach(e => assert([...seen.keys()].some(key => key.includes(e)), 'never reached the ending "' + e + '": ' + JSON.stringify([...seen])))
    tally.held++; console.log('HELD  ' + name + ' (' + ORDERS + ' orders: ' + [...seen].map(e => e[1] + ' x ' + e[0]).join('; ') + ')')
  } catch (e) { tally.broke++; console.log('BROKE ' + name + '\n' + String(e.stack).split('\n').slice(0, 5).join('\n')) }
}
async function one (name, fn) {
  try { const w = await start(), said = await fn(w); w.eye.whole(); tally.broke++; console.log('BROKE ' + name + (said ? ' (' + said + ')' : '')) } catch (e) { tally.held++; console.log('HELD  ' + name + ' (' + String(e.message).split('\n')[0].slice(0, 160) + ')') }
}
const codes = out => out.map(o => o.thrown ? 'thrown' : o.ok ? (o.traded === true ? 'traded' : 'ok') : o.code).join('/')

;(async function () {
  // ── two things at once ──
  await race('the same drawing issued by two people at the same moment', w => [w.go(A, issue(pics[0])), w.go(B, issue(pics[0]))], (w, out) => {
    assert.equal(w.store.rows('cwArtworks').length, 1); assert.equal(w.store.rows('cwShas').length, 1); return codes(out)
  })
  await race('a near copy (2 bits) issued by another person at the same moment', w => [w.go(A, issue(pics[0])), w.go(B, issue(near([5, 50])))], (w, out) => {
    assert.equal(w.store.rows('cwArtworks').length, 1); return codes(out)
  })
  await race('two guests scan one code at the same moment', async w => { const t = yes(await w.ask(A, { op: 'tradeOpen' })); return [w.go(B, { op: 'tradeJoin', sid: t.sid, code: t.code }), w.go(C, { op: 'tradeJoin', sid: t.sid, code: t.code })] }, (w, out) => {
    assert.equal(out.filter(o => o.ok).length, 1); return codes(out)
  })
  await race('a name freed by leaving and taken by another at the same moment', w => [w.go(A, { op: 'leave' }), w.go(C, { op: 'leave' })], async (w, out) => {
    yes(await w.ask(C, { op: 'join', displayName: 'ann smith', ageOk: true }))                   // C takes the freed name
    const again = await w.ask(A, { op: 'join', displayName: 'ann smith', ageOk: true })
    assert.equal(again.code, 'name_taken'); assert.equal(w.store.read('cwNames/ann smith').uid, C); return codes(out)
  })
  await race('the 100th copy asked for twice at the same moment', async w => {
    const a = yes(await w.ask(A, issue(pics[1]))); for (let n = 2; n <= 98; n++) yes(await w.ask(A, { op: 'addCopy', artId: a.artId })); w.art = a.artId
    return [w.go(A, { op: 'addCopy', artId: a.artId }), w.go(A, { op: 'addCopy', artId: a.artId }), w.go(A, { op: 'addCopy', artId: a.artId })]
  }, (w, out) => { assert.equal(w.store.read('cwArtworks/' + w.art).made, 100); return codes(out) })
  // a trade both said yes to, against everything that can happen to it at the last moment
  const ready = async w => {
    const a = yes(await w.ask(A, issue(pics[2]))), b = yes(await w.ask(B, issue(pics[3]))); w.a = a; w.b = b
    const s = await w.sit(A, B); yes(await w.put(A, s, [a.cardId])); yes(await w.put(B, s, [b.cardId])); yes(await w.say(A, s)); w.sid = s; return s
  }
  const fair = (w, out) => {
    const ha = w.card(w.a.cardId), hb = w.card(w.b.cardId)
    const moved = ha.holderUid === B && hb.holderUid === B ? 'impossible' : (ha.holderUid === B || ha.holderUid === null && ha.trades === 1)
    assert.equal(ha.trades, hb.trades, 'both cards moved or neither: ' + JSON.stringify([ha, hb]))
    return codes(out) + (moved ? ' (moved)' : ' (stayed)')
  }
  await race('the last yes against the other person leaving', async w => { const s = await ready(w); return [w.go(B, { op: 'tradeConfirm', sid: s, rev: w.s(s).rev, yes: true }), w.go(A, { op: 'leave' })] }, fair, ['(moved)', '(stayed)'])
  await race('the last yes against the other person retiring their card', async w => { const s = await ready(w); return [w.go(B, { op: 'tradeConfirm', sid: s, rev: w.s(s).rev, yes: true }), w.go(A, { op: 'retire', cardId: w.a.cardId })] }, fair, ['(moved)', '(stayed)'])
  await race('the last yes against a block', async w => { const s = await ready(w); return [w.go(B, { op: 'tradeConfirm', sid: s, rev: w.s(s).rev, yes: true }), w.go(A, { op: 'block', otherPid: w.pid(B), on: true })] }, fair)
  await race('the last yes against the reviewer taking the drawing down', async w => { const s = await ready(w); return [w.go(B, { op: 'tradeConfirm', sid: s, rev: w.s(s).rev, yes: true }), w.go(R, { op: 'removeArtwork', artId: w.a.artId }, true)] }, fair)
  await race('the last yes against the first person changing the table', async w => { const s = await ready(w); return [w.go(B, { op: 'tradeConfirm', sid: s, rev: w.s(s).rev, yes: true }), w.go(A, { op: 'tradeTable', sid: s, rev: w.s(s).rev, cards: [] })] }, fair)
  await race('the last yes against the first person taking theirs back', async w => { const s = await ready(w); return [w.go(B, { op: 'tradeConfirm', sid: s, rev: w.s(s).rev, yes: true }), w.go(A, { op: 'tradeConfirm', sid: s, rev: w.s(s).rev, yes: false })] }, fair)
  await race('both last yeses sent twice each, all four at once', async w => {
    const s = await ready(w); yes(await w.say(A, s, false)); const ra = w.id(), rb = w.id(), rev = w.s(s).rev
    const y = (u, id) => ({ uid: u, req: { requestId: id, op: 'tradeConfirm', sid: s, rev, yes: true } })
    return [y(A, ra), y(B, rb), y(A, ra), y(B, rb)]
  }, (w, out) => { assert.equal(w.store.rows('cwTrades').length, 1); assert(out[0].traded === out[2].traded && out[1].traded === out[3].traded); return fair(w, out) })

  // ── across two tables of one person ──
  const two = async w => {
    const a = yes(await w.ask(A, issue(pics[7]))), b = yes(await w.ask(B, issue(pics[8]))); w.a = a; w.b = b
    w.t1 = await w.sit(A, B); w.t2 = await w.sit(A, C); return w
  }
  await race('one card put on two of one person\'s tables at the same moment', async w => {
    await two(w)
    return [w.go(A, { op: 'tradeTable', sid: w.t1, rev: w.s(w.t1).rev, cards: [w.a.cardId] }), w.go(A, { op: 'tradeTable', sid: w.t2, rev: w.s(w.t2).rev, cards: [w.a.cardId] })]
  }, (w, out) => {
    const on = [w.t1, w.t2].filter(s => w.s(s).sides.host.some(e => e.cardId === w.a.cardId)).length
    assert(on <= 1, 'the card is on ' + on + ' tables'); return codes(out)
  })
  await race('a trade on table 1 against putting the same card on table 2', async w => {
    await two(w); yes(await w.put(A, w.t1, [w.a.cardId])); yes(await w.put(B, w.t1, [w.b.cardId])); yes(await w.say(A, w.t1))
    return [w.go(B, { op: 'tradeConfirm', sid: w.t1, rev: w.s(w.t1).rev, yes: true }), w.go(A, { op: 'tradeTable', sid: w.t2, rev: w.s(w.t2).rev, cards: [w.a.cardId] })]
  }, (w, out) => {
    assert(!(out[0].traded && out[1].ok), 'traded on table 1 AND laid on table 2'); return codes(out)
  })
  await race('both tables confirmed at once after one card reached both (the front door forced, as job 271 did)', async w => {
    await two(w); yes(await w.put(A, w.t1, [w.a.cardId])); const c2 = yes(await w.ask(A, { op: 'addCopy', artId: w.a.artId })); yes(await w.put(A, w.t2, [c2.cardId]))
    w.store.plant('cwSessions/' + w.t2, Object.assign({}, w.s(w.t2), { sides: { host: w.s(w.t1).sides.host, guest: [] } }))
    w.eye.book.tables.set('cwSessions/' + w.t2 + '#' + w.s(w.t2).rev, JSON.stringify([[w.a.cardId], []]))
    yes(await w.say(A, w.t1)); yes(await w.say(A, w.t2))
    return [w.go(B, { op: 'tradeConfirm', sid: w.t1, rev: w.s(w.t1).rev, yes: true }), w.go(C, { op: 'tradeConfirm', sid: w.t2, rev: w.s(w.t2).rev, yes: true })]
  }, (w, out) => {
    assert.equal(out.filter(o => o.traded).length, 1); assert.equal(w.card(w.a.cardId).trades, 1); return codes(out)
  })

  // ── retries ──
  await race('a "take back my yes" with the same request id as the yes is refused, not told "ok" (finding 9)', async w => {
    const a = yes(await w.ask(A, issue(pics[2]))), s = await w.sit(A, B); yes(await w.put(A, s, [a.cardId])); w.a = a; w.sid = s
    const id = rid(w.time, 'same-id-0002'), rev = w.s(s).rev
    w.y = yes(await w.ask(A, { requestId: id, op: 'tradeConfirm', sid: s, rev, yes: true }))
    return [{ uid: A, req: { requestId: id, op: 'tradeConfirm', sid: s, rev, yes: false } },                   // a phone that reused its id
      { uid: A, req: { requestId: id, op: 'tradeConfirm', sid: s, rev, yes: true } }]                           // and the honest retry of the yes
  }, (w, out) => {
    assert.equal(out[0].code, 'bad_request', 'the changed body was answered ' + JSON.stringify(out[0]))
    assert.deepStrictEqual(out[1], w.y, 'the honest retry was not answered from its receipt')
    assert.equal(w.s(w.sid).confirm.host, w.s(w.sid).rev)
    return codes(out)
  })
  await one('the same request id sent for another operation, or with another card', async w => {
    const a = yes(await w.ask(A, issue(pics[3]))), r = { requestId: rid(w.time, 'same-id-0003'), op: 'addCopy', artId: a.artId }
    yes(await w.ask(A, r)); const other = yes(await w.ask(A, issue(pics[4])))
    assert.equal((await w.ask(A, { requestId: rid(w.time, 'same-id-0003'), op: 'addCopy', artId: other.artId })).code, 'bad_request')
    assert.equal((await w.ask(A, { requestId: rid(w.time, 'same-id-0003'), op: 'retire', cardId: a.cardId })).code, 'bad_request')
    assert.deepEqual(await w.ask(A, Object.assign({}, { artId: a.artId, op: 'addCopy', requestId: rid(w.time, 'same-id-0003') })), { ok: true, artId: a.artId, cardId: a.artId + '-2', number: 2, made: 2 })   // fields in another order: the same request
    throw new Error('refused both, and the true repeat (its fields in another order) answered from its receipt')
  })
  await one('a request whose slip has gone (a day and more later) is done a second time', async w => {
    const a = yes(await w.ask(A, issue(pics[4]))), r = { requestId: rid(w.time, 'late-copy-0001'), op: 'addCopy', artId: a.artId }
    yes(await w.ask(A, r)); w.time += 25 * 3600e3
    w.store.rows('cwReceipts').forEach(x => { if (x.data.ttl < w.time) w.store.plant('cwReceipts/' + x.id, null) })   // what time-to-live does
    const again = await w.ask(A, r)
    // (job 309, ruling 4: a request id says when it was made and is good for one day; this one is refused, unread)
    if (again.code === 'request_old' && w.store.read('cwArtworks/' + a.artId).made === 2) throw new Error('refused before anything was read ("' + again.words + '"); still 2 cards')
    assert.equal(again.number, 3)
    return 'the same addCopy made number 2, then number 3'
  })
  await one('a late "leave" closes the NEW account made after it', async w => {
    const r = { requestId: rid(w.time, 'leave-late-0001'), op: 'leave' }
    assert.equal(yes(await w.ask(A, r)).done, true); yes(await w.ask(A, { op: 'join', displayName: 'ann again', ageOk: true }))
    w.time += 49 * 3600e3; w.store.rows('cwReceipts').forEach(x => { if (x.data.ttl < w.time) w.store.plant('cwReceipts/' + x.id, null) })
    const art = yes(await w.ask(A, issue(pics[5])))
    yes(await w.ask(A, r))
    // (job 287, finding 10: the "done" of a leave is kept 30 days, so the late one is answered from it and does nothing)
    if (w.store.read('cwUsers/' + A) && w.store.read('cwUsers/' + A).status === 'active' && w.card(art.cardId).status === 'held') throw new Error('the late leave was answered "done" from its receipt; the new account and its card are untouched')
    return 'the new account, its name and its new card (now "lost") are gone'
  })

  // ── the clock ──
  await one('a table joined in the last millisecond of its code, confirmed in the last millisecond of its idle time', async w => {
    const a = yes(await w.ask(A, issue(pics[6]))), t = yes(await w.ask(A, { op: 'tradeOpen' }))
    w.time = t.joinBy; yes(await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code }))
    yes(await w.put(A, t.sid, [a.cardId])); yes(await w.say(A, t.sid)); w.time = w.s(t.sid).idleBy
    const x = await w.say(B, t.sid); assert.equal(x.traded, true)
    throw new Error('both edges are inside, as written; nothing broke')
  })
  await one('limits: the day turns at midnight UTC, so 1,200 calls fit in two minutes', async w => {
    w.time = Date.UTC(2026, 11, 9, 23, 59); for (let i = 0; i < 599; i++) await w.ask(B, { op: 'retire', cardId: '0'.repeat(32) + '-1' })
    assert.equal((await w.ask(B, { op: 'retire', cardId: '0'.repeat(32) + '-1' })).code, 'cap')
    w.time += 60e3; assert.equal((await w.ask(B, { op: 'retire', cardId: '0'.repeat(32) + '-1' })).code, 'not_yours')
    throw new Error('as the spec asks ("a day"); a daily cap allows twice the amount across midnight, which is fine')
  })

  console.log('second eyes, orders: ' + tally.held + ' held, ' + tally.broke + ' broke')
  process.exit(0)
})().catch(e => { console.error(e); process.exit(2) })
