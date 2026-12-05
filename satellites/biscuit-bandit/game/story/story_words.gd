class_name StoryWords
extends RefCounted
## EVERY WORD THE PLAYER READS from the story (STORY lane, step 10): the goal line and the bubbles,
## in ONE table. The owner has not answered "words or sounds?"; the designer's recommendation is
## built: a few words in a bubble, FOUR AT MOST, with the person's own sound; the goal line and the
## buttons are words. "Sounds only" costs ONE line: BUBBLES = false (every bubble stays silent, the
## sounds still play; the goal line stays).

static var BUBBLES := true

## THE GOAL LINE: six words at most, each with a small picture (drawn by story_ui.gd).
## Every line before the steal names the evening's prize (her sausages), so a player knows it in
## thirty seconds whichever way they go.
const GOAL := {
	"wake": ["Sniff... sausages next door!", "nose"],
	"out": ["Out the gate. Sausages next door!", "gate"],
	"out_door": ["Out the door. Sausages next door!", "door"],
	"hello": ["Two hellos, then the sausages!", "wave"],
	"cat": ["Sit quietly by the cat", "cat"],
	"lead": ["Walk the cat to her door", "door"],
	"take": ["In her window! Take the sausages", "window"],
	"take_flap": ["Cat flap! Take the sausages", "window"],
	"take_in": ["Paw the plate! Take the sausages", "sausage"],
	"take_butt": ["Jump up crate, butt, sill!", "window"],
	"take_crate": ["Jump! Onto the water butt", "window"],
	"take_sill": ["Now jump up to her sill!", "window"],
	"cat_sit": ["Now sit, and wait quietly", "cat"],
	"cat_away": ["Slowly! The cat comes back", "cat"],
	"away": ["Sneak home with them!", "home"],
	"got_away": ["Got away! Yum!", "sausage"],
	"tut": ["Oops! Tut tut!", "hand"],
	"home": ["Back to your basket. Nap!", "basket"],
	"nap": ["Zzz. Sweet dreams", "moon"],
	"free_morning": ["Morning! Say hello round about", "sun"],
	"free_midday": ["Sunny! Find a friend to play", "sun"],
	"free_evening": ["Evening! Sausages at her window?", "window"],
	"free_night": ["Lamps lit. Nap till morning", "moon"],
}

static func goal(id: String) -> String:
	if id.begins_with("m:"):
		return id.substr(2)                     # a mission's own step line (StoryData.MISSIONS "say"), six words at most
	return str(GOAL.get(id, GOAL["out"])[0])

static func goal_pic(id: String) -> String:
	if id.begins_with("m:"):
		return "wave"
	return str(GOAL.get(id, GOAL["out"])[1])

static func words(text: String) -> int:
	var n := 0
	for w in text.strip_edges().split(" ", false):
		if w.strip_edges() != "" and w != "...":
			n += 1
	return n

