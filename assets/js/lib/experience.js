// Movement follows the action. The persistent bars stay in place while
// the next screen arrives. Every gesture can be interrupted immediately.
import {reduced} from './motion.js';

const ease='cubic-bezier(.18,.8,.22,1)';
const running=new Set();
function play(el,frames,options){
  if(!el?.animate||reduced()||document.hidden)return;
  const a=el.animate(frames,{easing:ease,...options});
  running.add(a);
  const forget=()=>running.delete(a);
  a.onfinish=a.oncancel=forget;
  return a;
}
function stop(){
  for(const animation of running)animation.cancel();
  running.clear();
}

export function routeDirection(from,to,back,previous,next){
  const order=['home','read','listen','learn','atlas','cards','library','notes'];
  let distance=order.indexOf(to)-order.indexOf(from);
  if(from==='learn'&&to==='learn'){
    const selected=el=>Array.from(el?.querySelectorAll('.school-head nav a')||[]).findIndex(a=>a.hasAttribute('aria-current'));
    const a=selected(previous),b=selected(next);
    if(a>=0&&b>=0)distance=b-a;
  }
  const backwards=back||order.includes(from)&&order.includes(to)&&distance<0;
  document.documentElement.dataset.travel=backwards?'back':'next';
}

const arrivals=[
  '.front-start','.front-route','.front-links','.front-hebrew>a','.front-paths>a',
  '.school-grid>*','.school-unit','.school-track','.school-out-list>a',
  '.shelf-entries>a','.book-tile','.ear-row','.ear-teachers>a',
  '.pt-list>a','.pt-option','.pt-book','.pt-review>a',
  '.ls-body>section','.ls-end-in','.school-sources','.school-study',
  '.fa-grid>a','.fa-grid>button','.word-related>a','.playlist-card'
].join(',');
let observer;
/** A single short cascade per group. Everything is visible before JS
 * runs, on fast scrolling, and when the motion preference changes. */
export function arrive(view){
  observer?.disconnect();
  if(reduced()||!window.IntersectionObserver||document.hidden)return;
  const nodes=view.querySelectorAll(arrivals);
  if(!nodes.length)return;
  observer=new IntersectionObserver((entries,io)=>{
    let i=0;
    for(const {target,boundingClientRect:r,isIntersecting} of entries){
      if(!isIntersecting)continue;
      io.unobserve(target);
      if(!target.isConnected||r.bottom<0||!r.width||r.height>innerHeight*.85||i>=12)continue;
      const delay=Math.min(i++,5)*25;
      play(target,[{translate:'0px 11px',opacity:.42},{translate:'0px 0px',opacity:1}],
        {duration:355,delay,fill:'backwards'});
    }
  },{rootMargin:'0px 0px 36px'});
  for(const el of nodes){
    if(!el.closest('[data-reveal],.split-target'))observer.observe(el);
  }
}

