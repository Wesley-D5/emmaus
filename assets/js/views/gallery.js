import {showVerses} from '../lib/passage-text.js';
import {holdScene,revealScene} from '../lib/scene-turn.js';
// Browsing begins with one book. Load a preview for nearby cards and a
// single full painting for the plate on display, even in a very long book.
import {h} from '../lib/dom.js';
import {artTour} from '../lib/art-tour.js';
import {icon} from '../lib/icons.js';
import {BOOKS} from '../lib/ref.js';
import {byChapter} from '../lib/folio.js';
import {artThumb,painting} from '../lib/painting.js';
import {themes as galleryThemes,themedArt} from '../lib/gallery-sets.js';
import {motionControls} from '../lib/living/controls.js';
import {viewingArt,openArt} from '../lib/art-lens.js';
import {storyTitle} from '../lib/story-art.js';
import {chapterMap,linksFor} from '../lib/geography.js';
import {isRead} from '../lib/store.js';
import {getChapter,localId} from '../lib/bible.js';
import {paintingNotes,paintingVerses,artSources} from '../content/art-notes.js';

const glyph=name=>h('i',{'aria-hidden':'true',html:icon(name)});
const books=BOOKS.map((book,b)=>{
  const list=book.v.map((v,i)=>{
    const c=i+1,key=book.id+'-'+c,art=byChapter[key];
    return art?{b,c,book,key,art,href:'#/gallery/'+book.id+'/'+c,label:book.name+' '+c}:null;
  }).filter(Boolean);
  return {b,book,list};
}).filter(row=>row.list.length);
const all=books.flatMap(row=>row.list);
const collections=[['book','This book'],...galleryThemes];
const collectionName=ctx=>collections.find(r=>r[0]===ctx.query?.get('collection'))?.[0]||'book';
const choose=ctx=>all.find(s=>s.book.id===ctx.params[0]&&s.c===+ctx.params[1])||
  books.find(b=>b.book.id===ctx.params[0])?.list[0]||all[0];

import {challenge} from '../lib/chapter-study.js';
import {discover} from '../lib/discovery.js';
import {refHref,formatRef,parseRef} from '../lib/ref.js';

// Keep the drawing, the witness of the passage and comparisons with
// surviving objects distinct. Fetch the reader's edition only on request.
function paintingNote(item,signal,play){
  const {key,b,c,book,art}=item;
  const [v,ve]=paintingVerses[key]||[art.start,art.end];
  const ref={b,c,v,ce:c,ve};
  const [title,body,link]=paintingNotes[key]||paintingNotes[book.id];
  const source=artSources[link];
  const version=localId();
  const excerpt=h('blockquote',{'aria-live':'polite'});
  const detail=h('details.plate-history',
    h('summary',h('span','Behind the painting'),glyph('chev-d')),
    h('div.plate-facts',
      h('h3',title),h('p',body),
      h('button.plate-hear',{type:'button',onclick:play},glyph('replay'),'Hear the guide from here'),
      source?h('a.plate-source',{href:source[1],target:'_blank',rel:'noopener noreferrer'},source[0],h('span',{'aria-hidden':'true'},' ↗')):null,
      h('a.plate-focus',{href:refHref(ref)},glyph('book'),formatRef(ref),' · '+version),
      excerpt,
      h('small','AI-assisted painting. Faces, colors and staging are imagined.')));
  let fetched=false;
  detail.addEventListener('toggle',async()=>{
    if(!detail.open||fetched||signal.aborted)return;
    fetched=true;
    excerpt.textContent='Opening the passage…';
    try{
      const text=await getChapter(version,b,c);
      if(signal.aborted)return;
      const verses=text.slice(v-1,ve).map((line,i)=>({b,c,v:v+i,text:line}));
      showVerses(excerpt,verses,version,'This edition places the words in a nearby verse. Open the chapter to compare.');
    }catch{
      if(signal.aborted)return;
      fetched=false;
      excerpt.textContent='Passage unavailable. Reopen when connected or save this translation offline.';
    }
  },{signal});
  return detail;
}


