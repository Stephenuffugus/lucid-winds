/*
 * What the app's builder needed (job 279's report), built by job 287 and proved here:
 *   (a) a short table code: 6 signs without look-alikes, good for 60 seconds and one joining; ten wrong a day
 *       for one person and typing is closed for them until tomorrow (scanning still works);
 *   (b) following a table costs nothing when nothing changed: tradeLook {sid, ver} answers "unchanged";
 *       on the test server too (job 309: no GET reads any more, everything through POST /op/...);
 *   (c) leave answers with words, like every other operation.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/app-needs.js
 * (part b2 starts the test server on port 8984 for a few seconds and stops it by its own pid)
 */
'use strict'
const assert = require('assert'), path = require('path'), http = require('http'), { spawn } = require('child_process')
const { core, dice, blocks, greysFor, b64, world, rid } = require('../kit.js')
const watch = require('../promise.js')
const memo = new Map(), d = dice(2791), pics = []
const pic = n => { while (pics.length <= n) pics.push(b64(blocks(greysFor(Array.from({ length: 64 }, () => d.int(2)))))); return pics[n] }
const A = 'UID-ann', B = 'UID-bob', C = 'UID-cat'
const yes = a => { assert.strictEqual(a.ok, true, JSON.stringify(a)); return a }
const results = []
async function check (name, fn) {
  try {
    const w = world({ memo }); w.eye = watch(w.store, [A, B, C])
    for (const u of [A, B, C]) yes(await w.ask(u, { op: 'join', displayName: u.slice(4) + ' smith', ageOk: true }))
    w.s = sid => w.store.read('cwSessions/' + sid)
    const said = await fn(w); w.eye.whole(); w.eye.tables(core.isLive, w.time); results.push(true); console.log('HELD  ' + name + (said ? ' (' + said + ')' : ''))
  } catch (e) { results.push(false); console.log('BROKE ' + name + '\n' + String(e.stack).split('\n').slice(0, 4).join('\n')) }
}

