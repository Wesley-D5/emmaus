// A native modal keeps keyboard focus on the picture and restores it on
// close. The image and canvas move as one coordinate system. No page zoom
// or document gestures are intercepted outside this temporary viewer.
import {h,clamp} from './dom.js';
import {painting,artDescription} from './painting.js';
import {icon} from './icons.js';
import {reduced} from './motion.js';
import {motionControls} from './living/controls.js';
import {magnifier} from './living/magnifier.js';

const glyph=k=>h('i',{html:icon(k),'aria-hidden':'true'});
const control=(title,k,fn)=>h('button',{type:'button',title,'aria-label':title,onclick:fn},glyph(k));
let closeLast=null;
export const viewingArt=()=>!!closeLast;
export function expandArt(key,options={}) {
  const btn=control('View illustration','expand',()=>openArt(key,{...(typeof options==='function'?options():options),opener:btn}));
  btn.className='art-expand';
  return btn;
}
export function openArt(key,{title='Illustration',alt='',spots=[],caption='',start=-1,seed='',reading=null,opener=document.activeElement,sequence=null,paused=false}={}) {
  closeLast?.();
  let dead=false,index=-1,zoom=1,x=0,y=0,width=0,height=0,w=0,hh=0,max=5;
  let drag,frame=0,lastTap=null,startFrame=0;
  const touches=new Map();
  const art=painting(key,{alt:alt||artDescription(key)||title,seed,fullHeight:true});
  if(paused)art.living.pause(true);
  const canvas=h('div.lens-canvas',art.el);
  const area=h('div.lens-window',{role:'group','aria-label':'Illustration. Use plus or minus to zoom and arrow keys to move.'},canvas);
  const closeBtn=control('Close illustration','x',finish);
  const reset=h('button.lens-fit',{title:'Show the whole illustration','aria-label':'Fit illustration',onclick:()=>focus(-1)},'Fit');
  const minus=control('Zoom out','minus',()=>scale(zoom/1.48));
  const plus=control('Zoom in','plus',()=>scale(zoom*1.48));
  const percent=h('output','100%');
  const line=h('div.lens-caption',{'aria-live':'polite',tabindex:'0'});
  const move=delta=>focus(index<0?(delta<0?spots.length-1:0):(index+delta+spots.length)%spots.length);
  const prev=control('Previous detail','chev-l',()=>move(-1));
  const next=control('Next detail','chev-r',()=>move(1));
  const info=h('div.lens-info',spots.length?prev:null,line,spots.length?next:null);
  const world=h('button.lens-fit',{'aria-label':'Full screen panorama',onclick:enterWorld},'Full screen');
  const dock=h('div.lens-zoom',minus,percent,plus,reset,world);
  const chapter=key.match(/^folio\/([a-z0-9]+)-(\d+)-/);
  const gallery=chapter&&!window.location.hash.startsWith('#/gallery')?
    h('a.lens-gallery',{href:'#/gallery/'+chapter[1]+'/'+chapter[2],title:'Chapter gallery','aria-label':'Open chapter gallery'},glyph('grid'),h('span','Gallery')):null;
  const study=spots.length?null:magnifier(art,key,look);
  const controls=motionControls(art,true,()=>{
    if(zoom<=1)return;
    if(study)return study.sky();
    focus(-1);
  });
  const turn=delta=>{
    if(!dead)sequence?.turn(delta,art.living.paused&&!art.el.hasAttribute('data-original'));
  };
  const pages=sequence?h('nav.lens-pages',{'aria-label':sequence.name},
    control('Previous painting','chev-l',()=>turn(-1)),
    h('span',(sequence.index+1)+' / '+sequence.total),
    control('Next painting','chev-r',()=>turn(1))):null;
  const header=h('header',h('h2',{title},title),pages,controls,gallery,closeBtn);
  const dlg=h('dialog.art-lens',{'aria-label':title},header,area,study?.root,h('footer',info,dock));
  let immersion=null;
  function enterWorld(){
    if(immersion)return;
    const session=new AbortController(),opts={signal:session.signal};
    const hint=h('span','Turn your phone sideways · Drag to explore');
    const leave=h('button',{'aria-label':'Exit panorama',onclick:exitWorld},glyph('x'));
    const tilt=h('button',{onclick:enableTilt},'Tilt');
    const ui=h('div.world-controls',hint,window.DeviceOrientationEvent&&!reduced()?tilt:null,leave);
    let rx=0,ry=0,ax=0,ay=0,raf=0,origin=null;
    function move(px,py){
      if(reduced()||session.signal.aborted)return;
      rx=clamp(px,-1,1);ry=key==='dreamer'?0:clamp(py,-1,1);
      if(!raf)raf=requestAnimationFrame(tick);
    }
    function tick(){
      raf=0;ax+=(rx-ax)*.12;ay+=(ry-ay)*.12;
      art.living.look=[-ax*43,-ay*19];
      canvas.style.translate=(-ax*width*zoom*.012)+'px '+(-ay*height*zoom*.012)+'px';
      if(Math.abs(ax-rx)+Math.abs(ay-ry)>.002)raf=requestAnimationFrame(tick);
    }
    async function enableTilt(){
      try{
        const perm=window.DeviceOrientationEvent.requestPermission;
        if(perm&&await perm.call(window.DeviceOrientationEvent)!=='granted')throw Error();
        if(session.signal.aborted)return;
        tilt.hidden=true;hint.textContent='Tilt gently or drag to explore';
        addEventListener('deviceorientation',e=>{
          if(e.gamma==null||e.beta==null)return;
          const angle=(screen.orientation?.angle??window.orientation??0)*Math.PI/180;
          const a=e.beta*Math.PI/180,b=e.gamma*Math.PI/180;
          const x=Math.sin(b)*Math.cos(a),y=Math.sin(a);
          const u=x*Math.cos(angle)+y*Math.sin(angle),v=y*Math.cos(angle)-x*Math.sin(angle);
          origin??=[u,v];move((u-origin[0])*4,(v-origin[1])*4);
        },opts);
      }catch{hint.textContent='Tilt unavailable · Drag to explore'}
    }
    function exitWorld(){
      session.abort();cancelAnimationFrame(raf);immersion=null;
      art.living.look=null;canvas.style.translate='';ui.remove();dlg.classList.remove('in-world');
      if(document.fullscreenElement===area)document.exitFullscreen().catch(()=>{});
      w=0;zoom=1;dimensions();world.focus({preventScroll:true});
    }
    function fitWorld(){
      origin=null;w=0;zoom=1;dimensions();
      zoom=Math.max(w/width,hh/height)*(key==='dreamer'?1.025:1.09);max=Math.max(max,zoom*1.6);
      x=(w-width*zoom)/2;y=(hh-height*zoom)/2;paint();
      hint.textContent=w<hh?'Turn sideways · Drag to explore':'Move the pointer or drag to explore';
    }
    immersion={exitWorld,fitWorld};
    dlg.classList.add('in-world');area.append(ui);
    ui.addEventListener('pointerdown',e=>e.stopPropagation(),opts);
    area.addEventListener('pointermove',e=>move(e.clientX/innerWidth*2-1,e.clientY/innerHeight*2-1),opts);
    document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)exitWorld()},opts);
    fitWorld();leave.focus({preventScroll:true});
    if(area.requestFullscreen)area.requestFullscreen().catch(()=>{});
  }
  const center=()=>[w*.5,hh*.5];
  function location(){
    const [a,b]=center();
    return [(a-x)/(width*zoom),(b-y)/(height*zoom)];
  }
  function dimensions() {
    const W=area.clientWidth,H=area.clientHeight;
    if(!W||!H||dead||W===w&&H===hh)return;
    if(immersion&&w)return immersion.fitWorld();
    let [fx,fy]=w?location():[.5,.5];
    const first=!w;
    w=W;hh=H;
    width=Math.min(w,hh*2.4);height=width/2.4;
    max=clamp(3200/width,2.7,7.5);
    canvas.style.width=width+'px';canvas.style.height=height+'px';
    zoom=clamp(zoom,1,max);
    x=w/2-fx*width*zoom;y=hh/2-fy*height*zoom;
    if(first&&!immersion&&spots[start]){focus(start);return;}
    paint();
  }
  function paint(){
    if(dead)return;
    const gap=w-width*zoom,v=hh-height*zoom;
    const mx=immersion?Math.max(0,Math.min(-gap/2,width*zoom*.037)):0;
    const my=immersion?Math.max(0,Math.min(-v/2,height*zoom*.038)):0;
    x=gap>=0?gap/2:clamp(x,gap+mx,-mx);y=v>=0?v/2:clamp(y,v+my,-my);
    canvas.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+zoom+')';
    reset.setAttribute('aria-pressed',String(zoom===1));
    area.classList.toggle('pannable',gap<-.1||v<-.1);
    minus.disabled=zoom<=1.0001;plus.disabled=zoom>=max-.0001;
    percent.textContent=Math.round(zoom*100)+'%';
  }
  function describe(){
    const cur=spots[index];
    const text=cur?cur.note:caption||alt||artDescription(key);
    info.hidden=!spots.length&&!text;
    if(info.hidden)return;
    const head=cur?(index+1)+' / '+spots.length+'    '+cur.title+(cur.ref?' · '+cur.ref:''):spots.length?'Explore the details':'';
    const body=text?.replace(/\[\[([^\]]+)\]\]/g,'$1').replace(/<[^>]+>/g,'');
    line.replaceChildren(...[head?h('b',head):null,body?h('span',body):null].filter(Boolean));
    if(reading?.href)line.append(h('a.lens-reading',{href:reading.href},glyph('book'),reading.text));
    line.scrollTop=0;
  }
  function look(point){
    if(!point){focus(-1);return}
    const [,a,b,z]=point;
    zoom=clamp(z,1,max);
    x=w/2-width*zoom*a/1942;
    y=hh/2-height*zoom*b/809;
    canvas.style.transition=reduced()?'none':'transform .49s cubic-bezier(.22,.66,.22,1)';
    paint();
  }
  function focus(i){
    study?.clear();
    index=i;describe();
    const pt=spots[index];
    zoom=pt?Math.min(max,Math.max(1.85,Math.min(3.7,hh/height))):1;
    x=w/2-width*zoom*(pt?.x??50)/100;
    y=hh/2-height*zoom*(pt?.y??50)/100;
    canvas.style.transition=reduced()?'none':'transform .5s cubic-bezier(.22,.6,.22,1)';
    paint();
  }
  function scale(target,point=center(),smooth=true){
    study?.clear();
    const [cx,cy]=point;
    const z=clamp(target,1,max);
    x=cx-(cx-x)*z/zoom;y=cy-(cy-y)*z/zoom;
    zoom=z;
    canvas.style.transition=smooth&&!reduced()?'transform .28s ease-out':'none';
    if(zoom===1&&index>=0){index=-1;describe();}
    paint();
  }
  function position(e){
    const rect=area.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  function gesture(){
    const [a,b]=[...touches.values()];
    if(!b)return {cx:a[0],cy:a[1],d:1};
    return {cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,d:Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))};
  }
  function begin(canTurn=false){
    if(!touches.size){area.classList.remove('moving');return;}
    drag={...gesture(),x,y,z:zoom,start:performance.now(),tap:touches.size===1,canTurn};
    canvas.style.transition='none';
    area.classList.add('moving');
  }
  area.addEventListener('pointerdown',e=>{
    if(e.button!==0||touches.size>=2)return;
    area.setPointerCapture(e.pointerId);touches.set(e.pointerId,position(e));
    if(touches.size===2)lastTap=null;
    begin(!!sequence&&touches.size===1&&zoom===1&&e.pointerType!=='mouse');
  });
  area.addEventListener('pointermove',e=>{
    if(!touches.has(e.pointerId))return;
    touches.set(e.pointerId,position(e));
    const {cx,cy,d}=gesture();
    if(Math.hypot(cx-drag.cx,cy-drag.cy)>7||touches.size>1){drag.tap=false;study?.clear()}
    zoom=clamp(drag.z*d/drag.d,1,max);
    x=cx-(drag.cx-drag.x)*zoom/drag.z;
    y=cy-(drag.cy-drag.y)*zoom/drag.z;
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint();});
  });
  function release(e){
    if(!touches.has(e.pointerId))return;
    const point=touches.get(e.pointerId),time=performance.now();
    touches.delete(e.pointerId);
    if(e.type==='pointerup'&&drag.canTurn&&time-drag.start<840){
      const dx=point[0]-drag.cx,dy=point[1]-drag.cy;
      if(Math.abs(dx)>53&&Math.abs(dx)>Math.abs(dy)*1.7){
        turn(dx<0?1:-1);return;
      }
    }
    if(!touches.size&&drag.tap&&e.type==='pointerup'&&time-drag.start<420){
      if(lastTap&&time-lastTap.t<360&&Math.hypot(point[0]-lastTap.x,point[1]-lastTap.y)<34){
        if(immersion){begin();return}
        if(zoom<=1.02)scale(Math.min(3.25,max),point);else focus(-1);
        lastTap=null;
      }else{
        lastTap={t:time,x:point[0],y:point[1]};
        const xAt=clamp((point[0]-x)/(width*zoom),0,1);
        if(point[0]>=x&&point[0]<=x+width*zoom&&point[1]>=y&&point[1]<=y+height*zoom){
          art.living.breeze(xAt);
          if(!immersion&&point[1]<y+height*zoom*.4)art.living.star(zoom>1?[xAt*1942,(point[1]-y)*809/(height*zoom)]:null);
        }
      }
    }
    begin();if(touches.size)drag.tap=false;
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(event,release);
  area.addEventListener('wheel',e=>{
    e.preventDefault();
    const d=clamp(e.deltaY*(e.deltaMode===1?15:1),-160,160);
    scale(zoom*Math.exp(-d*(e.ctrlKey?.009:.002)),position(e),false);
  },{passive:false});
  dlg.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Escape'){if(immersion){e.preventDefault();immersion.exitWorld()}else finish();return;}
    if(['+','='].includes(e.key))scale(zoom*1.5);
    else if(e.key==='-')scale(zoom/1.5);
    else if(['0','Home'].includes(e.key))focus(-1);
    else if(study&&/^[123]$/.test(e.key))study.choose(Number(e.key)-1);
    else if(e.key.startsWith('Arrow')){
      if(e.target===line)return;
      const dir=e.key.slice(5),step=e.shiftKey?140:55;
      if(zoom===1&&sequence&&['Left','Right'].includes(dir)){
        if(!e.repeat)turn(dir==='Left'?-1:1);
      }
      else if(zoom===1&&spots.length&&['Left','Right'].includes(dir))move(dir==='Left'?-1:1);
      else{
        study?.clear();canvas.style.transition='none';
        x+=dir==='Left'?step:dir==='Right'?-step:0;
        y+=dir==='Up'?step:dir==='Down'?-step:0;
        paint();
      }
    }else return;
    e.preventDefault();
  });
  const observer=new ResizeObserver(dimensions);
  function finish(){
    if(dead)return;
    immersion?.exitWorld();dead=true;
    removeEventListener('hashchange',finish);removeEventListener('pagehide',finish);
    observer.disconnect();study?.destroy();art.destroy();cancelAnimationFrame(frame);cancelAnimationFrame(startFrame);
    if(dlg.open)dlg.close();dlg.remove();closeLast=null;
    if(opener?.isConnected)opener.focus?.({preventScroll:true});
  }
  dlg.addEventListener('close',finish);
  dlg.addEventListener('cancel',e=>{e.preventDefault();finish();});
  describe();
  document.body.append(dlg);
  closeLast=finish;
  dlg.showModal();
  observer.observe(area);dimensions();art.mount();
  addEventListener('hashchange',finish);addEventListener('pagehide',finish);
  startFrame=requestAnimationFrame(()=>{
    if(dead)return;
    const direction=sequence?.direction;
    const target=direction&&pages?pages.querySelectorAll('button')[direction>0?1:0]:closeBtn;
    target.focus({preventScroll:true});
  });
  return finish;
}
