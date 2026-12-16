import {staticHost,recordingAddress,setRecording,clearRecording} from '../lib/distribution.js';
import {playlistSample} from './playlists.js';
import {h,clamp} from '../lib/dom.js';
import {ic,lessonHref} from '../lib/school.js';
import {BOOKS,formatRef,bookIndex,refHref,prevChapter,nextChapter} from '../lib/ref.js';
import {availableTranslations,localId} from '../lib/bible.js';
import {settings,setSetting,lastRead} from '../lib/store.js';
import {bibleTracks,preferredTrack,lessonTracks,trackType,officialAudio,fmtTime,recordingInfo} from '../lib/audio.js';
import {personalDialog,ownTrack,personalKeys} from '../lib/personal-audio.js';
import {loadCourse} from '../content/courses/index.js';
import {painting} from '../lib/painting.js';
import {storyArt} from '../lib/story-art.js';
import {toast,openPicker} from '../lib/ui.js';
import {resumePosition,latestPosition} from '../lib/player.js';

const speedOptions=[.75,.8,.9,1,1.1,1.25,1.5,1.75,2];
const button=(label,ico,fn,style='')=>h('button.ear-control',{class:style,'aria-label':label,title:label,onclick:fn},ic(ico));
const drop=(title,items,ch,fn)=>h('select',{'aria-label':title,onchange:e=>fn(e.target.value)},items.map(([v,label])=>h('option',{value:v,selected:v===ch},label)));
const ratePicker=key=>drop('Playback speed',speedOptions.map(n=>[n,n+'× speed']),+settings[key]||1,n=>setSetting(key,+n));
const switcher=(label,key,ico,fn=()=>{})=>{
  const b=h('button.ear-switch',{'aria-pressed':String(!!settings[key]),onclick:()=>{
    const enabled=!settings[key];
    b.setAttribute('aria-pressed',String(enabled));setSetting(key,enabled);fn();
  }},ic(ico),h('span',label),h('span.ear-switch-body',h('i')));
  return b;
};
function playerPreview(frame){
  const audio=new Audio();
  audio.preload='metadata';audio.setAttribute('playsinline','');
  let selected=null,blob=null,clock=0,origin=0,serial=0,limit=20;
  function stop(){
    serial++;
    clearTimeout(clock);audio.pause();
    clearRecording(audio);
    if(selected){
      selected.classList.remove('previewing');selected.setAttribute('aria-pressed','false');
      selected.replaceChildren(ic('play'),h('span','Preview'));selected.style.removeProperty('--progress');
      selected=null;
    }
    if(blob){URL.revokeObjectURL(blob);blob=null}
    frame.replaceChildren();frame.hidden=true;
  }
  function progress(){
    if(!selected||audio.paused)return;
    clearTimeout(clock);
    const sec=audio.currentTime-origin;
    if(sec>=limit-.03)return stop();
    selected.style.setProperty('--progress',clamp(sec*100/limit,0,100)+'%');
    clock=setTimeout(progress,90);
  }
  audio.addEventListener('ended',stop);
  audio.addEventListener('playing',progress);
  audio.addEventListener('error',()=>{if(selected&&(audio.hasAttribute('src')||audio.firstElementChild)){
    stop();toast('This preview is unavailable. Check the recording on this device.','alert');
  }});
  async function sample(trigger,t,rate,meta){
    const same=selected===trigger;
    stop();
    if(same)return;
    const version=serial;
    selected=trigger;
    selected.setAttribute('aria-pressed','true');selected.classList.add('previewing');
    selected.replaceChildren(ic('x'),h('span','Stop'));
    if(t.embed){
      frame.hidden=false;
      frame.append(h('iframe',{src:t.embed,title:'ESV.org Audio Player',allow:'autoplay',referrerpolicy:'no-referrer'}));
      return;
    }
    try{
      if(t.blob){
        const file=await t.blob();
        if(serial!==version)return;
        if(!file)throw Error();
        blob=URL.createObjectURL(file);
      }
      if(t.meta&&!meta){
        meta=await recordingInfo(t);
        if(serial!==version)return;
        if(!meta)throw Error();
      }
      origin=+(meta?.start||0);
      limit=Math.max(.5,Math.min(20,meta?.d||20));
      const src=t.onDevice?new URL('../../../data/voice/preview.m4a',import.meta.url).href:t.release?recordingAddress(meta):t.catalog?meta.source:t.src;
      if(!src&&!blob)throw Error('Missing preview');
      setRecording(audio,blob||(src+(origin?'#t='+origin+','+(origin+limit).toFixed(2):'')),t.release);
      if(origin)audio.currentTime=origin;
      audio.defaultPlaybackRate=rate;audio.playbackRate=rate;
      await audio.play();
    }catch(err){
      if(version!==serial)return;
      stop();
      toast('The recording could not be previewed. Try again when connected.','alert');
    }
  }
  return {sample,stop};
}
function recordingRow(track,select,sampler,speedKey,active,meta=null){
  const tick=h('span.ear-tick');
  const info=h('small',track.note+(track.onDevice?' · Sample from Psalm 23 (BSB)':''));
  if(track.catalog)recordingInfo(track).then(m=>{if(m?.reader)info.textContent=m.reader+' · Online'});
  const pick=h('button.ear-pick',{'aria-label':'Choose '+track.name,onclick:()=>select(track)},
    tick,h('span',h('strong',track.name,h('small.ear-kind',trackType(track))),info));
  const sample=h('button.ear-sample',{'aria-label':'Preview '+track.name,'aria-pressed':'false',onclick:()=>sampler.sample(sample,track,+settings[speedKey]||1,meta)},ic('play'),h('span','Preview'));
  const el=h('div.ear-row',pick,sample);
  function update(chosen){
    const on=chosen===track.id;
    el.classList.toggle('on',on);pick.setAttribute('aria-pressed',String(on));tick.replaceChildren(...(on?[ic('check')]:[]));
  }
  update(active);
  return {el,update};
}

