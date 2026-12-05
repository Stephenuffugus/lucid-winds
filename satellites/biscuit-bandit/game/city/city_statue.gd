class_name CityStatue
extends RefCounted
## THE STATUE OF LIBERTY, by her look, at toy scale (the young designer named her).
## Built from turned and boxed shapes into a few meshes, in parts small enough to
## build one a frame while the ferry crosses. Her own frame: she faces -z, her
## right hand is +x, her feet at y = 0 on top of the pedestal.

const BASE_H := 2.4          # the star-shaped base
const PED_H := 8.0           # the stone pedestal
const FIG_H := 10.6          # the figure, heel to the torch's flame
const C_COPPER := Color(0.37, 0.62, 0.53)
const C_COPPER_D := Color(0.27, 0.5, 0.43)
const C_COPPER_L := Color(0.5, 0.74, 0.64)
const C_FLAME := Color(0.95, 0.75, 0.3, 0.4)
const C_STONE := Color(0.74, 0.7, 0.62)
const C_STONE_D := Color(0.6, 0.57, 0.5)
const PARTS := ["base", "pedestal", "robe", "upper", "arms", "head"]

static func height() -> float:
	return BASE_H + PED_H + FIG_H

static func build_part(g: CityGeo, part: String, at: Vector3, yaw: float, grey: bool) -> void:
	var rot := Basis.from_euler(Vector3(0, yaw, 0))
	g.begin("statue|" + part)
	if grey:
		_grey(g, part, at, rot)
	else:
		_real(g, part, at, rot)
	g.end()

## Step 4: grey boxes first.
static func _grey(g: CityGeo, part: String, at: Vector3, rot: Basis) -> void:
	var c := Color(0.6, 0.6, 0.62)
	var fy := BASE_H + PED_H
	match part:
		"base": g.box(Vector3(20, BASE_H, 20), at + Vector3(0, BASE_H * 0.5, 0), c, rot)
		"pedestal": g.box(Vector3(6, PED_H, 6), at + Vector3(0, BASE_H + PED_H * 0.5, 0), c.lightened(0.1), rot)
		"robe": g.box(Vector3(2.6, 6.5, 2.2), at + Vector3(0, fy + 3.25, 0), c.darkened(0.1), rot)
		"upper": g.box(Vector3(1.2, 1.2, 1.2), at + Vector3(0, fy + 7.1, 0), c, rot)
		"arms": g.box(Vector3(0.6, 4.0, 0.6), at + rot * Vector3(1.1, fy + 8.6, 0), c, rot)
		"head": g.box(Vector3(0.5, 0.5, 0.5), at + rot * Vector3(1.1, fy + 10.9, 0), Color(0.95, 0.8, 0.3), rot)

static func _real(g: CityGeo, part: String, at: Vector3, rot: Basis) -> void:
	_grey(g, part, at, rot)

## What stops the dog: the star's wall, the pedestal (she walks round her, never up her).
static func solids(ch: CityChunk, at: Vector3, yaw: float) -> void:
	ch.solid(Vector3(15.0, 3.0, 15.0), at + Vector3(0, 1.5, 0), Mk.L_WORLD, Basis.from_euler(Vector3(0, yaw, 0)))
	ch.solid(Vector3(15.0, 3.0, 15.0), at + Vector3(0, 1.5, 0), Mk.L_WORLD, Basis.from_euler(Vector3(0, yaw + PI * 0.25, 0)))
