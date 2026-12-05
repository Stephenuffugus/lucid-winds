class_name CityStatue
extends RefCounted
## THE STATUE OF LIBERTY, by her look, at toy scale (the young designer named her).
## Built from turned and boxed shapes into a few meshes, in parts small enough to
## build one a frame while the ferry crosses. Her own frame: she faces -z, her
## right hand is +x, her feet at y = 0 on top of the pedestal.

const BASE_H := 2.4          # the star-shaped base
const PED_H := 8.0           # the stone pedestal
const FIG_H := 10.6          # the figure, heel to the torch's flame
const C_COPPER := Color(0.27, 0.6, 0.49)         # verdigris: the weathered green of copper (5 Dec: was greyer)
const C_COPPER_D := Color(0.19, 0.47, 0.38)
const C_COPPER_L := Color(0.42, 0.74, 0.6)
## Her size (5 Dec second shift: "small and pale in every frame"): every part is built at her own
## origin and its mesh scaled by S where she stands. 21 m x 1.8 = 37.8 m.
const S := 1.8
const C_FLAME := Color(0.95, 0.75, 0.3, 0.4)
const C_STONE := Color(0.74, 0.7, 0.62)
const C_STONE_D := Color(0.6, 0.57, 0.5)
const PARTS := ["base", "pedestal", "robe", "upper", "arms", "head"]

static func height() -> float:
	return (BASE_H + PED_H + FIG_H) * S

## A part's mesh (built at the origin) set where she stands, at her size.
static func place(mi: MeshInstance3D, at: Vector3) -> MeshInstance3D:
	if mi:
		mi.position = at
		mi.scale = Vector3.ONE * S
	return mi

## Where the torch's flame is (world).
static func torch_point(at: Vector3, yaw: float) -> Vector3:
	return at + Basis.from_euler(Vector3(0, yaw, 0)) * Vector3(1.15, BASE_H + PED_H + 10.9, 0.1) * S

static func build_part(g: CityGeo, part: String, at: Vector3, yaw: float, grey: bool) -> void:
	var rot := Basis.from_euler(Vector3(0, yaw, 0))
	g.begin("statue|" + part)
	if grey:
		_grey(g, part, at, rot)
	else:
		_real(g, part, at, rot)
	g.end()

## Step 4: grey boxes first.
static func _grey(g: CityGeo, part: String, at: Vector3, rot: Basis) -> void:
	var c := Color(0.6, 0.6, 0.62)
	var fy := BASE_H + PED_H
	match part:
		"base": g.box(Vector3(20, BASE_H, 20), at + Vector3(0, BASE_H * 0.5, 0), c, rot)
		"pedestal": g.box(Vector3(6, PED_H, 6), at + Vector3(0, BASE_H + PED_H * 0.5, 0), c.lightened(0.1), rot)
		"robe": g.box(Vector3(2.6, 6.5, 2.2), at + Vector3(0, fy + 3.25, 0), c.darkened(0.1), rot)
		"upper": g.box(Vector3(1.2, 1.2, 1.2), at + Vector3(0, fy + 7.1, 0), c, rot)
		"arms": g.box(Vector3(0.6, 4.0, 0.6), at + rot * Vector3(1.1, fy + 8.6, 0), c, rot)
		"head": g.box(Vector3(0.5, 0.5, 0.5), at + rot * Vector3(1.1, fy + 10.9, 0), Color(0.95, 0.8, 0.3), rot)

