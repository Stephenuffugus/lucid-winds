/*
 * The promise under thousands of random runs: 6 to 12 people, 200 to 600 steps, honest people and cheats,
 * one request at a time or several at once, and every line of the promise checked after every save.
 *   node test/random.js --runs 2000 [--from 1]      node test/random.js --only <seed> --show
 * CW_CORE=/path/core.js runs another copy of the core (to see a broken one caught).
 */
'use strict'
const { core, dice, blocks, greysFor, b64, world } = require('./kit.js')
const watch = require('./promise.js')
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1] }
const SHOW = process.argv.includes('--show')

const memo = new Map(), pool = []
function makePool () {                                       // real JPEGs, some of them near copies of others
  const fs = require('fs'), kept = process.env.CW_POOL       // (a file to keep them in between short runs)
  if (kept && fs.existsSync(kept)) { const k = JSON.parse(fs.readFileSync(kept)); pool.push(...k.pool); k.memo.forEach(m => memo.set(m[0], Object.assign(m[1], { bytes: new Uint8Array(Buffer.from(m[1].bytes, 'base64')) }, m[1].small ? { small: new Uint8Array(Buffer.from(m[1].small, 'base64')) } : {}))); return }
  const d = dice(77)
  for (let i = 0; i < 48; i++) {
    const bits = Array.from({ length: 64 }, () => d.int(2))
    pool.push(b64(blocks(greysFor(bits))))
    if (i % 6 === 0) { const near = bits.slice(); [5, 23, 60].forEach(n => { near[n] ^= 1 }); pool.push(b64(blocks(greysFor(near)))) }
  }
  pool.push('AAAA', b64(blocks(greysFor(Array(64).fill(0)), 50, 700, 1050)))
}
const total = { steps: 0, requests: 0, saves: 0, trades: 0, moved: 0, again: 0, repeats: 0, late: 0, cards: 0, full: 0, ops: Object.create(null), codes: {}, people: 0 }

