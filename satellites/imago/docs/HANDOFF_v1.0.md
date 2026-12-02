# IMAGO: Everything Comes Home — Design Handoff v1.0

2 December 2026 · Stephen, SWS Strategic Media · for the development team

---

## 0. How to read this

This is the complete design. It replaces handoff v0.2 and folds in Astra's v0.3 review. You do not need either earlier document.

- **Sections 1 to 9** specify Week 1, the Kitchen. This is the vertical slice and the demo. Build this first and nothing else until it is fun.
- **Section 10** outlines Weeks 2 to 5 at a level meant for planning, not building.
- **Section 14** is the build order with acceptance targets. Start there if you want the first task.
- **Appendices A to C** are a content pool to pick from later. None of it is launch scope.
- **Appendix E** lists what changed since v0.2 and why.

Every number in this document is a starting value for tuning. Nothing here has been measured on a build, because there is no build yet.

**Your first task:** the first returning fish (milestone M1 in section 14).

---

## 1. The game

IMAGO is a one-room game where nothing dies and everything becomes something else.

You live in a room with one window and one table. On the table is a living model of the world outside the window. Drop a potato on the model and a house-sized potato lands outside. Visitors cross the plain toward your house, each wanting something from your room. You cannot hurt them. You can only change them.

Whatever you make out there eventually walks home, knocks on the glass, climbs in, shrinks, and lands on your shelf as the next thing to throw. And every drop you make tonight falls out of the sky tomorrow.

**The canon chain:** throw a potato at a visitor and it lays a fish. The fish, left on soil, becomes a plant. The plant, left alone, grows legs and walks home. You recognise it. You throw it.

**Store line:** Defend a tiny world on your kitchen table by turning impossible visitors into stranger things, then welcome your creations home and get ready for yesterday to fall out of the sky.

**Title:** IMAGO is the final stage of an insect's metamorphosis and the Latin for "image". "Everything Comes Home" is the proposed subtitle, pending Stephen's call and a name clearance check.

### Pillars

1. **Nothing dies.** Every hit and every loss is a transformation. Nothing is ever deleted: it is changed, carried, stored, or waiting.
2. **Your arsenal is your consequences.** Every weapon on the shelf is something you made earlier that came home.
3. **That one is mine.** Every Thing keeps one small mark and one knock rhythm for its whole life, through every form. The player should say "that's my fish" when it is a chair with legs.
4. **One world, two readings.** The window and the table show the same world at once, mirrored across the sill.
5. **Dream logic, strict rules.** Every becoming is fixed and learnable. Surprise comes from what wanders in and from what you forgot you made.
6. **Every chain is a tune.** Each family has a voice and each contact an interval, so a chain of becomings plays a phrase.

### Format

Phone first, portrait, one thumb. Tablet and desktop layouts follow. A five-week campaign plus replayable modes. No network or AI calls at run time. Premium, with the Kitchen as the free demo (assumed, not decided).

---

## 2. Screen and controls

### Layout

From top to bottom:

1. **The window.** The plain seen from the house, side-on, deep, to a low horizon.
2. **The sill.** A fixed line. Your house sits on it.
3. **The table.** The same plain as a miniature, reflected across the sill.
4. **The shelf.** Seven slots in one row.
5. **The tool row.** Seven slots: potato sack, five tools, jar.

The window and table are the same height. The two tray rows sit outside the mirrored area and line up with the seven columns of the plain.

One set of world coordinates drives both views. Column is shared. Depth projects to equal distances on either side of the sill, so a Thing in the window is always directly above its miniature. Far is the top of the window and the bottom of the table. Visitors enter at the far edge and converge on the sill.

### The grid

7 columns by 8 rows. The grid is for resting and aiming:

- A cell holds one resting Thing or one blocking fixture.
- Tools and drops target cells.
- Walkers and visitors move smoothly across the plain and are not locked to cells.

Keep seven columns. Six would remove the centre column that mirroring effects depend on.

### Aim time

While a drag is in progress the whole simulation runs at one third speed: movement, ageing, cooldowns and sky drops alike. Interface motion stays at full speed. A full pause is available in assist settings. Background the app and the night stops and saves.

A promised warning never gets shorter in real time because of aim time.

### Interactions

| Action | How | Notes |
| --- | --- | --- |
| Throw a Thing | Drag from shelf or sack to a table cell | An aim puck floats above the thumb. The target cell is outlined on the table and in the window, joined by a faint vertical line. |
| Set a Thing down | Toggle Throw to Set Down on the tray, then drag | Lands on one cell, no impact, no laying. For gardening and for big old Things. |
| Lamp | Drag the lamp token to a cell | Lights a 3x3 patch. Stays where you put it until moved. |
| Glass | Drag the glass token to a cell | Rains on a 3x3 patch for 3 seconds. Refills in 8. |
| Breath | Select breath, then drag a direction across the table | A gust along that line. 4-second recovery. |
| Clock | Drag the clock token to a row | Ages that row one step. 16-second recovery. No twisting gesture. |
| Finger | Select finger, then press and hold a cell | Press contact. 2-second recovery. |
| Inspect | Tap anything | Shows its name, traits, generation, what it is carrying, and its known becomings. |
| Latch | Tap the sill | Opens or closes the window to things coming home. |
| Cancel | Release back on the tray or off the board | No cooldown, no item used, nothing logged. |

Rules for aiming:

- Cells snap. A chosen cell stays chosen until the thumb clearly crosses into the next one. A drop never jumps to a visitor somewhere else.
- A throw has a fixed short flight time. The preview shows where a moving visitor will be when it lands.
- A Thing's preview shows its footprint and where it will bounce. A tool's preview shows its footprint.
- The outcome is decided at one instant in the simulation. A morph animation is never a window of immunity.
- A plain drag from the shelf always means throw. Wind and Press need their tool selected first, so nothing destructive hides behind a long press or a swipe.

### Reading the board without a HUD, mostly

- **Stacks.** A visitor's body shows one bulge per Thing still inside. The Watcher reveals the families as a small strip beside the visitor. Tap for detail.
- **Cooldowns.** The lamp refills with light, the glass refills with water, the clock winds. A short number appears on selection if needed. Clarity beats a pure no-HUD rule.
- **Guests.** The first three waiting at the window are shown one by one, then a grouped queue with a count.
- **Colour is never the only cue.** Every state also has a shape or a gesture.

### Accessibility

Tap-source then tap-target as an alternative to dragging. Left or right tray. Full pause assist. Reduced motion. Separate audio sliders. Captions for warning sounds.

---

## 3. Core loop

1. **Throw.** Drag a Thing from the shelf onto the model. It lands outside at full size.
2. **Lay.** If it lands on a visitor, the visitor lays the next Thing it was carrying and shrinks. Your Thing bounces to the next cell and rests there.
3. **Become.** Everything resting outside keeps changing. Soil, water, light, wind, time and your finger each turn a Thing into a different Thing by a fixed rule.
4. **Come home.** Anything that ends up with legs heads for the house.
5. **Let in.** It knocks its own rhythm on the glass. Open the window and it climbs in, shrinks across the sill, and lands on the shelf one generation older.
6. **Throw again.** It is a weapon with a history now, carrying a trait from each form it has been.
7. **Tomorrow.** Every throw you made tonight falls from the sky tomorrow night, same place, same moment.

