import {courseSources} from '../content/course-sources.js';
import {careSetting} from '../lib/lesson-care.js';
import {h} from '../lib/dom.js';
import {expandArt} from '../lib/art-lens.js';
import {loadCourse,courseMinutes} from '../content/courses/index.js';
import {lessonDone,courseProgress,state,settings} from '../lib/store.js';
import {artOf,artThumb,painting} from '../lib/painting.js';
import {ic,nextUnit,subject,started,timeLabel,position,lessonHref,pin,onlineFor} from '../lib/school.js';
import {lessonTracks,recordingInfo,fmtTime} from '../lib/audio.js';
import {formatRef} from '../lib/ref.js';

export default async function view({params}){
  const c=await loadCourse(params[0]);
  if(!c)return {el:h('div.school-empty',ic('cap'),h('h3','Course unavailable'),h('a.btn.btn-soft',{href:'#/learn'},'Browse courses')),title:'Classroom'};
  const art=painting(artOf(c));
  const next=nextUnit(c),p=courseProgress(c),begun=started(c);
  const heading=p.pct===100?'Review course':begun?'Continue course':'Start course';
  const hero=h('header.school-hero.course',art.el,h('div.school-hero-copy',
    h('div.school-eyebrow',ic(c.glyph),subject(c),' · ',c.level),
    h('h1',c.title),h('p',c.subtitle),
    h('div.school-actions',
      h('a.btn.school-primary',{href:lessonHref(c,next,'continue')},heading,ic('arrow-r')),
      h('a.btn.school-secondary',{href:lessonHref(c,next,'listen')},ic('headphones'),position(c,next)?'Resume audio':'Narrate'),pin(c,undefined,false)),
    begun?h('div.school-next',p.pct===100?'All lessons complete':'Up next · '+next.title):null));
  const gallery=c.lessons.flatMap(l=>l.blocks).find(b=>b.type==='gallery'&&b.art===artOf(c));
  hero.append(expandArt(artOf(c),{...gallery,title:c.title}));
  const head=h('nav.school-return',{'aria-label':'Course'},h('a',{href:'#/learn'},ic('chev-l'),'Classroom'),
    h('span.spacer'),h('a.school-journal',{href:'#/learn/'+c.id+'/journal'},ic('pen'),'Course journal'),h('a',{href:'#/learn?tab=mine'},ic('bookmark'),'My learning'));
  const durations=[];
  const list=h('ol.school-units',c.lessons.map((l,i)=>{
    const done=lessonDone(c.id,l.id),current=!done&&l.id===next.id;
    const score=state.courses[c.id]?.quiz?.[l.id],audio=position(c,l),time=h('time');
    durations.push({l,time});
    const label=audio?'Resume audio':'Narrate';
    return h('li.school-unit',{class:current?'now':done?'done':''},
      h('a.school-unit-link',{href:lessonHref(c,l,'continue')},
        h('div.school-unit-thumb',artThumb(artOf(c,l)),h('span',done?ic('check'):String(i+1).padStart(2,'0'))),
        h('div.school-unit-copy',h('small','Lesson '+(i+1)+'  ·  '+formatRef(l.keyVerse),
          done?'  ·  Complete':current&&begun?'  ·  Up next':''),
          h('h3',l.title),c.care?.[l.id]?h('span.school-care-tag','Content note · '+c.care[l.id]):null,h('p',l.summary),
          h('div.school-unit-meta',l.minutes+' min study',h('i.sep'),l.blocks.length+' parts',score?h('span','Quiz '+score[0]+' / '+score[1]):null))),
      h('a.school-unit-sound',{href:lessonHref(c,l,'listen'),'aria-label':label+' · '+l.title},
        ic('headphones'),h('span',label),time));
  }));
  const length=h('span');
  const intro=h('section.school-intro',
    h('h2','About the course'),h('p',c.description),
    h('div.school-facts',h('span',ic('clock'),timeLabel(courseMinutes(c))+' of study'),h('span',ic('headphones'),length),
    h('span',ic('cap'),p.done?p.done+' of '+p.total+' lessons complete':p.total+' interactive lessons')),
    h('a.front-more',{href:'#/downloads?course='+c.id},ic('download'),'Save lessons offline'),
    h('h3','What you’ll practice'),h('ul',c.outcomes.map(item=>h('li',ic('check'),item))));
  const el=h('div.school.course-view',{dataset:{color:c.color}},head,hero,
    h('div.school-study',
      h('section.school-unit-list',h('div.school-heading',h('h2','Lessons'),h('p',p.done+' / '+p.total)),careSetting(c),list),
      h('aside',intro,furtherReading(c.id),onlineFor(c))));
  length.textContent='Narrated lessons';
  return {el,title:c.title,mounted(){
    art.mount();
    const voice=settings.lessonVoice==='cedar'?'cedar':'olive';
    Promise.all(durations.map(async ({l,time})=>{
      const data=await recordingInfo(lessonTracks(c.id,l.id,[voice])[0]);
      if(data?.d)time.textContent=fmtTime(data.d);
      return data?.d;
    })).then(times=>{
      if(times.every(Boolean))length.textContent=timeLabel(Math.round(times.reduce((n,s)=>n+s,0)/60))+' of audio · '+(voice==='cedar'?'Cedar':'Olive');
    });
  },destroy(){art.destroy()}};
}

// Keep external reading separate from the locally available lessons.
function furtherReading(id){
  const entry=courseSources[id];
  if(!entry)return null;
  return h('details.school-sources',
    h('summary','Sources and further reading'),
    h('p','Compare the notes with the passage. The writers sometimes disagree. Links open in a new tab.'),
    entry.rows.map(([title,items])=>h('section',h('h4',title),
      items.map(([label,href])=>h('a',{href,target:'_blank',rel:'noopener noreferrer'},label,ic('external'))))));
}
