// Preview a timed cue without disturbing playback. The deck can move
// between the reader and a full-screen dialog, so measure at first use.
import {h,clamp} from './dom.js';
import {fmtTime} from './audio.js';

export function seekPreview(dock,slider,describe){
  const heading=h('strong'),time=h('time'),text=h('p');
  const pop=h('div.sound-peek',{'aria-hidden':'true'},h('div',heading,time),text);
  dock.append(pop);
  let bounds=null,prior=null,moving=false,restingX=null;
  function clear(){
    moving=false;
    bounds=prior=null;
    pop.classList.remove('shown');
  }
  function measure(){
    if(bounds)return bounds;
    const track=slider.getBoundingClientRect(),area=dock.getBoundingClientRect();
    return bounds={track,area,width:pop.offsetWidth};
  }
  function preview(ratio){
    const cue=describe(ratio);
    if(!cue)return clear();
    const {track,area,width}=measure();
    if(!width||!track.width)return clear();
    const center=track.left-area.left+8+Math.max(0,track.width-16)*ratio;
    const offset=clamp(center-width/2,0,Math.max(0,area.width-width-2));
    pop.style.setProperty('--peek-x',Math.round(offset)+'px');
    pop.style.setProperty('--point',clamp(center-offset,15,width-15)+'px');
    if(cue.index!==prior){
      heading.textContent=cue.heading;
      text.textContent=cue.line;
      text.hidden=!cue.line;
      prior=cue.index;
    }
    const label=fmtTime(cue.time);
    if(time.textContent!==label)time.textContent=label;
    pop.classList.add('shown');
  }
  function mouse(e){
    const {track}=measure();
    preview(clamp((e.clientX-track.left-8)/Math.max(1,track.width-16),0,1));
  }
  slider.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    restingX=null;bounds=null;moving=true;mouse(e);
  });
  slider.addEventListener('pointermove',e=>{
    // Auto-following a seek can move the bar under a still cursor.
    // Reopen only after an intentional horizontal move.
    if(restingX!=null&&Math.abs(e.clientX-restingX)<3)return;
    restingX=null;
    if(!moving&&e.pointerType==='mouse'&&!e.buttons)mouse(e);
  });
  slider.addEventListener('pointerleave',()=>{if(!moving)clear()});
  slider.addEventListener('pointerup',e=>{restingX=e.clientX;clear()});
  for(const kind of ['lostpointercapture','pointercancel','blur'])slider.addEventListener(kind,clear);
  slider.addEventListener('keydown',clear);
  return {clear,update:()=>preview(Number(slider.value)/10000)};
}
