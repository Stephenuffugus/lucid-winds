# Notes: why it is as it is (9 Dec 2026)

## DEPARTS FROM SPEC
(The whole list, with job 287's mends of 9 Dec, is `SPEC.md` section 10. The lines below are job 271's reasons.)
1. **Other people never see a uid. They see a `pid`,** a random name tag (`cwPeople/{pid}` holds the uid; no phone reads it). So `artistUid`, `hostUid`, `guestUid` and `otherUid` in the spec are `artistPid`, `hostPid`, `guestPid`, `otherPid` here. Why: with a uid, the studio's present rules let anyone signed in write into that person's plant game: a friend request, a gift with any words as the sender's name, a reward with any words as the plant's name (`firestore-rules-8.txt`: `friends/.../connections`, `friends/.../inbox`, `gifts`, `pendingRewards`). Cards travel from hand to hand, so a stranger would get the artist's uid, and "no way to message" would be untrue. Cost: one extra database read when a phone reads a table or a trade.
2. **A near repeat is refused only if the drawing itself is close too** (10 bits or fewer), not on the 3 bits alone. Measured on made-up small drawings in the middle of white paper: 572 of 990 pairs of DIFFERENT drawings were within 3 bits, so nearly every small doodle would be refused once a few existed. With the second look: none of the 990. A true copy (saved again, or a screenshot) was at most 6 bits apart there, different drawings at least 17. For a picture that fills the card the second look is the same as the first, so the spec's rule stands. `CAPS.drawingBits = 64` gives the spec's plain rule back.
3. **The transaction object has one more verb, `list`,** used only by `leave`.
4. **The answer to `tradeOpen` is kept in its receipt, so the code is stored there for a day** (it works for 60 seconds, once). Otherwise a phone that lost the answer could not get it again. No phone can read a receipt.
5. **Receipts of someone who leaves are emptied, not deleted.** Deleted, an old `join` arriving late would open a new account (promise 6). The empty slips go with their day.
6. **New small records:** `cwPeople/{pid}`; `cwUsers/{uid}/made/{artId}` (artworks are never listed, so an artist on a new phone who had traded every card away could not find the artwork to add a copy); `cwUsers/{uid}/artists/{pid}` (how "artists collected" is counted).
7. **Memory is 512 MiB, not the smallest there is.** Reading pictures back to back reached 413 MB. And each copy takes one call at a time on a third of a processor, which is what keeps the worst month down.

## Decided here, where the spec was silent
- A card's id is its artwork's id and its number (`<artId>-3`). The same number can not be made twice, because the record would already be there.
- The server makes the thumbnail (150 x 210) itself. A sent one could show something else than the card.
- A picture is cleaned before it is kept: the notes a camera hides in a file (often where it was taken), comments and anything after the end are dropped. The sha is of the cleaned bytes, so a note tucked in does not make a "new" picture. More than 20 passes in one file is refused: a small file could otherwise keep the server busy for a very long time.
- A "no" that wrote nothing keeps no receipt, so the same request may be tried again. A "no" that wrote something (a wrong code counted, cards that left the table) keeps one.
- Refused calls count towards the 600. Over a cap nothing at all is written. `leave` has no cap in the database, and leaving does not reset the day's caps or wash a pause away. (In front of the database, `shell.js` counts every call a person sends: see "The second eyes, mended".)
- A person can be at 4 live tables; opening or joining one cancels their own unused code. Someone who was rude and left the table can still be blocked until the next table. A block closes a table the two share.
- Retired and lost cards lose their holder. Removed ones keep it (the grey marker), lose title and picture, and a card that was already retired or lost stays so: made = held + retired + lost + removed, always.
- `leave` also takes the person's name out of other people's "met" and "blocks" lists, and their tag and name off their old tables. It never deletes the sign-in: the phone can do that itself if the person says so, so this server has no power over a plant game account. Reports stay.
- Names: plain and accented Latin letters only (U+00C0 to U+024F), so no "small capitals" and no look-alike letters from another alphabet. Accents and the kind of gap do not make a name different; nor do a few names like "admin"; a name holding a staff or studio word is refused. Titles may be in any alphabet, with plain signs, no emoji; their look-alike letters are folded to Latin before the word check. The blocked words are few and stored scrambled.
- `counts.made` is cards made, `counts.traded` is cards that moved in trades with this person, `counts.artists` is other artists they ever received a card from.
- A near repeat goes to the reviewer with `issue {..., askReview: true}`.

