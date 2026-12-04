class_name TownMischief
extends RefCounted
## EVERY BLOCK KIND HAS ITS OWN MISCHIEF, placed by the block's seed (the same
## seed gives the same town). The street lane's reactions are the kit
## (StreetReactor.place): this file only says which ones stand where.
##   homes    two bins, a washing line, a cat on a garden wall, a flower bed
##   shops    the orange crate by a shop door (two in some), a bin
##   market   pigeons round the clock tower, a fruit crate on a stall to bump
##   park     the ball, a puddle on the path, pigeons by the bench
##   harbour  gulls that lift like the pigeons, a stack of empty fish crates
##   lanes    two bins, a cat on the yard wall; the lane and the yards are
##            hiding places where the paw prints fade (TownWorld.hidden)
## Only WHOLE blocks have mischief; it is built as one job a reaction, after
## the block's shapes, and forgotten kindly when the block drops a level.

const R_BIN := preload("res://street/r_bin.gd")
const R_CRATE := preload("res://street/r_crate.gd")
const R_LINE := preload("res://street/r_line.gd")
const R_PIGEONS := preload("res://street/r_pigeons.gd")
const R_BALL := preload("res://street/r_ball.gd")
const R_PUDDLE := preload("res://street/r_puddle.gd")
const R_DIG := preload("res://street/r_dig.gd")
const R_CAT := preload("res://street/r_cat.gd")
const R_STACK := preload("res://street/r_stack.gd")
const R_TREAT := preload("res://street/r_treat.gd")
const Y := 0.03                  # the block plates' top

const SKINS := [Color(0.87, 0.68, 0.55), Color(0.6, 0.42, 0.32), Color(0.95, 0.8, 0.68), Color(0.45, 0.3, 0.22)]
const HAIR := [Color(0.25, 0.18, 0.12), Color(0.12, 0.1, 0.1), Color(0.75, 0.55, 0.3), Color(0.85, 0.85, 0.82)]
const SHIRTS := [Color(0.85, 0.35, 0.3), Color(0.3, 0.55, 0.8), Color(0.95, 0.75, 0.3), Color(0.4, 0.65, 0.45), Color(0.7, 0.45, 0.75)]
const TROUSERS := [Color(0.25, 0.25, 0.3), Color(0.3, 0.35, 0.5), Color(0.45, 0.35, 0.25)]

## The reactions of one block: [{id, script, at (world), yaw, cfg}], in build order.
static func plan(kind: String, i: int, j: int, o: Vector3, bseed: int) -> Array:
	return plan_all(kind, i, j, o, bseed)["react"]

## The kind people of one block, from the same seed: [{id, role, cols, route (world points, may be empty), at, yaw}].
static func people(kind: String, i: int, j: int, o: Vector3, bseed: int) -> Array:
	return plan_all(kind, i, j, o, bseed)["people"]

