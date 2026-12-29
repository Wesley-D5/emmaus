import {h} from '../dom.js';
import {icon} from '../icons.js';
import {reduced} from '../motion.js';
import {subscribe} from '../store.js';
import {makeTracker,eyeMotion} from './eyes.js';

let owner=null;
const glyph=name=>h('i',{'aria-hidden':'true',html:icon(name)});
// Only explicit user action can start a new front camera session. Losing
// the foreground ends it. Never restart a user's camera on a later visit.
export function tracking({surface,signal,update,begin,finish,kind='header'}){
  let panel,focus,once=null,token=0;
  const label='Head and eye tracking';
  const btn=h('button.eye-button',{class:kind==='header'?'art-expand':kind==='world'?'world-eyes':'vv-tool',
    type:'button',title:label,'aria-label':label,'aria-pressed':'false',onclick:open},glyph('eye'),kind==='world'?h('span','Head tracking'):null);
  const canUse=()=>window.isSecureContext&&!!navigator.mediaDevices?.getUserMedia&&!reduced();
  const where=()=>kind==='world'?surface:document.fullscreenElement?.contains(btn)?document.fullscreenElement:btn.closest('dialog')||document.body;
  function dismiss(){
    if(!panel)return;
    panel.remove();panel=null;focus?.abort();focus=null;
    btn.setAttribute('aria-expanded','false');
    if(btn.isConnected&&btn.getClientRects().length)btn.focus({preventScroll:true});
  }
  function explain(message){
    if(!btn.isConnected||signal.aborted)return;
    dismiss();
    focus=new AbortController();
    const title=h('h3','Look into the scene');
    const text=h('p',message||'Lean sideways or closer to change your view. Your front camera follows your head and eyes on this device. No images or measurements are saved or sent.');
    const cancel=h('button.eye-dismiss',{type:'button',onclick:dismiss},message?'Close':'Cancel');
    const start=h('button.eye-start',{type:'button',onclick:activate},glyph('eye'),message?'Try again':'Start camera');
    panel=h('section.eye-sheet',{role:'dialog','aria-label':label,tabindex:-1},title,text,
      h('small','First use downloads about 18 MB. Leaving this view turns the camera off.'),
      h('div',cancel,start));
    where().append(panel);
    btn.setAttribute('aria-expanded','true');
    isolate(panel);
    panel.focus({preventScroll:true});
    document.addEventListener('pointerdown',e=>{
      if(panel&&!panel.contains(e.target)&&!btn.contains(e.target))dismiss();
    },{capture:true,signal:focus.signal});
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();dismiss()}
      else if(e.key==='Tab'){
        e.stopImmediatePropagation();e.preventDefault();
        (document.activeElement===cancel?start:cancel).focus({preventScroll:true});
      }else if(!['Enter',' '].includes(e.key))e.stopImmediatePropagation();
    },{capture:true,signal:focus.signal});
  }
  function open(){
    if(once)return stop();
    if(panel)return dismiss();
    if(canUse())explain();
  }
  function isolate(node){
    for(const event of ['pointerdown','pointermove','pointerup','click','wheel','dblclick'])node.addEventListener(event,e=>e.stopPropagation());
  }
  function stop(){
    dismiss();
    if(!once)return;
    token++;
    const session=once;once=null;
    session.abort();if(owner===stop)owner=null;
    btn.setAttribute('aria-pressed','false');btn.title=label;btn.setAttribute('aria-label',label);
    update(0,0,0);finish?.();
  }
  async function activate(){
    if(once||!canUse()||signal.aborted||document.hidden)return;
    dismiss();
    owner?.();owner=stop;
    const number=++token;
    const {signal:life}=once=new AbortController();
    const valid=()=>token===number&&!life.aborted&&btn.isConnected&&!document.hidden;
    const solver=eyeMotion();
    const recalibrate=()=>{
      solver.reset();update(0,0,0);
      status.textContent='Look straight ahead';
    };
    const status=h('span',{role:'status'},'Preparing camera');
    const center=h('button.eye-center',{title:'Recenter','aria-label':'Recenter',type:'button',onclick:recalibrate},glyph('target'));
    const off=h('button.eye-stop',{type:'button',onclick:stop,'aria-label':'Stop camera'},glyph('x'),'Stop');
    const strip=h('div.eye-strip',h('i.eye-dot'),status,center,off);
    const video=h('video.eye-sensor',{muted:true,playsinline:true,autoplay:true,'aria-hidden':'true'});
    video.muted=true;video.playsInline=true;
    where().append(strip,video);isolate(strip);
    begin?.();
    btn.title='Stop camera';btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-pressed','true');
    let media,timer,hang,last=0,absent=0,ready=false;
    life.addEventListener('abort',()=>{
      clearTimeout(timer);clearTimeout(hang);
      media?.getTracks().forEach(t=>t.stop());video.pause();video.srcObject=null;video.remove();strip.remove();
      media=null;solver.reset();
    },{once:true});
    function fail(message){
      if(!valid()){if(number===token)stop();return}
      stop();explain(message);
    }
    try{
      const acquire=navigator.mediaDevices.getUserMedia({audio:false,video:{
        facingMode:'user',width:{ideal:480},height:{ideal:360},frameRate:{ideal:15,max:24}
      }}).then(async stream=>{
        if(!valid()){stream.getTracks().forEach(t=>t.stop());return}
        media=stream;
        stream.getVideoTracks()[0]?.addEventListener('ended',stop,{once:true,signal:life});
        video.srcObject=stream;await video.play();
      });
      const [vision]=await Promise.all([makeTracker(life),acquire]);
      if(!valid()){if(number===token)stop();return}
      recalibrate();
      window.addEventListener('orientationchange',recalibrate,{signal:life});
      screen.orientation?.addEventListener?.('change',recalibrate,{signal:life});
      const tick=async()=>{
        if(!valid()){if(number===token)stop();return}
        if(!video.videoWidth||video.readyState<2){timer=setTimeout(tick,150);return}
        const now=performance.now();
        try{
          hang=setTimeout(()=>fail('The tracking model stopped responding. Try again or use touch and tilt.'),5500);
          const positions=await vision.detect(video,now);
          clearTimeout(hang);
          if(!valid())return;
          const pose=solver.measure(positions);
          if(pose){
            absent=0;last=now;
            if(!ready||status.textContent!=='Camera on'){status.textContent='Camera on';ready=true}
            update(...pose);
          }else{
            if(!absent)absent=now;
            if(now-absent>1100){
              if(status.textContent!=='Face the camera')status.textContent='Face the camera';
              if(now-last<1700)update(0,0,0);
              if(now-absent>18000)return stop();
            }
          }
          const step=vision.thread==='worker'?75:118;
          timer=setTimeout(tick,Math.max(24,step-(performance.now()-now)));
        }catch{fail('Tracking is unavailable in this browser. You can still drag or tilt to look around.')}
      };
      tick();
    }catch(error){
      fail(error?.name==='NotAllowedError'?'Camera permission is off. Enable it in your browser settings or use the touch controls.':
        error?.name==='NotFoundError'?'No front camera was found. You can still drag or tilt to look around.':
        'Couldn’t start the camera and tracking model. Check your connection or use the touch controls.');
    }
  }
  function sync(){
    btn.hidden=!canUse();
    if((panel||once)&&(btn.hidden||!btn.isConnected||!surface.isConnected||document.hidden))stop();
  }
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',sync,{signal});
  const release=subscribe('settings',name=>{if(name==='reduceMotion')sync()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal});
  addEventListener('pagehide',stop,{signal});
  addEventListener('hashchange',stop,{signal});
  signal.addEventListener('abort',()=>{stop();release();btn.remove()},{once:true});
  sync();
  return {button:btn,stop,reset:()=>{if(once)where().querySelector('.eye-center')?.click()},get live(){return !!once}};
}
