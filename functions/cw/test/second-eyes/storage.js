/*
 * Second eyes, the bill: what ONE account can leave stored in the database in ONE day, inside every cap,
 * through the real door. Pictures are made big on purpose (near the 300 KB limit), as a script would.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/storage.js
 */
'use strict'
const assert = require('assert')
const { dice, greysFor, world, pictures, b64 } = require('../kit.js')
const A = 'UID-ann', B = 'UID-bob'
const yes = a => { assert.strictEqual(a.ok, true, JSON.stringify(a)); return a }
const d = dice(31)
// a picture whose fingerprint is set by big grey blocks, with fine noise on top so the file is large
function bigPicture (seed, quality) {
  const di = dice(seed), bits = Array.from({ length: 64 }, () => di.int(2)), g = greysFor(bits)
  const data = new Uint8ClampedArray(750 * 1050 * 4)
  for (let y = 0, o = 0; y < 1050; y++) for (let x = 0; x < 750; x++, o += 4) {
    const v = g[Math.min(7, Math.floor((y + 0.5) * 8 / 1050)) * 9 + Math.min(8, Math.floor((x + 0.5) * 9 / 750))]
    data[o] = v + di.int(81) - 40; data[o + 1] = v + di.int(81) - 40; data[o + 2] = v + di.int(81) - 40; data[o + 3] = 255
  }
  const img = { width: 750, height: 1050, data }
  return { img, bytes: pictures.encode(img, quality) }
}
const sizeOf = v => v === null ? 1 : v instanceof Uint8Array ? v.length : typeof v === 'object' ? Object.keys(v).reduce((n, k) => n + k.length + 1 + sizeOf(v[k]), 32) : typeof v === 'string' ? v.length + 1 : 8

;(async function () {
  const memo = new Map(), w = world({ memo })
  yes(await w.ask(A, { op: 'join', displayName: 'ann smith', ageOk: true })); yes(await w.ask(B, { op: 'join', displayName: 'bob smith', ageOk: true }))
  const before = new Map(w.store.paths().map(p => [p, sizeOf(w.store.read(p))]))
  let q = 95, sizes = []
  const arts = []
  for (let k = 0; k < 20; k++) {
    let p = bigPicture(100 + k, q)
    while (p.bytes.length > 300 * 1024 && q > 10) { q -= 5; p = bigPicture(100 + k, q) }
    sizes.push(p.bytes.length)
    arts.push(yes(await w.ask(A, { op: 'issue', title: 'Big ' + k, kind: 'paper', jpegBase64: b64(p.bytes) })))
    // the same picture saved again a little differently: a "near copy", sent to the reviewer, kept for good
    // (the 20th can not be asked: the ask is counted as an artwork before it is given back, a small slip)
    const again = pictures.encode(p.img, q - 3)
    const r = await w.ask(A, { op: 'issue', title: 'Big ' + k, kind: 'paper', jpegBase64: b64(again), askReview: true })
    assert.equal(r.code, k < 19 ? 'in_review' : 'cap', JSON.stringify(r))
  }
  for (let k = 0; k < 200; k++) yes(await w.ask(A, { op: 'addCopy', artId: arts[k % 20].artId }))
  yes(await w.ask(A, { op: 'showcase', cards: arts.slice(0, 9).map(a => a.cardId) }))
  for (let k = 0; k < 60; k++) yes(await w.ask(A, { op: 'tradeOpen' }))
  const capNow = w.store.rows('cwLimits')[0].data
  assert.deepEqual([capNow.artworks, capNow.copies, capNow.opens, capNow.reports], [20, 200, 60, 19])
  const by = {}
  w.store.paths().forEach(p => { const n = sizeOf(w.store.read(p)) - (before.get(p) || 0); const k = p.replace(/\/[^/]+$/, '').replace(/^(cw\w+)\/[^/]+\/(\w+)$/, '$1/*/$2').replace(/^cwUsers\/[^/]+.*/, 'cwUsers'); by[k] = (by[k] || 0) + n })
  const MB = n => (n / 1048576).toFixed(1) + ' MB'
  const forGood = Object.keys(by).filter(k => !/^cw(Receipts|Limits|Sessions)$/.test(k)).reduce((n, k) => n + by[k], 0)
  const forAWeek = by.cwSessions || 0, forADay = (by.cwReceipts || 0) + (by.cwLimits || 0)
  console.log('pictures sent: ' + Math.round(Math.min(...sizes) / 1024) + ' to ' + Math.round(Math.max(...sizes) / 1024) + ' KB (quality ' + q + ')')
  Object.keys(by).sort((a, b) => by[b] - by[a]).forEach(k => console.log('  ' + k.padEnd(24) + MB(by[k])))
  console.log('one account, one day, inside every cap: ' + MB(forGood) + ' kept for good (never deleted by anything), ' + MB(forAWeek) + ' kept a week (tables), ' + MB(forADay) + ' kept a day or three')
  console.log('calls used: ' + capNow.calls + ' of 600')
})().catch(e => { console.error(e); process.exit(2) })
