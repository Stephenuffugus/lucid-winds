class_name StoryThings
extends StreetReactor
## THE SMALL THINGS (STORY lane): things a dog does in her corner that are not
## the mission. Third pass (brief 105): each is worth doing twice. Every thing has
## THREE answers that come round in turn and differ (ANSWERS below: data, one row
## each), a different answer when the old lady is watching (her line, from where
## she is: she never gets up for it) or, if she is not, when the cat on its wall is
## (its line), and a mark that STAYS in the world for the rest of the visit.
## Built on the TOWN lane's kit: a StreetReactor whose fire() goes through
## MischiefHost (people who see it react, the paw prints, a stamp).
## The Grab button with nothing in reach does the thing in front of the dog.
##   dig     her vegetable box in the passage: an old boot, a carrot, a worm (she backs off).
##           Stays: a hole in the bed for every dig; the boot where it landed.
##   drink   her watering can by the step: it tips and she laps; it rolls off down the
##           path; the spout gets her in the face. Stays: wet paw prints wherever she
##           walks next, and the can where it rolled.
##   bell    the bell on her gate post, rung with the nose: she looks out at once (a
##           counter-trick). Ding; ding ding; ding-a-ling. Stays: the bell hangs crooked.
##   birds   a bark at the birds at her bird bath (the town's flock, placed): up they go;
##           a feather drifts onto her nose (a sneeze); they splash her. Stays: feathers.
##   line    the town's washing line by her back door: the sheet (the ghost); a sock
##           lands on her head; the pegs ping off. Stays: the sock on her head, the pegs.
##   lost    a kind one: her glove, then her sun hat, then her trowel, dropped inside her
##           gate in turn, brought back to her basket. Stays: the glove on the basket, the
##           hat on her head, the trowel in her pot.
## And four from the book's part 5 for these plots:
##   bath    (#16) drinking from her bird bath: two sparrows complain; nose in too deep,
##           a sneeze; a sparrow sits on her head. Stays: wet paw prints, a splash.
##   slipper (#15) her slippers on the lawn under her window, carried: to her mat ("aren't you clever"),
##           anywhere else ("Come back here with that!"). Stays: where they are dropped.
##   hose    (#20) the hose on its reel in the passage, tugged: it unrolls in a long green
##           line; it drips on her nose; the reel rattles. Stays: unrolled.
##   wool    (#18) her ball of wool, carried: a red trail unwinds behind her. Stays: the trail.

const VEG := Vector3(4.28, 0.0, -6.0)          # her vegetable box, against the cat's wall in the passage
const VEG_SIZE := Vector3(0.4, 0.3, 1.2)
const CAN := Vector3(-3.15, 0.0, -3.5)         # her watering can, by her pots at the step
const BELL := Vector3(-1.86, 0.66, 2.62)       # the bell on the gate's west post, at a dog's nose
const BATH := Vector3(-4.6, 0.0, -1.1)         # the bird bath on her lawn (its bowl at 0.68)
const REEL := Vector3(3.55, 0.0, -7.6)         # the hose reel in the passage
const MAT := Vector3(-1.15, 0.14, -3.68)       # her mat on the step
const SLIPPERS := Vector3(0.3, 0.03, -2.3)     # her slippers, kicked off on the lawn under her window
const POT := Vector3(-2.55, 0.0, -3.95)        # the pot by the step the trowel ends up in
const REACH := 0.95

