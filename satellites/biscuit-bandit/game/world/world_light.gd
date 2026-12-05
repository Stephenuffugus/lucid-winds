extends Node
## THE FOUR LIGHTS (WORLD lane, 4 Dec evening): a LOOK proof behind the drawer's "Light" pick, so the
## owner can SEE what a day in four parts would look like. Midday is the places' own light, untouched,
## and stays the default. No clock runs and nobody keeps a routine: a pick changes the light, nothing else.
##
## Everything is put on a place from OUTSIDE (no edit to the street's, the town's or the story's files):
## its sun, its environment and its sky dome are found, their values kept, changed, and put back. The
## cheap stand-ins, chosen by measuring (NOTES-world "The four lights"):
##   - the sky: the dome's own vertex colours, recoloured (still one draw call), brighter toward the sun;
##   - windows that glow by their own colour: the places' one shared vertex-colour material is swapped
##     for a shader that lights any pixel whose vertex colour is window glass (or a lamp's) from inside:
##     no extra draw call, no extra pass;
##   - lamps: a soft bright patch on the ground, a bulb and a faint see-through cone, all in ONE additive
##     mesh (one draw call, no light, no pass); `?lamps=real` puts real omni lights there instead, for
##     the honest comparison;
##   - the moon and the stars: one unshaded mesh riding with the dome;
##   - the dog's own light: a directional light with no shadow that reaches ONLY the dog (its layer),
##     coming from the camera's side. It is strong only when the camera looks into the sun (the view in
##     which the player sees the dog's dark side), so the dog is the same dog in every place and every
##     light; at night it is a warm lamp-coloured light on her, always.

const DOG_LAYER := 1 << 18          # render layer 19: nothing else in the game uses it
const CAST_LAYER := 1 << 19         # render layer 20 (step 10): the cast, for their softer rim at night
const GLASS := [Color(0.3, 0.42, 0.55), Color(0.26, 0.36, 0.48)]    # the street's and the town's window glass
const LAMP_KEY := Color(1.0, 0.93, 0.66)                              # the town's lamp boxes (town_line.gd)

## The three lights that are not midday. Angles in degrees (x: down from level, y: the sun's yaw).
const PRESETS := {
	"morning": {
		"sun_rot": Vector3(-17, 72, 0), "sun_col": Color(1.0, 0.8, 0.52), "sun_e": 0.95, "shadow": 0.72,
		"amb_col": Color(0.52, 0.64, 0.86), "amb_e": 0.5,
		"fog_col": Color(0.86, 0.78, 0.66), "fog_d": 0.0062,
		"sky": [Color(0.96, 0.84, 0.66), Color(0.44, 0.62, 0.88), Color(0.5, 0.54, 0.52)], "sky_glow": [Color(1.0, 0.86, 0.56), 0.75],
		"glow": 0.0, "lamps": 0.0, "moon": false,
		"dog": [Color(1.0, 0.92, 0.82), 0.08, 0.5],
	},
	# step 8 (STEP7-LOOK: "one muddy orange-brown, a van's side blown out to white"): the warm is kept to
	# the sun and its side of the sky; the shade, the haze and the rest of the sky go cool lilac-blue, so
	# warm things stand against something; the sun is weaker and a little higher, so a pale side square
	# to it no longer burns out. Was: sun (-13, -68) 1.0/0.7/0.48 x0.85, shade 0.58/0.55/0.7 x0.44,
	# haze 0.86/0.66/0.62, sky horizon 1.0/0.7/0.52.
	# step 9 (STEP8-LOOK 7: "an overcast dusk, the sun has gone with the mud"): the sun a warmer gold and
	# stronger (0.62 -> 0.74), the lilac shade and haze kept, so the warmth is in the light, not the air.
	"evening": {
		"sun_rot": Vector3(-17, -68, 0), "sun_col": Color(1.0, 0.72, 0.44), "sun_e": 0.74, "shadow": 0.74,
		"amb_col": Color(0.44, 0.5, 0.8), "amb_e": 0.5,
		"fog_col": Color(0.56, 0.56, 0.74), "fog_d": 0.0055,
		"sky": [Color(0.72, 0.64, 0.8), Color(0.2, 0.28, 0.6), Color(0.32, 0.31, 0.4)], "sky_glow": [Color(1.0, 0.62, 0.4), 0.95],
		"glow": 0.55, "lamps": 0.0, "moon": false,
		"dog": [Color(1.0, 0.86, 0.74), 0.1, 0.55],
	},
	"night": {
		"sun_rot": Vector3(-42, -150, 0), "sun_col": Color(0.62, 0.72, 1.0), "sun_e": 0.34, "shadow": 0.55,
		"amb_col": Color(0.36, 0.42, 0.72), "amb_e": 0.78,
		"fog_col": Color(0.12, 0.16, 0.32), "fog_d": 0.007,
		"sky": [Color(0.18, 0.24, 0.46), Color(0.04, 0.07, 0.2), Color(0.1, 0.12, 0.2)], "sky_glow": [Color(0.3, 0.36, 0.6), 0.4],
		"glow": 1.0, "lamps": 1.0, "moon": true,
		"dog": [Color(1.0, 0.84, 0.62), 0.55, 0.75],
	},
}
## Step 10 (brief 118): the FULL look's parts of the day. Same keys as above, plus a grade for each:
## lift (what black becomes), gain (what white becomes), sat (how much colour). Morning and Night keep
## their step 7 character; Evening has its warmth back (a gold key light low in the west, a rose haze,
## a violet-blue shade and sky above: warm against cool, never one orange-brown, never grey); Midday is
## each place's own light with a clean grade; the dream (the nap) is strange and soft.
const FULL := {
	"morning": {
		"sun_rot": Vector3(-16, 72, 0), "sun_col": Color(1.0, 0.82, 0.56), "sun_e": 1.0, "shadow": 0.62,
		"amb_col": Color(0.55, 0.66, 0.88), "amb_e": 0.55,
		"fog_col": Color(0.9, 0.82, 0.7), "fog_d": 0.0058,
		"sky": [Color(0.98, 0.86, 0.68), Color(0.46, 0.64, 0.9), Color(0.52, 0.56, 0.54)], "sky_glow": [Color(1.0, 0.86, 0.56), 0.8],
		"glow": 0.0, "lamps": 0.0, "moon": false, "reach": 5.0,   # brief 132: a low sun's casters reach far (30 m was the default); brief 119: 5 m (7.5 put the old lady's room over 60,000)
		"dog": [Color(1.0, 0.92, 0.82), 0.3, 0.6], "rim": [0.4, 0.1],
		"grade": {"lift": Color(0.03, 0.035, 0.07), "gain": Color(1.0, 0.97, 0.9), "sat": 1.05},
	},
	# step 10, second pass (brief 129 item 3, "midday has a sun"; at midday she failed in half the views, a
	# ginger dog on pale grey): a real high sun, warm and a step stronger than the place's own; the shade a
	# cool blue and lower, so a sunlit wall is a step brighter than a shaded one and every shadow has a colour;
	# a bluer sky; the grade's top end down so pale paving and road sit at a mid tone; her own fill and a rim
	# of sun up, so the ginger dog is the warmest, brightest, most saturated thing in the frame
	"midday": {
		# brief 132 (seen on b18): it read, but cold: a blue-grey street and the shaded walls a near-black navy.
		# The sun a touch warmer, the shade lighter and less blue (a shaded wall stays its own colour, darker),
		# the haze less blue, the grade's top warm at the same brightness (her read is unchanged by it)
		"sun_rot": Vector3(-54, 35, 0), "sun_col": Color(1.0, 0.92, 0.76), "sun_e": 0.95, "shadow": 0.74,
		"amb_col": Color(0.56, 0.62, 0.78), "amb_e": 0.47,
		"fog_col": Color(0.76, 0.81, 0.9), "fog_d": 0.0032,
		"sky": [Color(0.66, 0.8, 0.96), Color(0.2, 0.44, 0.86), Color(0.48, 0.54, 0.5)], "sky_glow": [Color(1.0, 0.97, 0.88), 0.3],
		"glow": 0.0, "lamps": 0.0, "moon": false, "reach": 5.0,   # brief 119: the sun's shadow 5 m from the lens (11 put her room over 60,000)
		"grade": {"lift": Color(0.02, 0.02, 0.035), "gain": Color(0.9, 0.87, 0.8), "sat": 1.1},
		# brief 132 (the reads table on b19: midday 9 of 12, she was at or under the pale paving's brightness in the
		# child's, the gardener's and the lane's views): her own fill and the rim of sun a step up at midday only
		"dog": [Color(1.0, 0.9, 0.76), 0.95, 1.2], "rim": [0.95, 0.2],
	},
	"evening": {
		# brief 132 (seen on b18, the gate): the whole frame pink, a salmon-red wall band and a mauve road. The
		# sun more gold than orange, the haze gold rather than rose, the blacks less violet, the colour a step down
		"sun_rot": Vector3(-11, -66, 0), "sun_col": Color(1.0, 0.75, 0.45), "sun_e": 1.0, "shadow": 0.62,
		"amb_col": Color(0.54, 0.54, 0.76), "amb_e": 0.64,
		"fog_col": Color(0.9, 0.77, 0.62), "fog_d": 0.005,
		"sky": [Color(1.0, 0.74, 0.52), Color(0.3, 0.36, 0.7), Color(0.4, 0.34, 0.44)], "sky_glow": [Color(1.0, 0.6, 0.34), 1.0],
		# brief 132 item 1 (the budget, measured on b18, the cast's evening rounds in): green_street at evening was
		# 63,291 triangles with the sun's shadow reaching 7.5 m (59,731 at 5 m, 56,949 with none; the rest over
		# night is the cast on the green). 4.5 m keeps her and the street round her shadowed; contact shadows carry
		# the rest
		"glow": 0.5, "lamps": 0.25, "moon": false, "reach": 4.5,
		"dog": [Color(1.0, 0.86, 0.72), 0.12, 0.55], "rim": [0.55, 0.25],
		"grade": {"lift": Color(0.04, 0.03, 0.065), "gain": Color(1.0, 0.94, 0.84), "sat": 1.02},
	},
	"night": {
		# step 10, second pass (brief 129, "night is a light blue day"): NIGHT. The moon and the shade about
		# half of what they were, so the ground between lamps is dark and a lamp's pool matters; the sky deep;
		# the far haze a deep lit blue that comes sooner (the far end in shadow, never black); her own fill
		# low (a lamp lights her when she steps into its pool, the rim when she is out of it)
		# brief 132 item 4 (a warm night, not a violet one): the moon a cool GREY-blue (less red under the blue,
		# less saturated), the shade and the haze the same grey-blue, the sky a deep slate; the grade's top a hair
		# warm and its colour a touch less, so the warm things (the pools of real lamplight, the windows and the
		# light they throw, the porch lights) are the only colour in the street; her rim a step down (her cream
		# chest read white)
		"sun_rot": Vector3(-42, -150, 0), "sun_col": Color(0.64, 0.73, 0.9), "sun_e": 0.13, "shadow": 0.5,
		"amb_col": Color(0.3, 0.36, 0.48), "amb_e": 0.24,
		"fog_col": Color(0.15, 0.19, 0.27), "fog_d": 0.013,
		"sky": [Color(0.13, 0.17, 0.25), Color(0.02, 0.03, 0.065), Color(0.07, 0.075, 0.1)], "sky_glow": [Color(0.24, 0.28, 0.36), 0.35],
		"glow": 1.0, "lamps": 1.0, "moon": true, "reach": 5.0,   # brief 119: 5 m (7 put the old lady's room over 60,000)
		"dog": [Color(1.0, 0.8, 0.6), 0.14, 0.26], "rim": [0.95, 0.5], "fill": 0.22,
		"grade": {"lift": Color(0.014, 0.016, 0.03), "gain": Color(0.97, 0.95, 0.93), "sat": 0.94},
	},
	# step 10, second pass (brief 129 item 5): another world. A sky the day never has (mint at the horizon, a
	# violet zenith), a thick pale haze the street dissolves into (with world_look's ring of cloud), a soft lift
	"dream": {
		"sun_rot": Vector3(-24, 30, 0), "sun_col": Color(1.0, 0.8, 0.92), "sun_e": 0.75, "shadow": 0.25,
		"amb_col": Color(0.7, 0.8, 0.95), "amb_e": 0.72,
		"fog_col": Color(0.98, 0.88, 0.96), "fog_d": 0.024,
		"sky": [Color(0.7, 0.97, 0.86), Color(0.42, 0.26, 0.72), Color(0.98, 0.88, 0.96)], "sky_glow": [Color(1.0, 0.86, 0.72), 1.0],
		"glow": 0.3, "lamps": 0.5, "moon": true,
		# brief 132 (seen on b18): a pale wash she melted into (+0.04). Less lift and haze near her, more colour,
		# more of her own light: she is the one solid warm thing in a soft world
		"dog": [Color(1.0, 0.9, 0.84), 0.9, 1.1], "rim": [1.2, 0.6],     # b19: she read +0.067 (floor 0.08): a step more
		"grade": {"lift": Color(0.05, 0.03, 0.07), "gain": Color(1.0, 0.94, 0.98), "sat": 0.95},
	},
}
const NAMES := {"morning": "Morning", "midday": "Midday", "evening": "Evening", "night": "Night", "dream": "Dream"}
const ORDER := ["morning", "midday", "evening", "night"]

