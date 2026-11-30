# Diggy Critters

A cozy blocky dig-and-build game for phones and computers. Dig, build, farm, craft better pickaxes, trade with villagers, make pet friends, and build together with friends by room code.

**Designed by a young designer.**

## Ways to play

The game opens straight into a world. The first time, that is a new Creative world; after that, the last world played, exactly where it was left. The 🌍 button opens **My worlds**: a picture of every world, and a big **+** that shows these kinds to start a new one (as many of each as you like):

- **🎨 Creative**: every block, dig in one tap, and you can fly.
- **❤️ Survival**: collect blocks, craft (🔨), trade treasure 💎 with villagers, farm, and watch out for Gloops at night. If you run out of hearts you faint and wake up safe.
- **🌼 Peaceful**: Survival with no Gloops at all.
- **☁️ Sky Island**: you start on a tiny island in the sky. Open the starter chest, dig the Stone Spring ⛲ (it never runs out), and build bridges to four other islands. If you fall, you float back home with all your stuff.
- **🧊 One Block**: one magic block that comes back every time you dig it. You start on a little cloud next to it. It changes through eight phases (Meadow, Forest, Stone, Snow, Desert, Deep Ores, Crystal, Everything) and sometimes pops out chests, animals and a trader.
- **📐 Flat Builder**: a huge flat world with every block, for building. It starts with a small platform, a tree and two critters.
- **🗺️ Treasure Hunt**: find 10 golden chests hidden around a fresh world. Follow the 🔥 hot and ❄️ cold hint and try to beat your best time.
- **🃏 World Card** (in the ⋯ corner of My worlds): make up your own kind of world. Pick the land (hills, flat, sky island, one magic block), creative or survival, moon jumps, always sunny or always starry, how many critters, zoomy walking, the flat ground and a start gift. Every World Card world has a 14-letter share code that gives a friend the same rules and the same land.
- **👫 Friends** (in the ⋯ corner): start a room and share the 5-letter code, or type a friend's code. Everyone builds in the room owner's world. There is no typed chat, only friendly emotes 😀. See "Friends" below.

## Make your own (the ✨ button)

This is what makes Diggy Critters different: players make the pieces, not just the buildings.

- **🐾 Critter Maker**: invent an animal from 18 parts (body, legs, ears, tail, wings, colours, how it moves, what it says, a two-word name). Hatch it as a pet. Save up to 12, and saved critters also turn up wild in your worlds. Every critter has an 18-letter share code.
- **Pets do things**: tap your pet to ride it (how fast it runs, how high it jumps and whether it glides come from how you built it), tell it to stay or follow, or give it a job: Gloop guard, Treasure sniffer or Crop helper.
- **🎨 Paint a Block**: draw up to 8 of your own 16×16 blocks and build with them.
- **🏁 Race Kit**: start, checkpoint and finish blocks, coins, bouncy blocks and oops blocks. Build a course anywhere, race the clock, and friends in your room see your time.
- **🃏 World Card**: see "Ways to play".

Friends in your room see your critters, painted blocks and courses. Everything is made by picking, never by typing.

## Controls

**Phone:** left thumb walks, drag to look. Tap to dig (⛏️) or place the block you picked. A block that needs several hits can be tapped several times. Hold to keep digging or placing. Use the JUMP button (plus FLY, UP and DOWN in creative).
**Computer:** WASD to walk, Space to jump, F to fly (creative), Shift to fly down. Left click digs, right click places or uses. Keys 1–9 pick a slot, C crafts, G shows goals, Esc closes a panel.

