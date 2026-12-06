# Biscuit Bandit: the quest bible

How the puzzles, unlocks, things to collect and quests fit together, and how the team hand-designs them one at a time for the next six months. Written 5 Dec 2026 by Claude in Duet for Stephen, the young designer (the young designer) and the builder sessions on the box. Planning stays with Fable, building with Opus.

Everything marked **[PICK]** is the designer's suggestion, not Stephen's answer. Each one is a row in a table, so changing it costs a line. Stephen and the young designer's own ideas always win.

---

## 0. How to use this

**If you are designing (Stephen, the young designer):** read parts 1 to 4 once. Then design with the quest card in part 6 (a blank copy is in `QUEST-CARD-TEMPLATE.md`). A card can start as one sentence, a sketch or a voice memo; Claude turns it into a full card and the builders build it. Part 8 has the first quests already written, so you can see what a finished card looks like.

**If you are building (box director, lanes):** this is the design source for every quest, collectible and unlock from step 12 on. Read part 7 (the rules) and part 9 (how quests are built as data) before your first quest lane. Every quest also passes the animation playbook's checklist (`docs/animation/ANIMATION-PLAYBOOK.md`, section 9) and the quest checklist in part 9.

**The one-line test for every idea:** would a child laugh, and would a dog really do it?

---

## 1. What a quest is in this game

She is a home dog with a corner full of neighbours, not a stray and not a criminal. A quest is a small story about her and someone (a person, an animal, the street itself), solved with the things a dog can do, and it ends with the world changing a little and remembering it.

Six pillars. If an idea breaks one, change the idea.

1. **Mischief, never crime; comedy, never failure.** Getting caught is a "Tut tut", a sheepish sit and another go. There is no fail screen, no timer that ends the game, no dog warden.
2. **Dog verbs only.** She solves everything with what a dog does: sniff, dig, carry one thing in her mouth, bark, be cute, sneak, jump, swim, tug, nudge. No inventory screen, no crafting, no keys in a menu. If she has it, you can see it in her mouth.
3. **The gaze is the hint.** She looks at the thing that matters, her ears turn to the sound, her nose pulls her toward the smell. A player who is stuck watches the dog, not a text box.
4. **The world answers back.** Every solution ends in a reaction you can see and hear: birds lift, the lady laughs, a window opens, the ball rattles down the tiles. Players remember cause and effect (animation playbook rule 9).
5. **The street remembers.** What she does stays done (a plate stays dropped until morning, a friend stays a friend, a ball stays in the tin bath). Morning resets the small mess and keeps the big changes.
6. **Small hands, one finger, phone on its side.** Nothing needs two fast fingers. Timing windows are generous. Text is four words at most in a bubble and five on the goal line.

---

## 2. Her toolbox: the verbs

### What she can do (and what it does to the world)

| Verb | Button | What it can do | Builder contract |
|---|---|---|---|
| Trot, run, sneak | stick (+ push to run, Sneak toggle) | Sneaking past someone who would "Tut tut"; running makes noise and wakes things | `player_dog`, speed bands |
| Jump | Jump | Onto walls, bins, windowsills, the low roof; over the brook | ledges in TOWN |
| Bark | Bark | Calls the nearest friend who can help; startles birds; makes a sleeper wake; makes a hidden thing answer (an echo, a squeak) | `barked(position)`; group `hears_bark` **[new]** |
| Sniff | Actions panel (or hold still 1 s) **[PICK]** | Shows a smell trail for a few seconds (a soft coloured ribbon); finds what is buried or hidden | group `sniffable` **[new]**, `smell_kind()` |
| Dig | Actions panel, on earth | Digs up what is buried; makes a molehill a door below (with the mole) | group `diggable` **[new]**; ground kind `earth` |
| Carry / drop | tap the thing / tap again | One thing at a time, in her mouth. Can be given to a person, dropped in a place, or swapped | group `carryable` **[new]** with `carry_id` |
| Nudge / push | walk into it | Rolls a ball, pushes a door ajar, knocks a pot (comic), slides a crate | group `pushable` **[new]** |
| Tug | hold Jump next to it **[PICK]** | Pulls a rope, a sock off the line, a blanket off a chair | group `tuggable` **[new]** |
| Be cute | Actions panel | Wins people over (friend steps), gets a treat, distracts a guard | `hello_kind()` (step 10) |
| Sit, nap | Actions panel, the basket | Sit is the "sorry"; a nap moves the day on (morning, midday, evening, night) | `day_listener` (step 10) |
| Swim | walk into deep water | Paddles with her head up; with the otter, swims the brook tunnel | ground kind `water` |
| Shake off | automatic after water | Splashes anyone near (a comic tool: wake the sleeping cat) | `shook(position)` **[new]** |
| Photo | Actions panel | Takes a snap for her album (part 4) | `photo_taken(subject_id)` **[new]** |

