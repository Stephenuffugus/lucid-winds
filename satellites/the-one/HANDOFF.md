# The One: handoff

Read `DESIGN.md` first for what the game is and which calls are Stephen's. This file is how to build on it.

**Where it stands (30 Dec 2026, version 21).** The rules, the cards and the whole game loop work from the first turn to the ending. It has been through 21 versions of his notes and an outside design review. **The art, sound and motion are stand-ins, and that's the job now:** turn a working game into a finished one on the site.

He asked for it to be made "ready for the team to build into my website and actually fully build out into a game."

## Run it

Serve this folder and open it. There is no build step.

    node tests/bosses.js             every boss power does what its card says. Must end "0 failing"
    node tests/fuzz.js 40 0          random legal moves, looking for lost or duplicated cards. "legal refused lastStand" is expected
    node tests/balance.js 300        full computer games: win rate, length, what gets bought. Third argument is difficulty: .6, 1 or 1.5
    node tests/reactions.js          how often cards set each other off, by round
    node tests/play.mjs /tmp/look    a real browser plays three full games by tapping. Then OPEN the pictures
    node tools/cards.js              rewrites CARDS.md. Run it after any card change

**Normal should look about like this:** final boss beaten in 87% of games, 16 rounds, winner near 119 points, about 4 heroes lost, reactions a turn going 0, 2, 9, 19 as the game goes on. Easy near 100%, Hard about 80%. If a change moves these a lot, say so.

## Files

| File | Job |
|---|---|
| `engine.js` | Every rule and card, and the rivals. Nothing about drawing, the browser or the clock |
| `ui.js` | Everything on screen: table, card details, sheets, dice, close-ups, saving, the card stories (`FACT`) |
| `style.css` | All styles, in the order they were added. Later rules win, so expect repeats. Worth tidying during the art pass |
| `icons.js` | Stand-in icons, 1.7 MB. Goes away as art arrives |
| `CARDS.md` | Every card, hero and boss with its id. Written by a tool, never by hand |

