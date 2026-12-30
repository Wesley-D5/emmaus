// Full chapters belong to a day. A submitted day always has its own play
// sequence, even when it jumps across a book boundary or returns to a Psalm.
import {h,plural,clamp} from '../lib/dom.js';
import {BOOKS,CHAPTERS,formatRef,refHref,parseRef,chapIndex} from '../lib/ref.js';
import {state,settings,startPlan,leavePlan,togglePlanDay,save,planState} from '../lib/store.js';
import {openModal,ring,toast} from '../lib/ui.js';
import {artThumb,painting} from '../lib/painting.js';
import {storyTitle,storyArt} from '../lib/story-art.js';
import {reduced,burstFrom} from '../lib/motion.js';
import {ic} from '../lib/school.js';
import {planDay,jumpTo} from '../lib/playlist.js';
import {PLANS,daysOf,planList,activePlans,statusOf,divided,seen} from '../lib/plans.js';
export {PLANS};

const root='#/plans',url=p=>root+'/'+p.id;
const LINES=28;
const ref=r=>formatRef({b:r.b,c:r.c,ce:r.c});
const target=r=>refHref({b:r.b,c:r.c,ce:r.c});
const minutes=items=>Math.max(1,Math.round(items.reduce((n,v)=>n+(v.n||BOOKS[v.b]?.v[v.c-1]||0),0)/8));
const artOf=(plan,chapter)=>plan.art||(chapter&&storyArt(chapter.b,chapter.c))||'scrolls';
const routine=(p,idx,items)=>{
  const group=planDay(p,idx,items);
  const pos=planState(p.id);
  const from=pos&&!pos.done[idx]?Math.max(0,items.findIndex(r=>!seen(pos,r))):0;
  return {hear:jumpTo(group,from,settings.translation),read:target(items[from])};
};
function overview(p){
  const days=daysOf(p),n=days.length;
  return plural(n,'day')+' · About '+Math.max(1,Math.round(days.reduce((s,d)=>s+minutes(d),0)/n))+' min a day';
}
function create(){
  openModal((modal,close)=>{
    const first=h('input.ps-input',{'aria-label':'First chapter',value:'John 1',required:true,autocomplete:'off'});
    const last=h('input.ps-input',{'aria-label':'Last chapter',value:'John 21',required:true,autocomplete:'off'});
    const name=h('input.ps-input',{placeholder:'Name this plan',maxlength:88,'aria-label':'Plan name',autocomplete:'off'});
    const letter=h('output');
    const slider=h('input',{type:'range',min:1,max:21,value:7,'aria-label':'Days'});
    const total=h('input.rp-count',{type:'number',min:1,max:21,value:7,inputmode:'numeric','aria-label':'Number of days'});
    const preview=h('div.rp-outline',{'aria-live':'polite'});
    const start=h('button.btn.btn-accent',{type:'submit'},ic('plus'),'Save plan');
    let draft=null;
    function refresh(event){
      const from=parseRef(first.value),to=parseRef(last.value);
      const a=from?chapIndex(from.b,from.c):-1,z=to?chapIndex(to.b,to.ce):-1;
      const fail=reason=>{draft=null;preview.textContent=reason;slider.disabled=start.disabled=true;letter.textContent='';};
      if(!from||!to||from.v||to.v||from.c!==from.ce||to.c!==to.ce)return fail('Enter a book and chapter in both fields. For a one-chapter book, enter just its name.');
      if(z<a)return fail('Choose a last chapter at or after your first one.');
      const max=z-a+1;
      slider.disabled=start.disabled=false;
      total.max=slider.max=max;
      if(event?.target===total){
        if(!total.value||!Number.isInteger(+total.value)||+total.value<1||+total.value>max)return fail('Choose from 1 to '+max+' days.');
        slider.value=total.value;
      }
      const n=Math.min(max,+slider.value);
      total.value=slider.value=n;
      const group=divided(a,z,n);
      const info=ref(CHAPTERS[a])+(z!==a?' – '+ref(CHAPTERS[z]):'');
      draft={first:a,last:z,count:n,text:info,art:storyArt(from.b,from.c)};
      letter.textContent=plural(max,'chapter')+' over '+plural(n,'day');
      preview.replaceChildren(h('strong','Day 1'),
        h('span',ref(group[0][0])+(group[0].length>1?' – '+ref(group[0].at(-1)):'')),
        h('small','About '+minutes(group[0])+' min · Balanced by verse count'));
    }
    for(const field of [first,last,total,slider])field.addEventListener('input',refresh);
    const presets=h('div.ps-filters',['All Scripture','New Testament','Gospels','Psalms'].map((text,i)=>h('button',{type:'button',onclick:()=>{
      const [a,z,n]=[['Genesis 1','Revelation 22',365],['Matthew 1','Revelation 22',90],['Matthew 1','John 21',30],['Psalm 1','Psalm 150',60]][i];
      first.value=a;last.value=z;slider.max=1189;slider.value=n;refresh();
    }},text)));
    const form=h('form.rp-builder',{onsubmit:e=>{
      e.preventDefault();
      if(!draft)return;
      const id='custom-'+Date.now().toString(36);
      state.customPlans[id]={...draft,id,title:name.value.trim()||draft.text,t:Date.now()};
      save();close();location.hash=root+'/'+id;
    }},presets,h('div.rp-place',h('label','First chapter',first),h('label','Last chapter',last)),
      h('div.rp-days',letter,total),slider,preview,h('label','Plan name',name),start);
    modal.append(h('div.modal-head',h('b','Your own pace'),h('span.spacer'),h('button.icon-btn',{'aria-label':'Close',onclick:close},ic('x'))),h('div.modal-body',form));
    refresh();
  },{label:'Create a reading plan',focus:false});
}
function list(){
  const active=activePlans(),focus=active[0]||statusOf(PLANS[0]);
  const {plan:p,st,day,next}=focus;
  const art=painting(artOf(p,next[0]),{seed:p.id});
  const title=st?'Continue day '+(day+1):'Explore plan';
  const start=h('a.btn.school-primary',{href:url(p)},ic(st?'book':'arrow-r'),title);
  const frame=h('section.ps-feature',art.el,h('div.ps-caption',
    h('small',st?'In progress · '+focus.pct+'%':overview(p)),h('h1',p.title),h('p',st?p.lessons?.[day]?.[2]||next.map(ref).join(' · '):p.text),
    h('div.ps-actions',start,h('a.btn.school-secondary',{href:routine(p,day,next).hear},ic('headphones'),'Hear day '+(day+1)))));
  const grid=h('div.ps-grid'),filters=h('nav.ps-filters',{'aria-label':'Filter plans'});
  const all=planList().map(statusOf);
  const tests=[['All',()=>true],['In progress',s=>s.st&&s.next],['Up to 2 weeks',s=>s.days.length<=14],
    ['15–60 days',s=>s.days.length>14&&s.days.length<=60],['Long reads',s=>s.days.length>60],['Finished',s=>!s.next]];
  let activeFilter=0;
  function render(){
    const cards=all.filter(tests[activeFilter][1]).map(({plan:p,st,n,days,pct,next})=>{
      const art=artOf(p,days[0]?.[0]);
      return h('a.ps-tile',{href:url(p)},h('div.ps-image',artThumb(art),h('i.ps-go',ic('arrow-r'))),
        h('small',overview(p)),h('h3',p.title),h('p',p.text||'A personal reading plan.'),
        h('div.ps-state',ic(st&&!next?'check':p.personal?'pen':p.generated?'sparkle':'path'),
          st?next?n+' of '+days.length+' days · '+pct+'%':'Finished':p.generated?'Ask Emmaus':p.group));
    });
    grid.replaceChildren(...cards);
    if(!cards.length)grid.append(h('div.ps-empty',h('h3',activeFilter===1?'Choose a plan to begin':'No plans in this view'),
      h('p','Each day includes a player for the entire reading.'),h('button.btn.btn-soft',{onclick:()=>filters.firstChild.click()},'Show all plans')));
    for(const [i,el] of Array.from(filters.children).entries())el.setAttribute('aria-pressed',String(i===activeFilter));
  }
  tests.forEach(([label],i)=>filters.append(h('button',{onclick:()=>{activeFilter=i;render()}},label)));
  render();
  const el=h('div.ps-page.rp-page',h('div.ps-head',h('a.front-more',{href:'#/'},ic('chev-l'),'Home'),
    h('a.front-more',{href:'#/listen/sets'},'Audio playlists',ic('headphones'))),frame,
    h('header.ps-heading',h('h2','Reading plans'),h('button.btn.btn-soft.rp-build',{onclick:create},ic('plus'),'Create plan')),filters,grid);
  return {el,title:'Reading plans',mounted:art.mount,destroy:art.destroy};
}


