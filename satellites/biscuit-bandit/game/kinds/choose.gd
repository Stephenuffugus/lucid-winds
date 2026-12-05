extends Node3D
## "Choose your dog" (the KINDS lane, step 7): the first thing a new player sees. Every kind in a
## row on a plain warm ground, each alive (it wags, sits now and then, tilts its head at you when it
## is the one in front). A swipe, a drag, the stick or the arrows move along the row; the one in
## front is a little bigger; one clear round button chooses it. No words are needed.
## The painted ginger (the owner's pick, 4 Dec) is first and is the one chosen if nothing else is.
## Choosing saves the kind (KindsDress.save_choice) and emits `chosen(kind)`; standalone, it then
## opens `next_scene` (the Dogs green) wearing it.
##
## Cost: every dog in the row is a cheap body (one draw call, no shadow); the one in front is a full
## body once the row settles on it (built when first needed, then kept).

signal chosen(kind: String)

const SPACING := 1.35
const FRONT_SCALE := 1.15
var next_scene := "res://kinds/dogs_green.tscn"
var ids: Array = []
var cheap_bodies: Array = []       # one per kind, in the row
var full_bodies := {}              # kind -> full body (built when it is first in front)
var holders: Array = []
var index := 0                     # the kind in front
var slide := 0.0                   # the row's eased place (in kinds)
var settle_t := 0.0
var cam: Camera3D
var t := 0.0
var _drag_x := -1.0
var _drag_moved := 0.0
var _stick_hold := 0.0
var ui: Control
var picked := ""
var _bark_t := 0.0
var _cam_d := 3.0

func _ready() -> void:
	InputSetup.ensure()
	_env()
	_ground()
	for k in DogKinds.KINDS:
		ids.append(k["id"])
	for i in ids.size():
		var h := Node3D.new()
		h.name = "Kind_" + ids[i]
		add_child(h)
		holders.append(h)
		var b: Node3D = load("res://kinds/kind_body.gd").make_dog(ids[i], true)
		h.add_child(b)
		if b.get("mesh_inst"):
			b.mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		cheap_bodies.append(b)
	index = maxi(0, ids.find(DogKinds.FIRST))
	slide = float(index)
	cam = Camera3D.new()
	cam.fov = 50.0
	add_child(cam)
	cam.current = true
	_make_ui()
	_place(0.0)
	_bridge()

func _env() -> void:
	var we := WorldEnvironment.new()
	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(0.86, 0.78, 0.68)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(0.92, 0.9, 0.86)
	e.ambient_light_energy = 0.36
	e.tonemap_mode = Environment.TONE_MAPPER_FILMIC
	we.environment = e
	add_child(we)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-42, 25, 0)     # from in front and above: faces lit
	sun.light_energy = 0.62
	sun.light_color = Color(1.0, 0.93, 0.82)
	sun.shadow_enabled = true
	sun.shadow_opacity = 0.45
	sun.directional_shadow_max_distance = 8.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
	add_child(sun)

func _ground() -> void:
	# a plain warm ground that runs up into the warm sky: nothing to look at but the dogs
	var g := Node3D.new()
	g.name = "Ground"
	add_child(g)
	Mk.box(g, Vector3(80, 0.1, 40), Vector3(0, -0.05, -10), Color(0.66, 0.58, 0.49))
	# a soft lighter circle where the one in front stands
	Mk.cyl(g, 0.95, 0.012, Vector3(0, 0.006, 0), Color(0.76, 0.68, 0.58), "", -1.0, 32)
	Mk.merge_meshes(g)

## The row: the one in front at x = 0, the others to each side, a little back and smaller.
func _place(dt: float) -> void:
	for i in holders.size():
		var off := float(i) - slide
		var h: Node3D = holders[i]
		var front := clampf(1.0 - absf(off), 0.0, 1.0)
		var x := off * SPACING
		# the ones to the sides stand further back, clear of the arrows at the screen's edges
		h.position = Vector3(x * 0.92, 0, absf(off) * -0.7)
		h.scale = Vector3.ONE * lerpf(1.0, FRONT_SCALE, front)
		# they face the lens; the ones to the sides turn a little toward the middle
		h.rotation.y = PI + clampf(-off * 0.25, -0.6, 0.6)
		h.visible = absf(off) < 4.5

