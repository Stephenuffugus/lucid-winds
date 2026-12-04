class_name StoryThings
extends StreetReactor
## THE SMALL THINGS (STORY lane): things a dog does in her corner that are not
## the mission, each with a small answer from the world, each seen by the old
## lady (only if she is looking out: StoryLady.watching) or the cat (if it is on
## its wall and near). Built on the TOWN lane's kit: a StreetReactor whose fire()
## goes through MischiefHost (people who see it react, the paw prints, a stamp).
## The Grab button with nothing in reach does the thing in front of the dog.
##   dig    her vegetable box across the passage from her window: two digs and a
##          carrot comes up (the dog can carry it off). Mischief.
##   drink  her watering can by the step: the dog drinks, the can tips, a puddle. Cheeky.
##   bell   the bell on her gate post, rung with the nose: "Ding". She looks out at
##          once (whatever she was doing at her table); the cat turns its head.
## (The birds at her bird bath and the line by her back door are the town's own
## reactions, placed here by story_main; the glove is a kind thing, like her wool.)

const VEG := Vector3(4.28, 0.0, -6.0)          # her vegetable box, against the cat's wall in the passage
const VEG_SIZE := Vector3(0.4, 0.3, 1.2)
const CAN := Vector3(-3.15, 0.0, -3.5)         # her watering can, by her pots at the step
const BELL := Vector3(-1.86, 0.66, 2.62)       # the bell on the gate's west post, at a dog's nose
const REACH := 0.95

var story: Node                                 # StoryMain
var digs := 0
var carrot: StoryCarry = null
var carrots := 0
var dirt: Array[MeshInstance3D] = []
var dirt_t := 0.0
var can: Node3D
var can_tip := 0.0
var can_want := 0.0
var puddle: MeshInstance3D
var drinks := 0
var bell: Node3D
var bell_swing := 0.0
var rings := 0
var counts := {"dig": 0, "carrot": 0, "drink": 0, "bell": 0}

func build() -> void:
	reset_after = 40.0
	# the vegetable box: carrot tops in a row, two cabbages (it was a box of flowers); it stands in
	# the passage's shade against the wall, so it casts no shadow of its own (the budget)
	var veg := StreetGeo.baked(func(g: StreetGeo):
		g.box(VEG_SIZE, VEG + Vector3(0, VEG_SIZE.y * 0.5, 0), Color(0.45, 0.32, 0.22))
		g.box(Vector3(VEG_SIZE.x - 0.06, 0.03, VEG_SIZE.z - 0.06), VEG + Vector3(0, VEG_SIZE.y - 0.01, 0), Color(0.3, 0.22, 0.15), false)
		for k in 5:
			var p := VEG + Vector3(0.02, VEG_SIZE.y, -0.45 + k * 0.17)
			for a in 3:
				g.cyl(0.006, 0.2, p + Vector3(sin(a * 2.1) * 0.03, 0.1, cos(a * 2.1) * 0.03), Color(0.35, 0.62, 0.25), 0.012, 4, "", Basis(Vector3(cos(a * 2.1), 0, sin(a * 2.1)), 0.35))
			g.sphere(0.022, p + Vector3(0, 0.01, 0), Color(0.95, 0.5, 0.15), Vector3(1, 0.6, 1), 5, 2)
		for z in [-0.5, 0.48]:
			g.sphere(0.12, VEG + Vector3(0, VEG_SIZE.y + 0.08, z), Color(0.45, 0.62, 0.38), Vector3(1, 0.85, 1), 7, 3))
	veg.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(veg)
	# the watering can (its own node, so it can tip), and the puddle it leaves
	can = Node3D.new()
	can.position = CAN
	add_child(can)
	can.add_child(StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.12, 0.24, Vector3(0, 0.12, 0), Color(0.3, 0.55, 0.48), 0.11, 10)
		g.cyl(0.02, 0.36, Vector3(0.2, 0.2, 0), Color(0.3, 0.55, 0.48), 0.012, 5, "", Basis(Vector3.BACK, 0.9))
		g.box(Vector3(0.03, 0.12, 0.03), Vector3(0, 0.3, 0), Color(0.3, 0.55, 0.48), false, Basis(Vector3.BACK, 1.57))
		g.cyl(0.1, 0.01, Vector3(0, 0.235, 0), Color(0.45, 0.62, 0.85), -1.0, 10)))
	puddle = MeshInstance3D.new()
	var pm := CylinderMesh.new()
	pm.top_radius = 0.4
	pm.bottom_radius = 0.4
	pm.height = 0.008
	pm.radial_segments = 14
	pm.rings = 1
	puddle.mesh = pm
	puddle.material_override = Mk.mat(Color(0.45, 0.6, 0.8), 0.1, 0.0, false)
	puddle.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	puddle.position = CAN + Vector3(0.3, 0.006, 0.1)
	puddle.scale = Vector3(0.01, 1, 0.01)
	puddle.visible = false
	add_child(puddle)
	# the bell on the gate post: a bracket, a brass bell
	bell = Node3D.new()
	bell.position = BELL + Vector3(0, 0.1, 0)
	add_child(bell)
	add_child(StreetGeo.baked(func(g: StreetGeo):
		g.box(Vector3(0.04, 0.03, 0.16), BELL + Vector3(0, 0.12, -0.06), Color(0.2, 0.18, 0.16), false)))
	bell.add_child(StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.06, 0.09, Vector3(0, -0.06, 0), Color(0.9, 0.7, 0.25), 0.025, 10)
		g.sphere(0.018, Vector3(0, -0.11, 0), Color(0.6, 0.45, 0.2), Vector3.ONE, 5, 3)))

