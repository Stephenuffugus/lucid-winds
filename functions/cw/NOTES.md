# Notes: why it is as it is (9 Dec 2026)

## DEPARTS FROM SPEC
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
- Refused calls count towards the 600. Over a cap nothing at all is written. `leave` has no personal cap, and leaving does not reset the day's caps or wash a pause away.
- A person can be at 4 live tables; opening or joining one cancels their own unused code. Someone who was rude and left the table can still be blocked until the next table. A block closes a table the two share.
- Retired and lost cards lose their holder. Removed ones keep it (the grey marker), lose title and picture, and a card that was already retired or lost stays so: made = held + retired + lost + removed, always.
- `leave` also takes the person's name out of other people's "met" and "blocks" lists. It never deletes the sign-in: the phone can do that itself if the person says so, so this server has no power over a plant game account. Old tables keep the name up to 7 days. Reports stay.
- Names: Latin letters only for now, so no look-alike letters from another alphabet (one line in `checkName`). Accents and the kind of gap do not make a name different; nor do a few names like "admin". Titles may be in any alphabet, with plain signs, no emoji. The blocked words are few and stored scrambled.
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
| `.../pic/full` | the same, unless taken down | `get: ... resource.data.hidden == false` | still seeing a removed picture |
| `cwCards/{cardId}` | its holder | `get, list: resource.data.holderUid == request.auth.uid` | finding out who holds a card (ids can be guessed from the artwork's, so this line matters) |
| `cwSessions/{sid}` | the two people | `get: cwMine(resource.data)` | watching someone else's table |
| `cwTrades/{tradeId}` | the two people | `get: cwMine(resource.data)` | following a card from hand to hand |
| `cwPeople` | nobody | `read: if false` | turning a name tag into an account |
| `cwNames` | nobody | `read: if false` | finding an account by its name |
| `cwReports` | nobody | `read: if false` (all below it too) | finding out who reported you |
| `cwReceipts` | nobody | `read: if false` | reading a code or an answer |
| `cwLimits`, `cwShas`, `cwBands` | nobody | `read: if false` | |

Trades can be read one by one, not listed: no screen in the spec needs the list.

## Attack these first (the weakest places)
1. **Phones reading the database directly:** no cap holds that bill (WIRING.md, the last part).
2. **The rules have never run.** `cwMine` looks up the caller's profile from inside a rule; try it with a person who has no profile, who left, and with a live listener.
3. **The database in memory is our own.** It was written by the same hands as the core. The real one locks differently (it makes the second one wait instead of running it again) and has not been tried: run two real phones confirming at once before anyone trusts this. The picture cleaner is also hand-written: try it on real files from many phones.

## The proof, as run on 9 Dec 2026 (core.js sha256 d8059b5b4eeb...)
- `random.js --runs 2000 --from 1`: 2,000 of 2,000 runs kept every line of the promise. 803,619 steps, 882,445 saves with the whole store checked after each; 29,246 trades moved 50,077 cards; 190 runs reached card 100; 35,760 repeats answered from their receipt; 80,101 transactions lost a race and ran again. No failing seed. Line 7 (no phone writes) is the rules file: read, not run.
- `attacks.js`: the named attacks 21 of 21, and 16 others. One card on two tables, both confirmed at once, in 280 orders of steps: always one winner.
- `breaks.js`: one check taken out of a copy at a time, 12 of 12 caught. The first: without the second look at who holds each card, seed 4 trades a retired card. In an earlier round two were missed: "you do not have that card" at the table (the second look still stopped the trade; the watcher now checks the table too) and the block's second look (only reachable by force; "a blocked pair" in `attacks.js` does that).
- `shell.js` (the test): the real shell and Firebase packages over a stand-in database. Pictures from the standard JPEG library (plain, progressive, grey, with camera notes) came through with every pixel the same.
