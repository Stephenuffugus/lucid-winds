# RESUME (card app server; THE line is now branch card-workshop-eyes-dec09)
The law is SPEC.md (section 10 at its end lists every place the server differs). Why: NOTES.md. Nothing here is deployed, pushed, or exported from `functions/index.js`.
- [x] job 271: core.js, memstore.js, dev-server.js, shell.js, the rules block, the proof
- [x] job 280: a second pair of eyes, 16 findings, tests in test/second-eyes/
- [x] job 287 (9 Dec): the director's rulings 1 to 7 mended.
- [x] job 309 (9 Dec, 14:41 to 15:45 UTC): the last doors, nine rulings, a commit each; tests in test/doors/ (HELD = mended). See NOTES.md "The last doors" and "The proof after job 309".
  1 no record read from a phone (me, artworks, cards, mine); 2 the house is 500 people's day a lane; 3 decodes 50 a day; 4 request ids with their time (finding 10 whole); 5 the reviewer's reports and closeReport; 6 a report says so once; 7 orders.js reaches both endings; 8 the known limit in SPEC; 9 SPEC, README, NOTES, WIRING true.
- [x] the proof: random.js 2,000 of 2,000 twice (ruling 4's core, then the final one), attacks 21 + 16, breaks 12 of 12, every doors and second-eyes test. test/shell.js not run (no Firebase packages).
If core.js changes: `node test/attacks.js`, `node test/random.js --runs 2000`, `node test/breaks.js`, every file in test/second-eyes/ and test/doors/ (each with CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js).

Test server for the app's builder (from /tmp/lw-cw-eyes, after `npm install --prefix /tmp/cw-jpeg jpeg-js@0.4.4` once):
`CW_JPEG=/tmp/cw-jpeg/node_modules/jpeg-js node functions/cw/dev-server.js 8984 --test`

NEXT: the app's builder works from README.md "What changed for the app (job 309)" (request ids first); the rules in the emulator, once; the owner's calls (NOTES "The last doors": findings 3/4 console, 8, 16, how long trades and reports are kept); the choice in WIRING.md part 0.
