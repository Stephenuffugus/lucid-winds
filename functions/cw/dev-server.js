/*
 * A test server for the app's builders: the real core over a database in memory. Nothing is kept when it stops.
 *   node functions/cw/dev-server.js 8983 --test
 * Who is calling is simply believed (the x-cw-uid header). That is why it will not start without --test,
 * answers only this machine, and must never be put on the internet. README.md says how to call it.
 */
'use strict'
const http = require('http'), crypto = require('crypto')
const core = require('./core.js'), makeStore = require('./memstore.js'), pictures = require('./pictures.js'), mayRead = require('./may-read.js')

const port = Number(process.argv[2])
if (!process.argv.includes('--test') || !Number.isInteger(port)) {
  console.error('This server believes anyone about who they are, so it is for tests only.\nStart it with: node dev-server.js 8983 --test')
  process.exit(1)
}
let store = makeStore(), moved = 0
const now = () => Date.now() + moved
const env = { run: f => store.run(f), now, random: n => new Uint8Array(crypto.randomBytes(n)), pictures }
const local = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/
const plain = v => JSON.parse(JSON.stringify(v, (k, x) => x instanceof Uint8Array ? { base64: core.toBase64(x) } : x))

// What a phone may list: its own cards, and the small lists under its own profile. Nothing else.
function listFor (uid, coll) {
  if (coll === 'cwCards') return store.rows(coll).filter(r => r.data.holderUid === uid)
  if (['met', 'blocks', 'made'].some(n => coll === 'cwUsers/' + uid + '/' + n)) return store.rows(coll)
  return null
}
http.createServer(async function (q, a) {
  const origin = q.headers.origin, url = new URL(q.url, 'http://localhost'), path = decodeURIComponent(url.pathname).slice(1)
  const send = (status, body) => { a.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); a.end(JSON.stringify(body)) }
  if (origin) {
    if (!local.test(origin)) return send(403, { error: 'only pages on this machine' })
    a.setHeader('access-control-allow-origin', origin); a.setHeader('vary', 'origin')
    a.setHeader('access-control-allow-headers', 'content-type, x-cw-uid, x-cw-reviewer'); a.setHeader('access-control-allow-methods', 'GET, POST')
  }
  if (q.method === 'OPTIONS') { a.writeHead(204); return a.end() }
  const uid = q.headers['x-cw-uid'] || ''
  try {
    if (q.method === 'GET' && path.startsWith('read/')) {
      const p = path.slice(5), ver = url.searchParams.get('ver')
      if (!mayRead(store.read, uid, p)) return send(403, { error: 'not for you, or not there' })
      // following a table: ?ver=<the ver you have> answers {unchanged: true} while nothing changed (a few bytes)
      if (ver !== null && /^cwSessions\/[^/]+$/.test(p) && Number(ver) === (store.read(p).ver || 1)) return send(200, { unchanged: true, ver: Number(ver) })
      return send(200, plain(store.read(p)))
    }
    if (q.method === 'GET' && path.startsWith('list/')) { const rows = uid && listFor(uid, path.slice(5)); return rows ? send(200, plain(rows)) : send(403, { error: 'not for you' }) }
    if (q.method !== 'POST') return send(404, { error: 'no such address' })
    const parts = []; let size = 0
    for await (const p of q) { size += p.length; if (size > 2e6) return send(413, { error: 'too much' }); parts.push(p) }
    const body = parts.length ? JSON.parse(Buffer.concat(parts).toString('utf8')) : {}
    if (path === 'clock') { moved += Number(body.add) || 0; return send(200, { now: now() }) }
    if (path === 'reset') { store = makeStore(); moved = 0; return send(200, {}) }
    if (path.startsWith('op/')) return send(200, await core.handle(env, { uid, reviewer: q.headers['x-cw-reviewer'] === '1' }, Object.assign({}, body, { op: path.slice(3) })))
    send(404, { error: 'no such address' })
  } catch (e) { console.error(e); send(500, { ok: false, code: 'try_again', words: core.SAY.try_again }) }
}).listen(port, '127.0.0.1', () => console.log('card test server on http://127.0.0.1:' + port + ' (in memory, for tests)'))
