// Keep the filter URL shareable and every tile an ordinary deep link.
import {h,plural} from '../lib/dom.js';
import {BOOKS,bookIndex,parseRef,formatRef} from '../lib/ref.js';
import {state} from '../lib/store.js';
import {localId} from '../lib/bible.js';
import {ico,glyph} from '../lib/word-tools.js';
import {artThumb,painting} from '../lib/painting.js';
import {guides,subjects} from '../lib/guide-index.js';
import {learningHref} from '../lib/reading-notes.js';
import {studyUrl} from '../lib/study-url.js';

const labels={passage:'Passages',word:'Words',chapter:'Chapters'};
const types={passage:'Perspectives',word:'Word study',chapter:'Chapter question'};
const actions={passage:'Compare readings',word:'Explore the word',chapter:'Try the question'};
const icons={passage:'people',word:'lang',chapter:'target'};
const pageSize=24;

export default function view({query}){
  const tr=localId();
  const home=h('a',{href:'#/library'},ico('chev-l'),'Library');
  const tools=h('nav.guide-crumb',{'aria-label':'Breadcrumb'},home,h('span','Study questions'));
  const node=h('div.guide-index');
  const lead=h('section.guide-lead',{'aria-label':'Featured study'});
  const artPlace=h('div.guide-art'),intro=h('div.guide-intro',{'aria-live':'polite'});
  const isFilter=()=>!!(field.value.trim()||kind||book.value);
  const random=h('button.guide-surprise',{type:'button',onclick:()=>cycle(true)},ico('sparkle'),'Surprise me');
  let alive=false,art=null,chosen,limit=pageSize,filtered=guides,kind=Object.hasOwn(labels,query.get('type'))?query.get('type'):'';
  const field=h('input',{type:'search',placeholder:'Try “grace”, John 1 or logos','aria-label':'Search study questions',maxlength:115,value:(query.get('q')||'').slice(0,115)});
  const book=h('select',{'aria-label':'Filter by book'},h('option',{value:''},'All books'),BOOKS.map(b=>h('option',{value:b.id},b.name)));
  if(BOOKS.some(b=>b.id===query.get('book')))book.value=query.get('book');
  const reset=h('button.guide-reset',{onclick:()=>{kind='';book.value='';field.value='';draw();field.focus()}},'Clear filters');
  const counts=h('span',{role:'status'});
  const choose=h('div.guide-types',{role:'group','aria-label':'Study type'});
  const tiles=h('div.guide-list');
  const more=h('button.btn.btn-soft.guide-more',{onclick:()=>{
    const was=limit;
    limit+=pageSize;
    const add=filtered.slice(was,limit).map(tile);
    tiles.append(...add);showMore();
    add[0]?.focus({preventScroll:true});
  }},'Show more');
  const section=h('section.guide-index-body',{'aria-label':'Browse studies'});
  const totals=h('div.guide-totals',counts,reset);
  const form=h('div.guide-controls',{role:'search'},
    h('label.guide-search',ico('search'),field),book,choose);
  const heroActions=h('div.guide-lead-actions');
  lead.append(artPlace,h('div.guide-note',intro,heroActions));
  const blank=h('div.guide-empty');
  section.append(form,totals,tiles,blank,more);
  node.append(tools,lead,section);
  for(const [key,title] of Object.entries({'':'All',...labels})){
    const button=h('button',{type:'button',dataset:{kind:key},onclick:()=>{kind=key;draw()}},title);
    choose.append(button);
  }
  const caption=d=>d.kind==='chapter'&&state.discoveries[d.r.b+'.'+d.r.c]?'Answered':d.kind==='passage'?d.count+' readings':types[d.kind];
  function feature(d){
    if(!d||chosen===d)return;
    chosen=d;art?.destroy();
    art=painting(d.art,{priority:true,seed:d.ref+d.title});
    artPlace.replaceChildren(art.el);
    const words=d.kind==='word';
    intro.replaceChildren(
      h('div.guide-meta',ico(icons[d.kind]),h('span',types[d.kind]+' · '+d.ref)),
      h('h1',h('a',{href:d.url(tr)},d.title)),
      words?h('div.guide-script',glyph(d.script,d.id),h('i',d.latin),h('span',d.id)):h('p',d.kind==='passage'?d.summary.split(/(?<=[.!?])\s/).slice(0,2).join(' '):d.summary));
    heroActions.replaceChildren(h('a',{href:d.url(tr)},actions[d.kind],ico('arrow-r')),random);
    if(alive)art.mount();
  }
  function cycle(change=false){
    const options=filtered.filter(r=>r!==chosen);
    if(!options.length)return;
    if(change)feature(options[Math.floor(Math.random()*options.length)]);
    else{
      const preferred=options.filter(r=>r.kind==='passage');
      const list=preferred.length?preferred:options;
      const date=new Date(),n=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
      feature(list[n%list.length]);
    }
  }
  function teaser(s){
    const [first,second]=s.split(/(?<=[.!?])\s/);
    return second&&first.length<23&&second.length<95?first+' '+second:first;
  }
  function tile(d){
    const words=d.kind==='word';
    return h('a.guide-card',{href:d.url(tr),dataset:{kind:d.kind}},
      h('div.guide-crop',artThumb(d.art),
        words?h('div.guide-type',glyph(d.script,d.id),h('small',d.latin)):null,
        h('span',ico(icons[d.kind]),caption(d))),
      h('div.guide-card-copy',h('small',d.ref),h('h2',d.title),
        words?h('p',teaser(d.summary)):null,
        h('div.guide-foot',h('span',words?d.id:d.kind==='chapter'?d.summary:actions[d.kind]),ico('arrow-r'))));
  }
  function showMore(){
    more.hidden=filtered.length<=limit;
    more.textContent='Show '+Math.min(pageSize,Math.max(0,filtered.length-limit))+' more';
  }
  function draw(write=true){
    const q=field.value.trim();
    for(const button of choose.children)button.setAttribute('aria-pressed',String(button.dataset.kind===kind));
    filtered=subjects(q,kind,book.value);
    counts.textContent=plural(filtered.length,'study','studies')+(book.value?' in '+BOOKS[bookIndex(book.value)].name:'');
    reset.hidden=!isFilter();
    const has=filtered.length>0;
    random.hidden=filtered.length<2;
    tiles.hidden=!has;blank.hidden=has;
    // Avoid changing a large animated painting on each keystroke.
    lead.hidden=!has||!!q;
    if(!lead.hidden){
      if(!chosen)cycle();
      else if(!filtered.includes(chosen))feature(filtered[0]);
    }
    limit=pageSize;
    tiles.replaceChildren(...filtered.slice(0,limit).map(tile));
    showMore();
    if(!has){
      const r=q&&parseRef(q);
      const attempt=r&&r.c?{...r,v:r.v||1,ve:r.ve||1}:null;
      const href=attempt?learningHref(attempt,tr):q?'#/search?q='+encodeURIComponent(q):'#/guides?book='+book.value;
      const title=attempt?'Study '+formatRef(attempt):q?'Search the Bible':'Browse all studies in this book';
      blank.replaceChildren(h('h2','No studies match these filters'),h('p','Try a shorter phrase, another type of study or a different book.'),h('a.btn.btn-accent',{href},title,ico('arrow-r')));
    }
    if(write){
      const qv=new URLSearchParams();
      if(kind)qv.set('type',kind);
      if(book.value)qv.set('book',book.value);
      if(q)qv.set('q',q);
      studyUrl('#/guides'+(qv.size?'?'+qv:''));
    }
  }
  field.addEventListener('input',()=>draw());
  book.addEventListener('change',()=>draw());
  draw(false);
  return {el:node,title:'Study questions',mounted(){alive=true;art?.mount()},destroy(){alive=false;art?.destroy()}};
}