## OPEN, with the default built
Sealing (`sealed` is false, `addCopy` obeys it, nothing sets it). Cards of a deleted account (lost; their art stays with its holders as "an artist who left"). Who reads reports, and how fast (nobody yet; the groundwork paper found a 48 hour duty in US law). The name. More than 100 (one number in `CAPS`). Whether the "imported" mark is enough (`kind` is kept). Which Firebase project (WIRING.md, part 0).

## The repeat check is a fence, not a wall
It stops the same file and a lazy copy. Cropping, turning, or a mark far from the drawing gets past it. A blank card can be issued once, by one person, ever. A band record remembers the newest 4,000 pictures; small drawings nearly all share the same bands, so after 4,000 of them the oldest are no longer compared. The measurement used drawings made by a program, not real ones.

## The rules, line by line (`firestore-rules-cw-block.txt`). READ, NOT RUN
Every one also has `allow write: if false`: no phone can make, change or delete a card, a count, a table or a cap.

| Record | Who may read | The line | The attack it stops |
|---|---|---|---|
| `cwUsers/{uid}` | that person | `get: request.auth.uid == uid` | looking up someone's name, showcase or tables |
| `.../met`, `blocks`, `made` | that person | `read: ... uid == uid && list in [...]` | seeing whom someone met or blocked |
| `.../artists` | nobody | not in that list | |
| `cwArtworks/{artId}` | signed in, with its id | `get: request.auth != null` (no list) | browsing strangers' art |
| `.../pic/full`, `.../pic/small` | NOBODY (job 287) | `read: if false` | running up the bill by reading a picture again and again: pictures go out only through `picture`, counted |
| `cwCards/{cardId}` | its holder | `get, list: resource.data.holderUid == request.auth.uid` | finding out who holds a card (ids can be guessed from the artwork's, so this line matters) |
| `cwSessions/{sid}` | the two people | `get: cwMine(resource.data)` | watching someone else's table |
| `cwTrades/{tradeId}` | the two people | `get: cwMine(resource.data)` | following a card from hand to hand |
| `cwPeople` | nobody | `read: if false` | turning a name tag into an account |
| `cwNames` | nobody | `read: if false` | finding an account by its name |
| `cwReports` | nobody | `read: if false` (all below it too) | finding out who reported you |
| `cwReceipts` | nobody | `read: if false` | reading a code or an answer |
| `cwLimits`, `cwShas`, `cwBands` | nobody | `read: if false` | |
| `cwBlocks` | nobody | `read: if false` | learning who blocked whom, or the sign-in behind a tag |
| `cwShort` | nobody | `read: if false` | reading the short codes of live tables |

Trades can be read one by one, not listed: no screen in the spec needs the list.

## Attack these first (the weakest places)
1. ~~**Phones reading the database directly:** no cap holds that bill.~~ Pictures: mended (job 287). Records without pictures (artworks, cards, tables) are still read from the phone: small, but uncounted.
2. **The rules have never run.** `cwMine` looks up the caller's profile from inside a rule; try it with a person who has no profile, who left, and with a live listener.
3. **The database in memory is our own.** It was written by the same hands as the core. The real one locks differently (it makes the second one wait instead of running it again) and has not been tried: run two real phones confirming at once before anyone trusts this. The picture cleaner is also hand-written: try it on real files from many phones.

## The proof, as run on 9 Dec 2026 (core.js sha256 d8059b5b4eeb...)
- `random.js --runs 2000 --from 1`: 2,000 of 2,000 runs kept every line of the promise. 803,619 steps, 882,445 saves with the whole store checked after each; 29,246 trades moved 50,077 cards; 190 runs reached card 100; 35,760 repeats answered from their receipt; 80,101 transactions lost a race and ran again. No failing seed. Line 7 (no phone writes) is the rules file: read, not run.
- `attacks.js`: the named attacks 21 of 21, and 16 others. One card on two tables, both confirmed at once, in 280 orders of steps: always one winner.
- `breaks.js`: one check taken out of a copy at a time, 12 of 12 caught. The first: without the second look at who holds each card, seed 4 trades a retired card. In an earlier round two were missed: "you do not have that card" at the table (the second look still stopped the trade; the watcher now checks the table too) and the block's second look (only reachable by force; "a blocked pair" in `attacks.js` does that).
- `shell.js` (the test): the real shell and Firebase packages over a stand-in database. Pictures from the standard JPEG library (plain, progressive, grey, with camera notes) came through with every pixel the same.

## The second eyes, mended (9 Dec 2026, job 287)
The paper: `lw-drafts/ideas-dec08/CARD-WORKSHOP-SECOND-EYES.md`. Each finding's test is in `test/second-eyes/`, turned round.
- **1 the bill (pictures).** Done as ruled. The small picture had to leave the artwork, the cards and the tables too, or it would have stayed a door (12 KB a read). Counting "an ask" and not "a picture" lets a wallet of 60 cards cost 3 asks (20 small ones an ask); the most one person can draw out in a day is 300 x 300 KB = 90 MB. A phone should keep every picture it got. `test/second-eyes/pictures.js`.
- **2 one account and the house.** Done as ruled: 700 a person a day in memory, every call counted; leaving has no shared count at all (100 a person, so one account can not loop it for free). The fence moves: about 29 accounts per copy now fill the house, and new accounts come at 100 an hour from one address (the paper). The next fence is App Check: the owner's. `door.js`.
- **3 request logs.** Ours: a log line holds no body, picture, words or code (`logLine` in `shell.js`, `door.js`). Cloud Run's own request log of every call is the owner's: one log exclusion in the console (the paper says how).
- **4 the shared project's open `poc_*` rules.** The owner's (not in this folder).
- **5 and 6 take-downs.** A table keeps only `{cardId, artId, number}`: the phone reads title and artist from the artwork, which a take-down or `clearName` changes at once. `clearName` is `leave`'s roads, walked with "a removed name" from a list it writes down first (`cwReports/name-<pid>`), because nothing it renames goes away (leave can delete as it goes). The person is paused, as the paper says; the reviewer can un-pause by hand. Where a removed title still is: the reviewer's own records (`cwReports`, the hidden picture record), and receipts for a day. `people.js`.
- **7 the word fence.** As the paper, plus the check with every gap taken out (only for the long blocked words, so "Kill Devil Hills" and "Steamboat" pass). The look-alike table is small and hand-made; it is a fence. `people.js`.
- **8 storage for good.** Tables shrank (3.7 MB a week to 0.1 MB a person). Pictures and review pictures stay for good: a limit for the whole house (500 artworks a day, a stop at 5,000) is the owner's numbers, and a timed clean-up of review pictures needs the reviewer's screen. Left, the owner's. `storage.js` measures it: 9.4 MB kept for good a person a day at the worst.
- **9 a changed body with an old id.** Mended: the receipt keeps a fingerprint (sha256 of the request written with its fields in order); an older receipt with none still answers. `orders.js`.
- **10 the late repeat.** The harmful part is mended: the "done" of a leave is kept 30 days, so a leave that turns up 2 days late can not close the new account. Left: a late repeat of anything else, more than a day later, is done again (an `addCopy` makes one more card the artist asked for). The paper's whole mend puts the phone's time in every request id and refuses old ones; that changes every request the app makes and leans on the phone's clock, so it is left for the app's next round. `orders.js` still shows it.
- **11 a block shed by leaving.** Mended as the paper, with two more: taking a block back removes the account record too, and the blocker's own records go when the blocker leaves. A NEW account sheds a block (another sign-in, nothing ties them): say so if anyone asks. `people.js`.
- **12 a huge body.** Mended twice: the whole request is measured first (450 K signs, depth 8, stopping as soon as it knows), and the report's words and the card lists check their length before anything else. The platform has already read the body into memory before the function runs (Cloud Run takes up to 32 MiB): only a real call can show what that costs. `load.js`.
- **13 small things.** `issuedAt` is the day only. A leaver's tag and name come off their old tables (so a stranger who takes the freed name is never shown there as them). The hidden note: the cleaner keeps only the tables a scan uses, one by one; a quantization table defined twice is refused. STILL POSSIBLE: a few hundred bytes hidden in spare symbols of a table that IS used, or after the last block of a scan; only coding the picture again would close those, which changes the pixels and costs processor time. The rest of 13 is by design. `files.js`, `people.js`.
- **14 two slips.** Both mended: asking for review counts as a report, not an artwork (the 20th near copy can be asked); the review picture is `set`, not `create`. `edges.js`, `storage.js`.
- **15 the buried list.** Mended: no reports of one's own work; one record a person an artwork; `cwReports/art-<artId>` counts the different people (the reviewer's list: most people first). `edges.js`.
- **16 the true artist after a thief's take-down.** Left, the owner's: the one-line mend (delete `cwShas/<sha>` in `removeArtwork`, so the true artist gets "ask us") turns round a line of job 271's own test, which holds on purpose that a taken-down picture stays refused for everyone. Either is safe; it is a choice. `edges.js` still shows it.