Every throw is three decisions: what it does to the visitor now, what it becomes later, and where it lands tomorrow.

---

## 4. The rule contract

This section is the simulation. Where a description elsewhere seems to disagree with it, this section wins.

### 4.1 Time

- Fixed simulation tick of 1/30 second with interpolated drawing. All timers are whole ticks.
- Aim time changes how fast ticks accumulate. It does not change what a tick is.
- The same save, seed and inputs must reproduce the same night. If builds on different platforms must match exactly, use fixed-point or quantised positions.

### 4.2 Board layers

Three layers per cell:

1. **Terrain.** Soil by default. Salt, puddles, chalk lines and light are terrain effects, so a Thing can stand on them.
2. **Occupant.** One resting Thing or one blocking fixture.
3. **Movers.** Walkers and visitors pass over cells freely.

### 4.3 What a Thing is

- **Identity.** A permanent ID, a visible mark, and a short knock motif. These never change.
- **Family.** Tuber, Fish, Plant, Walker, Egg or Bone in Week 1.
- **Variant.** A named special form within a family, such as Trouser Fish. A variant always has exactly one rules family.
- **Traits.** Up to three, ordered, no duplicates. A fourth pushes out the oldest.
- **Generation.** Starts at 1. Plus one each time it enters through the window.
- **Lineage.** Compact records of every form it has been, with parent links for splits.
- **Owner.** Exactly one of: the world, a shelf slot, the jar, a container, or a dormant parcel. Every transfer is explicit. This is how nothing gets lost or duplicated.

### 4.4 Contacts

There are six transformation contacts: **Soil, Water, Light, Wind, Time, Press.**

Impact is not a contact. It is the separate act of a thrown Thing landing, which makes visitors lay (4.6).

A contact fires once per exposure, not every frame:

- Each Thing keeps a latch for water, for light, for its current resting episode on soil, and for the gust that is moving it.
- Leaving the wet or lit area, or starting a new rest somewhere else, clears that latch. Becoming something else does not.
- A fresh, deliberate use of a tool is always a new contact, even if the Thing was already wet or lit.

**Soil** fires when a Thing has rested on bare soil for its family's soil delay: 2 seconds for most, 6 for an Egg. It fires once per resting episode. Picking a Thing up and setting it down again starts a new episode. Walking and waiting at the window never count as resting.

**Time** has two sources. Natural ageing fires the Time becoming when a Thing has spent its family's full age delay in its current form. The clock tool fires an extra Time step at once.

| Family | Natural age delay |
| --- | --- |
| Tuber | 30 s |
| Fish | 18 s |
| Plant | 10 s |
| Walker | 24 s |
| Egg | 20 s |
| Bone | 45 s |

Becoming resets the age clock. Things on the shelf, in the jar, inside a container, in a parcel, or standing on Salt do not age. At dawn every Thing left outside gets exactly one Time step, and the results of that step do not get another.

### 4.5 Order of events in one tick

1. Committed impacts and changes of owner.
2. Deliberate tool contacts.
3. Contacts from visitors' bodies.
4. Environmental contacts.
5. Natural ageing.

Within a group, order by source ID then target ID. A Thing changes form at most once per tick; any other contact still valid waits for the next tick. A Thing that was just picked up or contained drops its queued contacts. A fixture's effect never chains without limit inside one tick.

### 4.6 Impact and laying

- One thrown Thing is one impact event with one ID, however many cells it covers.
- A visitor lays at most once per impact event, then cannot lay again for 0.6 seconds.
- Laying takes the top Thing of the visitor's stack and places it behind the visitor, away from the house.
- The laid Thing starts with one trait: the trait of the striker's current family.
- The visitor shrinks one size. Emptied, it becomes a husk.
- The thrown Thing is not used up. It bounces to the next cell in the throw direction and rests.
- After any throw there is a 0.8-second recovery before the next. This, not scarcity, is what stops a potato machine gun.

### 4.7 Placement

When a Thing needs a cell (laid, bounced, split, released):

1. Try the intended cell.
2. Search outward by distance, breaking ties by row then column.
3. If the board is full, the Thing stays as a visible, inspectable bundle attached to its source.

Nothing is ever erased for lack of room.

### 4.8 Traits

A Thing gains a trait when it leaves a family: the trait of the family it just was.

| Trait | Left behind by | What it does |
| --- | --- | --- |
| Heavy | Tuber | Its impact makes a visitor lay up to two Things. It moves at half speed. |
| Slick | Fish | Slides past blocking fixtures. The finger cannot pin it, though Press still transforms it. |
| Rooting | Plant | Cannot be pushed or blown. Wind still transforms it. Soil delay is 1 second. |
| Legged | Walker | Walks home whatever its family. |
| Hollow | Egg | One payload slot. Releases its payload on impact. |
| Sharp | Bone | Its impact makes a visitor lay from the bottom of its stack. |

Heavy plus Sharp lays up to two from the bottom.

Rare traits come only from an unattended Egg hatching or from the chimney:

| Rare trait | What it does |
| --- | --- |
| Shadowed | Its impact also lands on the mirrored column. Same impact ID, so one visitor still lays once. |
| Many | Splits into three on its next impact, once in its life. The children do not have Many. |
| Loud | The nearest visitor walks toward its landing cell for 3 seconds. Each visitor responds at most once every 4 seconds. |
| Glass | Visitors cannot see, eat or collide with it while it rests. It can still hit them. |

### 4.9 Generation

Generation is size. Generations 1 and 2 land on one cell. 3 to 5 land on a plus of five. 6 and up land on a 3x3. The footprint is always previewed before release, and Set Down always uses one cell.

### 4.10 Growth limits

These are visible to the player, not hidden.

- At most 64 active Things and 12 visitors. Past that, arrivals wait as parcels with a count, and the player unpacks them at dusk.
- Each root Thing has a brood budget of 12 extra descendants per night. Splits spend it and share it.
- A Tree drops at most three Eggs a night. A Nest hatches three in total. Coral covers at most four cells.

### 4.11 Fixtures

A Thing that becomes a fixture keeps its ID, mark and lineage. A timed fixture curls back into a named return form when it expires. A permanent fixture can be packed into a dormant token at dawn and placed again at dusk.

If visitors have no path to the house, they wait 2 seconds with a clear warning, then squeeze through one marked fixture, folding it into a token. The player cannot wall the house off.

### 4.12 Randomness

Four sources only: the visitor schedule, an unattended Egg's hatch, the chimney's rare trait, and the chimney's sky object. Each has its own seeded stream, so one extra hatch does not change tomorrow's visitors. Nothing else rolls dice. The Daily Night seed includes the rules version and a UTC date.

### 4.13 Saves

Save the tick, every ID and owner, traits, lineage, pending events, latches, cooldowns, visitor state, payloads, random streams, brood balances, last night's committed log and tonight's draft log, with a schema version and a rules version. Autosave at dusk, at dawn, and when backgrounded.

---

## 5. The 36 becomings (Week 1)

Six families, six contacts. Each result has a job in a fight. Timed fixtures return to the form named in brackets when they expire.

