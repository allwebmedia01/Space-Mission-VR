shader_type spatial;
render_mode unshaded;
uniform sampler2D planet_map : source_color, filter_linear_mipmap, repeat_enable;
varying vec3 sphere_pos;
void vertex() { sphere_pos = VERTEX; }
void fragment() {
	vec3 n = normalize(sphere_pos);
	vec3 world_n = normalize((MODEL_MATRIX * vec4(n,0.0)).xyz);
	vec3 sun = normalize(vec3(-0.65,0.45,0.7));
	float day = smoothstep(-0.07,0.72,dot(world_n,sun));
	vec3 base = texture(planet_map,UV).rgb;
	float limb = pow(1.0 - max(dot(normalize(NORMAL),normalize(VIEW)),0.0),4.0);
	ALBEDO = base*(0.055+0.945*day) + vec3(0.26,0.16,0.075)*limb*day;
}
