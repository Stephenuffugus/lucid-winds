class_name DogKinds
## Kinds of dog, as DATA over one body (the KINDS lane, 5 Dec 2026).
##
## Every kind is a set of numbers and choices that game/kinds/kind_body.gd reads.
## Every number is a multiplier of today's dog of shapes (the "scruffy ginger",
## the DOG lane's dog_body.gd): 1.0 everywhere is that dog. A kind changes the
## LOOK, the GAIT, the VOICE and the TEMPER only: never what the player's dog can
## reach, jump, carry or do (BISCUIT-COMMON, 01:55 UTC 5 Dec).
##
## No names: a kind is plain words for a look ("sausage dog"), never a character.
##
## Fields (all optional; the default is today's dog):
##   size      overall scale (0.42 a hand-sized toy ... 1.6 a dog as tall as a child)
##   leg       leg length; legw leg and paw thickness; hipw how wide the legs stand (hipw_f, hipw_r: the front
##             and the back pair on top of it); bow the front legs bowed out at the elbow (0..1)
##   body      body length; girth body width and depth; chest the chest's depth;
##             waist the belly (below 1 tucked up, above 1 a barrel); rump the hips
##   neck      neck length; head head size; headw, headl its width and length;
##             muzzle its length (0.15 a flat face ... 1.8 a long nose); muzzlew its width;
##             headh the skull's height (below 1 a long low head: the whippet, the collie); muzzle_base how
##             thick the muzzle is where it leaves the skull (above 1 a head that runs into its nose, not a ball
##             with a tube on it)
##             carry how the head is carried (+ high, - low)
##   ears      "hang" "long" "hound" "prick" "bat" "fold" "rose" "odd"; ear_len, ear_w
##   tail      "brush" "plume" "whip" "curl" "stub" "sabre" "feather" "pom" "none"; tail_len, tail_w
##   coat      "scruffy" "smooth" "shaggy" "curly" "wiry" "thick" "puff" "feather" "mop" (mop: a fringe over the eyes)
##   col       base, under (chest, belly, muzzle), dark (markings), ear, nose, eye, collar, tip
##   marks     "saddle" "patches" "socks" "mask" "blaze" "spots" "tipped" "cap" "facemask" "bib" "muzzle_pale" "ears_dark" "headpatch"
##   gait      bounce, wiggle (the back end), ears (how loose they follow), tail (how loose), turn (deg/s for a town dog), sit ("neat" "wide" "fold")
##   temper    bold, lively, greedy, friendly: 0..1, for every other lane to read
##   bark      pitch of the bark (1.0 today's dog; above is higher), for the SOUND lane
##   body_kind "shapes" (kind_body.gd) or "hero" (the HERO lane's painted model, when the build has it)
##   wall      the chooser's wall behind this kind: "deep", "light" or "mid", MEASURED (brief 133: the outline's
##             median contrast against each wall in the real game; `node test/kinds-shots.mjs walls`)
##   face      the FACE (what a child chooses by), all optional, 0 / 1.0 is today's dog's:
##             eye (size), eye_set (how far apart), eye_y (+ up, - down), eye_out (radians the eyes turn
##             outward; 0.4 today's), eye_round (0.8 today's almond; 1.0 round and full), eye_fwd (+ the eyes
##             sit forward, a flat face), lid (0 open ... 1 heavy and droopy), wrinkle (0..1 folds over the
##             nose), undershot (0..1 the lower jaw out past the nose), beard (0..1 a square beard),
##             fringe (0..1 hair down over the eyes), brow_mark (true: two tan dots for brows), nose (size),
##             loll (0..1 the tongue out at rest: a happy face)

