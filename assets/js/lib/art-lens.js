// A native modal keeps keyboard focus on the picture and restores it on
// close. The image and canvas move as one coordinate system. No page zoom
// or document gestures are intercepted outside this temporary viewer.
import {holdScene,revealScene} from './scene-turn.js';
import {h,clamp} from './dom.js';
import {painting,artDescription,artCenter,subjectPoint} from './painting.js';
import {icon} from './icons.js';
import {reduced} from './motion.js';
import {motionControls} from './living/controls.js';
import {tiltPreferred,preferTilt} from './living/peek.js';
import {tracking} from './living/head-tracking.js';
import {orientation} from './living/tilt.js';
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
export function openArt(key,{title='Illustration',alt='',spots=[],caption='',start=-1,seed='',reading=null,readAlong=null,opener=document.activeElement,sequence=null,paused=false,immersive=false,onDismiss=null}={}) {
  const frameBefore=sequence?.direction?closeLast?.capture?.():null;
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
  const percent=h('output',{'aria-hidden':'true'},'100%');
  const density=h('span',{'aria-hidden':'true'},'Actual size');
  const resolution=h('button.lens-resolution',{type:'button',onclick:actualSize},percent,density);
  let followPrint=false,previous=null,transition=null,duration=0,ratio=2.4;
  const device=()=>clamp(window.devicePixelRatio||1,1,3.5);
  function actual(){
    const pic=art.living.print||art.living.img;
    return Math.max(1,pic.naturalWidth/Math.max(1,width*device()));
  }
  // Stop once at the decoded image's native pixel grid. A fresh press,
  // pinch or scroll can continue past it for closer inspection. A trackpad's
  // momentum counts as part of the same gesture, even after the fingers lift.
  let wheelTime=0,wheelDirection=0,wheelStart=1;
  function nextStep(from,to){
    if(dead||!width||immersion||art.el.dataset.detail==='loading')return to;
    const pixel=actual();
    if(pixel<=1.001)return to;
    if(from<pixel-.001&&to>=pixel-.001)return pixel;
    if(from>pixel+.001&&to<=pixel+.001)return pixel;
    return to;
  }
  function actualSize(){
    if(!w||dead||immersion)return;
    art.living.fullDetail();
    const pending=art.el.dataset.detail==='loading';
    if(!pending&&Math.abs(zoom-actual())<.002&&zoom>1.001){focus(-1);return}
    scale(actual());
    followPrint=pending;
  }
  function measurePrint(){
    if(dead||!width)return;
    const img=art.living.print||art.living.img;
    // Some older canvases have a slightly taller aspect. Keep the edges
    // aligned to the mask when swapping between resolutions.
    if(img.naturalWidth&&img.naturalHeight){
      const updated=img.naturalWidth/img.naturalHeight;
      if(Math.abs(updated-ratio)>.00015){
        ratio=updated;
        if(immersion)immersion.fitWorld();
        else dimensions(true);
      }
    }
    if(followPrint&&art.el.dataset.detail==='ready'&&!immersion){
      followPrint=false;scale(actual());
    }
    describeSize();
  }
  function describeSize(){
    const img=art.living.print||art.living.img;
    const rendered=zoom*width*device();
    const exact=!!img.naturalWidth&&Math.abs(rendered-img.naturalWidth)<2;
    const beyond=img.naturalWidth>0&&rendered>img.naturalWidth+2;
    const pending=art.el.dataset.detail==='loading';
    const pixels=img.naturalWidth?img.naturalWidth+' × '+img.naturalHeight:'';
    const retry=art.el.dataset.detail==='unavailable';
    const label=retry?'Retry loading the full resolution image':exact&&zoom>1.001?'Fit illustration':actual()<=1?'Fit illustration':'Show at actual pixel size';
    const level=art.el.dataset.print==='full'?(img.naturalWidth/1000).toFixed(1)+'K':'';
    const state=pending?'Loading':retry?'Retry HD':exact?'1∶1':beyond?'Magnified':level?level:'Actual size';
    const context=beyond?' · Beyond original pixels':'';
    resolution.toggleAttribute('data-magnified',!!beyond&&!pending);
    plus.title=exact||beyond?'Magnify beyond the image’s original pixels':'Zoom in';
    if(density.textContent!==state)density.textContent=state;
    resolution.title=label+(pixels?' · '+pixels:'')+context;
    resolution.setAttribute('aria-label',label+' · '+percent.textContent+(pixels?' · '+pixels:'')+context);
    resolution.setAttribute('aria-pressed',String(exact));
    resolution.setAttribute('aria-busy',String(pending));
  }
  const line=h('div.lens-caption',{'aria-live':'polite',tabindex:'0'});
  const move=delta=>focus(index<0?(delta<0?spots.length-1:0):(index+delta+spots.length)%spots.length);
  const prev=control('Previous detail','chev-l',()=>move(-1));
  const next=control('Next detail','chev-r',()=>move(1));
  const info=h('div.lens-info',spots.length?prev:null,line,spots.length?next:null);
  const world=h('button.lens-fit',{'aria-label':'Full screen panorama',onclick:enterWorld},'Full screen');
  const dock=h('div.lens-zoom',minus,resolution,plus,reset,world);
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
  let immersion=null,minimum=1;
  function enterWorld(){
    if(immersion||dead)return;
    const session=new AbortController(),opts={signal:session.signal};
    const [fx,fy]=location();
    const prior={fx,fy,zoom};
    let tilted=false,rx=0,ry=0,rz=0,ax=0,ay=0,az=0,raf=0,tipTimer=0;
    let last=0,requesting=false,entered=false;
    const touch=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0;
    const canTilt=touch&&window.isSecureContext&&window.DeviceOrientationEvent&&!reduced();
    const leave=control('Exit panorama','shrink',exitWorld);
    const home=control('Recenter panorama','target',()=>fitWorld(true));
    const tilt=h('button.world-tilt',{type:'button',onclick:enableTilt,'aria-pressed':'false'},
      glyph('compass'),h('span','Enable tilt'));
    const hint=h('div.world-cue',{role:'status'});
    const pause=control('Pause painting','pause',()=>{art.living.pause();showPause()});
    function showPause(){
      const live=art.living;
      pause.hidden=!['playing','paused'].includes(live.state)||art.el.hasAttribute('data-original');
      pause.title=live.paused?'Resume painting':'Pause painting';
      pause.setAttribute('aria-label',pause.title);
      pause.replaceChildren(glyph(live.paused?'play':'pause'));
    }
    art.el.addEventListener('paintingstate',showPause,opts);showPause();
    const startReading=readAlong||(/^#\/read\//.test(reading?.href||'')?()=>{
      const [base,query]=reading.href.split('?');
      const params=new URLSearchParams(query||'');
      params.set('view','verse');
      if(/^[a-z0-9-]+$/.test(key))params.set('painting',key);
      window.location.hash=base+'?'+params;
    }:null);
    const sing=startReading?h('button.world-follow',{type:'button','aria-label':'Immerse',title:'Immerse',
      onclick:()=>{finish();startReading()}},glyph('quote'),h('span','Immerse')):null;
    const eyes=tracking({
      kind:'world',surface:area,signal:session.signal,update:move,
      begin:()=>{sensor.stop();setTilt(false);guide()},finish:()=>{if(!session.signal.aborted)guide()}
    });
    const bar=h('div.world-buttons',sing,canTilt?tilt:null,eyes.button,pause,home,leave);
    const ui=h('div.world-controls',bar,hint);
    const subject=subjectPoint(key);
    if(key==='dragon'||key==='dreamer')ui.classList.add('left-tools');
    else if(subject?.[0]>570&&subject[1]<330)ui.classList.add('protect-subject');
    const sensor=orientation(move,()=>{
      setTilt(false);
      announce('Tilt unavailable here. Drag to explore.',true);
    });
    function setTilt(value){
      preferTilt(value);
      tilted=value;
      tilt.setAttribute('aria-pressed',String(value));
      tilt.lastChild.textContent=value?'Tilt on':'Enable tilt';
    }
    function announce(text,hold=false){
      clearTimeout(tipTimer);
      hint.textContent=text;
      hint.classList.remove('quiet');
      if(!hold)tipTimer=setTimeout(()=>hint.classList.add('quiet'),5200);
    }
    function guide(){
      const portrait=touch&&w<hh;
      hint.classList.toggle('sideways',portrait);
      const action=eyes.live?'Lean sideways or closer to look around':tilted?'Tilt gently or drag':touch?'Drag or pinch to explore':'Move your pointer or drag to explore';
      announce((portrait?'Turn sideways  ·  ':'')+action,portrait);
    }
    function toggle(hidden=!ui.classList.contains('quiet')){
      ui.classList.toggle('quiet',hidden);
      if(!hidden)guide();
    }
    function move(px,py,pz=0){
      if(reduced()||session.signal.aborted)return;
      rx=clamp(px,-1,1);ry=clamp(py,-1,1);rz=clamp(pz,-1,1);
      if(!raf)raf=requestAnimationFrame(tick);
    }
    function tick(time){
      raf=0;
      if(session.signal.aborted)return;
      const blend=1-Math.exp(-Math.min(54,time-last||16)/97);
      ax+=(rx-ax)*blend;ay+=(ry-ay)*blend;az+=(rz-az)*blend;last=time;
      if(Math.abs(ax-rx)+Math.abs(ay-ry)+Math.abs(az-rz)<.001){ax=rx;ay=ry;az=rz}
      else raf=requestAnimationFrame(tick);
      // The stage translates as a whole even on a software canvas.
      // The relief pass adds differential motion for each depth plane.
      const strength=Math.min(1,minimum/zoom);
      const roomX=clamp((1-w/(width*zoom))/.078,0,1);
      const roomY=clamp((1-hh/(height*zoom))/.074,0,1);
      art.living.look=[-ax*92*strength*roomX,-ay*43*strength*roomY];
      art.el.style.scale=az?String(1+Math.max(-.006,.06*az)*strength):'';
      // Reserve the outer 2.5 percent for the separate silhouette and
      // the depth of a backwards lean. Never expose a clamped edge texel.
      const dx=Math.min(width*zoom*.024*roomX,w*.084);
      const dy=Math.min(height*zoom*.021*roomY,hh*.078);
      canvas.style.translate=(-ax*dx)+'px '+(-ay*dy)+'px';
      if(art.living.paused)art.living.draw(performance.now(),true);
    }
    async function enableTilt(){
      if(requesting)return;
      if(tilted){sensor.stop();setTilt(false);guide();return}
      eyes.stop();requesting=true;tilt.disabled=true;
      const allowed=await sensor.start();
      requesting=false;tilt.disabled=false;
      if(eyes.live)sensor.stop();
      else if(allowed&&!session.signal.aborted){setTilt(true);guide()}
    }
    function exitWorld(){
      if(session.signal.aborted)return;
      session.abort();sensor.stop();clearTimeout(tipTimer);
      cancelAnimationFrame(raf);immersion=null;minimum=1;
      touches.clear();lastTap=null;begin();
      art.living.look=null;art.el.style.scale='';canvas.style.translate='';ui.remove();
      if(art.living.paused)art.living.draw(performance.now(),true);
      dlg.classList.remove('in-world');
      if(document.fullscreenElement===area)document.exitFullscreen()?.catch(()=>{});
      w=0;zoom=1;dimensions();
      zoom=clamp(prior.zoom,1,max);
      x=w/2-prior.fx*width*zoom;y=hh/2-prior.fy*height*zoom;
      paint();world.focus({preventScroll:true});
    }
    function fitWorld(reset=false){
      const first=minimum===1;
      const portrait=area.clientWidth<area.clientHeight*1.45;
      const at=first&&prior.zoom>1?[prior.fx,prior.fy]:!first&&!reset&&zoom/minimum>1.01?location():artCenter(key,portrait);
      const relative=first||reset?1:zoom/minimum;
      sensor.reset();eyes.reset();rx=ry=rz=ax=ay=az=0;art.living.look=null;art.el.style.scale='';
      lastTap=null;touches.clear();begin();
      duration=0;followPrint=false;canvas.style.translate='';
      w=0;zoom=minimum=1;dimensions();
      minimum=Math.max(w/width,hh/height)*(reduced()?1.001:1.105);
      max=Math.max(max,minimum*2.4);
      zoom=Math.min(max,minimum*relative);
      x=w*.5-width*zoom*at[0];y=hh*.5-height*zoom*at[1];paint();guide();
    }
    immersion={exitWorld,fitWorld,toggle,move:(x,y)=>{if(!eyes.live)move(x,y)}};
    dlg.classList.add('in-world');area.append(ui);
    for(const ev of ['pointerdown','pointermove','pointerup','wheel'])ui.addEventListener(ev,e=>e.stopPropagation(),opts);
    area.addEventListener('pointermove',e=>{
      if(e.pointerType==='mouse'&&!touches.size&&!tilted&&!eyes.live){
        const [a,b]=position(e);move(a/w*2-1,b/hh*2-1);
      }
    },opts);
    area.addEventListener('pointerleave',()=>{if(!tilted&&!eyes.live)move(0,0)},opts);
    bar.addEventListener('focusin',()=>{if(ui.classList.contains('quiet'))toggle(false)},opts);
    document.addEventListener('fullscreenchange',()=>{
      if(document.fullscreenElement===area)entered=true;
      else if(entered)exitWorld();
    },opts);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)sensor.reset()},opts);
    if(canTilt&&tiltPreferred()&&!reduced()){
      sensor.start(false).then(on=>{if(eyes.live)sensor.stop();else if(on&&!session.signal.aborted){setTilt(true);guide()}});
    }
    fitWorld();leave.focus({preventScroll:true});
    // A CSS viewport cover is retained on iPhone and in embedded tabs.
    try{if(document.fullscreenEnabled)area.requestFullscreen?.({navigationUI:'hide'})?.catch(()=>{})}catch{}
  }
  const center=()=>[w*.5,hh*.5];
  function location(){
    const [a,b]=center();
    return [(a-x)/(width*zoom),(b-y)/(height*zoom)];
  }
  function dimensions(force=false) {
    const W=area.clientWidth,H=area.clientHeight;
    if(!W||!H||dead||force!==true&&W===w&&H===hh)return;
    if(immersion&&w)return immersion.fitWorld();
    let [fx,fy]=w?location():[.5,.5];
    const first=!w;
    w=W;hh=H;
    width=Math.min(w,hh*ratio);height=width/ratio;
    max=clamp(5280*1.36/(width*device()),2.35,18);
    zoom=clamp(zoom,1,max);
    x=w/2-fx*width*zoom;y=hh/2-fy*height*zoom;
    if(first&&!immersion&&spots[start]){focus(start);return;}
    paint();
  }
  function paint(){
    if(dead)return;
    const gap=w-width*zoom,v=hh-height*zoom;
    const mx=immersion?Math.max(0,Math.min(-gap/2,width*zoom*.048)):0;
    const my=immersion?Math.max(0,Math.min(-v/2,height*zoom*.048)):0;
    x=gap>=0?gap/2:clamp(x,gap+mx,-mx);y=v>=0?v/2:clamp(y,v+my,-my);
    // Use actual layout pixels at rest, including in a standalone iPhone
    // window. A continuously scaled compositing layer blurs the decoded art.
    const tw=width*zoom,th=height*zoom;
    const tx=Math.round(x*device())/device(),ty=Math.round(y*device())/device();
    const end='translate3d('+tx+'px,'+ty+'px,0)';
    transition?.cancel();transition=null;
    canvas.style.width=tw+'px';canvas.style.height=th+'px';
    canvas.style.transform=end;
    if(duration&&previous&&!reduced()&&canvas.animate){
      const from='translate3d('+previous.x+'px,'+previous.y+'px,0) scale('+previous.width/tw+','+previous.height/th+')';
      transition=canvas.animate([{transform:from},{transform:end}],{duration,easing:'cubic-bezier(.2,.68,.18,1)'});
    }
    previous={x:tx,y:ty,width:tw,height:th};duration=0;
    art.living.focusAt({width,height,zoom,x,y,w,h:hh});
    reset.setAttribute('aria-pressed',String(zoom===1));
    area.classList.toggle('pannable',gap<-.1||v<-.1);
    minus.disabled=zoom<=1.0001;plus.disabled=zoom>=max-.0001;
    const value=Math.round(zoom*100)+'%';
    if(percent.textContent!==value)percent.textContent=value;
    describeSize();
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
    duration=490;followPrint=false;
    paint();
  }
  function focus(i){
    study?.clear();
    index=i;describe();
    const pt=spots[index];
    zoom=pt?Math.min(max,Math.max(1.85,Math.min(3.7,hh/height))):1;
    x=w/2-width*zoom*(pt?.x??50)/100;
    y=hh/2-height*zoom*(pt?.y??50)/100;
    duration=500;followPrint=false;
    paint();
  }
  function scale(target,point=center(),smooth=true){
    study?.clear();
    const [cx,cy]=point;
    const z=clamp(smooth?nextStep(zoom,target):target,minimum,max);
    x=cx-(cx-x)*z/zoom;y=cy-(cy-y)*z/zoom;
    zoom=z;
    duration=smooth?280:0;followPrint=false;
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
    duration=0;followPrint=false;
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
    zoom=clamp(nextStep(drag.z,drag.z*d/drag.d),minimum,max);
    if(immersion&&touches.size===1&&e.pointerType!=='mouse')immersion.move((drag.cx-cx)/Math.max(w*.31,89),(drag.cy-cy)/Math.max(hh*.31,89));
    x=cx-(drag.cx-drag.x)*zoom/drag.z;
    y=cy-(drag.cy-drag.y)*zoom/drag.z;
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint();});
  });
  function release(e){
    if(!touches.has(e.pointerId))return;
    const point=touches.get(e.pointerId),time=performance.now();
    touches.delete(e.pointerId);
    if(immersion&&!touches.size){
      if(!drag.tap&&e.pointerType!=='mouse')immersion.move(0,0);
      if(drag.tap&&e.type==='pointerup'&&time-drag.start<460)immersion.toggle();
      begin();return;
    }
    if(e.type==='pointerup'&&drag.canTurn&&time-drag.start<840){
      const dx=point[0]-drag.cx,dy=point[1]-drag.cy;
      if(Math.abs(dx)>53&&Math.abs(dx)>Math.abs(dy)*1.7){
        turn(dx<0?1:-1);return;
      }
    }
    if(!touches.size&&drag.tap&&e.type==='pointerup'&&time-drag.start<420){
      if(lastTap&&time-lastTap.t<360&&Math.hypot(point[0]-lastTap.x,point[1]-lastTap.y)<34){
        if(zoom<=1.02)scale(Math.min(3.25,max),point);else focus(-1);
        lastTap=null;
      }else{
        lastTap={t:time,x:point[0],y:point[1]};
        const xAt=clamp((point[0]-x)/(width*zoom),0,1);
        if(point[0]>=x&&point[0]<=x+width*zoom&&point[1]>=y&&point[1]<=y+height*zoom){
          art.living.breeze(xAt);
        }
      }
    }
    begin();if(touches.size)drag.tap=false;
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(event,release);
  area.addEventListener('wheel',e=>{
    e.preventDefault();
    const d=clamp(e.deltaY*(e.deltaMode===1?15:1),-160,160);
    if(!d)return;
    const now=performance.now();
    if(now-wheelTime>230||Math.sign(d)!==wheelDirection)wheelStart=zoom;
    wheelTime=now;wheelDirection=Math.sign(d);
    const raw=zoom*Math.exp(-d*(e.ctrlKey?.009:.002));
    const target=nextStep(wheelStart,raw);
    if(Math.abs(target-zoom)>.00001)scale(target,position(e),false);
  },{passive:false});
  dlg.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Escape'){if(immersion){e.preventDefault();immersion.exitWorld()}else finish();return;}
    if(['+','='].includes(e.key))scale(zoom*1.5);
    else if(e.key==='-')scale(zoom/1.5);
    else if(['0','Home'].includes(e.key))immersion?immersion.fitWorld(true):focus(-1);
    else if(immersion&&e.key==='h')immersion.toggle();
    else if(!immersion&&study&&/^[123]$/.test(e.key))study.choose(Number(e.key)-1);
    else if(e.key.startsWith('Arrow')){
      if(e.target===line)return;
      const dir=e.key.slice(5),step=e.shiftKey?140:55;
      if(zoom===1&&sequence&&['Left','Right'].includes(dir)){
        if(!e.repeat)turn(dir==='Left'?-1:1);
      }
      else if(zoom===1&&spots.length&&['Left','Right'].includes(dir))move(dir==='Left'?-1:1);
      else{
        study?.clear();duration=0;followPrint=false;
        x+=dir==='Left'?step:dir==='Right'?-step:0;
        y+=dir==='Up'?step:dir==='Down'?-step:0;
        paint();
      }
    }else return;
    e.preventDefault();
  });
  const observer=new ResizeObserver(dimensions);
  function finish(event){
    if(dead)return;
    immersion?.exitWorld();dead=true;
    removeEventListener('hashchange',finish);removeEventListener('pagehide',finish);
    art.el.removeEventListener('printstate',measurePrint);
    art.living.img.removeEventListener('load',measurePrint);
    transition?.cancel();
    observer.disconnect();study?.destroy();art.destroy();cancelAnimationFrame(frame);cancelAnimationFrame(startFrame);
    if(dlg.open)dlg.close();dlg.remove();closeLast=null;
    if(event?.type!=='pagehide'&&event?.type!=='hashchange')onDismiss?.();
    if(opener?.isConnected)opener.focus?.({preventScroll:true});
  }
  dlg.addEventListener('close',finish);
  dlg.addEventListener('cancel',e=>{e.preventDefault();if(immersion)immersion.exitWorld();else finish()});
  describe();
  document.body.append(dlg);
  closeLast=finish;
  closeLast.capture=()=>holdScene(art);
  dlg.showModal();
  art.el.addEventListener('printstate',measurePrint);
  art.living.img.addEventListener('load',measurePrint);
  observer.observe(area);dimensions();art.mount();measurePrint();
  revealScene(art,frameBefore,sequence?.direction);
  if(immersive)enterWorld();
  addEventListener('hashchange',finish);addEventListener('pagehide',finish);
  startFrame=requestAnimationFrame(()=>{
    if(dead||immersion)return;
    const direction=sequence?.direction;
    const target=direction&&pages?pages.querySelectorAll('button')[direction>0?1:0]:closeBtn;
    target.focus({preventScroll:true});
  });
  return finish;
}