## THE BUBBLES: every line a person or the cat says in the story's files, as the code says it (the key)
## and as the player reads it (the value). Change a word HERE. Four words at most (rule ev_words).
## Every say() of the old lady, the cat and the child passes through t(); a line not in the table
## shows as written (and the rule lists it).
const SAY := {
	"Off you get, you": "Off you get, you",
	"Got my ball?": "Got my ball?",
	"Oh! Hello, puss": "Oh! Hello, puss",
	"Oh! Hello, you": "Oh! Hello, you",
	"Ah ah ah...": "Ah ah ah...",
	"Aren't you soft": "Aren't you soft",
	"Both! Clever dog": "Both! Clever dog",
	"Can you get it?": "Can you get it?",
	"Catch!": "Catch!",
	"Clever thing!": "Clever thing!",
	"Come back here!": "Come back here!",
	"Ek ek ek": "Ek ek ek",
	"Ek ek!": "Ek ek!",
	"Fetch!": "Fetch!",
	"For my soup? Ta!": "For my soup? Ta!",
	"Go on!": "Go on!",
	"Good dog": "Good dog",
	"Good dog!": "Good dog!",
	"Good dog! Again tomorrow?": "Good dog! Again tomorrow?",
	"Good dog! Bring it!": "Good dog! Bring it!",
	"Good dog... I think": "Good dog... I think",
	"Ha ha": "Ha ha",
	"Ha ha! Bless you": "Ha ha! Bless you",
	"Ha ha, you": "Ha ha, you",
	"Ha! It suits you": "Ha! It suits you",
	"Ha! Serves you right": "Ha! Serves you right",
	"Ha! They got you!": "Ha! They got you!",
	"Ha! What now, then?": "Ha! What now, then?",
	"Hello, puss": "Hello, puss",
	"Hello, puss?": "Hello, puss?",
	"Hello, you": "Hello, you",
	"Hello?": "Hello?",
	"Hello? Who's there?": "Hello? Who's there?",
	"Hey! My ball!": "Hey! My ball!",
	"Hiss": "Hiss",
	"I can see you!": "I can see you!",
	"I know it's you!": "I know it's you!",
	"I'll have it then": "I'll have it then",
	"Is that my sheet?!": "Is that my sheet?!",
	"Is that you AGAIN?": "Is that you AGAIN?",
	"It went over there!": "It went over there!",
	"Keep it, keep it": "Keep it, keep it",
	"Last one!": "Last one!",
	"Leave my birds be!": "Leave my birds be!",
	"Look at you two!": "Look at you two!",
	"Lovely day for it": "Lovely day for it",
	"Mew": "Mew",
	"Mew!": "Mew!",
	"Mew?": "Mew?",
	"Mrr?": "Mrr?",
	"Mrrow": "Mrrow",
	"Mrrow!": "Mrrow!",
	"Mrrp": "Mrrp",
	"Mrrp!": "Mrrp!",
	"Mrrp?": "Mrrp?",
	"My ball! Thank you!": "My ball! Thank you!",
	"My ball's over there!": "My ball's over there!",
	"My carrots!": "My carrots!",
	"My glove! Thank you!": "My glove! Thank you!",
	"My glove? How odd!": "My glove? How odd!",
	"My hat! Clever dog!": "My hat! Clever dog!",
	"My pegs!": "My pegs!",
	"My roses!": "My roses!",
	"My slipper! Thank you!": "My slipper! Thank you!",
	"My trowel! Good dog!": "My trowel! Good dog!",
	"My trowel's back!": "My trowel's back!",
	"My wool!": "My wool!",
	"Neat as a pin!": "Neat as a pin!",
	"Not so brave now!": "Not so brave now!",
	"Not the other one!": "Not the other one!",
	"Off my line, you!": "Off my line, you!",
	"Oh no! My ball!": "Oh no! My ball!",
	"Oh!": "Oh!",
	"Oh! No thank you!": "Oh! No thank you!",
	"Oh, my can!": "Oh, my can!",
	"Oh, you": "Oh, you",
	"Oh, you silly thing!": "Oh, you silly thing!",
	"Oh, you!": "Oh, you!",
	"Oh. Never mind": "Oh. Never mind",
	"Ooh, my hat!": "Ooh, my hat!",
	"Ooh, you like that": "Ooh, you like that",
	"Please?": "Please?",
	"Prrp": "Prrp",
	"Prrt": "Prrt",
	"Prrt!": "Prrt!",
	"Prrt! Prrt!": "Prrt! Prrt!",
	"Purr": "Purr",
	"Ready or not!": "Ready or not!",
	"Shoo, shoo": "Shoo, shoo",
	"Sit!": "Sit!",
	"So THAT'S my boot!": "So THAT'S my boot!",
	"Speak!": "Speak!",
	"Thank you, dear": "Thank you, dear",
	"That's for my roses!": "That's for my roses!",
	"That's for the birds!": "That's for the birds!",
	"That's not mine!": "That's not mine!",
	"That's puss's, that is": "That's puss's, that is",
	"There you are": "There you are",
	"There's a good dog": "There's a good dog",
	"There's hardly any left!": "There's hardly any left!",
	"There, there": "There, there",
	"Tut tut": "Tut tut",
	"Up!": "Up!",
	"Well I never": "Well I never",
	"Well I never!": "Well I never!",
	"Well, aren't you clever": "Well, aren't you clever",
	"Well, hello": "Well, hello",
	"What a racket!": "What a racket!",
	"Who's a lovely puss": "Who's a lovely puss",
	"Who's a soft one": "Who's a soft one",
	"Who's at my hose?": "Who's at my hose?",
	"Who's there?": "Who's there?",
	"Zz": "Zz",
}

static var missing: Array = []

static func t(text: String) -> String:
	if SAY.has(text):
		return str(SAY[text])
	if not missing.has(text) and missing.size() < 40:
		missing.append(text)
	return text

## ONE TABLE (brief 131): the CAST lane's lines (cast/words.gd, CastWords.LINES: what each role says at
## each beat, the bubble of its `perform`) are this table's second half. `all_lines()` is every line a
## player can read, the story's and the cast's; the rule ev_words holds them all to four words. The meal
## has one name on both sides: her SAUSAGES (the CAST lane's supper is sausages and mash; every goal line
## names the sausages). The switch for "sounds only" is BUBBLES here and CastWords.WORDS_ON there (a const
## of the CAST lane's: asked to read this one).
static func cast_lines() -> Array:
	var out := []
	if not ResourceLoader.exists("res://cast/words.gd"):
		return out
	var cw = load("res://cast/words.gd")
	var L = cw.get("LINES") if cw != null else null
	if not (L is Dictionary):
		L = cw.LINES
	for role in L:
		for what in L[role]:
			out.append([str(role), str(what), str(L[role][what])])
	return out

static func all_lines() -> Array:
	var out := []
	for k in SAY:
		out.append(str(SAY[k]))
	for r in cast_lines():
		out.append(str(r[2]))
	return out

## A line of the cast's own, through the one table (empty when bubbles are off).
static func cast_say(role: String, what: String) -> String:
	if not BUBBLES:
		return ""
	for r in cast_lines():
		if r[0] == role and r[1] == what:
			return str(r[2])
	return ""