## The answers, as data: three per thing, in the order they come round.
## lady: what she says if she is watching (her mood for the kit's paw prints: heat > 0
## only for the naughty ones); cat: what the cat on its wall says if she is not.
const ANSWERS := {
	"dig": [
		{"id": "boot", "lady": "So THAT'S where my boot went!", "mood": "laugh", "heat": 0.0, "cat": "Mew!"},
		{"id": "carrot", "lady": "My carrots!", "mood": "hey", "heat": 6.0, "cat": "Mrrp?"},
		{"id": "worm", "lady": "Ha ha! Not so brave now", "mood": "laugh", "heat": 0.0, "cat": "Ek ek ek"}],
	"drink": [
		{"id": "tip", "lady": "That's for my roses!", "mood": "laugh", "heat": 2.0, "cat": "Mrrow"},
		{"id": "roll", "lady": "Oh, my can!", "mood": "oh", "heat": 2.0, "cat": "Mew?"},
		{"id": "spray", "lady": "Ha ha! Serves you right", "mood": "laugh", "heat": 0.0, "cat": "Prrt!"}],
	"bell": [
		{"id": "ding", "lady": "Hello? Who's there?", "mood": "oh", "heat": 1.0, "cat": "Mrrp?"},
		{"id": "dingding", "lady": "I can see you, you know!", "mood": "laugh", "heat": 1.0, "cat": "Mew"},
		{"id": "dingaling", "lady": "Is that you AGAIN?", "mood": "laugh", "heat": 1.0, "cat": "Mrrow!"}],
	"birds": [
		{"id": "up", "lady": "Leave my birds be!", "mood": "hey", "heat": 0.0, "cat": "Ek ek ek"},
		{"id": "feather", "lady": "Ha ha! Bless you", "mood": "laugh", "heat": 0.0, "cat": "Ek ek!"},
		{"id": "splash", "lady": "Ha ha, they got you!", "mood": "laugh", "heat": 0.0, "cat": "Mrrp"}],
	"line": [
		{"id": "sheet", "lady": "Is that my sheet?!", "mood": "laugh", "heat": 0.0, "cat": "Mew!"},
		{"id": "sock", "lady": "Ha ha! It suits you", "mood": "laugh", "heat": 0.0, "cat": "Mrrp?"},
		{"id": "pegs", "lady": "My pegs!", "mood": "oh", "heat": 0.0, "cat": "Prrt!"}],
	"lost": [
		{"id": "glove", "lady": "My glove! Thank you, dear", "mood": "", "heat": 0.0, "cat": "Mrrp", "later": "Now how did my glove get there?"},
		{"id": "hat", "lady": "My hat! Aren't you clever", "mood": "", "heat": 0.0, "cat": "Mrrp", "later": "My hat! Well I never"},
		{"id": "trowel", "lady": "My trowel! What would I do without you", "mood": "", "heat": 0.0, "cat": "Mrrp", "later": "Who brought my trowel back?"}],
	"bath": [
		{"id": "cheep", "lady": "That's for the birds!", "mood": "laugh", "heat": 0.0, "cat": "Ek ek ek"},
		{"id": "sneeze", "lady": "Ha ha! Bless you", "mood": "laugh", "heat": 0.0, "cat": "Mew?"},
		{"id": "perch", "lady": "Look at you two!", "mood": "laugh", "heat": 0.0, "cat": "Ek ek!"}],
	"slipper": [
		{"id": "one", "lady": "Come back here with that!", "mood": "laugh", "heat": 3.0, "cat": "Mrrp?", "kind": "Well, aren't you clever"},
		{"id": "two", "lady": "Not my other one too!", "mood": "laugh", "heat": 3.0, "cat": "Mew!", "kind": "Neat as a pin. Good dog"},
		{"id": "pair", "lady": "Ha ha! What will you do with them?", "mood": "laugh", "heat": 3.0, "cat": "Prrt", "kind": "Both on my mat. Clever dog"}],
	"hose": [
		{"id": "unroll", "lady": "Who's been at my hose?", "mood": "hey", "heat": 2.0, "cat": "Mrrp?"},
		{"id": "drip", "lady": "Ha ha! Bless you", "mood": "laugh", "heat": 0.0, "cat": "Mew!"},
		{"id": "rattle", "lady": "What a racket!", "mood": "oh", "heat": 2.0, "cat": "Mrrow!"}],
	"wool": [
		{"id": "trail", "lady": "My wool!", "mood": "oh", "heat": 3.0, "cat": "Mrrp!"},
		{"id": "tangle", "lady": "Oh, you silly thing!", "mood": "laugh", "heat": 3.0, "cat": "Prrt! Prrt!"},
		{"id": "short", "lady": "There's hardly any left!", "mood": "laugh", "heat": 3.0, "cat": "Mew?"}],
}

