class_name TownCritters
extends Node3D
## The animals of the sample homes block (TownFine): one is in sight from
## anywhere in the block. Each is one small baked mesh (one draw call), moved a
## little every frame, never physics:
##   a cat asleep on a front sill, breathing;
##   a cat at an upstairs window that turns to watch the dog;
##   next door's old dog asleep on a step, whose tail thumps when she passes (its head comes up);
##   a tortoise crossing a front garden, very slowly, and back;
##   two pigeons on a ridge, bobbing;
##   a rabbit in a hutch in a back garden, its nose twitching.
## Lives in the block's whole root (block-local frame), freed with it.

const C_GINGER := Color(0.88, 0.52, 0.22)
const C_GREY := Color(0.5, 0.5, 0.52)
const C_BLACK := Color(0.12, 0.12, 0.13)
const C_WHITE := Color(0.95, 0.94, 0.9)
const C_OLD := Color(0.55, 0.42, 0.3)
const C_SHELL := Color(0.42, 0.36, 0.2)
const C_SKIN := Color(0.55, 0.55, 0.38)
const C_PIGEON := Color(0.52, 0.54, 0.6)
const C_PINK := Color(0.95, 0.6, 0.6)

var host                         # TownMain (for the dog)
var t := 0.0
var parts: Array = []            # [node, kind, base Transform3D, data]

func setup(h) -> void:
	host = h
	name = "Critters"

## Built in two small jobs (TownFine): the house cats and the old dog, then the garden ones.
func build_a() -> void:
	# a ginger cat asleep on the sill of house 3 (north side, its front faces north: z = -12.5)
	var sill := Vector3(-20.0 + 1 * 8.0 + 1.44, 0.98, -12.5 - 0.16)
	_add("sleep", StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.2, Vector3(0, 0.12, 0), C_GINGER, Vector3(1.5, 0.6, 0.9), 5, 3)
		g.sphere(0.11, Vector3(0.24, 0.13, -0.05), C_GINGER, Vector3.ONE, 4, 2)
		g.box(Vector3(0.05, 0.07, 0.04), Vector3(0.21, 0.23, -0.06), C_GINGER, false, Basis(Vector3.FORWARD, 0.3))
		g.box(Vector3(0.05, 0.07, 0.04), Vector3(0.3, 0.23, -0.06), C_GINGER, false, Basis(Vector3.FORWARD, -0.3))
		g.cyl(0.035, 0.42, Vector3(-0.05, 0.05, -0.17), C_GINGER.darkened(0.15), -1.0, 5, "", Basis(Vector3.FORWARD, PI * 0.5) * Basis(Vector3.RIGHT, 0.2))
		g.box(Vector3(0.02, 0.012, 0.02), Vector3(0.3, 0.14, -0.15), C_BLACK, false)), Transform3D(Basis(), sill))
	# a grey cat at the upstairs window of house 8 (south side, front faces south: z = +12.5), watching the dog
	var win := Vector3(-20.0 + 2 * 8.0 + 8.0 * 0.2, 6.4 - 2.75, 12.5 + 0.13)
	_add("watch", StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.17, Vector3(0, 0.15, 0), C_GREY, Vector3(1.0, 1.3, 0.9), 5, 3)
		g.sphere(0.13, Vector3(0, 0.42, 0.04), C_GREY, Vector3.ONE, 5, 3)
		g.box(Vector3(0.06, 0.09, 0.04), Vector3(-0.07, 0.55, 0.04), C_GREY, false, Basis(Vector3.FORWARD, 0.25))
		g.box(Vector3(0.06, 0.09, 0.04), Vector3(0.07, 0.55, 0.04), C_GREY, false, Basis(Vector3.FORWARD, -0.25))
		g.sphere(0.025, Vector3(-0.05, 0.45, 0.15), Color(0.6, 0.8, 0.3), Vector3.ONE, 4, 2)
		g.sphere(0.025, Vector3(0.05, 0.45, 0.15), Color(0.6, 0.8, 0.3), Vector3.ONE, 4, 2)
		g.box(Vector3(0.04, 0.03, 0.02), Vector3(0, 0.4, 0.17), C_PINK, false)), Transform3D(Basis(), win))
	# next door's old dog asleep across the step of house 9 (south side), its head on its paws
	var step := Vector3(-20.0 + 3 * 8.0 - 1.76 + 0.2, 0.2, 12.5 + 0.55)
	_add("olddog", StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.28, Vector3(0, 0.15, 0), C_OLD, Vector3(1.6, 0.55, 0.85), 6, 3)
		g.sphere(0.16, Vector3(0.45, 0.13, 0.08), C_OLD, Vector3(1.1, 0.8, 1.0), 5, 3)
		g.box(Vector3(0.12, 0.08, 0.12), Vector3(0.6, 0.1, 0.1), C_OLD.lightened(0.15), false)
		g.sphere(0.035, Vector3(0.67, 0.12, 0.1), C_BLACK, Vector3.ONE, 4, 2)
		g.box(Vector3(0.18, 0.04, 0.12), Vector3(0.42, 0.22, -0.05), C_OLD.darkened(0.25), false, Basis(Vector3.RIGHT, 0.5))
		g.box(Vector3(0.3, 0.06, 0.1), Vector3(0.45, 0.03, 0.22), C_OLD.lightened(0.1), false)), Transform3D(Basis(Vector3.UP, PI), step))
	var tail := StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.04, 0.34, Vector3(0, 0.17, 0), C_OLD.darkened(0.1), 0.02, 5))
	_add("thump", tail, Transform3D(Basis(Vector3.FORWARD, -1.2), step + Vector3(0.42, -0.05, 0.0)))