var which := "midday"
## Step 10: the full look (world_look.gd's switch). Full: every part cross-fades, the windows, lamps and
## moon are always there and only their strength changes, Midday gets its own sky, and there is a dream.
## Not full: step 9's four lights exactly (a pick is instant).
var full := false
var _fade := {}                      # {from, to, t, secs} while a part of the day fades into the next
var _sky_t := 0.0
var now := {}                        # the values in effect this frame (the grade is world_look's to show)
var real_lamps := false             # ?lamps=real : omni lights instead of the painted pools (to measure)
var dog_light_on := true            # ?doglight=0 : no light of the dog's own (to measure)
var cast_fill_on := true           # ?castfill=0 : no faint fill on the cast at night (to measure, step 10b)
var real_energy := 2.2               # the real lamps' energy and range (measuring only)
var real_range := 7.5
var _place: Node = null
var _place_id := ""
var _kept := {}                      # place instance id -> what was there before we touched it
var _swapped: Array = []             # [MeshInstance3D, the material it had]
var _extras: Array = []              # nodes this light put into the place (moon, lamps)
var _dog_light: DirectionalLight3D
var _rim: DirectionalLight3D          # step 10: a rim of light on her from behind (strongest at night)
var _rim_cast: DirectionalLight3D     # the same, softer, on the cast
var _fill_cast: DirectionalLight3D    # step 10b (CAST report 137): a faint warm fill on the cast from the lens's side
                                      # at night (their faces at the porches); no shadow, layer 20 only, in the base
                                      # pass like the rims (no draw call); `?castfill=0` takes it off to compare
var _night_mat: ShaderMaterial
var _moon_mat: StandardMaterial3D
var _glow_mat: StandardMaterial3D
var _post_mat: StandardMaterial3D     # brief 132: the faint shadow of a lamp's post across its pool
var _tag_t := 0
var _sun_dir := Vector3(0, -1, 0)    # where the place's sun light travels (for the dog's light)

func _ready() -> void:
	name = "Light"
	_dog_light = DirectionalLight3D.new()
	_dog_light.name = "DogLight"
	_dog_light.light_cull_mask = DOG_LAYER
	_dog_light.shadow_enabled = false
	_dog_light.light_specular = 0.0        # a fill, not a shine: the dog must not look varnished
	_dog_light.visible = false
	add_child(_dog_light)
	_rim = _rim_light("Rim", DOG_LAYER)
	_rim_cast = _rim_light("RimCast", CAST_LAYER)
	_fill_cast = _rim_light("FillCast", CAST_LAYER)
	_fill_cast.light_color = Color(1.0, 0.84, 0.66)
	_fill_cast.light_specular = 0.0
	_shader_mat()
	_moon_mat = StandardMaterial3D.new()
	_moon_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_moon_mat.vertex_color_use_as_albedo = true
	_moon_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_moon_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_moon_mat.disable_fog = true
	_moon_mat.disable_receive_shadows = true
	_glow_mat = StandardMaterial3D.new()
	_glow_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_glow_mat.vertex_color_use_as_albedo = true
	_glow_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_glow_mat.blend_mode = BaseMaterial3D.BLEND_MODE_ADD
	_glow_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_glow_mat.disable_fog = true
	_glow_mat.disable_receive_shadows = true
	_post_mat = StandardMaterial3D.new()
	_post_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_post_mat.vertex_color_use_as_albedo = true
	_post_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	_post_mat.disable_fog = true
	_post_mat.disable_receive_shadows = true
	if OS.has_feature("web"):
		var q := str(JavaScriptBridge.eval("location.search", true))
		real_lamps = q.find("lamps=real") >= 0
		dog_light_on = q.find("doglight=0") < 0
		cast_fill_on = q.find("castfill=0") < 0
		var m := RegEx.create_from_string("[?&]light=([a-z]+)").search(q)
		if m and (PRESETS.has(m.get_string(1)) or m.get_string(1) == "midday"):
			which = m.get_string(1)
	else:
		for a in OS.get_cmdline_user_args():
			if a.begins_with("--light="):
				which = a.substr(8)
			elif a == "--lamps=real":
				real_lamps = true

func _rim_light(nm: String, mask: int) -> DirectionalLight3D:
	var l := DirectionalLight3D.new()
	l.name = nm
	l.light_cull_mask = mask
	l.shadow_enabled = false
	l.light_color = Color(1.0, 0.9, 0.74)
	l.light_specular = 0.6
	l.light_energy = 0.0
	l.visible = false
	add_child(l)
	return l

func choice() -> Dictionary:
	return {"id": "light", "name": "Light", "current": which,
		"options": ORDER.map(func(k): return {"id": k, "name": NAMES[k]})}

## The place in view changed (or the light did): take ours off the old place, put it on the new.
func show(id: String, node: Node) -> void:
	if _place != null and is_instance_valid(_place):
		_undo(_place)
	_place = node
	_place_id = id
	_apply()

func pick(w: String) -> Dictionary:
	if w != "midday" and not PRESETS.has(w) and not (full and FULL.has(w)):
		return {"error": "no light " + w}
	var t0 := Time.get_ticks_usec()
	which = w
	_fade = {}
	if _place != null and is_instance_valid(_place):
		_undo(_place)
		_apply()
	now = _snapshot()
	_put(now)
	return {"ok": true, "light": which, "ms": snappedf((Time.get_ticks_usec() - t0) / 1000.0, 0.1)}

func _pr() -> Dictionary:
	return FULL.get(which, {}) if full else PRESETS.get(which, {})

## A part of the day fades in over `secs` (step 10, the full look): what is drawn now is kept, the new
## part is put on, its values read, and every frame draws the mix (sun, shade, haze, sky, windows,
## lamps, moon, the dog's light, the grade). Not full, or no time: the instant pick of step 9.
func fade_to(w: String, secs: float) -> Dictionary:
	if not full or secs <= 0.05 or _place == null or not is_instance_valid(_place) or not outdoor(_place_id):
		return pick(w)
	if w != "midday" and not FULL.has(w):
		return {"error": "no light " + w}
	var from := now if not now.is_empty() else _snapshot()
	var r := pick(w)
	var to := _snapshot()
	_fade = {"from": from, "to": to, "t": 0.0, "secs": secs}
	_put(from)
	r["fade"] = secs
	return r

## Every value the look draws, as numbers that can be mixed.
func _snapshot() -> Dictionary:
	var d := {}
	if _place == null or not is_instance_valid(_place):
		return d
	var p := _parts(_place)
	if p.sun:
		var sn: DirectionalLight3D = p.sun
		d["sun"] = [sn.quaternion, sn.light_color, sn.light_energy, sn.shadow_opacity]
	if p.env:
		var e: Environment = p.env
		d["env"] = [e.ambient_light_color, e.ambient_light_energy, e.fog_light_color, e.fog_density, e.background_color]
	d["sky"] = _sky_now.duplicate()
	d["win"] = float(_night_mat.get_shader_parameter("glow")) if _night_mat and _swapped.size() > 0 else 0.0
	d["lamps"] = _glow_mat.albedo_color.a
	d["moon"] = _moon_mat.albedo_color.a
	var de: Array = _dog_light.get_meta("e", [0.0, 0.42])
	d["dog"] = [_dog_light.light_color, float(de[0]), float(de[1])]
	d["rim"] = [_rim.light_energy, _rim_cast.light_energy, _fill_cast.light_energy]
	var g: Dictionary = _pr().get("grade", {})
	d["grade"] = [g.get("lift", Color.BLACK), g.get("gain", Color.WHITE), float(g.get("sat", 1.0))]
	return d

func _mix(a: Dictionary, b: Dictionary, k: float) -> Dictionary:
	var d := {}
	for key in b:
		if not a.has(key):
			d[key] = b[key]
			continue
		var x = a[key]
		var y = b[key]
		if x is Array and y is Array and (x as Array).size() == (y as Array).size():
			var o := []
			for i in (y as Array).size():
				o.append(_mix1(x[i], y[i], k))
			d[key] = o
		else:
			d[key] = _mix1(x, y, k)
	return d

func _mix1(x, y, k: float):
	if x is float and y is float:
		return lerpf(x, y, k)
	if x is Color and y is Color:
		return (x as Color).lerp(y, k)
	if x is Quaternion and y is Quaternion:
		return (x as Quaternion).slerp(y, k)
	if x is Vector3 and y is Vector3:
		return (x as Vector3).lerp(y, k)
	return y if k >= 0.5 else x

