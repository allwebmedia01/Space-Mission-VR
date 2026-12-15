shader_type spatial;
render_mode unshaded,cull_disabled,blend_add,depth_draw_never;
uniform float alert_strength = 0.0;
void fragment(){
 vec2 p=(UV-0.5)*2.0;
 float r=length(p);
 float a=atan(p.y,p.x);
 float ray=0.78+0.14*sin(a*19.0+TIME*0.12)+0.08*sin(a*43.0-TIME*0.18);
 float rim=smoothstep(0.72,0.77,r)*(1.0-smoothstep(0.78,1.0,r));
 float plume = pow(max(0.0,cos(a-0.65)),22.0)*smoothstep(0.73,0.79,r)*(1.0-smoothstep(0.85,1.0,r));
 float pulse = 0.65+0.35*sin(r*23.0-TIME*2.3);
 ALBEDO=vec3(1.0,0.36,0.06);
 ALPHA=clamp(rim*ray*0.65+plume*pulse*alert_strength,0.0,1.0);
}
