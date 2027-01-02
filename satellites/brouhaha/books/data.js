/* Everything about the books that is words or numbers. Nothing here runs: rules.js reads the numbers, screens.js reads the words.
   A new fighter needs one line in WHO and a body in the game. A new book needs one line in BOOKS and a cover in shelf.js. */
export const RULES = {
  pages: 15, first: 14,              // pages in a book, and how many the very first one starts with
  whole: 10, save: 30,               // wins a day that pay a whole page, and how many of them save up while you are away
  scraps: 5,                         // scraps that tape into a page
  mark: .45, markOfTwo: .65, every: 4,   // the bookmarked fighter in an ordinary copy (and when only two are left in the book), and which copy lets you choose from three
  bookClay: 30,
  stars: [1, 2, 4, 7, 11],           // copies for each star
  clayWin: l => 10 + .3 * l, clayAfter: .25, clayLoss: .3, clayLossAfter: .1,
  cost: l => l < 50 ? 10 + 4 * l : 210 + 8 * (l - 50),        // clay from level l to l + 1
  ink: { win: 2, after: .5, story: 10 },
  title: { 10: 20, 20: 40, 30: 80, 40: 120, 50: 200, 60: 250, 70: 300, 80: 350, 90: 400 },   // ink for the title fight at this level
  trade: 3,                          // spare ink of one color for one of another
  chapter: 20,                       // extra pages the first time a chapter ends
  cal: { squares: 25, clay: 25, loose: 5, ink: 20 },
  power: l => 1 + 3 * (l - 1) / 49   // how strong a level is, beside level 1
};

/* home: which book a fighter lives in. body: false means nobody has sculpted them yet, so they are shown as a paper shape and never come out of a book */
export const BOOKS = {
  dark: { name: 'Do Not Open After Dark', short: 'After Dark', ink: 'Night ink', color: '#5a5fae', deep: '#1d1a33', from: 'It rattles when nobody is holding it.' },
  grudge: { name: 'Once Upon A Grudge', short: 'Grudge', ink: 'Berry ink', color: '#c8405f', deep: '#5b1f38', from: 'Somebody has been chewing the corner.' },
  true: { name: 'Probably True', short: 'Probably True', ink: 'Sea ink', color: '#2f8f83', deep: '#173f45', from: 'Every photo in it is blurry.' }
};
export const SHELF = ['dark', 'grudge', 'true'];
/* the first test can keep today's six in one book: set this to 'true' and every fighter with a body moves into Probably True */
export const ONE_BOOK = '';

