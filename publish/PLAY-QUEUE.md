# The Play queue, 13 Nov 2026 (after Shutterbug, Sixfold and Dewball)

Push Bandit's Box next: it is the only game outside the Play titles that passes every Play gate today, offline included, and it is a phone toy by nature.
Then Whistlestop, Doohickey and Strata: each fails one gate only (no privacy page of its own), reached play from a cold start with no page errors, and looks finished on a phone.
The one thing almost every game lacks is its own privacy page; a single template copied per game would move nine games to green in an hour.

How this was made. "Ran" means a command or a headless phone sized browser (412 x 915) did it tonight and I looked at the picture. "Read" means taken from the code or the repo. Nothing in any game, kit or script was changed.

## Already in the Play Console, so not in this queue

Read: lucidwinds.com/.well-known/assetlinks.json (fetched tonight) carries signing fingerprints for Flock the World, TUMBLE, Pixel Petri, Hues, Jimothy and OriVex (the petalvex folder), and store/ftw-play notes FTW and Pixel Petri went live in Sep and Oct. Shutterbug, Sixfold and Dewball have kits and are ahead of this list. I did not check the Console state of any of these.

## The gates, the whole catalogue (ran)

The static gates of scripts/twa_ready.mjs (no Stripe, portal exit guarded, no ads, no analytics, no sign in wall, manifest, service worker, own privacy page) plus its manifest check were run for all 150 satellites with an index page. 9 pass all of them, 9 fail one, 21 fail two, the rest three or more. 141 of 150 have no privacy page of their own. 89 have a portal exit with no inTWA guard. 121 have a manifest Bubblewrap would refuse (most often no "id").

