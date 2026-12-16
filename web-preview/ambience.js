// Original, seamless-style ambient loop, enabled only after a user gesture.
export function setupAmbience(button,slider,narration){
 const audio=new Audio('assets/audio/cosmic-drift.mp3');audio.loop=true;audio.preload='none';let enabled=false,base=Number(slider.value)/100,duck=1,attempted=false,pending=false;
 function sync(){button.textContent=enabled?'เสียงอวกาศ: เปิด':'เสียงอวกาศ: ปิด';button.setAttribute('aria-pressed',String(enabled))}
 async function start(){if(enabled||pending)return;attempted=true;pending=true;try{audio.volume=base*.65;await audio.play();enabled=true;sync()}catch{enabled=false;sync()}finally{pending=false}} async function toggle(){attempted=true;if(pending)return;if(enabled){audio.pause();enabled=false;sync();return}await start()}
 slider.addEventListener('input',()=>{base=Number(slider.value)/100});button.addEventListener('click',toggle);document.addEventListener('pointerdown',e=>{if(!attempted&&e.target!==button)start()},{passive:true});sync();
 return {toggle,enabled:()=>enabled,tick:dt=>{const target=narration.paused?1:.15;duck+=(target-duck)*(1-Math.exp(-dt*(target<duck?12:2.2)));audio.volume=Math.max(0,Math.min(1,base*duck));},stop:()=>{audio.pause();enabled=false;sync()}};
}