## Draw these values.
func _put(d: Dictionary) -> void:
	now = d
	if _place == null or not is_instance_valid(_place) or d.is_empty():
		return
	var p := _parts(_place)
	if p.sun and d.has("sun"):
		var sn: DirectionalLight3D = p.sun
		sn.quaternion = d["sun"][0]
		sn.light_color = d["sun"][1]
		sn.light_energy = d["sun"][2]
		sn.shadow_opacity = d["sun"][3]
		_sun_dir = -sn.global_basis.z
	if p.env and d.has("env"):
		var e: Environment = p.env
		e.ambient_light_color = d["env"][0]
		e.ambient_light_energy = d["env"][1]
		e.fog_light_color = d["env"][2]
		e.fog_density = d["env"][3]
		e.background_color = d["env"][4]
	if _night_mat and d.has("win"):
		_night_mat.set_shader_parameter("glow", d["win"])
	if d.has("lamps"):
		_glow_mat.albedo_color = Color(1, 1, 1, d["lamps"])
		_post_mat.albedo_color = Color(1, 1, 1, d["lamps"])
	if d.has("moon"):
		_moon_mat.albedo_color = Color(1, 1, 1, d["moon"])
	# by day the pools and the moon are there at nothing: not drawn at all (no draw call for nothing)
	for x in _extras:
		if not is_instance_valid(x):
			continue
		if x.name == "MoonAndStars":
			(x as Node3D).visible = _moon_mat.albedo_color.a > 0.01
		elif x.name == "NightLamps":
			for c in (x as Node).get_children():
				if c is MeshInstance3D and (c.name.begins_with("LampGlow") or c.name == "LampPostShadows"):
					(c as Node3D).visible = _glow_mat.albedo_color.a > 0.01
	if d.has("rim"):
		_rim.light_energy = d["rim"][0]
		_rim_cast.light_energy = d["rim"][1]
		if (d["rim"] as Array).size() > 2:
			_fill_cast.light_energy = d["rim"][2]
			_fill_cast.visible = _rim_cast.visible and cast_fill_on and _fill_cast.light_energy > 0.005
	if d.has("dog"):
		_dog_light.light_color = d["dog"][0]
		_dog_light.set_meta("e", [d["dog"][1], d["dog"][2]])

func _fade_step(dt: float) -> void:
	if _fade.is_empty():
		return
	_fade["t"] = float(_fade["t"]) + dt
	var k := clampf(float(_fade["t"]) / float(_fade["secs"]), 0.0, 1.0)
	k = k * k * (3.0 - 2.0 * k)
	var d := _mix(_fade["from"], _fade["to"], k)
	_put(d)
	_sky_t -= dt
	if (_sky_t <= 0.0 or k >= 1.0) and d.has("sky") and (d["sky"] as Array).size() == 6:
		_sky_t = 0.12
		var p := _parts(_place)
		if p.dome:
			var sk: Array = d["sky"]
			_recolour_dome(p.dome, [sk[0], sk[1], sk[2]], [sk[3], sk[4]], sk[5])
	if k >= 1.0:
		_fade = {}

## May this place wear the four lights? The outdoor ones: the street, the town, the story's corner.
static func outdoor(id: String) -> bool:
	return id in ["street", "town", "corner", "home"]

# ---------------------------------------------------------------- putting it on, taking it off
func _parts(node: Node) -> Dictionary:
	var sun = node.get("sun")
	if not (sun is DirectionalLight3D):
		sun = null
		for l in node.find_children("*", "DirectionalLight3D", true, false):
			sun = l
			break
	var env: Environment = null
	for we in node.find_children("*", "WorldEnvironment", true, false):
		env = (we as WorldEnvironment).environment
		break
	var dome = node.get("sky_dome")
	if not (dome is MeshInstance3D):
		dome = node.get("dome")
	if not (dome is MeshInstance3D):
		dome = node.find_child("SkyDome", true, false)
	return {"sun": sun, "env": env, "dome": dome}

func _apply() -> void:
	var node := _place
	if node == null or not is_instance_valid(node) or not node.is_inside_tree():
		return
	_dog_light.visible = false
	if not outdoor(_place_id):
		return
	var p := _parts(node)
	var key := node.get_instance_id()
	if not _kept.has(key):
		var k := {}
		if p.sun:
			var s: DirectionalLight3D = p.sun
			k["sun"] = [s.rotation_degrees, s.light_color, s.light_energy, s.shadow_opacity, s.directional_shadow_max_distance, s.shadow_blur]
		if p.env:
			var e: Environment = p.env
			k["env"] = [e.ambient_light_color, e.ambient_light_energy, e.fog_light_color, e.fog_density, e.background_color]
		if p.dome:
			k["dome"] = (p.dome as MeshInstance3D).mesh
		_kept[key] = k
	var pr: Dictionary = _pr()
	if full:
		_apply_full(node, p, pr)
	elif which == "midday":
		# the places' own light; only the town's far haze is put right (STEP6-LOOK 2: it bleached the far
		# houses white): toward the sky's blue, so far things keep their colour
		if (_place_id == "town" or _place_id == "home") and p.env:
			(p.env as Environment).fog_light_color = Color(0.6, 0.71, 0.86)
			if p.dome:
				_recolour_dome(p.dome, [Color(0.72, 0.81, 0.91), Color(0.34, 0.56, 0.86), Color(0.55, 0.6, 0.55)], [Color.WHITE, 0.0], Vector3.ZERO)
	else:
		if p.sun:
			var s: DirectionalLight3D = p.sun
			s.rotation_degrees = pr["sun_rot"]
			s.light_color = pr["sun_col"]
			s.light_energy = pr["sun_e"]
			s.shadow_opacity = pr["shadow"]
		if p.env:
			var e: Environment = p.env
			e.ambient_light_color = pr["amb_col"]
			e.ambient_light_energy = pr["amb_e"]
			e.fog_light_color = pr["fog_col"]
			e.fog_density = pr["fog_d"]
			e.background_color = (pr["sky"] as Array)[0]
		if p.dome:
			_recolour_dome(p.dome, pr["sky"], pr["sky_glow"], _sun_from(pr))
		if float(pr["glow"]) > 0.0:
			_glow_windows(node, float(pr["glow"]))
		if bool(pr["moon"]) and p.dome:
			_moon(p.dome)
		if float(pr["lamps"]) > 0.0:
			_lamps(node, float(pr["lamps"]))
	if p.sun:
		_sun_dir = -(p.sun as DirectionalLight3D).global_basis.z
	_dog_light.visible = dog_light_on
	# the material hook (asked of the DOG and CAST lanes): a body's own rim, by part, where it has one
	var mr: float = {"night": 0.35, "evening": 0.2, "dream": 0.25}.get(which, 0.06) if full else -1.0
	if mr >= 0.0:
		for b in node.find_children("Body", "Node3D", true, false):
			if b.has_method("set_rim"):
				b.call("set_rim", mr)
	# the CAST lane's one material hook (every cast figure shares it): by part in the full look, its own
	# 0.14 in the light look (step 9)
	CastRig.rim_all(mr if mr >= 0.0 else 0.14)
	_glow_mat.albedo_color = Color(1, 1, 1, float(pr.get("lamps", 0.0)) if full else 1.0)
	_moon_mat.albedo_color = Color(1, 1, 1, (1.0 if bool(pr.get("moon", false)) else 0.0) if full else 1.0)
	var rm: Array = pr.get("rim", [0.0, 0.0]) if full else [0.0, 0.0]
	_rim.light_energy = rm[0]
	_rim_cast.light_energy = rm[1]
	_rim.visible = full and dog_light_on
	_rim_cast.visible = full and dog_light_on
	_fill_cast.light_energy = float(pr.get("fill", 0.0)) if full else 0.0
	_fill_cast.visible = _rim_cast.visible and cast_fill_on and _fill_cast.light_energy > 0.005
	var dl: Array = pr.get("dog", [Color(1.0, 0.95, 0.88), 0.0, 0.42])
	_dog_light.light_color = dl[0]
	_dog_light.set_meta("e", [dl[1], dl[2]])
	_tag_dogs()
	print("light: %s on %s (sun %s, windows %d, extras %d)" % [which, _place_id, p.sun != null, _swapped.size(), _extras.size()])

## The full look on a place (step 10): the part's sun, shade, haze and sky (Midday: the place's own sun
## and shade with the full look's sky), and ALWAYS the glowing windows, the lamps and the moon, each at
## the part's strength (0 by day), so a fade from one part to the next has something to fade.
const MIDDAY_SKY := [Color(0.78, 0.86, 0.94), Color(0.4, 0.62, 0.9), Color(0.56, 0.6, 0.56)]
const FULL_SHADOW_REACH := 30.0     # metres of real sun shadow in the full look (the contact shadows carry the rest)
const FULL_SHADOW_BLUR := 1.6
func _apply_full(node: Node, p: Dictionary, pr: Dictionary) -> void:
	if p.sun:
		var s0: DirectionalLight3D = p.sun
		s0.directional_shadow_max_distance = minf(s0.directional_shadow_max_distance, float(pr.get("reach", FULL_SHADOW_REACH)))
		_full_sun = s0
		s0.shadow_blur = FULL_SHADOW_BLUR
		_shadow_cut(node)
	if pr.has("sun_rot"):
		if p.sun:
			var s: DirectionalLight3D = p.sun
			s.rotation_degrees = pr["sun_rot"]
			s.light_color = pr["sun_col"]
			s.light_energy = pr["sun_e"]
			s.shadow_opacity = pr["shadow"]
		if p.env:
			var e: Environment = p.env
			e.ambient_light_color = pr["amb_col"]
			e.ambient_light_energy = pr["amb_e"]
			e.fog_light_color = pr["fog_col"]
			e.fog_density = pr["fog_d"]
			e.background_color = (pr["sky"] as Array)[0]
	elif (_place_id == "town" or _place_id == "home") and p.env:
		(p.env as Environment).fog_light_color = Color(0.6, 0.71, 0.86)
	if p.dome:
		var sf := _sun_from(pr)
		if sf == Vector3.ZERO and p.sun:
			sf = -(p.sun as DirectionalLight3D).global_basis.z * -1.0
			sf.y = 0.0
			sf = sf.normalized()
		_recolour_dome(p.dome, pr.get("sky", MIDDAY_SKY), pr.get("sky_glow", [Color(1.0, 0.97, 0.88), 0.35]), sf)
		_moon(p.dome)
	_glow_windows(node, float(pr.get("glow", 0.0)))
	_lamps(node, 1.0)

func _undo(node: Node) -> void:
	for pair in _swapped:
		if is_instance_valid(pair[0]):
			(pair[0] as MeshInstance3D).material_override = pair[1]
	_swapped.clear()
	if get_tree().node_added.is_connected(_on_added):
		get_tree().node_added.disconnect(_on_added)
	for x in _extras:
		if is_instance_valid(x):
			x.queue_free()
	_extras.clear()
	for pair in _unshadowed:
		if is_instance_valid(pair[0]):
			(pair[0] as GeometryInstance3D).cast_shadow = pair[1]
	_unshadowed.clear()
	_near_lights.clear()
	_win_lights.clear()
	_lamp_info = []
	_win_spots = []
	_spots_now = []
	_dog_light.visible = false
	_rim.visible = false
	_rim_cast.visible = false
	_fill_cast.visible = false
	var key := node.get_instance_id()
	if not _kept.has(key):
		return
	var k: Dictionary = _kept[key]
	var p := _parts(node)
	if p.sun and k.has("sun"):
		var s: DirectionalLight3D = p.sun
		s.rotation_degrees = k["sun"][0]
		s.light_color = k["sun"][1]
		s.light_energy = k["sun"][2]
		s.shadow_opacity = k["sun"][3]
		s.directional_shadow_max_distance = k["sun"][4]
		s.shadow_blur = k["sun"][5]
	if p.env and k.has("env"):
		var e: Environment = p.env
		e.ambient_light_color = k["env"][0]
		e.ambient_light_energy = k["env"][1]
		e.fog_light_color = k["env"][2]
		e.fog_density = k["env"][3]
		e.background_color = k["env"][4]
	if p.dome and k.has("dome"):
		(p.dome as MeshInstance3D).mesh = k["dome"]

