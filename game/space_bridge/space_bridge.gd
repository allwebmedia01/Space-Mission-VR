extends Node3D
## Lightweight orbital bridge, built entirely from reusable meshes.
var hull: StandardMaterial3D
var trim: StandardMaterial3D
var cyan: StandardMaterial3D
var amber: StandardMaterial3D
var black: StandardMaterial3D
var planet: MeshInstance3D
var status: Label3D
var gauge: MeshInstance3D
var progress := 0.0
var scanning := false
var completed := false
var mission: Node3D

func _ready() -> void:
	hull = material(Color("#394342"), 0.30)
	hull.roughness = 0.83
	trim = material(Color("#838787"), 0.48)
	trim.roughness = 0.69
	black = material(Color("#0c1522"), 0.25)
	cyan = material(Color("#4ce6ff"), 0.0, true)
	amber = material(Color("#ffad55"), 0.0, true)
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	var panorama := PanoramaSkyMaterial.new()
	panorama.panorama = preload("res://game/space_bridge/astronomy/NASA-DeepStarMap-4k.jpg")
	var sky := Sky.new()
	sky.sky_material = panorama
	env.sky = sky
	env.background_color = Color("#02040e")
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#a1badf")
	env.ambient_light_energy = 0.45
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	var light := DirectionalLight3D.new()
	light.rotation_degrees = Vector3(-35, -40, 0)
	light.light_color = Color("#d5e6ff")
	light.light_energy = 1.2
	add_child(light)
	make_space()
	make_bridge()
	var detail := Node3D.new()
	detail.set_script(preload("res://game/space_bridge/bridge_details.gd"))
	add_child(detail)
	mission = Node3D.new()
	mission.set_script(preload("res://game/space_bridge/mission_control.gd"))
	add_child(mission)
	var art := Node3D.new()
	art.name = "ArtProps"
	art.set_script(preload("res://game/space_bridge/art_props.gd"))
	add_child(art)
	var finish := Node3D.new()
	finish.name = "CockpitFinish"
	finish.set_script(preload("res://game/space_bridge/cockpit_finish.gd"))
	add_child(finish)
	var origin := get_parent().get_node("XROrigin3D")
	for hand_name in ["LeftHand", "RightHand"]:
		var controller := origin.get_node(hand_name) as XRController3D
		controller.button_pressed.connect(mission.controller_action.bind(controller))

func material(color: Color, metal: float = 0.0, glow: bool = false) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.metallic = metal
	m.roughness = 0.43
	if glow:
		m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	return m

func box_at(pos: Vector3, size: Vector3, mat: Material, angle: Vector3 = Vector3.ZERO) -> MeshInstance3D:
	var obj := MeshInstance3D.new()
	var mesh := BoxMesh.new()
	mesh.size = size
	if (mat == hull or mat == trim or mat == black) and minf(size.x,minf(size.y,size.z)) >= 0.10:
		obj.mesh = rounded_hull_box(size)
	else:
		obj.mesh = mesh
	obj.material_override = mat
	obj.position = pos
	obj.rotation_degrees = angle
	add_child(obj)
	return obj

func rounded_hull_box(size: Vector3) -> ArrayMesh:
	var base := BoxMesh.new()
	base.size = size
	base.subdivide_width = 3
	base.subdivide_height = 3
	base.subdivide_depth = 3
	var arrays := base.get_mesh_arrays()
	var vertices: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var normals: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL]
	var radius := minf(0.045,minf(size.x,minf(size.y,size.z))*0.18)
	var inner := size*0.5-Vector3.ONE*radius
	for i in range(vertices.size()):
		var p := vertices[i]
		var q := p.clamp(-inner,inner)
		var n := (p-q).normalized()
		vertices[i] = q+n*radius
		normals[i] = n
	arrays[Mesh.ARRAY_VERTEX] = vertices
	arrays[Mesh.ARRAY_NORMAL] = normals
	var result := ArrayMesh.new()
	result.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES,arrays)
	return result


func beam(a: Vector3, b: Vector3, width: float, mat: Material) -> void:
	var obj := box_at((a+b)/2.0, Vector3(width,width,a.distance_to(b)), mat)
	obj.look_at(b, Vector3.UP if absf((b-a).normalized().dot(Vector3.UP)) < 0.95 else Vector3.RIGHT)

func text_at(pos: Vector3, words: String, font: int, tint: Color, pixel: float = 0.0025) -> Label3D:
	var label := Label3D.new()
	label.text = words
	label.font = preload("res://game/space_bridge/guide/NotoSansThai.ttf")
	label.font_size = font
	label.pixel_size = pixel
	label.modulate = tint
	label.outline_size = 0
	label.no_depth_test = false
	label.position = pos
	add_child(label)
	return label

