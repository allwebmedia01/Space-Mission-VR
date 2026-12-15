extends Node3D
## Original offline soundtrack, event effects and controller feedback.
var guide: Node3D
var music: AudioStreamPlayer
var effects: AudioStreamPlayer
var engine: AudioStreamPlayer3D
var phase_before := ""
var stage_before := -1
var speed_before := -1
var muted := false
var events := 0
var haptics_enabled := true
const BASE = "res://game/space_bridge/guide/audio/"

func _ready() -> void:
	guide = get_parent()
	music = AudioStreamPlayer.new()
	music.stream = preload("res://game/space_bridge/guide/audio/ambient.wav")
	(music.stream as AudioStreamWAV).loop_mode = AudioStreamWAV.LOOP_FORWARD
	(music.stream as AudioStreamWAV).loop_end = int((music.stream as AudioStreamWAV).get_length()*22050)
	music.volume_db = -24
	add_child(music)
	effects = AudioStreamPlayer.new()
	effects.volume_db = -13
	add_child(effects)
	engine = AudioStreamPlayer3D.new()
	engine.stream = preload("res://game/space_bridge/guide/audio/engine.wav")
	(engine.stream as AudioStreamWAV).loop_mode = AudioStreamWAV.LOOP_FORWARD
	(engine.stream as AudioStreamWAV).loop_end = int((engine.stream as AudioStreamWAV).get_length()*22050)
	engine.position = Vector3(0,0.1,2.5)
	engine.volume_db = -27
	add_child(engine)
	if DisplayServer.get_name() != "headless":
		music.play()
		engine.play()

func event(id: String, amplitude: float, duration: float) -> void:
	events += 1
	if DisplayServer.get_name() != "headless" and not muted:
		effects.stream = load(BASE+id+".wav") as AudioStream
		effects.play()
	if haptics_enabled:
		for c in [guide.mission.left,guide.mission.right]:
			if c.get_is_active():
				c.trigger_haptic_pulse("haptic",0.0,amplitude,duration,0.0)

func set_muted(on: bool) -> void:
	muted = on
	music.volume_db = -80 if on else -24
	engine.volume_db = -80 if on else -27
	if on:
		effects.stop()

func tick(delta: float) -> void:
	var phase: String = guide.phase
	var d: int = guide.mission.destination
	var stage: int = guide.stage
	var speed: int = guide.value
	if phase != phase_before:
		match phase:
			"boot": event("startup",0.28,0.45)
			"warp": event("warp",0.38,0.65)
			"success": event("success",0.18,0.16)
			"bonus": event("warp",0.20,0.25)
			"end": event("success",0.20,0.25)
	elif phase == "active":
		if d==2 and speed_before>speed:
			event("brake",0.25,0.22)
		elif d in [1,4] and stage != stage_before:
			event("alert",0.16,0.13)
	phase_before = phase
	stage_before = stage
	speed_before = speed
	var target_db := -26.0 if guide.voice.playing else -19.0
	music.volume_db = -80.0 if muted else lerpf(music.volume_db,target_db,minf(delta*3.0,1.0))
	engine.volume_db = -80.0 if muted else (-19.0 if phase=="warp" else (-34.0 if phase=="start" else -28.0))
	engine.pitch_scale = 1.3 if phase=="warp" else 1.0
