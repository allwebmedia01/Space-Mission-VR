shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never;
uniform float lens = 1.0;
void fragment() {
	vec2 p=(UV-0.5)*vec2(2.0,1.35);
	float r=length(p);
	float a=atan(p.y,p.x);
	float shadow=1.0-smoothstep(0.207,0.216,r);
	float photon=exp(-pow((r-0.224)/0.012,2.0));
	float upper=exp(-pow((p.y-0.30*sqrt(max(0.0,1.0-pow(p.x/0.77,2.0))))/0.045,2.0))*(1.0-smoothstep(0.35,0.80,abs(p.x)));
	float lower=exp(-pow((p.y+0.29*sqrt(max(0.0,1.0-pow(p.x/0.77,2.0))))/0.035,2.0))*(1.0-smoothstep(0.35,0.80,abs(p.x)));
	float disk_r=length(vec2(p.x,p.y*4.4));
	float bands=0.68+0.17*sin(disk_r*105.0+sin(a*5.0-TIME*0.35)*2.8)+0.10*sin(disk_r*217.0+a*7.0+TIME*0.4);
	float disk=smoothstep(0.24,0.29,disk_r)*(1.0-smoothstep(0.76,0.94,disk_r))*exp(-pow(p.y/0.14,2.0))*bands;
	float front=disk*step(0.0,-p.y);
	float glow=exp(-pow((r-0.25)/0.10,2.0))*0.10;
	float light=(disk*(1.0-shadow)+front*0.9+(upper*0.75+lower*0.5)*lens*(1.0-shadow)+photon*lens*1.25+glow*(1.0-shadow));
	float boost=0.65+0.35*smoothstep(-0.5,0.5,-p.x);
	vec3 hot=mix(vec3(1.0,0.18,0.015),vec3(1.0,0.90,0.60),clamp(light*boost,0.0,1.0));
	ALBEDO=hot*min(light*boost,1.0);
	ALPHA=clamp(max(shadow,light*2.7),0.0,1.0);
}
