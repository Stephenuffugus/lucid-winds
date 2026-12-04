extends Node
## The test bridge. On the web build it puts one function on the page,
## window.bbCall(cmd, arg), and writes the answer as JSON to window.bbOut.
## Nothing runs per frame for it: it costs nothing until a test asks.
## Scenes register query handlers with Bridge.handle("name", callable).

var _cb: JavaScriptObject
var _win: JavaScriptObject
var _handlers := {}
var _first_frame_sent := false

func _ready() -> void:
	DisplayServer.window_set_title(GameInfo.GAME_TITLE)
	handle("info", func(_a): return {
		"title": GameInfo.GAME_TITLE, "version": GameInfo.VERSION,
		"engine": Engine.get_version_info().string,
		"renderer": RenderingServer.get_current_rendering_method(),
		"adapter": RenderingServer.get_video_adapter_name(),
		"api": RenderingServer.get_video_adapter_api_version(),
	})
	handle("perf", func(_a): return perf())
	if not OS.has_feature("web"):
		return
	_win = JavaScriptBridge.get_interface("window")
	_cb = JavaScriptBridge.create_callback(_on_call)
	_win.bbCall = _cb
	_send_first_frame.call_deferred()

func _send_first_frame() -> void:
	await RenderingServer.frame_post_draw
	if not _first_frame_sent:
		_first_frame_sent = true
		JavaScriptBridge.eval("window.bbFirstFrame = performance.now(); if (window.bbOnFirstFrame) window.bbOnFirstFrame();", true)

func handle(name: String, fn: Callable) -> void:
	_handlers[name] = fn

func _on_call(args: Array) -> void:
	var cmd := str(args[0]) if args.size() > 0 else ""
	var arg = args[1] if args.size() > 1 else null
	if arg is String:
		arg = JSON.parse_string(arg) if arg != "" else null
	var out = null
	if _handlers.has(cmd):
		out = _handlers[cmd].call(arg)
	else:
		out = {"error": "unknown command " + cmd}
	_win.bbOut = JSON.stringify(out)

func perf() -> Dictionary:
	return {
		"fps": Engine.get_frames_per_second(),
		"process_ms": Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0,
		"physics_ms": Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS) * 1000.0,
		"draw_calls": Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME),
		"primitives": Performance.get_monitor(Performance.RENDER_TOTAL_PRIMITIVES_IN_FRAME),
		"objects": Performance.get_monitor(Performance.RENDER_TOTAL_OBJECTS_IN_FRAME),
		"frames": Engine.get_process_frames(),
		"viewport": [get_viewport().get_visible_rect().size.x, get_viewport().get_visible_rect().size.y],
	}