# ---------------------------------------------------------------- the sky
## The dome keeps its shape and its one draw call; only its vertex colours change: horizon to zenith,
## the ground colour below the horizon, and a glow low in the sky on the sun's side.
func _sun_from(pr: Dictionary) -> Vector3:
	if not pr.has("sun_rot"):
		return Vector3.ZERO
	var b := Basis.from_euler(Vector3(deg_to_rad(pr["sun_rot"].x), deg_to_rad(pr["sun_rot"].y), 0))
	var sf := b.z           # the light travels along -z: the sun sits at +z
	sf.y = 0.0
	return sf.normalized()

var _sky_now := []                   # [horizon, zenith, ground, glow colour, glow, the sun's side] last drawn
var _dome_r := {}                    # dome instance id -> its radius (read once: the recolour replaces the mesh)
func _recolour_dome(dome: MeshInstance3D, sky: Array, glow: Array, sun_from: Vector3) -> void:
	# a NEW sphere made here on the CPU, the dome's size: reading the dome's own points back would make the
	# page wait for the graphics chip (2 to 3 s a pick here; see the town's warm-up in world_main.gd)
	var did := dome.get_instance_id()
	if not _dome_r.has(did):
		_dome_r[did] = dome.get_aabb().size.y * 0.5
	var r: float = _dome_r[did]
	if r <= 0.0:
		return
	_sky_now = [sky[0], sky[1], sky[2], glow[0], float(glow[1]), sun_from]
	# brief 132 (the budget): 20 round, and down only to 30 degrees under the horizon (the ground hides the rest
	# from every lens in a place): 640 triangles, was 1,152
	var radial := 20
	var rings := 8
	var V := PackedVector3Array()
	var C := PackedColorArray()
	for j in rings + 1:
		var ph := PI * float(j) / 12.0           # 0 at the top; ring 8 is 30 degrees under the horizon
		for i in radial + 1:
			var th := TAU * float(i) / radial
			var d := Vector3(sin(ph) * cos(th), cos(ph), sin(ph) * sin(th))
			V.append(d * r)
			var k := d.y
			var c: Color = (sky[0] as Color).lerp(sky[1], clampf(k * 1.6, 0.0, 1.0))
			if k < 0.0:
				c = (sky[0] as Color).lerp(sky[2], clampf(-k * 3.0, 0.0, 1.0))
			if float(glow[1]) > 0.0 and sun_from != Vector3.ZERO:
				var dh := Vector3(d.x, 0, d.z).normalized()
				var g := pow(maxf(dh.dot(sun_from), 0.0), 3.0) * (1.0 - clampf(absf(k) * 2.2, 0.0, 1.0))
				c = c.lerp(glow[0], g * float(glow[1]))
			C.append(c)
	var I := PackedInt32Array()
	for j in rings:
		for i in radial:
			var a := j * (radial + 1) + i
			var b2 := a + radial + 1
			# both windings: whichever way the place's dome material culls, one of each pair is drawn
			I.append_array([a, b2, a + 1, a + 1, b2, b2 + 1, a, a + 1, b2, a + 1, b2 + 1, b2])
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_COLOR] = C
	arr[Mesh.ARRAY_INDEX] = I
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	dome.mesh = am

## The moon and a scatter of stars: one unshaded mesh, a child of the dome (so it rides with the
## town's dome), drawn inside it.
func _moon(dome: MeshInstance3D) -> void:
	var r := dome.get_aabb().size.y * 0.5 * 0.86
	if r <= 1.0:
		return
	var V := PackedVector3Array()
	var C := PackedColorArray()
	var b0 := Basis.from_euler(Vector3(deg_to_rad(-42), deg_to_rad(-150), 0))
	var md := b0.z.normalized()      # the moon sits where the night's light comes from
	md.y = 0.0
	md = (md.normalized() + Vector3(0, 0.62, 0)).normalized()
	var mc := md * r
	var u := md.cross(Vector3.UP).normalized()
	var w := u.cross(md).normalized()
	var mr := r * 0.06
	for ring in [[mr * 2.4, Color(0.55, 0.62, 0.74, 0.5)], [mr, Color(1.0, 0.97, 0.86, 1)]]:
		var rr: float = ring[0]
		for i in 20:
			var a0 := TAU * i / 20.0
			var a1 := TAU * (i + 1) / 20.0
			V.append(mc + (u * cos(a0) + w * sin(a0)) * rr - md * (0.5 if rr > mr else 1.0))
			V.append(mc + (u * cos(a1) + w * sin(a1)) * rr - md * (0.5 if rr > mr else 1.0))
			V.append(mc - md * (0.5 if rr > mr else 1.0))
			C.append(Color(ring[1], 0.0) if rr > mr else ring[1])
			C.append(Color(ring[1], 0.0) if rr > mr else ring[1])
			C.append(ring[1])
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in 90:
		var d := Vector3(rng.randf_range(-1, 1), rng.randf_range(0.18, 1.0), rng.randf_range(-1, 1)).normalized()
		var p := d * r * 0.98
		var su := d.cross(Vector3.UP if absf(d.y) < 0.95 else Vector3.RIGHT).normalized()
		var sw := su.cross(d).normalized()
		var s := r * rng.randf_range(0.0022, 0.0045)
		var c := Color(1, 1, 0.95, 1).lerp(Color(0.8, 0.86, 1.0, 1), rng.randf())
		for t in [[su, sw], [-su, -sw]]:
			V.append(p + t[0] * s)
			V.append(p + t[1] * s)
			V.append(p - t[0] * s * 0.2 - t[1] * s * 0.2)
			C.append(c); C.append(c); C.append(c)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_COLOR] = C
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var mi := MeshInstance3D.new()
	mi.name = "MoonAndStars"
	mi.mesh = am
	mi.material_override = _moon_mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	# the dome is drawn scaled by nothing and centred on itself: so is this
	dome.add_child(mi)
	_extras.append(mi)

# ---------------------------------------------------------------- windows that glow by their own colour
func _shader_mat() -> ShaderMaterial:
	if _night_mat == null:
		var sh := Shader.new()
		sh.code = """
shader_type spatial;
render_mode cull_disabled;
uniform float glow = 1.0;
uniform vec3 glass_a = vec3(0.3, 0.42, 0.55);
uniform vec3 glass_b = vec3(0.26, 0.36, 0.48);
uniform vec3 glass_c = vec3(0.371, 0.456, 0.558);
uniform vec3 glass_d = vec3(0.182, 0.252, 0.336);
uniform vec3 lamp_key = vec3(1.0, 0.93, 0.66);
uniform vec3 warm = vec3(1.0, 0.72, 0.38);
void fragment() {
	vec3 c = COLOR.rgb;
	float dg = min(min(distance(c, glass_a), distance(c, glass_b)), min(distance(c, glass_c), distance(c, glass_d)));
	float kg = 1.0 - smoothstep(0.025, 0.06, dg);
	float kl = 1.0 - smoothstep(0.025, 0.06, distance(c, lamp_key));
	ALBEDO = mix(c, c * 0.35, kg * glow);
	ROUGHNESS = 0.9;
	// step 10, second pass (no surface screams): a lit window is a room, not a flat yellow wall: softer, and
	// brighter toward the top of each storey (the lamp inside hangs high), so a long shop front breaks up
	float wy = (INV_VIEW_MATRIX * vec4(VERTEX, 1.0)).y;
	float room = 0.58 + 0.42 * smoothstep(0.1, 0.95, fract(wy / 2.9));
	EMISSION = warm * (kg * 0.78 * room + kl * 1.3) * glow;
}
"""
		_night_mat = ShaderMaterial.new()
		_night_mat.shader = sh
	return _night_mat

func _glow_windows(node: Node, g: float) -> void:
	var nm := _shader_mat()
	nm.set_shader_parameter("glow", g)
	var shared := StreetGeo.shared_mat()
	for mi in node.find_children("*", "MeshInstance3D", true, false):
		if (mi as MeshInstance3D).material_override == shared:
			_swapped.append([mi, shared])
			(mi as MeshInstance3D).material_override = nm
	# the town builds its blocks while the dog runs: dress each new one as it arrives
	if not get_tree().node_added.is_connected(_on_added):
		get_tree().node_added.connect(_on_added)

func _on_added(n: Node) -> void:
	if n is MeshInstance3D and _place != null and _place.is_ancestor_of(n):
		_dress_later.call_deferred(n)

func _dress_later(n) -> void:
	if not is_instance_valid(n) or _night_mat == null or not (n is MeshInstance3D):
		return
	if (n as MeshInstance3D).material_override == StreetGeo.shared_mat():
		_swapped.append([n, StreetGeo.shared_mat()])
		(n as MeshInstance3D).material_override = _night_mat

