shader_type spatial;
render_mode unshaded, cull_disabled;
uniform sampler2D ring_map : source_color, filter_linear_mipmap, repeat_disable;
varying vec3 local_pos;
void vertex() { local_pos = VERTEX; }
void fragment() {
	float r = length(local_pos.xz);
	float radial = clamp((r-29.0)/14.0,0.0,1.0);
	vec4 band = texture(ring_map,vec2(radial,0.5));
	ALBEDO = band.rgb*0.82;
	ALPHA = band.a;
	ALPHA_SCISSOR_THRESHOLD = 0.12;
}
