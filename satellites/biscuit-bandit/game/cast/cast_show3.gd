extends "res://cast/cast_show2.gd"
## The CAST lane's third show (brief of 05:15 UTC 5 Dec, sheets/cast-3.png; not part of
## the game): the second show's light, sky and chase camera, and the new shots:
## the four friendship levels as three moments (0.4, 1.0, 1.8 s after she comes in
## range) for two people each, four faces at four metres in four moods (in sun and
## under a porch), the old lady's five poses on her bench, the cat asleep, a hand-over
## each way, the worst angle. bbQuery("cast3", name).

const SHOTS3 := ["lv_a", "lv_b", "lv_c", "faces_sun", "faces_shade", "bench_knit", "bench_look", "bench_pat", "bench_hand", "bench_up",
	"cat_sleep", "give_her", "take_a", "take_b", "worst3"]
const LV_T := {"lv_a": 24, "lv_b": 60, "lv_c": 108}

func _ready() -> void:
	super._ready()
	Bridge.handle("cast3", func(a): return set_shot(str(a)))

func _sdog(at := Vector3.ZERO, yaw := 0.0) -> Node3D:
	var d: Node3D = load("res://cast/show_dog.gd").new()
	d.name = "Dog"
	stage.add_child(d)
	d.position = at
	d.rotation.y = yaw
	dog = d.body
	CastRig.the_dog = d
	return d

func _bench(at: Vector3, yaw := 0.0) -> void:
	var b := _box(Vector3(1.5, 0.08, 0.42), at + Vector3(0, 0.43, 0), Color(0.55, 0.38, 0.24))
	b.rotation.y = yaw
	for sx in [-0.6, 0.6]:
		var l := _box(Vector3(0.08, 0.43, 0.36), at + Vector3(sx, 0.215, 0).rotated(Vector3.UP, yaw), Color(0.32, 0.3, 0.28))
		l.rotation.y = yaw
	var bk := _box(Vector3(1.5, 0.45, 0.06), at + Vector3(0, 0.72, -0.22).rotated(Vector3.UP, yaw), Color(0.55, 0.38, 0.24))     # behind her (she faces +z)
	bk.rotation.y = yaw

func _plain(spec: Dictionary, at: Vector3, face) -> CastPerson:
	var p := CastPerson.new(spec)
	p.react_near = false
	return _add(p, at, face) as CastPerson

func _step(n: int) -> void:
	super._step(n)
	for f in figs:
		(f as CastRig).shadow_by_distance()

