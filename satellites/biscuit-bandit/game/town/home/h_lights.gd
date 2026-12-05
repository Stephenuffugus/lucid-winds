class_name HomeLights
extends Node3D
## LAMPS AND WINDOWS IN HOME (TOWN lane, step 10 item 4).
## - Every street lamp and porch light is a HomeLamp in the group "lamp": `colour`, `reach` (metres the pool
##   of light should reach), `kind` ("street", "porch", "shop"), also as metas. The WORLD lane pools the light.
## - Windows that glow at evening and night: ONE mesh of warm quads over the chosen windows' glass (most of
##   them; some with curtains drawn half across, lit from behind), ONE small mesh for a television's flicker
##   in one window at night. 2 draw calls in view, at evening and night only; nothing by day.
## All switched by on_day_part (group "day_listener").

var home: Node3D                 # HomeWorld
var part := "midday"
var glow: MeshInstance3D
var tv: MeshInstance3D
var _tv_mat: StandardMaterial3D
var _glow_mat: StandardMaterial3D
var t := 0.0
var lamps: Array = []

const C_LIT := Color(1.0, 0.78, 0.42)
const C_LIT_DIM := Color(0.95, 0.62, 0.32)
const C_CURTAIN := [Color(0.85, 0.42, 0.3), Color(0.55, 0.62, 0.38), Color(0.72, 0.5, 0.62), Color(0.9, 0.75, 0.45)]
var tv_i := 1                     # which window holds the television
const DARK := [2, 9]             # windows left dark (nobody in that room)

func _ready() -> void:
	name = "Lights"
	add_to_group("day_listener")
	_lamps()
	_windows()
	on_day_part(part, 0.0)

func _lamp(at: Vector3, colour: Color, reach: float, kind: String) -> void:
	var l := HomeLamp.new()
	l.colour = colour
	l.reach = reach
	l.kind = kind
	l.position = at
	l.name = "Lamp_%s_%d" % [kind, lamps.size()]
	add_child(l)
	lamps.append(l)

func _lamps() -> void:
	# the street's three lamps (the middle one and the two at the ends)
	_lamp(HomeWorld.LAMP + Vector3(0, 4.0, 0.62), Color(1.0, 0.86, 0.6), 7.0, "street")
	for lx in [HomeWorld.STREET_W + 2.5, HomeWorld.V0 - 3.5]:
		_lamp(Vector3(lx, 3.7, HomeWorld.PAVE_S.y - 0.35), Color(1.0, 0.86, 0.6), 6.0, "street")
	# a porch lantern by every front door, and her kitchen's porch light
	for d in home.get("doors"):
		_lamp(Vector3(float(d[0]) + 0.72, float(d[3]) + 2.08, float(d[1]) + float(d[2]) * 0.17), Color(1.0, 0.8, 0.5), 3.0, "porch")
	_lamp(Vector3(HomeCorner.KDOOR.y + 0.3, 2.05, HomeCorner.KZ.y + 0.12), Color(1.0, 0.8, 0.5), 3.5, "porch")
	# her kitchen's pendant over the table (a warm room, not a dark box, at evening and night)
	_lamp(Vector3(8.55, HomeCorner.KCEIL - 0.72, -10.45), Color(1.0, 0.8, 0.52), 4.0, "room")
	# the baker's shop windows (a warm wash on the pavement at evening)
	_lamp(Vector3(45.0, 1.6, 13.2), Color(1.0, 0.82, 0.55), 4.5, "shop")