# ---------------------------------------------------------------- lamps
## Where the lamps of each place stand: [the bulb, the post's foot or null when the place has its own post].
func _lamp_spots() -> Array:
	var out := []
	match _place_id:
		"street":
			# StreetWorld._street_things: posts at x -20, -4, 12, both sides of the road, heads leaning in
			for lx in [-20.0, -4.0, 12.0]:
				for sz in [-6.1, 6.1]:
					out.append([Vector3(lx, StreetWorld.PAV + 4.1, sz + (0.3 if sz < 0 else -0.3)), null])
			# the back lane (the alley between house 5 and the shop): a wall lamp over the shop's back door,
			# so a dog facing away from every street lamp still has something warm ahead of her
			out.append([Vector3(StreetWorld.SHOP_X.x - 0.25, StreetWorld.PAV + 2.5, -16.0), null, 0.45])   # low, in a narrow lane: half
		"town", "home":
			# the town has no street lamps of its own yet: ours, at the corners of every block (not in HOME,
			# the hand-made north section, whose own lamps are the town lane's to place)
			var td = _place.get("data")
			if td == null:
				td = {"n": 0}
			# step 8 (STEP7-LOOK: "the market is one flat blue"): the market's own six lamp posts light up,
			# and a warm bulb hangs over each of its eight stalls, so the square is the warm heart of the town
			for j in td.n:
				for i in td.n:
					if td.kind(i, j) != "market":
						continue
					var mc: Vector3 = td.centre(i, j)
					for k in 6:
						out.append([mc + Vector3(-20.0 + k * 8.0, 4.1, 16.6), null, 0.8])
					# step 9 (STEP8-LOOK 6: "the lamps that were lit are out of the frame a player gets"): the
					# market's view looks north across the square from its south edge, so its far side gets a row
					# of our lit posts too, and two stand mid-square on either hand
					for k in 6:
						var foot := mc + Vector3(-20.0 + k * 8.0, 0.0, -16.6)
						out.append([foot + Vector3(0, 4.1, 0), foot, 0.8])
					for sx in [-13.0, 13.0]:
						var foot2 := mc + Vector3(sx, 0.0, 1.0)
						out.append([foot2 + Vector3(0, 4.1, 0), foot2, 0.8])
					for k in 8:
						var a := k * TAU / 8.0 + 0.3
						# its pool on the square itself (a 4th value: the ground's height): the ray down from above
						# found the stall's counter, at the chase camera's eye, and the pool read as a white streak
						out.append([mc + Vector3(cos(a) * 11.0, 2.8, sin(a) * 9.0 + 3.0), null, 0.6, 0.0])
			if _place_id != "home":
				var hw := TownData.ROAD * 0.5 + 0.9
				for j in td.n:
					for i in td.n:
						var x0: float = td.road_x(i, j) + hw
						var x1: float = td.road_x(i + 1, j) - hw
						var z0: float = td.road_z(j) + hw
						var z1: float = td.road_z(j + 1) - hw
						for c in [Vector3(x0, 0, z0), Vector3(x1, 0, z0), Vector3(x0, 0, z1), Vector3(x1, 0, z1)]:
							out.append([c + Vector3(0, 4.1, 0), c])
		"corner":
			# the story's corner (corner_world.gd _street): one lamp on the pavement, its head toward the road
			out.append([Vector3(-3.5, 4.0, 3.75), null])
	# step 10 (plan part 4): every lamp the TOWN lane marks (group `lamp`, the node's origin at the bulb;
	# optional meta "lamp_strength") pools light, in any place; a marked lamp replaces our stand-in near it
	var marked := []
	for n in get_tree().get_nodes_in_group("lamp"):
		if n is Node3D and _place.is_ancestor_of(n):
			var hp := (n as Node3D).global_position
			# [bulb, no post, strength, the ground under it, the pool's reach (TOWN's HomeLamp `reach`), its colour]
			marked.append([hp, null, float(n.get_meta("lamp_strength", 1.0)), _ground(hp, 0.02),
				float(n.get_meta("reach", 4.8)), n.get_meta("colour", null)])
	if marked.is_empty() and full:
		marked = _home_lamps()
	for m in marked:
		var keep := []
		for o in out:
			if (o[0] as Vector3).distance_to(m[0]) > 3.0:
				keep.append(o)
		out = keep
		out.append(m)
	return out

## HOME's three lamps (home_world.gd: the lantern in the middle, a wall lamp at each end), read from its
## own constants, until the TOWN lane marks them (asked in NOTES-world).
func _home_lamps() -> Array:
	var out := []
	if _place_id != "home":
		return out
	for n in _place.find_children("*", "Node3D", true, false):
		if not (n as Node).is_inside_tree():
			continue
		var sc = n.get_script()
		if sc == null:
			continue
		var cm: Dictionary = (sc as Script).get_script_constant_map()
		if not (cm.has("LAMP") and cm.has("STREET_W") and cm.has("V0") and cm.has("PAVE_S")):
			continue
		var xf := (n as Node3D).global_transform
		var lp: Vector3 = cm["LAMP"]
		out.append([xf * (lp + Vector3(0, 4.0, 0.62)), null, 1.0])
		var ps: Vector2 = cm["PAVE_S"]
		for lx in [float(cm["STREET_W"]) + 2.5, float(cm["V0"]) - 3.5]:
			out.append([xf * Vector3(lx, 3.7, ps.y - 0.35), null, 0.8])
		break
	return out

func _ground(p: Vector3, fallback: float) -> float:
	var space := (_place as Node3D).get_world_3d().direct_space_state if _place is Node3D else null
	if space == null:
		return fallback
	var q := PhysicsRayQueryParameters3D.create(Vector3(p.x, 6.0, p.z), Vector3(p.x, -2.0, p.z))
	var hit := space.intersect_ray(q)
	return float(hit.position.y) if hit else fallback

var _spots_now: Array = []          # the lamps of the place in view (their bulbs)
var _near_lights: Array = []        # the full look's real lights, moved to the lamps nearest her
var _near_t := 0.0
## Brief 132 (a pool of lamplight is light, not paint): in the full look every lamp near her has a REAL light
## (an omni light, no shadow: in this renderer an unshadowed light costs no draw call, only the pixels it
## touches, measured in brief 118's probe), so the pool is soft at its edge, brightest under the lamp and
## falling away, lights her and anything standing in it; the painted disc is gone (the light look keeps it).
## The lights go to the lamps nearest her and fade out with her distance before one is moved, so none pops.
const NEAR_LIGHTS := 7              # at most this many lamp lights (the renderer takes 8 lights an object)
const WIN_LIGHTS := 3               # and this many at the lit ground-floor windows nearest her (brief 132 item 4)
const LAMP_FADE := Vector2(22.0, 30.0)     # a lamp's light fades out between these distances from her
const WIN_FADE := Vector2(9.0, 13.0)
const LAMP_WARM := Color(1.0, 0.8, 0.48)  # a warm yellow (brief 132: "a warm yellow rather than salmon")
var _lamp_info: Array = []          # [bulb, ground y, reach, colour, strength] a lamp of the place in view
var _win_spots: Array = []          # [where its light stands] a lit ground-floor window of the place in view
var _win_lights: Array = []
func _lamps(node: Node, strength: float) -> void:
	var spots := _lamp_spots()
	_spots_now = spots.map(func(s): return s[0])
	if spots.is_empty():
		return
	var lit_pools := full and not real_lamps
	_lamp_info = []
	_win_spots = []
	var holder := Node3D.new()
	holder.name = "NightLamps"
	node.add_child(holder)
	_extras.append(holder)
	var warm := Color(1.0, 0.6, 0.24)     # deep enough to stay gold over the moon's blue (0.74 read as white)
	if full:
		# step 10: deeper still, softer at the heart: a pool of gold, not a white patch; second pass: a deep
		# orange that reads as a pool by its colour against the dark blue street, and stays darker than her
		# (the near lamp's own light makes her the brightest thing in it)
		warm = Color(0.95, 0.44, 0.11)
	print("light: %d lamps on %s (%s), first %s" % [spots.size(), _place_id, "real omni lights" if real_lamps else ("pools of real light" if full else "painted pools"), str(spots.slice(-3).map(func(x): return x[0]))])
	if real_lamps:
		for s in spots:
			var ol := OmniLight3D.new()
			ol.position = s[0] - Vector3(0, 0.3, 0)
			ol.light_color = warm
			ol.light_energy = real_energy * strength
			ol.omni_range = real_range
			ol.shadow_enabled = false
			holder.add_child(ol)
	# the posts we stand ourselves (the town's): one mesh a row of blocks, lit like the rest, no shadow
	var posts := {}
	# the glow: pool on the ground, bulb, a faint cone: additive, one mesh a row of blocks
	var glows := {}
	for s in spots:
		var head: Vector3 = s[0]
		# one small mesh a block (60 x 44 m cells), drawn to 70 m: only the lamps near the dog cost anything
		var row := Vector2i(int(floor(head.x / 60.0)), int(floor(head.z / 44.0)))
		if s[1] != null:
			if not posts.has(row):
				posts[row] = [PackedVector3Array(), PackedVector3Array(), PackedColorArray()]
			_post(posts[row], s[1], head)
		if not glows.has(row):
			glows[row] = [PackedVector3Array(), PackedColorArray()]
		var gy := (float(s[3]) if s.size() > 3 else _ground(head, 0.12 if _place_id == "street" else 0.02)) + 0.035
		var reach := float(s[4]) if s.size() > 4 else (POOL_R if full else 3.6)
		var wl := warm
		if s.size() > 5 and s[5] is Color:
			var lc: Color = s[5]
			wl = Color(lc.r, lc.g * 0.62, lc.b * 0.3)      # the lamp's own colour, deepened so the pool stays gold, not white
		_glow(glows[row], head, gy, wl, strength * (float(s[2]) if s.size() > 2 else 1.0), not real_lamps and not full, reach)
		if lit_pools:
			var lc2: Color = s[5] if s.size() > 5 and s[5] is Color else LAMP_WARM
			# the lamp's own colour, warmed a touch (TOWN's street lamps 1.0 / 0.86 / 0.6 read pale on the moon's blue)
			lc2 = Color(1.0, lc2.g * 0.93, lc2.b * 0.8)
			_lamp_info.append([head, gy - 0.035, reach, lc2, strength * (float(s[2]) if s.size() > 2 else 1.0)])
	# step 10, second pass: lit windows throw a soft warm patch onto the pavement under them, and have a
	# halo: read over a few frames the first time (a place's glass is read once), then one mesh
	if full and not real_lamps:
		_windows_later(node, holder, warm)
	for row in posts:
		var a: Array = posts[row]
		# step 10: each row's mesh stands at its own cell (a visibility range is measured to the mesh's
		# origin: at the place's origin, HOME's lamps, about 70 m away, were never drawn)
		var oc := Vector3((row.x + 0.5) * 60.0, 0.0, (row.y + 0.5) * 44.0)
		var pv: PackedVector3Array = a[0]
		for i in pv.size():
			pv[i] -= oc
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = pv
		arr[Mesh.ARRAY_NORMAL] = a[1]
		arr[Mesh.ARRAY_COLOR] = a[2]
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mi := MeshInstance3D.new()
		mi.mesh = am
		mi.material_override = _swap_target()
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.visibility_range_end = 70.0
		mi.position = oc
		holder.add_child(mi)
	if lit_pools:
		for i in NEAR_LIGHTS + WIN_LIGHTS:
			var ol := OmniLight3D.new()
			ol.name = ("NearLamp%d" % i) if i < NEAR_LIGHTS else ("WinLight%d" % (i - NEAR_LIGHTS))
			ol.omni_attenuation = 1.0
			ol.shadow_enabled = false
			ol.light_specular = 0.12
			ol.visible = false
			ol.set_meta("i", -1)
			holder.add_child(ol)
			(_near_lights if i < NEAR_LIGHTS else _win_lights).append(ol)
		_near_t = 0.0
		_post_shadows(holder, spots)
	var gm := _glow_mat
	for row in glows:
		var a: Array = glows[row]
		var oc2 := Vector3((row.x + 0.5) * 60.0, 0.0, (row.y + 0.5) * 44.0)
		var gv: PackedVector3Array = a[0]
		for i in gv.size():
			gv[i] -= oc2
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = gv
		arr[Mesh.ARRAY_COLOR] = a[1]
		var am := ArrayMesh.new()
		am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
		var mi := MeshInstance3D.new()
		mi.name = "LampGlow"
		mi.mesh = am
		mi.material_override = gm
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		mi.visibility_range_end = 70.0
		mi.position = oc2
		holder.add_child(mi)

