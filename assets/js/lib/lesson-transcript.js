import {h,markTerms} from './dom.js';
import {icon} from './icons.js';
import {fmtTime} from './audio.js';
import {reduced} from './motion.js';

// The transcript borrows the lesson player. Opening it, searching, and
// browsing ahead never start another recording or steal the playhead.
export function lessonTranscript({modal,body,search,script,player,timing,here,title}){
  let current=-1,following=true,chosen=here,query='',jumpFrame=0,closed=false;
  modal.classList.add('transcript');
  const button=(cls,label,symbol,fn)=>h('button.'+cls,{title:label,'aria-label':label,html:icon(symbol),onclick:fn});
  const prev=button('transcript-skip','Previous line','skip-back',()=>step(-1));
  const play=button('transcript-play','Play lesson','play',()=>toggle());
  const next=button('transcript-skip','Next line','skip-next',()=>step(1));
  const pin=h('button.transcript-sync',{onclick:()=>{
    if(query){
      search.value='';
      filter();
      search.blur();
    }
    follow(!following||current<0);
    if(following)align(current>=0?current:chosen);
  }},h('i',{html:icon('target')}),h('span'));
  const status=h('span.transcript-status',{'aria-live':'polite'});
  const controls=h('div.transcript-controls',{role:'group','aria-label':'Lesson playback'},
    prev,play,next,h('div.transcript-at',h('b',title),status),pin);
  const at=h('div.transcript-track',{'aria-hidden':'true'},h('i'));
  const footer=h('div.transcript-footer',at,controls);
  const empty=h('p.muted',{hidden:true},'No matching lines. Try a shorter phrase.');
  const hint=h('p.ls-sheet-hint','Tap any line to hear it. This transcript includes the answers.');
  function cueName(i){
    const detail=script.map[i],label=detail.l||'';
    const intro=label.replace(/[…\.]+$/,'').trim().toLowerCase();
    if(detail.b<0)return 'Introduction';
    return intro&&!script.lines[i].toLowerCase().startsWith(intro)?label:'Section '+(detail.b+1);
  }
  const rows=script.lines.map((line,i)=>h('button.ls-trans-row',{
    'aria-current':'false',onclick:()=>choose(i)
  },h('time',timing?fmtTime(timing.m[i]):String(i+1)),
    h('span',h('b',cueName(i)),h('span',line))));
  body.append(hint,empty,...rows);
  modal.append(footer);
  const viewport=window.visualViewport;
  const fit=()=>{
    if(!viewport)return;
    modal.style.setProperty('--vh-search',Math.floor(viewport.height)+'px');
    modal.style.setProperty('--top-search',Math.floor(viewport.offsetTop)+'px');
  };
  fit();viewport?.addEventListener('resize',fit);viewport?.addEventListener('scroll',fit);
  function follow(on){
    following=!!on;
    pin.setAttribute('aria-pressed',String(following));
    pin.lastChild.textContent=following?'Following':query?'Show all':'Follow';
    pin.title=following?'Pause automatic scrolling':'Return to the reading';
  }
  function align(i,instant=false){
    if(!rows[i]||rows[i].hidden)return;
    cancelAnimationFrame(jumpFrame);
    jumpFrame=requestAnimationFrame(()=>{
      if(!body.isConnected||closed||rows[i].hidden||!following)return;
      const r=rows[i].getBoundingClientRect(),box=body.getBoundingClientRect();
      const offset=Math.max(0,Math.min((box.height-r.height)*.38,box.height*.23));
      const distance=r.top-box.top-offset;
      if(Math.abs(distance)>1)body.scrollBy({top:distance,behavior:instant||reduced()||Math.abs(distance)>box.height*1.5?'instant':'smooth'});
    });
  }
  function choose(i){
    chosen=i;
    if(!query)follow(true);
    if(document.activeElement===search)search.blur();
    if(i===current&&player.state.active)player.toggle();
    else player.jump(i);
  }
  function toggle(){
    if(player.state.active&&!player.state.failed)player.toggle();
    else choose(chosen);
  }
  function step(d){
    if(!query)follow(true);
    if(player.state.canSeek)player.skip(d);
    else if(!player.state.active)choose(Math.max(0,Math.min(rows.length-1,chosen+d)));
  }
  function state(s){
    if(closed)return;
    const button=s.failed?'Retry':s.loading&&!s.canSeek?'Loading':s.active&&!s.paused?'Pause':'Play';
    if(play.dataset.action!==button){
      play.dataset.action=button;
      play.title=button+' lesson';
      play.setAttribute('aria-label',play.title);
      play.innerHTML=button==='Loading'?'<span class="spinner"></span>':icon(button==='Pause'?'pause':'play');
    }
    play.disabled=button==='Loading';
    const i=current<0?chosen:current;
    prev.disabled=i<=0||s.active&&!s.canSeek;
    next.disabled=i>=rows.length-1||s.active&&!s.canSeek;
    const word=s.failed?'Could not play this line':button==='Loading'?'Getting audio…':!s.active?'Start at line ':s.paused?'Paused · ':'Line ';
    status.textContent=word+(s.failed||button==='Loading'?'':(i+1)+' of '+rows.length);
  }
  function cue(i,instant=false){
    if(closed)return;
    rows[current]?.setAttribute('aria-current','false');
    current=i;
    if(rows[i]){
      rows[i].setAttribute('aria-current','true');
      chosen=i;
    }
    at.style.setProperty('--read-to',((chosen+1)/rows.length).toFixed(5));
    if(following&&(i>=0||chosen>0)&&(instant||!player.dock.dataset.clock))align(chosen,instant);
    state(player.state);
  }
  function filter(){
    query=search.value.trim().toLowerCase();
    let count=0;
    for(const [i,row] of rows.entries()){
      const line=script.lines[i];
      row.hidden=!!query&&!line.toLowerCase().includes(query);
      if(row.hidden)continue;
      count++;
      const content=row.lastChild.lastChild;
      if(query)content.innerHTML=markTerms(line,[query]);
      else content.textContent=line;
    }
    empty.hidden=count>0;hint.hidden=!!query;
    follow(false);
    body.scrollTop=0;
  }
  search.addEventListener('input',filter);
  search.addEventListener('keydown',e=>{
    if(e.key!=='Enter'||e.isComposing||!query)return;
    const i=rows.findIndex(node=>!node.hidden);
    if(i>=0){e.preventDefault();choose(i)}
  });
  for(const event of ['touchmove','wheel'])body.addEventListener(event,()=>{
    if(following)follow(false);
  },{passive:true});
  body.addEventListener('keydown',e=>{
    if(['PageUp','PageDown','ArrowUp','ArrowDown','Tab','Home','End'].includes(e.key))follow(false);
  });
  body.addEventListener('pointerdown',e=>{if(e.target===body&&e.pointerType==='mouse')follow(false)});
  follow(true);
  cue(player.state.active?player.state.index:-1,true);
  return {cue,state,
    wordView(i){
      if(closed||rows[i]?.hidden)return;
      return {root:rows[i]?.lastElementChild?.lastElementChild,port:body,literal:true,follow:following};
    },
    times(data){rows.forEach((row,i)=>{row.firstChild.textContent=fmtTime(data.m[i])})},
    destroy(){
      closed=true;cancelAnimationFrame(jumpFrame);
      viewport?.removeEventListener('resize',fit);viewport?.removeEventListener('scroll',fit);
    }
  };
}
