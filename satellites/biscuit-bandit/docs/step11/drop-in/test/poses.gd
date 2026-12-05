extends Node3D
## Blend shape check in the real renderer: each friend at rest, each shape at 1,
## and all its shapes mixed (to see whether NORMALIZED absolute targets add up).
const SCRIPTS := {"crow": preload("res://game/friends/crow.gd"), "mole": preload("res://game/friends/mole.gd"), "otter": preload("res://game/friends/otter.gd")}
const POSES := {
	"crow": [{}, {"tilt": 1.0}, {"blink": 1.0}, {"flap": 1.0}, {"tuck": 1.0}, {"tilt": 1.0, "blink": 1.0, "flap": 1.0}],
	"mole": [{}, {"tilt": 1.0}, {"sniff": 1.0}, {"dig": 1.0}, {"tilt": 1.0, "sniff": 1.0, "dig": 1.0}],
	"otter": [{}, {"tilt": 1.0}, {"blink": 1.0}, {"tail": 1.0}, {"tilt": 1.0, "blink": 1.0, "tail": 1.0}],
	"crow_life": [{"look_l": 1.0}, {"look_r": 1.0}, {"tail": 1.0}, {"look_l": 1.0, "tilt": 1.0}],
	"mole_life": [{"look_l": 1.0}, {"look_r": 1.0}, {"look_l": 1.0, "sniff": 1.0}],
	"otter_life": [{"look_l": 1.0}, {"look_r": 1.0}, {"ears": 1.0}, {"whisk": 1.0}, {"look_l": 1.0, "ears": 1.0, "whisk": 1.0}],
}
var friends: Array = []

func _ready() -> void:
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	env.environment.background_mode = Environment.BG_COLOR
	env.environment.background_color = Color(0.86, 0.83, 0.76)
	env.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.environment.ambient_light_color = Color(0.7, 0.7, 0.75)
	env.environment.ambient_light_energy = 0.5
	add_child(env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-45, 35, 0)
	add_child(sun)
	var cam := Camera3D.new()
	cam.projection = Camera3D.PROJECTION_ORTHOGONAL
	cam.size = 3.9
	add_child(cam)
	cam.look_at_from_position(Vector3(3.3, 2.2, 4.0), Vector3(3.3, 0.1, 0.0), Vector3.UP)
	var row := 0
	var kinds := ["crow", "mole", "otter"]
	if OS.get_cmdline_user_args().has("--life"):
		kinds = ["crow_life", "mole_life", "otter_life"]
	for k in kinds:
		var col := 0
		for pose in POSES[k]:
			var f: Node3D = SCRIPTS[str(k).get_slice("_", 0)].new()
			f.set("life_enabled", false)
			f.position = Vector3(col * 1.25 + (0.3 if k == "otter" else 0.0), 0.0, -1.0 + row * 1.0)
			f.rotation_degrees.y = 125.0
			add_child(f)
			f.set_meta("pose", pose)
			friends.append(f)
			col += 1
		row += 1

func _process(_d: float) -> void:
	for f in friends:
		f.set_process(false)
		var vis := f.get_node("Visual") as Node3D
		vis.position = Vector3.ZERO
		vis.rotation = Vector3.ZERO
		vis.visible = true
		vis.scale = Vector3.ONE
		var pose: Dictionary = f.get_meta("pose")
		for s in ["tilt", "blink", "flap", "tuck", "sniff", "dig", "tail", "look_l", "look_r", "ears", "whisk"]:
			f.call("set_shape", s, float(pose.get(s, 0.0)))
