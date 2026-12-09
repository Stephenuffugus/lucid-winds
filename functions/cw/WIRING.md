# Putting it live (nothing here has been done)

## 0. First, one choice for the owner
The spec puts the cards in the plant game's Firebase project. The groundwork paper (9 Dec) argues for a new project of their own, with every read going through the function too. What was found while building agrees with it; see "What no cap here holds" below. Nothing in `core.js` changes either way.

## 1. The function
Add one line at the end of `functions/index.js`:
```js
export { cw } from './cw/shell.js'
```
Then, from the repository root: `firebase deploy --only functions:cw` (only this one). Until that line is there, a deploy of the other functions carries these files up but makes no function of them. `jpeg-js` 0.4.4 is already in `functions/package.json` and the lock file.

Every cold start loads all of `functions/index.js` (about 1.2 seconds of a whole processor, so 3 to 4 seconds on a third of one). If that feels slow at a table, give the cards their own function group (`codebase` in `firebase.json`).

## 2. The rules
Paste `firestore-rules-cw-block.txt` (repository root) into the present rules file, after the `cwRooms` block and before `POC DATA`, then publish in the console as always. Keep a copy of what was there. **Not run yet:** run it in the emulator first. Since job 309 every line refuses every read and every write: a phone reaches nothing of the card app but the function (so no listener works either; the app follows a table with `tradeLook`).
`cwRooms` is another game's (Pop N Lock) and stays as it is.

## 3. Timed clean-up and indexes (in the Firestore console)
- **Time-to-live**, field `ttl`, for the collection groups `cwReceipts` (a day; a leave's own "done" a month), `cwLimits` (3 days), `cwSessions` (7 days), `cwShort` (a day). The time is in each record's `ttl`. Without it they pile up.
- **Indexes the lists need:** "my cards" (`cwCards` where `holderUid` is me), the clean-up list (`cwReceipts` where `uid` is me), a leaver's and a cleared name's tables (`cwSessions` where `hostPid` / `guestPid` is the tag) and blocks (`cwBlocks` where `blocker`, `of` or `key` is ...) all use the automatic ones: **keep those fields indexed**, or leaving fails with "try again" for ever. Only if the app sorts my cards by newest on the server: `cwCards`, `holderUid` ascending, `since` descending.
- **Job 309's two lists:** `mine` pages "my cards" (`cwCards` where `holderUid` is me) and my own lists in the order of their ids; that should need no new index (only a real database can say). The reviewer's `reports` asks `cwReports` ordered by `openLast` newest first, then by id: if the database asks for an index the first time (it answers with a link that makes it), make it: `cwReports`, `openLast` descending, `__name__` descending. Keep `openLast` indexed.
- **Switch automatic indexing off** for these fields (they work without this, but cost room and time): `sides`, `show`, `left` in `cwSessions`; `answer` and `body` in `cwReceipts`; `list` in `cwBands`; `jpeg` in the group `pic`; `made`, `met`, `blockers`, `tables` in `cwReports` (a clearName's notes); `ttl` everywhere.

## 4. The reviewer
Give one account the custom claim `cwReviewer: true`. Reports: ask `reports {after?}` (the open ones, newest first, 20 a page, never who) and close each with `closeReport {artId, outcome}` (job 309). They are also in `cwReports` in the console. `removeArtwork {artId}` takes a picture away from every phone at once; the picture itself stays in its record for the owner. A report with the reason `not_a_copy` is someone saying "my picture is not a copy": set its `state` to `kept` and the same person's same picture goes through. To pause a person: `status: "suspended"` in `cwUsers`. A rude name: `clearName {pid}` (the pid is on the report's table or artwork); it pauses the person too, and its notes are `cwReports/name-<pid>`. A "not a copy" ask (`cwReports/same-<sha>`) is not in that list: find those in the console.

## 5. The worst a month can cost
**The table just below is job 271's and 287's, with a house of 20,000 calls a copy. Job 309 made the house 25 times bigger (ruling 2): the worst day now is in "The house, sized from the bill" at the end of this part, and that is the number to use.**

Prices read on Google's pages, 9 Dec 2026. Database prices are doubled here in case the project is in the dearer "multi-region" place.

| | The most there can be | Sum | A month |
|---|---|---|---|
| Two copies running day and night | 2 x 1/3 processor x 2,592,000 s = 1,728,000 | x $0.000024 | $41 |
| Their memory | 2 x 0.5 GiB x 2,592,000 s = 2,592,000 | x $0.0000025 | $6 |
| Calls, if someone hammers the door all month | a refused call takes about 15 ms (a guess): 133 a second = 345 million | x $0.40 a million | $138 |
| Database, under the house cap | 2 x 20,000 calls a day x 30 = 1.2 million; the fullest trade (18 cards, two full showcases) is 6 calls, about 110 reads and 62 writes | 22 million reads x $0.06 and 12.4 million writes x $0.18, each per 100,000 | $35 |
| **Worst month through the function** | | | **about $220** |

That is a flood that never stops for 30 days. **Ordinary use is cents:** the groundwork paper works out $0.04 a month at 1,000 people and about $3 at 10,000.
- The "house cap" is kept in each copy's memory. A fresh copy starts counting again, so the database line could be a few times higher.
- Google's new spend cap on functions ($10 is the paper's number) would stop all but the database line. In the plant game's project it would stop payments and Sunbeams too.

