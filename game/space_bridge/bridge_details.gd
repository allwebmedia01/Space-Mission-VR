extends Node3D
## Reusable, lightweight bridge detailing and synthesized original audio.
var bridge: Node3D
var engine_audio: AudioStreamPlayer3D
var scan_audio: AudioStreamPlayer
var indicator: Node3D
var previous_scan := false
var previous_complete := false

func _ready() -> void:
	bridge = get_parent()
	var panel: StandardMaterial3D = bridge.material(Color("#172433"),0.35)
	var silver: StandardMaterial3D = bridge.material(Color("#8292a0"),0.38)
	var dark: StandardMaterial3D = bridge.material(Color("#080d16"),0.05)
	var ice: StandardMaterial3D = bridge.material(Color("#54d7ff"),0.0,true)
	var gold: StandardMaterial3D = bridge.material(Color("#ffc16d"),0.0,true)
	for side: float in [-1.0,1.0]:
		# Angular ribs, floor rails, equipment recesses and console surrounds.
		for z: float in [-2.5,-0.2,2.1]:
			bridge.beam(Vector3(side*3.18,0.18,z),Vector3(side*3.18,1.05,z-0.2),0.18,silver)
			bridge.beam(Vector3(side*3.18,2.8,z),Vector3(side*2.65,3.32,z-0.2),0.19,silver)
			bridge.box_at(Vector3(side*3.12,0.62,z),Vector3(0.16,0.28,0.65),dark)
			bridge.box_at(Vector3(side*3.02,0.65,z),Vector3(0.035,0.035,0.43),ice)
		bridge.box_at(Vector3(side*2.65,0.015,0.0),Vector3(0.44,0.035,7.0),dark)
		for i in range(14):
			bridge.box_at(Vector3(side*2.65,0.038,-3.1+i*0.46),Vector3(0.36,0.018,0.025),silver)
		bridge.box_at(Vector3(side*1.84,1.13,-2.02),Vector3(1.0,0.24,0.12),panel)
		bridge.box_at(Vector3(side*1.84,1.16,-1.95),Vector3(0.87,0.17,0.024),dark)
		for i in range(5):
			var h := 0.035+float((i*3)%5)*0.019
			bridge.box_at(Vector3(side*1.84-0.28+i*0.14,1.11+h/2.0,-1.93),Vector3(0.065,h,0.022),ice if i<4 else gold)
		for i in range(5):
			var knob := MeshInstance3D.new()
			var cm := CylinderMesh.new()
			cm.top_radius = 0.034
			cm.bottom_radius = 0.038
			cm.height = 0.035
			cm.radial_segments = 12
			knob.mesh = cm
			knob.material_override = silver
			knob.position = Vector3(side*1.75-0.32+i*0.16,1.06,-1.42)
			add_child(knob)
		bridge.box_at(Vector3(side*1.32,0.77,0.65),Vector3(0.2,0.23,1.15),panel)
		bridge.box_at(Vector3(side*1.32,0.9,0.65),Vector3(0.15,0.04,1.04),dark)
		bridge.box_at(Vector3(side*1.32,0.93,0.24),Vector3(0.095,0.035,0.12),gold)
		bridge.box_at(Vector3(side*2.65,2.93,3.6),Vector3(0.55,0.22,0.08),dark)
		bridge.text_at(Vector3(side*2.65,2.93,3.54),"ชั้น 01",24,Color("#73dcff"),0.002).rotation_degrees.y=180
	# Ceiling panels and rear hatch.
	for z in [-2.2,-0.7,0.8,2.3]:
		bridge.box_at(Vector3(0,3.26,z),Vector3(2.4,0.11,0.7),panel)
		bridge.box_at(Vector3(0,3.18,z),Vector3(1.6,0.025,0.045),ice)
	bridge.box_at(Vector3(0,1.55,3.59),Vector3(1.38,2.85,0.16),dark)
	bridge.box_at(Vector3(0,1.55,3.46),Vector3(1.2,2.65,0.12),panel)
	for s: float in [-1.0,1.0]:
		bridge.box_at(Vector3(s*0.67,1.55,3.38),Vector3(0.045,2.72,0.035),ice)
	bridge.text_at(Vector3(0,2.77,3.36),"ประตูยาน / ปิดสนิท",30,Color("#ffc16d"),0.002).rotation_degrees.y=180
	# Front HUD detail: fixed in world, not attached to user's face.
	indicator = bridge.box_at(Vector3(0.55,1.46,-1.89),Vector3(0.06,0.018,0.035),ice)
	bridge.text_at(Vector3(0,0.23,-2.98),"PLANET TEXTURES: SOLAR SYSTEM SCOPE  /  CC BY 4.0",18,Color("#8aa0b5"),0.0018)
	astronomy_panel(Vector3(-2.72, 2.12, -2.9), Vector2(0.98, 0.567), preload("res://game/space_bridge/astronomy/Webb-Cosmic-Cliffs.jpg"), "หน้าผาจักรวาล / คารินา", "NASA, ESA, CSA, and STScI")
	astronomy_panel(Vector3(2.85, 2.77, -2.9), Vector2(0.46, 0.46), preload("res://game/space_bridge/astronomy/Webb-Pillars-of-Creation.jpg"), "เสาหลักแห่งการก่อกำเนิด", "NASA, ESA, CSA, STScI\nJ. DePasquale, A. Koekemoer, A. Pagan (STScI)")
	engine_audio = AudioStreamPlayer3D.new()
	engine_audio.stream = tone(true)
	engine_audio.volume_db = -24.0
	engine_audio.position = Vector3(0,0,2.6)
	add_child(engine_audio)
	engine_audio.play()
	scan_audio = AudioStreamPlayer.new()
	scan_audio.volume_db = -13.0
	add_child(scan_audio)