func build_b() -> void:
	# a tortoise crossing the front garden of house 1 (north side)
	_add("tortoise", StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.16, Vector3(0, 0.06, 0), C_SHELL, Vector3(1.2, 0.7, 1.0), 5, 2)
		g.sphere(0.05, Vector3(0.2, 0.06, 0), C_SKIN, Vector3.ONE, 4, 2)
		for lx in [-0.1, 0.1]:
			for lz in [-0.09, 0.09]:
				g.box(Vector3(0.05, 0.05, 0.05), Vector3(lx, 0.02, lz), C_SKIN, false)), Transform3D(Basis(), Vector3(-21.5, 0.05, -14.0)), {"x0": -23.0, "x1": -18.5})
	# two pigeons on the ridge of house 10 (south side)
	for k in 2:
		_add("pigeon", StreetGeo.baked(func(g: StreetGeo):
			g.sphere(0.1, Vector3(0, 0.08, 0), C_PIGEON, Vector3(1.4, 0.9, 0.9), 4, 2)
			g.sphere(0.055, Vector3(0.12, 0.17, 0), C_PIGEON.darkened(0.2), Vector3.ONE, 4, 2)
			g.box(Vector3(0.04, 0.015, 0.015), Vector3(0.18, 0.17, 0), Color(0.9, 0.7, 0.3), false)), Transform3D(Basis(Vector3.UP, PI * k), Vector3(4.0 + k * 0.45, 6.4 + 2.6 + 0.02, 8.5)), {"ph": k * 1.7})
	# a rabbit in a hutch in the back garden of house 4 (north side): the hutch, the rabbit
	var hp := Vector3(-20.0 + 3 * 8.0 + 2.0, 0.05, -3.4)
	_add("hutch", StreetGeo.baked(func(g: StreetGeo):
		g.box(Vector3(1.2, 0.08, 0.7), Vector3(0, 0.45, 0), TownKinds.C_WOOD, false)
		g.box(Vector3(1.3, 0.08, 0.8), Vector3(0, 1.1, 0), TownKinds.C_WOOD.darkened(0.2), false)
		g.box(Vector3(1.2, 0.65, 0.05), Vector3(0, 0.78, -0.33), TownKinds.C_WOOD, false)
		for sx in [-0.6, 0.6]:
			g.box(Vector3(0.06, 1.1, 0.7), Vector3(sx, 0.55, 0), TownKinds.C_WOOD.darkened(0.1), false)
		for k in 6:
			g.box(Vector3(0.015, 0.6, 0.015), Vector3(-0.5 + k * 0.2, 0.78, 0.34), Color(0.7, 0.7, 0.7), false)), Transform3D(Basis(), hp))
	_add("rabbit", StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.13, Vector3(0, 0.1, 0), C_WHITE, Vector3(1.0, 0.9, 1.2), 4, 2)
		g.sphere(0.08, Vector3(0, 0.2, 0.12), C_WHITE, Vector3.ONE, 4, 2)
		g.box(Vector3(0.035, 0.16, 0.03), Vector3(-0.035, 0.33, 0.1), C_WHITE, false, Basis(Vector3.FORWARD, 0.15))
		g.box(Vector3(0.035, 0.16, 0.03), Vector3(0.035, 0.33, 0.1), C_WHITE, false, Basis(Vector3.FORWARD, -0.15))
		g.sphere(0.02, Vector3(0, 0.19, 0.2), C_PINK, Vector3.ONE, 4, 2)), Transform3D(Basis(), hp + Vector3(0.15, 0.49, 0.05)))

