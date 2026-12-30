import {startingPoints,lessonsFor,validTopics} from '../content/starters.js';
import {h} from './dom.js';
import {state,save,lessonDone,courseProgress} from './store.js';
import {BOOKS} from './ref.js';
import {openModal} from './ui.js';
import {loadCourse} from '../content/courses/index.js';
import {painting,artOf,artThumb} from './painting.js';
import {ic,inProgress,nextUnit,saved,lessonHref,courseHref,progress,timeLabel} from './school.js';

const stepArt=s=>s?.topic?.steps[0][1]===s.l.id?s.topic.art:artOf(s.c,s.l);
const selected=()=>validTopics(state.guide?.topics);
function keep(topics){
  if(topics.join('.')===selected().join('.'))return;
  state.guide={topics:topics.slice(),t:Date.now()};
  save();
}
function suggestion(courses){
  const match=id=>startingPoints.find(p=>p.after===id)||startingPoints.find(p=>p.steps.some(([c])=>c===id));
  for(const c of [...inProgress(courses),...courses.filter(saved)]){
    const topic=match(c.id);
    if(topic&&!topic.steps.every(([cid,lid])=>lessonDone(cid,lid)))return {topic,why:(saved(c)?'You saved ':'You started ')+c.title};
  }
  if(Object.keys(state.vocabulary||{}).length)return {topic:startingPoints.find(p=>p.id==='words'),why:'You saved a word to study'};
  for(const r of state.history||[]){
    const book=BOOKS[r.b];
    if(!book)continue;
    const topic=startingPoints.find(p=>p.books.includes(book.id));
    if(topic)return {topic,why:'You recently read '+book.name+' '+r.c};
  }
  return null;
}
function picker(topics,update){
  const chosen=topics.slice();
  return openModal((modal,close)=>{
    modal.classList.add('starter-modal');
    const status=h('span',{'aria-live':'polite'});
    const apply=h('button.btn.btn-accent',{onclick:()=>{close();update(chosen.slice())}},'Show my lessons');
    const reset=h('button.starter-clear',{onclick:()=>{chosen.length=0;refresh()}},'Clear');
    const buttons=startingPoints.map(({id,title,question,art})=>h('button.starter-choice',{dataset:{interest:id},'aria-pressed':'false',onclick:()=>{
      const pos=chosen.indexOf(id);
      if(pos>=0)chosen.splice(pos,1);
      else if(chosen.length<3)chosen.push(id);
      else {status.textContent='Remove one to choose another.';return;}
      refresh();
    }},artThumb(art),h('span',h('b',title),h('small',question)),h('i',{'aria-hidden':'true'})));
    function refresh(){
      for(const b of buttons){
        const i=chosen.indexOf(b.dataset.interest);
        b.setAttribute('aria-pressed',String(i!==-1));
        b.querySelector('i').textContent=i===-1?'':String(i+1);
      }
      apply.disabled=!chosen.length;
      reset.disabled=!chosen.length;
      status.textContent=chosen.length+' of 3 selected';
    }
    modal.append(h('header.modal-head',h('div',h('h2','What are you curious about?'),h('p','Pick up to three. We’ll start with your first choice.')),
      h('button.icon-btn',{'aria-label':'Close',onclick:close},ic('x'))),
      h('div.modal-body',buttons),h('div.modal-foot',h('div',status,reset),apply));
    modal.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const list=modal.querySelectorAll('button:not(:disabled)');
      const last=list[list.length-1];
      if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();list[0].focus()}
    });
    refresh();
  },{wide:true,label:'Choose your interests'});
}
function pathHref(path,step,action='continue'){
  const href=lessonHref(step.c,step.l,action);
  return href+(href.includes('?')?'&':'?')+'start='+path.join('.');
}
const resolved=(courses,row)=>{
  const c=courses.find(c=>c.id===row.cid);
  const l=c?.lessons.find(l=>l.id===row.lid);
  return l?{...row,c,l,done:lessonDone(row.cid,row.lid)}:null;
};
function after(courses,steps){
  for(const id of new Set([...steps.map(s=>s.topic.after),...steps.map(s=>s.cid),'whole-story','ancient-eyes','emmaus'])){
    const c=courses.find(c=>c.id===id);
    if(c&&courseProgress(c).pct<100)return c;
  }
  return courses.find(c=>courseProgress(c).pct<100);
}

