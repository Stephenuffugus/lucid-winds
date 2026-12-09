/* The attacks by name, one test each, then the things they lean on. node test/attacks.js */
'use strict'
const assert = require('assert')
const { core, dice, blocks, greysFor, b64, world, pictures, rid } = require('./kit.js')
const watch = require('./promise.js')
const memo = new Map(), d = dice(5), bitsOf = () => Array.from({ length: 64 }, () => d.int(2))
const base = bitsOf(), pics = []
const pic = n => { while (pics.length <= n) pics.push(b64(blocks(greysFor(pics.length ? bitsOf() : base)))); return pics[n] }
const flip = list => { const b = base.slice(); list.forEach(i => { b[i] ^= 1 }); return b64(blocks(greysFor(b))) }
const no = (a, code) => assert.deepStrictEqual([a.ok, a.code], [false, code], JSON.stringify(a))
const yes = a => { assert.strictEqual(a.ok, true, JSON.stringify(a)); return a }

// Ann, Bob and Cat have names; Ann has made one card
async function start () {
  const w = world({ memo }); w.eye = watch(w.store, ['UID-ann', 'UID-bob', 'UID-cat', 'UID-dan'])
  for (const n of ['ann', 'bob', 'cat']) yes(await w.ask('UID-' + n, { op: 'join', displayName: n + ' smith', ageOk: true }))
  Object.assign(w, yes(await w.ask('UID-ann', issue(0))))
  w.card = id => w.store.read('cwCards/' + (id || w.cardId)); w.s = sid => w.store.read('cwSessions/' + sid); w.pid = u => w.store.read('cwUsers/' + u).pid
  w.sit = async (host, guest) => { const t = yes(await w.ask(host, { op: 'tradeOpen' })); yes(await w.ask(guest, { op: 'tradeJoin', sid: t.sid, code: t.code })); return t.sid }
  w.put = (uid, sid, cards, rev) => w.ask(uid, { op: 'tradeTable', sid, cards, rev: rev || w.s(sid).rev })
  w.say = (uid, sid, rev, y) => w.ask(uid, { op: 'tradeConfirm', sid, rev: rev || w.s(sid).rev, yes: y !== false })
  return w
}
const issue = n => ({ op: 'issue', title: 'Hamburger Cat', medium: 'ink', kind: 'paper', jpegBase64: typeof n === 'string' ? n : pic(n) })
const A = 'UID-ann', B = 'UID-bob', C = 'UID-cat'

