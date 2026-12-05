extends Node
## THE LOOK (step 10, WORLD lane, brief 118): "one grade per time of day. Soft sun and contact shadows,
## light AO, lamps that pool light at night, bloom on lamps only, gentle vignette. She reads first in
## every frame (rim light at night)." Everything here sits behind ONE switch in the drawer, "Look: full /
## light": "light" is step 9's look (world_light.gd alone), so a phone that cannot carry it loses nothing.
##
## Step 1 of the brief: what this renderer (Compatibility, the web build) really gives, BY TEST. The
## bridge "look_probe" turns ONE effect on in the place in view (everything else as the place has it),
## "look_snap" reads the drawn frame back and says how much of it changed against a stored frame. The
## browser test (test/world-look.mjs probe) times frames with each and writes the table into NOTES-world.

var world: Node = null              # world_main.gd
var light: Node = null              # world_light.gd (the four lights of step 7)
var mode := "full"                  # "full" or "light" (the drawer's Look); ?look=light
var _place: Node = null
var _place_id := ""

# ---------------------------------------------------------------- step 1: the probe
var _probe_kept := {}               # what a probe changed, to put back
var _probe_nodes: Array = []
var _base_img: Image = null

func _ready() -> void:
	name = "Look"
	if OS.has_feature("web"):
		var q := str(JavaScriptBridge.eval("location.search", true))
		if q.find("look=light") >= 0:
			mode = "light"
		ceiling = q.find("ceiling=0") < 0
	else:
		for a in OS.get_cmdline_user_args():
			if a == "--look=light":
				mode = "light"
			elif a == "--ceiling=0":
				ceiling = false
	Bridge.handle("look_probe", func(a): return probe(str(a)))
	Bridge.handle("look_snap", func(a): return snap(a if a is Dictionary else {}))
	Bridge.handle("look_probe_all", func(a):
		if a is Array:
			_probe_all.call_deferred(a)
			return {"ok": true, "started": a.size()}
		return probe_out)
	Bridge.handle("look", func(_a): return info())
	Bridge.handle("look_tour", func(a):
		if a is Array:
			_tour.call_deferred(a)
			return {"ok": true, "steps": a.size()}
		if a is Dictionary and a.has("png"):
			return {"done": tour_out["done"], "rows": tour_out["rows"], "png": tour_png}
		return {"done": tour_out["done"], "at": tour_out["at"], "n": (tour_out["rows"] as Array).size()})
	Bridge.handle("look_reads", func(a):
		if a is Dictionary:
			_reads_all.call_deferred(a)
			return {"ok": true}
		return reads_out)
	# the plan's part 4: anything that changes with the part of the day joins `day_listener`
	add_to_group("day_listener")
	add_to_group("world_look")
	_grade_layer = CanvasLayer.new()
	_grade_layer.name = "LookLayer"
	_grade_layer.layer = -1          # under every button, strip and drawer of every lane (the 3D is under it)
	add_child(_grade_layer)
	_vig = vignette_rect(VIGNETTE)
	_grade_layer.add_child(_vig)
	if light != null:
		light.set("full", mode == "full")
	if not OS.has_feature("web") and "--look-rules" in OS.get_cmdline_user_args():
		_rules.call_deferred()
	ground = preload("res://world/world_ground.gd").new()
	ground.set("look", self)
	add_child(ground)

func _parts() -> Dictionary:
	var out := {"sun": null, "env": null}
	if _place == null or not is_instance_valid(_place):
		return out
	var s = _place.get("sun")
	if s is DirectionalLight3D:
		out["sun"] = s
	else:
		for l in _place.find_children("*", "DirectionalLight3D", true, false):
			if (l as DirectionalLight3D).light_cull_mask & 1:
				out["sun"] = l
				break
	for we in _place.find_children("*", "WorldEnvironment", true, false):
		out["env"] = (we as WorldEnvironment).environment
		break
	if out["env"] == null:
		var w3 := (_place as Node3D).get_world_3d() if _place is Node3D else null
		if w3 and w3.environment:
			out["env"] = w3.environment
	return out

## One effect on (fx), the rest as the place has it. "base" puts everything back.
##   shadow_off   the sun's real shadow off (what the shadow pass costs)
##   shadow_hard  the sun's real shadow, no blur, the hard filter
##   shadow_soft  the sun's real shadow, blur 2.5 and the soft-medium filter
##   glow         the environment's glow (bloom), threshold 0.8
##   ssao         the environment's ambient occlusion
##   adjust       the environment's adjustments (brightness, contrast, saturation)
##   lut          the environment's colour correction (a gradient per channel: a lift and a gain)
##   screen       a full-screen pass: a canvas shader reading the drawn picture (lift, gain, saturation, vignette)
##   vignette     a gradient picture over the screen, under the buttons (no read of the picture)
##   fog_off      the place's depth fog off (what fog costs)
func probe(fx: String) -> Dictionary:
	_probe_reset()
	var p := _parts()
	var sun: DirectionalLight3D = p["sun"]
	var env: Environment = p["env"]
	var said := ""
	match fx:
		"base":
			pass
		"shadow_off", "shadow_hard", "shadow_soft":
			if sun == null:
				return {"error": "no sun"}
			_probe_kept["sun"] = [sun.shadow_enabled, sun.shadow_blur]
			_probe_kept["soft"] = true
			sun.shadow_enabled = fx != "shadow_off"
			if fx == "shadow_hard":
				sun.shadow_blur = 0.0
				RenderingServer.directional_soft_shadow_filter_set_quality(RenderingServer.SHADOW_QUALITY_HARD)
			elif fx == "shadow_soft":
				sun.shadow_blur = 2.5
				RenderingServer.directional_soft_shadow_filter_set_quality(RenderingServer.SHADOW_QUALITY_SOFT_MEDIUM)
			said = "sun shadow %s blur %.1f" % [sun.shadow_enabled, sun.shadow_blur]
		"glow":
			if env == null:
				return {"error": "no environment"}
			_probe_kept["glow"] = [env.glow_enabled, env.glow_intensity, env.glow_hdr_threshold, env.glow_bloom]
			env.glow_enabled = true
			env.glow_intensity = 1.2
			env.glow_hdr_threshold = 0.8
			env.glow_bloom = 0.0
		"ssao":
			if env == null:
				return {"error": "no environment"}
			_probe_kept["ssao"] = [env.ssao_enabled, env.ssao_intensity]
			env.ssao_enabled = true
			env.ssao_intensity = 4.0
		"adjust":
			if env == null:
				return {"error": "no environment"}
			_probe_kept["adjust"] = [env.adjustment_enabled, env.adjustment_brightness, env.adjustment_contrast, env.adjustment_saturation, env.adjustment_color_correction]
			env.adjustment_enabled = true
			env.adjustment_brightness = 1.1
			env.adjustment_contrast = 1.15
			env.adjustment_saturation = 0.6
		"lut":
			if env == null:
				return {"error": "no environment"}
			_probe_kept["adjust"] = [env.adjustment_enabled, env.adjustment_brightness, env.adjustment_contrast, env.adjustment_saturation, env.adjustment_color_correction]
			env.adjustment_enabled = true
			env.adjustment_color_correction = lift_gain_texture(Color(0.08, 0.02, 0.1), Color(1.0, 0.85, 0.7))
		"screen":
			var cl := CanvasLayer.new()
			cl.layer = -1
			var r := ColorRect.new()
			r.set_anchors_preset(Control.PRESET_FULL_RECT)
			r.mouse_filter = Control.MOUSE_FILTER_IGNORE
			var sm := ShaderMaterial.new()
			sm.shader = Shader.new()
			sm.shader.code = SCREEN_GRADE
			sm.set_shader_parameter("lift", Vector3(0.08, 0.02, 0.1))
			sm.set_shader_parameter("gain", Vector3(1.0, 0.85, 0.7))
			sm.set_shader_parameter("sat", 0.7)
			r.material = sm
			cl.add_child(r)
			add_child(cl)
			_probe_nodes.append(cl)
		"vignette":
			var cl2 := CanvasLayer.new()
			cl2.layer = -1
			cl2.add_child(vignette_rect(0.5))
			add_child(cl2)
			_probe_nodes.append(cl2)
		"omni2":
			# two real lamp lights near her, no shadow (what the night's near lamps cost)
			var cam := get_viewport().get_camera_3d()
			var d = cam.get("dog") if cam else null
			var at: Vector3 = (d as Node3D).global_position if d is Node3D else Vector3.ZERO
			for k in 2:
				var ol := OmniLight3D.new()
				ol.light_color = Color(1.0, 0.66, 0.34)
				ol.light_energy = 2.0
				ol.omni_range = 6.5
				(_place as Node).add_child(ol)
				ol.global_position = at + Vector3(-2.0 + 4.0 * k, 3.6, 1.5)
				_probe_nodes.append(ol)
		"fog_off":
			if env == null:
				return {"error": "no environment"}
			_probe_kept["fog"] = env.fog_enabled
			env.fog_enabled = false
		_:
			return {"error": "no effect " + fx}
	return {"ok": true, "fx": fx, "place": _place_id, "said": said,
		"env": env != null, "sun": sun != null, "soft_q": ProjectSettings.get_setting("rendering/lights_and_shadows/directional_shadow/soft_shadow_filter_quality", -1)}

