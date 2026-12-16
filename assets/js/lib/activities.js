// Activities reward close reading. The source passage is the answer key,
// and hints and narration are always available without affecting quiz scores.
import {h,$,esc} from './dom.js';
import {icon} from './icons.js';
import {getPassage} from './bible.js';
import {formatRef,refHref} from './ref.js';
import {rich} from './ui.js';
import {burstFrom,reduced} from './motion.js';
import {painting,artThumb} from './painting.js';
import {ensemble} from '../content/ensemble.js';
import {state} from './store.js';
import {expandArt} from './art-lens.js';
import {trace} from './trace.js';
import {lyre} from './lyre.js';

const glyph=n=>h('i',{'aria-hidden':'true',html:icon(n)});
const prose=text=>text?h('p',{html:rich(esc(text))}):null;
const ref=r=>r?h('a.ref',{href:refHref(r),dataset:{ref:r}},formatRef(r)):null;
const heading=(b,type,symbol)=>h('header.blk-head',h('div.blk-kicker',glyph(symbol),type),h('h3',b.title),prose(b.intro));
const changed=el=>el.dispatchEvent(new CustomEvent('emmaus:content',{bubbles:true}));
const button=(label,click,ic)=>h('button.btn.btn-soft.btn-sm',{onclick:click},ic?glyph(ic):null,label);
const live=()=>h('span.act-feedback',{role:'status','aria-live':'polite'});
const notes=(rows,final)=>h('div.act-solution',rows.map(({title,ref:r,text},i)=>h('div.act-item',
  h('i',i+1),h('div',h('b',title),prose(text),ref(r)))),final?h('div.act-sum',prose(final)):null);
