extends Node
## The phone build's start scene (WORLD lane). It puts ONE place at a time into the tree as the
## current scene, exactly as that place runs on its own, and stays alive beside it at the root
## (like an autoload, with no change to project.godot). The page's drawer talks to it through
## the bridge: "world" (what there is), "world_go" (change place). Each place keeps its own dog,
## camera and controls; changing place removes the old one from the tree first, so two places
## never share a physics frame.

## "painted": may this place's dog wear the painted body? The garden may not: the sniff lane's
## poses (nose low, the point, the dig) write onto the block dog's own bones every frame.
## Step 8: the new places first (each only if its scene is in the build), then the older ones.
const PLACES := [
	# the TOWN lane's first neighbourhood: the town with `home=1` (its north section laid by hand, the
	# south section streaming in beyond the viaduct), not built under the loading screen, like the town
	# step 10 (brief 119): Home IS the evening: the STORY lane's brain on the TOWN lane's Home (her basket by the
	# kitchen door, the cast's rounds, the clock, the save). The title and Play open it; the drawer keeps the rest.
	{"id": "home", "name": "Home", "scene": "res://story/home_evening.tscn", "painted": true, "prebuild": false},
	# the TOWN lane's own Home page (the town past the viaduct streaming in), kept for testing
	{"id": "home_town", "name": "Home, the town's page", "scene": "res://town/home/home.tscn", "painted": true, "prebuild": false},
	# the STORY lane's corner: the old lady's cottage, the cat, the mission "Her lunch" (not built under the
	# loading screen since step 10: its clock tells the hour one frame after _ready, and a place built and
	# taken straight out of the tree is not in it by then)
	{"id": "corner", "name": "Her lunch", "scene": "res://story/corner.tscn", "painted": true, "prebuild": false},
	# the town is NOT built under the loading screen: it streams its blocks in while the dog runs,
	# and that is what the owner's phone is testing (the "worst" number on the pill)
	{"id": "town", "name": "Town", "scene": "res://town/town.tscn", "painted": true, "prebuild": false},
	{"id": "street", "name": "Street", "scene": "res://street/street.tscn", "painted": true},
	# this lane's line-up: the CAST lane's cat, five residents and the scruffy dog, each answering her
	{"id": "lineup", "name": "Meet the neighbours", "scene": "res://world/lineup.tscn", "painted": true},
	# the SOUND lane's board: every sound as a button (no 3D, no dog)
	{"id": "sounds", "name": "Sounds", "scene": "res://sound/board.tscn", "painted": false, "prebuild": false},
	{"id": "kitchen", "name": "Kitchen", "scene": "res://main.tscn", "painted": true},
	{"id": "garden", "name": "Garden", "scene": "res://snout/garden.tscn", "painted": false},
	{"id": "meet", "name": "Meet the dog", "scene": "res://hero/show.tscn", "painted": false},
	# the KINDS lane (brief 133), drawer places only, not part of the evening: the chooser and the green
	{"id": "choose", "name": "Choose a dog", "scene": "res://kinds/choose.tscn", "painted": false, "prebuild": false},
	{"id": "dogs_green", "name": "Dogs on the green", "scene": "res://kinds/dogs_green.tscn", "painted": false, "prebuild": false},
]
## The page opens here unless `?place=` says otherwise (falls back to the first place in the build).
const START_PLACE := "home"     # step 10: the page opens on the title over Home (the evening)
## The painted dog (HERO lane): a body on the body contract, over a model that is not in git.
const HERO_BODY := "res://hero/hero_body.gd"
const HERO_MODEL := "res://hero/assets/dog_rigged.glb"

var places: Array = []          # the PLACES whose scene is in this build
var current := ""
var place: Node = null
var last_switch_ms := 0.0
var switches: Array = []        # [id, ms, built] for every change, the first one included
var builds := {}                # id -> ms its first build took
var _packed := {}
var _built := {}            # id -> the place, kept out of the tree while another is in view
var dog_look := "blocks"        # "blocks" (the dog lane's shapes) or "painted" (the hero lane's model)
var _bodies := {}               # dog instance id -> {"blocks": body, "painted": body}, kept out of the tree when not worn
var warm := true                # draw the town's materials once, hidden, under the loading screen
var warm_ms := -1.0             # how long that one frame of warm-up took to set up
var town_t := 0.0               # game seconds spent in the town (the town keeps no clock of its own)
var probe: Node = null          # step 9's proofs (world_probe.gd): which way she faces
var light: Node = null          # the four lights (world_light.gd): a look proof behind the drawer's Light pick
var look: Node = null           # step 10's look (world_look.gd): the drawer's "Look: full / light"
var title: Node = null          # step 10's title (world_title.gd): the world behind the page's title
var cues: Node = null           # step 10: the evening's sounds joined from the world's side (world_cues.gd)
## The dog's shadow in every place (step 8): "real" (her whole mesh drawn again into the shadow map),
## "proxy" (the STORY lane's stand-in: a few hundred triangles on her own skeleton, the same pose),
## "blob" (a soft round disc under her, no shadow pass). `?dogshadow=` picks; the bridge "dog_shadow".
var dog_shadow := "proxy"

