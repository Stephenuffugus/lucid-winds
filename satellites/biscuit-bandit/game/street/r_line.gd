extends StreetReactor
## 3. The washing line: grab the sheet's corner and pull away; the pegs pop
## and the dog runs off wearing the sheet. Two socks hang higher (a jump).

var sheet: StreetCarry
var socks: Array = []
var pegs := {}                   # carry -> Array[MeshInstance3D]
var line_y := 0.0

var F := Transform3D()           # the line's own frame: it runs along F's z, F's origin on the ground at its middle
var shirt_col := Color(0.95, 0.7, 0.3)

func build() -> void:
	var mid := (StreetWorld.LINE_Z.x + StreetWorld.LINE_Z.y) * 0.5
	var half := (StreetWorld.LINE_Z.y - StreetWorld.LINE_Z.x) * 0.5
	F = frame if placed else Transform3D(Basis(), Vector3(StreetWorld.LINE_X, StreetWorld.PAV, mid))
	var H := StreetWorld.LINE_H
	line_y = F.origin.y + H
	var line := StreetGeo.baked(func(g: StreetGeo):
		g.box(Vector3(0.015, 0.015, half * 2.0), F * Vector3(0, H, 0), Color(0.92, 0.92, 0.9), false, F.basis)
		# a shirt that stays (it is buttoned on)
		var sp := Vector3(0, H, 15.6 - mid)
		g.box(Vector3(0.02, 0.5, 0.55), F * (sp + Vector3(0, -0.27, 0)), shirt_col, false, F.basis)
		g.box(Vector3(0.02, 0.14, 0.95), F * (sp + Vector3(0, -0.08, 0)), shirt_col, false, F.basis)
		if placed:
			# its own posts (the street's are part of the block)
			for z in [-half - 0.05, half + 0.05]:
				g.cyl(0.04, H + 0.2, F * Vector3(0, (H + 0.2) * 0.5, z), Color(0.86, 0.84, 0.8), -1.0, 6))
	add_child(line)
	var turn := F.basis * Basis(Vector3.UP, PI * 0.5)
	sheet = make_carry("sheet", Transform3D(turn, F * Vector3(0, H, 12.6 - mid)))
	sheet.pegs_popped.connect(_on_pop)
	for z in [10.3, 14.2]:
		socks.append(make_carry("sock", Transform3D(turn, F * Vector3(0, H, z - mid))))
	# pegs: plain Node3Ds that mark where each peg is; one MultiMesh draws them all
	for c in carries:
		var ps: Array = []
		var offs := [-0.42, 0.42] if c.street_kind == "sheet" else [0.0]
		for o in offs:
			var pm := Node3D.new()
			add_child(pm)
			pm.global_position = c.home.origin + F.basis * Vector3(0, 0.0, o)
			ps.append(pm)
		pegs[c] = ps
	var bm := BoxMesh.new()
	bm.size = Vector3(0.03, 0.08, 0.025)
	peg_mm = MultiMesh.new()
	peg_mm.transform_format = MultiMesh.TRANSFORM_3D
	peg_mm.mesh = bm
	peg_mm.instance_count = 4
	var mi := MultiMeshInstance3D.new()
	mi.multimesh = peg_mm
	mi.material_override = Mk.mat(Color(0.85, 0.7, 0.45))
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)
	_draw_pegs()

var peg_mm: MultiMesh
func _draw_pegs() -> void:
	var i := 0
	for c in pegs:
		for pm in pegs[c]:
			var n: Node3D = pm
			peg_mm.set_instance_transform(i, Transform3D(Basis(), n.position) if n.visible else Transform3D(Basis.from_scale(Vector3.ONE * 0.001), Vector3(0, -5, 0)))
			i += 1

func on_taken(it: StreetCarry) -> void:
	if it.street_kind == "sock" and it.times_taken == 1 and _on_line(it):
		_on_pop(it)
		fire("sock", it.home.origin, 6.0, "hey")

func _on_line(it: StreetCarry) -> bool:
	return pegs.has(it) and not (pegs[it] as Array).is_empty() and (pegs[it][0] as Node3D).visible

func _on_pop(it: StreetCarry) -> void:
	street.sfx.play("pop")
	for pm in pegs.get(it, []):
		var m: Node3D = pm
		if not m.visible:
			continue
		m.visible = false
		var bit := Mk.box(self, Vector3(0.03, 0.08, 0.025), Vector3.ZERO, Color(0.85, 0.7, 0.45))
		StreetReactor.fling(self, bit, m.global_position, Vector3(randf_range(-1.5, 1.5), 2.4, randf_range(-1.5, 1.5)), 0.9)
	_draw_pegs()
	if it.street_kind == "sheet":
		fire("sheet", it.home.origin, 12.0, "hey")

## Tests and pictures: the dog takes the sheet and the pegs give.
func poke() -> void:
	if dog.carrying == null and sheet.state == "home":
		dog.grab(sheet)
		sheet._pop_pegs()

func tick(dt: float) -> void:
	since += dt

func tidy() -> void:
	for c in carries:
		if c.state != "carried":
			c.return_home()
			for pm in pegs[c]:
				(pm as Node3D).visible = true
	_draw_pegs()
	dirty = false
	for c in carries:
		if c.state != "home":
			dirty = true

func snapshot() -> Dictionary:
	var s := []
	for c in socks:
		s.append(c.state)
	return {"sheet": sheet.state, "pegged": sheet.pegged, "worn": sheet.worn != null and sheet.worn.visible,
		"sheet_pegs": (pegs[sheet] as Array).filter(func(m): return m.visible).size(), "socks": s}
