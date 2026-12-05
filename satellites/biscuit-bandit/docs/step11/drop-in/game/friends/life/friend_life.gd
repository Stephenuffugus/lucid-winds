extends Node
## Biscuit Bandit step 11: the friends' life layer (crow, mole, otter).
##
## A child of a BBFriend (friend.gd adds it when `life_enabled` is on). It runs
## after the friend's own _process (it is a child, and process_priority is
## higher), reads what the friend's brain decided this frame (its mood, its
## move, where the dog is) and owns the look of it: the Visual node's
## transform and the blend shape weights. The brain still decides WHAT the
## friend does; this layer decides HOW it moves.
##
## Same mesh, same 2 draw calls, same triangles: everything here is node
## transforms and blend shapes (the look_l / look_r / tail / ears / whisk rows
## in each friend's RIG table).
##
##   crow   hops with anticipation (crouch), stretch in the air, land squash and
##          a tail flick; its head snaps toward the dog in quick bird-like
##          jerks (look-at with a hold), cocks to one side; wings flick at a
##          Bark; quick bird breathing and fast blinks.
##   mole   pops up with anticipation (the hill twitches, it dips) and a
##          springy overshoot, stretches as it rises; its star nose twitches in
##          fast bursts of sniffs; its snout follows the dog's smell.
##   otter  bobs on a slow underdamped spring, rolls onto its back and past it
##          and back (underdamped); ears and whiskers lag behind its head and
##          flick; slow deep breathing and slow blinks.
##
## Uses the life kit (spring.gd, squash.gd, breath.gd), copied next to this
## file so it preloads by relative path.

const Spring := preload("spring.gd")
const Squash := preload("squash.gd")
const Breath := preload("breath.gd")

## Per friend: breathing (breaths per second, and scale amplitude x, y, z),
## blinks (seconds between, length), the look-at spring and the head turn the
## look_l / look_r blend shapes give at weight 1 (keep in step with the RIG).
const PROFILES := {
	"crow": {"seed": 11, "breath_rate": 1.15, "breath_amp": Vector3(0.035, 0.02, 0.03),
		"blink_min": 1.0, "blink_max": 3.0, "blink_seconds": 0.09,
		"look_f": 6.5, "look_zeta": 0.42, "look_deg": 40.0, "hold_deg": 9.0, "hold_min": 0.35, "hold_max": 1.1},
	"mole": {"seed": 23, "breath_rate": 1.7, "breath_amp": Vector3(0.035, 0.045, 0.02),
		"blink_min": 99.0, "blink_max": 99.0, "blink_seconds": 0.1,
		"look_f": 2.4, "look_zeta": 0.5, "look_deg": 32.0, "hold_deg": 6.0, "hold_min": 0.6, "hold_max": 1.6},
	"otter": {"seed": 37, "breath_rate": 0.36, "breath_amp": Vector3(0.045, 0.04, 0.0),
		"blink_min": 2.4, "blink_max": 5.5, "blink_seconds": 0.2,
		"look_f": 1.7, "look_zeta": 0.5, "look_deg": 35.0, "hold_deg": 5.0, "hold_min": 0.8, "hold_max": 2.2},
}

# Crow hop feel.
const HOP_CROUCH := 0.1        # seconds of anticipation
const HOP_CROUCH_SQUASH := 0.3
const HOP_MIN := 0.11          # metres
const HOP_MAX := 0.22
const HOP_HEIGHT := 0.07       # plus 0.3 x the hop length
const HOP_RANGE := 0.32        # stays this near where the brain last put it
# On a narrow perch (chimney pot, washing line, gutter) set meta "hop_range" on
# the friend or on its friend_spot node to 0: it then hops on the spot (a turn).
const HOP_EVERY := Vector2(1.1, 2.6)

# Mole feel.
const MOLE_UNDER := -0.3
const MOLE_PEEK := -0.1
const MOLE_ANTIC := 0.2        # seconds the hill trembles and it dips before the pop
const MOLE_SHOW_Y := -0.2      # visible above this depth

# Otter feel.
const OTTER_AXIS_Y := 0.17     # it rolls about its own body line (as otter.gd)
const OTTER_SWIM := -0.12

