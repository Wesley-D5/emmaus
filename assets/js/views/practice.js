// A five-question reading session. No timers, sign-in or network scoring.
import {h,plural} from '../lib/dom.js';
import {icon} from '../lib/icons.js';
import {settings,state,setSetting,memoryStats} from '../lib/store.js';
import {BOOKS,SECTIONS,refHref,formatRef,parseRef} from '../lib/ref.js';
import {getChapter,localId} from '../lib/bible.js';
import {editionKey} from '../lib/edition-text.js';
import {narrationPlayer} from '../lib/player.js';
import {bibleTracks} from '../lib/audio.js';
import {storyArt,storyTitle} from '../lib/story-art.js';
import {chapterMap} from '../lib/geography.js';
import {challenge} from '../lib/chapter-study.js';
import {discover} from '../lib/discovery.js';
import {painting,artThumb} from '../lib/painting.js';
import {reduced,animate,burstFrom} from '../lib/motion.js';
import {errorBox} from '../lib/ui.js';
import {topics,progress,roundItems,openRound,saveRound,answerRound,score,finishRound} from '../lib/practice.js';

const pic=id=>h('i',{'aria-hidden':'true',html:icon(id)});
const cap=(title,id)=>h('div.pt-cap',id?pic(id):null,title);
const link=(label,href,symbol)=>h('a.pt-text',{href},symbol?pic(symbol):null,label,pic('chev-r'));
const enter=(node,s=1)=>{
  if(node&&!reduced())animate(node,[{opacity:.15,transform:'translate3d('+s*14+'px,0,0)'},{opacity:1,transform:'none'}],{duration:345,easing:'cubic-bezier(.2,.75,.22,1)'});
};
const show=(n,block='nearest')=>n?.scrollIntoView({block,behavior:reduced()?'instant':'smooth'});
const answerAt=(r,k)=>Object.hasOwn(r.results,k);
const tick=(n,all)=>h('div.pt-meter',{'aria-hidden':'true'},h('span',{style:{width:(n/Math.max(1,all)*100)+'%'}}));
function heading(title,action=null){
  return h('div.pt-heading',h('h2',title),action);
}

