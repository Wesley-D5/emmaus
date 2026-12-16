import {h,clamp,plural} from './dom.js';
import {settings,state,rememberDiscovery} from './store.js';
import {icon} from './icons.js';
import {BOOKS,formatRef,parseRef} from './ref.js';
import {bookResources} from '../content/resources.js';
import {INTROS} from '../content/book-intros.js';
import {RELATED,UNITS} from '../content/lesson-index.js';
import {linksFor,bookPlaces,chapterJourneys,chapterMap,placeMap,routeMap,nameOf,statusLabel} from './geography.js';
import {discover} from './discovery.js';
import {storyArt,storyTitle} from './story-art.js';
import {byChapter} from './folio.js';
import {artThumb} from './painting.js';
import {burstFrom} from './motion.js';
import {toast} from './ui.js';
import {lessonTracks,validTiming,recordingInfo} from './audio.js';
import {lyre} from './lyre.js';
import {ensemble} from '../content/ensemble.js';

const glyph=name=>h('i',{'aria-hidden':'true',html:icon(name)});
const link=(symbol,label,href,small)=>h('a.field-link',{href},glyph(symbol),
  h('span',h('b',label),small?h('small',small):null),glyph('chev-r'));
const tag=label=>h('h3.field-tag',label);
const chapterId=(b,c)=>BOOKS[b].id+'-'+c;

export function outlineAt(b,c){
  return INTROS[BOOKS[b].id]?.outline?.find(section=>{
    const r=parseRef(section.range);
    return r&&r.c<=c&&r.ce>=c;
  });
}
export function lessonLinks(b,c,limit=3) {
  const list=(RELATED[chapterId(b,c)]||[]).slice(0,limit);
  if(!list.length)return null;
  return h('section.field-classes',tag('Related lessons'),list.map(index=>{
    const [unit,id,course,title,art,mins]=UNITS[index];
    return h('a.field-class',{href:'#/learn/'+unit+'/'+id},
      artThumb(art||storyArt(b,c)),h('span',h('small',course),h('b',title),h('small',glyph('headphones'),mins+' min')),glyph('chev-r'));
  }));
}
export function projectLinks(b,c) {
  return h('section.field-project',tag('BibleProject'),
    bookResources(b,c).map(r=>h('a.field-external',{target:'_blank',rel:'noopener noreferrer',href:r.href},
      glyph(r.kind==='video'?'play':'book'),h('span',r.title),glyph('external'))));
}

function geoStudy(b,c,verse,register){
  const all=linksFor(b,c,verse);
  if(verse&&!all.length)return null;
  const found=all.map(x=>x.p).filter(x=>x.point);
  const routes=verse?[]:chapterJourneys(b,c);
  const broad=!all.length;
  const sites=broad?bookPlaces(b,5):found;
  if(!sites.length&&!routes.length&&!all.length)return null;
  const caption=broad?'Places in '+BOOKS[b].name:plural(all.length,'place')+(verse?' in this verse':' in this chapter');
  const href=chapterMap(b,c,verse);
  const canvas=sites.length?h('div.field-relief'):null;
  const atlas=h('section.field-geo',
    canvas?h('a.field-chart',{href,'aria-label':'Open atlas · '+caption},h('div.field-top',tag(caption),h('span','Atlas',glyph('arrow-r'))),canvas):tag(caption),
    h('div.field-pins',(broad?sites:all.map(x=>x.p)).slice(0,5).map(p=>h('a',{href:placeMap(p.id),title:statusLabel(p)},nameOf(p))),
      all.length>5?h('a',{href},'+'+(all.length-5)+' more'):null),
    routes.slice(0,3).map(({j,i})=>link('path',j.title,routeMap(j.id,i),'Guided journey')));
  if(canvas){
    let map=null,io=null,closed=false;
    const start=async()=>{
      io?.disconnect();
      try{
        const {createRelief}=await import('./atlas-map.js');
        if(closed)return;
        map=createRelief(canvas,{mini:true,interactive:false});
        map.configure({places:sites,selection:sites[0],mode:'focus',animate:false});
      }catch{if(!closed)canvas.hidden=true}
    };
    if('IntersectionObserver'in window){
      io=new IntersectionObserver(list=>{if(list.some(x=>x.isIntersecting))start()},{rootMargin:'72px'});
      io.observe(canvas);
    }else requestAnimationFrame(start);
    register(()=>{closed=true;io?.disconnect();map?.destroy()});
  }
  return atlas;
}

