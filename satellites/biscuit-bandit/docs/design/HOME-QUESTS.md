# Biscuit Bandit: the Home quest book

*Written 6 Dec 2026 as the companion to the quest bible (docs/design/QUEST-BIBLE.md). It adds and removes nothing: where the bible gives a one-line seed, this book gives the whole puzzle. Where the step 11 brief or anything the builders already made differs from a card here, what is built wins, and the card gets a line saying so.*

This is every quest in Home, the first corner of the city, designed puzzle by puzzle: 19 quests, all 24 lost balls with their hiding places, the crow's 12 gifts, the first silly hats and every friend token. Each card ends with a **done-check** a builder can tick off from the quest bench.

**Buildable as the engine stands.** Every card lists what it builds on (step 10 and step 11 contracts, and the step types in bible part 9) and marks anything new as **new**. Nothing here needs a new friend before step 12, a new place, or any paid asset. Where a card needs a prop, the prop is a code-built box, cylinder or plane like the rest of Home until Stephen says yes to Meshy art.

---

## 1. Home at a glance

### The places in Home (all already in TOWN or step 11)

| Spot | Above or below | Who is there | What it is for |
|---|---|---|---|
| Her kennel, the tin bath, her basket | above, back yard | her | where things come home to; the nap |
| The old lady's house: front room, window, chimney, gutter, water butt, washing line | above | the lady, the cat | most heists and helps |
| The play street with the drain grate | above | the child, the postman at midday | helps, the set piece |
| The green with the molehill | above, a door to below | the mole | tunnels |
| The jam cellar, the coal hatch | below | nobody (the lady at evening) | heist, the first hat |
| The back lane, the lock-up yard with its gate | above | the child, the pigeons | the bolt, the low roof |
| The brook, the brick tunnel | above and below | the otter | water |
| The viaduct and the train | above, far | the train (passes on the hour) | snaps, one ball |
| The big tree | above | the crow sleeps here | high things |
| The lamps and the bunting | above | everyone | the lamp-lit evening |

### Home's day (who is where, by day part)

| | Morning | Midday | Evening | Night |
|---|---|---|---|---|
| **The lady** | pegs out washing; feeds the cat | lunch on the windowsill (home_01) | radio on at the window; goes down to the cellar | asleep; lamp in her window until she sleeps |
| **The cat** | on the wall | in the sunbeam on its cushion | by the fire | out on the roofs |
| **The postman** | | rides through on his bike | | |
| **The child** | plays ball in the lane | chalk on the street; at the grate | bin-lid drum before tea | in bed (face at the window) |
| **The crow** | on the chimney, busiest | anywhere | on the big tree | asleep (cannot be called) |
| **The mole** | sleeps | molehill, comes up if she is still | busy below | busy below, glow-worms out |
| **The otter** | in the brook | sunning on the bank | in the tunnel | in the tunnel |
| **The train** | crosses the viaduct on the hour | | | lit windows cross at 9 |

A nap moves on one day part. Every rhythm quest is in this table, so a builder can see at a glance which day part a quest lives in.

---

## 2. What unlocks what in Home

Read top to bottom. A line means "needs". Everything in a column can be played in any order once its line above is met.

```
                     home_01 Her lunch (step 10)
               (the cat friend steps; lady knows her)
                              |
      +-----------------------+-----------------------+
      |                       |                       |
 home_02 The ball        home_03 Nose to nose     home_06 The sock thief
 down the tiles          (mole friend)            home_07 The postman's parcel
 (crow friend)                |                   home_08 The cat's sunbeam
      |                       |                         |
 home_11 The bolted gate  home_04 The coal-hatch hat     |
 (teaches unbolt)        (below opens)                  |
      |                       |                         |
 home_14 Pigeons on      home_09 Glow-worm road         |
 the roof                home_10 Sticky paws            |
      |                       |                         |
      |                  home_05 Face in the grate      |
      |                  (otter friend, brook tunnel)   |
      |                       |                         |
      |                  home_13 The lady's glasses     |
      |                                                 |
      +----------- home_15 Bin-lid drum ----------------+
                   home_16 Howl along
                   home_17 The milk bottle and the blue tit
                   home_18 The puddle at dusk (secret)
                   home_19 The bones under the rose (secret)
                              |
            lady best friend + 23 balls in the bath
                              |
                 the lady's own ball (ball_24)
                              |
                 home_12 The whole street plays
                              |
                 the High Street arch opens
```