function home(query){
  const p=progress(),trails=topics(),deck=memoryStats();
  const hasRecent=state.history.some(r=>storyTitle(r.b,r.c));
  const featured=p.latest;
  const cover=painting(featured?.art||'field');
  const previous=featured?score(featured):null;
  const card=h('section.pt-feature',cover.el,h('div.pt-feature-copy',
    cap(featured?'Continue your round':p.today?'Today’s round complete':'Daily five',featured?'replay':p.today?'check':'sun'),
    h('h2',featured?featured.title:p.today?'Keep exploring':'Five fresh questions'),
    h('p',featured?previous.answered+' of '+previous.length+' answered. Your place is saved.':p.today?'You’ve finished today’s five. Try a mix from chapters you haven’t explored.':'Follow clues in the text and hear each answer explained. A new set arrives every day.'),
    h('div.pt-feature-row',
      h('a.btn.school-primary',{href:featured?.href||(p.today?'#/practice/mix':p.href)},pic('play'),featured?'Resume round':p.today?'Try a mix':'Start today’s five'),
      featured&&featured.href!==p.href?h('a.pt-glass',{href:p.href},'Daily five'):null)));
  const small=(id,name,text,href,color)=>h('a.pt-option',{href,'data-color':color},
    h('span',pic(id)),h('div',h('b',name),h('small',text)),pic('chev-r'));
  const actions=[
    small('seed','Memory cards',deck.due?plural(deck.due,'verse')+' due':deck.total?plural(deck.total,'saved verse'):'Learn a verse by heart','#/cards','olive'),
    p.review?small('refresh','Another look',plural(p.review,'question')+' to revisit','#/practice/again','rose'):
      small('compass','Surprise me','Mix five chapters','#/practice/mix','sky'),
    hasRecent?small('book','Recent reading','Practice what you read','#/practice/recent','violet'):
      small('path','Pick a book','Work through one at a time','#/practice?tab=books','violet'),
    small('target','Find the place','40 map challenges','#/atlas?game=all','sky')
  ];
  const totals=h('div.pt-totals',h('div',h('b',String(p.done)),h('span',' of '+p.all.toLocaleString()+' chapters explored')),
    h('div.pt-total-strip',p.sections.map(s=>h('span',{title:s.name+' · '+s.done+' / '+s.all,'data-color':s.color,style:{flexGrow:Math.sqrt(s.all)}},tick(s.done,s.all)))));
  const hero=h('div.pt-lead',card,h('section.pt-side',totals,actions));

  const filters=h('div.pt-filters',{role:'group','aria-label':'Choose what to practice'});
  const list=h('div.pt-list');
  const active=query.get('tab');
  const categories=['All',...new Set(trails.map(t=>t.category))];
  const buttons=[];
  const title=h('h2','Choose a trail');
  const count=h('span.pt-count',{'aria-live':'polite','aria-atomic':'true'});
  const search=h('input.pt-search',{type:'search',autocomplete:'off',maxlength:85});
  const find=h('label.pt-find',pic('search'),search,count);
  const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[’'.,-]/g,'').replace(/\p{Mark}/gu,'').replace(/\s+/g,' ').trim();
  const trailIndex=new Map(trails.map(t=>[t,clean([t.id,t.title,t.category,t.intro,...t.items.map(x=>BOOKS[x.b].name+' '+x.c+' '+storyTitle(x.b,x.c))].join(' '))]));
  const bookmarks={};
  let latest='';
  function tiles(t){
    const score=t.best?'Best '+t.best.right+' / '+t.best.length:t.items.length+' questions';
    return h('a.pt-trail',{href:t.href},
      h('div.pt-plate',artThumb(t.art),h('span.pt-badge',pic(t.best?'check':'target'),score)),
      h('div.pt-info',h('h3',t.title),h('p',t.intro),
        h('div.pt-end',h('span.pt-dots',{'aria-hidden':'true'},t.items.map(r=>h('i',{class:state.discoveries[r.b+'.'+r.c]?'done':''}))),
          h('span',t.best?'Try again':t.done===t.items.length?'Explored':t.done?t.done+' explored':'Start'),pic('arrow-r'))));
  }
  const shelf=h('section.pt-shelf');
  function returnToResults(){
    const offset=shelf.getBoundingClientRect().top;
    if(offset<0)scrollBy({top:offset-parseFloat(getComputedStyle(shelf).scrollMarginTop),behavior:'instant'});
  }
  function filterList(){
    const ref=parseRef(search.value);
    const withChapter=/\d\s*$/.test(search.value);
    const terms=clean(search.value).split(' ').filter(Boolean);
    const matches=s=>terms.every(q=>s.includes(q));
    const books=latest==='books';
    const empty=()=>h('div.pt-empty',h('span','No matches in '+(books?'these books':latest==='All'?'these trails':latest)+'.'),
      h('button.pt-text',{onclick:()=>{search.value='';filterList();url();search.focus();returnToResults()}},'Clear search'));
    if(books){
      const visible=p.books.filter(b=>ref?.b===b.b||matches(clean(b.name+' '+BOOKS[b.b].id+' '+SECTIONS[b.sec].name)));
      const sections=p.sections.map(s=>{
        const group=visible.filter(b=>b.sec===s.sec);
        if(!group.length)return null;
        return h('section.pt-book-set',{'data-color':s.color},heading(s.name,link('Mix this section','#/practice/part-'+s.sec,'refresh')),
          h('div.pt-book-grid',group.map(b=>h('a.pt-book',{href:b.href},
            artThumb(storyArt(b.b,1)),h('span',h('b',b.name),h('small',b.done+' of '+b.items.length+' chapters'),tick(b.done,b.items.length)),pic(b.done===b.items.length?'check':'chev-r')))));
      }).filter(Boolean);
      count.textContent=plural(visible.length,'book');
      list.replaceChildren(sections.length?h('div.pt-books',sections):empty());
    }else{
      const batch=trails.filter(t=>{
        if(latest!=='All'&&t.category!==latest)return false;
        const inPassage=ref&&t.items.some(x=>x.b===ref.b&&(!withChapter||x.c>=ref.c&&x.c<=ref.ce));
        return inPassage||(!(ref&&withChapter)&&matches(trailIndex.get(t)));
      });
      count.textContent=plural(batch.length,'trail');
      list.replaceChildren(batch.length?h('div.pt-trail-grid',batch.map(tiles)):empty());
    }
  }
  function url(){
    const qs=new URLSearchParams();
    if(latest!=='All')qs.set('tab',latest);
    if(search.value.trim())qs.set('q',search.value.trim());
    const hash='#/practice'+(qs.size?'?'+qs:'');
    if(location.hash!==hash&&location.hash.split('?')[0]==='#/practice'){
      try{history.replaceState({...history.state,trail:undefined},'',hash)}catch{}
    }
  }
  function fill(which,move){
    if(which===latest)return;
    const books=which==='books';
    const switched=books!==(latest==='books');
    if(latest)bookmarks[latest==='books'?'book':'trail']=search.value;
    if(!latest)search.value=(query.get('q')||'').slice(0,85);
    else if(switched)search.value=bookmarks[books?'book':'trail']||'';
    latest=which;
    title.textContent=books?'Choose a book':'Choose a trail';
    search.placeholder=books?'Find a book or section':'Find a trail or book';
    search.setAttribute('aria-label',search.placeholder);
    buttons.forEach(([b,key])=>b.setAttribute('aria-pressed',String(which===key)));
    filterList();
    if(move){url();returnToResults();enter(list)}
  }
  for(const which of [...categories,'books']){
    const books=which==='books';
    const b=h('button',{onclick:()=>fill(books&&latest==='books'?'All':which,true)},books?pic('book'):null,books?'By book':which);
    buttons.push([b,which]);filters.append(b);
  }
  const trailHead=h('div.pt-browse',title,filters,find);
  fill(buttons.some(x=>x[1]===active)?active:'All',false);
  shelf.append(trailHead,list);
  search.addEventListener('input',()=>{filterList();url();returnToResults()});
  list.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(!a||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
    try{history.replaceState({...history.state,trail:a.hash},'')}catch{}
  });
  const el=h('div.pt-page',h('header.pt-title',h('h1','Practice'),link('My cards','#/cards','seed')),hero,shelf);
  return {el,title:'Practice',mounted(){
    cover.mount();
    const target=[...list.querySelectorAll('a')].find(a=>a.hash===history.state?.trail);
    if(target||active||query.has('q'))requestAnimationFrame(()=>{
      if(!el.isConnected)return;
      if(target)target.scrollIntoView({block:'center',behavior:'instant'});
      else show(shelf,'start');
    });
  },destroy(){cover.destroy()}};
}

