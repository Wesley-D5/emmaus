import {h} from './dom.js';
import {snapshot} from '../content/edition-progress.js';

// Private-to-the-link display. The status file contains public counts and times only.
const endpoint='https://raw.githubusercontent.com/Wesley-D5/emmaus/portal-layers/status.json';
export function estimate(data,now=Date.now()){
  if(data.done)return 'Complete';
  const minutes=Math.ceil((data.eta*1000-now)/60000);
  if(minutes<=0)return 'Checking';
  return '≈ '+(minutes>=60?Math.floor(minutes/60)+'h ':'')+String(minutes%60).padStart(minutes>=60?2:1,'0')+'m';
}
export function newer(data,old){
  return !!data && typeof data.done==='boolean' && data.total===old.total &&
    ['approved','portraits','landscapes','time','eta'].every(k=>Number.isSafeInteger(data[k])&&data[k]>=0) &&
    data.time>old.time && data.time*1000<=Date.now()+600000 &&
    data.approved>=old.approved && data.approved<=old.total &&
    data.portraits+data.landscapes<=old.total &&
    (data.enhanced===undefined||Number.isInteger(data.enhanced)&&data.enhanced>=data.approved&&data.enhanced<=old.total) &&
    (data.depth===undefined||Number.isInteger(data.depth)&&data.depth>=0&&data.depth<=data.portraits) &&
    (data.done ? data.approved===old.total : data.eta>data.time&&data.eta-data.time<7*86400);
}
export function artStatus(){
  if(new URLSearchParams(location.search).get('studio')!=='1')return;
  let current=snapshot,last=0,active=false,open=false,side=0;
  const stamp=s=>new Date(s*1000).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  const clock=h('span'),title=h('strong'),time=h('small'),detail=h('p'),count=h('p'),note=h('small'),cloud=h('p'),depth=h('p');
  const meter=h('progress',{max:current.total,'aria-label':'Reviewed large images'});
  const badge=h('button.edition-clock',{type:'button','aria-controls':'edition-report','aria-expanded':'false',
    onclick:()=>{expand(!open); if(open)refresh()}},h('span.edition-dial',{'aria-hidden':'true'}),clock);
  function expand(value){
    open=value;
    body.hidden=!open;
    badge.setAttribute('aria-expanded',String(open));
  }
  function move(){
    side=(side+1)%4;
    wrap.dataset.side=String(side);
    expand(false);
    badge.focus({preventScroll:true});
  }
  function close(){
    clearInterval(timer);
    document.removeEventListener('visibilitychange',update);
    window.removeEventListener('hashchange',shrink);
    const url=new URL(location.href);
    url.searchParams.delete('studio');
    history.replaceState(history.state,'',url);
    wrap.remove();
  }
  const body=h('div#edition-report',{hidden:true},h('h3','Illustration studio'),title,meter,cloud,detail,depth,count,time,note,
    h('div.edition-actions',h('button',{type:'button',onclick:move},'Move'),h('button',{type:'button',onclick:close},'Dismiss')));
  const wrap=h('aside.edition-reporting',{'aria-label':'Illustration progress',dataset:{side:'0'},onkeydown:e=>{
    if(open&&e.key==='Escape'){e.stopPropagation();expand(false);badge.focus({preventScroll:true})}
  }},badge,body);
  document.body.append(wrap);
  function display(){
    const n=current.approved;
    clock.textContent=estimate(current);
    badge.setAttribute('aria-label','Art update · '+clock.textContent+(current.done?'':' remaining, estimated'));
    wrap.style.setProperty('--edition-angle',n/current.total*360+'deg');
    meter.value=n;
    title.textContent=n.toLocaleString()+' of '+current.total.toLocaleString()+' large images checked';
    cloud.hidden=!current.enhanced||current.done;
    if(!cloud.hidden)cloud.textContent=current.enhanced.toLocaleString()+' through the creative upscale';
    detail.textContent=current.portraits+' portrait backgrounds · '+current.landscapes+' scenes already clear';
    depth.hidden=!current.depth;
    if(!depth.hidden)depth.textContent=current.depth===current.portraits?'All portrait backgrounds have depth.':current.depth+' of '+current.portraits+' portrait backgrounds have depth.';
    count.textContent=current.done?'Artwork reviewed':current.eta*1000>Date.now()?'Estimated finish '+stamp(current.eta):'Waiting for the next studio update';
    time.textContent='Updated '+stamp(current.time);
    note.textContent=current.time>snapshot.time?'Shown here · '+snapshot.approved+' large images in this build. Reopen the latest release for new work.':'Estimates update with each review.';
    if(current.done&&current.time===snapshot.time)note.textContent='';
  }
  async function refresh(){
    if(active||current.done||Date.now()-last<300000||!navigator.onLine||document.hidden)return;
    active=true;last=Date.now();
    const controller=new AbortController(),stop=setTimeout(()=>controller.abort(),9000);
    try{
      const r=await fetch(endpoint,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
      if(!r.ok)return;
      const value=await r.text();
      if(value.length>512)return;
      const msg=JSON.parse(value);
      if(newer(msg,current)){current=msg;display()}
    }catch{}finally{clearTimeout(stop);active=false}
  }
  function shrink(){expand(false)}
  function update(){if(!document.hidden){display();refresh()}}
  const timer=setInterval(update,30000);
  document.addEventListener('visibilitychange',update);
  window.addEventListener('hashchange',shrink);
  update();
}