## The whole probe inside the game, so the page asks only now and then (every bridge call costs a frame
## here): for each effect, the frame drawn just before it is the base, the effect goes on, one frame is
## drawn with it and the next one is timed (the time between two frames, which on the web is the page's
## own frame), then the picture is read back and compared, the engine's counters read, and it goes off.
var probe_out := {"done": false, "rows": []}
func _probe_all(list: Array) -> void:
	probe_out = {"done": false, "rows": []}
	for fx in list:
		await RenderingServer.frame_post_draw
		snap({"store": true})
		var said := probe(str(fx))
		await RenderingServer.frame_post_draw
		var t0 := Time.get_ticks_usec()
		await RenderingServer.frame_post_draw
		var ms := (Time.get_ticks_usec() - t0) / 1000.0
		var d := snap({})
		var row := {"fx": fx, "ms": snappedf(ms, 1.0),
			"draws": Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
			"tris": Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)}
		row.merge(d)
		row["said"] = said.get("said", said.get("error", ""))
		(probe_out["rows"] as Array).append(row)
		print("PROBE ", JSON.stringify(row))
		if str(fx) != "keep":
			_probe_reset()
	probe_out["done"] = true

func _probe_reset() -> void:
	var p := _parts()
	var sun: DirectionalLight3D = p["sun"]
	var env: Environment = p["env"]
	if sun and _probe_kept.has("sun"):
		sun.shadow_enabled = _probe_kept["sun"][0]
		sun.shadow_blur = _probe_kept["sun"][1]
	if _probe_kept.has("soft"):
		RenderingServer.directional_soft_shadow_filter_set_quality(int(ProjectSettings.get_setting("rendering/lights_and_shadows/directional_shadow/soft_shadow_filter_quality", 2)))
	if env:
		if _probe_kept.has("glow"):
			var g: Array = _probe_kept["glow"]
			env.glow_enabled = g[0]; env.glow_intensity = g[1]; env.glow_hdr_threshold = g[2]; env.glow_bloom = g[3]
		if _probe_kept.has("ssao"):
			env.ssao_enabled = _probe_kept["ssao"][0]; env.ssao_intensity = _probe_kept["ssao"][1]
		if _probe_kept.has("adjust"):
			var a: Array = _probe_kept["adjust"]
			env.adjustment_enabled = a[0]; env.adjustment_brightness = a[1]; env.adjustment_contrast = a[2]
			env.adjustment_saturation = a[3]; env.adjustment_color_correction = a[4]
		if _probe_kept.has("fog"):
			env.fog_enabled = _probe_kept["fog"]
	_probe_kept.clear()
	for n in _probe_nodes:
		if is_instance_valid(n):
			n.queue_free()
	_probe_nodes.clear()

## The drawn frame read back (small): {store: true} keeps it as the base; otherwise how much of it
## differs from the base (mean of |difference| over the picture, and the share of pixels that moved by
## more than 2 %). A probe whose picture does not differ from the base did nothing in this renderer.
func snap(a: Dictionary) -> Dictionary:
	var img := get_viewport().get_texture().get_image()
	if img == null or img.is_empty():
		return {"error": "no picture"}
	img.resize(160, 74, Image.INTERPOLATE_BILINEAR)
	if img.get_format() != Image.FORMAT_RGBA8:
		img.convert(Image.FORMAT_RGBA8)
	var lum := 0.0
	for y in img.get_height():
		for x in img.get_width():
			var c := img.get_pixel(x, y)
			lum += c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722
	lum /= img.get_width() * img.get_height()
	if bool(a.get("store", false)) or _base_img == null:
		_base_img = img
		return {"ok": true, "stored": true, "lum": snappedf(lum, 0.001)}
	var d := 0.0
	var moved := 0
	var corner := 0.0
	var centre := 0.0
	var w := img.get_width()
	var h := img.get_height()
	for y in h:
		for x in w:
			var c := img.get_pixel(x, y)
			var b := _base_img.get_pixel(x, y)
			var dd := (absf(c.r - b.r) + absf(c.g - b.g) + absf(c.b - b.b)) / 3.0
			d += dd
			if dd > 0.02:
				moved += 1
			var lc := c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722
			var lb := b.r * 0.2126 + b.g * 0.7152 + b.b * 0.0722
			if (x < 9 or x >= w - 9) and (y < 6 or y >= h - 6):
				corner += lc - lb
			if absi(x - w / 2) < 9 and absi(y - h / 2) < 6:
				centre += lc - lb
	return {"ok": true, "diff": snappedf(d / (w * h), 0.0001), "moved": snappedf(float(moved) / (w * h), 0.001),
		"lum": snappedf(lum, 0.001), "corner_dl": snappedf(corner / (4 * 9 * 6), 0.001), "centre_dl": snappedf(centre / (18 * 12), 0.001)}

# ---------------------------------------------------------------- she reads first (step 7)
## The rule: in fixed views at each part of the day, her brightness against what is right round her stays
## above READ_FLOOR. Her pixels: her own skinned points (the body of shapes) projected into a coarse grid
## (GW cells across), each cell she covers marked; round her: the cells two to four cells out that she does
## not cover. The picture is read back and shrunk to the same grid. her - round = how she stands out
## (luminance 0..1; positive: she is lighter than what is round her).
const READ_FLOOR := 0.08
const GW := 160
var reads_out := {"done": false, "rows": []}