// On a single path, one point for each actual chapter in this round.
function route(r,items,goto){
  const space='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(space,'svg');
  svg.setAttribute('viewBox','0 0 100 36');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
  const points=items.map((x,i)=>[items.length>1?7+86*i/(items.length-1):50,[23,10,20,8,21][i]]);
  const path=(end,cls)=>{
    let text='M'+points[0].join(' ');
    for(let i=1;i<=end;i++){
      const [a,y]=points[i-1],[b,z]=points[i],m=(a+b)/2;
      text+=' C '+m+' '+y+' '+m+' '+z+' '+b+' '+z;
    }
    const p=document.createElementNS(space,'path');
    for(const [k,v] of Object.entries({d:text,class:cls,fill:'none','vector-effect':'non-scaling-stroke','pathLength':'1'}))p.setAttribute(k,v);
    svg.append(p);
  };
  path(items.length-1,'pt-unseen');
  path(r.at,'pt-seen');
  const el=h('nav.pt-route',{'aria-label':'Chapters in this round'},svg);
  items.forEach(({k,label},i)=>{
    const answered=answerAt(r,k);
    const state=i===r.at?'now':answered?'done':'later';
    const btn=h('button',{'aria-label':'Question '+(i+1)+' · '+label+(answered?' · answered':''),title:label,
      ...(i===r.at?{'aria-current':'step'}:{}),dataset:{state},onclick:()=>goto(i),style:{left:points[i][0]+'%',top:points[i][1]/.36+'%'}},
      answered?pic('check'):String(i+1));
    el.append(btn);
  });
  return el;
}
function round(id,initial){
  const el=h('div.pt-page.pt-reading');
  const frame=h('div.pt-stage');
  const head=h('div.pt-round-head');
  el.append(head,frame);
  let r=initial,items=roundItems(r),turn=0,closed=false,live=false;
  let art=null,quiz=null,reference=null,steps=null,chapter=null,nextBtn=null;
  const voice=h('select',{'aria-label':'Question narrator',onchange:()=>{
    quiz?.stop();setSetting('lessonVoice',voice.value);quiz?.voice();
  }},['olive','cedar'].map((v,i)=>h('option',{value:v},i?'Cedar · AI':'Olive · AI')));
  voice.value=settings.lessonVoice==='cedar'?'cedar':'olive';
  const choice=h('label.pt-voice',pic('headphones'),voice,pic('chev-d'));
  const player=narrationPlayer({root:el,
    onCue:(i,follow,force)=>{
      if(!reference)return;
      reference.querySelector('.pt-spoken')?.classList.remove('pt-spoken');
      const marker=reference.querySelector('[data-v="'+(i+1)+'"]');
      marker?.classList.add('pt-spoken');
      if(force&&marker)show(marker,'center');
    },
    onChange:play=>{
      if(play.active&&!play.paused)quiz?.stop();
      const button=reference?.querySelector('.pt-hear');
      if(!button)return;
      const label=!play.active?'Narrate':play.failed?'Retry':play.loading?'Loading…':play.paused?'Resume':'Pause';
      button.replaceChildren(pic(label==='Pause'?'pause':'headphones'),label);
      button.disabled=play.loading;
    }
  });
  const crumb=h('a.pt-text',{href:'#/practice'},pic('chev-l'),'Practice');
  const isLast=()=>score(r).answered===items.length;
  const renderHead=()=>head.replaceChildren(crumb,h('span.pt-separator','/'),h('b',r.title),h('span.spacer'),choice);
  function clear(){
    art?.destroy();quiz?.destroy();reference=null;
    art=null;quiz=null;chapter=null;nextBtn=null;
    player.stop();
  }
  function alignTop(){
    if(live)window.scrollTo({top:0,behavior:'instant'});
  }
  function restart(key){
    if(key!==id){location.hash='#/practice/'+key;return}
    const next=openRound(id,true);
    if(next){r=next;items=roundItems(r);start(0)}
    else location.hash='#/practice';
  }

  function summary(){
    turn++;clear();
    const {right,length}=score(r);
    if(!finishRound(id,r))return;
    renderHead();choice.hidden=true;
    const review=items.filter(x=>!r.results[x.k]);
    const more=id.startsWith('book-')||id.startsWith('part-')?id:'mix';
    const next=review.length?h('button.btn.school-primary',{onclick:()=>restart('again')},pic('replay'),'Revisit missed'):
      h('button.btn.school-primary',{onclick:()=>restart(more)},pic('play'),'Another round');
    art=painting(r.art,{seed:'complete'});
    const list=h('div.pt-review',heading('Keep reading'),
      items.map(x=>h('a.pt-result',{href:refHref(x)},pic(r.results[x.k]?'check':'replay'),
        artThumb(storyArt(x.b,x.c)),h('div',h('small',x.label+(r.results[x.k]?' · First try':' · Revisit')),h('b',storyTitle(x.b,x.c))),pic('chev-r'))));
    const row=h('div.pt-result-grid',h('section.pt-finish',art.el,
      h('div',cap('Round complete','check'),h('h1',length===1?'One chapter':length+' chapters'),
        h('p',right===length?'Every answer on your first try.':right+' of '+length+' on your first try. We saved the rest for another look.'),
        h('div.pt-feature-row',next,h('a.pt-glass',{href:'#/practice'},'All trails')))),list);
    frame.replaceChildren(row);art.mount();enter(row);alignTop();
    next.focus({preventScroll:true});burstFrom(next,{count:24,power:.75});
  }

  function next(){
    if(isLast())return summary();
    for(let n=1;n<=items.length;n++){
      const ix=(r.at+n)%items.length;
      if(!answerAt(r,items[ix].k))return start(ix);
    }
  }
  function refreshActions(){
    if(!steps||!chapter)return;
    const solved=answerAt(r,items[r.at].k);
    const other=items.length>1&&score(r).answered<items.length-(solved?0:1);
    steps.replaceChildren(route(r,items,start));
    const actions=h('div.pt-question-actions');
    const passage=h('button.pt-clue',{'aria-expanded':String(!reference.hidden),onclick:()=>toggleReference()},pic('book'),h('span',reference.hidden?'See passage':'Hide passage'));
    actions.append(passage);
    if(solved){
      nextBtn=h('button.btn.school-primary.pt-next',{onclick:next},isLast()?'See results':'Next question',pic('arrow-r'));
      actions.append(nextBtn);
    }else if(other){
      actions.append(h('button.pt-text.pt-later',{onclick:next},'Skip for now',pic('chev-r')));
    }
    quiz.el.querySelector('.field-row').replaceChildren(actions);
  }
  function toggleReference(force=false){
    if(!reference||!chapter)return;
    reference.hidden=force?false:!reference.hidden;
    if(!force&&reference.hidden)player.stop();
    refreshActions();
    if(!reference.hidden){
      enter(reference);
      requestAnimationFrame(()=>show(reference,'nearest'));
    }
  }

  function renderQuestion(d){
    const {b,c}=d,x=items[r.at];
    const tr=localId(),key=x.k;
    if(r.keys[key]&&d.key!==r.keys[key]){
      delete r.results[key];delete r.missed[key];
    }
    r.keys[key]=d.key;
    const stamp=turn;
    const caption='Question '+(r.at+1)+' of '+items.length;
    const solved=answerAt(r,key);
    quiz=challenge(d,{pause:()=>player.pause(),replay:true,
      training:{caption,solved,missed:r.missed[key]||[],onMiss:arr=>{r.missed[key]=arr;saveRound(id,r)}},
      onComplete:({correct})=>{
        player.stop();
        answerRound(id,r,d,correct);
        refreshActions();
        chapter?.classList.add('pt-found');
        if(live){
          nextBtn?.focus({preventScroll:true});
          requestAnimationFrame(()=>{
            if(!closed&&stamp===turn&&nextBtn?.getBoundingClientRect().bottom>innerHeight-90)show(nextBtn,'center');
          });
        }
      }
    });
    reference=h('section.pt-reference',{hidden:true});
    const label=formatRef(d.ref);
    const play=h('button.pt-text.pt-hear',{disabled:true,onclick:()=>{
      if(player.state.active){player.toggle();return}
      quiz?.stop();player.excerpt(d.ref.v-1,d.ref.ve-1);
    }},pic('headphones'),'Narrate');
    const refBody=h('div.pt-excerpt',{'aria-live':'polite'},'Loading passage…');
    reference.append(h('div.pt-ref-top',h('b',label+' · '+tr),play),refBody,
      h('div.pt-ref-bottom',link('Read chapter',refHref({b,c}),'book'),link('Atlas',chapterMap(b,c),'map')));
    getChapter(tr,b,c).then(lines=>{
      if(closed||stamp!==turn)return;
      if(!lines.slice(d.ref.v-1,d.ref.ve).some(Boolean))throw Error('Passage unavailable');
      refBody.replaceChildren(...lines.slice(d.ref.v-1,d.ref.ve).map((line,i)=>{
        const v=d.ref.v+i;
        return h('span',{dataset:{v}},h('sup',String(v)),line+' ');
      }));
      // Embedded full-chapter players cannot be excerpted. Prefer a timed
      // reader so listening to a clue never changes the chapter bookmark.
      const tracks=bibleTracks(tr,b,c).filter(t=>t&&!t.embed&&(t.meta||t.onDevice));
      const preferred=settings.narratorBy?.[tr];
      if(!tracks.length){play.hidden=true;return}
      player.configure({id:'practice/'+key,title:x.label,edition:tr,href:refHref(d.ref),key:editionKey(lines),lines,
        tracks,preferred,select:()=>{}});
      play.disabled=false;
    }).catch(()=>{
      if(closed||stamp!==turn)return;
      play.hidden=true;refBody.replaceChildren(h('p','This passage is unavailable offline. Save the translation in Settings to bring it along.'));
    });
    art=painting(d.art,{seed:key});
    steps=h('div.pt-progress');
    chapter=h('div.pt-question'+(solved?'.pt-found':''),h('div.pt-scene',art.el,
      h('div.pt-scene-text',cap(SECTIONS[BOOKS[b].sec].name,'book'),h('h1',x.label),h('p',d.title)),steps),
      h('div.pt-work.field-study',quiz.el,reference));
    refreshActions();
    frame.replaceChildren(chapter);
    if(live)art.mount();
  }
  async function start(i,first=false){
    const stamp=++turn;
    if(!first)clear();
    const back=i<r.at;
    r.at=i;saveRound(id,r);renderHead();choice.hidden=false;
    const x=items[r.at];
    try{
      const d=await discover(x.b,x.c);
      if(closed||turn!==stamp)return;
      if(!d)throw Error('This chapter is unavailable offline.');
      renderQuestion(d);
      if(!first){
        alignTop();enter(chapter,back?-1:1);
        chapter.querySelector('.field-say')?.focus({preventScroll:true});
      }
    }catch(e){
      if(!closed&&turn===stamp)frame.replaceChildren(errorBox(e,()=>start(i)));
    }
  }
  const prepared=start(r.at,true);
  return {el,title:r.title+' · Practice',mounted(){live=true;art?.mount()},prepared,
    destroy(){closed=true;turn++;clear();player.destroy()},
    key(e){
      if(!chapter||!quiz||player.menuOpen||e.altKey||e.metaKey||e.ctrlKey||e.target?.matches?.('select,input,textarea'))return false;
      let target=null;
      if(['1','2','3'].includes(e.key))target=quiz.el.querySelectorAll('.field-choice')[+e.key-1];
      else if(e.key==='ArrowRight'&&nextBtn)target=nextBtn;
      else if(e.key==='Escape'&&!reference.hidden){e.preventDefault();toggleReference();return true}
      if(!target)return false;
      e.preventDefault();target.click();return true;
    }};
}

export default async function view({params,query}){
  const [id]=params;
  const r=id?openRound(id):null;
  if(!r)return home(query);
  const result=round(id,r);
  await result.prepared;
  return result;
}
