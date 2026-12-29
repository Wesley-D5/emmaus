import {readingRef,studyRef} from './numbering.js';

// A transient hand-off between the reader, atlas and other study screens.
// Each tab has its own place. Neither scroll coordinates nor selection are shared.
let place;
const adjusting=new Set();
export const restoringReading=()=>adjusting.size>0;
export const leaveReadingAt=value=>{place=value};
export const readingPlace=()=>place;
export const renumber=(b,c,v,from,to)=>v&&from&&to&&from!==to?
  readingRef(studyRef({b,c,v},from),to).v:v;

export function visiblePlace(root,{b,c,tr,active,playing}){
  const point=innerHeight*.38;
  let near=null,score=Infinity;
  const edge=Math.min(110,innerHeight*.22);
  for(const node of root.querySelectorAll('.v[data-v]')){
    const rect=node.getBoundingClientRect();
    if(rect.bottom<edge||rect.top>innerHeight-edge)continue;
    const v=+node.dataset.v;
    const dist=rect.bottom>point&&rect.top<=point?-1:Math.abs(rect.top-point);
    const rank=playing===v?-3:active===v?-2:dist;
    if(rank<score){near={b,c,tr,v,y:rect.top,height:innerHeight};score=rank}
  }
  return near;
}

// Keep the same verse through DOM replacement, a multicolumn reflow and
// late typefaces. Stop compensating immediately on deliberate user input.
export function preservePlace(root,edition){
  let target,frame=0,timer=0,stamp=0;
  const events=['wheel','touchmove','pointerdown','keydown'];
  function cancel(){
    stamp++;target=null;adjusting.delete(root);
    cancelAnimationFrame(frame);clearTimeout(timer);
    for(const kind of events)window.removeEventListener(kind,cancel,true);
  }
  function pin(point){
    if(!point)return ()=>{};
    const before=target;
    cancel();target=before?.b===point.b&&before.c===point.c?before:point;
    for(const kind of events)window.addEventListener(kind,cancel,{passive:true,capture:true});
    const id=stamp;adjusting.add(root);
    function correct(){
      if(id!==stamp||!root.isConnected)return;
      const {b,c,tr}=edition();
      if(b!==target.b||c!==target.c)return cancel();
      const v=renumber(b,c,target.v,target.tr,tr);
      const node=root.querySelector('.v[data-v="'+v+'"]')||
        Array.from(root.querySelectorAll('.v[data-v]')).find(x=>+x.dataset.v>=v);
      if(!node)return;
      // During a resize keep a screen fraction, even through a run of
      // intermediate widths from split view or a phone rotating.
      const y=target.fraction!=null?Math.max(104,innerHeight*target.fraction):Math.min(target.y,innerHeight*.78);
      const diff=node.getBoundingClientRect().top-y;
      if(Math.abs(diff)>1)window.scrollBy({top:diff,behavior:'instant'});
    }
    return ()=>{
      if(id!==stamp)return;
      frame=requestAnimationFrame(()=>{
        correct();
        if(id!==stamp)return;
        frame=requestAnimationFrame(()=>{
          correct();
          if(id!==stamp)return;
          document.fonts?.ready.then(correct);
          timer=setTimeout(()=>{if(stamp===id){correct();cancel()}},450);
        });
      });
    };
  }
  return {pin,cancel};
}
