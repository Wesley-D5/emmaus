// The same lesson can be read, heard, or worked through. Navigation between
// the three uses stable block and cue numbers, independent of the viewport.
import {h, $, $$} from './dom.js';
import {cuePlaces} from './spoken-places.js';
import {lessonClock} from './lesson-clock.js';
import {lessonStage} from './lesson-stage.js';
import {immerseBadge} from './immersive-controls.js';
import {lessonTranscript} from './lesson-transcript.js';
import {icon} from './icons.js';
import {openModal} from './ui.js';
import {viewingArt} from './art-lens.js';
import {reduced} from './motion.js';
import {settings,setSetting,savePlace} from './store.js';
import {getPassage,availableTranslations,localId} from './bible.js';
import {parseRef,formatRef,refHref,gv,BOOKS} from './ref.js';
import {addToNote} from './notebook.js';
import {makePopover} from './popover.js';
import {editionKey} from './edition-text.js';
import {lessonTracks,recordingInfo,fmtTime,validTiming} from './audio.js';
import {narrationPlayer} from './player.js';
import {applyReading,readingControls} from './reading.js';

const glyph=name=>h('i',{html:icon(name),'aria-hidden':'true'});
const action=(name,symbol,click,cls='')=>h('button.ls-action',{class:cls,title:name,'aria-label':name,onclick:click},glyph(symbol),h('span',name));
const behavior=()=>reduced()?'instant':'smooth';
const chapterMap=r=>'#/atlas?book='+BOOKS[r.b].id+'&chapter='+r.c+(r.v?'&verse='+r.v:'');
const TYPE={text:'Teaching',heading:'Part',scripture:'Read',word:'Word study',callout:'Notice',chiasm:'Pattern',parallel:'Poetry',timeline:'Timeline',
  thread:'Thread',compare:'Compare',pairs:'Pairs',steps:'Steps',cards:'Cards',quiz:'Quiz',reflect:'Reflection',practice:'Try it',structure:'Structure',layers:'Layers',
  quote:'Quotation',scene:'Interlude',stats:'Numbers',journey:'Map',arrange:'Sequence',observe:'Close reading',decision:'Your choice',evidence:'Weigh the evidence',gallery:'Illustration',trace:'Find the word',measure:'Market experiment',seasons:'Find the pair',deed:'Weigh the silver',ledger:'Rewrite the bills',lyre:'Play a refrain',voices:'Read together'};
const markup=/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g;
export function lessonPassages(lesson) {
  const result=new Map();
  function add(raw) {
    const ref=parseRef(raw);
    if(ref) result.set(formatRef(ref),ref);
  }
  function scan(data,key) {
    if(typeof data==='string'){
      if(key==='ref'||key==='range')add(data);
      for(const m of data.matchAll(markup))add(m[1]);
    }else if(data&&typeof data==='object'){
      for(const [k,v] of Object.entries(data))scan(v,k);
    }
  }
  if(lesson.keyVerse)add(lesson.keyVerse);
  scan(lesson.blocks);
  return Array.from(result.values());
}
export function lessonReferences(refs,close=()=>{}) {
  const body=h('div.ls-pass-text'), headline=h('b'), actions=h('div.ls-pass-actions');
  const tr=h('select',{'aria-label':'Compare with another translation'},
    availableTranslations().map(t=>h('option',{value:t.id,title:t.name},t.id)));
  let selected=0,version=0;
  tr.value=localId(settings.lessonTranslation||'BSB');
  tr.onchange=()=>{setSetting('lessonTranslation',tr.value);open(selected);};
  const links=refs.map((r,i)=>h('button',{'aria-pressed':'false',onclick:()=>open(i)},formatRef(r)));
  const jump=(delta)=>open((selected+delta+refs.length)%refs.length,true);
  const strip=h('div.ls-pass-refs',links);
  const container=h('div.ls-passages',
    h('div.ls-side-label',h('span','Scripture'),tr),strip,
    h('div.ls-pass-head',headline,h('div',action('Previous passage','chev-l',()=>jump(-1)),action('Next passage','chev-r',()=>jump(1)))),body,actions);
  function open(n,reveal=false) {
    const r=refs[n];
    if(!r)return;
    selected=n;
    const stamp=++version;
    links.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===n)));
    if(reveal)strip.scrollTop=links[n].offsetTop-strip.offsetTop-8;
    headline.textContent=formatRef(r);
    const href=refHref(r)+'?t='+tr.value;
    actions.replaceChildren(h('a',{href,onclick:close},glyph('book'),'Read'),
      h('a',{href:chapterMap(r),onclick:close},glyph('map'),'Map'));
    body.replaceChildren(h('div.spinner'));
    // Very long ranges open in the reader. This panel is for comparison.
    getPassage(r,tr.value).then(vs=>{
      if(stamp!==version)return;
      const items=vs.slice(0,24).filter(v=>v.text);
      const text=items.map(v=>h('span',h('sup',r.c===r.ce?v.v:v.c+':'+v.v),h('span',{dataset:{scripture:[r.b,v.c,v.v,tr.value].join('.')}},v.text),' '));
      if(!items.length)text.push(h('span','This verse is absent from the chosen edition.'));
      if(vs.length>24)text.push(h('a.ref',{href,onclick:close},'Continue reading'));
      body.replaceChildren(...text);
      body.scrollTop=0;
      if(items.length)actions.append(h('button',{onclick:()=>addToNote(items.map(v=>gv(r.b,v.c,v.v))),title:'Add visible verses to a note'},glyph('note-add'),'Note'));
    }).catch(()=>{if(stamp===version)body.textContent='Open this passage with a connection to load this edition.';});
  }
  open(0);
  return container;
}