Tips:
- In the sky worlds, pick a block and tap the ground under your feet. The block goes out in front of you, so you can build a bridge without leaning over the edge.
- Tap animals to say hi. Pick food (🍪 🥕 🍎 🌾) in your bar and tap an animal to make it your pet. Pets show a pink heart and follow you.
- Tap a critter you have already said hi to (or any pet) for a ring of picture buttons: sit, stay here, follow me, go home, dance. Pets add ride, jobs and their name card. A small picture over a critter shows what it was told, and it remembers after a reload.
- The sun-and-moon button (top left) opens the sky: turn the dial for morning, noon, sunset or night, let time pass or hold it still, pick the weather (clear, rain, snow, rainbow, a breezy day) or a theme (Sunny day, Candy sunset, Snowy morning, Starry night, Autumn leaves). In Survival the night comes by itself, so the dial is locked there.
- The button under it steps back: the camera moves behind and above you so you can see what you built, and you can still dig and place by tapping. Pinch or use plus and minus to zoom; zoom all the way out for a view straight down. Each world remembers its sky and its view.
- Tall grass hides seeds 🌱. Pick seeds and tap the top of grass or dirt to plant. Crops grow in 3 stages while you play. Craft 3 wheat into bread.
- Tap a door to open or close it. Walk into a ladder and push forward to climb.
- Tap a 🎉 Boom Block for a confetti pop that clears a little round hole.
- Sleep in a bed at night. Check ⭐ Goals for things to try (each mode has its own list). Each one gives 5 💎.
- The minimap (top right) shows villages, the Sky Tower, your pets, your friends and you. Tap it to make it bigger.
- The ⋯ corner of My worlds has look speed, sound, a gentle music toggle (off by default), big buttons, left hand and calm, and for grown-ups: Save a copy (a world to a file), Bring a copy back, and the sleeping shelf. There is no "Start over": hold a world's picture for two seconds to put it to sleep; it can be woken for seven days.
- Worlds save by themselves all the time (a small green tick shows it). If saving ever stops working, an orange "!" appears and the game keeps trying.

## Friends

- The room owner taps **👫 Friends → Start a room** and tells friends the code. Friends tap **👫 Friends**, type the code and tap **Join**. Up to 6 players.
- Everyone sees each other, builds and digs in the same world, and can send emotes. The owner's world keeps everything that was built.
- A visitor's own worlds are never changed by visiting. Backpacks, hearts, treasure, goals and pets stay separate for each player.
- **Online rooms need to be switched on for the place the game is hosted.** On your own website that means a Firebase project: follow `FRIENDS-SETUP.md`. Until then the panel says online rooms are off, and rooms only work between tabs on one device (useful for trying it out).

## How to run

It is one self-contained file: `index.html`. No build step and no libraries.

- Open `index.html` in a browser, or
- Put it on any static host (Firebase Hosting, GitHub Pages, Netlify…) and open the URL.

Progress saves automatically in the browser (localStorage, one slot per mode). If storage is blocked (for example in a sandboxed iframe), the game still plays; it just won't remember.

## Files

- `index.html`: the whole game.
- `HANDOFF.md`: how the code works, how to add things, known issues, backlog.
- `FRIENDS-SETUP.md`: how to switch on online rooms with Firebase.
- `tests/`: Python Playwright scripts (headless Chrome). See HANDOFF.md.
- `test/`: the same suites ported to node + puppeteer (`run_all.sh`), plus `t10_buildout.mjs` (the 29 Nov additions), `touch48.mjs`, `offline_requests.mjs`, `perf.mjs` and `play.mjs`. See NOTES.md.
- `manifest.webmanifest`, the three `icon-*.png` (painted by `tools/icons.mjs` from the game's own art), `sw.js` (offline) and `privacy.html` (for parents).
- `NOTES.md` (what changed on 29 Nov and why), `STYLE.md` (the look), `LISTING.md` (the arcade listing).

## Added on 29 November 2026

- **📒 Sticker book** (in ⭐ Goals): tap a critter to say hi and its sticker goes in. Invented critters and friends' critters too.
- **Places to find**: a shipwreck on the beach, a sand temple in the desert and an igloo in the snow, each with a chest.
- **Pets**: give your pet a name from the list, tell it to sit, and send it to its pet bed.
- **Chests** you place open up and keep your things. The 💝 keepsake chest keeps favourites for all your worlds.
- **🎵 Music blocks**: walk over them to play a tune.
- **Traders** are farmers, builders or bakers, each with their own shop. The farmer buys your crops.
- **Weather**: gentle rain and snow, and a rainbow after rain. Caves are a little dimmer, and lamps and crystals glow.
- **📷 My photos** (on the start card): take little pictures of your worlds. They stay on the device.
- **Small hands**: 🔍 big buttons, ✋ left hand and 🌙 calm (no confetti or flashing, no weather).
