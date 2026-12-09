/*
 * Job 309, ruling 5: a reviewer can read reports (job 305: "nobody can READ a report but in the database console").
 *   CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node test/doors/reviewer.js
 *   reports {after?}                 open reports, newest first, 20 a page: the artwork's id, title and artist as
 *                                    stored, the reasons, how many different people, first and last; never who
 *   closeReport {artId, outcome}     taken_down, name_cleared or no_action
 * Reviewer only (the cwReviewer mark the server already reads; no new way to become one); a reviewer's reads are
 * counted; anyone else gets the plain refusal. HELD = it holds. BROKE = it does not. Exit 1 if anything broke.
 */
'use strict'
const { blocks, greysFor, b64, world, dice } = require('../kit.js')
const results = []
const say = (name, held, more) => { results.push(held); console.log((held ? 'HELD  ' : 'BROKE ') + name + (more ? ' (' + more + ')' : '')) }
const yes = a => { if (!a.ok) throw new Error('expected ok: ' + JSON.stringify(a)); return a }

;(async function () {
  const w = world(), core = w.core, R = 'the-reviewer', d = dice(3095)
  const rev = (req) => w.ask(R, req, { reviewer: true })
  if (core.OPS.indexOf('reports') < 0 || core.OPS.indexOf('closeReport') < 0) { say('a reviewer can list and close reports', false, 'no such operations: ' + JSON.stringify(core.OPS)); return finish() }
  // an artist with 25 artworks; people who hold a copy of each report them, a different number of people each
  const ARTS = ['artist-ana', 'artist-bea']                 // two artists: 20 new artworks a day each
  yes(await w.ask(ARTS[0], { op: 'join', displayName: 'Ana Draws', ageOk: true })); yes(await w.ask(ARTS[1], { op: 'join', displayName: 'Bea Draws', ageOk: true }))
  const people = []; for (let p = 0; p < 8; p++) { const u = 'reporter-' + p; people.push(u); yes(await w.ask(u, { op: 'join', displayName: 'Reporter ' + p, ageOk: true })) }
  const arts = []
  for (let k = 0; k < 25; k++) {
    w.time += 1000
    const ART = ARTS[k % 2]
    const a = yes(await w.ask(ART, { op: 'issue', title: 'Drawing ' + k, kind: 'paper', jpegBase64: b64(blocks(greysFor(Array.from({ length: 64 }, () => d.int(2))))) }))
    arts.push(a)
    const by = k % 4 + 1                                       // 1 to 4 different people
    for (let p = 0; p < by; p++) {
      const who = people[(k + p) % 8]                            // (20 reports a day each)
      const c = yes(await w.ask(ART, { op: 'addCopy', artId: a.artId }))
      const t = yes(await w.ask(ART, { op: 'tradeOpen' })); yes(await w.ask(who, { op: 'tradeJoin', sid: t.sid, code: t.code }))
      yes(await w.ask(ART, { op: 'tradeTable', sid: t.sid, cards: [c.cardId], rev: 1 })); yes(await w.ask(ART, { op: 'tradeConfirm', sid: t.sid, rev: 2, yes: true })); yes(await w.ask(who, { op: 'tradeConfirm', sid: t.sid, rev: 2, yes: true }))
      w.time += 1000
      yes(await w.ask(who, { op: 'report', artId: a.artId, cardId: c.cardId, reason: p % 2 ? 'rude' : 'not_their_art', words: 'secret words of ' + who }))
    }
  }
  // 1. anyone else: the plain refusal
  const notR = [await w.ask(people[0], { op: 'reports' }), await w.ask(ARTS[0], { op: 'closeReport', artId: arts[0].artId, outcome: 'no_action' })]
  say('anyone but a reviewer gets the plain refusal, for both', notR.every(a => a.code === 'not_reviewer'), notR.map(a => a.words).join(' / '))
  // 2. the list: newest first, 20 a page, the right numbers, never who
  const lim0 = (w.store.read('cwLimits/' + R + '_20261209') || {}).reads || 0
  const p1 = yes(await rev({ op: 'reports' })), p2 = yes(await rev({ op: 'reports', after: p1.next }))
  const all = p1.reports.concat(p2.reports), lasts = all.map(r => r.last)
  const text = JSON.stringify(all)
  say('open reports come newest first, 20 a page, each once', p1.reports.length === 20 && p2.reports.length === 5 && p2.next === null && new Set(all.map(r => r.artId)).size === 25 && lasts.every((x, i) => !i || lasts[i - 1] >= x),
    'pages of ' + p1.reports.length + ' and ' + p2.reports.length)
  const k7 = all.find(r => r.artId === arts[7].artId)
  say('each with the artwork\'s id, title and artist, the reasons, how many different people, first and last',
    k7 && k7.title === 'Drawing 7' && k7.artistName === 'Bea Draws' && k7.people === 4 && k7.reasons.rude === 2 && k7.reasons.not_their_art === 2 && k7.first < k7.last, JSON.stringify(k7))
  say('and never who', !people.some(u => text.includes(u)) && !text.includes('secret words') && !text.includes(w.store.read('cwUsers/' + people[0]).pid), 'no sign-in, no name tag, no words')
  const lim1 = w.store.read('cwLimits/' + R + '_20261209').reads
  say('a reviewer\'s reads are counted', lim1 === lim0 + 2, 'reads ' + lim0 + ' -> ' + lim1)
  // 3. closing: taken down (after the take-down), name cleared (after the name is cleared), no action
  const early = await rev({ op: 'closeReport', artId: arts[3].artId, outcome: 'taken_down' })
  yes(await rev({ op: 'removeArtwork', artId: arts[3].artId }))
  const c1 = yes(await rev({ op: 'closeReport', artId: arts[3].artId, outcome: 'taken_down' }))
  const c2 = yes(await rev({ op: 'closeReport', artId: arts[5].artId, outcome: 'no_action' }))
  const notCleared = await rev({ op: 'closeReport', artId: arts[6].artId, outcome: 'name_cleared' })
  let cl; do { cl = yes(await rev({ op: 'clearName', pid: w.store.read('cwUsers/' + ARTS[0]).pid })) } while (!cl.done)
  const c3 = yes(await rev({ op: 'closeReport', artId: arts[6].artId, outcome: 'name_cleared' }))
  const after = yes(await rev({ op: 'reports' })), left = after.reports.concat(after.next ? yes(await rev({ op: 'reports', after: after.next })).reports : [])
  say('a closed report leaves the list; "taken down" and "name cleared" only once they are true',
    early.code === 'not_taken_down' && notCleared.code === 'name_not_cleared' && [c1, c2, c3].every(c => typeof c.words === 'string') && left.length === 22 && !left.some(r => [3, 5, 6].some(k => r.artId === arts[k].artId)) &&
    w.store.read('cwReports/art-' + arts[5].artId).state === 'no_action',
    'before: ' + early.code + ', ' + notCleared.code + '; after: ' + left.length + ' left; "' + c1.words + '"')
  // 4. someone new reports a closed one: it is back on the list
  const back = people[0], ART = ARTS[1]
  const card = w.store.rows('cwCards').find(r => r.data.artId === arts[5].artId && r.data.holderUid === ART)
  if (card) {
    const t = yes(await w.ask(ART, { op: 'tradeOpen' })); yes(await w.ask(back, { op: 'tradeJoin', sid: t.sid, code: t.code }))
    yes(await w.ask(ART, { op: 'tradeTable', sid: t.sid, cards: [card.id], rev: 1 })); yes(await w.ask(ART, { op: 'tradeConfirm', sid: t.sid, rev: 2, yes: true })); yes(await w.ask(back, { op: 'tradeConfirm', sid: t.sid, rev: 2, yes: true }))
  }
  w.time += 1000
  yes(await w.ask(back, { op: 'report', artId: arts[5].artId, cardId: card ? card.id : arts[5].cardId, reason: 'unkind' }))
  const top = yes(await rev({ op: 'reports' })).reports[0]
  say('a closed report someone new reports is back on top of the list', top.artId === arts[5].artId && top.people === 3, JSON.stringify(top))
  finish()
})().catch(e => { console.error(e); process.exit(2) })
function finish () {
  console.log('job 309, the reviewer: ' + results.filter(Boolean).length + ' of ' + results.length + ' held')
  process.exit(results.every(Boolean) ? 0 : 1)
}