func reads(cam: Camera3D) -> Dictionary:
	var img := get_viewport().get_texture().get_image()
	if img == null or img.is_empty():
		return {"error": "no picture"}
	var vp := Vector2(img.get_size())
	var gh := int(round(GW * vp.y / vp.x))
	var dog: Node = null
	for d in get_tree().get_nodes_in_group("player_dog"):
		if _place != null and _place.is_ancestor_of(d):
			dog = d
	if dog == null:
		return {"error": "no dog"}
	var body = dog.get("body")
	if body == null or body.get("_V") == null:
		return {"error": "the body has no points to read (the painted dog)"}
	var Vs: PackedVector3Array = body.get("_V")
	var G: Array = body.get("_G")
	var RI: Array = body.get("_rest_inv")
	var BI: PackedInt32Array = body.get("_BI")
	var gx: Transform3D = (body as Node3D).global_transform
	var M: Array[Transform3D] = []
	for i in G.size():
		M.append(gx * (G[i] as Transform3D) * (RI[i] as Transform3D))
	var mask := PackedByteArray()
	mask.resize(GW * gh)
	var n := 0
	for k in range(0, Vs.size(), 2):
		var w: Vector3 = M[BI[k * 4]] * Vs[k]
		if cam.is_position_behind(w):
			continue
		var sp := cam.unproject_position(w) * Vector2(float(GW) / get_viewport().get_visible_rect().size.x, float(gh) / get_viewport().get_visible_rect().size.y)
		var cx := int(sp.x)
		var cy := int(sp.y)
		if cx < 0 or cy < 0 or cx >= GW or cy >= gh:
			continue
		if mask[cy * GW + cx] == 0:
			mask[cy * GW + cx] = 1
			n += 1
	if n < 6:
		return {"error": "she is not in the frame", "cells": n}
	img.resize(GW, gh, Image.INTERPOLATE_BILINEAR)
	if img.get_format() != Image.FORMAT_RGBA8:
		img.convert(Image.FORMAT_RGBA8)
	# round her: cells within 4 of her and not within 1 (two separable dilations: rows, then columns)
	var d1 := _dilate(mask, GW, gh, 1)
	var d4 := _dilate(mask, GW, gh, 4)
	var px := img.get_data()
	var lh := 0.0
	var lr := 0.0
	var nr := 0
	for idx in GW * gh:
		var o := idx * 4
		var l := (px[o] * 0.2126 + px[o + 1] * 0.7152 + px[o + 2] * 0.0722) / 255.0
		if mask[idx] == 1:
			lh += l
		elif d4[idx] == 1 and d1[idx] == 0:
			lr += l
			nr += 1
	lh /= n
	lr = lr / nr if nr > 0 else lh
	return {"her": snappedf(lh, 0.001), "round": snappedf(lr, 0.001), "d": snappedf(lh - lr, 0.001),
		"cells": n, "share": snappedf(float(n) / (GW * gh), 0.001), "pass": absf(lh - lr) >= READ_FLOOR}

static func _dilate(m: PackedByteArray, w: int, h: int, r: int) -> PackedByteArray:
	var a := PackedByteArray()
	a.resize(w * h)
	for y in h:
		var run := -1000
		for x in w:
			if m[y * w + x] == 1:
				run = x
			if x - run <= r:
				a[y * w + x] = 1
		run = 100000
		for x in range(w - 1, -1, -1):
			if m[y * w + x] == 1:
				run = x
			if run - x <= r:
				a[y * w + x] = 1
	var b := PackedByteArray()
	b.resize(w * h)
	for x in w:
		var run2 := -1000
		for y in h:
			if a[y * w + x] == 1:
				run2 = y
			if y - run2 <= r:
				b[y * w + x] = 1
		run2 = 100000
		for y in range(h - 1, -1, -1):
			if a[y * w + x] == 1:
				run2 = y
			if run2 - y <= r:
				b[y * w + x] = 1
	return b

## views: [names of the place's own views], parts: [...]. For each view: the place's view, three frames
## for the camera and the town's blocks, then each part put on at once, one frame, the measure.
func _reads_all(a: Dictionary) -> void:
	reads_out = {"done": false, "rows": []}
	var views: Array = a.get("views", [])
	var parts: Array = a.get("parts", ["morning", "midday", "evening", "night"])
	var was := str(light.get("which")) if light else "midday"
	for v in views:
		if _place == null or not _place.has_method("view"):
			break
		_place.call("view", str(v))
		for f in int(a.get("settle", 3)):
			await RenderingServer.frame_post_draw
		for pt in parts:
			if light:
				light.call("pick", str(pt))
			await RenderingServer.frame_post_draw
			await RenderingServer.frame_post_draw
			var r := reads(get_viewport().get_camera_3d())
			r["view"] = v
			r["part"] = pt
			r["draws"] = Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
			r["tris"] = Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)
			(reads_out["rows"] as Array).append(r)
			print("READS ", JSON.stringify(r))
	if light:
		light.call("pick", was)
	reads_out["done"] = true