var story: Node                                 # StoryMain
# the answers: how many times each thing has been done this visit, and every answer given
var n := {}
var answer_log: Array[String] = []              # "thing:answer:watcher", in order (the rule test reads it)
var last_key := ""
var repeats := 0                                # the same answer twice in a row (must stay 0)
var said: Dictionary = {}                       # thing -> the last answer given (snapshot, pictures)
# dig
var digs := 0
var carrot: StoryCarry = null
var carrots := 0
var dirt: Array[MeshInstance3D] = []
var dirt_t := 0.0
var holes: Array[MeshInstance3D] = []
var boot: Node3D
var worm: Node3D
var worm_t := 0.0
# drink
var can: Node3D
var can_at := CAN
var can_tip := 0.0
var can_want := 0.0
var can_up_t := 0.0
var can_roll := 0.0
var puddle: MeshInstance3D
var drinks := 0
# bell
var bell: Node3D
var bell_swing := 0.0
var bell_crook := 0.0
var rings := 0
# wet paw prints (from the can and the bath), and the wool trail: both stay
var wet_t := 0.0
var _last_print := Vector3.INF
var _print_side := 1.0
var prints: MultiMeshInstance3D
var prints_n := 0
const PRINTS_MAX := 64
var trail: MultiMeshInstance3D
var trail_n := 0
var _last_trail := Vector3.INF
const TRAIL_MAX := 96
# feathers, the sock, the pegs, the hat, the trowel
var feathers: Array[Node3D] = []
var feather_fly: Node3D = null
var feather_t := 0.0
var sock: Node3D = null
var pegs: Node3D = null
var hat: Node3D = null
var trowel: Node3D = null
# the bath's sparrows
var sparrows: Node3D
var sparrow_t := 0.0
var perch_t := 0.0
var splash: MeshInstance3D
# the hose
var hose: MeshInstance3D
var hose_len := 0.0
var hose_want := 0.0
var reel: Node3D
var reel_spin := 0.0
# words from things that are not people (the sparrows)
var chirp: Label3D
var chirp_t := 0.0
var counts := {"dig": 0, "carrot": 0, "drink": 0, "bell": 0, "bath": 0, "hose": 0, "slipper": 0, "wool": 0, "lost": 0, "birds": 0, "line": 0}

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
	# three holes in the bed, shown one per dig (they stay): a near-black pit with a raised rim
	# of fresh light soil, and a spray of clods thrown out over the bed's edge onto the paving
	# behind her (5 Dec: the first holes were 0.1 m specks from the chase camera)
	for k in 3:
		var h := StreetGeo.baked(func(g: StreetGeo):
			g.cyl(0.19, 0.014, Vector3.ZERO, Color(0.07, 0.05, 0.035), -1.0, 12)
			for a in 8:
				var ra := a * TAU / 8.0
				g.sphere(0.06, Vector3(cos(ra) * 0.21, 0.015, sin(ra) * 0.21), Color(0.55, 0.38, 0.22), Vector3(1.3, 0.55, 1.0), 5, 2)
			for a in 7:
				var fx := -0.3 - (a % 3) * 0.12
				g.sphere(0.045 - (a % 2) * 0.012, Vector3(fx, -VEG_SIZE.y + 0.02 + 0.03, (a - 3) * 0.09), Color(0.5, 0.34, 0.2), Vector3(1.2, 0.6, 1.0), 5, 2))
		h.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		h.position = VEG + Vector3(-0.04, VEG_SIZE.y + 0.006, [-0.32, 0.05, 0.3][k])
		h.visible = false
		add_child(h)
		holes.append(h)
	# the watering can (its own node, so it can tip and roll), and the puddle it leaves
	can = Node3D.new()
	can.position = CAN
	add_child(can)
	can.add_child(StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.12, 0.24, Vector3(0, 0.12, 0), Color(0.3, 0.55, 0.48), 0.11, 10)
		g.cyl(0.02, 0.36, Vector3(0.2, 0.2, 0), Color(0.3, 0.55, 0.48), 0.012, 5, "", Basis(Vector3.BACK, 0.9))
		g.box(Vector3(0.03, 0.12, 0.03), Vector3(0, 0.3, 0), Color(0.3, 0.55, 0.48), false, Basis(Vector3.BACK, 1.57))
		g.cyl(0.1, 0.01, Vector3(0, 0.235, 0), Color(0.45, 0.62, 0.85), -1.0, 10)))
	puddle = _disc(0.65, Color(0.38, 0.55, 0.85))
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
	# wet paw prints and the wool trail: one draw call each, laid where she goes, kept
	# (5 Dec: twice the size and darker, wet mud on the grass: the first were specks from the chase camera;
	# FLAT fans, 26 triangles a print: as little cylinders the 64 prints cost up to 8,400 and a lawn view
	# with wet prints read 61.0k)
	prints = _mm_of(_print_mesh(), PRINTS_MAX)
	trail = _mm_of(StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.012, 1.0, Vector3.ZERO, Color(0.9, 0.25, 0.38), -1.0, 4, "", Basis(Vector3.RIGHT, PI * 0.5))), TRAIL_MAX)
	# the bath's two sparrows on its rim, and the splash it leaves on the grass
	sparrows = Node3D.new()
	sparrows.position = BATH + Vector3(0, 0.68, 0)
	add_child(sparrows)
	for k in 2:
		var b := StreetGeo.baked(_sparrow)
		b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		b.position = Vector3(0.27 if k == 0 else -0.2, 0.0, -0.08 if k == 0 else 0.18)
		b.rotation.y = 0.6 if k == 0 else 2.4
		sparrows.add_child(b)
	splash = _disc(0.55, Color(0.3, 0.45, 0.5))
	splash.position = BATH + Vector3(0.35, 0.004, 0.25)
	splash.visible = false
	add_child(splash)
	# the hose: a reel (it spins) and a hose that unrolls south along the passage
	reel = Node3D.new()
	reel.position = REEL + Vector3(0, 0.22, 0)
	add_child(reel)
	reel.add_child(_no_shadow(StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.2, 0.02, Vector3(0, 0, 0.09), Color(0.85, 0.55, 0.15), -1.0, 10, "", Basis(Vector3.RIGHT, PI * 0.5))
		g.cyl(0.2, 0.02, Vector3(0, 0, -0.09), Color(0.85, 0.55, 0.15), -1.0, 10, "", Basis(Vector3.RIGHT, PI * 0.5))
		g.cyl(0.14, 0.16, Vector3.ZERO, Color(0.2, 0.55, 0.3), -1.0, 10, "", Basis(Vector3.RIGHT, PI * 0.5)))))
	add_child(_no_shadow(StreetGeo.baked(func(g: StreetGeo):
		for sx in [-0.12, 0.12]:
			g.box(Vector3(0.03, 0.26, 0.03), REEL + Vector3(0, 0.13, sx), Color(0.4, 0.3, 0.2), false))))
	hose = MeshInstance3D.new()
	var hm := CylinderMesh.new()
	hm.top_radius = 0.025
	hm.bottom_radius = 0.025
	hm.height = 1.0
	hm.radial_segments = 6
	hm.rings = 1
	hose.mesh = hm
	hose.material_override = Mk.mat(Color(0.2, 0.58, 0.3), 0.7, 0.0, false)
	hose.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	hose.visible = false
	add_child(hose)
	# the sparrows' words
	chirp = Label3D.new()
	chirp.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	chirp.font_size = 44
	chirp.pixel_size = 0.0017
	chirp.outline_size = 22
	chirp.outline_modulate = Color(0.15, 0.1, 0.08)
	chirp.visible = false
	add_child(chirp)

func _no_shadow(mi: MeshInstance3D) -> MeshInstance3D:
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mi

func _disc(r: float, col: Color) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var pm := CylinderMesh.new()
	pm.top_radius = r
	pm.bottom_radius = r
	pm.height = 0.008
	pm.radial_segments = 14
	pm.rings = 1
	mi.mesh = pm
	mi.material_override = Mk.mat(col, 0.1, 0.0, false)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mi

