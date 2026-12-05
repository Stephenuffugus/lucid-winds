extends "res://cast/cast_show5.gd"
## The CAST lane's sixth show (brief 137, not part of the game): the pictures of sheets/cast-far.png from
## the PLAYER'S camera (show 5's chase lens, HOME, the WORLD lane's light): the near and far builds side
## by side at 5, 12, 20 and 40 m (FULL | OLD | NEW), the moment a build changes (three frames), five
## friends coming to her (rounds.gather, six frames), a hail at 12 m and at 6 m, her gate at second one
## (people step out of her lens; OLD without), the old lady at night OLD and NEW, and a worst angle.
## bbQuery("cast6", name). Figures here are stepped by hand (process off), so each step also runs what
## their own _process would: the build by distance, the step out of the lens, the walking speed.

func _ready() -> void:
	super._ready()
	Bridge.handle("cast6", func(a): return set_shot6(str(a)))

var _last_pos := {}
var _lens_on := true
func _step(n: int) -> void:
	for i in n:
		super._step(1)
		for f in figs:
			var c: CastRig = f
			if not is_instance_valid(c):
				continue
			var id := c.get_instance_id()
			var p := c.global_position
			if _last_pos.has(id):
				var v := Vector2(p.x - _last_pos[id].x, p.z - _last_pos[id].z).length() / DT
				c.speed = lerpf(c.speed, v, 0.3)
				c._own_v = lerpf(c._own_v, v, 0.3)
			_last_pos[id] = p
			if c.auto_build:
				c.build_by_distance()
			if _lens_on and i % 15 == 0:
				c.lens_check()
			c._aside_step(DT)

func _clear() -> void:
	super._clear()
	_last_pos = {}
	_lens_on = true

func _out(name: String) -> Dictionary:
	var o := {"ok": true, "shot": name, "lens": [snappedf(cam.global_position.x, 0.01), snappedf(cam.global_position.y, 0.01), snappedf(cam.global_position.z, 0.01)]}
	var t := 0
	for f in figs:
		if is_instance_valid(f) and (f as Node3D).is_visible_in_tree():
			t += (f as CastRig).tris_now()
	o["cast_tris"] = t
	return o

const STREET := Vector3(17.0, -0.12, 6.6)     # along the road toward the green (show 5's far shots)
var _walk: Dictionary = {}

func set_shot6(name: String) -> Dictionary:
	if name.begins_with("far_"):
		return _far_side(float(name.split("_")[1]))
	if name.begins_with("switch_"):
		return _switch(name)
	if name.begins_with("gather_"):
		return _gather(name)
	if name.begins_with("hail_"):
		return _hail(name)
	if name.begins_with("gate_"):
		return _gate(name)
	if name.begins_with("lady_nt"):
		return _lady_night(name)
	if name == "worst_far":
		return _worst()
	return set_shot(name)

## FULL | OLD | NEW: three copies of the postman (tall, a cap: the hardest to make cheap) d metres from
## the lens, 0.9 m apart: the full build; what the old code drew there (its ~900 build beyond 8 m from
## the dog); what the game draws now.
func _far_side(d: float) -> Dictionary:
	_clear()
	_light("evening")
	var yaw := PI * 0.5
	_the_dog(STREET, yaw)
	_chase_yaw(STREET, yaw)
	var lens := cam.global_position
	var x := lens.x - d
	var spec: Dictionary = (CastResidents.ROLES["postman"]["spec"] as Dictionary).duplicate(true)
	var made := []
	for k in 3:
		var p: CastPerson
		var dog_d := d - 2.0
		if k == 1 and dog_d > 8.0:
			var s2 := spec.duplicate(true)
			s2["lod"] = 1
			p = CastPerson.new(s2)
			_add(p, Vector3(x, -0.12, STREET.z - 0.9 + 0.9 * k), Vector3(lens.x, 0, STREET.z - 0.9 + 0.9 * k), "blob")
		else:
			p = _res("postman", Vector3(x, -0.12, STREET.z - 0.9 + 0.9 * k), Vector3(lens.x, 0, STREET.z - 0.9 + 0.9 * k))
			p.set_shadow("blob")
		p.auto_build = false
		p.lens_courtesy = false
		p.react_near = false
		made.append(p)
	_step(20)
	(made[0] as CastPerson).set_build(0)
	(made[2] as CastPerson).set_build((made[2] as CastPerson).want_build(cam.global_position.distance_to((made[2] as Node3D).global_position), 0))
	_step(2)
	_aim_rim()
	var o := _out("far_%d" % int(d))
	o["tris_full_old_new"] = [(made[0] as CastRig).tris_now(), (made[1] as CastRig).tris_now(), (made[2] as CastRig).tris_now()]
	o["lens_m"] = snappedf(cam.global_position.distance_to((made[2] as Node3D).global_position), 0.1)
	return o