const tests = {
  'another person\'s card on the table': async w => { const s = await w.sit(A, B); no(await w.put(B, s, [w.cardId]), 'not_yours'); no(await w.put(B, s, ['0'.repeat(32) + '-1']), 'not_yours'); assert.equal(w.s(s).rev, 1) },
  'an old rev confirmed': async w => {
    const s = await w.sit(A, B); yes(await w.put(A, s, [w.cardId])); yes(await w.put(A, s, []))
    no(await w.say(B, s, 2), 'table_changed'); assert.deepEqual(w.s(s).confirm, { host: null, guest: null })
  },
  'confirm, change, confirm': async w => {
    const s = await w.sit(A, B), two = yes(await w.ask(A, { op: 'addCopy', artId: w.artId }))
    yes(await w.put(A, s, [w.cardId, two.cardId])); yes(await w.say(B, s)); yes(await w.put(A, s, [two.cardId]))
    assert.equal(yes(await w.say(A, s)).traded, false); assert.equal(w.card().holderUid, A); assert.equal(w.card(two.cardId).holderUid, A)
    assert.equal(yes(await w.say(B, s)).traded, true); assert.equal(w.card(two.cardId).holderUid, B); assert.equal(w.card().holderUid, A)
  },
  'one card on two tables, both confirmed at once': async () => {
    let wins = 0, steps = 0
    const plan = []
    for (let k = 0; k < 40; k++) plan.push(['cut', k, 0], ['cut', k, 1])
    for (let k = 0; k < 200; k++) plan.push(['dice', k])
    for (const p of plan) {
      const w = await start(), s1 = await w.sit(A, B), s2 = await w.sit(A, C)
      yes(await w.put(A, s1, [w.cardId])); no(await w.put(A, s2, [w.cardId]), 'other_table')
      // the front door is shut, so force it open: the trade itself must still hold
      const two = yes(await w.ask(A, { op: 'addCopy', artId: w.artId })); yes(await w.put(A, s2, [two.cardId]))
      w.store.plant('cwSessions/' + s2, Object.assign({}, w.s(s2), { sides: { host: w.s(s1).sides.host, guest: [] } }))
      w.eye.book.tables.set('cwSessions/' + s2 + '#2', JSON.stringify([[w.cardId], []]))
      yes(await w.say(A, s1)); yes(await w.say(A, s2))
      const di = dice(p[1] + 900); let n = 0
      const pick = p[0] === 'dice' ? who => di.pick(who) : who => { const first = n++ < p[1] ? p[2] : 1 - p[2]; return who.includes(first) ? first : who[0] }
      const out = (await w.race([[B, s1], [C, s2]].map(x => ({ uid: x[0], req: { requestId: w.id(), op: 'tradeConfirm', sid: x[1], rev: 2, yes: true } })), x => { steps++; return pick(x) })).map(o => o.value)
      assert.deepEqual(out.map(o => o.traded === true || o.code).sort(), ['cards_left', true], JSON.stringify(out))
      const winner = out[0].ok ? B : C; if (winner === B) wins++
      assert.equal(w.card().holderUid, winner); assert.equal(w.card().trades, 1); assert.equal(w.s(winner === B ? s2 : s1).state, 'joined')
    }
    assert(wins > 0 && wins < plan.length, 'each side must win sometimes: ' + wins)
    return plan.length + ' orders, ' + wins + ' won by one side and ' + (plan.length - wins) + ' by the other'
  },
  'a code used twice': async w => { const t = yes(await w.ask(A, { op: 'tradeOpen' })), j = { op: 'tradeJoin', sid: t.sid, code: t.code }; yes(await w.ask(B, j)); no(await w.ask(C, j), 'code_used'); assert.equal(w.s(t.sid).guestPid, w.pid(B)); assert.equal(w.s(t.sid).codeHash, null) },
  'a code after 60 s': async w => {
    const t = yes(await w.ask(A, { op: 'tradeOpen' })), j = { op: 'tradeJoin', sid: t.sid, code: t.code }
    w.time += 60001; no(await w.ask(B, j), 'code_old'); assert.equal(w.s(t.sid).state, 'expired')
    const u = yes(await w.ask(A, { op: 'tradeOpen' })); w.time += 60000; yes(await w.ask(B, { op: 'tradeJoin', sid: u.sid, code: u.code }))
  },
  'the host joining himself': async w => { const t = yes(await w.ask(A, { op: 'tradeOpen' })); no(await w.ask(A, { op: 'tradeJoin', sid: t.sid, code: t.code }), 'own_code'); assert.equal(w.s(t.sid).state, 'open') },
  'a blocked pair': async w => {
    let s = await w.sit(A, B); yes(await w.put(A, s, [w.cardId])); yes(await w.say(A, s))
    no(await w.ask(C, { op: 'block', otherPid: w.pid(A), on: true }), 'not_met')
    yes(await w.ask(B, { op: 'block', otherPid: w.pid(A), on: true })); assert.equal(w.s(s).state, 'cancelled')
    for (const p of [[A, B], [B, A]]) { const t = yes(await w.ask(p[0], { op: 'tradeOpen' })); no(await w.ask(p[1], { op: 'tradeJoin', sid: t.sid, code: t.code }), 'cannot_trade') }
    yes(await w.ask(B, { op: 'block', otherPid: w.pid(A), on: false })); s = await w.sit(A, B); yes(await w.put(A, s, [w.cardId])); yes(await w.say(A, s))
    w.store.plant('cwUsers/' + A + '/blocks/' + w.pid(B), { name: 'x', at: 1 })   // a block that lands between the two yeses
    no(await w.say(B, s), 'cannot_trade'); assert.equal(w.card().holderUid, A)
  },
  'the 101st copy': async w => { for (let n = 2; n <= 100; n++) assert.equal(yes(await w.ask(A, { op: 'addCopy', artId: w.artId })).number, n); no(await w.ask(A, { op: 'addCopy', artId: w.artId }), 'full'); assert.equal(w.store.rows('cwCards').length, 100) },
  'a copy asked for by a holder who is not the artist': async w => {
    const s = await w.sit(A, B); yes(await w.put(A, s, [w.cardId])); yes(await w.say(A, s)); yes(await w.say(B, s))
    assert.equal(w.card().holderUid, B); no(await w.ask(B, { op: 'addCopy', artId: w.artId }), 'not_artist')
    assert.equal(yes(await w.ask(A, { op: 'addCopy', artId: w.artId })).number, 2)   // the artist still can
  },
  'a retired card traded': async w => {
    const s = await w.sit(A, B); yes(await w.put(A, s, [w.cardId])); yes(await w.say(B, s)); yes(await w.ask(A, { op: 'retire', cardId: w.cardId }))
    const a = await w.say(A, s); no(a, 'cards_left'); assert.deepEqual(a.left, [w.cardId]); assert.deepEqual(w.s(s).sides.host, []); assert.equal(w.s(s).left[0].cardId, w.cardId)
    assert.equal(w.card().status, 'retired'); no(await w.put(A, s, [w.cardId]), 'not_yours')
  },
  'a request sent again after it worked': async w => { const r = { op: 'addCopy', artId: w.artId, requestId: rid(w.time, 'same-request-1') }, a = yes(await w.ask(A, r)); assert.deepEqual(await w.ask(A, r), a); assert.equal(w.store.read('cwArtworks/' + w.artId).made, 2); no(await w.ask(A, { op: 'tradeOpen', requestId: rid(w.time, 'same-request-1') }), 'bad_request') },
  'a request sent again after it failed': async w => {
    const r = { op: 'addCopy', artId: w.artId, requestId: rid(w.time, 'same-request-2') }, art = w.store.read('cwArtworks/' + w.artId)
    w.store.plant('cwArtworks/' + w.artId, Object.assign({}, art, { sealed: true })); no(await w.ask(A, r), 'sealed'); no(await w.ask(A, r), 'sealed'); assert.equal(w.store.rows('cwCards').length, 1)
    w.store.plant('cwArtworks/' + w.artId, art); yes(await w.ask(A, r)); yes(await w.ask(A, r)); assert.equal(w.store.rows('cwCards').length, 2)   // then once, not twice
  },
  'a picture that is not a JPEG': async w => { for (const p of [null, 5, '', 'hello', b64(Buffer.from('%PDF-1.4 '.repeat(40))), b64(Buffer.from([0x89, 0x50, 0x4e, 0x47].concat(Array(200).fill(0)))), b64(Buffer.from(pic(1), 'base64').subarray(0, 9000))]) no(await w.ask(A, Object.assign(issue(1), { jpegBase64: p })), 'picture_bad') },
  'a picture of the wrong size, and one that lies about it': async w => {
    no(await w.ask(A, issue(b64(blocks(greysFor(base), 50, 1050, 750)))), 'picture_size')
    const lie = blocks(greysFor(base), 50, 375, 525), at = Buffer.from(lie).indexOf(Buffer.from([0xff, 0xc0])); lie.set([1050 >> 8, 1050 & 255, 750 >> 8, 750 & 255], at + 5)
    no(await w.ask(A, issue(b64(lie))), 'picture_bad')
  },
  'a picture that is too big': async w => {
    const data = new Uint8ClampedArray(750 * 1050 * 4); for (let i = 0; i < data.length; i++) data[i] = d.int(256)
    const big = pictures.encode({ width: 750, height: 1050, data }, 60); assert(big.length > 300 * 1024); no(await w.ask(A, issue(b64(big))), 'picture_big')
    const noisy = pictures.encode({ width: 750, height: 1050, data }, 8); assert(noisy.length < 300 * 1024, 'noise is ' + noisy.length)   // the hardest thumbnail there is
    const a = yes(await w.ask(A, issue(b64(noisy)))), t = Buffer.from(yes(await w.ask(B, { op: 'picture', artIds: [a.artId] })).small[0].jpeg, 'base64').length; assert(t < 12 * 1024)   // (job 287: the small picture comes through the function now)
    return 'the worst thumbnail is ' + t + ' bytes'
  },
  'the same picture twice': async w => {
    no(await w.ask(B, issue(0)), 'same_picture')
    const b = Buffer.from(pic(0), 'base64'), note = Buffer.from('Exif\0\0 home is at 51.5, -0.1'), seg = Buffer.concat([Buffer.from([0xff, 0xe1, 0, note.length + 2]), note])
    no(await w.ask(B, issue(b64(Buffer.concat([b.subarray(0, 2), seg, b.subarray(2), Buffer.from('more')])))), 'same_picture')   // the same picture with a note tucked in
  },
  'a near copy (3 bits)': async w => { const p = flip([0, 20, 40]); const a = await w.ask(B, issue(p)); no(a, 'near_picture'); assert.equal(core.bitsApart(memo.get(p).fp, memo.get(pic(0)).fp), 3) },
  'a different picture (10 bits)': async w => { const p = flip([0, 7, 13, 20, 27, 33, 40, 47, 53, 60]); yes(await w.ask(B, issue(p))); assert.equal(core.bitsApart(memo.get(p).fp, memo.get(pic(0)).fp), 10) },
  'a name that is an email': async w => { no(await w.ask('UID-dan', { op: 'join', displayName: 'dan@example.com', ageOk: true }), 'words_email'); no(await w.ask('UID-dan', { op: 'join', displayName: 'dan at mail dot com', ageOk: true }), 'words_email'); assert.equal(w.store.read('cwUsers/UID-dan'), null) },
  '21 artworks in a day': async w => {
    for (let n = 1; n < 20; n++) yes(await w.ask(A, issue(n)))
    const before = JSON.stringify(w.store.rows('cwLimits')); no(await w.ask(A, issue(20)), 'cap'); assert.equal(JSON.stringify(w.store.rows('cwLimits')), before); assert.equal(w.store.rows('cwArtworks').length, 20)
    w.time += 864e5; yes(await w.ask(A, issue(20)))
  },
}
const more = {
  'too young: nothing at all is written': async w => { const n = w.store.paths().length; no(await w.ask('UID-dan', { op: 'join', displayName: 'Dan Dan', ageOk: false }), 'not_offered'); assert.equal(w.store.paths().length, n) },
  'the camera\'s notes are not kept': async w => {
    const b = Buffer.from(pic(1), 'base64'), note = Buffer.from('Exif\0\0 home is at 51.5, -0.1')
    const a = yes(await w.ask(A, issue(b64(Buffer.concat([b.subarray(0, 2), Buffer.from([0xff, 0xe1, 0, note.length + 2]), note, b.subarray(2), Buffer.from('tail')])))))
    const kept = Buffer.from(w.store.read('cwArtworks/' + a.artId + '/pic/full').jpeg); assert(!kept.includes('home is') && !kept.includes('tail')); assert.equal(pictures.decode(kept).width, 750)
  },
  'a picture with a thousand passes is refused before it is read': async w => {
    const b = Buffer.from(pic(1), 'base64'), at = b.indexOf(Buffer.from([0xff, 0xda])), scan = b.subarray(at, at + 14)
    no(await w.ask(A, issue(b64(Buffer.concat([b.subarray(0, at)].concat(Array(1000).fill(scan), b.subarray(at)))))), 'picture_bad')
  },
  'five wrong codes shut the table': async w => {
    const t = yes(await w.ask(A, { op: 'tradeOpen' })); for (let i = 0; i < 5; i++) no(await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: 'f'.repeat(32) }), 'code_bad')
    assert.equal(w.s(t.sid).state, 'cancelled'); no(await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code }), 'code_old')
  },
  'the 121st join and the 601st call': async w => {
    for (let i = 0; i < 120; i++) no(await w.ask(B, { op: 'tradeJoin', sid: 'x', code: 'x' }), 'code_bad')
    no(await w.ask(B, { op: 'tradeJoin', sid: 'x', code: 'x' }), 'cap')
    for (let i = 0; i < 479; i++) no(await w.ask(B, { op: 'addCopy', artId: w.artId }), 'not_artist')
    no(await w.ask(B, { op: 'addCopy', artId: w.artId }), 'cap'); yes(await w.ask(B, { op: 'leave' })); no(await w.ask(B, { op: 'join', displayName: 'New Bob', ageOk: true }), 'cap')   // leaving does not reset the day
  },
  'someone who was rude and walked off can still be blocked': async w => { const s = await w.sit(A, B); yes(await w.ask(A, { op: 'tradeLeave', sid: s })); yes(await w.ask(B, { op: 'block', otherPid: w.pid(A), on: true })); const t = yes(await w.ask(A, { op: 'tradeOpen' })); no(await w.ask(B, { op: 'tradeJoin', sid: t.sid, code: t.code }), 'cannot_trade') },
  'a table left alone for ten minutes closes': async w => { const s = await w.sit(A, B); yes(await w.put(A, s, [w.cardId])); w.time += 600001; no(await w.say(B, s), 'table_closed'); assert.equal(w.s(s).state, 'expired') },
  'a near copy sent to the reviewer, let through': async w => {
    const p = issue(flip([0, 20, 40])); assert.equal((await w.ask(B, p)).canAsk, true); no(await w.ask(B, Object.assign({ askReview: true }, p)), 'in_review'); no(await w.ask(B, p), 'in_review')
    const r = w.store.rows('cwReports')[0]; w.store.plant('cwReports/' + r.id, Object.assign({}, r.data, { state: 'kept' })); no(await w.ask(C, p), 'near_picture'); yes(await w.ask(B, p)); no(await w.ask(B, p), 'same_picture')
  },
  'two small drawings on white paper are two pictures; one saved again is not': async w => {
    const small = seed => { const di = dice(seed), data = new Uint8ClampedArray(750 * 1050 * 4).fill(255); for (let k = 0; k < 14; k++) { const X = 260 + di.int(200), Y = 420 + di.int(200); for (let y = Y; y < Y + 30; y++) for (let x = X; x < X + 30; x++) data.fill(40, (y * 750 + x) * 4, (y * 750 + x) * 4 + 3) } return { width: 750, height: 1050, data } }
    const one = b64(pictures.encode(small(1), 80)), two = b64(pictures.encode(small(2), 80)); yes(await w.ask(A, issue(one))); yes(await w.ask(B, issue(two)))
    assert(core.bitsApart(memo.get(one).fp, memo.get(two).fp) <= 3); no(await w.ask(B, issue(b64(pictures.encode(pictures.decode(Buffer.from(one, 'base64')), 45)))), 'near_picture')
    return 'whole pictures ' + core.bitsApart(memo.get(one).fp, memo.get(two).fp) + ' bits apart, drawings ' + core.bitsApart(memo.get(one).fp2, memo.get(two).fp2)
  },
  'taking an artwork down': async w => {
    yes(await w.ask(A, { op: 'addCopy', artId: w.artId })); yes(await w.ask(A, { op: 'retire', cardId: w.artId + '-2' })); no(await w.ask(A, { op: 'removeArtwork', artId: w.artId }), 'not_reviewer')
    yes(await w.ask('UID-rev', { op: 'removeArtwork', artId: w.artId }, { reviewer: true })); const a = w.store.read('cwArtworks/' + w.artId); assert.deepEqual([a.made, a.retired, a.removed, a.status, a.thumb], [2, 1, 1, 'removed', null])
    assert.deepEqual([w.card().status, w.card().holderUid, w.card().thumb], ['removed', A, null]); no(await w.ask(A, { op: 'addCopy', artId: w.artId }), 'art_removed')
    assert.equal(require('../may-read.js')(w.store.read, A, 'cwArtworks/' + w.artId + '/pic/full'), false); no(await w.ask(B, issue(0)), 'same_picture')
  },
  'leaving: cards lost, name gone, art stays': async w => {
    const s = await w.sit(A, B); yes(await w.put(A, s, [w.cardId])); yes(await w.say(A, s)); yes(await w.say(B, s)); yes(await w.ask(A, { op: 'addCopy', artId: w.artId })); const pid = w.pid(A)
    const r = { op: 'leave', requestId: rid(w.time, 'leaving-now-1') }; assert.equal(yes(await w.ask(A, r)).done, true); const a = w.store.read('cwArtworks/' + w.artId)
    assert.deepEqual([a.made, a.lost, a.artistName, a.artistPid], [2, 1, 'an artist who left', null]); assert.deepEqual([w.card().holderUid, w.card().artistName], [B, 'an artist who left'])
    assert.equal(w.store.read('cwUsers/' + B + '/met/' + pid).name, 'someone who left')
    const left = w.store.paths().filter(p => p.includes(A) && !/^cw(Receipts|Limits)/.test(p)); assert.deepEqual(left, [])
    assert(!JSON.stringify(w.store.rows('cwReceipts')).includes('ann smith')); yes(await w.ask(A, { op: 'join', displayName: 'ann smith', ageOk: true })); yes(await w.ask(A, r)); assert.equal(w.store.read('cwUsers/' + A).status, 'active')   // the old "leave" again does nothing
  },
  'leaving does not wash a pause away': async w => { w.store.plant('cwUsers/' + B, Object.assign({}, w.store.read('cwUsers/' + B), { status: 'suspended' })); no(await w.ask(B, { op: 'tradeOpen' }), 'paused'); yes(await w.ask(B, { op: 'leave' })); no(await w.ask(B, { op: 'join', displayName: 'Bob Two', ageOk: true }), 'paused'); assert.deepEqual(w.store.read('cwUsers/' + B), { status: 'suspended' }) },
  'names: one each, whatever the letters look like': async w => { for (const n of ['ANN SMITH', 'Ánn_Smith', 'ann-smith', ' ann  smith ']) no(await w.ask('UID-dan', { op: 'join', displayName: n, ageOk: true }), 'name_taken') },
  'the fullest table and the biggest trade': async w => {
    const ids = { [A]: [], [B]: [] }, thumb = 'x'.repeat(16384); let n = 30
    for (const u of [A, B]) { ids[u].push(yes(await w.ask(u, issue(n++))).artId); while (ids[u].length < 9) { const c = yes(await w.ask(u, { op: 'addCopy', artId: ids[u][0] })); ids[u].push(c.cardId) } ids[u][0] += '-1' }
    w.store.rows('cwCards').forEach(r => w.store.plant('cwCards/' + r.id, Object.assign({}, r.data, { thumb })))
    for (const u of [A, B]) yes(await w.ask(u, { op: 'showcase', cards: ids[u] }))
    const s = await w.sit(A, B); yes(await w.put(A, s, ids[A])); yes(await w.put(B, s, ids[B])); yes(await w.say(A, s)); const t = Object.assign({}, w.store.tally); assert.equal(yes(await w.say(B, s)).traded, true)
    assert.deepEqual(w.store.read('cwUsers/' + A).showcase, []); assert(w.store.tally.biggest < 1048576)
    return 'the table record is ' + w.store.tally.biggest + ' bytes of 1048576; the trade read ' + (w.store.tally.reads - t.reads) + ' and wrote ' + (w.store.tally.writes - t.writes) + ' records'
  },
  'the core and the store load in a page, with no require': async () => {
    const page = {}; page.self = page
    for (const f of ['core.js', 'memstore.js']) require('vm').runInNewContext(require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8'), page)
    const store = page.CWMemStore(), env = { run: f => store.run(f), now: () => 1e12, random: n => new Uint8Array(n).fill(7) }
    yes(Object.assign({}, await page.CWCore.handle(env, { uid: 'u' }, { op: 'join', requestId: rid(1e12, 'in-a-page'), displayName: 'Page', ageOk: true }))); assert.equal(store.read('cwUsers/u').displayName, 'Page')
  },
  'every answer has words, and plain ones': async () => { Object.keys(core.SAY).forEach(k => { assert(core.SAY[k].length < 110 && !/[—<>]/.test(core.SAY[k]), k) }) },
}
;(async function () {
  const score = {}
  for (const part of [['named attacks', tests], ['and', more]]) {
    score[part[0]] = [0, 0]
    for (const name of Object.keys(part[1])) {
      score[part[0]][1]++
      try { const w = await start(), said = await part[1][name](w); w.eye.whole(); score[part[0]][0]++; console.log('ok    ' + name + (said ? ' (' + said + ')' : '')) } catch (e) { console.log('FAIL  ' + name + '\n' + e.stack.split('\n').slice(0, 7).join('\n')) }
    }
  }
  console.log(Object.keys(score).map(k => k + ': ' + score[k].join(' of ')).join(', '))
  process.exit(Object.values(score).every(s => s[0] === s[1]) ? 0 : 1)
})()
