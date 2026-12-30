import {verseNode,verseId} from '../lib/passage-text.js';
import {changeStudyEdition} from '../lib/study-url.js';
import {compareFaiths} from '../lib/traditions.js';
// Enter from the reader or a word. Every word, parallel and neighbour carries
// the exact verse and edition, including duplicate words in the same verse.
import {h,clamp} from '../lib/dom.js';
import {studyRef,readingRef,numbering,printedLast} from '../lib/numbering.js';
import {BOOKS,bookIndex,gv,fromGv,formatRef,refHref,TOTAL_VERSES} from '../lib/ref.js';
import {availableTranslations,getChapter,getOrig,getXrefs,getVerseText,localId} from '../lib/bible.js';
import {address,learningHref,readingAt,sharedReading,notesAt,sourceBrowser,animateIn} from '../lib/reading-notes.js';
import {chapterScope,versePlayer,originalLine} from '../lib/word-context.js';
import {ico} from '../lib/word-tools.js';
import {painting,artThumb} from '../lib/painting.js';
import {passageArt} from '../lib/story-art.js';
import {linksFor,chapterMap} from '../lib/geography.js';
import {lessonLinks} from '../lib/chapter-study.js';
import {copyText} from '../lib/ui.js';

function movement(el,move){
  let at=null;
  el.addEventListener('touchstart',e=>{
    at=e.touches.length===1&&!e.target.closest('button,a,select,input')?e.touches[0]:null;
  },{passive:true});
  el.addEventListener('touchcancel',()=>at=null,{passive:true});
  el.addEventListener('touchend',e=>{
    const from=at;at=null;
    if(!from||from.clientX<28||from.clientX>innerWidth-28||!window.getSelection()?.isCollapsed)return;
    const t=e.changedTouches[0];
    const dx=t.clientX-from.clientX,dy=t.clientY-from.clientY;
    if(Math.abs(dx)>69&&Math.abs(dx)>2.3*Math.abs(dy))move(dx>0?-1:1);
  },{passive:true});
}
function original(r,words,tr){
  if(!words.length)return null;
  const rtl=r.b<39;
  const language=!rtl?'Greek':words.some(w=>/^A[:.]/.test(w[4]))?'Aramaic':'Hebrew';
  const data={r,tr,words,ix:[],e:{id:rtl?'H':'G'}};
  return h('section.cx-box.pv-words',h('div.cx-label',ico('lang'),'Word study'),h('h2','Explore the '+language),
    h('p.cx-help','Choose a word to see what it means here. The short labels from STEPBible follow '+language+' word order.'+(rtl?' Read from right to left.':'')+(words.some(w=>w[5])?' TR marks forms in the traditional Greek text only.':'')),
    originalLine(data));
}

async function scene(r,tr,g){
  // Cross chapter divisions within the same book. Do not attach the end of
  // another book to its successor, or number a missing verse as its neighbour.
  const points=[];
  for(let i=Math.max(0,g-5);i<=Math.min(TOTAL_VERSES-1,g+5);i++){
    const q=fromGv(i);
    if(q.b===r.b)points.push({q,i});
  }
  const lines=await Promise.all(points.map(async ({q,i})=>{
    const line=await getVerseText(i,tr).catch(()=>'');
    return line?{q,i,line}:null;
  }));
  const passage=h('div.pv-beside'),heading=h('h2');
  let wide=false;
  const button=h('button.lx-go',{onclick:()=>{wide=!wide;show();animateIn(passage)}});
  function show(){
    const visible=lines.filter(v=>v&&(wide||Math.abs(v.i-g)<=1));
    const first=visible[0]?.q,last=visible.at(-1)?.q;
    heading.textContent=first?formatRef({...first,ce:last.c,ve:last.v}):'Before and after';
    passage.replaceChildren(...visible.map(({q,i,line})=>{
      const label=q.c===r.c?String(q.v):q.c+':'+q.v;
      const inside=[h('sup',label),verseNode(q,tr,line)];
      return i===g?h('div.pv-here',{'aria-current':'true'},inside):
        h('a',{href:learningHref(q,tr),'aria-label':address(q)+' · '+line},inside);
    }));
    button.replaceChildren(ico(wide?'chev-u':'chev-d'),wide?'Show less':'Read further');
    button.setAttribute('aria-expanded',String(wide));
    button.hidden=lines.filter(Boolean).length<=visible.length&&!wide;
  }
  show();
  return h('section.cx-box.pv-flow',h('div.cx-label',ico('book'),'Read in context'),
    heading,passage,
    h('div.pv-move',button,h('a.lx-go',{href:refHref(r)+'?t='+tr},'Open chapter',ico('arrow-r'))));
}
async function echoes(r,tr){
  const refs=(await getXrefs(r.b,r.c,r.v).catch(()=>[])).slice(0,6);
  if(!refs.length)return null;
  // Load one target book at a time as requested. A single cross-reference
  // can point to a much larger per-book asset on a metered connection.
  const choice=h('div.cx-choices',{role:'group','aria-label':'Related passages'});
  const sample=h('div.pv-sample',{'aria-live':'polite'});
  let token=0;
  async function select(k){
    Array.from(choice.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(k===i)));
    const n=++token,q=refs[k];
    const line=await getVerseText(gv(q.b,q.c,q.v),tr).catch(()=>'');
    if(n!==token)return;
    sample.replaceChildren(h('a.pv-preview',{href:learningHref(q,tr)},artThumb(passageArt(q)),h('span',
      h('b',address(q)),h('p',line?verseNode(q,tr,line):'Open this passage in another edition.'),h('small','Explore this verse',ico('arrow-r')))));
    animateIn(sample);
  }
  refs.forEach((q,i)=>choice.append(h('button',{onclick:()=>select(i)},address(q))));
  await select(0);
  return h('section.cx-box.pv-echoes',h('div.cx-label',ico('link'),'Cross-references'),h('h2','Where else does this lead?'),choice,sample);
}

