class_name StoryData
extends RefCounted
## THE STORY AS DATA (STORY lane). A mission is a list of steps; each step says
## what must be true to move on ("until": any of these facts), what puts it
## back ("back_if": any of these facts -> back to "back_to"), and what happens
## on entry ("enter": names of the place's do_<name>() calls). Turns are the
## same mission told differently by how often it has been done ("after" = the
## number of times done before). Facts and do_ calls are small functions of the
## place (story_main.gd). A resident is who, where it rests, what raises and
## lowers its friendship (0 stranger, 1 knows you, 2 friend, 3 best friend), and
## what each level changes (words for NOTES and the panel; the behaviour lives
## in the resident's script).

const MISSIONS := {
	"her_lunch": {
		"title": "Her lunch",
		"wait": 60.0,              # seconds until it comes round again ("tomorrow", see StoryMission.due)
		"turns": [
			{"after": 0, "id": "window", "window": "open", "flap": false, "small_plate": false, "fuss": 24.0},
			{"after": 1, "id": "flap", "window": "crack", "flap": true, "small_plate": false, "fuss": 21.0},
			{"after": 2, "id": "small_plate", "window": "crack", "flap": true, "small_plate": true, "fuss": 21.0},
		],
		"steps": [
			{"id": "friend", "say": "Sit quietly near the cat", "until": ["cat_friend", "treat_eaten"], "enter": ["mark_cat"]},
			{"id": "lead", "say": "Walk the cat to her door",
				"say_turn": {"small_plate": "A plate on her step!"},
				"until": ["lady_out", "lunch_taken", "treat_eaten"], "enter": ["mark_step"]},
			{"id": "take", "say": "In her window! Take her sausages",
				"say_turn": {"flap": "Cat flap! Take her sausages", "small_plate": "Cat flap, or the step's plate"},
				"until": ["lunch_taken", "treat_eaten"], "back_if": ["lady_back"], "back_to": "lead", "enter": ["mark_way_in"]},
			{"id": "away", "say": "Take it home and eat it", "until": ["lunch_eaten", "treat_eaten"],
				"back_if": ["lunch_home"], "back_to": "lead", "enter": ["mark_home"]},
		],
		"fail_if": ["seen"], "fail_to": "lead",
		"on_done": "lunch_done",       # (and the guide goes away)
	},
	# The book's M12. No new resident: pure play with the cat the whole corner hangs on,
	# and the place the sniff view is learned. The game itself is story_hide.gd.
	"hide_seek": {
		"title": "Hide and seek with the cat",
		"wait": 60.0,
		"turns": [
			{"after": 0, "id": "low", "finds": 3},            # it hides low: behind the butt, in the cabbages, under her bench, by her pots, behind the coal bunker, in the dog's kennel
			{"after": 1, "id": "high", "finds": 3},           # up high: on the butt, on her sill, on the coal bunker, on the kennel roof, the far end of its wall
			{"after": 2, "id": "turned", "finds": 1},         # turned round: the cat counts, the dog hides (keep still 20 s)
		],
		"steps": [
			{"id": "friend", "say": "Make friends with the cat", "until": ["cat_friend"], "enter": []},
			{"id": "ask", "say": "Bark softly under the cat's wall", "until": ["hs_counting"], "enter": ["hs_mark"]},
			{"id": "count", "say": "Count to three by the wall", "say_turn": {"turned": "Hide! The cat is counting"},
				"until": ["hs_seeking"], "back_if": ["hs_off"], "back_to": "ask", "enter": ["hs_unmark"]},
			{"id": "seek", "say": "Find the cat. Sniff for it", "say_turn": {"high": "Sniff for the cat. Look up!", "turned": "Keep still. Shh..."},
				"until": ["hs_won"], "back_if": ["hs_between", "hs_off"], "back_to": "count"},
		],
		"fail_if": [], "fail_to": "ask",
		"on_done": "hs_done",
	},
	# The book's M4, the first KIND mission: carry a thing to someone and give it. The game
	# itself is story_ball.gd (the child, the ball's flight, the roses, the fetch).
	"ball": {
		"title": "The ball over the wall",
		"wait": 60.0,
		"turns": [
			{"after": 0, "id": "roses"},     # in the old lady's rose bed: walk softly, a trot flattens them
			{"after": 1, "id": "bunker"},    # on her coal bunker's lid: paws up
			{"after": 2, "id": "butt"},      # in the water butt under her window: paws up
		],
		"steps": [
			{"id": "kick", "say": "Catch!", "until": ["ball_over"], "enter": ["ball_kick"]},
			{"id": "find", "say": "Her ball's in the roses!",
				"say_turn": {"bunker": "Ball on the coal bunker!", "butt": "Ball in the water butt!"},
				"until": ["ball_held", "ball_given"], "enter": ["ball_mark"]},
			{"id": "carry", "say": "Take it back to her", "until": ["ball_given"], "back_if": ["ball_loose"], "back_to": "find",
				"enter": ["ball_mark_child"]},
			{"id": "fetch", "say": "Fetch! Bring it back", "until": ["fetch_done"], "enter": ["ball_unmark"]},
		],
		"fail_if": [], "fail_to": "find",
		"on_done": "ball_done",
	},
}

