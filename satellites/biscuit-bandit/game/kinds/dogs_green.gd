extends Node3D
## "Dogs" (the KINDS lane, step 6): a green with every kind of dog on it, each in its own patch
## beside a ring path round a big tree, doing what its temper does, each with a small sign showing
## its picture (no words). The player's dog (in her chosen kind) walks the ring and says hello.
## The dog, its camera and the controls are the DOG lane's, used as they stand; the kind is put on
## from outside (KindsDress). Town dogs: TownDog (cheap bodies). Signs: one picture atlas drawn once
## at the start, all signs one mesh (one draw call).

const CamScript := preload("res://scripts/follow_cam.gd")
const UiScript := preload("res://kinds/kinds_ui.gd")   # ui.gd without the room's goal strip
const SfxScript := preload("res://scripts/sfx.gd")

const RING_R := 9.0                  # the path's middle
const PATCH_R := 1.6
const OFF := 2.3                     # a patch's middle, off the path's middle
const SHADOW_NEAR := 4.0             # town dogs nearer than this cast a real shadow (brief 133: was 7)
const DRAW_FAR := 16.0              # brief 133: a town dog further than this from the lens is not drawn (a speck)

var room: Node3D
var dog: Dog
var cam: Camera3D
var ui: CanvasLayer
var sfx: Node
var town: Array = []                 # TownDog
var kinds: Array = []
var game_t := 0.0
var sign_tex: Texture2D = null
var _signs: MeshInstance3D

func _ready() -> void:
	InputSetup.ensure()
	_env()
	room = DogsRoom.new()
	room.name = "Green"
	add_child(room)
	sfx = SfxScript.new()
	add_child(sfx)
	dog = Dog.new()
	dog.name = "Dog"
	dog.room = room
	add_child(dog)
	var a0 := 0.0
	dog.global_position = _ring(a0, 0.0) + Vector3(0, 0.02, 0)
	dog.heading = _tangent_yaw(a0)
	cam = CamScript.new()
	cam.name = "FollowCam"
	cam.dog = dog
	cam.room = room
	add_child(cam)
	cam.cam_yaw = dog.heading
	cam.user_pitch = -0.1
	cam.idle_t = -1.0
	cam.snap()
	cam.current = true
	KindsDress.dress(dog, KindsDress.current(), cam)
	ui = UiScript.new()
	add_child(ui)
	ui.pressed.connect(_on_ui)
	ui.orbit.connect(func(dx, dy): cam.orbit(dx, dy))
	dog.sound.connect(func(n): sfx.play(n))
	_place_dogs()
	_make_signs()
	_bridge()

func _on_ui(what: String) -> void:
	pass

## A point on the ring at angle a (radians), d metres out from the path's middle (+ outside).
func _ring(a: float, d: float) -> Vector3:
	return Vector3(sin(a), 0, cos(a)) * (RING_R + d)

## Facing along the ring (anticlockwise seen from above).
func _tangent_yaw(a: float) -> float:
	var t := Vector3(cos(a), 0, -sin(a))
	return atan2(-t.x, -t.z)

func _place_dogs() -> void:
	for k in DogKinds.KINDS:
		if k.get("body_kind", "shapes") == "shapes":
			kinds.append(k["id"])
	var n := kinds.size()
	for i in n:
		var a := TAU * (i + 0.5) / n
		var side := 1.0 if i % 2 == 0 else -1.0
		var c := _ring(a, side * OFF)
		var d: Node3D = TownDog.place(self, kinds[i], c, PATCH_R)
		d.greeted.connect(func(_who): sfx.play("hello"))
		town.append(d)
	_welcome()