A note on tone: Bone is not a dead Thing. It is the architecture inside a Thing, folded outward and still breathing.

### Tuber (the potato)

The starting Thing. The sack never runs out.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Potato Vine**, fixture, 20 s (Tuber) | A low hedge. Anything crossing it is slowed for 2 seconds. |
| Water | **Potato's Breath**, fixture, 8 s (Tuber) | Its eyes become nostrils and it exhales a cloudy face over a 3x3 patch. Visitors cannot see resting Things inside it. |
| Light | **Watcher**, Tuber variant | The potato opens its eyes. Shows the stack inside every visitor in its row. |
| Wind | **Rolling Spud**, Tuber variant | Rolls down the gust line and hits the first visitor it meets. |
| Time | **Yesterday's Doormat**, fixture, 24 s (Tuber) | Its skin peels into a mat with tiny clock hands. Spreads to at most three cells. Things resting on it age twice as fast. |
| Press | **The Apology**, fixture, one use (Tuber) | Flattens into two clasped hands that look terribly sorry. Holds the first visitor to cross for 4 seconds. |

### Fish

Usually the first thing a visitor lays.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Fishplant** (Plant) | The canon step. A plant with scales for leaves. |
| Water | **Fish in a Coat**, Fish variant | Three heads in one raincoat. Unpacks into three Fish as cells come free. A cohort that has done this cannot do it again. |
| Light | **Lantern Fish**, fixture, 20 s (Fish) | Dries, inflates, floats up, and lights its own cell and the four beside it. |
| Wind | **Flying Fish** | Glides to the end of the gust and lands as an Egg. |
| Time | **Bones** (Bone) | Folds into its own skeleton, which goes on breathing. |
| Press | **Three Little Excuses** | Three Eggs with round faces that point at one another, on the nearest free cells. |

### Plant

The slow middle of every chain. Left alone, it is the one that comes home.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Tree**, fixture, permanent | Blocks its cell. Drops one Egg every 20 seconds, three a night at most. Needs a fresh rest: a Fishplant only becomes a Tree if you move it and set it down again. |
| Water | **Bloom**, fixture, 16 s (Plant) | Each visitor within three cells detours once to smell it for 5 seconds. |
| Light | **The Long Wrist**, fixture (Plant) | Leaves flatten into fingers on an implausibly long wrist. Reaches one cell a second toward the lamp, three cells at most, and pulls back before it turns. A wall you steer. |
| Wind | **Forwarding Addresses** | Leaves fold into envelopes with roots sticking out. Three seedlings land downwind and share one brood budget. |
| Time | **Walker** | Its roots pull free and turn out to be legs. It heads for the house. |
| Press | **Welcome Tongue**, fixture, 16 s (Plant) | A leaf rolls out like a tongue. Anything crossing it moves at double speed. |

### Walker

Anything with legs. It is going home, and what happens on the way decides what arrives.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Sitter** (Plant) | Only if it is pinned or parked. It puts roots down and is a Plant again. |
| Water | **Trouser Fish**, Fish variant, Legged | Its legs become striped trousers and the waistband becomes a mouth. One and a half times Walker speed, and water does not slow it. |
| Light | **Shadow Twin**, 8 s | Its shadow stands up and walks the mirrored column. Each visitor that meets the shadow stops to look for 3 seconds. This is a decoy, not the rare Shadowed trait. |
| Wind | **Tumbler** | Blown over, it rolls through visitors as one impact, then curls into an Egg. |
| Time | **The Spare Room**, Walker variant | A hinged door grows in its belly. It picks up the next resting Thing it meets and carries it whole. Its next impact lets the passenger out. |
| Press | **Egg** | The finger folds it back up, traits and all. Your way to stop one when the shelf is full. |

### Egg

A delay you control. On the shelf or on Salt it waits for ever. On bare soil you have 6 seconds to decide.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Nest**, fixture (Bone) | Hatches a small Walker every 12 seconds, three in all, then folds into Bone. |
| Water | **Lifeboat Egg**, Egg variant | The shell opens into a boat and the yolk wears a life ring. Carries one Thing over water, following the last gust or drifting toward the sill. |
| Light | **Walker** | Hatches on purpose, with all its traits. |
| Wind | **Runaway Button**, Egg variant | Two holes open and it rolls on its edge to the end of the gust. Moves it, hits nothing. |
| Time | **Something Else** | Hatches unattended into a random family with one rare trait. The only dice in the rules. |
| Press | **Yolk Sun**, fixture, until dawn (Egg) | Cracks. The yolk rises and lights that cell. |

### Bone

The best building material.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Rib Fence**, fixture, until dawn (Bone) | Three cells wide. Visitors go around. |
| Water | **Coral**, fixture, permanent | Grows a cell every 8 seconds, four at most. A visitor crossing it lays one Thing, at most once every 4 seconds. |
| Light | **Chalk Line**, terrain, 20 s (Bone) | Three cells long. A Walker that touches it follows it to the end, not home. |
| Wind | **The Whistling Finger**, Bone variant | A joint bends into an accusing finger and its knuckle whistles. Every visitor in the row stops and looks for 4 seconds, once per gust. |
| Time | **The Previous Version**, fixture, permanent | A relief portrait of its earlier forms pressed into the ground. A Thing set down on it copies its traits, and nothing else. |
| Press | **Salt**, terrain, until dawn (Bone) | Covers its cell and the four beside it. Walkers will not cross. Nothing standing on it changes or ages. |

### The first-night proof

No tool is needed for the canon chain:

1. The Usher lays a Fish.
2. After 2 seconds on soil it becomes a Fishplant. That rest has now spent its Soil contact.
3. After 10 seconds as a Plant it becomes a Walker.
4. It walks home, knocks, and comes in.
5. You throw it.

The tutorial gives this a safe column and enough time to finish.

### Chains worth knowing

- **The lighthouse:** Fish, light, Lantern Fish, which lights the Egg beside it, which hatches a Walker on purpose.
- **The leash:** Fish, time, Bones, light, Chalk Line, to steer Walkers away from a full shelf.
- **The preserve:** Bones, press, Salt, then set a Thing on it so it stays exactly as it is.
- **The orchard:** Fishplant, pick up, set down, Tree, for Eggs every night of the week.

---

## 6. Visitors

A visitor is a stack of Things walking toward one object in your room. You beat it by emptying it before it arrives.

- **No health bars.** Its size is its stack.
- **Emptied visitors become husks:** permanent landmarks for the week, each of which changes the plain.
- **Visitors are not evil.** Each wants one thing and walks toward it.
- **One that arrives squats** on the object it wanted (section 7).
- **Their bodies are contacts too.** A body contact touches a given Thing once per crossing.
- **Anything a visitor eats is carried, not destroyed.** It shows as an extra bulge and comes out again when the visitor lays.
- **Every special move has a tell** you can see, at least 2 seconds ahead.

### The Week 1 cast

Stacks are listed top first.

