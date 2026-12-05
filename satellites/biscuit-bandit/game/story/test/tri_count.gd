extends Node
## Where the corner's triangles go (STORY lane budget tool, headless, no browser):
## every mesh in the corner scene, its triangles, whether it casts a shadow.
## Run: godot --headless --path proj res://story/test/tri_count.tscn
func _ready() -> void:
	var s: Node = load("res://story/corner.tscn").instantiate()
	add_child(s)
	for i in 150:
		await get_tree().process_frame
	var rows: Array = []
	var tot := 0
	var tot_sh := 0
	for n in s.find_children("*", "GeometryInstance3D", true, false):
		var t := 0
		if n is MeshInstance3D and n.mesh:
			for si in n.mesh.get_surface_count():
				var a: Array = n.mesh.surface_get_arrays(si)
				var idx = a[Mesh.ARRAY_INDEX]
				t += (idx.size() if idx != null and idx.size() > 0 else (a[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()) / 3
		elif n is MultiMeshInstance3D and n.multimesh and n.multimesh.mesh:
			var m: Mesh = n.multimesh.mesh
			var one := 0
			for si in m.get_surface_count():
				var a: Array = m.surface_get_arrays(si)
				var idx = a[Mesh.ARRAY_INDEX]
				one += (idx.size() if idx != null and idx.size() > 0 else (a[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()) / 3
			t = one * n.multimesh.visible_instance_count if n.multimesh.visible_instance_count >= 0 else one * n.multimesh.instance_count
		var sh: bool = n.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if not n.is_visible_in_tree():
			continue
		rows.append([t, str(s.get_path_to(n)), sh])
		tot += t
		if sh:
			tot_sh += t
	rows.sort_custom(func(a, b): return a[0] > b[0])
	for r in rows.slice(0, 40):
		print("TRI %7d %s %s" % [r[0], "SH" if r[2] else "  ", r[1]])
	print("TOTAL %d meshes %d, casting shadow %d" % [tot, rows.size(), tot_sh])
	print("PROXY ", s.get("shadow_proxy_tris"))
	get_tree().quit()
