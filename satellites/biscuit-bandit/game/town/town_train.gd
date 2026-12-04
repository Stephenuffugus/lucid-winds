class_name TownTrain
extends Node3D
## A short local train over the viaduct now and then: east on the north track, a while later west on
## the south track (every PERIOD seconds, SPEED m/s). From the street it shows above the parapet and
## says "railway" where the viaduct alone read as a long wall. One mesh (about 300 triangles), no
## shadow, nothing to collide with; hidden while off the line.

const PERIOD := 90.0
const SPEED := 15.0
const C_LOCO := Color(0.16, 0.32, 0.24)
const C_COACH := Color(0.52, 0.16, 0.14)
const C_CREAM := Color(0.92, 0.86, 0.7)
const C_ROOF := Color(0.22, 0.22, 0.24)
const C_WIN := Color(0.2, 0.26, 0.32)
const C_LIGHT_ROOF := Color(0.72, 0.72, 0.74)
const C_YELLOW := Color(0.98, 0.8, 0.18)
const LENGTH := 52.0

var x0 := 0.0
var x1 := 0.0
var z := 0.0
var deck := 0.0
var t := 12.0                    # the first train comes a little after play starts
var mi: MeshInstance3D

func setup(line: TownLine, east_end: float) -> void:
	name = "Train"
	x0 = line.x0
	x1 = east_end
	z = line.z
	deck = TownLine.H
	# from the street only the top metre or two shows over the parapet: so the upper half is the
	# bright part (cream with a row of windows, a pale roof, the engine's yellow face); the first
	# version's dark windows and roof read as a slate strip, not a train
	mi = StreetGeo.baked(func(g: StreetGeo):
		g.box(Vector3(10.0, 2.0, 2.7), Vector3(-5.0, 1.3, 0), C_LOCO, false)
		g.box(Vector3(10.0, 1.2, 2.7), Vector3(-5.0, 2.9, 0), C_LOCO.lightened(0.25), false)
		g.box(Vector3(10.2, 0.3, 2.8), Vector3(-5.0, 3.65, 0), C_LIGHT_ROOF, false)
		g.box(Vector3(0.12, 2.2, 2.6), Vector3(0.02, 2.4, 0), C_YELLOW, false)
		g.box(Vector3(0.14, 0.8, 2.0), Vector3(0.04, 3.0, 0), C_WIN, false)
		for k in 3:
			var cx := -10.6 - 7.0 - k * 14.2
			g.box(Vector3(14.0, 1.8, 2.7), Vector3(cx, 1.2, 0), C_COACH, false)
			g.box(Vector3(14.0, 1.3, 2.7), Vector3(cx, 2.75, 0), C_CREAM, false)
			for w in 7:
				var wx := cx - 6.0 + w * 2.0
				for side in [-1.0, 1.0]:
					g.box(Vector3(1.3, 0.7, 0.05), Vector3(wx, 2.8, side * 1.37), C_WIN, false)
			g.box(Vector3(14.2, 0.3, 2.85), Vector3(cx, 3.55, 0), C_LIGHT_ROOF, false)
			g.box(Vector3(14.2, 0.12, 2.9), Vector3(cx, 3.36, 0), C_COACH, false))
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.visible = false
	add_child(mi)

var frozen := false              # pictures: the train held where it was put

## Pictures: put the train's front at x on the north track, going east, and hold it there.
func hold_at(x: float) -> void:
	t = (x - x0) / SPEED
	frozen = true
	_process(0.0)

func _process(dt: float) -> void:
	if not frozen:
		t += dt
	var cyc := fmod(t, PERIOD * 2.0)
	var east := cyc < PERIOD
	var run := fmod(cyc, PERIOD) * SPEED              # metres travelled this run
	var span := x1 - x0 + LENGTH
	if run > span:
		mi.visible = false
		return
	mi.visible = true
	if east:
		mi.position = Vector3(x0 + run, deck, z - 1.5)
		mi.rotation.y = 0.0
	else:
		mi.position = Vector3(x1 - run, deck, z + 1.5)
		mi.rotation.y = PI