func _ready() -> void:
	name = "World"
	for p in PLACES:
		if ResourceLoader.exists(p["scene"]):
			places.append(p)
	Bridge.handle("world", func(_a): return info())
	Bridge.handle("world_go", func(a): return go(str(a)))
	Bridge.handle("world_set", func(a): return choose(a))
	Bridge.handle("dog_shadow", func(a):
		if str(a) in ["real", "proxy", "blob"]:
			dog_shadow = str(a)
		return {"ok": true, "dog_shadow": dog_shadow, "tris": _shade_dogs(place)})
	light = preload("res://world/world_light.gd").new()
	add_child(light)
	Bridge.handle("light", func(_a): return light.info())
	title = preload("res://world/world_title.gd").new()
	title.set("world", self)
	add_child(title)
	Bridge.handle("title", func(a): return title.call("handle", a))
	# brief 119: the evening's sounds that had no caller (world_cues.gd watches the story's evening)
	cues = preload("res://world/world_cues.gd").new()
	cues.name = "Cues"
	add_child(cues)
	Bridge.handle("cues", func(_a): return cues.get("counts"))
	# pictures only (a page with ?test=1): the follow camera's place made N seconds old, as after N seconds of play
	# (this box draws a frame in 10 s and more: the DOG lane's beat lens waits for a place's first 20 s to pass)
	Bridge.handle("cam_age", func(a):
		if not (OS.has_feature("web") and str(JavaScriptBridge.eval("location.search", true)).find("test=1") >= 0):
			return {"error": "pictures only (?test=1)"}
		var c := get_viewport().get_camera_3d()
		if c != null and "place_t" in c:
			c.set("place_t", float(a) if a != null else 30.0)
			return {"ok": true, "place_t": c.get("place_t")}
		return {"error": "no follow camera"})
	# brief 119: the page decides whether a title is shown (window.bbTitleWanted, set before the engine starts);
	# when it is, the title holds the game from the first frame, so Home's evening is built held (nothing moves on
	# and nothing is saved under the title) and no first visit is ever offered Continue
	if OS.has_feature("web"):
		title.set("on", str(JavaScriptBridge.eval("window.bbTitleWanted === true ? '1' : '0'", true)) == "1")
	elif OS.get_cmdline_user_args().has("--title"):
		title.set("on", true)
	look = preload("res://world/world_look.gd").new()
	look.set("world", self)
	look.set("light", light)
	add_child(look)
	# step 9: which way she faces (world_probe.gd), with her forward as an arrow in screen pixels
	probe = preload("res://world/world_probe.gd").new()
	probe.set("world", self)
	add_child(probe)
	Bridge.handle("facing", func(_a): return probe.call("measure", true))
	# measuring the lights: real omni lamps instead of the painted pools, the dog's own light off
	Bridge.handle("light_opts", func(a):
		var d: Dictionary = a if a is Dictionary else {}
		if d.has("real"):
			light.set("real_lamps", bool(d["real"]))
		if d.has("dog"):
			light.set("dog_light_on", bool(d["dog"]))
		if d.has("energy"):
			light.set("real_energy", float(d["energy"]))
		if d.has("range"):
			light.set("real_range", float(d["range"]))
		return light.pick(str(light.get("which"))))
	# pictures only: hold the place's follow camera at a dog-relative spot (null lets go)
	Bridge.handle("cam_shot", func(a):
		var c = place.get("cam") if place != null else null
		if c == null or not ("shot" in c):
			return {"error": "no follow camera"}
		c.set("shot", a if a is Dictionary else null)
		return {"ok": true})
	var start: String = places[0]["id"] if places.size() > 0 else ""
	if not _find(START_PLACE).is_empty():
		start = START_PLACE
	var prebuild := true
	if OS.has_feature("web"):
		var q := str(JavaScriptBridge.eval("location.search", true))
		var m := RegEx.create_from_string("place=([a-z]+)").search(q)
		if m and _find(m.get_string(1)).size() > 0:
			start = m.get_string(1)
		prebuild = q.find("prebuild=0") < 0
		var ms := RegEx.create_from_string("dogshadow=([a-z]+)").search(q)
		if ms and ms.get_string(1) in ["real", "proxy", "blob"]:
			dog_shadow = ms.get_string(1)
		warm = q.find("warm=0") < 0
	else:
		for a in OS.get_cmdline_user_args():
			if a.begins_with("--place="):
				start = a.substr(8)
			elif a.begins_with("--dog="):     # headless: wear this body from the start
				_choose_later.call_deferred(a.substr(6))
			elif a.begins_with("--dogshadow="):
				dog_shadow = a.substr(12)
			elif a == "--no-prebuild":
				prebuild = false
			elif a == "--no-warm":
				warm = false
			elif a == "--no-guard":
				guard_on = false
			elif a.begins_with("--tour="):    # headless measure: change place every second
				_tour.call_deferred(a.substr(7).split(","))
			elif a.begins_with("--portrait="):  # headless proof: the portrait drift never behind a wall
				var parts := a.substr(11).split(":", true, 1)
				var spots := []
				for t in parts[1].split(";"):
					var v := t.split(",")
					spots.append([float(v[0]), float(v[1]), float(v[2]), float(v[3]) if v.size() > 3 else 0.0])
				probe.call_deferred("portrait", parts[0], spots)
				start = ""
			elif a.begins_with("--facing="):  # headless proof: which way she faces at second one (world_probe.gd)
				probe.call_deferred("facing", a.substr(9).split(","))
				start = ""
	if start != "":
		_start.call_deferred(start, prebuild)

