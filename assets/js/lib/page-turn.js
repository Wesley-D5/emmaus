import {h,clamp} from './dom.js';
import {icon} from './icons.js';
import {reduced} from './motion.js';

// Horizontal intent is locked only after the finger has moved with a
// clear direction. Never take over a native back gesture or a text selection.
export function chapterSwipe({host,reader,chapter,destination,step,blocked}){
  const controller=new AbortController(),{signal}=controller;
  const label=h('strong'),small=h('span'),arrow=h('i');
  const bubble=h('div.turn-bubble',{'aria-hidden':'true'},arrow,h('div',small,label));
  reader.append(bubble);
  let start=null,shown=0,frame=0,animation;
  const selected=()=>!!window.getSelection()?.toString().trim();
  function reset(commit=false){
    cancelAnimationFrame(frame);frame=0;
    const prev=start;
    start=null;shown=0;
    bubble.classList.remove('ready','open');
    if(!prev?.dir)return;
    chapter.style.translate='';
    if(!commit&&!reduced()&&chapter.animate){
      animation=chapter.animate([{translate:prev.shift+'px 0'},{translate:'0 0'}],{duration:310,easing:'cubic-bezier(.17,.85,.26,1)'});
    }
    if(commit)step(prev.dir);
  }
  const show=()=>{
    frame=0;
    if(!start?.dir)return;
    const {dir,x,reach,shift}=start;
    const progress=clamp(Math.abs(x)/reach,0,1);
    if(dir!==shown){
      const next=destination(dir);
      if(!next){reset();return}
      shown=dir;
      arrow.innerHTML=icon(dir===1?'arrow-r':'arrow-l');
      label.textContent=next;
      small.textContent=dir===1?'Next chapter':'Previous chapter';
      bubble.dataset.side=dir===1?'right':'left';
      bubble.style.top=clamp(start.y0-71,104,Math.max(104,innerHeight-175))+'px';
    }
    bubble.style.setProperty('--turn',progress);
    bubble.classList.toggle('ready',progress>=1);
    bubble.classList.add('open');
    if(!reduced())chapter.style.translate=shift+'px 0';
  };
  host.addEventListener('touchstart',e=>{
    if(start)reset();
    if(blocked()||e.touches.length!==1||selected()||window.visualViewport?.scale>1.01||
      e.target.closest('input,button,a,select,textarea,.il-row,svg,.map-frame,[data-no-swipe]'))return;
    const t=e.touches[0];
    if(t.clientX<29||t.clientX>innerWidth-29)return;
    animation?.cancel();
    start={id:t.identifier,x0:t.clientX,y0:t.clientY,x:0,dir:0,shift:0,t:performance.now(),reach:clamp(innerWidth*.23,74,137)};
  },{passive:true,signal});
  host.addEventListener('touchmove',e=>{
    if(!start)return;
    const t=e.touches[0];
    if(e.touches.length!==1||!t||t.identifier!==start.id||selected())return reset();
    const dx=t.clientX-start.x0,dy=t.clientY-start.y0;
    if(!start.dir){
      if(Math.max(Math.abs(dx),Math.abs(dy))<10)return;
      if(Math.abs(dx)<Math.abs(dy)*1.9)return reset();
    }
    if(Math.abs(dy)>Math.abs(dx)+38)return reset();
    start.x=dx;start.dir=dx<0?1:-1;
    start.shift=34*Math.tanh(dx/124);
    if(!frame)frame=requestAnimationFrame(show);
  },{passive:true,signal});
  host.addEventListener('touchend',e=>{
    if(!start)return;
    const t=e.changedTouches[0];
    if(!t||t.identifier!==start.id||e.touches.length||blocked()||selected())return reset();
    const dx=t.clientX-start.x0,dy=t.clientY-start.y0;
    const dist=Math.abs(dx),elapsed=Math.max(1,performance.now()-start.t);
    const dir=dx<0?1:-1;
    if(!start.dir)start.dir=dir;
    const deliberate=dist>=start.reach||dist>52&&dist/elapsed>.55;
    reset(!!(deliberate&&dir===start.dir&&dist>1.7*Math.abs(dy)&&destination(dir)));
  },{passive:true,signal});
  host.addEventListener('touchcancel',()=>reset(),{passive:true,signal});
  return ()=>{controller.abort();reset();animation?.cancel();bubble.remove()};
}