func _process(dt: float) -> void:
	t += dt
	_bark_t = maxf(0.0, _bark_t - dt)
	_input_stick(dt)
	slide = lerpf(slide, float(index), 1.0 - exp(-dt * 9.0))
	settle_t = settle_t + dt if absf(slide - index) < 0.05 else 0.0
	_place(dt)
	# the full body for the one in front, once the row has settled on it
	var k: String = ids[index]
	if settle_t > 0.25 and not full_bodies.has(k):
		var fb: Node3D = load("res://kinds/kind_body.gd").make_dog(k, false)
		holders[index].add_child(fb)
		full_bodies[k] = fb
	for i in ids.size():
		var cb: Node3D = cheap_bodies[i]
		var fb = full_bodies.get(ids[i], null)
		var use_full: bool = fb != null and i == index and settle_t > 0.25
		cb.visible = not use_full
		if fb:
			(fb as Node3D).visible = use_full
		var b: Node3D = fb if use_full else cb
		if not holders[i].visible:
			continue
		_animate(b, i, dt)
		if b != cb and cb.visible == false:
			pass
	# the lens: framing the one in front, nearer for a small dog, further for a big one
	var s := float(DogKinds.full(k)["size"])
	var want_d := 1.2 + 1.3 * pow(s, 0.9)
	_cam_d = lerpf(_cam_d, want_d, 1.0 - exp(-dt * 4.0))
	var aim_y := 0.25 + 0.3 * s
	cam.position = Vector3(0, aim_y + _cam_d * 0.28, _cam_d)
	cam.look_at(Vector3(0, aim_y * 0.85, 0), Vector3.UP)

## Alive: a wag, a sit now and then, a blink; the one in front looks at you and tilts its head.
func _animate(b: Node3D, i: int, dt: float) -> void:
	var front := i == index and absf(slide - index) < 0.3
	var ph := float(i) * 1.7
	var sit := fposmod(t * 0.13 + ph * 0.2, 1.0) < 0.38 and not front
	var ch := {"tail_height": 0.6 if front else 0.25, "tail_wag": 1.0 if front else 0.45, "tail_rate": 6.0 if front else 3.0,
		"blink": 1.0 if fposmod(t + ph, 3.7) < 0.12 else 0.0, "ear_alert": 1.0 if front else 0.0}
	if front:
		ch["look"] = cam.global_position
		ch["head_tilt"] = sin(t * 0.9) * 0.32 if fposmod(t, 6.0) < 3.5 else 0.0
		ch["eye_happy"] = 0.5 if picked != "" else 0.0
	else:
		ch["look"] = holders[index].global_position + Vector3(0, 0.4, 0)
	b.set_channels(ch)
	if _bark_t > 0.0 and front and _bark_t > 0.55:
		b.do_bark()
	b.animate(dt, 0.0, 0.8 if front else 0.4, sit, false, false)

func step(d: int) -> void:
	index = clampi(index + d, 0, ids.size() - 1)

func choose() -> void:
	picked = ids[index]
	KindsDress.save_choice(picked)
	_bark_t = 0.6
	chosen.emit(picked)
	if next_scene != "" and get_parent() == get_tree().root:
		get_tree().create_timer(0.9).timeout.connect(func(): get_tree().change_scene_to_file(next_scene))

func current() -> String:
	return ids[index]

# ---- input: swipe or drag, the stick or the arrows, the big button (or Enter, Space, pad A)
func _input_stick(dt: float) -> void:
	var x := Input.get_axis("move_left", "move_right")
	if absf(x) > 0.5:
		if _stick_hold <= 0.0:
			step(1 if x > 0.0 else -1)
			_stick_hold = 0.32
		_stick_hold -= dt
	else:
		_stick_hold = 0.0

func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch or ev is InputEventMouseButton:
		var pressed: bool = ev.pressed
		var px: float = ev.position.x
		if pressed:
			_drag_x = px
			_drag_moved = 0.0
		elif _drag_x >= 0.0:
			var dx := px - _drag_x
			if absf(dx) > 40.0:
				step(-1 if dx > 0.0 else 1)
			elif absf(dx) < 12.0:
				# a tap on a dog to one side brings it to the front
				var w := get_viewport().get_visible_rect().size.x
				var rel := (px - w * 0.5) / (w * 0.5)
				if absf(rel) > 0.35 and _drag_moved < 12.0:
					step(1 if rel > 0.0 else -1)
			_drag_x = -1.0
	elif ev is InputEventScreenDrag or ev is InputEventMouseMotion:
		if _drag_x >= 0.0:
			_drag_moved = maxf(_drag_moved, absf(ev.position.x - _drag_x))
	elif ev is InputEventKey and ev.pressed and not ev.echo:
		if ev.physical_keycode in [KEY_ENTER, KEY_SPACE, KEY_KP_ENTER]:
			choose()
	elif ev is InputEventJoypadButton and ev.pressed and ev.button_index == JOY_BUTTON_A:
		choose()

