extends Node3D
## World-space flight interface; no camera-locked canvas.
var guide: Node3D
var mission: Node3D
var bridge: Node3D
var segments: Array[MeshInstance3D] = []
var buttons_glow: Array[StandardMaterial3D] = []
var progress_label: Label3D
var clock := 0.0
var finished: StandardMaterial3D
var current: StandardMaterial3D
var pending: StandardMaterial3D
func _ready() -> void:
	guide = get_parent()
	mission = guide.mission
	bridge = guide.bridge
	finished = bridge.material(Color("#70e7bf"),0.0,true)
	current = bridge.material(Color("#e4bc72"),0.0,true)
	pending = bridge.material(Color("#263c4b"),0.0,true)
	for i in range(6):
		var x := -0.48+0.192*float(i)
		segments.append(bridge.box_at(Vector3(x,1.395,-1.86),Vector3(0.16,0.022,0.018),pending))
	for i in range(4):
		buttons_glow.append(bridge.material(Color("#38a6b5"),0.0,true))
		mission.button_labels[i].font_size = 36
		mission.button_labels[i].pixel_size = 0.00145
		mission.button_labels[i].width = 188
		mission.button_labels[i].autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		mission.button_backplates[i].material_override = bridge.material(Color("#132b39"),0.0,true)
	mission.heading.modulate = Color("#c8f1f3")
	mission.heading.font_size = 39
	mission.info.font_size = 34
	mission.info.width = 710
	mission.info.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	mission.info.pixel_size = 0.0031
	mission.timer_label.width = 850
	mission.timer_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	mission.timer_label.pixel_size = 0.00245
	bridge.status.position = Vector3(0,1.25,-1.81)
	bridge.status.modulate = Color("#c3d7df")
	tick(0.0)
func tick(delta: float) -> void:
	clock += delta
	for i in range(6):
		segments[i].material_override = finished if mission.visited.has(i) else (current if guide.phase=="active" and mission.destination==i else pending)
	var aim_left: String = mission.aim_button(mission.left)
	var aim_right: String = mission.aim_button(mission.right)
	for i in range(4):
		if not mission.buttons[i].visible:
			continue
		var active: bool = guide.enabled.has(i) or (guide.operator_open and i==3)
		var focused: bool = aim_left==mission.button_actions[i] or aim_right==mission.button_actions[i]
		var mat := buttons_glow[i]
		mat.albedo_color = Color("#f5d390") if focused else (Color("#5cd2d2").lerp(Color("#218298"),0.15+0.12*sin(clock*2.0)) if active else Color("#244353"))
		mission.buttons[i].material_override = mat
		mission.button_labels[i].modulate = Color("#ffffff") if focused else (Color("#b9eff0") if active else Color("#c0c9d0"))