func set_shot(name: String) -> Dictionary:
	if not (name in SHOTS3):
		return super.set_shot(name)
	_clear()
	shot = name
	match name:
		"lv_a", "lv_b", "lv_c":
			_dog()
			for lv in 4:
				var cx := -2.3 + 1.55 * lv
				var pm := _res("postman", Vector3(cx - 0.33, 0, -3.2), Vector3(0, 0, 0))
				var ol := _res("old_lady", Vector3(cx + 0.33, 0, -3.2), Vector3(0, 0, 0))
				pm.set_friend(lv)
				ol.set_friend(lv)
			_step(int(LV_T[name]))
			_chase()
		"faces_sun", "faces_shade":
			_dog()
			if name == "faces_shade":
				_box(Vector3(5.0, 0.12, 2.4), Vector3(0, 2.5, -2.4), Color(0.5, 0.42, 0.36))
				_box(Vector3(5.0, 2.5, 0.12), Vector3(0, 1.25, -3.6), Color(0.78, 0.7, 0.6))
			var looks := [
				[{"skin": Color(0.33, 0.21, 0.15), "hair": Color(0.08, 0.06, 0.05), "hair_style": "curly", "top": Color(0.85, 0.55, 0.2)}, "happy"],
				[{"skin": Color(0.93, 0.78, 0.68), "hair": Color(0.55, 0.35, 0.2), "hair_style": "short", "top": Color(0.25, 0.4, 0.62)}, "cross"],
				[{"skin": Color(0.6, 0.42, 0.3), "hair": Color(0.1, 0.07, 0.05), "hair_style": "bob", "top": Color(0.5, 0.65, 0.4), "bust": 0.6}, "surprised"],
				[{"skin": Color(0.42, 0.28, 0.2), "hair": Color(0.15, 0.1, 0.08), "hair_style": "bald", "top": Color(0.7, 0.3, 0.35), "build": 0.6}, "fond"],
			]
			for i in 4:
				var p := _plain(looks[i][0], Vector3(-1.2 + 0.8 * i, 0, -2.0), Vector3(0, 0, 0))
				p.set_mood(looks[i][1])
				p.down_to_her = false
			_step(150)
			_chase()
		"bench_knit", "bench_look", "bench_pat", "bench_hand", "bench_up":
			var d := _sdog(Vector3(0, 0, 0))
			_bench(Vector3(0, 0, -1.55), 0.0)
			var ol := _res("old_lady", Vector3(0, 0, -1.6), Vector3(0, 0, 0))
			ol.set_pose("sit")
			ol.set_channels({"seat": 0.47})
			ol.set_friend(2)
			ol.react_near = false
			match name:
				"bench_knit":
					d.position = Vector3(0.55, 0, 0.6)
					ol.down_to_her = false
					ol.set_knitting(true)
					_step(150)
				"bench_look":
					d.position = Vector3(0.55, 0, 0.2)
					ol.down_to_her = false
					ol.set_mood("fond")
					_step(150)
				"bench_pat":
					d.position = Vector3(0.0, 0, -0.75)
					_step(60)
					ol.on_dog_hello(d)
					_step(80)
				"bench_hand":
					d.position = Vector3(0.35, 0, -0.75)
					_step(60)
					ol.act("take", 0.0, CastRig.dog_mouth_of(d))
					_step(60)
				"bench_up":
					d.position = Vector3(0.35, 0, -0.55)
					_step(60)
					ol.act("treat_up", 0.0, CastRig.dog_head_of(d))
					_step(72)
			# the player stands a little to her side, so the dog's own body does not hide her
			_chase(d.position + Vector3(0.35, 0, 0.0))
		"cat_sleep":
			_dog()
			var c := _add(CastCat.new(0), Vector3(0.75, 0, -1.25), PI * 0.3) as CastCat
			c.set_pose("curl")
			c.set_mood("sleepy")
			_step(240)
			_chase()
		"give_her":
			var d := _sdog(Vector3(0, 0, 0))
			var ol := _res("old_lady", Vector3(0.05, 0, -1.25), Vector3(0, 0, 0))
			_step(30)
			ol.on_dog_hello(d)
			var n := 0
			while n < 400 and not (ol.hello_step == "own" and ol._hello_t > 1.0):
				_step(1)
				n += 1
			_cam(Vector3(-1.9, 0.75, -0.45), Vector3(0.0, 0.55, -0.6), 52.0)
		"take_a", "take_b":
			var d := _sdog(Vector3(0, 0, 0))
			d.hold_loaf()
			var pm := _res("postman", Vector3(0.05, 0, -1.1), Vector3(0, 0, 0))
			_step(20)
			d.give_at = pm.global_position
			_step(55 if name == "take_a" else 120)
			_cam(Vector3(-1.9, 0.8, -0.3), Vector3(0.0, 0.6, -0.55), 52.0)
		"worst3":
			# the worst on purpose: low and behind her on the bench, knitting (the skirt over the seat)
			_dog(Vector3(1.2, 0, 0.8))
			_bench(Vector3(0, 0, -1.55), 0.0)
			var ol := _res("old_lady", Vector3(0, 0, -1.6), Vector3(0, 0, 0))
			ol.set_pose("sit")
			ol.set_channels({"seat": 0.47})
			ol.set_knitting(true)
			ol.down_to_her = false
			_step(150)
			_cam(Vector3(-0.9, 0.35, -2.9), Vector3(0.0, 0.6, -1.5), 58.0)
	return {"ok": true, "shot": name}

## Headless check: `-- --cycle3` sets every new shot in turn and prints its counts.
var _cyc3 := -1
func _process(dt: float) -> void:
	if _cyc3 == -1:
		_cyc3 = 0 if "--cycle3" in OS.get_cmdline_user_args() else -2
	if _cyc3 < 0:
		super._process(dt)
		return
	if Engine.get_process_frames() % 3 == 0:
		if _cyc3 >= SHOTS3.size():
			print("CYCLE DONE")
			get_tree().quit()
			return
		var r := set_shot(SHOTS3[_cyc3])
		print("SHOT ", SHOTS3[_cyc3], " ", JSON.stringify(r), " ", JSON.stringify(info()).left(200))
		_cyc3 += 1