## A MultiMesh that the web renderer will not cull by stale bounds (see story_carry.gd).
## One wet paw print as flat fans 3 mm over the ground: a pad (8 triangles) and four toes (6 each... 4 + 5 x 4).
func _print_mesh() -> MeshInstance3D:
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	var C := PackedColorArray()
	var I := PackedInt32Array()
	var col := Color(0.33, 0.24, 0.16)       # wet mud (pure dark read as holes in the 5 Dec sheet)
	var fans := [[Vector3(0, 0.003, 0.022), 0.075, 8]]
	for t in 4:
		fans.append([Vector3((t - 1.5) * 0.045, 0.003, -0.07 + absf(t - 1.5) * 0.014), 0.028, 5])
	for f in fans:
		var c: Vector3 = f[0]
		var r: float = f[1]
		var n: int = f[2]
		var b := V.size()
		V.append(c)
		for k in n:
			var a := k * TAU / n          # clockwise seen from above: the face Godot draws
			V.append(c + Vector3(cos(a) * r, 0, sin(a) * r))
		for k in n + 1:
			N.append(Vector3.UP)
			C.append(col)
		for k in n:
			I.append_array([b, b + 1 + k, b + 1 + (k + 1) % n])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_NORMAL] = N
	arr[Mesh.ARRAY_COLOR] = C
	arr[Mesh.ARRAY_INDEX] = I
	var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var mi := MeshInstance3D.new()
	mi.mesh = m
	return mi

func _mm_of(tmp: MeshInstance3D, count: int) -> MultiMeshInstance3D:
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = tmp.mesh
	mm.instance_count = count
	mm.visible_instance_count = 0
	mm.custom_aabb = AABB(Vector3(-60, -5, -60), Vector3(120, 20, 120))
	tmp.free()
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = mm
	mi.top_level = true
	mi.material_override = StreetGeo.shared_mat()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.custom_aabb = mm.custom_aabb
	add_child(mi)
	return mi

func _sparrow(g: StreetGeo) -> void:
	g.sphere(0.045, Vector3.ZERO, Color(0.55, 0.4, 0.28), Vector3(1.3, 0.9, 0.9), 6, 3)
	g.sphere(0.03, Vector3(0.05, 0.03, 0), Color(0.5, 0.36, 0.25), Vector3.ONE, 5, 3)
	g.sphere(0.02, Vector3(0.012, -0.012, 0), Color(0.85, 0.78, 0.65), Vector3(1.2, 0.8, 1), 4, 2)
	g.cyl(0.008, 0.03, Vector3(0.085, 0.03, 0), Color(0.25, 0.2, 0.15), 0.0, 4, "", Basis(Vector3.BACK, PI * 0.5))
	g.box(Vector3(0.06, 0.01, 0.03), Vector3(-0.07, 0.01, 0), Color(0.4, 0.3, 0.2), false)

# ---------------------------------------------------------------- the answers
## Choose the answer that comes round next for a thing done at p, and say it: her line if
## she is watching, else the cat's if it is on its wall near enough to see. Returns the row
## with "who" (lady, cat, "") and "k" (how many times before).
func answer(thing: String, p: Vector3, kind_line := false) -> Dictionary:
	var k := int(n.get(thing, 0))
	n[thing] = k + 1
	var a: Dictionary = (ANSWERS[thing][k % 3] as Dictionary).duplicate()
	var who := ""
	if story.lady.watching(p + Vector3(0, 0.3, 0)) or story.lady.watching(p + Vector3(0, 0.9, 0)):
		who = "lady"
	elif _cat_sees(p):
		who = "cat"
	a["who"] = who
	a["k"] = k
	var key := "%s:%s:%s" % [thing, a["id"], who]
	if key == last_key:
		repeats += 1
	last_key = key
	answer_log.append(key)
	if answer_log.size() > 400:
		answer_log.remove_at(0)
	said[thing] = key
	return a

## Her line, after the kit's own reaction (it overwrites the kit's short "Tut tut").
func say_answer(a: Dictionary, kind_line := false) -> void:
	match str(a["who"]):
		"lady":
			story.lady.say(str(a["kind"]) if kind_line and a.has("kind") else str(a["lady"]), 2.2)
		"cat":
			story.cat.say(str(a["cat"]), 1.6)

func _cat_sees(p: Vector3) -> bool:
	var c = story.cat
	return c.mode == "wall" and Vector2(p.x - c.p.x, p.z - c.p.z).length() < 9.0

## Fire through the kit (the paw prints for the naughty ones, a stamp), then say the answer.
func _fire_answer(thing: String, stamp: String, at: Vector3, a: Dictionary) -> void:
	fire(stamp, at, float(a["heat"]), str(a["mood"]) if str(a["mood"]) != "" else "laugh")
	say_answer(a)
	story.thing_done(thing, at)

func _near(p: Vector3, r := REACH) -> bool:
	return dog_dist(p) < r and dog.is_on_floor()

func on_grab_press() -> bool:
	if dog.carrying != null:
		return false
	if _near(VEG, 1.05):
		_dig()
		return true
	if _near(can_at) and can_up_t <= 0.0:
		_drink()
		return true
	if _near(Vector3(BELL.x, 0, BELL.z), 1.0):
		_ring()
		return true
	if _near(BATH, 0.85):
		_bath()
		return true
	if _near(REEL, 0.95):
		_hose()
		return true
	return false