# ---------------------------------------------------------------- the tour (the sheet, the reads table, the budget)
## Steps, each a Dictionary, done in order inside the game (the page only asks now and then: on this box
## every bridge call costs a frame of three seconds):
##   {"place": id}            change place (four frames to settle)
##   {"look": "full"|"light"}
##   {"view": name}           the place's own named view (Home: town_main HOME_VIEWS), two frames
##   {"cam": {...}|null}      hold the follow camera at a dog-relative spot (world_main cam_shot) or let go
##   {"at": [x, z, yaw]}      put the dog down (the town's town_at)
##   {"part": p}              a part of the day, at once (the drawer's pick)
##   {"shot": name}           one frame, then: the reads measure, the counters, and the picture kept as PNG
##   {"num": name}            the same without the picture
##   {"frames": n}            wait n frames
##   {"reach": m}             the sun's real shadow reach (0: no real sun shadow), to measure its cost
##   {"sun_x": deg}           the sun's height (rotation x), to measure what a low sun's shadow column costs
var tour_out := {"done": false, "rows": [], "at": 0}
var tour_png: Array = []
func _tour(steps: Array) -> void:
	tour_out = {"done": false, "rows": [], "at": 0}
	tour_png = []
	for st in steps:
		var d: Dictionary = st if st is Dictionary else {}
		tour_out["at"] = int(tour_out["at"]) + 1
		if d.has("place"):
			world.call("_switch", str(d["place"]))
			for f in 4:
				await RenderingServer.frame_post_draw
		if d.has("look"):
			set_mode(str(d["look"]))
		if d.has("view") and _place != null and _place.has_method("view"):
			_place.call("view", str(d["view"]))
			for f in int(d.get("settle", 2)):
				await RenderingServer.frame_post_draw
		if d.has("hat") and _place != null and _place.has_method("view") and _place.get("data") != null:
			# a spot in HOME's own metres (x east, z south from its origin): [x, z, dir_x, dir_z, pitch?]
			var hv: Array = d["hat"]
			var hxf: Transform3D = _place.get("data").call("home_xf")
			var hp := hxf * Vector3(float(hv[0]), 0, float(hv[1]))
			var hd := hxf.basis * Vector3(float(hv[2]), 0, float(hv[3]))
			_place.call("view", "at:%f:%f:%f:%f" % [hp.x, hp.z, atan2(-hd.x, -hd.z), float(hv[4]) if hv.size() > 4 else -0.12])
			for f in int(d.get("settle", 2)):
				await RenderingServer.frame_post_draw
		if d.has("at") and _place != null and _place.has_method("view"):
			var v: Array = d["at"]
			_place.call("view", "at:%f:%f:%f" % [float(v[0]), float(v[1]), float(v[2])])
			await RenderingServer.frame_post_draw
		if d.has("cam"):
			var c = _place.get("cam") if _place != null else null
			if c != null and "shot" in c:
				c.set("shot", d["cam"] if d["cam"] is Dictionary else null)
		if d.has("part") and str(d["part"]) == "dream":
			dream(true, 0.0)           # the nap's call (the look only), as the STORY lane makes it
		elif d.has("part"):
			if _before_dream != "":
				dream(false, 0.0)
			get_tree().call_group("day_listener", "on_day_part", str(d["part"]), 0.0)
			# the cast's rounds walk to the new part's spots; a measure wants them THERE (as Continue does)
			if str(d["part"]) in CastRounds.PARTS:
				for n in get_tree().get_nodes_in_group("day_listener"):
					if n is CastRounds:
						(n as CastRounds).settle(str(d["part"]))
		if d.has("sun_x"):
			# brief 132 (the budget): the sun's height (its rotation's x, degrees: -11 is 11 degrees up), to measure
			# what a low sun's long shadow column costs
			var sx = _parts()["sun"]
			if sx is DirectionalLight3D:
				(sx as DirectionalLight3D).rotation_degrees.x = float(d["sun_x"])
		if d.has("reach"):
			# brief 132 (the budget): the sun's real shadow reach in metres, 0 = no real sun shadow (what it costs)
			var sn = _parts()["sun"]
			if sn is DirectionalLight3D:
				(sn as DirectionalLight3D).shadow_enabled = float(d["reach"]) > 0.0
				if float(d["reach"]) > 0.0:
					(sn as DirectionalLight3D).directional_shadow_max_distance = float(d["reach"])
		if d.has("frames"):
			for f in int(d["frames"]):
				await RenderingServer.frame_post_draw
		if d.has("shot") or d.has("num"):
			# a part put on now is in the very next frame drawn (one frame: a frame is three seconds here)
			await RenderingServer.frame_post_draw
			var cam := get_viewport().get_camera_3d()
			var r := reads(cam) if cam != null else {"error": "no camera"}
			r["name"] = str(d.get("shot", d.get("num", "")))
			r["place"] = _place_id
			r["part"] = str(light.get("which")) if light else ""
			r["look"] = mode
			r["draws"] = Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
			r["tris"] = Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME)
			# brief 132: the shadow pass's share (the sun's casters), so a view over the budget says where it goes
			r["sh_draws"] = get_viewport().get_render_info(Viewport.RENDER_INFO_TYPE_SHADOW, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
			r["sh_tris"] = get_viewport().get_render_info(Viewport.RENDER_INFO_TYPE_SHADOW, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)
			if ground != null:
				r["ground"] = (ground.get("stats") as Dictionary).duplicate()
			if d.has("px") and cam != null:
				# brightness (luminance 0..1, a 9 x 9 pixel box) of the drawn picture at spots on the ground given
				# in HOME's metres: [[name, x, z], ...] (the pool rule: a lamp's pool against the ground 5 m off)
				var pim := get_viewport().get_texture().get_image()
				var hxf: Transform3D = _place.get("data").call("home_xf") if _place.get("data") != null else Transform3D()
				var pxo := {}
				for sp in d["px"]:
					var wp := hxf * Vector3(float(sp[1]), 0.0, float(sp[2]))
					var gy := 0.0
					var ss := (_place as Node3D).get_world_3d().direct_space_state
					var hit := ss.intersect_ray(PhysicsRayQueryParameters3D.create(wp + Vector3(0, 3, 0), wp - Vector3(0, 3, 0)))
					if not hit.is_empty():
						gy = float(hit.position.y)
					wp.y = gy + 0.04
					if cam.is_position_behind(wp):
						pxo[str(sp[0])] = -1.0
						continue
					var sc := cam.unproject_position(wp) * (float(pim.get_width()) / get_viewport().get_visible_rect().size.x)
					var acc := 0.0
					var nacc := 0
					for yy in range(-4, 5):
						for xx in range(-4, 5):
							var px := int(sc.x) + xx
							var py := int(sc.y) + yy
							if px >= 0 and py >= 0 and px < pim.get_width() and py < pim.get_height():
								var pc := pim.get_pixel(px, py)
								acc += 0.2126 * pc.r + 0.7152 * pc.g + 0.0722 * pc.b
								nacc += 1
					pxo[str(sp[0])] = snappedf(acc / maxf(1.0, nacc), 0.001) if nacc > 0 else -1.0
					pxo[str(sp[0]) + "_at"] = [int(sc.x), int(sc.y)]
				r["px"] = pxo
			if d.has("shot"):
				var img := get_viewport().get_texture().get_image()
				if img != null and not img.is_empty():
					if img.get_width() > 844:
						img.resize(844, int(844.0 * img.get_height() / img.get_width()), Image.INTERPOLATE_BILINEAR)
					tour_png.append(Marshalls.raw_to_base64(img.save_png_to_buffer()))
					r["png"] = tour_png.size() - 1
			(tour_out["rows"] as Array).append(r)
			print("TOUR ", JSON.stringify(r))
	tour_out["done"] = true

# ---------------------------------------------------------------- the rules (headless: test/world-look-rules.mjs)
func _rule(ok: bool, what: String) -> void:
	print(("LOOKRULE ok   " if ok else "LOOKRULE FAIL ") + what)

func _frames(n: int) -> void:
	for i in n:
		await get_tree().process_frame

func _rules() -> void:
	await _frames(20)
	# 1. Home in the full look: the ground's two meshes, a shadow under her and every cast member, the vignette
	world.call("_switch", "home")
	await _frames(30)
	set_mode("full")
	await _frames(6)
	var st: Dictionary = ground.get("stats")
	var dogs := get_tree().get_nodes_in_group("player_dog").filter(func(d): return _place.is_ancestor_of(d))
	var greet := get_tree().get_nodes_in_group("greetable").filter(func(d): return _place.is_ancestor_of(d) and (d as Node).is_inside_tree())
	_rule(_place.find_child("ContactShadows", true, false) != null and _place.find_child("GroundShade", true, false) != null, "home, full: the contact shadows and the ground shade are in the place (two meshes)")
	_rule(int(st.get("movers", 0)) >= dogs.size() + mini(greet.size(), 1), "home, full: %d things shaded as they move (%d dog, %d greetable)" % [int(st.get("movers", 0)), dogs.size(), greet.size()])
	var unshaded := []
	var movers: Array = ground.get("_movers")
	for g in greet + dogs:
		var found := false
		for m in movers:
			if m[0] == g or (m[0] as Node).is_ancestor_of(g) or g.is_ancestor_of(m[0]):
				found = true
				break
		if not found:
			unshaded.append(str(g.name))
	_rule(unshaded.is_empty(), "home, full: every greetable and the dog has a contact shadow (missing: %s)" % ", ".join(unshaded))
	_rule(int(st.get("dyn_tris", 0)) > 0 and int(st.get("dyn_tris", 0)) < 3000, "home, full: the moving shadows are %d triangles (under 3,000)" % int(st.get("dyn_tris", 0)))
	_rule(int(st.get("still", 0)) > 10 and int(st.get("walls", 0)) > 10 and int(st.get("still_tris", 0)) < 3000, "home, full: %d still things, %d walls shaded, %d triangles (under 3,000)" % [int(st.get("still", 0)), int(st.get("walls", 0)), int(st.get("still_tris", 0))])
	_rule(_vig.visible and _grade_layer.layer < 0, "the vignette is on, under every button (canvas layer %d)" % _grade_layer.layer)
	var g0: Gradient = (_vig.texture as GradientTexture2D).gradient
	_rule(absf(g0.colors[g0.colors.size() - 1].a - 0.1) < 0.001 and g0.colors[0].a == 0.0, "the vignette: clear in the middle, the corners a tenth darker")
	# 2. a part of the day fades in over its seconds, and ends exactly on the part
	on_day_part("night", 0.0)
	await _frames(3)
	var e: Environment = _parts()["env"]
	var amb_night := e.ambient_light_color if e else Color.BLACK
	on_day_part("morning", 1.0)
	await _frames(15)
	var mid := e.ambient_light_color if e else Color.BLACK
	await _frames(60)
	var amb_morning: Color = light.FULL["morning"]["amb_col"]
	_rule(e != null and not mid.is_equal_approx(amb_night) and not mid.is_equal_approx(amb_morning), "night to morning over 1 s: a quarter second in, the shade is between the two (%s)" % str(mid))
	_rule(e != null and e.ambient_light_color.is_equal_approx(amb_morning) and str(light.get("which")) == "morning", "night to morning: after the fade the shade is the morning's exactly")
	_rule(e != null and e.adjustment_enabled and e.adjustment_color_correction != null, "the grade is on the place's own environment (colour correction %s, saturation %.2f)" % [str(e.adjustment_color_correction != null), e.adjustment_saturation if e else 0.0])
	# 3. night, by the lamp in the middle of the street: the lamps pool, the near lights stand at the lamps,
	# the rim is on
	if _place.has_method("view"):
		_place.call("view", "h:postman")
	on_day_part("night", 0.0)
	await _frames(40)
	var spots: Array = light.get("_spots_now")
	var near: Array = light.get("_near_lights")
	var lit := near.filter(func(l): return is_instance_valid(l) and (l as OmniLight3D).visible)
	_rule(spots.size() >= 3, "home, night: %d lamps pool light" % spots.size())
	_rule(lit.size() >= 1 and lit.size() <= int(light.NEAR_LIGHTS), "home, night: %d real lights at the lamps nearest her (at most %d): a pool is light, not paint" % [lit.size(), int(light.NEAR_LIGHTS)])
	# brief 132 item 3: the ground under the nearest lit lamp gets real light (energy x the range's window / height)
	var li: Array = light.get("_lamp_info")
	var foot := 0.0
	for l in lit:
		var ol := l as OmniLight3D
		var ii: int = ol.get_meta("i", -1)
		if ii < 0 or ii >= li.size():
			continue
		var hh: float = maxf(ol.global_position.y - float(li[ii][1]), 0.5)
		var ww := pow(maxf(1.0 - pow(hh / ol.omni_range, 4.0), 0.0), 2.0)
		foot = maxf(foot, ol.light_energy * ww / hh)
	_rule(li.size() == spots.size() and foot >= 0.4, "home, night: every lamp (%d) has its light; under the nearest the ground gets %.2f (at least 0.40), the painted disc gone" % [li.size(), foot])
	_rule(_place.find_child("LampPostShadows", true, false) != null, "home, night: a faint shadow of each lamp's post across its pool (one mesh)")
	var wls: Array = (light.get("_win_lights") as Array).filter(func(l): return is_instance_valid(l) and (l as OmniLight3D).visible)
	_rule((light.get("_win_spots") as Array).size() > 0 and wls.size() <= int(light.WIN_LIGHTS), "home, night: %d lit ground-floor windows can throw real light, %d lit near her now (at most %d)" % [(light.get("_win_spots") as Array).size(), wls.size(), int(light.WIN_LIGHTS)])
	_rule((light.get("_rim") as DirectionalLight3D).visible and (light.get("_rim") as DirectionalLight3D).light_energy > 0.5, "home, night: the rim on her (energy %.2f)" % (light.get("_rim") as DirectionalLight3D).light_energy)
	# 4. the dream comes and goes, back to the part it was
	dream(true, 0.0)
	await _frames(3)
	_rule(str(light.get("which")) == "dream", "the dream look comes")
	dream(false, 0.0)
	await _frames(3)
	_rule(str(light.get("which")) == "night", "and goes, back to the night (%s)" % str(light.get("which")))
	# 5. the light look is step 9's: no ground meshes, no vignette, no grade, no near lights
	set_mode("light")
	await _frames(8)
	_rule(_place.find_child("ContactShadows", true, false) == null and not _vig.visible, "light look: no contact shadows, no vignette")
	_rule(not (e.adjustment_enabled and e.adjustment_color_correction == _lut), "light look: no grade")
	_rule((light.get("_near_lights") as Array).is_empty() and (light.get("_win_lights") as Array).is_empty() and not (light.get("_rim") as DirectionalLight3D).visible, "light look: no near lights, no rim")
	set_mode("full")
	await _frames(8)
	# 6. the title: Home at evening, its own camera; Play gives the follow camera back, behind her
	var title: Node = world.get("title")
	title.call("handle", {"on": true})
	await _frames(5)
	var c := get_viewport().get_camera_3d()
	_rule(c != null and c.name == "TitleCam" and str(light.get("which")) == "evening", "the title: Home at evening on the title's camera (%s, %s)" % [c.name if c else "none", str(light.get("which"))])
	# brief 129 item 6: the title's picture is her, asleep in her basket, close (a third of the frame)
	var bk = title.get("basket")
	var dg = _place.get("dog")
	var in_b: bool = bk is Node3D and dg is Node3D and Vector2((dg as Node3D).global_position.x - (bk as Node3D).global_position.x, (dg as Node3D).global_position.z - (bk as Node3D).global_position.z).length() < 0.3
	_rule(in_b and bool(dg.get("napping")), "the title: she is asleep in her basket (%s%s, napping %s)" % [str(bk.name) if bk is Node else "no basket", " STAND-IN" if bool(title.get("standin")) else "", str(dg.get("napping")) if dg else "-"])
	var cd: float = c.global_position.distance_to((dg as Node3D).global_position) if c != null and dg is Node3D else 99.0
	_rule(cd > 0.8 and cd < 2.4, "the title: the lens is close by her (%.2f m: she is about a third of the frame)" % cd)
	var p0 := c.global_position if c else Vector3.ZERO
	await _frames(60)
	_rule(c != null and c.global_position.distance_to(p0) > 0.01, "the title's camera drifts (%.3f m in a second)" % (c.global_position.distance_to(p0) if c else 0.0))
	var r: Dictionary = title.call("handle", {"play": true})
	await _frames(5)
	var c2 := get_viewport().get_camera_3d()
	_rule(c2 != null and c2.name != "TitleCam" and "front_w" in c2 and not bool(r.get("on", true)), "Play: the follow camera is back (%s)" % (c2.name if c2 else "none"))
	# second one: she wakes in the basket, the lens behind her (it looks the way she faces)
	var dg2 = _place.get("dog")
	if c2 != null and dg2 is Node3D:
		var lf := -c2.global_basis.z
		var df: Vector3 = dg2.call("forward") if dg2.has_method("forward") else -(dg2 as Node3D).global_basis.z
		var behind := Vector2(lf.x, lf.z).normalized().dot(Vector2(df.x, df.z).normalized())
		_rule(not bool(dg2.get("napping")) and behind > 0.5 and (bk == null or (dg2 as Node3D).global_position.distance_to((bk as Node3D).global_position) < 1.0),
			"second one: she is waking in her basket, the lens behind her (facing together %.2f)" % behind)
	# 7. brief 129 item 4, no surface screams: the grade's 3D table holds a hot red and a hot yellow down, and
	# leaves her ginger alone
	var ev: Dictionary = (light.get("FULL") as Dictionary)["evening"]["grade"]
	var lut := grade_lut3(ev["lift"], ev["gain"])
	var probe := func(col: Color) -> Color:
		var n := LUT_N - 1
		var im: Image = lut[clampi(int(round(col.b * n)), 0, n)]
		return im.get_pixel(clampi(int(round(col.r * n)), 0, n), clampi(int(round(col.g * n)), 0, n))
	var hot_red: Color = probe.call(Color(0.93, 0.2, 0.13))
	var hot_yel: Color = probe.call(Color(1.0, 0.87, 0.2))
	var ginger_in := Color(0.87, 0.53, 0.2)
	var ginger: Color = probe.call(ginger_in)
	var g_ref := Color(ev["lift"].r + ginger_in.r * (ev["gain"].r - ev["lift"].r), ev["lift"].g + ginger_in.g * (ev["gain"].g - ev["lift"].g), ev["lift"].b + ginger_in.b * (ev["gain"].b - ev["lift"].b))
	_rule(hot_red.s <= SAT_CEIL + 0.1 and hot_yel.s <= SAT_CEIL + 0.1 and hot_yel.v <= VAL_CEIL + 0.06,
		"no surface screams: a hot red wall is held to saturation %.2f, a hot yellow front to %.2f at brightness %.2f (ceiling %.2f / %.2f)" % [hot_red.s, hot_yel.s, hot_yel.v, SAT_CEIL, VAL_CEIL])
	_rule(absf(ginger.s - g_ref.s) < 0.05 and absf(ginger.v - g_ref.v) < 0.05, "no surface screams: her ginger is not touched (saturation %.2f, was %.2f)" % [ginger.s, g_ref.s])
	_rule(e != null and (not ceiling or e.adjustment_color_correction is Texture3D), "the grade is the 3D table with the ceiling (%s)" % (e.adjustment_color_correction.get_class() if e and e.adjustment_color_correction else "none"))
	print("LOOKRULES DONE")

# ---------------------------------------------------------------- shared pieces
const SCREEN_GRADE := """
shader_type canvas_item;
uniform sampler2D screen_tex : hint_screen_texture, filter_linear;
uniform vec3 lift = vec3(0.0);
uniform vec3 gain = vec3(1.0);
uniform float sat = 1.0;
void fragment() {
	vec3 c = texture(screen_tex, SCREEN_UV).rgb;
	c = lift + c * (gain - lift);
	float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
	c = mix(vec3(l), c, sat);
	COLOR = vec4(c, 1.0);
}
"""

## A colour correction texture that is a lift and a gain: each channel maps 0 -> lift, 1 -> gain.
static func lift_gain_texture(lift: Color, gain: Color) -> GradientTexture1D:
	var g := Gradient.new()
	g.set_color(0, Color(lift.r, lift.g, lift.b, 1.0))
	g.set_color(1, Color(gain.r, gain.g, gain.b, 1.0))
	var t := GradientTexture1D.new()
	t.width = 64
	t.gradient = g
	return t

## The vignette: a radial gradient stretched over the screen, clear in the middle, `corner` black at
## the corners (0.1 = the corners a tenth darker).
static func vignette_rect(corner: float) -> TextureRect:
	var g := Gradient.new()
	g.offsets = PackedFloat32Array([0.0, 0.55, 1.0])
	g.colors = PackedColorArray([Color(0, 0, 0, 0), Color(0, 0, 0, 0), Color(0, 0, 0, corner)])
	var t := GradientTexture2D.new()
	t.gradient = g
	t.fill = GradientTexture2D.FILL_RADIAL
	t.fill_from = Vector2(0.5, 0.5)
	t.fill_to = Vector2(1.0, 1.0)
	t.width = 128
	t.height = 64
	var r := TextureRect.new()
	r.name = "Vignette"
	r.texture = t
	r.set_anchors_preset(Control.PRESET_FULL_RECT)
	r.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	r.stretch_mode = TextureRect.STRETCH_SCALE
	r.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return r

# ---------------------------------------------------------------- the switch and the parts of the day
const VIGNETTE := 0.1               # the corners a tenth darker, no more
var part := "midday"
var _grade_layer: CanvasLayer
var ground: Node = null             # world_ground.gd: contact shadows and the shade at walls' feet
## How dark the contact shadows are in each part (the night's are lighter: the moon is soft, the shade
## is lit by the sky; the dream's lighter still).
const CONTACT := {"morning": 1.05, "midday": 1.25, "evening": 0.95, "night": 0.8, "dream": 0.6}
var _vig: TextureRect
var _grade_env: Environment = null  # the place environment the grade was put on (put back on leaving)
var _grade_kept := []

func choice() -> Dictionary:
	return {"id": "look", "name": "Look", "current": mode,
		"options": [{"id": "full", "name": "Full"}, {"id": "light", "name": "Light"}]}

func set_mode(m: String) -> Dictionary:
	if m != "full" and m != "light":
		return {"error": "no look " + m}
	var t0 := Time.get_ticks_usec()
	mode = m
	if light != null:
		light.set("full", mode == "full")
		var w := str(light.get("which"))
		if mode == "light" and w == "dream":
			w = "night"
		light.call("pick", w)
	_dress()
	return {"ok": true, "look": mode, "ms": snappedf((Time.get_ticks_usec() - t0) / 1000.0, 0.1)}

## The nap's dream (the STORY lane's): `get_tree().call_group("world_look", "dream", true, 1.0)` fades the
## dream look in, `dream(false, 1.0)` fades back to the part of the day it was (or the one the nap moved to,
## when on_day_part came in between). Only the look changes: the other day listeners never hear "dream".
var _before_dream := ""
func dream(on: bool, fade_seconds := 1.0) -> void:
	if on:
		if _before_dream == "":
			_before_dream = part
		on_day_part("dream", fade_seconds)
		part = "dream"
		if mode == "full":
			_dream_world(true)
	else:
		_dream_world(false)
		var back := _before_dream if _before_dream != "" else "evening"
		_before_dream = ""
		on_day_part(back, fade_seconds)

## The STORY lane's clock (and the drawer's Light pick) calls every `day_listener` with the new part.
func on_day_part(p: String, fade_seconds: float) -> void:
	if _before_dream != "" and p != "dream":
		_before_dream = p          # the nap moved the day on while she dreamt: wake into the new part
		return
	part = p
	if light == null:
		return
	if mode == "full":
		light.call("fade_to", p, fade_seconds)
	elif p != "dream":
		light.call("pick", p)
	else:
		light.call("pick", "night")

func info() -> Dictionary:
	return {"look": mode, "part": part, "light": light.get("which") if light else "", "place": _place_id,
		"grade": _grade_said, "vignette": _vig.visible if _vig else false,
		"ground": ground.get("stats") if ground else {}}

# ---------------------------------------------------------------- the grade
## One grade for each part (world_light FULL[...]["grade"]: lift, gain, sat), mixed through a fade with the
## rest of the light. Put on the place's own environment as its colour correction (a lift and a gain per
## channel) and its saturation: no pass of our own (step 1: see NOTES-world, "What this renderer gives").
var _grade_said := {}
var _lut_lift := Color.BLACK
var _lut_gain := Color.WHITE
var _lut: Texture = null
var _lut1: GradientTexture1D = null
var _lut3: ImageTexture3D = null
var _lut3_t := 0.0
## Step 10, second pass (brief 129 item 4, "no surface screams"): the grade is a 3D colour table that is the
## lift and the gain AND a ceiling: outside her own band of hue (ginger, 14 to 44 degrees) no colour may be
## more saturated than SAT_CEIL (above it, a quarter of the excess is kept), and no saturated colour brighter
## than VAL_CEIL. The red wall at the evening gate, a hot yellow front: held down; she is not touched.
## `?ceiling=0` gives the plain lift and gain of the first pass.
const SAT_CEIL := 0.6
const VAL_CEIL := 0.86
const HER_HUE := Vector2(14.0, 44.0)
const LUT_N := 16
var ceiling := true
static func grade_lut3(lift: Color, gain: Color, on := true) -> Array[Image]:
	var imgs: Array[Image] = []
	var n := LUT_N
	var k := 1.0 / float(n - 1)
	for bz in n:
		var data := PackedByteArray()
		data.resize(n * n * 3)
		var o := 0
		for gy in n:
			for rx in n:
				var c := Color(lift.r + rx * k * (gain.r - lift.r), lift.g + gy * k * (gain.g - lift.g), lift.b + bz * k * (gain.b - lift.b))
				if on:
					var h := c.h * 360.0
					var sa := c.s
					var va := c.v
					var her := h >= HER_HUE.x and h <= HER_HUE.y
					var changed := false
					if not her and sa > SAT_CEIL:
						sa = SAT_CEIL + (sa - SAT_CEIL) * 0.25
						changed = true
					if sa > 0.45 and va > VAL_CEIL and not her:
						va = VAL_CEIL + (va - VAL_CEIL) * 0.35
						changed = true
					if changed:
						c = Color.from_hsv(c.h, sa, va)
				data[o] = clampi(int(round(c.r * 255.0)), 0, 255)
				data[o + 1] = clampi(int(round(c.g * 255.0)), 0, 255)
				data[o + 2] = clampi(int(round(c.b * 255.0)), 0, 255)
				o += 3
		imgs.append(Image.create_from_data(n, n, false, Image.FORMAT_RGB8, data))
	return imgs

func _grade(dt: float) -> void:
	var env: Environment = _parts()["env"]
	if env != _grade_env:
		_grade_off()
		_grade_env = env
		if env != null:
			_grade_kept = [env.adjustment_enabled, env.adjustment_brightness, env.adjustment_contrast, env.adjustment_saturation, env.adjustment_color_correction]
	if env == null:
		return
	var on := mode == "full" and light != null and bool(light.call("outdoor", _place_id))
	if not on:
		_grade_off()
		_grade_env = env
		_grade_said = {}
		return
	var nw: Dictionary = light.get("now")
	var g: Array = nw.get("grade", [Color.BLACK, Color.WHITE, 1.0])
	var lift: Color = g[0]
	var gain: Color = g[1]
	_lut3_t -= dt
	if ceiling:
		if _lut3 == null:
			_lut3 = ImageTexture3D.new()
			_lut3.create(Image.FORMAT_RGB8, LUT_N, LUT_N, LUT_N, false, grade_lut3(lift, gain))
			_lut_lift = lift
			_lut_gain = gain
		elif (not lift.is_equal_approx(_lut_lift) or not gain.is_equal_approx(_lut_gain)) and _lut3_t <= 0.0:
			# through a fade the table is made again four times a second (4,096 colours)
			_lut3.update(grade_lut3(lift, gain))
			_lut_lift = lift
			_lut_gain = gain
			_lut3_t = 0.25
		_lut = _lut3
	else:
		if _lut1 == null:
			_lut1 = lift_gain_texture(lift, gain)
			_lut_lift = lift
			_lut_gain = gain
		elif not lift.is_equal_approx(_lut_lift) or not gain.is_equal_approx(_lut_gain):
			_lut1.gradient.set_color(0, Color(lift, 1.0))
			_lut1.gradient.set_color(1, Color(gain, 1.0))
			_lut_lift = lift
			_lut_gain = gain
		_lut = _lut1
	env.adjustment_enabled = true
	env.adjustment_brightness = 1.0
	env.adjustment_contrast = 1.0
	env.adjustment_saturation = float(g[2])
	env.adjustment_color_correction = _lut
	_grade_said = {"lift": [snappedf(lift.r, 0.01), snappedf(lift.g, 0.01), snappedf(lift.b, 0.01)],
		"gain": [snappedf(gain.r, 0.01), snappedf(gain.g, 0.01), snappedf(gain.b, 0.01)], "sat": snappedf(float(g[2]), 0.01)}

func _grade_off() -> void:
	if _grade_env != null and _grade_kept.size() == 5:
		_grade_env.adjustment_enabled = _grade_kept[0]
		_grade_env.adjustment_brightness = _grade_kept[1]
		_grade_env.adjustment_contrast = _grade_kept[2]
		_grade_env.adjustment_saturation = _grade_kept[3]
		_grade_env.adjustment_color_correction = _grade_kept[4]
	_grade_env = null
	_grade_kept = []

func _process(dt: float) -> void:
	_grade(dt)
	if _dream_node != null and is_instance_valid(_dream_node):
		_dream_t += dt
		for i in _dream_float.size():
			var f: Array = _dream_float[i]
			var n3: Node3D = f[0]
			if is_instance_valid(n3):
				n3.position = (f[1] as Vector3) + Vector3(0, sin(_dream_t * f[2] + i) * 0.35, 0)
				n3.rotation = Vector3(sin(_dream_t * 0.4 + i) * 0.35, _dream_t * f[3] + i, cos(_dream_t * 0.3 + i) * 0.25)
	if ground != null and light != null:
		ground.set("sun_dir", light.get("_sun_dir"))
		ground.set("strength", lerpf(float(ground.get("strength")), float(CONTACT.get(str(light.get("which")), 1.0)), minf(1.0, dt * 2.0)))

# ---------------------------------------------------------------- the dream (brief 129 item 5)
## The dream is another world, not the street in lilac: round her, the street falls away into a ring of
## soft cloud (with the dream's thick pale haze, the ground dissolves into it); a sky the day never has
## (mint at the horizon, violet above; world_light FULL "dream"); things she loves, far too big, floating
## and turning slowly (a biscuit, a bone, a sausage, a ball); a soft glow on everything (the grade's lift);
## she alone is sharp (her rim and fill up, nothing else lit by them). What HAPPENS in it is the STORY lane's.
## One call: dream(true) / dream(false). About 2,600 triangles and 2 draw calls while it lasts.
var _dream_node: Node3D = null
var _dream_float: Array = []
var _dream_t := 0.0
func _dream_world(on: bool) -> void:
	if _dream_node != null and is_instance_valid(_dream_node):
		_dream_node.queue_free()
	_dream_node = null
	_dream_float = []
	if not on or not (_place is Node3D) or not (_place as Node3D).is_inside_tree():
		return
	var d = _place.get("dog")
	var at: Vector3 = (d as Node3D).global_position if d is Node3D else (_place as Node3D).global_position
	var fwd := Vector3.FORWARD
	# brief 132 (seen on b18): ahead of the LENS, not of her (she can face the lens: then every thing floated
	# behind it and the dream showed none of them)
	var dcam := get_viewport().get_camera_3d()
	if dcam != null:
		fwd = -dcam.global_basis.z
		fwd.y = 0.0
		fwd = fwd.normalized() if fwd.length() > 0.01 else Vector3.FORWARD
	elif d is Node3D:
		fwd = -(d as Node3D).global_basis.z
		fwd.y = 0.0
		fwd = fwd.normalized() if fwd.length() > 0.01 else Vector3.FORWARD
	var side := fwd.cross(Vector3.UP).normalized()
	_dream_node = Node3D.new()
	_dream_node.name = "DreamWorld"
	(_place as Node3D).add_child(_dream_node)
	_dream_node.global_position = Vector3(at.x, at.y, at.z)
	_dream_t = 0.0
	# the ring of cloud: 18 puffs of three soft balls each, 13 to 22 m out, sitting on and below the ground
	var rng := RandomNumberGenerator.new()
	rng.seed = 129
	var ball := SphereMesh.new()
	ball.radius = 1.0
	ball.height = 2.0
	ball.radial_segments = 8
	ball.rings = 4
	var ba := ball.get_mesh_arrays()
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	var C := PackedColorArray()
	var bv: PackedVector3Array = ba[Mesh.ARRAY_VERTEX]
	var bn: PackedVector3Array = ba[Mesh.ARRAY_NORMAL]
	var bi: PackedInt32Array = ba[Mesh.ARRAY_INDEX]
	for k in 18:
		var ang := TAU * k / 18.0 + rng.randf_range(-0.12, 0.12)
		var r := rng.randf_range(13.0, 22.0)
		var c0 := Vector3(cos(ang) * r, rng.randf_range(-1.2, 0.4), sin(ang) * r)
		for j in 3:
			var sc := Vector3.ONE * rng.randf_range(2.6, 4.4)
			sc.y *= 0.62
			var o := c0 + Vector3(rng.randf_range(-2.4, 2.4), j * 0.9, rng.randf_range(-1.6, 1.6))
			var tint := Color(1.0, 0.9, 0.95).lerp(Color(0.94, 0.86, 1.0), rng.randf())
			for ii in bi:
				var v: Vector3 = bv[ii]
				V.append(o + v * sc)
				N.append(bn[ii])
				# lighter on top, a warm blush underneath
				C.append(tint.lerp(Color(1.0, 0.8, 0.78), clampf(-v.y, 0.0, 1.0) * 0.6))
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_NORMAL] = N
	arr[Mesh.ARRAY_COLOR] = C
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var cm := StandardMaterial3D.new()
	cm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	cm.vertex_color_use_as_albedo = true
	cm.disable_fog = true
	var clouds := MeshInstance3D.new()
	clouds.name = "Clouds"
	clouds.mesh = am
	clouds.material_override = cm
	clouds.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	_dream_node.add_child(clouds)
	# the things, far too big, floating: one material (vertex colours, a soft glow of their own)
	var tm := StandardMaterial3D.new()
	tm.vertex_color_use_as_albedo = true
	tm.emission_enabled = true
	tm.emission = Color(0.35, 0.25, 0.3)
	tm.roughness = 0.8
	var things := [
		# brief 132 (seen on b19): 2.4 to 3.8 m up they floated above the chase camera's frame (only the biscuit's
		# edge at the top); lower now, at the frame's height from where the lens stands behind her
		[_dream_biscuit(), fwd * 6.0 + side * 2.4 + Vector3(0, 1.3, 0), 0.9, 0.35],
		[_dream_bone(), fwd * 8.5 - side * 3.0 + Vector3(0, 1.9, 0), 0.7, -0.25],
		[_dream_sausage(), fwd * 4.5 - side * 3.0 + Vector3(0, 0.9, 0), 1.1, 0.5],
		[_dream_ball(), fwd * 10.0 + side * 4.5 + Vector3(0, 2.2, 0), 0.6, 0.2],
		[_dream_biscuit(), fwd * 12.0 - side * 1.2 + Vector3(0, 2.8, 0), 0.8, -0.4],
	]
	for t in things:
		var mi := MeshInstance3D.new()
		mi.mesh = t[0]
		mi.material_override = tm
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.position = t[1]
		_dream_node.add_child(mi)
		_dream_float.append([mi, t[1], t[2], t[3]])

