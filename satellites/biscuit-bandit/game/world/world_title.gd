extends Node
## THE TITLE (step 10, WORLD lane, brief 118, step 8). The game opens on it: the corner at evening behind
## the title, the camera drifting slowly, the dog asleep if she is in frame. The words and the buttons are
## the page's (game/web_shell/shell.html: Play, Continue only with a save, mute, fullscreen only where the
## browser can); this node puts the world behind them and starts the evening.
##
## The STORY lane owns the save and the start of the evening (plan part 4). Asked of it (NOTES-world): a
## node in the group `story_loop` with `has_save() -> bool` and `start_evening(fresh: bool)`. Until it
## lands: no save, and Play puts her in Home with the camera behind her.

var world: Node = null              # world_main.gd
var on := false                     # the title holds the game (set before Home is built when the page wants a title:
                                    # the STORY lane's evening reads it in its _ready and holds, saving nothing)
var _shown := false                 # the title's picture is placed (show_title ran)
var cam: Camera3D = null
var _t := 0.0
var _at := Vector3.ZERO             # what the camera looks past (the dog, asleep)
var _fwd := Vector3.FORWARD
var _ui_was := {}                   # CanvasLayer -> visible, hidden under the title
const PLACE := "home"

func handle(a) -> Dictionary:
	var d: Dictionary = a if a is Dictionary else {}
	if bool(d.get("on", false)):
		show_title()
	elif bool(d.get("play", false)):
		play(true)
	elif bool(d.get("continue", false)):
		play(false)
	return {"on": on, "has_save": has_save(), "place": world.get("current") if world else "",
		"story": _story() != null, "button_sounds": button_sounds}

func _story() -> Node:
	for n in get_tree().get_nodes_in_group("story_loop"):
		if n.has_method("start_evening"):
			return n
	return null

func has_save() -> bool:
	var s := _story()
	return s != null and s.has_method("has_save") and bool(s.call("has_save"))

func show_title() -> void:
	if _shown:
		return
	on = true
	_shown = true
	# a title put up after Home was built (a test page, a page that changed its mind): the evening is held now
	var st := _story()
	if st != null and "held" in st and not bool(st.get("held")):
		st.set("held", true)
	if world.get("current") != PLACE and not world.call("_find", PLACE).is_empty():
		world.call("_switch", PLACE)
	get_tree().call_group("day_listener", "on_day_part", "evening", 0.0)
	_place_cam()

## Step 10, second pass (brief 129 item 6): the title's picture is HER, asleep in her basket by the kitchen
## door, a third of the frame, the evening street through the open way behind her, her side rising and
## falling. The basket is the TOWN lane's (group "dog_basket", HomeBasket: its place and `yaw()`); until it is
## on this branch a STAND-IN basket stands in her yard just outside where the kitchen door will be (HOME x 7.4,
## z -5.0, facing her gate), marked "StandInBasket". Play wakes her there with the lens behind her.
const STANDIN_AT := Vector3(7.5, 0.0, -4.2)       # HOME's metres: her yard, 0.8 m off the house's south wall (brief
                                                  # 132: at 7.4, -5.0 the wall stopped the lens's pull-back at 1.5 m)
const STANDIN_FACE := Vector3(8.3, 0.0, 2.0)      # her gate (the gap in her front fence), the street beyond
var basket: Node3D = null
var standin := false
var _body_scale := Vector3.ONE
var _yaw_was := NAN                 # her heading before the title turned her across the basket
var _through := Vector3.ZERO        # brief 132: the way out behind her in the frame (the open kitchen door, or her gate)

func _basket(place: Node) -> Node3D:
	var b := get_tree().get_first_node_in_group("dog_basket")
	if b is Node3D and place.is_ancestor_of(b):
		standin = false
		return b
	var hw = place.get("home")
	if not (hw is Node3D):
		return null
	var old := (hw as Node).get_node_or_null("StandInBasket")
	if old != null:
		standin = true
		return old
	var sb := Node3D.new()
	sb.name = "StandInBasket"
	sb.set_meta("stand_in", "until the TOWN lane's HomeBasket (h_basket.gd) is merged")
	(hw as Node3D).add_child(sb)
	sb.position = STANDIN_AT
	# brief 132 (seen on b18): facing her gate, the lens behind her saw only her back and she did not read as
	# asleep; she lies ACROSS the way out now, her head to the frame's left, so the lens sees her curled side
	var fd := (STANDIN_FACE - STANDIN_AT).normalized()
	fd = Vector3.UP.cross(fd)
	sb.rotation.y = atan2(-fd.x, -fd.z)
	var mi := MeshInstance3D.new()
	mi.name = "Mesh"
	mi.mesh = _basket_mesh()
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.roughness = 0.9
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	sb.add_child(mi)
	standin = true
	return sb