export const WHO = {
  goose: { home: 'grudge', name: 'Goose', glow: '#ffd9a0', out: 'Bites her way out',
    wish: 'Wants no ending at all. Would like everybody to stop asking.',
    down: ['Nest Egg', 'Sits on them, and gets up with something of theirs.'], fwd: ['Mind Your Ankles', 'Runs them to the boards by the ankles.'], back: ['Hit And Honk', 'One slap, and she is already over there.'], more: 'She leaves an egg behind. It goes off.',
    dares: ['Steal three things in one fight', 'Win with Neck Bite', 'Slip past three hits in one fight'] },
  dracula: { home: 'dark', name: 'Dracula', glow: '#a9b4ff', out: 'Sits up out of bed',
    wish: 'Wants an ending where nobody brings a stake.',
    down: ['Under The Cloak', 'Pulls them under, and heals if they are bleeding.'], fwd: ['Show Them Out', 'Walks them to the boards by the collar.'], back: ['Early To Bed', 'One cuff, then mist, and he is out of reach.'], more: 'He helps himself to a second glass.',
    dares: ['Win while he is fully young', 'Drink until he is full', 'Win with Only A Sip'] },
  medusa: { home: 'true', name: 'Medusa', glow: '#b8f2c0', out: 'The hair comes first',
    wish: 'Wants an ending where she keeps her head.',
    down: ['Eye To Eye', 'Puts them on their knees, eye to eye. One Stone.'], fwd: ['Garden Trolley', 'Wheels them to the boards like a statue.'], back: ['Cold Goodbye', 'A flick of the tail, and she is gone.'], more: 'Two Stone, and she blows them a kiss.',
    dares: ['Turn somebody to stone twice in one fight', 'Win without blocking once', 'Win with Garden Statue'] },
  horseman: { home: 'dark', name: 'Headless Horseman', short: 'Horseman', glow: '#ffb070', out: 'His head is late',
    wish: 'Just wants his own head back in the picture.',
    down: ['Good Horse', 'The horse finishes it, and they are slow getting up.'], fwd: ['Full Gallop', 'Rides them all the way to the boards.'], back: ['Hold This', 'Hands them his head, leaves, and whistles for it.'], more: 'The horse comes back for another go.',
    dares: ['Win with his head off', 'Win with Lantern Swing', 'Burn somebody four times in one fight'] },
  bigfoot: { home: 'true', name: 'Bigfoot', glow: '#ffe2b0', out: 'Will not stand still for the photo',
    wish: 'Wants one clear photo. On his good side.',
    down: ['Footprint', 'Leaves a footprint on them. Breaks their armor.'], fwd: ['Timber', 'Shoulders them to the boards like a log.'], back: ['Blurry', 'One shove, and he steps out of focus.'], more: 'The other foot.',
    dares: ['Hop back from five hits in one fight', 'Break their armor four times in one fight', 'Win with Log Drop'] },
  rasputin: { home: 'true', name: 'Rasputin', glow: '#d8b0ff', out: 'Knocked down twice on the way out',
    wish: 'Wants to read how he dies, so he can skip it.',
    down: ['The Kicking Dance', 'Drops into the dance and sweeps their legs. Weakens them.'], fwd: ['Off You Go', 'Dances them to the boards.'], back: ['Not Today, Thank You', 'A pat on the cheek and a bow, from far away.'], more: 'He does the second verse.',
    dares: ['Win without getting back up', 'Win after getting back up twice', 'Win with Bad Toast'] },
  tooth: { home: 'dark', name: 'Tooth Fairy', body: false }, death: { home: 'dark', name: 'Death', body: false },
  queen: { home: 'grudge', name: 'Queen of Hearts', short: 'The Queen', body: false }, holmes: { home: 'grudge', name: 'Sherlock Holmes', short: 'Sherlock', body: false }, wolf: { home: 'grudge', name: 'Big Bad Wolf', short: 'The Wolf', glow: '#ffe08a', out: 'Comes out backwards, saying it was like that when he got here',
    wish: 'Wants one story where the door was open.',
    down: ['It Was Like This', 'Crouches beside them and explains. By the end he has his breath back.'], fwd: ['Mind The Door', 'Gets his shoulder down and takes them through a door that was not there.'], back: ['Grandmother Mode', 'Tucks them in up to the chin, tiptoes off, and the bed folds up.'], more: 'He has remembered another bit. He tells it with both paws.',
    dares: ['Blow them to the boards twice in one fight', 'Win without coughing once', 'Win with Three Houses'] }, monkey: { home: 'grudge', name: 'The Monkey King', short: 'Monkey King', glow: '#ffd25a', out: 'Comes out signing, and dedicates it to you',
    wish: 'Wants a second book. He has notes on the first one.',
    down: ['Autograph', 'Signs them, with flourishes. A hair comes loose while he does it.'], fwd: ['Out Of My Orchard', 'Walks them to the boards on the end of his staff.'], back: ['Peach Break', 'Both feet, a flip, and lunch on a cloud far away.'], more: 'He forgot a dot. He adds it with the staff.',
    dares: ['Send out four copies in one fight', 'Win without the band tightening once', 'Win with The End Of The World'] },
  monster: { home: 'dark', name: 'Frankenstein\'s Monster', glow: '#a9dcff', out: 'Opens it politely, from the inside',
    wish: 'Wants an ending with somebody else in it.',
    down: ['Story Time', 'Sits down at their feet and reads to them. One more spark for him.'], fwd: ['To The Rescue', 'Carries them to safety in both arms. The boards are in the way.'], back: ['Further North', 'One push, and he walks off in his own snow. Then he looks back.'], more: 'He gets to the sad part. The book shuts very loudly.',
    dares: ['Fill all three sparks in one fight', 'Win with The Ice', 'Shake hands three times in one fight'] },
  mummy: { home: 'dark', name: 'The Mummy', glow: '#9fe8dc', out: 'Apologises for being three thousand years late',
    wish: 'Wants an ending that adds up.',
    down: ['Itemised', 'Sits down on them and writes it all up. He winds one layer back on.'], fwd: ['Return To Sender', 'Rolls them up as a parcel and sends them to the boards.'], back: ['Out Of Office', 'One flick of the linen, and he has gone to lunch.'], more: 'He finds a mistake on the first page, and stamps it.',
    dares: ['Win with all three layers on', 'Win with no linen left', 'Win with Sign Here'] },
  cleo: { home: 'true', name: 'Cleopatra', body: false }
};
export const STARTER = 'goose';