async function oneRun (seed) {
  const d = dice(seed), w = world({ dice: dice(seed ^ 0x5bd1e995), memo }), store = w.store
  const uids = Array.from({ length: 6 + d.int(7) }, (x, i) => 'UID-' + i + '-' + seed.toString(36) + '-person')
  const eye = watch(store, uids), codes = [], log = [], steps = [], count = 200 + d.int(401)
  const bigArtist = d.chance(0.12) ? d.pick(uids) : null     // in some runs one artist tries for 101
  const user = u => store.read('cwUsers/' + u)
  const heldBy = u => store.rows('cwCards').filter(r => r.data.holderUid === u && r.data.status === 'held').map(r => r.id)
  const anyCard = () => { const r = store.rows('cwCards'); return r.length ? d.pick(r).id : '0'.repeat(32) + '-1' }
  const anyArt = () => { const r = store.rows('cwArtworks'); return r.length ? d.pick(r).id : '0'.repeat(32) }
  const uidOf = pid => { const t = pid && store.read('cwPeople/' + pid); return t ? t.uid : d.pick(uids) }
  const some = (list, most) => { const l = list.slice(), out = []; for (let n = d.int(most + 1); n > 0 && l.length; n--) out.push(l.splice(d.int(l.length), 1)[0]); return out }
  const junk = () => d.pick([null, undefined, 0, -1, 1.5, NaN, true, '', 'x', '__proto__', '../..', [], [[]], {}, { a: 1 }, ['a', 'a'], 'a/b', '0'.repeat(32), 9e15])
  const sessions = live => store.rows('cwSessions').filter(r => !live || core.isLive(r.data, w.time))

  // an honest next move at a live table
  function onward () {
    const r = sessions(true)
    if (!r.length) return null
    const s = d.pick(r), v = s.data
    if (v.state === 'open') {
      const c = codes.find(x => x.sid === s.id)
      return c ? { uid: d.pick(uids), req: d.chance(0.3) ? { op: 'tradeJoin', short: c.short } : { op: 'tradeJoin', sid: s.id, code: c.code } } : null   // (job 287: the short code too)
    }
    const half = v.confirm.host ? 'guestPid' : v.confirm.guest ? 'hostPid' : null   // the one who has not said yes yet
    const uid = uidOf(half && d.chance(0.7) ? v[half] : d.chance(0.5) ? v.hostPid : v.guestPid)
    if (d.chance(half ? 0.08 : (v.sides.host.length + v.sides.guest.length) ? 0.2 : 0.95)) return { uid, req: { op: 'tradeTable', sid: s.id, rev: v.rev, cards: some(heldBy(uid), d.chance(0.1) ? 9 : 3) } }
    return { uid, req: { op: 'tradeConfirm', sid: s.id, rev: v.rev, yes: d.chance(0.93) } }
  }
  function cheat () {
    const r = sessions(d.chance(0.8)), s = r.length ? d.pick(r) : { id: '0'.repeat(32), data: { rev: 1, hostPid: null, guestPid: null } }
    const uid = d.chance(0.6) ? uidOf(d.pick([s.data.hostPid, s.data.guestPid])) : d.pick(uids), c = codes.length ? d.pick(codes) : { sid: s.id, code: s.id }
    return { uid, req: d.pick([
      () => ({ op: 'tradeTable', sid: s.id, rev: s.data.rev, cards: [anyCard()] }),                                     // someone else's card
      () => ({ op: 'tradeTable', sid: s.id, rev: s.data.rev, cards: some(heldBy(uid), 2).concat(anyCard()) }),
      () => ({ op: 'tradeTable', sid: s.id, rev: s.data.rev - 1, cards: some(heldBy(uid), 2) }),                        // an old look
      () => ({ op: 'tradeConfirm', sid: s.id, rev: Math.max(1, s.data.rev - 1 - d.int(2)), yes: true }),
      () => ({ op: 'tradeConfirm', sid: s.id, rev: s.data.rev + 1, yes: true }),
      () => ({ op: 'tradeConfirm', sid: s.id, rev: s.data.rev, yes: true }),                                            // perhaps not even at the table
      () => ({ op: 'tradeJoin', sid: c.sid, code: c.code }),                                                            // used or late
      () => ({ op: 'tradeJoin', sid: s.id, code: c.code }),                                                             // the wrong one
      () => ({ op: 'addCopy', artId: anyArt() }),
      () => ({ op: 'retire', cardId: anyCard() }),
      () => ({ op: 'showcase', cards: [anyCard()] }),
      () => ({ op: 'removeArtwork', artId: anyArt() }),                                                                 // not a reviewer
      () => ({ op: 'block', otherPid: (user(d.pick(uids)) || {}).pid, on: true }),
      () => ({ op: 'report', artId: anyArt(), cardId: anyCard(), sid: s.id, reason: 'rude' }),
      () => ({ op: 'cards', cardIds: Array.from(new Set([anyCard(), anyCard(), anyCard()])) }),                         // (job 309) other people's cards, through the door
      () => ({ op: 'mine', list: d.pick(['cards', 'met', 'blocks', 'made']) }),
      () => ({ op: 'artworks', artIds: [anyArt()] }),
      () => ({ op: d.pick(core.OPS.filter(o => o !== 'leave').concat('toString', 'constructor', 'x')), sid: junk(), code: junk(), rev: junk(), cards: junk(), yes: junk(), artId: junk(), cardId: junk(), title: junk(), medium: junk(), kind: d.pick([junk(), 'paper']), jpegBase64: junk(), displayName: junk(), ageOk: d.pick([junk(), true]), otherPid: junk(), on: junk(), reason: junk(), words: junk() }),
    ])() }
  }
  function honest () {
    const uid = d.pick(uids)
    if (!user(uid)) return { uid, req: { op: 'join', displayName: d.chance(0.85) ? 'Person ' + uid.slice(4, 6) + ' ' + d.int(3) : 'Same Name', ageOk: !d.chance(0.05) } }
    if (bigArtist && d.chance(0.9)) {
      const me = user(bigArtist), mine = me && me.pid && store.rows('cwArtworks').find(r => r.data.artistPid === me.pid)
      if (mine) return { uid: bigArtist, req: { op: 'addCopy', artId: mine.id } }
    }
    const x = d.int(100)
    if (x < 22) return { uid, req: { op: 'issue', title: 'Cat ' + d.int(99), kind: d.pick(['paper', 'studio', 'imported']), medium: '', jpegBase64: d.pick(pool), askReview: d.chance(0.2) } }
    if (x < 42) { const m = store.rows('cwArtworks').filter(r => r.data.artistPid === user(uid).pid); return { uid, req: { op: 'addCopy', artId: m.length ? d.pick(m).id : anyArt() } } }
    if (x < 74) return { uid, req: { op: 'tradeOpen' } }
    if (x < 79) { const h = heldBy(uid); return h.length ? { uid, req: { op: 'retire', cardId: d.pick(h) } } : null }
    if (x < 85) return { uid, req: { op: 'showcase', cards: some(heldBy(uid), 9) } }
    if (x < 88) { const h = heldBy(uid); return h.length ? { uid, req: { op: 'report', artId: d.pick(h).slice(0, 32), cardId: d.pick(h), reason: 'other', words: 'look' } } : null }
    if (x < 92) { const m = store.rows('cwUsers/' + uid + '/met'); return m.length ? { uid, req: { op: 'block', otherPid: d.pick(m).id, on: d.chance(0.4) } } : null }
    if (x < 96) { const r = sessions(true); return r.length ? { uid: uidOf(d.pick(r).data.hostPid), req: { op: 'tradeLeave', sid: d.pick(r).id } } : null }
    if (x < 98) return { uid, req: { op: 'leave' } }
    return d.chance(0.5) ? { uid: 'REVIEWER', reviewer: true, req: { op: 'removeArtwork', artId: anyArt() } }
      : d.chance(0.3) ? { uid: 'REVIEWER', reviewer: true, req: { op: 'clearName', pid: (user(d.pick(uids)) || {}).pid } }   // (job 287: a rude name taken down)
      : { uid: 'REVIEWER', reviewer: true, req: d.chance(0.6) ? { op: 'reports' } : { op: 'closeReport', artId: anyArt(), outcome: d.pick(['taken_down', 'name_cleared', 'no_action']) } }   // (job 309: the reviewer reads reports)
  }
  const next = () => { for (;;) { const x = bigArtist && d.chance(0.5) ? 0.9 : d.next(), r = x < 0.5 ? onward() : x < 0.68 ? cheat() : honest(); if (r) { r.req = Object.assign({ requestId: w.id() }, r.req); return r } } }

  const short = r => r.uid.slice(0, 6) + ' ' + JSON.stringify(r.req, (k, v) => k === 'jpegBase64' && typeof v === 'string' ? 'pic' + pool.indexOf(v) : v)
  function note (r, answer) {
    total.requests++
    const op = String(r.req.op)
    total.ops[op] = total.ops[op] || { yes: 0, no: 0 }
    total.ops[op][answer.ok ? 'yes' : 'no']++
    if (!answer.ok) total.codes[answer.code] = (total.codes[answer.code] || 0) + 1
    if (answer.ok && op === 'tradeOpen') codes.push({ sid: answer.sid, code: answer.code, short: answer.short })
    steps.push('   ' + short(r) + ' -> ' + JSON.stringify(answer))
    eye.answered(r.uid, answer)
    log.push({ r, answer, kept: !!store.read('cwReceipts/' + r.uid + '_' + r.req.requestId) })
  }
  try {
    for (let i = 0; i < count; i++) {
      total.steps++
      const x = d.next()
      if (x < 0.07) { const by = d.pick([1e3, 5e3, 2e4, 2e4, 61e3, 61e3, 11 * 6e4, d.chance(0.3) ? 864e5 : 1e3]); w.time += by; steps.push(i + ' the clock moves ' + by / 1000 + ' s') } else if (x < 0.14 && log.length) {
        // 6. the same request again, now or much later
        const old = d.pick(d.chance(0.5) ? log.slice(-8) : log), saves = eye.book.saves
        steps.push(i + ' sent again')
        const a = await core.handle(w.env(old.r), { uid: old.r.uid, reviewer: !!old.r.reviewer }, old.r.req)
        const slip = store.read('cwReceipts/' + old.r.uid + '_' + old.r.req.requestId)
        const late = w.time - parseInt(old.r.req.requestId.split('-')[0], 36) > core.CAPS.idLife   // (job 309, ruling 4: an id is good for a day)
        if (late) {
          if (eye.book.saves !== saves || a.code !== 'request_old') throw new Error('PROMISE 6 BROKEN: a request over a day old was not refused: ' + short(old.r) + ' -> ' + JSON.stringify(a))
          total.late++
        } else if (old.kept) {
          if (eye.book.saves !== saves) throw new Error('PROMISE 6 BROKEN: a repeat did something: ' + short(old.r))
          if (slip.op !== 'gone' && JSON.stringify(a) !== JSON.stringify(old.answer)) throw new Error('PROMISE 6 BROKEN: a repeat got another answer: ' + short(old.r))
          total.repeats++
        } else note(old.r, a)
      } else if (x < 0.3) {
        const list = [next(), next()]
        if (d.chance(0.3)) list.push(next())
        if (d.chance(0.3)) list[1] = list[0]                 // the very same request twice at the same moment
        if (d.chance(0.35)) {                                // both hands on one table at the same moment
          const s = sessions(true).filter(r => r.data.state === 'joined')
          if (s.length) { const v = d.pick(s); [v.data.hostPid, v.data.guestPid].forEach((p, n) => { const uid = uidOf(p); list[n] = { uid, req: d.chance(0.75) ? { requestId: w.id(), op: 'tradeConfirm', sid: v.id, rev: v.data.rev, yes: true } : { requestId: w.id(), op: 'tradeTable', sid: v.id, rev: v.data.rev, cards: some(heldBy(uid), 2) } } }) }
        }
        steps.push(i + ' at once:')
        const made = eye.book.cards.size, done = await w.race(list, who => d.pick(who))
        done.forEach((o, n) => { if (o.status === 'rejected') { steps.push('   ' + short(list[n])); throw o.reason } })
        if (list[0] === list[1] && list.length === 2) {
          if (eye.book.cards.size > made + 1) throw new Error('PROMISE 6 BROKEN: twice at once made two cards')
          if (done[0].value.ok && JSON.stringify(done[0].value) !== JSON.stringify(done[1].value) && list[0].req.op !== 'leave') throw new Error('PROMISE 6 BROKEN: twice at once, two answers: ' + short(list[0]))
        }
        list.forEach((r, n) => note(r, done[n].value))
      } else {
        const r = next()
        steps.push(i + '')
        const was = steps.length; steps.push('   asking ' + short(r))
        const a = await core.handle(w.env(r), { uid: r.uid, reviewer: !!r.reviewer }, r.req)
        steps.splice(was, 1)
        note(r, a)
      }
      eye.whole(); eye.tables(core.isLive, w.time)
    }
  } catch (e) {
    console.log('\nFAILED. seed ' + seed + ', ' + uids.length + ' people, after ' + steps.length + ' lines of steps')
    console.log((SHOW ? steps : steps.slice(-30)).join('\n'))
    console.log(e.stack.split('\n').slice(0, 6).join('\n') + '\nrun it again: node test/random.js --only ' + seed + ' --show')
    return false
  }
  if (SHOW) console.log(steps.join('\n'))
  total.saves += eye.book.saves; total.trades += eye.book.trades; total.moved += eye.book.moved; total.again += store.tally.again
  total.cards += eye.book.cards.size; total.people += uids.length
  if (store.rows('cwArtworks').some(r => r.data.made === 100)) total.full++
  return true
}