| Visitor | Wants | Carries | Twist | Husk |
| --- | --- | --- | --- | --- |
| The Usher | The shelf | Fish, Fish, Egg | None. Tall, on stilt legs, walks straight. The tutorial. | A signpost. Walkers that pass it turn around once. |
| The Moth Choir | The lamp | Egg x4 | A singing cloud. Solid only where light falls. Elsewhere throws pass through. | A streetlamp. Lights its cell for good. |
| The Twins | The window | Plant, Egg (each) | A mirrored pair. Hit one and it lays, while the other picks up the nearest resting Thing and holds it. Hit the other within 1 second and it lays too and lets its captive go. | An arch. Things passing through move to the mirrored column. |
| The Tide | The glass | Fish x3, Bone | A puddle three cells wide with a face. Everything it covers touches water. | A pond. Wets its cell for good. |
| The Weather | Your breath | Plant, Plant, Fish | Brings its own wind and blows resting Things back toward the house. | A weathervane. Shows where the next visitor will enter. |
| The Creditor | The clock | Bone, Bone, Egg | Walks backwards. Everything within one cell of it ages a step as it passes. | A sundial. Things on its cell age at double speed. |
| The Appetite | The potato sack | Tuber | A mouth on legs. Picks up resting Things in its path and adds them to its stack. If it steps on Salt it turns inside out, lays everything at once, and the Salt folds back into Bone. | A well. Drop a Thing in and get it back next night. |
| The Landlord | The table | Twelve Things | Night seven only. As wide as the horizon. | A door. |

### How a fight reads

- The Watcher shows what each visitor in its row is carrying, in order.
- Heavy makes a visitor lay two. Sharp pulls from the bottom. That is the whole targeting system.
- What a visitor lays lands behind it. You fight in front and garden behind.
- Most visitors are a problem and an ingredient. The Tide drowning your fence is also turning stranded Walkers into Trouser Fish.

---

## 7. Home

The mood of the game is: kind to the player, rude to the player's plans.

1. **Nothing is lost, only changed.**
2. **Every setback leaves a souvenir** that is strange, not strictly worse, and sometimes better.
3. **Rude events are announced.** The player is surprised by what happens, not that something happened.
4. **One big rudeness per night.** The rest is the player's own doing.
5. **A joke never takes away aim, hides a warning, or removes a favourite Thing for good.**

### Recognition

When a Thing comes home it knocks its own motif on the glass. The first time each Thing comes home there is a brief close shot: it looks at you, then at the potato sack, then back at you. This is the emotional centre of the game and is worth more polish than any other single moment.

### Guests

A homecoming Thing waits at the window through three moods.

| Mood | How long | What it does |
| --- | --- | --- |
| Polite | 20 seconds | Knocks. Waves. Let it in any time. |
| Bored | 15 seconds | Fidgets and taps on the glass. |
| Up to something | Then | Does its mischief once, with a 2-second tell, then walks back onto the plain and rests. |

Guests are admitted in order of arrival unless the player taps a specific one.

| Guest | Mischief | Souvenir |
| --- | --- | --- |
| Tuber with legs | Wears the potato sack as a sleeping bag and snores out small potatoes. | One of the next five potatoes from the sack has legs. The preview shows which. |
| Fish with legs | Drinks the glass, then becomes the glass. | The next pour leaves one Fish behind after the rain. Then the glass is a glass again. |
| Plant with legs | Grows a window box and asks the outside world to admire it. | One Egg at next dusk. Its leaves sit on the window frame and never cover a warning. |
| Egg | Hatches on the sill, unsupervised. | Something Else, which joins the queue as a Polite guest. |
| Bone with legs | Rattles. The nearest visitor walks toward the house for 3 seconds. | It settles as a Rib Fence right outside your door. |
| The Spare Room | Lets itself in, points at one Thing on the shelf, and tucks it inside its belly. Tap a different Thing during the tell to change its mind. | It stays on the shelf holding its passenger. Throw it and you get both back. |
| Anything Hollow, to a full shelf | Starts unpacking its luggage on the sill. | Its payload joins the queue as a Polite guest. |

### Squatters and bent tools

A visitor that reaches the house walks in, with a tell, and sits on the object it wanted. That tool is out of use.

**Eviction:** throw a Thing onto the model of your own house. It lands on your real roof. Each thud is an impact on every squatter, by the normal laying rules. What they lay comes out at the sill. An emptied squatter leaves.

The potato sack still hands out potatoes while squatted, so eviction is always possible.

A tool that has been sat on comes back **Bent**:

| Tool | Bent version |
| --- | --- |
| Lamp | Lights a full row, not a 3x3 patch. |
| Glass | Never empties, but only drips: one cell at a time. |
| Breath | Blows both ways along the line at once. |
| Clock | Runs backwards and apologises before each tick. Turns Things in the row one step back in their lineage. Identity, generation and passengers are unchanged. |
| Finger | Presses the chosen cell and its mirror in the other half of the board. |
| Shelf | Gains an eighth slot. Its contents trade places with the next slot along on a fixed, visible cycle. |
| Potato sack | Every third potato comes out with its eyes already open. |
| Window latch | Becomes a revolving flap. Lets in one guest every 4 seconds while open. |

Bent is offered, not imposed. The recovered tool shows its new behaviour on the model before the player uses it. At any dawn a Bent tool can be left in the kitchen sink and is straight again by dusk.

### Losing a night

When three objects are squatted at once, a 15-second countdown starts for those three. Free any one and it stops. If it runs out, the room turns: the wallpaper grows, the floor goes soft, and you become a Thing.

1. Which Thing depends on which three visitors were sitting (Appendix C). It gets a name and an Almanac page.
2. You play a short scene as that Thing, steering it with one thumb toward a lit window.
3. The same night restarts with the board as it stood at the turn. The intruders become dormant tokens. There is a short dusk to recover.
4. Everything that was on your shelf is carried back to you by the Thing you became, which arrives before the first wave. Nothing is copied.
5. Bent tools stay bent. The failed attempt's throws are never used as tomorrow's sky.
6. At most one such souvenir per night.

### Three settings

The becomings are identical on all three. Only pressure changes.

| Setting | What changes |
| --- | --- |
| Gentle | Visitors walk slower. Guests stay Polite as long as you like. Longer tells. |
| Proper (default) | As written. |
| Rude | Guests skip Polite. Two big rudenesses a night. A lost night seals the Jar until your next successful dawn. |

---

## 8. A night, and the week

### A night is 240 simulation seconds

| Phase | Seconds | What happens |
| --- | --- | --- |
| Dusk | 0 to 20 | No visitors. Unpack parcels, place packed fixtures, set up. |
| The visit | 20 to 180 | Visitors arrive in waves. Every one is timed so it can reach the house by 230. |
| The small hours | 180 to 230 | No new visitors. Things come home. |
| Dawn | 230 to 240 | Remaining visitors are walked offstage as dormant tokens. Guests still outside wait there for next dusk. Everything outside gets one Time step. Timed fixtures curl up. |

Late visitors are never teleported onto a tool to force an ending. The last throw that counts for tomorrow's sky is at 228.

The plain persists across the whole week. At dawn any permanent fixture can be packed into a token and placed again at dusk, so the board cannot silt up.

### Week 1, night by night

One new relationship per night. The first minute of night one is quiet, and the first Thing that comes home is the reward.