## A wicker basket (an oval wall of woven bands, a rolled rim, a low front to step over), a tartan blanket,
## a chewed toy: one mesh, about 500 triangles. Long axis along her body (local z).
static func _basket_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var seg := 20
	var rx := 0.46
	var rz := 0.62
	var wick := Color(0.66, 0.5, 0.3)
	var wick2 := Color(0.56, 0.41, 0.24)
	for i in seg:
		var a0 := TAU * i / seg
		var a1 := TAU * (i + 1) / seg
		# the front (toward -z, where she steps out) is low
		var h0 := lerpf(0.3, 0.13, clampf(-cos(a0) * 1.4, 0.0, 1.0))
		var h1 := lerpf(0.3, 0.13, clampf(-cos(a1) * 1.4, 0.0, 1.0))
		var o0 := Vector3(sin(a0) * rx, 0, cos(a0) * rz)
		var o1 := Vector3(sin(a1) * rx, 0, cos(a1) * rz)
		var n0 := Vector3(o0.x / rx, 0, o0.z / rz).normalized()
		var n1 := Vector3(o1.x / rx, 0, o1.z / rz).normalized()
		for band in 3:
			var y0a := h0 * band / 3.0
			var y1a := h0 * (band + 1) / 3.0
			var y0b := h1 * band / 3.0
			var y1b := h1 * (band + 1) / 3.0
			var c := wick if (band + i) % 2 == 0 else wick2
			for side in [1.0, 0.88]:
				var sd: float = side
				var pa: Vector3 = o0 * sd
				var pb: Vector3 = o1 * sd
				var nn: Vector3 = n0 * (1.0 if sd > 0.95 else -1.0)
				for v in [[pa + Vector3(0, y0a, 0), nn], [pb + Vector3(0, y0b, 0), nn], [pb + Vector3(0, y1b, 0), nn],
						[pa + Vector3(0, y0a, 0), nn], [pb + Vector3(0, y1b, 0), nn], [pa + Vector3(0, y1a, 0), nn]]:
					st.set_color(c)
					st.set_normal(v[1])
					st.add_vertex(v[0])
		# the rolled rim on top
		for v in [[o0 + Vector3(0, h0, 0), Vector3.UP], [o1 + Vector3(0, h1, 0), Vector3.UP], [o1 * 0.86 + Vector3(0, h1, 0), Vector3.UP],
				[o0 + Vector3(0, h0, 0), Vector3.UP], [o1 * 0.86 + Vector3(0, h1, 0), Vector3.UP], [o0 * 0.86 + Vector3(0, h0, 0), Vector3.UP]]:
			st.set_color(Color(0.74, 0.58, 0.36))
			st.set_normal(v[1])
			st.add_vertex(v[0])
		# the base and the tartan blanket (a soft dome, checked red and cream)
		var tart := Color(0.7, 0.2, 0.2) if ((i / 2) % 2 == 0) else Color(0.86, 0.74, 0.56)
		var top := Vector3(0, 0.1, 0)
		for v in [[top, Vector3.UP], [o0 * 0.86 + Vector3(0, 0.05, 0), Vector3.UP], [o1 * 0.86 + Vector3(0, 0.05, 0), Vector3.UP]]:
			st.set_color(tart)
			st.set_normal(v[1])
			st.add_vertex(v[0])
	# a chewed toy at the rim: a squashed ball
	var b := SphereMesh.new()
	b.radius = 0.07; b.height = 0.11; b.radial_segments = 8; b.rings = 4
	var ba := b.get_mesh_arrays()
	var pv: PackedVector3Array = ba[Mesh.ARRAY_VERTEX]
	var pn: PackedVector3Array = ba[Mesh.ARRAY_NORMAL]
	for ii in (ba[Mesh.ARRAY_INDEX] as PackedInt32Array):
		st.set_color(Color(0.3, 0.6, 0.9))
		st.set_normal(pn[ii])
		st.add_vertex(pv[ii] + Vector3(0.36, 0.06, -0.52))
	return st.commit()

