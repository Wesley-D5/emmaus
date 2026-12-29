// A verse ruler shared by the passage header on phones and the desktop toolbar.
// Track actual rendered verses so blank verse numbers, parallel editions, and
// new column breaks never turn a percentage into a nonexistent reference.
import {h,clamp} from './dom.js';
import {reduced} from './motion.js';
import {icon} from './icons.js';

export function verseRail({root,bar,title,playback,onGo,onPick}){
  const lifetime=new AbortController();
  const {signal}=lifetime;
  const watch=(target,event,fn,extra={})=>target.addEventListener(event,fn,{signal,...extra});
  const label=h('b','1'),last=h('span'),line=h('span.rail-line'),grip=h('span.rail-grip');
  const thumb=h('div.rail-scale',{'aria-hidden':'true'},line,grip);
  const slider=h('input.rail-input',{type:'range',min:'0',max:'0',value:'0',step:'1',
    'aria-label':'Jump to verse','aria-keyshortcuts':'Home End ArrowLeft ArrowRight'});
  const marker=h('button.rail-label',{type:'button',title:'Pick an exact verse','aria-haspopup':'dialog',
    onclick:()=>onPick(rows[committed]?.v||1)},h('span','Verse '),label,last,h('i',{html:icon('chev-d')}));
  const name=h('strong'),quote=h('span'),mode=h('small');
  const preview=h('div.rail-preview',{'aria-hidden':'true'},h('div',name,mode),quote);
  const control=h('div.rail-control',thumb,slider);
  const el=h('div.verse-rail',marker,control,preview);
  let rows=[],pointer=null,holding=null,committed=-1,hover=-1;
  let frame=0,box,voice=null,releaseAt=0,layoutWidth=innerWidth;
  const visible=new Set();
  const io=window.IntersectionObserver&&new IntersectionObserver(events=>{
    for(const {target,isIntersecting} of events){
      if(isIntersecting&&root.contains(target))visible.add(target);
      else visible.delete(target);
    }
    schedule();
  });
  const count=()=>Math.max(1,rows.length-1);
  const indexFor=v=>rows.findIndex(r=>r.v>=v);
  function value(i,paintOnly=false){
    if(!rows[i])return;
    const {v}=rows[i];
    el.style.setProperty('--rail',100*i/count()+'%');
    label.textContent=v;
    if(root.dataset.place!==String(v))root.dataset.place=String(v);
    marker.setAttribute('aria-label','Pick a verse in '+title()+'. Currently verse '+v);
    if(!paintOnly){
      slider.value=String(i);
      slider.setAttribute('aria-valuetext',title()+', verse '+v+' of '+rows.at(-1).v);
    }
  }
  function select(i){
    if(i===committed||pointer!=null||!rows[i])return;
    committed=i;
    value(i);
  }
  function update(){
    frame=0;
    // WebKit can issue a scroll before the resize event on rotation.
    // Never turn the old scroll offset into a verse in the new width.
    if(innerWidth!==layoutWidth||pointer!=null||!rows.length||!el.isConnected)return;
    const audio=playback();
    const cue=audio.active&&!audio.failed&&!audio.embedded&&!audio.paused&&audio.index>=0;
    if(voice!==cue){voice=cue;el.classList.toggle('reading-voice',cue)}
    if(cue){select(indexFor(audio.index+1));return}
    if(holding!=null){select(holding);return}
    if(scrollY<10){select(0);return}
    const foot=root.querySelector('.ch-foot');
    if(foot&&foot.getBoundingClientRect().top<innerHeight*.83){select(rows.length-1);return}
    // In print layouts prefer the left-hand column when both are visible.
    const target=Math.max(bar.getBoundingClientRect().bottom+18,innerHeight*.265);
    let distance=Infinity,nearest=-1;
    const nodes=visible.size?visible:root.querySelectorAll('.v[data-v]');
    for(const node of nodes){
      const r=node.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight)continue;
      const delta=Math.max(0,r.top-target,target-r.bottom);
      const i=+node.dataset.railIndex;
      if(delta<distance||delta===distance&&i<nearest){nearest=i;distance=delta}
    }
    if(nearest>=0)select(nearest);
  }
  function schedule(){
    if(!frame&&!signal.aborted)frame=requestAnimationFrame(update);
  }
  function cancelPreview(){
    el.classList.remove('is-dragging','is-preview');
    hover=-1;pointer=null;box=null;
    if(committed>=0)value(committed);
  }
  function peek(i){
    if(!rows[i])return;
    const {v,node}=rows[i];
    if(hover!==i){
      name.textContent=title()+':'+v;
      quote.textContent=node.querySelector('.vt')?.textContent.trim()||'';
      const a=playback();
      mode.textContent=a.active&&a.canSeek&&!a.paused?'Listen here':'Go to verse';
      hover=i;
    }
    if(!box){
      const s=control.getBoundingClientRect();
      box={s,left:el.getBoundingClientRect().left,width:preview.offsetWidth};
    }
    const {s,left,width}=box;
    const x=s.left+s.width*i/count();
    const mid=clamp(x,12+width*.5,innerWidth-12-width*.5);
    preview.style.left=(mid-left-width*.5)+'px';
    preview.style.setProperty('--dot',clamp(x-mid+width*.5,18,width-18)+'px');
    el.style.setProperty('--peek',100*i/count()+'%');
    el.classList.add('is-preview');
  }
  function moveTo(i){
    if(!rows[i])return;
    cancelPreview();
    holding=i;
    select(i);
    onGo(rows[i].v,rows[i].node);
  }
  function input(){
    const i=+slider.value;
    if(pointer==null)moveTo(i);
    else if(hover>=0)slider.value=String(hover);
  }
  // Use the same track bounds for preview and commit. Native range
  // thumbs vary across engines, and WebKit may only send the first input.
  function locationAt(e){
    const r=box?.s||control.getBoundingClientRect();
    return clamp(Math.round((e.clientX-r.left)*count()/Math.max(1,r.width)),0,count());
  }
  function track(e){
    const i=locationAt(e);
    if(hover===i)return;
    value(i);peek(i);
  }
  function grab(e){
    if(e.isPrimary===false||e.button>0||!rows.length)return;
    e.preventDefault();
    slider.focus({preventScroll:true});
    pointer=e.pointerId;
    box=null;
    try{slider.setPointerCapture(e.pointerId)}catch{}
    el.classList.add('is-dragging');
    hover=-1;track(e);
  }
  function drop(e){
    if(pointer!==e.pointerId)return;
    releaseAt=performance.now();
    moveTo(locationAt(e));
  }
  watch(slider,'pointerdown',grab);
  watch(slider,'input',input);
  watch(slider,'pointerup',drop);
  watch(slider,'pointercancel',cancelPreview);
  watch(slider,'lostpointercapture',e=>{if(pointer===e.pointerId)cancelPreview()});
  watch(slider,'pointermove',e=>{
    if(pointer===e.pointerId){track(e);return}
    if(e.pointerType!=='mouse'||pointer!=null||performance.now()-releaseAt<300)return;
    peek(locationAt(e));
  });
  watch(slider,'pointerleave',()=>{if(pointer==null)cancelPreview()});
  watch(slider,'blur',cancelPreview);
  watch(slider,'keydown',e=>{
    if(e.key==='Escape'){e.stopPropagation();cancelPreview();slider.blur();return}
    if(e.metaKey||e.ctrlKey||e.altKey||!rows.length)return;
    const page=Math.max(1,Math.round(count()/10));
    const step={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:page,PageDown:-page,Home:-count(),End:count()}[e.key];
    if(typeof step==='number'){
      e.preventDefault();e.stopPropagation();
      relative(step);
    }
  });
  for(const event of ['wheel','touchmove','pointerdown','keydown']){
    watch(window,event,e=>{
      if(e.target===slider||e.type==='pointerdown'&&!root.contains(e.target))return;
      if(e.target.closest?.('.menu,.modal,.reader-bar,.study,.study-divider,.sound-dock,.tabbar'))return;
      if(e.type==='keydown'&&!['PageUp','PageDown','ArrowUp','ArrowDown','Home','End',' '].includes(e.key))return;
      if(holding!=null){holding=null;schedule()}
    },{capture:true,passive:true});
  }
  watch(window,'scroll',schedule,{passive:true});
  watch(window,'resize',()=>{layoutWidth=innerWidth;box=null;schedule()},{passive:true});
  function reset(){
    layoutWidth=innerWidth;cancelPreview();
    io?.disconnect();visible.clear();
    committed=-1;holding=null;
    rows=Array.from(root.querySelectorAll('.v[data-v]')).filter(node=>node.querySelector('.vt')?.textContent.trim())
      .map((node,i)=>{
        node.dataset.railIndex=i;
        io?.observe(node);
        return {v:+node.dataset.v,node};
      });
    el.hidden=rows.length<2;
    if(!rows.length)return;
    slider.max=String(rows.length-1);
    label.style.minWidth=String(rows.at(-1).v).length+'ch';
    last.textContent=' / '+rows.at(-1).v;
    el.style.setProperty('--ticks',Math.min(36,rows.length-1));
    select(0);schedule();
  }
  function indicate(v){
    const i=indexFor(v);
    if(i<0)return;
    holding=i;select(i);
  }
  function relative(step){
    if(!rows.length)return;
    moveTo(clamp(committed+step,0,rows.length-1));
  }
  return {el,reset,schedule,relative,indicate,
    jump(v){
      const i=indexFor(v);
      if(i<0||rows[i].v!==v)return false;
      moveTo(i);return true;
    },
    get current(){return rows[committed]?.v},
    get pinned(){return holding==null?null:rows[holding]?.v},
    destroy(){lifetime.abort();io?.disconnect();visible.clear();cancelAnimationFrame(frame)}
  };
}

