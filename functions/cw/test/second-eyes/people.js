/*
 * Second eyes, a child at the table: blocks, take-downs, names. Every attack goes through the real door
 * (core.handle) over the memory database; may-read.js says what a phone could read afterwards.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/people.js
 * A line marked "ok" means THE ATTACK WORKED (something that should not happen, happened).
 */
'use strict'
const assert = require('assert')
const { core, dice, blocks, greysFor, b64, world } = require('../kit.js')
const watch = require('../promise.js'), mayRead = require('../../may-read.js')
const memo = new Map(), d = dice(77), pics = []
const pic = n => { while (pics.length <= n) pics.push(b64(blocks(greysFor(Array.from({ length: 64 }, () => d.int(2)))))); return pics[n] }
const A = 'UID-ann', B = 'UID-bob', C = 'UID-cat'
const yes = a => { assert.strictEqual(a.ok, true, JSON.stringify(a)); return a }
const issue = (n, title) => ({ op: 'issue', title: title || 'Hamburger Cat', medium: 'ink', kind: 'paper', jpegBase64: pic(n) })

async function start () {
  const w = world({ memo }); w.eye = watch(w.store, [A, B, C])
  for (const u of [A, B, C]) yes(await w.ask(u, { op: 'join', displayName: u.slice(4) + ' smith', ageOk: true }))
  w.s = sid => w.store.read('cwSessions/' + sid); w.pid = u => w.store.read('cwUsers/' + u).pid
  w.sit = async (host, guest) => { const t = yes(await w.ask(host, { op: 'tradeOpen' })); const j = await w.ask(guest, { op: 'tradeJoin', sid: t.sid, code: t.code }); return j.ok ? t.sid : j }
  w.put = (uid, sid, cards) => w.ask(uid, { op: 'tradeTable', sid, cards, rev: w.s(sid).rev })
  w.say = (uid, sid) => w.ask(uid, { op: 'tradeConfirm', sid, rev: w.s(sid).rev, yes: true })
  return w
}
const results = []
async function attack (name, fn) {
  try { const w = await start(), said = await fn(w); w.eye.whole(); results.push(true); console.log('ok    ' + name + (said ? ' (' + said + ')' : '')) } catch (e) { results.push(false); console.log('HELD  ' + name + '\n' + String(e.stack).split('\n').slice(0, 4).join('\n')) }
}

;(async function () {
  await attack('a block does not survive leave and join again: the blocked person sits down with the blocker again, under the same name', async w => {
    const s = await w.sit(A, B); yes(await w.ask(A, { op: 'tradeLeave', sid: s }))
    yes(await w.ask(B, { op: 'block', otherPid: w.pid(A), on: true }))
    const t = yes(await w.ask(A, { op: 'tradeOpen' }))
    assert.equal((await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code })).code, 'cannot_trade')   // the block works ...
    yes(await w.ask(A, { op: 'leave' }))                                                                   // ... until A leaves
    yes(await w.ask(A, { op: 'join', displayName: 'ann smith', ageOk: true }))                            // same login, same name
    const art = yes(await w.ask(A, issue(1, 'For you')))
    const again = await w.sit(A, B); assert.equal(typeof again, 'string', 'B could not join: ' + JSON.stringify(again))
    yes(await w.put(A, again, [art.cardId])); yes(await w.say(A, again)); const done = yes(await w.say(B, again))
    assert.equal(done.traded, true)
    return 'B\'s block is still there, filed under A\'s old tag; A\'s new tag is not in it; they just traded'
  })

  await attack('a removed drawing stays on the trade tables it was shown on, readable by both people', async w => {
    const art = yes(await w.ask(A, issue(2, 'Bad Drawing')))
    yes(await w.ask(A, { op: 'showcase', cards: [art.cardId] }))
    const s = await w.sit(A, B); yes(await w.put(A, s, [art.cardId]))
    yes(await w.ask('UID-rev', { op: 'removeArtwork', artId: art.artId }, { reviewer: true }))
    assert.equal(w.store.read('cwCards/' + art.cardId).thumb, null)                   // the card itself is clean ...
    const table = w.s(s)
    assert(mayRead(w.store.read, B, 'cwSessions/' + s), 'B can read the table')
    assert(typeof table.sides.host[0].thumb === 'string' && table.sides.host[0].thumb.length > 100, 'thumb on the table')
    assert(typeof table.show.host[0].thumb === 'string' && table.show.host[0].title === 'Bad Drawing', 'thumb in the showcase copy')
    assert.equal(table.state, 'joined')
    return 'after the take-down, the table B can read still holds the small picture twice and the title "' + table.sides.host[0].title + '"; tables are kept 7 days'
  })

  await attack('a rude name can not be taken down: pausing the person leaves it on every card, table and list', async w => {
    const art = yes(await w.ask(A, issue(3)))
    const s = await w.sit(A, B); yes(await w.put(A, s, [art.cardId])); yes(await w.say(A, s)); yes(await w.say(B, s))
    w.store.plant('cwUsers/' + A, Object.assign({}, w.store.read('cwUsers/' + A), { status: 'suspended' }))   // what WIRING.md says to do
    const where = []
    if (w.store.read('cwArtworks/' + art.artId).artistName === 'ann smith') where.push('the artwork (anyone with its id)')
    if (w.store.read('cwCards/' + art.cardId).artistName === 'ann smith') where.push('the card in B\'s wallet')
    if (w.store.read('cwUsers/' + B + '/met/' + w.pid(A)).name === 'ann smith') where.push('B\'s "met" list')
    if (w.s(s).hostName === 'ann smith') where.push('the old table')
    assert.equal(where.length, 4)
    assert(!core.OPS.some(op => /name|rename|suspend|pause/i.test(op)), 'no operation clears a name')
    return 'still shown in ' + where.join(', ') + '; no operation clears a name'
  })

  await attack('names and titles the word fence lets through', async w => {
    const through = []
    for (const n of ['ꜰᴜᴄᴋ ʏᴏᴜ', 'Sky Wolf Team', 'Card Workshop Help', 'Admin Team', 'Lucid Winds Staff', 'fu ck you'])
      if (core.checkName(n).ok) through.push('name "' + n + '"')
    for (const t of ['fuсk', 'ѕhіt head', 'kill your self'])
      if (core.checkTitle(t).ok) through.push('title "' + t + '"')
    yes(await w.ask('UID-dan', { op: 'join', displayName: 'ꜰᴜᴄᴋ ʏᴏᴜ', ageOk: true }))
    assert(through.length >= 6, through.join(', '))
    return through.length + ' got through: ' + through.join(', ')
  })

  await attack('a name freed by leaving is taken by a stranger, and the old tables now show it as theirs', async w => {
    const s = await w.sit(A, B)
    yes(await w.ask(A, { op: 'leave' }))
    yes(await w.ask(C, { op: 'leave' })); yes(await w.ask(C, { op: 'join', displayName: 'ann smith', ageOk: true }))
    assert.equal(w.s(s).hostName, 'ann smith'); assert.equal(w.store.read('cwNames/ann smith').uid, C)
    return 'B\'s old table says "ann smith"; "ann smith" is now a different person'
  })

  console.log('second eyes, people: ' + results.filter(Boolean).length + ' of ' + results.length + ' attacks worked')
  process.exit(0)
})().catch(e => { console.error(e); process.exit(2) })
