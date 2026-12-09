# The card app's server (working title "Card Workshop")
Who holds which numbered card, and how cards change hands. The law is `SPEC.md`. Why things are as they are: `NOTES.md`.
Not deployed, not exported: `WIRING.md` says how, when the owner wants it.

## The test server (for whoever builds the app)
```
npm install --prefix /tmp/cw-jpeg jpeg-js@0.4.4                  # once, the picture decoder
CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node functions/cw/dev-server.js 8983 --test
```
- **Ask for something:** `POST /op/<operation>` with a JSON body and the header `x-cw-uid: anyone-you-like`. Every body needs a fresh `requestId` (8 to 64 letters, numbers or `-`); keep the same one when you try again after a lost answer.
  `curl -H 'x-cw-uid: ann' -d '{"requestId":"first-try-1","displayName":"Ann","ageOk":true}' http://127.0.0.1:8983/op/join`
- **The answer** is `{ok: true, ...}` or `{ok: false, code, words}`. Show `words` to the person; decide by `code`. `GET` never changes anything.
- **Read one record:** `GET /read/cwSessions/<sid>` (also `cwUsers/<my uid>`, `cwArtworks/<artId>`, `cwCards/<cardId>`, `cwTrades/<tradeId>`). 403 is "not for you, or not there". **Pictures are never read this way** (403): ask `POST /op/picture`.
- **Follow a table:** `GET /read/cwSessions/<sid>?ver=<the ver you have>` answers `{unchanged: true, ver}` (a few bytes) while nothing changed, else the whole table. Or `POST /op/tradeLook {sid, ver}` (the same through the door the real server has).
- **List:** `GET /list/cwCards` (my cards), `GET /list/cwUsers/<my uid>/met`, `/blocks`, `/made` (artworks I made). Nothing else can be listed.
- **The clock:** `POST /clock {"add": 61000}` moves it on 61 seconds. **Start over:** `POST /reset`. **A reviewer:** header `x-cw-reviewer: 1`.
- Pages on `localhost` or `127.0.0.1` may call it. On the real server the same body goes to the one callable function `cw`, with `op` inside it, and a phone listens to records instead of asking again.

## Operations
`join {displayName, ageOk}`, `issue {title, medium, kind, jpegBase64, askReview?}`, `addCopy {artId}`, `retire {cardId}`, `showcase {cards}`, `tradeOpen {}`, `tradeJoin {sid, code}` or `tradeJoin {short}`, `tradeTable {sid, cards, rev}`, `tradeConfirm {sid, rev, yes}`, `tradeLeave {sid}`, `tradeLook {sid, ver?}`, `picture {artId}` or `picture {artIds}`, `report {artId, cardId or sid, reason, words?}`, `block {otherPid, on}`, `removeArtwork {artId}` (reviewer), `clearName {pid}` (reviewer; call again while `done: false`), `leave {}` (call again while it answers `done: false`).
Other people are known by a `pid`, never a uid. Report reasons: unkind, rude, real_person, not_their_art, private_info, other. A picture comes as base64 JPEG: the big one 750 x 1050, a small one 150 x 210.

## What changed for the app (9 Dec 2026, job 287: the second eyes mended)
Build the app's next round from this list. Every answer still is `{ok: true, ...}` or `{ok: false, code, words}`.
**New operations**
- `picture {artId}` answers `{artId, jpeg}` (the big picture, base64), or `art_removed`. `picture {artIds: [up to 20]}` answers `{small: [{artId, jpeg} or {artId, gone: true}]}`. One ask (one big, or up to 20 small) is one of 300 a person a day: **keep every picture you got on the phone**, they never change; a `gone` one was taken down, drop it. No picture is in any record any more, and reading `.../pic/...` is refused.
- `tradeLook {sid, ver}` answers `{unchanged: true, ver}` while the table is as you have it, else `{ver, side, table, now}`; `table` holds `hostPid, guestPid, hostName, guestName, state, joinBy, idleBy, rev, sides, show, confirm, left, tradeId`. Keep the `ver` and send it back. It writes nothing and does not count in your 600 calls (it has 3,000 a day of its own on the real server). On the test server `GET /read/cwSessions/<sid>?ver=N` does the same.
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
- A report of the same artwork by the same person replaces their earlier one (no new line for the reviewer).
- A near copy can be sent for review even after the day's 20 artworks (it counts as a report).
- Old tables show `someone who left` for a person who left, and `a removed name` for a cleared one.

## The files, and the tests
`core.js` every rule, no Firebase, runs in a page too (`window.CWCore`). `memstore.js` a database in memory. `pictures.js` the decoder. `may-read.js` who may read what. `shell.js` the real function.
`node test/attacks.js` (a minute), `node test/random.js --runs 2000` (long), `node test/breaks.js` (takes checks out on purpose), `node test/shell.js` (needs the real Firebase packages).
`test/second-eyes/` holds job 280's attacks, each turned round by job 287 (it prints HELD when the mend holds), plus `pictures.js` and `app-needs.js`. How to run them: the top of each file.
