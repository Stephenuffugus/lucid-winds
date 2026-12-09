# Card Workshop, Phase 2 ("own and trade"): the rules of ownership

Written by the director, 9 Dec 2026, from the owner's design (`CARD-WORKSHOP-design-concept-v0.1.md`, beside this file) and his decisions of 8 Dec. This page is the law for every Phase 2 builder. Where it says OPEN, the owner has not decided: build the stated default so that the other answer is a small change, and never ship the open thing as if it were decided. "Card Workshop" is a working title only.

## 1. The promise (what must be true whatever a phone does)
1. A card has exactly one holder, or it is finished (retired, lost, removed). Never two holders, never none while it is "held".
2. Only the server makes a card. Only the artist of an artwork can ask for one. Never more than 100 cards for one artwork.
3. A card's number is given once, in the order made (1, 2, 3 ...), never reused, never changed. Number 1 is the Original.
4. A card changes holder in exactly one way: a trade that BOTH people confirmed while looking at the SAME table. All cards of a trade move together or none moves.
5. Nobody can learn who holds a card, except its holder. Counts are for everyone who can see the card.
6. A request sent twice does the thing once.
7. No phone can write any of this. A phone asks; the server decides and writes.

## 2. Where it lives (the director's pick; the groundwork paper may change it)
- The studio's existing Firebase project (the one the plant game uses): its sign-in (email and password), its database, its server functions. A person who already has a Lucid Winds account uses it; nobody needs a second account. The card app's records are separate collections, all named `cw...`. Nothing of the plant game's data is read or written, and no Sunbeam is touched.
- ONE server function, `cw`, called with `{op, requestId, ...}`. One function means one warm copy and one place for limits. Settings: at most 2 copies running at once, 20 seconds, the smallest memory that works. Those caps are the spending limit: say in the notes what the worst month can cost with them.
- Pictures are kept IN the database for now: one picture per artwork (all copies share it), as its own record, plus a small thumbnail. No separate file store in the first version (one service fewer to pay for, to secure and to explain). Behind one small module, so it can move later.

