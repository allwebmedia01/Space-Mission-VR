shader_type spatial;
render_mode unshaded;
varying vec3 sphere_pos;
void vertex() { sphere_pos = VERTEX; }
void fragment() {
	vec3 n = normalize(sphere_pos);
	float lat = n.y;
	float swirl = sin(n.x*15.0+n.z*8.0)*0.035 + sin(n.z*30.0+n.x*20.0)*0.01;
	float band = sin((lat+swirl)*52.0)*0.22 + sin((lat+swirl)*103.0)*0.11 + sin(lat*17.0)*0.25;
	vec3 cream = vec3(0.86,0.72,0.49);
	vec3 bronze = vec3(0.36,0.23,0.16);
	vec3 c = mix(bronze,cream,clamp(0.65+band,0.0,1.0));
	float illumination = max(dot(normalize((MODEL_MATRIX*vec4(n,0.0)).xyz),normalize(vec3(-0.65,0.45,0.7))),0.0);
	ALBEDO = c*(0.14+0.86*illumination);
}
