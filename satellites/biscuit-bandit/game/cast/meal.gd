class_name CastMeal
extends Node3D
## THE OLD LADY'S MEAL (CAST lane, step 10, brief 116 item 3): her plate on the table by the
## open window, with her supper on it (sausages and mash: food that is fine for a dog). One
## mesh, one draw call. `take()` empties it (the STORY lane hands the sausages to the dog);
## then she REMEMBERS (groups `remembers` + `day_listener`): the plate stays empty until the
## next day's meal. A new day starts when night turns to morning; her meals are at midday
## and evening. Signals `emptied`, `served`.

signal emptied
signal served

const MEAL_PARTS := ["midday", "evening"]
var day := 0
var emptied_day := -1
var part := "evening"
var plate := MeshInstance3D.new()
var food := MeshInstance3D.new()

func _ready() -> void:
	add_to_group("remembers")
	add_to_group("day_listener")
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.roughness = 0.8
	plate.mesh = _plate_mesh()
	plate.material_override = m
	food.mesh = _food_mesh()
	food.material_override = m
	food.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	plate.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(plate)
	add_child(food)
	_show()

func is_full() -> bool:
	return emptied_day < day and part in MEAL_PARTS

## The food goes (to the dog): true if there was any.
func take() -> bool:
	if not is_full():
		return false
	emptied_day = day
	_show()
	emptied.emit()
	return true

func on_day_part(p: String, _fade_seconds: float) -> void:
	var was := is_full()
	if part == "night" and p == "morning":
		day += 1
	part = p
	_show()
	if is_full() and not was:
		served.emit()

func save_state() -> Dictionary:
	return {"day": day, "emptied_day": emptied_day, "part": part}

func load_state(d: Dictionary) -> void:
	day = int(d.get("day", day))
	emptied_day = int(d.get("emptied_day", emptied_day))
	part = str(d.get("part", part))
	_show()

func _show() -> void:
	plate.visible = part in MEAL_PARTS
	food.visible = is_full()

func _plate_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n := 16
	for i in n:
		var a0 := TAU * i / n
		var a1 := TAU * (i + 1) / n
		for r in [[0.0, 0.1, 0.004, 0.004, Color(0.96, 0.95, 0.92)], [0.1, 0.13, 0.004, 0.014, Color(0.9, 0.9, 0.88)]]:
			var p0 := Vector3(cos(a0) * r[0], r[2], sin(a0) * r[0])
			var p1 := Vector3(cos(a1) * r[0], r[2], sin(a1) * r[0])
			var q0 := Vector3(cos(a0) * r[1], r[3], sin(a0) * r[1])
			var q1 := Vector3(cos(a1) * r[1], r[3], sin(a1) * r[1])
			for v in [p0, q1, q0, p0, p1, q1]:
				st.set_color(r[4])
				st.set_normal(Vector3.UP)
				st.add_vertex(v)
	# a blue rim line
	for i in n:
		var a0 := TAU * i / n
		var a1 := TAU * (i + 1) / n
		var r0 := 0.118
		var r1 := 0.124
		for v in [Vector3(cos(a0) * r0, 0.0125, sin(a0) * r0), Vector3(cos(a1) * r1, 0.0135, sin(a1) * r1), Vector3(cos(a0) * r1, 0.0135, sin(a0) * r1),
				Vector3(cos(a0) * r0, 0.0125, sin(a0) * r0), Vector3(cos(a1) * r0, 0.0125, sin(a1) * r0), Vector3(cos(a1) * r1, 0.0135, sin(a1) * r1)]:
			st.set_color(Color(0.3, 0.45, 0.75))
			st.set_normal(Vector3.UP)
			st.add_vertex(v)
	return st.commit()

func _food_mesh() -> ArrayMesh:
	# three sausages and a heap of mash with a pat of butter
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for k in 3:
		var c := Vector3(-0.03 + k * 0.03, 0.022, -0.035 + k * 0.012)
		_capsule(st, c, Basis(Vector3.UP, 0.5 + k * 0.15), 0.016, 0.06, Color(0.62, 0.3, 0.18))
	_dome(st, Vector3(0.035, 0.006, 0.04), 0.045, 0.035, Color(0.95, 0.9, 0.72))
	_dome(st, Vector3(0.04, 0.038, 0.04), 0.012, 0.008, Color(1.0, 0.86, 0.35))
	return st.commit()

func _capsule(st: SurfaceTool, c: Vector3, b: Basis, r: float, l: float, col: Color) -> void:
	var seg := 8
	var rings := 6
	for j in rings:
		for i in seg:
			var pts := []
			for dj in [0, 1]:
				for di in [0, 1]:
					var u := float(j + dj) / rings
					var a := TAU * float(i + di) / seg
					var x := (u - 0.5) * l
					var rr := r * sqrt(maxf(0.0, 1.0 - pow(2.0 * u - 1.0, 8.0)))
					pts.append(c + b * Vector3(x, cos(a) * rr, sin(a) * rr))
			for v in [pts[0], pts[1], pts[3], pts[0], pts[3], pts[2]]:
				st.set_color(col.lightened(0.15 * float(v.y > c.y)))
				st.set_normal((v - c).normalized())
				st.add_vertex(v)

func _dome(st: SurfaceTool, c: Vector3, r: float, h: float, col: Color) -> void:
	var seg := 10
	for i in seg:
		var a0 := TAU * i / seg
		var a1 := TAU * (i + 1) / seg
		var top := c + Vector3(0, h, 0)
		for v in [top, c + Vector3(cos(a1) * r, 0, sin(a1) * r), c + Vector3(cos(a0) * r, 0, sin(a0) * r)]:
			st.set_color(col)
			st.set_normal((v - c + Vector3(0, r, 0)).normalized())
			st.add_vertex(v)
