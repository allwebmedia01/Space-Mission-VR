extends Node3D
## Modular CC0 props and a NASA probe; keep the flight deck clear for seated play.
const BASE = "res://game/space_bridge/art/"
var bridge: Node3D
var probe: Node3D
var probe_label: Label3D
var iss: Node3D
var juno: Node3D

func _ready() -> void:
	bridge = get_parent()
	# Imported props keep their authored materials and geometry.
	add_prop("computer-system", Vector3(-2.86,1.52,1.55), Vector3(0.68,1.45,0.75), 90.0)
	add_prop("computer-system", Vector3(2.86,1.52,1.55), Vector3(0.68,1.45,0.75), -90.0)
	add_prop("chair-armrest-headrest", Vector3(-2.1,0.62,0.02), Vector3(0.83,1.24,0.86), 180.0)
	add_prop("chair-armrest-headrest", Vector3(2.1,0.62,0.02), Vector3(0.83,1.24,0.86), 180.0)
	add_prop("door-double-closed", Vector3(0,1.53,3.22), Vector3(1.48,2.68,0.25), 180.0)
	for s: float in [-1.0,1.0]:
		add_prop("container-wide",Vector3(s*2.0,0.38,2.95),Vector3(1.0,0.65,0.65),0.0)
		add_prop("wall-detail",Vector3(s*3.02,1.42,2.82),Vector3(0.58,1.35,0.30),90.0*s)
		add_prop("pipe-ring-colored",Vector3(s*2.58,2.93,-0.8),Vector3(0.48,0.48,0.48),0.0)
		add_prop("floor-panel",Vector3(s*1.82,0.018,0.55),Vector3(0.72,0.055,1.55),0.0)
	# Compact CC0 cargo props stay outside the walk ring and do not add collision.
	add_prop("kaykit/cargo_A_stacked", Vector3(-2.72,0.27,-2.37), Vector3(0.67,0.54,0.55), 14.0)
	add_prop("kaykit/containers_B", Vector3(2.51,0.21,2.5), Vector3(0.58,0.42,0.52), -12.0)
	# Small museum placard and original spacecraft model in Saturn orbit.
	probe = add_prop("cassini",Vector3(-9,3.2,-24),Vector3(5.3,5.3,5.3),-25.0)
	iss = add_prop("iss",Vector3(-9,4,-28),Vector3(8,6,7),-15.0)
	juno = add_prop("juno",Vector3(-9,4,-28),Vector3(6,5,5),-18.0)
	iss.hide()
	juno.hide()
	probe_label = bridge.text_at(Vector3(-2.18,2.65,-3.02),"CASSINI-HUYGENS / NASA",23,Color("#a6d9f5"),0.002)
	# Mild local fill lights, no dynamic shadows.
	for s: float in [-1.0,1.0]:
		var light := OmniLight3D.new()
		light.position = Vector3(s*2.2,2.6,-0.4)
		light.light_color = Color("#7caad9") if s < 0 else Color("#ffd1a1")
		light.light_energy = 0.38
		light.omni_range = 4.2
		light.shadow_enabled = false
		add_child(light)

func add_prop(id: String, at: Vector3, maximum: Vector3, yaw: float) -> Node3D:
	var packed := load(BASE + id + (".gltf" if id.begins_with("kaykit/") else ".glb")) as PackedScene
	if packed == null:
		push_error("Missing art prop: "+id)
		return Node3D.new()
	var anchor := Node3D.new()
	anchor.name = id.get_file().replace("-","_")
	add_child(anchor,true)
	var model := packed.instantiate() as Node3D
	anchor.add_child(model)
	var bounds := AABB()
	var first := true
	for m in model.find_children("*","MeshInstance3D",true,false):
		var mi := m as MeshInstance3D
		if mi.mesh == null:
			continue
		var local_bounds := (anchor.global_transform.affine_inverse()*mi.global_transform)*mi.get_aabb()
		bounds = local_bounds if first else bounds.merge(local_bounds)
		first = false
	if first:
		push_error("No mesh in "+id)
		return anchor
	# Uniform scale and center normalization preserve authored proportions.
	var b := bounds.size
	var factor := minf(maximum.x/maxf(b.x,0.001),minf(maximum.y/maxf(b.y,0.001),maximum.z/maxf(b.z,0.001)))
	model.scale = Vector3.ONE*factor
	model.position = -bounds.get_center()*factor
	anchor.position = at
	anchor.rotation_degrees.y = yaw
	return anchor

func _process(delta: float) -> void:
	if not is_instance_valid(probe) or not is_instance_valid(bridge.mission):
		return
	probe.visible = bridge.mission.destination == 0 and not bridge.mission.warp_active and bridge.mission.guide.phase in ["active","success"]
	iss.visible = bridge.mission.destination == 1 and not bridge.mission.warp_active and bridge.mission.guide.phase in ["active","success"]
	juno.visible = bridge.mission.destination == 4 and not bridge.mission.warp_active and bridge.mission.guide.phase in ["active","success"]
	probe_label.visible = probe.visible or iss.visible or juno.visible
	probe_label.text = "สถานีอวกาศนานาชาติ / NASA" if iss.visible else ("ยานจูโน / NASA" if juno.visible else "ยานแคสสินี / NASA")
	if probe.visible:
		probe.rotate_y(delta*0.025)
