class_name BBLookDirector
extends Node
## Biscuit Bandit: one look, held everywhere (step 11 look test, for WORLD to adopt).
##
## One grade per part of the day, not per place. Listens to STORY's clock through the
## step 10 contract (group "day_listener", on_day_part(part, fade_seconds)) and moves the
## sun, the sky, the fog, the lamps, the lit windows, the rim light on the dog and the
## full-screen grade together, so a change of day is one soft fade of everything.
## Also owns the nap dream (dream() / skip_dream()) and the drawer's "Look: full / light".
##
## LOOK is read by tools/render_look.py, which renders the proof sheets from these very
## numbers: keep it one const, values only (Color, Vector3, float), one key per line.
## Every value is the designer's pick [PICK]; none came from Stephen.

signal dream_finished

const PARTS_OF_DAY := ["morning", "midday", "evening", "night"]

# sun_elev / sun_azim in degrees: azimuth from the street's north (-Z) toward east (+X).
# At night the "sun" is the moon. lamps, windows and rim go from 0 (off) to 1 (full).
const LOOK := {
	"morning": {
		"sun_elev": 14.0, "sun_azim": 80.0,
		"sun_color": Color(1.0, 0.86, 0.70), "sun_energy": 1.25,
		"sky_top": Color(0.55, 0.70, 0.88), "sky_horizon": Color(0.98, 0.86, 0.74),
		"ambient": Color(0.62, 0.68, 0.80), "ambient_energy": 0.38,
		"fog": Color(0.93, 0.86, 0.80), "fog_density": 0.009,
		"lamps": 0.0, "windows": 0.15, "rim": 0.15,
		"lift": Vector3(0.02, 0.02, 0.035), "gamma": Vector3(1.0, 1.0, 1.02), "gain": Vector3(1.03, 1.0, 0.97),
		"saturation": 1.02, "contrast": 1.0,
		"shadow_tint": Vector3(0.0, 0.005, 0.02), "highlight_tint": Vector3(0.03, 0.02, 0.0), "vignette": 0.18,
	},
	"midday": {
		"sun_elev": 58.0, "sun_azim": 160.0,
		"sun_color": Color(1.0, 0.97, 0.92), "sun_energy": 1.4,
		"sky_top": Color(0.30, 0.55, 0.90), "sky_horizon": Color(0.74, 0.84, 0.95),
		"ambient": Color(0.70, 0.76, 0.86), "ambient_energy": 0.42,
		"fog": Color(0.85, 0.90, 0.96), "fog_density": 0.006,
		"lamps": 0.0, "windows": 0.0, "rim": 0.1,
		"lift": Vector3(0.0, 0.0, 0.0), "gamma": Vector3(1.0, 1.0, 1.0), "gain": Vector3(1.0, 1.0, 1.0),
		"saturation": 1.08, "contrast": 1.05,
		"shadow_tint": Vector3(0.0, 0.0, 0.01), "highlight_tint": Vector3(0.01, 0.01, 0.0), "vignette": 0.14,
	},
	"evening": {
		"sun_elev": 9.0, "sun_azim": -112.0,
		"sun_color": Color(1.0, 0.62, 0.34), "sun_energy": 1.45,
		"sky_top": Color(0.32, 0.36, 0.62), "sky_horizon": Color(1.0, 0.66, 0.45),
		"ambient": Color(0.48, 0.52, 0.72), "ambient_energy": 0.4,
		"fog": Color(0.95, 0.68, 0.55), "fog_density": 0.007,
		"lamps": 0.35, "windows": 0.55, "rim": 0.4,
		"lift": Vector3(0.01, 0.015, 0.04), "gamma": Vector3(1.0, 0.98, 0.96), "gain": Vector3(1.06, 0.98, 0.90),
		"saturation": 1.1, "contrast": 1.06,
		"shadow_tint": Vector3(-0.01, 0.01, 0.05), "highlight_tint": Vector3(0.05, 0.02, -0.01), "vignette": 0.22,
	},
	"night": {
		"sun_elev": 30.0, "sun_azim": -40.0,
		"sun_color": Color(0.55, 0.66, 1.0), "sun_energy": 0.45,
		"sky_top": Color(0.04, 0.06, 0.16), "sky_horizon": Color(0.16, 0.18, 0.34),
		"ambient": Color(0.22, 0.27, 0.45), "ambient_energy": 0.35,
		"fog": Color(0.10, 0.12, 0.22), "fog_density": 0.02,
		"lamps": 1.0, "windows": 1.0, "rim": 0.65,
		"lift": Vector3(0.015, 0.02, 0.05), "gamma": Vector3(1.0, 1.0, 1.04), "gain": Vector3(1.0, 0.98, 1.04),
		"saturation": 0.92, "contrast": 1.08,
		"shadow_tint": Vector3(0.0, 0.01, 0.05), "highlight_tint": Vector3(0.06, 0.03, 0.0), "vignette": 0.3,
	},
}

