shader_type spatial;
render_mode unshaded;
uniform sampler2D surface_map : source_color,filter_linear_mipmap,repeat_enable;
uniform bool is_sun=false;
void fragment(){
 vec3 c=texture(surface_map,UV).rgb;
 float light=0.18+0.82*max(dot(normalize(NORMAL),normalize(vec3(-0.5,0.5,1.0))),0.0);
 ALBEDO=is_sun?mix(c,vec3(1.0,0.54,0.13),0.16):c*light;
}
