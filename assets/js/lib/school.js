import {h} from './dom.js';
import {icon} from './icons.js';
import {state,courseProgress,lessonDone,saveCourse} from './store.js';
import {resumePosition} from './player.js';
import {artOf,artThumb} from './painting.js';
import {courseMinutes} from '../content/courses/index.js';
import {formatRef,bookIndex} from './ref.js';
import {ONLINE_CLASSES,bookResources} from '../content/resources.js';
import {toast} from './ui.js';

const groups={
  'How to read':['whole-story','ancient-eyes','poets-craft','words','read-greek','read-hebrew','parable-lab','witness','interpret'],
  'Old Testament':['beginnings','ruth','jonah','exodus','numbers','esther','jacob','joseph','elijah','david','daniel','isaiah','jeremiah','amos','judges','ezekiel','samuel','nehemiah','torah','kings','minor-prophets'],
  'New Testament':['four-portraits','sermon','parables','acts','women-acts','tables','john','mark','luke','emmaus','james','revelation','corinth','galatians','ephesians','philemon','romans','hebrews','peter','paul','philippians','passion','advent'],
  'Poetry & wisdom':['psalms','wisdom','ecclesiastes','job','songs','lament'],
  'Themes':['heaven-and-earth','promised-king','covenant','exile-and-home','water','sabbath','justice','holy-spirit','prayer','garden','temple']
};
export const subjects=Object.keys(groups);
export const subject=c=>c.subject||subjects.find(key=>groups[key].includes(c.id))||'Themes';
export const ic=name=>h('i',{'aria-hidden':'true',html:icon(name)});
export const courseHref=c=>'#/learn/'+c.id;
export const progress=c=>state.courses[c.id]||{};
export const saved=c=>!!progress(c).pinned;
export const timeLabel=m=>m>=60?Math.floor(m/60)+' hr'+(m%60?' '+m%60+' min':''):m+' min';
export const position=(c,l)=>resumePosition('lessons/'+c.id+'/'+l.id);
export function nextUnit(c){
  const p=progress(c);
  return c.lessons.find(l=>l.id===p.last&&!lessonDone(c.id,l.id)) ||
    c.lessons.find(l=>!lessonDone(c.id,l.id)) || c.lessons[0];
}
export const started=c=>!!progress(c).last||courseProgress(c).done>0;
export const inProgress=courses=>courses.filter(c=>started(c)&&courseProgress(c).pct<100).sort((a,b)=>(progress(b).t||0)-(progress(a).t||0));
export function lessonHref(c,l=nextUnit(c),action=''){
  const path=courseHref(c)+'/'+l.id,place=progress(c).place?.[l.id];
  if(action==='listen')return path+'?listen='+(position(c,l)?'resume':'1');
  if(action==='continue'&&place>0&&!lessonDone(c.id,l.id))return path+'?section='+(place+1);
  return path;
}
export function pin(c,after=()=>{},compact=true){
  const button=h('button.school-pin',{class:compact?'':'full',onclick:()=>{
    const on=saveCourse(c.id);
    paint(on);after(on);
    toast(on?'Course saved to My learning':'Course removed from saved',on?'bookmark':'check');
  }});
  function paint(on){
    const label=(on?'Remove from saved':'Save course')+' · '+c.title;
    button.setAttribute('aria-label',label);button.title=label;
    button.setAttribute('aria-pressed',String(on));
    button.replaceChildren(ic('bookmark'));
    if(!compact)button.append(on?'Saved':'Save');
  }
  paint(saved(c));
  return button;
}

