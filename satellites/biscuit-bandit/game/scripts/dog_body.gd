extends Node3D
## The dog's body, built from simple shapes, and its animation: a gait that
## matches the speed (walk, trot, gallop), sit, bark, a tail that wags more
## when it is pleased, ears that bounce, a landing squash, a guilty crouch.
## Local -Z is forward. Withers 0.50 m, nose to tail base 0.80 m (canon C§2.1).

const C_COAT := Color(0.80, 0.56, 0.31)
const C_SADDLE := Color(0.52, 0.33, 0.18)
const C_WHITE := Color(0.96, 0.93, 0.86)
const C_EAR := Color(0.45, 0.28, 0.15)
const C_NOSE := Color(0.1, 0.08, 0.07)

var model: Node3D
var head: Node3D
var jaw: Node3D
var ears: Array[Node3D] = []
var hips: Array[Node3D] = []     # LF, RF, LH, RH
var knees: Array[Node3D] = []
var tail: Array[Node3D] = []
var mouth: Node3D                # the socket a carried thing hangs from

var phase := 0.0
var gait := "stand"
var offsets := [0.0, 0.5, 0.75, 0.25]
var t := 0.0
var sit_w := 0.0
var bark_t := 0.0
var squash := 0.0
var guilty_w := 0.0
var wag := 0.3
var head_extra := Vector3.ZERO   # set by the dog: look up/down, bump jerk
var jaw_open := 0.0              # set by the dog when carrying
var heavy := 0.0

func _ready() -> void:
	model = Node3D.new()
	model.name = "Model"
	add_child(model)
	var coat := Mk.mat(C_COAT, 0.95)
	var saddle := Mk.mat(C_SADDLE, 0.95)
	var white := Mk.mat(C_WHITE, 0.95)
	# torso: a horizontal capsule with a darker saddle on the back
	var torso := Mk.capsule(model, 0.125, 0.56, Vector3(0, 0.37, 0.04), coat, "Torso")
	torso.rotation.x = PI * 0.5
	var back := Mk.capsule(model, 0.09, 0.42, Vector3(0, 0.425, 0.06), saddle)
	back.rotation.x = PI * 0.5
	back.scale = Vector3(1.15, 0.7, 1)
	Mk.sphere(model, 0.14, Vector3(0, 0.37, -0.15), coat, "Chest", Vector3(1, 1.05, 1.1))
	Mk.sphere(model, 0.1, Vector3(0, 0.31, -0.2), white, "Bib", Vector3(1.0, 1.1, 0.9))
	Mk.sphere(model, 0.13, Vector3(0, 0.38, 0.22), coat, "Rump")
	var neck := Mk.capsule(model, 0.075, 0.24, Vector3(0, 0.47, -0.24), coat, "Neck")
	neck.rotation.x = -0.75
	# head
	head = Node3D.new()
	head.name = "Head"
	head.position = Vector3(0, 0.56, -0.31)
	model.add_child(head)
	Mk.sphere(head, 0.1, Vector3(0, 0, 0), coat, "Skull", Vector3(1, 0.92, 1.05))
	Mk.box(head, Vector3(0.095, 0.065, 0.15), Vector3(0, -0.025, -0.12), white, "Snout")
	Mk.sphere(head, 0.028, Vector3(0, 0.003, -0.198), C_NOSE, "Nose", Vector3(1.2, 0.9, 0.9))
	for sx in [-1, 1]:
		Mk.sphere(head, 0.019, Vector3(sx * 0.047, 0.03, -0.078), C_NOSE)
		Mk.sphere(head, 0.006, Vector3(sx * 0.05, 0.037, -0.094), Mk.mat(Color(1, 1, 1), 0.2, 0.4))
		Mk.box(head, Vector3(0.035, 0.012, 0.02), Vector3(sx * 0.045, 0.058, -0.075), saddle)  # brows
		var ep := Node3D.new()
		ep.position = Vector3(sx * 0.075, 0.065, 0.01)
		head.add_child(ep)
		var ear := Mk.box(ep, Vector3(0.026, 0.13, 0.075), Vector3(sx * 0.012, -0.06, 0), Mk.mat(C_EAR, 0.95))
		ear.rotation.z = sx * 0.18
		ears.append(ep)
	jaw = Node3D.new()
	jaw.position = Vector3(0, -0.058, -0.06)
	head.add_child(jaw)
	Mk.box(jaw, Vector3(0.08, 0.028, 0.13), Vector3(0, -0.005, -0.06), white, "Jaw")
	Mk.box(jaw, Vector3(0.05, 0.01, 0.07), Vector3(0, 0.01, -0.07), Mk.mat(Color(0.8, 0.4, 0.45)))  # tongue
	mouth = Node3D.new()
	mouth.name = "Mouth"
	mouth.position = Vector3(0, -0.04, -0.2)
	head.add_child(mouth)
	# legs: hip pivots at body height; upper and lower segment; paws
	var hip_pos := [Vector3(-0.08, 0.34, -0.17), Vector3(0.08, 0.34, -0.17), Vector3(-0.08, 0.35, 0.2), Vector3(0.08, 0.35, 0.2)]
	for i in 4:
		var hp := Node3D.new()
		hp.position = hip_pos[i]
		model.add_child(hp)
		Mk.capsule(hp, 0.042, 0.2, Vector3(0, -0.085, 0), coat)
		var kn := Node3D.new()
		kn.position = Vector3(0, -0.17, 0)
		hp.add_child(kn)
		Mk.capsule(kn, 0.032, 0.18, Vector3(0, -0.08, 0), white if i < 2 else coat)
		Mk.sphere(kn, 0.04, Vector3(0, -0.16, -0.025), white, "", Vector3(1, 0.6, 1.35))
		hips.append(hp)
		knees.append(kn)
	# tail: a chain of four joints so the wag ripples down it
	var parent: Node3D = model
	var pos := Vector3(0, 0.45, 0.33)
	for i in 4:
		var j := Node3D.new()
		j.position = pos
		parent.add_child(j)
		var r := 0.032 - i * 0.004
		var seg := Mk.capsule(j, r, 0.11, Vector3(0, 0, 0.045), coat if i < 3 else white)
		seg.rotation.x = PI * 0.5
		tail.append(j)
		parent = j
		pos = Vector3(0, 0, 0.09)
	Mk.merge_pivots(self)