function detail(p,query){
  const days=daysOf(p);
  if(!days.length)return list();
  const art=painting(artOf(p,days[0][0]),{seed:p.id});
  const el=h('div.ps-page.rp-page');
  const caption=h('div.ps-caption');
  const frame=h('section.ps-feature',art.el,caption);
  const nav=h('header.ps-heading.rp-nav');
  const calendar=h('div.rp-grid');
  const extra=h('div.rp-extra');
  const foot=h('div.rp-options');
  const indexes=days.map((_,i)=>i);
  const requested=clamp((Math.floor(+query.get('day'))||0)-1,-1,days.length-1);
  let start=Math.max(0,requested<0?statusOf(p).day:requested);
  let page=Math.floor(start/LINES),left=false,prior=false;
  function go(index,focus=false){
    start=clamp(index,0,days.length-1);page=Math.floor(start/LINES);
    history.replaceState(history.state,'',url(p)+'?day='+(start+1));
    render();
    if(focus)requestAnimationFrame(()=>{
      const el=calendar.querySelector('#day-'+start);
      el?.focus({preventScroll:true});el?.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'center'});
    });
  }
  function render(){
    const {st,n,pct,day,next}=statusOf(p);
    const playing=next?day:0;
    const {read,hear}=routine(p,playing,days[playing]);
    const actions=h('div.ps-actions');
    if(!st){
      actions.append(h('button.btn.school-primary.rp-join',{onclick:()=>{
        startPlan(p.id,prior);const loc=statusOf(p).day;
        go(loc<0?0:loc);toast('Plan started');
      }},ic('path'),'Start plan'),h('a.btn.school-secondary',{href:hear},ic('headphones'),'Hear day 1'));
    }else if(next){
      actions.append(h('a.btn.school-primary',{href:read},ic('book'),'Read day '+(day+1)),
        h('a.btn.school-secondary',{href:hear},ic('headphones'),'Narrate'));
    }else actions.append(h('span.rp-finished',ic('check'),'Plan finished'),
      h('a.btn.school-secondary',{href:hear},ic('replay'),'Hear day 1'));
    caption.replaceChildren(h('small',overview(p)),h('h1',p.title),h('p',p.text||'Your reading plan.'),actions);
    extra.replaceChildren();
    if(!st){
      const previous=h('input',{type:'checkbox',checked:prior,onchange:e=>prior=e.target.checked});
      extra.append(h('label',previous,'Include chapters already read'),h('span','After you start, finishing all the chapters in a day checks it off.'));
    }else{
      extra.append(ring(pct,pct+'%',54),h('div',h('b',n+' of '+days.length+' days'),h('small',next?'Next · '+ref(next[0]):'All readings complete')),
        next?h('button.btn.btn-soft',{onclick:()=>go(day,true)},'Find day '+(day+1)):h('a.front-more',{href:root},'More plans'));
    }
    const pg=h('div.rp-jump');
    if(days.length>LINES){
      const select=h('select',{'aria-label':'Jump to day',onchange:e=>go(+e.target.value,true)},
        indexes.map(i=>h('option',{value:i,selected:i===start},'Day '+(i+1)+' · '+ref(days[i][0]))));
      pg.append(h('button.ps-icon',{disabled:!page,'aria-label':'Earlier days',onclick:()=>go((page-1)*LINES,true)},ic('chev-l')),
        select,h('button.ps-icon',{disabled:(page+1)*LINES>=days.length,'aria-label':'Later days',onclick:()=>go((page+1)*LINES,true)},ic('chev-r')));
    }
    const begin=page*LINES;
    nav.replaceChildren(h('h2','Days '+(begin+1)+'–'+Math.min(days.length,begin+LINES)),pg);
    const group=indexes.slice(begin,begin+LINES);
    calendar.replaceChildren(...group.map(i=>{
      const chs=days[i],first=chs[0],guided=p.lessons?.[i],link=guided?.[3];
      const title=guided?.[1]||storyTitle(first.b,first.c)||ref(first);
      const done=!!st?.done[i];
      const check=h('button.rp-check',{'aria-label':(done?'Reopen':'Finish')+' day '+(i+1),'aria-pressed':String(done),onclick:()=>{
        if(!st)startPlan(p.id,prior);
        togglePlanDay(p.id,i);
        render();
        const here=calendar.querySelector('#day-'+i+' .rp-check');
        if(!done){burstFrom(here,{count:22,power:.5});if(!statusOf(p).next)toast('Plan complete');}
        here.focus({preventScroll:true});
      }},ic('check'));
      const {hear,read}=routine(p,i,chs);
      const status=(!done&&st&&i===day?'current ':'')+(done?'done':'');
      const refs=h('div.rp-refs',chs.map(r=>h('a',{href:target(r),class:st&&seen(st,r)?'seen':''},ref(r))));
      return h('article.rp-day',{id:'day-'+i,class:status,tabindex:'-1'},
        h('div.rp-mini',artThumb(storyArt(first.b,first.c)),h('span','Day '+(i+1)),h('small','~'+minutes(chs)+' min'),st?check:null),
        h('div.rp-prompt',h('h3',title),guided?.[2]?h('p',guided[2]):null,
          chs.length>8?h('details.rp-expand',h('summary',ref(first)+' – '+ref(chs.at(-1))),refs):refs),
        h('div.rp-bar',h('a',{href:read},ic('book'),'Read'),
          h('a.rp-hear',{href:hear,'aria-label':'Listen to day '+(i+1)},ic('headphones'),'Narrate'),
          link?h('a',{href:'#/'+link},ic(link.startsWith('together/')?'people':'cap'),link.startsWith('together/')?'Take a part':'Class'):
          h('a',{href:target(first)+'?study=1'},ic('target'),'Study')));
    }));
    foot.replaceChildren();
    if(days.length>LINES&&begin+LINES<days.length)foot.append(h('button.btn.btn-soft',{onclick:()=>go(begin+LINES,true)},'More days',ic('chev-r')));
    if(st)foot.append(h('button.front-more',{onclick:()=>{
      if(!confirm('Leave this plan and clear its daily progress? Your Bible reading history stays on this device.'))return;
      leavePlan(p.id);
      for(const key of Object.keys(state.listeningSets))if(key.startsWith('day-'+p.id+'-'))delete state.listeningSets[key];
      save();go(0);scrollTo({top:0,behavior:reduced()?'instant':'smooth'});
    }},'Leave plan'));
    if(p.personal||p.generated)foot.append(h('button.front-more',{onclick:()=>{
      if(!confirm('Delete “'+p.title+'” and its progress?'))return;
      if(p.personal)delete state.customPlans[p.id];
      if(p.generated)delete state.aiPlans[p.id];
      leavePlan(p.id);location.replace(root);
    }},ic('trash'),'Delete plan'));
  }
  el.append(h('div.ps-head',h('a.front-more',{href:root},ic('chev-l'),'Reading plans'),
    h('a.front-more',{href:'#/listen/sets'},ic('headphones'),'Playlists')),frame,extra,nav,calendar,foot);
  render();
  return {el,title:p.title,mounted(){art.mount();if(requested>=0)requestAnimationFrame(()=>{if(!left)go(requested,true)})},destroy(){left=true;art.destroy();}};
}
export default function plans({params,query}){
  const p=planList().find(s=>s.id===params[0]);
  return p?detail(p,query):list();
}