static func _dm(parts: Array) -> ArrayMesh:
	# parts: [PrimitiveMesh, Transform3D, Color]: one mesh, vertex coloured
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for p in parts:
		var a := (p[0] as PrimitiveMesh).get_mesh_arrays()
		var xf: Transform3D = p[1]
		var pv: PackedVector3Array = a[Mesh.ARRAY_VERTEX]
		var pn: PackedVector3Array = a[Mesh.ARRAY_NORMAL]
		for ii in (a[Mesh.ARRAY_INDEX] as PackedInt32Array):
			st.set_color(p[2])
			st.set_normal((xf.basis * pn[ii]).normalized())
			st.add_vertex(xf * pv[ii])
	return st.commit()

static func _dream_biscuit() -> ArrayMesh:
	var c := CylinderMesh.new()
	c.top_radius = 1.1; c.bottom_radius = 1.1; c.height = 0.28; c.radial_segments = 16; c.rings = 1
	var parts := [[c, Transform3D(), Color(0.86, 0.62, 0.3)]]
	var dot := SphereMesh.new()
	dot.radius = 0.09; dot.height = 0.1; dot.radial_segments = 6; dot.rings = 2
	for k in 7:
		var a := TAU * k / 7.0
		var r := 0.62 if k > 0 else 0.0
		parts.append([dot, Transform3D(Basis(), Vector3(cos(a) * r, 0.14, sin(a) * r)), Color(0.55, 0.34, 0.16)])
	return _dm(parts)