// Show the relevant card or diagram as it is spoken. Never simulate a choice,
// score a quiz or change a personal reflection during playback.
function syncBlock(node,block,cue) {
  const p=cue.p||0, answer=cue.k==='answer';
  const target=sel=>$$(sel,node)[p];
  const select=sel=>{const pick=target(sel);if(pick&&!pick.classList.contains('on'))pick.click();};
  let focus;
  switch(block.type) {
    case 'steps': select('.st-tabs button');focus=$('.st-pane',node);break;
    case 'thread': select('.th-pills button');focus=$('.th-card',node);break;
    case 'structure': select('.sx-row');focus=target('.sx-row');break;
    case 'layers': select('.ly-stair,.ly-ring');focus=$('.ly-detail',node);break;
    case 'quiz': $('.b-quiz',node).dispatchEvent(new CustomEvent('emmaus:narrate',{detail:cue}));focus=$(answer?'.qz-after':'.qz-q',node);break;
    case 'timeline': {
      const track=$('.tl-track',node);focus=target('.tl-ev');
      if(focus)track.scrollTo({left:track.scrollLeft+focus.getBoundingClientRect().left-track.getBoundingClientRect().left-(track.clientWidth-focus.clientWidth)/2,behavior:behavior()});
      break;
    }
    case 'pairs':focus=target('.pr-row');break;
    case 'compare':focus=target('.cmp-side')||$('.cmp-notes',node);break;
    case 'cards':
      focus=target('.fc');
      focus?.classList.toggle('flip',answer);
      focus?.setAttribute('aria-pressed',String(answer));
      break;
    case 'practice':
      if($('.pc-reveal',node).hidden===answer)$('.pc-actions button',node).click();
      focus=answer?$('.pc-reveal',node):null;break;
    case 'voices':focus=$(answer?'.act-solution':'.act-cast',node);break;
    case 'trace':
      node.firstElementChild.dispatchEvent(new CustomEvent('emmaus:narrate',{detail:cue}));
      focus=$(answer?'.act-solution':'.tr-prompt',node);break;
    case 'seasons':
      $('.b-seasons',node).dispatchEvent(new CustomEvent('emmaus:narrate',{detail:cue}));
      focus=$(answer&&cue.p==null?'.ms-proof':'.season-board',node);break;
    case 'deed':case 'ledger':case 'measure':{
      const result=$('.ms-proof',node);
      result.open=answer;
      focus=answer?result:$('.ms-shop',node);break;
    }
    case 'lyre':focus=$(answer?'.act-solution':'.strings',node);break;
    case 'evidence':
      $('.b-evidence',node).dispatchEvent(new CustomEvent('emmaus:narrate',{detail:cue}));
      focus=$(answer?'.ev-reason':cue.k==='prompt'?'.ev-game':'.ev-reading',node);
      break;
    case 'gallery':case 'observe':case 'arrange':case 'decision':case 'journey':
      node.firstElementChild.dispatchEvent(new CustomEvent('emmaus:narrate',{detail:cue}));
      if(answer)focus=$('.act-solution',node);
      break;
  }
  return focus;
}