## The first second (brief 126): she opens AMONG dogs. The four friendliest kinds (not hers, not the
## tiny, shy or old ones) start near her, ahead where the lens looks: one trots up the path to meet
## her, three wait to each side looking at her, tails going. Later they wander home to their patches.
# brief 133: [metres ahead of her, metres to her left]: ONE beside her within three metres (facing her, in the
# frame), ONE trotting in from further up the path, one more waiting
const WELCOME := [[1.6, 0.9], [6.5, -1.0], [4.0, 2.6]]
var welcome_two := false
var greeters: Array = []
func _welcome() -> void:
	var hers := KindsDress.current()
	var pool := []
	for d in town:
		var k: String = d.kind_id
		if k == hers or d.is_tiny() or d.is_shy() or d.is_old():
			continue
		pool.append(d)
	pool.sort_custom(func(a, b): return float(a.temper()["friendly"]) > float(b.temper()["friendly"]))
	var fwd := Vector3(-sin(dog.heading), 0, -cos(dog.heading))
	var left := Vector3(-fwd.z, 0, fwd.x)
	for j in mini(WELCOME.size(), pool.size()):
		var d: Node3D = pool[j]
		var w: Array = WELCOME[j]
		var p: Vector3 = dog.global_position + fwd * float(w[0]) + left * float(w[1])
		p.y = 0.0
		d.global_position = p
		var to := dog.global_position - p
		d.heading = atan2(-to.x, -to.z)
		d.rotation.y = d.heading
		d.player = dog
		d._go("trot_up" if j == 1 else "notice", 6.0 if j == 1 else 4.0)
		greeters.append(d)
	# the lens: the DOG lane's own (a new place, then its two-shot holding her and the one beside her)
	if greeters.size() > 0:
		if cam.has_method("new_place"):
			cam.new_place()
		if cam.has_method("frame_two"):
			cam.frame_two(dog, greeters[0], 4.5)
			welcome_two = true

## The signs: every kind's picture drawn once into one strip (a SubViewport, its own world),
## then a board by each patch showing its cell. One mesh, one material: one draw call.
func _make_signs() -> void:
	var n := kinds.size()
	var cw := 128
	var chh := 96
	var vp := SubViewport.new()
	vp.size = Vector2i(cw * n, chh)
	vp.own_world_3d = true
	vp.transparent_bg = false
	vp.render_target_update_mode = SubViewport.UPDATE_ONCE
	add_child(vp)
	var w := Node3D.new()
	vp.add_child(w)
	var env := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.96, 0.91, 0.8)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.9, 0.88, 0.84)
	e.ambient_light_energy = 0.7
	env.environment = e
	w.add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-40, -60, 0)
	sun.light_energy = 0.8
	w.add_child(sun)
	var oc := Camera3D.new()
	oc.projection = Camera3D.PROJECTION_ORTHOGONAL
	oc.size = 1.5                     # metres of height in view: the great shaggy fits
	oc.keep_aspect = Camera3D.KEEP_HEIGHT
	w.add_child(oc)
	# every kind side on (facing left), at one scale, in its cell
	var cell_w := oc.size * float(cw) / float(chh)
	var x0 := -cell_w * n * 0.5 + cell_w * 0.5
	for i in n:
		var b: Node3D = load("res://kinds/kind_body.gd").make_dog(kinds[i], true)
		w.add_child(b)
		b.position = Vector3(x0 + cell_w * i, -0.7, 0)
		b.rotation.y = PI * 0.5
		b.set_channels({"tail_height": 0.4, "tail_wag": 0.0})
		b.animate(1.0 / 60.0, 0.0, 0.5, false, false, false)
	oc.position = Vector3(0, 0.0, 4.0)
	oc.current = true
	# the strip is wider than tall: the camera's width covers all cells
	oc.keep_aspect = Camera3D.KEEP_WIDTH
	oc.size = cell_w * n
	await RenderingServer.frame_post_draw
	await RenderingServer.frame_post_draw
	var img := vp.get_texture().get_image() if vp.get_texture() else null
	if img and not img.is_empty():
		sign_tex = ImageTexture.create_from_image(img)
	vp.queue_free()
	_build_sign_mesh(n)

