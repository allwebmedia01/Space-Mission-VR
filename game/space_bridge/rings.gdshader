shader_type spatial;
render_mode unshaded, cull_disabled;
varying vec3 local_pos;
void vertex() { local_pos = VERTEX; }
void fragment() {
	float r = length(local_pos.xz);
	float grain = sin(r*15.0)*0.09+sin(r*47.0)*0.08;
	float gap = smoothstep(0.12,0.36,abs(r-36.7));
	float brightness = (0.58+grain)*mix(0.08,1.0,gap);
	ALBEDO = vec3(0.82,0.69,0.52)*brightness;
}
