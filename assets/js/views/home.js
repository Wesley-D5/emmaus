import {showVerses} from '../lib/passage-text.js';
import {renumber} from '../lib/reading-place.js';
import {activePlans} from '../lib/plans.js';
import {planDay,jumpTo} from '../lib/playlist.js';
import {h,plural} from '../lib/dom.js';
import {icon} from '../lib/icons.js';
import {BOOKS,SECTIONS,formatRef,refHref,parseRef} from '../lib/ref.js';
import {getPassage,localId} from '../lib/bible.js';
import {state,lastRead,rememberedVerse,memoryStats,settings,bookReadCount,courseProgress} from '../lib/store.js';
import {animate,onVisible,reduced} from '../lib/motion.js';
import {latestPosition} from '../lib/player.js';
import {fmtTime} from '../lib/audio.js';
import {journeyArt} from '../content/scene-paintings.js';
import {painting,artThumb,artOf} from '../lib/painting.js';
import {ic,courseCard,lessonHref,nextUnit,inProgress} from '../lib/school.js';
import {loadCourse,COURSE_IDS} from '../content/courses/index.js';
import {JOURNEYS} from '../content/atlas/journeys.js';
import {MOMENTS} from '../content/moments.js';

const stories=[
  ['The road to','Emmaus','Luke 24:13–35','Two travelers invite a stranger to stay. What opens their eyes at the table?','road','emmaus'],
  ['The first','light','Genesis 1:1–5','Before there is a sun, a voice speaks into darkness. Listen for the first thing God calls good.','first-light',null],
  ['Across','the sea','Exodus 14:10–31','The people are told to stand firm and then to go forward. Listen for who says each one.','crossing','exodus'],
  ['The edge of','the field','Ruth 2:1–17','Ruth goes looking for grain. The reader overhears a quiet act of kindness.','harvest','ruth'],
  ['A voice in','the storm','Mark 4:35–41','The wind has died down. Why are the people in the boat still afraid?','storm','lake'],
  ['A promise','under the stars','Genesis 15:1–6','A man who longs for a child is invited outside to count the stars.','stars','promise'],
  ['The meal on','the shore','John 21:1–14','After a long night of empty nets, a fire is already burning on the beach.','galilee','signs'],
];
const cap=(label,ico='')=>h('div.front-cap',ico?ic(ico):null,label);
const more=(href,label)=>h('a.front-more',{href},label,ic('arrow-r'));
const heading=(title,link)=>h('header.front-heading',h('h2',title),link);
const localDay=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const nudge=(el,back=false)=>{
  if(!reduced())animate(el,[{opacity:0,transform:'translate3d('+(back?-12:12)+'px,0,0)'},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.18,.8,.25,1)'});
};
function panorama(){
  let index=0,scene=null,mounted=false,entry=null;
  const layer=h('div.front-view');
  const copy=h('div.front-copy',{'aria-live':'polite','aria-atomic':'true'});
  const control=(dir,label)=>h('button.front-turn',{'aria-label':label,onclick:()=>show(index+dir)},ic(dir>0?'chev-r':'chev-l'));
  const dots=stories.map(([a,b],i)=>h('button',{'aria-label':'Show '+a+' '+b,onclick:()=>show(i)},h('span')));
  const pages=h('div.front-pager',{role:'group','aria-label':'Featured stories'},control(-1,'Previous story'),h('div.front-dots',dots),control(1,'Next story'));
  const root=h('section.front-cover',{'aria-roledescription':'carousel','aria-label':'Stories from the Bible'},
    layer,h('div.front-frame.front-cover-inner',copy,pages));
  function show(i){
    const back=i<index;
    index=(i+stories.length)%stories.length;
    const [a,b,ref,blurb,key,map]=stories[index],href=refHref(ref);
    const next=painting(key,{seed:ref});
    const previous=scene;
    scene=next;
    layer.append(next.el);
    if(mounted)next.mount();
    if(previous){
      previous.destroy();
      const wait=next.el.querySelector('img').decode?.();
      const swap=()=>{
        previous.el.remove();
        if(scene===next&&!reduced())animate(next.el,[{opacity:.68},{opacity:1}],{duration:410});
      };
      if(wait)wait.then(swap,swap);else swap();
    }
    const inner=h('div',cap(formatRef(ref),'book'),
      h('h1',a,' ',h('em',b)),h('p',blurb),
      h('div.front-actions',
        h('a.btn.school-primary',{href},ic('book'),'Read the story'),
        h('a.btn.school-secondary',{href:href+'?listen=1&range=1'},ic('headphones'),'Narrate'),
        map?h('a.front-locate',{href:'#/atlas?journey='+map,'aria-label':'Open this journey in the atlas',title:'See the journey'},ic('map'),h('span','Journey')):null));
    copy.replaceChildren(inner);
    if(previous)nudge(inner,back);
    dots.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  show(0);
  root.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();e.stopPropagation();show(index+(e.key==='ArrowRight'?1:-1));
      if(e.target.closest('.front-dots'))dots[index].focus({preventScroll:true});
    }
  });
  root.addEventListener('touchstart',e=>{entry=e.touches.length===1&&!e.target.closest('button,a')?e.touches[0]:null},{passive:true});
  root.addEventListener('touchend',e=>{
    if(!entry||!e.changedTouches.length)return;
    const dx=e.changedTouches[0].clientX-entry.clientX,dy=e.changedTouches[0].clientY-entry.clientY;
    if(Math.abs(dx)>54&&Math.abs(dy)<Math.abs(dx)*.6)show(index+(dx<0?1:-1));
    entry=null;
  },{passive:true});
  return {el:root,mount(){mounted=true;scene.mount()},destroy(){scene?.destroy()}};
}
function todaysReading(){
  const line=h('blockquote'),title=h('h3'),hint=h('div.front-hint',{hidden:true});
  const opening=more('#/read','Open chapter');
  const change=h('button.front-switch',{'aria-label':'Another passage',title:'Another passage',onclick:()=>show(n+1)},ic('refresh'));
  const sound=h('a.front-hear',{'aria-label':'Narrate this passage'},ic('headphones'),'Narrate');
  const where=h('a.front-where');
  const reveal=h('button.front-peek',{'aria-expanded':'false',onclick:()=>{
    hint.hidden=!hint.hidden;
    reveal.setAttribute('aria-expanded',String(!hint.hidden));
    reveal.replaceChildren(ic('bulb'),hint.hidden?'Show a clue':'Hide clue');
    if(!hint.hidden)nudge(hint);
  }},ic('bulb'),'Show a clue');
  const top=cap('A question for today','sun');
  const card=h('section.front-prompt',h('div.front-mini-head',top,change),title,line,where,
    hint,h('div.front-prompts',reveal,sound,opening));
  const day=localDay()%MOMENTS.length;
  let n=day,version=0;
  async function show(i) {
    const request=++version;
    n=i%MOMENTS.length;
    const [ref,question,clue]=MOMENTS[n],tr=localId();
    const href=refHref(ref);
    opening.href=where.href=href;
    sound.href=href+'?listen=1&range=1';
    where.textContent=formatRef(ref)+' · '+tr;
    top.replaceChildren(ic('sun'),n===day?'A question for today':'Read closely');
    hint.textContent=clue;hint.hidden=true;
    reveal.setAttribute('aria-expanded','false');
    reveal.replaceChildren(ic('bulb'),'Show a clue');
    title.textContent=question;
    line.textContent='';line.setAttribute('aria-busy','true');
    try{
      const words=await getPassage(ref,tr);
      if(request!==version)return;
      showVerses(line,words,tr,'Open the chapter to read this passage in context.');
    }catch{if(request===version)line.textContent='This passage is unavailable offline. Open it once while connected.'}
    if(request===version)line.removeAttribute('aria-busy');
  }
  return {el:card,mount:()=>show(n),destroy(){version++}};
}
function journeyCard(day){
  const list=['macedonia','lake','exile','ruth','rome','emmaus','exodus','promise','jacob','paul','elijah','crossing','jonah','child','witnesses','letters'];
  const chosen=JOURNEYS.find(j=>j.id===list[day%list.length])||JOURNEYS[0];
  const map='#/atlas?journey='+chosen.id;
  return h('article.front-journey',artThumb(journeyArt(chosen)),
    h('div',cap('Atlas · '+chosen.stops.length+' stops','map'),h('h3',chosen.title),h('p',chosen.question),
      h('div.front-route-cta',h('a.front-map',{href:map},'Explore route',ic('arrow-r')),
      h('a.front-hear',{href:map+'&listen=1'},ic('headphones'),'Narrate'))));
}
const shortcut=(ico,over,title,href,color='gold')=>h('a.front-start',{href,dataset:{color}},
  h('span.front-start-symbol',ic(ico)),h('div',h('small',over),h('b',title)),ic('chev-r'));
