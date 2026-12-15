extends Node3D
## Comfort-first orbital piloting, missions, and exhibition reset.
const NAMES = ["SATURN","EARTH","MOON","MARS","JUPITER","NEPTUNE"]
const MAPS = [
	preload("res://game/space_bridge/textures/2k_saturn.jpg"),
	preload("res://game/space_bridge/textures/2k_earth_daymap.jpg"),
	preload("res://game/space_bridge/textures/2k_moon.jpg"),
	preload("res://game/space_bridge/textures/2k_mars.jpg"),
	preload("res://game/space_bridge/textures/2k_jupiter.jpg"),
	preload("res://game/space_bridge/textures/2k_neptune.jpg")
]
const FACTS = ["Rings contain ice and rock","Our home planet has liquid oceans","Earth's only natural satellite","Iron oxide gives Mars its red color","Largest planet in the Solar System","Strong winds in a distant ice giant"]
var bridge: Node3D
var origin: XROrigin3D
var left: XRController3D
var right: XRController3D
var nav: Label3D
var info: Label3D
var heading: Label3D
var lever: Node3D
var ring: MeshInstance3D
var portal: Node3D
var portal_mesh: MeshInstance3D
var buttons: Array[MeshInstance3D] = []
var button_labels: Array[Label3D] = []
var button_backplates: Array[MeshInstance3D] = []
var pointers: Array[MeshInstance3D] = []
var guide: Node3D
var button_actions = ["next","scan","warp","reset"]
var destination := 0
var selected := 0
var score := 0
var visited: Array[int] = []
var warp_time := 0.0
var warp_active := false
var idle := 0.0
var attract := false
var steering := Vector2.ZERO
var offset := Vector2.ZERO
var throttle := 0.0
var gripping := false
var pinch := [false,false]
var hand_dots: Array[MeshInstance3D] = []
var hud_mat: StandardMaterial3D
var selected_mat: StandardMaterial3D
var timer_label: Label3D

func _ready() -> void:
	bridge = get_parent()
	origin = bridge.get_parent().get_node("XROrigin3D")
	left = origin.get_node("LeftHand")
	right = origin.get_node("RightHand")
	ring = bridge.get_node("SaturnRings")
	hud_mat = bridge.material(Color("#16445c"),0.0,true)
	selected_mat = bridge.material(Color("#4ee6ff"),0.0,true)
	bridge.box_at(Vector3(0,2.78,-3.16),Vector3(2.65,0.56,0.06),bridge.black)
	bridge.box_at(Vector3(0,1.46,-1.96),Vector3(1.33,0.16,0.055),bridge.black)
	heading = bridge.text_at(Vector3(0,2.97,-3.11),"",42,Color("#b1e9ff"),0.003)
	nav = bridge.text_at(Vector3(0,1.46,-1.89),"",31,Color("#8cecff"),0.0018)
	info = bridge.text_at(Vector3(0,2.78,-3.11),"",35,Color("#e1f4ff"),0.0035)
	timer_label = bridge.text_at(Vector3(0,2.59,-3.11),"",29,Color("#ffc16d"),0.0028)
	for i in range(4):
		var x := -0.48+float(i)*0.32
		var button: MeshInstance3D = bridge.box_at(Vector3(x,1.07,-1.49),Vector3(0.25,0.055,0.19),hud_mat)
		buttons.append(button)
		var backing: MeshInstance3D = bridge.box_at(Vector3(x,1.16,-1.59),Vector3(0.30,0.15,0.048),bridge.black)
		button_backplates.append(backing)
		var label: Label3D = bridge.text_at(Vector3(x,1.16,-1.56),"",30,Color.WHITE,0.00165)
		button_labels.append(label)
	lever = Node3D.new()
	lever.position = Vector3(0.89,0.99,-0.72)
	add_child(lever)
	var stick := MeshInstance3D.new()
	var shaft := CylinderMesh.new()
	shaft.top_radius = 0.027
	shaft.bottom_radius = 0.036
	shaft.height = 0.24
	stick.mesh = shaft
	stick.position.y = 0.12
	stick.material_override = bridge.trim
	lever.add_child(stick)
	var grip := MeshInstance3D.new()
	var grip_mesh := CapsuleMesh.new()
	grip_mesh.radius = 0.065
	grip_mesh.height = 0.17
	grip.mesh = grip_mesh
	grip.position.y = 0.25
	grip.rotation_degrees.z = 90
	grip.material_override = selected_mat
	lever.add_child(grip)
	portal = Node3D.new()
	portal.position = Vector3(0,2,-25)
	add_child(portal)
	portal_mesh = MeshInstance3D.new()
	var tunnel := TorusMesh.new()
	tunnel.inner_radius = 3.8
	tunnel.outer_radius = 8.2
	tunnel.rings = 64
	tunnel.ring_segments = 12
	portal_mesh.mesh = tunnel
	portal_mesh.rotation_degrees.x = 90
	var sm := ShaderMaterial.new()
	sm.shader = preload("res://game/space_bridge/warp.gdshader")
	portal_mesh.material_override = sm
	portal.add_child(portal_mesh)
	portal.hide()
	for i in range(2):
		var dot_mesh := MeshInstance3D.new()
		var sphere := SphereMesh.new()
		sphere.radius = 0.018
		sphere.height = 0.036
		sphere.radial_segments = 8
		sphere.rings = 4
		dot_mesh.mesh = sphere
		dot_mesh.material_override = selected_mat
		add_child(dot_mesh)
		dot_mesh.hide()
		hand_dots.append(dot_mesh)
	guide = Node3D.new()
	guide.name = "MissionGuide"
	guide.set_script(preload("res://game/space_bridge/guide/mission_guide.gd"))
	add_child(guide)
	make_pointer(left)
	make_pointer(right)

