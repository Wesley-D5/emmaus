import {faithShelf} from '../lib/traditions.js';
import {studyUrl} from '../lib/study-url.js';
import {h,plural} from '../lib/dom.js';
import {BOOKS,bookIndex,formatRef} from '../lib/ref.js';
import {loadAllCourses, courseMinutes} from '../content/courses/index.js';
import {courseProgress,state} from '../lib/store.js';
import {artOf,artThumb,painting} from '../lib/painting.js';
import {CLASSROOM,ONLINE_CLASSES,bookResources,SERIES} from '../content/resources.js';
import {ic,courseHref,lessonHref,subject,subjects,nextUnit,inProgress,saved,courseCard,learningPaths,classMatches,external,timeLabel} from '../lib/school.js';

import {startHere} from '../lib/start-here.js';
const tabs=[['start','Start here','Start here'],['courses','Courses'],['mine','My learning','Mine'],['paths','Learning paths','Paths'],['faiths','Faiths & traditions','Faiths'],['online','BibleProject']];
const tokens=t=>t.trim().toLowerCase().split(/\s+/).filter(Boolean);
const search=(label,value='')=>h('input',{type:'search',placeholder:label,'aria-label':label,value,autocomplete:'off',spellcheck:'false',maxlength:150});
const select=(name,values,chosen)=>h('select',{'aria-label':name},values.map(([key,label])=>h('option',{value:key,selected:chosen===key},label)));
const grid=(items,afterSave)=>h('div.school-grid',items.map((c,index)=>courseCard(c,{index,afterSave})));
const empty=(heading,copy,action=null)=>h('div.school-empty',ic('bookmark'),h('h3',heading),h('p',copy),action);
const header=(title,copy)=>h('div.school-heading',h('h2',title),copy&&h('p',copy));
const addr=(key,extra={})=>{
  const query=new URLSearchParams({tab:key});
  for(const [k,v] of Object.entries(extra))if(v)query.set(k,v);
  return '#/learn'+(query.size?'?'+query:'');
};
function spotlight(c,resuming=false){
  const l=nextUnit(c),p=courseProgress(c);
  const art=painting(artOf(c,resuming?l:null));
  const link=courseHref(c);
  return {
    art,
    el:h('article.school-hero.featured',art.el,h('div.school-hero-copy',
      h('div.school-eyebrow',ic(resuming?'play':'seed'),resuming?'Continue · Lesson '+(c.lessons.indexOf(l)+1)+' of '+p.total:'Featured course'),
      h('h2',h('a',{href:link},resuming?l.title:c.title)),
      h('p',resuming?c.title:c.subtitle),
      h('div.school-actions',
        h('a.btn.school-primary',{href:resuming?lessonHref(c,l,'continue'):link},resuming?'Continue learning':'Explore course',ic('arrow-r')),
        h('a.btn.school-secondary',{href:lessonHref(c,l,'listen')},ic('headphones'),'Narrate')),
    )),
  };
}
function catalog(courses,q){
  const query=search('Search courses and lessons',q.get('q')||'');
  const categories=subjects.filter(s=>courses.some(c=>subject(c)===s));
  let group=categories.includes(q.get('topic'))?q.get('topic'):'';
  const filters=h('div.school-topics',{'aria-label':'Subject',role:'group'});
  const levels=select('Course level',[['','All levels'],...['Foundations','Intermediate','Deep Dive'].map(s=>[s,s])],q.get('level')||'');
  const topic=select('Subject',[['','All subjects'],...categories.map(s=>[s,s])],group);
  topic.classList.add('school-topic-pick');
  topic.addEventListener('change',()=>{group=topic.value;refresh()});
  const results=h('div.school-results'), count=h('span.school-count',{'aria-live':'polite',role:'status'});
  const reset=h('button.school-reset',{onclick:()=>{query.value='';group='';levels.value='';refresh();query.focus()}},ic('x'),'Clear filters');
  const box=h('section.school-catalog',h('div.school-queries',
    h('div.school-inline',h('label.school-search',ic('search'),query),topic,levels),filters),
    h('div.school-stats',count,h('span.spacer'),reset),results);
  for(const s of ['',...categories]){
    filters.append(h('button',{onclick:()=>{group=s;refresh()},dataset:{topic:s}},s||'All subjects'));
  }
  function refresh(write=true){
    const words=tokens(query.value);
    topic.value=group;
    filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===group)));
    reset.hidden=!words.length&&!levels.value&&!group;
    const entries=courses.filter(c=>(!group||subject(c)===group)&&(!levels.value||levels.value===c.level))
      .map(c=>classMatches(c,words)).filter(r=>r.whole||r.found.length);
    const lessons=entries.flatMap(({c,found})=>found.map(l=>[c,l]));
    const total=entries.reduce((n,{c})=>n+c.lessons.length,0);
    count.textContent=plural(entries.length,'course')+'  ·  '+(words.length?plural(lessons.length,'matching lesson'):plural(total,'lesson'));
    if(!entries.length)results.replaceChildren(empty('No courses found','Try a shorter phrase or widen your filters.'));
    else{
      const links=lessons.length?h('section.school-hits',h('h3','Go straight to a lesson'),h('div',lessons.map(([c,l])=>h('a',{href:lessonHref(c,l)},
        artThumb(artOf(c,l)),h('span',h('small',c.title),h('b',l.title),h('small',formatRef(l.keyVerse))),ic('chev-r'))))):null;
      results.replaceChildren(...[links,grid(entries.map(r=>r.c))].filter(Boolean));
    }
    if(write)studyUrl(addr('courses',{q:query.value,topic:group,level:levels.value}));
  }
  query.addEventListener('input',()=>refresh());
  levels.addEventListener('change',()=>refresh());
  refresh(false);
  return box;
}
function personal(courses){
  const box=h('section.school-personal');
  function draw(){
    const active=inProgress(courses), keep=courses.filter(saved), done=courses.filter(c=>courseProgress(c).pct===100);
    const part=(label,list)=>list.length?h('div',header(label,plural(list.length,'course')),grid(list,draw)):null;
    const units=courses.reduce((n,c)=>n+courseProgress(c).done,0);
    const time=courses.reduce((n,c)=>n+c.lessons.filter(l=>state.courses[c.id]?.done?.[l.id]).reduce((s,l)=>s+l.minutes,0),0);
    const stats=units?h('div.school-achieved',ic('check'),plural(units,'completed lesson'),' · ',timeLabel(time)+' of study'):null;
    box.replaceChildren(...[stats,part('In progress',active),part('Saved courses',keep),part('Completed',done)].filter(Boolean));
    if(!box.childElementCount)box.append(empty('A shelf for your studies','Start a lesson or use the bookmark on a course to keep it here.',
      h('a.btn.btn-accent',{href:addr('courses')},'Browse courses',ic('arrow-r'))));
  }
  draw();
  return box;
}
function paths(courses){
  return h('section.school-paths',header('Learning paths','Follow a sequence at your own pace. Each step is a complete course.'),
    h('div.school-tracks',learningPaths(courses).map(({items,title,intro,art})=>{
      const done=items.filter(c=>courseProgress(c).pct===100).length;
      return h('article.school-track',h('div.school-track-top',artThumb(art),h('div',h('small',items.length+' courses · '+timeLabel(items.reduce((n,c)=>n+courseMinutes(c),0))),h('h3',title))),
        h('p',intro),h('ol',items.map((c,i)=>h('li',h('a',{href:courseHref(c)},
          h('i',{class:courseProgress(c).pct===100?'complete':''},courseProgress(c).pct===100?ic('check'):i+1),h('b',c.title),ic('chev-r'))))),
        done>0?h('small',done===items.length?'Path complete':done+' courses complete'):null);
    })));
}
export function online(q){
  const i=bookIndex(q.get('book')||state.history[0]?.b||0);
  const books=select('Book of the Bible',BOOKS.map(b=>[b.id,b.name]),BOOKS[i]?.id||'gen');
  const videos=h('div.school-book-links');
  const fill=()=>{
    const b=bookIndex(books.value);
    videos.replaceChildren(...bookResources(b).map(r=>external(r.href,r.title,BOOKS[b].name)));
  };
  books.addEventListener('change',()=>{fill();studyUrl(addr('online',{book:books.value}))});
  fill();
  const query=search('Find a BibleProject class');
  const list=h('div.school-out-list');
  const filter=()=>{
    const r=ONLINE_CLASSES.filter(c=>tokens(query.value).every(s=>(c.title+' '+c.topic).toLowerCase().includes(s)));
    list.replaceChildren(...r.map(c=>external(c.href,c.title,c.topic)));
    if(!r.length)list.append(h('p','No matching class. Try another book or topic.'));
  };
  query.addEventListener('input',filter);filter();
  return h('section.school-online',header('Explore BibleProject','Free classes, illustrated overviews and study guides open on BibleProject in a new tab. Their site may ask you to sign in.'),
    h('div.school-resources',h('div',h('div.school-online-head',h('h3','Classroom'),h('label.school-search',ic('search'),query)),
      list,external(CLASSROOM,'All classes and new releases')),
    h('aside',h('h3','Book by book'),books,videos,h('h3','Video series'),SERIES.map(([name,href])=>external(href,name)))));
}
export default async function view({query}){
  const courses=query.get('tab')==='faiths'?[]:await loadAllCourses();
  const tab=tabs.some(([k])=>k===query.get('tab'))?query.get('tab'):query.has('q')||query.has('topic')||query.has('level')?'courses':'start';
  const guide=tab==='start'&&courses.length?startHere(courses):null;
  const active=inProgress(courses);
  const feature=tab==='courses'&&courses.length?spotlight(active[0]||courses.find(c=>c.id==='ruth')||courses[0],!!active.length):null;
  const head=h('header.school-head',h('h1','Classroom'),h('nav',{'aria-label':'Classroom'},tabs.map(([key,label,short])=>h('a',{href:addr(key),'aria-current':tab===key?'page':null},short?[h('span.large-label',label),h('span.phone-label',short)]:label,tab===key?h('i.school-underline',{'aria-hidden':'true'}):null))));
  const content=tab==='faiths'?faithShelf(query):tab==='mine'?personal(courses):tab==='paths'?paths(courses):tab==='online'?online(query):catalog(courses,query);
  const el=h('div.school',head,feature?.el,guide?.el,guide?h('h2.starter-more','All courses'):null,courses.length||tab==='online'||tab==='faiths'?content:empty('Courses unavailable','Check that the course files are available, then reopen Learn.'));
  return {el,title:tab==='faiths'?(el.querySelector('.fa-feature h2')?.textContent||'Faiths & traditions'):'Classroom',mounted(){guide?.mount();feature?.art.mount();const nav=head.querySelector('nav'),here=nav.querySelector('[aria-current]');
    nav.scrollLeft=Math.max(0,here.offsetLeft-nav.clientWidth+here.clientWidth+14);
  },destroy(){guide?.destroy();feature?.art.destroy()}};
}