### What her friends can do

A friend is called by Bark when it can help nearby (step 11 contract `friend`, `helpable`). Each friend opens a whole kind of place.

| Friend | Where | Help (`help_kind`) | What it opens | Round |
|---|---|---|---|---|
| The crow | anywhere outdoors | `fetch` from heights, `unbolt` the top bolt of a door | gutters, roofs, high shelves, any door bolted at the top | step 11 |
| The mole | under the green | `tunnel` from molehill to molehill | below: tunnels, the jam cellar, the coal hatch | step 11 |
| The otter | the brook | `swim` through water tunnels, fetch from the water | the brick tunnel under the street, the bottom of the pond | step 11 |
| The frog **[PICK]** | the water butt and the pond | `hop` across lily pads, croak to make others look away **[PICK]** | stepping stones, a distraction | step 12 |
| The puppy **[PICK]** | next door | `follow` her and copy what she does: two dogs push what one can't | heavy things, the plank, the big set piece of step 12 | step 12 |
| Later friends **[PICK]** | one per new place: a pigeon on the clock tower (High Street), a sausage dog (Park), a gull (Harbour), a goat (Farm) | each one help kind, each one new kind of place | the city | step 13 on |

**Rule for new friends:** one new help kind each, never two friends who do the same job. A friend's help must be visible as an animal doing an animal thing (the crow really pecks at the bolt; the mole really digs).

### What the neighbours do

People are the puzzle's other half. Each has a routine by the time of day, something they care about, a way they notice her (playbook: notice, pause, act) and four friend steps (step 10).

| Who | Cares about | Notices her by | Their reaction ladder |
|---|---|---|---|
| The old lady | her lunch, her cat, her washing | sight through her window | looks up, then "Biscuit!", then a finger wag "Tut tut", then laughs if she is cute |
| The postman | his round, his parcels, his bike | sound (her bark) | jumps, then "Oi!", then a pat if she brings back what he dropped |
| The child **[PICK]** | balls, chalk, the drain grate | everything | always delighted; follows her; tells on nobody |
| The cat | its sunbeam, its cushion | always awake, pretending not to be | ignores her, then a tail flick, then calls the lady (step 10 loop) |

---

## 3. Kinds of things to do

Seven kinds. A good place has some of each, so a play session can be a heist, a find and a little kindness in ten minutes.

| Kind | What it is | Size | Example |
|---|---|---|---|
| **Heist** | take something someone is guarding, comically | M to L | the old lady's lunch (built) |
| **Help** | do a favour for a person or an animal | S to M | bring the postman his dropped parcel |
| **Friendship** | the four steps from stranger to best friend | four small beats over days | the crow's four steps |
| **Find** | a hidden collectible, with a little route to reach it | S | a lost ball in the gutter |
| **Rhythm** | something that only happens at one time of day | S | glow-worms below at night |
| **Set piece** | a big chain reaction everyone remembers | L | the ball down the tiles; the whole street playing |
| **Secret** | something you only find by looking, with no goal line | S | the dog's face in the puddle at dusk winks back **[PICK]** |

**Mix per place [PICK]:** 1 or 2 heists, 4 to 6 helps, 1 friendship per animal and per person, 8 to 12 finds, 3 to 4 rhythms, 1 set piece, 5 or more secrets.

---

## 4. What she collects, and where it shows

Rule: **every collectible lives somewhere in the world, never only in a menu.** Home slowly fills with the story of her life, so the corner by her basket becomes her museum.