# The keys that go straight to grade.gdshader under the same names.
const GRADE_KEYS := ["lift", "gamma", "gain", "saturation", "contrast", "shadow_tint", "highlight_tint", "vignette"]

const LAMP_COLOR := Color(1.0, 0.70, 0.36)
const WINDOW_COLOR := Color(1.0, 0.78, 0.48)
const RIM_COLOR := Color(1.0, 0.82, 0.62)
const DREAM_IN := 0.6       # seconds to fall asleep into the dream
const DREAM_HOLD := 8.0     # seconds of dream (under 10 s, as the plan asks)
const DREAM_OUT := 0.8      # seconds to wake

@export var grade_rect: ColorRect             # full-screen, material = grade.gdshader
@export var sun: DirectionalLight3D
@export var world_env: WorldEnvironment       # its sky must use a ProceduralSkyMaterial
@export var pools: MultiMeshInstance3D        # material_override = lamp_pool.gdshader
@export var halos: MultiMeshInstance3D        # additive billboards on each lamp head
@export var window_material: StandardMaterial3D  # shared by every window pane
@export var lamp_glass_material: StandardMaterial3D  # shared by every lamp head

var part := "evening"
var full_look := true
var _now: Dictionary = {}
var _from: Dictionary = {}
var _to: Dictionary = {}
var _fade: Tween
var _dream_tween: Tween
var _dreaming := false


func _ready() -> void:
	add_to_group("day_listener")
	_now = (LOOK[part] as Dictionary).duplicate()
	_apply(_now)


## Step 10 contract: STORY's clock (and the drawer's Light pick) call this.
func on_day_part(new_part: String, fade_seconds: float) -> void:
	if not LOOK.has(new_part):
		push_warning("look: unknown part of day " + new_part)
		return
	part = new_part
	_from = _now.duplicate()
	_to = (LOOK[new_part] as Dictionary).duplicate()
	if _fade and _fade.is_valid():
		_fade.kill()
	if fade_seconds <= 0.0:
		_blend(1.0)
		return
	_fade = create_tween()
	_fade.tween_method(_blend, 0.0, 1.0, fade_seconds).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_IN_OUT)


## The drawer's "Look: full / light" switch. Light keeps the grade (it is cheap) and
## drops the sun's shadows, the fog and the lamp halos, for older phones.
func set_full_look(on: bool) -> void:
	full_look = on
	_apply(_now)


## The nap dream: the street melts, her lunch floats by like clouds. Any touch skips it.
func dream() -> void:
	if _dreaming or grade_rect == null:
		return
	_dreaming = true
	_dream_tween = create_tween()
	_dream_tween.set_parallel(true)
	_dream_tween.tween_method(_set_dream, 0.0, 1.0, DREAM_IN)
	_dream_tween.tween_method(_set_dream_time, 0.0, DREAM_IN + DREAM_HOLD, DREAM_IN + DREAM_HOLD)
	_dream_tween.chain().tween_method(_set_dream, 1.0, 0.0, DREAM_OUT)
	# A signal, not an await (and no lambda holding the material): quitting
	# mid-dream left a suspended coroutine that leaked at exit on 4.4.1.
	_dream_tween.finished.connect(_end_dream)