export function startHere(courses){
  const host=h('section.starters',{'aria-label':'Start here'});
  const launch=h('button.starter-custom',{onclick:()=>{dialog=picker(topics,choose)}});
  const tabs=h('div.starter-topics',{role:'group','aria-label':'Suggested starting points'});
  const layout=h('div.starter-layout');
  const region=h('span.starter-announce',{role:'status'});
  const suggestionNow=suggestion(courses);
  let topics=selected(),art=null,dialog=null,mounted=false;
  if(!topics.length)topics=['begin'];
  function choose(ids){
    if(!ids.length)return;
    topics=ids;keep(topics);
    draw();
    if(mounted){
      art?.mount();
      const trigger=tabs.querySelector('[aria-pressed=true]')||launch;
      trigger.focus({preventScroll:true});
      if(host.getBoundingClientRect().top<50)host.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  const draw=()=>{
    const steps=lessonsFor(topics).map(row=>resolved(courses,row)).filter(Boolean);
    if(!steps.length)return;
    art?.destroy();

    const area=steps[0].topic;
    const options=new Set([...topics,'begin',...(suggestionNow?[suggestionNow.topic.id]:[]),'jesus','stories','pray','words','places','life','symbols']);
    const choices=Array.from(options).map(k=>startingPoints.find(t=>t.id===k));
    tabs.replaceChildren(...choices.slice(0,7).map(p=>h('button',{onclick:()=>choose([p.id]),dataset:{topicId:p.id},
      title:p.question,'aria-pressed':String(topics.includes(p.id))},p.title)));
    launch.replaceChildren(ic('sliders'),selected().length?'Edit interests':'Choose interests');
    const uncompleted=steps.filter(s=>!s.done);
    const next=uncompleted[0];
    const follow=after(courses,steps);
    const current=next||(follow?{c:follow,l:nextUnit(follow)}:steps[0]);
    const {c,l}=current;
    const done=steps.length-uncompleted.length;
    const i=steps.indexOf(current);
    const time=steps.reduce((n,s)=>n+s.l.minutes,0);
    const intro=progress(c).place?.[l.id]>0&&!lessonDone(c.id,l.id);
    const name=topics.length>1?'Your mix':area.title;
    region.textContent=name+'. '+(next?'Up next. ':'Path complete. ')+l.title;
    const hdr=next?(intro?'Continue':'Start here')+' · '+l.minutes+' min':(follow?'Next course':'Review')+' · '+c.level;
    art=painting(stepArt(current),{seed:c.id+l.id,priority:'high'});
    const link=action=>next?pathHref(topics,current,action):lessonHref(c,l,action);
    const summary=next?current.reason:follow?'Your three lessons are complete. Continue with “'+follow.title+'”.':'You finished all available courses. Revisit the experience or pick another interest.';
    const hero=h('article.school-hero.starter-hero',art.el,h('div.school-hero-copy',
      h('div.school-eyebrow',ic(next?'seed':'check'),hdr),
      h('h2',h('a',{href:link('continue')},l.title)),h('p',summary),
      h('div.school-actions',
        h('a.btn.school-primary',{href:link('continue')},intro?'Resume lesson':next?(done?'Next lesson':'Start lesson'):follow?'Continue':'Review lesson'),
        h('a.btn.school-secondary',{href:link('listen')},ic('headphones'),'Narrate'))));
    const journey=h('aside.starter-journey',h('div.starter-head',h('div',h('small',done===steps.length?'Path complete':done?done+' of '+steps.length+' complete':'Your first '+(steps.length===3?'three':steps.length)+' lessons'),
      h('h3',name)),h('span',ic('clock'),timeLabel(time))),
      h('ol',steps.map((step,j)=>h('li',{class:step.done?'done':i===j?'current':''},h('a',{href:pathHref(topics,step),'aria-current':i===j?'step':null},
        h('i',step.done?ic('check'):String(j+1)),artThumb(stepArt(step)),h('div',h('b',step.l.title),
        h('small',step.done?'Complete':(topics.length===1?step.c.title:step.topic.title),' · '+step.l.minutes+' min')))))),
      follow?h('a.starter-after',{href:courseHref(follow)},ic('cap'),h('span',h('small','After this path'),h('b',follow.title))):null);
    layout.replaceChildren(hero,journey);
    const old=host.querySelector('.starter-return');
    old?.remove();
    const active=inProgress(courses)[0];
    let resume=null;
    if(active&&active.id!==c.id){
      const l=nextUnit(active);
      resume=h('a',{href:lessonHref(active,l,'continue')},ic('play'),h('span',h('small','Pick up your course'),h('b',l.title)));
    }
    const tip=suggestionNow&&!topics.includes(suggestionNow.topic.id)?h('button',{onclick:()=>choose([suggestionNow.topic.id])},
      ic('sparkle'),h('span',h('small',suggestionNow.why),h('b','Try “'+suggestionNow.topic.title+'”'))):null;
    if(resume||tip)host.append(h('div.starter-return',resume,tip));
  };
  host.append(h('div.starter-selector',tabs,launch),region,layout);
  draw();
  return {el:host,mount(){mounted=true;art?.mount()},destroy(){mounted=false;art?.destroy();dialog?.close()}};
}

export async function studyPath(query,course,lesson){
  const topics=validTopics(query.get('start')?.split('.'));
  if(!topics.length)return null;
  const rows=lessonsFor(topics);
  const idx=rows.findIndex(r=>r.cid===course.id&&r.lid===lesson.id);
  if(idx<0)return null;
  keep(topics);
  const ids=new Set(rows.flatMap(r=>[r.cid,r.topic.after]));
  const courses=(await Promise.all(Array.from(ids).map(id=>loadCourse(id)))).filter(Boolean);
  const steps=rows.map(row=>resolved(courses,row)).filter(Boolean);
  const current=steps.find(s=>s.cid===course.id&&s.lid===lesson.id);
  const others=steps.filter(s=>s!==current&&!s.done);
  const next=others[0];
  const future=steps.slice(steps.indexOf(current)+1).find(s=>!s.done);
  return {
    index:steps.indexOf(current),count:steps.length,topics,
    nextAudio:future?pathHref(topics,future,'listen'):null,
    suffix:'?start='+topics.join('.'),
    end(){
      const done=lessonDone(course.id,lesson.id);
      let card=null;
      if(next)card=h('a.card.card-hover.ls-next.starter-next',{href:pathHref(topics,next)},
        artThumb(stepArt(next)),h('div',h('small','Next in your path · '+next.l.minutes+' min'),h('b',next.l.title),h('span',next.reason)));
      else{
        const follow=after(courses,steps);
        if(follow)card=h('a.card.card-hover.ls-next.starter-next',{href:courseHref(follow)},artThumb(artOf(follow)),
          h('div',h('small',done?'Path complete · Keep going':'After your path'),h('b',follow.title),h('span',follow.subtitle)));
      }
      return [card,h('a.starter-back',{href:'#/learn?tab=start'},ic('path'),!next&&done?'Try another interest':'My three lessons')];
    }
  };
}