## Build every place once, before the first frame (under the page's "Starting the game"), each
## put in and taken straight out of the tree in the same moment, so no two places ever share a
## physics step. Then every change of place is a swap that takes a few milliseconds.
func _start(start: String, all: bool) -> void:
	# step 10: the page opens on the title over Home, and a player never needs the drawer: its places are
	# built when first opened (a few hundred ms each), not all under the loading screen at every visit
	if all and start != START_PLACE:
		for p in places:
			if p["id"] == start or not bool(p.get("prebuild", true)):
				continue
			var t0 := Time.get_ticks_usec()
			var node: Node = (load(p["scene"]) as PackedScene).instantiate()
			get_tree().root.add_child(node)
			get_tree().root.remove_child(node)
			_built[p["id"]] = node
			builds[p["id"]] = snappedf((Time.get_ticks_usec() - t0) / 1000.0, 0.1)
	_switch(start)
	builds[start] = snappedf(last_switch_ms, 0.1)
	if warm and not _find("town").is_empty():
		_warm_up()

## The cheap cure tried for the town's once-a-page stall: the first frame (still under the loading
## screen) also draws one tiny thing, far smaller than a pixel, just in front of the lens, with every
## material and mesh kind the town uses, so their shaders are made before the town is ever entered.
## The town has four: the shared vertex-colour material on an indexed mesh that casts a shadow (blocks,
## bins), the same on a plain triangle list with no shadow (shells, the skyline), the sky dome's
## (unshaded, inside out, no fog) and the dog's round shadow (see-through, unshaded).
func _warm_up() -> void:
	var t0 := Time.get_ticks_usec()
	var cam := get_viewport().get_camera_3d()
	if cam == null:
		return
	var holder := Node3D.new()
	holder.name = "WarmUp"
	cam.add_child(holder)
	holder.position = Vector3(0, 0, -0.5)
	holder.scale = Vector3.ONE * 0.001
	var tri := PackedVector3Array([Vector3(-1, -1, 0), Vector3(1, -1, 0), Vector3(0, 1, 0), Vector3(0, 0, -1)])
	var nrm := PackedVector3Array([Vector3(0, 0, 1), Vector3(0, 0, 1), Vector3(0, 0, 1), Vector3(0, 0, 1)])
	var col := PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE])
	var kinds := [
		[PackedInt32Array([0, 1, 2, 0, 2, 3]), StreetGeo.shared_mat(), true],
		[null, StreetGeo.shared_mat(), false],
	]
	var dm := StandardMaterial3D.new()
	dm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	dm.vertex_color_use_as_albedo = true
	dm.cull_mode = BaseMaterial3D.CULL_FRONT
	dm.disable_fog = true
	dm.disable_receive_shadows = true
	kinds.append([null, dm, false])
	var bm := StandardMaterial3D.new()
	bm.albedo_color = Color(0.05, 0.05, 0.08, 0.38)
	bm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	bm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	kinds.append([null, bm, false])
	if light != null:
		for lm in light.warm_mats():
			kinds.append([null, lm, false])
	for k in kinds:
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = tri if k[0] != null else tri.slice(0, 3)
		arr[Mesh.ARRAY_NORMAL] = nrm if k[0] != null else nrm.slice(0, 3)
		arr[Mesh.ARRAY_COLOR] = col if k[0] != null else col.slice(0, 3)
		if k[0] != null:
			arr[Mesh.ARRAY_INDEX] = k[0]
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mi := MeshInstance3D.new()
		mi.mesh = am
		mi.material_override = k[1]
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if k[2] else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.extra_cull_margin = 1.0
		holder.add_child(mi)
	_warm_shapes()
	warm_ms = (Time.get_ticks_usec() - t0) / 1000.0
	# drawn in this frame and the next (process_frame comes before each draw; frame_post_draw never
	# comes in a headless run), then gone
	await get_tree().process_frame
	await get_tree().process_frame
	await get_tree().process_frame
	holder.queue_free()
	print("world: warm-up drawn (%.1f ms to set up)" % warm_ms)

