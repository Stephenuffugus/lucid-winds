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
})().catch(e => { console.error(e); process.exit(2) })

// A note hidden in a table the picture never uses (a Huffman table with id 3): does the cleaner keep it?
;(async function () {
  await new Promise(r => setTimeout(r, 50))
  const f = fs.readdirSync(dir).filter(n => /^a-.*\.jpg$/.test(n))[0]
  if (!f) return
  const raw = fs.readFileSync(path.join(dir, f)), note = Buffer.from('text me on 555 0199, this is a secret '.padEnd(256, '.'))
  // 256 symbols with long codes (255 of 16 bits, 1 of 15): a valid table that holds 256 bytes of anything
  const counts = Buffer.alloc(16); counts[14] = 1; counts[15] = 255
  const body = Buffer.concat([Buffer.from([0x13]), counts, note]), seg = Buffer.concat([Buffer.from([0xff, 0xc4, (body.length + 2) >> 8, (body.length + 2) & 255]), body])
  const at = raw.indexOf(Buffer.from([0xff, 0xc0])), hidden = Buffer.concat([raw.subarray(0, at), seg, raw.subarray(at)])
  const w = world({}); await w.ask('UID-ann', { op: 'join', displayName: 'ann smith', ageOk: true })
  const a = await w.ask('UID-ann', { op: 'issue', title: 'File', kind: 'paper', jpegBase64: hidden.toString('base64') })
  const kept = a.ok ? Buffer.from(w.store.read('cwArtworks/' + a.artId + '/pic/full').jpeg) : null
  console.log('a note hidden in an unused table: ' + (a.ok ? (kept.includes('555 0199') ? 'let in, and the note is KEPT in the stored picture (every holder can dig it out)' : 'let in, note dropped') : 'refused, ' + a.code))
})()