## Brief 132: the faint shadow of each lamp's post across its own pool (the lights cast none: a shadowed omni
## light would draw every caster near it six times). From the post's foot, away from the bulb, out to the
## pool's edge, widening as a real one does, darkest at the foot; a post right under its bulb shades a soft
## round at its foot. One mesh for the place (one draw call), at the lamps' strength (nothing by day).
func _post_shadows(holder: Node3D, spots: Array) -> void:
	var feet := []
	for s in spots:
		if s[1] != null:
			feet.append(s[1])
	feet.append_array(_home_posts())
	var V := PackedVector3Array()
	var C := PackedColorArray()
	var dark := 0.4                  # brief 132: 0.34 did not show in the pool on b18
	for s in spots:
		var head: Vector3 = s[0]
		var foot = null
		for f in feet:
			if Vector2((f as Vector3).x - head.x, (f as Vector3).z - head.z).length() < 1.0:
				foot = f
				break
		if foot == null:
			continue
		var gy := _ground(foot, (foot as Vector3).y) + 0.03
		var fp := Vector3((foot as Vector3).x, gy, (foot as Vector3).z)
		var reach := minf(float(s[4]) if s.size() > 4 else POOL_R, 6.0)
		var off := Vector2(fp.x - head.x, fp.z - head.z)
		# a soft round at the foot (the post's base, lit from above)
		var rr := 0.42
		for i in 10:
			var a0 := TAU * i / 10.0
			var a1 := TAU * (i + 1) / 10.0
			V.append(fp); C.append(Color(0, 0, 0, dark))
			V.append(fp + Vector3(cos(a0), 0, sin(a0)) * rr); C.append(Color(0, 0, 0, 0))
			V.append(fp + Vector3(cos(a1), 0, sin(a1)) * rr); C.append(Color(0, 0, 0, 0))
		if off.length() < 0.15:
			continue
		var u := Vector3(off.x, 0, off.y).normalized()
		var side := Vector3(-u.z, 0, u.x)
		var o := off.length()
		var length := maxf(reach - o, 1.0)
		var segs := 5
		for k in segs:
			var t0 := float(k) / segs
			var t1 := float(k + 1) / segs
			var x0 := length * t0
			var x1 := length * t1
			var w0 := minf(0.08 * (o + x0) / o, 0.7)
			var w1 := minf(0.08 * (o + x1) / o, 0.7)
			var c0 := Color(0, 0, 0, dark * (1.0 - t0) * (1.0 - t0))
			var c1 := Color(0, 0, 0, dark * (1.0 - t1) * (1.0 - t1))
			var p0 := fp + u * x0 - side * w0
			var p1 := fp + u * x0 + side * w0
			var q0 := fp + u * x1 - side * w1
			var q1 := fp + u * x1 + side * w1
			for v in [[p0, c0], [p1, c0], [q1, c1], [p0, c0], [q1, c1], [q0, c1]]:
				var pv: Vector3 = v[0]
				pv.y = gy
				V.append(pv); C.append(v[1])
	if V.is_empty():
		return
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_COLOR] = C
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var mi := MeshInstance3D.new()
	mi.name = "LampPostShadows"
	mi.mesh = am
	mi.material_override = _post_mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 40.0
	mi.visible = _post_mat.albedo_color.a > 0.01
	holder.add_child(mi)

## HOME's lamp posts' feet (home_world.gd: the lantern post in the middle, a post at each end), from its own
## constants: the TOWN lane's HomeLamp gives the bulb only.
func _home_posts() -> Array:
	var out := []
	if _place_id != "home" or _place == null:
		return out
	for n in _place.find_children("*", "Node3D", true, false):
		var sc = n.get_script()
		if sc == null or not (n as Node).is_inside_tree():
			continue
		var cm: Dictionary = (sc as Script).get_script_constant_map()
		if not (cm.has("LAMP") and cm.has("STREET_W") and cm.has("V0") and cm.has("PAVE_S")):
			continue
		var xf := (n as Node3D).global_transform
		out.append(xf * (cm["LAMP"] as Vector3))
		var ps: Vector2 = cm["PAVE_S"]
		for lx in [float(cm["STREET_W"]) + 2.5, float(cm["V0"]) - 3.5]:
			out.append(xf * Vector3(lx, 0.0, ps.y - 0.35))
		break
	return out

func _swap_target() -> Material:
	return _night_mat if _night_mat != null else StreetGeo.shared_mat()

func _post(a: Array, foot: Vector3, head: Vector3) -> void:
	var dark := Color(0.2, 0.22, 0.24)
	var h := head.y - foot.y
	var seg := 6
	for i in seg:
		var a0 := TAU * i / seg
		var a1 := TAU * (i + 1) / seg
		var o0 := Vector3(cos(a0), 0, sin(a0))
		var o1 := Vector3(cos(a1), 0, sin(a1))
		var r := 0.07
		var p0 := foot + o0 * r
		var p1 := foot + o1 * r
		var q0 := p0 + Vector3(0, h + 0.15, 0)
		var q1 := p1 + Vector3(0, h + 0.15, 0)
		for v in [p0, q0, q1, p0, q1, p1]:
			a[0].append(v)
			a[1].append(((v - foot) * Vector3(1, 0, 1)).normalized())
			a[2].append(dark)
	# the lamp's hood: a small box at the top, a lamp-coloured pane underneath (it glows by its colour)
	var hc := head + Vector3(0, 0.22, 0)
	_box(a, hc, Vector3(0.36, 0.16, 0.36), dark)
	_box(a, hc - Vector3(0, 0.1, 0), Vector3(0.28, 0.04, 0.28), LAMP_KEY)

func _box(a: Array, c: Vector3, s: Vector3, col: Color) -> void:
	var h := s * 0.5
	var faces := [[Vector3.UP, Vector3.RIGHT, Vector3.BACK], [Vector3.DOWN, Vector3.RIGHT, Vector3.FORWARD],
		[Vector3.RIGHT, Vector3.UP, Vector3.FORWARD], [Vector3.LEFT, Vector3.UP, Vector3.BACK],
		[Vector3.BACK, Vector3.UP, Vector3.RIGHT], [Vector3.FORWARD, Vector3.UP, Vector3.LEFT]]
	for f in faces:
		var n: Vector3 = f[0]
		var u: Vector3 = f[1]
		var v: Vector3 = f[2]
		var o := c + n * h
		var uu := u * h
		var vv := v * h
		var p00 := o - uu - vv
		var p10 := o + uu - vv
		var p11 := o + uu + vv
		var p01 := o - uu + vv
		for p in [p00, p10, p11, p00, p11, p01]:
			a[0].append(p)
			a[1].append(n)
			a[2].append(col)

## A pool of light on the ground (soft edge), a bright bulb and a faint cone between them.
const POOL_R := 4.8                 # step 10, second pass: a pool's reach in the full look (it was 3.6: from the
                                    # chase camera at ten metres a 3.6 m disc is a thin sliver)
func _glow(a: Array, head: Vector3, gy: float, warm: Color, k: float, pool: bool, reach := 3.6) -> void:
	var V: PackedVector3Array = a[0]
	var C: PackedColorArray = a[1]
	var seg := 16 if full else 12
	var c0 := Vector3(head.x, gy, head.z)
	if pool:
		var r1 := reach * (0.45 if full else 0.42)
		var r2 := reach
		for i in seg:
			var a0 := TAU * i / seg
			var a1 := TAU * (i + 1) / seg
			var d0 := Vector3(cos(a0), 0, sin(a0))
			var d1 := Vector3(cos(a1), 0, sin(a1))
			var fit := _place_id == "street"     # the street's kerbs: follow the ground; the town is flat
			var y0 := _ground(c0 + d0 * r1, gy - 0.035) + 0.035 if fit else gy
			var y1 := _ground(c0 + d1 * r1, gy - 0.035) + 0.035 if fit else gy
			var z0 := _ground(c0 + d0 * r2, gy - 0.035) + 0.035 if fit else gy
			var z1 := _ground(c0 + d1 * r2, gy - 0.035) + 0.035 if fit else gy
			var i0 := Vector3(c0.x, 0, c0.z) + d0 * r1
			var i1 := Vector3(c0.x, 0, c0.z) + d1 * r1
			var o0 := Vector3(c0.x, 0, c0.z) + d0 * r2
			var o1 := Vector3(c0.x, 0, c0.z) + d1 * r2
			i0.y = y0; i1.y = y1; o0.y = z0; o1.y = z1
			var cc := Color(warm, (0.78 if full else 0.95) * k)   # a strong warm heart, so the pool reads from the chase camera
			var cm := Color(warm, (0.58 if full else 0.7) * k)
			var ce := Color(warm, 0.0)
			for t in [[c0, cc], [i0, cm], [i1, cm], [i0, cm], [o0, ce], [o1, ce], [i0, cm], [o1, ce], [i1, cm]]:
				V.append(t[0])
				C.append(t[1])
	# the bulb: a small double pyramid under the hood, bright
	var b := head
	var bs := 0.16
	var tips := [b + Vector3(0, bs * 0.6, 0), b - Vector3(0, bs, 0)]
	for t in tips:
		for i in 4:
			var a0 := TAU * i / 4.0
			var a1 := TAU * (i + 1) / 4.0
			V.append(t)
			V.append(b + Vector3(cos(a0), 0, sin(a0)) * bs)
			V.append(b + Vector3(cos(a1), 0, sin(a1)) * bs)
			C.append(Color(1.0, 0.9, 0.7, 1.0 * k)); C.append(Color(1.0, 0.85, 0.6, 0.9 * k)); C.append(Color(1.0, 0.85, 0.6, 0.9 * k))
	# step 10: a soft halo round the bulb, three crossed discs (it reads from any side), bright at the
	# middle and gone at the rim: the "bloom on lamps only", made by the lamp itself
	if full:
		var hr := 0.75
		for ax in [[Vector3.RIGHT, Vector3.UP], [Vector3.BACK, Vector3.UP], [Vector3.RIGHT, Vector3.BACK]]:
			var u: Vector3 = ax[0]
			var v: Vector3 = ax[1]
			for i in 10:
				var a0 := TAU * i / 10.0
				var a1 := TAU * (i + 1) / 10.0
				V.append(b); C.append(Color(1.0, 0.78, 0.5, 0.32 * k))
				V.append(b + (u * cos(a0) + v * sin(a0)) * hr); C.append(Color(warm, 0.0))
				V.append(b + (u * cos(a1) + v * sin(a1)) * hr); C.append(Color(warm, 0.0))
	# the cone: faint at the top, gone at the ground
	var top := head - Vector3(0, 0.1, 0)
	var rc := 2.2
	for i in 8:
		var a0 := TAU * i / 8.0
		var a1 := TAU * (i + 1) / 8.0
		var g0 := Vector3(head.x + cos(a0) * rc, gy + 0.05, head.z + sin(a0) * rc)
		var g1 := Vector3(head.x + cos(a1) * rc, gy + 0.05, head.z + sin(a1) * rc)
		V.append(top); V.append(g0); V.append(g1)
		C.append(Color(warm, 0.07 * k)); C.append(Color(warm, 0.0)); C.append(Color(warm, 0.0))