## The stall itself (found 4 Dec, 13:35): the street's shape baker keeps each round shape it has used
## (a cylinder of a given taper, a sphere) in a cache, and the FIRST use of each one asks the renderer
## for the shape's points back (PrimitiveMesh.get_mesh_arrays), which makes the page wait until the
## GPU has finished everything before it. Drawn in software here that is a whole frame, 1 to 2.5 s;
## on a phone it is one GPU frame. The town uses 15 shapes the street does not (tapered trunks, posts,
## the bandstand). So under the loading screen every block's pieces are run once into a holder that is
## never put in the scene (no colliders, nothing drawn, thrown away): only the shape cache is kept.
var shapes_ms := -1.0
var shapes_new := 0
func _warm_shapes() -> void:
	var t0 := Time.get_ticks_usec()
	var geo_s = load("res://street/geo.gd")
	var before: int = (geo_s.get("_prims") as Dictionary).size() if geo_s and geo_s.get("_prims") != null else 0
	var TD = load("res://town/town_data.gd")
	var TG = load("res://town/town_geo.gd")
	var TK = load("res://town/town_kinds.gd")
	if TD == null or TG == null or TK == null:
		return
	var n := 5
	var sd := 4122
	if OS.has_feature("web"):
		var q := str(JavaScriptBridge.eval("location.search", true))
		var mn := RegEx.create_from_string("[?&]n=([0-9]+)").search(q)
		var ms := RegEx.create_from_string("[?&]seed=([0-9]+)").search(q)
		if mn: n = int(mn.get_string(1))
		if ms: sd = int(ms.get_string(1))
	# the shapes of the town's ground, edges and landmarks (built in the frame the town is entered),
	# as the town asked for them on 4 Dec; a shape it no longer uses costs one tiny wait here, nothing else
	var g0 = TG.new(Node3D.new())
	for key in ["cyl|0.120|8", "cyl|0.940|12", "cyl|0.936|12", "cyl|0.932|12", "cyl|0.927|12", "cyl|0.921|12",
			"cyl|0.914|12", "cyl|0.111|10", "cyl|1.000|16", "cyl|0.042|8"]:
		g0._prim(key)
	g0.parent.free()
	var data = TD.new(n, sd)
	for j in n:
		for i in n:
			for lod in [0, 1, 2]:
				var root := Node3D.new()
				var g = TG.new(root)
				if lod != 0:
					g.one_group = "shell" if lod == 1 else "far"
				var rng := RandomNumberGenerator.new()
				rng.seed = data.block_seed(i, j)
				var ps: Array = TK.pieces(data.kind(i, j), lod, g, rng)
				g.solid_ok = false
				for pc in ps:
					(pc as Callable).call()
				g.chunks.clear()
				root.free()
	shapes_new = ((geo_s.get("_prims") as Dictionary).size() if geo_s.get("_prims") != null else 0) - before
	shapes_ms = (Time.get_ticks_usec() - t0) / 1000.0
	print("world: town shapes warmed, %d new, %.1f ms" % [shapes_new, shapes_ms])

## The town keeps no game clock and answers no "state"; the drawer's tests and the pill need both.
func _physics_process(dt: float) -> void:
	if current == "town" or current == "home":
		town_t += dt
	_hold_behind()
	_guard_portrait(dt)