static func _dream_bone() -> ArrayMesh:
	var shaft := CylinderMesh.new()
	shaft.top_radius = 0.22; shaft.bottom_radius = 0.22; shaft.height = 2.2; shaft.radial_segments = 10; shaft.rings = 1
	var knob := SphereMesh.new()
	knob.radius = 0.34; knob.height = 0.68; knob.radial_segments = 10; knob.rings = 5
	var col := Color(0.97, 0.93, 0.84)
	var parts := [[shaft, Transform3D(Basis(Vector3.FORWARD, PI * 0.5), Vector3.ZERO), col]]
	for sx in [-1.1, 1.1]:
		for sz in [-0.2, 0.2]:
			parts.append([knob, Transform3D(Basis(), Vector3(sx, 0, sz)), col])
	return _dm(parts)

static func _dream_sausage() -> ArrayMesh:
	var cap := CapsuleMesh.new()
	cap.radius = 0.32; cap.height = 2.0; cap.radial_segments = 10; cap.rings = 4
	return _dm([[cap, Transform3D(Basis(Vector3.FORWARD, PI * 0.5), Vector3.ZERO), Color(0.72, 0.36, 0.26)]])

static func _dream_ball() -> ArrayMesh:
	var b := SphereMesh.new()
	b.radius = 0.8; b.height = 1.6; b.radial_segments = 14; b.rings = 7
	var band := CylinderMesh.new()
	band.top_radius = 0.815; band.bottom_radius = 0.815; band.height = 0.26; band.radial_segments = 14; band.rings = 1
	return _dm([[b, Transform3D(), Color(0.3, 0.62, 0.95)], [band, Transform3D(), Color(1.0, 0.95, 0.9)]])

## What the full look puts on a place beyond the light (each step adds its piece here).
func _dress() -> void:
	if _vig:
		_vig.visible = mode == "full"
	if ground != null:
		_ground_later()

func _ground_later() -> void:
	# the place's solids are in the physics space only after a physics step: the rays need them
	var at := _place
	await get_tree().physics_frame
	await get_tree().physics_frame
	if at != _place or ground == null or not is_instance_valid(_place):
		return                     # brief 119: a place rebuilt from nothing (Play over a save) freed the old one meanwhile
	ground.call("show", _place_id, _place)
	ground.call("put_on", mode == "full" and _place is Node3D and _place_id != "sounds")

# ---------------------------------------------------------------- the place in view
func show(id: String, node: Node) -> void:
	_probe_reset()
	_grade_off()
	_place = node
	_place_id = id
	_dress()