// The two parts share one recording. Stop at the exact answer cue even when
// there is an existing chapter bookmark. Resume the Bible only on request.
import {recordingAddress, staticHost, setRecording, clearRecording} from './distribution.js';
function questionReader(d,before) {
  const btn=h('button.field-say');
  let audio=null,sequence=0,timer=0,playing=false,revealed=false;
  function paint(){
    const title=(playing?'Stop':'Listen to')+(revealed?' explanation':' question');
    btn.setAttribute('aria-label',title);btn.setAttribute('aria-pressed',String(playing));
    btn.title=title+' · '+(settings.lessonVoice==='cedar'?'Cedar':'Olive')+' · AI';
    btn.replaceChildren(glyph(playing?'stop':'headphones'));
  }
  function stop(){
    sequence++;clearTimeout(timer);
    if(audio){
      audio.pause();
      audio.onerror=null;audio.onended=null;audio.onplaying=null;audio.onpause=null;audio.ontimeupdate=null;
      clearRecording(audio);audio=null;
    }
    playing=false;paint();
  }
  function unavailable(){
    stop();toast(staticHost?'Connect to play this chapter’s question.':'Download this chapter’s question audio to hear it offline.','headphones');
  }
  btn.addEventListener('click',async()=>{
    if(playing)return stop();
    before?.();
    const stamp=++sequence;
    const voice=settings.lessonVoice==='cedar'?'cedar':'olive';
    const track=lessonTracks('discover-'+d.id,d.c,[voice])[0];
    playing=true;paint();
    try {
      const info=await recordingInfo(track);
      if(stamp!==sequence)return;
      if(!validTiming(info,2,d.key,voice))return unavailable();
      audio=new Audio();
      audio.setAttribute('playsinline','');
      const first=info.start||0,point=first+info.m[1];
      const src=track.release?recordingAddress(info):track.src;
      if(!src)return unavailable();
      const rate=clamp(+settings.lessonSpeed||1,.7,2);
      // An end-time fragment also protects the answer when background tabs
      // throttle JavaScript timers. The timer covers players without fragments.
      const from=revealed?point:first;
      const until=revealed?first+info.d:point;
      setRecording(audio,src+'#t='+from.toFixed(3)+','+Math.max(0,until-.055).toFixed(3),track.release);
      if(from)audio.currentTime=from;
      audio.defaultPlaybackRate=rate;audio.playbackRate=rate;
      audio.onended=stop;audio.onerror=unavailable;
      {
        const watch=()=>{
          if(stamp!==sequence)return;
          if(audio.currentTime>=until-.055)return stop();
          timer=setTimeout(watch,clamp((until-audio.currentTime-.04)*920/rate,18,260));
        };
        audio.onplaying=()=>{clearTimeout(timer);watch()};
        const boundary=()=>{if(stamp===sequence&&audio.currentTime>=until-.095)stop()};
        audio.onpause=boundary;audio.ontimeupdate=boundary;
      }
      await audio.play();
    }catch(e){if(stamp===sequence)unavailable()}
  });
  paint();
  return {btn,stop,update:paint,part(v){stop();revealed=v;paint()}};
}

export function challenge(d,{go,listen,pause,changed,replay=false,onComplete,training=null}={}) {
  const {question,choices,correct,note,ref,b,c}=d;
  const key=b+'.'+c;
  const speak=questionReader(d,pause);
  const header=h('div.field-top',tag(training?.caption||'Look closer'),speak.btn);
  const answer=h('div.field-reply',{'aria-live':'polite'});
  const hint=h('button.field-hint',{onclick:()=>go?.(ref)},glyph('book'),formatRef(ref),glyph('arrow-r'));
  const list=h('div.field-options',{role:'group','aria-label':question});
  const controls=h('div.field-row',training?null:hint,listen?h('button.field-hint',{onclick:()=>{speak.stop();listen(ref)}},glyph('headphones'),'Passage'):null);
  const root=h('section.field-quiz',header,h('h3.field-question',question),list,answer,controls);
  let missed=new Set(),ended=false;
  function win(saved=false){
    ended=true;
    speak.part(true);
    root.classList.add('solved');
    const success=h('strong',glyph('check'),choices[correct]);
    list.replaceChildren();
    answer.replaceChildren(success,h('p',note));
    if(!training)answer.append(h('button.field-repeat',{onclick:()=>ask(true)},glyph('replay'),'Try again'));
    if(!saved){
      rememberDiscovery(b,c);changed?.();
      burstFrom(success,{count:12,power:.48});
      onComplete?.({d,correct:missed.size===0});
    }
  }
  function ask(focus=false){
    speak.part(false);root.classList.remove('solved');
    missed.clear();ended=false;answer.replaceChildren();
    list.replaceChildren(...choices.map((str,i)=>{
      const button=h('button.field-choice',{onclick:()=>{
        if(ended||missed.has(i))return;
        speak.stop();
        if(i===correct){win();return}
        missed.add(i);button.disabled=true;button.classList.add('missed');
        training?.onMiss?.([...missed]);
        answer.textContent=missed.size===1?'Read '+formatRef(ref)+' for a clue. Try another answer.':'One answer left. Check the passage and try it.';
      }},h('span',String(i+1)),h('span',str));
      return button;
    }));
    if(focus)list.firstChild.focus({preventScroll:true});
  }
  if(training?.solved||(!replay&&state.discoveries[key]))win(true);
  else {
    ask();
    for(const i of training?.missed||[]){
      const b=list.children[i];
      if(!b||i===correct)continue;
      b.disabled=true;b.classList.add('missed');missed.add(i);
    }
    if(missed.size)answer.textContent='Read '+formatRef(ref)+' for a clue. Try another answer.';
  }
  return {el:root,destroy:speak.stop,stop:speak.stop,voice:speak.update};
}