### What the app asked for (job 279), built
- A short code beside the long one (`tradeJoin {short}`): 19 signs, 6 long, about 47 million codes. Guessing: ten wrong a day a person, so 1,000 accounts make 10,000 guesses a day; with 100 tables open at a time that finds one about once in 50 days, and the finder only sits down (nothing moves without both yeses, and the host sees them). The code is the record's name (`cwShort/<CODE>`, read by nobody, a day of ttl).
- `ver` on every table, done once for every change in the Desk (so no operation can forget it). `tradeLook` reads the table and the caller's profile (2 reads), writes nothing.
- `leave` answers with words.

### Only a real database, the published rules or a phone can show
Whether the rules really refuse `pic/*` (they were read, not run); whether a refused read is billed; how often the real database says "too much contention" on `leave` and `clearName` (they list tables inside a transaction); whether App Check is needed (how fast accounts come); what Cloud Run's request log costs; whether the phone's own cache keeps a taken-down picture (it must drop a `gone` one).

## The proof after job 287, as run on 9 Dec 2026 (core.js sha256 7d4c62fe8b83...)
- `random.js`: 2,000 of 2,000 runs kept every line of the promise. Runs 1 to 400 in one job (it reported "400 runs, 0 failed" and was then stopped by the box's time limit for a background job), runs 401 to 2,000 in another: 1,600 of 1,600, 641,462 steps, 712,230 saves with the whole store checked after each, 22,316 trades moved 38,176 cards, 155 runs reached card 100, 28,203 repeats answered from their receipt, 63,280 transactions lost a race and ran again, 582 names cleared. The random runs now also join by short code and clear names.
- `attacks.js`: 21 of 21 named, 16 of 16 others. `breaks.js`: 12 of 12 caught (two of its search lines follow the code: the block now reads four records, the receipt line gained `READS` and `body`).
- `test/shell.js`: NOT RUN (it needs the real Firebase packages, not on this box); its leave line follows ruling 2. Its checks of the rules text were run by hand: 16 blocks, every one `allow write: if false`, every collection the core touches has a rule.
- `test/second-eyes/`: pictures 5 of 5, app-needs 8 of 8 (the test server on port 8984 included), people 5 of 5, edges 2 of 2 (finding 16 still shown: left), door 4 of 4, files 11 files same pixels and 3 of 3 hiding places, load 2 of 2, storage runs, orders 20 held and 1 broke (finding 10's late addCopy: left). Two of the orders races (the last yes against leaving, and against retiring) reached only one ending in 80 orders this time; the promise held in every one.