function safeResume(x){
  if(!x||typeof x.href!=='string'||!/^#\/(?:read|learn|atlas|gallery)(?:\/|\?)/.test(x.href))return null;
  return x.href+(x.href.includes('?')?'&':'?')+'listen='+(x.category==='bible'?'1':'resume');
}
function nextReading(){
  const active=activePlans()[0];
  if(!active)return null;
  const {plan,day,days,next,n}=active;
  const queue=planDay(plan,day,next);
  const destination='#/plans/'+plan.id;
  const at=Math.max(0,next.findIndex(r=>!(active.st.seen||state.read)[r.b+'.'+r.c]));
  const title=plan.lessons?.[day]?.[1]||formatRef(next[at]);
  return h('section.rp-home',
    h('a',{href:destination},ic('path'),h('div',h('small',plan.title+' · Day '+(day+1)+' of '+days.length),h('b',title))),
    h('a',{href:jumpTo(queue,at)},ic('headphones'),'Narrate'),
    h('a',{href:refHref(next[at])},ic('book'),'Read'));
}
function shortcuts(){
  const last=lastRead(),cards=memoryStats();
  const list=h('div.front-quick');
  const audio=['bible','lesson','journey','gallery'].map(latestPosition).filter(safeResume).sort((a,b)=>b.t-a.t)[0];
  const ref=last&&BOOKS[last.b]?.v[last.c-1]?{b:last.b,c:last.c,ce:last.c,v:null,ve:null}:null;
  const saved=rememberedVerse(last);
  const v=saved&&renumber(saved.b,saved.c,saved.v,saved.tr,localId());
  const reference=ref&&v>1?{...ref,v,ve:v}:ref;
  const read=ref?shortcut('book','Continue reading · '+localId(),formatRef(reference),refHref(ref)+(v>1?'?resume=1':'')):
    shortcut('book','Open the Bible','Start in Genesis','#/read/gen/1');
  if(ref&&v>1){
    const percent=Math.min(100,100*v/BOOKS[ref.b].v[ref.c-1]);
    read.classList.add('has-place');
    read.style.setProperty('--at',percent+'%');
    read.title='Resume '+formatRef(reference);
  }
  const listen=audio?shortcut('headphones','Resume · '+fmtTime(audio.pos)+' / '+fmtTime(audio.duration),audio.title,safeResume(audio),'teal'):
    shortcut('headphones','Voices','Choose a narrator','#/listen','teal');
  const study=shortcut('cap',COURSE_IDS.length+' courses','Browse classes','#/learn','sky');
  const savedIds=COURSE_IDS.filter(id=>state.courses[id]?.last);
  if(savedIds.length)Promise.all(savedIds.map(loadCourse)).then(cs=>{
    const c=inProgress(cs.filter(Boolean))[0];
    if(!c)return;
    const lesson=nextUnit(c),number=c.lessons.indexOf(lesson)+1;
    const resume=shortcut('cap','Continue · Lesson '+number,lesson.title,lessonHref(c,lesson,'continue'),'sky');
    resume.title=c.title;
    resume.setAttribute('aria-label','Continue · Lesson '+number+' · '+lesson.title+' · '+c.title);
    study.replaceWith(resume);
  });
  list.append(read,listen,study,cards.due?shortcut('seed','Memory cards',plural(cards.due,'card')+' due','#/cards','olive'):
    shortcut('target','Five questions a day','Try a challenge','#/practice','olive'));
  return list;
}
// Genesis 1:1, word by word (from the bundled interlinear data).
const DEMO = [
  ['בְּרֵאשִׁית', 'bereshit', 'In the beginning', 'H7225G'], ['בָּרָא', 'bara', 'created', 'H1254A'], ['אֱלֹהִים', 'elohim', 'God', 'H0430G'],
  ['אֵת', 'et', '(object marker)', 'H0853'], ['הַשָּׁמַיִם', 'hashamayim', 'the heavens', 'H8064'], ['וְאֵת', "ve'et", 'and', 'H0853'], ['הָאָרֶץ', "ha'aretz", 'the earth', 'H0776G'],
];

function shelf(){
  let chosen=-1;
  const status=h('span.front-shelf-label');
  const navigate=h('a.front-shelf-link');
  const rows=h('div.front-spines',{'aria-label':'Bible books'});
  const color=n=>SECTIONS[BOOKS[n].sec].color;
  const legend=h('div.front-colors',Object.entries(SECTIONS).map(([id,entry])=>h('button',{dataset:{color:entry.color},onclick:()=>show(BOOKS.findIndex(b=>b.sec===id))},h('i'),entry.name)));
  const choose=h('select',{'aria-label':'Choose a Bible book',onchange:e=>show(+e.target.value)},BOOKS.map((b,n)=>h('option',{value:n,text:b.name})));
  const buttons=BOOKS.map((book,n)=>{
    const btn=h('button.front-spine',{title:book.name,'aria-label':book.name,
      style:{'--height':(12+88*Math.sqrt(book.v.length/150))+'%'},dataset:{color:color(n)},onclick:()=>show(n),
      onkeydown:e=>{
        if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
          e.stopPropagation();e.preventDefault();
          const i=e.key==='Home'?0:e.key==='End'?BOOKS.length-1:(n+BOOKS.length+(e.key==='ArrowRight'?1:-1))%BOOKS.length;
          show(i);buttons[i].focus({preventScroll:true});
        }
      }},h('span'));
    return btn;
  });
  rows.append(...buttons);
  function show(n){
    const book=BOOKS[n];
    if(!book)return;
    chosen=n;
    buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===n));b.tabIndex=n===i?0:-1});
    choose.value=String(n);
    const read=bookReadCount(n,book.v.length);
    navigate.href='#/library/'+book.id;
    navigate.replaceChildren('Study '+book.name,ic('arrow-r'));
    status.textContent=SECTIONS[book.sec].name+' · '+plural(book.v.length,'chapter')+(read?' · '+read+' read':'');
    status.dataset.color=color(n);
  }
  show(lastRead()?.b||0);
  return h('section.front-shelf',heading('Browse all 66 books',more('#/library','Library')),
    h('div.front-bindery',h('div.front-book-picker',choose,status,navigate),rows,legend));
}
function featuredClasses(){
  const row=h('div.front-courses');
  const roll=COURSE_IDS.filter(id=>!['whole-story','ruth','exodus'].includes(id));
  const active=COURSE_IDS.filter(id=>state.courses[id]?.last).sort((a,b)=>state.courses[b].t-state.courses[a].t);
  const visible=()=>innerWidth<700?2:innerWidth<1120?2:innerWidth<1520?3:innerWidth<2070?4:innerWidth<2870?5:6;
  const ids=[...new Set([active[0],...['whole-story','exodus','ruth'],...roll.slice(localDay()%roll.length),...roll])].filter(Boolean);
  let count=0,alive=true;
  async function fill(){
    const next=visible();
    if(next===count)return;
    count=next;
    const courses=(await Promise.all(ids.slice(0,next).map(loadCourse))).filter(Boolean);
    if(!alive||count!==next)return;
    row.replaceChildren(...courses.map(c=>courseCard(c)));
    row.style.setProperty('--front-count',courses.length||1);
  }
  return {el:h('section.front-learn',heading('In the classroom',more('#/learn','All courses')),row),
    mount(){fill();addEventListener('resize',fill)},destroy(){alive=false;removeEventListener('resize',fill)}};
}
function tools(){
  let arcs=null,unwatch=null,gone=false;
  const graph=h('canvas',{'aria-label':'Links across the chapters of the Bible'});
  const link=h('a.front-links',{href:'#/explore'},cap('Cross-references','compass'),h('h3','Follow a connection'),graph,
    h('div.front-links-labels',h('span','Genesis'),h('span','Psalms'),h('span','Revelation')),h('span.front-more','Explore the connections',ic('arrow-r')));
  const terms=h('div.front-hebrew',{dir:'rtl'},DEMO.map(([form,sound,meaning,id])=>h('a',{dir:'ltr',href:'#/word/'+id+'?ref=Genesis+1%3A1'},
    h('span',{lang:'he',dir:'rtl'},form),h('em',sound),h('small',meaning))));
  const card=h('div.front-words',cap('Word study','lang'),h('h3','Genesis 1:1 in Hebrew'),h('p','Read from right to left. Choose a word to find it elsewhere in the Bible.'),terms,more('#/read/gen/1/1','Study the verse'));
  const el=h('section.front-tools',card,link);
  return {el,mount(){
    unwatch=onVisible(link,async()=>{
      const {createArcMap}=await import('../lib/arcs.js');
      if(!gone)arcs=createArcMap(graph,{compact:true});
    },{threshold:.1});
  },destroy(){gone=true;arcs?.destroy();unwatch?.()}};
}
export default function home(){
  const cover=panorama(),today=todaysReading(),library=featuredClasses(),study=tools();
  const shortcuts2=[
    ['path','Reading plans','#/plans'],['headphones','Audio library','#/listen'],['seed','Memory cards','#/cards'],
    ['note','My notes','#/notes'],['bookmark','My learning','#/learn?tab=mine'],['external','BibleProject','#/learn?tab=online']];
  const links=h('nav.front-paths',{'aria-label':'My tools'},shortcuts2.map(([name,label,href])=>h('a',{href},ic(name),label)));
  const front=h('div.front-page',
    cover.el,
    h('div.front-frame.front-body',
      shortcuts(),nextReading(),
      h('div.front-duet',today.el,journeyCard(localDay())),
      library.el,links,study.el,shelf(),
      h('footer.front-footer',h('a',{href:'#/about'},'About Emmaus & credits'),h('span.spacer'),
        h('a',{href:'#/settings'},'Reading settings',ic('sliders')))));
  const parts=[cover,today,library,study];
  return {el:front,mounted(){parts.forEach(p=>p.mount())},destroy(){parts.forEach(p=>p.destroy())}};
}