(async function () {
  const t0 = Date.now(); makePool()
  if (SHOW) console.log('pictures made in ' + (Date.now() - t0) + ' ms')
  const from = +arg('only', arg('from', 1)), runs = arg('only') ? 1 : +arg('runs', 100)
  let ok = 0, failed = []
  for (let s = from; s < from + runs; s++) {
    if (await oneRun(s)) ok++; else { failed.push(s); if (failed.length >= 3) break }
    if ((s - from) % 200 === 199) console.log((s - from + 1) + ' runs, ' + total.steps + ' steps, ' + failed.length + ' failed')
  }
  console.log(ok + ' of ' + runs + ' runs kept the whole promise. ' + total.steps + ' steps, ' + total.requests + ' requests, ' + total.saves + ' saves (the whole store checked after each), ' + Math.round((Date.now() - t0) / 1000) + ' s')
  console.log(total.people + ' people, ' + total.cards + ' cards made, ' + total.trades + ' trades moved ' + total.moved + ' cards, ' + total.full + ' runs reached card 100, ' + total.repeats + ' repeats answered from their receipt, ' + total.late + ' repeats over a day old refused unread, ' + total.again + ' transactions lost a race and ran again')
  console.log('yes/no by operation: ' + Object.keys(total.ops).sort().map(o => o + ' ' + total.ops[o].yes + '/' + total.ops[o].no).join(', '))
  console.log('refusals: ' + Object.keys(total.codes).sort().map(c => c + ' ' + total.codes[c]).join(', '))
  if (process.env.CW_POOL) require('fs').writeFileSync(process.env.CW_POOL, JSON.stringify({ pool, memo: Array.from(memo, m => [m[0], Object.assign({}, m[1], { bytes: b64(m[1].bytes) }, m[1].small ? { small: b64(m[1].small) } : {})]) }))
  if (failed.length) { console.log('FAILED SEEDS: ' + failed.join(' ')); process.exit(1) }
})()
