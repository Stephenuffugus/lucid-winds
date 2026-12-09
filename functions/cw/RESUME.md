# RESUME (card app server; THE line is now branch card-workshop-eyes-dec09)
The law is SPEC.md (section 10 at its end lists every place the server differs). Why: NOTES.md. Nothing here is deployed, pushed, or exported from `functions/index.js`.
- [x] job 271: core.js, memstore.js, dev-server.js, shell.js, the rules block, the proof
- [x] job 280: a second pair of eyes, 16 findings, tests in test/second-eyes/
- [x] job 287 (9 Dec): the director's rulings 1 to 7 mended; numbers at the end of NOTES.md.
- [ ] job 309 (9 Dec, from 14:41 UTC): the last doors. Tests in test/doors/ (HELD = mended).
  - [x] 1 no record read from a phone: rules all `if false`; `me`, `artworks`, `cards`, `mine` (CAPS.reads 1,000); test/doors/reads.js
  - [ ] 2 the house count from the bill (500 accounts)   - [ ] 3 decodes rationed   - [ ] 4 request ids with their time
  - [ ] 5 the reviewer reads reports   - [ ] 6 a report says so once   - [ ] 7 orders.js both endings   - [ ] 8 SPEC known limit   - [ ] 9 SPEC and README true
  If core.js changes: `node test/attacks.js`, `node test/random.js --runs 2000`, `node test/breaks.js`, every file in test/second-eyes/ and test/doors/ (each needs CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js).

NEXT: ruling 2 (shell.js house count), then 3, 4; then start the 2,000 runs in the background.
