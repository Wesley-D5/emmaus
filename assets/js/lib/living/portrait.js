// The reader and classroom share one frame. A portrait plate is optional
// and can never replace the original illustration in a chapter or gallery.
import {quietFrames} from '../../content/quiet.js';
import {paintingId} from '../art-motion.js';
import {quietURL} from './editions.js';

const bound=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function portrait(el,key,living){
  const id=paintingId(key),row=quietFrames[id];
  if(!row||!el.closest('.vv-art'))return;
  const [a,b,center,hash,bytes,geometry,length,skip,noWater]=row;
  const left=a/1000,right=b/1000,span=right-left;
  let plate=null,pending=false,ready=false,closed=false,vertical=false,back,url;
  const root=el.closest('.verse-view');
  // Preserve the horizontal span even on a wide tablet in portrait.
  // A reserve at each edge lets the reader tilt without uncovering a face.
  function size(w,h,aspect){
    if(closed||!w||!h)return;
    const tall=root?.clientHeight?root.clientHeight>root.clientWidth:innerHeight>innerWidth;
    if(!tall){
      if(vertical){vertical=false;delete el.dataset.portrait;living.portrait()}
      return;
    }
    vertical=true;
    const current=el.dataset.portrait;
    if(ready){
      const ah=back.naturalWidth/back.naturalHeight;
      const height=Math.max(h,w/ah),width=height*ah;
      const x=bound(w*.5-width*center/1000,w-width,0);
      Object.assign(back.style,{width:Math.ceil(width)+'px',height:Math.ceil(height)+'px',top:(h-height)/2+'px',left:x+'px'});
      el.dataset.portrait='clean';
      if(current!=='clean'){
        living.portrait(plate);
        el.dispatchEvent(new Event('paintingstate'));
      }else living.resize();
      return;
    }
    if(hash&&!pending)load();
    if(span<.135){
      el.dataset.portrait='waiting';
      if(current!=='waiting')living.apply();
      return;
    }
    el.dataset.portrait='view';
    if(current!=='view')living.apply();
    const width=Math.max(h*aspect,w/(span-.013)),height=width/aspect;
    const aim=bound(left+span*(left===0?.64:right===1?.36:.5),left+.0065+w/(2*width),right-.0065-w/(2*width));
    return {pw:width,ph:height,ox:w/2-width*aim,oy:(h-height)*.408};
  }
  async function load(){
    pending=true;
    try{
      const src=await quietURL(id,hash,bytes);
      if(!src)return;
      if(closed){URL.revokeObjectURL(src);return}
      url=src;
      back=new Image();back.decoding='async';back.alt='';back.draggable=false;
      back.className='quiet-window';back.src=url;
      await back.decode();
      if(closed||back.naturalWidth<1200||back.naturalHeight<550)return;
      if(geometry&&length)plate={img:back,hash,planes:[geometry,length],skip,noWater};
      ready=true;
      el.append(back);
      if(vertical)size(el.clientWidth,el.clientHeight);
    }catch{}
  }
  return {size,close(){
    closed=true;
    if(url)URL.revokeObjectURL(url);
    back?.remove();
  }};
}