| Night | New tool | New visitor | What the player learns |
| --- | --- | --- | --- |
| 1 | Potato sack | The Usher | Throw, lay, soil, ageing, coming home, the shelf. |
| 2 | Lamp | The Moth Choir | Light. The Watcher. Harmless shadows rehearse last night's throws across the window. |
| 3 | Finger | The Twins | Press. Folding a Walker into an Egg. Yesterday starts falling. |
| 4 | Glass | The Tide | Water. Visitors as ingredients. |
| 5 | Breath, chimney | The Weather | Wind. Breeding a Thing on purpose. |
| 6 | Clock, jar | The Creditor, The Appetite | Time on demand. Salt. Keeping one Thing. |
| 7 | None | The Landlord | Everything. |

### The Landlord

The Landlord arrives on night seven as wide as the horizon, wanting the table itself. It carries twelve Things and crosses the plain in a fixed time, so the night is a race to empty it with everything the plain has become. If it reaches the house it sits on the table and the room turns at once.

Its husk is a door. You go outside for the first time, walk across your own garden, shrink as you cross the far edge, and land on a table in a bigger room.

---

## 9. Scale and recursion

The model on the table is not a copy of the world. It is the world, and your own house is standing on it.

### The roof

Throw a Thing onto the model house and it lands on your real roof. The ceiling shakes, dust falls, the lamp swings. This is how squatters are evicted. The shelf residents cling to one another in a new order; their labels stay readable, and afterwards the player may move one of them freely.

### The chimney

Set a Thing down the model's chimney and it falls out of your own fireplace onto the shelf 8 seconds later.

- The first trip a Thing makes each night ages it one generation and gives it one rare trait.
- Later trips that night are transport only. The preview says so.
- The first use of the chimney each night also calls one surprise object from above (Appendix B). One per night, however often the chimney is used.

### The finger

When you press the model, a fingertip the size of a hill comes down outside the window. Press the model house and it arrives through your own ceiling.

### The Upper Room

There is a bigger room above yours, with a bigger table, and somebody at it. The sky outside your window is the underside of their hand.

That somebody is you, one night ago. Every throw you made last night falls again tonight.

- **What is recorded:** throws from the shelf or the sack onto the plain or the roof. Not tools, not Set Down, not cancelled drags, not anything that happened by itself.
- **What falls:** a new Thing copied from a snapshot taken at the moment of the throw. It has its own ID, an "echo of" link, and a faded version of the original's mark. It does not take or change the original.
- **Where and when:** the same cell at the same second of the night. A hand-shaped shadow crosses the window 2 seconds before.
- **How big:** three cells wide, centred, clipped at the edges. That is its whole footprint, whatever its generation.
- **It reenacts the throw, not the result.** Tonight's board is different, so the same throw does something new.
- **Echoes do not echo.** One only enters a future sky if it comes home and the player throws it.
- **Committed at dawn.** A night that was lost and replayed contributes only its successful attempt.

Night 2 shows harmless rehearsal shadows. Real echoes begin on night 3. Night 1 of a later week replays the final night of the week before.

A careful night is tomorrow's free artillery. A panicked night is tomorrow's potato storm.

### The Lower Room

Pinch into the model house and you see inside it: your room, a tiny you, a tinier table, and so on down. It is a view only. It is the screenshot people will share, and it is not a second place to play.

---

## 10. The campaign: Weeks 2 to 5

This section is for planning. Do not build any of it until the Kitchen is fun.

### Rules that hold for every week

- **Six contacts, for ever.** New rooms add tools that combine or redirect Soil, Water, Light, Wind, Time and Press, or that move things. They never add a seventh contact. Ten families by six contacts caps the table at 60 becomings.
- **Five tools at a time.** The tool row holds five. From Week 2 the player picks which five at dusk. There is no drawer to open mid-fight.
- **A new board each week.** The Jar carries one Thing across. One husk of the player's choice comes along as a keepsake on the mantelpiece, with no mechanics.
- **Every tool needs its Bent version** written before the visitor who wants it ships.
- **Each week has the same seven-night shape:** new terrain, the new family, the new family against an old visitor, a tool complication, a lesson built on yesterday's sky, a mixed night, the final visitor.
- **Old visitors return** in new sizes and costumes. A week needs one new relationship, not eight new enemies.

| Week | Room | The plain | Room tools | New family | Final visitor |
| --- | --- | --- | --- | --- | --- |
| 1 | Kitchen | The Flat: bare soil | Lamp, finger, glass, breath, clock | The six base families | The Landlord, who wants the table |
| 2 | Bathroom | The Tiles: shallow channels and dry islands | Tap, plug, mirror | Mouth | The Inspector, who wants the mirror |
| 3 | Bedroom | The Sheets: soft ridges, always night | Pillow, night-light, music box | Moth | The Sleeper, who wants the pillow |
| 4 | Attic | The Boards: dust, draughts, gaps | Fan, dust sheet, photograph | Bell | The Previous Tenant, who wants the photograph |
| 5 | Roof | The Puddle: sky above, its reflection below | None new | Hand | The Upper Hand, which wants you |

### Week 2, Bathroom: learning to keep things together

- **The plain.** Flooded channels with at least two dry routes. A Thing entering water gets one Water contact until it dries or leaves.
- **Tap** floods a row for 8 seconds. **Plug** pulls loose Things up to two cells toward a chosen cell. **Mirror** swaps the contents of two mirrored cells. It swaps; it never copies.
- **Mouth** is a container, not a recipe generator. It holds two Things, shows both, and borrows their traits. No Mouth inside a Mouth. Leaves the trait **Roomy**: one payload slot.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Buried Smile**, fixture, 8 s | Holds its passengers safely, then rises as a Mouth. A delayed delivery. |
| Water | **Spit-Take** | Lets both passengers out toward the sill. How you separate a pair. |
| Light | **Honest Mouth** | Goes see-through and shows the stacks of visitors within two cells for 8 seconds. |
| Wind | **Whistling Lips** | Sucks in one loose Thing from the next cell along the gust, if it has room. |
| Time | **Rumination** | Gives each passenger one Time step, then lets it out. |
| Press | **Packed Lunch**, Egg variant | Folds shut around both. Its next impact opens it. |

- **The Inspector** carries Mouth, Fish, Bone three times over. Its gaze moves between three marked columns every 6 seconds. Light under the gaze opens its coat so impacts work. Its husk is a mirror door.

### Week 3, Bedroom: learning whom to follow

- **The plain.** Soft ridges steer travel. Press flattens one for 6 seconds.
- **Pillow** puts a 3x3 patch to sleep for 4 seconds: no movement, no ageing. **Night-light** is a one-cell light that follows a chosen Thing. **Music box** gives one Thing a repeat of its last contact.
- **Moth** flies over fixtures and follows the nearest light. With no light, it goes home. Leaves the trait **Airy**: ignores blocking fixtures while moving.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Lampshade**, fixture, 12 s | Shades its cell from environmental light. |
| Water | **Wet Letter**, Fish variant | Wings fold into a soggy fish and it lands. How you park one. |
| Light | **Moon Courier** | Locks onto that one light for 6 seconds. Precise escorting. |
| Wind | **Kite** | Moves two cells downwind over anything. |
| Time | **Pocket Moon**, fixture, 12 s | A small light, then a Moth again. Steers a flock. |
| Press | **Bookmark Egg**, Egg variant | Folds into a stable Egg. |