export default async function view({query}){
  const editions=availableTranslations();
  const from=lastRead();
  const requested=bookIndex(query.get('book')||'!');
  let b=requested>=0?requested:from?.b??18;
  let c=clamp(Number(query.get('chapter'))||(requested>=0?1:from?.c||23),1,BOOKS[b]?.v.length||1);
  if(!Number.isInteger(c))c=1;
  let tr=editions.find(t=>t.id===query.get('tr'))?.id||localId();
  const lesson=await loadCourse('whole-story');
  const iframe=h('div.ear-embed',{hidden:true}),preview=playerPreview(iframe);
  const downloads=h('a.front-more',{'aria-label':'Downloads'},ic('download'),'Downloads');
  const top=h('header.ear-head',h('h1','Audio library'),h('nav.ear-pages',
    h('a.front-more',{href:'#/listen/sets','aria-label':'Playlists'},ic('list'),'Playlists'),
    h('a.front-more',{href:'#/together','aria-label':'Read together'},ic('people'),'Read together'),downloads));
  const frame=h('div.ear-art'),stage=h('div.ear-stage'),reader=h('div.ear-voices');
  const actions=h('div.ear-actions'),links=h('div.ear-extras');
  const classRows=h('div.ear-teachers');
  let mounted=false,gone=false,art=null,chosen=null,version=0,owned=[],personalReady=false;
  const remoteNotice=h('div.ear-status',{role:'status','aria-live':'polite'});
  const starts=h('section.ear-current',frame,stage);
  const books=drop('Book',BOOKS.map((book,i)=>[i,book.name]),b,v=>changeChapter(+v,1));
  const chapter=h('select',{'aria-label':'Chapter',onchange:e=>changeChapter(b,+e.target.value)});
  const back=button('Previous chapter','chev-l',()=>{const r=prevChapter(b,c);if(r)changeChapter(r.b,r.c)});
  const next=button('Next chapter','chev-r',()=>{const r=nextChapter(b,c);if(r)changeChapter(r.b,r.c)});
  const search=button('Go to a passage','search',()=>openPicker({b,onPick:changeChapter}));
  const controls=h('nav.ear-move',{'aria-label':'Choose a chapter'},back,books,chapter,next,search);
  const tabs=h('div.ear-tabs',{'aria-label':'Translation',role:'group'});
  const toggle=drop('Translation',editions.map(t=>[t.id,t.id+' · '+t.name]),tr,selectEdition);
  const library=h('aside.ear-editions',h('h2','Translations'),toggle,tabs);
  const slug=()=>BOOKS[b].id+'-'+c;
  const trackHref=()=>refHref({b,c,ce:c})+'?t='+encodeURIComponent(tr);
  function updateAddress(){
    history.replaceState(history.state,'','#/listen?tr='+tr+'&book='+BOOKS[b].id+'&chapter='+c);
  }
  function selectEdition(id){
    if(!editions.some(t=>t.id===id))return;
    tr=id;
    toggle.value=tr;updateAddress();draw();
    if(innerWidth>=900&&controls.getBoundingClientRect().bottom<0)controls.scrollIntoView({block:'start',behavior:'instant'});
  }
  function changeChapter(i,n){
    b=i;c=n;updateAddress();draw();
  }
  function drawTabs(){
    tabs.replaceChildren(...editions.map(t=>{
      const list=bibleTracks(t.id,b,c);
      const hasHuman=list.some(v=>v.kind==='human'&&!v.remote),stream=list.some(v=>v.embed||v.catalog);
      const inStore=owned.includes(t.id+'/'+slug());
      return h('button.ear-edition',{dataset:{tr:t.id},'aria-pressed':String(t.id===tr),onclick:()=>selectEdition(t.id)},
        h('b',t.id),h('span',h('strong',t.name),h('small',inStore?'My audio · ':null,hasHuman?'Human + AI':stream?'Human online + AI':'Cedar · AI')),
        t.id===tr?ic('chev-r'):null);
    }));
  }
  const studyTracks=lesson?lessonTracks(lesson.id,lesson.lessons[0].id,['olive','cedar']):[];
  const classrooms=studyTracks.map(track=>recordingRow(track,t=>{
    setSetting('lessonVoice',t.id);classrooms.forEach(row=>row.update(t.id));
    toast(t.name+' will read lessons and atlas journeys.','headphones');
  },preview,'lessonSpeed',settings.lessonVoice));
  classRows.append(...classrooms.map(r=>r.el));
  function draw(){
    const stamp=++version;
    preview.stop();
    drawTabs();remoteNotice.textContent='';
    downloads.href='#/downloads?tr='+encodeURIComponent(tr)+'&book='+BOOKS[b].id;
    const ref=formatRef({b,c,ce:c}),name=editions.find(t=>t.id===tr)?.name||tr;
    const label=h('div.ear-overline',tr,'  ·  ',name);
    const time=h('span'),narrator=h('span');
    const listen=h('a.btn.school-primary',{href:trackHref()+'&listen=1'},ic('headphones'),'Listen');
    const pos=resumePosition('bible/'+tr+'/'+slug());
    if(pos)listen.replaceChildren(ic('play'),'Resume at '+fmtTime(pos.pos));
    const tools=h('div.ear-start',listen,h('a.btn.school-secondary.ear-verse',{href:trackHref()+'&listen=1&view=verse'},ic('expand'),'Verse view'),h('a.btn.school-secondary.ear-text',{href:trackHref()},ic('book'),'Open text'));
    stage.replaceChildren(label,h('h2',ref),h('div.ear-by',narrator,time),tools);
    art?.destroy();art=painting(storyArt(b,c),{seed:ref});frame.replaceChildren(art.el);if(mounted)art.mount();
    books.value=String(b);
    chapter.replaceChildren(...BOOKS[b].v.map((_,i)=>h('option',{value:i+1,selected:c===i+1},String(i+1))));
    back.disabled=!prevChapter(b,c);next.disabled=!nextChapter(b,c);
    const base=bibleTracks(tr,b,c);
    reader.replaceChildren();
    const quick=h('span.ear-quick');
    let tracks=base;
    const selectedId=()=>settings.narratorBy?.[tr]||(tr==='BSB'?settings.narrator:null);
    const chosenKey=tr+'/'+slug();
    let rows=[];
    function choose(t,save=false){
      chosen=t;
      if(save){
        setSetting('narratorBy',{...settings.narratorBy,[tr]:t.id});
        if(tr==='BSB')setSetting('narrator',t.id);
        remoteNotice.textContent=t.name+' saved for '+tr+'.';
      }
      rows.forEach(r=>r.update(t.id));
      narrator.replaceChildren();
      if(tracks.length>1){
        const select=drop('Narrator',tracks.map(v=>[v.id,v.name+' · '+trackType(v)]),t.id,id=>{
          const option=tracks.find(v=>v.id===id);
          if(!option)return;
          preview.stop();choose(option,true);
        });
        quick.replaceChildren(select,ic('chev-d'));
        narrator.append(quick);
      }else narrator.textContent=t.name+' · '+trackType(t);
      time.textContent=t.onDevice?'This device':t.embed||t.remote?'Online':'';
      if(t.meta)recordingInfo(t).then(m=>{
        if(stamp!==version||gone||t!==chosen)return;
        if(m?.d)time.textContent=fmtTime(m.d);
      });
    }
    function voices(){
      const pick=preferredTrack(tracks,selectedId());
      if(!pick)return;
      rows=[...tracks].sort((a,b)=>Number(!!a.remote)-Number(!!b.remote)).map(t=>recordingRow(t,track=>{preview.stop();choose(track,true)},preview,'speechRate',pick.id));
      reader.replaceChildren(...rows.map(r=>r.el));choose(pick);
    }
    voices();
    Promise.all([ownTrack(tr,b,c),personalReady?null:personalKeys().catch(()=>[]) ]).then(([mine,keys])=>{
      if(gone||stamp!==version||chosenKey!==tr+'/'+slug())return;
      if(keys){owned=keys;personalReady=true;drawTabs()}
      if(mine){tracks=[mine,...base];voices()}
    });
    const online=officialAudio(tr,b,c);
    links.replaceChildren(...online.map(o=>h('a',{href:o.href,rel:'noopener noreferrer',target:'_blank'},
      ic('external'),h('span',o.site,o.by?' · '+o.by:null,h('small',o.note||'Open '+ref+' with the publisher')))));
    actions.replaceChildren(h('button.ear-own-files',{onclick:()=>{
      preview.stop();
      personalDialog({tr,b,c,onChange:()=>{personalReady=false;if(!gone)draw()}});
    }},ic('plus'),'My recordings'),h('span.spacer'),ratePicker('speechRate'));
  }

  const mostRecent=['bible','lesson','journey','gallery'].map(latestPosition).filter(r=>r&&/^#\/(?:read|learn|atlas|gallery)(?:\/|\?)/.test(r.href)).sort((a,b)=>b.t-a.t);
  const recent=mostRecent.length?h('section.ear-recent',h('h2','Keep listening'),
    h('div',mostRecent.map(r=>h('a',{href:r.href+(r.href.includes('?')?'&':'?')+'listen='+(r.category==='bible'?'1':'resume')},
      ic('play'),h('div',h('b',r.title),h('small',r.edition||r.category,' · ',fmtTime(r.pos),' of ',fmtTime(r.duration)),h('span',h('i',{style:{width:clamp(r.pos/r.duration*100,0,100)+'%'}}))))))):null;
  const player=h('section.ear-reader',controls,starts,h('div.ear-narrators',h('div.ear-caption',h('h2','Bible reader'),remoteNotice),
    h('p',staticHost?'Choose a narrator for each translation. Preview a reading without changing your place. Cedar’s sample plays before you install the voice.':'Choose a name to save the voice for this translation. Preview the first 20 seconds without changing your place.'),
    reader,iframe,actions,links,h('div.ear-flags',switcher('Follow the text','audioFollow','target'),switcher('Play next chapter','audioContinue','skip-next'))));
  const teachers=lesson?h('section.ear-narrators.ear-staff',h('div.ear-caption',h('h2','Lessons & journeys'),ratePicker('lessonSpeed')),
    h('p','Both AI teachers read all the lessons, atlas journeys and painting guides. Compare them on the opening of The Whole Story.'),
    classRows,h('div.ear-flags',switcher('Play next lesson','lessonContinue','skip-next'),switcher('Pause before answers','lessonPause','pause'),switcher('Play next journey','journeyContinue','map')),
    h('div.ear-class-links',h('a.front-more',{href:'#/learn'},'Browse courses',ic('arrow-r')),
      h('a.front-more',{href:lessonHref(lesson,lesson.lessons[0],'listen')},ic('headphones'),'The Whole Story'),
      h('a.front-more',{href:'#/gallery/gen/1'},ic('grid'),'Art tours'))):null;
  const specifics=h('details.ear-rights',h('summary','About these recordings'),
    h('p',staticHost?'Cedar uses a voice model on your device to read the chapter you choose. The initial download is about 110 MB. More powerful devices prepare the next lines faster. Human readings come from the Berean Bible, LibriVox and the ESV.org player.':'Cedar reads Scripture from each edition with a generated voice. Human readings come from the Berean Bible, LibriVox, Audio Scriptures International and the ESV.org player. A few KJV chapters use a different reader. The voice menu marks edits to the recordings, including the verses read by Cedar when a human reading skips a passage.'),
    h('p','Online players require a connection and may have separate controls. Verse timing is approximate for personal audio and some human readings.'),
    !staticHost?h('p',h('a.front-more',{href:'#/about?kjv=1'},'Original KJV album and notice',ic('arrow-r'))):null,
    h('a.front-more',{href:'#/about'},'Sources and credits',ic('arrow-r')));
  const el=h('div.ear',top,h('div.ear-grid',library,h('div.ear-main',player,teachers),h('aside.ear-notes',playlistSample(),recent,specifics)));
  const wide=matchMedia('(min-width:1900px)');
  const placeTeachers=()=>{
    if(!teachers)return;
    if(wide.matches)el.querySelector('.ear-notes').prepend(teachers);
    else el.querySelector('.ear-main').append(teachers);
  };
  placeTeachers();
  draw();
  return {el,title:'Audio library',
    mounted(){mounted=true;art.mount();wide.addEventListener('change',placeTeachers)},
    destroy(){gone=true;art?.destroy();preview.stop();wide.removeEventListener('change',placeTeachers)},
    key(e){if(e.key==='Escape')preview.stop()}
  };
}
