// The installed app has no browser chrome. Only traverse entries from
// this tab's Emmaus visit. A new destination discards the forward branch.
import {h} from './dom.js';
import {icon} from './icons.js';

const name='emmaus:travel';
let highest=0,active=0,labels=[],visit='',locked=false,unlock;
function read(){
  try{return JSON.parse(sessionStorage.getItem(name)||'null')}catch{return null}
}
function save(){
  try{sessionStorage.setItem(name,JSON.stringify({visit,highest,labels:labels.slice(-150)}))}catch{}
}
function traverse(n){
  if(locked||n>0&&active>=highest)return;
  if(n<0&&active<=0){document.dispatchEvent(new Event('emmaus:up'));return}
  locked=true;clearTimeout(unlock);
  unlock=setTimeout(()=>{locked=false},520);
  document.dispatchEvent(new Event('emmaus:leaving'));
  history.go(n);
}
export const backward=()=>traverse(-1);
export const forward=()=>traverse(1);
export function navPair(reader=false){
  const kind=reader?'tool-btn':'icon-btn';
  const button=(what,label,code,fn)=>h('button.'+kind+'.'+what+'-btn',{
    type:'button',title:label,'aria-label':label,html:icon(code),onclick:fn
  });
  return h('div.travel-pair'+(reader?'.reader-travel':''),{role:'group','aria-label':'Page history'},
    button('back','Back','back',backward),button('forward','Forward','arrow-r',forward));
}

export function trackVisit(depth,known){
  clearTimeout(unlock);locked=false;
  if(!visit){
    const stored=read();
    visit=history.state?.emmausVisit||Math.random().toString(36).slice(2);
    if(stored?.visit===visit){
      highest=Number(stored.highest)||0;
      labels=Array.isArray(stored.labels)?stored.labels:[];
    }
  }
  active=depth;
  try{history.scrollRestoration='manual'}catch{}
  if(!known){
    highest=depth;
    labels=labels.filter(a=>a[0]<depth);
  }else highest=Math.max(highest,depth);
  if(history.state?.emmausVisit!==visit||history.state?.i!==depth){
    try{history.replaceState({...history.state,i:depth,emmausVisit:visit},'')}catch{}
  }
  save();
}
export function labelVisit(title){
  if(title){
    labels=labels.filter(a=>a[0]!==active);
    labels.push([active,String(title).slice(0,90)]);
    if(labels.length>150)labels.shift();
    save();
  }
  const path=location.hash.slice(1).split('?')[0]||'/';
  const up=!/^\/(read|listen|learn|library|atlas|explore|notes|practice)?\/?$/.test(path);
  const canBack=active>0||up,canForward=active<highest;
  const hint=(dir,text)=>{
    const name=labels.find(a=>a[0]===active+dir)?.[1];
    return name?text+' to '+name:text;
  };
  for(const pair of document.querySelectorAll('.travel-pair')){
    pair.hidden=!canBack&&!canForward;
    const back=pair.querySelector('.back-btn'),next=pair.querySelector('.forward-btn');
    back.hidden=!canBack;next.hidden=!canForward;
    back.title=hint(-1,'Back');next.title=hint(1,'Forward');
  }
  document.documentElement.classList.toggle('travel-ahead',canForward);
  document.documentElement.classList.toggle('travel-back',canBack);
}
export function installedTravel(){
  // A deliberately narrow edge mirrors the browser's gestures. Leave
  // the middle of the screen to the chapter and verse gestures.
  let start=null;
  const blocked=()=>!!document.querySelector('dialog[open],.modal.in,.sheet-open,.sheet-up,.reader-menu,.player-menu,.keyboard-open');
  const hint=h('div.travel-edge',{'aria-hidden':'true'});
  document.body.append(hint);
  function cancel(){start=null;hint.classList.remove('visible','ready')}
  addEventListener('touchstart',e=>{
    cancel();
    if(e.touches.length!==1||blocked()||window.visualViewport?.scale>1.01||
      e.target.closest?.('button,input,a,textarea,select,[contenteditable=true],[data-no-swipe],.map-frame,.atlas-stage,canvas'))return;
    const t=e.touches[0],dir=t.clientX<24?-1:t.clientX>innerWidth-24?1:0;
    if(!dir||dir>0&&active>=highest||dir<0&&active<=0)return;
    start={x:t.clientX,y:t.clientY,dir,id:t.identifier};
    hint.dataset.side=dir===-1?'left':'right';
    hint.style.top=Math.max(66,Math.min(t.clientY,innerHeight-80))+'px';
    hint.innerHTML=icon(dir===-1?'back':'arrow-r');
  },{passive:true});
  addEventListener('touchmove',e=>{
    if(!start)return;
    const t=e.touches[0];
    if(e.touches.length!==1||t.identifier!==start.id)return cancel();
    const dx=(start.x-t.clientX)*start.dir;
    if(dx< -4||Math.abs(t.clientY-start.y)>Math.max(13,dx*.55))return cancel();
    if(dx<10)return;
    hint.classList.add('visible');
    hint.classList.toggle('ready',dx>70);
  },{passive:true});
  addEventListener('touchend',e=>{
    const t=e.changedTouches[0];
    const go=start&&t?.identifier===start.id&&(start.x-t.clientX)*start.dir>70&&
      Math.abs(t.clientY-start.y)<Math.abs(t.clientX-start.x)*.55&&!blocked()?start.dir:0;
    cancel();if(go)traverse(go);
  },{passive:true});
  for(const kind of ['touchcancel','pagehide','hashchange'])addEventListener(kind,cancel);
  addEventListener('keydown',e=>{
    if(!e.altKey||e.ctrlKey||e.metaKey||blocked()||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();traverse(e.key==='ArrowLeft'?-1:1);
    }
  });
}