## Step 9 (STEP8-LOOK 5: "a blank white rectangle sits top right in both Evening frames"): it is the
## parked van's rear end, a flat white face square to the low sun and to the player at second one. The
## street lane's van gets, from outside, what a van's back has: two doors with a seam and windows,
## handles, tail lights, a bumper and a plate (one merged mesh, one draw call, no shadow).
func _van_back(node: Node) -> void:
	var vb := Node3D.new()
	vb.name = "VanBack"
	node.add_child(vb)
	var x := StreetWorld.VAN.position.x - 0.012          # the rear face, x = -1.0 (the van's body spans to its cab at +x)
	var zc := StreetWorld.VAN.get_center().y
	var w := StreetWorld.VAN.size.y
	var y0 := 0.35                                       # the body's floor; its top is at 2.25
	Mk.box(vb, Vector3(0.02, 1.55, 0.03), Vector3(x, y0 + 0.95, zc), Color(0.5, 0.52, 0.55))          # the doors' seam
	Mk.box(vb, Vector3(0.02, 1.78, w - 0.06), Vector3(x + 0.004, y0 + 0.95, zc), Color(0.86, 0.87, 0.86))  # the doors, a shade off the body
	for sz in [-1.0, 1.0]:
		Mk.box(vb, Vector3(0.025, 0.42, w * 0.5 - 0.3), Vector3(x - 0.004, y0 + 1.42, zc + sz * w * 0.25), Color(0.2, 0.26, 0.34))   # rear windows (not the glass colour the night lights)
		Mk.box(vb, Vector3(0.03, 0.05, 0.16), Vector3(x - 0.006, y0 + 0.92, zc + sz * 0.13), Color(0.28, 0.28, 0.3))                 # handles
		Mk.box(vb, Vector3(0.03, 0.36, 0.13), Vector3(x - 0.006, y0 + 0.58, zc + sz * (w * 0.5 - 0.1)), Color(0.78, 0.12, 0.1))      # tail lights
	Mk.box(vb, Vector3(0.025, 0.22, w - 0.04), Vector3(x - 0.002, y0 + 0.75, zc), Color(0.25, 0.45, 0.78))   # the side's blue stripe, round the back
	Mk.box(vb, Vector3(0.1, 0.2, w + 0.06), Vector3(x - 0.04, y0 + 0.08, zc), Color(0.22, 0.22, 0.24))       # bumper
	Mk.box(vb, Vector3(0.02, 0.13, 0.52), Vector3(x - 0.095, y0 + 0.08, zc), Color(0.95, 0.82, 0.3))         # plate
	Mk.merge_meshes(vb)
	for c in vb.get_children():
		if c is GeometryInstance3D:
			(c as GeometryInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

## Step 9 (STEP8-LOOK 4): "Her lunch opens on the table and the lady without the dog in frame". The
## story's opening look (its own camera, its own file) starts at her window. From outside, one shot
## is put in front of it: from behind and above the dog, looking past her to the old lady's cottage,
## so second one is the dog and what she wants; then the story's look cuts to the window and goes on as before.
func _open_on_dog(node: Node) -> void:
	var it = node.get("intro")
	var d = node.get("dog")
	if it == null or not is_instance_valid(it) or bool(it.get("done")) or float(it.get("t")) > 0.0 or d == null:
		return
	var keys: Array = it.get("keys")
	if keys.size() < 2:
		return
	var dp: Vector3 = (d as Node3D).global_position
	var f: Vector3 = d.call("forward")
	var lady: Vector3 = keys[0][1]
	var eye := dp - f * 2.5 + Vector3(0, 1.55, 0)
	var aim := (dp + Vector3(0, 0.45, 0)).lerp(lady, 0.3)
	# held, easing in a little, then a CUT to her window: step 9's release glided from here to the window and
	# passed the cottage's corner on the way (a second of wall and drainpipe, the dog gone)
	var eye2 := eye.lerp(dp + Vector3(0, 0.6, 0), 0.18)
	keys.insert(0, [eye, aim, 0.0])
	keys.insert(1, [eye2, aim, 1.8])
	keys[2][2] = 0.02
	it.set("keys", keys)
	(it as Camera3D).global_position = eye
	(it as Camera3D).look_at(aim, Vector3.UP)
	(it as Camera3D).fov = 58.0

## Step 9 (STEP8-LOOK 4, the worst view of step 8): the chase camera's portrait (after five still seconds
## it drifts round to her face) must never pass through a wall. Before it starts and every quarter second
## while it drifts, the arc from where the lens is now round to her front is tested: a ray from her head
## to the lens at nine points along it, against any solid but her own body. Anything in the way: the
## portrait does not start, or it turns back behind her. The camera is the DOG lane's: only its idle clock
## is set from here (asked of the DOG lane: the same test inside follow_cam.gd).
var _guard_t := 0.0
var portrait_held := 0
var guard_on := true                # --no-guard (headless): the proof's "before"
func _guard_portrait(dt: float) -> void:
	_guard_t -= dt
	if not guard_on or _guard_t > 0.0 or place == null or not is_instance_valid(place) or not place.is_inside_tree():
		return
	var c := get_viewport().get_camera_3d()
	if c == null or not ("front_w" in c and "idle_t" in c and "cam_yaw" in c and "boom" in c):
		return
	var d = c.get("dog")
	if d == null or not is_instance_valid(d) or not (d as Node3D).is_inside_tree():
		return
	var fa := 5.0
	var idle := float(c.get("idle_t"))
	var fw := float(c.get("front_w"))
	if idle < fa - 0.4 and fw <= 0.0:
		return
	_guard_t = 0.25
	if not portrait_clear(c, d):
		c.set("idle_t", minf(idle, fa - 1.0))
		portrait_held += 1

func portrait_clear(c: Camera3D, d: Node3D) -> bool:
	var head := d.global_position + Vector3(0, 0.45, 0)
	var y0 := float(c.get("cam_yaw"))
	var y1 := float(d.get("heading")) + PI
	if float(c.get("front_w")) > 0.0 and "front_yaw" in c:
		y1 = float(c.get("front_yaw"))
	var b0 := float(c.get("boom"))
	var p0 := deg_to_rad(float(c.get("pitch"))) if "pitch" in c else -0.26
	var ss := (d as Node3D).get_world_3d().direct_space_state
	for i in 9:
		var k := i / 8.0
		var y := lerp_angle(y0, y1, k)
		var b := lerpf(b0, 1.35, k)
		var p := lerpf(p0, deg_to_rad(-3.0), k)
		var look := Vector3(-sin(y) * cos(p), sin(p), -cos(y) * cos(p))
		var lens := head - look * (b + 0.2)
		var q := PhysicsRayQueryParameters3D.create(head, lens, 0xFFFFFFFF, [(d as CollisionObject3D).get_rid()])
		if not ss.intersect_ray(q).is_empty():
			return false
	return true

## While a place's own opening look plays (the story's "Her lunch": about six seconds on its own camera),
## the chase camera underneath would count her as idle and drift round to her face, so the opening look
## handed over to a camera IN FRONT of her (STEP7-LOOK: "she sat under the Run and Grab buttons"). Hold
## the chase camera behind her until the opening look is done; the look itself is the story lane's.
func _hold_behind() -> void:
	if place == null or not is_instance_valid(place):
		return
	var it = place.get("intro")
	if it == null or not is_instance_valid(it) or bool(it.get("done")):
		return
	var c = place.get("cam")
	var d = place.get("dog")
	if c == null or d == null:
		return
	c.set("idle_t", 0.0)
	c.set("front_w", 0.0)
	var m = d.get("mood")
	if m != null and "still_t" in m:
		m.set("still_t", 0.0)

func _town_bridge(node: Node) -> void:
	# pictures only: the town's build budget a frame, in microseconds (normal 3000)
	Bridge.handle("town_budget", func(a):
		var st: Node = node.get("stream")
		if st == null:
			return {"error": "no stream"}
		st.set("budget_us", int(a))
		return {"ok": true, "budget_us": st.get("budget_us")})
	# put the dog down at x, z facing yaw and let it go (the town's own "view" holds it for a picture)
	Bridge.handle("town_at", func(a):
		var v: Array = a if a is Array else [0, 0, 0]
		var r = node.call("view", "at:%f:%f:%f" % [float(v[0]), float(v[1]), float(v[2])])
		node.set("hold", false)
		node.set("view_name", "")
		return r)
	Bridge.handle("state", func(_a):
		var d: Node = node.get("dog")
		var ui: Node = node.get("ui")
		var cam: Node = node.get("cam")
		var td = node.get("data")
		var w0: Vector3 = td.run_path(2.0)[0] if td else Vector3.ZERO
		return {"t": snappedf(town_t, 0.01), "dog": d.snapshot() if d and d.has_method("snapshot") else {},
			"ui": ui.snapshot() if ui and ui.has_method("snapshot") else {},
			"cam": cam.snapshot() if cam and cam.has_method("snapshot") else {}, "corner": [w0.x, w0.z], "place": "town"})

func info() -> Dictionary:
	return {"places": places.map(func(p): return {"id": p["id"], "name": p["name"]}),
		"current": current, "switch_ms": snappedf(last_switch_ms, 0.1), "switches": switches, "builds": builds,
		"choices": choices(), "warm": warm, "warm_ms": snappedf(warm_ms, 0.1),
		"notes": ["The light changes outdoors: the Street, the Town, Her lunch."] if light != null else [],
		"shapes_ms": snappedf(shapes_ms, 0.1), "shapes_new": shapes_new}

## Other choices the drawer shows: [{id, name, current, options: [{id, name}]}].
func choices() -> Array:
	var out := []
	if look != null:
		out.append(look.choice())
	if light != null:
		out.append(light.choice())
	if has_painted():
		out.append({"id": "dog", "name": "Dog", "current": dog_look,
			"options": [{"id": "blocks", "name": "Blocks"}, {"id": "painted", "name": "Painted"}]})
	return out

func has_painted() -> bool:
	return ResourceLoader.exists(HERO_BODY) and ResourceLoader.exists(HERO_MODEL)

func choose(a) -> Dictionary:
	var d: Dictionary = a if a is Dictionary else {}
	if str(d.get("key", "")) == "look" and look != null:
		return look.set_mode(str(d.get("value", "")))
	if str(d.get("key", "")) == "light" and light != null:
		# step 10: the drawer's pick is the same call the STORY lane's clock makes (plan part 4)
		var w := str(d.get("value", ""))
		if w != "midday" and not light.PRESETS.has(w) and not light.FULL.has(w):
			return {"error": "no light " + w}
		# brief 119 (the STORY lane's ask): in a place with the story's clock the pick SETS the clock, which tells
		# every listener and is saved; anywhere else it tells the listeners itself
		var ck = place.get("clock") if place != null else null
		if ck != null and (ck as Object).has_method("set_part") and w in ["morning", "midday", "evening", "night"]:
			(ck as Object).call("set_part", w, float(d.get("fade", 0.0)), "drawer")
		else:
			get_tree().call_group("day_listener", "on_day_part", w, float(d.get("fade", 0.0)))
		return {"ok": true, "light": light.get("which"), "look": look.get("mode") if look else ""}
	if str(d.get("key", "")) == "dog" and has_painted():
		var want := str(d.get("value", ""))
		if want != "blocks" and want != "painted":
			return {"error": "no dog " + want}
		dog_look = want
		var t0 := Time.get_ticks_usec()
		for id in _built:
			_dress(id, _built[id])
		if get_tree().current_scene != _built.get(current):
			_dress(current, get_tree().current_scene)    # the place in view was reloaded by its own restart
		if light != null:
			light.call("_tag_dogs")
		return {"ok": true, "dog": dog_look, "ms": snappedf((Time.get_ticks_usec() - t0) / 1000.0, 0.1)}
	return {"error": "no such choice"}

## Put the chosen body on every dog in a place, as the body contract says (from outside, no edit to
## the dog). The body taken off is kept, not freed, so changing back costs nothing and keeps what the
## place did to it (the street's thinner shadows).
func _dress(id: String, node) -> void:
	if not is_instance_valid(node):
		return
	var want := dog_look if bool(_find(id).get("painted", false)) else "blocks"
	for n in node.find_children("*", "CharacterBody3D", true, false):
		if not (n is Dog):
			continue
		var cur: Node3D = n.get("body")
		if cur == null:
			continue
		var key: int = n.get_instance_id()
		if not _bodies.has(key):
			_bodies[key] = {"blocks": cur}
		var have: Dictionary = _bodies[key]
		if not have.has(want):
			have[want] = (load(HERO_BODY) as GDScript).new()
		var nb: Node3D = have[want]
		if nb == cur:
			continue
		n.remove_child(cur)
		nb.name = "Body"
		n.add_child(nb)
		nb.transform = cur.transform
		n.set("body", nb)

func go(id: String) -> Dictionary:
	if _find(id).is_empty():
		return {"error": "no place " + id}
	if id != current:
		_switch.call_deferred(id)
	return {"ok": true, "going": id}

func _tour(ids: PackedStringArray) -> void:
	for id in ids:
		await get_tree().create_timer(1.0).timeout
		var t0 := Time.get_ticks_usec()
		_switch(id)
		await get_tree().process_frame
		print("world: %s first frame after %.1f ms" % [id, (Time.get_ticks_usec() - t0) / 1000.0])

func _choose_later(v: String) -> void:
	await get_tree().process_frame
	print("world: dog ", choose({"key": "dog", "value": v}))

func _find(id: String) -> Dictionary:
	for p in places:
		if p["id"] == id:
			return p
	return {}

func _switch(id: String) -> void:
	var p := _find(id)
	if p.is_empty():
		return
	var t0 := Time.get_ticks_usec()
	var tree := get_tree()
	var root := tree.root
	var old := tree.current_scene
	if old != null and old != self:
		root.remove_child(old)       # out of the tree now: its bodies leave the physics space at once
		_built[current] = old         # kept, not freed: coming back takes no time and finds it as it was
	var t1 := t0
	var node: Node = _built.get(id)
	var fresh := node == null or not is_instance_valid(node)
	if fresh:
		if not _packed.has(id):
			_packed[id] = load(p["scene"])
		t1 = Time.get_ticks_usec()
		node = (_packed[id] as PackedScene).instantiate()
		_built[id] = node
	root.add_child(node)
	tree.current_scene = node
	place = node
	current = id
	if dog_look != "blocks":
		_dress(id, node)
	if id == "town" or id == "home":
		_town_bridge(node)
	if light != null:
		light.show(id, node)
	if look != null:
		look.show(id, node)
	if id == "home" or id == "town":
		_home_cast.call_deferred(node)
	if cues != null:
		cues.call("watch", node if "evening" in node else null)
	if not fresh:
		# the bridge answers for the place in view again (each place registers in _bridge)
		if node.has_method("_bridge") and node.get_method_argument_count("_bridge") == 0:
			node.call("_bridge")
		var cams := node.find_children("*", "Camera3D", true, false)
		for c in cams:
			if (c as Camera3D).current:
				(c as Camera3D).make_current()
				break
	_settle(node)
	if id == "corner":
		_open_on_dog(node)
	if id == "street" and not node.has_node("VanBack"):
		_van_back(node)
	_shade_dogs.call_deferred(node)
	last_switch_ms = (Time.get_ticks_usec() - t0) / 1000.0
	switches.append([id, snappedf(last_switch_ms, 0.1), fresh])
	print("world: %s in %.1f ms (%s, load %.1f ms), camera %s" % [id, last_switch_ms, "built" if fresh else "kept",
		(t1 - t0) / 1000.0, str(get_viewport().get_camera_3d().get_path()) if get_viewport().get_camera_3d() else "none"])
	if OS.has_feature("web"):
		JavaScriptBridge.eval("window.bbPlace = '%s'; if (window.bbOnPlace) window.bbOnPlace('%s');" % [id, id], true)

## Second one, from behind (step 8; STEP7-LOOK: the Street opened with her turned to the lens). Every
## place opens on its own follow camera BEHIND the dog: the portrait (the camera drifting round to her
## face after five still seconds) is put back to its start, because a place kept out of the tree, or
## the start place waiting under the loading screen, has counted those seconds already. A first entry
## keeps the place's own start angle; coming back (the dog where she was left) swings it behind her.
## An opening look that has its own camera (the story's) is left alone: only the follow camera moves.
## Step 9 (STEP8-LOOK 1, "she still looks at the lens at second one"): the camera WAS behind her (rule
## world-facing). From dead behind at the chase camera's height, the pale tuft on the crown of her head,
## the blue collar ring under it and the two hanging ears read as a small face, and her high cream tail
## plume under them as a pale chest (the quick look, `NOTES-world.md`). Swung 25 degrees round to her right
## her length, her ear and her muzzle's line show and she reads as a dog walking away. Her forward and the
## lens's still agree (cos 25 = 0.9); the follow camera eases in behind her by itself once she moves.
## Which shoulder, by place: the view swings toward what is worth trotting to (the Town's terraces are on
## her right at its start, so there the lens stands behind her LEFT shoulder; elsewhere her right).
const SETTLE_SIDE := 0.44
const SETTLE_SIDES := {"town": -0.44}
func _settle(node: Node) -> void:
	if not (node is Node3D):
		return
	for c in node.find_children("*", "Camera3D", true, false):
		if not ("front_w" in c and "idle_t" in c and "cam_yaw" in c):
			continue
		var d = c.get("dog")
		if d == null or not is_instance_valid(d):
			continue
		c.set("front_w", 0.0)
		c.set("idle_t", minf(float(c.get("idle_t")), 0.0))
		c.set("shot", null)
		var m = d.get("mood")
		if m != null and "still_t" in m:
			m.set("still_t", 0.0)
		d.set("look_hint", null)
		# step 9: a three-quarter view from behind her right shoulder, never dead behind (see SETTLE_SIDE)
		c.set("cam_yaw", wrapf(float(d.get("heading")) + float(SETTLE_SIDES.get(current, SETTLE_SIDE)), -PI, PI))
		if c.has_method("snap"):
			c.call("snap")

## Put the chosen shadow on every dog of shapes in a place, from outside (no edit to the dog's files).
## Returns the shadow triangles of the dogs it dressed. A painted dog keeps its own stand-in.
func _shade_dogs(node) -> int:
	if node == null or not is_instance_valid(node) or not node.is_inside_tree():
		return -1
	if node.get("blob") is MeshInstance3D:
		return -2          # the street lays its own soft blob under her (the street lane's choice): left alone
	var tris := 0
	for n in node.find_children("*", "CharacterBody3D", true, false):
		if not (n is Dog):
			continue
		var body = n.get("body")
		var mi = body.get("mesh_inst") if body != null else null
		if not (mi is MeshInstance3D):
			continue
		var holder: Node = (mi as MeshInstance3D).get_parent()
		var proxy: Node = holder.get_node_or_null("ShadowProxy")
		var blob: Node = n.get_node_or_null("WorldBlob")
		if dog_shadow == "proxy" and proxy == null:
			tris = ShadowProxy.for_dog(body)
			proxy = holder.get_node_or_null("ShadowProxy")
		if proxy != null:
			(proxy as GeometryInstance3D).visible = dog_shadow == "proxy"
			if dog_shadow == "proxy":
				tris = ((proxy as MeshInstance3D).mesh.surface_get_array_index_len(0) / 3) if (proxy as MeshInstance3D).mesh else 0
		(mi as MeshInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if dog_shadow == "real" else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if dog_shadow == "real":
			tris = (mi as MeshInstance3D).mesh.surface_get_array_index_len(0) / 3 if (mi as MeshInstance3D).mesh else 0
		if dog_shadow == "blob" and blob == null:
			blob = _blob()
			blob.name = "WorldBlob"
			n.add_child(blob)
		if blob != null:
			(blob as Node3D).visible = dog_shadow == "blob"
			if dog_shadow == "blob":
				tris = 16
	return tris

## A soft round shadow: a 16-sided disc, dark in the middle and clear at the rim, unshaded, just
## above the ground under the dog (one draw call, 16 triangles, no shadow pass).
func _blob() -> MeshInstance3D:
	var V := PackedVector3Array([Vector3(0, 0.012, 0)])
	var C := PackedColorArray([Color(0.1, 0.08, 0.12, 0.42)])
	var I := PackedInt32Array()
	for i in 16:
		var a := TAU * i / 16.0
		V.append(Vector3(cos(a) * 0.3, 0.012, sin(a) * 0.48))
		C.append(Color(0.1, 0.08, 0.12, 0.0))
		I.append_array([0, 1 + i, 1 + (i + 1) % 16])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_COLOR] = C
	arr[Mesh.ARRAY_INDEX] = I
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.vertex_color_use_as_albedo = true
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.disable_receive_shadows = true
	var mi := MeshInstance3D.new()
	mi.mesh = am
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.top_level = false
	return mi

func _exit_tree() -> void:
	for k in _built:
		var n = _built[k]
		if is_instance_valid(n) and n.get_parent() == null:
			n.queue_free()
	for k in _bodies:
		for b in _bodies[k].values():
			if is_instance_valid(b) and b.get_parent() == null:
				b.queue_free()

## Step 10 (brief 129, the look's second pass): the CAST lane's neighbours on their rounds stand in Home,
## so every view of Home is measured, and played, with the cast present. Added ONCE under the place's
## HomeWorld at its origin, as the cast's notes say. If the STORY lane's evening (or anyone) has put a
## CastRounds there already, nothing is added. `?cast=0` leaves Home empty (the old measure).
func _home_cast(node: Node) -> void:
	if OS.has_feature("web") and str(JavaScriptBridge.eval("new URLSearchParams(location.search).get('cast') || ''", true)) == "0":
		return
	for k in 60:
		if not is_instance_valid(node) or not node.is_inside_tree():
			return
		var hw = node.get("home")
		if hw is Node3D and is_instance_valid(hw):
			for c in (hw as Node).get_children():
				if c is CastRounds:
					return
			for n in get_tree().get_nodes_in_group("day_listener"):
				if n is CastRounds:
					return
			var r := CastRounds.new()
			r.name = "CastRounds"
			(hw as Node).add_child(r)
			r.populate()
			var lp = look.get("part") if look != null else null
			if lp is String and str(lp) in CastRounds.PARTS:
				r.settle(str(lp))
			print("world: the cast's rounds in Home (%d), at %s" % [r.members.size(), r.part])
			_home_cast_keep(node, r)
			return
		await get_tree().process_frame

## While the cast's rounds stand in Home: (1) the TOWN lane's stand-in residents of the same roles
## (HomeWorld.folk: a postman, a child, a gardener, a baker) are put away, so there are never two postmen in
## one street (hidden and disabled, which takes them out of physics; the town keeps them as "kept" and does
## not build them again); (2) a figure further than 30 m is not drawn (the TOWN lane's own rule for Home,
## HOME_PEOPLE_FAR); (3) anything small added since the full look came on casts no real shadow.
const HOME_PEOPLE_FAR := 30.0
func _home_cast_keep(node: Node, r: Node) -> void:
	while is_instance_valid(node) and is_instance_valid(r) and node.is_inside_tree():
		var fk = node.get("folk")
		if fk is Dictionary:
			for role in r.get("drive"):
				var pe = (fk as Dictionary).get("home_" + str(role))
				if pe is Node3D and is_instance_valid(pe) and (pe as Node3D).visible:
					(pe as Node3D).visible = false
					(pe as Node).process_mode = Node.PROCESS_MODE_DISABLED
		for g in r.find_children("*", "GeometryInstance3D", true, false):
			var gi := g as GeometryInstance3D
			if gi.visibility_range_end <= 0.0 or gi.visibility_range_end > HOME_PEOPLE_FAR:
				gi.visibility_range_end = HOME_PEOPLE_FAR
		if light != null and light.get("full"):
			light.call("_shadow_cut", node, true)
		await get_tree().create_timer(1.0).timeout
