import {SECONDS} from '../content/playlist-timings.js';
import {h,plural} from '../lib/dom.js';
import {state,save,settings,setSetting} from '../lib/store.js';
import {artThumb,painting} from '../lib/painting.js';
import {ic} from '../lib/school.js';
import {parseRef,formatRef,refHref,verseCount} from '../lib/ref.js';
import {storyTitle} from '../lib/story-art.js';
import {bibleTracks,trackType,recordingInfo,fmtTime,chapterSilence} from '../lib/audio.js';
import {availableTranslations,localId} from '../lib/bible.js';
import {toast} from '../lib/ui.js';
import {addToPlaylist,setsRoute,shelf,storeList,progress,groups,jumpTo,splitIntoTracks} from '../lib/playlist.js';

const url=s=>setsRoute+'/'+s.id;
const crumb=(href,title)=>h('a.front-more',{href},ic('chev-l'),title);
const button=(label,ico,onclick)=>h('button.ps-icon',{title:label,'aria-label':label,onclick},ic(ico));
const label=s=>plural(s.items.length,'reading');
const timeHint=s=>{
  const tr=localId();
  const clocks=SECONDS[s.id];
  const d=clocks?.[tr+'-human']&&!['olive','cedar'].includes(settings.narratorBy?.[tr])?clocks[tr+'-human']:clocks?.[tr];
  if(d)return Math.max(1,Math.round(d/60));
  return Math.max(1,Math.round(s.items.reduce((n,r)=>n+(r.v?r.ve-r.v+1:verseCount(r.b,r.c)),0)/9));
};
const overhead=s=>s.group+' · '+(s.items.length?'About '+timeHint(s)+' min':'Add a reading');
const create=(items=[])=>addToPlaylist(items,id=>{location.hash=setsRoute+'/'+id});
function cover(s,cta){
  const frame=painting(s.art,{seed:s.id});
  const box=h('section.ps-feature',frame.el,h('div.ps-caption',h('small',overhead(s)),h('h1',s.title),h('p',s.text),cta));
  return {box,mount:frame.mount,destroy:frame.destroy};
}
export function playlistSample(){
  const last=shelf().filter(s=>s.items.length).sort((a,b)=>progress(b).t-progress(a).t)[0];
  return h('section.ps-sample',h('a',{href:url(last)},artThumb(last.art),
    h('div',h('small',progress(last).t?'Your recent playlist':'Try a playlist'),h('strong',last.title),h('span',label(last),' · About ',timeHint(last),' min')),ic('chev-r')),
    h('a.front-more',{href:setsRoute},'All playlists',ic('arrow-r')));
}
function tile(s){
  const p=progress(s);
  return h('a.ps-tile',{href:url(s)},h('div.ps-image',artThumb(s.art),h('i.ps-go',ic('arrow-r'))),
    h('small',overhead(s)),h('h3',s.title),h('p',s.text),
    h('div.ps-state',p.finished?ic('check'):ic('headphones'),p.finished?'Finished':p.n?p.n+' / '+label(s):label(s)));
}
function browse(query){
  const sets=shelf(),active=sets.filter(s=>s.items.length&&!progress(s).finished).sort((a,b)=>progress(b).t-progress(a).t);
  const current=active[0]||sets.find(s=>!s.personal);
  const start=progress(current);
  const art=cover(current,h('div.ps-actions',h('a.btn.school-primary',{href:jumpTo(current,start.at)},ic('play'),start.t?'Continue':'Play playlist'),
    h('a.btn.school-secondary',{href:url(current)},ic('list'),label(current))));
  const grid=h('div.ps-grid');
  const nav=h('nav.ps-filters',{'aria-label':'Filter playlists'});
  let group=groups.find(g=>g===query.get('show'))||'All';
  function paint(){
    const visible=sets.filter(s=>group==='All'||s.group===group);
    for(const b of nav.children)b.setAttribute('aria-pressed',String(b.textContent===group));
    grid.replaceChildren(...visible.map(tile));
    if(!visible.length)grid.append(h('div.ps-empty',h('h3','Make a playlist of your own'),h('p','Add a verse, a chapter or a whole sequence. You can change the order at any time.'),
      h('button.btn.btn-accent',{onclick:()=>create()},ic('plus'),'New playlist')));
  }
  for(const name of groups)nav.append(h('button',{onclick:()=>{
    group=name;paint();
    history.replaceState(history.state,'',setsRoute+(group==='All'?'':'?show='+encodeURIComponent(group)));
  }},name));
  paint();
  const el=h('div.ps-page',h('div.ps-head',crumb('#/listen','Audio library'),h('a.front-more',{href:'#/plans'},'Reading plans',ic('arrow-r'))),
    art.box,h('header.ps-heading',h('h2','Playlists'),h('button.btn.btn-soft.ps-create',{onclick:()=>create()},ic('plus'),'New playlist')),nav,grid);
  return {el,title:'Playlists',mounted:art.mount,destroy:art.destroy};
}
function detail(list){
  const el=h('div.ps-page');
  const item=()=>shelf().find(s=>s.id===list.id);
  let tr=localId(),art=null,stamp=0;
  function paint(focus=-1){
    const turn=++stamp;
    const s=item();
    if(!s)return;
    const p=progress(s),entries=s.items;
    const start=h('a.btn.school-primary',{href:jumpTo(s,p.at,tr)},ic('play'),p.finished?'Play again':p.at>0?'Continue at '+(p.at+1):'Play all');
    const duplicate=h('button.btn.school-secondary',{onclick:()=>create(entries)},ic('plus'),'Save a copy');
    art?.destroy();
    art=cover(s,entries.length?h('div.ps-actions',start,s.personal?null:duplicate):null);
    const table=h('div.ps-table');
    const trSelect=h('select',{'aria-label':'Playlist translation',onchange:()=>{tr=trSelect.value;setSetting('translation',tr);paint();}},
      availableTranslations().map(({id,name})=>h('option',{value:id,selected:id===tr},id+' · '+name)));
    const total=h('span.ps-duration',entries.length?'About '+timeHint(s)+' min':'');
    const voice=h('span.ps-reader');
    const edit=(items,nextFocus=-1)=>{
      storeList(s.id,s.title,items,true);
      paint(nextFocus);
    };
    const timings=[];
    const durations=[];
    function move(i,direction){
      const a=[...entries];
      a.splice(i+direction,0,...a.splice(i,1));
      edit(a,i+direction);
    }
    for(const [i,r] of entries.entries()){
      const name=formatRef(r);
      const amount=h('small.ps-length','');
      const listen=h('a.ps-start',{href:jumpTo(s,i,tr),'aria-label':'Play '+name},
        ic(p.done[i]?'check':'play'));
      const reads=h('a.ps-read',{href:refHref(r)+'?t='+encodeURIComponent(tr)},h('b',name),h('small',storyTitle(r.b,r.c)));
      const up=button('Move '+name+' up','chev-u',()=>move(i,-1));
      const down=button('Move '+name+' down','chev-d',()=>move(i,1));
      up.disabled=!i;down.disabled=i===entries.length-1;
      const remove=button('Remove '+name,'x',()=>{
        const before=entries.slice();
        const after=entries.filter((_,n)=>n!==i);
        const old=state.listeningSets[s.id];
        edit(after);
        const undo=h('button.ps-undo',{onclick:()=>{
          if(old)state.listeningSets[s.id]=old;
          storeList(s.id,s.title,before);paint(i);
        }},ic('replay'),'Put back '+name);
        el.querySelector('.ps-table').prepend(undo);
      });
      table.append(h('div.ps-row',{class:p.t&&i===p.at&&!p.finished?'current':''},listen,reads,amount,
        s.personal?h('div.ps-edit',up,down,remove):null));
      const tracks=bibleTracks(tr,r.b,r.c).filter(t=>t.meta||t.onDevice);
      const trk=tracks.find(t=>t.id===(settings.narratorBy?.[tr]||(tr==='BSB'?settings.narrator:null)))||tracks[0];
      if(trk)timings.push([trk,r,amount]);
    }
    const add=h('input.ps-input',{placeholder:'John 3, Psalm 23 or Ruth 1:8–17','aria-label':'Passage',required:true});
    const feedback=h('div.ps-feedback',{role:'status'});
    const form=h('form.ps-new',{onsubmit:e=>{
      e.preventDefault();
      const r=parseRef(add.value.trim());
      if(!r){feedback.textContent='Enter a book and chapter, with an optional verse range.';add.focus();return;}
      storeList(s.id,s.title,[...entries,...splitIntoTracks(r)]);
      paint();el.querySelector('.ps-input')?.focus({preventScroll:true});
      toast('Added '+formatRef(r));
    }},add,h('button.btn.btn-accent',{type:'submit'},ic('plus'),'Add passage'));
    const removeAll=button('Delete playlist','trash',()=>{
      if(!confirm('Delete “'+s.title+'” from your playlists?'))return;
      delete state.playlists[s.id];delete state.listeningSets[s.id];save();location.replace(setsRoute+'?show=Mine');
    });
    const rename=button('Rename playlist','pen',()=>{
      const name=prompt('Playlist name',s.title)?.trim().slice(0,90);
      if(name){storeList(s.id,name,entries);paint();}
    });
    const info=h('aside.ps-control',h('h3','Listening options'),
      h('label','Translation',trSelect),voice,
      h('p','Playlists use timed readings. Change a voice in the audio library.'),
      h('a.front-more',{href:'#/listen?tr='+tr},'Choose a narrator',ic('arrow-r')),
      h('button.ps-toggle',{'aria-pressed':String(settings.audioContinue!==false),onclick:e=>{
        setSetting('audioContinue',!settings.audioContinue);
        e.currentTarget.setAttribute('aria-pressed',String(settings.audioContinue));
        e.currentTarget.lastChild.classList.toggle('on',settings.audioContinue);
      }},'Play next reading',h('span.switch',{class:settings.audioContinue?'on':''})));
    const work=h('section.ps-entries',h('header.ps-heading',h('h2',label(s)),total,
      s.personal?h('div.ps-edit',rename,removeAll):null),s.personal?form:null,feedback,table);
    el.replaceChildren(h('div.ps-head',crumb(setsRoute,'Playlists'),crumb('#/listen','Audio library')),art.box,h('div.ps-split',work,info));
    if(el.isConnected)art.mount();
    if(s.personal)art.box.querySelector('.ps-caption small').textContent='Mine · '+label(s);
    if(focus>=0)el.querySelectorAll('.ps-start')[focus]?.focus({preventScroll:true});
    // Avoid launching a large number of simultaneous fetches in a long list.
    let index=0;
    const names=new Set(timings.map(([track])=>track.name+' · '+trackType(track)));
    voice.textContent=names.size===1?[...names][0]:names.size?'Readers vary by chapter':'';
    async function workThrough(){
      while(index<timings.length&&turn===stamp){
        const slot=index++;
        const [track,r,span]=timings[slot];
        const data=await recordingInfo(track);
        if(!data||turn!==stamp)continue;
        const silence=track.kind==='human'?chapterSilence(data):[0,0];
        const from=r.v==null?silence[0]:data.m.slice(r.v-1,r.ve).find(n=>n!=null);
        const stop=(r.ve!=null?data.m.slice(r.ve).find(n=>n!=null):null)??(data.d-silence[1]);
        if(from==null||stop<from){span.textContent='—';continue;}
        const duration=stop-from;
        durations[slot]=duration;
        span.textContent=fmtTime(duration);
      }
    }
    Promise.all(Array.from({length:4},workThrough)).then(()=>{
      if(turn===stamp&&entries.length&&durations.filter(Number.isFinite).length===entries.length)
        total.textContent=fmtTime(durations.reduce((a,v)=>a+v,0))+' of audio';
    });
  }
  paint();
  return {el,title:list.title,mounted:()=>art?.mount(),destroy(){stamp++;art?.destroy();}};
}
export default function view({params,query}){
  const list=shelf().find(s=>s.id===params[0]);
  return list?detail(list):browse(query);
}