func skip_dream() -> void:
	if not _dreaming:
		return
	if _dream_tween and _dream_tween.is_valid():
		_dream_tween.kill()
	var mat := grade_rect.material as ShaderMaterial
	var from_amount: float = mat.get_shader_parameter("dream")
	var out := create_tween()
	out.tween_method(_set_dream, from_amount, 0.0, 0.25)
	out.finished.connect(_end_dream)


func _unhandled_input(event: InputEvent) -> void:
	if _dreaming and (event is InputEventScreenTouch or event is InputEventMouseButton or event is InputEventKey) and event.is_pressed():
		skip_dream()
		get_viewport().set_input_as_handled()


func _end_dream() -> void:
	if not _dreaming:
		return
	_dreaming = false
	_set_dream(0.0)
	dream_finished.emit()


func _set_dream_time(t: float) -> void:
	(grade_rect.material as ShaderMaterial).set_shader_parameter("dream_time", t)


func _set_dream(amount: float) -> void:
	(grade_rect.material as ShaderMaterial).set_shader_parameter("dream", amount)


func _blend(t: float) -> void:
	for key in _to.keys():
		_now[key] = lerp(_from[key], _to[key], t)
	_apply(_now)


func _apply(look: Dictionary) -> void:
	# The full-screen grade.
	if grade_rect and grade_rect.material is ShaderMaterial:
		var gm := grade_rect.material as ShaderMaterial
		for key in GRADE_KEYS:
			gm.set_shader_parameter(key, look[key])
	# Sun (or moon). DirectionalLight3D shines along its -Z: see render_look.py sun_dir().
	if sun:
		sun.rotation_degrees = Vector3(-float(look["sun_elev"]), 180.0 - float(look["sun_azim"]), 0.0)
		sun.light_color = look["sun_color"]
		sun.light_energy = look["sun_energy"]
		sun.shadow_enabled = full_look
		sun.shadow_blur = 2.0
	# Sky, ambient light and fog.
	if world_env and world_env.environment:
		var env := world_env.environment
		env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
		env.ambient_light_color = look["ambient"]
		env.ambient_light_energy = look["ambient_energy"]
		env.fog_enabled = full_look
		env.fog_light_color = look["fog"]
		env.fog_density = look["fog_density"]
		env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
		if env.sky and env.sky.sky_material is ProceduralSkyMaterial:
			var sky := env.sky.sky_material as ProceduralSkyMaterial
			sky.sky_top_color = look["sky_top"]
			sky.sky_horizon_color = look["sky_horizon"]
			sky.ground_horizon_color = look["sky_horizon"]
	var lamps: float = look["lamps"]
	# Pools on the cobbles and halos on the lamp heads (one draw call each, all lamps).
	if pools and pools.material_override is ShaderMaterial:
		(pools.material_override as ShaderMaterial).set_shader_parameter("intensity", lamps * 0.85)
		(pools.material_override as ShaderMaterial).set_shader_parameter("lamp_color", LAMP_COLOR)
	if halos:
		halos.visible = full_look and lamps > 0.05
		if halos.material_override is StandardMaterial3D:
			(halos.material_override as StandardMaterial3D).albedo_color = Color(LAMP_COLOR, clampf(lamps, 0.0, 1.0) * 0.6)
	# TOWN marks every lamp (step 10 contract: group "lamp"). Light3D or a set_lit() hook.
	for lamp in get_tree().get_nodes_in_group("lamp"):
		if lamp.has_method("set_lit"):
			lamp.call("set_lit", lamps)
		elif lamp is Light3D:
			(lamp as Light3D).light_energy = lamps
	if lamp_glass_material:
		lamp_glass_material.emission_enabled = true
		lamp_glass_material.emission = LAMP_COLOR
		lamp_glass_material.emission_energy_multiplier = 0.2 + lamps * 2.6
	# Lit windows.
	if window_material:
		window_material.emission_enabled = true
		window_material.emission = WINDOW_COLOR
		window_material.emission_energy_multiplier = float(look["windows"]) * 1.4
	# The rim of light on her (and on the cast): one hook per lane, group "rim_hook".
	for node in get_tree().get_nodes_in_group("rim_hook"):
		if node.has_method("set_rim"):
			node.call("set_rim", look["rim"])