# ---------------------------------------------------------------- dig
func _dig() -> void:
	digs += 1
	counts["dig"] += 1
	dirt_t = 0.7
	street.sfx.play("dig")
	_clods(VEG + Vector3(-0.1, VEG_SIZE.y + 0.05, 0), Color(0.32, 0.22, 0.14), Vector3(-1.2, 2.0, 0))
	var a := answer("dig", VEG)
	var hole: MeshInstance3D = holes[int(a["k"]) % 3]
	hole.visible = true
	match str(a["id"]):
		"carrot":
			if carrot == null or not is_instance_valid(carrot) or carrot.state == "away":
				carrot = story.spawn_thing("carrot", Transform3D(Basis(Vector3.UP, 0.6), VEG + Vector3(-0.42, 0.06, clampf(dog.global_position.z - VEG.z, -0.5, 0.5) * 0.5)))
			carrots += 1
			counts["carrot"] += 1
		"boot":
			_throw_boot()
		"worm":
			_worm(hole.position)
			if dog.has_method("set_mood"):
				dog.set_mood("guilty", 0.6, 1.5)
			dog.shake_off(0.7)
	_fire_answer("dig", "carrot" if a["id"] == "carrot" else "dig", VEG + Vector3(0, 0.6, 0), a)

func _clods(at: Vector3, col: Color, v0: Vector3) -> void:
	for i in 5:
		var mi := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.035
		sm.height = 0.06
		sm.radial_segments = 5
		sm.rings = 2
		mi.mesh = sm
		mi.material_override = Mk.mat(col, 0.9, 0.0, false)
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mi)
		mi.global_position = at + Vector3(0, 0, -0.3 + i * 0.15)
		mi.set_meta("v", v0 + Vector3(-i * 0.15, (i % 2) * 0.6, (i - 2) * 0.35))
		mi.set_meta("life", 1.6)
		dirt.append(mi)

## An old boot, out of the bed in an arc onto the passage, where it stays.
func _throw_boot() -> void:
	if boot == null:
		boot = Node3D.new()
		add_child(boot)
		boot.add_child(_no_shadow(StreetGeo.baked(func(g: StreetGeo):
			# a big old green wellington (5 Dec: the brown boot was a speck on the grey paving)
			var bc := Color(0.2, 0.48, 0.24)
			g.box(Vector3(0.16, 0.34, 0.16), Vector3(0, 0.17, 0.06), bc)
			g.box(Vector3(0.17, 0.11, 0.36), Vector3(0, 0.055, -0.05), bc)
			g.box(Vector3(0.18, 0.03, 0.38), Vector3(0, 0.015, -0.05), Color(0.12, 0.1, 0.08))
			g.box(Vector3(0.165, 0.05, 0.02), Vector3(0, 0.32, 0.145), Color(0.85, 0.82, 0.3), false))))
	var from := VEG + Vector3(-0.1, VEG_SIZE.y + 0.1, 0.0)
	var to := VEG + Vector3(-1.05, 0.0, 0.35 * (float(n.get("dig", 0)) - 2.0))
	boot.position = from
	var tw := create_tween()
	tw.tween_method(func(t: float):
		boot.position = from.lerp(to, t) + Vector3(0, sin(t * PI) * 0.7, 0)
		boot.rotation = Vector3(t * 4.0, 0.8, t * 1.5), 0.0, 1.0, 0.7)
	tw.tween_callback(func(): boot.rotation = Vector3(0, 0.8, PI * 0.5); street.sfx.play("thunk", -6.0))

## A worm on the soil: it wriggles, she backs off disgusted, it goes back down.
func _worm(at: Vector3) -> void:
	if worm == null:
		worm = Node3D.new()
		add_child(worm)
		for i in 6:
			var s := StreetGeo.baked(func(g: StreetGeo): g.sphere(0.018, Vector3.ZERO, Color(0.85, 0.48, 0.5), Vector3.ONE, 5, 3))
			s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			worm.add_child(s)
	worm.position = at + Vector3(-0.08, 0.02, 0)
	worm.scale = Vector3.ONE
	worm.visible = true
	worm_t = 4.0

# ---------------------------------------------------------------- drink
func _drink() -> void:
	drinks += 1
	counts["drink"] += 1
	street.sfx.play("splash", -6.0)
	if dog.has_method("set_mood"):
		dog.set_mood("pleased", 1.0, 2.0)
	var a := answer("drink", can_at)
	wet_t = 14.0
	match str(a["id"]):
		"tip":
			can_want = 1.0
			can_up_t = 4.0
			street.sfx.play("tip", -4.0)
			puddle.position = can_at + Vector3(0.3, 0.006, 0.1)
			puddle.visible = true
		"roll":
			can_want = 1.0
			can_up_t = 3.0
			can_roll = 1.3                     # it rolls away down the path and stays there
			street.sfx.play("tip", -2.0)
		"spray":
			_clods(can_at + Vector3(0.3, 0.3, 0), Color(0.55, 0.72, 0.95), (dog.global_position - can_at).normalized() * 2.0 + Vector3(0, 1.0, 0))
			dog.shake_off(1.1)
	_fire_answer("drink", "drink", can_at, a)

# ---------------------------------------------------------------- bell
func _ring() -> void:
	rings += 1
	counts["bell"] += 1
	var was_looking: bool = story.lady.watching(BELL)
	var a := answer("bell", BELL)
	bell_swing = [1.0, 1.4, 2.2][int(a["k"]) % 3]
	bell_crook = minf(0.5, bell_crook + 0.18)            # it hangs a little more crooked each time
	street.sfx.play("pop", 0.0)
	fire("bell", BELL, float(a["heat"]), str(a["mood"]))
	story.thing_done("bell", BELL)
	# the bell always brings her to the window; what she says depends on whether she saw it rung
	if a["who"] == "" or (a["who"] == "cat" and not was_looking):
		if story.lady.plan == "table":
			story.lady.say(["Hello?", "Who's there?", "I know it's you!"][int(a["k"]) % 3], 1.6)
		if a["who"] == "cat":
			story.cat.say(str(a["cat"]), 1.4)
	else:
		say_answer(a)

