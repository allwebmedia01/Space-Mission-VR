shader_type spatial;
render_mode unshaded;
uniform sampler2D planet_map : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D earth_clouds : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D earth_night : source_color, filter_linear_mipmap, repeat_enable;
uniform int destination = 0;
varying vec3 sphere_pos;
void vertex() { sphere_pos = VERTEX; }
void fragment() {
	vec3 n = normalize(sphere_pos);
	vec3 world_n = normalize((MODEL_MATRIX * vec4(n,0.0)).xyz);
	vec3 sun = normalize(vec3(-0.65,0.45,0.7));
	float ndl = dot(world_n,sun);
	float day = smoothstep(-0.12,0.65,ndl);
	vec3 base = texture(planet_map,UV).rgb;
	float limb = pow(1.0-max(dot(normalize(NORMAL),normalize(VIEW)),0.0),4.0);
	vec3 rim = vec3(0.26,0.16,0.075);
	if (destination == 1) {
		float cloud = texture(earth_clouds,vec2(UV.x+TIME*0.0007,UV.y)).r;
		base = mix(base,vec3(0.89,0.93,0.98),smoothstep(0.15,0.85,cloud)*0.78);
		rim = vec3(0.09,0.36,0.9);
	} else if (destination == 2) {
		rim = vec3(0.025);
	} else if (destination == 3) {
		rim = vec3(0.39,0.19,0.08);
	} else if (destination == 5) {
		rim = vec3(0.12,0.25,0.6);
	}
	vec3 color = base*(0.045+0.955*day)+rim*limb*day;
	if(destination==1){
		color += texture(earth_night,UV).rgb*(1.0-smoothstep(-0.2,0.1,ndl))*0.62;
	}
	ALBEDO = color;
}
