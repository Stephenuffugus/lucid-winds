# Brouhaha (working title)

A goofy one on one fighter where anyone from any story can settle it in the same fairground ring. Fast to learn with two thumbs. Deep because every fighter breaks one rule and every break has an answer.

**His words, 29 Dec 2026.** "look at the exact mechanics of, special abilities, counters, damage system, and see how all of Marvel's contest of champions functions to use as a basis for a game that's a little more goofy." "a super smash cross universe fighter but kind of like mcoc. Every fighter would be totally unique and we would keep expanding the roster regularly and adding stories and monthly quests." "create the skeletons and make sure that the physics and the movement and everything move really well." "three bars of power ... three special attacks. The third ones like an unstoppable one ... Maybe we're going to have equipment instead of relics. I think that could be cool or we'll see what happens."

**Whose call is what.** His: the genre, the goofy tone, unique fighters, three power bars, an unstoppable third, equipment as the likely replacement for relics, stories and monthly quests. Proposed in this build and still his to change: the title, the tent, the ink look, the opening four, the five kinds, the nine pieces of gear, every number.

## Four rules that hold the game together
1. **One rule each.** A fighter ships only if you can say its rule in one sentence and it changes how you fight it. If two rules sound alike, cut one.
2. **Every rule has two answers.** One from another fighter and one from gear, so nobody is a wall.
3. **Hands before stats.** A good player on a bad matchup should win. Kind advantage is 20%, never 200%.
4. **The joke is in the move, not the text.** If it is not funny with the sound and words off, animate it again.

## The fight
| You do | It does | Beaten by |
| --- | --- | --- |
| Tap right | Light. Up to five links, the fifth is always an ender that knocks down | Block |
| Swipe right thumb | Dash in and hit. The opener | A light thrown as they come in (Caught, +35%) |
| Hold right, let go | Heavy. Breaks a block and stuns | Any fast hit while it charges |
| Hold left | Block. Takes 18% of a hit, 40% of a special | Heavy |
| Press left just before the hit | Parry. Stuns them 1.3 seconds. Window 8 ticks (0.13 s) | Specials and heavies cannot be parried |
| Swipe left thumb | Hop back. A clean dodge makes you Sharp for 3 seconds. Window 13 ticks | Waiting for the landing |
| 1, 2, 3 | Spend one, two or three bars. 1 and 2 cancel out of any landed hit | 1 and 2: block or dodge. **3: nothing** |

Two blows on the same tick clash and both slide back. Mashing block does not parry: letting go locks the parry for 22 ticks.

**Power.** Three bars of 100. Lights give 7, dashes 9, enders 11, heavies 13, half of that if blocked. Being hit gives 6.5, so the loser is always closer to a comeback.

**Damage.** `attack x move x kind x (1 + .14 Fury) x (1 - .20 Weak) x combo x armor x crit x caught x blocked x gear`
- Combo adds 1.2% a hit up to 30 hits. Getting hit resets it.
- Armor: `600 / (600 + armor)`. Below zero it turns into extra damage, up to 1.5 times.
- Crit 8%, plus 34% while Sharp. Worth 1.6 times.

**The wheel.** Spook > Beast > Trickster > Brute > Brain > Spook. Strong 1.20, weak 0.85. Five kinds on purpose, with our own names and our own loop.

## Effects
| Effect | Does | Stopped by |
| --- | --- | --- |
| Bleed | Damage over time, stacks to 6 | No blood (Tofu) |
| Burn | Damage over time, softens armor, stacks to 4 | Tofu soaks it |
| Weak | 20% softer hits, stacks to 2 | |
| Cracked | Armor down 130 a stack, to 3 | Armor cancels it out |
| Heal block | No healing and no getting back up | |
| Power lock | No power gained | |
| Fury | 14% harder, stacks to 4 | Wipe or steal |
| Armor | 110 a stack, to 5 | Cracked, wipe, steal |
| Mend | Heals over time | Heal block |
| Sharp | Crits far more often | Wipe or steal |
| Steady | Cannot be staggered | Runs out |

Stun is a state, not an effect. **Add at most one new effect per new fighter.** The game we studied has about 200 terms. That took it over ten years and it is the main thing new players bounce off.

## The opening four
Picked because their skeletons share almost nothing, so the rig system is proven for whatever comes next.

| | Kind | Rule | 1 | 2 | 3 |
| --- | --- | --- | --- | --- | --- |
| **Rasputin** | Spook | Gets back up twice, angrier each time | The Stare: Weak and a stun from across the ring | Bad Wine: burns them, mends him | Back From The River: sinks through ice, returns enormous |
| **Goose** | Beast | Every ender steals a buff, then gear, then power | HONK: knocks down, drains power, Power lock | Wing Business: six slaps, Bleed | The Whole Gaggle |
| **The Tofu** | Brute | Soaks the first debuff as a flavor and hands it back | Belly Flop: Cracked | Chili Dip: seasons itself, spits fire | Extra Firm: becomes very large, sits down |
| **Three Raccoons** | Trickster | One falls out at 2/3 and at 1/3 health. Shorter, faster, and the loose ones throw trash | Bin Day: three thrown things | Many Small Hands: takes power, wipes buffs | Dumpster |

