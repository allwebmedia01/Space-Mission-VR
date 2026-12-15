extends Node3D
## Non-interactive flight deck finish. No collision or mission input.
func _ready() -> void:
	var bridge: Node3D = get_parent()
	var surround: StandardMaterial3D = bridge.material(Color("#414746"), 0.35)
	surround.roughness = 0.78
	var ivory: StandardMaterial3D = bridge.material(Color("#abb0aa"), 0.12)
	ivory.roughness = 0.83
	var rubber: StandardMaterial3D = bridge.material(Color("#272929"), 0.03)
	rubber.roughness = 0.95
	var steel: StandardMaterial3D = bridge.material(Color("#777c7d"), 0.50)
	var soft_white: StandardMaterial3D = bridge.material(Color("#bcb9a9"), 0.0, true)
	var amber: StandardMaterial3D = bridge.material(Color("#a56a35"), 0.0, true)
	for s: float in [-1.0, 1.0]:
		# Reinforced window feet and upper mounting plates; keep the view center open.
		bridge.box_at(Vector3(s * 2.73, 1.05, -3.20), Vector3(0.44, 0.25, 0.16), surround)
		bridge.box_at(Vector3(s * 2.47, 2.99, -3.20), Vector3(0.46, 0.19, 0.14), ivory)
		for dx: float in [-0.12, 0.12]:
			bridge.box_at(Vector3(s * 2.73 + dx, 1.07, -3.106), Vector3(0.035, 0.035, 0.02), steel)
		# Physical service panels below the existing operator displays.
		bridge.box_at(Vector3(s * 2.02, 0.54, -1.08), Vector3(0.64, 0.36, 0.045), surround)
		bridge.box_at(Vector3(s * 2.02, 0.54, -1.049), Vector3(0.51, 0.25, 0.025), rubber)
		for i in range(6):
			var x := s * 2.02 - 0.19 + float(i) * 0.076
			bridge.box_at(Vector3(x, 0.59, -1.03), Vector3(0.028, 0.057, 0.023), steel, Vector3(18.0, 0.0, 0.0))
			bridge.box_at(Vector3(x, 0.48, -1.03), Vector3(0.018, 0.018, 0.018), amber if i == 0 else soft_white)
		bridge.text_at(Vector3(s * 2.02, 0.76, -1.025), "ระบบไฟฟ้า" if s < 0.0 else "ควบคุมอากาศ", 24, Color("#d4d7cb"), 0.0014)
		# Cream-colored service lockers below the side windows.
		for z: float in [-0.6, 0.6]:
			bridge.box_at(Vector3(s * 3.14, 0.52, z), Vector3(0.12, 0.65, 0.92), ivory)
			bridge.box_at(Vector3(s * 3.067, 0.72, z), Vector3(0.039, 0.035, 0.30), rubber)
	# Subdued utility fixtures; the colored indicators remain for gameplay.
	for z: float in [-1.8, 0.1, 2.0]:
		bridge.box_at(Vector3(0.0, 3.12, z), Vector3(0.83, 0.035, 0.16), rubber)
		bridge.box_at(Vector3(0.0, 3.097, z), Vector3(0.65, 0.012, 0.07), soft_white)
	# Replace the bright toy-like side screens with restrained flight instruments.
	for side: float in [-1.0,1.0]:
		var x := side*2.05
		var panel := Node3D.new()
		panel.position = Vector3(x,1.34,-1.78)
		panel.rotation_degrees = Vector3(-12,side*-12,0)
		add_child(panel)
		var case_mesh := BoxMesh.new()
		case_mesh.size = Vector3(0.96,0.53,0.13)
		var case_node := MeshInstance3D.new()
		case_node.mesh = case_mesh
		case_node.material_override = surround
		panel.add_child(case_node)
		var display := MeshInstance3D.new()
		var quad := QuadMesh.new()
		quad.size = Vector2(0.88,0.45)
		display.mesh = quad
		var screen := ShaderMaterial.new()
		screen.shader = preload("res://game/space_bridge/instrument.gdshader")
		display.material_override = screen
		display.position.z = 0.071
		panel.add_child(display)
		var label := Label3D.new()
		label.text = "ระบบนำทาง" if side < 0.0 else "ระบบยังชีพ"
		label.font = preload("res://game/space_bridge/guide/NotoSansThai.ttf")
		label.font_size = 36
		label.pixel_size = 0.002
		label.modulate = Color("#e1f1ed")
		label.outline_size = 0
		label.position = Vector3(0,0.153,0.08)
		panel.add_child(label)
		var data := Label3D.new()
		data.text = "สำรวจวงโคจร" if side < 0.0 else "ระบบปกติ"
		data.font = preload("res://game/space_bridge/guide/NotoSansThai.ttf")
		data.font_size = 27
		data.pixel_size = 0.0016
		data.modulate = Color("#a8d8ce")
		data.outline_size = 0
		data.position = Vector3(0,-0.15,0.08)
		panel.add_child(data)
	# Additional service-bay detailing, layered on the central console.
	bridge.box_at(Vector3(0,0.61,-1.357),Vector3(1.38,0.60,0.055),surround)
	bridge.box_at(Vector3(0,0.61,-1.321),Vector3(1.25,0.49,0.026),rubber)
	for i in range(10):
		bridge.box_at(Vector3(-0.49+i*0.109,0.53,-1.30),Vector3(0.075,0.16,0.020),steel)
	bridge.text_at(Vector3(0,0.80,-1.30),"แผงบริการระบบยาน",24,Color("#cdd4cc"),0.0015)