func _near(p: Vector3, r := REACH) -> bool:
	return dog_dist(p) < r and dog.is_on_floor()

func on_grab_press() -> bool:
	if dog.carrying != null:
		return false
	if _near(VEG, 1.05) and digs < 9:
		_dig()
		return true
	if _near(CAN) and can_want < 0.5:
		_drink()
		return true
	if _near(Vector3(BELL.x, 0, BELL.z), 1.0):
		_ring()
		return true
	return false

func _dig() -> void:
	digs += 1
	counts["dig"] += 1
	dirt_t = 0.5
	street.sfx.play("dig")
	_clods()
	if digs == 2 and (carrot == null or not is_instance_valid(carrot)):
		carrot = story.spawn_thing("carrot", Transform3D(Basis(Vector3.UP, 0.6), VEG + Vector3(-0.42, 0.06, (dog.global_position.z - VEG.z) * 0.5)))
		carrots += 1
		counts["carrot"] += 1
		fire("carrot", VEG + Vector3(0, 0.6, 0), 6.0, "hey")      # the dirt and the carrot fly up: seen over her sill
	elif digs == 1:
		fire("dig", VEG + Vector3(0, 0.6, 0), 3.0, "hey")
	story.thing_done("dig", VEG)

func _clods() -> void:
	for i in 5:
		var mi := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.035
		sm.height = 0.06
		sm.radial_segments = 5
		sm.rings = 2
		mi.mesh = sm
		mi.material_override = Mk.mat(Color(0.32, 0.22, 0.14), 0.9, 0.0, false)
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)
		mi.global_position = VEG + Vector3(-0.1, VEG_SIZE.y + 0.05, -0.3 + i * 0.15)
		mi.set_meta("v", Vector3(-1.2 - i * 0.15, 2.0 + (i % 2) * 0.6, (i - 2) * 0.35))
		dirt.append(mi)

func _drink() -> void:
	drinks += 1
	counts["drink"] += 1
	can_want = 1.0
	street.sfx.play("splash", -6.0)
	street.sfx.play("tip", -4.0)
	if dog.has_method("set_mood"):
		dog.set_mood("pleased", 1.0, 2.0)
	puddle.visible = true
	fire("drink", CAN, 2.0, "laugh")
	story.thing_done("drink", CAN)

func _ring() -> void:
	rings += 1
	counts["bell"] += 1
	bell_swing = 1.0
	street.sfx.play("pop", 0.0)
	fire("bell", BELL, 1.0, "oh")
	story.thing_done("bell", BELL)

func tick(dt: float) -> void:
	since += dt
	# clods fly and land
	dirt_t = maxf(0.0, dirt_t - dt)
	for mi in dirt.duplicate():
		var v: Vector3 = mi.get_meta("v")
		v.y -= 9.8 * dt
		mi.global_position += v * dt
		mi.set_meta("v", v)
		if mi.global_position.y < 0.02:
			mi.global_position.y = 0.02
			mi.set_meta("v", Vector3.ZERO)
			dirt.erase(mi)
	# the can tips over and lies there; the puddle spreads
	can_tip = move_toward(can_tip, can_want, dt * 3.0)
	can.rotation = Vector3(0, 0, -1.45 * can_tip)
	can.position = CAN + Vector3(0.0, 0.12 * can_tip, 0)
	if puddle.visible:
		var s := move_toward(puddle.scale.x, 1.0, dt * 0.8)
		puddle.scale = Vector3(s, 1, s)
	# the bell swings and dies away
	bell_swing = move_toward(bell_swing, 0.0, dt * 0.6)
	bell.rotation.x = sin(since * 22.0) * 0.6 * bell_swing
	# tidy: the can stands up again, the puddle dries, the box is dug over (nobody sees)
	if since > reset_after and dog_dist(CAN) > 6.0 and dog_dist(VEG) > 6.0:
		tidy()

func tidy() -> void:
	can_want = 0.0
	puddle.visible = false
	puddle.scale = Vector3(0.01, 1, 0.01)
	digs = 0
	dirty = false

func poke() -> void:
	_drink()

func snapshot() -> Dictionary:
	return {"digs": digs, "carrots": carrots, "drinks": drinks, "can": snappedf(can_tip, 0.01), "rings": rings, "counts": counts}