## Lit windows (step 10, second pass): read once per place from the glass the night shader lights (the
## merged meshes' vertex colours, and the TOWN lane's warm window quads when they come): each window's
## middle at the wall, its outward normal (level), its width, its sill and head heights.
var _win_cache := {}
var _win_busy := {}
func _windows_later(node: Node, holder: Node3D, warm: Color) -> void:
	var key := node.get_instance_id()
	if not _win_cache.has(key):
		if _win_busy.has(key):
			while _win_busy.has(key):
				await get_tree().process_frame
		else:
			_win_busy[key] = true
			await _window_scan(node)
			_win_busy.erase(key)
	if not is_instance_valid(holder) or not holder.is_inside_tree() or not _win_cache.has(key):
		return
	var a := [PackedVector3Array(), PackedColorArray()]
	for w in _win_cache[key]:
		_window_glow(a, w, warm)
	if (a[0] as PackedVector3Array).is_empty():
		return
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = a[0]
	arr[Mesh.ARRAY_COLOR] = a[1]
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	var mi := MeshInstance3D.new()
	mi.name = "LampGlowWindows"
	mi.mesh = am
	mi.material_override = _glow_mat
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visibility_range_end = 60.0
	mi.visible = _glow_mat.albedo_color.a > 0.01
	holder.add_child(mi)
	window_stats = {"windows": (_win_cache[key] as Array).size(), "tris": (a[0] as PackedVector3Array).size() / 3}
	# brief 132 item 4: the lit ground-floor windows, each a spot a real warm light may stand (a hand's width
	# in front of the glass, at the middle of the pane): its patch on the pavement, the wall beside it, her
	_win_spots = []
	for w in _win_cache[key]:
		var mid: Vector3 = w[0]
		var nl: Vector3 = w[1]
		var gy := _ground(mid + nl * 1.0, 0.02)
		if float(w[3]) - gy > 2.6 or float(w[3]) < gy - 0.2:
			continue
		_win_spots.append(Vector3(mid.x, clampf(mid.y, gy + 1.0, gy + 2.1), mid.z) + nl * 0.55)
	window_stats["lights_at"] = _win_spots.size()
const WIN_COLS := [Color(0.3, 0.42, 0.55), Color(0.26, 0.36, 0.48), Color(0.371, 0.456, 0.558), Color(0.182, 0.252, 0.336), Color(1.0, 0.78, 0.42)]
const WIN_MAX := 90
var window_stats := {}
func _window_scan(node: Node) -> void:
	var key := node.get_instance_id()
	var work := 0
	var slice := Time.get_ticks_usec()
	var groups := {}            # "axis:plane" -> [[u0, u1, y0, y1, n, plane, axis]]
	var shared := StreetGeo.shared_mat()
	for mi in node.find_children("*", "MeshInstance3D", true, false):
		if not is_instance_valid(mi) or not is_instance_valid(node):
			return
		# glass is only in the merged place meshes (the ones the night shader dresses)
		var ov := (mi as MeshInstance3D).material_override
		if ov != shared and ov != _night_mat and not mi.name.begins_with("Lit"):
			continue
		if Time.get_ticks_usec() - slice > 12000:
			work += Time.get_ticks_usec() - slice
			await get_tree().process_frame
			if not is_instance_valid(node) or not node.is_inside_tree():
				return
			slice = Time.get_ticks_usec()
		var m := (mi as MeshInstance3D).mesh
		if not (m is ArrayMesh) or not (mi as MeshInstance3D).is_visible_in_tree():
			continue
		var xf := (mi as Node3D).global_transform
		for si in m.get_surface_count():
			if m.surface_get_primitive_type(si) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var arr := m.surface_get_arrays(si)
			var cols = arr[Mesh.ARRAY_COLOR]
			if cols == null or (cols as PackedColorArray).is_empty():
				continue
			var pv: PackedVector3Array = arr[Mesh.ARRAY_VERTEX]
			var idx = arr[Mesh.ARRAY_INDEX]
			var n_tri := (idx as PackedInt32Array).size() / 3 if idx != null and (idx as PackedInt32Array).size() > 0 else pv.size() / 3
			var pc: PackedColorArray = cols
			for t in n_tri:
				var i0 := t * 3
				var ia: int = (idx[i0] if idx != null and (idx as PackedInt32Array).size() > 0 else i0)
				var c := pc[ia]
				# quick reject: glass is a cool blue-grey (b over r), the town's lit panes a warm 1.0 red
				if not ((c.b > c.r + 0.1 and c.r < 0.4 and c.b < 0.6) or (c.r > 0.97 and c.g > 0.7 and c.g < 0.86 and c.b < 0.5)):
					continue
				var hit := false
				for wc in WIN_COLS:
					if absf(c.r - wc.r) + absf(c.g - wc.g) + absf(c.b - wc.b) < 0.09:
						hit = true
						break
				if not hit:
					continue
				var ib: int = (idx[i0 + 1] if idx != null and (idx as PackedInt32Array).size() > 0 else i0 + 1)
				var ic: int = (idx[i0 + 2] if idx != null and (idx as PackedInt32Array).size() > 0 else i0 + 2)
				var a := xf * pv[ia]
				var b := xf * pv[ib]
				var d := xf * pv[ic]
				var nrm := (b - a).cross(d - a)
				if nrm.length() < 0.0001:
					continue
				nrm = nrm.normalized()
				if absf(nrm.y) > 0.3:
					continue
				var axis := 0 if absf(nrm.x) > absf(nrm.z) else 2
				var plane := a[axis]
				var u0 := minf(minf(a[2 - axis], b[2 - axis]), d[2 - axis])
				var u1 := maxf(maxf(a[2 - axis], b[2 - axis]), d[2 - axis])
				var y0 := minf(minf(a.y, b.y), d.y)
				var y1 := maxf(maxf(a.y, b.y), d.y)
				var gk := "%d:%d" % [axis, int(round(plane * 10.0))]
				if not groups.has(gk):
					groups[gk] = []
				var merged := false
				for w in groups[gk]:
					if u0 <= w[1] + 0.05 and u1 >= w[0] - 0.05 and y0 <= w[3] + 0.05 and y1 >= w[2] - 0.05:
						w[0] = minf(w[0], u0); w[1] = maxf(w[1], u1); w[2] = minf(w[2], y0); w[3] = maxf(w[3], y1)
						merged = true
						break
				if not merged:
					(groups[gk] as Array).append([u0, u1, y0, y1, nrm, plane, axis])
	var out := []
	for gk in groups:
		for w in groups[gk]:
			var wd: float = w[1] - w[0]
			if wd < 0.25 or wd > 6.0 or float(w[3]) - float(w[2]) < 0.3 or float(w[2]) > 7.0:
				continue
			var axis: int = w[6]
			var nrm: Vector3 = w[4]
			var nl := Vector3(nrm.x, 0, nrm.z).normalized()
			var mid := Vector3.ZERO
			mid[axis] = w[5]
			mid[2 - axis] = (float(w[0]) + float(w[1])) * 0.5
			mid.y = (float(w[2]) + float(w[3])) * 0.5
			# which way is out? the side the ground is open on (a ray from 1.5 m out back to the glass)
			var space := (_place as Node3D).get_world_3d().direct_space_state
			var outp := mid + nl * 1.5
			var hit := space.intersect_ray(PhysicsRayQueryParameters3D.create(outp, mid + nl * 0.05)) if space else {}
			if not hit.is_empty():
				nl = -nl
			out.append([mid, nl, wd, float(w[2]), float(w[3])])
	if out.size() > WIN_MAX:
		var cam := get_viewport().get_camera_3d()
		var at := cam.global_position if cam else Vector3.ZERO
		out.sort_custom(func(x, y): return (x[0] as Vector3).distance_squared_to(at) < (y[0] as Vector3).distance_squared_to(at))
		out = out.slice(0, WIN_MAX)
	_win_cache[key] = out
	print("light: %d lit windows on %s throw light down (%.1f ms of work)" % [out.size(), _place_id, (work + Time.get_ticks_usec() - slice) / 1000.0])

## A window's soft patch on the ground in front of it (wider and fainter the higher the window) and a faint
## halo round the glass: both in the lamps' one additive mesh a row (no draw call of its own).
func _window_glow(a: Array, w: Array, warm: Color) -> void:
	var V: PackedVector3Array = a[0]
	var C: PackedColorArray = a[1]
	var mid: Vector3 = w[0]
	var nl: Vector3 = w[1]
	var wd: float = w[2]
	var y0: float = w[3]
	var y1: float = w[4]
	var side := Vector3(-nl.z, 0, nl.x)
	var gy := _ground(mid + nl * 1.0, 0.02) + 0.03
	if y0 - gy > 7.5 or y0 < gy - 0.2:
		return
	var up := y0 - gy                                   # how high the sill is: higher throws further and fainter
	var reach := clampf(1.3 + up * 0.35, 1.3, 3.2)
	var k := clampf(0.42 - up * 0.04, 0.16, 0.42)
	var wc := Color(1.0, 0.68, 0.32)
	var foot := Vector3(mid.x, gy, mid.z) + nl * 0.08
	var hw := wd * 0.5 + 0.1
	var hw2 := wd * 0.5 + 0.2 + reach * 0.35
	# brief 132 item 4: a lit doorway spills onto its step. A front door's fanlight (a low, narrow pane about
	# 2.3 m up: HOME's door()) is the hall lit behind it: a brighter, door-wide patch over the step and the
	# pavement in front of it, not a high window's faint one
	if (y1 - y0) < 0.45 and wd < 1.2 and up > 1.8 and up < 2.9:
		reach = 2.3
		k = 0.5
		hw = 0.75
		hw2 = 1.25
	var p0 := foot - side * hw
	var p1 := foot + side * hw
	var q0 := foot + nl * reach - side * hw2
	var q1 := foot + nl * reach + side * hw2
	var near := Color(wc, k)
	var far := Color(wc, 0.0)
	for t in [[p0, near], [p1, near], [q1, far], [p0, near], [q1, far], [q0, far]]:
		V.append(t[0]); C.append(t[1])
	# the halo: a soft frame of light round the glass, standing a hand off the wall
	var hm := mid + nl * 0.06
	var hy := (y1 - y0) * 0.5
	var hc := Color(1.0, 0.76, 0.44, 0.16)
	var ring := [Vector2(-1, -1), Vector2(1, -1), Vector2(1, 1), Vector2(-1, 1)]
	for i in 4:
		var r0: Vector2 = ring[i]
		var r1: Vector2 = ring[(i + 1) % 4]
		var i0 := hm + side * (r0.x * wd * 0.5) + Vector3(0, r0.y * hy, 0)
		var i1 := hm + side * (r1.x * wd * 0.5) + Vector3(0, r1.y * hy, 0)
		var o0 := hm + side * (r0.x * (wd * 0.5 + 0.35)) + Vector3(0, r0.y * (hy + 0.35), 0)
		var o1 := hm + side * (r1.x * (wd * 0.5 + 0.35)) + Vector3(0, r1.y * (hy + 0.35), 0)
		for t in [[i0, hc], [i1, hc], [o1, Color(hc, 0.0)], [i0, hc], [o1, Color(hc, 0.0)], [o0, Color(hc, 0.0)]]:
			V.append(t[0]); C.append(t[1])

