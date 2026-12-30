# Brouhaha: a design review before we commit

**For Astra, from Stephen and Claude. 30 December 2026.**

Brouhaha is a goofy claymation one on one fighter for phones. It takes the depth of Marvel Contest of Champions as its starting point, with characters who are free to use: folklore, history, very old books, or our own. The fighting is built and playable. The game around it is only a proposal, and this is the moment to change it cheaply.

**We want your real opinion, not approval.** Say what is wrong, what is missing and what you would cut.

## How to do this review

1. Read Part 1 and look at the pictures.
2. **Answer Part 2 before you read Part 3 or later.** Part 3 is Claude's proposal. We want your own ideas first, not a reaction to those.
3. Read Parts 3 to 5, then answer Part 6.
4. Reply in the format at the end. Please do not write code.

You have pictures and rules here, not the feel of it in your hands. Where an answer depends on playing it, say so.

---

## Part 1. What exists today

**What Stephen wants. Please work inside these.**

- Goofy, claymation, every fighter totally unique, roster keeps growing. No characters anyone could sue over.
- Three bars of power, three specials. The third cannot be stopped.
- Left thumb: hold to block, slide up or down to aim. Right thumb: tap to hit where you aim, hold for a heavy. Swipe right to dash in, left to hop back. A quick tap beats a dash. Block stops high and low alike.
- A skill tree where the counter comes first. Counters differ by fighter, with real camera work.
- Fighters level up, rank up and are collected. A second copy or a higher star unlocks a signature ability. Teams have synergies. **No version of a fighter should ever be irrelevant.**
- Levels should have the depth of Contest of Champions but be completely different: you beat areas.
- Combos should be simple and elegant, with complex connections and precise timing underneath.

**Built and running in a phone browser**

- 12 fighters, 36 animated specials, 12 counters, 72 combos, a shared skill tree, and four personal skills per fighter.
- Five kinds in a wheel: Spook beats Beast beats Trickster beats Brute beats Brain beats Spook. The edge is only 14%.
- A crowd meter: variety warms them up and fills your power faster, repeating yourself bores them.
- Equipment you wear, which some fighters can steal.

**The combo system, which is new and has not been felt on a real phone yet**

- *The last key says what a combo does, on every fighter.* Up lifts, down drops, in carries, hold finishes, back gets you out, tap is that fighter's own trick.
- *Press on the beat.* A ring closes on the opponent after each hit. Press as it turns gold and the link is clean: 5% more damage each, up to six. The window is 7 frames, about 0.12 seconds. All clean is "Perfect": 20% harder and faster recovery.
- Early or late still works, it just is not clean. Mashing cannot find the beat. Clean links climb a musical scale. Stephen is a musician, so sound matters here.

**The twelve**

| Fighter | Kind | Their rule |
| --- | --- | --- |
| Goose | Beast | Every finisher steals a buff, then gear, then power |
| Rasputin | Spook | Gets back up twice |
| The Tofu | Brute | Soaks up the first bad effect and hits with it |
| Three Raccoons In A Coat | Trickster | A big hit knocks one out of the coat. It throws trash |
| The Pigeons | Brain | Learn a move you repeat, then dodge it |
| Medusa | Spook | Blocking her slowly turns you to stone |
| Grandma | Brain | Hitting her builds guilt, and the guilt takes your power |
| Headless Horseman | Spook | Throws his head, and it bites your ankles |
| Bigfoot | Beast | Goes blurry after a hop back, so the next hit misses |
| The Mime | Trickster | His blocks build a wall. His counter copies yours |
| Vending Machine | Brute | Hits shake snacks loose for whoever is standing closest |
| Lawn Flamingo | Beast | Will not fall until you have bent it three times |

**What we already know is weak:** computer rivals do not understand the special rules yet, the Pigeons need better art, one matchup is still about 77 to 23, and nothing has been tested on a real phone.

*Pictures are in the PDF copy Stephen sends.*

---

## Part 2. Your ideas first

Answer these before reading on.

1. **Collecting.** How should players unlock fighters so opening something feels exciting but nobody is ever stuck or cheated? Kids will play this.
2. **Growing.** When should the signature ability wake up, and what should the highest star give? How do you keep a brand new fighter useful to somebody with a strong team?
3. **Areas.** Contest of Champions uses a board of lanes with fights, a boss at the end, and replays for full rewards. What would you do instead that is just as deep and feels nothing like it?
4. **Teams.** What makes a bond between two fighters change how you play, and not just a number?
5. **Combos.** Is a closing ring the right way to teach timing on a small screen, or is there something better? What else would you do with the idea that the last key tells you the result?
6. **Characters.** Name five free to use characters nobody would expect, each with a want and one rule that changes the fight.
7. **The hook.** What would make somebody show this to a friend in the first two minutes?

