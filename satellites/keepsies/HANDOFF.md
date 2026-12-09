# KEEPSIES: in-folder state

**Read first: `docs/DESIGN.md` (what the game is) and `../../HANDOFF-KEEPSIES.md` (how it gets built, the phases, the gates, the ledger). Update this file at the end of every session.**

## Where we are

**2026-12-09, the first match at once: stamp `20261209a`.** A new player's way is the title, the three line card, the ring (`firstMatch`,
`startFirstMatch` in main.js): the setup screen's own first choices are made for them (for fair, slips, five foot, the cross) and the practice is passed
over as its own skip does, so the NEXT Play from the title asks for the three snaps. Only the card's first gold tap does it: a match left half way, a
second match and every older save meet the setup screen. No new save field. The ghost thumb waits BESIDE the marble (below would teach backspin, which at
a soft snap never reached the cross). Dusty is heard in the first games (`rivalChat`): he speaks, waits 0.6 s, shoots, and his words end with his turn; the
stick lesson is one of those lines now. No line while a technique's card is up or statues are out.

**2026-12-08, whose turn it is: stamp `20261208b`.** "Dusty Coyle is lining one up" stayed on the player's own turn. A rival's line is now
marked (`G.rivalSaid`, `rivalTurn`, `turnBack` in main.js) and ends with the rival's turn; the player's name plate reads Your turn while they may
shoot. A new player (`learning()`) gets no line of text on their own turn, because the ghost flick is drawn there, and the hand waits for a toast to
go. A statue the rival moves is now drawn where it went (only its collider moved before). The rules card is three lines and More for a new player
(`shortRules`), the whole card for a save. While the rules or the snap card is open the shared Music pieces are hidden by one CSS rule.
Found and left: Dusty's chat lines (`onboardingChat`) and the stick lesson's line are written over in the same frame when the turn passes to him.

**2026-12-08, the first shot: stamp `20261208a`.** A NEW player's slow, crooked or late stroke was no shot at all (8 of 8 in node), and on
the practice screen nothing even said so. Now `seen.hand` is 1 from their first Play to their first clean snap in a match (`beginLesson`,
`endLesson` in main.js; 2 after): `knuckle.js learning()` lets such a stroke roll, their clumsy first shot of the match reaches the cross
(`tuning snap.learn`; 60 of 60 seeds), and `render/hand.js` draws their own stroke and then the good one. A save an older build made never
gets a 1, so its rules, screens and lines are as they were. The circle no longer stands over the rules and setup cards.

**2026-11-06, Keepsies m3 (his 5 Nov verdict on the shot, `KEEPSIES_M3_BUILD_PLAN.md` steps 1 to 12, Opus): stamp `20261106a`,
deploy script `/home/codespace/kp-drafts/deploy-keepsies-m3.sh` (on top of m2), LIVE 6 Nov at main fbcfe26fe.** The shot is rebuilt: one owner per
finger, the camera holds still while a shot plays (median turn 234 degrees before, 0.00 now), a 154 px circle fixed in CSS
px, the flick reads each sample's own timestamp and the fastest 30 to 50 ms, the aim line is the aim (the flick's angle feeds
the wildness only), a sideways slide on the shooter is a dial, the close aim frame by ring table, the watch frame, LOOK held,
and the scope under the cross. The five foot ring is the default (launch 0.4 to 4.2, AI by a hit rate per ring and a speed
scale; every ten foot scenario hash unchanged, ringer_five and ringer_statues_five new). Astra's round 2 statues kit and
plates are wired, with `test/plates.mjs` holding every number to `src/data/astra_r2.json`. `tools/frontdoor.mjs feel` walks
the new input at four phones; `docs/m3/probe_*.mjs` print the screens' numbers; `docs/m3/probe_pixels.mjs` and `pngpx.py` read
real screenshot pixels on a run that may not open an image. His open calls are DECISIONS in the plan. Astra round 3 is in
`docs/briefs/keepsies/round3/`.

