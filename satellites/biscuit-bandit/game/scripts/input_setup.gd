class_name InputSetup
## Input actions, made in code (the text form of InputEvent objects in
## project.godot is long and easy to break). Keyboard and mouse, gamepad.

static func ensure() -> void:
	if InputMap.has_action("grab"):
		return
	_act("move_left", [KEY_A, KEY_LEFT], [], [[JOY_AXIS_LEFT_X, -1.0]])
	_act("move_right", [KEY_D, KEY_RIGHT], [], [[JOY_AXIS_LEFT_X, 1.0]])
	_act("move_forward", [KEY_W, KEY_UP], [], [[JOY_AXIS_LEFT_Y, -1.0]])
	_act("move_back", [KEY_S, KEY_DOWN], [], [[JOY_AXIS_LEFT_Y, 1.0]])
	_act("cam_left", [KEY_J], [], [[JOY_AXIS_RIGHT_X, -1.0]])
	_act("cam_right", [KEY_L], [], [[JOY_AXIS_RIGHT_X, 1.0]])
	_act("cam_up", [KEY_I], [], [[JOY_AXIS_RIGHT_Y, -1.0]])
	_act("cam_down", [KEY_K], [], [[JOY_AXIS_RIGHT_Y, 1.0]])
	_act("sprint", [KEY_SHIFT], [], [[JOY_AXIS_TRIGGER_RIGHT, 1.0]])
	_act("walk", [KEY_ALT], [], [])
	_act("grab", [KEY_E, KEY_ENTER], [JOY_BUTTON_A], [], [MOUSE_BUTTON_LEFT])
	_act("jump", [KEY_SPACE], [JOY_BUTTON_B], [])
	_act("bark", [KEY_Q], [JOY_BUTTON_X], [])
	_act("sit", [KEY_R], [JOY_BUTTON_Y], [])
	_act("turn", [KEY_T], [JOY_BUTTON_LEFT_SHOULDER, JOY_BUTTON_RIGHT_SHOULDER], [])
	_act("hello", [KEY_E], [], [])     # the paw: E says hello while someone is in reach, else E is Grab (dog.gd)
	_act("restart", [KEY_ENTER, KEY_SPACE, KEY_E], [JOY_BUTTON_START], [])

static func _act(name: String, keys: Array, buttons: Array, axes: Array, mouse: Array = []) -> void:
	InputMap.add_action(name, 0.2)
	for k in keys:
		var e := InputEventKey.new()
		e.physical_keycode = k
		InputMap.action_add_event(name, e)
	for b in buttons:
		var e := InputEventJoypadButton.new()
		e.button_index = b
		InputMap.action_add_event(name, e)
	for a in axes:
		var e := InputEventJoypadMotion.new()
		e.axis = a[0]
		e.axis_value = a[1]
		InputMap.action_add_event(name, e)
	for m in mouse:
		var e := InputEventMouseButton.new()
		e.button_index = m
		InputMap.action_add_event(name, e)
