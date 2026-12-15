extends Node3D
## Local, lightweight destination vignettes. No artificial camera motion.
var guide: Node3D
var bridge: Node3D
var worlds: Array[Node3D] = []
var ice_field: MultiMeshInstance3D
var lunar_ground: MeshInstance3D
var lunar_pad: MeshInstance3D
var mars_markers: Array[MeshInstance3D] = []
var mars_beams: Array[MeshInstance3D] = []
var storm: Node3D
var signals: Array[MeshInstance3D] = []
var teal: StandardMaterial3D
var gold: StandardMaterial3D
var clock := 0.0
var previous_destination := -1

func _ready() -> void:
	guide = get_parent()
	bridge = guide.bridge
	teal = bridge.material(Color("#6fe5de"),0.0,true)
	gold = bridge.material(Color("#ffd18a"),0.0,true)
	for i in range(6):
		var n := Node3D.new()
		n.name = "Destination%d" % i
		add_child(n)
		worlds.append(n)
		n.hide()
	make_rings()
	make_lunar()
	make_mars()
	make_storm()
	make_signals()

func mesh_at(parent: Node3D, mesh: Mesh, pos: Vector3, mat: Material) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	n.mesh = mesh
	n.material_override = mat
	parent.add_child(n)
	n.position = pos
	return n

func loop_at(parent: Node3D, pos: Vector3, radius: float, mat: Material) -> MeshInstance3D:
	var t := TorusMesh.new()
	t.inner_radius = radius*0.97
	t.outer_radius = radius*1.03
	t.rings = 48
	t.ring_segments = 6
	return mesh_at(parent,t,pos,mat)

func make_rings() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 762
	var mesh := SphereMesh.new()
	mesh.radius = 1.0
	mesh.height = 2.0
	mesh.radial_segments = 8
	mesh.rings = 4
	var m: StandardMaterial3D = bridge.material(Color("#cec8b9"),0.08)
	m.roughness = 0.84
	mesh.material = m
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = mesh
	mm.instance_count = 320
	for i in range(mm.instance_count):
		var p := Vector3(rng.randf_range(-27,27),rng.randf_range(-1.3,1.3),rng.randf_range(-42,-12))
		var size := rng.randf_range(0.10,0.48)
		var b := Basis.from_euler(Vector3(rng.randf()*TAU,rng.randf()*TAU,rng.randf()*TAU)).scaled(Vector3(size,size*0.65,size*1.25))
		mm.set_instance_transform(i,Transform3D(b,p))
		var tone := rng.randf_range(0.55,1.0)
		mm.set_instance_color(i,Color(tone,tone,tone))
	m.vertex_color_use_as_albedo = true
	ice_field = MultiMeshInstance3D.new()
	ice_field.multimesh = mm
	worlds[0].add_child(ice_field)
	ice_field.position.y = -2.0

func make_lunar() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var noise := FastNoiseLite.new()
	noise.seed = 813
	noise.frequency = 0.055
	for z in range(48):
		for x in range(64):
			var a := terrain_vertex(x,z,noise)
			var b := terrain_vertex(x+1,z,noise)
			var c := terrain_vertex(x,z+1,noise)
			var d := terrain_vertex(x+1,z+1,noise)
			for p in [a,b,c,b,d,c]:
				st.set_uv(Vector2(p.x,p.z)*0.065)
				st.add_vertex(p)
	st.generate_normals()
	var mat := ShaderMaterial.new()
	mat.shader = preload("res://game/space_bridge/guide/lunar_surface.gdshader")
	mat.set_shader_parameter("moon_map",preload("res://game/space_bridge/textures/2k_moon.jpg"))
	lunar_ground = mesh_at(worlds[2],st.commit(),Vector3(0,-5,-29),mat)
	lunar_pad = loop_at(worlds[2],Vector3(-6,-3.8,-20),3.4,gold)
	for s: float in [-1.0,1.0]:
		for z in [-16.0,-20.0]:
			var b := BoxMesh.new()
			b.size = Vector3(0.18,0.18,0.18)
			mesh_at(worlds[2],b,Vector3(-6+s*3.1,-3.7,z),teal)

func terrain_vertex(x: int,z: int,noise: FastNoiseLite) -> Vector3:
	var px := float(x-32)*1.5
	var pz := float(z-24)*1.5
	var h := noise.get_noise_2d(px,pz)*2.0
	# Three broad impact craters with raised rims.
	for crater in [Vector3(-18,10,8),Vector3(19,-13,11),Vector3(5,-24,6)]:
		var r: float = Vector2(px-crater.x,pz-crater.y).length()/crater.z
		h -= maxf(0.0,1.0-r*r)*2.7
		h += exp(-pow((r-1.0)*5.0,2.0))*0.9
	return Vector3(px,h,pz)

func make_mars() -> void:
	for i in range(2):
		var p := Vector3(8,12,-42) if i==0 else Vector3(8,3,-42)
		var marker := loop_at(worlds[3],p,2.5,teal)
		marker.rotation_degrees.x = 90
		mars_markers.append(marker)
		var m := BoxMesh.new()
		m.size = Vector3(0.045,0.045,10.0)
		var beam := mesh_at(worlds[3],m,p+Vector3(0,0,5),teal)
		mars_beams.append(beam)
		beam.hide()

func make_storm() -> void:
	storm = Node3D.new()
	worlds[4].add_child(storm)
	storm.position = Vector3(8,4,-34)
	for i in range(3):
		var ring := loop_at(storm,Vector3.ZERO,2.1+float(i)*1.1,gold if i==0 else teal)
		ring.rotation_degrees.x = 90
		ring.scale.x = 1.45

func make_signals() -> void:
	for i in range(4):
		var wave := loop_at(worlds[5],Vector3(0,3,-18-float(i)*4),1.5,teal)
		wave.rotation_degrees.x = 90
		signals.append(wave)

func tick(delta: float) -> void:
	clock += delta
	var d: int = guide.mission.destination
	var visible_world: bool = guide.phase in ["active","success"]
	for i in range(worlds.size()):
		worlds[i].visible = visible_world and i==d
	if not visible_world:
		return
	match d:
		0:
			ice_field.position.x = sin(clock*0.14)*0.8
		2:
			# Terrain rises gently into view as the player brakes; horizon remains fixed.
			var speed: float = float(guide.value)
			var earth_shader := bridge.planet.material_override as ShaderMaterial
			if previous_destination != 2 or earth_shader.get_shader_parameter("destination") != 1:
				earth_shader.set_shader_parameter("planet_map",preload("res://game/space_bridge/textures/2k_earth_daymap.jpg"))
				earth_shader.set_shader_parameter("destination",1)
			bridge.planet.position = Vector3(-16,12,-68)
			bridge.planet.scale = Vector3.ONE*0.22
			lunar_ground.position.y = lerpf(-1.6,-5.5,clampf(speed/90.0,0.0,1.0))
			lunar_pad.position.y = lunar_ground.position.y+1.6
			lunar_pad.material_override = teal if speed<=30 else gold
		3:
			for i in range(2):
				var sampled: bool = (guide.value & (1<<i))!=0
				mars_markers[i].material_override = teal if sampled else gold
				mars_beams[i].visible = sampled
				mars_markers[i].scale = Vector3.ONE*(1.0+0.04*sin(clock*2.0+float(i)))
		4:
			storm.rotate_z(delta*0.12)
		5:
			for i in range(signals.size()):
				var t := fposmod(clock*0.35+float(i)*0.25,1.0)
				signals[i].scale = Vector3.ONE*(0.5+t*2.0)
				signals[i].visible = (guide.value&2)!=0
	previous_destination = d