# ---------------------------------------------------------------- the dog's own light
func _tag_dogs() -> void:
	if _place == null or not is_instance_valid(_place):
		return
	for d in _place.find_children("*", "CharacterBody3D", true, false):
		if not (d is Dog):
			continue
		for gi in d.find_children("*", "GeometryInstance3D", true, false):
			(gi as GeometryInstance3D).layers |= DOG_LAYER
	if not full:
		return
	for c in get_tree().get_nodes_in_group("greetable"):
		if c is Dog or not _place.is_ancestor_of(c):
			continue
		for gi in (c as Node).find_children("*", "GeometryInstance3D", true, false):
			(gi as GeometryInstance3D).layers |= CAST_LAYER
		if c is GeometryInstance3D:
			(c as GeometryInstance3D).layers |= CAST_LAYER
		# step 10, second pass (the budget with the cast in Home): people and animals cast no real shadow in
		# the full look; their contact shadow seats them (world_ground) and each near figure was drawn twice
		_unshadow_all(c as Node)

var _unshadowed: Array = []          # [GeometryInstance3D, its cast_shadow before the full look]
func _unshadow(gi: GeometryInstance3D) -> void:
	if gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_OFF or gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_SHADOWS_ONLY:
		return
	_unshadowed.append([gi, gi.cast_shadow])
	gi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

func _unshadow_all(n: Node) -> void:
	if n is GeometryInstance3D:
		_unshadow(n as GeometryInstance3D)
	for gi in n.find_children("*", "GeometryInstance3D", true, false):
		_unshadow(gi as GeometryInstance3D)

## Step 10, second pass (brief 129 item 1): the sun's shadow pass draws every caster in its reach a second
## time. In the full look the small things (a pot, a bin, a sign: under 1.2 m across and 2.4 m high) and the
## flat ones (under 0.2 m high: kerbs, paving, beds) cast none: the contact shadows and the still things'
## ovals seat them. The dog keeps her own stand-in; walls, houses, trees and the viaduct keep theirs.
var shadow_cut_stats := {}
func _shadow_cut(node: Node, quiet := false) -> void:
	if not full or not (node is Node3D) or node != _place:
		return
	var n_small := 0
	var n_flat := 0
	var tris := 0
	for gi in node.find_children("*", "GeometryInstance3D", true, false):
		var g := gi as GeometryInstance3D
		if g.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_ON or not (g is MeshInstance3D or g is MultiMeshInstance3D):
			continue
		var p := g.get_parent()
		var is_dog := false
		while p != null and p != node:
			if p is Dog:
				is_dog = true
				break
			p = p.get_parent()
		if is_dog:
			continue
		var bb := g.global_transform * g.get_aabb()
		var big := maxf(bb.size.x, bb.size.z)
		if bb.size.y < 0.2:
			n_flat += 1
		elif big < 1.2 and bb.size.y < 2.4:
			n_small += 1
		else:
			continue
		_unshadowed.append([g, g.cast_shadow])
		g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	if not quiet:
		shadow_cut_stats = {"small": n_small, "flat": n_flat}
	else:
		shadow_cut_stats["small"] = int(shadow_cut_stats.get("small", 0)) + n_small
		shadow_cut_stats["flat"] = int(shadow_cut_stats.get("flat", 0)) + n_flat
	if not quiet or n_small + n_flat > 0:
		print("light: shadow cut on %s: %d small, %d flat casters off" % [_place_id, n_small, n_flat])

func _near(dt: float) -> void:
	if _near_lights.is_empty() and _win_lights.is_empty():
		return
	var lk := _glow_mat.albedo_color.a
	var cam := get_viewport().get_camera_3d()
	if cam == null:
		return
	var d = cam.get("dog")
	var at: Vector3 = (d as Node3D).global_position if d is Node3D else cam.global_position
	var tw = cam.get("target")
	if not (d is Node3D) and tw is Node3D:
		at = (tw as Node3D).global_position
	_near_t -= dt
	if _near_t <= 0.0:
		_near_t = 0.5
		_assign(_near_lights, _lamp_info.map(func(x): return x[0]), at, LAMP_FADE.y)
		_assign(_win_lights, _win_spots, at, WIN_FADE.y)
	# every frame: each light at the part of the day's strength, fading with her distance
	for ol in _near_lights:
		var i: int = (ol as Node).get_meta("i", -1)
		if i < 0 or i >= _lamp_info.size():
			(ol as OmniLight3D).visible = false
			continue
		var li: Array = _lamp_info[i]
		var bulb: Vector3 = li[0]
		var h := maxf(bulb.y - float(li[1]), 1.0)
		# brief 132 (seen on b18): at 0.8 of TOWN's reach the pool lit the pavement strip under a kerb lamp and
		# barely reached the road; the whole reach now, so it is a pool she walks into from the road
		var reach := minf(float(li[2]), 6.0)
		var dist := Vector2(bulb.x - at.x, bulb.z - at.z).length()
		var fade := clampf((LAMP_FADE.y - dist) / (LAMP_FADE.y - LAMP_FADE.x), 0.0, 1.0)
		# the ground under the bulb gets about `foot` (a street lamp 0.8, a porch light 0.6), falling to nothing
		# at `reach` (the window (1 - (d / range)^4)^2 and 1 / distance): energy = foot * height / 0.78
		var foot := 0.8 if float(li[2]) >= 4.5 else 0.6
		var e := 1.28 * foot * h * float(li[4]) * lk * fade
		var l := ol as OmniLight3D
		l.light_color = li[3]
		l.light_energy = e
		l.omni_range = sqrt(reach * reach + h * h)
		l.global_position = bulb - Vector3(0, 0.15, 0)
		l.visible = e > 0.01
	var wg := float(_night_mat.get_shader_parameter("glow")) if _night_mat else 0.0
	for ol in _win_lights:
		var i: int = (ol as Node).get_meta("i", -1)
		if i < 0 or i >= _win_spots.size():
			(ol as OmniLight3D).visible = false
			continue
		var wp: Vector3 = _win_spots[i]
		var dist := Vector2(wp.x - at.x, wp.z - at.z).length()
		var fade := clampf((WIN_FADE.y - dist) / (WIN_FADE.y - WIN_FADE.x), 0.0, 1.0)
		var e := 0.6 * clampf(wg, 0.0, 1.0) * fade
		var l := ol as OmniLight3D
		l.light_color = Color(1.0, 0.72, 0.4)
		l.light_energy = e
		l.omni_range = 3.0
		l.global_position = wp
		l.visible = e > 0.01

## The lights go to the spots nearest her (within `far` metres): a light keeps its spot while the spot stays
## among the nearest, and a freed light takes a new one (it was faded to nothing by then: no pop).
func _assign(lights: Array, spots: Array, at: Vector3, far: float) -> void:
	if lights.is_empty():
		return
	var order := []
	for i in spots.size():
		var p: Vector3 = spots[i]
		var dd := Vector2(p.x - at.x, p.z - at.z).length()
		if dd < far:
			order.append([dd, i])
	order.sort_custom(func(a, b): return a[0] < b[0])
	var want := {}
	for k in mini(order.size(), lights.size()):
		want[int(order[k][1])] = true
	var free := []
	for ol in lights:
		var i: int = (ol as Node).get_meta("i", -1)
		if want.has(i):
			want.erase(i)
		else:
			free.append(ol)
	var rest := want.keys()
	for k in free.size():
		(free[k] as Node).set_meta("i", int(rest[k]) if k < rest.size() else -1)

## Brief 119, the budget (what is not seen is not drawn): inside the old lady's room the sun's real shadow cannot be
## seen (its own walls and roof are in the light's box: about 6,000 triangles at midday and night, which put the steal
## and the "Tut tut" over 60,000). While the lens or the dog is in her room, the sun casts no shadow; out, it does.
var _full_sun: DirectionalLight3D = null
var indoor_cut := false
func _indoor_shadow() -> void:
	if _full_sun == null or not is_instance_valid(_full_sun) or _place == null or not is_instance_valid(_place):
		return
	var cw = _place.get("corner") if _place_id == "home" or _place_id == "corner" else null
	var inside := false
	if cw != null and (cw as Object).has_method("in_room"):
		var cam := get_viewport().get_camera_3d()
		var d = _place.get("dog")
		inside = (cam != null and bool(cw.call("in_room", cam.global_position))) \
			or (d is Node3D and bool(cw.call("in_room", (d as Node3D).global_position)))
	if inside and _full_sun.shadow_enabled:
		_full_sun.shadow_enabled = false
		indoor_cut = true
	elif not inside and indoor_cut:
		_full_sun.shadow_enabled = true
		indoor_cut = false

func _process(_dt: float) -> void:
	_fade_step(_dt)
	_near(_dt)
	_indoor_shadow()
	var cs := get_tree().current_scene
	if _place_id != "" and cs != null and cs != _place and cs.get_parent() == get_tree().root and cs.name != "World":
		show(_place_id, cs)      # the place in view restarted itself (a new scene of the same place)
	if not _dog_light.visible:
		return
	_tag_t += 1
	if _tag_t % 30 == 0:
		_tag_dogs()      # a body put on since (Blocks / Painted) gets the layer too
	var cam := get_viewport().get_camera_3d()
	if cam == null:
		return
	var f := -cam.global_basis.z
	var fh := Vector3(f.x, 0, f.z).normalized()
	var sh := Vector3(_sun_dir.x, 0, _sun_dir.z).normalized()
	# 0 when the camera looks the way the sunlight goes (the dog's lit side to us), 1 looking into the sun
	var against := clampf((0.25 - fh.dot(sh)) / 1.25, 0.0, 1.0)
	var e: Array = _dog_light.get_meta("e", [0.0, 0.42])
	_dog_light.light_energy = lerpf(e[0], e[1], against)
	var right := cam.global_basis.x
	var d := (fh + Vector3(0, -0.55, 0) + right * 0.3).normalized()
	_dog_light.global_basis = Basis.looking_at(d, Vector3.UP)
	if _rim.visible:
		# the light travels TOWARD the lens, from above and behind her: it catches her back, her ears' tops
		# and her edges, a thin bright line against the dark street
		var rd := (-fh * 0.75 + Vector3(0, -0.55, 0) - right * 0.35).normalized()
		_rim.global_basis = Basis.looking_at(rd, Vector3.UP)
		_rim_cast.global_basis = _rim.global_basis
		_fill_cast.global_basis = _dog_light.global_basis     # from the lens's side, as her own fill

## The materials a light change would otherwise make the page compile on first sight: world_main draws
## each once, sub-pixel, under the loading screen (with the town's warm-up).
func warm_mats() -> Array:
	return [_night_mat, _moon_mat, _glow_mat]

func info() -> Dictionary:
	return {"light": which, "place": _place_id, "outdoor": outdoor(_place_id), "swapped": _swapped.size(),
		"extras": _extras.size(), "real_lamps": real_lamps, "dog_light": _dog_light.visible,
		"dog_e": snappedf(_dog_light.light_energy, 0.01)}