func update_hud() -> void:
	if is_instance_valid(guide):
		guide.render_hud()

func command(action: String) -> void:
	idle = 0.0
	attract = false
	if not is_instance_valid(guide):
		return
	var index := button_actions.find(action)
	if index >= 0:
		guide.accept(index)


func reset_session() -> void:
	score = 0
	visited.clear()
	selected = 0
	destination = 0
	warp_active = false
	warp_time = 0.0
	portal.hide()
	bridge.scanning = false
	bridge.completed = false
	bridge.progress = 0.0
	throttle = 0.0
	offset = Vector2.ZERO
	gripping = false
	apply_destination()
	if is_instance_valid(guide):
		guide.reset()
	idle = 0.0
	attract = false
	update_hud()

func apply_destination() -> void:
	var sm := bridge.planet.material_override as ShaderMaterial
	sm.set_shader_parameter("planet_map",MAPS[destination])
	sm.set_shader_parameter("destination",destination)
	ring.visible = destination == 0
	bridge.planet.scale = Vector3.ONE * (0.55 if destination == 2 else 1.0)
	bridge.planet.show()
	bridge.status.text = "พร้อมปฏิบัติภารกิจ"
	update_hud()

func make_pointer(controller: XRController3D) -> void:
	var ray := MeshInstance3D.new()
	var mesh := CylinderMesh.new()
	mesh.top_radius = 0.0025
	mesh.bottom_radius = 0.0025
	mesh.height = 1.0
	mesh.radial_segments = 6
	ray.mesh = mesh
	ray.rotation_degrees.x = 90.0
	ray.position.z = -0.5
	ray.material_override = bridge.material(Color("#73dbda"),0.0,true)
	controller.add_child(ray)
	ray.hide()
	pointers.append(ray)

func update_pointers() -> void:
	for i in range(pointers.size()):
		var controller: XRController3D = left if i == 0 else right
		var ray := pointers[i]
		ray.visible = controller.get_is_active() and not warp_active
		if not ray.visible:
			continue
		var hit := aim_button(controller)
		var index := button_actions.find(hit)
		var distance := 1.8
		if index >= 0:
			distance = clampf(controller.global_position.distance_to(buttons[index].global_position),0.1,2.8)
		ray.scale.y = distance
		ray.position.z = -distance*0.5


func aim_button(controller: XRController3D) -> String:
	if not controller.get_is_active():
		return ""
	var forward := -controller.global_transform.basis.z.normalized()
	var best := 0.94
	var result := ""
	for i in range(buttons.size()):
		if not buttons[i].visible:
			continue
		var v := buttons[i].global_position-controller.global_position
		if v.length() > 3.0 or v.length() < 0.001:
			continue
		var alignment := forward.dot(v.normalized())
		if alignment > best:
			best = alignment
			result = button_actions[i]
	return result

func controller_action(action: StringName, controller: XRController3D) -> void:
	match action:
		&"trigger_click":
			var hit := aim_button(controller)
			if hit != "":
				command(hit)
			else:
				guide.default_action()
		&"ax_button":
			if guide.enabled.has(0):
				guide.accept(0)
			else:
				guide.default_action()
		&"by_button":
			if guide.enabled.has(1):
				guide.accept(1)
			else:
				guide.default_action()
		&"menu_button":
			guide.toggle_operator()
		&"grip_click":
			if controller == right and controller.global_position.distance_to(lever.global_position+Vector3(0,0.25,0)) < 0.36:
				gripping = true


