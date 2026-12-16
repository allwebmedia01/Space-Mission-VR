// Explicitly enabled exhibit mode; ordinary visitors are never reset unexpectedly.
export function createExhibition({select,open,home,onState,isSpeaking}){
 let enabled=false,touring=false,latched=false,idle=0,elapsed=0,index=0,waiting=0;
 const route=[0,3,'moon',5,'mars',6,7,'belt','pluto','comet','galaxy','nebula','blackhole','exoplanet'];
 function sync(){onState({enabled,touring,idle,index,total:route.length})}
 function activity(){idle=0;latched=false}
 function stop(){touring=false;elapsed=waiting=0;sync()}
 function step(){if(index>=route.length){stop();home();return}const dest=route[index++];if(typeof dest==='number')select(dest);else open(dest);elapsed=waiting=0;sync()}
 function start(){if(touring){stop();return}touring=true;index=0;idle=0;step()}
 function reset(){stop();idle=0;latched=true;home();sync()}
 function tick(dt){if(touring){elapsed+=dt;if(elapsed>=22&&!isSpeaking())waiting+=dt;else waiting=0;if(waiting>=4||elapsed>=65)step();return}if(enabled&&!latched){idle+=dt;if(idle>=180)reset()}}
 return {activity,stop,start,reset,tick,toggle:()=>{enabled=!enabled;idle=0;latched=false;sync()},get enabled(){return enabled},get touring(){return touring}};
}
