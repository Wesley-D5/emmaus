// Shared input for following a chapter and listening to a lesson. A horizontal
// swipe commits once on release. Vertical travel stays with the transcript.
import {h} from './dom.js';
import {chooseText,cancelText} from './text-marks.js';
import {reduced} from './motion.js';
export const immerseBadge=()=>h('i.immerse-symbol',{'aria-hidden':'true',html:
  '<svg viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75"><path d="M2.5 9v10q5-1 10.5 2 5.5-3 10.5-2V9M6 7v7.5M9.5 4v11.5M13 7v10M16.5 3v12.5M20 6v8.5"/></svg>'});
export function stageInputs({dialog,surface,signal,step,play,move,close,disabled=()=>false}){
  let touch=null,block=0,lastPad=[],raf=0,lastTime=0;
  const passive={signal,passive:true};
  const locked=()=>!dialog.open||document.hidden||disabled()||dialog.querySelector('.menu,dialog[open],.eye-sheet,.snippet-bar')||window.visualViewport?.scale>1.03;
  const reset=()=>{
    touch=null;
    surface.style.removeProperty('--swipe-x');surface.removeAttribute('data-turn');
  };
  surface.addEventListener('touchstart',e=>{
    reset();
    const t=e.touches[0];
    if(e.touches.length!==1||locked()||!t||t.clientX<22||t.clientX>innerWidth-22||e.target.closest('a,input,select,textarea,[contenteditable=true],.menu,[data-no-swipe]'))return;
    touch={x:t.clientX,y:t.clientY,id:t.identifier,when:e.timeStamp,top:surface.scrollTop};
  },passive);
  surface.addEventListener('touchmove',e=>{
    if(!touch)return;
    const t=e.touches[0];
    if(e.touches.length!==1||t.identifier!==touch.id||locked())return reset();
    const dx=t.clientX-touch.x,dy=t.clientY-touch.y;
    if(Math.abs(dx)+Math.abs(dy)<9)return;
    if(!touch.horizontal){
      if(Math.abs(dx)<Math.abs(dy)*1.55||Math.abs(surface.scrollTop-touch.top)>6)return reset();
      touch.horizontal=true;
    }
    if(e.cancelable)e.preventDefault();
    if(!reduced()){
      surface.dataset.turn=dx<0?'next':'prev';
      surface.style.setProperty('--swipe-x',Math.round(Math.tanh(dx/110)*24)+'px');
    }
  },{signal,passive:false});
  surface.addEventListener('touchend',e=>{
    if(!touch)return;
    const t=e.changedTouches[0],from=touch;
    reset();
    if(!t||t.identifier!==from.id||e.touches.length||locked())return;
    const dx=t.clientX-from.x,dy=t.clientY-from.y,elapsed=e.timeStamp-from.when;
    const far=Math.abs(dx)>=Math.min(70,Math.max(38,surface.clientWidth*.115))||Math.abs(dx)>28&&elapsed<210;
    if(!far||Math.abs(dx)<Math.abs(dy)*1.6||Math.abs(surface.scrollTop-from.top)>8)return;
    if(e.cancelable)e.preventDefault();
    block=performance.now()+380;
    step(dx<0?1:-1);
  },{signal,passive:false});
  surface.addEventListener('touchcancel',reset,passive);
  surface.addEventListener('click',e=>{
    if(e.detail&&performance.now()<block){e.preventDefault();e.stopImmediatePropagation();return}
    // Another line always seeks. A tap on the current words (or any line
    // number) opens the same excerpt tools as the ordinary reader.
    const line=e.target.closest('.vv-line');
    if(!line||locked()||!e.detail||line.dataset.answer==='true'&&!line.hasAttribute('aria-current'))return;
    const mobile=e.pointerType==='touch'||matchMedia('(any-pointer:coarse)').matches;
    if(!e.target.closest('.vv-no')&&!(mobile&&line.hasAttribute('aria-current')))return;
    const body=line.querySelector('.vv-verse,.le-speaking');
    if(!body)return;
    e.preventDefault();e.stopImmediatePropagation();
    chooseText([body],{text:false});
  },{signal,capture:true});
  signal.addEventListener('abort',()=>{if(dialog.querySelector('.snippet-bar'))cancelText()},{once:true});
  // Poll only while a standard controller is actually connected, at 24 Hz.
  const pads=()=>{try{return [...(navigator.getGamepads?.()||[])].filter(p=>p&&p.connected&&p.mapping==='standard')}catch{return []}};
  function tick(t){
    raf=0;
    if(signal.aborted||document.hidden||!dialog.open)return;
    if(t-lastTime<41){raf=requestAnimationFrame(tick);return}
    lastTime=t;
    const pad=pads()[0];
    if(!pad)return;
    const keys=pad.buttons.map(b=>b.pressed);
    const axes=pad.axes||[];
    keys[14]||=axes[0]<-.63;keys[15]||=axes[0]>.63;
    const down=k=>keys[k]&&!lastPad[k];
    if(!locked()&&lastPad.length){
      if(down(1))close();
      else if(down(0)||down(9))play();
      else if(down(14)||down(12))step(-1);
      else if(down(15)||down(13))step(1);
      else if(down(4))move(-1);
      else if(down(5))move(1);
    }
    lastPad=keys;
    if(!signal.aborted)raf=requestAnimationFrame(tick);
  }
  function wake(){
    lastPad=[];
    cancelAnimationFrame(raf);
    if(!document.hidden&&pads().length)raf=requestAnimationFrame(tick);
  }
  addEventListener('gamepadconnected',wake,{signal});
  document.addEventListener('visibilitychange',wake,{signal});
  signal.addEventListener('abort',()=>{reset();cancelAnimationFrame(raf)},{once:true});
  wake();
}
export function jumpButton(label,handler){
  return h('button.stage-jump',{type:'button','aria-label':label,title:label,onclick:handler},
    h('b'),h('span'));
}
export function jumpPosition(btn,i,total,singular='verse'){
  btn.firstElementChild.textContent=String(i+1);
  btn.lastElementChild.textContent='/ '+total;
  const title='Choose a '+singular+' · '+(i+1)+' of '+total;
  btn.title=title;btn.setAttribute('aria-label',title);
}