var friend: BBFriend
var kind := ""
var enabled := true

var _p: Dictionary
var _rng := RandomNumberGenerator.new()
var _breath: Breath
var _squash: Squash
var _t := 0.0
var _dog_hooked: Node = null

# Look-at, shared.
var _look: Spring.Float
var _look_goal := 0.0
var _look_hold := 0.0
var _look_prev := 0.0
var _look_vel := 0.0

# Crow.
var _anchor := Vector3.ZERO
var _anchor_dirty := false
var _hop_phase := ""
var _hop_t := 0.0
var _hop_clock := 1.0
var _hop_from := Vector3.ZERO
var _hop_to := Vector3.ZERO
var _hop_dur := 0.25
var _hop_h := 0.1
var _hop_yaw_from := 0.0
var _hop_yaw_to := 0.0
var _prev_pos := Vector3.ZERO
var _prev_leg_t := 0.0
var _wing: Spring.Float
var _wing_goal := 0.0
var _shuffle_clock := 5.0
var _tail: Spring.Float
var _tilt: Spring.Float
var _tilt_goal := 0.0
var _prev_flap_pulse := 0.0

# Mole.
var _depth: Spring.Float
var _pitch: Spring.Float
var _last_mood := ""
var _antic := 0.0
var _flinch := 0.0
var _sniff_left := 0
var _sniff_phase := 0.0
var _sniff_pause := 0.5
var _hands: Spring.Float
var _hand_clock := 2.0
var _popped := false

# Otter.
var _bob: Spring.Float
var _roll: Spring.Float
var _rock: Spring.Float
var _ears: Spring.Float
var _whisk: Spring.Float
var _otail: Spring.Float
var _ear_clock := 3.0
var _bob_prev := 0.0


func _ready() -> void:
	friend = get_parent() as BBFriend
	if friend == null:
		push_warning("friend_life.gd: parent is not a BBFriend; life off")
		set_process(false)
		return
	process_priority = 10
	kind = friend.kind()
	if not PROFILES.has(kind):
		set_process(false)
		return
	_p = PROFILES[kind]
	_rng.seed = int(_p["seed"])
	_breath = Breath.new(int(_p["seed"]))
	_breath.rate = float(_p["breath_rate"])
	_breath.blink_min = float(_p["blink_min"])
	_breath.blink_max = float(_p["blink_max"])
	_breath.blink_seconds = float(_p["blink_seconds"])
	_breath.shift_amount = 0.0
	_squash = Squash.new()
	_look = Spring.Float.new(float(_p["look_f"]), float(_p["look_zeta"]), 0.0, 0.0)
	_tilt = Spring.Float.new(3.0, 0.45, 0.0, 0.0)
	_anchor = friend.global_position
	_prev_pos = friend.global_position
	match kind:
		"crow":
			_squash.stretch_per_speed = 0.11
			_squash.max_stretch = 0.16
			_squash.set_bounce(4.2, 0.33)
			_wing = Spring.Float.new(4.2, 0.2, 0.0, 0.0)
			_tail = Spring.Float.new(3.4, 0.24, 0.0, 0.15)
			_hop_clock = _rng.randf_range(0.6, 1.4)
		"mole":
			_squash.stretch_per_speed = 0.3
			_squash.max_stretch = 0.2
			_squash.set_bounce(3.6, 0.3)
			_depth = Spring.Float.new(2.3, 0.3, 0.0, MOLE_UNDER)
			_pitch = Spring.Float.new(2.2, 0.38, 0.0, 0.0)
			_hands = Spring.Float.new(5.0, 0.28, 0.0, 0.0)
		"otter":
			_squash.stretch_per_speed = 0.0
			_squash.set_bounce(2.2, 0.3)
			_bob = Spring.Float.new(0.85, 0.22, 0.0, OTTER_SWIM)
			_roll = Spring.Float.new(0.45, 0.5, 0.0, 0.0)
			_rock = Spring.Float.new(1.1, 0.4, 0.0, 0.0)
			_ears = Spring.Float.new(3.0, 0.2, 0.0, 0.0)
			_whisk = Spring.Float.new(2.4, 0.18, 0.0, 0.3)
			_otail = Spring.Float.new(1.2, 0.3, 0.0, 0.4)
			_bob_prev = OTTER_SWIM