| Family | How many | Where it shows at home | How you get them | What completing it does |
|---|---|---|---|---|
| **Lost balls** (step 11 pick) | 24 in Home; then 12 per new place **[PICK]** | the tin bath by her kennel | finds and helps; no two alike (tennis, a squeaky pig, a cricket ball, a glow ball...) | at 24 in Home, the whole street plays (step 12 set piece) |
| **Friend tokens** | one per friend step | in the world: a black feather in her basket, a ring of daisies round the molehill, a smooth stone on the kennel roof, a scarf on her from the lady | friendship quests | best friend: the friend's daily gift starts |
| **Crow's gifts** | 12 **[PICK]** | a row on the kitchen windowsill | one each morning once the crow is a best friend; some only after a certain quest | a full windowsill: the crow gives her a crown of bottle tops **[PICK]** |
| **Smells** **[PICK]** | 30 in Home, then a page per place | a "smell book" as her sniffing in the basket at night (a dream of the 3 best) | sniff new things; rare smells only at one time of day | sniff trails last longer and show further |
| **Snaps** (photos) **[PICK]** | 20 moments per place | pinned on the cork board in the kitchen | Photo action at the right moment (a cat yawn, the train on the viaduct, the mole in its hat) | an album page; the lady frames her favourite |
| **Silly hats** **[PICK]** | 12 to start (the coal-hatch lid is the first) | on hooks by the back door; she can wear one | found in quests, given by friends | wearable everywhere; neighbours react to some |
| **Dog friends** (the Park) | 18 kinds (KINDS lane) | their photos on the fridge | befriend each kind in the Park | each one you befriend can be chosen at the start ("pick your dog") |

**Counting rule:** no on-screen counters while playing. The count shows where the things are (8 balls in the bath) and on the pause page.

---

## 5. How things unlock

Unlocks follow **who she knows and what they can help with,** not keys and not levels. A new place opens because a friend shows her the way, and it stays open.

### The chain [PICK, from the box's city plan: one place at a time, Home first, then the High Street, the Park, the Harbour and the Island, Downtown last]