// Tap feedback lives on the icon, leaving layout, native focus and the
// pointer hit target unchanged. Vertical swipes cancel the press.
export function setupExperience(){
  document.addEventListener('click',glideChoice,true);
  senseKeyboard();
  let contact;
  function release(e){
    if(!contact||e.pointerId!==contact.id)return;
    const {target,start,press}=contact;
    contact=null;
    const cancelled=e.type==='pointercancel'||Math.abs(e.clientY-start)>14;
    const scale=press?.effect.getComputedTiming().progress??1;
    press?.cancel();
    if(!target.isConnected||cancelled)return;
    play(target,[{scale:String(1-Math.max(scale,.56)*.15)},{scale:'1.09',offset:.45},{scale:'1'}],
      {duration:335,easing:'cubic-bezier(.25,.78,.37,1)'});
  }
  document.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||reduced())return;
    const button=e.target.closest?.('button:enabled,a[href],.menu-item');
    if(!button||button.closest('.verses,.vv-lines,[inert]'))return;
    const target=button.querySelector(':scope>svg,:scope>i>svg,:scope>.tile-ico>svg,:scope>.hero-orb>svg');
    if(!target)return;
    contact?.press?.cancel();
    contact={target,start:e.clientY,id:e.pointerId,
      press:play(target,[{scale:'1'},{scale:'.85'}],{duration:110,fill:'forwards'})};
  },{capture:true,passive:true});
  for(const name of ['pointerup','pointercancel'])document.addEventListener(name,release,{capture:true,passive:true});
  function reset(){
    contact?.press?.cancel();
    contact=null;
    stop();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
  window.addEventListener('blur',reset);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',reset);
  new MutationObserver(()=>{if(reduced())reset()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
}

export function markCurrent(el,on){
  const was=el.classList.contains('on');
  el.classList.toggle('on',on);
  if(on)el.setAttribute('aria-current','page');
  else el.removeAttribute('aria-current');
  if(!was&&on&&el.getClientRects().length){
    play(el.querySelector('svg'),[
      {translate:'0px 2px',scale:'.94'},
      {translate:'0px -2px',scale:'1.08',offset:.45},
      {translate:'0px 0px',scale:'1'}
    ],{duration:385});
  }
}

/** Reuse the same grab behaviour for fingertip sheets. Only the handle
 * consumes touch. The list and its buttons still scroll natively. */
export function swipeSheet(handle,sheet,close){
  let start=null;
  handle.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    start={id:e.pointerId,y:e.clientY,time:e.timeStamp};
    try{handle.setPointerCapture(e.pointerId)}catch{}
    sheet.classList.add('hand-drag');
  });
  handle.addEventListener('pointermove',e=>{
    if(start?.id!==e.pointerId)return;
    const d=e.clientY-start.y;
    sheet.style.translate='0px '+(d<0?-Math.min(9,-d*.12):d)+'px';
  });
  function release(e){
    if(start?.id!==e.pointerId)return;
    const d=e.clientY-start.y,speed=d/Math.max(1,e.timeStamp-start.time);
    start=null;
    sheet.classList.remove('hand-drag');
    sheet.style.translate='';
    if(e.type==='pointerup'&&(d>Math.min(sheet.offsetHeight*.26,100)||d>31&&speed>.55))close();
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(event,release);
}

/** Cycle keyboard focus within the uppermost modal surface. */
export function containKeys(box,e){
  if(e.key!=='Tab')return;
  const list=[...box.querySelectorAll('a[href],button,input,select,textarea,[tabindex]')]
    .filter(el=>el.tabIndex>=0&&!el.disabled&&el.getClientRects().length&&!el.closest('[inert]'));
  const pos=list.indexOf(document.activeElement);
  if(!list.length||pos<0||e.shiftKey&&pos===0||!e.shiftKey&&pos===list.length-1){
    e.preventDefault();
    (list[e.shiftKey?list.length-1:0]||box).focus({preventScroll:false});
  }
}

// Move only the colored backing. Captions, focus rings and click targets
// stay still even when successive choices have different widths.
function glideChoice(event){
  const hit=event.target.closest?.('button');
  if(!hit||reduced()||event.defaultPrevented)return;
  const group=hit.parentElement;
  if(!group?.matches('.rc-choices,.lx-segments,.note-folders,.seg,.ear-tabs,.sound-picks'))return;
  const active=group.querySelector(':scope>button:is([aria-pressed=true],.on)');
  if(!active||active===hit)return;
  const before=active.getBoundingClientRect(),local=group.getBoundingClientRect();
  const origin=before.left-local.left+group.scrollLeft;
  const top=before.top-local.top+group.scrollTop;
  requestAnimationFrame(()=>{
    if(!group.isConnected||reduced())return;
    const next=group.querySelector(':scope>button:is([aria-pressed=true],.on)');
    if(!next||active===next)return;
    const rect=next.getBoundingClientRect(),area=group.getBoundingClientRect();
    const x=origin-(rect.left-area.left+group.scrollLeft);
    const y=top-(rect.top-area.top+group.scrollTop);
    if(!rect.width||Math.abs(y)>rect.height*1.4||Math.abs(x)>area.width)return;
    const props=next.style;
    props.setProperty('--dx',x+'px');
    props.setProperty('--dy',y+'px');
    props.setProperty('--sx',String(before.width/rect.width));
    group.querySelectorAll('.choice-arrives').forEach(el=>el.classList.remove('choice-arrives'));
    next.classList.add('choice-arrives');
    const clear=()=>next.classList.remove('choice-arrives');
    setTimeout(clear,385);
  });
}

// Safari's visual viewport follows the keyboard independently of page
// layout. Release the lower safe area while a genuine text field is open.
function senseKeyboard(){
  const viewport=window.visualViewport;
  if(!viewport)return;
  let queued=false;
  function apply(){
    queued=false;
    const field=document.activeElement;
    const typing=field?.matches?.('input:not([type]),input:is([type=text],[type=number],[type=search],[type=email],[type=tel],[type=url],[type=password]),textarea,[contenteditable=true]');
    const obscured=Math.max(0,innerHeight-viewport.height-viewport.offsetTop);
    const open=!!typing&&viewport.scale<1.1&&innerHeight-viewport.height>115;
    document.body.classList.toggle('keyboard-open',open);
    if(open)document.body.style.setProperty('--keyboard',obscured+'px');
    else document.body.style.removeProperty('--keyboard');
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(apply)}}
  for(const e of ['focusin','focusout'])document.addEventListener(e,queue);
  viewport.addEventListener('resize',queue);
  viewport.addEventListener('scroll',queue);
}