func _process(delta: float) -> void:
	if not enabled or friend == null or delta <= 0.0:
		return
	_t += delta
	_hook_dog()
	_breath.update(delta)
	_update_look(delta)
	match kind:
		"crow":
			_crow(delta)
		"mole":
			_mole(delta)
		"otter":
			_otter(delta)
	_prev_pos = friend.global_position


# ------------------------------------------------------------ THE DOG ---

func _hook_dog() -> void:
	if is_instance_valid(_dog_hooked):
		return
	var dog := friend.dog_node()
	if dog == null:
		return
	_dog_hooked = dog
	if dog.has_signal("barked") and not dog.is_connected("barked", _on_bark):
		dog.connect("barked", _on_bark)

func _on_bark(p: Vector3) -> void:
	if friend.global_position.distance_to(p) > 25.0:
		return
	_look_hold = 0.0   # snap to her now
	match kind:
		"crow":
			_wing.yd += 26.0          # a flick out, then it rings shut
			_tail.yd += 7.0
			_squash.impact(0.22)      # a startle
			_tilt_goal = 0.0
		"mole":
			_flinch = 0.28            # ducks a little, then sniffs hard
			_sniff_left = 6
			_sniff_pause = 0.0
		"otter":
			_ears.yd += 14.0
			_whisk.yd += 6.0
			_bob.yd -= 0.25           # a little startled dip


# ---------------------------------------------------------------- LOOK ---

## Head yaw toward the dog in friend space, held until she drifts past
## hold_deg (so it moves in quick turns, not a smooth stare), with now and
## then a glance away. Drives the look_l / look_r blend shapes.
func _update_look(delta: float) -> void:
	var dog := friend.dog_node()
	var max_rad := deg_to_rad(float(_p["look_deg"]))
	var want := _look_goal
	if dog != null:
		var target := dog.global_position + Vector3.UP * 0.4
		var local := friend.global_transform.affine_inverse() * target
		var yaw := atan2(-local.x, -local.z)
		if absf(yaw) < deg_to_rad(120.0):
			want = clampf(yaw, -max_rad * 1.15, max_rad * 1.15)
		else:
			want = 0.0
	_look_hold -= delta
	if _look_hold <= 0.0 or absf(want - _look_goal) > deg_to_rad(float(_p["hold_deg"])) * 2.5:
		if _look_hold <= 0.0 or absf(want - _look_goal) > deg_to_rad(float(_p["hold_deg"])):
			_look_goal = want
			if _rng.randf() < 0.12:
				_look_goal = clampf(want + _rng.randf_range(-0.5, 0.5), -max_rad, max_rad)   # a glance away
			_look_hold = _rng.randf_range(float(_p["hold_min"]), float(_p["hold_max"]))
			if kind == "crow":
				_tilt_goal = _rng.randf_range(0.3, 1.0) if _rng.randf() < 0.55 else 0.0
	var y := _look.update(delta, _look_goal)
	_look_vel = (y - _look_prev) / delta
	_look_prev = y
	var w := y / max_rad
	friend.set_shape("look_l", clampf(w, 0.0, 1.0))
	friend.set_shape("look_r", clampf(-w, 0.0, 1.0))


func _breath_scale() -> Vector3:
	var amp: Vector3 = _p["breath_amp"]
	return Vector3.ONE + amp * _breath.breath

func _blink() -> void:
	# The brain switches idle_blink off when the friend sleeps (blink held at 1).
	if friend.idle_blink:
		friend.set_shape("blink", _breath.blink)

func _compose(pos: Vector3, rot: Vector3) -> void:
	var vis := friend._visual
	if vis == null:
		return
	var b := Basis.from_euler(rot) * _squash.basis * Basis.from_scale(_breath_scale() * friend.body_scale)
	vis.transform = Transform3D(b, pos)


# ---------------------------------------------------------------- CROW ---

