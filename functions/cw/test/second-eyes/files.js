/*
 * Second eyes, the picture cleaner against files of the kinds phones make (make-files.py writes them).
 * Each file goes through the real door in a world of its own. For every file let in: the kept picture must
 * draw exactly the same pixels, and must not keep the camera's notes, a comment, or anything after the end.
 *   python3 test/second-eyes/make-files.py /tmp/job280/files
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/second-eyes/files.js /tmp/job280/files
 */
'use strict'
const fs = require('fs'), path = require('path')
const { world, pictures } = require('../kit.js')
const dir = process.argv[2]
const secrets = ['Exif', 'GPS', 'ICC_PROFILE', 'Display P3', '555 0100', '<script>']
;(async function () {
  let bad = 0
  for (const f of fs.readdirSync(dir).filter(n => /\.jpg$/.test(n)).sort()) {
    const raw = fs.readFileSync(path.join(dir, f)), w = world({})
    await w.ask('UID-ann', { op: 'join', displayName: 'ann smith', ageOk: true })
    const a = await w.ask('UID-ann', { op: 'issue', title: 'File', kind: 'paper', jpegBase64: raw.toString('base64') })
    if (!a.ok) { console.log((/cmyk/.test(f) ? 'ok    ' : 'NO    ') + f + ': refused, ' + a.code + ' ("' + a.words + '")'); if (!/cmyk/.test(f)) bad++; continue }
    const kept = Buffer.from(w.store.read('cwArtworks/' + a.artId + '/pic/full').jpeg)
    let same = 'not decodable here'
    try {
      const x = pictures.decode(raw), y = pictures.decode(kept)
      same = Buffer.compare(Buffer.from(x.data), Buffer.from(y.data)) === 0 ? 'same pixels' : 'DIFFERENT pixels'
    } catch (e) { same = 'the original does not decode here: ' + e.message }
    const left = secrets.filter(s => kept.includes(s))
    const fine = same === 'same pixels' && !left.length
    if (!fine) bad++
    console.log((fine ? 'ok    ' : 'NO    ') + f + ': let in, ' + Math.round(raw.length / 1024) + ' KB in, ' + Math.round(kept.length / 1024) + ' KB kept, ' + same + (left.length ? ', STILL HOLDS ' + left.join(', ') : ''))
  }
  console.log('second eyes, files: ' + (bad ? bad + ' not as they should be' : 'every file as it should be'))
  if (bad) process.exitCode = 1
})().catch(e => { console.error(e); process.exit(2) })

// A note hidden in a table the picture never uses (a Huffman table with id 3): does the cleaner keep it?
// TURNED ROUND by job 287: the cleaner now keeps only the tables a scan uses. "HELD" = the note is gone and the
// picture still draws the same pixels. Two more hiding places are tried: an unused quantization table, and a
// Huffman table that is defined and then replaced before any scan uses it.
;(async function () {
  await new Promise(r => setTimeout(r, 50))
  const f = fs.readdirSync(dir).filter(n => /^a-.*\.jpg$/.test(n))[0]
  if (!f) return
  const raw = fs.readFileSync(path.join(dir, f)), note = Buffer.from('text me on 555 0199, this is a secret '.padEnd(256, '.'))
  const seg = (marker, body) => Buffer.concat([Buffer.from([0xff, marker, (body.length + 2) >> 8, (body.length + 2) & 255]), body])
  // 256 symbols with long codes (255 of 16 bits, 1 of 15): a valid table that holds 256 bytes of anything
  const counts = Buffer.alloc(16); counts[14] = 1; counts[15] = 255
  const huff = id => seg(0xc4, Buffer.concat([Buffer.from([id]), counts, note]))
  const at = raw.indexOf(Buffer.from([0xff, 0xc0]))
  const ways = {
    'an unused Huffman table (id 3)': Buffer.concat([raw.subarray(0, at), huff(0x13), raw.subarray(at)]),
    'an unused quantization table (id 3)': Buffer.concat([raw.subarray(0, at), seg(0xdb, Buffer.concat([Buffer.from([0x03]), note.subarray(0, 64)])), raw.subarray(at)]),
    'a Huffman table replaced before any scan uses it': (() => { const first = raw.indexOf(Buffer.from([0xff, 0xc4])); return Buffer.concat([raw.subarray(0, first), huff(0x10), raw.subarray(first)]) })(),
  }
  let bad = 0
  for (const name of Object.keys(ways)) {
    const w = world({}); await w.ask('UID-ann', { op: 'join', displayName: 'ann smith', ageOk: true })
    const a = await w.ask('UID-ann', { op: 'issue', title: 'File', kind: 'paper', jpegBase64: ways[name].toString('base64') })
    const kept = a.ok ? Buffer.from(w.store.read('cwArtworks/' + a.artId + '/pic/full').jpeg) : null
    const same = a.ok && Buffer.compare(Buffer.from(pictures.decode(raw).data), Buffer.from(pictures.decode(kept).data)) === 0
    const held = a.ok && !kept.includes('555 0199') && !kept.includes('this is a secret'.slice(0, 8)) && same
    if (!held) bad++
    console.log((held ? 'HELD  ' : 'BROKE ') + 'a note hidden in ' + name + ': ' + (a.ok ? (kept.includes('555 0199') ? 'let in, and the note is KEPT in the stored picture' : 'let in, note dropped') + (same ? ', same pixels' : ', DIFFERENT pixels') : 'refused, ' + a.code))
  }
  if (bad) process.exitCode = 1
})()