const KINDS := [
	{"id": "painted", "wall": "light", "look": "the painted ginger", "body_kind": "hero", "like": "ginger",
		"temper": {"bold": 0.6, "lively": 0.75, "greedy": 0.8, "friendly": 0.85}, "bark": 1.0},
	{"id": "ginger", "wall": "light", "look": "the scruffy ginger (the dog of shapes)", "exact": true, "ginger_face": true, "ear_up_r": 0.65,
		"col": {"base": Color(0.68, 0.45, 0.29), "under": Color(0.93, 0.80, 0.62), "dark": Color(0.50, 0.31, 0.18), "ear": Color(0.30, 0.17, 0.10), "collar": Color(0.09, 0.36, 0.86)},
		"marks": ["saddle", "bib", "muzzle_pale", "ear_left_dark", "tipped"], "coat": "scruffy", "ears": "odd_dark", "tail": "brush",
		"gait": {"bounce": 1.0, "wiggle": 1.0, "ears": 1.0, "tail": 1.0, "turn": 300.0, "sit": "neat"},
		"temper": {"bold": 0.6, "lively": 0.75, "greedy": 0.8, "friendly": 0.85}, "bark": 1.0},
	{"id": "sausage", "wall": "deep", "look": "sausage dog: a long low body on tiny legs, long ears",
		"face": {"eye": 1.0, "nose": 1.15, "eye_out": 0.42, "eye_round": 0.9, "brow_mark": true},
		"size": 0.8, "leg": 0.42, "legw": 1.05, "body": 1.4, "girth": 0.8, "chest": 1.1, "waist": 0.95, "rump": 0.9,
		"neck": 1.15, "head": 1.0, "headw": 0.82, "headl": 1.2, "headh": 0.84, "muzzle": 1.6, "muzzlew": 0.74, "muzzle_base": 1.35, "carry": 0.05,
		"ears": "long", "ear_len": 1.25, "ear_w": 1.0, "tail": "whip", "tail_len": 1.05, "tail_w": 0.9, "tail_set": 0.2, "coat": "smooth",
		"col": {"base": Color(0.2, 0.14, 0.12), "under": Color(0.78, 0.5, 0.26), "dark": Color(0.14, 0.1, 0.09), "brow": Color(0.82, 0.54, 0.28), "ear": Color(0.17, 0.12, 0.1), "nose": Color(0.08, 0.05, 0.05), "collar": Color(0.95, 0.78, 0.2)},
		"marks": ["muzzle_pale", "bib", "socks", "tan_cheeks"],
		"gait": {"bounce": 0.6, "wiggle": 1.4, "ears": 1.5, "tail": 1.1, "turn": 280.0, "sit": "neat"},
		"temper": {"bold": 0.85, "lively": 0.7, "greedy": 0.9, "friendly": 0.6}, "bark": 1.35},
	{"id": "whippet", "wall": "deep", "look": "whippet: thin and tall, a deep chest, a tucked waist, a thin whip tail",
		"face": {"eye": 1.08, "eye_out": 0.42, "eye_round": 0.9, "nose": 0.85, "eye_y": 0.004},
		"size": 0.95, "leg": 1.38, "legw": 0.66, "body": 1.02, "girth": 0.74, "chest": 1.22, "waist": 0.55, "rump": 0.82,
		"neck": 1.45, "head": 0.86, "headw": 0.7, "headl": 1.3, "headh": 0.74, "muzzle": 1.65, "muzzlew": 0.66, "muzzle_base": 1.45, "carry": 0.05,
		"ears": "rose", "ear_len": 0.8, "tail": "whip", "tail_len": 1.3, "tail_w": 0.5, "tail_set": -0.55, "coat": "smooth",
		"col": {"base": Color(0.8, 0.64, 0.46), "under": Color(0.97, 0.95, 0.91), "dark": Color(0.58, 0.44, 0.3), "ear": Color(0.62, 0.47, 0.33), "collar": Color(0.86, 0.18, 0.2)},
		"marks": ["bib", "socks", "blaze", "ears_dark"],
		"gait": {"bounce": 0.7, "wiggle": 0.5, "ears": 0.6, "tail": 0.8, "turn": 340.0, "sit": "fold"},
		"temper": {"bold": 0.3, "lively": 0.6, "greedy": 0.5, "friendly": 0.7}, "bark": 1.1},
	{"id": "bulldog", "wall": "deep", "look": "bulldog: a wide chest on bowed front legs, a big head low on the shoulders, an undershot jaw, a screw of a tail",
		"face": {"eye": 1.0, "eye_set": 1.35, "eye_y": -0.012, "eye_out": 0.3, "eye_round": 1.0, "eye_fwd": 0.03, "wrinkle": 1.0, "undershot": 1.0, "nose": 1.35, "lid": 0.3},
		"size": 0.85, "leg": 0.64, "legw": 1.15, "hipw": 1.0, "hipw_f": 1.3, "hipw_r": 0.95, "bow": 0.8, "body": 0.86, "girth": 1.42, "chest": 1.38, "waist": 0.8, "rump": 0.95,
		"neck": 0.3, "head_drop": 0.15, "head_fwd": 0.05, "head": 1.42, "headw": 1.4, "headl": 0.85, "muzzle": 0.18, "muzzlew": 1.6, "carry": -0.5, "jowls": 1.0,
		"ears": "rose", "ear_len": 0.7, "tail": "screw", "tail_len": 0.55, "tail_w": 1.45, "tail_set": 0.25, "coat": "smooth",
		"col": {"base": Color(0.72, 0.45, 0.27), "under": Color(0.97, 0.95, 0.9), "dark": Color(0.5, 0.3, 0.17), "ear": Color(0.55, 0.33, 0.19), "collar": Color(0.2, 0.62, 0.3)},
		"marks": ["bib", "blaze", "socks", "ears_dark", "muzzle_pale"],
		"gait": {"bounce": 0.75, "wiggle": 1.6, "ears": 0.3, "tail": 1.2, "turn": 220.0, "sit": "wide"},
		"temper": {"bold": 0.7, "lively": 0.3, "greedy": 0.95, "friendly": 0.9}, "bark": 0.8},
	{"id": "poodle", "wall": "deep", "look": "poodle: curly, pompoms on the legs and the tail, a topknot",
		"face": {"eye": 0.9, "eye_round": 0.9, "nose": 0.85},
		"size": 1.0, "leg": 1.28, "legw": 0.82, "body": 0.95, "girth": 0.9, "chest": 1.05, "waist": 0.8, "rump": 0.9,
		"neck": 1.35, "head": 0.95, "headw": 0.82, "headl": 1.15, "muzzle": 1.5, "muzzlew": 0.72, "carry": 0.15,
		"ears": "long", "ear_len": 1.05, "ear_w": 1.15, "tail": "pom", "tail_len": 0.8, "tail_set": 0.85, "coat": "curly",
		"col": {"base": Color(0.97, 0.95, 0.9), "under": Color(0.97, 0.95, 0.9), "dark": Color(0.85, 0.82, 0.78), "collar": Color(0.9, 0.35, 0.62)},
		"marks": [],
		"gait": {"bounce": 1.4, "wiggle": 0.6, "ears": 1.0, "tail": 0.6, "turn": 320.0, "sit": "neat"},
		"temper": {"bold": 0.5, "lively": 0.85, "greedy": 0.5, "friendly": 0.75}, "bark": 1.2},
	{"id": "collie", "wall": "deep", "look": "collie: a long nose, a white collar of fur, a long low plume of a tail",
		"face": {"eye": 0.95, "eye_out": 0.45, "eye_round": 0.75, "nose": 0.9},
		"size": 1.05, "leg": 1.05, "body": 1.05, "girth": 1.0, "chest": 1.05, "waist": 0.85,
		"neck": 1.15, "head": 0.95, "headw": 0.8, "headl": 1.3, "headh": 0.8, "muzzle": 1.85, "muzzlew": 0.66, "muzzle_base": 1.4, "carry": 0.0,
		"ears": "fold", "ear_len": 0.95, "tail": "plume", "tail_len": 1.2, "tail_w": 1.25, "tail_set": -0.45, "coat": "thick",
		"col": {"base": Color(0.78, 0.5, 0.22), "under": Color(0.98, 0.96, 0.92), "dark": Color(0.55, 0.32, 0.12), "collar": Color(0.2, 0.3, 0.75)},
		"marks": ["ruff_white", "blaze", "socks", "tipped", "bib"],
		"gait": {"bounce": 0.9, "wiggle": 0.8, "ears": 0.6, "tail": 1.2, "turn": 330.0, "sit": "neat"},
		"temper": {"bold": 0.5, "lively": 0.8, "greedy": 0.5, "friendly": 0.8}, "bark": 1.05},
	{"id": "terrier", "wall": "deep", "look": "terrier: small and square, white with tan patches, a beard, a tail straight up",
		"face": {"beard": 1.0, "eye": 0.9, "eye_round": 1.0},
		"size": 0.62, "leg": 0.95, "legw": 0.95, "body": 0.92, "girth": 0.95, "chest": 1.0, "waist": 0.9,
		"neck": 1.0, "head": 1.05, "headw": 0.9, "headl": 1.1, "muzzle": 1.05, "muzzlew": 0.85, "carry": 0.15,
		"ears": "fold", "ear_len": 0.7, "tail": "up", "tail_len": 0.6, "tail_w": 0.9, "tail_set": 1.0, "coat": "wiry",
		"col": {"base": Color(0.97, 0.95, 0.9), "under": Color(0.97, 0.95, 0.9), "dark": Color(0.72, 0.45, 0.2), "ear": Color(0.62, 0.38, 0.17), "collar": Color(0.86, 0.18, 0.2)},
		"marks": ["headpatch", "backpatch", "ears_dark"],
		"gait": {"bounce": 1.5, "wiggle": 0.8, "ears": 0.5, "tail": 1.4, "turn": 380.0, "sit": "neat"},
		"temper": {"bold": 0.95, "lively": 0.95, "greedy": 0.7, "friendly": 0.6}, "bark": 1.45},
	{"id": "spaniel", "wall": "deep", "look": "spaniel: long wavy ears, feathered legs, brown and white patches",
		"face": {"eye": 1.2, "eye_round": 1.0, "lid": 0.2, "loll": 0.5},
		"size": 0.8, "leg": 0.88, "legw": 1.0, "body": 1.0, "girth": 1.0, "chest": 1.05, "waist": 0.95,
		"neck": 1.0, "head": 1.05, "headw": 0.95, "headl": 1.05, "muzzle": 1.05, "muzzlew": 0.9, "carry": 0.0,
		"ears": "long", "ear_len": 1.35, "ear_w": 1.2, "tail": "feather", "tail_len": 1.0, "tail_w": 1.2, "tail_set": 0.75, "coat": "feather",
		"col": {"base": Color(0.96, 0.94, 0.89), "under": Color(0.96, 0.94, 0.89), "dark": Color(0.45, 0.23, 0.12), "ear": Color(0.45, 0.23, 0.12), "collar": Color(0.95, 0.75, 0.15)},
		"marks": ["patches", "headpatch", "ears_dark", "blaze"],
		"gait": {"bounce": 1.2, "wiggle": 1.2, "ears": 1.6, "tail": 1.5, "turn": 320.0, "sit": "neat"},
		"temper": {"bold": 0.4, "lively": 0.85, "greedy": 0.75, "friendly": 1.0}, "bark": 1.15},
	{"id": "pug", "wall": "light", "look": "pug: small and round, a flat black face, a curly tail",
		"face": {"eye": 1.45, "eye_set": 1.3, "eye_out": 0.5, "eye_round": 1.0, "eye_fwd": 0.035, "wrinkle": 1.0, "nose": 1.15, "loll": 0.35},
		"size": 0.6, "leg": 0.72, "legw": 1.2, "hipw": 1.0, "hipw_f": 1.05, "hipw_r": 0.8, "body": 0.82, "girth": 1.25, "chest": 1.1, "waist": 1.1, "rump": 1.25,
		"neck": 0.4, "head": 1.3, "headw": 1.12, "headl": 0.9, "muzzle": 0.14, "muzzlew": 1.35, "carry": 0.1, "jowls": 0.6,
		"ears": "rose", "ear_len": 0.75, "tail": "curl", "tail_len": 0.85, "tail_w": 1.6, "tail_set": 1.0, "coat": "smooth",
		"col": {"base": Color(0.86, 0.72, 0.5), "under": Color(0.9, 0.78, 0.58), "dark": Color(0.12, 0.1, 0.09), "ear": Color(0.12, 0.1, 0.09), "collar": Color(0.9, 0.35, 0.62)},
		"marks": ["mask", "ears_dark"],
		"gait": {"bounce": 0.9, "wiggle": 1.5, "ears": 0.3, "tail": 0.4, "turn": 260.0, "sit": "wide"},
		"temper": {"bold": 0.55, "lively": 0.55, "greedy": 1.0, "friendly": 0.95}, "bark": 1.3},
	{"id": "husky", "wall": "light", "look": "husky: pricked ears, a white face mask, a bushy tail curled over the back, pale eyes",
		"face": {"eye": 0.95, "eye_round": 0.7, "eye_out": 0.35, "loll": 0.6},
		"size": 1.12, "leg": 1.05, "legw": 1.05, "body": 1.0, "girth": 1.05, "chest": 1.05, "waist": 0.9,
		"neck": 1.05, "head": 1.0, "headw": 0.95, "headl": 1.05, "muzzle": 1.25, "muzzlew": 0.85, "carry": 0.05,
		"ears": "prick", "ear_len": 0.95, "ear_w": 1.0, "tail": "curl_plume", "tail_len": 1.0, "tail_w": 1.35, "coat": "thick",
		"col": {"base": Color(0.45, 0.46, 0.5), "under": Color(0.97, 0.96, 0.95), "dark": Color(0.2, 0.21, 0.24), "eye": Color(0.45, 0.7, 0.95), "collar": Color(0.86, 0.18, 0.2)},
		"marks": ["facemask", "cap", "bib", "socks", "tail_under_pale"],
		"gait": {"bounce": 1.0, "wiggle": 0.7, "ears": 0.3, "tail": 0.5, "turn": 300.0, "sit": "neat"},
		"temper": {"bold": 0.75, "lively": 0.95, "greedy": 0.6, "friendly": 0.75}, "bark": 0.9},
	{"id": "corgi", "wall": "deep", "look": "corgi: long and low, big pricked ears, a white chest, almost no tail",
		"face": {"eye": 1.0, "eye_round": 0.85, "loll": 0.7},
		"size": 0.74, "leg": 0.5, "legw": 1.25, "body": 1.3, "girth": 1.02, "chest": 1.05, "waist": 1.0, "rump": 1.05,
		"neck": 0.95, "head": 1.08, "headw": 1.0, "headl": 1.05, "muzzle": 1.1, "muzzlew": 0.85, "carry": 0.1,
		"ears": "bat", "ear_len": 1.15, "ear_w": 1.15, "tail": "stub", "tail_len": 0.55, "coat": "thick",
		"col": {"base": Color(0.86, 0.52, 0.22), "under": Color(0.98, 0.96, 0.92), "dark": Color(0.7, 0.4, 0.16), "collar": Color(0.2, 0.3, 0.75)},
		"marks": ["bib", "socks", "blaze", "muzzle_pale", "ruff_white"],
		"gait": {"bounce": 1.2, "wiggle": 1.8, "ears": 0.3, "tail": 1.0, "turn": 320.0, "sit": "neat"},
		"temper": {"bold": 0.8, "lively": 0.85, "greedy": 0.85, "friendly": 0.85}, "bark": 1.25},
	{"id": "spotted", "wall": "deep", "look": "a spotted one: white with black spots, black ears, a long thin tail",
		"face": {"eye": 1.0, "eye_round": 0.85, "loll": 0.3},
		"size": 1.08, "leg": 1.15, "legw": 0.9, "body": 1.02, "girth": 0.9, "chest": 1.1, "waist": 0.72, "rump": 0.9,
		"neck": 1.2, "head": 0.95, "headw": 0.86, "headl": 1.15, "headh": 0.88, "muzzle": 1.4, "muzzlew": 0.8, "muzzle_base": 1.2, "carry": 0.05,
		"ears": "hang", "ear_len": 0.95, "ear_w": 0.9, "tail": "whip", "tail_len": 1.15, "tail_w": 0.75, "tail_set": -0.1, "coat": "smooth",
		"col": {"base": Color(0.97, 0.96, 0.94), "under": Color(0.97, 0.96, 0.94), "dark": Color(0.08, 0.08, 0.09), "ear": Color(0.08, 0.08, 0.09), "collar": Color(0.86, 0.18, 0.2)},
		"marks": ["spots", "face_spots", "eye_patch", "ear_left_dark"],
		"gait": {"bounce": 1.1, "wiggle": 0.7, "ears": 1.0, "tail": 1.0, "turn": 330.0, "sit": "neat"},
		"temper": {"bold": 0.65, "lively": 0.9, "greedy": 0.6, "friendly": 0.8}, "bark": 1.0},
	{"id": "great_shaggy", "wall": "deep", "look": "a great shaggy one: a big warm rug of a dog, wheaten, hair over kind eyes, a heavy feathered tail",
		"face": {"fringe": 0.75, "beard": 0.9, "eye": 1.15, "eye_round": 1.0, "loll": 0.4, "nose": 1.2},
		"size": 1.5, "leg": 1.3, "legw": 1.3, "body": 1.05, "girth": 1.22, "chest": 1.12, "waist": 1.02, "rump": 1.12,
		"neck": 1.0, "head": 1.08, "headw": 1.08, "headl": 1.1, "muzzle": 1.1, "muzzlew": 1.05, "carry": 0.05,
		"ears": "hang", "ear_len": 1.0, "ear_w": 1.15, "tail": "feather", "tail_len": 1.2, "tail_w": 1.6, "tail_set": -0.3, "coat": "shaggy",
		"col": {"base": Color(0.86, 0.75, 0.55), "under": Color(0.94, 0.88, 0.74), "dark": Color(0.74, 0.6, 0.4), "nose": Color(0.2, 0.13, 0.1), "collar": Color(0.86, 0.22, 0.25)},
		"marks": ["muzzle_pale"],
		"gait": {"bounce": 0.7, "wiggle": 0.6, "ears": 0.7, "tail": 0.8, "turn": 200.0, "sit": "fold"},
		"temper": {"bold": 0.5, "lively": 0.35, "greedy": 0.5, "friendly": 0.95}, "bark": 0.6},
	{"id": "tiny_fluffy", "wall": "deep", "look": "a tiny fluffy one: a ball of orange fur, a fox's face, the tail flat over the back",
		"face": {"eye": 1.4, "eye_round": 1.0, "eye_fwd": 0.01, "nose": 0.8},
		"size": 0.42, "leg": 0.78, "legw": 0.9, "body": 0.82, "girth": 1.15, "chest": 1.05, "waist": 1.0, "rump": 1.0,
		"neck": 0.8, "head": 1.2, "headw": 1.0, "headl": 0.95, "muzzle": 0.6, "muzzlew": 0.7, "carry": 0.15,
		"ears": "prick", "ear_len": 0.65, "ear_w": 0.85, "tail": "curl_plume", "tail_len": 0.9, "tail_w": 1.3, "coat": "puff",
		"col": {"base": Color(0.93, 0.56, 0.2), "under": Color(0.98, 0.82, 0.55), "dark": Color(0.8, 0.45, 0.15), "collar": Color(0.9, 0.35, 0.62)},
		"marks": ["bib"],
		"gait": {"bounce": 1.6, "wiggle": 0.6, "ears": 0.3, "tail": 0.4, "turn": 400.0, "sit": "neat"},
		"temper": {"bold": 0.25, "lively": 1.0, "greedy": 0.65, "friendly": 0.5}, "bark": 1.8},
	{"id": "hound", "wall": "light", "look": "a big gentle hound: very long low ears, a long droopy face, the tail up like a flag",
		"face": {"lid": 1.0, "eye_y": -0.006, "eye": 0.95, "brow_mark": true, "nose": 1.3},
		"size": 1.35, "leg": 1.08, "legw": 1.15, "body": 1.1, "girth": 1.08, "chest": 1.1, "waist": 0.9, "rump": 0.95,
		"neck": 1.2, "head": 1.1, "headw": 0.82, "headl": 1.35, "muzzle": 1.6, "muzzlew": 1.0, "carry": -0.08, "jowls": 1.0,
		"ears": "hound", "ear_len": 1.75, "ear_w": 1.15, "tail": "sabre", "tail_len": 1.15, "tail_w": 0.75, "tail_set": 0.6, "coat": "smooth",
		"col": {"base": Color(0.7, 0.42, 0.22), "under": Color(0.78, 0.52, 0.32), "dark": Color(0.2, 0.13, 0.1), "ear": Color(0.45, 0.24, 0.12), "collar": Color(0.2, 0.62, 0.3)},
		"marks": ["saddle_black", "ears_dark"],
		"gait": {"bounce": 0.6, "wiggle": 0.9, "ears": 1.8, "tail": 1.0, "turn": 210.0, "sit": "neat"},
		"temper": {"bold": 0.35, "lively": 0.3, "greedy": 0.8, "friendly": 1.0}, "bark": 0.65},
	{"id": "shepherd", "wall": "deep", "look": "a pointy-eared shepherd: big upright ears, a black saddle, a bushy tail hanging low",
		"face": {"brow_mark": true, "eye": 0.9, "eye_round": 0.75, "loll": 0.4, "nose": 1.1},
		"size": 1.25, "leg": 1.05, "legw": 1.05, "body": 1.12, "girth": 1.0, "chest": 1.12, "waist": 0.82, "rump": 0.95,
		"neck": 1.1, "head": 1.0, "headw": 0.88, "headl": 1.15, "muzzle": 1.45, "muzzlew": 0.82, "carry": 0.0,
		"ears": "prick", "ear_len": 1.2, "ear_w": 1.15, "tail": "sabre", "tail_len": 1.2, "tail_w": 1.3, "tail_set": -0.6, "coat": "thick",
		"col": {"base": Color(0.74, 0.5, 0.26), "under": Color(0.82, 0.62, 0.38), "dark": Color(0.1, 0.09, 0.08), "collar": Color(0.86, 0.18, 0.2)},
		"marks": ["saddle_black", "mask", "tail_dark"],
		"gait": {"bounce": 0.8, "wiggle": 0.6, "ears": 0.25, "tail": 0.9, "turn": 300.0, "sit": "neat"},
		"temper": {"bold": 0.8, "lively": 0.7, "greedy": 0.55, "friendly": 0.7}, "bark": 0.75},
	{"id": "mop", "wall": "deep", "look": "a mop of a sheepdog: a round heap of grey and white fur, hair over the eyes, no tail to see",
		"face": {"fringe": 1.0, "beard": 0.5},
		"size": 1.2, "leg": 0.95, "legw": 1.25, "body": 0.98, "girth": 1.22, "chest": 1.05, "waist": 1.05, "rump": 1.12,
		"neck": 0.85, "head": 1.15, "headw": 1.05, "headl": 1.0, "muzzle": 0.85, "muzzlew": 1.05, "carry": 0.0,
		"ears": "hang", "ear_len": 0.8, "tail": "none", "tail_len": 0.4, "coat": "mop",
		"col": {"base": Color(0.93, 0.92, 0.9), "under": Color(0.93, 0.92, 0.9), "dark": Color(0.5, 0.53, 0.58), "collar": Color(0.2, 0.3, 0.75)},
		"marks": ["back_grey"],
		"gait": {"bounce": 1.1, "wiggle": 1.3, "ears": 1.0, "tail": 1.0, "turn": 240.0, "sit": "wide"},
		"temper": {"bold": 0.45, "lively": 0.6, "greedy": 0.6, "friendly": 1.0}, "bark": 0.85},
]

