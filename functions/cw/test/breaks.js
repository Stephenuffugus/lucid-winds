/*
 * Does the proof have teeth? Takes ONE check out of a copy of the core (never the core itself), runs the
 * random runs on the copy, and says which seed caught it. node test/breaks.js [runs each, 60]
 */
'use strict'
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process')
const core = fs.readFileSync(path.join(__dirname, '../core.js'), 'utf8'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cw-breaks-'))
const breaks = [
  ['the second look at who holds each card, when both have said yes', 'return !holds(cards[i], m.from.uid)', 'return false'],
  ['"you do not have that card", at the table', "const cards = await c.d.all(ids.map(cardPath))\n      if (!cards.every(function (card) { return holds(card, c.uid) })) refuse('not_yours')\n      if (ids.some", 'const cards = await c.d.all(ids.map(cardPath))\n      if (!cards.every(Boolean)) refuse("not_yours")\n      if (ids.some'],
  ['"the table changed" (an old rev)', "if (c.req.rev !== s.rev) refuse('table_changed', { rev: s.rev })", ''],
  ['the rev going up when a table changes', 'sides: sides, rev: t.s.rev + 1, confirm: { host: null, guest: null }', 'sides: sides, rev: t.s.rev, confirm: t.s.confirm'],
  ['"that card is on another table of yours"', "if (ids.some(function (id) { return busy.has(id) })) refuse('other_table')", ''],
  ['"only the artist can make more"', "if (!art || art.artistPid !== me.pid) refuse('not_artist')", "if (!art) refuse('not_artist')"],
  ['the limit of 100', "if (art.made >= CAPS.cardsPerArtwork) refuse('full')", ''],
  ['"you do not have that card", when retiring', "const me = await myself(c), card = await c.d.get(cardPath(c.req.cardId))\n      if (!holds(card, c.uid))", "const me = await myself(c), card = await c.d.get(cardPath(c.req.cardId))\n      if (!card || card.status !== 'held')"],
  ['the block, everywhere', 'return found.some(Boolean)', 'return false'],   // (job 287: the block now also reads the two account records)   // (its second look alone can only be reached by force: see "a blocked pair" in attacks.js)
  ['the reviewer mark', "if (!c.reviewer) refuse('not_reviewer')\n      if (!isId(c.req.artId)) refuse('bad_request')", "if (!isId(c.req.artId)) refuse('bad_request')"],   // (job 309: the mark is also on reports and closeReport; this is removeArtwork's)
  ['the receipt for a soft or a full answer', "if (!READS[req.op]) c.d.create(c.receiptPath, { uid: c.uid, op: req.op, body: bodyOf(req, call), answer: answer, ttl: c.keepUntil() })", ''],   // (job 287: the line gained READS and body; job 309: its ttl is keepUntil)
  ['the pid in place of the uid on an artwork', 'artistPid: me.pid, artistName: me.displayName', 'artistPid: me.pid, artistName: c.uid'],
]
let missed = 0
breaks.forEach(function (b, n) {
  if (core.split(b[1]).length !== 2) { console.log('CAN NOT FIND  ' + b[0]); missed++; return }
  const file = path.join(dir, 'core-' + n + '.js'); fs.writeFileSync(file, core.replace(b[1], () => b[2]))
  const out = spawnSync(process.execPath, [path.join(__dirname, 'random.js'), '--runs', process.argv[2] || '60'], { env: Object.assign({}, process.env, { CW_CORE: file }), encoding: 'utf8', maxBuffer: 1e8 })
  const seed = /FAILED\. seed (\d+)/.exec(out.stdout), why = /\n((?:Error|TypeError).*)/.exec(out.stdout)
  if (!seed) missed++
  console.log((seed ? 'caught, seed ' + seed[1] : 'NOT CAUGHT') + '   taken out: ' + b[0] + (why ? '   -> ' + why[1] : '') + (out.status > 1 || out.stderr ? out.stderr.slice(0, 300) : ''))
})
fs.rmSync(dir, { recursive: true })
console.log(breaks.length - missed + ' of ' + breaks.length + ' breaks caught')
process.exit(missed ? 1 : 0)
