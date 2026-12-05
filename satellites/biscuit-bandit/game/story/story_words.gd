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
	"hello": ["Two hellos, then the sausages!", "wave"],
	"cat": ["Sit quietly by the cat", "cat"],
	"lead": ["Walk the cat to her door", "door"],
	"take": ["In her window! Take the sausages", "window"],
	"take_flap": ["Cat flap! Take the sausages", "window"],
	"take_in": ["Paw the plate! Take the sausages", "sausage"],
	"away": ["Sneak home with them!", "home"],
	"got_away": ["Got away! Yum!", "sausage"],
	"tut": ["Oops! Tut tut...", "hand"],
	"home": ["Back to your basket. Nap!", "basket"],
	"nap": ["Zzz...", "moon"],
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
