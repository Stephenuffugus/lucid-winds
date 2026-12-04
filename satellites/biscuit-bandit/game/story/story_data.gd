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
			{"id": "lead", "say": "Walk the cat to her front step",
				"say_turn": {"small_plate": "A plate on the step for you"},
				"until": ["lady_out", "lunch_taken", "treat_eaten"], "enter": ["mark_step"]},
			{"id": "take", "say": "In by the window. Take her lunch",
				"say_turn": {"flap": "In by the cat flap. Take her lunch", "small_plate": "In by the cat flap, or the plate on the step"},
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
			{"id": "seek", "say": "Find the cat. Sniff for it", "say_turn": {"high": "Find the cat. Sniff, and look up", "turned": "Keep still. Shh..."},
				"until": ["hs_won"], "back_if": ["hs_between", "hs_off"], "back_to": "count"},
		],
		"fail_if": [], "fail_to": "ask",
		"on_done": "hs_done",
	},
}

const RESIDENTS := {
	"cat": {
		"who": "the cat", "rests": "wall",
		"raise": {"quiet": {"min": 1}, "sit": {"min": 2}, "fish": {"min": 3}, "hide": {"min": 3}},
		"lower": {},
		"levels": ["runs from a run or a bark", "lets you come near slowly", "comes to a soft bark and follows you",
			"follows at once and waits longer on her step"],
	},
	"old_lady": {
		"who": "the old lady", "rests": "table",
		"raise": {"pat": {"add": 1}, "wool": {"add": 1}, "glove": {"add": 1}},
		"lower": {"caught": {"sub": 1}, "big_plate": {"sub": 1}},
		"levels": ["shoos you off the sill", "shoos you, kindly, by your look", "pats you on the sill instead",
			"pats you and waves from her chair"],
	},
}

const LEVEL_WORDS := ["stranger", "knows you", "friend", "best friend"]
