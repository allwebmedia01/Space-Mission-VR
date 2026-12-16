// Original synthetic sound design; not recordings of planets.
export const profiles=[
 [55,1.5,.85],[92,.7,.35],[66,.46,.6],[73,.27,.42],[110,.22,.2],
 [82,.82,.42],[42,1.15,.9],[58,.38,.6],[86,.31,.46],[48,.65,.72]
];
export function createEnergyAudio({checkbox,volume,narration,isMusicOn}){
 let context=null,master=null,panner=null,carrier=null,over=null,filter=null,lfo=null,mod=null,chosen=-1,lastEvent=-1;
 const enabled=()=>checkbox.checked&&isMusicOn();
 function init(){
  if(!context){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   context=new AC();master=context.createGain();master.gain.value=0;panner=context.createStereoPanner?context.createStereoPanner():null;if(panner){master.connect(panner);panner.connect(context.destination)}else master.connect(context.destination);
   filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=220;filter.Q.value=.7;filter.connect(master);
   carrier=context.createOscillator();carrier.type='sine';carrier.frequency.value=55;carrier.connect(filter);carrier.start();
   over=context.createOscillator();over.type='triangle';over.frequency.value=110;const mix=context.createGain();mix.gain.value=.18;over.connect(mix);mix.connect(filter);over.start();
   lfo=context.createOscillator();lfo.frequency.value=.3;mod=context.createGain();mod.gain.value=0; lfo.connect(mod);mod.connect(carrier.frequency);lfo.start();
   tune(chosen);
  }
  if(context.state==='suspended')context.resume().catch(()=>{});
 }
 function tune(i){chosen=i;if(!context)return;const [freq,rate,depth]=profiles[i]||[44,.16,.20],t=context.currentTime;
  carrier.frequency.setTargetAtTime(freq,t,.22);over.frequency.setTargetAtTime(freq*2.005,t,.30);lfo.frequency.setTargetAtTime(rate,t,.3);mod.gain.setTargetAtTime(freq*.035*depth,t,.3);filter.frequency.setTargetAtTime(160+depth*240,t,.3);
 }
 function effect(kind='arrive'){
  if(!enabled()||!context||context.state!=='running')return;
  const t=context.currentTime;if(t-lastEvent<.14)return;lastEvent=t;
  const dur=kind==='arrive'?.85:.30,osc=context.createOscillator(),gain=context.createGain(),f=context.createBiquadFilter();
  osc.type='sine';osc.frequency.setValueAtTime(kind==='arrive'?145:310,t);osc.frequency.exponentialRampToValueAtTime(kind==='arrive'?45:165,t+dur);
  f.type='lowpass';f.frequency.value=650;gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.48+.0001,t+.07);gain.gain.exponentialRampToValueAtTime(.0001,t+dur);
  osc.connect(f);f.connect(gain);gain.connect(master);osc.start(t);osc.stop(t+dur+.02);osc.onended=()=>{osc.disconnect();f.disconnect();gain.disconnect()};
 }
 document.addEventListener('pointerdown',init,{passive:true});document.addEventListener('keydown',init,{passive:true});checkbox.addEventListener('change',()=>{if(checkbox.checked)init()});
 return {select:i=>{tune(i);if(i>=0)effect('arrive')},effect,tick:(pan=0,distance=6,spatial=false)=>{if(!context)return;if(panner)panner.pan.setTargetAtTime(spatial?Math.max(-.85,Math.min(.85,pan)):0,context.currentTime,.10);const duck=narration.paused?1:.20;const base=Number(volume.value)/100;master.gain.setTargetAtTime(enabled()?(chosen<0?.035:.075)*base*duck*(spatial&&chosen>=0?Math.min(1,6/Math.max(2,distance)):1):0,context.currentTime,.12)},state:()=>context?.state||'inactive'};
}
