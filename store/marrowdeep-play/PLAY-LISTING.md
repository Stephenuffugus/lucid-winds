# MARROWDEEP, Google Play listing copy (14 Nov 2026, written against satellites/marrowdeep at play-queue-next5 0ce9441e2)

True only once play-queue-next5 is live. Studio voice as the other kits. Character counts measured by script.

## What a run is, in one line

Make three delvers, each a hand of four dice; send them down six stages of a depth, choosing who rolls against which
card; beat the boss at the bottom, or lose them, and the dead go on the wall and pay into the next party.

## App name (30 max)

`Marrowdeep: Dice Delve` (22). Title case; the page writes MARROWDEEP (his call). Fallback `Marrowdeep`.

## Short description (80 max)

```
Send three down into the deep. Roll dice, beat each stage, bury the fallen.
```
(75 characters, measured.)

To test against it:
```
A dice game of delvers, bosses and graves. The dead stay dead.
```
(62)

## Full description (4000 max)

```
A dice game about sending three people down into the deep, and living with what comes back.

Each delver is a hand of four dice: MIGHT, GRACE, WITS and NERVE, each from a d4 to a d12. Roll a new one, read where they came from and what they were called to be, and keep them. Then pick three and send them down.

Every depth is six stages. At each stage two cards lie on the wet stone, each with a target, and you choose who faces which. Roll: the die and whatever your delver carries has to reach the target. Roll a die's top face and it turns over, rolls again and adds. Push your luck and it costs Strain; the one you keep back on the bench clears it. At the last stage a boss shows its aspects, and every round each one still standing strikes.

Come back up with renown and relics to put on your people. Go deeper for more: five depths, from the Verge down to the Marrowdeep itself.

The dead stay dead. They go on the wall, and every grave pays in Marrow and a Legacy that the next ones carry.

Eight origins (four open at the start), eight callings, traits to earn, named relics, and six bosses.

Settings: sound and motion. Plays offline once it has loaded. Every sound is made on the phone.

No ads. No purchases. No account.

From Sky Wolf Studio.
```
(1255 characters, measured.)

## Release notes (en-US, 500 max)

```
First release of Marrowdeep: roll a party of delvers, send them down five depths, and bury the ones who do not come back.
```

## Category and tags

Games, Role Playing (a party, dice checks, bosses, permadeath); second choice Strategy. Tags: Role playing, Dice,
Strategy, Single player, Offline.

## Screenshots and feature graphic

Eight phone shots, 1080 x 1920, real captures at 412 x 641, device scale 2.62136, taken by the game's own walk driver
(READINESS.md), headline in Roboto. In order:
1. "Roll up a delver": a new hand (d6, d12, d4, d4), the Hearthborn origin, Vanguard picked.
2. "Six stages a depth": Verge, stage 4 of 6, two cards (a Gate and a Chain), the party assigned.
3. "Roll to beat the target": before the roll, WITS against 3, 50 percent, PUSH +2.
4. "Dice can surge": the result, a 3 that surged (+4 +1), total 8 against 5, PASS.
5. "A boss at every depth": The Iron Sluice, round 1, its aspects and the party.
6. "Bring up relics": a rare ward, Mended Fetter of the Cracked Seal, to put on someone.
7. "The fallen go on the wall": Ferrin Ellard, interred among the drowned (walk B, the wipe).
8. "Spend renown, go deeper": the hall after a run, 48 renown, 1 marrow, the company, DEPLOY.
`feature-graphic-1024x500.png`: shots 4 and 5 cropped to their cards, MARROWDEEP and the title's own line.
`play-icon-512.png`: the game's own icon-512 (already full bleed, opaque).

## Content rating questionnaire (IARC)

- Game. **Violence: fantasy, implied.** Delvers die (text: "lost on stage 3", "interred among the drowned"); bosses'
  aspects "strike". No images of injury or blood; everything is cards, dice and words. Answer fantasy violence, no
  blood, no realistic violence. Fear: dark themes (drowned dead, graves), text only. Sexual content, language, drugs,
  alcohol, tobacco: none (searched the line banks for the obvious words; not every generated line was read).
- **Gambling: no.** Dice decide checks; nothing of value is staked, nothing is bought.
- Users can interact: no. Location: no. Purchases: none.
- Expected: PEGI 7 / ESRB Everyone 10+ for fantasy violence and death themes (an expectation).

## Data safety form

Read: no host but lucidwinds.com in the page (searched; w3.org appears only as an SVG namespace); the studio's music
scripts as in the other kits. On the phone: lw_marrowdeep_v1, marrowdeep_launches, sws_game_unlocks,
sws_music_progress.
- Collect or share any required user data types: No.
- Privacy policy URL: `https://lucidwinds.com/satellites/marrowdeep/privacy.html` (on play-queue-next5; names
  marrowdeep_launches). Support email: `[support email]`.

## Where each claim comes from

- four dice, d4 to d12: DICE [4, 6, 8, 10, 12] and the four stats on every card.
- party of three: CONFIG PARTY_SIZE 3. Six stages: "stage 4 of 6" seen; two cards a stage: the How screen.
- surge (a top face rolls again and adds), Strain, bench, boss aspects, the dead stay dead and pay Marrow and a
  Legacy: the How screen's six lines, all seen in the walk.
- five depths and their names: DEPTH_NAMES (Verge, Hollows, Undertow, The Silt, Marrowdeep).
- eight origins, four open: ORIGINS (hearthborn, ashwalker, fenwise, straycall open; ironbound, lanternborn,
  saltblood, unmarked locked). Eight callings: CALLINGS (vanguard, cutpurse, scholar, zealot, warden, gambler, herald,
  reaver). Six bosses: data/bosses.json (The Drowned Gate, The Bell Below, The Black Tide, The Rust Engine, The Silt
  Well, The Iron Sluice). Traits and relics are not counted in the copy: the code and data disagree (a 12 entry table
  in index.html, 24 in data/traits.json) and the kit did not settle which a player can reach.