**2026-11-05, Keepsies m2 (Stephen's statues, `KEEPSIES_BUILD_PLAN.md` steps 9 to 11, Opus): stamp `20261105b`,
deploy script `/home/codespace/kp-drafts/deploy-keepsies-m2.sh` (it carries m1; it accepts main before or after
the m1 script).** STATUES is a Ringer house rule, off by default: `core/statues.js` (pure: four shapes as collider
parts, a half foot snap, legality a foot clear of the lay and the line, the AI's seeded placement, `blocks`),
`core/physics.js addStatue` (fixed bodies, never surfaces), `render/statues.js` (stone and a chalk footprint), the
players place two each by drag before the lag in a whole ring view (Not here in words, Confirm and Undo, nothing
by a tap), and a turn may move one of your own up to two feet instead of a shot (`rules-ringer moveStatueTurn`);
Dusty places by his rule and moves his own when it blocks his best shot. The list rides in the setup record and
`sim/scenarios/ringer_statues.json` replays it. The front door's `more` run places and moves by real touches and
checks each landed under the lifted finger. Real figures for the statues are a Meshy lane (DECISIONS 1 and 2).

**2026-11-04, Keepsies m1 (Astra's pack v1, `KEEPSIES_BUILD_PLAN.md` steps 0 to 8, Opus): the lot and the
people, stamp `20261105a`, on add-sproing-jumper, deploy script `/home/codespace/kp-drafts/deploy-keepsies-m1.sh`
for Stephen.** The four defects fixed (THE UNDEFINED chip, the camera's floor guard, the stale field line, the
filter strip); Astra's runtime art in `assets/` through `render/art.js` (`ART_V`, `ic()`, the one icon sprite);
the lot (her dirt, chalk decals sized to the match, one warm lamp at the north west, the panorama sky and a
skyline band behind the names in the wide shot, because the brace camera never reaches the horizon); Dusty's tin
and cloth and the faces (`render/portraits.js`); her HUD plates and the tier frames, marks and words; pouches as
objects (one save transaction a buy, then the reveal), the case (the first rare is showcased and never staked,
DESIGN 17), provenance (save v2, `meta/provenance.js`, append only); the marble and match share cards
(`render/share.js`). Shots: `KP_QUALITY=high node tools/shots.mjs` draws what a Pixel draws (this box detects low).
The tool servers now serve svg. m2 (Stephen's statues) is next; the 2026-09-04 notes below still hold.

**2026-09-04, after Fable's review. K0 done. K1 done but for pass and play, and PLAYED with real pointer
events for the first time (see `PLAYTESTS.md`). K2 done but for art: catalog, looks, collection, economy,
pouches, the keepsies loop, the ceremonies, the ransom window, progression and the first four minutes.
K3 started and blocked on a Director call (the Arena's damage floor against The Ring).** Build `20260904b`,
on main. The review's findings and fixes are the 2026-09-04 review entries in `docs/DECISIONS.md`; the
short version is that twenty one green gates fed the Knuckle through `_feed()` and the game soft locked on
the second calibration snap for a real thumb. ⛔ Review a build by PLAYING it through the front door.

A whole game of Ringer runs on a phone sized screen. Calibration, then the rules card, then a match
setup with the house rules, then: lag, place the shooter on the ring edge, brace until the reticle
settles, flick through the marble, watch the cross scatter, shoot again if you pocketed, and a result
card. Two whole games are played end to end by the `playthrough` gate every time it runs, one with the
Knuckle and one with the pull back fallback.

All sixty five marbles exist as data generated from the design and render distinctly.

## The one command

```
node tools/check.js            thirteen gates, about four minutes
node tools/check.js --fast     skips the sample sensitive ones and says which
node tools/shots.mjs           the screenshots, then OPEN them
node tools/frontdoor.mjs       PLAY it with real pointer events (not a gate), then OPEN what it shot
node tools/contact_sheet.mjs   all 65 marbles in one picture, then OPEN it
node tools/catalog.mjs         regenerate src/data/marbles.json from the design
node sim/harness.js --scenario=all --csv /tmp/k.csv
node tools/stamp.mjs --bump 20260905a
```

## The gates

`lint` `catalog` `stamp` `harness` (ringer_break, sticking, replay_hash) `save` `ringer_rules`
`ai_budget` `ringer_ai` `render` `knuckle` `audio_budget` `playthrough`. Every one has been watched to
fail on purpose and the red output is in the root handoff's ledger.

## What is left, in the order it should be picked up

**K1, one item.**
1. **Pass and play.** Two local profiles on one device. Deferred on purpose: `meta/save.js` holds one
   profile, and a second one wants the economy's inventory beside it, so it belongs with the keepsies
   loop rather than in front of it.

**K2, in order.**
2. **The economy** (`meta/economy.js`, `meta/drops.js`): the wallet, the faucets, the clay pool, the
   three pouches with pity counters, dust. Gates `pity_math` and `clay_regen`.
3. **The keepsies loop** (`game/match.js`): the ante with the tier matched rule, escrow written with
   `inMatch` BEFORE the first turn, the winner taking the pot, and the ransom window. Gate
   `escrow_crash`. This is the game's whole point and it does not exist yet.
4. **The ceremonies** (`render/ceremony.js`) and the showcase room. DESIGN 18 asks for disproportionate
   polish here and the result card currently floats over a black wash.
5. **The glb lane**, end to end, on one low poly knight built in `tools/forge/`: load on first inspect,
   LOD, dispose, and the turntable showing it inside a clear sphere. It is a knight and not a dragon on
   purpose: the Ember Dragon is a real grail and a dragon placeholder would be mistaken for it.
6. **Eight per epic shaders.** They currently share one custom interior, which reads as cloud rather
   than as a galaxy, a molten core and a thunderhead.

**Done in K2 already:** `tools/catalog.mjs` and all sixty five marbles; all twelve render recipes;
`meta/collection.js` with the inspect turntable and the collection grid; `meta/save.js`.

## Four things a new session must know before touching physics or art

1. **Rapier hard clamps angular velocity to pi/4 radians per step**, which is 94.25 rad/s at 1/120, with
   no parameter to change it. A 22 mm taw rolling at 2.6 m/s needs 236. So the floor contact patch is
   ours: every marble carries its own unclamped `spin`, `core/physics.js` decides sliding or rolling and
   applies the friction itself, the floor's friction is zero in the solver, and Rapier's angvel is
   written from ours for rendering only. Read scar 4 at the top of that file before changing anything.
2. **`addForce` and `addTorque` are persistent.** `resetForces` and `resetTorques` come first, every step.
3. **Nothing in `src/core/` may call a transcendental.** Use `core/dmath.js`. A `?v=` query also makes a
   SECOND COPY of a module with its own state, in Node and in the browser, which is the real reason the
   `stamp` gate matters.
4. **The contact sheet is not decoration.** It found thirty two marbles rendering as plain spheres that
   every gate was happy with. Render it and open it after any change to `render/marbleMesh.js` or the
   catalog.