static func plan_all(kind: String, i: int, j: int, o: Vector3, bseed: int) -> Dictionary:
	var rng := RandomNumberGenerator.new()
	rng.seed = bseed * 31 + 7
	var out := []
	var folk := []
	var tag := "%s_%d_%d_" % [kind.substr(0, 2), i, j]
	var add := func(nm: String, sc: Script, local: Vector3, yaw: float, cfg: Array) -> void:
		out.append({"id": tag + nm, "script": sc, "at": o + local, "yaw": yaw, "cfg": cfg})
	var prng := RandomNumberGenerator.new()
	prng.seed = bseed * 17 + 3
	var person := func(nm: String, role: String, local: Vector3, yaw: float, route: Array) -> void:
		var cols := [SHIRTS[prng.randi() % SHIRTS.size()], TROUSERS[prng.randi() % TROUSERS.size()], SKINS[prng.randi() % SKINS.size()], HAIR[prng.randi() % HAIR.size()]]
		if role == "postman":
			cols[0] = Color(0.32, 0.42, 0.72)
			cols[1] = Color(0.22, 0.26, 0.42)
		folk.append({"id": tag + nm, "role": role, "cols": cols, "at": o + local, "yaw": yaw, "route": _world(route, o)})
	for k in TownKinds.bin_spots(kind).size():
		var bs: Vector3 = TownKinds.bin_spots(kind)[k]
		add.call("bin%d" % k, R_BIN, bs, 0.0, [o + bs + Vector3(0, 0.05, 0), 0.3 * k, k % 2 == 1])
	match kind:
		"homes":
			# three different houses: the line, the flower bed, the cat's wall
			var hs := [0, 1, 2, 3, 4, 5]
			_shuffle(hs, rng)
			var face_l := 1.0 if rng.randf() < 0.5 else -1.0
			var xl: float = -20.0 + hs[0] * 8.0
			add.call("line", R_LINE, Vector3(xl + 0.4, Y, face_l * 14.0), PI * 0.5, [])
			person.call("washer", "washer", Vector3(xl + 2.9, 0.05, face_l * 13.2), PI if face_l > 0 else 0.0, [])
			if (i + j) % 2 == 0:
				var rt := [Vector3(-25.0, 0.05, 16.9), Vector3(25.0, 0.05, 16.9), Vector3(25.0, 0.05, -16.9), Vector3(-25.0, 0.05, -16.9)]
				person.call("postman", "postman", rt[0], -PI * 0.5, rt)
			var face_b := 1.0 if rng.randf() < 0.5 else -1.0
			var xb: float = -20.0 + hs[1] * 8.0
			add.call("bed", R_DIG, Vector3(xb + 1.2, Y, face_b * 13.45), 0.0, [])
			var face_c := 1.0 if rng.randf() < 0.5 else -1.0
			var xc: float = -20.0 + hs[2] * 8.0
			add.call("cat", R_CAT, Vector3(xc + 2.6, 0.61, face_c * 15.5), 0.0 if rng.randf() < 0.5 else PI, [])
		"shops":
			var ks := [0, 1, 2, 3, 4, 5]
			_shuffle(ks, rng)
			var face := 1.0 if rng.randf() < 0.5 else -1.0
			add.call("crate", R_CRATE, Vector3(-20.0 + ks[0] * 8.0 + 2.2, Y, face * 16.5), face * PI * 0.5, ["ground"])
			person.call("keeper", "shopkeeper", Vector3(-20.0 + ks[0] * 8.0 + 0.4, 0.05, face * 16.2), PI if face > 0 else 0.0, [])
			if rng.randf() < 0.5:
				add.call("crate2", R_CRATE, Vector3(-20.0 + ks[1] * 8.0 + 2.2, Y, -face * 16.5), -face * PI * 0.5, ["ground"])
			# the baker: loaves on a tray by the door (something to carry home)
			add.call("loaf", R_TREAT, Vector3(-20.0 + ks[2] * 8.0 + 2.0, Y, face * 16.6), 0.0, ["loaf"])
		"market":
			var perch := [Vector3(2.7, 17.6, 2.7), Vector3(-2.7, 17.6, -2.7), Vector3(-2.7, 17.6, 2.7), Vector3(-19, 10.2, -13), Vector3(19, 10.2, -13)]
			for k in 8:
				var a := k * TAU / 8.0 + 0.3
				perch.append(Vector3(cos(a) * 11.0, 2.55, sin(a) * 9.0 + 3.0))
			for k in 6:
				perch.append(Vector3(-20.0 + k * 8.0, 4.4, 16.6))
			add.call("pigeons", R_PIGEONS, Vector3(-1.0, Y, 6.2), 0.0, [_world(perch, o), "pigeon"])
			var ks := rng.randi() % 8
			var a2 := ks * TAU / 8.0 + 0.3
			add.call("stall", R_CRATE, Vector3(cos(a2) * 11.0, 0.0, sin(a2) * 9.0 + 3.0), PI - a2, ["stall"])
			var outd := Vector3(cos(a2), 0, sin(a2))
			var sp := Vector3(cos(a2) * 11.0, 0.05, sin(a2) * 9.0 + 3.0) - outd * 1.9 + Vector3(-outd.z, 0, outd.x) * 0.9
			person.call("keeper", "shopkeeper", sp, atan2(-outd.x, -outd.z), [])
		"park":
			# the trees the park block grows (TownKinds._park draws them first from the block seed)
			var tr := RandomNumberGenerator.new()
			tr.seed = bseed
			var perch := []
			for k in 14:
				var p := Vector3(tr.randf_range(-23, 23), 0, tr.randf_range(-15, 15))
				if absf(p.x) < 2.5:
					p.x += 5.0 * signf(p.x + 0.01)
				if absf(p.z) < 2.5:
					p.z += 5.0 * signf(p.z + 0.01)
				if p.x > 6 and p.z > 3 and p.x < 20 and p.z < 13:
					p.x -= 12.0
				var r := tr.randf_range(2.0, 3.0)
				perch.append(p + Vector3(0, 1.5 + r * 1.75, 0))
			for k in 6:
				var a := k * TAU / 6.0
				perch.append(Vector3(-12 + cos(a) * 2.6, 5.0, -8 + sin(a) * 2.6))
			var balls := [Vector3(-7.0, Y, 7.5), Vector3(13.0, Y, -8.0), Vector3(-17.0, Y, 9.0)]
			var bp: Vector3 = balls[rng.randi() % 3]
			add.call("ball", R_BALL, bp, 0.0, [])
			person.call("child", "child", bp + Vector3(1.7, 0.02, 1.0), atan2(1.7, 1.0), [])
			var px := rng.randf_range(5.0, 20.0) * (1.0 if rng.randf() < 0.5 else -1.0)
			add.call("puddle", R_PUDDLE, Vector3(px, Y, 0.0), 0.0, [])
			add.call("pigeons", R_PIGEONS, Vector3(4.6, Y, -3.6), 0.0, [_world(perch, o), "pigeon"])
		"harbour":
			var perch := [Vector3(-14, 10.6, -8), Vector3(-19, 10.6, -8), Vector3(-9, 10.6, -8), Vector3(8, 9.6, -8), Vector3(4, 9.6, -8),
				Vector3(21, 8.1, -8), Vector3(-12.0, 1.15, 25.7), Vector3(2.0, 1.15, 25.7), Vector3(16.0, 1.15, 25.7)]
			for k in 5:
				perch.append(Vector3(-22.0 + k * 11.0, 0.72, 17.2))
			add.call("gulls", R_PIGEONS, Vector3(5.0, Y, 9.5), 0.0, [_world(perch, o), "gull"])
			add.call("stack", R_STACK, Vector3(-4.75, Y, 6.0), rng.randf_range(-0.3, 0.3), [])
			add.call("fish", R_TREAT, Vector3(-1.2, Y, 7.6), rng.randf_range(-0.4, 0.4), ["fish"])
			var q := [Vector3(-20.0, 0.05, 13.5), Vector3(20.0, 0.05, 13.5)]
			person.call("walker", "walker", q[0], -PI * 0.5, q)
		"lanes":
			add.call("cat", R_CAT, Vector3(8.0 + rng.randf_range(0, 6), 1.81, 15.5), PI, [])
	return {"react": out, "people": folk}

static func _world(pts: Array, o: Vector3) -> Array:
	var w := []
	for p in pts:
		w.append(o + (p as Vector3))
	return w

static func _shuffle(a: Array, rng: RandomNumberGenerator) -> void:
	for k in range(a.size() - 1, 0, -1):
		var m := rng.randi() % (k + 1)
		var t = a[k]
		a[k] = a[m]
		a[m] = t

## Hiding places in a lanes block (block-local): the lane itself and the yards
## behind the garages. Nobody follows in; the paw prints fade fast here.
const LANE_HIDES := [Rect2(-26.0, -1.8, 52.0, 3.6), Rect2(-24.0, 8.2, 48.0, 7.0)]
