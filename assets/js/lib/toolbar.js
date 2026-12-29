import {restoringReading} from './reading-place.js';
// Direction hysteresis filters elastic overscroll and tiny trackpad reversals.
// Read scroll state once per animation frame. Header changes do not alter flow.
export function trackToolbars(settings, blocked) {
  let queued=false, previous=0, distance=0, direction=0, compact=false;
  function set(next){
    if(compact===next && document.body.classList.contains('nav-hidden')===next)return;
    compact=next;
    document.body.classList.toggle('nav-hidden',next);
  }
  function reset(){
    previous=Math.max(0,window.scrollY);
    distance=0;direction=0;set(false);
  }
  function read(){
    queued=false;
    const max=document.documentElement.scrollHeight-innerHeight;
    const top=Math.max(0,Math.min(max,window.scrollY));
    const delta=top-previous;
    previous=top;
    if(restoringReading()){direction=distance=0;return;}
    if(settings.compactBars===false || top<=38) {distance=0;set(false);return;}
    if(!delta || blocked() || document.querySelector('.reader-menu,.player-menu') || document.body.classList.contains('resizing-study'))return;
    const sign=Math.sign(delta);
    if(sign!==direction){direction=sign;distance=0;}
    distance+=Math.abs(delta);
    if(direction>0 && top>92 && distance>=24) set(true);
    if(direction<0 && distance>=12)set(false);
  }
  addEventListener('scroll',()=>{
    if(!queued){queued=true; requestAnimationFrame(read);}
  },{passive:true});
  addEventListener('focusin',e=>{if(e.target.closest?.('.nav,.tabbar') && e.target.matches(':focus-visible'))reset()});
  addEventListener('pageshow',reset);
  return reset;
}
