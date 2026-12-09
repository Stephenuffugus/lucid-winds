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
Paste `firestore-rules-cw-block.txt` (repository root) into the present rules file, after the `cwRooms` block and before `POC DATA`, then publish in the console as always. Keep a copy of what was there. **Not run yet:** run it in the emulator first.
`cwRooms` is another game's (Pop N Lock) and stays as it is.

## 3. Timed clean-up and indexes (in the Firestore console)
- **Time-to-live**, field `ttl`, for the collection groups `cwReceipts` (a day), `cwLimits` (3 days), `cwSessions` (7 days). Without it they pile up, and a person's name stays on old tables.
- **Indexes the lists need:** "my cards" (`cwCards` where `holderUid` is me) and the clean-up list (`cwReceipts` where `uid` is me) use the automatic ones. Only if the app sorts my cards by newest on the server: `cwCards`, `holderUid` ascending, `since` descending.
- **Switch automatic indexing off** for these fields (they work without this, but cost room and time): `thumb` in `cwArtworks` and `cwCards`; `sides`, `show`, `left` in `cwSessions`; `answer` in `cwReceipts`; `list` in `cwBands`; `jpeg` in the group `pic`; `ttl` everywhere.

## 4. The reviewer
Give one account the custom claim `cwReviewer: true`. Reports are in `cwReports`. `removeArtwork {artId}` takes a picture away from every phone at once; the picture itself stays in its record for the owner. A report with the reason `not_a_copy` is someone saying "my picture is not a copy": set its `state` to `kept` and the same person's same picture goes through. To pause a person: `status: "suspended"` in `cwUsers`.

## 5. The worst a month can cost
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

### What no cap here holds
**Phones reading the database directly.** The spec lets any signed-in person read an artwork and its picture (up to 300 KB) by its id. A script could fetch one picture over and over: 1,000 GB sent out is about $120, and a steady gigabit for a day is about 10,800 GB, over $1,000. No setting in this folder stops that, and a budget alert only sends an email.
The cure is the paper's "one door": the rules refuse every read and the function answers reads, counted per person. `may-read.js` already holds the same "who may read what" in JavaScript, so it is a small job. **Do it before strangers are let in.**
