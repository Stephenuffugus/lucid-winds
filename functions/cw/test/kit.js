/* What every test here needs: dice that can be thrown the same way again, real JPEG pictures, a small world. */
'use strict'
const path = require('path')
const core = require(process.env.CW_CORE ? path.resolve(process.env.CW_CORE) : '../core.js')
const makeStore = require('../memstore.js')
const pictures = require('../pictures.js')

function dice (seed) {
  let a = seed >>> 0
  const next = function () { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const d = { next, int: n => Math.floor(next() * n), chance: p => next() < p }
  d.pick = list => list[d.int(list.length)]
  d.bytes = n => { const b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = d.int(256); return b }
  return d
}
// a 750 x 1050 JPEG from 9 x 8 greys, so a test can choose its fingerprint
function blocks (greys, quality, w, h) {
  w = w || 750; h = h || 1050
  const data = new Uint8ClampedArray(w * h * 4)
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) { data[o] = data[o + 1] = data[o + 2] = greys[Math.min(7, Math.floor((y + 0.5) * 8 / h)) * 9 + Math.min(8, Math.floor((x + 0.5) * 9 / w))]; data[o + 3] = 255 }
  return pictures.encode({ width: w, height: h, data }, quality || 50)
}
// greys whose fingerprint is these 64 bits (a list of 0 and 1)
function greysFor (bits) {
  const g = []
  for (let r = 0; r < 8; r++) { let v = 128; g.push(v); for (let c = 0; c < 8; c++) { v += bits[r * 8 + c] ? -12 : 12; g.push(v) } }
  return g
}
const b64 = b => Buffer.from(b).toString('base64')
// a request id as the app makes it (job 309, ruling 4): when it was made, in base 36, a dash, then the rest
const rid = (time, tag) => Math.floor(time).toString(36) + '-' + tag

function world (options) {
  const o = options || {}, store = makeStore()
  const w = { store, time: Date.UTC(2026, 11, 9, 8), n: 0, dice: o.dice || dice(1), core, memo: o.memo }
  w.env = label => ({ run: f => store.run(f, label), now: () => w.time, random: w.dice.bytes, pictures, memo: w.memo })
  w.ask = function (uid, req, more) {                        // one request, with a fresh id unless it has one
    const full = Object.assign({ requestId: rid(w.time, 'req-' + String(++w.n).padStart(8, '0')) }, req), label = Object.assign({ uid, req: full }, more)
    return core.handle(w.env(label), { uid, reviewer: !!(more && more.reviewer) }, full)
  }
  // several requests at once: pick(waiting) says who takes the next database step
  w.race = function (list, pick) {
    return store.race(list.map(l => run => {
      const label = { uid: l.uid, reviewer: l.reviewer, req: l.req }
      return core.handle(Object.assign(w.env(label), { run: f => run(f, label) }), { uid: l.uid, reviewer: !!l.reviewer }, l.req)
    }), pick)
  }
  w.id = () => rid(w.time, 'req-' + String(++w.n).padStart(8, '0'))
  return w
}
module.exports = { core, dice, blocks, greysFor, b64, world, pictures, rid }
