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
};
export const LAMP_NIGHT = 2; // the night the Lamp is given

const stub = (name, ms) => ({ op: 'stub', name, ms });
export const BECOME = {
  Tuber: {
    Soil: { op: 'fixture', name: 'Potato Vine', fix: { layer: 'occ', blocks: false, dur: 600, span: 1, effect: 'slow' } },
    Time: { op: 'fixture', name: "Yesterday's Doormat", fix: { layer: 'ter', blocks: false, dur: 720, span: 3, effect: 'age2' } },
    Water: stub("Potato's Breath", 'M3'), Light: { op: 'morph', to: 'Tuber', variant: 'Watcher' }, // shows the stack inside every visitor in its row (v.seen)
    Wind: stub('Rolling Spud', 'M5'), Press: stub('The Apology', 'M3'),
  },
  Fish: {
    Soil: { op: 'morph', to: 'Plant', variant: 'Fishplant' },
    Time: { op: 'morph', to: 'Bone', variant: 'Bones' },
    Water: stub('Fish in a Coat', 'M3'), Light: { op: 'fixture', name: 'Lantern Fish', fix: { layer: 'occ', blocks: false, dur: 600, span: 1, effect: 'light' } }, // floats; lights its cell and the four beside it
    Wind: stub('Flying Fish', 'M5'), Press: stub('Three Little Excuses', 'M3'),
  },
  Plant: {
    Time: { op: 'morph', to: 'Walker', variant: '' },
    Soil: { op: 'fixture', name: 'Tree', fix: { layer: 'occ', blocks: true, dur: 0, span: 1, produce: { fam: 'Egg', every: 600, max: 3 } } },
    Water: stub('Bloom', 'M3'), Light: stub('The Long Wrist', 'M4'), Wind: stub('Forwarding Addresses', 'M5'), Press: stub('Welcome Tongue', 'M3'),
  },
  Walker: {
    Time: { op: 'morph', to: 'Walker', variant: 'The Spare Room' }, // a container: one passenger (containers.js)
    Soil: { op: 'sitter', to: 'Plant', variant: 'Sitter' }, // only when parked (a guest that walked back) or pinned (M6)
    Water: stub('Trouser Fish', 'M3'), Light: { op: 'shadow', name: 'Shadow Twin', dur: 240, look: 90 }, // a decoy: its shadow walks the mirrored column (movers.js)
    Wind: stub('Tumbler', 'M5'), Press: stub('Egg (folded)', 'M3'),
  },
  Egg: {
    Soil: { op: 'fixture', name: 'Nest', fix: { layer: 'occ', blocks: false, dur: 0, span: 1, produce: { fam: 'Walker', every: 360, max: 3, then: 'Bone' } } },
    Time: { op: 'hatch' },
    Water: stub('Lifeboat Egg', 'M3'), Light: { op: 'morph', to: 'Walker', variant: '' }, // hatches on purpose, with all its traits
    Wind: stub('Runaway Button', 'M5'), Press: stub('Yolk Sun', 'M3'),
  },
  Bone: {
    Soil: { op: 'fixture', name: 'Rib Fence', fix: { layer: 'occ', blocks: true, dur: -1, span: 3 } },
    Time: { op: 'fixture', name: 'The Previous Version', fix: { layer: 'ter', blocks: false, dur: 0, span: 1, effect: 'copy' } },
    Water: stub('Coral', 'M3'), Light: { op: 'fixture', name: 'Chalk Line', fix: { layer: 'ter', blocks: false, dur: 600, span: 3, effect: 'chalk' } }, // a walker that touches it follows it to the end (movers.js)
    Wind: stub('The Whistling Finger', 'M5'), Press: stub('Salt', 'M3'),
  },
};
// Everything the handoff names that M1 records but does not do.
export const STUBS = [];
for (const f of FAMS) for (const c of Object.keys(BECOME[f])) if (BECOME[f][c].op === 'stub') STUBS.push(f + '/' + c + ': ' + BECOME[f][c].name + ' (' + BECOME[f][c].ms + ')');
STUBS.push('Walker/Soil: Sitter when pinned by the finger (M6); built for a parked Walker (a guest that walked back)');
STUBS.push('Traits Slick, Shadowed, Many, Loud, Glass: recorded and shown, no effect (M6); Hollow is built (M3)');
STUBS.push('Light rows not built in M4 (time ran out, in the brief\'s order): Plant The Long Wrist. Yolk Sun (Egg Press) is not a light source yet');
STUBS.push('Nights 3 to 7 have no cast of their own (the Twins and the Finger, the Tide and the Glass, the Weather, the Creditor and the Appetite, the Landlord): they play night two\'s schedule again (nights/index.js). Tools past the Lamp are not given');
STUBS.push('Dawn: permanent fixtures cannot be packed into tokens yet; Bent tools cannot be straightened in the sink');
STUBS.push('Guest mischief of a Fish with legs (drinks the glass) and a Plant with legs (the flower box): need the glass and a second night; for now they walk back and rest');
STUBS.push('Bent tools: only the Bent shelf and the Bent lamp are built; straightening a Bent tool in the sink at dawn, and offering it first, are not');
STUBS.push('Guest settings Gentle and Rude: only Proper is built (one big rudeness a night)');
STUBS.push('Generation footprints are built; Set Down, the glass, breath, clock, finger, jar, chimney: not built. The Upper Room (echoes) is built (M4); a lost night\'s attempt is not, so nothing is ever left out of the sky for it');
STUBS.push('Parcels: a Thing with no free cell waits and is placed when a cell frees; tokens and arrivals past 64 Things wait for dusk (the parcel rule, during dusk). Visitors past 12 wait in S.visitorParcels and are dropped at the next night (no Thing is made for them, so nothing is lost; NOTES). The player does not unpack by hand yet');
STUBS.push('Splits (Forwarding Addresses, Three Little Excuses, Fish in a Coat, Many): not built; contacts.split() spends and shares the brood budget for the first one');
