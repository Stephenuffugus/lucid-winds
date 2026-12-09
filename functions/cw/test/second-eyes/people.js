/*
 * Second eyes, a child at the table: blocks, take-downs, names. Every attack goes through the real door
 * (core.handle) over the memory database; may-read.js says what a phone could read afterwards.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/people.js
 * A line marked "ok" means THE ATTACK WORKED (something that should not happen, happened).
 * TURNED ROUND by job 287 (9 Dec): the same attacks, and now "HELD" means the mend holds, "BROKE" means the
 * attack still works. Exit 1 if any broke.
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
  try { const w = await start(), said = await fn(w); w.eye.whole(); results.push(true); console.log('HELD  ' + name + (said ? ' (' + said + ')' : '')) } catch (e) { results.push(false); console.log('BROKE ' + name + '\n' + String(e.stack).split('\n').slice(0, 4).join('\n')) }
}
const holdsPicture = v => v instanceof Uint8Array || (typeof v === 'string' && /[A-Za-z0-9+/]{200,}/.test(v)) || (v && typeof v === 'object' && Object.keys(v).some(k => holdsPicture(v[k])))

;(async function () {
  await attack('a block survives leave and join again with the same account (finding 11)', async w => {
    const s = await w.sit(A, B); yes(await w.ask(A, { op: 'tradeLeave', sid: s }))
    yes(await w.ask(B, { op: 'block', otherPid: w.pid(A), on: true }))
    const t = yes(await w.ask(A, { op: 'tradeOpen' }))
    assert.equal((await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code })).code, 'cannot_trade')   // the block works ...
    yes(await w.ask(A, { op: 'leave' }))                                                                   // ... until A leaves
    yes(await w.ask(A, { op: 'join', displayName: 'ann smith', ageOk: true }))                            // same login, same name
    yes(await w.ask(A, issue(1, 'For you')))
    const again = await w.sit(A, B); assert.equal(again.code, 'cannot_trade', 'B sat down with A again: ' + JSON.stringify(again))
    const back = await w.sit(B, A); assert.equal(back.code, 'cannot_trade', 'A sat down at B\'s table: ' + JSON.stringify(back))
    assert(!w.store.paths().some(p => /^cwBlocks\//.test(p) && [A, B, C].some(u => mayRead(w.store.read, u, p))), 'a phone can read the block kept against the account')
    yes(await w.ask('UID-new', { op: 'join', displayName: 'new ann', ageOk: true }))                         // a NEW account sheds it (as written)
    assert.equal(typeof await w.sit('UID-new', B), 'string', 'a new account is blocked too')
    // B can still take the block back from the list B sees (A's old tag, now "someone who left"), and then they can trade
    assert.equal(w.store.read('cwUsers/' + B + '/blocks/' + w.store.rows('cwUsers/' + B + '/blocks')[0].id).name, 'someone who left')
    yes(await w.ask(B, { op: 'block', otherPid: w.store.rows('cwUsers/' + B + '/blocks')[0].id, on: false }))
    assert.equal(typeof await w.sit(A, B), 'string', 'the block taken back still holds')
    return 'both ways "' + again.words + '"; the block is kept against the account, readable by nobody; taken back from B\'s list, it is gone'
  })

  await attack('a removed drawing leaves nothing on the trade tables it was shown on (finding 5)', async w => {
    const art = yes(await w.ask(A, issue(2, 'Bad Drawing')))
    yes(await w.ask(A, { op: 'showcase', cards: [art.cardId] }))
    const s = await w.sit(A, B); yes(await w.put(A, s, [art.cardId]))
    yes(await w.ask('UID-rev', { op: 'removeArtwork', artId: art.artId }, { reviewer: true }))
    assert.equal(w.store.read('cwCards/' + art.cardId).thumb, undefined)              // the card itself is clean ...
    const table = w.s(s)
    assert(mayRead.throughDoor(w.store.read, B, 'cwSessions/' + s), 'B can read the table')
    assert(!JSON.stringify(table).includes('Bad Drawing'), 'the title is on the table')
    assert(!holdsPicture(table), 'a picture is on the table')
    assert.deepEqual(table.sides.host[0], { cardId: art.cardId, artId: art.artId, number: 1 }); assert.deepEqual(table.show.host[0], table.sides.host[0])
    // what a phone at that table reads for the artwork: the record says "Removed card", the picture is refused
    assert(mayRead.throughDoor(w.store.read, B, 'cwArtworks/' + art.artId)); assert.equal(w.store.read('cwArtworks/' + art.artId).title, 'Removed card')
    assert.equal((await w.ask(B, { op: 'picture', artId: art.artId })).code, 'art_removed')
    assert.deepEqual(yes(await w.ask(B, { op: 'picture', artIds: [art.artId] })).small, [{ artId: art.artId, gone: true }])
    assert.equal(w.store.read('cwUsers/' + A + '/made/' + art.artId).title, 'Removed card')     // the artist's own list too
    const all = w.store.paths().filter(p => !/^cw(Reports|Receipts)\//.test(p) && !/\/pic\//.test(p)).filter(p => JSON.stringify(w.store.read(p)).includes('Bad Drawing'))
    assert.deepEqual(all, [], 'the title is still in ' + all)
    assert.equal(table.state, 'joined')
    return 'the table holds only card, artwork and number; the artwork says "Removed card", its pictures are refused; the title is left only in the reviewer\'s own records'
  })

  await attack('a rude name can be taken down: the reviewer clears it from every card, table and list (finding 6)', async w => {
    const art = yes(await w.ask(A, issue(3)))
    const s = await w.sit(A, B); yes(await w.put(A, s, [art.cardId])); yes(await w.say(A, s)); yes(await w.say(B, s))
    yes(await w.ask(B, { op: 'block', otherPid: w.pid(A), on: true }))
    const t = await w.sit(A, C)                                                         // a table still open, too
    assert(core.OPS.some(op => /name|rename|suspend|pause/i.test(op)), 'no operation clears a name')
    assert.equal((await w.ask(B, { op: 'clearName', pid: w.pid(A) })).code, 'not_reviewer')
    const done = yes(await w.ask('UID-rev', { op: 'clearName', pid: w.pid(A) }, { reviewer: true }))
    assert.equal(done.done, true)
    const where = []
    if (w.store.read('cwArtworks/' + art.artId).artistName === 'ann smith') where.push('the artwork (anyone with its id)')
    if (w.store.read('cwCards/' + art.cardId).artistName === 'ann smith') where.push('the card in B\'s wallet')
    if (w.store.read('cwUsers/' + B + '/met/' + w.pid(A)).name === 'ann smith') where.push('B\'s "met" list')
    if (w.store.read('cwUsers/' + B + '/blocks/' + w.pid(A)).name === 'ann smith') where.push('B\'s "blocks" list')
    if (w.s(s).hostName === 'ann smith' || w.s(t).hostName === 'ann smith') where.push('the old tables')
    if (w.store.read('cwUsers/' + A).displayName === 'ann smith') where.push('the profile')
    const anywhere = w.store.paths().filter(p => !/^cw(Reports|Receipts|Names)\//.test(p) && JSON.stringify(w.store.read(p)).includes('ann smith'))
    assert.deepEqual(where.concat(anywhere), [])
    assert.equal(w.store.read('cwUsers/' + A).status, 'suspended')
    assert.equal((await w.ask('UID-dan', { op: 'join', displayName: 'Ann Smith', ageOk: true })).code, 'name_taken')   // the rude name stays taken
    assert.equal(yes(await w.ask('UID-rev', { op: 'clearName', pid: w.pid(A) }, { reviewer: true })).done, true)    // asked again: done, nothing twice
    return '"' + done.words + '" The card\'s back, the artwork, B\'s two lists, both tables and the profile now say "' + w.store.read('cwCards/' + art.cardId).artistName + '"; the person is paused; the name stays taken'
  })

  await attack('names and titles the word fence used to let through are stopped (finding 7)', async w => {
    const through = []
    for (const n of ['ꜰᴜᴄᴋ ʏᴏᴜ', 'Sky Wolf Team', 'Card Workshop Help', 'Admin Team', 'Lucid Winds Staff', 'fu ck you'])
      if (core.checkName(n).ok) through.push('name "' + n + '"')
    for (const t of ['fuсk', 'ѕhіt head', 'kill your self'])
      if (core.checkTitle(t).ok) through.push('title "' + t + '"')
    assert.notEqual((await w.ask('UID-dan', { op: 'join', displayName: 'ꜰᴜᴄᴋ ʏᴏᴜ', ageOk: true })).ok, true)
    assert.deepEqual(through, [], through.length + ' got through')
    const honest = ['Ann Smith', 'José Núñez', 'Zoë 2', 'Mo_Ali', 'Tea Master', 'Steamboat'].filter(n => !core.checkName(n).ok)
      .concat(['Сад', 'Πουλί', 'Hamburger Cat', 'Kill Devil Hills'].filter(t => !core.checkTitle(t).ok))
    assert.deepEqual(honest, [], 'honest words refused')
    return 'all 9 stopped; honest names (accents too) and titles in other alphabets still go through'
  })

  await attack('a name freed by leaving and taken by a stranger: the old tables no longer show it (finding 13)', async w => {
    const s = await w.sit(A, B)
    yes(await w.ask(A, { op: 'leave' }))
    yes(await w.ask(C, { op: 'leave' })); yes(await w.ask(C, { op: 'join', displayName: 'ann smith', ageOk: true }))
    assert.equal(w.store.read('cwNames/ann smith').uid, C)
    assert.equal(w.s(s).hostName, 'someone who left', 'B\'s old table says "' + w.s(s).hostName + '"')
    return 'B\'s old table says "' + w.s(s).hostName + '"; "ann smith" is now a different person'
  })

  console.log('second eyes, people: ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