## Her by her look: a robed woman, the right arm raised high with a torch, a tablet held in the left
## arm, a crown of seven rays, weathered copper green, on a stone pedestal on a star-shaped base.
static func _real(g: CityGeo, part: String, at: Vector3, rot: Basis) -> void:
	var F := func(x: float, y: float, z: float) -> Vector3: return at + rot * Vector3(x, y, z)
	var fy := BASE_H + PED_H
	match part:
		"base":
			# an eleven-pointed star of stone walls, a doorway facing the lawn, a band along its top
			var pts := PackedVector2Array()
			for k in 22:
				var a := TAU * k / 22.0 + PI * 0.5
				var rr := 10.5 if k % 2 == 0 else 7.4
				pts.append(Vector2(cos(a) * rr, sin(a) * rr))
			g.prism(pts, at, 0.0, BASE_H, C_STONE_D, C_STONE.darkened(0.04), rot)
			var pts2 := PackedVector2Array()
			for p in pts:
				pts2.append(p * 1.015)
			for k in 22:
				var a2 := pts2[k]
				var b2 := pts2[(k + 1) % 22]
				g.quad(F.call(a2.x, BASE_H - 0.35, a2.y), F.call(b2.x, BASE_H - 0.35, b2.y), F.call(b2.x, BASE_H - 0.15, b2.y), F.call(a2.x, BASE_H - 0.15, a2.y), C_STONE.lightened(0.06))
			g.box(Vector3(1.3, 1.9, 0.2), F.call(0.0, 0.95, -10.45), Color(0.25, 0.22, 0.2), rot)
			g.box(Vector3(1.6, 0.2, 0.3), F.call(0.0, 2.0, -10.45), C_STONE.lightened(0.08), rot)
		"pedestal":
			var y0 := BASE_H
			var st := C_STONE
			g.box(Vector3(6.8, 1.2, 6.8), F.call(0, y0 + 0.6, 0), st.darkened(0.06), rot)
			g.box(Vector3(5.6, 4.4, 5.6), F.call(0, y0 + 3.4, 0), st, rot)
			for sx: float in [-1.0, 1.0]:
				for sz: float in [-1.0, 1.0]:
					g.box(Vector3(1.0, 4.4, 1.0), F.call(sx * 2.55, y0 + 3.4, sz * 2.55), st.lightened(0.06), rot)
			# on each face a sunk panel and a loggia of three dark openings with columns
			for k in 4:
				var fr := rot * Basis.from_euler(Vector3(0, k * PI * 0.5, 0))
				var Q := func(x: float, y: float, z: float) -> Vector3: return at + fr * Vector3(x, y, z)
				g.box(Vector3(3.0, 2.0, 0.1), Q.call(0, y0 + 2.6, -2.82), st.darkened(0.1), fr)
				for c in 3:
					g.box(Vector3(0.62, 0.95, 0.1), Q.call(-1.0 + c * 1.0, y0 + 4.75, -2.83), Color(0.22, 0.2, 0.19), fr)
				for c in 4:
					g.box(Vector3(0.14, 1.05, 0.14), Q.call(-1.5 + c * 1.0, y0 + 4.75, -2.85), st.lightened(0.1), fr)
				# a round shield on the attic
				g.cyl(0.55, 0.12, Q.call(0, y0 + 6.9, -2.55), st.lightened(0.04), 1.0, 12, fr * Basis.from_euler(Vector3(PI * 0.5, 0, 0)))
			g.box(Vector3(6.3, 0.45, 6.3), F.call(0, y0 + 5.82, 0), st.lightened(0.05), rot)
			g.box(Vector3(5.0, 1.6, 5.0), F.call(0, y0 + 6.85, 0), st, rot)
			g.box(Vector3(5.5, 0.4, 5.5), F.call(0, y0 + 7.8, 0), st.lightened(0.07), rot)
		"robe":
			# the gown falling in folds to the feet, her left foot stepping out from under the hem
			var prof := [[1.22, 0.0], [1.18, 0.25], [1.08, 1.2], [0.98, 2.4], [0.9, 3.4], [0.84, 4.1], [0.86, 4.7], [0.92, 5.3], [0.9, 5.8], [0.78, 6.15], [0.5, 6.4], [0.24, 6.55]]
			var cols := []
			for r in prof.size():
				cols.append(C_COPPER.darkened(0.05 * (r % 2)).lightened(0.03 * float(r) / prof.size()))
			g.lathe(F.call(0, fy, 0), prof, 36, cols, rot, 0.78, func(a: float, r: int) -> float: return (0.07 * sin(a * 11.0) + 0.03 * sin(a * 23.0)) * clampf(1.0 - r / 7.0, 0.0, 1.0))
			g.box(Vector3(0.36, 0.22, 0.7), F.call(-0.38, fy + 0.11, -1.05), C_COPPER_D, rot)
			g.box(Vector3(0.36, 0.22, 0.6), F.call(0.36, fy + 0.11, -0.95), C_COPPER_D, rot * Basis.from_euler(Vector3(0, -0.15, 0)))
			# broken chain at her feet (a few links)
			for k in 4:
				g.cyl(0.12, 0.08, F.call(-0.9 + k * 0.22, fy + 0.02, -1.35 + (k % 2) * 0.06), C_COPPER_D, 1.0, 8, rot * Basis.from_euler(Vector3(PI * 0.5 * (k % 2), 0, 0)))
		"upper":
			# shoulders, neck, the cloak drawn diagonally from her left shoulder across to her right hip
			g.sph(0.82, F.call(0, fy + 6.0, 0.0), C_COPPER, Vector3(1.05, 0.42, 0.72), 14, 6, rot)
			g.cyl(0.3, 0.55, F.call(0, fy + 6.2, 0.02), C_COPPER, 0.92, 12, rot)
			# the cloak: rounded folds drawn diagonally across her front from the left shoulder to the right hip,
			# lying on the robe (each fold a soft rod, not a board), and a fall of cloth from her left forearm
			for k in 4:
				var t := k / 3.0
				var a: Vector3 = F.call(-0.7 + 0.25 * t, fy + 5.95 - 0.35 * t, -0.5 - 0.06 * t)
				var b: Vector3 = F.call(0.55 + 0.25 * t, fy + 3.6 - 0.45 * t, -0.66 - 0.04 * t)
				g.rod(a, b, 0.15 - 0.02 * t, C_COPPER_L.darkened(0.1 * (k % 2)), 8)
			g.rod(F.call(-1.0, fy + 4.6, -0.15), F.call(-0.95, fy + 2.3, -0.1), 0.32, C_COPPER_L.darkened(0.06), 10, 0.55)
			g.rod(F.call(-0.98, fy + 4.4, 0.12), F.call(-0.9, fy + 2.6, 0.18), 0.22, C_COPPER_D, 8, 0.6)
			# the left arm, bent, holding the tablet against her side
			g.rod(F.call(-0.86, fy + 6.0, 0.0), F.call(-1.02, fy + 4.75, 0.05), 0.24, C_COPPER, 10)
			g.rod(F.call(-1.02, fy + 4.75, 0.05), F.call(-0.95, fy + 4.55, -0.55), 0.2, C_COPPER, 10)
			g.sph(0.2, F.call(-0.95, fy + 4.5, -0.62), C_COPPER, Vector3(1, 1.1, 1), 8, 4, rot)
			# the tablet: a keystone slab, upright, its top leaning back into her arm
			var tr := rot * Basis.from_euler(Vector3(0.22, 0.25, -0.1))
			g.box(Vector3(0.16, 1.75, 1.0), F.call(-1.16, fy + 5.15, -0.42), C_COPPER_D.lightened(0.06), tr)
			g.box(Vector3(0.18, 0.08, 1.02), F.call(-1.13, fy + 5.95, -0.27), C_COPPER_L, tr)
		"arms":
			# the right arm raised high, the sleeve fallen to the shoulder in folds, the hand round the torch
			var sh := Vector3(0.82, fy + 6.05, 0.0)
			var el := Vector3(1.02, fy + 7.65, -0.08)
			var wr := Vector3(1.1, fy + 9.05, -0.02)
			g.rod(F.call(sh.x, sh.y, sh.z), F.call(el.x, el.y, el.z), 0.27, C_COPPER, 10, 0.9)
			g.rod(F.call(el.x, el.y, el.z), F.call(wr.x, wr.y, wr.z), 0.22, C_COPPER, 10, 0.85)
			g.rod(F.call(sh.x - 0.05, sh.y - 0.2, sh.z), F.call(sh.x + 0.12, sh.y + 0.75, sh.z - 0.05), 0.46, C_COPPER_L.darkened(0.06), 12, 0.65)
			g.sph(0.24, F.call(wr.x, wr.y + 0.1, wr.z), C_COPPER, Vector3(1, 1.15, 0.9), 8, 4, rot)
			for f in 4:
				g.rod(F.call(wr.x - 0.12, wr.y + 0.02 + f * 0.09, wr.z - 0.15), F.call(wr.x + 0.1, wr.y + 0.02 + f * 0.09, wr.z - 0.17), 0.05, C_COPPER, 6)
			# the torch: a ribbed handle, a cup with a balcony rim, the gilded flame
			var tb := wr + Vector3(0.02, -0.25, 0)
			g.rod(F.call(tb.x, tb.y, tb.z), F.call(tb.x, tb.y + 1.05, tb.z), 0.13, C_COPPER, 10, 1.25)
			for k in 3:
				g.cyl(0.17 + k * 0.01, 0.06, F.call(tb.x, tb.y + 0.3 + k * 0.28, tb.z), C_COPPER_L, 1.0, 10, rot)
			var cup := [[0.17, 0.0], [0.26, 0.18], [0.4, 0.34], [0.44, 0.4]]
			g.lathe(F.call(tb.x, tb.y + 1.05, tb.z), cup, 14, C_COPPER, rot)
			g.cyl(0.5, 0.08, F.call(tb.x, tb.y + 1.4, tb.z), C_COPPER_L, 1.0, 16, rot)
			var flame := [[0.34, 0.0], [0.4, 0.15], [0.36, 0.32], [0.24, 0.5], [0.1, 0.66], [0.0, 0.78]]
			g.lathe(F.call(tb.x, tb.y + 1.45, tb.z), flame, 12, C_FLAME, rot, 1.0, func(a: float, r: int) -> float: return 0.12 * sin(a * 3.0 + r) if r > 1 else 0.0)
		"head":
			var hc := Vector3(0, fy + 7.15, -0.05)
			# the head, the hair waving out under the crown, a knot at the back
			g.sph(0.52, F.call(hc.x, hc.y, hc.z), C_COPPER, Vector3(0.9, 1.12, 1.0), 14, 8, rot)
			g.sph(0.5, F.call(hc.x, hc.y + 0.12, hc.z + 0.14), C_COPPER_D, Vector3(1.0, 0.9, 0.95), 12, 6, rot)
			g.sph(0.3, F.call(hc.x, hc.y - 0.05, hc.z + 0.52), C_COPPER_D, Vector3(1, 0.9, 0.8), 8, 4, rot)
			for sx: float in [-1.0, 1.0]:
				g.sph(0.2, F.call(sx * 0.42, hc.y - 0.12, hc.z + 0.05), C_COPPER_D, Vector3(0.7, 1.3, 1.0), 8, 4, rot)
			# her face: a straight nose, a brow, lips, a firm chin (she looks out over the water)
			g.box(Vector3(0.12, 0.3, 0.16), F.call(0, hc.y - 0.02, hc.z - 0.5), C_COPPER_L, rot * Basis.from_euler(Vector3(-0.25, 0, 0)))
			g.box(Vector3(0.6, 0.07, 0.1), F.call(0, hc.y + 0.15, hc.z - 0.45), C_COPPER_D, rot)
			g.box(Vector3(0.22, 0.05, 0.06), F.call(0, hc.y - 0.27, hc.z - 0.47), C_COPPER_D, rot)
			g.sph(0.14, F.call(0, hc.y - 0.45, hc.z - 0.38), C_COPPER, Vector3(1.1, 0.8, 0.9), 8, 4, rot)
			for sx: float in [-1.0, 1.0]:
				g.sph(0.06, F.call(sx * 0.17, hc.y + 0.05, hc.z - 0.46), C_COPPER_D, Vector3(1.2, 0.6, 0.5), 6, 3, rot)
			# the crown: a band and seven rays fanned round the front and sides, tilted up
			var cy := hc.y + 0.32
			g.cyl(0.55, 0.24, F.call(hc.x, cy - 0.12, hc.z), C_COPPER_L, 1.0, 18, rot)
			for k in 7:
				var a := (k - 3) * 0.44
				var d := Vector3(sin(a), 0.42, -cos(a)).normalized()
				var base_p := Vector3(hc.x + sin(a) * 0.5, cy, hc.z - cos(a) * 0.5)
				g.rod(F.call(base_p.x, base_p.y, base_p.z), F.call(base_p.x + d.x * 1.15, base_p.y + d.y * 1.15, base_p.z + d.z * 1.15), 0.1, C_COPPER_L, 5, 0.12)
			# the windows in the crown (seen from far: a row of dark specks)
			for k in 9:
				var a2 := (k - 4) * 0.3
				g.box(Vector3(0.09, 0.09, 0.04), F.call(hc.x + sin(a2) * 0.56, cy, hc.z - cos(a2) * 0.56), Color(0.1, 0.18, 0.16), rot * Basis.from_euler(Vector3(0, -a2, 0)))

## What stops the dog: the star's wall, the pedestal (she walks round her, never up her).
static func solids(ch: CityChunk, at: Vector3, yaw: float) -> void:
	ch.solid(Vector3(15.0, 3.0, 15.0) * S, at + Vector3(0, 1.5 * S, 0), Mk.L_WORLD, Basis.from_euler(Vector3(0, yaw, 0)))
	ch.solid(Vector3(15.0, 3.0, 15.0) * S, at + Vector3(0, 1.5 * S, 0), Mk.L_WORLD, Basis.from_euler(Vector3(0, yaw + PI * 0.25, 0)))
