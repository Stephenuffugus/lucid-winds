# The card app's server (working title "Card Workshop")
Who holds which numbered card, and how cards change hands. The law is `SPEC.md`. Why things are as they are: `NOTES.md`.
Not deployed, not exported: `WIRING.md` says how, when the owner wants it.

## The test server (for whoever builds the app)
```
npm install --prefix /tmp/cw-jpeg jpeg-js@0.4.4                  # once, the picture decoder
CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node functions/cw/dev-server.js 8984 --test
```
(From the root of a worktree with `functions` in it. It answers only this machine, and keeps nothing when it stops.)
- **Ask for something:** `POST /op/<operation>` with a JSON body and the header `x-cw-uid: anyone-you-like`. Every body needs a fresh `requestId` in the shape below ("The request id"); keep the same one when you try again after a lost answer.
  `curl -H 'x-cw-uid: ann' -d '{"requestId":"'$(node -p 'Date.now().toString(36)')'-firsttry1","displayName":"Ann","ageOk":true}' http://127.0.0.1:8984/op/join`
- **The answer** is `{ok: true, ...}` or `{ok: false, code, words}`. Show `words` to the person; decide by `code`.
- **Nothing is read straight from the database** (job 309), here or on the real server: `GET /read/...` and `GET /list/...` answer 403. Read through the door: `me`, `artworks`, `cards`, `mine`, `tradeLook`, `picture` (below).
- **The clock:** `POST /clock {"add": 61000}` moves it on 61 seconds (then make request ids from the server's time: see "The request id"). **Start over:** `POST /reset`. **A reviewer:** header `x-cw-reviewer: 1`.
- Pages on `localhost` or `127.0.0.1` may call it. On the real server the same body goes to the one callable function `cw`, with `op` inside it. A phone can not listen to records there either (the rules refuse every read): it follows a table with `tradeLook`.

## The request id (job 309: every request, every operation; the old shape is refused)
A request id says when it was made, and is good for one day. The server refuses an old one without having kept it, so a request that arrives late can never be done a second time after its receipt is gone.
- **Shape:** `<time>-<rest>`. `<time>` is the time it was made, in milliseconds since 1970, written in base 36 with small letters (`Date.now().toString(36)`, 8 signs until the year 2059). `<rest>` is 8 to 54 random letters, digits or `-` (no `_`). The whole id is at most 64 signs.
- **Good** from one hour before its time until one day after it. Older: `request_old`. More than an hour ahead: `request_clock`. Not this shape: `request_id`. Each comes with words, and the first two with `now`, the server's time in milliseconds. Nothing at all was read or done.
- **The phone's clock:** keep `offset` (start at 0). Make each id from `Date.now() + offset`. When an answer is `request_clock` or `request_old` and carries `now`, set `offset = now - Date.now()`.
- **After `request_clock`:** that id was never done (it was never good yet), so ask again at once with a NEW id made with the new offset.
- **After `request_old`:** the asking is over a day old. It may or may not have been done the first time, and the server will not say. Do not ask again with a new id by itself: drop the asking, read what is true now (`mine`, `me`, `tradeLook`), and let the person decide. (The app already never sends an id older than 20 hours.)
- **A retry after a lost answer** keeps the SAME id (and the same body), as before. A look (`picture`, `tradeLook`, `me`, `artworks`, `cards`, `mine`, `reports`) has no receipt: give each one a fresh id.

**Worked example 1, a phone with the right time.** At 15:00:00 UTC on 9 Dec 2026 (at 1796828400000 ms) the phone makes the id `mxg98io0-k3Vq9TzW2pLx` (`1796828400000` in base 36 is `mxg98io0`; the rest is 12 random signs). The server takes it until 15:00:00 UTC on 10 Dec. If the answer is lost, the same body goes again with the same id; the server answers from its receipt, which it keeps until at least that time.

**Worked example 2, a phone whose clock is 3 hours fast.** The server's time is 15:00:00 UTC; the phone's clock reads 1796839200000 (18:00), so its first id is `mxgfo000-Hq7rT2mWx9Za`. The answer: `{ok: false, code: 'request_clock', words: 'The clock on this device looks wrong. ...', now: 1796828400000}`. The app sets `offset = 1796828400000 - 1796839200000 = -10800000` and asks again a second later with a new id made from `Date.now() + offset`, that is at 1796828401000 ms: `mxg98jfs-p4Nc8VbK2wQe`. That one is taken.

## Operations
Doing: `join {displayName, ageOk}`, `issue {title, medium, kind, jpegBase64, askReview?}`, `addCopy {artId}`, `retire {cardId}`, `showcase {cards}`, `tradeOpen {}`, `tradeJoin {sid, code}` or `tradeJoin {short}`, `tradeTable {sid, cards, rev}`, `tradeConfirm {sid, rev, yes}`, `tradeLeave {sid}`, `report {artId, cardId or sid, reason, words?}`, `block {otherPid, on}`, `leave {}` (call again while it answers `done: false`).
Reading (nothing written but the day's count; give each a fresh request id): `me {}`, `artworks {artIds}`, `cards {cardIds}`, `mine {list, after?}`, `tradeLook {sid, ver?}`, `picture {artId}` or `picture {artIds}`.
The reviewer only: `reports {after?}`, `closeReport {artId, outcome}`, `removeArtwork {artId}`, `clearName {pid}` (call again while `done: false`).
Other people are known by a `pid`, never a uid. Report reasons: unkind, rude, real_person, not_their_art, private_info, other. A picture comes as base64 JPEG: the big one 750 x 1050, a small one 150 x 210.

## What changed for the app (9 Dec 2026, job 309: the last doors closed)
Build the app's next round from this list, in this order. It comes on top of job 287's list below (where the two disagree, this one is true). Every answer still is `{ok: true, ...}` or `{ok: false, code, words}`.
**1. A new request id, on every request (nothing works without it)**
- The shape, the clock offset and the two worked examples are in "The request id" above. The old ids (`req-...`, a random text) are now refused: `request_id`, "This app needs an update. Please reload it."
- New answers: `request_old` (over a day old; with `now`): drop that asking and read what is true now; `request_clock` (more than an hour ahead; with `now`): set the offset and ask again at once with a new id.
**2. Every read goes through the door (the rules refuse all reads from a phone, on the real server too)**
| What the app read before | Ask now | Answer |
|---|---|---|
| `cwUsers/<me>` (`Desk.me`) | `me {}` | `{me: <the profile as stored> or null}` (null: no profile, or gone) |
| `cwArtworks/<artId>` (`Arts`) | `artworks {artIds: [1 to 20]}` | `{artworks: [<the artwork as stored, with artId> or {artId, missing: true}]}` |
| `cwCards/<cardId>` (the wallet) | `cards {cardIds: [1 to 20]}` | `{cards: [<the card, with cardId> or {cardId, missing: true}]}`: a card you do not hold is `missing`, just like one that is not there |
| list `cwCards` | `mine {list: 'cards', after?}` | `{list, rows: [{id, data}], next}`: 20 a page; send `next` back as `after` until it is `null` |
| list `cwUsers/<me>/met`, `/blocks`, `/made` | `mine {list: 'met'}`, `'blocks'`, `'made'` | the same |
| `cwSessions/<sid>` | `tradeLook {sid, ver}` | as before (job 287) |
| `.../pic/...` | `picture` | as before (job 287) |
- These asks are counted: 1,000 a person a day (`reads`), apart from the 600 calls; `tradeLook` and these share 4,000 a day at the door. Used up: `cap` with `about: 'reads'` and its own words. So: **ask for up to 20 artworks in ONE ask**, keep what you read for the sitting, and re-read a table's artworks about every 30 seconds (not every 6: that alone is 600 asks an hour).
- `cwTrades` was never read by the app and can no longer be read at all.
**3. Changed answers**
- A day's count used up is still `code: 'cap'`; it now carries `about` (`reports`, `reads` or `decodes`) and words that say what is over, e.g. "That is all the reports you can send today. You can send more tomorrow." Show the words. Without `about` the words are the old general ones.
- `report`: the first answers `{ok: true, words: 'Thank you. Your report is in.'}`. The same person reporting the same artwork again (the same card, another copy of it, or from a table) answers `{ok: true, already: true, words: 'You already reported this card. Thank you. It is in.'}`, spends none of the 20 and changes nothing: show the words and stop offering Report for that artwork. (Job 287's "a second report replaces the first" is no longer so: the first stays.)
- `issue` can answer `cap` with `about: 'decodes'` ("That is all the new pictures we can look at today."): one person's pictures the server decodes are 50 a day, counted even when the answer is no. A file whose header is wrong (not a JPEG, too big, the wrong size) is refused as before and is not counted.
**4. The reviewer reads reports (reviewer only; anyone else: `not_reviewer`)**
- `reports {after?}` answers `{reports: [{artId, title, artistName, artStatus, reasons, people, first, last}], next}`: the open reports, newest first, 20 a page; `reasons` is how many gave each reason, `people` how many DIFFERENT people. Never who. Send `next` back as `after`. Counted as a read.
- `closeReport {artId, outcome}`, outcome `taken_down` (take the card down first: `removeArtwork`; else `not_taken_down`), `name_cleared` (clear the artist's name first: `clearName`; else `name_not_cleared`) or `no_action`. Answers `{artId, outcome, words: 'Done. It is off the list.'}`; `no_report` if there is none. Someone new reporting it later puts it back on the list.
**5. The test server**
- Port 8984. `GET /read/...` and `GET /list/...` are gone (403). Everything is `POST /op/...` with a request id in the new shape.

## What changed for the app (9 Dec 2026, job 287: the second eyes mended)
(Job 309, above, changed some of this: every read is now through the door, request ids have a new shape, a second report no longer replaces the first. Where they disagree, job 309's list is true.)
Build the app's next round from this list. Every answer still is `{ok: true, ...}` or `{ok: false, code, words}`.
**New operations**
- `picture {artId}` answers `{artId, jpeg}` (the big picture, base64), or `art_removed`. `picture {artIds: [up to 20]}` answers `{small: [{artId, jpeg} or {artId, gone: true}]}`. One ask (one big, or up to 20 small) is one of 300 a person a day: **keep every picture you got on the phone**, they never change; a `gone` one was taken down, drop it. No picture is in any record any more, and reading `.../pic/...` is refused.
- `tradeLook {sid, ver}` answers `{unchanged: true, ver}` while the table is as you have it, else `{ver, side, table, now}`; `table` holds `hostPid, guestPid, hostName, guestName, state, joinBy, idleBy, rev, sides, show, confirm, left, tradeId`. Keep the `ver` and send it back. It writes nothing and does not count in your 600 calls (it has its own count at the door; since job 309 shared with the read asks, 4,000 a day).
- `tradeJoin {short}`: the 6 signs the host's phone shows (small letters, spaces and a dash are fine; signs `CDFHJKMNPRTVWXY3479`). Show it as `ABC DEF` under the code picture. Wrong: `code_bad`; ten wrong in a day: `typing_closed` ("Scan the code picture instead."); late: `code_old`; already used: `code_used`.
- `clearName {pid}` (reviewer only): answers `{done, words}`.
**Changed answers and records**
- `tradeOpen` also answers `short`.
- A card on a table (`sides`, `show`) is only `{cardId, artId, number}`, and `left` entries are `{cardId, artId, side, number}`. **For the title and the artist's name read the artwork** (`cwArtworks/<artId>`: one read each, they change only on a take-down or a cleared name); for the picture ask `picture`. A taken-down artwork says `Removed card`.
- Cards and artworks have no `thumb` any more; cards still carry `title` and `artistName` for the wallet.
- A table has `ver` (moves on every change); `rev` still moves only when cards move, and is still what `tradeTable` and `tradeConfirm` need.
- `leave` answers `{done, words}`: "Your account here is closed." or "Still closing your account. Please wait a moment."
- A request sent again with the same `requestId` but another body or operation is refused (`bad_request`): a retry must send exactly what it sent before; anything new needs a new id.
- New refusals: `report_own` (an artist reporting their own card), `typing_closed`, `not_there` (clearName). `words_blocked` now also for names with staff or studio words ("Sky Wolf Team", "Admin").
- Names: plain and accented Latin letters, digits, spaces, `_` and `-` (no other alphabets in names; titles may use any).
- ~~A report of the same artwork by the same person replaces their earlier one~~ (job 309: the first stays; again answers `already: true`).
- A near copy can be sent for review even after the day's 20 artworks (it counts as a report).
- Old tables show `someone who left` for a person who left, and `a removed name` for a cleared one.

## The files, and the tests
`core.js` every rule, no Firebase, runs in a page too (`window.CWCore`). `memstore.js` a database in memory. `pictures.js` the decoder. `may-read.js` who may read what. `shell.js` the real function.
`node test/attacks.js` (a minute), `node test/random.js --runs 2000` (long), `node test/breaks.js` (takes checks out on purpose), `node test/shell.js` (needs the real Firebase packages).
`test/second-eyes/` holds job 280's attacks, each turned round by job 287 (it prints HELD when the mend holds), plus `pictures.js` and `app-needs.js`. How to run them: the top of each file.
`test/doors/` holds job 309's: `reads.js`, `house.js`, `decodes.js`, `ids.js`, `reviewer.js`, `reports.js` (HELD = the door holds). `may-read.js` now has two answers: straight from the database (never) and `throughDoor` (what the read asks hand a person; the watcher checks promise 5 against it).
