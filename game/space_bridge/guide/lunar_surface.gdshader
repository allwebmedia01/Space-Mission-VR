shader_type spatial;
render_mode cull_disabled;
uniform sampler2D moon_map : source_color, filter_linear_mipmap, repeat_enable;
void fragment(){
	vec3 tex = texture(moon_map,UV).rgb;
	ALBEDO = mix(vec3(0.16,0.15,0.14),tex,0.72);
	ROUGHNESS = 0.95;
}