- **The Sleeper** carries Moth, Egg, Plant three times over. Loud impacts visibly lift its eyelids and speed it up for 6 seconds. Sleeping patches slow it. A quiet route and a noisy route both work. Nothing depends on the player's speaker being on. Its husk is a bed that unfolds into a stair.

### Week 4, Attic: learning what to keep

- **The plain.** Gaps in the boards swallow Things and hand them back at next dusk in a dusty parcel. Visitors bridge gaps.
- **Fan** blows a steady wind down one column. **Dust sheet** hides one Thing for 10 seconds. **Photograph** turns one Thing back to its previous form, keeping its identity and generation.
- **Bell** pushes nearby movable Things one cell away when it lands. A push is not an impact and never sets off another Bell. Leaves the trait **Resonant**.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Buried Ear**, fixture | The next visitor to cross stops to listen for 3 seconds. |
| Water | **Diving Bell** | Silent for 8 seconds, and carries one Thing over water. |
| Light | **Alarm Clock**, fixture | Counts down 3 seconds, then gives Time to the four cells beside it. |
| Wind | **Wind Chime**, fixture | Each new gust makes it push, three times at most. |
| Time | **Unrung Bell**, Egg variant | Stores one push for its next impact. |
| Press | **Quiet Saucer**, fixture, 12 s | Damps Loud in a 3x3 patch. |

- **The Previous Tenant** carries twelve dusty copies of Things the player threw in Week 1, chosen by seed from the saved logs and shown in advance. Its husk is a coat stand that grows into a ladder.

### Week 5, Roof: learning who has been holding whom

- **The mirror stays.** The table is replaced by a shallow puddle on the roof that reflects the sky. Clouds are the plain; their reflections are the model. Same grid, same controls.
- **No new tools.** The player uses everything already learned.
- **Hand** holds one Thing and throws it in a marked direction. It does not operate tools. Leaves the trait **Helpful**: offers its passenger to a waiting guest that has room.

| Contact | Becomes | What it is for |
| --- | --- | --- |
| Soil | **Five-Finger Tree**, fixture | Holds one homecoming Thing for up to 8 seconds, then lets it go. A queue buffer. |
| Water | **Cupped Rain** | Carries one splash. Its next impact wets the landing cell. |
| Light | **Shadow Puppet**, Moth variant | Fingers spread into wings. Flies its passenger. |
| Wind | **Waving Hand** | Throws its passenger up to two cells down the gust as a normal impact. |
| Time | **The Waiting Hand** | Offers its passenger to the next guest with room. |
| Press | **Fist Egg**, Egg variant | Closes around its passenger. Its next impact opens it. |

- **The Upper Hand** carries twelve familiar forms from the journey. It alternates three announced gestures: point (Light), sweep (Wind), rest (Press). Each shows its safe area first.

### The last image

When the Upper Hand is emptied, it opens. You climb in. It lowers you through a ceiling and sets you down on a kitchen table, in a sack. You are the first potato of somebody's Week 1, and you carry the mark of whatever was in your Jar.

The campaign save is kept as complete. Nothing is wiped.

---

## 11. What the player keeps, and other ways to play

- **The Almanac.** A field guide that fills in whenever the player sees a becoming happen, in either view, whoever caused it. It notes whether the player started it. Inspecting a Thing shows the becomings already discovered for it and hides the rest.
- **The Jar.** One Thing survives each week into the next, and its generation keeps counting.
- **Lineage cards.** Any Thing can be saved as an image: portrait, mark, generated name, generation, and its key forms on one line, with the full history behind a tap.
- **Names.** Built from traits and family: "Slick Rooting Legged Potato, 4th generation". Authored word lists, assembled by rule.
- **The Daily Night.** One seed per UTC date. Same visitors for everyone, no server.
- **The Long Week.** Endless nights on one plain. Needs a cap on stored history before it ships.
- **The Garden.** No visitors, all tools. For filling the Almanac.

---

## 12. Look, motion and sound

Strange things, drawn calmly, so they look like facts.

### Look

The route to prototype first:

- **The room and the plain** as a paper peepshow: layered cut-paper scenery with real depth, like a tunnel book. The window is a tiny theatre and the table is a toy.
- **The creatures** as field-guide specimens: a solid silhouette and two interior marks at play size. Fine hatching only in portraits and close-ups, where it will not turn to noise.
- **Becomings, homecomings and the turn** in a wet, painted style where colour flows inside the silhouette. This is where the trippiness is spent.

Starting palette for the Kitchen: paper `#F2E5C7`, ink `#27242C`, vermilion `#CF593E`, pond `#397B78`, yolk `#E7B943`. Each room shifts it.

Staging stays surreal and uncluttered: a low horizon, a huge sky, long hard shadows, small sharp things far away.

### Motion

- **Nothing pops.** A becoming is always a visible flow from one form to the next. This is art direction, not a requirement that everything share one mesh.
- **A shared deformable body, plus parts.** A ring, a branching plant, three fish in a coat and a container do not share a shape. Build one deformable body component with authored attachments, masks and a small set of transition effects.
- **The mark travels.** The crooked eye or the three freckles stays on screen through every becoming, so the eye follows one individual.
- **Anticipation and settle stay** even when a morph is fast. Under pressure, shorten secondary animation. Never shorten a warning.

### Animations to get right, in order

| Moment | What the player sees |
| --- | --- |
| The first bad step | A Plant strains, its roots tear free and turn out to be legs, and it takes one terrible step. |
| The lay | A bulge travels down the visitor, a Thing pops out behind, and the visitor pauses, embarrassed, one size smaller. |
| The knock | A guest taps its own rhythm on the glass and waits. |
| Crossing the sill | It climbs up, shrinks as it crosses the line, and drops onto the shelf with a small bounce. |
| The turn | The room loses its straight lines one at a time, and the view pulls back to show you on the plain. |

### Sound

Stephen directs the music. This is the system it sits in.

- **Sound never changes the game state.** Nothing depends on hearing.
- **Immediate, then musical.** A contact plays a quiet transient at once. Its pitched voice follows on the next subdivision if that is within about 60 ms, and otherwise plays at once too. Waiting a full sixteenth feels disconnected.
- **Each family is a voice.** Tuber: a low thump. Fish: wet glass. Plant: a bowed note sliding up. Walker: woodblock steps. Egg: a bell. Bone: a breathy flute. Good candidates for recorded instruments.
- **Each contact is an interval** above the Thing's current note, inside one mode per room. A chain plays a phrase.
- **Each Thing has a knock motif** of a few notes, made from its ID. It is the same every time that Thing comes home.
- **A shared mode is not enough.** Cap the melodic voices sounding at once, group repeated contacts, and duck the drones under warnings.
- **Visitors are drones** that resolve when emptied. Tempo follows pressure.

---

## 13. Data sketch

Engine-neutral. Not production code.