func _crow(delta: float) -> void:
	var brain_state := str(friend.get("_state"))
	var flying := friend._move_mode == "fly"
	var idle := not friend.is_moving() and not friend.is_busy() and brain_state == "perch" and friend.idle_tilt

	# Idle hops: the brain only hops when it follows her, so the life layer adds
	# little hops on the spot, turning to keep her in view.
	# Where the brain last put it is home for the idle hops (re-taken after each move).
	if friend.is_moving() or friend.is_busy():
		_anchor_dirty = true
	elif _hop_phase == "" and (_anchor_dirty or friend.global_position.distance_to(_anchor) > 0.8):
		# (the distance test catches a teleport, which is not a move)
		_anchor_dirty = false
		_anchor = friend.global_position
	if _hop_phase == "" and idle:
		_hop_clock -= delta
		if _hop_clock <= 0.0:
			_start_hop()
	elif _hop_phase != "" and (friend.is_moving() or friend.is_busy()):
		_hop_phase = ""   # the brain has a move of its own: drop the idle hop
	_tick_hop(delta)

	# The brain's own hops (following her tail): land squash at each leg end.
	if friend._move_mode == "hop" and friend._leg_t < _prev_leg_t:
		_land(0.25)
	_prev_leg_t = friend._leg_t

	# Velocity for the stretch, in the Visual's parent (the friend) space.
	var world_v := (friend.global_position - _prev_pos) / delta
	var local_v := friend.global_transform.basis.inverse() * world_v
	if not flying and _hop_phase != "air" and friend._move_mode != "hop":
		local_v = Vector3.ZERO
	_squash.hold_target = HOP_CROUCH_SQUASH if _hop_phase == "crouch" else 0.0
	_squash.update(delta, local_v)
	_compose(Vector3.ZERO, Vector3.ZERO)

	# Wings: a spring that rings, so a Bark is a flick-flick, not a buzz.
	var pulse := float(friend.get("_flap_pulse"))
	if pulse > _prev_flap_pulse + 0.05 and pulse < 0.95:
		_wing.yd += 9.0   # a caw: a small flick (a Bark is handled in _on_bark)
	_prev_flap_pulse = pulse
	_shuffle_clock -= delta
	if _shuffle_clock <= 0.0 and idle:
		_shuffle_clock = _rng.randf_range(3.5, 7.0)
		_wing.yd += 6.0   # settles its wings
	var wing := _wing.update(delta, _wing_goal)
	if not flying:
		friend.set_shape("flap", clampf(wing, 0.0, 1.0))

	# Tail: rests a little up, flicks on landing, rides the breath.
	var tail := _tail.update(delta, 0.15 + 0.05 * _breath.breath + (0.35 if _hop_phase == "crouch" else 0.0))
	friend.set_shape("tail", clampf(tail, 0.0, 1.0))

	# Head cock (the "tilt" shape), only while the brain is not using it.
	if idle:
		var near := friend.dog_distance() < 4.0
		var tilt := _tilt.update(delta, _tilt_goal if near else _tilt_goal * 0.5)
		friend.set_shape("tilt", clampf(tilt, 0.0, 1.0))
	_blink()

func _start_hop() -> void:
	var here := friend.global_position
	var dog := friend.dog_node()
	var to_dog := Vector3.FORWARD
	if dog != null:
		to_dog = dog.global_position - here
		to_dog.y = 0.0
		if to_dog.length() < 0.01:
			to_dog = Vector3.FORWARD
		to_dog = to_dog.normalized()
	# Mostly sideways to her, a little toward; back toward its spot if it strays.
	var side := 1.0 if _rng.randf() < 0.5 else -1.0
	var dir := to_dog.rotated(Vector3.UP, side * _rng.randf_range(0.5, 1.4))
	var flat_anchor := Vector3(_anchor.x, here.y, _anchor.z)
	var hop_range := _hop_range()
	var length := _rng.randf_range(HOP_MIN, HOP_MAX) if hop_range > 0.05 else 0.0
	var to := here + dir * length
	if to.distance_to(flat_anchor) > hop_range:
		to = here + (flat_anchor - here).normalized() * length if length > 0.0 else here
	_hop_from = here
	_hop_to = Vector3(to.x, _anchor.y, to.z)   # never below or above its perch
	_hop_dur = 0.2 + length * 0.5
	_hop_h = HOP_HEIGHT + length * 0.3
	_hop_yaw_from = friend.rotation.y
	var face := (dog.global_position if dog != null else here + to_dog) - _hop_to
	_hop_yaw_to = atan2(-face.x, -face.z) if face.length() > 0.01 else _hop_yaw_from
	_hop_phase = "crouch"
	_hop_t = 0.0

