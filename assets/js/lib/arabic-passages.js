import {h,fmt,plural} from './dom.js';
import {BOOKS,refHref,formatRef,fromGv} from './ref.js';
import {readingRef} from './numbering.js';
import {getChapter,searchLexicon,getOrig} from './bible.js';
import {referenceData} from './reference-data.js';
import {positions} from './phrase-links.js';
import {arabicLink} from './arabic-search.js';
import {arabicKey} from './arabic-key.js';
import {parallel} from '../content/van-dyck.js';
import {verseId} from './passage-text.js';
import {surface} from './spelling.js';
import {phraseLabel} from './word-meaning.js';
import {icon} from './icons.js';

const batch=12;
const groupByBook=(entries,scope,only)=>{
  const books=new Map();
  for(const entry of entries){
    if(only&&entry.id!==only)continue;
    for(const code of entry.arabic){
      const g=Math.floor(code/256);
      const {b}=fromGv(g);
      const book=BOOKS[b];
      if(scope!=='all'&&scope!==book.t&&scope!==book.sec&&scope!==book.id)continue;
      if(!books.has(b))books.set(b,new Map());
      const verses=books.get(b);
      if(!verses.has(g))verses.set(g,[]);
      verses.get(g).push({code,id:entry.id,gloss:entry.g});
    }
  }
  return new Map([...books].sort(([a],[b])=>a-b));
};
function arabicCard(translation,query,g,hits,original,english,tr){
  const p=fromGv(g),ref=readingRef(p,tr);
  const row=translation?.ar?.[p.c-1]?.[p.v-1];
  if(!row)throw Error('Arabic text missing');
  const [words,links,num]=row;
  const marks=new Set(),options=[];
  for(const {code,id,gloss} of hits){
    const i=code%256,w=original[i];
    const pos=positions(links[i]);
    if(id!==w?.[3]||query!==arabicKey(pos.map(n=>words[n-1]).join(' ')))throw Error('Different wording');
    for(const slot of pos)marks.add(slot);
    const greek=p.b>=39;
    const letter=h('b',{lang:greek?'grc':w[4]?.startsWith('A')?'arc':'he',dir:greek?'ltr':'rtl',class:greek?'grk':'heb'},surface(w[0]));
    options.push(h('a.ar-term',{href:arabicLink(id,code)},letter,h('span',phraseLabel(w)||gloss),h('i',{html:icon('chev-r')})));
  }
  const text=h('p.ar-match',{dir:'rtl',lang:'ar'},words.map((s,i)=>[i?' ':'',marks.has(i+1)?h('mark',s):s]));
  const read=h('a.ar-ref',{href:refHref(ref)+'?t='+tr},formatRef({...ref,ce:ref.c,ve:ref.v})+' · '+tr,h('i',{html:icon('arrow-r')}));
  return h('article.ar-result',read,num?h('small','Van Dyck · '+num):null,text,
    english?h('p.ar-line',{'data-scripture':verseId(ref,tr)},english):null,h('div.ar-tags',options));
}
// Load just the selected book. The index stores verse/word offsets.
// Recheck both sides of every link before surfacing a passage.
export function arabicPassages(query,tr,scope){
  const key=arabicKey(query);
  const stage=h('div.ar-search',{'aria-live':'polite'},h('p','Finding Arabic passages…'));
  const replay=fn=>h('button.btn.btn-soft',{type:'button',onclick:fn},'Try again');
  async function start(){
    let entries;
    try{entries=await searchLexicon(query,Infinity)}catch{
      stage.replaceChildren(h('p','The Arabic word index is unavailable.'),replay(start));return;
    }
    const inRange=entries.filter(e=>groupByBook([e],scope).size);
    const intro=h('p.ar-info','Van Dyck · Matches attached letters and ignores vowel marks. ',
      h('a',{href:'#/words?q='+encodeURIComponent(query)},'Explore the source words'));
    if(!inRange.length){
      stage.replaceChildren(intro,h('h3',entries.length?'No links in this section':'No tagged expression found'),
        h('p',entries.length?'Choose Whole Bible to see the other results.':'Try a single word or choose an example.'),
        h('div.ar-tags',['سلام','الكلمة','قلب'].map(text=>h('a.ar-term',{dir:'rtl',lang:'ar',href:'#/search?q='+encodeURIComponent(text)},text))));
      return;
    }
    const bookSelect=h('select',{'aria-label':'Arabic results by book'});
    const termSelect=h('select',{'aria-label':'Source word'},h('option',{value:''},'All words'),
      inRange.map(e=>h('option',{value:e.id},[e.w,e.t,e.g].filter(Boolean).join(' · ').slice(0,85))));
    const meta=h('p.ar-count');
    const filter=h('div.ar-options',bookSelect,inRange.length>1?termSelect:null);
    const list=h('div.ar-list');
    const more=h('button.btn.btn-soft',{type:'button',hidden:true},'More passages');
    let grouped,verses,ticket=0;
    function chooseTerm(){
      const previous=+bookSelect.value;
      grouped=groupByBook(inRange,scope,termSelect.value);
      const total=[...grouped.values()].reduce((s,t)=>s+t.size,0);
      meta.textContent=plural(total,'verse')+' across '+plural(grouped.size,'book')+' · Tap a word to study it.';
      bookSelect.replaceChildren(...[...grouped].map(([b,set])=>h('option',{value:String(b)},BOOKS[b].name+' · '+fmt(set.size))));
      if(grouped.has(previous))bookSelect.value=String(previous);
      chooseBook();
    }
    function chooseBook(){
      verses=[...grouped.get(+bookSelect.value)].sort(([a],[b])=>a-b);
      list.replaceChildren();
      page(0);
    }
    async function page(at){
      const mine=++ticket;
      more.hidden=true;
      const wait=h('p.ar-loading','Opening '+BOOKS[+bookSelect.value].name+'…');
      list.append(wait);
      try{
        const book=BOOKS[+bookSelect.value].id;
        const data=await referenceData('study/'+book+'.json',parallel[book]);
        if(ticket!==mine)return;
        if(!data)throw Error();
        const cards=await Promise.all(verses.slice(at,at+batch).map(async([g,links])=>{
          const r=fromGv(g),ref=readingRef(r,tr);
          const [src,en]=await Promise.all([getOrig(r.b,r.c,r.v,'BSB'),getChapter(tr,ref.b,ref.c)]);
          return arabicCard(data,key,g,links,src,en[ref.v-1],tr);
        }));
        if(ticket!==mine)return;
        wait.replaceWith(...cards);
        const left=verses.length-at-cards.length;
        more.hidden=left<=0;
        more.textContent=left>0?'More passages · '+fmt(left)+' left':'';
        more.onclick=()=>page(at+batch);
      }catch{
        if(ticket===mine)wait.replaceWith(h('p','This book could not be loaded.'),replay(()=>{list.replaceChildren();page(0)}));
      }
    }
    bookSelect.onchange=chooseBook;
    termSelect.onchange=chooseTerm;
    stage.replaceChildren(intro,meta,filter,list,more);
    chooseTerm();
  }
  start();
  return stage;
}