;(async function () {
  await check('(a) the short code: 6 signs, one joining, then it is spent', async w => {
    const t = yes(await w.ask(A, { op: 'tradeOpen' }))
    assert.match(t.short, /^[CDFHJKMNPRTVWXY3479]{6}$/)
    const typed = t.short.slice(0, 3).toLowerCase() + '-' + t.short.slice(3)            // small letters and a dash are fine
    const j = yes(await w.ask(B, { op: 'tradeJoin', short: typed }))
    assert.equal(j.sid, t.sid); assert.equal(w.s(t.sid).state, 'joined')
    const again = await w.ask(C, { op: 'tradeJoin', short: t.short })
    assert.equal(again.code, 'code_bad'); assert.equal(w.store.read('cwShort/' + t.short), null)
    assert.equal((await w.ask(A, { op: 'tradeOpen' })).ok, true)
    const own = yes(await w.ask(A, { op: 'tradeOpen' }))
    assert.equal((await w.ask(A, { op: 'tradeJoin', short: own.short })).code, 'own_code')
    return 'typed "' + typed + '" joined; the same code again: "' + again.words + '"'
  })
  await check('(a) good for 60 seconds', async w => {
    const t = yes(await w.ask(A, { op: 'tradeOpen' }))
    w.time += 60001
    const late = await w.ask(B, { op: 'tradeJoin', short: t.short })
    assert.equal(late.ok, false); assert.equal(w.s(t.sid).state, 'open')
    return '61 s later: ' + late.code
  })
  await check('(a) ten wrong guesses a day for one person, then typing is closed for them until tomorrow; scanning still works; others can still type', async w => {
    const t = yes(await w.ask(A, { op: 'tradeOpen' }))
    const guesses = ['CCCCCC', 'DDDDDD', 'hello!', 'FFFFFF', 'HHHHHH', 'JJJJJJ', '', 'KKKKKK', 'MMMMMM', 'NNNNNN'].filter(g => g !== t.short)
    while (guesses.length < 10) guesses.push('PPPPPP')
    for (const g of guesses) assert.equal((await w.ask(C, { op: 'tradeJoin', short: g })).code, 'code_bad')
    const closed = await w.ask(C, { op: 'tradeJoin', short: t.short })
    assert.equal(closed.code, 'typing_closed'); assert.equal(w.s(t.sid).state, 'open')
    const u = yes(await w.ask(A, { op: 'tradeOpen' }))
    yes(await w.ask(C, { op: 'tradeJoin', sid: u.sid, code: u.code }))                 // the code picture still works
    const v = yes(await w.ask(B, { op: 'tradeOpen' }))
    yes(await w.ask(A, { op: 'tradeJoin', short: v.short }))                            // another person still types
    w.time += 864e5
    const x = yes(await w.ask(B, { op: 'tradeOpen' })); yes(await w.ask(C, { op: 'tradeJoin', short: x.short }))
    return 'the 11th: "' + closed.words + '"; the next day typing works again'
  })
  await check('(a) the short code and the code picture: whichever is used first, the other is spent', async w => {
    const t = yes(await w.ask(A, { op: 'tradeOpen' }))
    yes(await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code }))
    assert.equal((await w.ask(C, { op: 'tradeJoin', short: t.short })).code, 'code_used')
    const u = yes(await w.ask(A, { op: 'tradeOpen' }))
    yes(await w.ask(C, { op: 'tradeJoin', short: u.short }))
    assert.equal((await w.ask(B, { op: 'tradeJoin', sid: u.sid, code: u.code })).code, 'code_used')
  })
  await check('(b) tradeLook: "unchanged" while nothing changed; a yes, a card, the end all change it', async w => {
    const a = yes(await w.ask(A, { op: 'issue', title: 'Cat', medium: '', kind: 'paper', jpegBase64: pic(0) }))
    const t = yes(await w.ask(A, { op: 'tradeOpen' })); yes(await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code }))
    const first = yes(await w.ask(B, { op: 'tradeLook', sid: t.sid }))
    assert(first.table && first.ver > 0 && !('codeHash' in first.table))
    const same = yes(await w.ask(B, { op: 'tradeLook', sid: t.sid, ver: first.ver }))
    assert.deepEqual(same, { ok: true, unchanged: true, ver: first.ver })
    const sizes = [JSON.stringify(first).length, JSON.stringify(same).length]
    yes(await w.ask(A, { op: 'tradeTable', sid: t.sid, cards: [a.cardId], rev: w.s(t.sid).rev }))
    const laid = yes(await w.ask(B, { op: 'tradeLook', sid: t.sid, ver: first.ver })); assert(laid.ver > first.ver && laid.table.sides.host.length === 1)
    yes(await w.ask(A, { op: 'tradeConfirm', sid: t.sid, rev: w.s(t.sid).rev, yes: true }))   // a yes: rev does not move, ver does
    const said = yes(await w.ask(B, { op: 'tradeLook', sid: t.sid, ver: laid.ver })); assert(said.ver > laid.ver && said.table.rev === laid.table.rev && said.table.confirm.host === said.table.rev)
    yes(await w.ask(B, { op: 'tradeConfirm', sid: t.sid, rev: w.s(t.sid).rev, yes: true }))
    const end = yes(await w.ask(A, { op: 'tradeLook', sid: t.sid, ver: said.ver })); assert.equal(end.table.state, 'done')
    assert.equal((await w.ask(C, { op: 'tradeLook', sid: t.sid })).code, 'table_closed')     // not your table: nothing
    assert.equal(w.store.rows('cwReceipts').filter(r => r.data.op === 'tradeLook').length, 0)
    return 'a whole table ' + sizes[0] + ' bytes, "unchanged" ' + sizes[1] + ' bytes; nothing written for a look'
  })
  await check('(b) the fullest table is small now: no pictures, no titles', async w => {
    const ids = { [A]: [], [B]: [] }
    let n = 1
    for (const u of [A, B]) { const i = yes(await w.ask(u, { op: 'issue', title: 'Cat', medium: '', kind: 'paper', jpegBase64: pic(n++) })); ids[u].push(i.cardId); while (ids[u].length < 9) ids[u].push(yes(await w.ask(u, { op: 'addCopy', artId: i.artId })).cardId) }
    for (const u of [A, B]) yes(await w.ask(u, { op: 'showcase', cards: ids[u] }))
    const t = yes(await w.ask(A, { op: 'tradeOpen' })); yes(await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code }))
    yes(await w.ask(A, { op: 'tradeTable', sid: t.sid, cards: ids[A], rev: w.s(t.sid).rev })); yes(await w.ask(B, { op: 'tradeTable', sid: t.sid, cards: ids[B], rev: w.s(t.sid).rev }))
    const size = JSON.stringify(yes(await w.ask(A, { op: 'tradeLook', sid: t.sid }))).length
    assert(size < 8000, size)
    return 'two full sides and two full showcases: ' + size + ' bytes (job 279 measured up to about 430 KB)'
  })
  await check('(c) leave answers with words', async w => {
    const r = yes(await w.ask(A, { op: 'leave', requestId: rid(w.time, 'leave-words-1') }))
    assert.equal(r.done, true); assert.equal(typeof r.words, 'string')
    assert.deepEqual(await w.ask(A, { op: 'leave', requestId: rid(w.time, 'leave-words-1') }), r)
    const none = yes(await w.ask('UID-nobody', { op: 'leave' })); assert.equal(typeof none.words, 'string')
    return '"' + r.words + '"'
  })

  // (b2) the test server: POST /op/tradeLook {sid, ver}
  try {
    const port = 8984, env = Object.assign({}, process.env), server = spawn(process.execPath, [path.join(__dirname, '../../dev-server.js'), String(port), '--test'], { env, stdio: ['ignore', 'pipe', 'pipe'] })
    await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', c => no(new Error('the test server stopped: ' + c))); setTimeout(() => no(new Error('the test server did not start')), 8000) })
    const go = (method, p, uid, body) => new Promise((ok, no) => {
      const q = http.request({ host: '127.0.0.1', port, method, path: p, headers: { 'x-cw-uid': uid, 'content-type': 'application/json' } }, a => { let t = ''; a.on('data', x => { t += x }); a.on('end', () => ok({ status: a.statusCode, body: JSON.parse(t), bytes: t.length })) })
      q.on('error', no); if (body) q.write(JSON.stringify(body)); q.end()
    })
    let n = 0
    const op = (uid, name, body) => go('POST', '/op/' + name, uid, Object.assign({ requestId: rid(Date.now(), 'b2-' + String(++n).padStart(6, '0')) }, body))
    try {
      for (const u of ['ann', 'bob']) assert.equal((await op(u, 'join', { displayName: u + ' smith', ageOk: true })).body.ok, true)
      const t = (await op('ann', 'tradeOpen', {})).body; assert.equal((await op('bob', 'tradeJoin', { short: t.short })).body.ok, true)
      // (job 309) nothing is read with GET any more: a table is followed with tradeLook, through the door
      const full = await op('bob', 'tradeLook', { sid: t.sid }), ver = full.body.ver
      const same = await op('bob', 'tradeLook', { sid: t.sid, ver })
      assert.deepEqual(same.body, { ok: true, unchanged: true, ver })
      assert.equal((await op('ann', 'tradeConfirm', { sid: t.sid, rev: full.body.table.rev, yes: false })).body.ok, true)
      const moved = await op('bob', 'tradeLook', { sid: t.sid, ver }); assert.equal(moved.body.ver, ver + 1)
      assert.equal((await op('cat', 'tradeLook', { sid: t.sid, ver })).body.code, 'table_closed')
      for (const p of ['/read/cwSessions/' + t.sid, '/read/cwUsers/bob', '/read/cwArtworks/' + 'f'.repeat(32) + '/pic/full', '/list/cwCards']) assert.equal((await go('GET', p, 'bob')).status, 403)
      assert.equal((await op('bob', 'me', {})).body.me.displayName, 'bob smith')
      results.push(true); console.log('HELD  (b) the test server: tradeLook answers "unchanged" (' + same.bytes + ' bytes against ' + full.bytes + '), and the table again once it changed; every GET read is refused')
    } finally { server.kill() }
  } catch (e) { results.push(false); console.log('BROKE (b) the test server\n' + String(e.stack).split('\n').slice(0, 4).join('\n')) }

  console.log('what the app needs (job 279): ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
