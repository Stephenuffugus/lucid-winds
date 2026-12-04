// The rule data. Every number here is a starting value (ENGINEERING 3.4).
export const FAMS = ['Tuber', 'Fish', 'Plant', 'Walker', 'Egg', 'Bone'];
export const LEAVES = { Tuber: 'Heavy', Fish: 'Slick', Plant: 'Rooting', Walker: 'Legged', Egg: 'Hollow', Bone: 'Sharp' };
export const RARE = ['Shadowed', 'Many', 'Loud', 'Glass'];
export const AGE = { Tuber: 900, Fish: 540, Plant: 300, Walker: 720, Egg: 600, Bone: 1350 };
export const SOIL = 60, SOIL_EGG = 180, SOIL_ROOTING = 30;
export const FLIGHT = 12, RECOVERY = 24, LAY_COOLDOWN = 18, SETTLE = 15;
// USHER is only the fallback for an arrival line without its own crossing time (old saves, fuzz lines)
// WALK was 1311 (0.6 cell a second). A Thing laid by a potato is born Heavy and walks at half speed, so from the far rows it took
// more than a Walker's 24 s to get home and night one's first homecomer arrived as The Spare Room. The handoff's first-night
// proof has a Walker knock. 1638 (0.75) gets a Heavy walker home from the far row in about 20 s. (the director, 2 Dec)
export const WALK = 1638, USHER = 103, ADMIT_EVERY = 30, VINE_SLOW = 60;
export const MAX_THINGS = 64, BROOD = 12, MAX_VISITORS = 12;
// guests (handoff 7): Polite 20 s, Bored 15 s, a 2 s tell; Bone's rattle sends a visitor at the house for 3 s
export const BENT_EVERY = 600; // a Bent shelf: one swap of neighbouring slots every 20 s
export const TURN = 90; // a husk signpost turns a passing walker away from the house for 3 s, once per walker per husk
export const NO_PATH_WAIT = 60; // the no-path rule's warning (handoff 4.11: 2 s)
export const POLITE = 600, BORED = 450, TELL = 60, RUSH = 90;
export const PHASE = { dusk: 0, visit: 600, small: 5400, dawn: 6900, end: 7200 };
export const VISITORS = {
  Usher: { stack: ['Fish', 'Fish', 'Egg'], want: 'shelf', speed: USHER, width: 1, kind: 'usher' },
  // a singing cloud, solid only where light falls; walks toward the lamp's column; its husk is a streetlamp (light.js)
  'Moth Choir': { stack: ['Egg', 'Egg', 'Egg', 'Egg'], want: 'lamp', speed: USHER, width: 1, kind: 'moths' },
  // M6a: one schedule line makes the pair, in columns c and 6 - c (visitors.js); each carries Plant, Egg; its husk is an arch
  Twins: { stack: ['Plant', 'Egg'], want: 'latch', speed: USHER, width: 1, kind: 'twins' },
  // M6b: a puddle three cells wide with a face; every cell it covers is wet while it covers it; its husk is a pond (water.js)
  'The Tide': { stack: ['Fish', 'Fish', 'Fish', 'Bone'], want: 'glass', speed: USHER, width: 3, kind: 'tide' },
  // night five: brings its own wind; every WEATHER_EVERY ticks (a WEATHER_TELL tell first) it gusts from the cell in front of it
  // toward the house (wind.js); its husk is a weathervane that shows where the next visitor will enter
  'The Weather': { stack: ['Plant', 'Plant', 'Fish'], want: 'breath', speed: USHER, width: 1, kind: 'weather' },
  // night six: walks backwards; everything within one cell of it ages a step as it passes (once per Thing); its husk is a sundial:
  // what rests on its cell ages at double speed (eaters.js)
  'The Creditor': { stack: ['Bone', 'Bone', 'Egg'], want: 'clock', speed: USHER, width: 1, kind: 'creditor' },
  // night six: a mouth on legs; eats the resting Things on its path onto the top of its stack; on Salt it turns inside out, lays
  // everything at once and the Salt folds back into Bone; its husk is a well: a Thing thrown in comes back next night (eaters.js)
  'The Appetite': { stack: ['Tuber'], want: 'sack', speed: USHER, width: 1, kind: 'appetite' },
  // night seven: as wide as the horizon (its whole row), wants the table; twelve Things, two of each family; walks straight down
  // the middle at a fixed speed whatever is in its way; feels each form only once (landlord.js); its husk is a door
  'The Landlord': { stack: ['Bone', 'Egg', 'Walker', 'Plant', 'Fish', 'Tuber', 'Bone', 'Egg', 'Walker', 'Plant', 'Fish', 'Tuber'], want: 'table', speed: USHER, width: 7, kind: 'landlord' },
};
export const LAMP_NIGHT = 2; // the night the Lamp is given
// M6a: the Finger (handoff 8: given at dusk of night three) and the Twins
export const FINGER_NIGHT = 3, PRESS_RECOVERY = 60; // a press, then 2 s before the next
export const WELCOME = 480, HOLD = 120;              // Welcome Tongue lasts 16 s; The Apology holds a visitor 4 s
export const TWIN_ANSWER = 30, TWIN_REACH = 3, REACH_TELL = 20; // hit the other twin within 1 s; reach three cells; the reach shows 20 ticks
export const LATCH_BENT_EVERY = 120; // a Bent latch: a revolving flap, one guest every 4 s while open
// M6b: the Glass (handoff 8: given at dusk of night four) and Water
export const GLASS_NIGHT = 4, RAIN = 90, REFILL = 240; // a pour rains on a 3x3 for 3 s; the glass is full again 8 s after the pour
export const BLOOM = 480, SMELL = 150, SMELL_TELL = 20, SMELL_NEAR = 3; // Bloom 16 s; a visitor within 3 cells turns 20 ticks, then smells 5 s
export const BREATH = 240;                                              // Potato's Breath 8 s
export const CORAL_EVERY = 240, CORAL_MAX = 4, CORAL_LAY = 120;          // a cell every 8 s, four at most; one lay per 4 s per Coral
export const DRIFT = 60, COAT_EVERY = 30;                                // a Lifeboat drifts a cell toward the sill every 2 s on water; a coat unpacks a Fish a second at most
export const TROUSER_NUM = 3, TROUSER_DEN = 2;                           // a Trouser Fish walks at one and a half times Walker speed
// Night five: the Breath (handoff 8: given at dusk of night five) and Wind
export const BREATH_NIGHT = 5, GUST_RECOVERY = 120; // a gust, then 4 s before the next
export const GUST = 15;                             // a gust lives on its line for half a second: what is on the line, or walks onto it, touches Wind once
export const GLIDE = 4369;                          // what a gust moves (a Rolling Spud, a Flying Fish, a Tumbler, a Runaway Button, a seedling) travels two cells a second
export const WHISTLE = 120;                         // The Whistling Finger: every visitor in its row stops and looks 4 s, once per gust
export const WEATHER_EVERY = 300, WEATHER_TELL = 60; // The Weather gusts every 10 s on the plain, with a 2 s tell
// Night six: the Clock and the Jar (handoff 8: given at dusk of night six), The Creditor and The Appetite
export const CLOCK_NIGHT = 6, CLOCK_RECOVERY = 480; // the clock ages a row one Time step, then winds for 16 s (handoff 2)
export const SORRY = 30;                            // a Bent clock says sorry for 1 s before it turns the row back
export const SACK_EYES = 3;                         // a Bent sack: every third potato comes out with its eyes open (a Watcher)
// Night seven: The Landlord (handoff 6 and 8). No new tool. If it reaches the house it sits on the table and the room turns at once.
export const LANDLORD_NIGHT = 7;
// The three levers (the rules builder, 3 Dec; NOTES "The three levers"). Six switches, ALL OFF here, so every save, fuzz line and
// test plays exactly as before. Only a tool or a test turns one on, with setSwitches({ ECHO_MELT: true }) or switchesFrom('A,D');
// the page never does. Each rule reads its switch once, outside any loop over every cell.
export let ECHO_MELT = false;      // A: an echo nothing picked up all night (no visitor hit, never changed, no player touch) melts back into the sky at dawn
export let BODY_CAP = 0;           // B: 0 = off; the cap counts bodies only (not ground fixtures), at most this many instead of 64; the rest wait as dusk parcels
export let DAWN_PACK = false;      // C: at dawn every permanent fixture the player did not touch all night is packed into a token (S.packed)
export let VISITOR_EXTRA = 0;      // D: 0 = off; on night n a visitor carries (n - 1) times this many more Things, from its own stack's pattern
export let SACK_READY = 0;         // E: 0 = off; after a throw from the sack, the sack is ready again only this many ticks later
export let NO_HEAVY_EARLY = false; // F: on nights one and two, what a potato makes a visitor lay is not born Heavy
export const SWITCH_LETTERS = { A: 'ECHO_MELT', B: 'BODY_CAP', C: 'DAWN_PACK', D: 'VISITOR_EXTRA', E: 'SACK_READY', F: 'NO_HEAVY_EARLY' };
export const SWITCH_ON = { ECHO_MELT: true, BODY_CAP: 40, DAWN_PACK: true, VISITOR_EXTRA: 1, SACK_READY: 60, NO_HEAVY_EARLY: true };
// every switch off, then the ones named on (missing ones stay off)
export function setSwitches(o) {
  o = o || {};
  ECHO_MELT = !!o.ECHO_MELT; BODY_CAP = o.BODY_CAP | 0; DAWN_PACK = !!o.DAWN_PACK;
  VISITOR_EXTRA = o.VISITOR_EXTRA | 0; SACK_READY = o.SACK_READY | 0; NO_HEAVY_EARLY = !!o.NO_HEAVY_EARLY;
}
// 'A,D' -> { ECHO_MELT: true, VISITOR_EXTRA: 1 } (the values in SWITCH_ON)
export function switchesFrom(letters) {
  const o = {};
  for (const l of String(letters || '').split(',')) { const k = SWITCH_LETTERS[l.trim().toUpperCase()]; if (k) o[k] = SWITCH_ON[k]; }
  return o;
}
export const switchesNow = () => ({ ECHO_MELT, BODY_CAP, DAWN_PACK, VISITOR_EXTRA, SACK_READY, NO_HEAVY_EARLY });