## HOP_RANGE, or meta "hop_range" on the friend or on its nearest friend_spot.
func _hop_range() -> float:
	if friend.has_meta("hop_range"):
		return float(friend.get_meta("hop_range"))
	for n in friend.get_tree().get_nodes_in_group("friend_spot"):
		var spot := n as Node3D
		if spot != null and spot.has_meta("hop_range") and spot.global_position.distance_to(_anchor) < 0.5:
			return float(spot.get_meta("hop_range"))
	return HOP_RANGE

func _tick_hop(delta: float) -> void:
	if _hop_phase == "":
		_wing_goal = 0.0
		return
	_hop_t += delta
	if _hop_phase == "crouch":
		_wing_goal = 0.05
		if _hop_t >= HOP_CROUCH:
			_hop_phase = "air"
			_hop_t = 0.0
			_squash.impact(-0.12)   # the push off: a pop out of the crouch
		return
	var k := clampf(_hop_t / _hop_dur, 0.0, 1.0)
	var p := _hop_from.lerp(_hop_to, k)
	p.y += _hop_h * 4.0 * k * (1.0 - k)
	friend.global_position = p
	friend.rotation.y = lerp_angle(_hop_yaw_from, _hop_yaw_to, smoothstep(0.0, 0.8, k))
	_wing_goal = 0.3 * sin(k * PI)
	if k >= 1.0:
		_hop_phase = ""
		_land(0.34)
		_hop_clock = 0.14 if _rng.randf() < 0.3 else _rng.randf_range(HOP_EVERY.x, HOP_EVERY.y)

func _land(strength: float) -> void:
	_squash.impact(strength)
	if _tail != null:
		_tail.yd += 9.0
	if _wing != null:
		_wing.yd += 3.0


# ---------------------------------------------------------------- MOLE ---

func _mole(delta: float) -> void:
	var mood := str(friend.get("_mood"))
	var goal := MOLE_UNDER
	if mood == "peek":
		goal = MOLE_PEEK
	elif mood == "out":
		goal = 0.0
	# Anticipation: when it comes up, the hill trembles (the brain calls the
	# hill's twitch) and the mole dips first, then pops with an overshoot.
	if _last_mood == "under" and mood != "under":
		_antic = MOLE_ANTIC
		_popped = false
	if _last_mood != "under" and mood == "under":
		_depth.yd += 0.25   # a little lift before it drops away
	_last_mood = mood
	var target := goal
	if _antic > 0.0:
		_antic -= delta
		target = MOLE_UNDER - 0.05
		if _antic <= 0.0:
			_depth.yd += 1.6   # the pop
			_hands.yd += 14.0  # hands shove the earth aside
			_squash.impact(-0.15)
			_popped = true
	if _flinch > 0.0:
		_flinch -= delta
		target -= 0.06
	var y := _depth.update(delta, target)
	var vy := _depth.yd
	# Landing back on its goal after the overshoot: a small squash.
	if _popped and vy < -0.15 and y < goal + 0.01:
		_squash.impact(0.18)
		_popped = false
	_squash.update(delta, Vector3(0.0, vy, 0.0) if y > MOLE_SHOW_Y else Vector3.ZERO)

	# Nose up when peeking (springy), plus a nod with each sniff.
	var sniff := _sniff(delta, y > MOLE_SHOW_Y)
	var pitch := _pitch.update(delta, 0.45 if mood == "peek" else 0.0) + 0.05 * sniff
	_compose(Vector3(0.0, y, 0.0), Vector3(pitch, 0.0, 0.0))
	var vis := friend._visual
	if vis != null:
		vis.visible = not friend._hidden and y > MOLE_SHOW_Y

	# Hands: a paddle now and then while it is up (the brain's dig wins while it digs).
	if float(friend.get("_dig")) <= 0.001:
		_hand_clock -= delta
		if _hand_clock <= 0.0 and y > MOLE_SHOW_Y:
			_hand_clock = _rng.randf_range(1.8, 3.8)
			_hands.yd += 6.0
		friend.set_shape("dig", clampf(_hands.update(delta, 0.0), 0.0, 1.0))

