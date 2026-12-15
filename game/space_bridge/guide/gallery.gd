extends Node3D
const TITLES = ["หน้าผาจักรวาล","เสาหลักแห่งการก่อกำเนิด","แผนที่ดาวทางช้างเผือก"]
const FACTS = ["บริเวณก่อกำเนิดดาวในเนบิวลาคารินา","กลุ่มแก๊สและฝุ่นที่เป็นแหล่งกำเนิดดาว","แผนที่ท้องฟ้าจากข้อมูลดาราศาสตร์ (ภาพประกอบ)"]
const CREDITS = ["NASA / ESA / CSA / STScI","NASA / ESA / CSA / STScI","NASA / GSFC SVS"]
const IMAGES = [preload("res://game/space_bridge/astronomy/Webb-Cosmic-Cliffs.jpg"),preload("res://game/space_bridge/astronomy/Webb-Pillars-of-Creation.jpg"),preload("res://game/space_bridge/astronomy/NASA-DeepStarMap-4k.jpg")]
var guide: Node3D
var image_mesh: MeshInstance3D
var image_mat: StandardMaterial3D
var title_label: Label3D
var caption_label: Label3D
var credit_label: Label3D
var idx := 0
func _ready() -> void:
	guide = get_parent()
	position = Vector3(0,2.04,-2.72)
	var bg := MeshInstance3D.new()
	var b := BoxMesh.new()
	b.size = Vector3(2.12,1.04,0.04)
	bg.mesh = b
	bg.material_override = guide.bridge.material(Color("#07141d"),0.0,true)
	add_child(bg)
	image_mesh = MeshInstance3D.new()
	image_mat = StandardMaterial3D.new()
	image_mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	image_mesh.material_override = image_mat
	add_child(image_mesh)
	image_mesh.position = Vector3(0,0.04,0.032)
	title_label = label_at(Vector3(0,0.44,0.035),32,0.0023)
	caption_label = label_at(Vector3(0,-0.37,0.035),27,0.0018)
	credit_label = label_at(Vector3(0,-0.46,0.035),23,0.0015)
	show_image()
	hide()
func label_at(p: Vector3,fs: int,pixel: float) -> Label3D:
	var l := Label3D.new()
	l.font = preload("res://game/space_bridge/guide/NotoSansThai.ttf")
	l.font_size = fs
	l.pixel_size = pixel
	l.modulate = Color("#d8f3ff")
	l.outline_size = 0
	add_child(l)
	l.position = p
	return l
func show_image() -> void:
	var tex: Texture2D = IMAGES[idx]
	var aspect := float(tex.get_width())/float(tex.get_height())
	var q := QuadMesh.new()
	var w := minf(1.92,0.64*aspect)
	q.size = Vector2(w,w/aspect)
	image_mesh.mesh = q
	image_mat.albedo_texture = tex
	title_label.text = "%d / 3  %s" % [idx+1,TITLES[idx]]
	caption_label.text = FACTS[idx]
	credit_label.text = CREDITS[idx]
func step(direction: int) -> void:
	idx = posmod(idx+direction,IMAGES.size())
	show_image()
func tick() -> void:
	visible = guide.phase=="gallery"
	if visible:
		guide.bridge.planet.hide()
		guide.mission.ring.hide()
