shader_type spatial;
render_mode unshaded, cull_disabled;
varying vec3 local_pos;
void vertex(){local_pos=VERTEX;}
void fragment(){
	float a=atan(local_pos.z,local_pos.x);
	float r=length(local_pos.xz);
	float waves=0.5+0.5*sin(a*19.0+r*5.0-TIME*2.0);
	float rings=0.5+0.5*sin(r*13.0-TIME*3.0);
	vec3 blue=vec3(0.04,0.13,0.5);
	vec3 aqua=vec3(0.3,0.9,1.0);
	ALBEDO=mix(blue,aqua,pow(waves*rings,2.0))*0.9;
}