const stub = (name, ms) => ({ op: 'stub', name, ms });
export const BECOME = {
  Tuber: {
    Soil: { op: 'fixture', name: 'Potato Vine', fix: { layer: 'occ', blocks: false, dur: 600, span: 1, effect: 'slow' } },
    Time: { op: 'fixture', name: "Yesterday's Doormat", fix: { layer: 'ter', blocks: false, dur: 720, span: 3, effect: 'age2' } },
    Water: { op: 'fixture', name: "Potato's Breath", fix: { layer: 'occ', blocks: false, dur: BREATH, span: 1, effect: 'breath' } }, // a cloud on the 3x3: visitors cannot see what rests inside (water.js)
    Light: { op: 'morph', to: 'Tuber', variant: 'Watcher' }, // shows the stack inside every visitor in its row (v.seen)
    Wind: { op: 'blow', to: 'Tuber', variant: 'Rolling Spud', move: 'roll' }, // rolls down the gust line, hits the first visitor it meets (wind.js)
    Press: { op: 'fixture', name: 'The Apology', fix: { layer: 'ter', blocks: false, dur: 0, span: 1, effect: 'hold' } }, // one use: holds the first visitor HOLD ticks (movers.js)
  },
  Fish: {
    Soil: { op: 'morph', to: 'Plant', variant: 'Fishplant' },
    Time: { op: 'morph', to: 'Bone', variant: 'Bones' },
    Water: { op: 'coat', n: 2 }, // Fish in a Coat: holds two new Fish (owner {k:"coat"}) and unpacks them as cells come free (water.js)
    Light: { op: 'fixture', name: 'Lantern Fish', fix: { layer: 'occ', blocks: false, dur: 600, span: 1, effect: 'light' } }, // floats; lights its cell and the four beside it
    Wind: { op: 'blow', to: 'Fish', variant: 'Flying Fish', move: 'glide', land: 'Egg' }, // glides to the end of the gust over everything, lands as an Egg
    Press: { op: 'excuses', n: 2 }, // the Fish becomes an Egg and two more are split off (contacts.js)
  },
  Plant: {
    Time: { op: 'morph', to: 'Walker', variant: '' },
    Soil: { op: 'fixture', name: 'Tree', fix: { layer: 'occ', blocks: true, dur: 0, span: 1, produce: { fam: 'Egg', every: 600, max: 3 } } },
    Water: { op: 'fixture', name: 'Bloom', fix: { layer: 'occ', blocks: false, dur: BLOOM, span: 1, effect: 'bloom' } },
    Light: stub('The Long Wrist', 'M4'), Wind: { op: 'addresses', n: 2 }, // the Plant and two new seedlings land downwind, one brood budget (wind.js) // Bloom: visitors within 3 cells detour once to smell it (water.js)
    Press: { op: 'fixture', name: 'Welcome Tongue', fix: { layer: 'ter', blocks: false, dur: WELCOME, span: 1, effect: 'fast' } }, // double speed across it
  },
  Walker: {
    Time: { op: 'morph', to: 'Walker', variant: 'The Spare Room' }, // a container: one passenger (containers.js)
    Soil: { op: 'sitter', to: 'Plant', variant: 'Sitter' }, // only when parked (a guest that walked back) or pinned (M6)
    Water: { op: 'morph', to: 'Fish', variant: 'Trouser Fish' }, // Legged (leaving Walker), walks home at one and a half times Walker speed
    Light: { op: 'shadow', name: 'Shadow Twin', dur: 240, look: 90 }, // a decoy: its shadow walks the mirrored column (movers.js)
    Wind: { op: 'blow', to: 'Walker', variant: 'Tumbler', move: 'tumble', land: 'Egg' }, // rolls through visitors as one impact, then curls into an Egg
    Press: { op: 'fold' }, // folded back into an Egg, traits and all, on the pressed cell
  },
  Egg: {
    Soil: { op: 'fixture', name: 'Nest', fix: { layer: 'occ', blocks: false, dur: 0, span: 1, produce: { fam: 'Walker', every: 360, max: 3, then: 'Bone' } } },
    Time: { op: 'hatch' },
    Water: { op: 'morph', to: 'Egg', variant: 'Lifeboat Egg' }, // carries one passenger; drifts toward the sill on wet ground (water.js)
    Light: { op: 'morph', to: 'Walker', variant: '' }, // hatches on purpose, with all its traits
    Wind: { op: 'blow', to: 'Egg', variant: 'Runaway Button', move: 'glide' }, // rolls on its edge to the end of the gust; hits nothing
    Press: { op: 'fixture', name: 'Yolk Sun', fix: { layer: 'occ', blocks: false, dur: -1, span: 1, effect: 'sun' } }, // lights its own cell until dawn
  },
  Bone: {
    Soil: { op: 'fixture', name: 'Rib Fence', fix: { layer: 'occ', blocks: true, dur: -1, span: 3 } },
    Time: { op: 'fixture', name: 'The Previous Version', fix: { layer: 'ter', blocks: false, dur: 0, span: 1, effect: 'copy' } },
    Water: { op: 'fixture', name: 'Coral', fix: { layer: 'ter', blocks: false, dur: 0, span: 1, effect: 'coral', grow: { every: CORAL_EVERY, max: CORAL_MAX } } }, // grows; a visitor crossing it lays (water.js)
    Light: { op: 'fixture', name: 'Chalk Line', fix: { layer: 'ter', blocks: false, dur: 600, span: 3, effect: 'chalk' } }, // a walker that touches it follows it to the end (movers.js)
    Wind: { op: 'whistle', to: 'Bone', variant: 'The Whistling Finger' }, // every visitor in its row stops and looks 4 s, once per gust
    Press: { op: 'fixture', name: 'Salt', fix: { layer: 'ter', blocks: false, dur: -1, span: 5, effect: 'salt' } }, // its cell and the four beside it; legs will not cross
  },
};
// Everything the handoff names that M1 records but does not do.
export const STUBS = [];
for (const f of FAMS) for (const c of Object.keys(BECOME[f])) if (BECOME[f][c].op === 'stub') STUBS.push(f + '/' + c + ': ' + BECOME[f][c].name + ' (' + BECOME[f][c].ms + ')');
STUBS.push('Walker/Soil: Sitter when pinned by the finger (M6); built for a parked Walker (a guest that walked back)');
STUBS.push('Traits Slick, Shadowed, Many, Loud, Glass: recorded and shown, no effect (M6), except that the Appetite cannot eat a Glass Thing (night six); Hollow is built (M3)');
STUBS.push('Light rows not built in M4 (time ran out, in the brief\'s order): Plant The Long Wrist');
STUBS.push('Night 7 has its own cast and The Landlord (night seven). The turned room is a card and a restart of night seven from the board as it stood (no scene as a Thing yet, no Appendix C forms); the chimney is not built');
STUBS.push('Tuber/Water: Potato\'s Breath hides resting Things from the Twins\' reach and the Appetite\'s mouth (night six)');
STUBS.push('The Bent finger (presses the cell and its mirror): not built, nothing in week one sits on the finger (the Thimble is in the pool)');
STUBS.push('Dawn: permanent fixtures cannot be packed into tokens yet; Bent tools cannot be straightened in the sink');
STUBS.push('Guest mischief of a Plant with legs (the flower box): not built, it walks back and rests. A Fish with legs drinks the glass from night four (M6b); before it, it walks back');
STUBS.push('Bent tools: the Bent shelf, lamp, latch, glass, breath, clock and sack are built; straightening a Bent tool in the sink at dawn, and offering it first, are not');
STUBS.push('Guest settings Gentle and Rude: only Proper is built (one big rudeness a night)');
STUBS.push('Generation footprints are built; the Breath is built (night five); the clock and the jar are built (night six); Set Down and the chimney: not built. The Upper Room (echoes) is built (M4); a lost night\'s attempt is not, so nothing is ever left out of the sky for it');
STUBS.push('Parcels: a Thing with no free cell waits and is placed when a cell frees; tokens and arrivals past 64 Things wait for dusk (the parcel rule, during dusk). Visitors past 12 wait in S.visitorParcels and are dropped at the next night (no Thing is made for them, so nothing is lost; NOTES). The player does not unpack by hand yet');
STUBS.push('Splits: Three Little Excuses (M6a), Fish in a Coat (M6b) and Forwarding Addresses (night five) are built; Many is not');