func _windows() -> void:
	var ws: Array = (home.get("windows") as Array).duplicate()
	# her kitchen's window over the sink (the corner's walls: HomeCorner)
	ws.append([(HomeCorner.KWIN.x + HomeCorner.KWIN.y) * 0.5, (HomeCorner.KWIN_Y.x + HomeCorner.KWIN_Y.y) * 0.5, HomeCorner.KZ.y, 1.0,
		HomeCorner.KWIN.y - HomeCorner.KWIN.x, HomeCorner.KWIN_Y.y - HomeCorner.KWIN_Y.x, "corner"])
	# the television: the first ground-floor window of the three small fronts (seen from the street)
	tv_i = 1
	for i in ws.size():
		if str(ws[i][6]).begins_with("small") and float(ws[i][1]) < 2.2:
			tv_i = i
			break
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rng := RandomNumberGenerator.new()
	rng.seed = 404
	for i in ws.size():
		if i in DARK or i == tv_i:
			continue
		var w: Array = ws[i]
		var x: float = w[0]
		var y: float = w[1]
		var zf: float = float(w[2]) + float(w[3]) * 0.047      # in front of the glass box (its face at 0.04)
		var face: float = w[3]
		var ww: float = w[4]
		var hh: float = w[5]
		var lit := C_LIT if rng.randf() < 0.6 else C_LIT_DIM
		_quad(st, x, y, zf, face, ww, hh, lit)
		# some have curtains half across, lit from behind (a warm-dark cloth at each side)
		if rng.randf() < 0.55:
			var cc: Color = C_CURTAIN[rng.randi() % C_CURTAIN.size()]
			var cw := ww * rng.randf_range(0.22, 0.34)
			_quad(st, x - ww * 0.5 + cw * 0.5, y, zf + face * 0.004, face, cw, hh, cc.darkened(0.25))
			_quad(st, x + ww * 0.5 - cw * 0.5, y, zf + face * 0.004, face, cw, hh, cc.darkened(0.25))
	glow = MeshInstance3D.new()
	glow.name = "LitWindows"
	glow.mesh = st.commit()
	_glow_mat = StandardMaterial3D.new()
	_glow_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_glow_mat.vertex_color_use_as_albedo = true
	_glow_mat.cull_mode = BaseMaterial3D.CULL_BACK
	_glow_mat.disable_fog = true
	glow.material_override = _glow_mat
	glow.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(glow)
	# the television: one window, a flickering blue-white
	var tw: Array = ws[tv_i]
	var ts := SurfaceTool.new()
	ts.begin(Mesh.PRIMITIVE_TRIANGLES)
	_quad(ts, tw[0], tw[1], float(tw[2]) + float(tw[3]) * 0.047, tw[3], tw[4], tw[5], Color.WHITE)
	tv = MeshInstance3D.new()
	tv.name = "TvWindow"
	tv.mesh = ts.commit()
	_tv_mat = StandardMaterial3D.new()
	_tv_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	_tv_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	_tv_mat.disable_fog = true
	_tv_mat.albedo_color = Color(0.45, 0.55, 0.8)
	tv.material_override = _tv_mat
	tv.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(tv)

func _quad(st: SurfaceTool, x: float, y: float, zf: float, face: float, w: float, h: float, col: Color) -> void:
	var a := Vector3(x - w * 0.5, y - h * 0.5, zf)
	var b := Vector3(x + w * 0.5, y - h * 0.5, zf)
	var c := Vector3(x + w * 0.5, y + h * 0.5, zf)
	var d := Vector3(x - w * 0.5, y + h * 0.5, zf)
	# (step 10, "Home fits") one-sided, facing out of the house (Godot's front faces wind clockwise): from inside her
	# kitchen the lit pane meant for the street was a glowing panel over the sink, brighter than her open door
	for v in ([a, c, b, a, d, c] if face > 0.0 else [a, b, c, a, c, d]):
		st.set_color(col)
		st.set_normal(Vector3(0, 0, face))
		st.add_vertex(v)

func on_day_part(p: String, _fade_seconds := 0.0) -> void:
	part = p
	var on := p == "evening" or p == "night"
	if glow:
		glow.visible = on
	if tv:
		tv.visible = p == "night"
	for l in lamps:
		(l as HomeLamp).on = on

func _process(dt: float) -> void:
	t += dt
	if tv and tv.visible:
		# a television: the picture cuts every second or two, brightness wanders a little in between
		var cut := floorf(t / 1.3)
		var r := fmod(sin(cut * 12.9898) * 43758.5453, 1.0)
		var k := 0.55 + 0.3 * absf(r) + 0.08 * sin(t * 9.0)
		_tv_mat.albedo_color = Color(0.4, 0.5, 0.85).lerp(Color(0.85, 0.9, 1.0), absf(r) * 0.6) * k