export default async function view({params,query}){
  const b=bookIndex(params[0]);
  if(b<0)return {el:h('div.wrap',h('h2','Book unavailable'),h('a.btn',{href:'#/read'},'Open the Bible')),title:'Passage context'};
  const tr=localId(query.get('version')||query.get('t')||undefined);
  const c=clamp(+params[1],1,BOOKS[b].v.length),last=printedLast(b,c,tr,BOOKS[b].v[c-1]);
  const v=clamp(+params[2],1,last);
  const r={b,c,v,ce:c,ve:v},g=gv(b,c,v),title=address(r);
  const indexed=studyRef(r,tr),layout=numbering(r,tr);
  const href=refHref(r)+'?t='+tr;
  const root=h('div.ws-page.cx-page.pv-page',{dataset:{color:b<39?'gold':'sky'}});
  const player=versePlayer(root,r);
  const [chapter,words,notes,around,threads]=await Promise.all([
    getChapter(tr,b,c).catch(()=>[]),getOrig(b,c,v,tr).catch(()=>[]),notesAt(indexed).catch(()=>[]),scene(r,tr,g),echoes(indexed,tr)
  ]);
  const text=chapter[v-1];
  const art=painting(passageArt(r),{seed:title});
  const reading=readingAt(indexed);
  const compare=sharedReading(r,reading,tr,1);
  const originalWords=original(r,words,tr);
  const source=sourceBrowser(indexed,notes);
  const versions=h('select',{'data-study-edition':'','aria-label':'Verse translation',onchange:()=>changeStudyEdition(versions,learningHref(readingRef(indexed,versions.value),versions.value))},
    availableTranslations().map(t=>h('option',{value:t.id,selected:t.id===tr},t.id)));
  const line=text?text:chapter.length?'This edition has no separate verse here. Choose another translation to compare.':'Connect to the internet or open a downloaded translation.';
  const controls=h('div.cx-verse-tools.pv-tools',versions,text?player.control(tr,chapter):null,
    text?h('button.pv-copy',{'aria-label':'Copy verse',title:'Copy verse',onclick:()=>copyText(text+'\n— '+title+' ('+tr+')','Verse copied')},ico('copy')):null);
  const jump=h('select',{'aria-label':'Choose verse',onchange:()=>location.hash=learningHref({...r,v:Number(jump.value)},tr)},
    Array.from({length:last},(_,i)=>h('option',{value:i+1,selected:i+1===v},'Verse '+(i+1))));
  function move(delta){
    const next=g+(layout&&v===13&&delta===1?2:delta);
    if(next>=0&&next<TOTAL_VERSES){
      const q=fromGv(next);
      location.hash=learningHref(numbering(q,tr)&&q.v===14?readingRef(q,tr):q,tr);
    }
  }
  const step=(delta,arrow)=>h('button',{'aria-label':delta===1?'Next verse':'Previous verse',disabled:g+delta<0||g+delta>=TOTAL_VERSES,onclick:()=>move(delta)},ico(arrow));
  const top=h('nav.pv-head',{'aria-label':'Verse navigation'},
    h('a.lx-go',{href},ico('arrow-l'),h('span','Bible')),
    h('div.pv-step',step(-1,'chev-l'),jump,step(1,'chev-r')),
    h('a.lx-go',{href:chapterMap(b,c,linksFor(b,c,v).length?v:null),'aria-label':'Open map'},ico('map'),h('span','Map')));
  const intro=h('header.cx-cover.pv-cover',art.el,h('div.cx-copy',h('div.cx-kicker','Passage study'),
    h('h1',title),h('blockquote',{class:line.length>195?'long':'','data-scripture':text?verseId(r,tr):null},line),controls,layout?h('p.cx-help',layout):null));
  movement(intro,move);
  const frame=chapterScope({r,tr});
  // Put the readings directly under the passage on phones, and give the
  // continuous text and historic voices independent room on wide displays.
  const left=h('div.cx-left',around,originalWords,threads);
  const more=lessonLinks(b,c,2);
  const right=h('div.cx-right',compare,compareFaiths(r),source,frame,more?h('div.cx-box.pv-more',more):null);
  root.append(top,intro,h('div.cx-context',h('div.cx-duet',left,right)));
  return {el:root,title:title+' in context',mounted:()=>art.mount(),destroy:()=>{player.destroy();art.destroy()},
    key:e=>{if(!e.shiftKey&&!e.defaultPrevented&&['ArrowLeft','ArrowRight'].includes(e.key)){move(e.key==='ArrowRight'?1:-1);e.preventDefault()}}};
}
