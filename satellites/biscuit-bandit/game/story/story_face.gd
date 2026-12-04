class_name StoryFace
extends Node3D
## THE OLD LADY'S FACE (STORY lane), until the CAST lane's old lady is ready
## ("Biscuit Bandit cast: OLD LADY READY"; then she is worn through cast_adapter.gd
## like the cat and this goes). Worn on the street figure's head (model space: the
## head is a ball at 1.62 m, the face looks down -z): two dark eyes with a light
## in each, grey brows, round gold glasses, rosy cheeks, and a mouth that SMILES,
## or makes an O when she is surprised ("Oh!", "Well I never", "My glove!").
## Three meshes, two drawn at once; none drawn past 14 m.

const HEAD_Y := 1.62
var smile: MeshInstance3D
var oh: MeshInstance3D
var is_o := false

func _ready() -> void:
	var face := StreetGeo.baked(func(g: StreetGeo):
		var ink := Color(0.12, 0.09, 0.08)
		for sx in [-1.0, 1.0]:
			var e := Vector3(0.045 * sx, HEAD_Y + 0.016, -0.112)
			g.sphere(0.02, e, ink, Vector3(1.0, 1.25, 0.6), 7, 4)
			g.sphere(0.006, e + Vector3(0.007, 0.008, -0.01), Color(1, 1, 1), Vector3.ONE, 4, 2)
			# a grey brow, a little raised at the middle (kind)
			g.box(Vector3(0.034, 0.007, 0.01), e + Vector3(0, 0.03, 0.002), Color(0.72, 0.72, 0.74), false, Basis(Vector3.BACK, -0.18 * sx))
			# the round gold rim of her glasses round each eye
			for k in 12:
				var a := k * TAU / 12.0
				g.box(Vector3(0.016, 0.005, 0.005), e + Vector3(cos(a) * 0.029, sin(a) * 0.029, -0.009), Color(0.78, 0.58, 0.22), false, Basis(Vector3.BACK, a + PI * 0.5))
			# the arm of her glasses back to her ear
			g.box(Vector3(0.005, 0.005, 0.11), Vector3(0.076 * sx, HEAD_Y + 0.02, -0.06), Color(0.78, 0.58, 0.22), false)
			# a rosy cheek
			g.sphere(0.024, Vector3(0.072 * sx, HEAD_Y - 0.022, -0.094), Color(0.95, 0.58, 0.58), Vector3(1.2, 0.8, 0.45), 6, 3)
		g.box(Vector3(0.03, 0.005, 0.005), Vector3(0, HEAD_Y + 0.02, -0.122), Color(0.78, 0.58, 0.22), false))
	smile = StreetGeo.baked(func(g: StreetGeo):
		for k in 7:
			var x := (k - 3) / 3.0
			g.sphere(0.0065, Vector3(x * 0.026, HEAD_Y - 0.045 + 0.011 * x * x, -0.115 + absf(x) * 0.004), Color(0.45, 0.16, 0.16), Vector3.ONE, 4, 2))
	oh = StreetGeo.baked(func(g: StreetGeo):
		g.sphere(0.014, Vector3(0, HEAD_Y - 0.05, -0.114), Color(0.32, 0.1, 0.1), Vector3(0.9, 1.25, 0.4), 8, 4))
	for m in [face, smile, oh]:
		(m as MeshInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		(m as MeshInstance3D).visibility_range_end = 14.0
		add_child(m)
	oh.visible = false

func set_o(o: bool) -> void:
	if o == is_o:
		return
	is_o = o
	oh.visible = o
	smile.visible = not o

## Is this something she says surprised?
static func surprised(text: String) -> bool:
	for w in ["Oh", "never", "My ", "!?", "Who", "Hello?"]:
		if text.contains(w):
			return true
	return false