## The moment a build changes: the old lady ahead as the dog trots in (the player's camera with her):
## a: 9.7 m from the lens (the far build), b: 9.3 m (just changed), c: 8.9 m.
func _switch(name: String) -> Dictionary:
	var k := name.substr(7)
	var want: float = {"a": 9.7, "b": 9.3, "c": 8.9}.get(k, 9.7)
	var yaw := PI * 0.5
	if k == "a" or sdog == null or not _walk.has("lady"):
		_clear()
		_light("evening")
		var x := STREET.x - 12.0
		var p := _res("old_lady", Vector3(x, -0.12, STREET.z - 1.4), Vector3(STREET.x, 0, STREET.z - 1.4))   # beside the dog's head, not behind it
		p.react_near = false
		p.lens_courtesy = false
		p.set_shadow("blob")
		_walk = {"lady": p}
		_the_dog(STREET, yaw)
		_chase_yaw(STREET, yaw)
		_step(10)
	var lady: CastPerson = _walk["lady"]
	var guard := 0
	while cam.global_position.distance_to(lady.global_position) > want and guard < 400:
		sdog.position.x -= 2.0 / 60.0
		_chase_yaw(sdog.position, yaw)
		_step(1)
		guard += 1
	_aim_rim()
	var o := _out(name)
	o["lady_lens_m"] = snappedf(cam.global_position.distance_to(lady.global_position), 0.01)
	o["lady_build"] = lady.build_level
	o["lady_tris"] = lady.tris_now()
	o["changes"] = lady.build_log
	return o

## Five friends come to her (rounds.gather): from where each one was at evening, one after another,
## each at their own pace; frames at 1.5, 3.5, 6, 9, 13 and 18 s.
const GATHER_T := [1.5, 3.5, 6.0, 9.0, 13.0, 18.0]
var _g_t := 0.0
func _gather(name: String) -> Dictionary:
	var k := int(name.substr(7))
	var her := Vector3(6.2, -0.12, 6.9)
	var yaw := PI * 0.5 + 0.35
	if k == 0 or rounds == null:
		_clear()
		_light("evening")
		_street("evening")
		for role in rounds.members:
			(rounds.members[role] as CastRig).set_shadow("blob")
		_the_dog(her, yaw)
		_chase_yaw(her, yaw, 2.4, -11.0)
		_step(5)
		var fw := Vector3(-sin(yaw), 0, -cos(yaw))
		_walk = {"places": rounds.gather(her, fw, ["old_lady", "postman", "child", "gardener", "baker"])}
		_g_t = 0.0
	var until := float(GATHER_T[clampi(k, 0, GATHER_T.size() - 1)])
	while _g_t < until:
		_step(1)
		_g_t += DT
	_chase_yaw(her, yaw, 2.4, -11.0)
	_aim_rim()
	var o := _out(name)
	o["t_s"] = snappedf(_g_t, 0.1)
	var where := {}
	for role in ["old_lady", "postman", "child", "gardener", "baker"]:
		var f: Node3D = rounds.members[role]
		where[role] = [snappedf(f.global_position.distance_to(her), 0.1), rounds.walking(role), snappedf((f as CastPerson).phase, 0.01)]
	o["m_from_her_walking_phase"] = where
	return o

## A best friend's hail: "hail_12" one best friend 12 m from the lens (the arm, no words: the "hail_far"
## sound); "hail_6" three best friends side by side 6 to 7 m from the lens: ONE calls (words), two wave.
func _hail(name: String) -> Dictionary:
	_clear()
	_light("evening")
	var yaw := PI * 0.5
	var far := name == "hail_12"
	var roles := ["old_lady"] if far else ["postman", "old_lady", "child"]
	var x0 := STREET.x - (10.0 if far else 5.6)
	var ps := []
	CastPerson.hail_speaker = null
	for i in roles.size():
		var p := _res(roles[i], Vector3(x0, -0.12, STREET.z - 1.0 + 1.0 * i), Vector3(STREET.x + 3.0, 0, STREET.z))
		p.set_friend(3)
		p.react_near = true
		p.lens_courtesy = false
		p.set_shadow("blob")
		ps.append(p)
	_the_dog(STREET, yaw)
	_chase_yaw(STREET, yaw)
	var guard := 0
	while guard < 200 and not ps.any(func(p): return p.performing == "hail"):
		_step(1)
		guard += 1
	var lead = null
	for p in ps:
		if p.performing == "hail" and not p.hail_quiet:
			lead = p
	# into the call: the words' window (k 0.06 to 0.5) for the near one, the arm high for the far one
	_step(int(4.2 * 60.0 * (0.25 if not far else 0.3)))
	_aim_rim()
	var o := _out(name)
	var who := {}
	for p in ps:
		who[str(p.role)] = {"hailing": p.performing == "hail", "quiet": p.hail_quiet, "bubble": str(p.bubble.get("text")) if p.bubble != null and p.bubble.visible and not bool(p.bubble.get("blocked")) else "",
			"lens_m": snappedf(cam.global_position.distance_to(p.global_position), 0.1)}
	o["friends"] = who
	return o

