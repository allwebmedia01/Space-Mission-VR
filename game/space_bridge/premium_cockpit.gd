extends Node3D
## Detailed structural finish with instanced hardware and reusable PBR materials.
func _ready() -> void:
	var bridge: Node3D = get_parent()
	var graphite: StandardMaterial3D = bridge.material(Color("#26333d"),0.38)
	graphite.roughness = 0.64
	var alloy: StandardMaterial3D = bridge.material(Color("#788690"),0.55)
	alloy.roughness = 0.53
	var gasket: StandardMaterial3D = bridge.material(Color("#101820"),0.05)
	gasket.roughness = 0.92
	var accent: StandardMaterial3D = bridge.material(Color("#c4a16b"),0.3)
	var bolt_positions: Array[Vector3] = []
	for s: float in [-1.0,1.0]:
		bridge.box_at(Vector3(s*2.67,2.94,-3.02),Vector3(0.34,0.56,0.20),graphite,Vector3(0,0,s*28))
		bridge.box_at(Vector3(s*2.67,1.09,-3.02),Vector3(0.42,0.24,0.20),graphite,Vector3(0,0,-s*15))
		bridge.beam(Vector3(s*2.60,1.20,-3.11),Vector3(s*2.43,2.76,-3.11),0.055,gasket)
		bridge.box_at(Vector3(s*1.76,0.65,-1.22),Vector3(1.06,0.34,0.10),graphite)
		bridge.box_at(Vector3(s*1.76,0.65,-1.156),Vector3(0.91,0.24,0.032),gasket)
		bridge.box_at(Vector3(s*1.76,0.52,-1.133),Vector3(0.83,0.025,0.025),accent)
		for j in range(6):
			bolt_positions.append(Vector3(s*1.76-0.40+j*0.16,0.79,-1.14))
		for j in range(4):
			var z := -2.0+float(j)*1.3
			bridge.box_at(Vector3(s*3.04,2.72,z),Vector3(0.10,0.44,0.78),graphite)
			bridge.box_at(Vector3(s*2.975,2.72,z),Vector3(0.025,0.35,0.64),gasket)
	bridge.box_at(Vector3(0,3.14,-2.88),Vector3(4.25,0.12,0.24),graphite)
	bridge.box_at(Vector3(0,3.05,-2.75),Vector3(3.6,0.025,0.06),alloy)
	var mesh := CylinderMesh.new()
	mesh.top_radius = 0.024
	mesh.bottom_radius = 0.024
	mesh.height = 0.018
	mesh.radial_segments = 6
	mesh.material = alloy
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = mesh
	mm.instance_count = bolt_positions.size()
	for i in range(bolt_positions.size()):
		mm.set_instance_transform(i,Transform3D(Basis(Vector3.RIGHT,PI/2.0),bolt_positions[i]))
	var hardware := MultiMeshInstance3D.new()
	hardware.multimesh = mm
	add_child(hardware)