const showNew=el=>{
  if(!reduced())el.animate?.([{opacity:.25,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:310,easing:'ease-out'});
  changed(el);
};

function arrange(b) {
  const n=b.items.length,order=[],rank=[];
  const status=live(),out=h('div.act-results'),choices=h('div.act-pool');
  const line=h('ol.act-order',{'aria-label':'My sequence'}),undo=button('Undo',()=>{order.pop();sync();},'arrow-l');
  const again=button('Restart',reset,'refresh');
  const peek=button('Show order',()=>answer(true),'eye');
  const check=h('button.btn.btn-accent.btn-sm',{onclick:checkOrder},'Check order');
  const info=h('div.act-bottom',undo,again,peek,check);
  const host=h('section.b-arrange.card.act-box',heading(b,'Put in order','list'),prose(b.task),
    h('div.act-board',line,choices),h('div.act-response',status),info,out);
  function sync(animate=false){
    line.replaceChildren(...b.items.map((item,i)=>{
      const value=order[i];
      return h('li',{class:value==null?'waiting':'filled'},h('span',i+1),
        value==null?(i===order.length?'Choose the next event':''):h('button',{title:'Remove event '+(i+1),
          onclick:()=>{order.splice(i,1);sync();}},b.items[value].title,glyph('x')));
    }));
    if(animate&&order.length)showNew(line.children[order.length-1]);
    for(const btn of choices.children) {
      btn.disabled=order.includes(+btn.dataset.v);
      btn.setAttribute('aria-pressed',String(btn.disabled));
    }
    out.replaceChildren();peek.hidden=false;check.hidden=false;undo.hidden=false;
    check.disabled=order.length<n;undo.disabled=!order.length;
    status.textContent=order.length===n?'Ready to check your sequence?':order.length+' of '+n+' placed';
  }
  function reset(){
    order.length=rank.length=0;
    for(let i=0;i<n;i++)rank.push(i);
    for(let i=n-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [rank[i],rank[j]]=[rank[j],rank[i]];
    }
    if(rank.every((v,i)=>v===i))rank.unshift(rank.pop());
    choices.replaceChildren(...rank.map(v=>h('button',{dataset:{v},onclick:()=>{
      if(order.includes(v))return;
      order.push(v);sync(true);
      const next=$('button:enabled',choices)||check;
      next.focus({preventScroll:true});
    }},glyph('plus'),h('span',b.items[v].title))));
    sync();
  }
  function checkOrder() {
    const error=order.findIndex((v,i)=>v!==i);
    if(error<0&&order.length===n){
      burstFrom(check,{count:38,power:.64});answer(false);return;
    }
    status.textContent=error>0?'Your first '+error+' '+(error===1?'event is':'events are')+' in place. Read the next scene again.':'Check the opening scene again. What already happened by then?';
    const row=line.children[Math.max(0,error)];row.classList.add('review');
    if(error>=0)status.append(' ',ref(b.items[error].ref));
  }
  function answer(preview) {
    if(!preview)status.textContent='You have the sequence.';
    else status.textContent='Compare your sequence with the passages below.';
    peek.hidden=check.hidden=undo.hidden=true;
    out.replaceChildren(notes(b.items,b.note));showNew(out);
  }
  host.addEventListener('emmaus:narrate',({detail})=>{
    if(detail.k==='answer')answer(true);else sync();
  });
  reset();
  return host;
}

function decision(b) {
  const status=live(),out=h('div.act-results');
  const controls=h('div.act-choices',b.options.map((choice,i)=>h('button',{'aria-pressed':'false',onclick:()=>pick(i)},
    h('b',String.fromCharCode(65+i)),h('span',choice.title),glyph('chev-r'))));
  const all=button('Compare the options',()=>compare(),'columns');
  const host=h('section.b-decision.card.act-box',heading(b,'At a crossroads','path'),prose(b.task),controls,h('div.act-bottom',all,status),out);
  const pressed=v=>[...controls.children].forEach((node,i)=>node.setAttribute('aria-pressed',String(i===v)));
  const reveal=items=>{
    out.replaceChildren(...items.map(o=>h('div.act-result',h('b',o.title),prose(o.note),ref(o.ref))));
    if(items.length>1&&b.note)out.append(h('div.act-sum',prose(b.note)));
    showNew(out);
  };
  function pick(i) {
    pressed(i);reveal([b.options[i]]);all.hidden=false;status.textContent='Option '+(i+1);
  }
  function compare(){
    all.hidden=true;status.textContent='All readings';pressed(-1);reveal(b.options);
  }
  host.addEventListener('emmaus:narrate',({detail})=>{
    if(detail.k==='answer')compare();
    else {pressed(-1);out.replaceChildren();all.hidden=false;status.textContent='';}
  });
  out.classList.add('act-solution');
  return host;
}

// Locate exact phrases without altering capitalization, spacing, or punctuation.
// Tapping any word in a phrase counts. Every word can be reached with arrows.
function observe(b) {
  const passage=h('div.act-source',{'aria-label':'Choose words with arrow keys and press Enter'});
  const status=live(),output=h('div.act-results.act-solution');
  const found=new Set(),n=b.targets.length,words=[];
  const hint=button('Hint',giveHint,'bulb'),reveal=button('Show details',showAll,'eye');
  const reset=button('Reset',clear,'refresh');
  const host=h('section.b-observe.card.act-box',heading(b,'Close reading','eye'),
    prose(b.task),h('div.act-source-head',ref(b.ref),h('span','BSB')),passage,
    h('div.act-response',status),h('div.act-bottom',hint,reveal,reset),output);
  let go=false,tab=0;
  function present(preview=false){
    const done=found.size===n;
    status.textContent=done?(preview?'Here are all the details.':'You found all '+n+' details.'):(found.size+' of '+n+' details found');
    for(const w of words) {
      const i=+w.dataset.group,active=found.has(i);
      w.classList.remove('hinted','missed');
      w.setAttribute('aria-pressed',String(active));
    }
    const entries=b.targets.flatMap(({phrase,note},i)=>found.has(i)?[{title:phrase,text:note}]:[]);
    output.replaceChildren(...(entries.length?[notes(entries,done?b.note:'')]:[]));
    if(entries.length)showNew(output);
    hint.hidden=reveal.hidden=done;reset.hidden=!found.size;
  }
  function select(w) {
    const k=+w.dataset.group;
    if(k<0){
      w.classList.add('missed');setTimeout(()=>w.classList.remove('missed'),410);
      status.textContent='Read around that word. Look for another detail or try a hint.';return;
    }
    if(found.has(k)){status.textContent='You’ve found “'+b.targets[k].phrase+'”.';return;}
    found.add(k);present();
    if(found.size===n)burstFrom(w,{count:36,power:.67});
  }
  function giveHint(){
    const i=b.targets.findIndex((_,j)=>!found.has(j));
    const first=words.find(w=>+w.dataset.group===i);
    if(first){
      first.classList.add('hinted');first.focus({preventScroll:true});
      status.textContent='Look near “'+first.textContent+'”.';
    }
  }
  function showAll(){go=true;b.targets.forEach((_,i)=>found.add(i));present(true);}
  function clear(){go=false;found.clear();present();}
  const focus=i=>{
    if(!words[i])return;
    if(words[tab])words[tab].tabIndex=-1;tab=i;words[tab].tabIndex=0;
  };
  passage.onkeydown=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    const next={ArrowLeft:tab-1,ArrowRight:tab+1,Home:0,End:words.length-1}[e.key];
    if(next==null)return;
    e.preventDefault();focus(next);words[tab]?.focus({preventScroll:true});
  };
  getPassage(b.ref,'BSB').then(vs=>{
    const text=vs.map(v=>v.text).join(' ');
    const ranges=[];
    for(const [i,t] of b.targets.entries()){
      let lo=0;
      while((lo=text.toLowerCase().indexOf(t.phrase.toLowerCase(),lo))!==-1){
        const hi=lo+t.phrase.length;
        if(!/\p{L}/u.test(text[lo-1]||'')&&!/\p{L}/u.test(text[hi]||''))ranges.push({lo,hi,i});
        lo=hi;
      }
    }
    if(new Set(ranges.map(x=>x.i)).size!==n)throw new Error('Passage differs from the lesson');
    let index=0;
    for(const v of vs) {
      if(vs.length>1)passage.append(h('sup',v.v));
      for(const part of v.text.matchAll(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*|[^\p{L}\p{N}]+/gu)){
        if(!/^[\p{L}\p{N}]/u.test(part[0])){passage.append(part[0]);continue;}
        const a=index+part.index,z=a+part[0].length;
        const r=ranges.find(g=>a<g.hi&&g.lo<z);
        const j=words.length;
        const word=h('button',{dataset:{group:r?.i??-1},tabindex:j?-1:0,onclick:()=>{focus(j);select(word);}},part[0]);
        words.push(word);passage.append(word);
      }
      passage.append(' ');index+=v.text.length+1;
    }
    if(go)showAll();else present();
  }).catch(()=>{
    passage.textContent='This activity needs the Berean Standard Bible passage. Open the passage and compare the details below.';
    showAll();
  });
  host.addEventListener('emmaus:narrate',({detail})=>{if(detail.k==='answer')showAll();else if(go)clear();});
  return host;
}