## Robins on the central garden fence (one a pair of back gardens: the fences shut each
## garden off at the dog's eye), a blackbird on a gutter, a cat on the east water butt
## that watches the dog, a hen pecking in a front garden.
var robins: Array = []
func build_c() -> void:
	for k in 6:
		robins.append(Vector3(-20.0 + k * 8.0 + 1.5, 1.12, 0.0))
	_add("robins", StreetGeo.baked(func(g: StreetGeo):
		for p in robins:
			g.sphere(0.07, p + Vector3(0, 0.06, 0), Color(0.45, 0.35, 0.25), Vector3(1.3, 1.0, 1.0), 5, 2)
			g.sphere(0.055, p + Vector3(0.03, 0.08, 0.04), Color(0.9, 0.4, 0.15), Vector3.ONE, 4, 2)
			g.sphere(0.04, p + Vector3(0.08, 0.14, 0), Color(0.42, 0.33, 0.24), Vector3.ONE, 4, 2)), Transform3D())
	_add("blackbird", StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.09, Vector3(0, 0.07, 0), C_BLACK, Vector3(1.4, 0.9, 0.9), 5, 2)
		g.sphere(0.05, Vector3(0.11, 0.14, 0), C_BLACK, Vector3.ONE, 4, 2)
		g.box(Vector3(0.05, 0.015, 0.015), Vector3(0.17, 0.14, 0), Color(0.95, 0.7, 0.1), false)), Transform3D(Basis(Vector3.UP, 0.4), Vector3(20.5, 6.42, -12.5 - 0.22)), {"ph": 0.6})
	_add("watch", StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.17, Vector3(0, 0.15, 0), C_BLACK, Vector3(1.0, 1.3, 0.9), 6, 3)
		g.sphere(0.1, Vector3(0, 0.12, 0.12), C_WHITE, Vector3(0.9, 1.1, 0.5), 5, 2)
		g.sphere(0.13, Vector3(0, 0.42, 0.04), C_BLACK, Vector3.ONE, 6, 3)
		g.box(Vector3(0.06, 0.09, 0.04), Vector3(-0.07, 0.55, 0.04), C_BLACK, false, Basis(Vector3.FORWARD, 0.25))
		g.box(Vector3(0.06, 0.09, 0.04), Vector3(0.07, 0.55, 0.04), C_BLACK, false, Basis(Vector3.FORWARD, -0.25))
		g.box(Vector3(0.12, 0.06, 0.03), Vector3(0, 0.37, 0.16), C_WHITE, false)
		g.sphere(0.025, Vector3(-0.05, 0.45, 0.15), Color(0.85, 0.75, 0.2), Vector3.ONE, 4, 2)
		g.sphere(0.025, Vector3(0.05, 0.45, 0.15), Color(0.85, 0.75, 0.2), Vector3.ONE, 4, 2)), Transform3D(Basis(Vector3.UP, PI * 0.5), Vector3(24.49, 0.93, -5.6)))
	_add("hen", StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.16, Vector3(0, 0.2, 0), Color(0.6, 0.35, 0.18), Vector3(1.3, 1.0, 0.9), 6, 3)
		g.sphere(0.08, Vector3(0.18, 0.34, 0), Color(0.6, 0.35, 0.18), Vector3.ONE, 5, 2)
		g.box(Vector3(0.06, 0.06, 0.02), Vector3(0.18, 0.43, 0), Color(0.85, 0.12, 0.12), false)
		g.box(Vector3(0.06, 0.02, 0.02), Vector3(0.27, 0.33, 0), Color(0.95, 0.7, 0.15), false)
		g.box(Vector3(0.12, 0.14, 0.04), Vector3(-0.2, 0.3, 0), Color(0.45, 0.25, 0.12), false, Basis(Vector3.FORWARD, -0.5))
		for lz in [-0.05, 0.05]:
			g.box(Vector3(0.02, 0.1, 0.02), Vector3(0, 0.05, lz), Color(0.95, 0.7, 0.15), false)), Transform3D(Basis(Vector3.UP, 2.4), Vector3(21.5, 0.05, 14.0)))