export async function lessonScript(course,lesson) {
  try {
    const url=new URL('../content/narration/'+course.id+'.json',import.meta.url);
    const data=await fetch(url).then(r=>r.ok?r.json():null);
    const entry=data?.[lesson.id];
    if(entry&&entry.source===editionKey([JSON.stringify(lesson)])&&editionKey(entry.lines)===entry.key&&entry.starts.length===lesson.blocks.length)return entry;
  }catch{}
  return null;
}

import {nextRecording} from './lesson-care.js';

export function lessonTools({el,hero,blocks,course,lesson,next,path,script,title,summary,ctx}) {
  const base='#/learn/'+course.id+'/',href=base+lesson.id+(path?.suffix||'');
  const nodes=Array.from(blocks.children);
  const places=cuePlaces(lesson,script);
  const placeLinks=new Map();
  const shown=new Set();
  let lastPin;
  for(const [i,spot] of places.entries()){
    const {b,k}=script.map[i],box=nodes[b];
    if(!box||k||['quiz','decision','observe','trace','cards','evidence'].includes(lesson.blocks[b].type))continue;
    for(const {p,name,href,label,first} of spot){
      if(!first||shown.has(p.id))continue;
      shown.add(p.id);
      let row=box.querySelector('.ls-sites');
      if(!row){row=h('nav.ls-sites',{'aria-label':'Places in this section'});box.append(row)}
      const a=h('a',{href,title:name+' · '+label},glyph('pin'),h('span',name));
      row.append(a);placeLinks.set(i+':'+p.id,a);
    }
  }
  function placeAt(i,word){
    const here=places[i]?.findLast(m=>m.at<=word);
    const next=here&&placeLinks.get(i+':'+here.p.id);
    if(next===lastPin)return;
    lastPin?.removeAttribute('aria-current');
    lastPin=next;lastPin?.setAttribute('aria-current','location');
  }
  const qs=ctx.query;
  const details=makePopover();
  const refs=lessonPassages(lesson);
  const tracks=lessonTracks(course.id,lesson.id,['olive','cedar']);
  let openWindow=null,current=-1,last=-1,visible=0,queued=false,marked=null,sub=null,alive=true;
  let clock,stage=null,transcript=null,trackInfo=null,narrator='';
  const titles=lesson.blocks.map((b,i)=> b.title||formatRef(b.ref||'')||script?.map[script.starts[i]]?.l||TYPE[b.type]);
  const indexRows=lesson.blocks.map((b,i)=>h('button.ls-outline-item',{class:b.type==='heading'?'part':'',onclick:()=>move(i)},h('i',String(i+1).padStart(2,'0')),h('span',titles[i])));
  const outline=h('nav.ls-outline',{'aria-label':'Lesson sections'},h('div.ls-side-label','In this lesson'),h('div.ls-outline-list',indexRows));
  const scripture=h('aside.ls-reference',{'aria-label':'Passages in this lesson'},refs.length?lessonReferences(refs):null);
  const currentTitle=h('span.ls-tool-name',lesson.title);
  const previous=action('Previous section','chev-l',()=>move(visible-1),'section-direction');
  const forward=action('Next section','chev-r',()=>move(visible+1),'section-direction');
  const sectionNumber=h('strong','1');
  const sections=h('button.section-at',{'aria-label':'Lesson outline',title:'Lesson outline',onclick:()=>openSheet('outline')},
    h('span',sectionNumber,' / '+nodes.length),h('small','Outline'));
  const pager=h('div.section-pager',{role:'group','aria-label':'Lesson sections'},previous,sections,forward);
  const immerse=h('button.ls-immerse',{type:'button',title:'Listen with pictures and a scrolling transcript',onclick:()=>openStage()},immerseBadge(),'Immerse');
  const openHere=action('Immerse from here','expand',()=>openStage('here'),'ls-full');
  openHere.replaceChildren(immerseBadge(),h('span','Immerse'));
  const mini=action('Play here','play',()=>player.jump(script.starts[visible]),'ls-listen-here');
  const tools=h('div.ls-tools',h('div.ls-tools-in',
    h('a.ls-course-up',{title:course.title,href:base.slice(0,-1),'aria-label':'Back to course'},glyph('chev-l')),
    pager,currentTitle,
    refs.length?action('Passages','book',()=>openSheet('refs'),'ls-open-refs'):null,
    script?action('Transcript','volume',()=>openSheet('script'),'ls-script'):null,
    action('Reading comfort','type',e=>details.open(e.currentTarget,[readingControls(()=>applyReading(el),true,'lesson')]),'ls-type'),
    script?mini:null,script?openHere:null));
  const instruments=$$('.strings',blocks);
  blocks.addEventListener('emmaus:instrument',e=>{
    if(!player.state.paused)player.pause();
    for(const other of instruments)if(other!==e.target)other.dispatchEvent(new Event('emmaus:hush'));
  });
  const player=narrationPlayer({
    root:el,lesson:true,
    onCue(i,follow,force){
      marked?.classList.remove('spoken');sub?.classList.remove('ls-sub-cue');
      marked=null;sub=null;
      current=i;clock?.onCue(force&&follow);
      transcript?.cue(i);stage?.cue(i,follow,force);
      if(i<0||!script)return;
      const cue=script.map[i],n=cue?.b??-1;
      if(n<0){if(follow&&force&&!viewingArt()&&!stage)hero.scrollIntoView({behavior:behavior()});return;}
      marked=nodes[n];
      if(!marked)return;
      marked.classList.add('spoken');
      marked.classList.add('in');
      sub=syncBlock(marked,lesson.blocks[n],cue);
      sub?.classList.add('ls-sub-cue');
      if(!follow||openWindow||viewingArt()||stage)return;
      const node=sub||marked;
      requestAnimationFrame(()=>{
        if(!alive||stage||current!==i||!node.isConnected)return;
        if(clock&&player.state.canSeek&&['text','scripture','prose','quote','paragraph','heading','callout'].includes(lesson.blocks[n].type))return;
        const box=node.getBoundingClientRect();
        const top=innerHeight<520?99:154;
        const bottom=innerHeight-(innerWidth>860?138:210);
        if(force||box.top<top-10||box.top>Math.min(bottom-60,innerHeight*.54)||box.bottom>bottom) {
          const space=Math.max(0,bottom-top-box.height);
          window.scrollBy({top:box.top-top-Math.min(space*.22,110),behavior:clock?'instant':behavior()});
        }
      });
    },
    onChange(state) {
      clock?.wake();transcript?.state(state);stage?.change();
      mini.hidden=state.active;
      if(state.active&&!state.paused)for(const instrument of instruments)instrument.dispatchEvent(new Event('emmaus:hush'));
      if(state.track?.id && narrator!==state.track.id){
        const id=narrator=state.track.id;
        trackInfo=null;
        recordingInfo(state.track).then(data=>{
          if(!alive||narrator!==id||!script||!validTiming(data,script.lines.length,script.key,id))return;
          trackInfo=data;
          summary.textContent=fmtTime(data.d)+' audio';
          transcript?.times(data);
        });
      }
    },
    onEnd(advance) {
      const arrival=advance?following():null;
      if(arrival)location.hash=arrival;
      else if(stage)stage.end();
      else if(advance&&!path&&course.care?.[next?.id])el.querySelector('.ls-care-next')?.scrollIntoView({block:'center',behavior:behavior()});
      else if(settings.audioFollow)el.querySelector('.ls-end')?.scrollIntoView({behavior:behavior()});
    },
  });

  clock=lessonClock({course,script,player,transcript:()=>openSheet('script'),
    view(i){
      if(stage)return stage.wordView(i);
      if(transcript)return transcript.wordView(i);
      if(openWindow||viewingArt()||details.isOpen)return;
      return {root:marked||hero,tools,speaking:word=>placeAt(i,word),follow:settings.audioFollow!==false};
    }
  });
  function following(immersive=!!stage){
    const up=path?null:nextRecording(course,next);
    const link=path?.nextAudio||(up?base+up.id+'?listen=1':null);
    return link&&immersive?link+(link.includes('?')?'&':'?')+'view=immerse':link;
  }
  function openStage(how=null,back=null){
    if(!script||stage||!alive)return;
    const owner=document.activeElement;
    details.close();player.closeMenu();openWindow?.close();
    const start=back?.at??(how==='here'?script.starts[visible]:current>=0?current:0);
    stage=lessonStage({course,lesson,player,script,titles,types:TYPE,first:start,finished:following(true),
      refresh:()=>applyReading(el),
      done(restore,index,practice){
        stage=null;clock?.wake(true);
        if(!restore||!alive)return;
        if(owner?.isConnected)owner.focus({preventScroll:true});
        const node=nodes[index]||hero;
        node.scrollIntoView({behavior:'instant',block:'start'});
        if(practice&&node!==hero)node.focus({preventScroll:true});
      }
    });
    if(back){
      if(back.active)player.start(start,{fresh:true,silent:true,positionAt:back.voice===player.state.track?.id?back.seconds:null});
    }else if(how==='here')player.jump(start);
    else if(!player.state.active)player.start(null,{fresh:how==='fresh'});
    player.refresh();
  }
  function move(i) {
    const node=nodes[i];if(!node)return;
    if(script&&player.state.active)player.jump(script.starts[i],!player.state.paused);
    node.scrollIntoView({block:'start',behavior:behavior()});
    node.focus({preventScroll:true});
  }
  function updateVisible() {
    queued=false;
    if(!alive)return;
    const point=Math.max(Math.min(innerHeight*.52,175),innerHeight*.34);
    const hit=nodes.findIndex(node=>node.getBoundingClientRect().bottom>point);
    visible=hit<0?nodes.length-1:hit;
    if(visible===last)return;
    if(last>=0 && (visible>0||window.scrollY<20))savePlace(course.id,lesson.id,visible);
    last=visible;
    const caption=visible?(titles[visible]||('Section '+(visible+1))):lesson.title;
    currentTitle.textContent=caption;
    previous.disabled=visible===0;
    forward.disabled=visible===nodes.length-1;
    sectionNumber.textContent=String(visible+1);
    sections.title='Section '+(visible+1)+' of '+nodes.length+' · '+caption;
    sections.setAttribute('aria-label','Lesson outline · section '+(visible+1)+' of '+nodes.length);
    pager.style.setProperty('--progress',((visible+1)/nodes.length).toFixed(4));
    if(!reduced()&&currentTitle.animate&&currentTitle.isConnected){
      currentTitle.animate([{opacity:.28,translate:'0 4px'},{opacity:1,translate:'0 0'}],
        {duration:230,easing:'cubic-bezier(.16,.75,.24,1)'});
    }
    for(const [i,node] of indexRows.entries())node.setAttribute('aria-current',i===visible?'step':'false');
    const row=indexRows[visible],list=row.parentElement;
    if(list.clientHeight && (row.offsetTop<list.scrollTop || row.offsetTop+row.offsetHeight>list.scrollTop+list.clientHeight))
      list.scrollTo({top:row.offsetTop-list.clientHeight*.35,behavior:behavior()});
  }
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(updateVisible);}};
  const seek=i=>{
    if(!script)return;
    if(player.state.active&&current===i)player.toggle();
    else player.jump(i);
  };
  function openSheet(kind) {
    const caption=kind==='script'?'Transcript':kind==='refs'?'Passages':'In this lesson';
    openWindow?.close();
    openWindow=openModal((modal,close)=>{
      modal.classList.add('ls-dialog');modal.dataset.color=course.color;
      applyReading(modal);
      const body=h('div.modal-body.ls-sheet');
      const search=h('input',{type:'search','aria-label':'Search transcript',placeholder:'Find in transcript',autocomplete:'off'});
      modal.append(h('div.modal-head',kind==='script'?search:h('strong',caption),h('button.icon-btn',{'aria-label':'Close',onclick:close,html:icon('x')})),body);
      if(kind==='refs'){body.append(lessonReferences(refs,close));return;}
      if(kind==='outline'){
        body.append(...indexRows.map((item,i)=>h('div.ls-jump-row',h('button.ls-outline-item',{'aria-current':visible===i?'step':'false',onclick:()=>{close();move(i);}},h('i',i+1),h('span',titles[i])),script?action('Play here','play',()=>{close();seek(script.starts[i]);}):null)));
        requestAnimationFrame(()=>{body.scrollTop=Math.max(0,(body.children[visible]?.offsetTop||0)-120);});
        return;
      }
      const here=current<0?(visible?script.starts[visible]:0):current;
      transcript=lessonTranscript({modal,body,search,script,player,timing:trackInfo,here,title:lesson.title});clock?.wake(true);
    },{label:caption,wide:kind==='script',focus:kind!=='script'||innerWidth>740,onClose:()=>{
      openWindow=null;
      if(transcript){
        transcript.destroy();transcript=null;clock?.wake(true);
        const node=marked;
        if(node&&alive&&settings.audioFollow&&player.state.active)requestAnimationFrame(()=>{
          if(node.isConnected&&!openWindow&&alive)node.scrollIntoView({block:'start',behavior:behavior()});
        });
      }
    }});
  }
  nodes.forEach((node,i)=>{
    node.tabIndex=-1;
    if(script)node.append(h('button.ls-section-play',{
      title:'Play from here','aria-label':'Play from '+titles[i],html:icon('play'),onclick:()=>seek(script.starts[i])
    }));
  });
  function configure() {
    if(!script)return;
    player.configure({id:'lessons/'+course.id+'/'+lesson.id,title:lesson.title,edition:'',key:script.key,href,
      verseView:()=>openStage(),lines:script.lines,tracks,preferred:settings.lessonVoice,checkpoints:script.checkpoints,select:t=>{
        if(t.kind==='ai')setSetting('lessonVoice',t.id);
      },cueLabel:i=>script.map[i]?.l,
        sectionLabel:i=>script.map[i]?.b>=0?'Section '+(script.map[i].b+1)+' of '+nodes.length:'Introduction'},false);
    const listen=qs.get('listen');
    if(ctx.stageReturn?.type==='lesson'&&ctx.stageReturn.id===script.key){
      openStage(null,ctx.stageReturn);
    }else if(qs.get('view')==='immerse'){
      history.replaceState(history.state,'',href);
      openStage(listen==='resume'?null:'fresh');
    }else if(listen){
      history.replaceState(history.state,'',href);
      if(listen==='resume')player.start();
      else player.start(null,{fresh:true});
    }
  }
  applyReading(el);
  return {outline,scripture,tools,stageSnapshot:()=>stage?.snapshot(),strip:script?h('div.ls-playback',immerse,player.strip):h('p.ls-recording-note','Open online once to load the narration index.'),
    key(e){
      if(e.defaultPrevented||stage||openWindow||player.menuOpen||details.isOpen||viewingArt())return;
      const key=e.key.toLowerCase();
      if(key==='j'||key==='k')move(visible+(key==='j'?1:-1));
      else if(key==='o')openSheet('outline');
      else if(key==='t'&&script)openSheet('script');
      else if(key==='f'&&script)openStage('here');
      else if(key===' '&&script&&!e.target.closest?.('button,a,[role=button]')){
        if(player.state.active||visible===0)player.toggle();
        else player.jump(script.starts[visible]);
      }else if((key==='['||key===']')&&player.state.active)player.skip(key==='['?-1:1);
      else return;
      e.preventDefault();
    },
    mount(){
      configure();
      addEventListener('scroll',schedule,{passive:true});
      addEventListener('resize',schedule,{passive:true});
      updateVisible();
      const place=Number(qs.get('section'))-1;
      if(Number.isInteger(place)&&place>0&&nodes[place]&&!qs.has('listen')){
        requestAnimationFrame(()=>{if(alive)nodes[place].scrollIntoView({block:'start',behavior:'instant'});});
      }
    },
    destroy(){
      alive=false;clock?.destroy();
      removeEventListener('scroll',schedule);
      removeEventListener('resize',schedule);
      openWindow?.close();
      stage?.close(false);details.close();player.destroy();
    }
  };
}
