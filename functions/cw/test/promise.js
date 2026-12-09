/*
 * The promise (SPEC.md section 1) as checks over the whole store. Knows nothing of how the core works:
 * it watches what was saved, by whose request, and keeps its own book of what must be true.
 */
'use strict'
const mayRead = require('../may-read.js')

// (no 'thumb' since 9 Dec, job 287: the small picture is its own record, read only through the function)
const ART_FIELDS = ['artistPid', 'artistName', 'title', 'medium', 'kind', 'made', 'retired', 'lost', 'removed', 'status', 'sealed', 'issuedAt', 'sha', 'fp'].sort().join()

module.exports = function watch (store, uids) {
  const book = { cards: new Map(), made: new Map(), tables: new Map(), yes: new Map(), saves: 0, trades: 0, moved: 0 }
  const bad = function (line, why) { const e = new Error('PROMISE ' + line + ' BROKEN: ' + why); e.promise = line; throw e }
  const tableText = function (s) { return JSON.stringify([s.sides.host.map(e => e.cardId), s.sides.guest.map(e => e.cardId)]) }
  const uidOf = function (pid) { const t = pid && store.read('cwPeople/' + pid); return t ? t.uid : null }

  function eachSave (label, changes, answer) {
    book.saves++
    const op = label.req.op, who = label.uid
    const cards = changes.filter(c => /^cwCards\//.test(c.path))
    const fresh = cards.filter(c => c.before === null)
    // 2. only the artist's own request makes a card, one at a time
    if (fresh.length) {
      if (op !== 'issue' && op !== 'addCopy') bad(2, op + ' made a card')
      if (fresh.length > 1) bad(2, 'two cards in one request')
      const c = fresh[0].after, art = store.read('cwArtworks/' + c.artId), me = store.read('cwUsers/' + who)
      if (!me || !art || art.artistPid !== me.pid || me.status !== 'active') bad(2, 'a card made by someone who is not the artist')
      if (art.status !== 'live') bad(2, 'a card made of a removed artwork')
      if (c.holderUid !== who || c.status !== 'held') bad(1, 'a new card not held by its artist')
      // 3. numbers in the order made
      const last = book.made.get(c.artId) || 0
      if (c.number !== last + 1) bad(3, 'number ' + c.number + ' came after ' + last)
      book.made.set(c.artId, c.number)
      book.cards.set(fresh[0].path, { artId: c.artId, number: c.number })
    }
    const moved = []
    cards.forEach(function (c) {
      const id = c.path.slice(8), a = c.before, b = c.after
      if (b === null) bad(3, 'a card record vanished')
      const was = book.cards.get(c.path)
      if (b.artId !== was.artId || b.number !== was.number) bad(3, 'a card changed its number')
      if (a === null) return
      if (a.status !== 'held' && b.status !== a.status) bad(1, 'a finished card came back or changed its ending')
      if (a.status === 'held' && b.status !== 'held') {
        const right = { retired: 'retire', lost: 'leave', removed: 'removeArtwork' }[b.status]
        if (op !== right) bad(1, op + ' ended a card as ' + b.status)
        if (op === 'removeArtwork' ? label.reviewer !== true : a.holderUid !== who) bad(1, 'a card ended by someone who does not hold it')
      }
      if (b.holderUid !== a.holderUid) {
        if (b.holderUid === null) { if (a.holderUid !== who || (op !== 'retire' && op !== 'leave')) bad(4, op + ' took a card away') } else moved.push({ id, from: a.holderUid, to: b.holderUid, status: a.status })
      }
    })
    // sessions: one rev is one table, for ever
    changes.filter(c => /^cwSessions\//.test(c.path) && c.after).forEach(function (c) {
      const key = c.path + '#' + c.after.rev, text = tableText(c.after)
      if (book.tables.has(key) && book.tables.get(key) !== text) bad(4, 'the table changed and its rev did not')
      book.tables.set(key, text)
    })
    // nobody can lay down a card they do not hold (not even to show it)
    if (op === 'tradeTable' && answer && answer.ok) {
      const s = store.read('cwSessions/' + label.req.sid)
      s.sides[uidOf(s.hostPid) === who ? 'host' : 'guest'].forEach(function (e) {
        const c = store.read('cwCards/' + e.cardId)
        if (c.holderUid !== who || c.status !== 'held') bad('(tables)', 'a card on the table that its person does not hold')
      })
    }
    // 4. what each person last said yes to, as they asked it
    if (op === 'tradeConfirm' && answer && answer.ok) {
      const key = 'cwSessions/' + label.req.sid
      if (!book.yes.has(key)) book.yes.set(key, {})
      if (label.req.yes) book.yes.get(key)[who] = label.req.rev; else delete book.yes.get(key)[who]
    }
    if (moved.length) {
      if (op !== 'tradeConfirm' || !answer || answer.traded !== true) bad(4, 'cards moved outside a trade, by ' + op)
      const key = 'cwSessions/' + label.req.sid, s = store.read(key)
      const host = uidOf(s.hostPid), guest = uidOf(s.guestPid), yes = book.yes.get(key) || {}
      if (!host || !guest || host === guest) bad(4, 'a trade without two people')
      if (!yes[host] || yes[host] !== yes[guest]) bad(4, 'the two did not say yes to the same table')
      const want = JSON.parse(book.tables.get(key + '#' + yes[host]))
      const text = l => JSON.stringify(l.map(m => m.id).sort())
      if (text(moved.filter(m => m.from === host && m.to === guest)) !== JSON.stringify(want[0].slice().sort()) ||
        text(moved.filter(m => m.from === guest && m.to === host)) !== JSON.stringify(want[1].slice().sort()) ||
        moved.length !== want[0].length + want[1].length) bad(4, 'what moved is not what both said yes to')
      if (moved.some(m => m.status !== 'held')) bad(4, 'a finished card was traded')
      ;[host, guest].forEach(function (u, i) {
        const me = store.read('cwUsers/' + u), other = store.read('cwUsers/' + [guest, host][i])
        if (!me || me.status !== 'active') bad(4, 'someone who is paused or gone traded')
        if (store.read('cwUsers/' + u + '/blocks/' + other.pid)) bad(4, 'two people traded across a block')
      })
      book.trades++; book.moved += moved.length
    } else if (op === 'tradeConfirm' && answer && answer.traded) bad(4, 'a trade that moved nothing')
    // 5. what each person could read of what just changed
    changes.forEach(function (c) {
      if (!c.after) return
      const text = JSON.stringify(c.after, (k, v) => v instanceof Uint8Array ? 0 : v)
      uids.forEach(function (u) {
        const can = mayRead.throughDoor(store.read, u, c.path)   // (job 309: what the door hands out)
        if (/^cwCards\//.test(c.path) && can !== (c.after.holderUid === u)) bad(5, 'a card is readable by someone who does not hold it')
        if (can) uids.forEach(function (o) { if (o !== u && (text.includes(o) || c.path.includes(o))) bad(5, u + ' can read ' + o + ' in ' + c.path) })
      })
      if (/^cwArtworks\/[^/]+$/.test(c.path) && Object.keys(c.after).sort().join() !== ART_FIELDS) bad(5, 'an artwork shows more than it should: ' + Object.keys(c.after))
    })
  }

  // 1, 2, 3 over every card and artwork there is
  function whole () {
    const by = new Map()
    store.rows('cwCards').forEach(function (r) {
      const c = r.data
      if (r.id !== c.artId + '-' + c.number) bad(3, 'a card in the wrong place')
      if (c.status === 'held' || c.status === 'removed') {
        if (c.status === 'held' && (typeof c.holderUid !== 'string' || !store.read('cwUsers/' + c.holderUid))) bad(1, 'a held card with no holder')
      } else if (c.status === 'retired' || c.status === 'lost') {
        if (c.holderUid !== null) bad(1, 'a finished card with a holder')
      } else bad(1, 'a card that is ' + c.status)
      if (!by.has(c.artId)) by.set(c.artId, { n: 0, sum: 0, held: 0, retired: 0, lost: 0, removed: 0 })
      const t = by.get(c.artId); t.n++; t.sum += c.number; t[c.status]++
    })
    const arts = store.rows('cwArtworks')
    if (arts.length !== by.size) bad(2, 'cards and artworks do not match')
    arts.forEach(function (r) {
      const a = r.data, t = by.get(r.id)
      if (a.made > 100) bad(2, 'more than 100 cards')
      if (!t || t.n !== a.made || t.sum !== a.made * (a.made + 1) / 2) bad(3, 'the numbers are not 1 to ' + a.made)
      if (t.retired !== a.retired || t.lost !== a.lost || t.removed !== a.removed || t.held !== a.made - a.retired - a.lost - a.removed) bad(1, 'the counts do not add up')
    })
    if (book.cards.size !== store.rows('cwCards').length) bad(2, 'a card nobody asked for')
  }
  // 5 and 6, on an answer
  function answered (uid, answer) {
    const text = JSON.stringify(answer)
    uids.forEach(function (o) { if (o !== uid && text.includes(o)) bad(5, 'an answer told ' + uid + ' about ' + o) })
  }
  // not the promise itself, but what it leans on: no card on two live tables of one person
  function tables (isLive, now) {
    const on = new Map()
    store.rows('cwSessions').forEach(function (r) {
      const s = r.data
      if (!isLive(s, now) || s.state !== 'joined') return
      ;['host', 'guest'].forEach(function (side) {
        const uid = uidOf(s[side + 'Pid']), me = uid && store.read('cwUsers/' + uid)
        if (!me || me.status !== 'active') return
        if (!me.tables.includes(r.id)) bad('(tables)', 'a live table its own person does not know of')
        s.sides[side].forEach(function (e) {
          const key = uid + ' ' + e.cardId
          if (on.has(key)) bad('(tables)', 'one card on two live tables of one person')
          on.set(key, 1)
        })
      })
    })
  }
  store.onSave = function (label, changes, answer) { eachSave(label, changes, answer); whole() }
  return { book, whole, answered, tables }
}
