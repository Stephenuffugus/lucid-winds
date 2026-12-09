/*
 * Second eyes, the load one call can put on the server: decoding a picture, and one very long text.
 * Measures on this box; the real function has a third of a processor ("gcf_gen1"), so expect it slower.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/load.js [more.jpg ...]
 * Extra pictures (750 x 1050 JPEG files, under 300 KB) may be named on the line, e.g. progressive ones.
 */
'use strict'
const fs = require('fs')
const { dice, world, pictures, b64 } = require('../kit.js')
const A = 'UID-ann'

async function timeIssue (label, base64) {
  const w = world({})                                         // no memo: every call decodes, as on the server
  await w.ask(A, { op: 'join', displayName: 'ann smith', ageOk: true })
  const first = await w.ask(A, { op: 'issue', title: 'Noise', kind: 'paper', jpegBase64: base64 })
  const times = []
  for (let k = 0; k < 8; k++) {
    const t = process.hrtime.bigint()
    const a = await w.ask(A, { op: 'issue', title: 'Noise', kind: 'paper', jpegBase64: base64 })
    times.push(Number(process.hrtime.bigint() - t) / 1e6)
    if (a.code !== 'same_picture') throw new Error(JSON.stringify(a))
  }
  times.sort((x, y) => x - y)
  const lim = w.store.rows('cwLimits')[0].data
  console.log(label + ': ' + Math.round(Buffer.from(base64, 'base64').length / 1024) + ' KB, first issue ' + (first.ok ? 'ok' : first.code) +
    '; a refused repeat takes ' + Math.round(times[4]) + ' ms (median of 8) and costs the sender ' + lim.calls + ' calls, ' + lim.artworks + ' artworks')
  return times[4]
}

;(async function () {
  const d = dice(9), data = new Uint8ClampedArray(750 * 1050 * 4)
  for (let i = 0; i < data.length; i++) data[i] = d.int(256)
  let worst = 0
  for (const q of [8, 20, 30]) {
    const b = pictures.encode({ width: 750, height: 1050, data }, q)
    if (b.length <= 300 * 1024) worst = Math.max(worst, await timeIssue('noise, plain JPEG, quality ' + q, b64(b)))
  }
  for (const f of process.argv.slice(2)) worst = Math.max(worst, await timeIssue(f.split('/').pop(), fs.readFileSync(f).toString('base64')))
  const day = require("../kit.js").core.CAPS.decodes * worst / 1000            // (job 309, ruling 3: was 600, one a call)
  console.log('one account can make the server decode at most ' + require("../kit.js").core.CAPS.decodes + ' pictures a day (CAPS.decodes): about ' + Math.round(day) + ' s of this box')

  // one very long text in a report: how much memory before the length is checked?
  const w = world({}); await w.ask(A, { op: 'join', displayName: 'ann smith', ageOk: true })
  for (const mb of [8, 30]) {
    if (global.gc) global.gc()
    const before = process.memoryUsage().rss, words = 'x'.repeat(mb * 1e6), t = process.hrtime.bigint()
    let peak = before; const iv = setInterval(() => { peak = Math.max(peak, process.memoryUsage().rss) }, 1)
    const a = await w.ask(A, { op: 'report', artId: 'f'.repeat(32), reason: 'other', words })
    clearInterval(iv); peak = Math.max(peak, process.memoryUsage().rss)
    const ms = Number(process.hrtime.bigint() - t) / 1e6, up = (peak - before) / 1048576
    // (job 287, finding 12 turned round: refused before it is read; the memory is only the test's own string, about mb MB)
    const held = a.ok === false && ms < 100 && up < mb * 1.5 + 16
    if (!held) process.exitCode = 1
    console.log((held ? 'HELD  ' : 'BROKE ') + 'a report with ' + mb + ' million letters: answer ' + a.code + ' after ' + Math.round(ms) + ' ms; memory went up by at least ' + Math.round(up) + ' MB (the test\'s own string is ' + mb + ' MB)')
  }
})().catch(e => { console.error(e); process.exit(2) })