// Position the incoming chapter in the direction the person is turning.
// Avoid animating each individual verse, particularly in very long Psalms.
export function enterChapter(root,dir,initial){
  if(reduced()||!root.animate)return;
  const ease='cubic-bezier(.18,.8,.22,1)',sign=dir<0?-1:1;
  const turn=(selector,delay,dx,dy)=>{
    const el=root.querySelector(selector);
    if(!el)return;
    const first=initial?'0px '+dy+'px':(sign*dx)+'px 0px';
    el.animate([{opacity:.28,translate:first},{opacity:1,translate:'0px 0px'}],
      {delay,duration:initial?365:335,easing:ease,fill:'backwards'});
  };
  turn('.ch-name',8,30,6);
  turn('.ch-controls',40,23,5);
  turn('.verses',20,23,7);
}

// Native smooth scrolling can spend more than a second travelling the
// length of a Psalm. Give a turn a bounded duration, and abandon it the
// moment the reader reaches for the page or chooses a different verse.
export function verseScroller(){
  let frame=0,controller;
  function cancel(){
    cancelAnimationFrame(frame);frame=0;
    controller?.abort();controller=null;
  }
  function by(distance,behavior){
    cancel();
    const from=window.scrollY;
    const to=clamp(from+distance,0,Math.max(0,document.documentElement.scrollHeight-innerHeight));
    const span=to-from;
    if(behavior!=='smooth'||reduced()||Math.abs(span)<8||document.hidden){
      window.scrollTo({top:to,behavior:'instant'});return;
    }
    controller=new AbortController();
    for(const key of ['pointerdown','wheel','touchmove','keydown','pagehide']){
      addEventListener(key,cancel,{signal:controller.signal,passive:true,capture:true});
    }
    const t=performance.now(),duration=clamp(205+Math.sqrt(Math.abs(span))*5,230,440);
    // Avoid racing through many screens of text on a large jump.
    const origin=from+span-clamp(span,-innerHeight*1.35,innerHeight*1.35);
    function tick(now){
      const p=clamp((now-t)/duration,0,1);
      const top=to-(to-origin)*(1-p)**3;
      window.scrollTo({top,behavior:'instant'});
      if(p===1)cancel();
      else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  return {by,cancel,get active(){return !!frame}};
}