export default function view(ctx){
  if(!all.length)return {el:h('a.btn',{href:'#/library'},'Back to the library'),title:'Chapter gallery'};
  let current,art,quiz,busy,started=false,closed=false,limit=0,lastBook;
  let collection=collectionName(ctx);
  const select=h('select',{'aria-label':'Book of paintings',onchange:e=>location.hash=e.target.value},
    books.map(x=>h('option',{value:x.list[0].href},x.book.name)));
  const more=h('a.plate-download',{},glyph('download'),h('span','Save offline'));
  const any=h('button.plate-random',{onclick:()=>{
    if(all.length===1)return;
    const next=all[(all.indexOf(current)+1+Math.floor(Math.random()*(all.length-1)))%all.length];
    location.hash=next.href;
  },'aria-label':'Surprise me with a chapter',title:'Surprise me with a chapter'},glyph('sparkle'),h('span','Surprise me'));
  const title=h('h1.plate-title');
  const viewAll=h('button.plate-browse',{type:'button'},glyph('expand'),h('span','View collection'));
  const heading=h('header.plate-bar',h('a.plate-home',{href:'#/library'},glyph('chev-l'),'Library'),
    h('h2','Chapter gallery'),h('div.plate-tools',h('label.plate-pick',select,glyph('chev-d')),any,more));
  const info=h('div.plate-info',{'aria-live':'polite','aria-atomic':'true'});
  const stage=h('button.plate-stage',{'aria-label':'View illustration at full size',type:'button',onclick:e=>{
    if(performance.now()<limit){e.preventDefault();return}
    viewShelf(current,stage,art.living.paused);
  }});
  const bar=h('div.plate-arrows');
  const strip=h('nav.plate-strip',{'aria-label':'Chapters in this book'});
  const grid=h('div.plate-grid');
  const question=h('div.plate-question.field-study');
  const enlarge=h('button.plate-enlarge',{type:'button',onclick:()=>stage.click()},glyph('expand'),'Look closer');
  const frame=h('div.plate-frame',stage,enlarge);
  const preview=h('div.plate-preview',frame,h('div.plate-band',info,bar),strip);
  const side=h('aside.plate-side',question);
  const lead=h('div.plate-lead',preview,side);
  const themes=h('div.plate-themes',{role:'group','aria-label':'Browse paintings by theme'},
    collections.map(([id,name])=>h('button',{type:'button',dataset:{collection:id},onclick:()=>{
      if(id===collection)return;
      collection=id;
      history.replaceState(history.state,'',address(current.href));
      populate(current);downloadLink(current.book);
    }},name)));
  const chapterList=h('section.plate-collection',h('div.plate-shelf-head',h('div.plate-label',title,viewAll),themes),grid);
  const el=h('div.plates',heading,lead,chapterList);
  const tour=artTour(el,{
    initialVoice:ctx.query?.get('voice'),resuming:ctx.query?.get('listen')==='resume',
    stopQuestion(){quiz?.stop()},
    changeVoice(){quiz?.voice();if(current)downloadLink(current.book)},
    show(b,c){
      if(closed||!BOOKS[b]?.v[c-1])return;
      const params=[BOOKS[b].id,String(c)];
      history.replaceState(history.state,'',address('#/gallery/'+params.join('/')));
      render({params},true);
      document.title=current.label+' · Chapter gallery · Emmaus';
    }
  });
  let origin=null;
  stage.addEventListener('touchstart',e=>{
    origin=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  stage.addEventListener('touchcancel',()=>{origin=null},{passive:true});
  stage.addEventListener('touchend',e=>{
    const p=e.changedTouches[0];
    if(!origin||!p)return;
    const dx=p.clientX-origin.clientX,dy=p.clientY-origin.clientY;origin=null;
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.8){limit=performance.now()+500;shift(dx<0?1:-1)}
  },{passive:true});
  const shift=n=>{const item=all[all.indexOf(current)+n];if(item)location.hash=item.href};
  function onKey(e){
    if(e.defaultPrevented||viewingArt()||e.shiftKey||e.target.closest?.('select,input,textarea,[role="menu"]'))return;
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();shift(e.key==='ArrowLeft'?-1:1);
  }
  const previous=h('button',{type:'button','aria-label':'Previous painting',onclick:()=>shift(-1)},glyph('arrow-l'));
  const next=h('button',{type:'button','aria-label':'Next painting',onclick:()=>shift(1)},glyph('arrow-r'));
  const count=h('span');
  bar.append(previous,count,next);

  function downloadLink(book){
    const theme=galleryThemes.find(row=>row[0]===collection);
    more.href='#/downloads?kind=art&'+(theme?'collection='+theme[0]:'book='+book.id+'&voice='+tour.voice);
    more.title='Save paintings from '+(theme?.[1]||book.name);
    more.setAttribute('aria-label',more.title);
  }
  function address(href){
    return href+(collection==='book'?'':'?collection='+collection);
  }
  // Keep the reader and narrated tour at their current chapter while a
  // visitor walks through the paintings. The same shelf may mix chapters
  // and illustrations used by lessons.
  function viewShelf(item,opener,paused=false,immersive=false){
    let name=collections.find(r=>r[0]===collection)?.[1];
    let list=collection==='book'?[]:themedArt(collection,all);
    let index=list.indexOf(item);
    if(index<0){
      name=item.book.name;
      list=books.find(x=>x.b===item.b).list;
      index=list.indexOf(item);
    }
    // Store the exact illustration for refresh and sharing without
    // moving the chapter that is reading aloud underneath the viewer.
    const source=address(current.href);
    function display(direction,paused){
      const scene=list[index];
      const {story,art,reference}=scene;
      const ref=story?parseRef(reference):null;
      const read=story?(ref?{href:refHref(ref),text:reference}:null):
        {href:'#/read/'+scene.book.id+'/'+scene.c,text:'Read '+scene.label};
      const alt=story?scene.alt:art.alt;
      const anchor=story?(read?.href?.replace('#/read/','#/gallery/').split('/').slice(0,4).join('/')||current.href):scene.href;
      const target=address(anchor)+(collection==='book'?'?':'&')+'painting='+encodeURIComponent(scene.key||art.key);
      const onDismiss=()=>{
        if(!closed&&location.hash===target){
          history.replaceState(history.state,'',source);
          document.title=current.label+' · Chapter gallery · Emmaus';
        }
      };
      openArt(art.key,{title:story?scene.title:scene.label,caption:alt,alt,reading:read,
        seed:scene.key||art.key,opener,paused,immersive:!direction&&immersive,onDismiss,
        sequence:list.length>1?{name,index,total:list.length,direction,turn(delta,frozen){
          index=(index+delta+list.length)%list.length;
          display(delta,frozen);
        }}:null});
      history.replaceState(history.state,'',target);
      document.title=(story?scene.title:scene.label)+' · Chapter gallery · Emmaus';
    }
    if(index>=0)display(0,paused);
  }
  function storyCard(item){
    const {art,title,reference}=item;
    const button=h('button.plate-card',{type:'button',onclick:()=>viewShelf(item,button)},
      h('div.plate-print',artThumb(art.key)),h('small',reference),h('b',title));
    return button;
  }
  function populate(item){
    const {b,book}=item;
    const [,name]=collections.find(([id])=>id===collection);
    const list=collection==='book'?books.find(row=>row.b===b).list:themedArt(collection,all);
    viewAll.hidden=collection==='book';
    viewAll.setAttribute('aria-label','View '+name+' full screen');
    viewAll.onclick=()=>{if(list.length)viewShelf(list[0],viewAll)};
    for(const btn of themes.children)btn.setAttribute('aria-pressed',String(btn.dataset.collection===collection));
    title.replaceChildren(document.createTextNode(collection==='book'?book.name:name),h('small',list.length===1?'1 painting':list.length+' paintings'));
    grid.replaceChildren(...list.map(row=>{
      if(row.story)return storyCard(row);
      const {b,c,key,art,href,label}=row;
      const card=h('a.plate-card',{href:address(href),dataset:{story:key}},
        h('div.plate-print',artThumb(art.key),isRead(b,c)?h('span.plate-read',{'aria-label':'Read'},glyph('check')):null),
        h('small',label),h('b',storyTitle(b,c)));
      if(item.key===key)card.setAttribute('aria-current','page');
      return card;
    }));
  }
  function chooseBook(item,force=false){
    const {book,b}=item;
    if(lastBook===book&&!force)return;
    lastBook=book;
    const {list}=books.find(x=>x.b===b);
    select.value=list[0].href;
    downloadLink(book);
    if(collection==='book'||force||!grid.children.length)populate(item);
    strip.replaceChildren(...list.map(({c,key,href,label})=>h('a',{href,title:label,dataset:{story:key},'aria-label':label},String(c))));
  }
  function align(){
    if(closed)return;
    const active=strip.querySelector('[aria-current]');
    if(!active)return;
    strip.scrollLeft+=active.getBoundingClientRect().x-strip.getBoundingClientRect().x+(active.offsetWidth-strip.offsetWidth)/2;
  }
  function render(ctx,fromPlayer=false){
    const item=choose(ctx);
    const requested=fromPlayer?collection:collectionName(ctx);
    const changed=requested!==collection;
    collection=requested;
    if(current===item){if(changed)chooseBook(item,true);return}
    const {b,c,book,art:p,key,label}=item;
    const held=holdScene(art),dir=current?item.b-current.b||item.c-current.c:1;
    const bookSwitched=current&&item.b!==current.b;
    const focusCard=document.activeElement?.closest('.plate-card');
    current=item;
    const index=all.indexOf(item),list=books.find(x=>x.b===b).list;
    previous.disabled=index===0;next.disabled=index===all.length-1;
    count.textContent=(list.indexOf(item)+1)+' / '+list.length;
    previous.title=all[index-1]?.label||'Previous painting';
    next.title=all[index+1]?.label||'Next painting';
    busy?.abort();busy=new AbortController();
    const {signal}=busy;
    art?.destroy();quiz?.destroy();quiz=null;
    const sub=storyTitle(b,c);
    art=painting(p.key,{seed:key,fullHeight:true,alt:p.alt});
    const badge=h('span.plate-note','Chapter painting unavailable offline');
    const ad=art.el.querySelector('img');
    ad.addEventListener('error',()=>{if(current===item){stage.classList.add('plate-missing');stage.disabled=enlarge.disabled=true}},{once:true});
    stage.classList.remove('plate-missing');stage.disabled=enlarge.disabled=false;
    stage.replaceChildren(art.el,h('span.plate-loupe',glyph('expand')),badge);
    frame.querySelector('.living-controls')?.remove();
    frame.append(motionControls(art));
    stage.title='Enlarge '+label;stage.setAttribute('aria-label','Enlarge '+label+'. '+p.alt);
    if(started)art.mount();
    revealScene(art,held,dir);
    info.replaceChildren(h('span',label),h('h2',sub));
    const reader='#/read/'+book.id+'/'+c;
    const links=h('div.plate-links',
      h('button.plate-world',{type:'button',onclick:e=>viewShelf(item,e.currentTarget,art.living.paused,true)},glyph('compass'),'Panorama'),
      h('a.plate-main',{href:reader},glyph('book'),'Read'),
      h('a',{href:reader+'?listen=1'},glyph('headphones'),'Narrate'),
      linksFor(b,c).length?h('a',{href:chapterMap(b,c)},glyph('map'),'Map'):null);
    tour.visit(item,fromPlayer);
    if(tour.box.parentNode===side){
      // Keep focus on Play or the voice picker when a new picture arrives.
      side.children[1].replaceWith(links);
      side.children[2].replaceWith(paintingNote(item,signal,tour.replay));
    }else side.replaceChildren(tour.box,links,paintingNote(item,signal,tour.replay),question);
    question.replaceChildren();
    discover(b,c).then(d=>{
      if(signal.aborted||closed||!d)return;
      quiz=challenge(d,{pause:tour.stop,go:r=>location.hash=refHref(r),listen:r=>location.hash=refHref(r)+'?listen=1&range=1'});
      question.replaceChildren(quiz.el);
    });
    chooseBook(item,changed);
    for(const e of el.querySelectorAll('[data-story][aria-current]'))e.removeAttribute('aria-current');
    for(const e of el.querySelectorAll('[data-story="'+key+'"]'))e.setAttribute('aria-current','page');
    if(started){
      if(!fromPlayer&&(focusCard||bookSwitched||lead.getBoundingClientRect().top<0)){
        if(focusCard)stage.focus({preventScroll:true});
        window.scrollTo({top:0,behavior:'instant'});
      }
      requestAnimationFrame(align);
    }
  }
  function open(context){
    render(context);
    const requested=context.query?.get('painting');
    if(requested){
      const item=themedArt(collection,all).find(s=>(s.key||s.art.key)===requested)||all.find(s=>s.key===requested);
      if(item)viewShelf(item,viewAll);
    }
    const listen=context.query?.get('listen');
    if(listen){
      history.replaceState(history.state,'',current.href);
      if(listen==='resume')tour.resume();else tour.begin();
    }
  }
  render(ctx);
  return {el,get title(){return current.label+' · Chapter gallery'},
    mounted(){started=true;art.mount();requestAnimationFrame(align);open(ctx)},
    update:open,key:onKey,
    destroy(){closed=true;tour.destroy();busy?.abort();quiz?.destroy();art?.destroy()}
  };
}