A fault in the script itself (read, then seen tonight): when the offline check exits with a failure, twa_ready.mjs catches it and prints a warning, "check did not run, is the server on 8777 up?", instead of a failed gate. The server was up. So "1 gate failed" can mean two. Also, the offline check counts start controls from a fixed list of selectors written for the games already listed (#startBtn, .wcard and so on), so a new game fails it even when it opens fine offline. My own cold offline load (below) is the better word for now.

## The queue, best first

### 1. Bandit's Box
What it is: a box of fidget toys (pop it, slime, gears, switches, a raccoon puppet) that you touch and that answer.
Gates (ran, full twa_ready): all ten green, "ready to list"; the offline check passed (24 toys, 42 drawings with the network cut).
Seen (ran): cold start reached the title "tap anywhere to begin" with no page errors; offline cold start drew all 27 controls. Folder 420 KB. A stranger sees a calm dark screen with a raccoon face and the name, then a toy shelf.
Missing, smallest fix each:
- A store kit (listing, five or six shots, feature graphic, 512 icon, TWA project): copy the store/hues-play shape and tools/store-kit. Opus.
- The studio song card covers the bottom of the first screen two seconds in ("Congratulations, you unlocked a song", Play it now / Later), the same fault as Dewball's blocker 1; hold it until a later visit inside the Play app. Opus, once the owner rules on the music (below).
- A real icon check: the manifest icons are PNG with a maskable one (read); whether they read well at launcher size I did not look at. Astra if they do not.
Work: small to medium. The game needs nothing; the kit is the work.
Why first: it is the only fully green new title, it is made for a thumb, and it explains itself in four words.

### 2. Whistlestop
What it is: a wooden train set puzzle; you flip switches and pull the whistle so each little train reaches its own station.
Gates (ran): nine green, one fail: no privacy page. The offline check printed the false "did not run" warning; my own offline cold load drew the menu with no errors.
Seen (ran): cold start, PUZZLES, The First Switch: the board drew a curve of track, a red train, stations and a TOOT button, with the line "Tap the switch, then pull the whistle." No page errors. Cold start pulled about 350 KB. A stranger sees a sunny toy railway on a rug and knows what to do in one line.
Missing:
- privacy.html of its own. Opus, minutes.
- The round Music button sits over the top left of the level list and over the board's right edge (seen); keep it out of the play area in the Play app. Opus.
- A store kit. Opus.
Work: small.
Why here: it looks finished, teaches itself in one sentence, plays in portrait one handed, and the levels give a store page a clear promise.

### 3. Doohickey
What it is: a marble contraption puzzle; drag ramps, dominoes, fans and balloons onto a board, press GO, and watch it almost work.
Gates (ran): nine green, one fail: no privacy page. Offline warning false as above; my offline cold load drew the menu with no errors.
Seen (ran): PLAY, The Bell on the Shelf: a graph paper board, a bell on a shelf, two parts in a tray, a green GO, the goal "Ring the bell, par 4". No page errors. About 300 KB cold.
Missing: privacy.html (Opus, minutes); the Music button covers the last level row on the level list (seen; Opus); a store kit (Opus).
Work: small.
Why here: the idea sells itself in a short clip, which helps the audience lane; it sits under Whistlestop only because the first level teaches less on screen.

### 4. Strata
What it is: a dig; brush and chisel a cliff face until a one of a kind skeleton comes out, then hang it in your own museum.
Gates (ran): nine green, one fail: no privacy page. Offline as above; my offline cold load drew the menu with no errors.
Seen (ran): DIG opened "The Farbank", layered rock, the hint "Brush. Something is under there.", four tools. The tool icons drew as empty boxes in headless Chrome, which usually means emoji the test machine lacks; check on the Pixel before shots are taken. About 320 KB cold. A stranger sees a sandstone wall and a brush, and wants to scrape.
Missing: privacy.html (Opus); check the tool icons on a phone (owner, one look); a store kit (Opus).
Work: small.
Why here: a strong hook for a store page ("every fossil is the only one"), but the first minute is slow scraping, so it is a harder screenshot than the two above.

### 5. Wardian
What it is: a sealed jar of moss, ferns and small bugs that grows on real time while you are away; nothing in it can die.
Gates (ran): nine green, one fail: no privacy page. My offline cold load drew the jar with no errors.
Seen (ran): cold start went straight to the jar, "Day 1, morning", a sprout, stones and a twig, a PHOTO button. No page errors. About 310 KB cold. A stranger sees a quiet, good looking jar and may not know what to do; the hint ("Swipe down to mist. Tap the glass to say hello.") shows only for a moment.
Missing: privacy.html (Opus); keep the first hint up until the first mist (Opus); a store kit (Opus).
Work: small.
Why here: lovely, but a slow idle toy is hard to sell at a price on day one; better as a free listing or a later one.

### 6. Airworthy
What it is: fold a paper aeroplane by real fold choices, test it in a wind tunnel, then throw and trim it in a gym.
Gates (ran): nine green, one fail: no privacy page. The offline check failed by its census (0 known start controls), but the offline page held the title, the menu words and three drawings, so it probably works offline. Not opened in my browser pass. Folder 2.5 MB.
Missing: privacy.html (Opus); one phone look (Opus); a kit (Opus).
Work: small to medium (unseen).
Why here: a good idea with more steps to explain; not looked at yet, so it sits below the five I saw.

### 7. Inkswing
What it is: throw a pendulum that draws in ink, and keep the drawing.
Gates (ran): nine green, one fail: no privacy page; offline warning not checked further. Not opened. Folder 2.7 MB. It reads the phone's tilt (read), which suits a phone.
Missing: privacy.html; a look; a kit (Opus).
Work: small to medium (unseen).
Why here: more a toy than a game; good for a short clip, weaker as a paid app.

### 8. Marrowdeep
What it is: a dice party crawler; roll your party, decide who faces what, bury the fallen and their callings return as cards.
Gates (ran): nine green, one fail: no privacy page; offline warning not checked further. Not opened. Folder 13 MB, the biggest of these.
Missing: privacy.html; a look; check what a cold start pulls; a kit (Opus).
Work: medium (unseen, larger, more rules to teach).
Why here: the deepest game in this group, so possibly the best paid title, but I saw nothing of it tonight.

### 9. Windup
What it is: punch holes in a music box strip, crank it, give the song away.
Gates (ran): nine green, one fail: no privacy page; offline warning not checked further. Not opened. Folder 2.2 MB.
Flag (read): the page says "beta" to players: satellites/windup/index.html line 157, "The printable strip is beta. Measure one against a real strip befor[e]...", and line 2584 notes the button says beta until a strip is printed and checked. Print one real strip, or hide the printable strip in the Play app.
Missing: privacy.html; the beta strip; a kit (Opus; the print test is the owner).
Work: small to medium.

### 10. Aura Off
What it is: a turn based gesture duel for two people sharing one phone, with a crowd.
Gates (ran): nine green including offline (it passed the census), one fail: no privacy page.
Flag (read): satellites/aura-off/index.html line 9: "This game is beta:true in the portal". Folder 1.5 MB, index 8 KB.
Missing: privacy.html; the owner's word that it is out of beta; a kit.
Work: small, but a two person game is a hard sell on a store page.

## Not ready, and why

- Tofu, and the small tools Brim, Crease, Gauge, Glimpse, Hush, Notch, Slice 3D, Span, Tint, Yonder (ran): two fails each, no privacy page and no "id" in the manifest. Both fixes are small, but Tofu is a first milestone still being built and the others are small utilities with little store pull.
- Tomato Man (ran): portal exit with no inTWA guard, no privacy page. It is vendored (VENDORED.json): the fix belongs in its own repo, not here. Mid build.
- Ripcord (ran): unguarded portal exit, no privacy page; the folder is 181 MB (assets 125 MB, plus docs and tools a Play build must not carry); the settings show "3D battle (beta)" (index.html line 697). It has Play art in store/ripcord-play. Medium to large.
- Sixfold (ran, on this branch): fails exit, privacy and manifest here, but this copy is older than the friend room build waiting on the owner's line, which the checklist says closes four of its five code blockers (read, not run); re-run twa_ready after that deploy.
- Bubblenaut (ran): no service worker, unguarded exit, no privacy page, though Play art exists in store/bubblenaut-play. Medium.
- Keepsies, Flatulence Fighter, Orb Orchard, Create-A and most of the larger catalogue (ran): four or five fails (no manifest, no service worker, no privacy page, unguarded exit). Each is a medium job before Play, and several are still in active milestones.

## What the owner decides

- Price. The Play titles so far are $0.99 (TUMBLE, Shutterbug). Suggested: $0.99 for Whistlestop, Doohickey and Strata; Bandit's Box either $0.99 or free as the studio's door; Wardian free.
- The studio music card and the Music button inside Play apps. It is the same script in every game (/music-unlocks.js): it covers the first screen of Bandit's Box and Dewball and overlaps the level lists of Whistlestop and Doohickey. One rule for all Play apps (for example: no card on the first visit, button only on menus) fixes every title at once.
- One listing style for the paper family: Whistlestop, Doohickey and Strata share one look (cream and kraft paper, the same menu, the same buttons). One store kit template could serve all three, and they could be pitched as a set.
- One privacy page template for every game (one support address, "this app collects nothing"), copied into each folder. Decide the address once.
- Names: WHISTLESTOP, DOOHICKEY, STRATA and WARDIAN are all capitals on their pages, as TUMBLE is; Play allows it when it is the brand. Bandit's Box keeps its apostrophe. Say if any should change before a kit is cut.
- Order of reviews: one app in review at a time has been the cadence (store/tumble-play notes); with Shutterbug, Sixfold and Dewball ahead, this queue starts after them.

## What I did not reach

I did not open Airworthy, Inkswing, Marrowdeep, Windup or Aura Off in a browser, did not look at any icon at launcher size, did not measure total cold start bytes precisely (the figures above count only responses that state their size), and did not check the Play Console state of the titles already there.

## 14 Nov: the next five brought up to the first five's readiness (branch play-queue-next5, not deployed)

Same recipe as Whistlestop and its four (f1dfae697 and before), stamp 20261114a in every folder. Per game: its own privacy.html (each key it stores named, the launch count too, the studio music script and player from lucidwinds.com, songs from lucidwinds.com or archive.org), a link to it, the page in the worker's precache; the worker saves a navigation under its own page (proved offline in a fresh profile per game: online, open the privacy page through the game's link, cut the network, cold relaunch: all five drew the game, not the privacy page, no page errors; the privacy page offline answered from its own entry); the soundtrack's manners with the shared script's own SWS_MUSIC_HOLD, hold() and reveal(), a root class and one !important rule (a small `SWS_MANNERS` helper in each page's head; /music-unlocks.js untouched). Manifests already had an id, a maskable icon and standalone; none needed a change. None of the five has a portal exit, ads, analytics, a sign in or Stripe.

Gates. Before (13 Nov, above): nine green, one fail (no privacy page) for each. After (ran once each, 14 Nov): all nine static gates green and "manifest is bubblewrap ready" green for all five; "cold launches offline": Aura Off green (census 1, 3 drawings); Airworthy, Inkswing, Marrowdeep and Windup print the warning "check did not run", which is the script's census fault described above, not a server fault: the detail run says 0 known start controls and FAILED while the offline page held the title and the menu words (Airworthy "TO THE GYM...", Inkswing "Grab the brass bob", Marrowdeep "BEGIN HOW", Windup "PUNCH"). My own fresh profile offline relaunch drew all four. Also: the first gate run warned for all five because `_offline_check.mjs` writes its shot to scratch/shots/, which a fresh worktree lacks; with the folder made, Aura Off went green. Own checks: each of the four paper games' tools/lint.mjs LINT OK; Aura Off tools/stamp.js --check every URL stamped 20261114a; Bloom Breaker check.mjs 52 passed.

### 6. Airworthy
Done: privacy.html, PRIVACY on the How screen; worker fix; music held on the field, the workshop, the tunnel and both lists, the Music button on the title and How; first break is a landed throw (the card may show over the result) or the way home from the field, workshop or tunnel (seen: first launch held on title and field, back on the title the hold let go and the button came back).
Seen (412 x 915): the title is clean, seven buttons and the course row. The gym: the scene sits in the lower half under a wide empty band of rafters; the plane, the dotted pull line and the "Pull the plane back" hint hug the left edge (the line starts at x 0); the floor boxes are cut at both edges. Left: a framing pass on the field for a tall phone (Opus, small to medium), then shots.

### 7. Inkswing
Done: privacy.html (TILT reads the motion sensor on the device only), PRIVACY in the menu; worker fix; music held from boot on every launch because the game opens straight onto the sheet, the Music button only in the menu; first break is a drawing kept or the menu opened. New: the first hint ("Grab the brass bob. Throw it.") stays until the first throw; it showed for 3.4 s and the sheet then told a stranger nothing.
Seen: a calm cream sheet and a brass pendulum; one throw drew a clean loop and brought FINISH and TEAR OFF. The kept hint box sits over the pendulum's pivot and wraps to two lines; a dark band under the ink swatches is empty; the small "1" throw counter is unexplained. Left: nudge the hint below the pivot (small).

### 8. Marrowdeep
Done: privacy.html (both keys, the run and the wall of the fallen), PRIVACY on the How veil; worker fix; music held everywhere but the title (which keeps its corner clear for it); first break is coming back to the hall from anywhere past the first roll. Not driven that far in a browser: the break here is read, not seen.
Seen: the title is handsome, but with the Music button held on a first launch the bottom left 130 px band it was cleared for is empty and BEGIN, HOW, SOUND, MOTION sit to the right of it. The roll screen: "WHERE THEY CAME FROM" and "PICK ONE OF 3" labels nearly touch the boxes above them, the three calling cards are narrower than the origin card and stop short of the right edge, REROLL sits right of the band, and the lower third is empty. Left: now that the music is held off every screen but the title, the 130 px inset on the footers (and questpin) could go everywhere except the title; the layout gate asserts it, so it is a decision, not a patch (his call, listed).

### 9. Windup
Done: privacy.html (the gift link carries the song, its name, the line and the "Punched by" name if typed), PRIVACY in the menu; worker fix; music held from boot on every launch (it opens onto the box), the Music button only in the menu; first break a strip shelved or the menu opened. New: the first hint ("Turn the crank.") stays until the crank is turned. New: the PRINTABLE STRIP button and its "beta" line are not shown inside the Play app (an android-app referrer, kept for the session, or the standalone window on Android); the web keeps them (checked: hidden with the Play flag, shown without).
Seen: the music box, a strip with Twinkle's holes, the crank, PUNCH, and now "Turn the crank." The punch grid fills the phone; holes at the right edge are cut by the screen edge and the pink band at the left is unexplained to a stranger. Left: print one real strip to lift the beta (owner); the punch grid's right margin (small).

### 10. Aura Off
Done: privacy.html, a Privacy link on the title; worker fix (its own worker); music held in the fit check, the duel, the result and the circuit, the Music button on the title only; the result screen is the break. Stamped with its own tools/stamp.js (nine src files carry ?v=20261114a).
Seen (with the tester flag set): the title is strong (AURA OFF, Step up, How it scores, Privacy). The duel: neon pink and cyan fighters, the crowd, "Pick your move" and three move cards; the third card is cut by the hype bar at the bottom, and the crowd silhouettes overlap the cards' top edge. Second launch: a song card showed on the title (a song earned in the first session waiting for its break), as the first five do.
BLOCKER, his: the page loads /dev-gate.js because the game is beta:true in the portal. In a Play app a stranger would get the IN DEVELOPMENT tester key screen. Nothing was changed about that: lifting the gate releases the game on the web too.

### Also
Bloom Breaker's meta description now says "sixty levels" (it said "60 hand built levels"). The GameDistribution and GameMonetize ZIPs were built from the old text and need a rebuild (scripts/pub_build.py); publish/REPLY-GM.md still says "sixty hand built levels" twice, and satellites/bloom-breaker/AUDIT-NOTES.md says "16 hand-made levels" (an internal audit, left as written).
Not done anywhere: store kits; any look at icons at launcher size; a real phone.

### Round two (14 Nov, same branch): what was written down above, fixed; each look at 412 x 915 in /tmp/play5-shots/round2/
- Airworthy: the gym's stripe sits a third down and the windows are tall hall windows from under it to the sill, phased so one is centred; whole windows now stand at both edges (one was cut in half at the left). The plane at 36 percent of the width and its pull line near the left edge are kept on purpose (the Sep 06 call: a full pull must fit the glass).
- Inkswing: the first hint sits low, under the inks where FINISH and TEAR OFF arrive, on one line; the pivot is clear.
- Marrowdeep: the roll screen's labels have air and the three callings centre in the origin card's column. On a first launch the empty bottom left band of the title carries the studio's name. The 130 px footer inset and its layout gate are untouched (his call, as before); the lower third of the roll screen is still empty.
- Windup: the strip starts a margin and a half before step 0, so the pink grip margin is on the paper, left of the red line, labelled "THE BOX GRIPS THE PAPER HERE, SO NO HOLES"; the first hole is whole (it was half off the paper, and the margin had been drawn to the right of the line, over the notes); holes clip to the paper and its right edge fades.
- Aura Off: the move grid has a 16 px foot for its fold fade, so three moves show whole above the hype bar. Dev gate untouched.
- Whistlestop: the train tray now says "Tap an engine, then tap the track." (it said drag; the words were made true, drag not built). Privacy names whistlestop_launches.
- Doohickey: in landscape STOP steps sideways off the bell when a level hangs its bell under it (The Fan and the Balloon: was over the bell's right half, now 17 px clear, seen at 915 x 412); portrait never overlapped. Privacy names doohickey_launches.
- Bandit's Box: privacy names banditsbox_launches (worker v7).
Stamps: the five 20261114b, Whistlestop and Doohickey 20261114a, Bandit's Box v7. Own lint green for Airworthy, Inkswing, Marrowdeep, Windup, Whistlestop, Doohickey; Bandit's Box check.mjs PASS (worker v7); Aura Off stamp --check green. twa_ready not re-run (nothing it gates changed).

### Round three (14 Nov, same branch): Strata and Wardian, from the store kit builder's read; shots in /tmp/play5-shots/round3/
- Strata, the seed. A new site's seed (DIG, and A NEW SITE in the menu) was a hash of the museum size and the frame count, so a first minute DIG had a few thousand possible first animals. It now mixes 32 bits from crypto.getRandomValues in (`digSeed` in the SIM, pure; the draw outside it). A specimen is still its seed, so every saved museum, crate and share link loads exactly as before: the sim suite pins a specimen dug before the change (seed 123456789, era 3: Chasmoplaxus tener, 62 bones, the whole animal's digest), and the dig gate asserts two digs from the same state differ through the real draw (watched to fail with the draw pinned to 0). The promise "every fossil is the only one" is now true in practice, not in principle: seeds are 32 bit, so two given digs match about once in four billion, and across about 77,000 digs worldwide there is an even chance that some two of them somewhere match (and two different seeds can still grow similar looking animals).
- Strata, the hall opens on the newest specimen (seen: with seven in the hall, Sixth and Newest on screen, scrolled to the end). If unopened crates wait (and nothing was just unpacked), it opens at the crates, which are newer still.
- Strata, its layout gate expected one button on the How screen; since the privacy link went in on 13 Nov there are two, so the gate had been red (it is not in fast mode). Counted as two; LAYOUT OK.
- Wardian, the first hint: no change needed. "Swipe down to mist. Tap the glass to say hello." is the same hint the first five's run kept up until the first mist, and a real swipe down took it off in under a second (fresh profile, 412 x 915). It stays only for a player who has not misted yet, across launches, by design.
- Wardian, the sky: inside the Play app (android-app referrer, kept for the session, or the standalone window on Android) the LET THE JAR LISTEN TO YOUR SKY button, its status line and the journal hint that points at it are gone and nothing asks for a location (seen in the settings sheet); the web is unchanged (checked). The privacy page now says the setting exists on the web only, exactly what it sends (latitude and longitude rounded to two places, to api.open-meteo.com, plus the IP address any request carries) and that the Play app never asks for or sends a location. It said "rounded position and nothing else about you" before.
- Both privacy pages name their launch counts (strata_launches, wardian_launches).
Checks: Strata check.js --fast all pass (sim, lint, census, dig, mount, share, audio) and test/layout.mjs LAYOUT OK; Wardian check.js --fast all pass (sim, lint, journal, boot, touch, settings, audio), layout skipped. Stamps 20261114a.

### Round four (14 Nov, same branch): Inkswing and Windup, from the store kit builder's play; shots in /tmp/play5-shots/round4/
- Inkswing, THE FOLIO (a listing blocker): never built. `folioList` came in with P0 (ee6d0e111) and nothing ever filled it, so KEEP saved up to 48 drawings to a screen showing a title and BACK. Now: thumbnails two a row, newest first (Fig. N, the rig, the throws), drawn a beat apart so 48 do not freeze the tap; a tap opens the drawing large; REMOVE FROM THE FOLIO asks with a second tap within four seconds ("TAP AGAIN TO REMOVE IT"); an empty folio says "Nothing kept yet. Throw a drawing you like, then press KEEP and it lands here." The poster and the folio share one ink routine. New gate test/folio.mjs (in tools/check.js): two drawings kept with the real KEEP survive a reload into the folio, newest first, inked, open large, remove only on the second tap; watched to fail with the list left unfilled.
- Inkswing, KEEP: kept the behaviour (layering throws on one sheet is the game, TEAR OFF is the new page) and changed the words: "Kept. Throw again to add to it, or tear off for a new sheet.", shown over the top of the paper because three lines at the foot covered SHARE and TEAR OFF.
- Windup, DICE: a tune rolled onto a song from the box (or an untitled strip) becomes "Dice tune N"; a strip the player named keeps its name. The shelf also became a column of whole width cards (it wrapped by name length, two to a row then one).
- Windup, the ribbon: pointer events carry both mouse and touch, the body has touch-action none, and a real finger pulling 60 px from the ribbon's end opens it (a headless touch drag did, before and after). The headless failure was a pull dragged off the right edge of the glass: the release never reached the canvas, the pull's fraction stuck, and the press gate (`!GIFT.opened`) then refused every later press, so the parcel could never open. That is a real fault: fixed (gate on done, pointer capture, a cancelled pull springs back, a new gift resets). There is no tap fallback; a tap on the ribbon does nothing. A Pixel check is still owed.
Checks: Inkswing check.js --fast all pass (sim, lint, fling, sound, share, poster, folio), layout skipped; Windup check.js --fast all pass (tine, audio, crank, gift, clear, pdf and the rest), layout and wav skipped. Stamps 20261114c for both.

### Round five (14 Nov, same branch); shots in /tmp/play5-shots/round5/
- Airworthy: the challenges heading counts its list from CHALLENGES ("Eleven of them", was "Six" over eleven; seen). A newly chosen place clears the last throw's result card and its class in the readout; the same place keeps them (read, not driven in a browser).
- Airworthy, the Tumbler (report only, nothing changed): the code says the starting plane should PORPOISE, not tumble (START_SPEC's comment: elev was cut from 6 to 4 when post stall drag went in, so "a wobble you can see and fix, not a crash"), so a Tumbler on every throw reads as tuning drift, not intent. The one number: START_SPEC.elev (4) in satellites/airworthy/index.html; a lower value means less up elevator and less stalling (CLASS_LIMITS.TUMBLE_ALPHA, 70 degrees, is the other lever). Not measured on a real thrown pull; his call.
- Inkswing: the kept first hint goes when the action buttons show and is not raised over a sheet that already has throws (checked: a shared link kept with KEEP IN MY FOLIO shows no hint; THROW MY OWN shows it on the empty sheet). The folio's large view after the button swap: BACK TO THE FOLIO first, REMOVE quieter below (seen).
Checks: Airworthy check.js --fast passes (challenge, sound, play, layout skipped); Inkswing check.js --fast had one fling failure under a load average near 6 from other builders, and test/fling.mjs alone passed on the rerun (FLING OK). Stamps: Airworthy 20261114c, Inkswing 20261114d.