func _build_sign_mesh(n: int) -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var posts := Node3D.new()
	posts.name = "SignPosts"
	add_child(posts)
	for i in n:
		var a := TAU * (i + 0.5) / n
		var side := 1.0 if i % 2 == 0 else -1.0
		# by the path's edge, beside its patch, facing the path
		var p := _ring(a + 0.09, side * 1.45)
		var face := -Vector3(sin(a), 0, cos(a)) * side       # toward the path's middle
		var right := Vector3(face.z, 0, -face.x)
		Mk.box(posts, Vector3(0.04, 0.5, 0.04), p + Vector3(0, 0.25, 0), Color(0.45, 0.32, 0.2))
		var bx := Mk.box(posts, Vector3(0.46, 0.36, 0.03), p + Vector3(0, 0.66, 0), Color(0.45, 0.32, 0.2))
		bx.look_at_from_position(bx.position, bx.position - face, Vector3.UP)
		var c := p + Vector3(0, 0.66, 0) + face * 0.02
		var hw := 0.2
		var hh := 0.15
		var u0 := float(i) / float(n)
		var u1 := float(i + 1) / float(n)
		var v0 := c + right * -hw + Vector3(0, hh, 0)
		var v1 := c + right * hw + Vector3(0, hh, 0)
		var v2 := c + right * hw + Vector3(0, -hh, 0)
		var v3 := c + right * -hw + Vector3(0, -hh, 0)
		# the picture faces the path: seen from the path, its left is the cell's left
		for q in [[v0, Vector2(u0, 0)], [v1, Vector2(u1, 0)], [v2, Vector2(u1, 1)], [v0, Vector2(u0, 0)], [v2, Vector2(u1, 1)], [v3, Vector2(u0, 1)]]:
			st.set_normal(face)
			st.set_uv(q[1])
			st.add_vertex(q[0])
	st.index()
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	if sign_tex:
		m.albedo_texture = sign_tex
	else:
		m.albedo_color = Color(0.96, 0.91, 0.8)
	_signs = MeshInstance3D.new()
	_signs.name = "SignPictures"
	_signs.mesh = st.commit()
	_signs.material_override = m
	_signs.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(_signs)
	Mk.merge_meshes(posts)

func _physics_process(dt: float) -> void:
	game_t += dt
	# town dogs near her cast a real shadow; further off, none (the shadow pass costs their triangles again)
	for d in town:
		var mi: MeshInstance3D = d.body.mesh_inst if d.body else null
		if mi:
			var near: bool = d.global_position.distance_to(dog.global_position) < SHADOW_NEAR
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if near else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			# the far side of the green: a dog of 2,000 triangles drawn as a few pixels is not drawn at all
			mi.visibility_range_end = DRAW_FAR
			mi.visibility_range_end_margin = 1.5

func _env() -> void:
	var we := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.62, 0.76, 0.9)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.82, 0.8, 0.76)
	e.ambient_light_energy = 0.45
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	e.fog_enabled = true
	e.fog_light_color = Color(0.68, 0.78, 0.88)
	e.fog_density = 0.01
	we.environment = e
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-50, 150, 0)
	sun.light_energy = 0.75
	sun.light_color = Color(1.0, 0.95, 0.86)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.65
	sun.directional_shadow_max_distance = 14.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	add_child(sun)

func state() -> Dictionary:
	var td := []
	for d in town:
		td.append(d.snapshot())
	var s: Dictionary = dog.snapshot() if dog.has_method("snapshot") else {}
	return {"place": "dogs", "kind": String(dog.get_meta("kind", "")), "dog": s, "town": td, "t": snappedf(game_t, 0.01),
		"cam": cam.snapshot() if cam.has_method("snapshot") else {}, "ui": ui.snapshot() if ui.has_method("snapshot") else {}, "signs": sign_tex != null}

