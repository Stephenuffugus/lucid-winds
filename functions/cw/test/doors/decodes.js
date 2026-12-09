/*
 * Job 309, ruling 3: decoding a picture is the dear step, so it is rationed.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/doors/decodes.js
 * A file the header already says is wrong (not a JPEG, too big on disk, the wrong pixel size) is refused before
 * any decode; and one person can make the server decode at most CAPS.decodes pictures a day (the day's new
 * artworks twice, plus ten). The decoder here is the real one with a counter round it.
 * HELD = the ration holds. BROKE = it does not. Exit 1 if anything broke.
 */
'use strict'
const { blocks, greysFor, b64, world, pictures, dice } = require('../kit.js')
const results = []
const say = (name, held, more) => { results.push(held); console.log((held ? 'HELD  ' : 'BROKE ') + name + (more ? ' (' + more + ')' : '')) }

;(async function () {
  const w = world(), core = w.core, real = w.env
  let decodes = 0
  w.env = label => Object.assign(real(label), { pictures: { decode: b => { decodes++; return pictures.decode(b) }, encode: pictures.encode } })
  const A = 'decoder-ann', B = 'decoder-ben'
  for (const [u, name] of [[A, 'Decoder Ann'], [B, 'Decoder Ben']]) if (!(await w.ask(u, { op: 'join', displayName: name, ageOk: true })).ok) throw new Error('join')
  const pic = b64(blocks(greysFor(Array.from({ length: 64 }, (x, i) => (i * 7) % 3 ? 1 : 0))))
  if (!(await w.ask(B, { op: 'issue', title: 'Fern', kind: 'paper', jpegBase64: pic })).ok) throw new Error('issue')

  // 1. Files the header already refuses: no decode, and none counted.
  decodes = 0
  const png = Buffer.alloc(2000); png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const wrongSize = b64(blocks(greysFor(Array(64).fill(1)), 50, 700, 1050))
  const big = 'A'.repeat(Math.ceil(core.CAPS.pictureBytes / 3) * 4 + 4)
  const codes = []
  for (const f of [png.toString('base64'), wrongSize, big, 'not a picture']) codes.push((await w.ask(A, { op: 'issue', title: 'Header', kind: 'paper', jpegBase64: f })).code)
  const lim0 = w.store.read('cwLimits/' + A + '_20261209') || {}
  say('a file the header refuses (not a JPEG, wrong size, too big) is never decoded and never counted', decodes === 0 && !lim0.decodes && codes.join() === 'picture_bad,picture_size,picture_big,picture_bad', codes.join(', ') + '; decodes ' + decodes)

  // 2. One account sends the same good picture again and again: each is refused ("already a card"), but each
  // used to be decoded first. Now: at most CAPS.decodes a day, then refused before decoding.
  const D = core.CAPS.decodes
  say('the ration is one number in the caps: the day\'s new artworks twice, plus ten', D === 2 * core.CAPS.artworks + 10, 'CAPS.decodes = ' + D + ', CAPS.artworks = ' + core.CAPS.artworks)
  decodes = 0
  let last
  for (let k = 0; k < 120; k++) last = await w.ask(A, { op: 'issue', title: 'Again ' + k, kind: 'paper', jpegBase64: pic })
  const lim = w.store.read('cwLimits/' + A + '_20261209')
  say('one account can make the server decode at most ' + D + ' pictures a day', decodes <= (D || 0) && decodes > 0 && last.code === 'cap',
    '120 tries of a picture that is already a card: ' + decodes + ' decodes; the last answer ' + JSON.stringify(last) + '; the day\'s count ' + (lim && lim.decodes))
  say('its words say it is about pictures', last.code === 'cap' && /picture/i.test(last.words || ''), last.words)

  // 3. An honest artist's day still fits: 20 new artworks, each one decode.
  const C = 'decoder-cat'; await w.ask(C, { op: 'join', displayName: 'Decoder Cat', ageOk: true })
  decodes = 0; let made = 0; const d = dice(309)
  for (let k = 0; k < 20; k++) { const bits = Array.from({ length: 64 }, () => d.int(2)); if ((await w.ask(C, { op: 'issue', title: 'Day ' + k, kind: 'paper', jpegBase64: b64(blocks(greysFor(bits))) })).ok) made++ }
  say('an honest artist\'s 20 new artworks use 20 decodes', decodes === 20 && made === 20, made + ' issued, ' + decodes + ' decodes')

  console.log('job 309, decodes: ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