Things worth finding in `engine.js`: `RULE` (every number), `PACK` (most cards), `D` (the first cards, written out longhand), `H` (heroes), `TROUBLE` (what villains do while they're out), `LOOT` (boss cards), `TALES`, `EV` (events), `compile` (turns card codes into rules and text), `Game` (one game), `BotEasy` and `BotSmart` (rivals), `NAMES` (final names; ids stay as they were).

## Contracts. Breaking one costs a week later

1. **`engine.js` never learns about drawing.** The screen reads the game and `g.log`, `g.trig` (reactions) and `g.rolls` (dice). It never writes to them, except to empty the last two.
2. **No `Math.random` and no clock in `engine.js`.** The same seed and the same moves must give the same game. Saving depends on it: a save is the seed plus the list of moves, replayed.
3. **Any rule or card change breaks old saves.** Bump `V` in `ui.js` when you make one, so a saved game isn't replayed into nonsense.
4. **Every player move goes through `act()` in `ui.js`.** Add a new kind of move there or it won't be saved.
5. **Ids are permanent.** Rename a card by its name, not its id. Rules point at ids.
6. **One card reacts at most 6 times a turn** (`RULE.earMax`). That's the only thing stopping endless loops, and it's why new cards can be added without checking them against the rest.

## Adding a card

One line in `PACK.W`, `PACK.F` or `PACK.L`:

    id;Name;kind;tags;cost;number;effects;icon
    gladiat;The Gladiator;A;R;0;2;x:at:p2;gladius

- **kind:** A ally, I item, D deed, P place, W weapon, R armor, V villain
- **tags:** B Beast, P Plant, S Storm, F Fire, M Machine, I Mind, R Royal, T Trickster, G Spirit, E Feast
- **cost:** ignored. The game works out a fair one
- **number:** power for a card, attack for a weapon, defense for armor. Villains are `health/hits/points/power/trouble`

**Effects** are codes joined by commas. The rules text writes itself.

- Rewards: `p2` power, `a2` attack, `d1` draw, `h2` heal, `v1` points, `t1` steal, `B1` shield, `m2` marks, `Z` one more attack, `X` banish, `Y` take a card back, `S1` save a card, `$2` next buy cheaper, `K` next card twice, `j1` extra flip, `o1` hurt yourself
- **Reactions, the heart of the game:** `x:EVENT:reward`. `x:dr:p1` is "whenever you draw a card: +1 power."
- Events: `dr` draw, `he` heal, `bu` buy, `ba` banish, `ca` capture, `at` attack, `st` steal, `sh` gain a shield, `di` take a card back, `fl` flip, `hu` lose life, `ge` put on gear, `al` play an ally, `it` item, `de` deed, `sm` a card costing 2 or less, `bg` a card costing 5 or more
- By tag: `w:B:d1` whenever you play a Beast, draw. `f:B:p2` your first Beast each turn. `i:B:p2` if you've played another Beast

Heroes, gear and places react every turn. Anything else reacts for the rest of the turn it's played.

## The build, in order

Take these one at a time and show him each one.

1. **On the shelf.** (31 Dec: the card, picture, privacy page, credits page and offline worker are made, and a phone held sideways now has its own layout at the end of `style.css`; before that the three rows had no height sideways. One stamp, `?v=`, is shared by `index.html` and `sw.js` and goes up with every release.) Land this folder on main, In Development, behind the tester key. The gate line is already in `index.html`. The page sends `ready` and `close` when framed. Needs a card thumbnail and an entry like Deorbit's.
2. **The look.** Get his yes on a style before making art in bulk: one table, one hero, one boss, one card of each type. The idea on paper is a dark loom with glowing threads, where cards are woven in and the ending shows the tapestry you made. **He hasn't approved that yet. Show him.** The start poster is a leftover and should go.
3. **Art, in this order:** card frames for the three types, villains and gear; 61 heroes; 50 bosses and 6 final bosses; then cards, most seen first. A game shows about 190 of the 996 cards, so icons can stay on the rest for a long time. Astra makes art, and he drops it in the repo himself. Give him a list of sizes and names to ask for.
4. **Motion.** He wants fights you can watch: heroes attacking with the gear they're wearing. `attackFx` in `ui.js` flies icons across the screen today. The dice throw (`throwDice`) is finished work, so keep it and match it.
5. **Sound.** There is none. Card, coin, hit, reaction chain that climbs as it grows, boss arrival, win and loss.
6. **First five minutes.** A new player meets a lot at once. Teach by playing the first two turns with them, not with a page of rules.
7. **Loading.** `icons.js` is most of the download. Add a service worker the way Deorbit does.
8. **Listing.** The name, page, screenshots and store kit, once he says it's ready.

## Not proven

- **Nobody but Stephen has played it.** Balance is computers against computers, and they plan worse than people. Get five people on phones early.
- **The dice throw under a real thumb.** It has only been tested by script.
- **The card stories (`FACT`)** were written from general knowledge. Check them before launch.
- **Names.** Many are winks at things other people own. He wants them. A lawyer should look at the closest ones before it's sold, and the title needs a search too.

## For the site

- **Hook:** Pull heroes out of time, build a deck that sets itself off, and weave the only fate that holds.
- **Card copy:** A deck-building race through history, myth and legend. Buy cards that react to each other, beat bosses for their treasure, and take down the final boss before time runs out for everyone.
- **Screens:** the start screen leads to the table. Everything else is a sheet over the table with its own Back or Close. "All Sky Wolf games" on the start screen calls `SWS_EXIT()`. Nothing uses the browser's history.
- **Earn moments sent when framed, each once ever:** `daily_done` (a finished game, once a day), `win` (once per difficulty), `final_boss` (6), `tale_told` (12), `new_boss` (50). How long a real game takes is not measured yet. A new player would send about 5 in a first game, then fewer. The code is `earnGame` in `ui.js`.
- **Saved on the device, all starting `theone.`:** `game` (the game in progress), `rec` (record), `earned`, `lvl` (difficulty), `fin` (final boss pick), `sum`, `fast`, `zoom`, `dice` and `cx` (settings), `found` (unused now).

## Loose ends

- The code for secret pairs and riddles is switched off but still in `engine.js` (`pairUp`, `half`, `riddle`, `g.named`, most of `X`). Safe to remove. Run every test after.
- Stephen has notebooks of old card ideas and may send photos.
- His earlier rules doc and all 21 versions are with him in Claude.