```text
Thing:
  id, family, variant, identityMark, knockMotif, generation
  traitsOrdered[<=3], lineageHead, parentIds, echoOfId?
  owner = world | shelfSlot | jar | containerId | dormantParcel
  position?, movementMode, ageTicks, soilEpisodeId, exposureLatches
  payloadIds[<=capacity], broodId, splitSpent, chimneyUpgradeNight?

Rule:
  family, contact, resultFamily?, resultVariant?, fixtureType?
  transitionOp, movementOp?, capacityOp?
  durationTicks?, returnForm?, broodCost?, soundEvent

Visitor:
  id, type, stackOfThingIds, targetToolId, position
  behaviourState, nextActionTick, layRecoveryUntil, capturedIds

ImpactEvent:
  id, rootImpactId, sourceSnapshot, targetCell, footprint
  resolvedVisitorIds, payloadReleasePolicy, echoEligible

EchoEntry:
  originalThrowId, simulationTick, targetCell, thingSnapshot
  sourceKind = shelf | sack

Save:
  schemaVersion, rulesVersion, campaignSeed, rngStreams
  simulationTick, world, room, ownershipIndex, pendingEvents
  previousNightLog, currentAttemptLog, dawnCheckpoint
```

A becoming built from operations that already exist can be added as data. A becoming that needs a new operation, such as containment for Mouth, needs code. Do not plan as though new families are free.

---

## 14. Build order

Prove the loop with placeholder shapes before commissioning the renderer or the full table. Each milestone is something to hand to a person on a phone.

| Milestone | Build | It passes when |
| --- | --- | --- |
| **M1. The first returning fish** | The mirrored phone layout, one Usher, the sack, Soil with its once-per-rest rule, natural ageing, six plain placeholder shapes, the shelf. | A new player gets a Fish to become a Plant, then a Walker, lets it in and throws it again, with no tool and nobody explaining. |
| **M2. The same individual** | One polished chain: the mark, the knock, the homecoming close shot, and its musical phrase. | Someone watching can point at the returning Thing and say which fish it was. Both views always agree. |
| **M3. A crowded minute** | Cell occupancy, owners, one splitting becoming, a timed fixture that returns, a full shelf, one tool stolen and recovered. | Nothing is lost, nothing is duplicated, nothing locks up, and the player can find where every displaced Thing went. |
| **M4. Yesterday arrives** | Two nights in a row and the echo log. | Night two's throws fall on night three at the recorded seconds. Echoes never log themselves. Save and resume keep the sequence. |
| **M5. Phone controls** | Drag and tap-tap, cancel, previews, aim time, pause, background resume. | On the smallest supported phone, players hit the cell they meant and understand the mirrored pair. Set a numeric miss-rate target after the first observed session. |
| **M6. A complete Kitchen** | All seven nights, eight visitors, 36 becomings, the Landlord, losing and recovering, bent tools, Almanac, local save. | Several different styles of play can finish it. Throwing potatoes as fast as possible is not the best plan. |
| **M7. The Bathroom** | Week 2. | It reuses everything the Kitchen taught and adds one relationship that can be explained in a sentence. |

Sound comes in at M2, not at the end. For performance, name one real minimum phone and profile the capped crowded scene on it.

---

## 15. Risks and open decisions

### Risks

- **Scope.** Morphing art, adaptive music, one-thumb real-time controls, a persistent board, reversible ownership, daily seeds and replayed nights are each a production risk. The Kitchen alone is a substantial game.
- **Reading a small board.** Seven columns on a phone is tight. Measure it early.
- **Too much at once.** Night one already teaches two views, aiming, laying, soil, ageing, coming home and the shelf. Keep its first minute quiet.
- **Homecoming balance.** Too few Walkers and the shelf is all potatoes. Too many and every night is noise. This is the main number to tune.
- **Potato spam.** If fast throwing beats gardening, lengthen the throw recovery before changing anything else.
- **The board silting up.** Natural ageing means forgotten Things turn into fixtures. Packing at dawn and timed fixtures are the answer; watch whether they are enough.

### Decisions for Stephen

1. **How long is "full length"?** Thirty-five nights of 4 minutes is 2 hours 20 minutes of night time before retries and exploring. The recommendation is not to pad nights to look longer: ship a compact campaign, and let the Daily Night, the Long Week and the Garden carry the hours. Revisit once the Kitchen is playable and a real night can be timed.
2. **The subtitle.** "Everything Comes Home" is proposed. No name, trademark or store clearance has been done for it or for IMAGO.
3. **The art route** in section 12, or one of the alternatives in Appendix D.
4. **Price, platforms and engine.** Premium with a free Kitchen, on Steam and the mobile stores, is the working assumption. The dev team should advise on engine.
5. **Who records the family voices.**

---

## Appendix A. Visitor pool

Twelve more visitors from Astra's review, for after the Kitchen works. Only bring one in once the tool that counters it is unlocked. Stacks are top first.

| Week | Visitor | Wants | Carries | Twist | Husk |
| --- | --- | --- | --- | --- | --- |
| 1 | The Tablecloth | Shelf | Fish, Plant, Egg | A table walking under a cloth. Its hem blows resting Things toward the nearest side. Press pins the hem for 3 seconds. | Picnic Square: a 2x2 patch sheltered from environmental wind. |
| 1 | The Second Helping | Potato sack | Tuber, Fish, Tuber | A serving spoon with a face. Scoops up the first resting Thing it crosses, once every 6 seconds. Sharp gets it back. | Serving Spoon: once a night, send one guest to the shelf slot you tap. |
| 2 | The Bathplug | Plug | Bone, Mouth, Fish | A walking drain. Every 6 seconds it whistles, then pulls loose Things one cell inward. | Dry Island: drains its cell and the four beside it. |
| 2 | The Tooth Collector | Mirror | Bone, Egg, Mouth | Dentures that snap after a 2-second wind-up, pressing every resting Thing in the row. Hit it while open. | Tooth Gate: the first guest through each night sets down what it carries. |
| 2 | The Damp Guest | Tap | Fish, Plant, Mouth | A bathrobe full of rain. Its hem wets things. Light wrings it dry for 6 seconds. | Towel Rail: dries Things so water counts as new again. |
| 3 | The Bedtime Story | Music box | Egg, Moth, Plant | A book on bookmark legs. Every 8 seconds it turns a page and ages the nearest resting Thing. The next page shows its target. | Bookmark: one Thing on its cell does not age naturally. |
| 3 | The Cold Side | Pillow | Fish, Egg, Moth | A pillow with a face on both sides. Press flips it and reverses its route for 4 seconds. | Cool Patch: the first guest across each night goes back to Polite. |
| 3 | The Underbed | Night-light | Bone, Moth, Egg | A bed-shaped shadow, solid only in light. Carries the nearest resting Thing under itself. | Bedframe: one Thing under it is safe from sky drops. |
| 4 | The Family Portrait | Photograph | Bell, Bone, Egg | A frame facing away. Wind turns it round for 4 seconds, when impacts work. | Portrait Hook: pins one Thing in place until tapped. |
| 4 | The Draft | Fan | Plant, Bell, Moth | A folded letter with legs. Blows down its column every 6 seconds. A Rooting Thing makes it bow and change column. | Letterbox: stores one Thing until next dusk. |
| 5 | The Thimble | Finger | Hand, Bone, Egg | Deflects impacts while upright. Wind tips it over for 4 seconds. | Finger Cot: one cell immune to environmental Press. |
| 5 | The Unfinished Gesture | Window latch | Hand, Moth, Bell, Egg | A wrist drawing a circle that never closes. Announces a gust along one row; Light on the wrist cancels it. | Open Palm: lets in one guest a night even when the latch is shut. |