## Where each animal is, in the world (for the rule test: something alive in sight from everywhere).
func life_points() -> Array:
	var out := []
	for p in parts:
		var mi: MeshInstance3D = p[0]
		if p[1] == "robins":
			for r in robins:
				out.append([p[1], to_global(r + Vector3(0, 0.1, 0))])
		elif p[1] != "hutch":
			out.append([p[1], mi.global_position + Vector3(0, 0.12, 0)])
	return out

func _add(kind: String, mi: MeshInstance3D, xf: Transform3D, data := {}) -> void:
	mi.name = kind
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 45.0
	add_child(mi)
	mi.transform = xf
	parts.append([mi, kind, xf, data])

func _process(dt: float) -> void:
	t += dt
	var dog: Node3D = host.dog if host else null
	var dl := Vector3.ZERO
	if dog:
		dl = global_transform.affine_inverse() * dog.global_position
	for p in parts:
		var mi: MeshInstance3D = p[0]
		var base: Transform3D = p[2]
		match p[1]:
			"sleep":
				mi.scale = Vector3(1.0, 1.0 + 0.06 * sin(t * 1.6), 1.0 + 0.03 * sin(t * 1.6))
			"watch":
				var d := dl - base.origin
				var want := clampf(atan2(d.x, d.z), -1.1, 1.1) if d.length() < 30.0 else 0.0
				var cur := mi.rotation.y
				mi.rotation.y = lerp_angle(cur, want, 1.0 - exp(-dt * 3.0))
			"thump":
				# the tail thumps while the dog is within 5 m, slow and happy
				var near := dl.distance_to(base.origin) < 5.0
				var a := -1.2 + (0.5 * absf(sin(t * 5.0)) if near else 0.05 * sin(t * 0.7))
				mi.transform = Transform3D(Basis(Vector3.FORWARD, a), base.origin)
			"tortoise":
				var data: Dictionary = p[3]
				var span: float = data.x1 - data.x0
				var u := fmod(t * 0.05, span * 2.0)
				var x: float = data.x0 + (u if u < span else span * 2.0 - u)
				mi.transform = Transform3D(Basis(Vector3.UP, 0.0 if u < span else PI), Vector3(x, base.origin.y, base.origin.z))
			"hen":
				# pecks: tips forward now and then
				var pk := maxf(0.0, sin(t * 2.3) * 2.0 - 1.0)
				mi.transform = Transform3D(base.basis * Basis(Vector3.FORWARD, -0.6 * pk), base.origin)
			"pigeon", "blackbird":
				var ph: float = p[3].ph
				var bob := maxf(0.0, sin(t * 3.0 + ph))
				mi.transform = Transform3D(base.basis * Basis(Vector3.FORWARD, -0.35 * bob), base.origin)
			"rabbit":
				mi.scale = Vector3(1.0, 1.0, 1.0 + 0.04 * maxf(0.0, sin(t * 11.0)))