const refrains={
  'psa-1':['When a line comes back','134-431'],
  'psa-8':['A song inside a frame','1346-6431'],
  'psa-13':['Four questions','45-45-35-34'],
  'psa-23':['A turn in the valley','6432-2346'],
  'psa-33':['Make music with strings','1345-346'],
  'psa-42':['When the waters rise','654-654-4321'],
  'psa-43':['A refrain returns','654-654-4321'],
  'psa-57':['Wake the dawn','123-234-456'],
  'psa-71':['The sound of thanks','3456-5431'],
  'psa-81':['Begin the music','1414-3434-6'],
  'psa-88':['A question left open','454-342'],
  'psa-92':['Morning and evening','1234-6431'],
  'psa-98':['Joy in the streets','134-346-6'],
  'psa-108':['Wake the dawn','123-234-456'],
  'psa-133':['Dew on the heights','654-321'],
  'psa-136':['A response for every line','343-421'],
  'psa-144':['A new song','124-236'],
  'psa-147':['A song with strings','1634-5131'],
  'psa-149':['A dance for a new song','131-242-346'],
  'psa-150':['A song for every breath','123456-146'],
  '1sa-16':['Music for a troubled king','4321-234-31'],
  '2sa-6':['Music on the road','134-135-136'],
  '2ki-3':['A musician comes to Elisha','5421-134'],
  '1ch-15':['Carrying the ark','134-135-136'],
  'neh-12':['Two choirs','1346-6431']
};
function stringPanel(b,c,onPlay){
  const id=chapterId(b,c);
  const piece=refrains[id];
  if(!piece&&BOOKS[b].id!=='psa')return null;
  const [caption,pattern]=piece||['Play a refrain',['134-431','461-341','654-321','3345-431','1234-6431'][c%5]];
  const summary=h('summary',glyph('harp'),h('span',h('b',caption),h('small','Play the lyre')),glyph('chev-r'));
  const details=h('details.field-strings',summary);
  let strings=null;
  details.addEventListener('toggle',()=>{
    if(!details.open){strings?.stop();return;}
    if(!strings){
      strings=lyre({pattern,key:'reader.'+id});
      details.append(strings.el,h('small.str-caption','A modern exercise. Echo the pattern, or compose a response to a verse and save the sound.'));
    }
  });
  details.addEventListener('emmaus:instrument',onPlay);
  return {el:h('section',details),stop(){strings?.stop()},destroy(){strings?.destroy()}};
}

export function studyGuide({b,c,verse=null,go,listen,pause,changed}){
  const children=[],jobs=[];
  let closed=false,quiz=null,instrument=null;
  const el=h('div.field-study');
  const map=geoStudy(b,c,verse,job=>jobs.push(job));
  if(verse){
    if(map)el.append(map);
  }else{
    const placeholder=h('div.field-pending');
    const outline=outlineAt(b,c);
    const book=BOOKS[b];
    instrument=stringPanel(b,c,()=>{quiz?.stop();pause?.()});
    if(instrument)jobs.push(instrument.destroy);
    const scenes=ensemble.filter(s=>s.b===b&&s.c===c);
    const parts=scenes.length?h('section.field-parts',tag('Read together'),scenes.map(s=>link('people',s.title,'#/together/'+s.id,s.ref+' · '+s.cast.length+' parts · BSB'))):null;
    children.push(placeholder,parts,instrument?.el,map);
    if(byChapter[chapterId(b,c)])children.push(h('section.field-classes',link('grid','Chapter gallery','#/gallery/'+book.id+'/'+c,'Explore '+book.name+' in pictures')));
    children.push(lessonLinks(b,c));
    if(outline)children.push(h('section.field-context',tag('In '+book.name),
      h('strong',outline.label),h('p',outline.text),link('library','Explore '+book.name,'#/library/'+book.id,outline.range)));
    children.push(projectLinks(b,c));
    const hints=h('div.field-tips',glyph('target'),h('p','Select a verse to compare translations, follow references, explore words or add a note.'));
    el.append(...children.filter(Boolean),hints);
    discover(b,c).then(d=>{
      if(closed||!d){placeholder.remove();return}
      quiz=challenge(d,{go,listen,pause:()=>{instrument?.stop();pause?.()},changed});
      placeholder.replaceWith(quiz.el);
    });
  }
  return {el,stop(){quiz?.stop();instrument?.stop()},destroy(){closed=true;jobs.forEach(fn=>fn());quiz?.destroy()}};
}