func _make_ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	ui = ChooseUi.new()
	ui.owner_node = self
	ui.set_anchors_preset(Control.PRESET_FULL_RECT)
	ui.mouse_filter = Control.MOUSE_FILTER_PASS
	layer.add_child(ui)

func state() -> Dictionary:
	return {"place": "choose", "kind": current(), "index": index, "kinds": ids, "picked": picked, "saved": KindsDress.saved(),
		"full_built": full_bodies.keys(), "buttons": ui.rects() if ui else {}}

func _bridge() -> void:
	Bridge.handle("state", func(_a): return state())
	Bridge.handle("choose_step", func(a):
		step(int(a) if (a is float or a is int) else 1)
		return state())
	Bridge.handle("choose_go", func(_a):
		var n := next_scene
		next_scene = ""
		choose()
		next_scene = n
		return state())


## The controls, drawn: two big soft arrows at the sides, one big round button under the dog
## (a paw in a ring). Every target well over 48 px. Taps on them act; the rest of the screen swipes.
class ChooseUi extends Control:
	var owner_node: Node
	const GOLD := Color(0.98, 0.74, 0.25)
	const INK := Color(0.33, 0.2, 0.1)

	func rects() -> Dictionary:
		var s := size
		var r := clampf(minf(s.x, s.y) * 0.11, 34.0, 60.0)
		return {"choose": Rect2(s.x * 0.5 - r, s.y - r * 2.0 - 14.0, r * 2.0, r * 2.0),
			"left": Rect2(10, s.y * 0.5 - r, r * 1.6, r * 2.0), "right": Rect2(s.x - 10 - r * 1.6, s.y * 0.5 - r, r * 1.6, r * 2.0)}

	func _ready() -> void:
		resized.connect(queue_redraw)

	func _process(_dt: float) -> void:
		queue_redraw()

	func _gui_input(ev: InputEvent) -> void:
		var p := Vector2(-1, -1)
		if ev is InputEventScreenTouch and ev.pressed:
			p = ev.position
		elif ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_LEFT:
			p = ev.position
		if p.x < 0.0:
			return
		var rr := rects()
		if (rr["choose"] as Rect2).grow(8).has_point(p):
			owner_node.choose()
			accept_event()
		elif (rr["left"] as Rect2).grow(8).has_point(p):
			owner_node.step(-1)
			accept_event()
		elif (rr["right"] as Rect2).grow(8).has_point(p):
			owner_node.step(1)
			accept_event()

	func _draw() -> void:
		var rr := rects()
		var c: Rect2 = rr["choose"]
		var ctr := c.get_center()
		var r := c.size.x * 0.5
		var pulse := 1.0 + 0.04 * sin(Time.get_ticks_msec() * 0.005)
		draw_circle(ctr + Vector2(0, 4), r * pulse, Color(0, 0, 0, 0.18))
		draw_circle(ctr, r * pulse, GOLD)
		draw_arc(ctr, r * pulse - 3.0, 0, TAU, 48, Color(1, 1, 1, 0.8), 3.0, true)
		# a paw print: a pad and four toes
		var k := r * 0.016
		draw_circle(ctr + Vector2(0, 9) * k * 1.4, 15.0 * k, INK)
		for tp in [Vector2(-16, -8), Vector2(-6, -18), Vector2(6, -18), Vector2(16, -8)]:
			draw_circle(ctr + tp * k * 1.4, 6.5 * k, INK)
		# the arrows: soft discs with a chevron, dimmed at the end of the row
		var n: int = owner_node.ids.size()
		var i: int = owner_node.index
		for side in ["left", "right"]:
			var b: Rect2 = rr[side]
			var on := (i > 0) if side == "left" else (i < n - 1)
			var cc := b.get_center()
			var rad := b.size.y * 0.42
			draw_circle(cc, rad, Color(1, 1, 1, 0.55 if on else 0.18))
			var d := -1.0 if side == "left" else 1.0
			var pts := PackedVector2Array([cc + Vector2(-d * rad * 0.25, -rad * 0.45), cc + Vector2(d * rad * 0.3, 0), cc + Vector2(-d * rad * 0.25, rad * 0.45)])
			draw_polyline(pts, Color(INK, 0.9 if on else 0.3), 7.0, true)
		# little dots for where in the row you are
		var w := 10.0 * n
		for j in n:
			var dp := Vector2(size.x * 0.5 - w * 0.5 + 10.0 * j + 5.0, 18.0)
			draw_circle(dp, 4.0 if j == i else 2.5, Color(INK, 0.85 if j == i else 0.35))
