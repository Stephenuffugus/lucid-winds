extends Node
## The SOUND lane's probe: how the phone build plays sound FILES (step 1 of brief 109).
## Built only by test/sound-files-build.sh with test files made in code; never the game.
## Bridge "probe": {"info":1} | {"play": "res://...", "mode": "sample"|"stream"} |
## {"fetch": "music/x.ogg", "mode": ...} | {"result":1} | {"stop":1} | {"worst_reset":1}

var players: Array = []
var result := {}
var worst_ms := 0.0
var _last := 0

func _ready() -> void:
	Bridge.handle("probe", func(a): return cmd(a if a is Dictionary else {}))

func _process(_dt: float) -> void:
	var now := Time.get_ticks_usec()
	if _last > 0:
		worst_ms = maxf(worst_ms, (now - _last) / 1000.0)
	_last = now

func cmd(a: Dictionary) -> Dictionary:
	if a.has("info"):
		return {"playback_web": ProjectSettings.get_setting("audio/general/default_playback_type.web", -1),
			"mix_rate": AudioServer.get_mix_rate(), "files": Array(ResourceLoader.list_directory("res://sound/files")),
			"music": Array(ResourceLoader.list_directory("res://sound/music")), "mem": OS.get_static_memory_usage()}
	if a.has("play"):
		var m0 := OS.get_static_memory_usage()
		var t0 := Time.get_ticks_usec()
		var st = load(str(a["play"]))
		var t1 := Time.get_ticks_usec()
		if st == null:
			return {"error": "load failed", "path": a["play"]}
		var r := _play(st, str(a.get("mode", "sample")))
		r["load_ms"] = (t1 - t0) / 1000.0
		r["mem_grew"] = OS.get_static_memory_usage() - m0
		return r
	if a.has("fetch"):
		result = {"url": a["fetch"], "state": "fetching"}
		var h := HTTPRequest.new()
		add_child(h)
		var t0 := Time.get_ticks_usec()
		var mode := str(a.get("mode", "stream"))
		var url := str(a["fetch"])
		h.request_completed.connect(func(res, code, _hd, body: PackedByteArray):
			var t1 := Time.get_ticks_usec()
			result["http"] = code
			result["bytes"] = body.size()
			result["fetch_ms"] = (t1 - t0) / 1000.0
			var st: AudioStream = null
			var m0 := OS.get_static_memory_usage()
			if url.ends_with(".ogg"):
				st = AudioStreamOggVorbis.load_from_buffer(body)
			elif url.ends_with(".mp3"):
				st = AudioStreamMP3.load_from_buffer(body)
			var t2 := Time.get_ticks_usec()
			result["decode_ms"] = (t2 - t1) / 1000.0
			if st == null:
				result["state"] = "not a sound"
				return
			var r := _play(st, mode)
			r["mem_grew"] = OS.get_static_memory_usage() - m0
			result.merge(r)
			result["state"] = "playing"
			h.queue_free())
		h.request(url)
		return {"ok": true}
	if a.has("result"):
		return result
	if a.has("stop"):
		for p in players:
			p.stop()
			p.queue_free()
		players.clear()
		return {"ok": true}
	if a.has("worst_reset"):
		var w := worst_ms
		worst_ms = 0.0
		return {"worst_ms": w}
	return {"error": "?"}

func _play(st: AudioStream, mode: String) -> Dictionary:
	var p := AudioStreamPlayer.new()
	p.playback_type = AudioServer.PLAYBACK_TYPE_SAMPLE if mode == "sample" else AudioServer.PLAYBACK_TYPE_STREAM
	p.stream = st
	add_child(p)
	players.append(p)
	var t0 := Time.get_ticks_usec()
	p.play()
	return {"class": st.get_class(), "length_s": snappedf(st.get_length(), 0.01), "play_ms": (Time.get_ticks_usec() - t0) / 1000.0, "mode": mode}