func _bridge() -> void:
	# brief 133: the welcome again (the same code), for a test browser whose first frames are slow
	Bridge.handle("dogs_welcome", func(_a):
		greeters.clear()
		_welcome()
		return {"greeters": greeters.size(), "two": cam.two_shot_on() if cam.has_method("two_shot_on") else false})
	Bridge.handle("state", func(_a): return state())
	# pictures: put her on the ring at angle a (degrees), facing along it, the camera behind
	Bridge.handle("dogs_at", func(a):
		var deg := 0.0
		var off := 0.0
		if a is Dictionary:
			deg = float(a.get("a", 0.0))
			off = float(a.get("off", 0.0))
		elif a is float or a is int:
			deg = float(a)
		var r := deg_to_rad(deg)
		dog.global_position = _ring(r, off) + Vector3(0, 0.02, 0)
		dog.velocity = Vector3.ZERO
		dog.heading = _tangent_yaw(r)
		cam.cam_yaw = dog.heading
		cam.idle_t = 0.0
		cam.snap()
		return {"ok": true})
	# say hello to the nearest town dog (as the paw does)
	Bridge.handle("dogs_hello", func(a):
		var best: Node3D = null
		var bd := 99.0
		for d in town:
			var dd: float = d.global_position.distance_to(dog.global_position)
			if a is String and a != "" and d.kind_id != a:
				continue
			if dd < bd:
				bd = dd
				best = d
		if best and dog.has_method("say_hello"):
			return {"ok": dog.say_hello(best), "to": best.kind_id, "m": snappedf(bd, 0.01)}
		if best:
			best.on_dog_hello(dog)
			return {"ok": true, "to": best.kind_id, "m": snappedf(bd, 0.01)}
		return {"ok": false})
	# the cost of town dogs in one view: "six" puts six kinds in front of her (3 to 7 m, in the
	# frame) and hides the rest; "none" hides them all (the baseline); "all" puts every one back
	Bridge.handle("dogs_view", func(a):
		var mode := str(a)
		var six := ["sausage", "poodle", "husky", "spotted", "hound", "mop"]
		var fwd := Vector3(-sin(dog.heading), 0, -cos(dog.heading))
		var right := Vector3(cos(dog.heading), 0, -sin(dog.heading))
		var j := 0
		# remember each dog's own patch the first time, so "all" puts every one back home
		for d in town:
			if not d.has_meta("home"):
				d.set_meta("home", [d.patch, d.radius])
		if mode == "all":
			for d in town:
				var h: Array = d.get_meta("home")
				d.patch = h[0]
				d.radius = h[1]
				d.global_position = h[0]
				d.visible = true
				d.process_mode = Node.PROCESS_MODE_INHERIT
				d._go("stand", 1.0)
			return {"ok": true, "mode": mode, "shown": town.size()}
		if mode == "behind":
			# every kind in a row 8 m ahead of her, facing away, standing: the player's view of dogs from behind
			var n := town.size()
			for i in n:
				var d: Node3D = town[i]
				d.visible = true
				d.process_mode = Node.PROCESS_MODE_INHERIT
				var c: Vector3 = dog.global_position + fwd * 8.0 + right * (float(i) - (n - 1) * 0.5) * 0.95
				c.y = 0.0
				d.patch = c
				d.radius = 0.05
				d.global_position = c
				d.heading = dog.heading
				d._go("sit" if i % 5 == 4 else "stand", 60.0)
			return {"ok": true, "mode": mode, "shown": n}
		for d in town:
			var show: bool = mode == "all" or (mode == "six" and six.has(d.kind_id))
			d.visible = show
			d.process_mode = Node.PROCESS_MODE_INHERIT if show else Node.PROCESS_MODE_DISABLED
			if mode == "six" and show:
				var c: Vector3 = dog.global_position + fwd * (3.0 + 0.8 * j) + right * (-1.6 + 0.65 * j)
				c.y = 0.0
				d.patch = c
				d.radius = 0.6
				d.global_position = c
				j += 1
		return {"ok": true, "mode": mode, "shown": town.filter(func(d): return d.visible).size()})
	Bridge.handle("dress", func(a):
		KindsDress.dress(dog, str(a), cam)
		return {"ok": true, "kind": str(a)})


