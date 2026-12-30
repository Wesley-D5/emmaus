// The visible shelf shares one low-power renderer. At most two canvases
// can be attached directly, for a page and the enlarged view above it.
// No tab-wide animation runs when its last illustration leaves the screen.
import {reduced} from '../motion.js';
import {subscribe,settings as preferences} from '../store.js';
import {Painter,Studio,settings} from './renderer.js';
import {raster,alignCrop,sameCrop} from './raster.js';
import {edition,resolvePrint} from './editions.js';
import {surfaces,quietRig} from './surfaces.js';
import {CanvasPainter} from './canvas.js';
import {effectsFor,getRig} from '../art-motion.js';

const active=new Map(),direct=[],jobs=[];
const media=matchMedia('(prefers-reduced-motion: reduce)');
const portable=matchMedia('(pointer:coarse)');
const weak=()=>portable.matches||(navigator.hardwareConcurrency||8)<5;
const manager=typeof IntersectionObserver==='function'?new IntersectionObserver(records=>{
  for(const r of records){
    const entry=active.get(r.target);
    if(!entry)continue;
    entry.inView=r.isIntersecting&&r.intersectionRect.width>0&&r.intersectionRect.height>0;
    entry.apply();
  }
},{threshold:[0,.001]}):null;
let rack,frame=0,starting=0,disabled=false,turn=0,modal=null;
function update(){
  modal=document.querySelector('dialog.art-lens[open]')||document.querySelector('dialog.verse-view[open]');
  for(const item of active.values())item.apply();
  wake();
}
if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',update);
  media.addEventListener?.('change',update);
  subscribe('settings',name=>{if(name==='reduceMotion')update()});
  addEventListener('pageshow',update);
  addEventListener('online',()=>{
    for(const entry of active.values()){
      entry.failed=false;entry.missed=0;entry.apply();
    }
  });
}
function device(shared){
  const canvas=document.createElement('canvas');
  canvas.className='living-paint';
  canvas.setAttribute('aria-hidden','true');
  canvas.width=shared?480:4;canvas.height=shared?200:2;
  const gl=canvas.getContext('webgl2',settings);
  if(!gl)throw Error('No graphics context');
  const dev={canvas,gl,shared,studio:new Studio(gl),owner:null,lost:false};
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();dev.lost=true;
    // If the graphics service resets while compiling the first frame,
    // avoid triggering the same driver failure for every new print.
    if(!dev.presented)disabled=true;
    for(const e of active.values())if(e.gpu===dev){
      e.release();e.restoring=dev;e.apply();
    }
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    if(disabled)return;
    try{
      dev.studio=new Studio(gl);dev.lost=false;
      for(const e of active.values()){
        if(e.restoring!==dev)continue;
        e.restoring=null;e.failed=false;e.release();e.apply();
      }
    }catch{/* The underlying image remains available. */}
  });
  return dev;
}
function acquire(entry){
  if(disabled)return null;
  try{
    if(!entry.preview){
      let free=direct.find(g=>!g.owner&&!g.lost);
      if(!free){
        // An illustration that has just scrolled away can still be in
        // its grace period. Give its full-resolution surface to the
        // next scene, particularly a modal above a page of paintings.
        const covered=direct.find(g=>!g.lost&&g.owner&&!g.owner.wanted());
        if(covered){covered.owner.release();free=covered}
      }
      if(!free&&direct.length<2){free=device(false);direct.push(free)}
      if(!free)return null;
      free.owner=entry;return free;
    }
    rack||=device(true);
    return rack.lost?null:rack;
  }catch{
    if(!direct.length&&!rack)disabled=true;
    return null;
  }
}
function pump(){
  if(!jobs.length||starting>=(weak()?2:3))return;
  const entry=jobs.shift();
  entry.queued=false;
  if(!entry.needs()){pump();return}
  starting++;
  entry.start().finally(()=>{
    starting--;
    if(jobs.length)requestAnimationFrame(pump);
  });
  if(jobs.length)requestAnimationFrame(pump);
}
function wake(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
function tick(now){
  frame=0;if(document.hidden)return;
  let again=false;
  const small=[];
  for(const e of active.values()){
    if(!e.artist||!e.wanted()||e.paused)continue;
    again=true;
    if(e.gpu?.shared){small.push(e);continue}
    const fps=e.gpu?.software?(weak()?17:24):(weak()?30:40);
    if(!e.last||now-e.last>=1000/fps-1.3)e.draw(now);
  }
  // Spread a long row of cards over adjacent frames rather than asking
  // the device to composite the entire row together.
  if(small.length){
    const limit=weak()?3:6;
    const start=turn%small.length;
    let drawn=0;
    for(let j=0;j<small.length&&drawn<limit;j++){
      const n=(start+j)%small.length,e=small[n];
      const fps=e.hovering?(e.gpu.software?20:30):(weak()?13:19);
      if(e.last&&now-e.last<1000/fps-1.3)continue;
      e.draw(now);drawn++;turn=n+1;
    }
  }
  if(again)wake();
}
function announce(e,state){
  if(e.state===state)return;
  e.state=state;
  e.host.dataset.motion=state;
  e.host.dispatchEvent(new CustomEvent('paintingstate',{detail:state}));
  e.changed?.(state);
}
export class Living {
  constructor(host,img,key,preview=false,changed=null){
    this.host=host;this.img=img;this.key=key;this.preview=preview;this.changed=changed;
    this.flags=effectsFor(key);
    this.inView=!manager;this.alive=false;this.last=0;this.paused=false;
    this.ready=()=>{this.enhance();this.apply()};
    this.enter=()=>{this.hovering=true};
    this.leave=()=>{this.hovering=false};
  }
  mount(){
    if(this.alive||!this.flags)return;
    this.alive=true;this.failed=false;
    // Atlas thumbnails are small. Animate them on the 2D path and reserve
    // the graphics context for the relief map on this page.
    if(this.preview&&this.host.closest('.geo-pane,.geo-map,.geo-landmark'))this.safe=true;
    const {host,img}=this;
    active.set(host,this);
    manager?.observe(host);
    img.addEventListener('load',this.ready);
    if(this.preview){
      host.addEventListener('pointerenter',this.enter);
      host.addEventListener('pointerleave',this.leave);
    }
    if(host.closest('.art-lens,.verse-view'))update();
    else this.apply();
  }
  enhance(){
    const {host,img}=this;
    if(this.preview||this.printJob||!this.alive||!this.inView||document.hidden||!host.isConnected||
      !img.complete||!img.naturalWidth||img.dataset.substitute||this.missed>=2||this.retryPrint||
      host.dataset.portrait==='clean'||host.dataset.portrait==='waiting'||host.dataset.portrait==='view'&&host.dataset.backdrop==='pending'||
      (navigator.connection?.saveData&&!this.requestDetail))return;
    const source=edition(this.key);
    if(!source||(!source.row[1]&&!source.row[3]))return;
    const large=this.requestDetail||host.closest('.art-lens,.verse-view')||
      img.offsetWidth*(devicePixelRatio||1)>2688;
    const level=source.row[3]&&(large||!source.row[1])?2:1;
    if(this.printLevel>=level)return;
    const ctrl=this.printAbort=new AbortController();
    host.dataset.detail='loading';
    host.dispatchEvent(new Event('printstate'));
    this.printJob=resolvePrint(source,level===2,ctrl.signal).then(render=>{
      if(!render)return;
      const {pic,src}=render;
      if(ctrl.signal.aborted||!this.alive||!host.isConnected){
        URL.revokeObjectURL(src);return;
      }
      const previous=this.printURL;
      this.printURL=src;
      this.print=pic;this.printLevel=level;this.missed=0;
      // A pre-decoded image keeps the static and moving paths in step.
      // Continue to display the previous canvas until the new draw succeeds.
      img.src=src;
      host.dataset.print=level===2?'full':'reader';
      host.dataset.detail='ready';
      if(this.artist&&!this.quiet){
        try{
          this.artist.replaceArt(pic);
          this.resize(false);
          this.draw(performance.now(),true);
        }catch{
          this.safe=true;
          this.release();this.apply();
        }
      }
      if(previous)URL.revokeObjectURL(previous);
    }).catch(()=>{}).finally(()=>{
      if(ctrl.signal.aborted||!this.alive||this.printAbort!==ctrl)return;
      this.printJob=this.printAbort=null;
      if(!(this.printLevel>=level)){
        this.missed=(this.missed||0)+1;
        host.dataset.detail='unavailable';
        if(this.missed<2)this.retryPrint=setTimeout(()=>{
          this.retryPrint=null;this.enhance();
        },4600);
      }
      host.dispatchEvent(new Event('printstate'));
      if(this.printLevel===1&&level===1)this.enhance();
    });
  }
  fullDetail(){
    this.requestDetail=true;
    clearTimeout(this.retryPrint);
    this.retryPrint=null;this.missed=0;
    this.enhance();
  }
  // Swap the entire camera source. Never composite an actor from a
  // pending wide image on a different portrait background, even for a frame.
  portrait(plate=null){
    if(this.host.dataset.portrait==='clean'&&this.printAbort){
      this.printAbort.abort();
      this.printJob=this.printAbort=null;
      delete this.host.dataset.detail;
    }
    if(plate!==this.quiet){
      this.quiet=plate;
      this.release();
      this.saved=this.sky=null;this.failed=false;
    }
    this.apply();
  }
  wanted(){
    return this.alive&&this.inView&&this.host.isConnected&&
      (this.host.dataset.portrait!=='clean'||!!this.quiet)&&this.host.dataset.portrait!=='waiting'&&!this.host.classList.contains('art-backup')&&
      !document.hidden&&(!modal||modal.contains(this.host))&&!reduced()&&
      !(this.preview&&navigator.connection?.saveData)&&(!this.img.dataset.substitute||!!this.quiet);
  }
  needs(){
    return this.wanted()&&!this.job&&!this.artist&&!this.failed&&this.img.complete&&this.img.naturalWidth>0;
  }
  apply(){
    if(!this.alive)return;
    clearTimeout(this.linger);
    this.enhance();
    if(!this.wanted()){
      this.last=0;
      if(reduced()||this.img.dataset.substitute&&!this.quiet||!this.host.isConnected||this.host.classList.contains('art-backup')){
        this.release();announce(this,'still');
      }else if(this.artist||this.job){
        this.linger=setTimeout(()=>{if(!this.wanted())this.release()},this.preview?340:2400);
      }
      return;
    }
    if(this.artist){
      this.resize();wake();return;
    }
    if(!this.needs()||this.queued)return;
    this.queued=true;
    if(this.preview)jobs.push(this);else jobs.unshift(this);
    announce(this,'loading');
    requestAnimationFrame(pump);
  }
  canvas2D(w,h){
    const canvas=this.canvas=document.createElement('canvas');
    canvas.className='living-paint';canvas.width=w;canvas.height=h;
    canvas.setAttribute('aria-hidden','true');
    this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:!!this.gpu?.software});
    if(!this.ctx)throw Error('No drawing surface');
  }
  setup(info){
    const dev=this.gpu=acquire(this);
    if(!dev)return;
    if(dev.shared){
      this.canvas2D(dev.canvas.width,dev.canvas.height);
      if(this.img.naturalWidth>600){
        // Avoid storing a full panorama on the GPU for a cover tile.
        this.ctx.drawImage(this.img,0,0,this.canvas.width,this.canvas.height);
        info.art=this.canvas;
      }
    }else this.canvas=dev.canvas;
    this.artist=new Painter(dev.studio);
    this.artist.set(info);
  }
  async start(){
    const token=this.job=new AbortController();
    const {key,preview,quiet}=this;
    const img=quiet?.img||this.img,source=()=>quiet?img:(this.print||img);
    const stale=()=>token.signal.aborted||!this.wanted();
    try{
      // Start the scene from the local painting. Print delivery runs in parallel.
      if(img.decode)await img.decode().catch(()=>{if(!img.naturalWidth)throw Error('No artwork')});
      if(stale())return;
      if(!disabled&&!this.restoring&&!this.safe){
        try{
          const info=await surfaces(key,source(),token.signal,preview,quiet);
          try{
            if(stale())return;
            if(info.info&&!quiet&&this.print)info.art=this.print;
            this.setup(info);
            if(info.cut&&this.artist)this.host.dataset.plates=String(2+info.cut.meta.bones.length);
          }finally{info.cut?.release()}
        }catch{
          if(stale())return;
          this.discard();
        }
      }
      if(!this.artist){
        const info=quietRig(await getRig(key,false,preview),quiet);
        if(stale())return;
        this.gpu={software:true,shared:preview};
        this.canvas2D(preview?480:4,preview?200:2);
        const brush=await CanvasPainter.make(this.ctx,source(),info,preview,key,token.signal,quiet);
        if(stale()){
          brush.dispose();
          if(this.job===token)this.discard();
          return;
        }
        if(!quiet&&this.print&&brush.img!==this.print)brush.replaceArt(this.print);
        this.artist=brush;
        if(brush.planes)this.host.dataset.plates='2';
      }
      const artist=this.artist;
      this.canvas.hidden=true;
      this.canvas.classList.toggle('quiet-surface',!!quiet);
      if(this.saved&&this.saved.modes.length===artist.weather.modes.length){
        artist.weather=this.saved;
        if(this.sky)artist.air.resume(this.sky);
      }
      this.saved=this.sky=null;
      this.resize(false);
      img.after(this.canvas);
      this.draw(performance.now());
      wake();
    }catch{
      if(!token.signal.aborted){this.release();this.fail()}
    }finally{
      if(this.job===token)this.job=null;
    }
  }
  focusAt(bounds){
    this.focus=bounds;
    this.resize(true);
  }
  resize(redraw=true){
    if(this.preview)return;
    if(this.inView&&!this.printJob&&this.printLevel!==2)this.enhance();
    if(!this.canvas)return;
    const {canvas,gpu}=this,img=this.quiet?.img||this.img;
    canvas.style.cssText=img.style.cssText;
    if(gpu.shared)return;
    const width=this.focus?.width||img.offsetWidth||this.host.offsetWidth;
    const art=this.quiet?.img||this.print||img;
    const ratio=this.focus?this.focus.width/this.focus.height:art.naturalWidth/art.naturalHeight||2.4;
    const limit=gpu.studio?.limit||8192;
    const tile=raster(width,ratio,art.naturalWidth,devicePixelRatio||1,this.focus,limit);
    const dirty=!sameCrop(tile,this.crop);
    this.crop=tile;
    this.host.toggleAttribute('data-windowed',tile.cut);
    alignCrop(canvas,tile);
    if(this.artist)this.artist.crop=tile;
    const changed=canvas.width!==tile.w||canvas.height!==tile.h;
    if(changed){
      canvas.width=tile.w;canvas.height=tile.h;
    }
    if((dirty||changed)&&redraw&&this.artist)this.draw(performance.now(),true);
  }
  draw(now,still=false){
    if(!this.artist)return;
    if(!this.host.isConnected){this.destroy();return}
    try{
      const dt=this.last&&!this.paused&&!still?Math.min(.22,Math.max(0,(now-this.last)/1000)):0;
      this.last=now;
      this.artist.look=this.host.dataset.portrait==='view'&&this.look
        ?[this.look[0]*.094,this.look[1]*.21]:this.look;
      this.artist.motionScale=preferences.artStrength==='soft'?.54:preferences.artStrength==='strong'?1.42:1;
      const sky=this.artist.air?.snapshot();
      if(sky)sky.automatic=!this.preview&&preferences.shootingStars!==false;
      this.artist.draw(dt);
      if(this.gpu.gl&&!this.gpu.presented){
        const dev=this.gpu;
        if(dev.gl.isContextLost())return;
        dev.firstDraw??=now;
        if(now-dev.firstDraw>720)dev.presented=true;
      }
      if(this.gpu.shared&&!this.gpu.software)this.ctx.drawImage(this.gpu.canvas,0,0);
      if(this.canvas.hidden){
        this.canvas.hidden=false;
        this.host.dataset.living='on';
        announce(this,this.paused?'paused':'playing');
      }
    }catch{
      const retry=!this.gpu?.software;
      this.release();
      if(retry){this.safe=true;this.apply()}else this.fail();
      return;
    }
    this.onPaint?.(this.crop?.cut?(this.quiet?.img||this.img):this.canvas,now);
  }
  pause(value=!this.paused){
    this.paused=!!value;this.last=0;
    if(this.artist){
      announce(this,this.paused?'paused':'playing');
      if(!this.paused)wake();
    }
  }
  breeze(x=.5){
    if(!this.artist||this.paused||!this.wanted())return;
    this.artist.weather.breeze(x*1942);
  }
  star(point=null){
    if(this.artist&&!this.paused&&this.wanted())this.artist.air.watch(point);
  }
  clearSky(){this.artist?.air.aim(null)}
  original(value){
    this.host.toggleAttribute('data-original',value);
    if(value)this.onPaint?.(this.img,0);
    else if(this.paused)this.draw(performance.now(),true);
  }
  fail(){
    this.failed=true;
    announce(this,'fallback');
  }
  release(){
    this.job?.abort();this.job=null;
    this.last=0;
    if(this.artist){
      this.saved=this.artist.weather;
      this.sky=this.artist.air?.snapshot();
    }
    this.discard();
    if(this.alive&&this.state!=='fallback')announce(this,'still');
  }
  discard(){
    this.artist?.dispose();this.artist=null;
    this.crop=null;this.host.removeAttribute('data-windowed');
    delete this.host.dataset.living;delete this.host.dataset.plates;
    if(this.canvas){
      this.canvas.remove();
      if(this.gpu?.shared||this.gpu?.software)this.canvas.width=this.canvas.height=1;
      this.canvas=null;this.ctx=null;
    }
    if(this.gpu?.owner===this)this.gpu.owner=null;
    this.gpu=null;
  }
  destroy(){
    if(!this.alive)return;
    this.alive=false;clearTimeout(this.linger);
    clearTimeout(this.retryPrint);
    this.printAbort?.abort();
    if(this.printURL){URL.revokeObjectURL(this.printURL);this.printURL=null;}
    this.printJob=this.print=this.quiet=null;this.printLevel=this.missed=0;
    delete this.host.dataset.print;delete this.host.dataset.detail;
    this.onPaint=null;
    active.delete(this.host);manager?.unobserve(this.host);
    this.img.removeEventListener('load',this.ready);
    this.host.removeEventListener('pointerenter',this.enter);
    this.host.removeEventListener('pointerleave',this.leave);
    this.release();this.saved=this.sky=null;
    if(this.queued){
      const i=jobs.indexOf(this);
      if(i!==-1)jobs.splice(i,1);
      this.queued=false;
    }
    if(modal?.contains(this.host)){modal=null;queueMicrotask(update)}
  }
}

// Custom element lifecycle includes cards replaced without a page change,
// e.g. a new search or a new set of suggestions on the first lesson.
if(globalThis.customElements&&!customElements.get('emmaus-print')){
  customElements.define('emmaus-print',class extends HTMLElement{
    connectedCallback(){
      const img=this.querySelector('img');
      if(!img)return;
      this.live??=new Living(this,img,this.dataset.art,true);
      this.live.mount();
    }
    disconnectedCallback(){this.live?.destroy()}
  });
}
