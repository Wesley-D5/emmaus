import {showVerses} from './passage-text.js';
// Activities reward close reading. The source passage is the answer key,
// and hints and narration are always available without affecting quiz scores.
import {h,$,esc} from './dom.js';
import {icon} from './icons.js';
import {getPassage} from './bible.js';
import {formatRef,refHref} from './ref.js';
import {rich} from './ui.js';
import {burstFrom,reduced} from './motion.js';
import {castArt} from '../content/scene-paintings.js';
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
  const intro=h('div.act-cast-title',artThumb(castArt(s)),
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

// Use parts instead of assigning modern values to an ancient unit.
// The left pan is a fixed ten-part standard, the right is the buyer's silver.
// The measure beside it is independent of the weight of the silver.
function measure(b) {
  const labels=['Short measure','Heavy weight','Mix in chaff'];
  const deltas=['2 less grain','2 more silver','2 parts wasted'];
  const picks=[false,false,false];
  const art=h('div.ms-illustration',{'aria-hidden':'true',html:marketDrawing()});
  const headingText=h('strong'),price=h('span');
  const controls=labels.map((label,i)=>h('button.ms-switch',{type:'button','aria-pressed':'false',onclick:()=>{
    picks[i]=!picks[i];update();
  }},h('i',{'aria-hidden':'true'},glyph('check')),h('span',h('b',label),h('small',deltas[i]))));
  const undo=button('Fair sale',()=>{picks.fill(false);update()},'refresh');
  const units=['Silver paid','Good grain','Cost per part'];
  const totals=units.map(()=>h('strong'));
  const receipt=h('div.ms-receipt',totals.map((n,i)=>h('div',h('span',units[i]),n)));
  const proof=h('details.ms-proof',h('summary','Check the price'),h('div.act-solution.act-sum',prose(b.note)));
  const panel=h('div.ms-shop',
    h('div.ms-stage',art,receipt),
    h('div.ms-options',{role:'group','aria-label':'Change the sale'},controls),
    h('div.ms-verdict',h('div',{role:'status','aria-atomic':'true'},headingText,price),undo));
  const host=h('section.b-measure.card.act-box',heading(b,'Market experiment','seed'),ref(b.ref),prose(b.task),panel,proof);
  proof.addEventListener('toggle',()=>changed(host));
  function update() {
    const [short,heavy,chaff]=picks;
    const silver=heavy?12:10,food=10-2*short-2*chaff,cost=silver/food;
    controls.forEach((el,i)=>el.setAttribute('aria-pressed',String(picks[i])));
    const moved=short?14:0;
    const rotate=(s,a)=>{$(s,art).style.transform='rotate('+a+'deg)'};
    const move=(s,n)=>{$(s,art).style.transform='translateY('+n+'px)'};
    rotate('.ms-arm',heavy?11:0);
    rotate('.ms-pan-a',heavy?-11:0);
    rotate('.ms-pan-b',heavy?-11:0);
    move('.ms-rim',moved);
    move('.ms-grain',moved+(chaff?14:0));
    $('.ms-husks',art).style.opacity=chaff?'1':'0';
    $('.ms-extra',art).style.opacity=heavy?'1':'0';
    undo.disabled=!picks.some(Boolean);
    totals[0].textContent=silver;
    totals[1].textContent=food;
    totals[2].textContent=cost.toFixed(2);
    const pct=(cost-1)*100,inc=Math.round(pct);
    headingText.textContent=inc===0?'The agreed price':inc===100?'Twice the cost per part':(Math.abs(pct-inc)>.01?'About ':'')+inc+'% more per part';
    price.textContent=silver+' parts silver for '+food+' parts good grain.';
  }
  update();
  return host;
}
function marketDrawing() {
  // Draw the beam and both pans as a pendulum system. Both cords stay
  // vertical as the beam tilts and the bases of the pans stay horizontal.
  const pan=(x,kind,load)=>`<g class="ms-pan-${kind}" style="transform-origin:${x}px 38px">
    <path d="M${x} 38l-32 54m32-54 32 54" fill="none" stroke="#f2ce8b" stroke-width="1.5"/>
    <g transform="translate(${x} 92)">${load}
      <path d="M-34 0Q-29 15 0 16T34 0Z" fill="#b96538"/>
      <path d="M-32 1Q0 14 32 1" fill="none" stroke="#e99d52" stroke-width="4"/>
      <path d="M-35 0H35" stroke="#ffdc87" stroke-width="3" stroke-linecap="round"/>
    </g><circle cx="${x}" cy="38" r="3" fill="#ffe2a0"/></g>`;
  const silver=`<path d="M-23 0l6-9 16-5L7-8 16-9 25 0" fill="#b3c6d1"/>
    <path d="M-19-6l14-7 8 4-9 3zm25 2 9-5 5 4z" fill="#fcfaf1"/>
    <path class="ms-extra" d="M-11-11l7-9 12-2 9 8-9 6z" fill="#f5f2d7" stroke="#adc8d4"/>`;
  const stones=`<path d="M-18 0v-6a18 15 0 1 1 36 0v6Z" fill="#ce9674"/>
    <path d="M-14-7Q-11-21 6-18" fill="none" stroke="#ffcf91" stroke-width="3" stroke-linecap="round"/>`;
  const kernels=Array.from({length:5},(_,row)=>Array.from({length:6},(_,i)=>
    `<path d="M${236+11*i+row%2*3} ${61+13*row}q4-8 8-5-1 6-8 5" fill="${(row+i)%2?'#ffdb79':'#eba54a'}"/>`).join('')).join('');
  const marks=Array.from({length:11},(_,i)=>`<path d="M310 ${48+7*i}h${i%5===0?10:5}" stroke="#ffdea8" stroke-width="1.5"/>`).join('');
  return `<svg viewBox="0 0 336 142" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="105" cy="129" rx="83" ry="5" fill="#030819" fill-opacity=".44"/>
    <ellipse cx="268" cy="129" rx="50" ry="4" fill="#030819" fill-opacity=".44"/>
    <path d="M98 120l3-91 4-18 4 18 3 91 23 5 5 5H70l5-5Z" fill="#b1693d"/>
    <path d="M105 27v92l20 7H80l20-7Z" fill="#e8a35d"/>
    <path d="M101 18h8M94 116h22" stroke="#ffda8b" stroke-width="3"/>
    <g class="ms-arm">
      <path d="M37 35l68-4 68 4v6l-68 3-68-3Z" fill="#db894d"/>
      <path d="M37 35l68-4 68 4" stroke="#ffd998" stroke-width="2"/>
      ${pan(39,'a',stones)}${pan(171,'b',silver)}
      <circle cx="105" cy="38" r="7" fill="#633c2d" stroke="#ffdf94" stroke-width="2"/>
      <circle cx="105" cy="38" r="2" fill="#ffd991"/>
    </g>
    <path d="M231 48h72v71h-72z" fill="#b26b38" fill-opacity=".2" stroke="#f3c598" opacity=".72" stroke-dasharray="2 4"/>
    ${marks}
    <svg x="224" y="40" width="86" height="79" viewBox="224 40 86 79" overflow="hidden">
    <g class="ms-rim">
      <path d="M231 48h72v73h-72z" fill="#9e4d2a"/>
      <g class="ms-husks"><path d="M231 48h72v15h-72z" fill="#dbb489"/>
        <path d="M233 50l11 10m-2-8 8 7 4-9 8 9 8-9m-5 2 10 7 10-8m-1 9 7-10 9 9" stroke="#704128" stroke-width="2"/></g>
      <path d="M228 48h78" stroke="#ffe398" stroke-width="4" stroke-linecap="round"/>
    </g>
    <g class="ms-grain"><path fill="#ca752e" d="M231 50h72v71h-72z"/>${kernels}</g>
    </svg>
    <path d="M228 118h78v7h-78z" fill="#945029"/>
    <path d="M229 118h76" stroke="#ffcb7b" stroke-width="3"/>
    <path d="M232 51v65m70-65v65" stroke="#dba360" stroke-width="2"/>
  </svg>`;
}

// Learners copy the two bills separately. Measures of oil and wheat are
// different units. Never total them or assign a guessed price in coins.
function ledger(b) {
  const goods=[
    {label:'Olive oil',target:50,mark:'oil'},
    {label:'Wheat',target:80,mark:'wheat'}
  ];
  const report=h('div.account-verdict',{role:'status','aria-atomic':'true'});
  const inspect=button('Check my bills',check,'check');
  const reset=button('Reset',()=>{for(const row of goods){row.input.value='100';row.update()}report.textContent=''},'refresh');
  const picture=(type)=>{
    const pattern=type==='oil'?
      '<path d="M18 2C16 11 6 18 6 25a12 12 0 0024 0C30 18 21 11 18 2Z" fill="#bfdb97"/><path d="M11 25q0 5 5 6" stroke="#f8ffe2" stroke-width="2.5" stroke-linecap="round" fill="none"/>':
      '<path d="M18 38V10" stroke="#ffc56f" stroke-width="2.4"/><g fill="#ffd890"><path d="M18 15Q11 8 18 0Q25 8 18 15Z"/>'+
      [0,9,18].map(y=>'<path transform="translate(0 '+y+')" d="M16 18Q6 17 7 7Q17 10 16 18ZM20 18Q30 17 29 7Q19 10 20 18Z"/>').join('')+'</g>';
    return h('div.account-tiles',{'aria-hidden':'true',html:Array(10).fill('<svg viewBox="0 0 36 39">'+pattern+'</svg>').join('')});
  };
  const bill=item=>{
    const amount=h('output',{'aria-hidden':'true'}),cut=h('span');
    const marks=picture(item.mark);
    const update=()=>{
      const value=Number(item.input.value);
      amount.textContent=value;
      cut.textContent=(100-value)+' removed';
      item.input.setAttribute('aria-valuetext',value+' of 100 measures still owed');
      [...marks.children].forEach((n,i)=>n.classList.toggle('removed',i*10>=value));
      report.replaceChildren();
    };
    item.input=h('input',{type:'range',min:0,max:100,step:10,value:100,'aria-label':item.label+' still owed',oninput:update});
    item.update=update;
    update();
    return h('div.account-bill',
      h('div.account-top',h('b',item.label),h('span',h('s','100'),amount)),marks,
      h('div.account-track',item.input),h('div.account-end',h('span','0'),cut,h('span','100')));
  };
  function check(){
    const [oil,wheat]=goods.map(g=>Number(g.input.value));
    const correct=goods.every(g=>Number(g.input.value)===g.target);
    const message=correct?'Both bills match. The first debt falls by half, the second by a fifth.':
      oil===80&&wheat===50?'You have both numbers. Switch which bill they go on.':
      oil===50&&wheat===20?'The oil is right. Write the amount of wheat still owed, after twenty is taken away.':
      oil===50?'Oil matches. Look at the last instruction in verse 7.':
      wheat===80?'Wheat matches. Check how much oil is left in verse 6.':
      'Begin with the first debtor in verse 6. Each picture stands for ten measures.';
    report.replaceChildren(h('b',correct?'Two new agreements':'Read the instructions again'),h('span',message));
    if(correct&&!reduced())burstFrom(inspect,{count:36,power:.57});
    changed(host);
  }
  const panel=h('div.ms-shop.account-book',h('div.account-grid',goods.map(bill)),
    h('div.account-actions',inspect,reset),report);
  const proof=h('details.ms-proof',h('summary','Whose share was it?'),h('div.act-solution.act-sum',prose(b.note)));
  const host=h('section.b-ledger.card.act-box',heading(b,'Rewrite the bills','scroll'),ref(b.ref),prose(b.task),panel,proof);
  proof.addEventListener('toggle',()=>changed(host));
  return host;
}

// Each spoke follows a pair in the poem. Times of day illustrate movement,
// without pretending the poem assigns a date to any of these events.
function seasons(b) {
  const count=b.pairs.length,done=new Set();
  let current=0,turn=0;
  const clock=h('div.season-face',{'aria-hidden':'true',html:
    '<svg viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="97" stroke="#f6cd87" stroke-opacity=".32"/>'+
    '<circle cx="100" cy="100" r="74" stroke="#f6cd87" stroke-opacity=".5"/>'+
    b.pairs.map((_,i)=>'<g transform="rotate('+i*360/count+' 100 100)"><path d="M100 13V21" stroke="#f1dbaa" stroke-width="1.5"/><circle cx="100" cy="11" r="4" stroke="#edcc95"/></g>').join('')+
    '<g class="season-needle"><path d="M100 14L104 33L100 38L96 33Z" fill="#ffdc96"/><circle cx="100" cy="11" r="7" fill="#ffdc96"/></g></svg>'});
  const pointer=$('.season-needle',clock);
  const marks=[...clock.querySelectorAll('g:not(.season-needle) circle')];
  const where=h('small'),first=h('strong'),reply=h('div.season-replies');
  const countLabel=h('span.season-count'),feedback=h('div.season-note',{role:'status','aria-atomic':'true'});
  const step=h('input',{type:'range',min:1,max:count,value:1,'aria-label':'Pair in the poem',
    oninput:e=>show(Number(e.target.value)-1)});
  const back=button('Back',()=>show(current-1),'chev-l');
  const next=button('Next',()=>show(current+1),'chev-r');
  const hint=button('Read the line',()=>complete(false),'eye');
  const reset=button('Start again',()=>{done.clear();show(0);step.focus({preventScroll:true})},'refresh');
  const progress=h('div.season-move',back,step,next);
  const panel=h('div.ms-shop.season-board',
    h('div.season-puzzle',
      h('div.season-dial',clock,h('div.season-key',where,h('span','A time'),first)),
      h('div.season-pick',h('span','and a time…'),reply)),
    progress,feedback,h('div.season-end',countLabel,hint,reset));
  const proof=h('details.ms-proof',h('summary','What happens after the last pair?'),h('div.act-solution.act-sum',prose(b.note)));
  const host=h('section.b-seasons.card.act-box',heading(b,'Find the pair','sun'),ref(b.ref),prose(b.task),panel,proof);
  function drawSolved(){
    const [a,z,ask]=b.pairs[current];
    marks.forEach((m,i)=>m.setAttribute('fill',done.has(i)?'#f4cd87':'#283445'));
    countLabel.textContent=done.size+' of '+count+' explored';
    reset.hidden=!done.size;
    hint.hidden=done.has(current);
    if(!hint.hidden){
      feedback.textContent='Complete pair '+(current+1)+'. A time '+b.pairs[current][0]+' and a time…';
      return;
    }
    for(const child of reply.children){
      const hit=child.textContent===z;
      child.classList.toggle('season-hit',hit);
      child.setAttribute('aria-disabled','true');
      if(hit){child.append(glyph('check'));child.setAttribute('aria-label',z+' · matches the poem')}
    }
    feedback.replaceChildren(h('b','A time '+a+' and a time '+z+'.'),prose(ask),ref('Ecclesiastes 3:'+(2+Math.floor(current/2))));
    if(done.size===count)countLabel.textContent='All fourteen pairs explored';
  }
  function complete(guessed){
    if(done.has(current))return;
    done.add(current);
    drawSolved();
    if(guessed&&done.size===count&&!reduced())burstFrom(countLabel,{count:24,power:.45});
    if(!guessed)next.focus({preventScroll:true});
    changed(host);
  }
  function show(at){
    const i=(count+at)%count;
    const distance=i-current;
    turn+=distance>count/2?distance-count:distance< -count/2?distance+count:distance;
    current=i;
    step.value=i+1;
    const verse=2+Math.floor(i/2),name='Pair '+(i+1)+' of '+count+', verse '+verse;
    step.setAttribute('aria-valuetext',name);
    where.textContent='Verse '+verse+' · '+(i+1)+'/'+count;
    first.textContent=b.pairs[i][0];
    pointer.style.transform='rotate('+(turn*360/count)+'deg)';
    const questions=[i,(i+3+i%4)%count,(i+9+i%3)%count];
    const key=[1,0,2,0,1,2,1,2,0,1,0,2,2,1][i];
    questions.splice(key,0,questions.shift());
    reply.setAttribute('role','group');
    reply.setAttribute('aria-label','A time '+b.pairs[i][0]+' and a time…');
    reply.replaceChildren(...questions.map(j=>{
      const choice=h('button',{type:'button',onclick:()=>{
        if(done.has(i))return;
        if(j===i)return complete(true);
        choice.classList.add('season-try');
        feedback.textContent='That phrase comes in verse '+(2+Math.floor(j/2))+'. Try another ending for “'+b.pairs[i][0]+'”.';
        changed(host);
      }},b.pairs[j][1]);
      return choice;
    }));
    drawSolved();
    changed(host);
  }
  host.addEventListener('emmaus:narrate',({detail})=>{
    const answer=detail.k==='answer';
    proof.open=answer&&detail.p==null;
    if(!Number.isInteger(detail.p))return;
    show(detail.p);
    // A listening cue previews the match. Only a reader action marks it explored.
    if(!answer||done.has(current))return;
    const [a,z,question]=b.pairs[current];
    [...reply.children].find(c=>c.textContent===z)?.classList.add('season-hit');
    feedback.replaceChildren(h('b','A time '+a+' and a time '+z+'.'),prose(question));
    changed(host);
  });
  show(0);
  proof.addEventListener('toggle',()=>changed(host));
  return host;
}

// Jeremiah 32. The written amount is the mass on the left. Each small
// piece on the right represents one shekel by weight, with no coin values.
function deed(b){
  const price=17,placed=[],selected=new Set();
  const marker=h('strong'),reading=h('span'),status=h('div.deed-total',{role:'status','aria-atomic':'true'},marker,reading);
  const label=h('div.deed-labels',h('span','Agreed price'),h('span','Silver paid'));
  const pan=(name,body)=>'<g class="deed-'+name+'">'+
    '<path d="M-66 115L0 2L66 115M0 3V100" fill="none" stroke="#c79251" stroke-width="1.9"/>'+
    '<circle r="5" fill="#12262e" stroke="#ffda95" stroke-width="3"/>'+
    '<path d="M-68 108Q0 85 68 108V115Q0 135-68 115Z" fill="#80512e" stroke="#d9a763" stroke-width="2"/>'+body+
    '<path d="M-69 108Q0 126 69 108Q60 125 27 129H-27Q-60 125-69 108Z" fill="#ba7741" stroke="#f5cc88" stroke-width="2.5"/>'+
    '<path d="M-50 118Q-10 129 39 121" fill="none" stroke="#814322" stroke-width="2.8"/></g>';
  const bits=Array.from({length:28},(_,i)=>{
    const col=[0,-1,1,-2,2,-3,3][i%7],y=Math.floor(i/7);
    return '<g class="silver-bit" transform="translate('+(col*14+(y%2)*4)+' '+(102-y*12)+') rotate('+((i*7)%21-10)+')">'+
      '<path d="M-7-2L-3-8L6-6L8 1L3 6L-6 4Z" stroke="#49586a" stroke-width="1" fill="#c0ccd3"/>'+
      '<path d="M-6-2L-2-7L5-5L0-2Z" fill="#fffdf2"/><path d="M8 1L3 6L-6 4L0 1Z" fill="#768791"/></g>';
  }).join('');
  const view=h('div.deed-drawing',{'aria-hidden':'true',html:
    '<svg viewBox="0 0 500 250" fill="none" xmlns="http://www.w3.org/2000/svg">'+
    '<circle cx="250" cy="61" r="117" stroke="#edd399" stroke-opacity=".08"/>'+
    '<circle cx="250" cy="61" r="98" stroke="#edd399" stroke-opacity=".13"/>'+
    '<ellipse cx="250" cy="231" rx="119" ry="9" fill="#06101c" fill-opacity=".45"/>'+
    '<path d="M237 215L244 37Q250 12 256 37L263 215L314 218L326 229H174L186 218Z" fill="#815237" stroke="#cf9c5a" stroke-width="2"/>'+
    '<path d="M244 211L248 42M190 219H310" stroke="#ffda95" stroke-width="3" stroke-linecap="round"/>'+
    '<path d="M250 13V22M231 17L236 25M269 17L264 25" stroke="#ffe0a4" stroke-width="2.3" stroke-linecap="round"/>'+
    '<g class="deed-beam"><path d="M-145-3L-32-7L0-12L32-7L145-3V3L32 7L0 12L-32 7L-145 3Z" fill="#ae6c3c" stroke="#f5c780" stroke-width="2.2"/>'+
    '<path d="M-141-1L-20-3M20-3L141-1" stroke="#ffe4a5" stroke-width="2.4" stroke-linecap="round"/>'+
    '<path d="M-3-9L0-38L3-9Z" fill="#ffe7ac"/><circle r="11" fill="#152c37" stroke="#ffcd76" stroke-width="3"/><circle r="4" fill="#ffddac"/></g>'+
    pan('weight','<path d="M-31 107C-33 51 29 51 32 107Q-4 118-31 107Z" fill="#c79062" stroke="#684a38" stroke-width="2"/>'+
      '<path d="M-26 99C-23 78-9 69 6 72" stroke="#f3cb8d" stroke-width="4" stroke-linecap="round"/>'+
      '<path d="M-10 90L0 84L10 90L0 96Z" stroke="#633e2b" stroke-width="2"/>')+
    pan('paid',bits)+'</svg>'});
  const beam=$('.deed-beam',view),left=$('.deed-weight',view),right=$('.deed-paid',view);
  const pieces=[...view.querySelectorAll('.silver-bit')];
  let current=-11,target=-11,speed=0,last=0,handle=0;
  function angle(deg){
    const a=deg*Math.PI/180,dx=145*Math.cos(a),dy=145*Math.sin(a);
    beam.setAttribute('transform','translate(250 62) rotate('+deg+')');
    left.setAttribute('transform','translate('+(250-dx)+' '+(62-dy)+')');
    right.setAttribute('transform','translate('+(250+dx)+' '+(62+dy)+')');
  }
  function tick(t){
    handle=0;
    if(!host.isConnected||reduced()){current=target;speed=0;angle(target);return;}
    let left=Math.min(.06,(t-last)/1000);last=t;
    while(left>0){
      const step=Math.min(.008,left);
      speed+=(190*(target-current)-16*speed)*step;
      current+=speed*step;
      left-=step;
    }
    if(Math.abs(current-target)+Math.abs(speed)<.025){current=target;speed=0;}
    else handle=requestAnimationFrame(tick);
    angle(current);
  }
  function move(n){
    target=11*Math.tanh((n-price)/6);
    if(!host.isConnected||reduced()){
      cancelAnimationFrame(handle);handle=0;current=target;speed=0;angle(target);return;
    }
    if(!handle){last=performance.now();handle=requestAnimationFrame(tick);}
  }
  const add=[1,2,5,10].map(weight=>h('button.deed-add',{type:'button',
    'aria-label':'Add '+weight+(weight===1?' shekel':' shekels'),onclick:()=>{placed.push(weight);weigh();}},'+'+weight));
  const undo=button('Undo',()=>{placed.pop();weigh();},'arrow-l');
  const restart=button('Reset',()=>{placed.length=0;proof.open=false;weigh();add[0].focus({preventScroll:true});},'refresh');
  const hint=button('Balance for me',()=>{placed.splice(0,placed.length,10,5,2);weigh();copies[0].focus({preventScroll:true});},'eye');
  const result=h('div.deed-result',{role:'status','aria-atomic':'true'});
  const copies=['Sealed copy','Open copy'].map((name,i)=>h('button.deed-paper',{type:'button','aria-pressed':'false',onclick:()=>{
    if(selected.has(i))selected.delete(i);else selected.add(i);
    copies[i].setAttribute('aria-pressed',String(selected.has(i)));
    result.textContent='';
    jar.dataset.filled='false';
  }},glyph(i?'scroll':'key'),name,glyph('check')));
  const store=h('button.btn.btn-accent',{type:'button',onclick:()=>{
    if(selected.size!==2){result.textContent=selected.size?'Check verse 14 again. Is there another document to keep?':'Select what goes into the jar first.';return;}
    if(jar.dataset.filled!=='true'&&!reduced())burstFrom(store);
    jar.dataset.filled='true';
    result.textContent='Both copies are in the jar. What might a future buyer need to check?';
    proof.open=true;
    changed(host);
  }},'Put in the jar');
  const jar=h('div.deed-jar',h('h4','What should Baruch keep?'),h('div.deed-options',copies),store,result);
  const proof=h('details.ms-proof',h('summary','What belongs in the jar?'),h('div.act-solution.act-sum',prose(b.note)));
  const panel=h('div.ms-shop.deed-shop',h('div.deed-stage',view,label),status,
    h('div.deed-weights',{role:'group','aria-label':'Add silver by weight in shekels'},add),
    h('div.act-bottom',undo,restart,hint),jar);
  const host=h('section.b-deed.card.act-box',heading(b,'Weigh the silver','scroll'),ref(b.ref),prose(b.task),panel,proof);
  function weigh(){
    const total=placed.reduce((a,b)=>a+b,0),balanced=total===price;
    pieces.forEach((node,i)=>node.style.visibility=i<total?'visible':'hidden');
    marker.textContent=total+(total===1?' shekel':' shekels');
    status.dataset.exact=String(balanced);
    reading.textContent=balanced?'Balanced. Choose the documents below.':
      (total>price?'Too much silver. Undo a portion.':total?'The price is still heavier.':'How much does verse 9 name?');
    for(const [i,amount]of [1,2,5,10].entries())add[i].disabled=total+amount>pieces.length;
    undo.disabled=!placed.length;hint.disabled=balanced;
    jar.hidden=!balanced;
    jar.dataset.filled='false';selected.clear();result.textContent='';
    copies.forEach(e=>e.setAttribute('aria-pressed','false'));
    move(total);changed(host);
  }
  weigh();
  return host;
}

export const activities={deed,seasons,ledger,measure,trace,voices,arrange,evidence,decision,observe,journey,gallery,lyre:refrain};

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
    showVerses(text,vs,'BSB');changed(read);
  }).catch(()=>{text.textContent='Open the linked passage and check each claim against what you find.';});
  host.addEventListener('emmaus:narrate',({detail})=>{
    at=detail.p??0;reveal=detail.k==='answer'||!!attempts[at];draw();
  });
  draw();
  return host;
}