func _place_cam() -> void:
	var place: Node = world.get("place")
	if place == null or not (place is Node3D):
		return
	var d = place.get("dog")
	basket = _basket(place)
	if d is Node3D and basket != null:
		# her in the basket, asleep, facing the way out (the open door, the street)
		var yaw: float = basket.call("yaw") if basket.has_method("yaw") else basket.global_rotation.y
		(d as Node3D).global_position = basket.global_position + Vector3(0, 0.08, 0)
		if "velocity" in d:
			d.set("velocity", Vector3.ZERO)
		if "heading" in d:
			d.set("heading", yaw)
		(d as Node3D).rotation.y = yaw
		if d.has_method("nap"):
			d.call("nap")
		var body = d.get("body")
		if body is Node3D:
			_body_scale = (body as Node3D).scale
	if d is Node3D:
		_at = (d as Node3D).global_position
		var f: Vector3 = d.call("forward") if d.has_method("forward") else -(d as Node3D).global_basis.z
		f.y = 0.0
		_fwd = f.normalized() if f.length() > 0.01 else Vector3.FORWARD
		_through = _way_out(place)
		# brief 119 (seen 17:13: with TOWN's basket she lay facing the door, her back to the lens: an orange lump, no
		# face): for the title she lies ACROSS the line to the way out, her head to the frame's right (the words are on
		# the left), so the lens sees her curled side and her face
		_yaw_was = float(d.get("heading")) if "heading" in d else (d as Node3D).rotation.y
		if not standin and d is Node3D:
			var to_door := Vector3(_through.x - _at.x, 0.0, _through.z - _at.z)
			if to_door.length() > 0.3:
				var right := to_door.normalized().cross(Vector3.UP)
				# (seen 17:28: across the line her head tucked away and her tail hung over the rim at the lens) her
				# nose turned three quarters toward the lens, so her face reads and her tail lies away from it
				var face := (right - to_door.normalized() * 0.85).normalized()
				var hy := atan2(-face.x, -face.z)
				if "heading" in d:
					d.set("heading", hy)
				(d as Node3D).rotation.y = hy
		if d.has_method("set_mood") and not d.has_method("nap"):
			d.call("set_mood", "sleepy", 1.0, 0.0)
	for c in place.find_children("*", "CanvasLayer", true, false):
		_ui_was[c] = (c as CanvasLayer).visible
		(c as CanvasLayer).visible = false
	cam = Camera3D.new()
	cam.name = "TitleCam"
	cam.fov = 55.0
	place.add_child(cam)
	cam.make_current()
	_t = 0.0
	_drift(0.0)

## Brief 132 item 5, the title's frame: she is WHOLE in it, asleep, about a third of its height, on its right
## (the title's words and Play are on the left, mute and full screen at the top right), and behind her the way
## out: the open kitchen door and the evening street beyond it (the TOWN lane's kitchen), or, with the stand-in
## basket in her yard, her open gate and the street. The lens sits low (a dog's eye, 0.55 m) on the far side
## of her from the way out, so the line from the lens to the way out passes just to her left: she is in front,
## the door and the street behind her, nothing solid between. It drifts a hand's width over forty seconds; her
## side rises and falls (the title's own breath, on her body's scale, until the DOG lane's sleeping breath shows).
const LENS_H := 0.95                 # the lens's height over her
const LENS_BACK := 1.45              # her distance from the lens along its axis (she is about a third of the frame)
const LENS_SIDE := 0.6               # how far right of the lens's axis she lies (she sits about two thirds across)
const HER_DOWN := 0.3                # brief 132 (seen on b18: cut by the bottom edge again): the lens tips down so
                                     # her middle sits this share of half the frame under its middle
## The way out behind her: the kitchen door's middle a metre outside (HomeCorner's KDOOR, KZ, when the TOWN
## lane's kitchen is in), else where the basket faces (the stand-in's: her gate), else 3 m ahead of her.
func _way_out(place: Node) -> Vector3:
	if not standin:
		for n in place.find_children("*", "Node3D", true, false):
			var sc = n.get_script()
			if sc == null:
				continue
			var cm: Dictionary = (sc as Script).get_script_constant_map()
			if cm.has("KDOOR") and cm.has("KZ") and cm["KDOOR"] is Vector2 and cm["KZ"] is Vector2:
				var kd: Vector2 = cm["KDOOR"]
				var kz: Vector2 = cm["KZ"]
				var hw = place.get("home")
				var xf: Transform3D = (hw as Node3D).global_transform if hw is Node3D else (n as Node3D).global_transform
				return xf * Vector3((kd.x + kd.y) * 0.5, 0.0, kz.y + 1.0)
	if basket != null and standin:
		var hw2 = place.get("home")
		if hw2 is Node3D:
			return (hw2 as Node3D).global_transform * STANDIN_FACE
	if basket != null and basket.has_method("face"):
		return basket.call("face")
	return _at + _fwd * 3.0

