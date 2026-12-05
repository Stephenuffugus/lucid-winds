class_name CastWords
## EVERY WORD THE CAST SAYS (CAST lane, step 10, brief 116 item 6), in ONE table, for the
## STORY lane: a bubble holds FOUR WORDS AT MOST (rule `words_short`) and always comes with
## the person's own sound (`sound(role, what)`: the id the SOUND lane gives a file; the
## person emits it on its `voice` signal). The owner has not said whether people speak
## words (question 5): the plan's recommendation is a few words plus the sound, so the
## other answer costs one line: `WORDS_ON = false` keeps the sounds and shows no bubble.
## No name for anyone: roles only.

const WORDS_ON := true

const LINES := {
	"old_lady": {"call": "Yoo-hoo, sweetheart!", "tut_tut": "Tut tut!", "shoo_kind": "Go on, you.", "gasp": "Well I never!", "laugh": "Oh, you!",
		"hello": "Hello, you.", "shoo": "Shoo, shoo!", "call_cat": "Puss, puss!", "thanks": "Thank you, dear.", "biscuit": "A biscuit, dear?"},
	"postman": {"call": "There she is!", "hello": "Morning!", "tut_tut": "Oi! My letters!", "gasp": "My letters!", "laugh": "Ha! Good dog.",
		"catch": "Catch!", "thanks": "Ta very much."},
	"child": {"call": "Doggy! Over here!", "hello": "Hello, dog!", "tut_tut": "Hey! Naughty!", "gasp": "My ball!", "laugh": "Hee hee!",
		"catch": "Fetch!", "thanks": "Good dog!"},
	"gardener": {"call": "Ahoy there, pal!", "hello": "Hmph. Good dog.", "tut_tut": "Hmph! Off!", "gasp": "My marrow!", "laugh": "Ho ho!",
		"thanks": "Hmph. Thank you."},
	"baker": {"call": "Look who it is!", "hello": "Hello, trouble.", "tut_tut": "Shoo, you!", "gasp": "Not again!", "laugh": "Oh, go on.",
		"thanks": "Good dog!"},
	"anyone": {"call": "Hello there!", "hello": "Hello!", "tut_tut": "Tut tut!", "shoo_kind": "Go on.", "gasp": "Oh!", "laugh": "Ha ha!",
		"thanks": "Thank you!"},
}

## The line a role says for a beat ("" if none, or if words are off).
static func say(role: String, what: String) -> String:
	if not WORDS_ON:
		return ""
	var r: Dictionary = LINES.get(role, {})
	if r.has(what):
		return str(r[what])
	return str((LINES["anyone"] as Dictionary).get(what, ""))

## The sound that goes with it: "<role>.<what>" (the SOUND lane's table maps it to a file;
## until a file exists the person's own sound for the role is the fallback).
static func sound(role: String, what: String) -> String:
	return (role if role != "" else "anyone") + "." + what

static func word_count(line: String) -> int:
	var n := 0
	for w in line.strip_edges().split(" ", false):
		if w.strip_edges() != "":
			n += 1
	return n
