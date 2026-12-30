// A scene turn is a single outgoing frame and a live incoming painting.
// Keep the old air and reflections until the incoming canvas has painted.
// No extra WebGL context, no screenshot of text and no animation loop.
import {reduced} from './motion.js';
const skip=()=>document.hidden||reduced();
const active=new WeakMap();
export function holdScene(art){
  const el=art?.el;
  if(!el?.isConnected||skip())return null;
  // A second turn while loading inherits the fully covered first frame.
  const prior=active.get(el);
  if(prior&&!prior.begun){prior.stop();return prior.frame}
  const {width,height,top,bottom}=el.getBoundingClientRect();
  if(width<4||height<4||bottom<0||top>innerHeight)return null;
  const {living}=art;
  if(el.dataset.portrait==='waiting')return null;
  const clean=el.dataset.portrait==='clean';
  const pic=el.querySelector(clean?':scope > .quiet-window':':scope > img');
  if(!pic?.naturalWidth)return null;
  try{
    // WebGL clears the back buffer after compositing. Redraw once, at dt=0,
    // then copy it synchronously while the same buffer is still current.
    if((!clean||living?.quiet)&&living?.artist)living.draw(performance.now(),true);
    const source=(!clean||living?.quiet)&&!living?.crop?.cut&&living?.canvas&&!living.canvas.hidden&&!el.hasAttribute('data-original')?living.canvas:pic;
    const frame=document.createElement('div');
    frame.className='scene-echo';
    frame.setAttribute('aria-hidden','true');
    frame.style.background=getComputedStyle(el).backgroundColor;
    const copy=document.createElement('canvas');
    const d=Math.min(1,2560/(source.naturalWidth||source.width));
    copy.width=Math.max(1,Math.round((source.naturalWidth||source.width)*d));
    copy.height=Math.max(1,Math.round((source.naturalHeight||source.height)*d));
    const ctx=copy.getContext('2d',{alpha:false});
    ctx.drawImage(source,0,0,copy.width,copy.height);
    copy.style.cssText=source.style.cssText;
    for(const [key,size] of [['width',el.clientWidth],['height',el.clientHeight],['top',el.clientHeight],['left',el.clientWidth]]){
      if(size&&copy.style[key].endsWith('px'))copy.style[key]=parseFloat(copy.style[key])*100/size+'%';
    }
    frame.append(copy);
    return frame;
  }catch{return null}
}
export function revealScene(art,frame,dir=1){
  if(!frame||skip()||!art?.el)return;
  const el=art.el,img=el.querySelector(':scope > img');
  if(!img)return;
  const ctl=new AbortController(),{signal}=ctl;
  let limit,timer,cleanup;
  const entry={frame,begun:false,stop};
  active.set(el,entry);
  frame.classList.toggle('turn-back',dir<0);
  frame.classList.remove('reveal-next');
  el.append(frame);
  function stop(){
    ctl.abort();clearTimeout(limit);clearTimeout(timer);clearTimeout(cleanup);
    active.delete(el);frame.remove();
  }
  function begin(){
    if(signal.aborted||entry.begun)return;
    if(!el.isConnected||skip()){stop();return}
    entry.begun=true;
    requestAnimationFrame(()=>{
      if(signal.aborted)return;
      frame.classList.add('reveal-next');
      frame.addEventListener('animationend',stop,{once:true,signal});
      cleanup=setTimeout(stop,810);
    });
  }
  function painted(){
    if(el.dataset.portrait==='clean'||(el.dataset.portrait!=='waiting'&&(el.dataset.living==='on'||art.living?.state==='fallback')))begin();
  }
  async function ready(){
    try{await img.decode()}catch{}
    if(signal.aborted||entry.begun)return;
    painted();
    if(!entry.begun)timer=setTimeout(begin,art.living?.flags?930:40);
  }
  el.addEventListener('paintingstate',painted,{signal});
  img.addEventListener('load',ready,{once:true,signal});
  if(img.complete&&img.naturalWidth)ready();
  limit=setTimeout(begin,2800);
}
export function endTurn(el){active.get(el)?.stop()}
