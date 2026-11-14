# Marrowdeep: what stands between it and a Play release (14 Nov 2026)

**Shots and checks came from play-queue-next5 at 0ce9441e29e17cf37a63ab3864e717dadb4bbb52**, the same /tmp/kits-serve export as Windup, Inkswing and
Airworthy. True only once that branch is live. Nothing in the game was changed.

## How the shots were taken

With the game's own driver, tools/walk.mjs, which plays through real taps only and uses the game's own policy
(MD.SIM.policy) to choose who faces which card, as a careful player would. Copied as walk-kit.mjs with three changes for
store pictures: a 412 x 641 view (was 412 x 915), device scale 2.62136 (was 2), and no 200 KB size cap; it also loads
the copied harness (test/harness-kit.mjs, the scale changed). Run: `node tools/walk-kit.mjs <out> tall` from the
export. Walk A (seed 2): three creations, the hall, deploy, a whole Depth I quest of six stages and its boss (The Iron
Sluice), relic drops, a trait, the hall after, spend sheets, roster, a retire, the wall. Walk B (seed 6): a wipe, a death
card, the wall. Both ended on the hall with no page errors. **What was reached:** a run in progress, checks rolled and a
surge, a boss, relics, a death, the wall, and a finished run back in the hall. **Not reached:** any depth below Verge, a
later boss, or a win of the whole game (the code has no final ending beyond going deeper; not verified). The shots
show Depth I only.

## The Play gates

As for Windup (store/windup-play/READINESS.md): eight ok, the manifest gate red only for the helper script missing from
the export (alone: "ready for bubblewrap init"), the false offline warning. Offline by hand: a cold relaunch with the
network cut drew MARROWDEEP, its line, BEGIN and HOW. Green. The folder is 15 MB (the queue noted it); the cold start
was not measured.

## Things to know or fix

1. **No blocker seen** in the two walks.
2. **Fonts:** the game asks for ui-sans-serif and system-ui; this box drew DejaVu Sans, a Pixel draws Roboto. The in
   game text in the shots is DejaVu (wider than a phone's). Retake on a box with Roboto, or accept it.
3. **Traits and relics counts** disagree between index.html and data/ (PLAY-LISTING.md); the copy names neither number.
4. **First minute:** the first screen after BEGIN is "a new hand, one of three" with dice, an origin and three calling
   cards to read before any play; the How screen comes after creation. Dense for a stranger. Not changed here.
5. Rating: fantasy violence and death themes in text (PLAY-LISTING.md).

## The icon (ran: 48, 96, 192)

Verdict: it reads. A cream diamond with a red centre on near black; clear at 48 on both backgrounds, though it does not
say "dice" by itself. The icon is already full bleed and opaque; play-icon-512.png is it, unchanged.

## His calls

1. Price: suggested $0.99. The deepest game of the queue, with permadeath and a meta loop. Against: harder to explain
   on a store page; free would let people find out what it is.
2. Audience: 13 and over is honest for permadeath and dark text themes; the expected rating is still low.
3. Name: "Marrowdeep: Dice Delve" or MARROWDEEP. 4. Support email and the music licence.
