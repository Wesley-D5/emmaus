// Each frame moves the camera, never the contours inside a stone or a face.
// Sensor values stay in memory only, and one visible view owns them at a time.
import {orientation} from './tilt.js';
import {reduced} from '../motion.js';
import {subscribe} from '../store.js';

const subscribers=new Set();
let tilt=false;
export function preferTilt(value){
  tilt=!!value;
  for(const refresh of subscribers)refresh();
}
export const tiltPreferred=()=>tilt;
export function peek(area,art,button,notice){
  const ctrl=new AbortController(),{signal}=ctrl;
  const passive={signal,passive:true};
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const canTilt=!!((navigator.maxTouchPoints||matchMedia('(any-pointer:coarse)').matches)&&window.DeviceOrientationEvent&&isSecureContext);
  const stage=art.el.parentElement;
  let shown=false,permitted=false,busy=false,alive=true,raf=0,time=0;
  let x=0,y=0,dx=0,dy=0,timer=0,running=false;
  const foreground=()=>!document.hidden&&!reduced()&&shown&&area.isConnected&&
    !document.querySelector('dialog.art-lens[open]')&&
    (area.matches('.verse-view')||!document.querySelector('dialog.verse-view[open]'));
  function pose(u,v){
    if(!alive||!foreground())return;
    dx=Math.min(1,Math.max(-1,u));dy=Math.min(1,Math.max(-1,v));
    if(!raf)raf=requestAnimationFrame(paint);
  }
  function settle(){
    cancelAnimationFrame(raf);raf=time=x=y=dx=dy=0;
    art.el.style.removeProperty('translate');
    art.living.look=null;
  }
  function paint(now){
    raf=0;
    if(!foreground()){settle();return}
    const k=1-Math.exp(-Math.min(50,time?now-time:16)/113);
    time=now;
    x+=k*(dx-x);y+=k*(dy-y);
    if(Math.abs(dx-x)+Math.abs(dy-y)>.0008)raf=requestAnimationFrame(paint);
    else{x=dx;y=dy;time=0}
    art.living.look=[-x*48,-y*21];
    art.el.style.translate=(-1.08*x)+'% '+(-1.07*y)+'%';
    if(art.living.paused)art.living.draw(now,true);
  }
  function announce(label){
    if(!notice||!alive)return;
    clearTimeout(timer);
    notice.textContent=label;notice.hidden=false;
    timer=setTimeout(()=>{notice.hidden=true},3600);
  }
  const sensor=orientation(pose,()=>{
    if(!alive)return;
    preferTilt(false);notice&&announce('Motion unavailable. Drag in Panorama to explore.');
  });
  function sync(){
    if(!alive)return;
    const on=foreground();
    const allowed=canTilt&&!reduced();
    if(button){
      button.hidden=!allowed;
      button.setAttribute('aria-pressed',String(tilt));
      button.title=tilt?'Turn off tilt':'Tilt your phone to look around';
      button.setAttribute('aria-label',button.title);
    }
    stage.classList.toggle('with-depth',!reduced());
    if(!on){settle()}
    if(!on||!allowed||!tilt){
      if(running){running=false;sensor.stop();if(on)pose(0,0)}
      return;
    }
    if(!running&&!busy){
      running=true;
      sensor.start(false).then(ok=>{if(alive&&!ok&&running){running=false;preferTilt(false)}});
    }
  }
  async function toggle(){
    if(tilt){preferTilt(false);return}
    if(busy||!canTilt)return;
    busy=true;button.disabled=true;
    permitted=await sensor.start();
    busy=false;button.disabled=false;
    if(!alive)return;
    if(permitted){running=true;preferTilt(true);announce('Tilt gently to look around')}
    else announce('Allow motion to look around, or drag in Panorama.');
  }
  area.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||running||!foreground())return;
    const rect=area.getBoundingClientRect();
    pose((e.clientX-rect.left)/rect.width*2-1,(e.clientY-rect.top)/rect.height*2-1);
  },passive);
  area.addEventListener('pointerleave',()=>{if(!running)pose(0,0)},passive);
  button?.addEventListener('click',toggle,{signal});
  const observer=new IntersectionObserver(entries=>{shown=!!entries.at(-1)?.isIntersecting;sync()});
  observer.observe(area);
  const dialogs=new MutationObserver(sync);
  dialogs.observe(document.body,{childList:true});
  document.addEventListener('visibilitychange',sync,passive);
  motion.addEventListener?.('change',sync,passive);
  const unsub=subscribe('settings',key=>{if(key==='reduceMotion')sync()});
  subscribers.add(sync);
  sync();
  return ()=>{
    alive=false;ctrl.abort();clearTimeout(timer);sensor.stop();observer.disconnect();
    dialogs.disconnect();subscribers.delete(sync);unsub();settle();
    stage.classList.remove('with-depth');
  };
}