**Rules this follows (bible part 5):** soft gates only; she can always see the next thing (the bolt on the gate, the dark side tunnel, the pond's glint); new abilities come only from friends; a missed rhythm quest comes back the next day at the same day part.

### Who needs whom (for the bench)

| Quest | Needs before it can start | Opens when done |
|---|---|---|
| home_01 | the start | cat friend steps; window hop known |
| home_02 | crow met (chimney, morning) | crow callable by Bark outdoors; `fetch` |
| home_03 | the start (green is open) | mole friend; molehill door |
| home_04 | home_03 | below; the coal hatch from inside; first hat |
| home_05 | home_04 (brook end of the tunnels) | otter friend; `swim`; the brick tunnel |
| home_06 | home_01 | red sock (the puppy's tug toy in step 12) |
| home_07 | home_01 | lady and postman friend steps; scarf |
| home_08 | home_01 | cat friend step 3 (the cat stops telling on her for a day) |
| home_09 | home_04 | glow ball; night below shown off |
| home_10 | home_04 | jam smell, a snap, the tea cosy hat |
| home_11 | home_02 | `unbolt`; the lock-up yard |
| home_12 | 24 balls in the bath | the High Street |
| home_13 | home_05 | the lady's glasses; lady best friend |
| home_14 | home_11 | the lock-up roof; the crow's twist |
| home_15 | home_02 | child friend steps; paper crown |
| home_16 | home_07 | a smell and a ball; lady friend step |
| home_17 | home_02 | the blue tit (a small helper for the windowsill gifts) |
| home_18 | home_02 | the viaduct ball |
| home_19 | home_03 and home_13 | the old ball; the sweetest snap |

---

## 3. The 24 lost balls, and where each one hides

No two alike, each with a little route. The first 8 (in **bold**) are the step 11 round's 8; if the box has already placed its 8 somewhere else, its places win and the rest of the table moves along. Times are when she can get it; any ball she sees but can't reach yet wiggles or glints when she is near (bible rule 8).

| ball_id | The ball | Where it hides | How she gets it | Friend | When | Quest |
|---|---|---|---|---|---|---|
| **ball_01** | a fuzzy tennis ball | the lady's front gutter | Bark the crow; down the tiles, off the water butt | crow | morning, midday | home_02 |
| **ball_02** | a squeaky pink pig | inside the fresh molehill | lie still until the mole pushes it up with its nose | mole | midday | home_03 |
| **ball_03** | an old red cricket ball | the jam cellar, behind the bottom row of jars | through the tunnels; nudge it out with her nose | mole | any | home_04 |
| **ball_04** | a blue rubber ball | the brick tunnel, where the child dropped it through the grate | swim the tunnel with the otter | otter | midday (child at grate) | home_05 |
| **ball_05** | a tiger-striped bouncy ball | under the hedge by the play street | sniff; crawl under (sneak) | none | any | free find, the first 2 minutes |
| **ball_06** | a knitted ball of wool, tight as a fist | the lady's knitting basket, inside the window | jump on the sill while the cat is a friend and the lady is out | none | morning | free find after home_01 |
| **ball_07** | a flat old football | the fork of the big tree | Bark the crow while it is awake; it drags it to the edge, it drops | crow | morning, midday | free find after home_02 |
| **ball_08** | a golf ball | the lock-up's low roof, in the moss | bin, then wall, then roof (her first jump route) | none | any | free find |
| ball_09 | the child's red ball | the lock-up yard, behind the bolted gate | the crow unbolts the gate | crow | morning | home_11 |
| ball_10 | a glow-in-the-dark ball | the end of the glow-worm tunnel | dig through the soft end at night | mole | night | home_09 |
| ball_11 | a little wiffle ball | in the toe of the red sock | it falls out when she drops the sock in her basket | none | morning | home_06 |
| ball_12 | a marbled ball | the postman's bag | he gives it to her when the parcel is home | postman | midday | home_07 |
| ball_13 | the cat's jingle ball | under the cat's cushion | the cat pats it over to her when its cushion is in the sun | cat | midday, evening | home_08 |
| ball_14 | an old leather ball, coal-black | in the coal-dust pile by the hatch | she rolls in the dust to hide her jam prints; it rolls out | none | evening | home_10 |
| ball_15 | a pond float ball, red and white | the bottom of the pond, next to the glasses | the otter brings both up | otter | midday | home_13 |
| ball_16 | a speckled ball the pigeons sit on | the pigeons' nest in the lock-up gutter | scare the pigeons off, then the crow can land and fetch | crow | morning | home_14 |
| ball_17 | a super-bouncy ball | bounces out of the child's pocket at the drum | play the bin-lid rhythm right; the child jumps and it pops out | child | evening | home_15 |
| ball_18 | a soft felt ball | thrown from the lady's window | howl in tune with the radio | lady | evening | home_16 |
| ball_19 | a ping-pong ball | in the empty milk crate on the step | help the blue tit; it hops on the crate, she sees the ball | blue tit | morning | home_17 |
| ball_20 | a shiny silver ball | a ledge on the viaduct arch, only seen in the dusk puddle | see it in the puddle at dusk, nap, Bark the crow at morning | crow | evening to see, morning to get | home_18 |
| ball_21 | a chewed, ancient rubber ball | buried under the rose bed with the old bones | dig where the smell is strongest | none (the lady watches) | any | home_19 |
| ball_22 | a beach ball, half blown up | falls off the viaduct when the train shakes it loose | stand under the right arch as the train crosses on the hour | none | midday (on the hour) | free find (rhythm) |
| ball_23 | a sooty ball | down the chimney into the lady's fireplace | Bark the crow at the chimney pot; it falls inside; get it from the hearth when the fire is out | crow, cat (lets her in) | fetch morning, collect midday | free find after home_02 and home_08 |
| ball_24 | **the lady's own ball** | the lady's attic box | a gift: the morning the bath holds 23 and she is the lady's best friend, the lady comes out with it | lady | morning | the gate to home_12 |

**Why ball_24 is a gift:** the bible says every quest ends with someone smiling. The last ball is the one the lady kept from the dog she had before (she shows the old collar on it; no words needed). It turns the count into a story, and it makes the lady the one who starts the street party.

**Counting:** the tin bath shows each ball in its own spot (a builder lays out 24 sockets in the bath). The pause page shows "8 of 24" with the balls drawn, never a HUD counter (step 11 brief, bible part 4).

---

## 4. The other things she collects in Home

### Friend tokens (one per friendship step; four steps each)
| Friend | Step 1 | Step 2 | Step 3 | Step 4 (best friend) | Where the tokens show |
|---|---|---|---|---|---|
| Crow | it looks at her (she sits still under the chimney) | she leaves it a shiny thing (the bottle top from the lane) | it lands near her | it comes when she Barks (home_02) | a black feather in her basket |
| Mole | it peeks | she lies still nose to nose (home_03) | she brings it a worm from the rain puddle **[PICK]** | it digs her a door (home_04) | a ring of daisies round the molehill |
| Otter | it splashes her | she shakes off on it (`shook`) and it laughs | she fetches its stone from the bank | it swims her through (home_05) | a smooth stone on the kennel roof |
| The lady | home_01 (she knows her) | home_07 (the parcel) | home_16 (she howls along) | home_13 (the glasses) | the scarf she knits (home_07), worn |
| The cat | home_01 | home_08 | it shares the wall with her at morning | it lets her into the front room any time | the cat sleeps in her basket some nights |
| The child | it waves | home_11 (its ball back) | home_15 (the drum) | it knocks for her (home_12) | chalk drawings of her on the street |
| The postman | home_07 | he slows down and rings his bell | he leaves her a biscuit on the step | he waves to her each day | a biscuit on her step at midday |

### The crow's 12 gifts (the kitchen windowsill)
Once the crow is a best friend it leaves one gift on the sill each morning, in this order. Some wait for a quest.

| # | Gift | Waits for | Why it matters |
|---|---|---|---|
| 1 | a bottle top | crow best friend | the first one, shiny |
| 2 | a button | | |
| 3 | a ring pull | | |
| 4 | a blue marble | | |
| 5 | a sweet wrapper, folded | | |
| 6 | a key to nothing | | a mystery; the High Street locksmith knows it later **[PICK]** |
| 7 | the lady's lost earring | home_13 | giving it back to the lady is a little help (carry to her door) |
| 8 | a tin soldier | | |
| 9 | a coin | | |
| 10 | a white feather (not the crow's) | home_17 | from the blue tit; a friend of a friend |
| 11 | a piece of sea glass | home_05 | a hint: the sea is at the end of the brook (the Harbour) |
| 12 | a ferry ticket stub | home_12 | a hint of the Island; full sill: the crow gives her a crown of bottle tops |

### Silly hats (hooks by the back door; she can wear one)
| Hat | From | Quest |
|---|---|---|
| the coal-hatch lid | climbing out of the coal hatch | home_04 |
| the knitted scarf (worn round the neck, counts as a hat slot) | the lady | home_07 |
| the tea cosy | the lady pops it on her after the jam bath | home_10 |
| a lily pad | she comes up out of the pond with it on | home_13 |
| a paper crown | the child, after the drum | home_15 |
| the bottle-top crown | the crow, when the sill is full | gift 12 |
| six more **[PICK]** | the High Street hat shop and later places | |

Neighbours react to a hat: the lady laughs at the tea cosy, the cat stares at the lily pad, the child copies the paper crown (wears its own). One `hat_reaction(hat_id)` line per neighbour **new**, cheap.

### Snaps for the cork board (the first 10 of Home's 20)
The cat's yawn on its cushion (home_08); the train on the viaduct with lit windows at night; the mole in the coal-hatch lid (home_04); the child's face in the grate (home_05); her jam face (home_10); the crow on the chimney with the morning sun; the sheets billowing (home_06); the otter on its back with the glasses (home_13); the whole street (home_12); the old collar (home_19). Each is a `photo_taken(subject_id)` **new** with the subject in view.

---

## 5. The cards

Every card has the same parts: goal line, where and when, who and why, the puzzle step by step, the trick, hints, when it goes wrong, the world answers, what unlocks what, what she collects and where, friends, builds on, new, alive moments (the playbook's 24 by number), sound, and the done-check.

Hint timings for every card (the quest runner's stuck timer) **[PICK]**: level 1 at 45 s stuck, level 2 at 90 s, level 3 at 150 s. Stuck means no step progress and she is within 15 m of the quest.

Every done-check also includes the **standard five** (bible part 9 and playbook section 9), not repeated on each card:
1. Starts from the quest bench at step 0 and at its last step, at each day part it lives in, and from a fresh save.
2. Plays through on an 844 x 390 phone view with no text over four words and nothing smaller than a thumb.
3. The `remembers` keys are written, survive a reload, and the `resets_at_dawn` keys clear after a nap to morning.
4. Getting it wrong is never a fail screen and never a softlock (drop anything anywhere, nap, it is back).
5. The proof sheet (the card's beats at 844 x 390) and an 8-frame strip of its best moment, with the `--still` before and after.

---

### home_01, Her lunch (heist, M), built in step 10
Already built. Two additions only, both cheap: ball_06 (the knitted ball) sits in the lady's knitting basket on the sill, so a player who wins the cat over sees it on the way in; and the cat's friend steps from this quest are what home_08 and the cat row in part 4 count.
**Done-check addition:** ball_06 is visible from the sill hop at morning and is a `lost_ball` with `ball_id` 06.

---

### home_02, The ball down the tiles (set piece and friendship, S), step 11
**Goal line:** "Get the ball down"
**Where and when:** the lady's front: chimney, roof tiles, gutter, water butt. Morning or midday (the crow is awake).
**Who and why:** a fuzzy tennis ball (ball_01) sits in the gutter, just poking over the edge. She looks at it, then up at the crow on the chimney. The crow is the answer, and she can see both from where she stands (bible rule 2).
**The puzzle:**
1. *Meet:* the first time, the crow ignores her. She sits still under the chimney (Sit) and it turns its head to look (friend step 1).
2. *Give:* the bottle top glints in the lane. She carries it and drops it under the chimney; the crow hops down to take it (friend step 2).
3. *Near:* next visit it lands on the water butt next to her (friend step 3).
4. *Call:* she Barks near the gutter; the crow flies to it, pecks the ball, the ball rattles down the tiles, bounces off the water butt lid and lands at her paws (friend step 4, best friend). From now on Bark calls the crow anywhere outdoors in the day.
**The trick:** the ball's route is visible the whole time (tiles to butt to paws), so the chain is the reward, not a surprise.
**Hints:** 1 she looks up at the crow; 2 the bottle top glints and her ears go up; 3 the crow hops one tile toward the gutter by itself.
**When it goes wrong:** she Barks before the crow trusts her: it flaps off to the big tree and comes back after a moment, a little huffy (a feather ruffle).
**The world answers:** the cat's head turns to follow the ball; the lady glances out; the crow bobs its head.
**Unlocks:** the crow's `fetch` everywhere outdoors in the day; ball_07, ball_16, ball_20, ball_23 become possible; home_11, home_15, home_17, home_18.
**Collects:** ball_01 (gutter); the black feather token (her basket).
**Friends:** the crow.
**Builds on:** step 11 crow (`friend`, `help(target)`, `barked(position)`), `lost_ball`, the scripted chain in crow.gd.
**New:** `carryable` for the bottle top (if step 11 did not add it).
**Alive moments:** the crow's head-tilt and wing flick (make the flick at least 4 frames; the step 11 check found it at 2), the ball's spring bounce, the cat's eye follow.
**Sound:** tile rattle (rising in pitch), a hollow bonk on the butt, a soft thump at her paws, one crow caw.
**Done-check:** from a fresh save the four friend steps happen in order and none can be skipped; a Bark before step 3 never brings the crow to the gutter; the ball lands within 0.3 m of her paws from any spot she Barks from inside 4 m; at night the crow does not come (it is asleep) and she looks at the dark big tree instead.

---

### home_03, Nose to nose (friendship, S), step 11
**Goal line:** "Wait by the molehill"
**Where and when:** the green, by the fresh molehill. Midday (the mole sleeps in the morning).
**Who and why:** the molehill twitches and a little earth falls off the top. She tips her head at it.
**The puzzle:**
1. Trot up: the earth stops moving (it heard her).
2. Lie down (Sit twice, or the nap pose) right next to it and keep still. Her ears twitch; the player must not move the stick for 3 seconds.
3. The mole's nose comes out, then its face, nose to nose with hers. A squeaky pink pig (ball_02) is pushed up out of the hill on its head.
**The trick:** the verb is doing nothing. Every other quest teaches doing; this one teaches stillness.
**Hints:** 1 she flattens her ears and lowers herself a little on her own; 2 the earth twitches again when she is still; 3 the nose shows for a moment.
**When it goes wrong:** she moves: the nose goes back in with a little "pop" and the earth settles. Try again at once.
**The world answers:** the daisies round the hill open (the token ring).
**Unlocks:** home_04 (the mole's door below), home_19 (with home_13).
**Collects:** ball_02 (on the mole's head); the ring of daisies token.
**Friends:** the mole.
**Builds on:** step 11 mole, `friend_step()`, the out depth about -0.04 from the step 11 check (the mole comes out of a hole, not off the grass).
**New:** a "still for N seconds" check in the quest runner (a `Wait` variant: `WaitStill(seconds, near)`) **new**, tiny.
**Alive moments:** the earth crumbs, her ear twitches while she waits (never still), the mole's sniff.
**Sound:** soft earth patter, a tiny squeak from the pig, a snuffle.
**Done-check:** holding still 3 s within 1 m always brings the mole at midday; any stick input under 3 s sends it back; in the morning it never comes (a snore from the hill instead).

---

### home_04, The coal-hatch hat (find, M), step 11
**Goal line:** "Find the way out"
**Where and when:** below: from the molehill down the mole's tunnels to the jam cellar and up out of the coal hatch in the back lane. Any time.
**Who and why:** the mole, now a friend, digs the molehill open into a door. Below is seen from the side (step 11 layers).
**The puzzle:**
1. Bark by the molehill; the mole digs her a door (`tunnel`). She drops below.
2. The tunnels fork three ways: one smells of earth (dead end with a worm), one of water (the brook end, closed until home_05), one of jam (the cellar). A sniff shows the jam trail.
3. In the cellar, the bottom row of jam jars hides the old cricket ball (ball_03). She nudges it out with her nose (and the jars wobble but don't fall, a hint for home_10).
4. The coal chute goes up. She jumps up the coal heap, pushes the hatch from below; it lifts and she comes out in the back lane with the round lid on her head.
**The trick:** the hat is the way out. The exit is something she wears.
**Hints:** 1 she sniffs toward the jam tunnel; 2 the jam trail shows; 3 the mole digs a hole by the coal heap so she can see the light.
**When it goes wrong:** the dead-end tunnel: she finds a worm (a sniff for the smell book) and the mole points its nose the other way.
**The world answers:** the child in the lane laughs and points; the lid stays on her head.
**Unlocks:** below for good; home_05 (the brook end of the tunnels), home_09, home_10.
**Collects:** ball_03 (behind the jars); the coal-hatch lid hat (hook 1); a worm smell.
**Friends:** the mole.
**Builds on:** step 11 mole `tunnel`, `layers.gd` `current_layer()` and `layer_changed`, the side camera.
**New:** `sniffable` with `smell_kind()` for the three tunnel smells; the hat slot on her head (one bone attach on the skinned dog) **new**.
**Alive moments:** dust motes in the cellar's light shaft, the jars' wobble, the lid's spring settle on her head.
**Sound:** earth scrape, glass jar clink, the iron hatch clang, the child's laugh.
**Done-check:** each of the three tunnel smells is a different colour ribbon; the water tunnel is visibly closed (a wet grating, the otter's shape behind it) until home_05; the hat stays on through a nap and comes off only at the hooks.

---

### home_05, Face in the grate (set piece, M), step 11
**Goal line:** "Swim the tunnel"
**Where and when:** the brook, the brick tunnel under the play street, the drain grate. Midday (the child is at the grate).
**Who and why:** the child drops a blue rubber ball (ball_04) through the drain grate and peers down, sad. The otter in the brook splashes her.
**The puzzle:**
1. *Win the otter:* it splashes her; she shakes off on it (`shook`), and it laughs (friend steps 1 and 2).
2. She fetches its smooth stone from the bank (step 3).
3. She walks into the deep water by the tunnel mouth and Barks: the otter swims beside her, nudging her on (step 4, `swim`).
4. In the dark tunnel there is one patch of light: the grate, with the child's face in it, laughing as she paddles past. The ball floats in the light; she takes it in her mouth.
5. Out at the far end into the brook, a shake, and drop the ball at the child's feet.
**The trick:** the child's face is the light in the tunnel. You find the ball by looking for the face.
**Hints:** 1 she looks at the dark tunnel mouth and whines; 2 the otter swims into the mouth and back out; 3 the otter swims ahead and stops under the grate.
**When it goes wrong:** she tries to swim in without the otter: the current gently washes her back to the bank, she sneezes.
**The world answers:** the child claps; the lady at her window smiles; the otter rolls on its back.
**Unlocks:** the otter's `swim`; the water tunnel from below (home_04's grating opens); home_13; crow gift 11 (sea glass).
**Collects:** ball_04; the smooth stone token on the kennel roof.
**Friends:** the otter, the child.
**Builds on:** step 11 otter, the brook, ground kind `water`, `shook(position)`.
**New:** `shook` if step 11 did not make it.
**Alive moments:** water caustics on the tunnel roof (one shared wind and water time), the child's blink, her head-up paddle.
**Sound:** the tunnel echo on her paddling, the child's laugh from above (filtered), a drip.
**Done-check:** the tunnel is readable at 844 x 390 with only the grate light (the look test's light look stays under 30 draws in the tunnel); she can never drown or get stuck: leaving the water at any point puts her on the nearest bank.

---

### home_06, The sock thief (heist, S)
**Goal line:** "Get the red sock"
**Where and when:** the lady's back garden, the washing line. Morning (washing day is every morning **[PICK]**, or two mornings in three).
**Who and why:** one red sock hangs lower than the rest. The dog stares at it; her tail goes.
**The puzzle:**
1. The lady pegs out a sheet, faces the line, then turns back to her basket every 6 seconds (her routine, visible).
2. Sneak under the line while she bends to the basket.
3. Tug the sock (hold Jump). The whole line twangs; every sheet billows up.
4. While the sheets billow (3 seconds) the window can't see her: run to her basket.
5. Drop the sock in her basket; a little wiffle ball (ball_11) rolls out of its toe.
**The trick:** her own tug makes the curtain that hides her.
**Two ways:** sneaky (above), or cute: sit in front of the lady and look at the sock; after a while she laughs and gives it to her, but the line doesn't billow and no sparrows fly (a smaller reward moment; same items).
**Hints:** 1 she watches the lady's back; 2 the sock swings in the wind toward her; 3 a gust billows the sheets once by itself, to show what they do.
**When it goes wrong:** the lady turns and sees her mid-tug: "Tut tut", the sock is pegged back on, a little higher. Next sheet, try again.
**The world answers:** sparrows burst off the line; the cat on the wall watches, tail flicking.
**Unlocks:** the red sock is the puppy's tug toy in step 12 (save key, nothing to build now).
**Collects:** ball_11 (in the sock's toe); the red sock in her basket.
**Friends:** none (the lady and the cat watch).
**Builds on:** the lady's step 10 notice and react ladder, `remembers`, the shared wind (playbook 4.9) for the sheets.
**New:** `tuggable` (hold Jump within 0.6 m); the lady's 6-second turn routine; the sheets as a cloth sim or a cheap vertex wave driven by the shared wind **new**.
**Alive moments:** 4, 9, 18, 19 (bible); the sock swings on the shared wind.
**Sound:** the line's twang, sheet flap, sparrows.
**Done-check:** the billow always lasts at least 3 s and blocks the window's sight test (raycast from the window to her hits a sheet); the sneak window is at least 1 s at normal speed (bible rule 5); the cute way also gives ball_11 and the sock.

---

### home_07, The postman's parcel (help, S)
**Goal line:** "Take it home"
**Where and when:** the play street. Midday.
**Who and why:** a parcel falls off the postman's bike as he rides past. He doesn't notice. She sniffs it: a smell ribbon of the lady's house (lavender and wool).
**The puzzle:**
1. Pick it up: it's heavy; she walks slower with her head low (heavy-carry gait).
2. Three doors on the street. A sniff at each: two smell wrong (one of fish, one of soap) and the ribbon matches the lady's.
3. Drop it on the lady's step and Bark.
**The trick:** the parcel's smell matches one door; you solve it with your nose.
**Hints:** 1 she sniffs the parcel; 2 the ribbon shows toward the lady's door; 3 the cat sits on the lady's step and stares.
**When it goes wrong:** a wrong door opens: a neighbour sniffs the parcel, shakes their head, closes the door (comic, no penalty).
**The world answers:** the lady opens it: knitting wool. The postman, riding back, sees and rings his bell; he gives her a marbled ball from his bag (ball_12). Next morning the lady has knitted her a scarf.
**Unlocks:** lady friend step 2; postman friend step 1; home_16.
**Collects:** ball_12 (from the postman's bag); the knitted scarf (hats, next morning).
**Friends:** none (the lady, the postman).
**Builds on:** step 10 `hello_kind()`, `remembers`, the day parts.
**New:** `carryable` with a heavy flag (the slow gait from the playbook's gait-by-distance table); `sniffable` doors; two background neighbours behind doors (a door that opens and a head; no full character) **new**.
**Alive moments:** the bike's wobble as the parcel falls, her strained head-low walk, the lady's surprise.
**Sound:** a parcel thud, the bell, paper tearing.
**Done-check:** the parcel can be dropped anywhere and found again; after a nap it is back on the lady's step with no reward (no softlock, no free reward); the scarf appears the next morning and not before.

---

### home_08, The cat's sunbeam (help, S)
**Goal line:** "Move the cat's cushion"
**Where and when:** the lady's front room. Midday and evening.
**Who and why:** the sun has moved; the cat's cushion is in the shade. The cat glares at the patch of sun on the floor.
**The puzzle:**
1. Get in (the window hop from home_01, or the door if the cat is already a friend).
2. Nudge the cushion across the floor into the sunbeam. At midday the beam is by the window; at evening it is by the fire (the answer moves with the time of day).
3. The cat steps onto it, turns three times, flops.
**The trick:** nap and come back, and the sun has moved, so the answer has moved.
**Hints:** 1 she looks from the cat to the sun patch; 2 the cat walks to the patch and sits in it, then glares back at the cushion; 3 the cushion is already halfway (the cat tried).
**When it goes wrong:** she pushes it into the fireplace at evening: the cat yowls, she pulls it back by the corner (Tug). Comic, never burns.
**The world answers:** the cat purrs and rubs against her for the first time. It pats its jingle ball (ball_13) out from under the cushion to her.
**Unlocks:** cat friend step 3 (the cat doesn't call the lady on her for a day); ball_23 (the cat lets her into the front room to get it from the hearth).
**Collects:** ball_13; a snap of the cat's yawn.
**Friends:** the cat.
**Builds on:** the look test's sun direction per day part (`fog_sky_affect` 0.2 note in step 11), the room from step 10.
**New:** `pushable` with a target marker per day part; the sunbeam as a projected light patch that matches the LOOK table's sun **new**.
**Alive moments:** dust motes in the beam, the cat's three turns, its tail tip.
**Sound:** cushion slide on wood, a long purr, the jingle ball.
**Done-check:** the sunbeam patch and the cushion target agree at midday and evening; at morning and night the quest doesn't offer (no sunbeam); the cushion resets to the shade at dawn.

---

### home_09, Glow-worm road (rhythm and find, S)
**Goal line:** "Follow the lights"
**Where and when:** below, a side tunnel off the mole's tunnels. Night only.
**Who and why:** in the day there's a black tunnel she can't see into (she whines at it). At night, glow-worms light it in a dotted line.
**The puzzle:**
1. Nap until night (the kennel or her basket).
2. Down below, the side tunnel is lit: follow the dots.
3. The tunnel ends in soft earth; Dig.
4. A glow ball (ball_10) rolls out and lights her face.
**The trick:** the key is the time of day. Napping is solving.
**Hints:** 1 (day) she whines at the dark tunnel; 2 (day) the mole looks at it and yawns, then mimes sleep; 3 (night) the glow-worms nearest her pulse brighter.
**When it goes wrong:** she goes in by day: pitch black, she bumps her nose and backs out with a sneeze.
**The world answers:** the glow-worms swirl up around her like sparks for a moment.
**Unlocks:** nothing new; it shows off night below.
**Collects:** ball_10 (it glows in the tin bath at night for good).
**Friends:** the mole (opened below).
**Builds on:** step 11 below, `day_listener`/`on_day_part`, ground kind earth.
**New:** `diggable` spot; the glow-worm dots as one particle system with no lights (emissive only, cheap) **new**.
**Alive moments:** the glow-worms' slow pulse (never on one beat: playbook rule 2), her eyes catching the light.
**Sound:** a soft chime per glow-worm passed, earth digging, a tiny gasp.
**Done-check:** the side tunnel is fully black by day and lit at night; the glow ball emits in the bath at night only; the draw count below at night stays inside the budget (the glow-worms are one draw).

---

### home_10, Sticky paws (heist, M)
**Goal line:** "Don't get caught"
**Where and when:** the jam cellar and the tunnels. Evening (the lady comes down for a jar).
**Who and why:** one jam jar on the cellar shelf is open. She sniffs: strawberry.
**The puzzle:**
1. Lick the jar. Her paws are sticky: she leaves red paw prints on every ground kind but water.
2. The cellar door creaks: the lady comes down with a lamp and follows the prints.
3. Get rid of the trail before she reaches you. Three ways:
   - walk through the brook (the water tunnel from home_05): prints stop at the water;
   - roll in the coal-dust pile by the hatch: paws go black, prints go grey and fade; a coal-black leather ball (ball_14) rolls out of the dust;
   - Bark for the otter, who splashes her clean.
4. Hide (any shadow) until the lady gives up and goes back up.
**The trick:** her own footprints are the danger, and she can see them as plainly as the lady can.
**Hints:** 1 she looks back at her prints and her ears go flat; 2 the coal pile puffs dust; 3 the otter's head pops up in the tunnel water.
**When it goes wrong:** the lady finds her at the end of the trail: "Tut tut", carries her up and gives her a bath in the tin bath (the balls sit on the side) and pops a tea cosy on her head to dry her ears.
**The world answers (escape):** the lady finds an empty jar and laughs at the red prints on the stairs.
**Unlocks:** nothing; a favourite.
**Collects:** a jam smell; a snap of her jam face; ball_14 only by the coal way (a reason to try another way); the tea cosy hat only by getting caught (a reason to fail once).
**Friends:** the otter (one of three ways).
**Builds on:** below, the lady's notice ladder, the step 10 lamp.
**New:** footprint decals by ground kind with a fade; the lady's follow-the-trail walk (she walks to the newest print she can see, with the lamp) **new**; the bath scene as a short scripted chain.
**Alive moments:** the lamp swinging, prints fading, the lady's squint.
**Sound:** sticky paw steps, the creaking door, the lady humming, a splash.
**Done-check:** all three escapes work; getting caught gives the tea cosy and never ends the evening (she is back in the yard after the bath); prints clear at dawn; the lady's trail-follow never walks through walls or into the brook.

---

### home_11, The bolted gate (help, S; teaches `unbolt`)
**Goal line:** "Open the gate"
**Where and when:** the back lane, the lock-up yard. Morning.
**Who and why:** the child's red ball (ball_09) is in the yard behind a gate bolted at the top. The child rattles the gate.
**The puzzle:**
1. She looks up at the bolt (her gaze leads the player's).
2. Bark: the crow lands on the gate and pecks the bolt back.
3. The gate swings; she trots in and brings the ball to the child.
**The trick:** the crow can do things up high that she can't (taught alone, on a bolt in plain sight: bible rule 1).
**Hints:** 1 she looks at the bolt; 2 the crow lands on the lane wall and looks at the bolt; 3 the crow pecks it once, then waits.
**When it goes wrong:** she Barks too far away (over 6 m): the crow lands next to her instead and tilts its head.
**The world answers:** the child hugs the ball, then rolls it to her; she brings it back (a short game of fetch, two throws).
**Unlocks:** `unbolt`; the lock-up yard; home_14 (the twist).
**Collects:** ball_09 (the child gives it to her after the fetch game).
**Friends:** the crow, the child.
**Builds on:** step 11 crow `unbolt`, `helpable` with `help_kind` unbolt, `can_help_at(p)`.
**New:** a short fetch-with-the-child loop (two throws, `carryable`) **new**, small.
**Alive moments:** the crow's peck (three pecks, each a little different), the gate's creaky swing with a spring settle.
**Sound:** pecks on iron, the bolt's clack, the gate creak.
**Done-check:** the gate only opens by the crow; at night the gate stays shut and she looks at the sleeping crow in the tree; the gate stays open for good after.

---

### home_12, The whole street plays (set piece, L)
**Goal line:** "Everyone out!"
**Where and when:** the play street and the whole of Home. The morning after the bath holds 24 balls.
**Who and why:** the lady gives her the last ball (ball_24), and the child knocks on the door.
**The beats (bible part 8 and step 12):**
1. The lady comes out with her old dog's ball (ball_24) and sets it in the bath's last socket.
2. The child knocks; one by one the neighbours, the friends and the cat come out.
3. She knocks the tin bath over: 24 balls roll down the street.
4. The chain: balls off the bins, the crow drops one from the chimney, the mole pops up under one, the otter splashes one back, the puppy and the plank, the train crosses the viaduct and everyone looks up (the snap).
5. Everybody plays; the lady laughs; the High Street arch opens behind the bunting and the lady clips on her lead.
**The trick:** every friend she made does their thing at once; it's a parade of everything she learned.
**Unlocks:** the High Street.
**Collects:** the whole-street snap; crow gift 12 the next morning.
**Builds on:** everything; this is step 12's centrepiece. Nothing here is new beyond step 12's frog, puppy and plank.
**Done-check:** it can start from the bench with 24 balls set; it plays the same on a phone at under 150 draws (balls are one multimesh); every friend in it is one the save says she has (a friend she hasn't met isn't there).

---

### home_13, The lady's glasses (find and help, S)
**Goal line:** "Find her glasses"
**Where and when:** the lady's back garden and the little pond. Midday.
**Who and why:** the lady squints at her newspaper, holding it far away, then close, then sighs. A glint at the bottom of the pond.
**The puzzle:**
1. She notices the lady's squint (step 10 notice ladder, reversed: the dog notices the person).
2. A sniff at the lady's chair: a ribbon of her smell runs to the pond (she leaned over to feed the fish).
3. The glint is too deep. Bark for the otter (it comes up the brook to the pond).
4. The otter dives and comes up on its back with the glasses on its tummy, and a red and white float ball (ball_15).
5. She carries the glasses to the lady.
**The trick:** the glint is the hint, and only a friend can reach it.
**Hints:** 1 she looks from the lady to the pond; 2 the glint flashes in time with the lady's sighs; 3 the otter's head pops up in the pond.
**When it goes wrong:** she jumps in herself: she paddles on the top, can't dive, and comes up with a lily pad on her head (the lily pad hat).
**The world answers:** the lady puts the glasses on, sees the dog clearly, and laughs at the lily pad (if worn). Best friend.
**Unlocks:** lady best friend (the shopping trip to the High Street waits only on the 24 balls); home_19; crow gift 7 (her earring) on the sill.
**Collects:** ball_15; the lily pad hat (by trying it herself first); a snap of the otter on its back.
**Friends:** the otter.
**Builds on:** step 11 otter (`fetch` from water), `carryable`, `sniffable`.
**New:** the pond (a small water plane joined to the brook's water kind); the otter's path from brook to pond (it hops a low wall) **new**.
**Alive moments:** the newspaper's flutter on the shared wind, the otter's roll, water ripples.
**Sound:** the lady's sigh, a plop, a happy "Oh!".
**Done-check:** the otter only comes if home_05 is done; the glasses can be dropped anywhere and return to the pond at dawn; the lily pad only comes from her own jump in.

---

### home_14, Pigeons on the roof (help, S; the twist on `unbolt`)
**Goal line:** "Open the shed"
**Where and when:** the lock-up yard. Morning.
**Who and why:** the lock-up's shed has a second bolt, at the top, under the gutter. Four pigeons sit along the gutter and the crow won't land among them (it hops on the lane wall and caws at them).
**The puzzle:**
1. Get onto the low roof (bin, wall, roof: the ball_08 route).
2. Run along the roof edge (running makes noise): the pigeons scatter.
3. Bark from below: now the crow lands and pecks the bolt.
4. Inside the shed: a speckled ball (ball_16), which the pigeons had been sitting on in their gutter nest, rolls down the gutter and in through the shed door with her.
**The trick:** first clear the way for your friend (the bolt idea from home_11, plus a new obstacle).
**Hints:** 1 she looks at the pigeons; 2 the crow caws at them; 3 one pigeon flutters off when she gets close, to show they scare.
**When it goes wrong:** she Barks with the pigeons there: they all coo louder; the crow flaps off. No harm.
**The world answers:** the pigeons land on the lady's washing line (and the lady shoos them; a little callback to home_06).
**Unlocks:** the shed (where the plank for step 12's puppy moment lives **[PICK]**).
**Collects:** ball_16.
**Friends:** the crow.
**Builds on:** home_11, step 11 `unbolt`, `barked(position)`.
**New:** the pigeons (four birds sharing one scatter behaviour; the step 11 crow's flight code with a different model) **new**.
**Alive moments:** the pigeons' head bobs (each its own rhythm), the scatter, the crow's indignant caw.
**Sound:** coos, a clatter of wings, the crow.
**Done-check:** with any pigeon still on the gutter the crow never lands on the bolt; they come back by the next morning until the quest is done, and never after.

---

### home_15, The bin-lid drum (rhythm and friendship, S)
**Goal line:** "Play with the child"
**Where and when:** the back lane by the bins. Evening (before the child's tea).
**Who and why:** the child bangs a stick on a bin lid: bang, bang, bang-bang. It looks at her and waits.
**The puzzle:**
1. The child plays a pattern of 3 to 5 beats.
2. She answers with Barks in the same pattern (Bark button timing, with a forgiving window of 0.25 s either side).
3. Three rounds, each a bit longer. On the third, the child jumps for joy and a super-bouncy ball (ball_17) pops out of its pocket and bounces off every bin.
**The trick:** her Bark is an instrument.
**Hints:** 1 the child plays slower; 2 the child points at her on each beat; 3 the child plays a two-beat pattern only.
**When it goes wrong:** a wrong answer: the child giggles and plays it again, slower. There's no losing, just slower.
**The world answers:** the lady opens her window to listen; the cat's ears turn; the crow (if awake at dusk) bobs its head in time.
**Unlocks:** child friend step 3; a paper crown hat.
**Collects:** ball_17; the paper crown.
**Friends:** the child.
**Builds on:** `barked(position)`, the step 10 day parts.
**New:** a small rhythm checker in the quest runner (`Event("drum")` with the beat list as data); the child's stick-on-lid animation **new**.
**Alive moments:** her head tilt between beats, the lid's ring wobble.
**Sound:** the bin lid (three pitches: centre, edge, rim), her barks pitched to match.
**Done-check:** the timing window is at least half a second wide (bible rule 5); it can't be failed; the rhythm data lives in the quest's .tres so the young designer can write new patterns without code.

---

### home_16, Howl along (rhythm, S)
**Goal line:** "Sing with the radio"
**Where and when:** under the lady's window. Evening (the radio is on).
**Who and why:** the radio in the window plays a slow tune; the lady sways.
**The puzzle:**
1. Sit under the window.
2. Hold Bark to howl: a long note. Howl when the tune goes up (the lady's sway shows the beats).
3. Two good howls in a row: the lady leans out and sings too.
**The trick:** a long hold on the same button she taps everywhere else.
**Hints:** 1 she tilts her head at the radio; 2 the lady sways bigger on the high notes; 3 the cat yowls on the high note (badly).
**When it goes wrong:** she howls at the wrong time: the cat puts its paws over its ears (a snap moment).
**The world answers:** the lady throws her a soft felt ball (ball_18) from the window.
**Unlocks:** lady friend step 3.
**Collects:** ball_18; the radio-tune smell **[PICK: smell of the lady's cocoa]**; a snap of the cat's paws over its ears.
**Friends:** the lady (the cat helps by being terrible).
**Builds on:** step 10 lamp and window, `barked`.
**New:** hold-to-howl (a long press of Bark) **new**; the tune as a list of high-note times in the .tres.
**Alive moments:** the lady's sway, the lamp glow, her throat moving on the howl.
**Sound:** the radio tune (one short loop), her howl, the lady's singing.
**Done-check:** a tap of Bark still barks (only a hold over 0.4 s howls); the radio is only on at evening; the ball lands within her reach every time.

---

### home_17, The milk bottle and the blue tit (help, S)
**Goal line:** "Help the little bird"
**Where and when:** the lady's front step. Morning (the milk is there).
**Who and why:** a blue tit pecks at the foil top of the milk bottle, can't get through, and flutters off, then back.
**The puzzle:**
1. Nudge the bottle (gently) so it tips into the empty milk crate, foil up and tilted.
2. Now the blue tit can reach the cream; it pecks a hole and drinks.
3. It hops onto the crate's edge, and she sees a ping-pong ball (ball_19) in the bottom of the crate.
**The trick:** a nudge that's helpful rather than naughty. Her pushing can be kind.
**Two ways:** nudge it into the crate (kind), or knock it over (naughty): the milk spills, the cat comes and drinks it, the blue tit still gets some, the lady tuts. Same ball either way, different smiles.
**Hints:** 1 she looks at the bird, then the bottle; 2 the bird pecks harder and flutters at the crate; 3 the bottle wobbles toward the crate on its own.
**When it goes wrong:** the spill (above), and fresh milk at dawn.
**The world answers:** the blue tit perches on her head for a moment.
**Unlocks:** the blue tit's white feather on the crow's sill (gift 10).
**Collects:** ball_19.
**Friends:** the blue tit (not a helping friend; a small bird with a moment).
**Builds on:** `pushable` (from home_08), the step 11 bird flight.
**New:** the blue tit (a tiny bird; reuses the pigeon or crow flight code) **new**.
**Alive moments:** the blue tit's quick head flicks, the perch on her head (her eyes go up).
**Sound:** tiny pecks on foil, a tit's two-note call, a glass clink.
**Done-check:** both ways give the ball; the bottle and milk reset at dawn; the bird is never harmed by the bottle (it hops away before any tip).

---

### home_18, The puddle at dusk (secret and find, S)
**Goal line:** none (a secret)
**Where and when:** the puddle by the kennel. Evening to see; morning to get.
**Who and why:** at dusk the puddle by the kennel mirrors the viaduct. In the reflection a shiny silver ball sits on a ledge of the arch, one that can't be seen by looking up (the ledge faces away).
**The puzzle:**
1. At evening she looks into the puddle (stand over it; the camera dips): her face in the puddle winks at her (the bible's secret), and the silver ball shines on the reflected ledge.
2. She can't reach it, and the crow is going to sleep in the big tree.
3. Nap until morning. Bark under that arch: the crow fetches the ball (ball_20).
**The trick:** the puddle shows what the world hides, and the puzzle spans a night.
**Hints:** there are none (it's a secret: bible part 3). The only nudge: her ears go up when she walks past the puddle at dusk.
**When it goes wrong:** she Barks under the arch at evening: the crow caws sleepily from the tree.
**The world answers:** the crow bobs; the puddle winks again next evening.
**Collects:** ball_20; the wink snap.
**Friends:** the crow.
**Builds on:** step 11 crow `fetch`, the look test's evening grade.
**New:** a cheap planar reflection or a baked reflected card in the puddle (one draw; a mirrored camera is too costly: use a hand-placed reflected sprite of the arch and ball, lit by the evening grade) **new**.
**Alive moments:** the wink (her reflection does it, she doesn't), the puddle ripple on the shared wind.
**Sound:** a single drip, a sleepy caw.
**Done-check:** the ball on the ledge is invisible from every ground camera angle; the reflection shows it only at evening; the crow fetches it only in the day.

---

### home_19, The bones under the rose (secret, S; a little sad, a little sweet)
**Goal line:** none (a secret)
**Where and when:** the lady's rose bed. Any time once the lady is a best friend.
**Who and why:** a sniff in the rose bed shows an old, faint, deep smell, one she has never had in the smell book.
**The puzzle:**
1. Sniff: the faint ribbon gets stronger as she walks; it's strongest at the foot of the old rose.
2. Dig.
3. Up come old bones, a dog's chewed ball (ball_21), and a small collar.
4. The lady comes out. She kneels, holds the collar, and smiles. She puts the bones back, but gives her the old ball.
**The trick:** the smell book: a smell that's faint means old. No goal line; you only find it by sniffing everywhere.
**The world answers:** the lady sits on the bench with the collar for a while; the cat sits with her.
**Unlocks:** sets up ball_24 (the lady's own ball, given before the street party, is from this same dog).
**Collects:** ball_21; the collar snap (the lady frames it on her wall).
**Friends:** the lady (the mole dug the green, so digging is known).
**Builds on:** `diggable`, `sniffable`.
**New:** a faint smell strength (ribbon alpha by distance) **new**, tiny.
**Alive moments:** the lady's slow kneel, the rose petals on the shared wind.
**Sound:** soft digging, one quiet piano note **[PICK]**, the lady's small laugh.
**Done-check:** the faint smell only shows once the lady is a best friend; the dig never loses the roses (the bed restores at dawn); the lady's moment can't be interrupted by the cat's notice ladder.

---

## 6. Free finds (balls with no quest of their own)

ball_05 (hedge), ball_06 (knitting basket), ball_07 (big tree), ball_08 (lock-up roof), ball_22 (viaduct beach ball), ball_23 (sooty chimney ball). Each is a short route; each is in the ball table with its how. They are the "8 to 12 finds" the bible asks for each place, together with the balls inside quests.

**Done-check for a free find:** it reacts (wiggle or glint, ears up) when she is within 3 m; it is reachable from where she first sees it, or she looks at the friend or route that reaches it; it is a `lost_ball` with its `ball_id` and is in the right bath socket.

---

## 7. The order to build them in (one lane each, after step 11)

1. **Lane A, the toolkit** (one builder, first): `carryable`, `sniffable`, `diggable`, `pushable`, `tuggable`, `shook`, `photo_taken`, the hat slot, footprint decals, `WaitStill`, hold-to-howl, the rhythm checker. Each with a tiny bench test. Everything after leans on these.
2. **Lane B, the quest skeleton and bench** (brief 151, already queued): quest.gd, the step types, the runner, the bench.
3. **Lanes C to H, the quests, in parallel once A and B are in:** C home_06 + home_07; D home_08 + home_17; E home_09 + home_10; F home_11 + home_14; G home_13 + home_19; H home_15 + home_16 + home_18. Free finds go with whichever lane is nearest.
4. **Step 12:** frog, puppy, plank, home_12.

Each lane: one .tres per quest in `game/quests/data/home/`, scene work only in its own spots, proof from the bench. Lanes don't touch each other's files.

## 8. Questions for Stephen and the young designer (none block the build; each has a default)

1. Washing day every morning, or two mornings in three? (default: every morning)
2. Hint timings 45, 90 and 150 seconds? (default: yes)
3. Is ball_24 the lady's old dog's ball the right feeling, or too sad? (default: keep it; it's warm, and it's the reason she throws the party)
4. The sooty ball down the chimney: fun, or does the fireplace scare small players? (default: keep; the fire is always out when she goes in)
5. A tune for the radio: does Stephen have one he loves, or does a builder write 8 bars? (default: a builder writes it)
