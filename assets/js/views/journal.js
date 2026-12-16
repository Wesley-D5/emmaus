import {loadCourse} from '../content/courses/index.js';
import {state,settings,setReflection,subscribe} from '../lib/store.js';
import {artOf,artThumb,artDescription} from '../lib/painting.js';
import {openArt} from '../lib/art-lens.js';
import {h,clamp} from '../lib/dom.js';
import {ic,courseHref,lessonHref} from '../lib/school.js';
import {refHref,formatRef} from '../lib/ref.js';
import {toast} from '../lib/ui.js';
import {lessonScript} from '../lib/lesson-tools.js';
import {lessonTracks,recordingInfo,validTiming} from '../lib/audio.js';
import {recordingAddress,staticHost} from '../lib/distribution.js';
import {playExcerpt} from '../lib/excerpt.js';

const number=i=>String(i+1).padStart(2,'0');
function entries(course){
  return course.lessons.flatMap((lesson,i)=>lesson.blocks.flatMap((b,index)=>{
    if(b.type!=='reflect')return [];
    return [{lesson,i,index,prompt:b.prompt,key:[course.id,lesson.id,index].join('/')}];
  }));
}
const content=row=>state.reflections[row.key]||'';
const action=(symbol,title,onclick)=>h('button.j-action',{type:'button',onclick},ic(symbol),title);
function download(course,rows,include){
  const parts=['Emmaus · '+(include?'Course journal':'Study questions'),course.title,course.subtitle,''];
  for(const r of rows){
    const l=r.lesson;
    parts.push(number(r.i)+'  '+l.title+'  ·  '+formatRef(l.keyVerse),r.prompt,'',
      include&&content(r)?content(r)+'\n':'____________________________________________________\n\n____________________________________________________\n');
  }
  parts.push('Lesson questions © Emmaus · CC BY-SA 4.0');
  const url=URL.createObjectURL(new Blob([parts.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}));
  const a=h('a',{href:url,download:'Emmaus-'+course.id+(include?'-journal':'-questions')+'.txt'});
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}

