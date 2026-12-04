extends "res://test/rules_test.gd"
## The dog lane's rule tests with the generated dog's body put on from outside (hero_body.gd).
## Run: godot --headless --fixed-fps 60 --path <proj> res://hero/hero_rules.tscn  (or test/hero-rules.mjs)
## Prints one extra RESULT, "hero_body_worn", from the first fresh scene: the body really is the
## generated dog on bones (model loaded, surface whole), and where its mouth socket is.

var _told := false

func _fresh() -> void:
	await super._fresh()
	var HeroBody = load("res://hero/hero_body.gd")
	HeroBody.wear(g.dog)
	for i in 2:
		await get_tree().physics_frame
	if not _told:
		_told = true
		var b = g.dog.body
		var ok: bool = b.get_script() == HeroBody and b.ready_ok and b.mouth != null and b.head != null \
			and g.dog.get_node_or_null("OldBody") == null and b.name == "Body"
		var ml: Vector3 = g.dog.to_local(b.mouth.global_position)
		var hl: Vector3 = g.dog.to_local(b.head.global_position)
		print("RESULT " + JSON.stringify({"case": "hero_body_worn", "pass": ok, "bones": b.skel.get_bone_count() if b.ready_ok else 0,
			"mouth_local": [snappedf(ml.x, 0.001), snappedf(ml.y, 0.001), snappedf(ml.z, 0.001)],
			"head_local": [snappedf(hl.x, 0.001), snappedf(hl.y, 0.001), snappedf(hl.z, 0.001)]}))