## The kind the player is if they choose nothing: the painted ginger (falls back to
## the scruffy ginger of shapes where the build has no painted model).
const FIRST := "painted"

static func ids() -> Array:
	var out := []
	for k in KINDS:
		out.append(k["id"])
	return out

static func get_kind(id: String) -> Dictionary:
	for k in KINDS:
		if k["id"] == id:
			return k
	return KINDS[1]

## The kind with every default filled in (what the body reads).
static func full(id: String) -> Dictionary:
	var k: Dictionary = get_kind(id).duplicate(true)
	if k.get("body_kind", "shapes") == "hero" and k.has("like"):
		var base: Dictionary = get_kind(k["like"]).duplicate(true)
		for key in k:
			base[key] = k[key]
		k = base
	for key in DEFAULTS:
		if not k.has(key):
			k[key] = DEFAULTS[key]
	var g: Dictionary = GAIT_DEFAULTS.duplicate()
	for key in k.get("gait", {}):
		g[key] = k["gait"][key]
	k["gait"] = g
	var f: Dictionary = FACE_DEFAULTS.duplicate()
	for key in k.get("face", {}):
		f[key] = k["face"][key]
	k["face"] = f
	var c: Dictionary = COL_DEFAULTS.duplicate()
	for key in k.get("col", {}):
		c[key] = k["col"][key]
	if not (k.get("col", {}) as Dictionary).has("ear"):
		c["ear"] = c["base"]
	k["col"] = c
	return k