export default async function journal({params,query}){
  const course=await loadCourse(params[0]);
  if(!course)return {el:h('div.school-empty',h('h2','Course unavailable'),h('a.btn.btn-soft',{href:'#/learn'},'Browse courses')),title:'Course journal'};
  const rows=entries(course);
  const tabs=h('select',{'aria-label':'Jump to lesson'},h('option',{value:''},'Jump to lesson…'),
    rows.map((r,i)=>h('option',{value:String(i)},number(r.i)+' · '+r.lesson.title)));
  const voice=h('select',{'aria-label':'Reflection voice'},
    ['Olive','Cedar'].map(name=>h('option',{value:name.toLowerCase()},name+' · AI')));
  voice.value=settings.lessonVoice==='cedar'?'cedar':'olive';
  const count=h('span.j-count');
  const progress=h('progress',{max:rows.length,value:0,'aria-label':'Questions answered'});
  const meter=h('div.j-progress',progress,count);
  const include=h('input',{type:'checkbox'}),images=h('input',{type:'checkbox',checked:true});
  const print=action('scroll','Print questions',()=>{stop();window.print()});
  const save=action('download','Save questions as text',()=>download(course,rows,include.checked));
  const controls=h('details.j-output',h('summary',ic('download'),'Print or save',ic('chev-d')),
    h('p','Make a blank handout for a group or keep a copy of your journal.'),
    h('label',include,'Include my answers'),h('label',images,'Print illustrations'),
    h('div.j-buttons',print,save));
  const page=h('div.j-grid');
  const tip=h('p.j-hint','Write here or at the end of a lesson. Both places show the same answer.');
  const heading=h('header.j-title',h('div',h('span.j-eyebrow','Emmaus · Course journal'),h('h1',course.title),tip),meter);
  const el=h('section.school.journal',{dataset:{color:course.color}},
    h('nav.school-return',{'aria-label':'Journal'},h('a',{href:courseHref(course)},ic('chev-l'),'Course overview'),
      h('a',{href:'#/notes?tab=reflections'},ic('note'),'Reflections')),
    heading,h('div.j-tools',h('div.j-select',tabs,voice),controls),page,
    h('small.j-credit','Lesson questions © Emmaus · CC BY-SA 4.0'));
  let active=null,unsubscribe;
  function updateOutput(){
    const personal=include.checked;
    el.classList.toggle('j-personal',personal);
    el.classList.toggle('j-simple',!images.checked);
    print.replaceChildren(ic('scroll'),personal?'Print my journal':'Print questions');
    save.replaceChildren(ic('download'),personal?'Save my journal as text':'Save questions as text');
  }
  include.addEventListener('change',updateOutput);
  images.addEventListener('change',updateOutput);
  function updateCount(){
    const n=rows.filter(r=>content(r).trim()).length;
    count.textContent=n+' of '+rows.length+' answered';
    progress.value=n;
  }
  const paint=(r,on)=>{
    r.play.replaceChildren(ic(on?'stop':'headphones'),on?'Stop':'Hear question');
    r.play.setAttribute('aria-pressed',String(on));
    r.play.setAttribute('aria-label',(on?'Stop question':'Hear question')+' · '+r.lesson.title);
  };
  function stop(){
    const old=active;
    if(!old)return;
    active=null;
    old.end?.();
    paint(old.row,false);
  }
  function unavailable(){
    stop();
    toast(staticHost?'Connect to the internet to hear this question.':'Connect or save this lesson and voice for offline listening.','headphones');
  }
  async function hear(row){
    const again=active?.row===row;
    stop();
    if(again)return;
    const request=active={row};
    paint(row,true);
    const track=lessonTracks(course.id,row.lesson.id,[voice.value])[0];
    try{
      const [script,meta]=await Promise.all([lessonScript(course,row.lesson),recordingInfo(track)]);
      if(request!==active)return;
      if(!script||!validTiming(meta,script.lines.length,script.key,track.id))return unavailable();
      const i=script.starts[row.index],offset=meta.start||0;
      if(!Number.isInteger(i)||meta.m[i]==null)return unavailable();
      request.end=playExcerpt({
        src:track.release?recordingAddress(meta):track.src,release:track.release,
        from:offset+meta.m[i],until:offset+(meta.m[script.starts[row.index+1]]??meta.d),
        rate:clamp(+settings.lessonSpeed||1,.7,2),
        onStop(){if(active===request)stop()},onError:unavailable
      });
    }catch{if(request===active)unavailable()}
  }
  voice.addEventListener('change',stop);
  function show(row,updateField=false){
    const value=content(row);
    if(updateField&&row.area.value!==value)row.area.value=value;
    row.print.textContent=value;
    row.card.classList.toggle('j-written',!!value);
    row.status.textContent=value?'Saved in Reflections':'';
  }
  for(const r of rows){
    const l=r.lesson,key=artOf(course,l),img=artThumb(key),href=lessonHref(course,l);
    const print=img.querySelector('img');
    print.alt=artDescription(key);
    print.loading='eager';
    const artwork=h('button.j-art',{type:'button','aria-label':'See the painting for '+l.title,onclick:()=>{
      stop();openArt(key,{title:l.title,alt:print.alt,seed:l.id});
    }},img,ic('expand'));
    const top=h('div.j-line',h('span.j-eyebrow','Lesson '+number(r.i)),h('a',{href:refHref(l.keyVerse)},ic('book'),formatRef(l.keyVerse)));
    r.play=action('headphones','Hear question',()=>hear(r));
    paint(r,false);
    r.print=h('p.j-print-answer',{dir:'auto'});
    r.status=h('small.j-saved',{role:'status'});
    r.area=h('textarea.area',{rows:4,dir:'auto',placeholder:'Write a reflection…','aria-label':'Your reflection · '+l.title,
      'aria-describedby':'prompt-'+r.i+'-'+r.index});
    r.area.addEventListener('input',()=>{
      setReflection(r.key,r.area.value);
      show(r);updateCount();
    });
    r.card=h('article.j-card',{tabindex:-1},
      h('div.j-row',artwork,h('div.j-header',top,h('h2',h('a',{href},l.title)))),
      h('div.j-writing',h('p.j-prompt',{id:'prompt-'+r.i+'-'+r.index},r.prompt),
        h('div.j-audio',r.play,h('a',{href:lessonHref(course,l,'listen')},'Play lesson',ic('chev-r'))),
        r.area,r.status,r.print,h('div.j-rules',{'aria-hidden':'true'},[1,2,3,4,5,6].map(()=>h('i')))));
    show(r,true);
    page.append(r.card);
  }
  function jump(r){
    if(!r)return;
    r.card.focus({preventScroll:true});
    r.card.scrollIntoView({block:'start',behavior:'instant'});
  }
  tabs.addEventListener('change',()=>{if(tabs.value!==''){jump(rows[+tabs.value]);tabs.value=''}});
  function sync(){
    for(const r of rows)if(document.activeElement!==r.area)show(r,true);
    updateCount();
  }
  updateCount();updateOutput();
  return {el,title:course.title+' · Course journal',
    mounted(){
      // Navigation from a lesson may flush a final edit as the old screen closes.
      sync();
      unsubscribe=subscribe('synced',sync);
      const selected=rows.find(r=>r.lesson.id===query.get('lesson'));
      if(selected)requestAnimationFrame(()=>{if(el.isConnected)jump(selected)});
    },
    destroy(){stop();unsubscribe?.()}
  };
}
