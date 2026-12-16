// A set is an ordered list of exact chapter ranges. The positions of full
// chapters in the ordinary reader remain independent of short selections.
import {h,clamp} from './dom.js';
import {icon} from './icons.js';
import {state,settings,save,planState,togglePlanDay,studyStreak} from './store.js';
import {parseRef,formatRef,refHref,verseCount,BOOKS} from './ref.js';
import {openModal,toast} from './ui.js';
import {planList,daysOf,seen} from './plans.js';
import {PLAYLISTS} from '../content/playlists.js';
import {storyArt} from './story-art.js';

export const setsRoute='#/listen/sets';
const compiled=PLAYLISTS.map(([id,title,group,art,text,passages])=>({
  id,title,group,art,text,items:passages.split('|').map(parseRef)
}));
const own=()=>Object.values(state.playlists).sort((a,b)=>b.t-a.t);
const lastKey=r=>[r.b,r.c,r.v||1,r.ve||verseCount(r.b,r.c)].join('.');
export const groups=['All','Mine',...new Set(compiled.map(s=>s.group))];
export function shelf(){
  return [...own().map(s=>({...s,personal:true,group:'Mine',art:s.items.length?storyArt(s.items[0].b,s.items[0].c):'lamps',
    text:'Your own order of readings. Add a passage here or from a verse in the reader.'})),...compiled];
}
export function planDay(p,day,chapters){
  return {id:'day-'+p.id+'-'+day,plan:p.id,day,title:p.title+' · Day '+(day+1),
    items:chapters.map(({b,c})=>({b,c,ce:c,v:null,ve:null})),url:'#/plans/'+p.id+'?day='+(day+1)};
}
export function progress(s){
  const p=state.listeningSets[s.id];
  const done=s.items.map((r,i)=>!!p?.done?.[i+'.'+lastKey(r)]);
  const finished=done.length>0&&done.every(Boolean);
  let at=finished?0:clamp(p?.at||0,0,Math.max(0,done.length-1));
  if(done[at]&&!finished)at=Math.max(0,done.indexOf(false));
  return {at,done,n:done.filter(Boolean).length,finished,t:p?.t||0};
}
export function jumpTo(s,index=0,tr=settings.translation,immersive=true){
  const r=s.items[index];
  if(!r)return s.url||setsRoute+'/'+s.id;
  const query=new URLSearchParams({t:tr,queue:s.id,at:index,listen:1});
  if(immersive)query.set('view','verse');
  return refHref({b:r.b,c:r.c,ce:r.c})+'?'+query;
}
export function queueAt(query,b,c){
  const key=query.get('queue'),at=Number(query.get('at'));
  if(!key||!Number.isInteger(at)||at<0)return null;
  let set;
  const parts=/^day-([a-z0-9-]+)-(\d+)$/.exec(key);
  if(parts){
    const plan=planList().find(s=>s.id===parts[1]),day=Number(parts[2]);
    const group=plan&&daysOf(plan)[day];
    if(group)set=planDay(plan,day,group);
  }else set=shelf().find(s=>s.id===key);
  const entry=set?.items[at];
  if(!entry||entry.b!==b||entry.c!==c)return null;
  const record=(done=false)=>{
    const row=state.listeningSets[key]||={done:{}};
    row.at=at;row.t=Date.now();
    if(done){
      row.done[at+'.'+lastKey(entry)]=row.t;
      if(set.plan&&planState(set.plan)&&!planState(set.plan).done[set.day]&&set.items.every(v=>seen(planState(set.plan),v))){
        togglePlanDay(set.plan,set.day);
      }
      if(at<set.items.length-1)row.at=at+1;
      studyStreak();
    }
    save();
  };
  const clip=entry.v!=null?{first:entry.v-1,last:entry.ve-1}:null;
  const label=formatRef(entry);
  const url=set.url||setsRoute+'/'+set.id;
  const status={id:key,at,items:set.items,clip,entry,title:set.title,url,label,complete:false,record,
    move(index,immersive=true,replace=false){
      if(!set.items[index])return;
      const path=jumpTo(set,index,settings.translation,immersive);
      if(replace)location.replace(path);else location.hash=path;
    }};
  return status;
}
const svg=name=>h('i',{html:icon(name),'aria-hidden':'true'});
export function queueBanner(q,immersive=false){
  if(!q)return null;
  const name=q.complete?(q.id.startsWith('day-')?'Day finished':'End of playlist'):q.title;
  const previous=h('button',{disabled:!q.at,title:'Previous reading','aria-label':'Previous reading',onclick:()=>q.move(q.at-1,immersive)},svg('chev-l'));
  const next=q.complete||!q.items[q.at+1]?h('a',{href:q.url,title:'View all readings','aria-label':'View all readings'},svg('list')):
    h('button',{title:'Next reading','aria-label':'Next reading',onclick:()=>q.move(q.at+1,immersive)},svg('chev-r'));
  return h('div.ps-queue',previous,h('a.ps-status',{href:q.url,title:q.title+' · '+q.label},svg(q.complete?'check':'list'),
    h('span',h('b',name),h('small',q.label,'  ·  ',q.at+1,' / ',q.items.length))),next);
}
export function selectedParts(b,c,numbers){
  if(!numbers.length)return [{b,c,ce:c,v:null,ve:null}];
  const ranges=[];
  for(const v of numbers){
    if(ranges.at(-1)?.ve===v-1)ranges.at(-1).ve=v;
    else ranges.push({b,c,ce:c,v,ve:v});
  }
  return ranges;
}
export function splitIntoTracks(r){
  const result=[];
  for(let c=r.c;c<=r.ce;c++){
    const full=r.v==null;
    result.push({b:r.b,c,ce:c,v:full?null:c===r.c?r.v:1,ve:full?null:c===r.ce?r.ve:verseCount(r.b,c)});
  }
  return result;
}
export function storeList(id,title,items,reset=false){
  if(!id)id='my-'+Date.now().toString(36)+'-'+Math.floor(Math.random()*10000);
  state.playlists[id]={id,title,items,t:Date.now()};
  if(reset)delete state.listeningSets[id];
  save();
  return id;
}
export function addToPlaylist(items=[],then=null){
  const lists=items.length?own():[];
  const name=items.length?'Add to playlist':'New playlist';
  return openModal((modal,close)=>{
    const input=h('input.ps-input',{placeholder:'Playlist name',maxlength:90,required:true,'aria-label':'Playlist name'});
    const apply=list=>{
      const title=(list?.title||input.value).trim();
      if(!title){input.focus();return;}
      const id=storeList(list?.id,title,[...(list?.items||[]),...items]);
      close();
      if(then)then(id);
      else toast('Saved to '+title,'check');
    };
    const form=h('form.ps-new',{onsubmit:e=>{e.preventDefault();apply()}},input,
      h('button.btn.btn-accent',{type:'submit'},svg('plus'),items.length?'Create and add':'Create'));
    modal.append(h('div.modal-head',h('b',name),h('span.spacer'),h('button.icon-btn',{'aria-label':'Close',onclick:close},svg('x'))),
      h('div.modal-body.ps-pick',
        items.length?h('p',items.map(r=>formatRef(r)).join(' · ')):null,
        lists.map(s=>h('button',{onclick:()=>apply(s)},svg('list'),h('strong',s.title),h('small',s.items.length),svg('plus'))),
        form));
  },{label:name});
}