const DEFAULTS := {"size": 1.0, "leg": 1.0, "legw": 1.0, "hipw": 1.0, "body": 1.0, "girth": 1.0, "chest": 1.0, "waist": 1.0, "rump": 1.0,
	"neck": 1.0, "head": 1.0, "headw": 1.0, "headl": 1.0, "muzzle": 1.0, "muzzlew": 1.0, "headh": 1.0, "muzzle_base": 1.0, "carry": 0.0, "jowls": 0.0, "hipw_f": 1.0, "hipw_r": 1.0, "bow": 0.0,
	"ears": "hang", "ear_len": 1.0, "ear_w": 1.0, "tail": "brush", "tail_len": 1.0, "tail_w": 1.0, "tail_set": 0.0,
	"coat": "scruffy", "marks": [], "bark": 1.0, "body_kind": "shapes", "exact": false,
	"temper": {"bold": 0.5, "lively": 0.5, "greedy": 0.5, "friendly": 0.5}}
const FACE_DEFAULTS := {"eye": 1.0, "eye_set": 1.0, "eye_y": 0.0, "eye_out": 0.4, "eye_round": 0.8, "eye_fwd": 0.0,
	"lid": 0.0, "wrinkle": 0.0, "undershot": 0.0, "beard": 0.0, "fringe": 0.0, "brow_mark": false, "nose": 1.0,
	"loll": 0.0}
const GAIT_DEFAULTS := {"bounce": 1.0, "wiggle": 1.0, "ears": 1.0, "tail": 1.0, "turn": 300.0, "sit": "neat"}
const COL_DEFAULTS := {"base": Color(0.68, 0.45, 0.29), "under": Color(0.93, 0.80, 0.62), "dark": Color(0.50, 0.31, 0.18),
	"nose": Color(0.12, 0.08, 0.07), "eye": Color(0.55, 0.32, 0.13), "collar": Color(0.09, 0.36, 0.86), "tip": Color(0.97, 0.95, 0.9)}

## Temper, for every lane: {"bold", "lively", "greedy", "friendly"} in 0..1.
static func temper(id: String) -> Dictionary:
	return (full(id)["temper"] as Dictionary).duplicate()

## The pitch of a kind's bark for the SOUND lane (1.0 is today's dog; multiply a bark's pitch by it).
static func bark_pitch(id: String) -> float:
	return float(full(id)["bark"])

## Leg length in metres relative to today's dog (size times leg): what sets a kind's stride.
static func leg_metres(id: String) -> float:
	var k := full(id)
	return float(k["size"]) * float(k["leg"])
