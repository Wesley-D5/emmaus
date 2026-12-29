// A small, non-modal, keyboard-accessible menu anchored to a reader tool.
// Use the visual viewport so that the keyboard and a rotating phone are safe.
import { h, clamp } from './dom.js';
import {swipeSheet} from './experience.js';
import {reduced} from './motion.js';
export function makePopover(className='reader-menu'){
  let box=null, owner=null, cleanup=null;
  function close(restore=false) {
    if (!box) return;
    const anchor=owner;
    cleanup?.abort();
    if(box.matches('.comfort-popover.in')&&box.animate&&!reduced()&&matchMedia('(max-width:690px)').matches){
      const closing=box;
      closing.inert=true;closing.setAttribute('aria-hidden','true');
      closing.classList.remove('reader-menu');
      const out=closing.animate([{opacity:1},{opacity:0,translate:'0 25px'}],{duration:175,easing:'ease-out'});
      out.onfinish=out.oncancel=()=>closing.remove();
      setTimeout(()=>closing.remove(),250);
    }else box.remove();
    anchor?.setAttribute('aria-expanded','false');
    box=null; owner=null;
    if(restore && anchor?.isConnected)anchor.focus({preventScroll:true});
  }
  function open(anchor,content,{comfort=false}={}) {
    const same=owner===anchor;
    close();
    if(same) return;
    owner=anchor;
    cleanup=new AbortController();
    const {signal}=cleanup;
    const label=owner.getAttribute('aria-label') || owner.title || 'Options';
    owner.setAttribute('aria-expanded','true');
    owner.setAttribute('aria-haspopup','dialog');
    box=h('div.menu',{class:className,role:'dialog','aria-label':label,tabindex:'-1'},content);
    if(comfort){
      box.classList.add('comfort-popover');
      const handle=h('div.dialog-handle',{'aria-hidden':'true'},h('i'));
      box.prepend(handle);
      swipeSheet(handle,box,()=>close(true));
    }
    (owner.closest('dialog')||document.body).append(box);
    const place=()=>{
      if(!box || !owner.isConnected)return close();
      const r=owner.getBoundingClientRect();
      const view=window.visualViewport;
      const w=view?.width || innerWidth, height=view?.height || innerHeight;
      const x=view?.offsetLeft || 0, y=view?.offsetTop || 0;
      const below=height+y-r.bottom-18, above=r.top-y-18;
      const up=below<Math.min(440,box.scrollHeight) && above>below;
      const space=up?above:below;
      const max=Math.min(760,height-20,Math.max(198,space));
      box.style.maxHeight=max+'px';
      box.style.maxWidth=(w-16)+'px';
      const left=clamp(r.right-box.offsetWidth,x+8,x+w-box.offsetWidth-8);
      const top=clamp(up?r.top-box.offsetHeight-7:r.bottom+7,y+8,y+height-box.offsetHeight-8);
      box.style.left=left+'px';box.style.top=top+'px';
    };
    place();
    window.addEventListener('resize',place,{signal});
    window.visualViewport?.addEventListener('resize',place,{signal});
    document.addEventListener('pointerdown',e=>{
      if(box&&!box.contains(e.target)&&!owner.contains(e.target))close();
    },{capture:true,signal});
    document.addEventListener('keydown',e=>{
      if(!box)return;
      if(e.key==='Escape'){e.stopPropagation();e.preventDefault();close(true);}
      else if(e.key==='Tab'){
        const focusable=[...box.querySelectorAll('button:not(:disabled),a[href],input,select')].filter(n=>n.offsetWidth>0);
        const first=focusable[0],last=focusable.at(-1);
        if(e.shiftKey&&(document.activeElement===first||document.activeElement===box)){e.preventDefault();last?.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
      }
    },{capture:true,signal});
    requestAnimationFrame(()=>{
      if(signal.aborted)return;
      box.classList.add('in');
      box.focus({preventScroll:true});
    });
  }
  return {open,close,get isOpen(){return !!box;}};
}