### Pictures now go out through the function (job 287, the second eyes' finding 1)
The rules refuse every picture read; `picture` hands them out, 300 asks a person a day, at most 300 KB an ask. Through the house cap that adds at most 2 copies x 20,000 asks x 300 KB = 12 GB a day sent out, about **$43 a month** more at $0.12 a GB, to the $220 above. `tradeLook` (following a table) has its own count: at most 200,000 a copy a day, 2 reads each, about **$35 a month** more if both copies were full of it all month (reads at the doubled price, plus the calls). **Worst month through the function: about $300.**
~~What no cap here holds now: phones reading the records that are left straight from the database, uncounted (about $50 a day at 1,000 reads a second).~~ Closed by job 309, below.

### No record is read from a phone at all (job 309, ruling 1)
The rules refuse every read of every `cw` record. What the app read straight from the database (its profile, artworks, one card, its card list, its met, blocks and made lists) is asked at the door: `me`, `artworks` (up to 20 a ask), `cards` (up to 20), `mine` (50 a page). Each ask is one of 1,000 a person a day (`CAPS.reads`), apart from the 600 calls. Tables were already `tradeLook`, pictures `picture`.
- **Before:** one script reading one artwork at 1,000 reads a second for a day: 86,400,000 reads x $0.06 per 100,000 = **$52 a day**, and nothing counted it.
- **After, through the function:** the dearest read ask is a full page of `mine`: 1 read of the day's count + 50 records + 1 write of the count = 51 reads and 1 write = 51 x $0.0000006 + $0.0000018 = $0.0000324. A person's whole day of them: 1,000 x $0.0000324 = **$0.03**. All of them together are held by the house's count of looks (ruling 2 below sizes it): the worst day is in the table of ruling 2.
- **After, straight from the database:** $0 if a refused read is free. If the database bills a refused read as one read (Google's pages do not say it plainly; only the first real bill shows it), the same script still costs $52 a day and no rule can stop it: only App Check, or the cards in a project of their own (part 0).
**Two steps that are the owner's** (the second eyes paper says how): a log exclusion for this function's Cloud Run request logs (every call is logged, refused ones too), and closing the `poc_*` rules of the shared project.

### The house, sized from the bill (job 309, ruling 2)
The house count stops a bill, and it must not let a small group shut strangers out. So each lane's house is 500 people's day: no group of fewer than 500 accounts, each inside its own day, can get a stranger refused (`test/doors/house.js`: 499 accounts can not, 500 can, one alone never, and leaving is never refused). Per copy, in memory:

| Lane | One person's day | The house (500 people) | What is in it |
|---|---|---|---|
| calls | 700 | 350,000 | everything that writes, and `picture` |
| looks | 4,000 | 2,000,000 | `tradeLook`, `me`, `artworks`, `cards`, `mine`, `reports` |
| leave | 100 | none | leaving is never refused by a shared count |

**The worst day it lets through**, with both copies' houses full all day (it takes 1,000 accounts working all day; prices as above, the database's doubled):
- Calls: 2 x 350,000 = 700,000. The database, as this part already reckons it (the fullest trade: 110 reads and 62 writes in 6 calls, so 18.3 reads and 10.3 writes a call): 700,000 x (18.3 x $0.0000006 + 10.3 x $0.0000018) = 700,000 x $0.0000296 = **$20.72**.
- Pictures sent out: at most 300 of a person's 600 database calls are picture asks, so at most half the calls: 350,000 x 300 KB = 105 GB x $0.12 = **$12.60**.
- Looks: 2 x 2,000,000 = 4,000,000. One person's day of them: at most 1,000 read asks the database answers (the dearest: 21 reads and 1 write = $0.0000144, so $0.0144) and 3,000 more at 2 reads or fewer (6,000 x $0.0000006 = $0.0036): $0.018. 1,000 people's days: **$18.00**.
- Calls to the function: 4,700,000 x $0.40 a million = **$1.88**. The two copies running all day: ($41 + $6) / 30 = **$1.57**.
- **Worst day: about $55** ($20.72 + $12.60 + $18.00 + $1.88 + $1.57 = $54.77); a month of it, every day, about $1,640. Before job 309 the worst day through the function was about $10 and the reads straight from the database added $52 that nothing counted: about $62 a day.
- **Three copies** (a new version rolling out beside the old, or the platform starting one more for a moment): each counts on its own, so 500 accounts are still needed to fill any one, and while three run the worst day is half as much again (about $80). A copy that starts again forgets its counts: a fence, not a wall.
- Not in these sums: Cloud Run's own request log of every call (finding 3, the owner's console) and what is stored for good (finding 8, the owner's numbers).