**Why the matchups work** (measured, see HANDOFF)
- Goose beats Raccoons 3 in 4. Kind advantage, and a fast body to punish the coat.
- Raccoons beat Tofu 7 in 10. Kind advantage, and they wipe its armor.
- Tofu beats Goose and Rasputin. It cannot bleed, and it eats his first curse.
- Rasputin beats Goose. She steals his Fury but still has to put him down three times.
- **Garlic Bread** (enders Heal block) adds about 15 points against Rasputin with anyone: Goose 29 to 44, Tofu 53 to 68, Raccoons 51 to 67. That is a gear answer working without deciding the fight.

## Equipment
Three slots: hand, head, pocket. It shows on the fighter, it is always a joke, and it changes a decision more than a number. The goose can take it off you mid fight and wear it.

| Hand | Head | Pocket |
| --- | --- | --- |
| Rubber Chicken: enders Weaken | Colander: armor | Hot Sauce: enders Burn |
| Frying Pan: heavies and parries | Party Hat: start with a bar | Garlic Bread: enders Heal block |
| Umbrella: blocked hits halved | Traffic Cone: specials hit harder | Lucky Sock: a dodge gives power |

Later: one signature item per fighter that only they can use, earned from their story.

## Who is next
Order is a proposal. Each needs its two answers written down before anyone models it.

| Fighter | Kind | Rule | Answers | Rig |
| --- | --- | --- | --- | --- |
| **The Pigeons** | Brain | One health bar, forty birds. Every five hits you land in a row, they learn that move and dodge it once. Clearly plotting something | Vary your chain. Specials hit the whole flock | New: flock |
| **Medusa** | Spook | Blocking face on slowly turns you to stone. Three stages, then a long stun | Parry clears it. Umbrella slows it. Hop back resets it | Upright, hair as ropes |
| **Headless Horseman** | Spook | Throws his head. It does double, then he fights blind until he walks over it | Knock him away from the head | Upright |
| **Bigfoot** | Beast | Too blurry to parry for 3 seconds after every hop back | Heavies are always in focus | Upright, large |
| **Grandma** | Brain | Guilt. Hitting her fills a bar, and when it is full your next special goes to her | Win with enders, or let it drain | Upright |
| **Mime** | Trickster | His blocks leave a real wall for 4 seconds | Heavies shatter it for damage | Upright |
| **Lawn Flamingo** | Brute | One leg. Cannot be knocked down, so your chain never ends safely | Stop at four | Bird |
| **Haunted Vending Machine** | Brute | Every tenth hit on it drops an item either side can grab | Be standing closer | Block |
| **A Lucid Winds plant** | Brain | A sprout at the bell, a monster at 60 seconds | Rush it | New: growing tube |

The rest of the 30 names he was shown are in reserve. Brain has nobody in the opening four, so one of the next two must be a Brain.

## Characters we can use
- **Safest:** ones he owns or we invent. They also pull players toward his other games.
- **Fine:** folklore, myth, people long dead, and books old enough to be out of copyright. Draw them from the original text, never from a film or a cartoon.
- **Never:** a wink at somebody's living character. "It is parody" is a defence you pay a lawyer to argue after the letter arrives.
- **Check before anything is sold:** trademarks on each name, and countries other than the US. Neither has been done.
- We borrow how a fighting game **works**. We do not copy anyone's screens, icons, class names, ability text or character kits.

## Beyond one fight
1. **Exhibition** (built). Pick, dress, fight.
2. **Story.** Five fights and a reason, two minutes of reading at most. Every new fighter arrives with one. Winning earns their signature item.
3. **The Monthly Mess.** A board of 12 to 15 fights with a silly theme and one twist per fight, such as "the floor is syrup, no hopping back" or "everyone has a cone". Three paths, each better for a different kind, so a wider roster matters. All of it is data: fighter, gear, level, twist.
4. **Daily bout.** One seeded fight a day with a fixed fighter and kit, same for everybody. The seed already works.
5. **Pass the phone, then online.** The rules are deterministic, so online sends only thumb presses. Not before the solo game is good.

**Money, to settle later.** Recommendation: fighters are earned by playing or bought outright, gear is only earned, and there are no random paid boxes. Random paid boxes bring store rules and, in some countries, gambling law. Check both if that ever changes.

## Look
**One object:** a wind up toy theatre inside a striped fairground tent.
- **Line:** plum ink #2A1A2E round everything that fights. Nothing in the crowd or the tent has a line, so the eye always finds the fighters.
- **Tent** brick #B9443A and faded cream #E9C98F, darker at the foot. **Valance** teal #2F8F83, gold #F2B632. **Sawdust** #DBA65A.
- **Light:** three flat steps from the left, no gradients on skin.
- **Bodies:** soft tubes with noodle limbs that stretch at the end of a punch, and hard little shoes, hats and hands on top.
- **Letters:** Alfa Slab One for shouting, Atkinson Hyperlegible for reading. Never under 13 px.
- **Cyan #7EE0D0 means you did something clever** (parry, dodge, caught). Never use it for anything else.
- **Never:** blood, a realistic face, a dark arena, white text with no ink edge.