| # | Place | Opens when | New friend (help) | Its big moment |
|---|---|---|---|---|
| 1 | **Home** (the corner) | the start | crow (fetch, unbolt), mole (tunnel), otter (swim), frog, puppy | the whole street plays (24 balls) |
| 2 | **The High Street** (through the arch) | the old lady is a best friend and takes her shopping on her lead | pigeon on the clock tower (rings the bell, so everyone looks up) | the market heist: a string of sausages, a chase through the stalls |
| 3 | **The Park** (through the secret gap) | the mole shows her the gap under the fence | the sausage dog (squeezes through small gaps) | fetch tournament with all 18 kinds |
| 4 | **The Harbour** | the otter swims her down the brook to the sea | a gull (snatches things from the air) | ride the little ferry |
| 5 | **The Island and the statue** | the ferry, once the ferryman is a friend | none new; all friends meet her there | climb to the balcony at the statue's feet |
| 6 to 12 | Pier and big wheel, Beach, Museum, Painted boats, Farm, the Hill, Downtown | each by a friend from the place before | one each (a goat on the Farm, a dog in the lift Downtown...) | one each (the dinosaur's bone, rolling down the hill, the lift to the top) |

### Unlock rules
- **Soft gates, never walls.** She can see the next place before she can go (the arch, the gap under the fence, the sea at the end of the brook). Seeing it is the invitation.
- **Abilities come from friends, not upgrades.** She never gets stronger; she gets more friends.
- **No backtracking chores.** A new friend can be useful in old places (the gull at Home too), so old places get new finds, but no quest needs a long walk back.
- **Nothing locks forever.** A quest missed today happens again tomorrow, at the same time of day.

---

## 6. The quest card

Every quest is one card. A card is complete when a builder could build it without asking. A blank one is in `QUEST-CARD-TEMPLATE.md`.

| Field | What goes in it |
|---|---|
| **Name** | short and fun ("The ball down the tiles") |
| **Id** | place + number, e.g. `home_07` (never reused) |
| **Kind and size** | heist, help, friendship, find, rhythm, set piece or secret; S (2 to 5 minutes to play), M (about 10), L (20 to 30) |
| **Where and when** | the place, the spot, the time(s) of day |
| **Who and why** | who wants what, in one sentence, and how the player learns it **without reading** (a look, a sniff trail, a bubble of four words at most) |
| **Goal line** | five words at most, top left ("Get the ball down") |
| **Steps** | the beats in order, each a thing the player does and what the world does back |
| **The trick** | the one clever idea in it (one per quest; part 7) |
| **Hints** | three levels, only when the player has been stuck for a while: 1 she looks at it; 2 a sniff trail or a friend's face appears; 3 the friend does the first half |
| **When it goes wrong** | the comic beat when she is caught or gets it wrong, and how she tries again (never a fail screen) |
| **The world answers** | the reaction at the end (who notices, what moves, what sound) |
| **Reward** | what changes for good in the world, plus any collectible |
| **Remembers** | the save keys it sets (`quest.home_07.done`, `ball.07`...) and what morning resets |
| **Needs** | verbs, friends, contracts and props; anything new marked **new** |
| **Alive moments** | which of the playbook's 24 moments it shows off (by number) |
| **Sound** | the 2 to 4 sounds that make it |
| **Proof** | the beats to put on the 844 x 390 sheet |
| **Open questions** | anything Stephen or the young designer has to decide |

---

## 7. Rules for hand-designing puzzles

1. **One new idea per puzzle.** Teach it alone, then test it with a twist, then combine it with an old idea. The crow's fetch is taught on a gutter you can see, tested on a gutter around a corner, then combined with the water butt bounce.
2. **Solvable by looking.** The answer is visible from where the problem is (the bolt at the top of the door, the crow on the chimney above it). If the player needs something from another place, the dog looks toward it.
3. **Two ways when you can:** a sneaky way and a cute way. Both work; the world reacts differently.
4. **Chain reactions are the treat.** At least one step per place where one thing knocks the next (ball, tiles, water butt, cat, lady). Build each chain from real physics or a tween with springs, never a cut.
5. **Fair for small hands.** Timing windows of at least half a second; nothing needs two fingers at once; anything that needs speed can also be done by sneaking slowly.
6. **Time of day is a dimension.** Some things only happen at night (glow-worms, the crow asleep, the lamp-lit window). A player who naps to change the time is solving a puzzle.
7. **Mess resets at dawn, progress never does.** Knocked pots stand again in the morning; a friend stays a friend. No softlocks: anything she can carry goes back to where it came from if she drops it somewhere silly and naps.
8. **No pixel hunts.** Anything usable is big enough at phone size and reacts when she is near (a wobble, a glint, her ears up). If the playtest shows nobody found it, it was too hidden.
9. **Never explain with text.** Four words in a bubble is the most. If a quest needs more words, the quest needs a better look.
10. **Every quest ends with someone smiling.** The lady laughs, the child claps, the crow bobs its head. Even a heist ends warm.
11. **Playtest by watching.** Give the young designer (or anyone new) the phone and say nothing. Write down where they stop, what they try first, and when they laugh. Change the quest, not the player.

### Pacing **[PICK]**
- First 2 minutes of any new place: one easy find and one face she already knows.
- A big moment at the end of each place; a small laugh every 2 to 3 minutes.
- About 1 to 2 hours of play per place at the end, about 10 to 12 hours across the twelve.

---

## 8. The first quests, written

### Home: already built or in step 10 and 11
| Id | Name | Kind | One line |
|---|---|---|---|
| home_01 | Her lunch | heist, M | win over the cat, hop in at the window, take the old lady's lunch, get away or get a "Tut tut" (step 10) |
| home_02 | The ball down the tiles | set piece, S | Bark the crow down; it knocks a ball out of the gutter, down the tiles, off the water butt, to her paws (step 11) |
| home_03 | Nose to nose | friendship, S | lie still by the fresh molehill until the mole pops up (step 11) |
| home_04 | The coal-hatch hat | find, M | through the tunnels, up the jam cellar, out of the coal hatch with the lid on her head (step 11) |
| home_05 | Face in the grate | set piece, M | swim the brick tunnel with the otter while the child laughs down through the drain grate (step 11) |

### Home: new, for the rounds after step 11

**home_06, The sock thief** (heist, S). Morning, the old lady's washing line. *Who and why:* one red sock dangles lower than the rest; the dog stares at it and her tail goes. *Goal line:* "Get the red sock". *Steps:* 1 sneak under the line while the lady pegs out sheets; 2 Tug the sock (hold Jump); the whole line twangs and the sheets billow; 3 run to her basket. *The trick:* the billowing sheets hide her from the window for 3 seconds. *Goes wrong:* the lady sees her: "Tut tut", the sock goes back on the line, try again after the next sheet. *World answers:* sparrows burst off the line (moment 18 and 19), the cat watches from the wall. *Reward:* the red sock in her basket for good; it becomes the tug toy the puppy plays with in step 12. *Needs:* `tuggable` **new**, wind on the washing (playbook 4.9). *Alive:* 4, 9, 18, 19. *Sound:* line twang, sheet flap, sparrows.

**home_07, The postman's parcel** (help, S). Midday, the street. *Who and why:* a parcel falls off the postman's bike; he doesn't notice and rides on. She sniffs it: it smells of the lady's house (sniff trail to her door). *Goal line:* "Take it home". *Steps:* 1 pick it up (it's heavy: she walks slower, head low); 2 follow the smell to the right door (two wrong doors smell different); 3 drop it on the step and Bark. *The trick:* the smell of the parcel matches one door. *Goes wrong:* a wrong door: a neighbour opens it, sniffs the parcel, shakes her head, closes it. *World answers:* the lady opens up: knitting wool! She knits the dog a scarf over the next day. *Reward:* the scarf (silly hat family), a friend step with the lady and the postman. *Needs:* `carryable`, `sniffable` **new**, a heavy-carry gait (slower, head low).

**home_08, The cat's sunbeam** (help, S). Midday into evening, the old lady's front room. *Who and why:* the sun moves and the cat's cushion is now in the shade; the cat glares at the patch of sun on the floor. *Goal line:* "Move the cat's cushion". *Steps:* nudge the cushion into the sunbeam (it is in a different place at each time of day). *The trick:* nap and come back, and the sun has moved, so the answer has moved. *World answers:* the cat stretches, purrs, and for the first time rubs against her. *Reward:* a cat friend step; the cat stops calling the lady on her for one day. *Needs:* `pushable` **new**, a real sun direction from the LOOK table (step 11 look test).

**home_09, Glow-worm road** (rhythm and find, S). Night, below. *Who and why:* below at night, glow-worms light a side tunnel that is pitch dark in the day. *Steps:* follow the glow; dig through the soft end; a lost ball (the glow ball) rolls out. *The trick:* the only way to see the tunnel is to nap until night. *Reward:* the glow ball (it glows in the tin bath at night). *Needs:* mole tunnel, `diggable`, the night look below.

**home_10, Sticky paws** (heist, M). Evening, the jam cellar. *Who and why:* the jars of jam on the cellar shelf; one is open. *Steps:* 1 lick the open jar; her paws are now sticky and leave red paw prints; 2 the lady comes down with a lamp, following the prints; 3 she must walk through the brook, or roll in the coal dust, or have the otter splash her, before the lady finds her. *The trick:* her own footprints are the danger. *Goes wrong:* the lady finds her at the end of the trail: "Tut tut", and gives her a bath (a comic bath scene). *Reward:* a jam smell for the smell book, a snap of her jam face. *Needs:* footprint decals by ground kind, the lady's follow-the-trail behaviour **new**.

**home_11, The bolted gate** (help, S, teaches `unbolt`). Morning, the lock-up yard. *Who and why:* the child's ball is in the yard; the gate is bolted at the top. *Steps:* she looks up at the bolt (the gaze hint), Barks, the crow lands on the gate and pecks the bolt back, the gate swings. *Twist later:* home_14 puts a bolt where the crow can only reach if she first scares the pigeons off the roof. *Reward:* a ball, the child's friend step.

**home_12, The whole street plays** (set piece, L). Any day once the tin bath holds 24 balls. *Steps:* the child knocks on the door; one by one the neighbours, the friends and the cat come out; balls everywhere; the puppy, the plank, the crow and the passing train (Stephen's doc's moment). *World answers:* everybody. *Reward:* the High Street arch opens (the lady takes her shopping). *This is step 12's centrepiece.*

**More Home seeds** (one line each, for the team to grow into cards): the bin-lid drum (Bark rhythm game with the child); the puddle mirror at dusk (secret); the milk bottle and the blue tit (help); the lady's lost glasses (find, at the bottom of the pond, with the otter); the radio in the window (rhythm: she howls along at evening); the train on the viaduct (snap); the hedge maze for the puppy (help); dig up the lady's buried bone collection from years of dogs before (secret, a little sad, a little sweet).

### The High Street: seeds [PICK]
The clock tower pigeon (ring the bell so the whole street looks up: a distraction tool); the butcher's sausage string (heist, L, a chase through the market); the busker's hat (be cute, coins appear); the bakery's back door at dawn (rhythm); the lost child at the market (help: sniff the way back to the mum); the hat shop window (silly hats); the umbrella stand on a rainy day **[PICK: rain as a weather]**; 12 balls.

### The Park: seeds [PICK]
The secret gap (the mole shows it); meet the sausage dog first (Stephen's question 5, the designer's answer); fetch with every kind; the duck pond and the bread lady; the bandstand on Sunday (rhythm); the kite in the tree (crow); the big dog who is scared of the small one (help); 12 balls.

---

## 9. How quests are built (for the builders)

### One quest, one data file
Quests are data, so many builders can work on different quests at the same time without touching each other's files.

- `game/quests/quest.gd`: a `Resource` with `id`, `place`, `kind`, `times_of_day`, `goal_line`, `steps` (an array of step resources), `reward`, `remembers` (keys it writes), `resets_at_dawn` (keys morning clears).
- `game/quests/steps/`: a small set of step types reused by every quest: `GoTo(marker)`, `Carry(carry_id, to_marker)`, `Bark(near)`, `FriendHelp(kind, target)`, `Sniff(smell_kind)`, `Dig(spot)`, `Tug(target)`, `Nudge(target, to_marker)`, `Wait(day_part)`, `Sneak(past, unseen)`, `Event(name)` for anything bespoke.
- `game/quests/data/<place>/<id>.tres`: one file per quest card. The card's id is the file name.
- `game/quests/quest_runner.gd`: one autoload that watches the active quests, sets the goal line, raises hints after a stuck timer, and writes the `remembers` keys through the step 10 save (`remembers`, `save_state()` / `load_state()`).
- Bespoke moments (the ball down the tiles) live in the place's scene as a scripted chain and fire with `Event(name)`.

The step types grow slowly; a quest that needs a new one says so in **Needs**, and that type gets its own small lane first.

### The quest bench
A debug scene (in the drawer) that lists every quest by place and can start any quest at any step at any time of day, with the save in the state that step needs. Every quest lane proves its quest from the bench and from a fresh save.

### Quest checklist (with the playbook's section 9)
- [ ] Plays start to finish from a fresh save, and from the bench at every step.
- [ ] Survives Continue at every step (quit and reload mid-quest).
- [ ] No softlock: every carried thing returns home at dawn; every gate it opens stays open.
- [ ] The goal line is five words or fewer; every bubble four words or fewer.
- [ ] The three hint levels fire when stuck and never when not.
- [ ] Getting it wrong is a comic beat with an instant retry.
- [ ] The world answers back at the end (one reaction at least), visible at 844 x 390.
- [ ] The playbook's Alive checks pass for every character in the quest.
- [ ] The budget holds in the quest's busiest view (under 150 draws, 60,000 triangles).
- [ ] A contact sheet of its beats at 844 x 390 in the release note.

### How a quest goes from idea to the game
1. **Idea:** Stephen or the young designer says it (a sentence, a sketch, a voice memo) in Duet.
2. **Card:** Claude writes the full card, marks what is new, and asks at most one question.
3. **Brief:** the box director (Fable) groups cards into a round and writes the lane briefs.
4. **Build:** Opus lanes build each card as data plus any new step type or prop.
5. **Look:** the director looks at the contact sheet and plays it from the bench.
6. **Playtest:** Stephen or the young designer plays it on the phone, without help. Notes go back as card changes.
7. **Ship:** in the next deploy line Stephen sends.

**Rough pace [PICK]:** a round of 6 lanes can build about 4 to 6 small quests, or 2 medium and 1 large, plus their props. Home's 12 written quests and its seeds are about 3 rounds after step 11.

---

## 10. Questions only Stephen and the young designer can answer

Answer any time; until then the [PICK] stands.

1. Do the friends open the new places (the mole shows the Park gap, the otter swims her to the Harbour)? **[PICK: yes]**
2. Which collectibles do you love most: balls, crow's gifts, smells, snaps, silly hats? Keep three, cut the rest? **[PICK: balls, hats, snaps first]**
3. Should she wear the hats everywhere, and do neighbours react? **[PICK: yes, some do]**
4. Rain as a kind of weather that changes puzzles? **[PICK: later, from the High Street]**
5. Is "Tut tut" the only "caught" beat, or does each person have their own? **[PICK: each person their own]**