## 3. Records (collection, who may read; NO client ever writes any of them except where said)
- `cwUsers/{uid}`: displayName, nameLower, ageOk (true), joinedAt, status (active, suspended, deleted), showcase (up to 9 card ids), counts (made, traded, artists). Read: the user himself. Other people see a display name only where the server copies it (a trade table, a card's artist line).
- `cwNames/{nameLower}`: uid. Makes display names unique. Read: nobody.
- `cwArtworks/{artId}`: artistUid, artistName, title, medium, kind (paper, studio, imported), thumb (small JPEG, under 12 KB), made (cards made so far, 1 to 100), retired, lost, removed (counts), status (live, removed), sealed (false; see OPEN), issuedAt, sha (of the picture's bytes), fp (64 bit picture fingerprint). Read: any signed-in person who has its id (get, never list). Ids are long random strings.
- `cwArtworks/{artId}/pic/full`: the picture, a JPEG of exactly 750 x 1050, at most 300 KB. Read: as the artwork.
- `cwCards/{cardId}`: artId, number, holderUid, status (held, retired, lost, removed), since (when the present holder got it), trades (how many times it changed hands), plus a copy of what a wallet row needs (title, artistName, thumb, made-so-far is NOT copied: read it from the artwork). Read: ONLY the holder (get and a list "where holderUid is me").
- `cwSessions/{sid}`: one trade table. hostUid, guestUid, codeHash, state (open, joined, done, cancelled, expired), joinBy (60 s after opening), idleBy (10 min after the last change), rev (a counter), sides `{host: [...], guest: [...]}` where each entry is a server-made COPY of what both may see (cardId, artId, number, title, artistName, thumb), names of both people, each one's showcase copies, confirm `{host: rev or null, guest: rev or null}`, tradeId when done. Read: the two people in it, nobody else.
- `cwTrades/{tradeId}`: hostUid, guestUid, the card ids each way, time. Read: the two people. This is each card's history; it is never shown with names to anyone else.
- `cwUsers/{uid}/met/{otherUid}`: the other's display name, last trade time, count. Read: the user. A record, not a contact: there is no way to message.
- `cwUsers/{uid}/blocks/{otherUid}`: read: the user.
- `cwReports/{id}`: what was reported (artId, cardId), by whom, the reason (one of a short list, plus up to 200 letters), the session if any, time, state (open, kept, removed). Read: nobody from a phone.
- `cwReceipts/{uid}_{requestId}`: the stored answer to a request, kept 24 hours. Read: nobody.
- `cwLimits/{uid}_{day}`: today's counts for the caps below. Read: nobody.
- `cwShas/{sha}` and `cwBands/{n}_{bits}`: the repeat check (section 6). Read: nobody.
Rules file: every `cw` collection denies every client write. Reads exactly as above. The builder writes the rules as a block to ADD to the studio's present rules file, as a new file beside it; the owner deploys rules by hand.

## 4. The operations (each is one all-or-nothing database transaction; each needs a signed-in caller; each takes a `requestId` made by the phone and answers a repeat from its receipt)
- `join {displayName, ageOk}`: makes the profile. Name: 3 to 20 letters, digits, spaces, `_` or `-`; unique without regard to case; nothing that looks like an email, a phone number or a web address; not on the small blocked-words list. `ageOk` false: nothing is written, the answer is "not offered". (The age question itself is asked on the phone BEFORE any account is made: a neutral "What year were you born?" and month; no hint; a "no" is remembered on the device so the question is not simply asked again. Only the yes is stored, never the date.)
- `issue {title, medium, kind, jpegBase64}`: needs a profile. The server checks the bytes ARE a JPEG of 750 x 1050 and at most 300 KB (decode it; never trust a header), makes its own thumbnail or checks the sent one the same way, computes sha and fingerprint ITSELF, runs the repeat check, then writes the artwork (made 1), the picture, card number 1 (held by the artist) and the check records. Title 1 to 40 letters, same word rules as names.
- `addCopy {artId}`: caller is the artist; artwork live, not sealed, made under 100. Card number made+1, held by the artist; made goes up by one. (The artist may do this after trading the original away.)
- `retire {cardId}`: caller holds it and it is held. Status retired, the artwork's retired count up by one. Shown to the person with one plain warning first; no undo.
- `tradeOpen {}`: makes a session with a fresh code: 128 random bits from the server's secure source. Only the code's hash is stored. An older open session of the same host is cancelled. Answer: sid and code. The phone shows them as a QR code of the app's own address with `#t=<sid>.<code>`, so any phone's camera can open it; the app shows a new code by itself when 60 s pass.
- `tradeJoin {sid, code}`: state open, before joinBy, caller is not the host, the code's hash matches (compare in constant time), both profiles active, neither blocks the other. Then: guest set, state joined, codeHash erased (a code works once). Five wrong codes on one session cancel it.
- `tradeTable {sid, cards, rev}`: caller is in the session, state joined, `rev` is the present one (else "the table changed": the phone reloads). Up to 9 cards; every one held by the caller and "held"; no card that is on another joined session's table of the same caller. The caller's side is replaced, rev goes up by one, BOTH confirmations are erased. An empty side is allowed: that makes a gift.
- `tradeConfirm {sid, rev, yes}`: caller confirms (or takes back) the table at exactly this rev. When both have confirmed the same rev, the SAME transaction does the trade: it reads every card on the table again; each must still be held by its side's person; both people still active and not blocking; at least one card on the table. Then every card gets its new holder, `since`, trades+1; the trade record is written; both "met" records; counts; the session is done. If any check fails nothing moves, the bad cards are taken off the table, rev goes up, confirmations are erased, and both phones are told which cards left.
- `tradeLeave {sid}`: either person; state cancelled. Nothing moves.
- `report {artId, cardId?, sid?, reason, words?}`: caller holds a card of that artwork, or it is on the table of a session he is in. Writes a report. Nothing else happens by itself (the owner decided: review by report only).
- `block {otherUid, on}`: only someone in the caller's "met" list or his present session.
- `showcase {cards}`: up to 9, all held by the caller.
- `removeArtwork {artId}` (the reviewer only, by an admin mark on the account): artwork removed, every card of it removed and counted; they stay in wallets as a grey "removed" marker.
- `leave {}` (delete my account): OPEN, default as the design proposes: his held cards become lost (counted on each artwork), his artworks stay for those who hold copies with the artist line "an artist who left", his profile, name, met, blocks and receipts are erased, his sign-in is deleted only if he says so (it is also his Lucid Winds account).
Caps per person per day (one place in the code): 20 artworks, 200 copies, 60 trade sessions opened, 120 joins tried, 20 reports, 600 calls in all. Over a cap: a plain "come back tomorrow", nothing written.

## 5. What the number reads
Front: "No. 3". Back: "3 of 5 made", and when it applies "1 retired", "1 lost", "1 removed". Number 1 also says "Original". (OPEN in the design: "3 of 3" against "No. 3". The default here keeps the number true for ever and puts the growing total on the back.)

## 6. The same picture cannot be issued twice
- Exact repeat: `cwShas/{sha}` is created in the issue transaction; if it exists the issue is refused ("this picture is already a card").
- Near repeat (a screenshot, a re-save): the 64 bit fingerprint is a difference hash of the picture shrunk to 9 x 8 greys, computed by the SERVER from the decoded picture. It is cut into four 16 bit bands; each band is a record `cwBands/{n}_{bits}` listing artwork ids. Two fingerprints that differ in 3 bits or fewer always share a whole band, so the check reads the four band records, compares full fingerprints, and refuses at 3 bits or fewer. Write the false-alarm risk in the notes (two different plain drawings on white paper may be close): when refused as a near repeat the person may send it to review rather than be stopped for ever (a report of kind "not a copy").
- This is a fence against lazy copying, not a wall: say so in the app's words nowhere, and in the notes plainly.

## 7. OPEN, with the default built
- Sealing an edition (a promise of no more copies): the field `sealed` exists and `addCopy` obeys it; no screen and no operation sets it until the owner decides.
- Cards of a deleted account: default "lost", as above.
- Who reads reports and how fast: no screen yet; reports are readable in the database console; the removal operation exists. The app's words promise nothing about speed.
- The name. Runs above 100 for a benefit. Whether an Imported mark on the back is enough.

## 8. How it is proved (no emulator on this box)
- The whole of sections 4 to 6 is ONE plain module with no Firebase in it: it takes a small "transaction" object (get, create, set, update, delete), a clock and a random source. The server function is a thin shell round it; so is the test server.
- Tests in node against an in-memory store that behaves like the real one where it matters (a transaction sees one snapshot; a second transaction that read a record the first changed is run again).
- **The promise is tested as properties, not examples:** thousands of random runs of many people doing every operation in any order, honest and cheating (other people's cards, old revs, repeated request ids, a used code, a late code, a blocked partner, 101 copies, two tables holding one card, confirm then change then confirm). After EVERY step: each line of section 1 is checked over the whole store. A failing run prints its seed and its steps.
- The rules file is read line by line against section 3 in the notes; its run in the emulator happens once, later, alone on the box, on the director's word.

## 9. What Phase 2 does not have
Sets, events, class mode, prints by post, anything for children, any message between people, any public page, any list of other people's cards, any selling, any fee.
