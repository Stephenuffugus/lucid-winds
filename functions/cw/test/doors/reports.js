/*
 * Job 309, ruling 6: a report says so, once (job 305: "After a report nothing says so, and Report is offered
 * again; each tap spends one of the day's 20").
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/doors/reports.js
 * A first report answers with words. The same person reporting the same card or artwork again is told it is
 * already in, and it spends nothing. The day's limit says in its words that it is about reports.
 * HELD = it holds. BROKE = it does not. Exit 1 if anything broke.
 */
'use strict'
const { blocks, greysFor, b64, world, dice } = require('../kit.js')
const results = []
const say = (name, held, more) => { results.push(held); console.log((held ? 'HELD  ' : 'BROKE ') + name + (more ? ' (' + more + ')' : '')) }
const yes = a => { if (!a.ok) throw new Error('expected ok: ' + JSON.stringify(a)); return a }

;(async function () {
  const w = world(), d = dice(3096), BEN = 'reporter-ben', by = {}
  yes(await w.ask(BEN, { op: 'join', displayName: 'Ben Looks', ageOk: true }))
  for (const [u, n] of [['artist-bo', 'Bo Paints'], ['artist-cy', 'Cy Paints']]) yes(await w.ask(u, { op: 'join', displayName: n, ageOk: true }))
  const give = async (artId) => {                       // the artist gives Ben a copy, in a trade both said yes to
    const ART = by[artId]
    const c = yes(await w.ask(ART, { op: 'addCopy', artId }))
    const t = yes(await w.ask(ART, { op: 'tradeOpen' })); yes(await w.ask(BEN, { op: 'tradeJoin', sid: t.sid, code: t.code }))
    yes(await w.ask(ART, { op: 'tradeTable', sid: t.sid, cards: [c.cardId], rev: 1 })); yes(await w.ask(ART, { op: 'tradeConfirm', sid: t.sid, rev: 2, yes: true })); yes(await w.ask(BEN, { op: 'tradeConfirm', sid: t.sid, rev: 2, yes: true }))
    return c.cardId
  }
  const arts = []
  for (let k = 0; k < 22; k++) { const u = k % 2 ? 'artist-cy' : 'artist-bo', a = yes(await w.ask(u, { op: 'issue', title: 'Painting ' + k, kind: 'paper', jpegBase64: b64(blocks(greysFor(Array.from({ length: 64 }, () => d.int(2))))) })).artId; by[a] = u; arts.push(a) }   // (20 new artworks a day each)
  const c0 = await give(arts[0]), c0b = await give(arts[0])
  const used = () => (w.store.read('cwLimits/' + BEN + '_20261209') || {}).reports || 0

  // 1. the first report has words
  const first = yes(await w.ask(BEN, { op: 'report', artId: arts[0], cardId: c0, reason: 'unkind', words: 'first words' }))
  say('the answer to a first report carries words', typeof first.words === 'string' && first.words.length > 5 && !first.already, JSON.stringify(first))
  // 2. the same card again, the same artwork from another copy: already in, nothing spent, nothing changed
  const n1 = used(), mine0 = JSON.stringify(w.store.rows('cwReports'))
  const again = yes(await w.ask(BEN, { op: 'report', artId: arts[0], cardId: c0, reason: 'rude', words: 'second words' }))
  const other = yes(await w.ask(BEN, { op: 'report', artId: arts[0], cardId: c0b, reason: 'other' }))
  say('the same person reporting the same card again is told it is already in', again.already === true && typeof again.words === 'string' && again.words !== first.words, JSON.stringify(again))
  say('... and the same artwork through another copy too', other.already === true, JSON.stringify(other))
  say('it spends none of the day\'s reports and changes no report', used() === n1 && JSON.stringify(w.store.rows('cwReports')) === mine0, 'reports used ' + n1 + ' -> ' + used())
  // 3. the day's limit says it is about reports
  let last
  for (let k = 1; k < 22; k++) { const c = await give(arts[k]); last = await w.ask(BEN, { op: 'report', artId: arts[k], cardId: c, reason: 'other' }) }
  say('the day\'s limit says in its words that it is about reports', last.code === 'cap' && /report/i.test(last.words), JSON.stringify(last) + '; used ' + used())
  // 4. already in, even after the day's limit: it is still told so (it spends nothing)
  const late = await w.ask(BEN, { op: 'report', artId: arts[0], cardId: c0, reason: 'unkind' })
  say('after the day\'s limit, a report already in is still told so', late.ok === true && late.already === true, JSON.stringify(late))
  console.log('job 309, reports: ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
