/*
 * Job 309, ruling 2: no small group can close the house.
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/doors/house.js
 * The shell keeps a count for the whole house in each running copy's memory (it stops a bill). After the mend:
 * no set of fewer than 500 accounts, each inside its own day's allowance, gets a stranger refused; 500 do (so the
 * count still stops the bill); one account alone never can; leaving is never refused by it.
 * Each attacking call is the cheapest there is: a request the core refuses before it reads anything.
 * HELD = the door held. BROKE = the attack worked. Exit 1 if anything broke.
 */
'use strict'
const { shell, makeStore, standIn } = require('./stand-in.js')
const { blocks, greysFor, b64, rid } = require('../kit.js')
const results = []
const say = (name, held, more) => { results.push(held); console.log((held ? 'HELD  ' : 'BROKE ') + name + (more ? ' (' + more + ')' : '')) }
const T = shell.forTests, house = T.house
const id = (tag) => rid ? rid(Date.now(), tag) : tag

;(async function () {
  const store = makeStore(), db = standIn(store); let n = 0
  const ask = (uid, data) => T.answer({ auth: { uid, token: {} }, data: Object.assign({ requestId: id('house-' + String(++n).padStart(8, '0')) }, data) }, db)
  const junk = (uid, op) => T.answer({ auth: { uid, token: {} }, data: op === 'tradeLook' ? { op, requestId: id('look-junk-00000'), sid: 'not-a-table' } : { op, requestId: 'bad_id' } }, db)
  const fresh = () => { house.calls = 0; house.looks = 0; house.over.clear(); house.per.clear() }
  if (!(await ask('stranger', { op: 'join', displayName: 'Stranger Sam', ageOk: true })).ok) throw new Error('no join')
  const art = await ask('stranger', { op: 'issue', title: 'Moth', kind: 'paper', jpegBase64: b64(blocks(greysFor(Array.from({ length: 64 }, (x, i) => i % 2)))) })
  if (!art.ok) throw new Error('no issue ' + JSON.stringify(art))

  // a group of accounts, each sending its whole day's allowance in one lane; then the stranger asks in that lane
  async function group (size, op, allowance) {
    fresh()
    for (let a = 0; a < size; a++) for (let k = 0; k < allowance; k++) await junk('crowd-' + a, op)
    return op === 'tradeLook' ? ask('stranger', { op: 'me' }) : ask('stranger', { op: 'addCopy', artId: art.artId })
  }
  const PC = T.PERSON_CALLS_A_DAY, PL = T.PERSON_LOOKS_A_DAY
  if (!PC || !PL) throw new Error('the shell does not say a person\'s day in each lane')
  const c499 = await group(499, 'addCopy', PC)
  say('499 accounts, each inside its own day of calls, can not get a stranger refused', c499.ok === true, 'house ' + house.calls + ' of ' + T.HOUSE_CALLS_A_DAY + '; the stranger: ' + (c499.ok ? 'copy ' + c499.number : JSON.stringify(c499)))
  const c500 = await group(500, 'addCopy', PC)
  say('500 accounts do fill the house (so the count still stops the bill)', c500.ok === false && c500.code === 'cap', 'house ' + house.calls)
  const l499 = await group(499, 'tradeLook', PL)
  say('499 accounts, each inside its own day of looks, can not get a stranger refused a look', l499.ok === true, 'looks ' + house.looks + ' of ' + T.HOUSE_LOOKS_A_DAY)
  const l500 = await group(500, 'tradeLook', PL)
  say('500 accounts do fill the looks', l500.ok === false && l500.code === 'cap', 'looks ' + house.looks)

  // one account alone, as hard as it can, in both lanes
  fresh()
  for (let k = 0; k < 3 * PC; k++) await junk('alone', 'addCopy')
  for (let k = 0; k < 3 * PL; k++) await junk('alone', 'tradeLook')
  const s1 = await ask('stranger', { op: 'addCopy', artId: art.artId }), s2 = await ask('stranger', { op: 'me' })
  say('one account alone never closes the house (finding 2 stays mended)', s1.ok && s2.ok, 'it counted ' + house.calls + ' calls and ' + house.looks + ' looks')

  // a full house never refuses leaving
  fresh(); house.calls = T.HOUSE_CALLS_A_DAY; house.looks = T.HOUSE_LOOKS_A_DAY
  const refused = await ask('stranger', { op: 'addCopy', artId: art.artId }), gone = await ask('stranger', { op: 'leave' })
  say('a full house still lets a person leave for good', refused.code === 'cap' && gone.ok && gone.done === true, gone.words)

  console.log('job 309, the house: ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
})().catch(e => { console.error(e); process.exit(2) })
