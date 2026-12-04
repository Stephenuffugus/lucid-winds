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
	mi = StreetGeo.baked(func(g: StreetGeo):
		# the engine (front at +x), then three coaches behind it
		g.box(Vector3(10.0, 3.2, 2.7), Vector3(-5.0, 1.9, 0), C_LOCO, false)
		g.box(Vector3(10.2, 0.25, 2.8), Vector3(-5.0, 3.6, 0), C_ROOF, false)
		g.box(Vector3(0.1, 1.0, 2.0), Vector3(0.02, 2.6, 0), C_WIN, false)
		g.box(Vector3(10.05, 0.2, 2.75), Vector3(-5.0, 1.2, 0), Color(0.9, 0.75, 0.2), false)
		for k in 3:
			var cx := -10.6 - 7.0 - k * 14.2
			g.box(Vector3(14.0, 3.0, 2.7), Vector3(cx, 1.8, 0), C_COACH, false)
			g.box(Vector3(14.1, 0.5, 2.75), Vector3(cx, 2.7, 0), C_CREAM, false)
			g.box(Vector3(12.6, 0.62, 2.78), Vector3(cx, 2.68, 0), C_WIN, false)
			g.box(Vector3(14.2, 0.25, 2.85), Vector3(cx, 3.42, 0), C_ROOF, false))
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
