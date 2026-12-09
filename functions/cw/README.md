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
- **Read one record:** `GET /read/cwSessions/<sid>` (also `cwUsers/<my uid>`, `cwArtworks/<artId>`, `cwArtworks/<artId>/pic/full`, `cwCards/<cardId>`, `cwTrades/<tradeId>`). 403 is "not for you, or not there". A picture comes as `{jpeg: {base64}}`.
- **List:** `GET /list/cwCards` (my cards), `GET /list/cwUsers/<my uid>/met`, `/blocks`, `/made` (artworks I made). Nothing else can be listed.
- **The clock:** `POST /clock {"add": 61000}` moves it on 61 seconds. **Start over:** `POST /reset`. **A reviewer:** header `x-cw-reviewer: 1`.
- Pages on `localhost` or `127.0.0.1` may call it. On the real server the same body goes to the one callable function `cw`, with `op` inside it, and a phone listens to records instead of asking again.

## Operations
`join {displayName, ageOk}`, `issue {title, medium, kind, jpegBase64, askReview?}`, `addCopy {artId}`, `retire {cardId}`, `showcase {cards}`, `tradeOpen {}`, `tradeJoin {sid, code}`, `tradeTable {sid, cards, rev}`, `tradeConfirm {sid, rev, yes}`, `tradeLeave {sid}`, `report {artId, cardId or sid, reason, words?}`, `block {otherPid, on}`, `removeArtwork {artId}` (reviewer), `leave {}` (call again while it answers `done: false`).
Other people are known by a `pid`, never a uid. Report reasons: unkind, rude, real_person, not_their_art, private_info, other. `thumb` is a JPEG as base64 (150 x 210).

## The files, and the tests
`core.js` every rule, no Firebase, runs in a page too (`window.CWCore`). `memstore.js` a database in memory. `pictures.js` the decoder. `may-read.js` who may read what. `shell.js` the real function.
`node test/attacks.js` (a minute), `node test/random.js --runs 2000` (long), `node test/breaks.js` (takes checks out on purpose), `node test/shell.js`.