function journey(b,env) {
  const map=h('div.act-map'),labels=h('div.act-stops'),display=h('div.act-place');
  const full=h('a.btn.btn-soft.btn-sm',{href:'#/atlas?journey='+encodeURIComponent(b.route)},glyph('map'),'Open narrated journey');
  const frame=h('div.act-map-frame',map);
  const host=h('section.b-journey',heading(b,'Follow the map','map'),prose(b.task),frame,labels,display,h('div.act-bottom',full),prose(b.note));
  let dead=false,view=null;
  env.cleanup(()=>{dead=true;view?.destroy();});
  env.visible(host,async()=>{
    try{
      const [{journeys,sites,nameOf,routeMap},{createRelief}]=await Promise.all([import('./geography.js'),import('./atlas-map.js')]);
      if(dead)return;
      const route=journeys.get(b.route);
      const points=route.stops.map(s=>sites.get(s[0]));
      let at=b.step||0;
      const controls=points.map((p,i)=>h('button',{onclick:()=>go(i)},h('b',i+1),nameOf(p)));
      function go(i,init=false){
        if(i<0||i>=points.length)return;
        at=i;
        const p=points[at],s=route.stops[at];
        full.href=routeMap(b.route,at);
        controls.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===at)));
        display.replaceChildren(h('div',h('small','Stop '+(at+1)+' of '+points.length),h('h4',s[2]),ref(s[1])),
          h('div.act-directions',h('button.icon-btn',{title:'Previous stop','aria-label':'Previous stop',disabled:!at,onclick:()=>go(at-1)},glyph('chev-l')),
            h('button.icon-btn',{title:'Next stop','aria-label':'Next stop',disabled:at===points.length-1,onclick:()=>go(at+1)},glyph('chev-r'))));
        if(!init)view.go(i);
        showNew(display);
      }
      labels.replaceChildren(...controls);
      view=createRelief(map,{mini:false,interactive:true,inline:true,onPick:p=>{
        const indexes=points.map((point,i)=>point.id===p.id?i:-1).filter(i=>i>=0);
        if(indexes.length)go(indexes.find(i=>i>at)??indexes[0]);
      }});
      view.configure({journey:route,index:at,mode:'focus',places:points,selection:points[at],animate:false});
      go(at,true);
    }catch{if(!dead)display.textContent='Use the full atlas to load this route.';}
  },.01);
  return host;
}