## Her gate at second one (TOWN's view "her_gate": home (8.3, 1.9) facing (0.1, 1)), the evening rounds
## settled; "gate_new" with the step out of her lens, "gate_old" without it.
func _gate(name: String) -> Dictionary:
	_clear()
	_lens_on = name != "gate_old"
	_light("evening")
	_street("evening")
	for role in rounds.members:
		var f: CastRig = rounds.members[role]
		f.lens_courtesy = _lens_on
	var at := Vector3(8.3, 0.0, 1.9)
	var yaw := atan2(-0.1, -1.0)
	_the_dog(at, yaw)
	_chase_yaw(at, yaw)
	_step(60)
	_chase_yaw(at, yaw)
	_aim_rim()
	var o := _out(name)
	var stepped := {}
	for role in rounds.members:
		var f: CastRig = rounds.members[role]
		if f.aside != Vector3.ZERO:
			stepped[role] = snappedf(f.aside.length(), 0.01)
	o["stepped_aside"] = stepped
	return o

## The old lady at night at her door (her night place) from the chase lens 3 m off: "lady_nt_old" the
## night as it was (white kept white, the outline light on her face), "lady_nt_new" (brief 137 item 4).
func _lady_night(name: String) -> Dictionary:
	_clear()
	_light("night")
	_street("night")
	# at night she sits indoors: here she is called out to her own door (the night "Tut tut" place, under
	# the lamp over her door), facing her path; the dog 2.4 m down the path, the chase lens behind the dog
	var lady: CastPerson = rounds.members["old_lady"]
	(rounds._m["old_lady"] as Dictionary)["wait"] = 1.0e6
	(rounds._m["old_lady"] as Dictionary)["arrived"] = true
	lady.visible = true
	lady.set_pose("stand")
	lady.position = Vector3(-1.15, 0.0, -3.4)
	lady.rotation.y = PI
	if _night_lights.is_empty():
		_night_lights = CastRounds.add_stand_in_lights(stage)
	var at := Vector3(-1.15, 0.0, -1.0)
	_the_dog(at, 0.0)
	_chase_yaw(at, 0.0, 1.6, -4.0)
	_step(30)
	_chase_yaw(at, 0.0, 1.6, -4.0)
	if name == "lady_nt_old" and CastRig._shared_mat != null:
		(CastRig._shared_mat as ShaderMaterial).set_shader_parameter("bright_cap", 1.0)
		(CastRig._shared_mat as ShaderMaterial).set_shader_parameter("face_edge", 1.0)
	_aim_rim()
	var o := _out(name)
	var hp := cam.unproject_position((lady.global_transform * lady.bone_global("head")).origin)
	o["head_px"] = [int(hp.x), int(hp.y)]
	o["lady_lens_m"] = snappedf(cam.global_position.distance_to(lady.global_position), 0.1)
	return o

## The worst angle on purpose: a far build at its biggest (10.3 m from the lens, just past the change),
## low in the road, in the middle of the frame, into the evening light.
func _worst() -> Dictionary:
	_clear()
	_light("evening")
	var yaw := PI * 0.5
	_the_dog(STREET, yaw)
	_chase_yaw(STREET, yaw, 1.4, -2.0)
	var x := cam.global_position.x - 10.3
	var p := _res("baker", Vector3(x, -0.12, cam.global_position.z), Vector3(STREET.x, 0, STREET.z))
	p.react_near = false
	p.lens_courtesy = false
	p.set_shadow("blob")
	_step(20)
	_aim_rim()
	var o := _out("worst_far")
	o["baker_build"] = p.build_level
	o["baker_tris"] = p.tris_now()
	o["lens_m"] = snappedf(cam.global_position.distance_to(p.global_position), 0.1)
	return o