export function courseCard(c,{afterSave,index=0}={}){
  const p=courseProgress(c);
  return h('article.school-tile',{dataset:{color:c.color},style:{'--n':Math.min(index,9)}},
    h('a.school-tile-link',{href:courseHref(c)},h('div.school-tile-art',artThumb(artOf(c)),h('span',c.level)),
      h('div.school-tile-copy',
        h('div.school-tile-topic',subject(c)),h('h3',c.title),h('p',c.subtitle),
        h('div.school-tile-meta',ic('cap'),p.total+' lessons',h('i.sep'),timeLabel(courseMinutes(c)),h('span.spacer'),ic('headphones'),h('span','Audio'))),
      p.done?h('div.school-tile-status',h('div',h('i',{style:{width:p.pct+'%'}})),p.pct===100?'Complete':p.done+' / '+p.total):null),
    pin(c,afterSave));
}

export function classMatches(c,terms){
  const match=part=>terms.every(s=>part.includes(s));
  const desc=[c.title,c.subtitle,c.description,subject(c),c.level,...c.outcomes].join(' ').toLowerCase();
  const whole=match(desc);
  const found=terms.length?c.lessons.filter(l=>match([l.title,l.summary,l.keyVerse,formatRef(l.keyVerse),
    ...l.blocks.flatMap(b=>[b.title,b.ref,b.strong,b.html,b.intro,b.prompt,b.note,b.task])].filter(Boolean).join(' ').replace(/<[^>]+>/g,' ').toLowerCase())):[];
  return {c,whole,found};
}
export const external=(href,label,topic='')=>h('a.school-out',{href,target:'_blank',rel:'noopener noreferrer'},
  h('div',topic?h('small',topic):null,h('b',label)),ic('external'));
export function onlineFor(c){
  const matches=ONLINE_CLASSES.filter(x=>x.course===c.id);
  let items=matches.map(r=>external(r.href,r.title,'Classroom'));
  const primary=c.book||({jonah:'jon',ruth:'rut',sermon:'mat',beginnings:'gen',exodus:'exo',acts:'act',james:'jas',revelation:'rev'})[c.id];
  if(primary)items.push(...bookResources(bookIndex(primary)).map(r=>external(r.href,r.title,c.title)));
  if(!items.length)items=[external('https://bibleproject.com/videos/collections/how-to-read-the-bible/','How to read the Bible','Video series')];
  return h('section.school-more',h('h3','Explore on BibleProject'),h('p','Free resources open in a new tab.'),items);
}

const paths=[
  ['start','Read a story closely','Learn the shape of the Bible, then practice with one short book.','road',['whole-story','ancient-eyes','ruth']],
  ['land','From a garden to a people','Follow the promises that hold the early books together.','first-light',['beginnings','covenant','jacob','joseph','exodus','heaven-and-earth']],
  ['jesus','Listen to Jesus','Move from the Gospel portraits to a hillside, a dinner table and a road.','galilee',['four-portraits','sermon','parables','tables','emmaus']],
  ['encounters','People who surprised a king','See a family, a court and a prophet from the edge of the room.','palace',['joseph','david','elijah','esther','daniel']],
  ['prayers','Find words for prayer','Move from the songs of Israel to the prayers of Jesus and the first churches.','lyre',['psalms','prayer','philippians']],
  ['witnesses','Meet the witnesses','Follow a fisherman, a family at Bethany and the people who see an empty tomb.','breakfast',['peter','john','passion','emmaus']],
  ['craft','Learn the writer’s craft','Follow one word, hear a poem, and spot the art of a short story.','scroll',['words','poets-craft','psalms','jonah']],
  ['home','When a home is lost','Read about displacement and the hope of a new beginning.','exile',['ruth','exile-and-home','esther','daniel','promised-king']],
  ['door','Who gets a place at the table?','Follow a meal from the house of a tax collector to a divided church and a letter about an enslaved man.','gate',['tables','galatians','corinth','philemon','ephesians']],
  ['church','Across the Mediterranean','Read a journey, a letter and a vision from an island.','harbor',['acts','corinth','philippians','ephesians','romans','james','revelation']],
];
export function learningPaths(courses){
  return paths.map(([id,title,intro,art,ids])=>({id,title,intro,art,items:ids.map(i=>courses.find(c=>c.id===i)).filter(Boolean)})).filter(g=>g.items.length>=2);
}