func set_gait(g: String) -> void:
	if g == gait:
		return
	gait = g

## speed: real ground speed m/s. pleased: 0..1. sitting, airborne, guilty.
func animate(dt: float, speed: float, pleased: float, sitting: bool, airborne: bool, guilty: bool) -> void:
	t += dt
	var target_off: Array
	var stride := 0.5
	var amp := 0.38
	var duty := 0.65
	if speed < 0.08:
		set_gait("stand")
		target_off = offsets
	elif speed < 2.3:
		set_gait("walk")
		target_off = [0.0, 0.5, 0.75, 0.25]
		stride = 0.55
		amp = 0.42
		duty = 0.65
	elif speed < 4.6:
		set_gait("trot")
		target_off = [0.0, 0.5, 0.5, 0.0]
		stride = 0.95
		amp = 0.55
		duty = 0.5
	else:
		set_gait("gallop")
		target_off = [0.0, 0.12, 0.55, 0.65]
		stride = 1.55
		amp = 0.75
		duty = 0.4
	for i in 4:
		offsets[i] = lerpf(offsets[i], target_off[i], minf(1.0, dt * 8.0))
	if speed >= 0.08:
		phase = fposmod(phase + dt * speed / stride, 1.0)
	var moving := clampf(speed / 0.6, 0.0, 1.0)
	sit_w = move_toward(sit_w, 1.0 if sitting else 0.0, dt * 4.0)
	guilty_w = move_toward(guilty_w, 1.0 if guilty else 0.0, dt * 5.0)
	for i in 4:
		var p := fposmod(phase + offsets[i], 1.0)
		var a: float
		var k := 0.0
		if p < duty:
			a = lerpf(amp, -amp, p / duty)
		else:
			var q := (p - duty) / (1.0 - duty)
			a = lerpf(-amp, amp, (1.0 - cos(q * PI)) * 0.5)
			k = sin(q * PI) * (0.9 if i < 2 else 0.7)
		a *= moving
		k *= moving
		if airborne:
			a = 0.5 if i < 2 else -0.6
			k = 0.6
		var hip_a := a
		var knee_a := -k if i < 2 else k
		if i >= 2:
			hip_a = lerpf(hip_a, 1.25, sit_w)
			knee_a = lerpf(knee_a, -2.2, sit_w)
		else:
			hip_a = lerpf(hip_a, -0.42, sit_w)
		hips[i].rotation.x = hip_a
		knees[i].rotation.x = knee_a
	# body: trot bob, gallop rock, sit tilt, guilty crouch, landing squash
	var bob := 0.0
	var pitch := 0.0
	if gait == "trot":
		bob = absf(sin(phase * TAU * 2.0)) * 0.014 * moving
	elif gait == "gallop":
		bob = sin(phase * TAU) * 0.03
		pitch = sin(phase * TAU + 0.6) * 0.09
	elif gait == "walk":
		bob = sin(phase * TAU * 2.0) * 0.006
	squash = move_toward(squash, 0.0, dt * 3.0)
	model.position.y = bob - sit_w * 0.075 - guilty_w * 0.06 - squash * 0.04
	model.rotation.x = pitch + sit_w * 0.42 - guilty_w * 0.06
	model.scale = Vector3(1.0 + squash * 0.08, 1.0 - squash * 0.12, 1.0)
	# head: bark lift, carry weight, guilt
	bark_t = maxf(0.0, bark_t - dt)
	var bark_k := sin(clampf(bark_t / 0.35, 0.0, 1.0) * PI)
	head.rotation.x = -bark_k * 0.35 + guilty_w * 0.4 + heavy * 0.18 - sit_w * 0.3 + head_extra.x
	head.rotation.y = head_extra.y + sin(t * 0.7) * 0.05 * (1.0 - moving)
	head.rotation.z = head_extra.z
	jaw.rotation.x = maxf(jaw_open, bark_k * 0.55)
	# ears flop with the gait and flatten when guilty
	for i in 2:
		var sx := -1.0 if i == 0 else 1.0
		ears[i].rotation.x = sin(phase * TAU * 2.0 + i) * 0.25 * moving - bark_k * 0.3
		ears[i].rotation.z = sx * (0.15 + guilty_w * 0.7 + moving * 0.1)
	# tail: base height and wag both grow with pleasure; tucked when guilty
	wag = lerpf(wag, pleased, minf(1.0, dt * 3.0))
	var freq := 1.5 + 7.0 * wag
	var amp_w := 0.12 + 0.6 * wag
	tail[0].rotation.x = lerpf(-0.35 - wag * 0.55, 1.1, guilty_w)
	for i in 4:
		tail[i].rotation.y = sin(t * TAU * freq - i * 0.7) * amp_w * (0.6 + 0.25 * i) * (1.0 - guilty_w * 0.8)
		if i > 0:
			tail[i].rotation.x = 0.12 + guilty_w * 0.25

func do_bark() -> void:
	bark_t = 0.35

func land(strength: float) -> void:
	squash = clampf(strength, 0.0, 1.0)
