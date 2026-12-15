shader_type spatial;
render_mode unshaded;
void fragment(){
	vec2 p=UV;
	vec3 col=vec3(0.017,0.046,0.051);
	float grid=max(1.0-smoothstep(0.015,0.03,abs(fract(p.x*12.0)-0.5)),1.0-smoothstep(0.02,0.04,abs(fract(p.y*8.0)-0.5)));
	col+=vec3(0.023,0.07,0.065)*grid;
	vec2 q=(p-vec2(0.5))*vec2(1.75,1.0);
	float d=length(q);
	float orbit=1.0-smoothstep(0.003,0.009,abs(d-0.22));
	orbit+=1.0-smoothstep(0.003,0.009,abs(d-0.14));
	float crosshair=(1.0-smoothstep(0.004,0.008,abs(q.x)) + 1.0-smoothstep(0.004,0.008,abs(q.y)))*step(d,0.30);
	col+=vec3(0.17,0.56,0.46)*(orbit*0.65+crosshair*0.25);
	float angle=atan(q.y,q.x);
	float dot_light=1.0-smoothstep(0.014,0.033,length(q-vec2(cos(TIME*0.5),sin(TIME*0.5))*0.22));
	col+=vec3(0.8,0.55,0.23)*dot_light;
	float border=step(min(min(p.x,1.0-p.x),min(p.y,1.0-p.y)),0.012);
	col+=vec3(0.08,0.28,0.25)*border;
	ALBEDO=col;
}
