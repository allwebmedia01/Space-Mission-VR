extends Node3D
## Black-hole illustration and a linear diameter comparison of the planets.
const NAMES = ["ดาวพุธ","ดาวศุกร์","โลก","ดวงจันทร์","ดาวอังคาร","ดาวพฤหัสบดี","ดาวเสาร์","ดาวยูเรนัส","ดาวเนปจูน"]
const DIAMETERS = [4879,12104,12756,3475,6792,142984,120536,51118,49528]
const GRAVITY = [0.378,0.907,1.0,0.166,0.377,2.36,0.916,0.889,1.12]
const DISTANCE = [57.9,108.2,149.6,0.384,228.0,778.5,1432.0,2867.0,4515.0]
const MAPS = ["2k_mercury.jpg","2k_venus_atmosphere.jpg","2k_earth_daymap.jpg","2k_moon.jpg","2k_mars.jpg","2k_jupiter.jpg","2k_saturn.jpg","2k_uranus.jpg","2k_neptune.jpg"]
var guide: Node3D
var bridge: Node3D
var hole: MeshInstance3D
var hole_mat: ShaderMaterial
var compare: Node3D
var model: MeshInstance3D
var earth: MeshInstance3D
var info: Label3D
var title_label: Label3D
var idx := 0
var lens_on := false
var reference_scale := 0.047

func _ready() -> void:
	guide = get_parent()
	bridge = guide.bridge
	hole = MeshInstance3D.new()
	var quad := QuadMesh.new()
	quad.size = Vector2(40,27)
	hole.mesh = quad
	hole.position = Vector3(0,4.8,-35)
	hole_mat = ShaderMaterial.new()
	hole_mat.shader = preload("res://game/space_bridge/guide/black_hole.gdshader")
	hole.material_override = hole_mat
	add_child(hole)
	hole.hide()
	compare = Node3D.new()
	add_child(compare)
	compare.position = Vector3(0,2.04,-2.75)
	var mat: StandardMaterial3D = bridge.material(Color("#081b26"),0.0,true)
	var bg := MeshInstance3D.new()
	var box := BoxMesh.new()
	box.size = Vector3(2.05,0.90,0.045)
	bg.mesh = box
	bg.material_override = mat
	compare.add_child(bg)
	title_label = label_at(Vector3(-0.38,0.36,0.05),"ขนาดเทียบโลก",33,0.0024)
	info = label_at(Vector3(0,-0.355,0.05),"",26,0.0018)
	label_at(Vector3(-0.59,-0.23,0.05),"โลก (อ้างอิง)",25,0.002)
	earth = globe_at(Vector3(-0.59,0.02,0.18),Color("#378ace"))
	earth.scale = Vector3.ONE*reference_scale
	(earth.material_override as StandardMaterial3D).albedo_texture = preload("res://game/space_bridge/textures/2k_earth_daymap.jpg")
	(earth.material_override as StandardMaterial3D).albedo_color = Color.WHITE
	model = globe_at(Vector3(0.35,0.02,0.30),Color("#a8a2a0"))
	# Use a common center-depth so apparent size is proportional too.
	earth.position.z = 0.30
	compare.hide()
	update_comparison()

func label_at(p: Vector3,words: String,fs: int,pixel: float) -> Label3D:
	var l := Label3D.new()
	l.font = preload("res://game/space_bridge/guide/NotoSansThai.ttf")
	l.text = words
	l.font_size = fs
	l.pixel_size = pixel
	l.modulate = Color("#d7f8ff")
	l.outline_size = 0
	l.position = p
	compare.add_child(l)
	return l

func globe_at(p: Vector3,color: Color) -> MeshInstance3D:
	var n := MeshInstance3D.new()
	var mesh := SphereMesh.new()
	mesh.radius = 0.5
	mesh.height = 1.0
	mesh.radial_segments = 32
	mesh.rings = 16
	n.mesh = mesh
	n.material_override = bridge.material(color,0.0,true)
	n.position = p
	compare.add_child(n)
	return n

func reset() -> void:
	idx = 0
	lens_on = false
	hole.hide()
	compare.hide()

func update_comparison() -> void:
	var ratio := float(DIAMETERS[idx])/12756.0
	model.scale = Vector3.ONE*reference_scale*ratio
	(model.material_override as StandardMaterial3D).albedo_texture = load("res://game/space_bridge/textures/"+MAPS[idx]) as Texture2D
	(model.material_override as StandardMaterial3D).albedo_color = Color.WHITE
	info.text = "%s | %s กม. | %.2f เท่าของโลก\nแรงโน้มถ่วง %.2f g | %s %s ล้าน กม." % [NAMES[idx],str(DIAMETERS[idx]),ratio,GRAVITY[idx],"ห่างโลก" if idx==3 else "ห่างดวงอาทิตย์",str(DISTANCE[idx])]

func step_comparison() -> void:
	idx = (idx+1)%NAMES.size()
	update_comparison()

func tick(_delta: float) -> void:
	hole.visible = guide.phase in ["bonus","bonus_done"]
	compare.visible = guide.phase == "compare"
	if hole.visible or compare.visible:
		bridge.planet.hide()
		guide.mission.ring.hide()
	hole_mat.set_shader_parameter("lens",1.0 if lens_on else 0.0)
