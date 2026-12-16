import * as THREE from './vendor/three.module.js';
// XR standard thumbstick axes; compact gamepads may expose only one pair.
export function stickAxes(gamepad, dead=.18){
 const axes=gamepad?.axes||[],i=axes.length>=4?2:0;
 const x=Number(axes[i])||0,y=Number(axes[i+1])||0,len=Math.hypot(x,y);
 if(len<=dead)return new THREE.Vector2();
 const strength=Math.min(1,(len-dead)/(1-dead));
 return new THREE.Vector2(x/len*strength,y/len*strength);
}
// Project the controller ray onto the near sphere (or its tangent when off the edge).
export function trackball(ray,center,radius){
 const o=ray.origin.clone().sub(center),b=o.dot(ray.direction),disc=b*b-o.lengthSq()+radius*radius;
 const t=disc>=0?Math.max(0,-b-Math.sqrt(disc)):Math.max(0,-b);
 const p=o.addScaledVector(ray.direction,t);
 if(p.lengthSq()<1e-8)return ray.direction.clone().negate();
 return p.normalize();
}
export function boundedDrift(position,velocity,dt,radius=1.5){
 return position.clone().addScaledVector(velocity,Math.max(0,Math.min(dt,.05))).clampLength(0,radius);
}

// Movement speed is independent of simulation time; virtual distances are display units.
export const MOVE_SPEEDS=[.25,.5,.85,1.2];
export function movementRadius(free,xr,overview=false){return xr?(free?(overview?8:18):1.5):(free?(overview?60:24):1.5)}
export function smoothVelocity(current,goal,dt){return current.lerp(goal,1-Math.exp(-Math.max(0,Math.min(.05,dt))*(goal.lengthSq()>1e-8?8:20)))}
export function safeTranslation(position,delta,center,radius){
 if(!center||radius<=0||delta.lengthSq()<1e-12)return delta.clone();
 const radial=position.clone().sub(center),dist=radial.length();
 if(dist<1e-8)return delta.clone();
 const end=radial.clone().add(delta),t=THREE.MathUtils.clamp(-radial.dot(delta)/delta.lengthSq(),0,1);
 if(dist<radius){return end.length()>dist?delta.clone():new THREE.Vector3()}
 if(radial.clone().addScaledVector(delta,t).lengthSq()>=radius*radius)return delta.clone();
 // Slide tangentially instead of entering a solid study model. Never move the tracked head.
 const normal=radial.multiplyScalar(1/dist);return delta.clone().addScaledVector(normal,-Math.min(0,delta.dot(normal)));
}

export function precisionFactor(enabled,layer,shift=false){return shift?.30:enabled&&layer===2?.45:1}
export function comfortStrength(speed,enabled){return enabled?THREE.MathUtils.smoothstep(Math.abs(speed),.16,1.2)*.63:0}

// Artificial view rotation belongs to the tracking rig, not the tracked headset.
export function stepViewTurn(yaw,pitch,x,y,dt){
 const t=THREE.MathUtils.clamp(dt,0,.05),axis=new THREE.Vector2(x,y).clampLength(0,1);
 return {yaw:THREE.MathUtils.euclideanModulo(yaw-axis.x*t*.70+Math.PI,2*Math.PI)-Math.PI,pitch:THREE.MathUtils.clamp(pitch-axis.y*t*.44,-Math.PI/3,Math.PI/3)};
}
export function pivotViewRig(rig,pivot,yaw,pitch){
 const next=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));
 const delta=next.clone().multiply(rig.quaternion.clone().invert());
 rig.position.sub(pivot).applyQuaternion(delta).add(pivot);rig.quaternion.copy(next);rig.updateMatrixWorld(true);
 return delta;
}