func _drift(dt: float) -> void:
	_t += dt
	var k := sin(_t * TAU / 40.0)
	var c := _at + Vector3(0, 0.2, 0)                     # her middle, curled in the basket
	var to_t := Vector3(_through.x - c.x, 0, _through.z - c.z)
	if to_t.length() < 0.5:
		to_t = _fwd * 3.0
	var dist_t := to_t.length()
	var base := to_t / dist_t
	var side := LENS_SIDE + 0.05 * k
	var alpha := asin(clampf(side / dist_t, 0.0, 0.9))
	# the axis through the way out, turned so that it passes `side` metres to her left as the lens sees her
	var v := base.rotated(Vector3.UP, alpha)
	if (c - _through).dot(v.cross(Vector3.UP)) < 0.0:
		v = base.rotated(Vector3.UP, -alpha)
	var s_her := (_through - c).dot(v)                    # how far the way out lies beyond her, along the axis
	var eye := _through - v * (s_her + LENS_BACK + 0.08 * k)
	eye.y = _at.y + LENS_H + 0.03 * k
	var place: Node = world.get("place") if world else null
	var d = place.get("dog") if place else null
	if d != null and d.get("body") is Node3D:
		var br := sin(_t * TAU / 3.6)
		(d.get("body") as Node3D).scale = _body_scale * Vector3(1.0 + 0.03 * br, 1.0 + 0.06 * br, 1.0)
	var ss := (cam.get_parent() as Node3D).get_world_3d().direct_space_state
	var from := c + Vector3(0, 0.3, 0)
	# never stopped by her own body or her basket (a hit on either pulled the lens in to her on b18)
	var excl: Array[RID] = []
	if d is CollisionObject3D:
		excl.append((d as CollisionObject3D).get_rid())
	if basket != null:
		for co in basket.find_children("*", "CollisionObject3D", true, false):
			excl.append((co as CollisionObject3D).get_rid())
		if basket is CollisionObject3D:
			excl.append((basket as CollisionObject3D).get_rid())
	var hit := ss.intersect_ray(PhysicsRayQueryParameters3D.create(from, eye, 0xFFFFFFFF, excl))
	if not hit.is_empty():
		eye = from.lerp(hit.position, 0.85)
	cam.global_position = eye
	# level along the axis through the way out, then tipped down so her middle sits HER_DOWN of half the frame
	# under the frame's middle: she is whole, with the floor round her basket under her and the way out above
	var hd := Vector2(c.x - eye.x, c.z - eye.z).length()
	var down_a := atan2(eye.y - c.y, maxf(hd, 0.3))
	var tip := maxf(down_a - atan(HER_DOWN * tan(deg_to_rad(cam.fov * 0.5))), 0.0)
	var look := eye + Vector3(v.x, 0, v.z).normalized() * 10.0
	look.y = eye.y - 10.0 * tan(tip)
	cam.look_at(look, Vector3.UP)

func _process(dt: float) -> void:
	if on and cam != null and is_instance_valid(cam) and cam.is_inside_tree():
		_drift(dt)

## Play (fresh) or Continue: the title's camera goes, her controls come back, the STORY lane's evening
## starts (or, until it lands, Home with the camera behind her).
func play(fresh: bool) -> void:
	if not on:
		return
	on = false
	_shown = false
	if cam != null and is_instance_valid(cam):
		cam.queue_free()
	cam = null
	for c in _ui_was:
		if is_instance_valid(c):
			(c as CanvasLayer).visible = _ui_was[c]
	_ui_was.clear()
	var place: Node = world.get("place")
	_button_sound(place)
	var d = place.get("dog") if place else null
	if d != null and d.get("body") is Node3D:
		(d.get("body") as Node3D).scale = _body_scale
	# she lay across the basket for the title's picture: back to the basket's own way before the evening starts
	if d is Node3D and not is_nan(_yaw_was):
		if "heading" in d:
			d.set("heading", _yaw_was)
		(d as Node3D).rotation.y = _yaw_was
	_yaw_was = NAN
	# second one: she wakes in her basket (the DOG lane's lift, yawn, stretch, shake, out), the lens behind her
	if d != null and d.has_method("wake_up") and bool(d.get("napping")):
		d.call("wake_up")
	elif d != null and d.has_method("set_mood"):
		d.call("set_mood", "pleased", 0.5, 1.0)
	var s := _story()
	if s != null:
		s.call("start_evening", fresh)
		# the title showed the evening; the clock (the STORY lane's) holds the part of day she was in: every
		# day listener hears it again (Continue at night is night)
		# (only when it differs: telling the same evening again re-lit the whole place inside the tap on Play)
		var ck = s.get("clock") if is_instance_valid(s) else null
		if ck != null and (ck as Object).has_method("tell") and str(ck.get("part")) != "evening":
			(ck as Object).call("tell", 0.0)
	elif place != null:
		world.call("_settle", place)
		for c in place.find_children("*", "Camera3D", true, false):
			if "front_w" in c:
				(c as Camera3D).make_current()
				break

## The SOUND lane's "button" (step 10, brief 119): the title's Play and Continue are pressed on the page, so the
## engine never saw a touch; the press IS the player's first gesture, so the sound is armed here and played.
const _SoundEngine := preload("res://sound/sound.gd")
var button_sounds := 0
func _button_sound(place: Node) -> void:
	var fx = place.get("sfx") if place != null else null
	if fx == null or not (fx as Object).has_method("play"):
		return
	_SoundEngine.armed = true
	(fx as Object).call("play", "button")
	button_sounds += 1
