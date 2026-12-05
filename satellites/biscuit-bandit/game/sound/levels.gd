extends RefCounted
## THE SOUND TABLE (brief 109, 5 Dec): the numbers to turn, with no other code to touch.
## Loudness is in dB: 0 = as made (or as the file is), -6 = about half as loud,
## -12 = a quarter, OFF = silent. Nothing here deletes a sound.

const OFF := -80.0

# ------------------------------------------------------------ the MADE sounds
## Every sound made in code (the stand-ins until real files come). It was 0 until 5 Dec.
const MADE_DB := -6.0
## The made sounds judged worst, turned down FURTHER (on top of MADE_DB), or OFF:
const PAWS_DB := -8.0      # the footsteps (the owner named them). -14 until 5 Dec; the paws were remade soft (a pat of noise) in step 10. OFF silences them
const GROWL_DB := -10.0    # the play growl
const PURR_DB := -10.0     # the cat's purr
const BIRDS_DB := -12.0    # the four birds (tweet, tee chu, warble, trill)
## Step 10: still harsh (2 to 5 kHz) after their mend (sound.gd MEND), so turned well down:
const JINGLE_DB := -8.0    # the collar tag (a bright metal tinkle by nature)
## The rule (test/sound-rules.mjs): a made sound that fails a measure must sit WELL_DOWN or lower.
const WELL_DOWN := -8.0
## Any other made sound by its name, turned the same way (e.g. "pant": -4.0).
const MADE_TURNED := {"paws": PAWS_DB, "growl": GROWL_DB, "purr": PURR_DB, "birds": BIRDS_DB, "jingle": JINGLE_DB}
const GROUPS := {"paws": ["paw_pavement", "paw_cobble", "paw_grass", "paw_gravel", "paw_wood", "paw_carpet", "paw_tile"], "birds": ["tweet", "teechu", "warble", "trill"]}

# ------------------------------------------------------------ THE MIX (step 10)
## Everything passes through the master. Set so the loudest second of a five-minute evening
## sits about 6 dB under full (test/sound-rules.mjs evening prints it).
const MASTER_DB := 6.0           # measured 5 Dec: the evening peaked at -12.8 dBFS with 0 here
## Each group's own level (a sound's group comes from its class; music.gd has MUSIC_DB):
const MIX_DB := {"dog": 0.0, "people": -1.0, "things": -2.0, "air": -3.0, "screen": -4.0}
## The air ducks a little under a bark or a voice: down by DUCK_DB quickly, back slowly.
const DUCK_DB := -4.0
const DUCK_DOWN_S := 0.08          # seconds to go down
const DUCK_UP_S := 0.8             # seconds to come back
## With music playing the air drops a little more (step 10.6), and the music ducks under a voice
## by this share of the air's duck (the music stays under the dog):
const AIR_UNDER_MUSIC_DB := -4.0
const MUSIC_DUCK := 0.75
## Every play is varied in pitch (+- this fraction, so the whole range is twice it: 5 to 10
## percent) and a little in loudness (+- LOUD_SPREAD_DB), by group:
const PITCH_SPREAD := {"dog": 0.04, "people": 0.03, "things": 0.04, "air": 0.045, "screen": 0.03}
const LOUD_SPREAD_DB := 1.0
## THE LIMITER, done in code (a bus effect never reaches the speaker in the phone build: the
## browser plays each sound's buffer itself, brief 109). It watches the level of everything
## playing (each voice's known peak over the next LOOK_S seconds of its buffer, at its gain:
## the loudest one plus 1.6 x the power sum of the others), and if that would pass CEIL_DB
## it eases every voice down at once (before a new one starts); back up at RELEASE_DB_S.
const LIMIT_ON := true
const CEIL_DB := -3.0
const LOOK_S := 0.05
const RELEASE_DB_S := 6.0

# ------------------------------------------------------------ the sound FILES
## game/sound/files/: a file named for a sound ("paw_pavement.ogg") or several
## ("paw_pavement_1.ogg" ... "_6") replaces the made one. Ogg, MP3 or WAV.
## Every file at once (all files are turned by this, then by FILE_DB):
const FILES_DB := 0.0
## One number per file, to turn a loud one down (or a quiet one up) without editing it.
## The key is the file's name without its ending ("bark_2" for bark_2.ogg) or the
## sound's name ("bark": every bark file). The file's own name wins.
const FILE_DB := {
	# "bark": -3.0,
	# "paw_pavement_4": -2.0,
}
## A file longer than this (seconds) plays as a stream (decoded as it plays), never whole:
## a long file decoded whole stalls the game and fills the phone's memory (NOTES-sound.md, step 1).
const STREAM_OVER_S := 8.0

## The air of a place as one file: air_<place> (home, street, town, kitchen, garden, corner...) or
## air_<place>_<part> (morning, midday, evening, night) loops quietly under everything, at:
const AIR_BED_DB := -10.0
## With a bed FILE playing, the made layers of the part's bed sit this much lower (they fill in).
const AIR_MADE_UNDER_FILE_DB := -10.0

# ------------------------------------------------------------ MUSIC
## game/sound/music/ is never packed into the game's download: the build puts it beside
## the page as music/, and a song is fetched only after the game has started, when a
## place first wants it. The music is quieter than the sound effects:
const MUSIC_DB := -20.0           # -14 until step 10; the master (+6) is on top: a song sits under the dog
const MUSIC_FADE_IN_S := 3.0       # the soft start
const MUSIC_CROSS_S := 2.5         # from one place's music to the next
const MUSIC_GAP_S := 2.0           # quiet between two songs of one place
## Which place plays which file or files. A place is one of the drawer's: home, corner,
## town, street, lineup, sounds, kitchen, garden, meet; "default" is any place not listed.
## "order": "in order" or "shuffle". A place with no entry (and no "default") is silent.
const MUSIC := {
	# "home": {"files": ["home_day.ogg", "home_evening.ogg"], "order": "in order"},
	# "town": {"files": ["town_1.ogg", "town_2.ogg", "town_3.ogg"], "order": "shuffle"},
	# "default": {"files": ["walk.ogg"], "order": "in order"},
}

## The level a MADE sound plays at, before the play's own number (OFF = do not play).
static func made_db(nm: String) -> float:
	var d := MADE_DB
	if MADE_TURNED.has(nm):
		d += float(MADE_TURNED[nm])
	for g in GROUPS:
		if MADE_TURNED.has(g) and (GROUPS[g] as Array).has(nm):
			d += float(MADE_TURNED[g])
	return d

## The level a FILE plays at: its own number, else its sound's, plus FILES_DB.
static func file_db(stem: String, nm: String) -> float:
	return FILES_DB + float(FILE_DB.get(stem, FILE_DB.get(nm, 0.0)))
