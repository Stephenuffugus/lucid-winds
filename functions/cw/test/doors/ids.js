/*
 * Job 309, ruling 4 (the second eyes' finding 10, whole): a request id is good for one day and says so itself.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/doors/ids.js
 * The shape: "<the time it was made, in ms since 1970, base 36>-<8 to 54 letters, digits or ->". The server refuses
 * an old id, one from too far ahead, or a malformed one, with words, before it reads anything (so it needs to have
 * kept nothing), and keeps every receipt at least until its id can no longer be sent.
 * HELD = it holds. BROKE = it does not. Exit 1 if anything broke.
 */
'use strict'
const fs = require('fs'), path = require('path')
const { blocks, greysFor, b64, world, rid } = require('../kit.js')
const results = []
const say = (name, held, more) => { results.push(held); console.log((held ? 'HELD  ' : 'BROKE ') + name + (more ? ' (' + more + ')' : '')) }
const H = 3600e3
const yes = a => { if (!a.ok) throw new Error('expected ok: ' + JSON.stringify(a)); return a }

;(async function () {
  const w = world(), core = w.core, A = 'id-ann'
  yes(await w.ask(A, { op: 'join', displayName: 'Id Ann', ageOk: true }))
  const art = yes(await w.ask(A, { op: 'issue', title: 'Wren', kind: 'paper', jpegBase64: b64(blocks(greysFor(Array.from({ length: 64 }, (x, i) => (i >> 2) % 2)))) }))
  const reads = () => w.store.tally.reads

  // 1. malformed: the old shape, a "_", too short, a time in capitals, nothing
  const before = reads(), bad = []
  for (const id of ['req-00000001', rid(w.time, 'has_under'), rid(w.time, 'short'), w.time.toString(36).toUpperCase() + '-abcdefgh', undefined, 12345678901])
    bad.push(await w.ask(A, { op: 'addCopy', artId: art.artId, requestId: id }))
  say('a malformed id is refused with words, before anything is read', bad.every(a => a.code === 'request_id' && /update/.test(a.words)) && reads() === before, bad.map(a => a.code).join(', ') + ': "' + bad[0].words + '"')

  // 2. how old and how far ahead
  const at = (ms, tag) => w.ask(A, { op: 'addCopy', artId: art.artId, requestId: rid(w.time + ms, tag) })
  const old = await at(-25 * H, 'old-00001'), ahead = await at(2 * H, 'ahead-0001'), r0 = reads()
  const fine = [await at(-23 * H, 'fine-00001'), await at(50 * 60e3, 'fine-00002'), await at(0, 'fine-00003')]
  say('an id over a day old is refused, with the server\'s time', old.code === 'request_old' && old.now === w.time && /day/.test(old.words), JSON.stringify(old))
  say('an id from more than an hour ahead is refused, with the server\'s time (the phone sets its clock and asks with a new id)', ahead.code === 'request_clock' && ahead.now === w.time, JSON.stringify(ahead))
  say('ids from 23 hours ago, 50 minutes ahead, and now are good', fine.every(a => a.ok) && reads() > r0, fine.map(a => a.number).join(', '))

  // 3. a receipt lives at least as long as its id can be sent: from the later of now and the id's time, a day
  const late = rid(w.time + 50 * 60e3, 'fine-00002'), slip = w.store.read('cwReceipts/' + A + '_' + late)
  const now3 = rid(w.time, 'fine-00003'), slip3 = w.store.read('cwReceipts/' + A + '_' + now3)
  say('every receipt outlives its id', slip.ttl >= w.time + 50 * 60e3 + core.CAPS.idLife && slip3.ttl >= w.time + core.CAPS.idLife && core.CAPS.keepReceipt >= core.CAPS.idLife,
    'an id 50 minutes ahead: kept until ' + ((slip.ttl - w.time) / H).toFixed(2) + ' h from now; an id of now: ' + ((slip3.ttl - w.time) / H).toFixed(2) + ' h')

  // 4. the whole of finding 10: the same addCopy a day and more later, its receipt gone (what time-to-live does)
  const r = { requestId: rid(w.time, 'late-copy-0001'), op: 'addCopy', artId: art.artId }
  const first = yes(await w.ask(A, r)), made = w.store.read('cwArtworks/' + art.artId).made
  w.time += 25 * H; w.store.rows('cwReceipts').forEach(x => { if (x.data.ttl < w.time) w.store.plant('cwReceipts/' + x.id, null) })
  const again = await w.ask(A, r)
  say('a late addCopy, its receipt gone, makes no more card (finding 10)', again.code === 'request_old' && w.store.read('cwArtworks/' + art.artId).made === made, 'made ' + first.number + ', then ' + JSON.stringify(again))
  // ... and every receipt still there was kept to its id's end
  const short = w.store.rows('cwReceipts').filter(x => x.data.ttl < parseInt(x.id.split('_')[1].split('-')[0], 36) + core.CAPS.idLife)
  say('no receipt in the store would go before its id stops working', short.length === 0, short.length + ' would')

  // 5. the README's two worked examples are ids this server takes, at the times they say
  const readme = fs.readFileSync(path.join(__dirname, '../../README.md'), 'utf8')
  const ex = [...readme.matchAll(/at (\d{13}) ms.*?`([0-9a-z]{8,9}-[A-Za-z0-9-]{8,54})`/g)]
  let good = ex.length === 2
  for (const m of ex) {
    const t = Number(m[1]), id = m[2]
    if (parseInt(id.split('-')[0], 36) !== t) good = false
    const w2 = world(); w2.time = t
    if ((await w2.ask('ex-' + t, { op: 'me', requestId: id })).ok !== true) good = false
  }
  say('the README\'s two worked examples are taken by the server', good, ex.map(m => m[2]).join(' and ') || 'none found')

  console.log('job 309, request ids: ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