---

## Part 3. Claude's proposal

None of this is built except the combo section. The book odds come from a simulation of 20,000 players.

### Collecting: pop-up books

Books, not eggs. Every fighter comes out of a story, so you open a pop-up book. The clay pages unfold into a little scene and somebody climbs out of it.
- **You earn books by playing:** beating areas, the first win of the day, monthly quests.
- **You bookmark one fighter you want.** Three books in ten hold them, and the fourth book always does.
- **Copies are never waste.** Every copy adds a star page to that fighter. Copies past five stars melt into clay, which levels everyone.

I simulated 20,000 players chasing one bookmarked fighter from a roster of 50:

| To get | Typical books | Unluckiest 1 in 100 |
| --- | --- | --- |
| The fighter | 2 | 4 |
| Their signature (second copy) | 5 | 8 |
| Five stars (eleven copies) | 27 | 37 |

#### Stars belong to the fighter, not the book

| Stars | Copies in total | Level cap | What opens |
| --- | --- | --- | --- |
| 1 | 1 | 10 | Full move set, all three specials, the counter |
| 2 | 2 | 20 | **The signature wakes up** |
| 3 | 4 | 30 | Their bonds with teammates reach full strength |
| 4 | 7 | 40 | The signature gains its second half |
| 5 | 11 | 50 | The alternate ending: a new look and a rewritten third special |

I would wake the signature on the second copy, not at five stars. It is the best thing about a fighter, and hiding it for weeks makes the early game dull. Five stars gets its own prize.
- **Leveling** uses one thing, clay, from every fight. **Ranking up** at each cap uses one keepsake from an area. That is the whole economy: books, clay, keepsakes.
- **Power:** five stars at level 50 is about four times one star at level 1. Enough to need it for hard areas, small enough that good hands can punch up.
- **The understudy rule:** a new fighter starts at half the level of your best three, so trying somebody new never means starting over.

#### Signatures for the twelve

| Fighter | Signature | What it does |
| --- | --- | --- |
| Goose | Mine Now | Gear she steals stays hers for the whole area |
| Rasputin | One More Glass | Once per area he gets up a third time, with a full power bar |
| The Tofu | Marinated | Starts each fight still soaked in the last one’s flavor |
| Three Raccoons | The Fourth Raccoon | A helper runs in with trash when they are below half health |
| The Pigeons | The Long Plan | They remember moves from earlier fights in the area |
| Medusa | Garden Of Statues | Her last opponent stands in the next ring as a statue to throw people into |
| Grandma | Leftovers | After she wins, the whole team eats and heals |
| Headless Horseman | Spare Head | Two loose heads |
| Bigfoot | No Evidence | The first hit on him each fight never happened |
| The Mime | The Fourth Wall | Leans on the other fighter’s power bar and it stops filling for five seconds |
| Vending Machine | Exact Change | The third snack each fight is always the one you need most |
| Lawn Flamingo | The Other Leg | When it finally falls, it gets up once and walks |

#### Money