function gallery(b,env) {
  let current=-1;
  const scene=painting(b.art,{alt:b.alt||b.caption||'',priority:'low',seed:b.title});
  const frame=h('div.act-picture',scene.el),info=h('div.act-caption',prose(b.caption||b.text));
  const spots=(b.spots||[]).map((s,i)=>h('button.act-spot',{style:{left:s.x+'%',top:s.y+'%'},'aria-label':s.title,'aria-pressed':'false',onclick:()=>pick(i)},i+1));
  frame.append(...spots);
  const legend=h('div.act-legend',spots.map((_,i)=>h('button',{onclick:()=>pick(i)},h('i',i+1),b.spots[i].title)));
  const original=h('button.act-reset',{'aria-label':'Show introduction',onclick:()=>pick(-1)},glyph('refresh'));
  const host=h('figure.b-gallery.card',frame,h('figcaption',h('div.act-gallery-heading',h('h3',b.title),h('div.art-actions',expandArt(b.art,()=>({...b,start:current})),spots.length?original:null)),
    spots.length?legend:null,info,prose(b.note)));
  function pick(i) {
    current=i;
    const item=b.spots?.[i];
    spots.forEach((button,j)=>{
      button.setAttribute('aria-pressed',String(i===j));legend.children[j].setAttribute('aria-pressed',String(i===j));
    });
    info.replaceChildren(...(item?[h('b',item.title),prose(item.note),ref(item.ref)].filter(Boolean):[prose(b.caption||b.text)]));
    showNew(info);
  }
  host.addEventListener('emmaus:narrate',({detail})=>pick(detail.p??-1));
  env.mounted(()=>scene.mount());env.cleanup(()=>scene.destroy());
  return host;
}
function refrain(b,env) {
  const player=lyre({pattern:b.pattern,key:env.courseId+'.'+env.lessonId+'.'+env.index});
  env.cleanup(player.destroy);
  const host=h('section.b-lyre.card.act-box',heading(b,'Play a refrain','harp'),ref(b.ref),prose(b.task),player.el,
    h('small.str-caption','An original exercise with a modern tuning. The ancient melody is unknown.'),
    h('div.act-solution.act-sum',prose(b.note)));
  return host;
}

function voices(b,env){
  const s=ensemble.find(e=>e.id===b.scene);
  const where=part=>'#/together/'+s.id+'?lesson='+[env.courseId,env.lessonId,env.index+1].join('/')+'&part='+part;
  const finished=state.performances[s.id]?.done;
  const intro=h('div.act-cast-title',artThumb(s.art),
    h('div',h('b',s.title),h('small',s.ref+' · BSB · AI cast')));
  const choices=h('nav.act-roles',{'aria-label':'Choose a part'},
    s.cast.map(({name,count},i)=>h('a',{href:where(i),class:name===b.role?'suggested':'','aria-label':'Read as '+name},
      glyph('people'),h('span',h('b',name),h('small',count+(count===1?' line':' lines')+(b.role===name?' · Suggested':''))),glyph('chev-r'))));
  const whole=h('a.btn.btn-soft.btn-sm',{href:where(-1)},glyph('headphones'),'Hear every part');
  const link=h('div.act-bottom',whole,finished?h('span.act-finished',glyph('check'),'Read'):ref(s.ref));
  const card=h('div.act-cast',intro,choices,link);
  return h('section.b-voices.card.act-box',heading(b,'Read together','people'),prose(b.task),card,
    h('div.act-solution',h('div.act-sum',prose(b.note))));
}

export const activities={trace,voices,arrange,evidence,decision,observe,journey,gallery,lyre:refrain};