func astronomy_panel(at: Vector3, size: Vector2, photo: Texture2D, title: String, credit: String) -> void:
	var frame: StandardMaterial3D = bridge.material(Color("#142332"), 0.35)
	bridge.box_at(at - Vector3(0, 0, 0.04), Vector3(size.x + 0.10, size.y + 0.14, 0.06), frame)
	var quad := QuadMesh.new()
	quad.size = size
	var image_material := StandardMaterial3D.new()
	image_material.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	image_material.albedo_texture = photo
	var panel := MeshInstance3D.new()
	panel.name = "AstronomyPanel"
	panel.mesh = quad
	panel.material_override = image_material
	panel.position = at
	add_child(panel, true)
	bridge.text_at(at + Vector3(0, size.y * 0.5 + 0.10, 0.01), title, 28, Color("#8ee9ff"), 0.002)
	bridge.text_at(at + Vector3(0, -size.y * 0.5 - 0.11, 0.01), credit, 22, Color("#c6d9eb"), 0.0015)

func tone(looping: bool) -> AudioStreamWAV:
	var wav := AudioStreamWAV.new()
	wav.format = AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate = 22050
	var duration := 2.0 if looping else 0.45
	var count := int(float(wav.mix_rate)*duration)
	var bytes := PackedByteArray()
	bytes.resize(count*2)
	for i in range(count):
		var t := float(i)/float(wav.mix_rate)
		var v := 0.0
		if looping:
			v = sin(TAU*55.0*t)*0.48 + sin(TAU*110.0*t)*0.18 + sin(TAU*165.0*t)*0.08
			v *= 0.9+0.1*sin(TAU*0.5*t)
		else:
			v = sin(TAU*(530.0*t+180.0*t*t))*sin(PI*t/duration)*0.6
		bytes.encode_s16(i*2,int(clampf(v,-1.0,1.0)*26000.0))
	wav.data = bytes
	if looping:
		wav.loop_mode = AudioStreamWAV.LOOP_FORWARD
		wav.loop_end = count
	return wav

func _process(_delta: float) -> void:
	if not is_instance_valid(bridge):
		return
	var active: bool = bridge.scanning
	var complete: bool = bridge.completed
	if (active and not previous_scan) or (complete and not previous_complete):
		scan_audio.stream = tone(false)
		scan_audio.play()
	indicator.visible = active or complete
	previous_scan = active
	previous_complete = complete
