(function(){
 var loading=document.getElementById('loading'), ready=false, failed=false, timer;
 var params=new URLSearchParams(location.search);
 var safe=params.get('safe')==='1', quest=/OculusBrowser|Quest|Meta Quest/i.test(navigator.userAgent);
 function status(message){if(!ready&&!failed){loading.textContent=message;loading.hidden=false}}
 function fail(error){if(ready||failed)return;failed=true;clearTimeout(timer);loading.hidden=false;loading.replaceChildren();
  var title=document.createElement('strong');title.textContent='ไม่สามารถเริ่มระบบสุริยะได้';loading.append(title);
  var p=document.createElement('p');p.textContent='V5.0 · '+String(error&&error.message||error||'Unknown error').slice(0,240);loading.append(p);
  var b=document.createElement('button');b.textContent='ลองใหม่ (โหมดประหยัด GPU)';b.onclick=function(){var url=new URL(location.href);url.searchParams.set('safe','1');url.searchParams.set('v','50');url.searchParams.set('retry',String(Date.now()));location.replace(url.href)};loading.append(b);
 }
 window.solarBoot={safe:safe,quest:quest,status:status,fail:fail,ready:function(){if(failed)return;ready=true;clearTimeout(timer);loading.hidden=true}};
 window.addEventListener('error',function(e){if(e.error)fail(e.error)});
 window.addEventListener('unhandledrejection',function(e){if(!ready)fail(e.reason)});
 // Older embedded browsers may not implement rounded canvas paths.
 var proto=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
 if(proto&&!proto.roundRect)proto.roundRect=function(x,y,w,h,r){r=Math.max(0,Math.min(Number(r)||0,w/2,h/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this};
 status('กำลังโหลดโปรแกรมระบบสุริยะ…');
 timer=setTimeout(function(){fail('โหลดโปรแกรมหรือเริ่มกราฟิกไม่สำเร็จภายใน 30 วินาที')},30000);
 // Import from a classic bootstrap so errors in the module graph are visible.
 import('./observatory.js?v=50').catch(fail);
})();