const RESIDENTS := {
	"cat": {
		"who": "the cat", "rests": "wall",
		"raise": {"quiet": {"min": 1}, "hello": {"min": 1}, "sit": {"min": 2}, "fish": {"min": 3}, "hide": {"min": 3}},
		"lower": {},
		"levels": ["runs from a run or a bark", "lets you come near slowly", "comes to a soft bark and follows you",
			"follows at once and waits longer on her step"],
	},
	"old_lady": {
		"who": "the old lady", "rests": "table",
		"raise": {"pat": {"add": 1}, "hello": {"add": 1, "max": 2}, "wool": {"add": 1}, "glove": {"add": 1}, "trick": {"add": 1, "max": 2}},
		"lower": {"caught": {"sub": 1}, "big_plate": {"sub": 1}},
		"levels": ["shoos you off the sill", "shoos you, kindly, by your look", "pats you on the sill instead",
			"pats you and waves from her chair"],
	},
	"postman": {
		"who": "the postman", "rests": "pillar box (evening)",
		"raise": {"hello": {"min": 1}},
		"lower": {},
		"levels": ["glances at her nervously", "tips his cap", "holds out a letter for her", "(later: a whistle and a pat)"],
	},
	"child": {
		"who": "the child", "rests": "pavement",
		"raise": {"hello": {"min": 1}, "fetch": {"min": 2}},
		"lower": {},
		"levels": ["holds her ball behind her back", "waves; plays ball on the pavement", "throws the ball for you (fetch)",
			"(not built yet: a drawing of you in her window)"],
	},
}

const LEVEL_WORDS := ["stranger", "knows you", "friend", "best friend"]

## WHAT A HELLO IS WORTH (the hello contract of 01:40 UTC 5 Dec, the STORY lane's side).
## A hello is the polite way in: it is ONE kind act a day per resident ("hello" in
## RESIDENTS raise above), worth what the book's gentlest act is worth: the cat comes
## to know you (a stranger) or comes down nose to nose (one who knows you: it rubs
## along her and is a friend, the "sit" act); the old lady gives one heart a day, never
## past friend on hellos alone (best friend needs a deed: the small plate the kind way,
## her glasses). A hello NEVER lowers anyone: carrying her own lunch to her is a give,
## not a theft (the book's give rule, 6.2). A second hello soon after answers
## differently from the first and is worth nothing more that day.
const HELLO_AGAIN_S := 20.0      # a hello within this of the last is a "second hello": a different answer

## THREE THINGS TO DO WITH EACH RESIDENT, found without a word of instruction: each
## has a TELL in the world that invites it (a pose, a held-out hand, a biscuit held up)
## and answers whatever the player tries. Words for NOTES and the rule tests; the
## behaviour lives in story_cat.gd and story_lady.gd.
const WITH := {
	"cat": [
		{"id": "nose", "do": "hello: nose to nose, it rubs along her and follows",
			"tell": "on its wall it watches her and its tail twitches when she comes near; the paw button shows"},
		{"id": "play", "do": "hello (or a soft bark) to the cat following her: a play bow and a chase round the lawn",
			"tell": "following her, when she stops it crouches, wiggles its rump and lashes its tail (the invite); the button shows a ball"},
		{"id": "nap", "do": "sit beside the cat: it leans on her and purrs; keep sitting and it curls up asleep against her",
			"tell": "whenever she sits it comes round and sits against her at once; its eyes close slowly"},
	],
	"old_lady": [
		{"id": "pat", "do": "hello: she bends to her, a pat ('Hello, you'); a second hello soon after is a scratch under the chin",
			"tell": "on her bench (after lunch) or at her door she looks at the dog and smiles; the paw button shows"},
		{"id": "give", "do": "bring her a thing: she takes it from her mouth (hers: thanks and a heart; her lunch back: a laugh, no Tut tut; a worm: 'No thank you!')",
			"tell": "carrying anything near her she holds out her hand, palm up; the button shows a hand"},
		{"id": "trick", "do": "a biscuit for a trick: Sit, then Speak (a soft bark), then Up (a jump); three a day from her tin",
			"tell": "after a pat she takes a biscuit from her pinny and holds it up over the dog's nose and says the word"},
	],
}

## Her tricks, in turn (one biscuit each, three a day): what she asks, and how she holds it.
const TRICKS := [
	{"id": "sit", "say": "Sit!", "hold": "low"},
	{"id": "speak", "say": "Speak!", "hold": "ear"},
	{"id": "up", "say": "Up!", "hold": "high"},
]

## What she says to a thing brought to her (by its street_kind); "" = her own default.
const GIVE_LINES := {
	"lunch": ["Good dog... I think", "Oh, you!"],
	"carrot": ["For my soup? Ta!"],
	"boot": ["That's not mine!"],
	"worm": ["Oh! No thank you!"],
	"sock": ["Off my line, you!"],
	"fish": ["That's puss's, that is"],
	"slipper": ["My slipper! Thank you!"],
	"bone": ["Keep it, keep it"],
	"": ["For me? Thank you", "Well I never"],
}