## Appendix B. What falls from the chimney

One per night, on the first chimney use. Each lands after a warning, does one thing, then folds into an ordinary Thing.

| Object | What it does | Then becomes |
| --- | --- | --- |
| A Chair Facing the Wrong Way | Stops the first visitor to cross it for 4 seconds. | Bone |
| A Boot Full of Tuesday | Ages everything in the plus shape where it lands. | Tuber |
| The Second Moon | Lights a 3x3 patch for 10 seconds. | Egg |
| A Teaspoon of Sea | Wets its whole row once. | Fish |
| An Umbrella Inside Out | Reverses the next gust to cross it. | Plant |
| A Tooth with a Handle | Draws a three-cell Chalk Line for 12 seconds. | Bone |
| A Sock Containing a Knock | Returns one waiting guest to Polite. | Plant |
| A Button the Size of a Well | Moves one resting Thing to the mirrored column. | Egg |
| The Receipt | Shows the traits and passengers of everything in its column for 8 seconds. | Plant |
| A Comb for the Grass | Lines up the next three homecoming Things on a chosen column. | Bone |
| A Sleeping Saucer | Puts its cell to sleep for 6 seconds. | Egg |
| A Key with No Opinion | Opens the window once. | Bone |
| A Marble Containing Weather | One gust outward from where it lands. | Fish |
| A Postcard from Downstairs | Shows where the next visitor will enter. | Plant |
| A Sandwich of Mirrors | Swaps two mirrored resting Things. | Tuber |
| A Glove That Misses You | Holds one homecoming Thing safe for 8 seconds. | Walker |
| A Ruler That Measures Patience | Gives one guest 10 more seconds in its current mood. | Bone |
| A Doorknob with Roots | Opens a way through one blocking fixture for 8 seconds. | Plant |
| A Hat Full of Footsteps | Gives one resting Thing Legged. | Egg |
| The Smallest Table | Keeps one Thing safe from the environment until dusk. | Tuber |

## Appendix C. What you turn into

Keyed to the three squatters present when the room turns. Any trio not listed gives **The Unfinished Guest**, assembled from parts of all three. Each form is an ordinary family in a costume and a short steering scene, not a new family.

| Squatters | You become | You come back with |
| --- | --- | --- |
| Usher, Moth Choir, Tide | A Streetlamp in Wellingtons | One Light charge. |
| Usher, Moth Choir, Creditor | The Waiting Room | A bookmark that stops one Thing ageing. |
| Usher, Tide, Creditor | The Leaking Appointment | One Water charge. |
| Usher, Appetite, Weather | A Picnic That Got Away | Rooting. |
| Moth Choir, Tide, Creditor | The Moon's Bathwater | A moon spot and one Light charge. |
| Moth Choir, Appetite, Weather | A Hungry Lampshade | One empty payload slot. |
| Tide, Appetite, Weather | Soup in a Hurry | Slick. |
| Creditor, Appetite, Weather | Yesterday's Breakfast | Heavy. |
| Twins, Moth Choir, Appetite | The Double Yolk Moon | A harmless shadow companion. |
| Twins, Tide, Weather | Two Umbrellas Sharing a Fish | A one-use wind shield. |

## Appendix D. References and alternatives

**Art routes considered.** The Domestic Field Guide (engraved specimens throughout), The Kitchen Peepshow (cut paper throughout), The Wet Dreambook (painted, flowing throughout). Section 12 combines them: peepshow rooms, field-guide creatures, painted becomings.

**Astra's references,** which she reports checking on 2 December 2026. They were not re-checked for this document.

- Remedios Varo, *The Juggler (The Magician)*, 1956, MoMA: https://www.moma.org/collection/works/291307
- Thames Tunnel peep show, 1846, Science Museum Group: https://collection.sciencemuseumgroup.org.uk/objects/co486657/thames-tunnel-peep-show
- Caroline Leaf, Hand-Crafted Cinema workshop, National Film Board of Canada: https://collection.nfb.ca/film/handcrafted_cinema
- Maquette, Annapurna Interactive: https://www.annapurna.com/interactive/maquette

**Also worth studying,** listed from memory: Patrick's Parabox (recursion on a grid), Baba Is You (strict rules, absurd results), Little Alchemy (a discovery table), Noita (everything reacts), Viva Piñata (a garden decides who visits), Plants vs. Zombies (lanes on a phone), Katamari Damacy (cheerful tone, unsettling scale), Fantastic Planet (wrong life cycles), Jan Švankmajer's short films (objects becoming objects), Ernst Haeckel's *Art Forms in Nature* (plates).

**On being new.** A model that is also the world is not original to this game. What is distinctive here is the combination: transformations that come home, gardening as defence, individuals you recognise, and yesterday's play returning as weather.

**Trailer order.** Potato, visitor lays a fish, fish becomes plant, roots become legs, the same marked creature climbs onto the shelf, the player throws it, and the shadow of an enormous potato from yesterday crosses the window. Then explain the rest.

## Appendix E. What changed since v0.2

**Taken from Astra's review**

- The whole rule contract in section 4: six contacts with Impact kept separate, once-per-exposure contacts, the order of events, natural ageing from night one, placement, brood limits, fixture identity, random streams, saves.
- The identity mark and knock motif, promoted to a pillar.
- Fourteen renamed and tightened becomings, and the Lantern Fish's plus-shaped light.
- Eaten Things are carried, never destroyed. Expired fixtures curl back into Things. Rude mode seals the Jar and does not take it.
- Bent tools are previewed and can be straightened at dawn.
- The loss contract: no copied shelf, no farming souvenirs, failed nights never become tomorrow's sky.
- The echo contract, and echoes starting on night three after a rehearsal on night two.
- The chimney limited to one upgrade per Thing per night.
- The interaction model: aim puck, select-then-act for Wind and Press, drag-to-row clock, Set Down mode, accessibility options.
- Week 5 keeps the mirror as a puddle. Mouth is a container. Hand does not use tools. The Lower Room is a view only.
- The corrected sound timing, the combined art route, and the milestone plan.

**Changed from Astra's proposal**

- **Tools.** She proposed three tools on the tray and a drawer for the rest. This uses a row of five, chosen at dusk from Week 2 on, so nobody opens a drawer in the middle of a fight.
- **Week 1 schedule.** Rebuilt so night one has only the sack, each night adds one relationship, and each visitor arrives only after the tool it wants.
- **Bone ages after 45 seconds, not 30,** because its Time result is permanent and a forgotten Bone should not hurry to fill the board.
- **Eggs get 6 seconds on soil, not 2,** so an Egg is a decision and not an automatic Nest.
- **Walker plus Light** is a timed decoy with a job, not a cosmetic shadow.
- **"The Patient Hand" is renamed The Long Wrist,** to keep clear of the Hand family in Week 5.
- **A Bent finger** is added, ready for the first visitor that wants the finger (The Thimble, in the pool).
- **Her Kitchen visitors** (The Tablecloth, The Second Helping) go to the pool, not the demo.

**Left as pools, not scope:** twelve visitors, twenty chimney objects, ten turn forms.