# ---------------------------------------------------------------- the bird bath (#16)
func _bath() -> void:
	counts["bath"] += 1
	street.sfx.play("splash", -8.0)
	var a := answer("bath", BATH)
	wet_t = 12.0
	splash.visible = true
	sparrow_t = 1.6
	match str(a["id"]):
		"cheep":
			_chirp("Cheep! Cheep!")
		"sneeze":
			_chirp("Cheep?")
			_clods(BATH + Vector3(0, 0.7, 0), Color(0.55, 0.72, 0.95), (dog.global_position - BATH).normalized() * 1.5 + Vector3(0, 1.2, 0))
			dog.shake_off(0.8)
		"perch":
			_chirp("Cheep!")
			perch_t = 2.5                    # one sparrow sits on her head for a moment
	_fire_answer("bath", "bath", BATH, a)

func _chirp(s: String) -> void:
	chirp.text = s
	chirp.position = BATH + Vector3(0, 1.15, 0)
	chirp.visible = true
	chirp_t = 1.6

# ---------------------------------------------------------------- the town's birds and line, answered
## The town's flock went up at her bird bath (story_main connects birds.fired here).
func birds_up(ev: Dictionary) -> void:
	counts["birds"] += 1
	var p: Vector3 = ev["pos"]
	var a := answer("birds", p)
	match str(a["id"]):
		"feather":
			_feather_down()
		"splash":
			splash.visible = true
			_clods(BATH + Vector3(0, 0.75, 0), Color(0.55, 0.72, 0.95), (dog.global_position - BATH).normalized() * 1.8 + Vector3(0, 1.4, 0))
			dog.shake_off(0.9)
	if str(a["id"]) != "up":
		_feather_keep()
	say_answer(a)

## A feather drifts down onto her nose (a sneeze) and then lies on the lawn for good.
func _feather_down() -> void:
	feather_fly = _feather_mesh()
	feather_fly.global_position = dog.global_position + Vector3(0, 1.6, 0)
	feather_t = 2.4

func _feather_keep() -> void:
	if feathers.size() >= 4:
		return
	var f := _feather_mesh()
	var k := feathers.size()
	f.global_position = BATH + Vector3(0.5 - k * 0.3, 0.012, 0.4 + (k % 2) * 0.3)
	f.rotation = Vector3(0, k * 1.3, PI * 0.5)
	feathers.append(f)

func _feather_mesh() -> Node3D:
	var f := StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.03, Vector3(0, 0.05, 0), Color(0.96, 0.96, 0.94), Vector3(0.35, 1.8, 0.12), 6, 3)
		g.cyl(0.004, 0.13, Vector3(0, 0.04, 0), Color(0.8, 0.78, 0.72), -1.0, 3))
	f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(f)
	return f

## The town's washing line fired (the sheet's pegs popped, or a sock pulled down).
func line_pulled(ev: Dictionary) -> void:
	counts["line"] += 1
	var p: Vector3 = ev["pos"]
	var a := answer("line", p)
	match str(a["id"]):
		"sock":
			_sock_on_head()
		"pegs":
			_pegs_down(p)
	say_answer(a)

## A sock lands on her head and stays there for the visit (worn on her head, not her collar).
func _sock_on_head() -> void:
	if sock != null and is_instance_valid(sock):
		return
	var head: Node3D = dog.body.head if dog.body and dog.body.get("head") else null
	if head == null:
		return
	sock = StreetGeo.baked(func(g: StreetGeo):
		var c := Color(0.35, 0.55, 0.9)
		g.cyl(0.065, 0.14, Vector3(0, 0.07, 0), c, 0.06, 8)
		g.sphere(0.06, Vector3(0, 0.14, 0), c, Vector3(1, 0.8, 1), 8, 3)
		g.cyl(0.067, 0.03, Vector3(0, 0.0, 0), Color(0.95, 0.95, 0.92), -1.0, 8)
		g.sphere(0.055, Vector3(0.02, 0.17, 0.07), c, Vector3(1, 0.8, 1.6), 6, 3))
	sock.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	head.add_child(sock)
	sock.position = Vector3(0, 0.12, 0.02)
	sock.rotation = Vector3(0.35, 0, -0.25)

func _pegs_down(p: Vector3) -> void:
	if pegs != null:
		return
	pegs = StreetGeo.baked(func(g: StreetGeo):
		for i in 6:
			var a := i * 1.9
			g.box(Vector3(0.02, 0.012, 0.08), Vector3(cos(a) * (0.2 + i * 0.06), 0.006, sin(a) * (0.2 + i * 0.06)), [Color(0.85, 0.3, 0.3), Color(0.3, 0.6, 0.85), Color(0.95, 0.8, 0.3)][i % 3], false, Basis(Vector3.UP, a)))
	pegs.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(pegs)
	pegs.global_position = Vector3(p.x, 0.01, p.z)

# ---------------------------------------------------------------- the hose (#20)
func _hose() -> void:
	counts["hose"] += 1
	var a := answer("hose", REEL)
	reel_spin = 1.5
	street.sfx.play("tip", -8.0)
	hose_want = minf(5.5, hose_want + 2.0)            # it unrolls a little further each tug, and stays out
	match str(a["id"]):
		"drip":
			_clods(REEL + Vector3(0, 0.4, 0), Color(0.55, 0.72, 0.95), Vector3(0, 0.8, 0.6))
			dog.shake_off(0.6)
		"rattle":
			reel_spin = 3.0
			street.sfx.play("pop", -6.0)
	_fire_answer("hose", "hose", REEL, a)

