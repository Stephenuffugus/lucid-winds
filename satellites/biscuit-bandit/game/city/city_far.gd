class_name CityFar
extends RefCounted
## WHAT IS SEEN AND NOT BUILT. Always there, each ONE mesh (one draw call):
## - `skyline`: the city past the shells, towers as a few flat shapes against the sky
##   (a front, one side and a top each), under 300 triangles for the whole ring.
## - `shells`: the next blocks round the chunk, real boxes with the window pattern, so
##   the end of the street meets the city through buildings, not through cardboard.
## - `self_body` / `self_top`: the street chunk's own buildings as plain boxes, shown
##   only while that chunk is not built (from the roof, the boat, the island).
##   `self_top` is the tower's top 20 m (hidden too while the roof is built).
## - `statue` (under 300 triangles) and `island`: the island and her far shape across the water.

const SKY_CAP := 300
const STATUE_CAP := 300
const VIEW_C := Vector3(40, 0, 0)          # between the street and the island: far shapes face here

static func _mi(name: String, mesh: ArrayMesh, parent: Node3D) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = name
	mi.mesh = mesh
	mi.material_override = CityGeo.city_mat()
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(mi)
	return mi

static func tris_of(mi: MeshInstance3D) -> int:
	var t := 0
	for s in mi.mesh.get_surface_count():
		var arr := mi.mesh.surface_get_arrays(s)
		var ix = arr[Mesh.ARRAY_INDEX]
		t += (ix as PackedInt32Array).size() / 3 if ix != null and (ix as PackedInt32Array).size() > 0 else (arr[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
	return t

## The skyline: four groups of towers on the land round the bay (west, north, south, and the
## two shores across the water). Each tower: a front facing the view centre, a side, a top.
static func skyline(parent: Node3D) -> MeshInstance3D:
	var g := CityGeo.new()
	g.begin("sky")
	var rng := RandomNumberGenerator.new()
	rng.seed = 51
	var groups := [
		# [centre, spread x, spread z, count, height lo, hi]
		[Vector3(-330, 0, 0), 90.0, 260.0, 14, 40.0, 150.0],
		[Vector3(-120, 0, -280), 200.0, 70.0, 10, 35.0, 120.0],
		[Vector3(-120, 0, 280), 200.0, 70.0, 10, 35.0, 110.0],
		[Vector3(250, 0, -250), 120.0, 60.0, 7, 30.0, 90.0],
		[Vector3(250, 0, 250), 120.0, 60.0, 7, 25.0, 80.0],
	]
	var cols := [Color(0.34, 0.4, 0.5, CityGeo.A_OFFICE), Color(0.42, 0.42, 0.46, CityGeo.A_OFFICE), Color(0.28, 0.36, 0.5, CityGeo.A_GLASS), Color(0.46, 0.38, 0.34, CityGeo.A_FLATS)]
	var made := 0
	for gr in groups:
		for k in int(gr[3]):
			var p: Vector3 = gr[0] + Vector3(rng.randf_range(-gr[1], gr[1]), 0, rng.randf_range(-gr[2], gr[2]))
			var h := rng.randf_range(gr[4], gr[5]) * (1.0 if rng.randf() < 0.7 else 0.6)
			var w := rng.randf_range(14.0, 34.0)
			var d := w * rng.randf_range(0.6, 1.0)
			var to := (VIEW_C - p)
			to.y = 0
			var f := to.normalized()
			var s := Vector3(f.z, 0, -f.x)
			if rng.randf() < 0.5:
				s = -s
			var col: Color = cols[rng.randi() % cols.size()]
			col = Color(col.r * rng.randf_range(0.92, 1.05), col.g * rng.randf_range(0.92, 1.05), col.b * rng.randf_range(0.95, 1.05), col.a)
			# the front (facing the view), the side, the top
			var fl := p + f * d * 0.5 - s * w * 0.5
			var fr := p + f * d * 0.5 + s * w * 0.5
			var br := p - f * d * 0.5 + s * w * 0.5
			var bl := p - f * d * 0.5 - s * w * 0.5
			var up := Vector3(0, h, 0)
			g.quad(fl, fr, fr + up, fl + up, col)
			g.quad(fr, br, br + up, fr + up, col.darkened(0.12))
			g.quad(fl + up, fr + up, br + up, bl + up, col.darkened(0.05))
			made += 1
	var mi := _mi("Skyline", g.one_mesh(), parent)
	mi.set_meta("towers", made)
	return mi

## The shells: the blocks round the chunk, two to four buildings a block, each a box with the
## window pattern, a band of shop colour at the bottom and a cornice. The avenue goes on west
## between them, the cross street north (to a little square of trees) and south.
static var shell_boxes: Array = []     # [x0, z0, x1, z1, h] of every shell building (the roof's clutter sits on them)
static func shells(parent: Node3D) -> MeshInstance3D:
	shell_boxes = []
	var g := CityGeo.new()
	g.begin("shells")
	var rng := RandomNumberGenerator.new()
	rng.seed = 77
	var blocks := [
		Rect2(-110, -70, 58, 59), Rect2(-110, 11, 58, 59),          # west of the hoarding, either side of the avenue
		Rect2(-47.5, -95, 25.5, 62), Rect2(-6, -95, 41, 62),          # north, either side of the cross street (behind the square)
		Rect2(-47.5, 33, 25.5, 62), Rect2(-6, 33, 41, 62),            # south
		Rect2(-110, -150, 58, 70), Rect2(-110, 80, 58, 70),
		Rect2(0, -170, 47.5, 60), Rect2(0, 110, 47.5, 60),            # along the shore north and south
		Rect2(-170, -60, 50, 50), Rect2(-170, 10, 50, 50),
	]
	var cols := [Color(0.62, 0.36, 0.3, CityGeo.A_FLATS), Color(0.78, 0.72, 0.62, CityGeo.A_OFFICE), Color(0.5, 0.6, 0.7, CityGeo.A_GLASS),
		Color(0.84, 0.78, 0.62, CityGeo.A_FLATS), Color(0.66, 0.62, 0.58, CityGeo.A_OFFICE), Color(0.55, 0.42, 0.36, CityGeo.A_FLATS)]
	var shop_cols := [Color(0.3, 0.42, 0.36), Color(0.6, 0.3, 0.25), Color(0.3, 0.36, 0.5), Color(0.55, 0.5, 0.42)]
	for b in blocks:
		var r: Rect2 = b
		# the square of trees north of the railing: no buildings in its front half
		var n := 2 if r.size.x < 30 else 3
		for k in n:
			var x0 := r.position.x + r.size.x * k / n + 0.5
			var x1 := r.position.x + r.size.x * (k + 1) / n - 0.5
			var z0 := r.position.y + 0.5
			var z1 := r.end.y - 0.5
			if r.position.y < -40 and r.position.y > -100 and r.end.y > -35:
				z1 = -48.0              # behind the little square north of the railing
			var h := 4.5 + 3.2 * rng.randi_range(5, 22)
			shell_boxes.append([x0, z0, x1, z1, h])
			var c: Color = cols[rng.randi() % cols.size()]
			g.slab(Vector3(x0, 0.0, z0), Vector3(x1, 4.5, z1), shop_cols[rng.randi() % shop_cols.size()])
			g.slab(Vector3(x0, 4.5, z0), Vector3(x1, h, z1), c)
			g.slab(Vector3(x0 - 0.3, h, z0 - 0.3), Vector3(x1 + 0.3, h + 0.5, z1 + 0.3), Color(0.82, 0.78, 0.7))
			g.slab(Vector3(x0 - 0.2, 4.2, z0 - 0.2), Vector3(x1 + 0.2, 4.6, z1 + 0.2), Color(0.82, 0.78, 0.7))
	# the little square north of the railing: four round trees on a lawn
	g.slab(Vector3(-22, 0.0, -48), Vector3(-6, 0.1, -29), Color(0.32, 0.48, 0.26))
	for p: Vector3 in [Vector3(-19, 0, -33), Vector3(-9, 0, -33), Vector3(-19, 0, -43), Vector3(-9, 0, -43)]:
		g.rod(p, p + Vector3(0, 3.0, 0), 0.2, Color(0.4, 0.3, 0.22), 5)
		g.sph(2.6, p + Vector3(0, 4.6, 0), Color(0.3, 0.5, 0.25), Vector3(1, 0.9, 1), 7, 4)
	# a crane over the building site behind the west hoarding (a lattice of thin beams)
	var cb := Vector3(-80, 0, -34)          # (5 Dec: off the avenue's axis; its mast read as a pole through the bridge)
	g.box(Vector3(1.6, 62, 1.6), cb + Vector3(0, 31, 0), Color(0.95, 0.75, 0.2))
	g.beam(cb + Vector3(-12, 62, 0), cb + Vector3(34, 62, 0), 1.2, 1.4, Color(0.95, 0.75, 0.2))
	g.box(Vector3(3, 2.5, 3), cb + Vector3(-9, 60.5, 0), Color(0.6, 0.6, 0.62))
	g.rod(cb + Vector3(24, 62, 0), cb + Vector3(24, 38, 0), 0.06, C_CABLE, 4)
	g.box(Vector3(2.5, 1.0, 1.2), cb + Vector3(24, 37.5, 0), Color(0.5, 0.3, 0.2))
	var mi := _mi("Shells", g.one_mesh(), parent)
	return mi
const C_CABLE := Color(0.2, 0.2, 0.2)

## The street chunk's own buildings as boxes (no street detail): seen while that chunk is not built.
static func self_far(parent: Node3D) -> Array:
	var g := CityGeo.new()
	var cut := CityStreet.roof_y() - 20.0
	g.begin("body")
	# the streets as flat strips, the quay, the water's edge
	g.slab(Vector3(CityStreet.X0, -0.3, -CityStreet.AV), Vector3(CityStreet.QX, 0.0, CityStreet.AV), CityStreet.C_ROAD)
	g.slab(Vector3(CityStreet.CX.x, -0.3, CityStreet.Z0), Vector3(CityStreet.CX.y, 0.0, CityStreet.Z1), CityStreet.C_ROAD)
	for z: Array in [[-CityStreet.AV_P, -CityStreet.AV], [CityStreet.AV, CityStreet.AV_P]]:
		g.slab(Vector3(CityStreet.X0, 0.0, z[0]), Vector3(CityStreet.QX, CityStreet.PAV, z[1]), CityStreet.C_PAV)
	g.slab(Vector3(CityStreet.QX, -0.3, CityStreet.Z0), Vector3(CityStreet.X1, CityStreet.PAV, CityStreet.Z1), CityStreet.C_QUAY)
	g.slab(Vector3(CityStreet.X1 - 0.6, CityStreet.WATER_Y - 2.0, CityStreet.Z0), Vector3(CityStreet.X1, CityStreet.PAV, CityStreet.Z1), CityStreet.C_QUAY.darkened(0.25))
	for b in CityStreet.BUILDINGS:
		var r: Rect2 = b.r
		g.slab(Vector3(r.position.x, 0.0, r.position.y), Vector3(r.end.x, CityStreet.GF, r.end.y), b.base)
		# the shops' colours as a band where the awnings are
		g.slab(Vector3(r.position.x - 1.2, 2.4, r.position.y - 1.2), Vector3(r.end.x + 1.2, 3.0, r.end.y + 1.2), Color(0.75, 0.42, 0.32))
		var tiers: Array = (b.tiers as Array).duplicate()
		tiers.append([int(b.fl), 0.0])
		var y0 := CityStreet.GF
		var inset := 0.0
		for t in tiers:
			var y1: float = CityStreet.GF + CityStreet.FL * (int(t[0]) - 1)
			var rr := r.grow(-inset)
			if b.id == "tower" and y1 > cut:
				g.slab(Vector3(rr.position.x, y0, rr.position.y), Vector3(rr.end.x, cut, rr.end.y), b.col)
				break
			g.slab(Vector3(rr.position.x, y0, rr.position.y), Vector3(rr.end.x, y1, rr.end.y), b.col)
			g.slab(Vector3(rr.position.x - 0.25, y1, rr.position.y - 0.25), Vector3(rr.end.x + 0.25, y1 + 0.45, rr.end.y + 0.25), Color(0.84, 0.8, 0.72))
			y0 = y1 + 0.45
			inset = float(t[1])
	# the avenue's trees as round blobs
	for zs: float in [-1.0, 1.0]:
		var x := CityStreet.X0 + 13.5
		while x < CityStreet.QX - 1.0:
			if absf(x + 14.0) > 7.0:
				g.sph(1.5, Vector3(x, 4.6, zs * (CityStreet.AV + 1.2)), CityStreet.C_LEAF, Vector3(1, 0.9, 1), 6, 3)
			x += 15.0
	var body := _mi("SelfFarBody", g.one_mesh(), parent)
	var t := CityGeo.new()
	t.begin("top")
	var top := CityStreet.TOP
	t.slab(Vector3(top.position.x, cut, top.position.y), Vector3(top.end.x, CityStreet.roof_y() - 0.45, top.end.y), CityStreet.BUILDINGS[5].col)
	t.slab(Vector3(top.position.x - 0.25, CityStreet.roof_y() - 0.45, top.position.y - 0.25), Vector3(top.end.x + 0.25, CityStreet.roof_y(), top.end.y + 0.25), Color(0.84, 0.8, 0.72))
	var cc := Vector3(CityStreet.LIFT.get_center().x, CityStreet.roof_y(), CityStreet.LIFT.get_center().y - 0.2)
	t.slab(cc + Vector3(-2.1, 0, -1.9), cc + Vector3(2.1, 3.4, 1.9), Color(0.82, 0.78, 0.7))
	t.rod(cc + Vector3(0, 3.4, 0), cc + Vector3(0, 15.0, 0), 0.2, Color(0.9, 0.9, 0.9), 5, 0.25)
	var topm := _mi("SelfFarTop", t.one_mesh(), parent)
	return [body, topm]

## Her far shape (under 300 triangles): the star base, the pedestal, the robe, the raised arm and
## its torch, the head, a crown of seven rays, the tablet. And the island under her (apart).
static func statue_far(parent: Node3D, where: Vector3, yaw: float) -> Array:
	var at := Vector3.ZERO           # built at her origin, the mesh scaled to her size where she stands
	var g := CityGeo.new()
	g.begin("statue")
	var rot := Basis.from_euler(Vector3(0, yaw, 0))
	var stone := Color(0.72, 0.68, 0.6)
	var cu := CityStatue.C_COPPER
	# the star base: an eleven-pointed star, one prism
	var pts := PackedVector2Array()
	for k in 22:
		var a := TAU * k / 22.0
		var rr := 10.5 if k % 2 == 0 else 7.6
		pts.append(Vector2(cos(a) * rr, sin(a) * rr))
	g.prism(pts, at, 0.0, CityStatue.BASE_H, stone.darkened(0.1), stone, rot)
	# the pedestal: a tapered block (a box and a cap)
	var py := CityStatue.BASE_H
	g.box(Vector3(5.6, CityStatue.PED_H * 0.8, 5.6), at + Vector3(0, py + CityStatue.PED_H * 0.4, 0), stone, rot)
	g.box(Vector3(4.6, CityStatue.PED_H * 0.2, 4.6), at + Vector3(0, py + CityStatue.PED_H * 0.9, 0), stone.lightened(0.05), rot)
	var fy := py + CityStatue.PED_H
	# the robe: an eight-sided cone, the shoulders, the head
	g.cyl(1.55, 6.4, at + Vector3(0, fy, 0), cu, 0.5, 8, rot)
	g.sph(0.62, at + Vector3(0, fy + 6.9, 0), cu, Vector3(1, 1.15, 1), 6, 3)
	# the raised right arm and the torch (her right is +x in her own frame, she faces -z)
	var sh := at + rot * Vector3(0.75, fy + 6.1, 0)
	var hand := at + rot * Vector3(1.15, fy + 9.6, 0.1)
	g.beam(sh, hand, 0.45, 0.45, cu)
	g.beam(hand, hand + Vector3(0, 1.0, 0), 0.32, 0.32, cu)
	g.sph(0.42, hand + Vector3(0, 1.3, 0), CityStatue.C_FLAME, Vector3(1, 1.4, 1), 6, 3)
	# the tablet in the left arm
	g.box(Vector3(0.35, 1.7, 1.0), at + rot * Vector3(-1.0, fy + 4.6, -0.4), cu.darkened(0.08), rot * Basis.from_euler(Vector3(0.25, 0, 0.15)))
	# the crown's seven rays
	var hc := at + Vector3(0, fy + 7.15, 0)
	for k in 7:
		var a := -PI * 0.5 + (k - 3) * 0.36
		var d := rot * Vector3(sin(a) * 0.8, 0.55, -cos(a) * 0.8 * -1.0)
		g.tri(hc + rot * Vector3(sin(a) * 0.5 - 0.08, 0, cos(a) * 0.5), hc + rot * Vector3(sin(a) * 0.5 + 0.08, 0, cos(a) * 0.5), hc + d * 1.4, cu.lightened(0.1))
	var st := CityStatue.place(_mi("StatueFar", g.one_mesh(), parent), where)
	return [st, torch_glow(parent, CityStatue.torch_point(where, yaw))]

## The torch's own warm light: a soft glow round the flame, seen from everywhere (2 triangles, 1 draw).
static func torch_glow(parent: Node3D, p: Vector3) -> MeshInstance3D:
	var q := QuadMesh.new()
	q.size = Vector2(6.0, 6.0)
	var mi := MeshInstance3D.new()
	mi.name = "TorchGlow"
	mi.mesh = q
	var sm := ShaderMaterial.new()
	var sh := Shader.new()
	sh.code = GLOW
	sm.shader = sh
	mi.material_override = sm
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(mi)
	mi.position = p
	return mi

const GLOW := """
shader_type spatial;
render_mode blend_add, unshaded, depth_draw_never, cull_disabled, fog_disabled;
void vertex() {
	MODELVIEW_MATRIX = VIEW_MATRIX * mat4(INV_VIEW_MATRIX[0], INV_VIEW_MATRIX[1], INV_VIEW_MATRIX[2], MODEL_MATRIX[3]);
}
void fragment() {
	float r = length(UV - vec2(0.5)) * 2.0;
	float k = clamp(1.0 - r, 0.0, 1.0);
	k = k * k * (0.6 + 0.4 * sin(TIME * 2.3) * 0.15 + 0.4);
	ALBEDO = vec3(1.0, 0.72, 0.32) * k * 1.4;
}
"""



## The island far: a lawn on a sea wall, a few round trees, the landing stage.
static func island_far(parent: Node3D) -> MeshInstance3D:
	var g := CityGeo.new()
	g.begin("isl")
	var I := CityIsland.GROUND
	g.slab(Vector3(I.position.x, CityStreet.WATER_Y - 1.5, I.position.y), Vector3(I.end.x, CityIsland.PAV, I.end.y), Color(0.6, 0.58, 0.54))
	g.slab(Vector3(I.position.x + 0.6, CityIsland.PAV, I.position.y + 0.6), Vector3(I.end.x - 0.6, CityIsland.PAV + 0.02, I.end.y - 0.6), Color(0.36, 0.55, 0.3))
	for p in CityIsland.TREES:
		g.sph(2.2, p + Vector3(0, 3.6, 0), Color(0.3, 0.5, 0.26), Vector3(1, 0.9, 1), 6, 3)
	g.slab(Vector3(CityIsland.STAGE.position.x, CityIsland.PAV - 0.3, CityIsland.STAGE.position.y), Vector3(CityIsland.STAGE.end.x, CityIsland.PAV, CityIsland.STAGE.end.y), Color(0.55, 0.42, 0.3))
	return _mi("IslandFar", g.one_mesh(), parent)
