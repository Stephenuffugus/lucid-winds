class_name StorySave
extends RefCounted
## What the story keeps between visits (STORY lane): missions done, the turn
## reached, friendship levels, who has been met, and today's kind acts. ONE
## small JSON file in user:// (the browser keeps it in its own storage).
## A version step guards it: an unknown or older file is read field by field.
## On the web the same text is mirrored in the page's localStorage (key below):
## in headless Chrome the user:// file did not survive a page load (4 Dec), and
## localStorage is how the studio's other games keep their saves.

const PATH := "user://story.json"
const V := 2                     # step 10: the evening, the clock, where she stands (a v1 file starts fresh, quietly)
const WEB_KEY := "bb_story_v1"

var data := {}

func _init() -> void:
	data = blank()

static func blank() -> Dictionary:
	return {"v": V, "missions": {}, "friends": {}, "met": [], "today": {}}

func load_file() -> void:
	data = blank()
	var text := ""
	if OS.has_feature("web"):
		var w = JavaScriptBridge.eval("(function(){try{return localStorage.getItem('%s')||''}catch(e){return ''}})()" % WEB_KEY, true)
		if w is String:
			text = w
	if text == "" and FileAccess.file_exists(PATH):
		var f := FileAccess.open(PATH, FileAccess.READ)
		if f:
			text = f.get_as_text()
	if text == "":
		return
	var d = JSON.parse_string(text)
	if not (d is Dictionary) or int(d.get("v", 0)) != V:
		return                            # an older build's save (or a broken one): start fresh, quietly
	for k in ["missions", "friends", "today", "evening"]:
		if d.get(k) is Dictionary:
			data[k] = d[k]
	if d.get("met") is Array:
		data["met"] = d["met"]
	for k in ["glance_seen"]:
		if d.has(k):
			data[k] = d[k]

func save() -> void:
	var text := JSON.stringify(data)
	var f := FileAccess.open(PATH, FileAccess.WRITE)
	if f:
		f.store_string(text)
	if OS.has_feature("web"):
		JavaScriptBridge.eval("try{localStorage.setItem('%s', %s)}catch(e){}" % [WEB_KEY, JSON.stringify(text)], true)

func clear() -> void:
	data = blank()
	if FileAccess.file_exists(PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(PATH))
	if OS.has_feature("web"):
		JavaScriptBridge.eval("try{localStorage.removeItem('%s')}catch(e){}" % WEB_KEY, true)

## THE TITLE'S ONE CALL (WORLD lane): "has_save" -> bool (Continue shows only then), "fresh" -> the
## save is wiped (Play with a save asks once, then this), "continue" -> nothing to do (the corner
## loads the save by itself). Static: the title needs no corner in the tree.
static func title(cmd: String) -> Variant:
	match cmd:
		"has_save":
			var s := StorySave.new()
			s.load_file()
			return not (s.data.get("evening", {}) as Dictionary).is_empty()
		"fresh":
			StorySave.new().clear()
			return true
	return true

func mission(id: String) -> Dictionary:
	if not (data["missions"] as Dictionary).has(id):
		data["missions"][id] = {"done": 0, "done_at": 0.0, "active": false}
	return data["missions"][id]

func level(who: String) -> int:
	return int(data["friends"].get(who, 0))

func set_level(who: String, n: int) -> void:
	data["friends"][who] = clampi(n, 0, 3)
