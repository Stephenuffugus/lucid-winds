class_name StorySave
extends RefCounted
## What the story keeps between visits (STORY lane): missions done, the turn
## reached, friendship levels, who has been met, and today's kind acts. ONE
## small JSON file in user:// (the browser keeps it in its own storage).
## A version step guards it: an unknown or older file is read field by field.

const PATH := "user://story.json"
const V := 1

var data := {}

func _init() -> void:
	data = blank()

static func blank() -> Dictionary:
	return {"v": V, "missions": {}, "friends": {}, "met": [], "today": {}}

func load_file() -> void:
	data = blank()
	if not FileAccess.file_exists(PATH):
		return
	var f := FileAccess.open(PATH, FileAccess.READ)
	if f == null:
		return
	var d = JSON.parse_string(f.get_as_text())
	if d is Dictionary:
		for k in ["missions", "friends", "today"]:
			if d.get(k) is Dictionary:
				data[k] = d[k]
		if d.get("met") is Array:
			data["met"] = d["met"]

func save() -> void:
	var f := FileAccess.open(PATH, FileAccess.WRITE)
	if f:
		f.store_string(JSON.stringify(data))

func clear() -> void:
	data = blank()
	if FileAccess.file_exists(PATH):
		DirAccess.remove_absolute(ProjectSettings.globalize_path(PATH))

func mission(id: String) -> Dictionary:
	if not (data["missions"] as Dictionary).has(id):
		data["missions"][id] = {"done": 0, "done_at": 0.0, "active": false}
	return data["missions"][id]

func level(who: String) -> int:
	return int(data["friends"].get(who, 0))

func set_level(who: String, n: int) -> void:
	data["friends"][who] = clampi(n, 0, 3)