function evidence(b) {
  const choices={stated:'Stated',open:'Left open',out:'Ruled out'};
  let at=0,reveal=false;
  const n=b.claims.length,attempts=Array(n).fill('');
  const tabs=h('div.ev-tabs',{'aria-label':'Claims'},b.claims.map((_,i)=>h('button',{onclick:()=>pick(i)},i+1)));
  const text=h('p.ev-quote','Loading passage…');
  const read=h('div.ev-reading',h('div.act-source-head',ref(b.ref),h('span','BSB')),text);
  const question=h('h4.ev-claim',{tabindex:'-1','aria-live':'polite'});
  const reason=h('div.ev-reason.act-solution',{role:'status','aria-live':'polite'});
  const group=h('div.ev-options',{role:'group','aria-label':'Evaluate the claim'},Object.entries(choices).map(([id,label])=>
    h('button',{dataset:{id},onclick:()=>answer(id)},label)));
  const line=h('span.ev-score');
  const summary=h('div.act-sum',prose(b.note));
  const reset=button('Start over',()=>{attempts.fill('');pick(0,true);},'refresh');
  const peek=button('See why',()=>{reveal=true;draw(true);},'eye');
  const next=h('button.btn.btn-accent.btn-sm',{onclick:()=>{
    let i=(at+1)%n;
    if(at===n-1&&attempts.includes(''))i=attempts.indexOf('');
    pick(i,true);
  }});
  const game=h('div.ev-game',h('div.ev-top',tabs,line),question,group,reason,h('div.act-bottom',reset,peek,next),summary);
  const host=h('section.b-evidence.card.act-box',heading(b,'Weigh the evidence','eye'),prose(b.task),read,game);
  const answered=()=>attempts.filter(Boolean).length;
  const done=()=>answered()===n;
  function answer(id){
    if(reveal||attempts[at])return;
    attempts[at]=id;reveal=true;draw(true);
    if(done()&&attempts.every((a,i)=>a===b.claims[i].answer))burstFrom(group,{count:30,power:.56});
  }
  function pick(i,focus=false) {
    at=i;reveal=!!attempts[at];draw();
    if(focus){
      question.focus({preventScroll:true});
      const r=question.getBoundingClientRect();
      if(r.top<104||r.bottom>innerHeight-250)question.scrollIntoView({block:'center',behavior:reduced()?'instant':'smooth'});
    }
  }
  function draw(flash=false) {
    const row=b.claims[at],answer=attempts[at];
    question.textContent=row.claim;
    for(const [i,el] of Array.from(tabs.children).entries()){
      const offered=attempts[i];
      const ok=offered===b.claims[i].answer;
      el.setAttribute('aria-current',String(i===at));
      el.dataset.state=offered?ok?'ok':'miss':'';
      el.setAttribute('aria-label','Claim '+(i+1)+(offered?ok?', correct':', review':''));
    }
    for(const el of group.children){
      const id=el.dataset.id;
      el.setAttribute('aria-pressed',String(id===answer));
      el.setAttribute('aria-disabled',String(reveal));
      el.dataset.state=!reveal?'':id===row.answer?'ok':id===answer?'miss':'';
    }
    const correct=attempts.filter((a,i)=>a===b.claims[i].answer).length;
    line.textContent=done()?correct+' of '+n+' correct':(answered()+' of '+n+' tried');
    peek.hidden=reveal;reset.hidden=!reveal&&!answered();
    next.hidden=!reveal||at===n-1&&done();
    next.textContent=at===n-1?'Unanswered claim':'Next claim';
    if(at===n-1&&(!answer||attempts.slice(0,-1).every(Boolean)))next.hidden=true;
    summary.hidden=!(done()||reveal&&at===n-1);
    reason.replaceChildren();
    if(reveal){
      const lead=answer===row.answer?'You got it. ':answer?'Look again. ':'';
      reason.append(h('b',lead+choices[row.answer]),prose(row.reason));
      if(flash)showNew(reason);
    }else changed(game);
    if(flash&&document.activeElement===peek)next.hidden?reset.focus({preventScroll:true}):next.focus({preventScroll:true});
  }
  getPassage(b.ref,'BSB').then(vs=>{
    text.textContent=vs.map(v=>v.text).join(' ');changed(read);
  }).catch(()=>{text.textContent='Open the linked passage and check each claim against what you find.';});
  host.addEventListener('emmaus:narrate',({detail})=>{
    at=detail.p??0;reveal=detail.k==='answer'||!!attempts[at];draw();
  });
  draw();
  return host;
}