# ---------------------------------------------------------------- carried things (slippers, wool, the lost things)
## A slipper was dropped at p (story_main tells): to her mat is kind, anywhere else naughty.
func slipper_dropped(p: Vector3) -> void:
	counts["slipper"] += 1
	var on_mat := Vector2(p.x - MAT.x, p.z - MAT.z).length() < 0.8
	var a := answer("slipper", p)
	if on_mat:
		a["heat"] = 0.0
		a["mood"] = "laugh"
		story.raise("old_lady", "slippers")
		if a["who"] == "lady":
			story.lady.say(str(a["kind"]), 2.2)
		elif a["who"] == "cat":
			story.cat.say(str(a["cat"]), 1.4)
		story.thing_done("slipper", p)
	else:
		_fire_answer("slipper", "slipper", p, a)

## She picked up her ball of wool: the trail starts (it is laid in tick while she carries it).
func wool_taken(p: Vector3) -> void:
	counts["wool"] += 1
	var a := answer("wool", p)
	_last_trail = Vector3(p.x, 0.012, p.z)
	_fire_answer("wool", "wool_run", p, a)

## A lost thing brought back to her basket.
func lost_returned(kind: String, p: Vector3) -> Dictionary:
	counts["lost"] += 1
	var a := answer("lost", p)
	match kind:
		"glove":
			story.add_child(_no_shadow(StreetGeo.baked(func(g: StreetGeo):
				g.box(Vector3(0.1, 0.03, 0.12), CornerWorld.BASKET + Vector3(0.12, 0.38, 0.0), Color(0.82, 0.3, 0.42), false, Basis(Vector3.BACK, 0.3)))))
		"hat":
			_hat_on()
		"trowel":
			if trowel == null:
				trowel = StreetGeo.baked(func(g: StreetGeo):
					g.cyl(0.13, 0.24, POT + Vector3(0, 0.12, 0), Color(0.75, 0.42, 0.28), 0.16, 10)
					g.cyl(0.14, 0.01, POT + Vector3(0, 0.245, 0), Color(0.3, 0.22, 0.15), -1.0, 10)
					g.box(Vector3(0.05, 0.12, 0.01), POT + Vector3(0.03, 0.29, 0), Color(0.7, 0.72, 0.75), false, Basis(Vector3.BACK, 0.2))
					g.cyl(0.015, 0.12, POT + Vector3(0.05, 0.4, 0), Color(0.5, 0.3, 0.15), -1.0, 5, "", Basis(Vector3.BACK, 0.2)))
				trowel.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
				add_child(trowel)
	if a["who"] == "lady":
		story.lady.say(str(a["lady"]), 2.2)
	else:
		# she was not looking: she finds it next time she looks out
		pending_later = str(a["later"])
		if a["who"] == "cat":
			story.cat.say(str(a["cat"]), 1.4)
	story.thing_done("lost", p)
	return a

var pending_later := ""

func _hat_on() -> void:
	if hat != null:
		return
	var m: Node3D = story.lady.model
	if m == null:
		return
	hat = StreetGeo.baked(func(g: StreetGeo):
		g.cyl(0.24, 0.015, Vector3.ZERO, Color(0.92, 0.82, 0.5), -1.0, 14)
		g.cyl(0.12, 0.1, Vector3(0, 0.05, 0), Color(0.92, 0.82, 0.5), 0.11, 12)
		g.cyl(0.123, 0.03, Vector3(0, 0.02, 0), Color(0.85, 0.35, 0.45), -1.0, 12))
	hat.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	m.add_child(hat)
	hat.position = Vector3(0, story.lady_head_h() + 0.1, 0)
	hat.rotation = Vector3(0.12, 0, 0.06)

