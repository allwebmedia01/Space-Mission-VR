// Presentation distances in display units, not astronomical distances.
export const ARRIVAL_PROFILES=[
 {pc:11.5,vr:6.9,y:-.10,elevation:.12,phase:.0}, // Sun: corona
 {pc:9.3,vr:5.9,y:-.15,elevation:.18,phase:.38}, // Mercury: craters
 {pc:10,vr:6.3,y:-.18,elevation:.18,phase:.42}, // Venus: clouds
 {pc:10.5,vr:6.4,y:-.22,elevation:.26,phase:.48}, // Earth
 {pc:10,vr:6.1,y:-.15,elevation:.18,phase:.38}, // Moon close-up (pair frame separate)
 {pc:10,vr:6.2,y:-.20,elevation:.24,phase:.48}, // Mars
 {pc:11.8,vr:7.0,y:-.24,elevation:.20,phase:.48}, // Jupiter
 {pc:16.5,vr:9.0,y:-.60,elevation:.38,phase:.58}, // Saturn: rings
 {pc:11.3,vr:6.8,y:-.24,elevation:.24,phase:.42}, // Uranus
 {pc:11.3,vr:6.8,y:-.24,elevation:.22,phase:.42} // Neptune
];
export function arrivalProfile(i){return ARRIVAL_PROFILES[i]||ARRIVAL_PROFILES[3]}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
export function journeySample(elapsed,duration=1.65,reduced=false){
 const p=Math.max(0,Math.min(1,elapsed/duration)),mid=.45,depart=p<mid;
 const t=depart?smooth(p/mid):smooth((p-mid)/(1-mid));
 const alpha=depart?t:1-t;
 return {depart,alpha,done:p===1,offset:reduced?[0,0,0]:depart?[0,.12*t,.30*t]:[0,-.36*(1-t),-1.1*(1-t)]};
}
