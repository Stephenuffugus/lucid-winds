extends Camera3D
## The one camera the player looks through. It copies the follow camera (the
## dog lane's, untouched) in third person and glides, without a cut, into the
## dog's own eyes for sniff vision: nose height 0.32 m (canon C§2.1, head low),
## a field of view of 92 degrees across the screen (C§11), no head bob, slow
## smoothed turning, a soft dark edge and the dog's own muzzle at the bottom of
## the picture as a steady thing for the eye to rest on.

const GLIDE := 0.6              # seconds, ease in and out (canon: about 0.45; slower for a child's stomach)
const EYE_H := 0.32
const EYE_FWD := 0.40           # in front of the dog's centre: just ahead of the chest
const EYE_PITCH := -7.0         # degrees: a little down, so ground trails are in view
const FP_HFOV := 92.0
const LOOK_MAX_YAW := 0.55
const LOOK_MAX_PITCH := 0.3

var follow: Camera3D
var dog: Dog
var want := false
var k := 0.0                    # 0 third person .. 1 first person (linear time)
var e := 0.0                    # eased
var fp_yaw := 0.0               # smoothed heading for the eyes
var look := Vector2.ZERO        # right thumb look offsets (yaw, pitch), drift back to centre
var look_idle := 9.0
var muzzle: Node3D
var nose: MeshInstance3D
var twitch := 0.0               # the nose twitch phase, driven by the scene
var twitch_rate := 0.0
var debug_k := -1.0             # tests and pictures: hold the glide at a value
var glide_log: Array = []       # [k, position] while gliding (tests)

func _ready() -> void:
	near = 0.03
	far = 60.0
	_build_muzzle()

func _build_muzzle() -> void:
	muzzle = Node3D.new()
	muzzle.name = "Muzzle"
	add_child(muzzle)
	var white := StandardMaterial3D.new()
	white.albedo_color = Color(0.93, 0.89, 0.8)
	white.roughness = 0.9
	var coat := StandardMaterial3D.new()
	coat.albedo_color = Color(0.78, 0.53, 0.28)
	coat.roughness = 0.9
	var black := StandardMaterial3D.new()
	black.albedo_color = Color(0.09, 0.07, 0.06)
	black.roughness = 0.35
	# the top of the snout running away from the eyes, the nose at its tip in sight
	white.albedo_color = Color(0.86, 0.8, 0.7)
	var sn := Mk.capsule(muzzle, 0.05, 0.26, Vector3(0, -0.118, -0.14), white)
	sn.rotation.x = PI * 0.5 - 0.12
	sn.scale = Vector3(1.15, 0.7, 1.0)
	for sx in [-1, 1]:
		var cheek := Mk.sphere(muzzle, 0.05, Vector3(sx * 0.06, -0.125, -0.09), coat, "", Vector3(0.9, 0.7, 1.4))
		cheek.rotation.y = sx * 0.2
	nose = Mk.sphere(muzzle, 0.03, Vector3(0, -0.09, -0.255), black, "Nose", Vector3(1.3, 0.85, 0.9))
	# whiskers: thin dark lines fanning out from the snout
	for sx in [-1, 1]:
		for i in 3:
			var wk := Mk.box(muzzle, Vector3(0.1, 0.0025, 0.0025), Vector3(sx * 0.09, -0.1 + i * 0.008, -0.21), black)
			wk.rotation = Vector3(0, sx * (0.25 - i * 0.12), sx * (-0.15 + i * 0.12))
	for mi in muzzle.find_children("*", "MeshInstance3D", true, false):
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var keep := nose
	Mk.merge_meshes(muzzle, false, [keep])
	muzzle.visible = false

func orbit_look(dx: float, dy: float) -> void:
	look.x = clampf(look.x + dx, -LOOK_MAX_YAW, LOOK_MAX_YAW)
	look.y = clampf(look.y + dy, -LOOK_MAX_PITCH, LOOK_MAX_PITCH)
	look_idle = 0.0

func eye_transform() -> Transform3D:
	var yaw := fp_yaw + look.x
	var fwd := Vector3(-sin(fp_yaw), 0, -cos(fp_yaw))
	var pos := dog.global_position + fwd * EYE_FWD + Vector3(0, EYE_H, 0)
	var b := Basis(Vector3.UP, yaw) * Basis(Vector3.RIGHT, deg_to_rad(EYE_PITCH) + look.y)
	return Transform3D(b, pos)

## Vertical field of view (as the follow camera keeps it) that shows FP_HFOV across.
func fp_fov(keep: int) -> float:
	if keep == Camera3D.KEEP_WIDTH:
		return FP_HFOV
	var vs := get_viewport().get_visible_rect().size
	var aspect := vs.x / maxf(vs.y, 1.0)
	return rad_to_deg(2.0 * atan(tan(deg_to_rad(FP_HFOV) * 0.5) / aspect))

func tick(dt: float) -> void:
	if dog == null:
		return
	var was := k
	if debug_k >= 0.0:
		k = debug_k
	else:
		k = move_toward(k, 1.0 if want else 0.0, dt / GLIDE)
	e = k * k * (3.0 - 2.0 * k)
	# the eyes turn smoothly, never faster than the dog itself
	fp_yaw = lerp_angle(fp_yaw, dog.heading, 1.0 - exp(-dt * 5.0)) if k > 0.0 else dog.heading
	look_idle += dt
	if look_idle > 1.2:
		look = look.move_toward(Vector2.ZERO, dt * 0.6)
	var third := follow.global_transform
	var eye := eye_transform()
	if e <= 0.0:
		global_transform = third
		fov = follow.fov
	else:
		# an arc: rise a little over the dog's back on the way in, then settle at the nose
		var p := third.origin.lerp(eye.origin, e) + Vector3(0, sin(PI * e) * 0.22, 0)
		var q := third.basis.get_rotation_quaternion().slerp(eye.basis.get_rotation_quaternion(), e)
		global_transform = Transform3D(Basis(q), p)
		fov = lerpf(follow.fov, fp_fov(follow.keep_aspect), e)
	keep_aspect = follow.keep_aspect
	# inside the last part of the glide the lens is in the dog's head: show the
	# dog's own muzzle instead of its body
	var inside := e > 0.72
	muzzle.visible = inside
	dog.body.visible = not inside
	if inside:
		twitch += dt * TAU * twitch_rate
		var tw := maxf(0.0, sin(twitch)) * 0.12
		nose.scale = Vector3(1.25 + tw, 0.85 + tw * 0.6, 0.9)
		nose.position.y = -0.09 + tw * 0.01
	if k != was and glide_log.size() < 400:
		glide_log.append([snappedf(k, 0.001), global_position])

func snapshot() -> Dictionary:
	return {"k": snappedf(k, 0.001), "want": want, "pos": Item._v(global_position), "fov": snappedf(fov, 0.1),
		"keep": "width" if keep_aspect == Camera3D.KEEP_WIDTH else "height",
		"yaw": snappedf(global_transform.basis.get_euler().y, 0.001), "pitch": snappedf(global_transform.basis.get_euler().x, 0.001),
		"muzzle": muzzle.visible, "dog_body": dog.body.visible, "follow_pos": Item._v(follow.global_position)}