## The green: grass, the ring path, the big tree in the middle, a low hedge round the outside,
## benches. Answers the few questions the dog and the camera ask of a room.
class DogsRoom extends Node3D:
	var gap_mid := Vector3(1000, 0, 1000)
	var gap_dir := Vector3(1, 0, 0)
	var gap_width := 9.0
	var table_top_mat: StandardMaterial3D = null
	var snag_posts: Array[Vector2] = []

	func in_cover(_p: Vector3) -> bool:
		return false

	func on_bed(_p: Vector3) -> bool:
		return false

	func room_of(_p: Vector3) -> String:
		return "green"

	func _ready() -> void:
		Mk.solid(self, Vector3(40, 0.2, 40), Vector3(0, -0.1, 0), Color(0.34, 0.5, 0.26), "Floor")
		# the ring path: segments of warm gravel
		var seg := 40
		for i in seg:
			var a := TAU * i / seg
			var p := Vector3(sin(a), 0, cos(a)) * 9.0
			var b := Mk.box(self, Vector3(1.6, 0.02, 1.48), p + Vector3(0, 0.006, 0), Color(0.62, 0.55, 0.44))
			b.rotation.y = a
		# the big tree in the middle (the only thing on the green that casts a shadow, with the dogs)
		var tree := Node3D.new()
		tree.name = "Tree"
		add_child(tree)
		Mk.solid_cyl(tree, 0.45, 3.2, Vector3(0, 1.6, 0), Color(0.42, 0.3, 0.2), "Trunk")
		Mk.sphere(tree, 3.2, Vector3(0, 5.2, 0), Color(0.3, 0.5, 0.26), "", Vector3(1.0, 0.8, 1.0))
		# a low hedge round the green with a few trees, so every view has an edge
		for i in 24:
			var a := TAU * i / 24.0
			var p := Vector3(sin(a), 0, cos(a)) * 15.5
			var h := Mk.solid(self, Vector3(4.2, 0.7, 0.8), p + Vector3(0, 0.35, 0), Color(0.24, 0.4, 0.2), "Hedge")
			h.rotation.y = a
		for p in [Vector3(-14, 0, -6), Vector3(13, 0, 8), Vector3(5, 0, -14.5), Vector3(-8, 0, 13)]:
			Mk.cyl(self, 0.16, 2.4, p + Vector3(0, 1.2, 0), Color(0.42, 0.3, 0.2), "", -1.0, 8)
			Mk.sphere(self, 1.5, p + Vector3(0, 3.1, 0), Color(0.32, 0.52, 0.27), "", Vector3(1.0, 0.9, 1.0))
		# benches by the path
		for a in [0.6, 2.2, 3.9, 5.4]:
			var p := Vector3(sin(a), 0, cos(a)) * 11.0
			var b := Mk.box(self, Vector3(1.4, 0.06, 0.42), p + Vector3(0, 0.44, 0), Color(0.55, 0.38, 0.22))
			b.rotation.y = a
			var bb := Mk.box(self, Vector3(1.4, 0.4, 0.06), p + Vector3(0, 0.66, 0) + Vector3(sin(a), 0, cos(a)) * 0.2, Color(0.55, 0.38, 0.22))
			bb.rotation.y = a
		# flowers in clumps
		var rng := RandomNumberGenerator.new()
		rng.seed = 5
		for i in 30:
			var a := rng.randf() * TAU
			var r := rng.randf_range(12.5, 14.5)
			Mk.box(self, Vector3(0.22, 0.2, 0.22), Vector3(sin(a) * r, 0.1, cos(a) * r), [Color(0.95, 0.85, 0.3), Color(0.9, 0.4, 0.5), Color(0.96, 0.96, 0.92)][i % 3])
		# the ground, path, hedges, benches and flowers cast no shadow (the shadow pass draws its
		# casters' triangles again); the tree and the dogs do
		var tree_meshes := tree.find_children("*", "MeshInstance3D", true, false)
		for c in find_children("*", "GeometryInstance3D", true, false):
			if not tree_meshes.has(c):
				(c as GeometryInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		Mk.merge_meshes(self, true, tree_meshes)