My advice is to never sell random books. Google Play makes you [show the odds before anyone buys a random item](https://fenwick.com/insights/publications/google-play-now-requires-disclosure-of-loot-box-odds), and kids will play this. Sell the game, story chapters or costumes, and let books be something you win.

### Teams and bonds

You take three fighters into an area and one fights at a time. Once per fight you can call a teammate in for a single hit, which is how the bench stays in the show.

A bond changes how a fight goes. It is never just plus five percent, because nobody remembers plus five percent.

| Bond | Who | What it changes |
| --- | --- | --- |
| Do Not Feed Them | Grandma and the Pigeons | She throws crumbs when called, and they arrive with one move already learned |
| Staring Contest | Medusa and Rasputin | Both starers: whoever is stared at is also slowed |
| Out Of Stock | Vending Machine and Three Raccoons | Raccoons reach inside, so snacks drop twice as often, and some are trash |
| Neighborhood Watch | Lawn Flamingo and Goose | The Goose starts at the back of the ring and gets a free dash |
| Nobody Believes Us | Bigfoot and any other legend | The first special you use cannot be dodged. They never saw it coming |
| Silent Partners | The Mime and Headless Horseman | Your side makes no sound, so the rival reacts late |
| Birds Of A Feather | Any three birds | Your hop back becomes a short glide |
| Same Book | Any three from one book | The team shares its crowd: when they love one of you, they love all of you |

Rivals get bonds too. Put two who cannot stand each other on one team and they hit harder, but they refuse to be called in for each other.

### Areas: a place you beat, not a path you repeat

In Contest of Champions a quest is a board of lanes. One recent act has [four chapters of six quests, each with six lanes of six fights](https://forums.playcontestofchampions.com/en/discussion/comment/1782171) and bosses at the end. [Health carries from fight to fight, moves cost energy, and the best rewards need every lane cleared](https://marvel-contestofchampions.fandom.com/wiki/Quest). The good part is the pressure of one team with limited health. The bad part is walking the same board six times.

| | Contest of Champions | Ours |
| --- | --- | --- |
| The map | A board of lanes | One small place that pops up out of a book |
| Your choice | Which lane | What to fix first |
| Modifiers | Text on a tile | Something you can see and switch off |
| The boss | The same every time | Changed by what you did on the way |
| Finishing it all | Repeat every lane | Turn the page over: same place, upside down, new fights |
| The gate | Energy | None. Your team’s health is the only thing you spend |

**How an area works.** Five stops and a headliner, about fifteen minutes. Go in any order. Each stop is a fight plus a problem, and beating it changes the whole place. You can walk up to the headliner whenever you like. The more you fixed, the fairer that fight is.

**You have beaten an area when you hold three stamps:** the headliner, every stop, and the back of the page.

#### One played through: Three In The Morning

A quiet street. Somebody has been taking everything off the lawns.

1.  **The sprinkler**, with the Lawn Flamingo. The whole street is wet and every shove slides twice as far. Win and the water goes off everywhere.

2.  **The bins**, with Three Raccoons. They run with a piece of your gear. Win and you get it back with something extra.

3.  **The porch**, with Grandma. Win and she feeds one fighter. Lose and she feeds you anyway, but tells everyone.

4.  **The humming machine**, with the Vending Machine. It is the only light. Win and it stays on. Skip it and the last fight is in the dark.

5.  **The birdbath**, with the Pigeons. They watched all your other fights. Leave them until last and they know your moves.

6.  **Headliner: the Goose**, on a throne of stolen lawn chairs. She wears whatever you did not win back. Fix everything and it is a fair fight. Fix nothing and it is wet, dark, and she has your hat.

That area needs no new fighters, so it could be the first one we build.

#### The tour

| Area | The place | The problem you can see | Headliner |
| --- | --- | --- | --- |
| 1 | Three In The Morning | Everything is stolen | Goose |
| 2 | The Palace Kitchen | The floor is ice and the wine is off | Rasputin |
| 3 | The Statue Garden | Half the statues are people who can be freed | Medusa |
| 4 | Exit 9, World’s Largest Everything | Every light draws something out of the woods | Mothman |
| 5 | The Last Mall | Machines have the keys | Terms And Conditions |
| 6 | The Library After Closing | Characters are in the wrong books | Don Quixote |
| 7 | Nursery On The Hill | A wall keeps falling down | Humpty Dumpty |
| 8 | The Orchestra Pit | Every fight has a tempo | Beethoven |
| 9 | The Animal Park, Closed | The visitors are in the cages | The Emu |
| 10 | Under The Tent | You find out who runs this show | We should decide this together |

### Combos: two rules, everything else grows from them

Both are in the game now, so judge them with your thumbs.

**Rule one: the last key says what happens.** It is true for every fighter, so you can guess a combo you have never been taught.

| Last key | What it does |
| --- | --- |
| Up | Lifts them |
| Down | Drops them, or breaks their footing |
| In | Carries: pulls, shoves, or goes right through |
| Hold | Finishes |
| Back | Gets you out |
| Tap | That fighter’s own trick |

**Rule two: press on the beat.** A ring closes on your opponent after each hit and turns gold. Press then and the link is clean: 5% more damage each, up to six, and a little extra power.
- Every clean link plays the next note of a scale. A combo with every link clean is **Perfect**: it hits 20% harder, recovers faster and rings a chord.
- Early or late still works. It just is not clean, so a beginner never loses a combo to timing.
- Only your first press after a hit counts, so mashing cannot find the beat.
- Fighters have different tempos. The Pigeons are quick and Grandma makes you wait.

**Where the depth comes from:** six keys, combos that branch, a tempo per fighter, and choosing whether to stop early and stay safe. No new buttons, ever.

**Next, if you like the feel:** a rival who can break out if they guess your last key. The better known your combo, the riskier it is.

### The roster, to 55

Twelve are playable. Eight more are in Part 5. These 35 bring it to 55, sorted into seven books. Each has a reason to be here now, a want, and a rule nobody else has.

**Free to use, with care.** They come from folklore, history, very old books, or we made them up. We draw from the original source and never from a famous film version. I am not a lawyer, and each one deserves a check before release. I left out Popeye, Mickey and Winnie the Pooh on purpose: the oldest versions are free, but the names are still guarded trademarks.

#### Roadside Attractions

Legends with a gift shop.

| Fighter | Where from | Wants | The rule |
| --- | --- | --- | --- |
| The Loveland Frogman | Ohio’s own cryptid | To be as famous as Bigfoot | Every move leaves a puddle, and he is quicker and healthier in the wet |
| Mothman | West Virginia, 1960s | The lamp | The fuller your power bars glow, the harder he hits. Spend it or suffer |
| The Jersey Devil | New Jersey, the 13th child | Someone to count to thirteen | Every thirteenth hit of the fight, by anyone, is his and lands triple |
| The Tube Man | A used car lot | To stand still | Bends round anything high or middle. Hit low, where the fan is |
| Johnny Appleseed | Real man, walked Ohio | Shade in forty years | Plants seeds that grow during the fight into apples, cover, or a falling tree |

#### Things With Opinions

Objects that have had enough of us.

| Fighter | Where from | Wants | The rule |
| --- | --- | --- | --- |
| The Self Checkout | Ours | To be left alone with one item | Repeat a move and you get an unexpected item: you freeze until help arrives |
| Terms And Conditions | Ours, a mile long scroll | You to actually read it | Offers two rules mid fight. You must accept one. Both are bad |
| Vacuum With A Knife | Ours | A clean floor | Tiny. Only down attacks can touch it |
| The Group Chat | Ours | To be muted, secretly | Messages pile up over the ring until you clear them or they fall on you |
| The Pothole | Ours, Ohio every spring | Company | It is part of the floor. Hop back without looking and you are in it |

#### Old Gods, Hard Times

| Fighter | Where from | Wants | The rule |
| --- | --- | --- | --- |
| Sun Wukong, the Monkey King | Journey To The West, 1500s | A proper title | Plucks a hair and a copy repeats his last move one beat behind him |
| Sisyphus | Greek myth | One day off | The boulder rolls through every ten seconds. He knows when. You learn |
| Icarus | Greek myth | Higher | Stronger the longer the juggle, until the wax goes and he is on foot |
| Anansi the Spider | West African folktales | To own every story | Ties a thread to you. For a while, what happens to him happens to you too |
| Narcissus | Greek myth | To be looked at | His reflection fights beside him. Beat the reflection and he is heartbroken |

#### Banned From The Library

| Fighter | Where from | Wants | The rule |
| --- | --- | --- | --- |
| Don Quixote | Cervantes, 1605 | A giant worth fighting | The healthier you are, the bigger he sees you, and the harder he charges |
| The Invisible Man | H. G. Wells, 1897 | Trousers | You see only what he is wearing. Knock it off and good luck |
| Jekyll And Hyde | Stevenson, 1886 | A quiet evening | Blocking keeps the doctor in. Getting hit lets the other one out |
| Frankenstein’s Creature | Mary Shelley, 1818 | A friend | Keeps one limb from each fighter he beats in an area, with its moves |
| Captain Ahab | Melville, 1851 | That whale | The harpoon keeps you at one distance. The whale is under the ring all along |

#### Once Upon A Grudge

| Fighter | Where from | Wants | The rule |
| --- | --- | --- | --- |
| Humpty Dumpty | Nursery rhyme | The wall back | Falls apart when floored. The pieces keep fighting while he looks for himself |
| The Gingerbread Man | 1870s tale | To not be caught | Loses pieces instead of health, and every lost piece makes him faster |
| The Big Bad Wolf | Folktale | To be heard out | Breath builds while he is not hitting. Then everything in the ring leaves |
| The Pied Piper | German legend | To be paid | Plays a tune. Press on his beat and you dance to it |
| Krampus | Alpine folklore | To finish the list | Writes down every cheap trick you use and does it back at the end |

#### History Class Dropouts

| Fighter | Where from | Wants | The rule |
| --- | --- | --- | --- |
| Beethoven | Composer, 1770 to 1827 | The last note right | His clean links build a symphony. Break the tune and he starts again, furious |
| Abraham Lincoln, Wrestler | He really did wrestle | A fair match | Grabs cannot be blocked, but he always tells you first. He is honest |
| Blackbeard | Pirate, died 1718 | A good entrance | Lights his beard. Burns his own health for damage and smoke |
| Marie Antoinette | Queen of France | People to stop quoting her | Throws cake that heals whoever eats it. Loses her head, keeps talking |
| Leonardo da Vinci | Painter, inventor | To finish something | Builds a machine while he fights. Interrupt him and he starts a different one |

#### Animals Who Have Had Enough

| Fighter | Where from | Wants | The rule |
| --- | --- | --- | --- |
| The Emu | Won the 1932 Emu War | A second war | Cannot be cornered. Put it on the boards and it runs along them |
| The Possum | Your bins | A nap | Plays dead. Walk away too soon and it bites |
| The Capybara | Everyone’s friend | Everybody to sit down | So calm that rushing it calms you too: slower, softer, sleepy |
| The Honey Badger | Does not care | Nothing at all | Never flinches from a single tap. You need a real combo |
| The Seagull | The car park | Your chips | Steals what drops in the ring, and eats your power if you leave a bar full |

**Built in fours, not all at once.** My first four are the Loveland Frogman, the Vacuum With A Knife, Beethoven and the Possum. Four very different bodies, four rules you understand in one fight, and one local hero.

---

## Part 4. Where Claude is least sure

- Eleven copies for five stars might still be too many with 55 fighters.
- Dropping energy completely removes the usual reason to come back tomorrow. What replaces it?
- Areas that change with every choice cost far more to build than a board of lanes. Ten may be too many for a small team.
- The ring may cover the characters, or turn a fighter into a rhythm game.
- "Up lifts, down drops" makes combos easy to learn. It might also make them easy to predict.
- 55 fighters who each break a rule could become impossible to balance or remember.
- Some real people, folktales and living traditions need care, not only a legal check.

---

## Part 5. Eight more concepts, not built

| Concept | Kind | Wants | Rule | Hands |
| --- | --- | --- | --- | --- |
| The Marionette | Spook | To find out who is up there | Each knockdown cuts a string. Looser, faster, wilder | 3 links growing to 7 |
| The Sphinx | Brain | One good answer | Calls for a tap, an up or a down. Land it for power, get it wrong and lose some | 4 heavy swats |
| The Sawn Assistant | Trickster | The credit | Top half does up attacks, legs do down attacks, from both sides of you | 5, alternating |
| The Kraken In A Kiddie Pool | Beast | The sea | Never moves, reaches the whole ring. A blocked arm gets knotted | 6 long and slow |
| The Late Clock | Brain | The hour back | Once a round, rewinds its health three seconds | On the beat |
| The Hut On Chicken Legs | Brute | A better tenant | Windows are up, legs are down, the chimney throws things | 3 stomps |
| The Tooth Fairy | Trickster | Teeth | Enders take a tooth, she leaves a coin. Teeth feed her specials, coins feed your power | 7 fast |
| Sprout, from Lucid Winds | Brain | The light | Grows while standing in a drifting spotlight | 2 links growing to 7 |

My first three from this list: Marionette, Sphinx, Sawn Assistant. They use up and down in ways nobody does yet.

---

## Part 6. Now push back

1. Where was your answer in Part 2 better than Part 3? Say which one we should use.
2. Which three parts of the proposal would you cut or shrink first?
3. What is missing that will hurt us later?
4. Which four new fighters should come first, and which ones feel generic, unfunny or risky?
5. Is the street at three in the morning a good first area? How would you improve it?
6. Look at the pictures as a player. What is unclear, crowded or hard to reach with a thumb?
7. If we could only build one thing next, what should it be?

## How to reply

- **Your Part 2 answers**, short, written before you read the rest.
- **Verdict** on each of collecting, stars, teams, areas, combos and roster: keep, change or cut, with one reason.
- **Top five changes**, most important first. For each: the problem, your fix, and how sure you are.
- **What you would not touch.**
- **Anything you had to guess**, or could only know by playing.