# ---------------------------------------------------------------- every frame
func tick(dt: float) -> void:
	since += dt
	# clods and drops fly and land, then go
	dirt_t = maxf(0.0, dirt_t - dt)
	dog.dig = 1.0 if dirt_t > 0.0 else 0.0
	for mi in dirt.duplicate():
		var v: Vector3 = mi.get_meta("v")
		var life: float = float(mi.get_meta("life")) - dt
		mi.set_meta("life", life)
		v.y -= 9.8 * dt
		mi.global_position += v * dt
		mi.set_meta("v", v)
		if mi.global_position.y < 0.02:
			mi.global_position.y = 0.02
			mi.set_meta("v", Vector3.ZERO)
		if life <= 0.0:
			dirt.erase(mi)
			mi.queue_free()
	# the worm wriggles, then goes back down
	if worm and worm.visible:
		worm_t -= dt
		var i := 0
		for s in worm.get_children():
			(s as Node3D).position = Vector3(i * 0.03, 0.01 + absf(sin(since * 9.0 + i)) * 0.012, sin(since * 7.0 + i * 0.9) * 0.025)
			i += 1
		if worm_t < 1.0:
			worm.scale = Vector3.ONE * maxf(0.01, worm_t)
		if worm_t <= 0.0:
			worm.visible = false
	# the can tips over, lies a while, stands up again where it ended up
	if can_up_t > 0.0:
		can_up_t -= dt
		if can_up_t <= 0.0:
			can_want = 0.0
	if can_roll > 0.0:
		var step := minf(can_roll, dt * 1.6)
		can_roll -= step
		can_at += Vector3(0.6, 0, 0.8) * step
	can_tip = move_toward(can_tip, can_want, dt * 3.0)
	can.rotation = Vector3(0, 0, -1.45 * can_tip + (can_roll * 6.0 if can_roll > 0.0 else 0.0))
	can.position = can_at + Vector3(0.0, 0.12 * can_tip, 0)
	if puddle.visible:
		var ps := move_toward(puddle.scale.x, 1.0, dt * 0.8)
		puddle.scale = Vector3(ps, 1, ps)
	# the bell swings and dies away, and hangs crooked
	bell_swing = move_toward(bell_swing, 0.0, dt * 0.6)
	bell.rotation = Vector3(sin(since * 22.0) * 0.6 * minf(1.0, bell_swing), 0, bell_crook)
	# wet paw prints where she walks after a drink; the wool trail behind her while she carries it
	if wet_t > 0.0:
		wet_t -= dt
		_lay_print()
	if dog.carrying != null and is_instance_valid(dog.carrying) and (dog.carrying as StreetCarry).street_kind == "wool":
		_lay_trail()
	# the sparrows hop up and settle; one may sit on her head
	sparrow_t = maxf(0.0, sparrow_t - dt)
	sparrows.position = BATH + Vector3(0, 0.68 + absf(sin(sparrow_t * 9.0)) * 0.12 * minf(1.0, sparrow_t), 0)
	if perch_t > 0.0:
		perch_t -= dt
		var b := sparrows.get_child(0) as Node3D
		b.global_position = dog.body.head.global_position + Vector3(0, 0.16, 0) if dog.body and dog.body.get("head") else b.global_position
		if perch_t <= 0.0:
			b.position = Vector3(0.27, 0.0, -0.08)
	chirp_t = maxf(0.0, chirp_t - dt)
	chirp.visible = chirp_t > 0.0
	# the feather drifts down onto her nose, then to the lawn
	if feather_fly:
		feather_t -= dt
		var nose: Vector3 = dog.mouth_pos() + Vector3(0, 0.08, 0)
		feather_fly.global_position = feather_fly.global_position.lerp(nose, minf(1.0, dt * 2.0)) + Vector3(sin(since * 4.0) * 0.01, 0, 0)
		feather_fly.rotation.z = sin(since * 3.0) * 0.6
		if feather_t <= 0.0:
			dog.shake_off(0.5)                 # a sneeze, and it is gone
			street.sfx.play("pop", -10.0)
			feather_fly.queue_free()
			feather_fly = null
	# the hose unrolls to its length, south down the passage; the reel spins
	reel_spin = move_toward(reel_spin, 0.0, dt)
	reel.rotation.z += reel_spin * dt * 8.0
	if hose_want > 0.0:
		hose_len = move_toward(hose_len, hose_want, dt * 2.5)
		hose.visible = true
		var a := REEL + Vector3(-0.1, 0.03, 0.2)
		var b2 := a + Vector3(-0.25, 0, 1.0).normalized() * hose_len
		hose.global_transform = Transform3D(Basis(Vector3.RIGHT, PI * 0.5).scaled(Vector3(1, hose_len, 1)), (a + b2) * 0.5)
		hose.look_at_from_position((a + b2) * 0.5, b2, Vector3.UP)
		hose.rotate_object_local(Vector3.RIGHT, PI * 0.5)
		hose.scale = Vector3(1, maxf(0.01, hose_len), 1)
	# she was not looking when a lost thing came back: she finds it the next time she looks out
	if pending_later != "" and story.lady.looking_out():
		story.lady.say(pending_later, 2.2)
		pending_later = ""

func _lay_print() -> void:
	if prints_n >= PRINTS_MAX or not dog.is_on_floor():
		return
	var p := dog.global_position
	if _last_print != Vector3.INF and Vector2(p.x - _last_print.x, p.z - _last_print.z).length() < 0.28:
		return
	_last_print = p
	_print_side = -_print_side
	var f := dog.forward()
	var side := Vector3(-f.z, 0, f.x) * 0.07 * _print_side
	var at := Vector3(p.x, p.y + 0.012, p.z) + side
	prints.multimesh.set_instance_transform(prints_n, Transform3D(Basis(Vector3.UP, dog.heading), at))
	prints_n += 1
	prints.multimesh.visible_instance_count = prints_n

func _lay_trail() -> void:
	if trail_n >= TRAIL_MAX:
		return
	var m: Vector3 = dog.mouth_pos()
	var p := Vector3(m.x, dog.global_position.y + 0.015, m.z)
	if _last_trail == Vector3.INF:
		_last_trail = p
		return
	var d := p - _last_trail
	var L := Vector2(d.x, d.z).length()
	if L < 0.3:
		return
	var mid := (p + _last_trail) * 0.5
	var b := Basis.looking_at(Vector3(d.x, 0, d.z).normalized(), Vector3.UP).scaled(Vector3(1, 1, L))
	trail.multimesh.set_instance_transform(trail_n, Transform3D(b, mid))
	trail_n += 1
	trail.multimesh.visible_instance_count = trail_n
	_last_trail = p

## Nothing here is tidied away: what the dog did stays for the rest of the visit
## (the book: back in its place the next morning, which is a new visit).
func tidy() -> void:
	dirty = false

func poke() -> void:
	_drink()

func snapshot() -> Dictionary:
	return {"digs": digs, "carrots": carrots, "drinks": drinks, "can": snappedf(can_tip, 0.01), "rings": rings, "counts": counts,
		"answers": answer_log.size(), "repeats": repeats, "last": last_key, "prints": prints_n, "trail": trail_n,
		"holes": holes.filter(func(h): return h.visible).size(), "hose": snappedf(hose_len, 0.1), "sock": sock != null,
		"feathers": feathers.size(), "crook": snappedf(bell_crook, 0.01), "hat": hat != null}