func make_space() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 421
	var stars := MultiMesh.new()
	var star_mesh := SphereMesh.new()
	star_mesh.radius = 1.0
	star_mesh.height = 2.0
	star_mesh.radial_segments = 4
	star_mesh.rings = 2
	star_mesh.material = material(Color("#d9e9ff"), 0.0, true)
	stars.transform_format = MultiMesh.TRANSFORM_3D
	stars.mesh = star_mesh
	stars.instance_count = 1300
	for i in range(stars.instance_count):
		var v := Vector3(rng.randfn(),rng.randfn(),rng.randfn()).normalized() * 220.0
		var s := rng.randf_range(0.08,0.35)
		stars.set_instance_transform(i, Transform3D(Basis.IDENTITY.scaled(Vector3.ONE*s),v))
	var star_field := MultiMeshInstance3D.new()
	star_field.multimesh = stars
	add_child(star_field)
	star_field.hide() # Use the real NASA star panorama instead of random stars.
	var globe := SphereMesh.new()
	globe.radius = 23.0
	globe.height = 46.0
	globe.radial_segments = 64
	globe.rings = 32
	planet = MeshInstance3D.new()
	planet.mesh = globe
	var sm := ShaderMaterial.new()
	sm.shader = preload("res://game/space_bridge/gas_giant.gdshader")
	sm.set_shader_parameter("planet_map", preload("res://game/space_bridge/textures/2k_saturn.jpg"))
	sm.set_shader_parameter("earth_clouds", preload("res://game/space_bridge/textures/2k_earth_clouds.jpg"))
	sm.set_shader_parameter("earth_night", preload("res://game/space_bridge/textures/2k_earth_nightmap.jpg"))
	planet.material_override = sm
	planet.position = Vector3(9,7,-75)
	planet.rotation_degrees.z = -20
	add_child(planet)
	var rings := MeshInstance3D.new()
	var mesh := TorusMesh.new()
	mesh.inner_radius = 29.0
	mesh.outer_radius = 43.0
	mesh.rings = 96
	mesh.ring_segments = 8
	rings.name = "SaturnRings"
	rings.mesh = mesh
	var ring_mat := ShaderMaterial.new()
	ring_mat.shader = preload("res://game/space_bridge/rings.gdshader")
	ring_mat.set_shader_parameter("ring_map", preload("res://game/space_bridge/textures/2k_saturn_ring_alpha.png"))
	rings.material_override = ring_mat
	rings.scale.y = 0.008
	rings.position = planet.position
	rings.rotation_degrees = Vector3(17,0,-20)
	add_child(rings)

func make_bridge() -> void:
	box_at(Vector3(0,-0.12,0),Vector3(7,0.24,8),hull)
	box_at(Vector3(0,3.45,0.8),Vector3(7,0.25,5.2),black)
	box_at(Vector3(0,1.65,3.8),Vector3(7,3.3,0.3),hull)
	for side in [-1.0,1.0]:
		box_at(Vector3(side*3.35,0.55,0),Vector3(0.3,1.2,7.5),hull)
		box_at(Vector3(side*3.35,2.85,0),Vector3(0.3,1.1,7.5),hull)
		for z in [-2.7,0.2,2.9]:
			beam(Vector3(side*3.35,0.95,z),Vector3(side*3.35,3.15,z+0.45),0.16,trim)
		beam(Vector3(side*3.35,1.0,-3.3),Vector3(side*2.6,3.2,-3.3),0.17,trim)
		box_at(Vector3(side*2.9,0.06,-0.2),Vector3(0.025,0.025,6.1),trim)
		box_at(Vector3(side*2.9,3.29,0.4),Vector3(0.035,0.035,5.8),trim)
		box_at(Vector3(side*1.75,0.8,-1.7),Vector3(1.15,0.4,1.2),hull)
		box_at(Vector3(side*1.75,1.02,-1.7),Vector3(1.06,0.035,1.08),black)
		for n in range(6):
			box_at(Vector3(side*1.75-0.36+n*0.14,1.052,-1.6),Vector3(0.08,0.025,0.14),amber if n == 0 else cyan)
		for n in range(4):
			box_at(Vector3(side*2.1,0.15,n*0.8-1.0),Vector3(0.18,0.025,0.4),trim)
	box_at(Vector3(0,0.48,-3.35),Vector3(6.8,0.95,0.38),hull)
	box_at(Vector3(0,3.24,-3.35),Vector3(5.5,0.2,0.38),trim)
	box_at(Vector3(0,0.94,-3.12),Vector3(6.55,0.035,0.06),trim)
	box_at(Vector3(0,3.08,-3.12),Vector3(5.3,0.035,0.06),trim)
	box_at(Vector3(0,0.58,-1.8),Vector3(1.65,0.95,0.85),hull)
	box_at(Vector3(0,1.05,-1.8),Vector3(1.62,0.035,0.78),trim)
	box_at(Vector3(0,1.20,-1.95),Vector3(1.42,0.43,0.10),black,Vector3(-12,0,0))
	text_at(Vector3(0,1.31,-1.885),"ภารกิจพิชิตจักรวาล",38,Color("#77e9ff"),0.0018)
	status = text_at(Vector3(0,1.17,-1.85),"พร้อมออกเดินทาง",27,Color("#e2f6ff"),0.0017)
	box_at(Vector3(0,1.095,-1.84),Vector3(1.12,0.025,0.025),trim)
	gauge = box_at(Vector3(-0.55,1.095,-1.82),Vector3(1.1,0.027,0.025),cyan)
	gauge.scale.x = 0.001
	text_at(Vector3(-1.72,1.22,-2.17),"ระบบนำทาง\nพร้อมใช้งาน",25,Color("#69e9ff"),0.002)
	text_at(Vector3(1.72,1.22,-2.17),"ระบบยาน\nออกซิเจน 100%",25,Color("#ffbb77"),0.002)
	var ground := StaticBody3D.new()
	var collision := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(7,0.24,8)
	collision.shape = shape
	ground.position.y = -0.12
	ground.add_child(collision)
	add_child(ground)

func _process(delta: float) -> void:
	if not is_instance_valid(planet) or not is_instance_valid(mission):
		return
	planet.rotate_y(delta*0.025)
	mission.tick(delta)
	gauge.scale.x = maxf(0.001,progress)
	gauge.position.x = -0.55 + 0.55*progress