## Bursts of 3 to 6 quick sniffs (about 8 a second), then a pause. Returns the
## sniff weight 0..1 and sets the "sniff" blend shape.
func _sniff(delta: float, up: bool) -> float:
	var w := 0.0
	if not up:
		friend.set_shape("sniff", 0.0)
		return 0.0
	if _sniff_left <= 0:
		_sniff_pause -= delta
		if _sniff_pause <= 0.0:
			var eager := float(friend.get("_sniff_t")) > 0.0
			_sniff_left = _rng.randi_range(3, 6)
			_sniff_phase = 0.0
			_sniff_pause = _rng.randf_range(0.15, 0.5) if eager else _rng.randf_range(0.4, 1.3)
	else:
		_sniff_phase += delta * 8.0
		if _sniff_phase >= 1.0:
			_sniff_phase -= 1.0
			_sniff_left -= 1
		var s := sin(_sniff_phase * PI)
		w = s * s
	friend.set_shape("sniff", w)
	return w


# --------------------------------------------------------------- OTTER ---

func _otter(delta: float) -> void:
	var mood := str(friend.get("_mood"))
	var y_goal := 0.0
	var pitch_goal := 0.0
	if mood == "swim":
		# A slow swell under it, never a metronome.
		y_goal = OTTER_SWIM + 0.022 * Breath.layered(_t * 0.4, 5, 2) + 0.01 * sin(_t * 1.7)
	elif mood == "under":
		y_goal = -0.5
	elif mood == "sleep":
		y_goal = -0.02
	if friend._move_mode == "walk":
		pitch_goal = 0.12 * sin(_t * 9.0)
		y_goal += 0.025 * absf(sin(_t * 9.0))
	elif friend._move_mode == "slide":
		pitch_goal = -0.25
	var roll_goal := float(friend.get("_roll_goal"))
	var roll := _roll.update(delta, roll_goal)
	# Rolling stirs the water: it sinks a touch while it turns.
	var y := _bob.update(delta, y_goal - 0.015 * absf(_roll.yd))
	var vy := (y - _bob_prev) / delta
	_bob_prev = y
	# It noses up as it rises, down as it sinks, and keeps rocking a little after.
	var rock := _rock.update(delta, pitch_goal + clampf(-vy * 0.6, -0.12, 0.12))
	var yaw_drift := 0.07 * Breath.layered(_t * 0.25, 9, 2)
	_squash.update(delta, Vector3.ZERO)
	var pos := Vector3(OTTER_AXIS_Y * sin(roll), y + OTTER_AXIS_Y * (1.0 - cos(roll)), 0.0)
	_compose(pos, Vector3(rock, yaw_drift, roll))
	var vis := friend._visual
	if vis != null:
		vis.visible = not friend._hidden and mood != "under"

	# Ears and whiskers lag: pushed back by the head turning and the body
	# moving, then they spring forward past rest and settle.
	var head_speed := absf(_look_vel) + absf(_roll.yd) * 0.6 + absf(vy) * 3.0
	_ear_clock -= delta
	if _ear_clock <= 0.0:
		_ear_clock = _rng.randf_range(2.5, 5.5)
		_ears.yd += 10.0   # a wet ear flick
	friend.set_shape("ears", clampf(_ears.update(delta, clampf(head_speed * 0.35, 0.0, 0.8)), 0.0, 1.0))
	friend.set_shape("whisk", clampf(_whisk.update(delta, 0.3 + clampf(head_speed * 0.5, 0.0, 0.6)), 0.0, 1.0))
	# Tail: sculls slowly, lifts as it bobs down (follow-through).
	var tail_goal := 0.4 + 0.25 * sin(_t * 0.9) - vy * 2.0
	if friend.is_moving():
		tail_goal = 0.5 + 0.5 * sin(_t * 6.0)
	friend.set_shape("tail", clampf(_otail.update(delta, tail_goal), 0.0, 1.0))
	_blink()