/* what the ranks teach, in the order they come. key: the thumb. The box builds the moves; this is what the player is shown */
export const FINISH = [
  { at: 10, key: 'D', what: 'down', name: 'Down finish', how: 'Flick down on the last hit' },
  { at: 20, key: 'M', what: 'fwd', name: 'Forward finish', how: 'Swipe at them on the last hit' },
  { at: 30, key: 'B', what: 'back', name: 'Back finish', how: 'Swipe away on the last hit' },
  { at: 40, key: 'D', what: 'more', name: 'Second half', how: 'The down finish keeps going' },
  { at: 50, key: '', what: 'gold', name: 'Gold rank', how: 'Sharpens a finish you choose' }, { at: 60, key: '', what: 'gold', name: 'Gold rank', how: 'Sharpens a finish you choose' }, { at: 70, key: '', what: 'gold', name: 'Gold rank', how: 'Sharpens a finish you choose' }, { at: 80, key: '', what: 'gold', name: 'Gold rank', how: 'Sharpens a finish you choose' }, { at: 90, key: '', what: 'gold', name: 'Gold rank', how: 'Sharpens a finish you choose' }
];
/* what each copy gives. The stars are the big ones */
export const COPY = { 1: 'The whole fighter', 2: 'Their signature wakes up', 3: 'A new walk on', 4: 'Their counter gets an ending of its own', 5: 'A taunt', 6: 'A win pose', 7: 'The signature gets its second half', 8: 'A paint job', 9: 'A second taunt', 10: 'A second paint job', 11: 'A new look and a rewritten third special' };

/* the costume of the month. draw: which hat the module puts on them in its own pictures */
export const COSTUMES = ['Paper Crown', 'Paper Heart', 'Paper Clover', 'Paper Rabbit Ears', 'Paper Daisies', 'Paper Sun', 'Paper Sailor Hat', 'Paper Pineapple', 'Paper Acorn', 'Paper Pumpkin', 'Paper Leaves', 'Paper Star'];

/* The story. Every chapter is seven fights: five stops, the headliner, and the back of the page. Six are written, for the six who have bodies; the rest wait for theirs. */
export const PROLOGUE = ['Somebody tore the last page out of every book.', 'With no ending to go to, everybody fell out into the same circus tent.', 'They all blame each other. So they fight, and whoever wins gets a page.'];
export const CHAPTERS = [
  { who: 'bigfoot', book: 'true', name: 'One Good Photo', open: 'Bigfoot has waited sixty years for a photo that is not blurry. The last page of his book was going to be it.', stop: ['rasputin', 'medusa', 'rasputin', 'medusa', 'goose', 'bigfoot', 'bigfoot'], end: 'He did not take the page. He was too busy posing.' },
  { who: 'dracula', book: 'dark', name: 'No Stakes', open: 'Dracula knows how his book ends. He has read it four hundred times. This time he was going to change it.', stop: ['horseman', 'medusa', 'horseman', 'bigfoot', 'horseman', 'dracula', 'dracula'], end: 'He did not take the page. He cannot find his glasses.' },
  { who: 'medusa', book: 'true', name: 'Keep Your Head', open: 'Medusa would like one version where the hero looks at her, says good evening, and leaves.', stop: ['bigfoot', 'rasputin', 'dracula', 'horseman', 'rasputin', 'medusa', 'medusa'], end: 'She did not take the page. She asked everyone, but nobody would look at her.' },
  { who: 'horseman', book: 'dark', name: 'Lost Property', open: 'The Horseman is sure he left his head on the last page. Now there is no last page.', stop: ['dracula', 'bigfoot', 'dracula', 'rasputin', 'dracula', 'horseman', 'horseman'], end: 'He did not take the page. He is starting to think it was a bird.' },
  { who: 'rasputin', book: 'true', name: 'Spoilers', open: 'Rasputin does not want his ending back. He wants to read it first, and then be somewhere else.', stop: ['medusa', 'bigfoot', 'horseman', 'medusa', 'dracula', 'rasputin', 'rasputin'], end: 'He did not take the page. He says the feathers in his beard are his own.' },
  { who: 'goose', book: 'grudge', name: 'The Nest', open: 'Only one of them has never asked where the pages went. She is sitting on something, and she is not getting up.', stop: ['dracula', 'horseman', 'medusa', 'bigfoot', 'rasputin', 'goose', 'goose'], end: 'It was the Goose. She used every last page to line her nest. There is an egg in it.' },
  { who: 'tooth', book: 'dark', name: 'Night Shift' }, { who: 'queen', book: 'grudge', name: 'Order In Court' }, { who: 'cleo', book: 'true', name: 'Special Delivery' }, { who: 'death', book: 'dark', name: 'Overdue' }, { who: 'holmes', book: 'grudge', name: 'As I Expected' }, { who: 'wolf', book: 'grudge', name: 'Knock Knock' }
];
export const CHAPTER_LEVEL = [2, 5, 9, 13, 17, 22, 27, 32, 37, 42, 47, 52];
export const STOPS = ['First stop', 'Second stop', 'Third stop', 'Fourth stop', 'Fifth stop', 'The headliner', 'The back of the page'];
/* found where the last page should be, one for each book you open. They point at her long before chapter six does */
export const CLUES = ['The last page is gone. There is a white feather where it was.', 'The last page is gone. This feather smells of pond.', 'The tear has two round corners, as if something bit it.', 'No last page. Orange footprints lead out of the back cover.', 'Somebody has written HONK in the margin, very neatly.', 'No last page. The Goose says she has no idea. She is sitting on something.'];
export const CLUES_AFTER = ['The last page is back, a little bent, with a nest shaped crease in it.'];
