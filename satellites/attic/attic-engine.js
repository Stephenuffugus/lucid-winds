/* ════════════════════════════════════════════════════════════════════
   ATTIC ENGINE — hash → one-of-one fake vintage object, TEXT ONLY.
   Two stage hash split: hb(0) → OBJECT CLASS, then that class's own
   grammar builds the thing. Universal layers: ERA (decade drives flavour),
   CONDITION (the rarity ladder, FACTORY SEALED is the cosmic), FACTORY
   ERROR (the mutation byte), and one PROVENANCE line (the haiku slot).
   Deterministic: same hash, same item, forever. ES5, node + browser.
   Voice law: original fake brands only, no real trademarks, no em dashes.

   ⛔ CONDITION NEVER LEAKS BEFORE THE WIPE. The page shows name, sub and
   sticker first and the grade last, so nothing in those three fields may
   be derived from grade(). Grade derived flavour goes in `revealNote` and
   `revealSuffix`, which the page only prints after the dust comes off.
   Audited 2026-08-16: the toy class was breaking this (MINT ON CARD in the
   name, condition flaws in the sticker) on 216 of every 6000 pulls.

   ⛔ NAME DEPTH IS THE WHOLE PREMISE. "An object that has never existed
   before" was false when this shipped: GAME and CEREAL had ten titles
   each and 19.4% of pulls repeated an earlier object exactly. Every class
   now assembles from a grammar. test/attic-check.js measures it; if you
   add a class, add it to section D with a bar in the low thousands.
   ════════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  function hb(h, n) { return parseInt(h.substr(n * 2, 2), 16); }

  /* A hash is 32 bytes and the grammars want more draws than that, so each
     class opens its own named stream off the same hash. Pure, deterministic,
     and it cannot collide with the art bytes (16..29) the renderers own.
     ⛔ >>> not >>, this is a uint32. */
  function stream(h, salt) {
    var s = 2166136261 >>> 0, i;
    for (i = 0; i < h.length; i++) { s ^= h.charCodeAt(i); s = Math.imul(s, 16777619) >>> 0; }
    for (i = 0; i < salt.length; i++) { s ^= salt.charCodeAt(i); s = Math.imul(s, 16777619) >>> 0; }
    return function (mod) {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return mod ? s % mod : s;
    };
  }
  function pick(r, arr) { return arr[r(arr.length)]; }

  /* ⛔ THE CONTENT KEY. Every class grammar seeds off THIS, not off the raw
     hash, because the raw hash contains byte 2, which is the grade. Seeding
     the name off the grade byte means the title and the condition move
     together: change nothing but the condition and the record changes its
     name. That is a decodable tell in a game whose one dramatic beat is not
     knowing the condition yet. Byte 2 is blanked here and nowhere else, so
     grade() still reads the real byte. */
  function contentKey(h) { return h.slice(0, 4) + '00' + h.slice(6); }

  /* The hand written "classic" titles are the best jokes in the file and
     they are also the shallowest bank in it. When they were one of nine
     equal patterns they took an eighth of every class's output, and a nine
     entry list drawn an eighth of the time is what made 82% of forty dig
     sessions repeat a title. They are a rare treat now, roughly 1 in 40. */
  var CLASSIC_ODDS = 40;

  /* junk in must not put NaN on a card. Anything that is not 64 hex is
     folded into a stable 64 hex string, so a bad paste still shows a real
     object and still shows the SAME object every time. */
  function normHash(h) {
    h = String(h == null ? '' : h).toLowerCase();
    if (/^[0-9a-fz][0-9a-f]{63}$/.test(h)) return h;   // a first z marks a find with a shape of its own, see SOLID_SPLIT
    var r = stream(h, 'norm'), out = '', i;
    for (i = 0; i < 8; i++) out += ('0000000' + (r(0) >>> 0).toString(16)).slice(-8);
    return out;
  }

  // ── universal ladders ────────────────────────────────────────────
  var ERAS = ['1950s', '1960s', '1970s', '1980s', '1990s'];
  function era(h) { return 5 + (hb(h, 1) % 5); }           // 5..9 → 195x..199x
  function year(h) { return (1900 + era(h) * 10 + hb(h, 4) % 10); }

  var GRADES = [
    { g: 'TRASHED',        hi: 0x14 },   // 7.8%
    { g: 'PLAYED',         hi: 0x61 },   // 30.1%
    { g: 'GOOD',           hi: 0xA9 },   // 28.1%
    { g: 'FINE',           hi: 0xD7 },   // 18.0%
    { g: 'NEAR MINT',      hi: 0xF6 },   // 12.1%
    { g: 'MINT',           hi: 0xFF },   // 3.5%
    { g: 'FACTORY SEALED', hi: 0x100 }   // 0xFF exactly, 0.39% — the grail
  ];
  function grade(h) {
    var b = hb(h, 2), i;
    for (i = 0; i < GRADES.length; i++) if (b < GRADES[i].hi) return GRADES[i].g;
    return 'GOOD';
  }
  /* what fraction of pulls land AT OR ABOVE a grade, read off the same table
     the grade itself comes from. The want list needs it to know whether a hunt
     it is about to hand somebody is a hunt or a punishment. */
  function gradeAtLeast(g) {
    var i, lo = 0, n = 0, hit = false;
    for (i = 0; i < GRADES.length; i++) {
      if (GRADES[i].g === g) hit = true;
      if (hit) n += (GRADES[i].hi - lo);
      lo = GRADES[i].hi;
    }
    return hit ? n / 256 : 0;
  }

  var ERRORS = [  // mutation byte: hb(3) >= 0xF0 (6.25%)
    'MISCUT: printing runs off the edge', 'WRONG LABEL: names a different item entirely',
    'UPSIDE DOWN BACK PANEL', 'DOUBLE STAMPED PRICE', 'TEST MARKET ONLY: city name on the flap',
    'COLOR PLATES SWAPPED AT THE PRINTER', 'PROMO COPY: NOT FOR RESALE burned into the corner',
    'SPELLING OF THE TITLE DIFFERS FRONT AND BACK'
  ];
  function factoryError(h) { var b = hb(h, 3); return b >= 0xF0 ? ERRORS[b % ERRORS.length] : null; }

  var PLACES = [
    'a barn sale outside Dayton', 'an estate sale in Sandusky', 'a church basement in Barberton',
    'the free box at a Medina flea market', 'a storage unit auction off Route 8', 'a rummage sale in Cuyahoga Falls',
    'a garage in Massillon, under a boat', 'the last day of a Canton library sale', 'a farmhouse attic near Wooster',
    'a closing video store in Ravenna', 'a yard sale that was mostly tools', 'the trunk of a Buick at a swap meet',
    'a school auction in Kent', 'a widower’s porch table in Alliance', 'the back room of a bait shop on the lake',
    'a fire hall flea market in Girard', 'the sidewalk outside a closing arcade', 'a lot nobody bid on in Struthers',
    'a moving sale where the truck was already loaded', 'the last table at a fairground swap',
    'a basement in Painesville with the lights out', 'an auction where the box was labelled MISC'
  ];
  var PROV = [
    'From {p}. Still smells like attic.', 'Found at {p}. The box was marked DAD.',
    'Pulled from {p}, priced with a grease pencil.', 'From {p}. Nobody could say whose it was.',
    'Rescued from {p} one aisle before the rain.', 'From {p}. The seller threw in a second one, worse.',
    'Won in the silent auction at {p}.', 'From {p}. It was holding up a table leg.',
    'Traded for a lawnmower at {p}, allegedly.', 'From {p}. The dust was original.',
    'Bought at {p} because it was staring.', 'From {p}, wrapped in a 1988 sports page.',
    'From {p}. The whole lot cost a dollar.', 'Set aside at {p} by someone who never came back.',
    'From {p}. The tag said NOT FOR SALE and the man sold it anyway.',
    'From {p}, in a crate with a cat asleep on it.', 'From {p}. Somebody had written a phone number inside.',
    'Last thing left at {p} when they turned the lights off.'
  ];
  function provenance(h) {
    return PROV[hb(h, 5) % PROV.length].replace('{p}', PLACES[hb(h, 6) % PLACES.length]);
  }

  /* ── WEAR: where the condition came from ──────────────────────────────
     The plate says GOOD; this says why. One line per find, chosen by the grade
     and told in the past tense, so a grade is a life the object had and not a
     label. FINE and NEAR MINT had NOTHING after the wipe before 2026-09-05
     (the class flaw prints on the low three, the mint tag on the top two).
     ⛔ GRADE DERIVED, so it is a reveal flourish: `revealStory`, printed only
     after the wipe, never in the sticker, the sub or the provenance. */
  var WEAR = {
    'TRASHED': [
      'Two winters in a wet basement did this.', 'A dog got to it first, then the damp.',
      'It rode loose in a truck bed for most of a decade.', 'Kids. Years and years of kids.',
      'A pipe let go above the shelf it sat on.', 'Somebody used it to prop a door through a whole summer.',
      'Left in a garage by a window that faced south.', 'It was in the box the mice found.',
      'Stored under the sink with the bleach.', 'Went through a flood, then a yard sale, then a flood.'
    ],
    'PLAYED': [
      'Loved hard by one kid and handed down to a younger brother.', 'Out every Saturday morning for six years.',
      'Took it to school in a backpack, more than once.', 'It went to camp three summers running.',
      'Lived on the floor of a shared bedroom.', 'Lent out and returned, and returned again.',
      'Passed around a whole street of cousins.', 'Rode along on every long drive to grandma\'s.',
      'Worked for a living: this one got used.', 'Somebody\'s favourite, and it shows.'
    ],
    'GOOD': [
      'Played with, then put away properly.', 'One careful owner and one careless one.',
      'Kept on a shelf that caught the afternoon sun.', 'Handled plenty, dropped once.',
      'Taken out for holidays and boxed again after.', 'A grown up owned this and treated it as one.',
      'Sat in a den for twenty years next to the good chair.', 'Used, wiped down, and used again.',
      'Kept in the original box with the lid a little off.', 'Enjoyed by someone who read the instructions.'
    ],
    'FINE': [
      'Handled by adults only.', 'Opened once at Christmas, then boxed.',
      'Kept in the closet with the good sheets.', 'A collector had it before you and it shows.',
      'Lived in a glass front cabinet in a quiet house.', 'The kind of thing a grandmother kept for company.',
      'Stayed in a drawer that nobody else was allowed in.', 'Bought, admired, shelved, forgotten kindly.'
    ],
    'NEAR MINT': [
      'Nobody ever really played with it.', 'Bought as a spare and never needed.',
      'Kept in a display case, out of the sun.', 'Thirty years in tissue paper.',
      'Set aside the day it came home and left there.', 'The owner looked but never touched.',
      'Filed in a closet with the tags still on.', 'Stayed in the bag it was sold in.'
    ],
    'MINT': [
      'Never opened. Somebody always meant to.', 'A store went under with it still on the shelf.',
      'Sat in a warehouse behind a pallet for decades.', 'Bought two, opened one. This is the other.',
      'A layaway nobody came back for.', 'Boxed in the stockroom, missed at the count.'
    ],
    'FACTORY SEALED': [
      'The tape is the factory\'s tape. Nobody has been inside.', 'Shrink still tight, corners still square.',
      'Straight from a case that was never cut open.', 'Sealed the day it was made and sealed today.'
    ]
  };
  function wearStory(h) {
    var bank = WEAR[grade(h)] || WEAR.GOOD;
    /* a fresh index off two bytes the provenance already spends, folded so the
       story does not march in step with the place */
    return bank[(hb(h, 6) * 7 + hb(h, 5) * 3 + hb(h, 4)) % bank.length];
  }

  // ── RECORDS ──────────────────────────────────────────────────────
  var R_NOUNS = ['GRAVEL', 'VOLTAGE', 'ANTLER', 'TURNPIKE', 'FURNACE', 'PONTOON', 'MOTH', 'CASSEROLE', 'CULVERT', 'THISTLE', 'ODOMETER', 'BASEMENT', 'CINDER', 'MERIDIAN', 'AWNING', 'GRISTLE', 'LANTERN', 'SUMP PUMP', 'ORCHARD', 'ASPHALT', 'DEWCLAW', 'TOLLBOOTH', 'BROADSIDE', 'HANDSAW', 'DRIVEWAY', 'HAYLOFT', 'SWITCHYARD', 'BREAKWATER', 'BOILER', 'MILLPOND'];
  var R_PLURALS = ['DADS', 'LADS', 'ANTLERS', 'PRINTERS', 'REGULARS', 'DEACONS', 'MAJORETTES', 'WELDERS', 'COUSINS', 'BARONS', 'PALLBEARERS', 'UNDERSTUDIES', 'NIGHT JANITORS', 'ALTERNATES', 'SHORT ORDERS', 'BOTTLE RETURNS', 'SNOW BIRDS', 'LOT ATTENDANTS'];
  var R_FIRST = ['PATRICIA', 'DUANE', 'RHONDA', 'VERNON', 'GLORIA', 'EARL', 'MARLENE', 'CLIFF', 'DOTTIE', 'ROOSEVELT', 'LORETTA', 'ARDEN', 'BERNICE', 'HOYT'];
  var R_ADJ = ['MOONLIT', 'SLOW', 'VELVET', 'BRINY', 'ELECTRIC', 'HUMBLE', 'CROOKED', 'GLASS', 'PAPER', 'MIDNIGHT', 'SECONDHAND', 'UNPAVED', 'LUKEWARM', 'HOLLOW', 'SALTED', 'BORROWED'];
  var R_ALBUM_A = ['Softly', 'Slowly', 'Quietly', 'Once', 'Twice', 'Late', 'Almost', 'Nearly', 'Barely'];
  var R_ALBUM_B = ['Then All At Once', 'And Then The Lights', 'And Nobody Minded', 'And Home By Nine', 'On The Second Try', 'Like It Was Nothing', 'Before The Snow', 'And Not A Word'];
  var R_ALBUM_FLAT = [
    'Live From The Parking Lot', 'Kiss The Amplifier', 'Second Shift Serenade',
    'Songs To Gut Fish By', 'Water Me Never', 'Tractor Feed Heart', 'Nothing Happened Again',
    'Taxidermy Of The Heart', 'The Casserole Sessions', 'Goodbye, Screen Door', 'Chrome On Sunday',
    'A Little Rain For Everyone', 'The Long Way To The Lake', 'Dance Floor Of The Grange Hall',
    'Every Porch In Town', 'Static And Other Love Songs', 'The Last Payphone', 'Overtime Waltz',
    'Hymns For The Turnpike', 'Cul De Sac Cowboy', 'Warm Soda Summer', 'Union Of Two Lonely Counties',
    'Answering Machine Gold', 'Nine Miles Of Nothing', 'The Good Chair', 'Weather For Leaving'
  ];
  var R_ALBUM_N = ['Rain', 'Gravel', 'Sunday', 'Overtime', 'Static', 'Porchlight', 'Diesel', 'Sawdust', 'Kerosene', 'Vinyl', 'Winter', 'Payphone', 'Casserole', 'Linoleum'];
  var R_ALBUM_T = ['Songs', 'Hymns', 'Waltzes', 'Sessions', 'Sketches', 'Letters', 'Broadcasts', 'Lullabies'];
  function recordAlbum(r) {
    var p = r(4);
    if (p === 0) return pick(r, R_ALBUM_A) + ', ' + pick(r, R_ALBUM_B);
    if (p === 1) return pick(r, R_ALBUM_FLAT);
    if (p === 2) return pick(r, R_ALBUM_T) + ' For The ' + pick(r, R_ALBUM_N);
    return 'The ' + pick(r, R_ALBUM_N) + ' ' + pick(r, R_ALBUM_T);
  }
  var R_LABEL_A = ['Tangerine', 'Curb', 'Neon', 'Foundry', 'Wharfside', 'Dustbowl', 'Office Park', 'Beige', 'Lodge', 'Gravel', 'Percolator', 'Wet Cement', 'Streetlight', 'Draft Horse', 'Vacancy', 'Golden', 'Third Shift', 'Bright Angle', 'Cinderblock'];
  var R_LABEL_B = ['Sky', 'Appeal', 'Bat', 'Sound', 'Music', 'Road', 'Ladder', 'Choir', 'Groove', 'Wave', 'Union', 'Bell'];
  var R_PRESS = ['orange swirl pressing', 'magenta vinyl', 'mono', 'gatefold sleeve', 'clear pressing, cloudy anyway', 'quadraphonic, nobody could play it', 'picture disc', '180 gram before that meant anything', 'half speed master, whatever that meant', 'pressed at the plant that also did hymnals'];
  var R_STICKERS = ['CONTAINS THE HIT', 'FEATURING THE SINGLE "TUESDAY"', 'AS HEARD AT THE FAIR', '2 RECORDS FOR THE PRICE OF 1.5', 'THE ALBUM THE RADIO WOULDN’T FINISH', 'NOW WITH THE GOOD SONG FIRST', 'INCLUDES THE LONG VERSION', 'BANNED IN ONE COUNTY'];
  function recordName(r) {
    var p = r(7);
    if (p === 0) return 'THE ' + pick(r, R_NOUNS) + ' ' + pick(r, R_PLURALS);
    if (p === 1) return pick(r, R_FIRST) + ' & THE ' + pick(r, R_PLURALS);
    if (p === 2) return pick(r, R_ADJ) + ' ' + pick(r, R_NOUNS);
    if (p === 3) return 'THE ' + pick(r, R_ADJ) + ' ' + pick(r, R_PLURALS);
    if (p === 4) return pick(r, R_NOUNS) + ' ' + pick(r, R_NOUNS);
    if (p === 5) return pick(r, R_FIRST) + ' ' + pick(r, R_NOUNS);
    return 'THE ' + pick(r, R_ADJ) + ' ' + pick(r, R_NOUNS) + ' BAND';
  }
  function record(h) {
    var r = stream(contentKey(h), 'record');
    var sub = '"' + recordAlbum(r) + '" · ' + pick(r, R_LABEL_A) + ' ' + pick(r, R_LABEL_B) + ' Records';
    if (r(256) < 0x66) sub += ' · ' + pick(r, R_PRESS);
    var sticker = r(256) < 0x4D ? 'hype sticker: ' + pick(r, R_STICKERS) : null;
    return { cls: 'RECORD', name: recordName(r), sub: sub, sticker: sticker };
  }

  // ── VHS ──────────────────────────────────────────────────────────
  var V_FLAT = [
    'SLIME CHALET', 'AEROBIC WARLOCK', 'GATOR COP', 'THE PHANTOM OF THE FOOD COURT', 'NIGHT OF THE LAWN FLAMINGOS',
    'MY DAD THE SUBMARINE', 'STRICTLY BUSINESS CAMP', 'THE HAUNTING OF UNIT 12', 'KARATE PRINCIPAL',
    'MOON MECHANICS', 'THE BABYSITTER FROM DIMENSION 8', 'DIRT BIKE ANGELS', 'THE CHRISTMAS THAT WOULDN’T LEAVE',
    'ROLLER RINK DETECTIVE', 'SWAMP PROM', 'THE MICROWAVE PEOPLE', 'BAD DOG, GOOD COP', 'SUMMER OF THE HAND'
  ];
  var V_ADJ = ['SLIME', 'NEON', 'MIDNIGHT', 'TURBO', 'AEROBIC', 'RADIOACTIVE', 'HAUNTED', 'STRICTLY', 'DEADLY', 'LASER', 'VELVET', 'PLASTIC', 'FROZEN', 'ELECTRIC', 'CURSED', 'DELUXE', 'HONORARY', 'PART TIME'];
  var V_NOUN = ['CHALET', 'WARLOCK', 'SUBMARINE', 'PROM', 'CARWASH', 'BOWLING ALLEY', 'FOOD COURT', 'CUL DE SAC', 'DRIVE THRU', 'SUMMER', 'TRAMPOLINE', 'MOTEL', 'BASEMENT', 'GO KART', 'STORAGE UNIT', 'SKI LODGE', 'ARCADE', 'SWAP MEET', 'CHURCH VAN', 'ICE RINK', 'WATER PARK', 'MINI GOLF'];
  var V_ROLE = ['COP', 'PRINCIPAL', 'DETECTIVE', 'BABYSITTER', 'LIFEGUARD', 'MECHANIC', 'JANITOR', 'DENTIST', 'CROSSING GUARD', 'PARK RANGER', 'BUS DRIVER', 'REFEREE', 'PLUMBER', 'MASCOT', 'SUBSTITUTE', 'BOUNCER', 'NIGHT MANAGER', 'PARAMEDIC'];
  var V_CREATURE = ['GATOR', 'LAWN FLAMINGOS', 'MICROWAVE PEOPLE', 'SWAMP THING’S COUSIN', 'MOON MOTHS', 'HALL MONITORS', 'BASEMENT WOLVES', 'YARD GNOMES', 'MALL WITCHES', 'PARKING LOT GHOSTS', 'FREEZER BATS', 'BOG DOGS'];
  var V_PLACE = ['DIMENSION 8', 'UNIT 12', 'AISLE NINE', 'THE BACK NINE', 'THE LOWER LEVEL', 'THE OTHER OHIO', 'THE LAKE', 'THE CUL DE SAC', 'THE FOOD COURT', 'CAMP KETTLE', 'ROUTE 8', 'THE LOADING DOCK'];
  var V_VERBED = ['WOULDN’T LEAVE', 'CAME BACK', 'SAID NO', 'CLOCKED IN', 'LEARNED KARATE', 'RAN FOR MAYOR', 'WOULDN’T THAW', 'GOT A VAN'];
  var V_SUB = [' II: THE THAWING', ' 2: ELECTRIC REVENGE', ' III: BAYOU JUSTICE', ': THE RECKONING', ' PART 4: THE PART NOBODY ASKED FOR', ' RETURNS', ' FOREVER', ' 2: THE PAPERWORK', ' III: NIGHT SHIFT'];
  var V_TAG_A = ['Some sequels thaw.', 'Feel the burn.', 'This time it’s personal.', 'Every town has a basement.', 'They stood still.', 'It goes deeper than you think.', 'The rules were laminated.', 'It came with the house.', 'Detention is eternal.', 'Some heroes clock in.', 'The lake remembers.', 'One summer, one hand.', 'Justice has a kickstand.', 'Nobody signed for it.', 'The freezer was never empty.'];
  var V_TAG_B = ['This one melts.', 'Fear the sequel.', 'Again.', 'Until tonight.', 'And it is not leaving.', 'Bring a coat.', 'Rated somewhere between PG and a dare.', 'You cannot unplug what you cannot find.', 'Ask the night manager.', 'Somebody has to close.'];
  var V_NOTES = ['rental sticker: BE KIND REWIND', 'price sticker: $2.99 over $19.99', 'label handwritten over an older label', 'clamshell case, cracked proudly', 'tracking never quite settles', 'previews for movies that never came out', 'rental sticker from a store that closed in 1994', 'somebody taped over the first four minutes'];
  function vhsName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, V_FLAT);
    var p = r(8);
    if (p === 0) return pick(r, V_ADJ) + ' ' + pick(r, V_NOUN);
    if (p === 1) return 'THE ' + pick(r, V_ROLE) + ' OF ' + pick(r, V_PLACE);
    if (p === 2) return pick(r, V_CREATURE) + ' ' + pick(r, V_ROLE);
    if (p === 3) return 'NIGHT OF THE ' + pick(r, V_CREATURE);
    if (p === 4) return 'MY DAD THE ' + pick(r, V_NOUN);
    if (p === 5) return 'THE ' + pick(r, V_NOUN) + ' THAT ' + pick(r, V_VERBED);
    if (p === 6) return pick(r, V_NOUN) + ' ' + pick(r, V_ROLE);
    return 'THE ' + pick(r, V_ADJ) + ' ' + pick(r, V_ROLE);
  }
  function vhs(h) {
    var r = stream(contentKey(h), 'vhs');
    var t = vhsName(r);
    if (r(256) < 0x59) t += pick(r, V_SUB);
    return {
      cls: 'VHS', name: t,
      sub: '"' + pick(r, V_TAG_A) + ' ' + pick(r, V_TAG_B) + '"',
      sticker: r(256) < 0x80 ? pick(r, V_NOTES) : null
    };
  }

  // ── TOYS ─────────────────────────────────────────────────────────
  var T_FLAT = ['MUSCLE GUY', 'BABY WHISPERS', 'TIN ROCKET', 'THE OUCH A LOT', 'GLOWFRIEND', 'MR. CONSEQUENCES', 'THE APOLOGIZER', 'BEND A BEAST', 'SHERIFF OWL AND DEPUTY OWL'];
  var T_RANK = ['CAPTAIN', 'SERGEANT', 'DOCTOR', 'PROFESSOR', 'DEPUTY', 'ADMIRAL', 'PRINCESS', 'BARON', 'CHIEF', 'SISTER', 'COMMANDER', 'MAYOR', 'MARSHAL', 'DUCHESS', 'FOREMAN', 'WARDEN', 'CORPORAL', 'JUDGE'];
  var T_NOUN = ['GRAVEL', 'THUNDER', 'FORKLIFT', 'TENTACLES', 'BISCUIT', 'CRUMB', 'HAMMER', 'PUDDLE', 'SPARK', 'MOSS', 'BRICK', 'WRENCH', 'CINDER', 'FANG', 'BUCKLE', 'GRUDGE', 'MITTEN', 'SPROCKET', 'GIRDER', 'KETTLE', 'STATIC', 'TROWEL', 'LANTERN', 'BOLT', 'CLOVER', 'SHOVEL', 'PLUNGER', 'ANVIL'];
  var T_ALIEN = ['ZARNOK', 'VOLTRIX', 'GRUMLOK', 'KEENA', 'THRAX', 'OBLONG', 'YEVVA', 'MORDANT', 'PIP', 'SKREEN', 'VANTHA', 'QUORB', 'ELDRIN', 'NOSK', 'BRAAL', 'TIVVIT'];
  var T_FACTION = ['THE LAZER WIZARDS', 'THE MOON UNION', 'THE DEEP SHELF', 'THE QUIET ARMY', 'THE NINTH ROW', 'THE GLASS COUNTY', 'THE SLEEP BRIGADE', 'THE OTHER SIDE OF THE YARD', 'THE LOW COUNCIL', 'THE FIFTH BASEMENT', 'THE WET SEASON', 'THE LONG COMMUTE', 'THE SALT GUILD', 'THE NIGHT SHIFT'];
  var T_JOB = ['ATTORNEY', 'SURGEON', 'ACCOUNTANT', 'REFEREE', 'LIFEGUARD', 'INSPECTOR', 'NOTARY', 'DENTIST', 'ARBORIST', 'MEDIATOR', 'ARCHIVIST', 'LOCKSMITH', 'APPRAISER', 'PLUMBER', 'CARTOGRAPHER', 'AUDITOR'];
  var T_VERB = ['STOMP', 'CHOMP', 'WHACK', 'HUG', 'ZAP', 'SCOLD', 'YEET', 'FLING', 'BONK', 'NUDGE', 'SHUSH', 'WALLOP'];
  var T_NAME = ['SAM', 'DALE', 'GRETA', 'OTIS', 'BEV', 'RANDY', 'JUNE', 'HOYT', 'PEARL', 'CHUCK', 'MERLE', 'ODESSA', 'WENDELL', 'FAY'];
  var T_ANIMAL = ['PONY', 'OWL', 'BADGER', 'CRAB', 'GOOSE', 'MOOSE', 'NEWT', 'FERRET', 'HERON', 'TOAD', 'RACCOON', 'OTTER', 'MAGPIE', 'BISON', 'LEMUR', 'SKUNK'];
  var T_ADJ = ['MIGHTY', 'TINY', 'DELUXE', 'FEARLESS', 'RELUCTANT', 'HONORARY', 'ELECTRIC', 'SOGGY', 'CHROME', 'POLITE', 'FERAL', 'RETIRED'];
  var T_GIMMICK_A = ['FIVE POINTS OF ARTICULATION!', 'GLOWS IN THE DARKNESS OF SPACE', 'REAL WHISPER ACTION', 'wind up action, key included (wrong key)', 'KUNG FU ADJACENT GRIP', 'TALKS WHEN IT WANTS TO', 'EYES FOLLOW YOU (feature)', 'SPRING LOADED REGRET', 'FLOATS, MOSTLY', 'MAGNET IN THE HAND (magnet loose)', 'SOFT VINYL, FIRM OPINIONS', 'ONE SOUND, PLAYED OFTEN'];
  var T_GIMMICK_B = ['card back: COLLECT ALL {n} OF {m}', 'now with HAT (hat sold separately)', 'try me button (try me window torn)', 'includes a cape it was never sold with', 'batteries not included, never were', 'accessory sprue still attached'];
  var T_FLAWS = ['cape missing', 'one accessory chewed', 'smells faintly of campfire', 'battery door lost to time', 'repainted by a confident child', 'sticker sheet applied with courage', 'one arm swapped in from a bigger toy', 'name written on the foot in ballpoint'];
  function toyName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, T_FLAT);
    var p = r(10);
    if (p === 0) return pick(r, T_RANK) + ' ' + pick(r, T_NOUN);
    if (p === 1) return pick(r, T_ALIEN) + ' OF ' + pick(r, T_FACTION);
    if (p === 2) return 'DR. ' + pick(r, T_NOUN) + ', ' + pick(r, T_JOB);
    if (p === 3) return pick(r, T_VERB) + ' EM ' + pick(r, T_NAME);
    if (p === 4) return 'POCKET ' + pick(r, T_ANIMAL) + ' ' + pick(r, T_JOB);
    if (p === 5) return pick(r, T_RANK) + ' ' + pick(r, T_ANIMAL);
    if (p === 6) return 'THE ' + pick(r, T_NOUN) + ' ' + pick(r, T_ANIMAL);
    if (p === 7) return pick(r, T_ALIEN) + ' THE ' + pick(r, T_JOB);
    if (p === 8) return pick(r, T_ADJ) + ' ' + pick(r, T_ANIMAL) + ' ' + pick(r, T_JOB);
    return pick(r, T_ADJ) + ' ' + pick(r, T_NOUN) + ' ' + pick(r, T_NAME);
  }
  function toy(h) {
    var r = stream(contentKey(h), 'toy');
    var gim = r(256) < 0xB0 ? pick(r, T_GIMMICK_A)
      : pick(r, T_GIMMICK_B).replace('{n}', String(3 + r(6))).replace('{m}', String(9 + r(20)));
    /* ⛔ nothing here reads grade(). The MINT ON CARD flourish and the wear
       note are revealNote/revealSuffix, printed only after the wipe. */
    return {
      cls: 'TOY', name: toyName(r), sub: gim, sticker: null,
      _flaw: pick(r, T_FLAWS), _mint: ' (MINT ON CARD)'
    };
  }

  // ── BOARD GAMES ──────────────────────────────────────────────────
  var G_FLAT = ['MORTGAGE PANIC!', 'CANAL BARONS OF OHIO', 'DON’T WAKE UNCLE TED', 'THE ALLOWANCE GAME', 'FERRY TYCOON', 'ESCAPE FROM THE POTLUCK', 'PARALLEL PARKING CHAMPIONSHIP', 'WHO TOOK THE HAM?', 'ZONING BOARD'];
  var G_NOUN = ['MORTGAGE', 'ALLOWANCE', 'CASSEROLE', 'FERRY', 'CANAL', 'GARAGE', 'PAPERWORK', 'CARPOOL', 'RECYCLING', 'INHERITANCE', 'FREEZER', 'HARDWARE', 'BAKE SALE', 'SNOWPLOW', 'YARD SALE', 'PANCAKE', 'DRIVEWAY', 'LAUNDROMAT', 'CASSETTE', 'POTLUCK', 'CARWASH', 'BOWLING', 'PARKING', 'GUTTER', 'REUNION', 'THERMOSTAT', 'TAILGATE', 'ZONING', 'FIRE HALL', 'CRAWL SPACE', 'PAPER ROUTE', 'CHURCH VAN'];
  var G_PLACE = ['OHIO', 'THE LAKE', 'THE VALLEY', 'ROUTE 8', 'THE FLATS', 'THE COUNTY LINE', 'THE NORTH SIDE', 'THE FAIRGROUND', 'THE TOWPATH', 'LOWER SANDUSKY', 'THE WEST ANNEX', 'THE OLD PLANT', 'THE SPILLWAY', 'THE BACK ACRE'];
  var G_REL = ['UNCLE', 'AUNT', 'GRANDPA', 'GRANDMA', 'COUSIN', 'STEPDAD', 'GODMOTHER', 'BIG BROTHER'];
  var G_NAME = ['TED', 'MARGE', 'DUANE', 'BEV', 'HOYT', 'LORETTA', 'CHUCK', 'PEARL', 'VERNON', 'DOTTIE', 'EARL', 'RHONDA', 'MERLE', 'ODESSA'];
  var G_ADJ = ['COMPETITIVE', 'EXTREME', 'POLITE', 'DELUXE', 'JUNIOR', 'ADVANCED', 'REGIONAL', 'CHAMPIONSHIP', 'ELECTRONIC', 'TRAVEL SIZE', 'FAMILY', 'SUDDEN'];
  var G_STORM = ['STORM', 'THAW', 'RECKONING', 'PAPERWORK', 'POTLUCK', 'SEASON', 'AUDIT', 'INVENTORY', 'SHIFT', 'VERDICT', 'HARVEST', 'INSPECTION'];
  var G_PREMISE = ['the game of adjustable rates', 'spring loaded recliner action', 'first to the good casserole wins', 'a family laugh riot, allegedly', 'bid, bribe, and portage', 'one die is loaded and the rules know it', 'the long game of long weekends', 'contains real paperwork', 'somebody always flips the board', 'the rules are four pages and two of them are apologies', 'ends when a parent says it ends', 'includes a timer nobody trusts'];
  function gameName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, G_FLAT);
    var p = r(10);
    if (p === 0) return pick(r, G_ADJ) + ' ' + pick(r, G_NOUN) + ' PANIC!';
    if (p === 1) return pick(r, G_NOUN) + ' BARONS OF ' + pick(r, G_PLACE);
    if (p === 2) return 'DON’T WAKE ' + pick(r, G_REL) + ' ' + pick(r, G_NAME) + ': ' + pick(r, G_NOUN) + ' EDITION';
    if (p === 3) return 'THE ' + pick(r, G_ADJ) + ' ' + pick(r, G_NOUN) + ' GAME';
    if (p === 4) return pick(r, G_NOUN) + ' TYCOON OF ' + pick(r, G_PLACE);
    if (p === 5) return 'ESCAPE FROM THE ' + pick(r, G_ADJ) + ' ' + pick(r, G_NOUN);
    if (p === 6) return 'WHO TOOK THE ' + pick(r, G_NOUN) + ' FROM ' + pick(r, G_PLACE) + '?';
    if (p === 7) return pick(r, G_NOUN) + ': THE GATHERING ' + pick(r, G_STORM);
    if (p === 8) return pick(r, G_ADJ) + ' ' + pick(r, G_NOUN) + ' CHAMPIONSHIP';
    return pick(r, G_NOUN) + ' AND ' + pick(r, G_NOUN);
  }
  function game(h) {
    var r = stream(contentKey(h), 'game');
    var lo = 2 + r(3), hi = lo + 2 + r(3);
    return {
      cls: 'GAME', name: gameName(r),
      sub: pick(r, G_PREMISE) + ' · ' + lo + ' to ' + hi + ' players · ages ' + (6 + r(5)) + ' and up',
      sticker: r(256) < 0x40 ? pick(r, ['box taped at one corner, from inside', 'someone wrote the house rules on the lid', 'all the pieces, one in the wrong bag']) : null
    };
  }

  // ── CEREAL ───────────────────────────────────────────────────────
  var C_FLAT = ['FROSTED GNOME BITES', 'ASTRO GRAINS', 'COUNT SLURPULA', 'HONEY BARGE', 'OAT COMMANDER', 'PUDDLE CRUNCH', 'BREAKFAST WOLVES', 'MR. FIBER’S MORNING SITUATION', 'ROOT CELLAR O’S', 'SUGAR CANOES'];
  var C_ADJ = ['FROSTED', 'HONEY', 'SUGAR', 'ASTRO', 'DOUBLE', 'CRUNCHY', 'TOASTED', 'MAPLE', 'COCOA', 'BUTTERED', 'CARAMEL', 'ROOT CELLAR', 'CINNAMON', 'MOLASSES', 'JUMBO', 'MIDNIGHT', 'DELUXE', 'ELECTRIC', 'GOLDEN', 'CHURNED'];
  var C_CREATURE = ['GNOME', 'WOLF', 'KRAKEN', 'BADGER', 'GOBLIN', 'MOOSE', 'HERON', 'YETI', 'TROLL', 'OTTER', 'RACCOON', 'CRAB', 'PELICAN', 'MAMMOTH', 'SASQUATCH', 'PANGOLIN', 'WALRUS', 'HORNET', 'BEAVER', 'CONDOR'];
  var C_GRAIN = ['BITES', 'GRAINS', 'CRUNCH', 'FLAKES', 'O’S', 'PUFFS', 'SQUARES', 'NUGGETS', 'WHEELS', 'RAFTS', 'PILLOWS', 'CLUSTERS', 'SHINGLES', 'PEBBLES'];
  var C_VESSEL = ['BARGE', 'CANOES', 'ROCKETS', 'WAGONS', 'DINGHIES', 'TUGBOATS', 'SLEDS', 'GONDOLAS', 'HANDCARS', 'ZEPPELINS', 'SNOWPLOWS', 'FERRIES'];
  var C_RANK = ['COMMANDER', 'CAPTAIN', 'SERGEANT', 'ADMIRAL', 'MAYOR', 'DEPUTY', 'COUNT', 'PROFESSOR', 'MARSHAL', 'CHANCELLOR', 'FOREMAN', 'BARON'];
  var C_BASE = ['OAT', 'BRAN', 'CORN', 'RICE', 'WHEAT', 'BARLEY', 'MILLET', 'RYE', 'BUCKWHEAT', 'HOMINY'];
  var C_HONORIFIC = ['MR.', 'MRS.', 'DR.', 'UNCLE', 'CAPTAIN', 'PROFESSOR', 'AUNT', 'DEACON'];
  var C_SURNAME = ['FIBER', 'CRUMB', 'MOLASSES', 'HUSK', 'GRIDDLE', 'BUTTERWORTH JR.', 'OATLEY', 'SCOOP', 'PANTRY', 'SKILLET', 'BRIMLEY', 'THRESHER', 'KETTLE', 'BUSHEL'];
  var C_SITUATION = ['MORNING SITUATION', 'BREAKFAST PROGRAM', 'DAILY REQUIREMENT', 'FIBRE PLAN', 'GOOD START', 'FIRST MEAL PLAN', 'SUNRISE ARRANGEMENT', 'DAWN PATROL RATION'];
  var C_CLAIMS = ['NOW WITH MORE HAT', 'the cereal of the space program’s contractors', 'he counts the marshmallows so you don’t have to', 'part of this complete situation', 'FREE PRIZE INSIDE (prize is a coupon for the prize)', 'stays crunchy through most of it', 'shapes may have settled into one shape', 'fortified with things the box does not name', 'the spoon is on the back, cut it out', 'now 4% larger box, same cereal', 'as seen during the weather'];
  /* ⛔ EVERY PATTERN CARRIES ITS OWN WEIGHT. Half of these used to be two term
     patterns drawn one time in eight, so BREAKFAST WOLVES was one of twelve
     possible titles taking an eighth of the class. A pattern that can only
     produce a couple of hundred titles is a repeat generator, whatever the
     class total says. Bar is a low four figure count PER PATTERN now. */
  function cerealName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, C_FLAT);
    var p = r(8);
    if (p === 0) return pick(r, C_ADJ) + ' ' + pick(r, C_CREATURE) + ' ' + pick(r, C_GRAIN);
    if (p === 1) return pick(r, C_ADJ) + ' ' + pick(r, C_CREATURE) + ' ' + pick(r, C_VESSEL);
    if (p === 2) return pick(r, C_BASE) + ' ' + pick(r, C_RANK) + ' ' + pick(r, C_GRAIN);
    if (p === 3) return 'BREAKFAST ' + pick(r, C_CREATURE) + 'S ' + pick(r, C_GRAIN);
    if (p === 4) return pick(r, C_HONORIFIC) + ' ' + pick(r, C_SURNAME) + '’S ' + pick(r, C_SITUATION);
    if (p === 5) return pick(r, C_ADJ) + ' ' + pick(r, C_BASE) + ' ' + pick(r, C_VESSEL);
    if (p === 6) return pick(r, C_CREATURE) + ' ' + pick(r, C_RANK) + '’S ' + pick(r, C_GRAIN);
    return pick(r, C_ADJ) + ' ' + pick(r, C_BASE) + ' ' + pick(r, C_GRAIN);
  }
  function cereal(h) {
    var r = stream(contentKey(h), 'cereal');
    return {
      cls: 'CEREAL', name: cerealName(r), sub: pick(r, C_CLAIMS),
      sticker: r(256) < 0x40 ? 'box only, flattened neatly' : null
    };
  }

  // ── COMICS ───────────────────────────────────────────────────────
  var K_FLAT = ['THE ASTONISHING PLUMB BOB', 'CAPTAIN COUPON', 'THE MOLE COMMITTEE', 'SWAMP DEPUTY', 'THE TWELVE CENT MENACE', 'LADY LINOLEUM', 'THE INCREDIBLE OVERTIME', 'BOG SCOUTS OF AMERICA', 'THE QUIET AVENGER OF AISLE NINE'];
  var K_ADJ = ['ASTONISHING', 'INCREDIBLE', 'UNCANNY', 'SENSATIONAL', 'AMAZING', 'MIGHTY', 'FEARLESS', 'SPECTACULAR', 'TERRIFIC', 'DAUNTLESS', 'ETERNAL', 'RELUCTANT', 'HONORARY', 'INVISIBLE', 'ELECTRIC', 'MIDNIGHT'];
  var K_HERO = ['PLUMB BOB', 'CAPTAIN COUPON', 'LADY LINOLEUM', 'THE GUTTERMAN', 'SWAMP DEPUTY', 'MOTH KNIGHT', 'THE CROSSING GUARD', 'DOCTOR THERMOSTAT', 'THE NIGHT JANITOR', 'SPARKPLUG', 'THE APPRAISER', 'TOLLBOOTH TESS', 'BRICK MAJOR', 'THE LAMPLIGHTER', 'CINDER SAINT', 'THE UNDERSTUDY', 'HAYLOFT HAL', 'MISS MERIDIAN', 'THE BOILERMAN', 'GRISTLE GIRL', 'THE SUMP KING', 'ODOMETER OWL', 'THE BREAKWATER', 'AWNING ANNIE'];
  var K_VILLAIN = ['THE PAPERWORK', 'BARON CULVERT', 'THE MOLE COMMITTEE', 'MISTER ASPHALT', 'THE THAW', 'DOCTOR VACANCY', 'THE LOW COUNCIL', 'MADAME KEROSENE', 'THE SECOND SHIFT', 'THE INSPECTOR GENERAL', 'THE SALT GUILD', 'PROFESSOR PAYPHONE', 'THE WET SEASON', 'THE LONG COMMUTE', 'THE ZONING BOARD', 'THE FIFTH BASEMENT', 'THE QUIET ARMY', 'THE NINTH ROW'];
  var K_RELIC = ['LANTERN', 'LEDGER', 'KEYRING', 'THIMBLE', 'CROWBAR', 'COMPASS', 'THERMOS', 'SNOW GLOBE', 'CASSEROLE DISH', 'PARKING METER', 'HAND SAW', 'PAY STUB', 'SPARE TIRE', 'BRASS DOORKNOB', 'PILOT LIGHT', 'STORM WINDOW', 'BUS TOKEN', 'MITTEN', 'CHURCH KEY', 'FIRST AID TIN'];
  var K_PLACE = ['THE FLATS', 'LOWER SANDUSKY', 'THE TOWPATH', 'AISLE NINE', 'THE OLD PLANT', 'CAMP KETTLE', 'THE SPILLWAY', 'ROUTE 8', 'THE BACK ACRE', 'THE COUNTY LINE', 'THE WEST ANNEX', 'THE LOADING DOCK', 'THE LOWER LEVEL', 'THE FAIRGROUND', 'THE NORTH SIDE', 'THE OTHER OHIO'];
  var K_TEAM = ['THE OVERTIME SQUAD', 'THE BASEMENT SIX', 'THE HALL MONITORS', 'THE NIGHT SHIFT', 'THE VOLUNTEER BRIGADE', 'THE LOT ATTENDANTS', 'THE BOTTLE RETURNS', 'THE UNDERSTUDIES', 'THE SNOW BIRDS', 'THE ALTERNATES', 'THE PALLBEARERS', 'THE DEACONS', 'THE SHORT ORDERS', 'THE MAJORETTES'];
  var K_BLURB = ['At last! The origin nobody demanded!', 'One of them will not clock out.', 'The issue the letters page warned you about!', 'A hero falls. Rates go up.', 'She was told no. She filed anyway.', 'Everything you know about the basement is true.', 'The team splits over a parking spot.', 'Guest starring somebody we could afford.', 'Continued from an issue that was never printed.', 'This one has the death in it. Probably.', 'The wedding issue. Nobody attends.', 'A very special issue about the gutters.', 'He gives up the cape for a pension.', 'Six pages of ads and a miracle.', 'The crossover event with itself.'];
  var K_IMPRINT_A = ['Meridian', 'Bright Angle', 'Cinderblock', 'Foundry', 'Gravel', 'Beige', 'Third Shift', 'Lodge', 'Wharfside', 'Percolator', 'Curb', 'Vacancy'];
  var K_IMPRINT_B = ['Comics', 'Comics Group', 'Periodicals', 'Publications', 'Features'];
  /* ⛔ NEUTRAL MARKINGS ONLY. Anything that describes WEAR belongs in K_FLAWS
     and anything that implies a high grade belongs in the mint note, or the
     sticker line hands the player the condition before the wipe. This is the
     exact leak the 2026-08-16 audit found in the toy class. */
  var K_NOTES = ['arrival date stamped on the cover in purple ink', 'somebody clipped the mail order coupon out of the back', 'price sticker over the cover price, and it is higher', 'a name and a paper route number on the top edge', 'the corner box has a fingerprint burned into it', 'a distributor mark in grease pencil across the logo'];
  var K_FLAWS = ['spine rolled, and it will not roll back', 'tape along the spine, applied with love', 'subscription crease straight down the middle', 'a child has coloured in one of the ads', 'the staples have rusted a halo into the fold', 'the back cover ad has been cut out with scissors', 'water ripple across the bottom third'];
  /* ⛔ 9 of the 24 heroes and ALL 14 teams already carry their own article, so
     a template that supplies one too printed "THE RELUCTANT THE CROSSING GUARD"
     and "INCREDIBLE THE PALLBEARERS". That was 17.1% of every comic title.
     Strip the article from the noun wherever the template provides it. This is
     string surgery AFTER the picks, so the RNG stream is untouched and every
     other field on the object is bit for bit what it was. */
  function deThe(s) { return s.indexOf('THE ') === 0 ? s.slice(4) : s; }
  function comicName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, K_FLAT);
    var p = r(8);
    if (p === 0) return 'THE ' + pick(r, K_ADJ) + ' ' + deThe(pick(r, K_HERO));
    if (p === 1) return pick(r, K_HERO) + ' VS. ' + pick(r, K_VILLAIN);
    if (p === 2) return pick(r, K_HERO) + ' AND THE ' + pick(r, K_RELIC) + ' OF ' + pick(r, K_PLACE);
    if (p === 3) return 'TALES FROM ' + pick(r, K_PLACE);
    if (p === 4) return 'THE ' + pick(r, K_ADJ) + ' ' + deThe(pick(r, K_TEAM));
    if (p === 5) return 'THE ' + pick(r, K_RELIC) + ' OF ' + pick(r, K_PLACE);
    if (p === 6) return pick(r, K_HERO) + ' OF ' + pick(r, K_PLACE);
    return pick(r, K_TEAM) + ' VS. ' + pick(r, K_VILLAIN);
  }
  function comic(h) {
    var r = stream(contentKey(h), 'comic');
    var issue = 1 + r(340);
    var cents = [10, 12, 15, 20, 25, 35, 40, 60, 75, 95][r(10)];
    return {
      cls: 'COMIC', name: comicName(r),
      sub: 'issue #' + issue + ' · ' + pick(r, K_IMPRINT_A) + ' ' + pick(r, K_IMPRINT_B) + ' · ' + cents + ' cents · "' + pick(r, K_BLURB) + '"',
      sticker: r(256) < 0x70 ? pick(r, K_NOTES) : null,
      _flaw: pick(r, K_FLAWS), _mint: ' (BAGGED AND BOARDED)',
      _issue: issue, _cents: cents
    };
  }

  // ── ZINES ────────────────────────────────────────────────────────
  var Z_FLAT = ['SHOUT AT THE LAUNDROMAT', 'BAD MAP OF A GOOD TOWN', 'EVERY BUS I HAVE MISSED', 'SNACKS OF THE NIGHT SHIFT', 'PLEASE DO NOT PHOTOCOPY THIS', 'A LIST OF DOORS', 'THE CASSETTE REVIEW', 'NOTES ON THE CEILING'];
  var Z_ADJ = ['XEROX', 'STAPLED', 'FOLDED', 'BORROWED', 'CHEAP', 'HONEST', 'LOUD', 'DAMP', 'THIRD HAND', 'UNSIGNED', 'MIDNIGHT', 'BASEMENT', 'LAUNDRY', 'GRAVEL', 'SECONDHAND', 'UNPAID', 'PATIENT', 'RELUCTANT', 'HOURLY', 'OVERDUE'];
  var Z_NOUN = ['DISPATCH', 'BULLETIN', 'QUARTERLY', 'REVIEW', 'DIGEST', 'LEDGER', 'GAZETTE', 'PAMPHLET', 'NEWSLETTER', 'ALMANAC', 'CIRCULAR', 'MANIFESTO', 'ANNUAL', 'READER', 'JOURNAL', 'COMPANION', 'ADVISOR', 'CATALOGUE'];
  var Z_SUBJ = ['LAUNDROMAT', 'BUS ROUTE', 'NIGHT SHIFT', 'CUL DE SAC', 'PARKING LOT', 'BOWLING ALLEY', 'CHURCH VAN', 'STORAGE UNIT', 'FOOD COURT', 'PAY PHONE', 'SNOWPLOW', 'FREEZER AISLE', 'CROSSWALK', 'BAIT SHOP', 'FIRE HALL', 'CRAWL SPACE', 'RECYCLING', 'TOWPATH', 'LOADING DOCK', 'BREAK ROOM', 'VENDING MACHINE', 'DRIVE THRU', 'SWAP MEET', 'ICE RINK'];
  var Z_VERBING = ['WAITING', 'WALKING', 'CLOCKING IN', 'COMPLAINING', 'MOVING OUT', 'SITTING STILL', 'GOING BACK', 'STAYING UP', 'LEAVING EARLY', 'ARGUING', 'APOLOGIZING', 'SWEEPING UP'];
  var Z_MAKERS = ['made on a machine at work', 'run off after hours at a copy shop', 'photocopied at the library, forty at a time', 'printed on the back of somebody else’s flyers', 'traded through the mail for stamps', 'left in the free box outside a record store', 'stapled on a kitchen table', 'hand collated, badly'];
  var Z_NOTES = ['a return address in ballpoint on the back', 'somebody wrote ARGUE WITH THIS in the margin', 'page 7 is a photocopy of a photocopy of a hand', 'one page is upside down and always was', 'a stamp still stuck to the back cover', 'the editor signed the inside cover with an initial'];
  var Z_FLAWS = ['coffee ring on the cover, original', 'the staple has rusted through the fold', 'the cut here coupon has been cut here', 'the fold has gone soft and furry', 'toner has lifted off the cover in a thumb shape', 'somebody read it in the bath'];
  var Z_DONE = ['SEEN', 'RUINED', 'LOVED', 'MISSED', 'CLEANED', 'AVOIDED', 'SLEPT IN', 'PAID FOR', 'WALKED PAST', 'BEEN THROWN OUT OF'];
  function zineName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, Z_FLAT);
    var p = r(8);
    if (p === 0) return 'THE ' + pick(r, Z_ADJ) + ' ' + pick(r, Z_SUBJ) + ' ' + pick(r, Z_NOUN);
    if (p === 1) return pick(r, Z_ADJ) + ' ' + pick(r, Z_NOUN) + ', NUMBER ' + (2 + r(28));
    if (p === 2) return 'NOTES FROM THE ' + pick(r, Z_ADJ) + ' ' + pick(r, Z_SUBJ);
    if (p === 3) return pick(r, Z_VERBING) + ' AT THE ' + pick(r, Z_ADJ) + ' ' + pick(r, Z_SUBJ);
    if (p === 4) return pick(r, Z_ADJ) + ' ' + pick(r, Z_SUBJ) + ' ' + pick(r, Z_NOUN);
    if (p === 5) return 'A FIELD GUIDE TO THE ' + pick(r, Z_SUBJ) + ' ' + pick(r, Z_NOUN);
    if (p === 6) return pick(r, Z_SUBJ) + ' ' + pick(r, Z_NOUN) + ', NUMBER ' + (2 + r(28));
    return 'EVERY ' + pick(r, Z_ADJ) + ' ' + pick(r, Z_SUBJ) + ' I HAVE EVER ' + pick(r, Z_DONE);
  }
  function zine(h) {
    var r = stream(contentKey(h), 'zine');
    var run = [25, 40, 50, 60, 75, 100, 120, 200][r(8)];
    var num = 1 + r(run);
    return {
      cls: 'ZINE', name: zineName(r),
      sub: pick(r, Z_MAKERS) + ' · number ' + num + ' of ' + run + ' · half size, folded and stapled',
      sticker: r(256) < 0x90 ? pick(r, Z_NOTES) : null,
      _flaw: pick(r, Z_FLAWS), _mint: ' (STILL IN THE MAILER)',
      _run: run, _num: num
    };
  }

  // ── HANDHELDS ────────────────────────────────────────────────────
  var D_FLAT = ['TURBO FROG', 'SPACE DENTIST', 'PANIC AT THE DEPOT', 'MOLE PATROL', 'CANOE COMMAND', 'GRIDLOCK 2000', 'ELEVATOR REPAIR', 'BASEMENT DEFENDER'];
  var D_ADJ = ['TURBO', 'SUPER', 'DELUXE', 'ELECTRO', 'LASER', 'MEGA', 'POCKET', 'GALACTIC', 'ATOMIC', 'DOUBLE', 'CRAZY', 'NIGHT', 'CHROME', 'HYPER'];
  var D_NOUN = ['FROG', 'DENTIST', 'FORKLIFT', 'CANOE', 'DEPOT', 'MOLE', 'ELEVATOR', 'GRIDLOCK', 'BOWLING', 'SNOWPLOW', 'JANITOR', 'TOLLBOOTH', 'PARACHUTE', 'CARWASH', 'FIREHOUSE', 'SUBMARINE', 'PANCAKE', 'PENGUIN', 'BADGER', 'CRANE', 'DIVER', 'BOULDER'];
  var D_VERB = ['PATROL', 'COMMAND', 'PANIC', 'RESCUE', 'DERBY', 'SCRAMBLE', 'SHUFFLE', 'ALERT', 'DEFENDER', 'RUNNER', 'CATCHER', 'JUMP'];
  var D_BRAND_A = ['Kestrel', 'Ovation', 'Merit', 'Duromatic', 'Bellwether', 'Chancery', 'Pinnacle', 'Colonade', 'Regency', 'Vantage', 'Torrance', 'Halifax'];
  var D_BRAND_B = ['Electronics', 'Industries', 'Playthings', 'Novelty Co.', 'Game Works'];
  var D_FEATURES = ['one screen, two speeds, no mercy', 'GAME A and GAME B, and GAME B is unfair', 'sound switch on the side, stuck on', 'four buttons, one of them optimistic', 'high score is not saved and never was', 'runs on a battery shaped like a coin', 'the demo mode plays better than you do', 'wrist strap included, wrist not'];
  var D_NOTES = ['the instructions are folded into the box in eight', 'somebody wrote a high score on the back in marker', 'belt clip present, belt absent', 'the model number is stamped into the battery door', 'a shop repair sticker from a town that has no shops'];
  var D_FLAWS = ['one segment of the screen never lights', 'battery door taped shut, tape original', 'volume switch snapped off at the nub', 'the button legends have worn away to blanks', 'green crust in the battery bay, carefully scraped', 'the screen is scratched in the shape of a pocket'];
  function handheldName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, D_FLAT);
    var p = r(8);
    if (p === 0) return pick(r, D_ADJ) + ' ' + pick(r, D_NOUN);
    if (p === 1) return pick(r, D_NOUN) + ' ' + pick(r, D_VERB);
    if (p === 2) return pick(r, D_ADJ) + ' ' + pick(r, D_NOUN) + ' ' + pick(r, D_VERB);
    if (p === 3) return pick(r, D_ADJ) + ' ' + pick(r, D_NOUN) + ' ' + (1975 + r(25));
    if (p === 4) return pick(r, D_ADJ) + ' ' + pick(r, D_NOUN) + ' ' + pick(r, D_VERB) + ' ' + (2 + r(8));
    if (p === 5) return pick(r, D_NOUN) + ' VS ' + pick(r, D_NOUN);
    if (p === 6) return 'THE ' + pick(r, D_ADJ) + ' ' + pick(r, D_NOUN) + ' GAME';
    return pick(r, D_ADJ) + ' ' + pick(r, D_NOUN) + ' ' + pick(r, D_VERB);
  }
  function handheld(h) {
    var r = stream(contentKey(h), 'handheld');
    return {
      cls: 'HANDHELD', name: handheldName(r),
      sub: pick(r, D_BRAND_A) + ' ' + pick(r, D_BRAND_B) + ' · model ' + (100 + r(880)) + ' · ' + pick(r, D_FEATURES),
      sticker: r(256) < 0x60 ? pick(r, D_NOTES) : null,
      _flaw: pick(r, D_FLAWS), _mint: ' (SCREEN FILM NEVER PEELED)'
    };
  }

  // ── PAPERBACKS ───────────────────────────────────────────────────
  var B_FLAT = ['THE LONG WEEKEND OF EARL SPANGLER', 'NINE DOORS ON THE TOWPATH', 'A QUIET MAN IN A LOUD CAR', 'THE CASSEROLE MURDERS', 'SOMETHING IN THE CULVERT', 'THE WIDOW TAKES ROUTE 8', 'COLD SNAP AT THE FAIRGROUND'];
  var B_ADJ = ['LONG', 'COLD', 'QUIET', 'CROOKED', 'BORROWED', 'LAST', 'SECOND', 'HOLLOW', 'SALTED', 'UNPAVED', 'DAMP', 'HONEST', 'PATIENT', 'NARROW', 'LATE', 'SUDDEN'];
  var B_NOUN = ['WEEKEND', 'DOOR', 'CULVERT', 'LADDER', 'HARVEST', 'INHERITANCE', 'WITNESS', 'FERRY', 'ORCHARD', 'SNOWFALL', 'PAYPHONE', 'MILLPOND', 'BOILER', 'HANDSAW', 'AWNING', 'DRIVEWAY', 'TOLLBOOTH', 'BREAKWATER', 'HAYLOFT', 'SWITCHYARD', 'ODOMETER', 'THISTLE', 'LANTERN', 'CINDER', 'GRUDGE', 'APPRAISAL', 'VERDICT', 'INVENTORY'];
  var B_PLACE = ['THE TOWPATH', 'LOWER SANDUSKY', 'THE FLATS', 'THE COUNTY LINE', 'ROUTE 8', 'THE SPILLWAY', 'THE BACK ACRE', 'THE OLD PLANT', 'THE FAIRGROUND', 'THE NORTH SIDE', 'THE LAKE', 'THE VALLEY', 'THE WEST ANNEX', 'CAMP KETTLE', 'THE LOADING DOCK', 'THE OTHER OHIO', 'THE LOWER LEVEL', 'THE CRAWL SPACE'];
  var B_NAME = ['EARL SPANGLER', 'RHONDA VOSS', 'DUANE PRETTY', 'MARLENE HOYT', 'VERNON ABLE', 'BERNICE CULP', 'ARDEN MOSS', 'DOTTIE PRINE', 'CLIFF HANNAH', 'LORETTA BRAND', 'ROOSEVELT KEHR', 'GLORIA STAMP', 'MERLE OTTINGER', 'PEARL VANCE'];
  var B_KIND = ['a novel of suspense', 'a western', 'a mystery', 'a romance', 'a thriller', 'science fiction', 'a gothic', 'true crime, mostly', 'a police procedural', 'a sea story'];
  var B_BLURB = ['She knew the county. The county knew her back.', 'Somebody has to close the plant. Somebody has to survive it.', 'He came home for the funeral and stayed for the trouble.', 'Two hundred miles of road and one wrong turn.', 'The paperwork was the alibi.', 'Everyone in town signed it. Nobody read it.', 'A love that would not fit in the truck.', 'The lake gives things back. Eventually.', 'He had one weekend and four bad options.', 'They said the plant was empty. They were nearly right.'];
  var B_IMPRINT = ['Wharfside', 'Meridian', 'Gravel', 'Curb', 'Beige', 'Lodge', 'Foundry', 'Vantage', 'Percolator', 'Tollgate'];
  var B_NOTES = ['price clipped from the corner with scissors', 'a name and a year in the flyleaf, in fountain pen', 'a bus transfer used as a bookmark, still at page 84', 'somebody has underlined every use of the word DUSK', 'stamped WITHDRAWN FROM CIRCULATION on the edge', 'a grocery list on the inside back cover'];
  var B_FLAWS = ['the spine is creased white in three places', 'the page block has gone the colour of weak tea', 'corner dog eared at the chapter somebody stopped on', 'the cover curls back on itself and will not lie flat', 'the first signature is loose and the glue has let go', 'a ring where a mug sat on it for one whole summer'];
  function paperbackName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, B_FLAT);
    var p = r(8);
    if (p === 0) return 'THE ' + pick(r, B_ADJ) + ' ' + pick(r, B_NOUN);
    if (p === 1) return 'THE ' + pick(r, B_NOUN) + ' OF ' + pick(r, B_PLACE);
    if (p === 2) return pick(r, B_NAME) + ' AND THE ' + pick(r, B_ADJ) + ' ' + pick(r, B_NOUN);
    if (p === 3) return pick(r, B_ADJ) + ' ' + pick(r, B_NOUN) + ' AT ' + pick(r, B_PLACE);
    if (p === 4) return 'THE ' + pick(r, B_NOUN) + ' THAT ' + pick(r, ['WAITED', 'ANSWERED', 'CAME BACK', 'WOULD NOT KEEP', 'BURNED', 'FROZE']);
    if (p === 5) return pick(r, B_NAME) + ' TAKES ' + pick(r, B_PLACE);
    if (p === 6) return 'NO ' + pick(r, B_NOUN) + ' FOR ' + pick(r, B_NAME);
    return pick(r, B_ADJ) + ' ' + pick(r, B_NOUN) + ', ' + pick(r, B_ADJ) + ' ' + pick(r, B_NOUN);
  }
  function paperback(h) {
    var r = stream(contentKey(h), 'paper');
    var cents = [25, 35, 50, 60, 75, 95, 125, 150, 195, 250][r(10)];
    return {
      cls: 'PAPERBACK', name: paperbackName(r),
      sub: pick(r, B_KIND) + ' · ' + pick(r, B_IMPRINT) + ' Books · ' + (cents < 100 ? cents + ' cents' : '$' + (cents / 100).toFixed(2)) + ' · "' + pick(r, B_BLURB) + '"',
      sticker: r(256) < 0x80 ? pick(r, B_NOTES) : null,
      _flaw: pick(r, B_FLAWS), _mint: ' (UNREAD, SPINE UNCRACKED)',
      _cents: cents
    };
  }

  // ── LUNCHBOXES ───────────────────────────────────────────────────
  var L_FLAT = ['SHERIFF OWL AND DEPUTY OWL', 'THE BOG SCOUTS', 'CANAL BARONS', 'NIGHT JANITOR ADVENTURE HOUR', 'THE MOON UNION', 'GO KART COUNTY'];
  var L_ADJ = ['MIGHTY', 'SUPER', 'HONORARY', 'GALACTIC', 'DELUXE', 'FEARLESS', 'ELECTRIC', 'CHROME', 'RELUCTANT', 'MIDNIGHT', 'TURBO', 'POLITE'];
  var L_NOUN = ['SHERIFF', 'DEPUTY', 'RANGER', 'PILOT', 'DIVER', 'SCOUT', 'JANITOR', 'MECHANIC', 'CADET', 'MARSHAL', 'CAPTAIN', 'FOREMAN', 'LIFEGUARD', 'ASTRONAUT', 'REFEREE', 'CROSSING GUARD'];
  var L_CRITTER = ['OWL', 'BADGER', 'MOOSE', 'HERON', 'OTTER', 'RACCOON', 'PONY', 'GOOSE', 'NEWT', 'FERRET', 'BISON', 'SKUNK', 'TOAD', 'MAGPIE'];
  var L_WORLD = ['COUNTY', 'PATROL', 'ACADEMY', 'ADVENTURE HOUR', 'BRIGADE', 'SQUADRON', 'CLUBHOUSE', 'FUNTIME', 'ROUNDUP', 'JAMBOREE', 'SHOWDOWN', 'PLAYHOUSE'];
  var L_THERMOS = ['with matching thermos', 'thermos long gone', 'thermos present, cork missing', 'thermos present, cup cracked', 'thermos replaced with the wrong thermos', 'thermos never opened'];
  var L_NOTES = ['a name in nail polish on the lid', 'somebody stuck a band sticker over the sky', 'lunch smell, faint but committed', 'a bus number scratched into the base with a key', 'the maker mark is embossed into the back panel'];
  var L_FLAWS = ['rust freckles inside the lid', 'a dent in the front where a door won', 'the litho has scuffed down to bare steel at the edges', 'the handle was replaced with a shoelace once', 'the latch no longer holds and never will again', 'one hinge has been riveted back on by hand'];
  function lunchboxName(r) {
    if (r(CLASSIC_ODDS) === 0) return pick(r, L_FLAT);
    var p = r(8);
    if (p === 0) return pick(r, L_ADJ) + ' ' + pick(r, L_NOUN) + ' ' + pick(r, L_CRITTER);
    if (p === 1) return pick(r, L_CRITTER) + ' ' + pick(r, L_WORLD);
    if (p === 2) return 'THE ' + pick(r, L_ADJ) + ' ' + pick(r, L_CRITTER) + ' ' + pick(r, L_WORLD);
    if (p === 3) return pick(r, L_NOUN) + ' ' + pick(r, L_CRITTER) + ' AND THE ' + pick(r, L_WORLD);
    if (p === 4) return pick(r, L_ADJ) + ' ' + pick(r, L_CRITTER) + ' ' + pick(r, L_WORLD);
    if (p === 5) return pick(r, L_CRITTER) + ' ' + pick(r, L_NOUN) + ' ' + pick(r, L_WORLD);
    if (p === 6) return 'THE ' + pick(r, L_ADJ) + ' ' + pick(r, L_NOUN) + ' ' + pick(r, L_CRITTER) + 'S';
    return pick(r, L_ADJ) + ' ' + pick(r, L_NOUN) + ' ' + pick(r, L_WORLD);
  }
  function lunchbox(h) {
    var r = stream(contentKey(h), 'lunch');
    var seasons = 1 + r(6);
    return {
      cls: 'LUNCHBOX', name: lunchboxName(r),
      sub: 'embossed steel lunch kit · ' + pick(r, L_THERMOS) + ' · the show ran ' + seasons + ' season' + (seasons === 1 ? '' : 's'),
      sticker: r(256) < 0x70 ? pick(r, L_NOTES) : null,
      _flaw: pick(r, L_FLAWS), _mint: ' (PAPER INSERT STILL INSIDE)'
    };
  }

  // ── THE SECOND TABLE: finds with a shape of their own ────────────
  /* ⛔ A SAVED FIND IS ONLY ITS HASH, and the first byte of an old one says what
     it is by CLASS_SPLIT below. Widening that table would turn every shelf
     already out there into other things. So a new find carries its own mark: its
     first character is a z, which no old hash can have, and its KIND is read off
     the sixth byte by the table here. The other bytes mean what they always
     meant: years, condition, error. Never edit CLASS_SPLIT for a new kind: add it
     here, and once a kind has shipped in this table its band stays too.
     `look` is the shape: every number picks one part of the model in
     attic-kinds.js, and the words are chosen from the same numbers, so a find is
     never described as something it is not. */
  var SOLID_SPLIT = [
    { c: 'KEYCHAIN',  hi: 46 },   // 18.0%
    { c: 'MASK',      hi: 90 },   // 17.2%
    { c: 'WINDUP',    hi: 134 },  // 17.2%
    { c: 'FIGURE',    hi: 180 },  // 18.0%
    { c: 'CARTRIDGE', hi: 216 },  // 14.1%
    { c: 'PROP',      hi: 256 }   // 15.6%
  ];
  /* how many choices each part has. The models read these numbers, so a part
     added to a model is added here too, at the END of its list. */
  var PARTS = {
    KEYCHAIN: { charm: 20, col: 12, col2: 12, ring: 3, chain: 4, extra: 11, face: 5, fin: 4, v: 4 },
    MASK: { skin: 12, base: 5, brow: 4, eye: 5, nose: 7, mouth: 7, ear: 6, top: 9, extra: 7, hair: 6 },
    WINDUP: { body: 5, col: 12, col2: 12, v1: 5, v2: 4, v3: 4, key: 4, art: 6, top: 5 },
    FIGURE: { head: 10, torso: 6, leg: 4, shoulder: 4, acc: 8, cape: 3, gone: 6, c1: 12, c2: 12, c3: 12, belt: 3, face: 4 },
    CARTRIDGE: { body: 5, col: 12, btn: 12, cart: 12, pad: 3, spk: 3, art: 12, extra: 5, add: 5 },
    PROP: { type: 12, mat: 6, col: 12, v1: 5, v2: 5, v3: 4, stand: 4, plinth: 4 }
  };
  function lookOf(h, c) { var r = stream(contentKey(h), 'shape:' + c), o = {}, k; for (k in PARTS[c]) o[k] = r(PARTS[c][k]); return o; }
  var N_COL = ['red', 'mustard', 'teal', 'cream', 'orange', 'navy', 'pink', 'lime', 'plum', 'sky blue', 'black', 'green'];
  function title(s) { return s.toLowerCase().replace(/(^|[\s(])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); }); }

  var KC_WHAT = ['FROG', 'CAT', 'BEAR', 'RABBIT', 'GHOST', 'DOUGHNUT', 'ROOM KEY', 'LUCKY DIE', 'ROCKET', 'TOADSTOOL', 'TELEVISION', 'ICE LOLLY', 'DUCK', 'CACTUS', 'CAMERA', 'ROLLER SKATE', 'SKULL', 'DINOSAUR', 'BALLOON', 'LIGHTHOUSE'];
  var KC_ADJ = ['LUCKY', 'POCKET', 'TINY', 'SLEEPY', 'HONEST', 'MIDNIGHT', 'SUNDAY', 'ROADSIDE', 'GENUINE', 'LONESOME', 'DELUXE', 'SALTED', 'TWENTY CENT', 'BASHFUL', 'OFFICIAL', 'SLIGHTLY SMUG'];
  var KC_FROM = ['ROUTE 8', 'LOWER SANDUSKY', 'THE TOWPATH', 'CAMP KETTLE', 'THE SPILLWAY', 'THE COUNTY FAIR', 'AISLE NINE', 'THE WEST ANNEX', 'EXIT 41', 'THE CAVERN GIFT SHOP', 'THE THIRD BIGGEST SPOON', 'THE FERRY OFFICE', 'THE WAX MUSEUM', 'THE LAKE', 'THE HALF MOON DINER', 'THE LAST GAS STATION'];
  var KC_MOTEL = ['KETTLE', 'TOWPATH', 'HALF MOON', 'GRAVEL', 'PORCHLIGHT', 'HERON', 'SPILLWAY', 'VACANCY', 'THISTLE', 'PONTOON', 'LANTERN', 'CULVERT', 'MARMOT', 'TURNPIKE'];
  var KC_SUB = ['the keys are long gone', 'came free with a full tank', 'won at a counter, not bought at one', 'one key still on it, and nobody knows the door', 'given out at a grand opening', 'from a machine by the exit, twenty five cents a turn', 'hung on a nail by the back door for years', 'sold beside the postcards'];
  var KC_FLAW = ['the split ring has sprung', 'worn smooth where a thumb lived', 'the paint has gone from the high spots', 'one link is a bent paper clip', 'tooth marks, small ones', 'it has been through the wash'];

  var MK_WHO = ['GHOUL', 'GOBLIN', 'SWAMP THING', 'UNCLE', 'MARTIAN', 'WARLOCK', 'LANDLORD', 'TROLL', 'NEIGHBOUR', 'GRANDFATHER', 'DEEP SEA MAN', 'CARETAKER', 'SUBSTITUTE TEACHER', 'BOG BARON', 'MOLE KING', 'TAX COLLECTOR'];
  var MK_ADJ = ['WEEPING', 'POLITE', 'TERRIBLE', 'DISAPPOINTED', 'LAUGHING', 'MIDNIGHT', 'UNINVITED', 'SECOND', 'RADIOACTIVE', 'SLEEPLESS', 'RELUCTANT', 'FAMOUS', 'NINE DOLLAR', 'HOWLING', 'DAMP', 'HONORARY'];
  var MK_TOP = ['with horns', 'with feelers', 'with a full head of curls', 'with a row of spikes', 'with one stubborn tuft', 'going thin on top', 'with the hat it came with', 'with a toadstool on its head', 'bald as an egg'];
  var MK_SUB = ['rubber, over the head', 'latex, one size fits nobody', 'poured rubber, dust on the inside too', 'rubber, breathing holes added later', 'rubber, smells of a cellar', 'latex, still faintly sticky'];
  var MK_USE = ['worn once, to a school dance', 'the prize for best costume, 2nd place', 'sold in a paper sack, no returns', 'from the window of a joke shop', 'kept on a lamp for eleven years', 'used to answer the door exactly twice', 'worn by the whole street, one at a time', 'it scared the dog and nobody else'];
  var MK_FLAW = ['the rubber has cracked at the jaw', 'talcum powder never quite out of the ears', 'a safety pin where the chin strap was', 'the paint has rubbed off the nose', 'somebody cut the eye holes bigger', 'it has slumped to one side'];

  var WU_WHAT = [['ROBOT', 'ROBOT', 'WALKING BOILER', 'MECHANICAL MAN'], ['DUCK', 'PENGUIN', 'BIRD', 'WADDLER'], ['BEETLE', 'LADYBIRD', 'CLICK BUG', 'BEETLE'], ['TEETH', 'CHATTERERS', 'CHOPPERS', 'TEETH'], ['MOTOR CAR', 'RUNABOUT', 'ROADSTER', 'WAGON']];
  var WU_ADJ = ['MARCHING', 'TIN', 'CLOCKWORK', 'TIRELESS', 'NERVOUS', 'MIGHTY', 'SUNDAY', 'TURBO', 'WOBBLING', 'FAITHFUL', 'RATTLING', 'AMAZING', 'CONFIDENT', 'PATENT', 'STUBBORN', 'WHIRRING'];
  var WU_NAME = ['MISTER', 'CAPTAIN', 'LITTLE', 'PROFESSOR', 'OLD', 'PRINCESS', 'COUSIN', 'DEPUTY'], WU_NAME2 = ['CLANK', 'BISCUIT', 'TOCK', 'RIVET', 'PEPPER', 'WHIRR', 'BOLTS', 'NIBBS', 'GASKET', 'TICKET', 'MARBLES', 'SPROCKET', 'BUTTONS', 'HICCUP', 'RATCHET', 'WALNUT'];
  var WU_SUB = ['tin, clockwork, still runs', 'tin litho, wind it three turns and stand back', 'clockwork, walks in a circle and always has', 'tin, the key turns the wrong way', 'clockwork, it stops when you look away', 'tin litho, runs best downhill'];
  var WU_FLAW = ['the spring slips on the fourth turn', 'the tin has rusted along the seam', 'wound too far by somebody in a hurry', 'the litho has worn to bare tin at the edges', 'a new screw where an old one was', 'it only turns left'];

  var FG_WHAT = ['SPACEMAN', 'ROBOT', 'LIZARD MAN', 'WRESTLER', 'FROG', 'CAT', 'SKELETON', 'ONE EYED MONSTER', 'KNIGHT', 'HERO'];
  var FG_ACC = ['with its sword', 'with its ray gun', 'with its shield', 'with its staff', 'with a briefcase', 'with its hammer', 'with a jet pack', 'the thing it held is long lost'];
  var FG_SUB = ['from the line', 'series two of', 'mail away only, from', 'the slow seller from', 'the villain from', 'the best friend from', 'the one everybody had from', 'the one nobody asked for from'];
  var FG_FLAW = ['loose at the hips', 'the paint has gone from the nose', 'chewed at one boot', 'buried once and dug up again', 'marker on the back, a phone number', 'the elbow squeaks'];

  var CT_BODY = ['a grey slab with a slot in the top', 'the wide one', 'a round one, for round pockets', 'the brick', 'the one with horns'];
  var CT_SUB = ['the cartridge is stuck in it, and it still works', 'cartridge in the slot, blown into twice', 'it lights up if you lean on the lid', 'four batteries, two of them original', 'high scores still in it', 'one game for it, and this is the one'];
  var CT_FLAW = ['the battery door is tape', 'A wears down first, and A has worn down', 'a line of the screen never lights', 'the label is peeling at one corner', 'a name scratched on the back with a compass', 'sand in it, from one good summer'];

  var PR_WHAT = ['RAY GUN', 'IDOL', 'GOBLET', 'ORB', 'SPACE HELMET', 'MACHINE WITH THE DIALS', 'KEY', 'COMPASS', 'HOURGLASS', 'CROWN', 'LANTERN', 'ROBOT HEAD'];
  var PR_ADJ = ['THE NEXT TO LAST', 'THE CURSED', 'THE STUNT', 'THE HERO', 'THE SECOND BEST', 'THE FORBIDDEN', 'THE DOUBLE CROSSER’S', 'THE CAPTAIN’S', 'THE WRONG', 'THE MIDNIGHT', 'THE WIDOW’S', 'THE PROFESSOR’S', 'THE STOLEN', 'THE UNDERSTUDY’S', 'THE GILDED', 'THE BORROWED'];
  var PR_OF = ['ZARNOK', 'THE MOON UNION', 'THE LOW COUNCIL', 'QUEEN KEENA', 'THE SUNKEN MALL', 'MORDANT', 'THE NINTH ROW', 'THE FROG EMPEROR', 'THE GLASS COUNTY', 'DOCTOR VACANCY', 'THE LONG STAIRS', 'QUORB', 'THE TWO DOLLAR KING', 'THE DEEP SHELF', 'BRAAL', 'THE CAVERN'];
  var PR_OLD = ['FIRST', 'SPARE', 'SACRED', 'BROKEN', 'SECRET', 'SINGING', 'EMERGENCY', 'FAVOURITE'];
  var PR_SUB = ['on screen for four seconds', 'cut from the picture, kept by the carpenter', 'one of three made, the other two exploded', 'dropped in take nine', 'made of a soap dish and good intentions', 'sold off when the studio became a car wash', 'the star kept the real one', 'you can see it behind the door in reel two'];
  var PR_FLAW = ['the gold is paint and the paint is going', 'plaster showing at one edge', 'hot glue, plenty of it', 'a prop room number inked underneath', 'dented in the fight scene', 'the back was never finished'];

  function solidFind(h, c) {
    var k = lookOf(h, c), r = stream(contentKey(h), 'words:' + c), o = { cls: c, look: k, sticker: null, solid: 1 }, n;
    if (c === 'KEYCHAIN') {
      if (k.charm === 6) { n = String(1 + r(48)); o.tag = [pick(r, KC_MOTEL) + ' MOTEL', n]; o.name = 'THE ' + o.tag[0] + ', ROOM ' + n; o.sub = 'keychain · drop it in any mailbox, postage guaranteed'; }
      else { o.tag = ['', '']; o.name = r(3) ? 'THE ' + pick(r, KC_ADJ) + ' ' + KC_WHAT[k.charm] + ' OF ' + pick(r, KC_FROM) : pick(r, KC_ADJ) + ' ' + pick(r, T_NAME) + ' THE ' + KC_WHAT[k.charm]; o.sub = 'keychain, ' + N_COL[k.col] + ' · ' + pick(r, KC_SUB); }
      o._flaw = pick(r, KC_FLAW); o._mint = ' (NEVER HELD A KEY)';
    } else if (c === 'MASK') {
      n = r(4); o.name = n < 2 ? 'THE ' + pick(r, MK_ADJ) + ' ' + pick(r, MK_WHO) : n === 2 ? 'THE ' + pick(r, MK_WHO) + ' FROM ' + pick(r, V_PLACE) : pick(r, T_ALIEN) + ' THE ' + pick(r, MK_ADJ) + ' ' + pick(r, MK_WHO);
      o.sub = pick(r, MK_SUB) + ', ' + MK_TOP[k.top] + ' · ' + pick(r, MK_USE); o._flaw = pick(r, MK_FLAW); o._mint = ' (TAG STILL IN THE EAR)';
    } else if (c === 'WINDUP') {
      n = WU_WHAT[k.body][r(4)]; o.name = r(5) < 3 ? 'THE ' + pick(r, WU_ADJ) + ' ' + n : pick(r, WU_NAME) + ' ' + pick(r, WU_NAME2) + (r(2) ? ', THE ' : ' THE ' + pick(r, WU_ADJ) + ' ') + n;
      o.sub = pick(r, WU_SUB); o._flaw = pick(r, WU_FLAW); o._mint = ' (KEY STILL TIED ON)';
    } else if (c === 'FIGURE') {
      o.name = toyName(r); n = pick(r, T_FACTION);
      o.sub = FG_WHAT[k.head].toLowerCase() + (k.gone === 0 ? ', one arm missing' : ', ' + FG_ACC[k.acc]) + (k.gone === 1 ? ', one leg short' : '') + ' · ' + pick(r, FG_SUB) + ' ' + title(n);
      o._flaw = pick(r, FG_FLAW); o._mint = ' (JOINTS STILL STIFF)';
    } else if (c === 'CARTRIDGE') {
      o.name = handheldName(r); o.sub = 'the ' + pick(r, D_BRAND_A) + ' ' + pick(r, ['Pocket', 'Major', 'Junior', 'Super', 'Traveller', 'Duo', 'Comet', 'Sprite']) + ' in ' + N_COL[k.col] + ' · ' + pick(r, CT_SUB);
      o._flaw = pick(r, CT_FLAW); o._mint = ' (FILM STILL ON THE SCREEN)';
    } else {
      o.film = vhsName(r); if (o.film.length > 30) o.film = o.film.slice(0, 30).replace(/\s+\S*$/, ''); o.scene = 'SCENE ' + (2 + r(88)) + ', TAKE ' + (1 + r(24));
      n = PR_WHAT[k.type]; o.name = [pick(r, PR_ADJ) + ' ' + n, 'THE ' + n + ' OF ' + pick(r, PR_OF), 'THE ' + n + ' FROM ' + pick(r, V_PLACE), pick(r, T_ALIEN) + '’S ' + pick(r, PR_OLD) + ' ' + n][r(4)]; o.sub = 'film prop from "' + title(o.film) + '" · ' + pick(r, PR_SUB);
      o._flaw = pick(r, PR_FLAW); o._mint = ' (STUDIO TAG ATTACHED)';
    }
    return o;
  }

  // ── the two stage split ──────────────────────────────────────────
  /* ⛔ thresholds are on the RAW byte, not on byte % 100. The old code did
     hb(0) % 100 against 35/60/80/92, which folds 0..255 unevenly and shipped
     RECORD at 43.2% and TOY at 16.0% against a documented 35/20. */
  /* ⛔ TEN FAMILIES, 2026-08-24. The five original classes were the whole
     premise's visual vocabulary and a player exhausted the SHAPES long before
     the NAMES (the 2026-08-16 audit said exactly that under STILL WORRIES ME).
     Comics, zines, handhelds, paperbacks and lunchboxes doubled it. The shares
     below are the DECLARED odds and test/attic-check.js measures them against
     the real byte, so if you retune one you retune the table and the check
     together.
     ⛔ THIS IS A ONE TIME VISIBLE CHANGE FOR RETURNING PLAYERS. The shelf
     stores hashes and re-derives everything, so a saved find whose byte 0 now
     falls in a different band comes back as a different KIND of object. Grades,
     eras and years are untouched. Beta card, accepted, documented here. */
  var CLASS_SPLIT = [
    { c: 'RECORD',    hi: 51 },   // 51/256 = 19.9%
    { c: 'VHS',       hi: 89 },   // 38/256 = 14.8%
    { c: 'TOY',       hi: 120 },  // 31/256 = 12.1%
    { c: 'GAME',      hi: 143 },  // 23/256 =  9.0%
    { c: 'CEREAL',    hi: 161 },  // 18/256 =  7.0%
    { c: 'COMIC',     hi: 192 },  // 31/256 = 12.1%
    { c: 'PAPERBACK', hi: 215 },  // 23/256 =  9.0%
    { c: 'ZINE',      hi: 230 },  // 15/256 =  5.9%
    { c: 'HANDHELD',  hi: 245 },  // 15/256 =  5.9%
    { c: 'LUNCHBOX',  hi: 256 }   // 11/256 =  4.3%
  ];
  /* what one of each is called in a sentence. The page used to keep its own
     copy of this and the two drifted the moment a class was added. */
  var CLASS_WORD = {
    RECORD: ['record', 'records'], VHS: ['tape', 'tapes'], TOY: ['toy', 'toys'],
    GAME: ['board game', 'board games'], CEREAL: ['cereal box', 'cereal boxes'],
    COMIC: ['comic', 'comics'], PAPERBACK: ['paperback', 'paperbacks'],
    ZINE: ['zine', 'zines'], HANDHELD: ['handheld', 'handhelds'],
    LUNCHBOX: ['lunchbox', 'lunchboxes']
  };
  var BUILD = { RECORD: record, VHS: vhs, TOY: toy, GAME: game, CEREAL: cereal,
    COMIC: comic, PAPERBACK: paperback, ZINE: zine, HANDHELD: handheld, LUNCHBOX: lunchbox };
  CLASS_WORD.KEYCHAIN = ['keychain', 'keychains']; CLASS_WORD.MASK = ['rubber mask', 'rubber masks']; CLASS_WORD.WINDUP = ['wind up toy', 'wind up toys'];
  CLASS_WORD.FIGURE = ['action figure', 'action figures']; CLASS_WORD.CARTRIDGE = ['game cartridge', 'game cartridges']; CLASS_WORD.PROP = ['film prop', 'film props'];
  function isSolid(h) { return h.charAt(0) === 'z'; }
  function classOf(h) {
    var b, i;
    if (isSolid(h)) { b = hb(h, 5); for (i = 0; i < SOLID_SPLIT.length; i++) if (b < SOLID_SPLIT[i].hi) return SOLID_SPLIT[i].c; }
    b = hb(h, 0);
    for (i = 0; i < CLASS_SPLIT.length; i++) if (b < CLASS_SPLIT[i].hi) return CLASS_SPLIT[i].c;
    return 'CEREAL';
  }

  function hashToItem(h) {
    h = normHash(h);
    var item = isSolid(h) ? solidFind(h, classOf(h)) : BUILD[classOf(h)](h);
    item.hash = h;
    item.year = year(h);
    item.era = ERAS[era(h) - 5];
    item.grade = grade(h);
    item.error = factoryError(h);
    item.provenance = provenance(h);

    /* ── the two grade derived flourishes, held back until the wipe ──────
       ⛔ ONE PATH FOR EVERY CLASS. This used to be a hand written `if` for the
       toy class alone, so a new family with a flaw bank would have leaked it
       into the sticker line by default rather than by mistake. A class opts in
       by returning `_flaw` (printed only on TRASHED / PLAYED / GOOD) and
       `_mint` (a name suffix printed only on MINT / FACTORY SEALED). Both are
       deleted off the item afterwards so nothing downstream can read them. */
    item.revealSuffix = null;
    item.revealNote = null;
    item.revealStory = wearStory(h);
    var g = item.grade;
    if (g === 'MINT' || g === 'FACTORY SEALED') { if (item._mint) item.revealSuffix = item._mint; }
    else if (g === 'TRASHED' || g === 'PLAYED' || g === 'GOOD') { if (item._flaw) item.revealNote = item._flaw; }
    delete item._flaw; delete item._mint;
    return item;
  }

  /* ── THE DAILY FIND ───────────────────────────────────────────────────
     One object a day, free, and the SAME object for every player. Derived
     from the day index and a fixed salt and nothing else: no device id, no
     time of day, no crypto random. Two people comparing notes have to be
     looking at the same object or a daily is just a free dig.
     ⛔ CHANGING DAILY_SALT CHANGES EVERY PAST DAILY. It is part of the save
     format, not a tuning knob.
     ⛔ It is still UNDER DUST when it arrives. The daily gives everybody the
     same object, not the same answer. */
  var DAILY_SALT = 'the-attic-daily-v1';
  function dailyHash(day) {
    day = Math.floor(Number(day));
    if (!isFinite(day)) day = 0;
    var r = stream(DAILY_SALT + ':' + day, 'daily'), out = '', i;
    for (i = 0; i < 8; i++) out += ('0000000' + (r(0) >>> 0).toString(16)).slice(-8);
    return out;
  }

  /* day 0 of the day index is 1 Jan 1970, a Thursday, so +4 lands the week
     boundary on a Sunday. The week is what the WANTED object runs on. */
  function weekIndex(day) {
    day = Math.floor(Number(day));
    if (!isFinite(day)) day = 0;
    return Math.floor((day + 4) / 7);
  }
  /* which entry of a pool of n the attic is paying double for this week.
     Same salt discipline as the daily: everybody hunts the same thing. */
  function weeklyPick(week, n) {
    n = Math.floor(Number(n));
    if (!isFinite(n) || n <= 0) return 0;
    week = Math.floor(Number(week));
    if (!isFinite(week)) week = 0;
    return stream(DAILY_SALT + ':wk:' + week, 'wanted')(n);
  }

  var API = {
    hashToItem: hashToItem, _grade: grade, _class: classOf, _norm: normHash, _wear: wearStory, WEAR: WEAR,
    CLASS_SPLIT: CLASS_SPLIT, CLASS_WORD: CLASS_WORD, gradeAtLeast: gradeAtLeast,
    ERROR_RATE: 16 / 256,
    CLASSES: (function () { var a = [], i; for (i = 0; i < CLASS_SPLIT.length; i++) a.push(CLASS_SPLIT[i].c); return a; })(),
    classShare: function (c) {
      var i, lo = 0;
      for (i = 0; i < CLASS_SPLIT.length; i++) { if (CLASS_SPLIT[i].c === c) return (CLASS_SPLIT[i].hi - lo) / 256; lo = CLASS_SPLIT[i].hi; }
      return 0;
    },
    SOLID_SPLIT: SOLID_SPLIT, PARTS: PARTS, isSolid: isSolid,
    SOLIDS: (function () { var a = [], i; for (i = 0; i < SOLID_SPLIT.length; i++) a.push(SOLID_SPLIT[i].c); return a; })(),
    /* turns a plain random hash into a find of the second table */
    solid: function (h) { return 'z' + h.slice(1); },
    dailyHash: dailyHash, weekIndex: weekIndex, weeklyPick: weeklyPick,
    ERAS: ERAS, GRADE_ORDER: ['TRASHED', 'PLAYED', 'GOOD', 'FINE', 'NEAR MINT', 'MINT', 'FACTORY SEALED']
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.ATTIC = API;
})(this);
