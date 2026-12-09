/*
 * Job 309, ruling 1: no record is read straight from the phone, counted or not.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/doors/reads.js
 * HELD = the door holds. BROKE = a phone can still read something straight from the database, or a read the app
 * needs has no counted door. Exit 1 if anything broke.
 * What the app read straight from the database before (its NOTES, job 298's table, and its src/): its own profile
 * (cwUsers/<me>), artworks (cwArtworks/<artId>), one card (cwCards/<id>), the list of its cards, and its own
 * met, blocks and made lists. Tables went to tradeLook (job 287), pictures to picture (job 287).
 */
'use strict'
const assert = require('assert'), fs = require('fs'), path = require('path')
const { blocks, greysFor, b64, world } = require('../kit.js')
const mayRead = require('../../may-read.js')
const results = []
const say = (name, held, more) => { results.push(held); console.log((held ? 'HELD  ' : 'BROKE ') + name + (more ? ' (' + more + ')' : '')) }
const yes = a => { if (!a.ok) throw new Error('expected ok: ' + JSON.stringify(a)); return a }

;(async function () {
  // 1. The rules text: every "allow" of every cw record says "if false".
  const rules = fs.readFileSync(path.join(__dirname, '../../../../firestore-rules-cw-block.txt'), 'utf8')
  const allows = rules.split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n').match(/allow [^;]+;/g) || []
  const open = allows.filter(a => !/:\s*if false;$/.test(a))
  const matches = (rules.match(/match \/cw\w+/g) || []).length
  say('the rules refuse every read and every write of every cw record', open.length === 0 && allows.length >= 2 * matches - 0, allows.length + ' allow lines in ' + matches + ' blocks; open: ' + JSON.stringify(open))

  // 2. The test server obeys the same lines (may-read.js): nothing at all.
  const w = world(), A = 'reader-ann', B = 'reader-ben'
  yes(await w.ask(A, { op: 'join', displayName: 'Reader Ann', ageOk: true }))
  yes(await w.ask(B, { op: 'join', displayName: 'Reader Ben', ageOk: true }))
  const art = yes(await w.ask(A, { op: 'issue', title: 'Owl', kind: 'paper', jpegBase64: b64(blocks(greysFor(Array.from({ length: 64 }, (x, i) => i % 3 ? 1 : 0)))) }))
  const two = yes(await w.ask(A, { op: 'addCopy', artId: art.artId }))
  const read = p => w.store.read(p)
  const paths = ['cwUsers/' + A, 'cwArtworks/' + art.artId, 'cwCards/' + art.cardId, 'cwUsers/' + A + '/made/' + art.artId]
  const let_ = paths.filter(p => mayRead(read, A, p))
  say('may-read.js (the test server\'s copy of the rules) lets nothing through', let_.length === 0, 'still readable: ' + JSON.stringify(let_))

  // 3. Every read the app makes has a door, and the door answers what the app needs.
  const core = w.core
  const ops = ['me', 'artworks', 'cards', 'mine']
  const missing = ops.filter(o => core.OPS.indexOf(o) < 0)
  if (missing.length) { say('every read the app makes has an operation at the door', false, 'no operation: ' + missing.join(', ')); return finish() }
  const me = yes(await w.ask(A, { op: 'me' }))
  const arts = yes(await w.ask(B, { op: 'artworks', artIds: [art.artId, 'f'.repeat(32)] }))
  const mineCard = yes(await w.ask(A, { op: 'cards', cardIds: [art.cardId] }))
  const notMine = yes(await w.ask(B, { op: 'cards', cardIds: [art.cardId, 'e'.repeat(32) + '-1'] }))
  const list = yes(await w.ask(A, { op: 'mine', list: 'cards' })), made = yes(await w.ask(A, { op: 'mine', list: 'made' }))
  const nobody = yes(await w.ask('no-profile-yet', { op: 'me' }))
  say('me, artworks, cards and mine answer what the app read before',
    me.me.displayName === 'Reader Ann' && me.me.status === 'active' && arts.artworks[0].title === 'Owl' && arts.artworks[0].artistName === 'Reader Ann' && arts.artworks[1].missing === true &&
    mineCard.cards[0].cardId === art.cardId && mineCard.cards[0].holderUid === A && list.rows.length === 2 && list.rows.some(r => r.id === two.cardId) && made.rows[0].id === art.artId && nobody.me === null,
    'profile, two artworks (one not there), my card, my two cards, what I made, no profile')
  say('promise 5: someone else\'s card is answered exactly as a card that is not there',
    JSON.stringify(Object.keys(notMine.cards[0]).sort()) === JSON.stringify(Object.keys(notMine.cards[1]).sort()) && notMine.cards[0].missing === true && !JSON.stringify(notMine).includes(A),
    JSON.stringify(notMine.cards))

  // 4. Paging: a long list comes a page at a time (CAPS.listPage).
  for (let n = 3; n <= 60; n++) yes(await w.ask(A, { op: 'addCopy', artId: art.artId }))
  const pages = []; let after
  do { const p = yes(await w.ask(A, Object.assign({ op: 'mine', list: 'cards' }, after ? { after } : {}))); pages.push(p.rows.length); after = p.next; pages.ids = (pages.ids || []).concat(p.rows.map(r => r.id)) } while (after && pages.length < 10)
  say('a long list comes a page at a time, nothing twice, nothing left out', pages.every(x => x <= core.CAPS.listPage) && new Set(pages.ids).size === 60 && pages.ids.length === 60, 'pages of ' + pages.join(', '))

  // 5. Counted: a person's day of read asks, then "come back tomorrow" (and it says it is about looking things up),
  // without touching the 600 calls.
  const R = core.CAPS.reads
  const lim0 = read('cwLimits/' + B + '_20261209') || {}
  let n = lim0.reads || 0, last
  while (n < R) { last = await w.ask(B, { op: 'artworks', artIds: [art.artId] }); n++ }
  const over = await w.ask(B, { op: 'me' }), lim = read('cwLimits/' + B + '_20261209')
  say('read asks are counted per person per day, apart from the 600 calls', last.ok === true && over.ok === false && over.code === 'cap' && lim.reads === R && lim.calls === (lim0.calls || 0),
    R + ' asks, then ' + JSON.stringify(over) + '; calls used: ' + lim.calls)
  finish()
})().catch(e => { console.error(e); process.exit(2) })
function finish () {
  console.log('job 309, reads behind the door: ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
}
