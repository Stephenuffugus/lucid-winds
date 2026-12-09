# RESUME (card app server; THE line is now branch card-workshop-eyes-dec09)
The law is SPEC.md (section 10 at its end lists every place the server differs). Why: NOTES.md. Nothing here is deployed, pushed, or exported from `functions/index.js`.
- [x] job 271: core.js, memstore.js, dev-server.js, shell.js, the rules block, the proof
- [x] job 280: a second pair of eyes, 16 findings, tests in test/second-eyes/
- [x] job 287 (9 Dec): the director's rulings 1 to 7 mended; numbers at the end of NOTES.md.
- [ ] job 309 (9 Dec, from 14:41 UTC): the last doors. Tests in test/doors/ (HELD = mended).
  - [x] 1 no record read from a phone: rules all `if false`; `me`, `artworks`, `cards`, `mine` (CAPS.reads 1,000); test/doors/reads.js
  - [x] 2 the house: each lane 500 people's day (350,000 calls, 2,000,000 looks a copy); test/doors/house.js; the bill in WIRING.md part 5
  - [x] 3 decodes: header first (no decode), then CAPS.decodes 50 a person a day (2 x 20 + 10), counted even on a no; cap answers say what is over (`about`); test/doors/decodes.js
  - [x] 4 request ids: `<ms base 36>-<8 to 54 signs>`, good from 1 h ahead to 1 day old; request_id / request_old / request_clock (with `now`); receipts kept to the id's end; test/doors/ids.js; orders.js late addCopy HELD; README "The request id" with two worked examples
  - [x] 5 reviewer: `reports {after?}` (open, newest first, 20 a page, never who; counted as reads) and `closeReport {artId, outcome}`; test/doors/reviewer.js
  - [x] 6 a report: first answers words; the same person again (any copy of the artwork) `already: true` with words, spends nothing; the cap says it is about reports; test/doors/reports.js; edges.js follows (the first words stay)   - [x] 7 orders.js: the first two orders of every race chosen on purpose (one whole, then the other, both ways); the two races must reach (moved) and (stayed): 1 and 79 of 80 each
  - [x] 8 SPEC section 10 item 9: the known limit (a few hundred hidden bytes nobody is shown)
  - [x] 9 SPEC section 10, README (job 309's dated part first), NOTES "The last doors", WIRING parts 2 to 5 made true
  - [ ] the proof: random.js 2,000 (first run on ruling 4's core in /tmp/job309/random.log; again after 5 and 6), breaks.js, every doors and second-eyes test; numbers into NOTES "The proof after job 309"
  If core.js changes: `node test/attacks.js`, `node test/random.js --runs 2000`, `node test/breaks.js`, every file in test/second-eyes/ and test/doors/ (each needs CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js).

NEXT: the proof. First 2,000 runs on ruling 4's core (75e0c1666) in /tmp/job309/random.log; then `node test/random.js --runs 2000` again on the final core (5 and 6 touch report; the runs now also ask cards, mine, artworks, reports, closeReport), then `node test/breaks.js`; numbers into NOTES "The proof after job 309". Test server: `CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node functions/cw/dev-server.js 8984 --test` from /tmp/lw-cw-eyes. then start the 2,000 runs in the background.
