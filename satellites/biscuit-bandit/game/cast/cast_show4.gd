extends "res://cast/cast_show3.gd"
## The CAST lane's fourth show (brief 125, 5 Dec: EVERY FACE READS, WHATEVER ITS SKIN;
## sheets/cast-faces.png; not part of the game): the second show's midday light, sky and
## chase camera. A tone shot is ten people of ONE skin tone in a row four metres from the
## lens, the five moods twice: on the left in the sun, on the right under a porch with a
## dark wall behind (dark trousers against a dark wall). `_v1` builds them with sheet 3's
## faces (CastRig.face_v = 1) for OLD beside NEW; `_v2` with the mended ones. The shot
## answers with every face's points on the screen (skin, brows, eyes, mouth, hair, sky,
## trousers, wall) so test/cast-faces.py reads the real pixels. bbQuery("cast4", name).

const TONES := [
	# the four faces of sheet 3 (the darkest is darker than any tone the game uses)
	{"skin": Color(0.33, 0.21, 0.15), "hair": Color(0.08, 0.06, 0.05), "hair_style": "curly", "top": Color(0.85, 0.55, 0.2)},
	{"skin": Color(0.93, 0.78, 0.68), "hair": Color(0.55, 0.35, 0.2), "hair_style": "short", "top": Color(0.25, 0.4, 0.62)},
	{"skin": Color(0.6, 0.42, 0.3), "hair": Color(0.1, 0.07, 0.05), "hair_style": "bob", "top": Color(0.5, 0.65, 0.4), "bust": 0.6},
	{"skin": Color(0.42, 0.28, 0.2), "hair": Color(0.15, 0.1, 0.08), "hair_style": "bald", "top": Color(0.7, 0.3, 0.35), "build": 0.6},
	# the residents' tones: the child, the gardener, the baker; the old lady (white hair against the sky)
	{"skin": Color(0.55, 0.36, 0.25), "hair": Color(0.1, 0.07, 0.05), "hair_style": "curly", "top": Color(0.95, 0.8, 0.2)},
	{"skin": Color(0.95, 0.8, 0.7), "hair": Color(0.95, 0.94, 0.92), "hair_style": "bun", "top": Color(0.62, 0.5, 0.75), "age": "old"},
]
const MOODS5 := ["neutral", "happy", "cross", "surprised", "fond"]
const ROW_Z := -2.0
const WALL_Z := -3.3

func _ready() -> void:
	super._ready()
	Bridge.handle("cast4", func(a): return set_shot(str(a)))

## A point on the screen as (x - width / 2, y - height / 2) / height (the same at any
## window size: the lens keeps its height), so a headless run gives the browser's points.
func _px(v: Vector3) -> Array:
	var p := cam.unproject_position(v)
	var vs := get_viewport().get_visible_rect().size
	return [snappedf((p.x - vs.x * 0.5) / vs.y, 0.00001), snappedf((p.y - vs.y * 0.5) / vs.y, 0.00001)]

## Every point test/cast-faces.py needs (bone_global is the figure's own space: times
## the figure's global transform).
func _face_pts(p: CastPerson) -> Dictionary:
	var gt := p.global_transform
	var hg := gt * p.bone_global("head")
	var hr := p.hr
	var d := {}
	for b in ["brow_l", "brow_r", "eye_l", "eye_r", "mouth_c", "mouth_o", "mouth_l", "mouth_r"]:
		d[b] = _px(gt * p.bone_global(b).origin)
	d["skin_f"] = _px(hg * Vector3(0, 0.5 * hr, -0.66 * hr))
	d["skin_l"] = _px(hg * Vector3(-0.2 * hr, -0.32 * hr, -0.78 * hr))
	d["skin_r"] = _px(hg * Vector3(0.2 * hr, -0.32 * hr, -0.78 * hr))
	d["skin_g"] = _px(hg * Vector3(0, 0.16 * hr, -0.84 * hr))
	d["hair"] = _px(hg * Vector3(0, 0.95 * hr, 0))
	d["sky"] = _px(hg.origin + Vector3(0, 1.75 * hr, 0))
	var hp := gt * p.bone_global("hips").origin
	d["thigh"] = _px(hp + Vector3(-0.08, -0.25, 0))
	d["wall"] = _px(Vector3(hp.x + 0.25, 0.75, WALL_Z + 0.07))
	var c := _px(hg.origin)
	var up := _px(hg.origin + hg.basis.y.normalized() * hr)
	d["hr_h"] = snappedf(Vector2(c[0], c[1]).distance_to(Vector2(up[0], up[1])), 0.00001)   # the head's radius / screen height
	return d

func set_shot(name: String) -> Dictionary:
	if not name.begins_with("tone"):
		return super.set_shot(name)
	# "tone<k>_v<1|2>"
	var parts := name.substr(4).split("_v")
	var k := int(parts[0])
	var v := int(parts[1]) if parts.size() > 1 else 2
	if k < 0 or k >= TONES.size():
		return {"ok": false, "why": "no tone " + str(k)}
	_clear()
	shot = name
	_dog()
	# the porch: a roof over the right half (its shadow covers x > -0.2 at face height) and a dark wall
	_box(Vector3(3.4, 0.12, 4.0), Vector3(1.85, 2.45, -1.3), Color(0.45, 0.38, 0.33))
	_box(Vector3(3.4, 2.45, 0.12), Vector3(1.85, 1.22, WALL_Z), Color(0.3, 0.27, 0.25))
	var people := []
	CastRig.face_v = v
	for side in 2:
		for i in 5:
			var x := (-2.5 + 0.5 * i) if side == 0 else (0.5 + 0.5 * i)
			var sp: Dictionary = (TONES[k] as Dictionary).duplicate()
			var p := _plain(sp, Vector3(x, 0, ROW_Z), Vector3(0, 0, 2.0))
			p.set_mood(MOODS5[i])
			p.down_to_her = false
			p.auto_shadow = false
			people.append([p, MOODS5[i], "sun" if side == 0 else "shade"])
	CastRig.face_v = 2
	_step(150)
	_chase()
	var out := []
	for e in people:
		out.append({"mood": e[1], "light": e[2], "pts": _face_pts(e[0])})
	var vs := get_viewport().get_visible_rect().size
	return {"ok": true, "shot": name, "tone": k, "v": v, "skin": str((TONES[k] as Dictionary)["skin"]),
		"viewport": [vs.x, vs.y], "pts": "centred / height", "faces": out}

## Headless: `-- --points=tone0_v1,tone0_v2` sets the shots in that order (the same order
## as the browser run: the people's small random looks depend on it) and prints each
## answer as a line "POINTS <json>" (test/cast-faces.py --points merges them).
var _pts_q := []
var _pts_on := -1
func _process(dt: float) -> void:
	if _pts_on == -1:
		_pts_on = 0
		for a in OS.get_cmdline_user_args():
			if a.begins_with("--points="):
				_pts_q = a.substr(9).split(",")
				_pts_on = 1
	if _pts_on != 1:
		super._process(dt)
		return
	if _pts_q.is_empty():
		print("POINTS DONE")
		get_tree().quit()
		return
	var nm: String = _pts_q.pop_front()
	print("POINTS ", JSON.stringify(set_shot(nm)))
