class_name TownGeo
extends StreetGeo
## The street lane's baker (StreetGeo), with one change for the town: a block
## bakes into ONE mesh per group (ground, build), not one per 20 m cell, so a
## whole block is two draw calls of static stuff and a shell is one.
## solid_ok turns colliders off for shells and the far skyline.

var solid_ok := true
var one_group := ""           # shells and the skyline: everything in one mesh

func _chunk(group: String, _at: Vector3) -> Array:
	if one_group != "":
		group = one_group
	if not chunks.has(group):
		chunks[group] = [PackedVector3Array(), PackedVector3Array(), PackedColorArray(), PackedInt32Array(), group]
	return chunks[group]

func collide(size: Vector3, xf: Transform3D, layer := Mk.L_WORLD) -> void:
	if solid_ok:
		super(size, xf, layer)

## One triangle (a flag of bunting): the shared material draws both sides.
func tri(a: Vector3, b: Vector3, c: Vector3, col: Color, group := "") -> void:
	if group == "":
		group = default_group
	var n := (b - a).cross(c - a).normalized()
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = PackedVector3Array([a, b, c])
	arr[Mesh.ARRAY_NORMAL] = PackedVector3Array([n, n, n])
	arr[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2])
	_add(arr, Transform3D(), col, group)

## Everything baked so far as plain triangles (no index), offset by `at`, so
## many blocks merge into one skyline mesh by appending arrays only.
func soup(at: Vector3) -> Array:
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	var C := PackedColorArray()
	for key in chunks:
		var ch: Array = chunks[key]
		var vs: PackedVector3Array = ch[0]
		var ns: PackedVector3Array = ch[1]
		var cs: PackedColorArray = ch[2]
		for k in (ch[3] as PackedInt32Array):
			V.append(vs[k] + at)
			N.append(ns[k])
			C.append(cs[k])
	chunks.clear()
	return [V, N, C]

## One mesh from soups (used for the skyline).
static func soup_mesh(parts: Array) -> ArrayMesh:
	var V := PackedVector3Array()
	var N := PackedVector3Array()
	var C := PackedColorArray()
	for s in parts:
		V.append_array(s[0])
		N.append_array(s[1])
		C.append_array(s[2])
	var am := ArrayMesh.new()
	if V.is_empty():
		return am
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = V
	arr[Mesh.ARRAY_NORMAL] = N
	arr[Mesh.ARRAY_COLOR] = C
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	return am