func check_hands() -> void:
	for i in range(2):
		var path := "/user/hand_tracker/left" if i == 0 else "/user/hand_tracker/right"
		var tracker := XRServer.get_tracker(path) as XRHandTracker
		var dot_mesh := hand_dots[i]
		if tracker == null or not tracker.has_tracking_data:
			dot_mesh.hide()
			pinch[i] = false
			continue
		var tip := tracker.get_hand_joint_transform(XRHandTracker.HAND_JOINT_INDEX_FINGER_TIP).origin
		var thumb := tracker.get_hand_joint_transform(XRHandTracker.HAND_JOINT_THUMB_TIP).origin
		dot_mesh.global_position = origin.to_global(tip)
		dot_mesh.show()
		var down := tip.distance_to(thumb) < 0.027
		if down and not pinch[i]:
			for j in range(buttons.size()):
				if buttons[j].visible and dot_mesh.global_position.distance_to(buttons[j].global_position) < 0.15:
					command(button_actions[j])
					break
		pinch[i] = down

func _unhandled_key_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		match event.keycode:
			KEY_1: guide.accept(0)
			KEY_2: guide.accept(1)
			KEY_3: guide.accept(2)
			KEY_4: guide.accept(3)
			KEY_SPACE: guide.default_action()
			KEY_R: reset_session()
			KEY_F2: guide.toggle_operator()
			KEY_F3: guide.spectator.toggle()


# Artificial locomotion only. Native headset/controller tracking stays untouched.
const WALK_RADIUS := 0.45
const WALK_SPEED := 0.25
const WALK_DEADZONE := 0.25
var walk_anchor := Vector3.ZERO
var walk_offset := Vector2.ZERO
var walk_initialized := false

func update_limited_walk(input_vector: Vector2, delta: float) -> void:
	if not walk_initialized:
		walk_anchor = origin.position
		walk_initialized = true
	if warp_active or delta <= 0.0:
		return
	var magnitude := minf(input_vector.length(), 1.0)
	if magnitude <= WALK_DEADZONE:
		return
	var strength := (magnitude-WALK_DEADZONE)/(1.0-WALK_DEADZONE)
	var direction := input_vector.normalized()
	var forward := -origin.basis.z
	var rightward := origin.basis.x
	var planar := rightward*direction.x + forward*direction.y
	var movement := Vector2(planar.x,planar.z)
	if movement.length_squared() < 0.00001:
		return
	walk_offset += movement.normalized()*strength*WALK_SPEED*minf(delta,0.1)
	walk_offset = walk_offset.limit_length(WALK_RADIUS)
	var p := origin.position
	p.x = walk_anchor.x + walk_offset.x
	p.z = walk_anchor.z + walk_offset.y
	origin.position = p
	idle = 0.0
	attract = false

func walk_input() -> Vector2:
	if left.get_is_active():
		return left.get_vector2("primary")
	return Vector2(float(Input.is_key_pressed(KEY_RIGHT))-float(Input.is_key_pressed(KEY_LEFT)),float(Input.is_key_pressed(KEY_UP))-float(Input.is_key_pressed(KEY_DOWN)))


func tick(delta: float) -> void:
	if guide.operator_open:
		guide.operator_tick()
		update_pointers()
		check_hands()
		return
	update_limited_walk(walk_input(),delta)
	idle += delta
	if idle > 90.0:
		reset_session()
		attract = true
		timer_label.text = "พร้อมสำหรับผู้เล่นคนถัดไป"
	if warp_active:
		warp_time += delta
		portal_mesh.rotate_y(delta*0.4)
		portal.scale = Vector3.ONE*(0.6+sin(minf(warp_time/3.0,1.0)*PI)*0.65)
		if warp_time > 1.5:
			bridge.planet.hide()
			ring.hide()
		if warp_time >= 3.0:
			warp_active = false
			portal.hide()
			destination = selected
			offset = Vector2.ZERO
			apply_destination()
	else:
		if right.get_is_active():
			steering = right.get_vector2("primary")
			if gripping:
				if right.get_float("grip") < 0.35:
					gripping = false
				else:
					var hand := lever.to_local(right.global_position)
					steering = Vector2(clampf(hand.x*4.0,-1.0,1.0),clampf(-hand.z*4.0,-1.0,1.0))
		else:
			steering = Vector2(float(Input.is_key_pressed(KEY_D))-float(Input.is_key_pressed(KEY_A)),float(Input.is_key_pressed(KEY_W))-float(Input.is_key_pressed(KEY_S)))
		if steering.length() > 0.15:
			idle = 0.0
			attract = false
		offset.x = clampf(offset.x+steering.x*delta*5.0,-12.0,12.0)
		offset.y = clampf(offset.y+steering.y*delta*5.0,-12.0,12.0)
		throttle = lerpf(throttle,steering.y, minf(delta*4.0,1.0))
		lever.rotation_degrees = Vector3(-steering.y*18.0,0,-steering.x*18.0)
		bridge.planet.position = Vector3(9+offset.x,7,-75+offset.y)
		ring.position = bridge.planet.position
	guide.tick(delta)
	update_pointers()
	check_hands()
