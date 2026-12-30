import {verseId} from './passage-text.js';
import {guidesById,sameSentence} from '../content/word-senses.js';
import {STORIES} from '../content/word-stories.js';
import {h} from './dom.js';
import {ico,glyph,entryHref} from './word-tools.js';
import {parseRef,gv} from './ref.js';
import {readingRef} from './numbering.js';
import {getChapter,getOrig} from './bible.js';
import {wordMarks,splitVerse,wordingNote} from './verse-alignment.js';

const at=ref=>{const r=parseRef(ref);return gv(r.b,r.c,r.v)};
const example=(id,ref)=>STORIES[id]?.find(row=>row[0]===ref);
const compact=new Map(sameSentence.flatMap(([ref,id,other,label])=>[
  [at(ref)+'/'+id,{ref,id:other,label}],[at(ref)+'/'+other,{ref,id,label}]
]));

// A companion tag can be a second sense or a different term. Show the
// actual token so the two are never presented as interchangeable.
export function companion(d){
  const compare=compact.get(d.g+'/'+d.e.id);
  if(!compare)return null;
  const {ref,id,label}=compare;
  const token=d.words.findIndex(w=>w[3]===id);
  if(token<0)return null;
  const word=d.words[token],row=example(id,ref);
  return h('a.cx-related',{href:entryHref(id,ref,d.tr,token)},glyph(word[0],id),
    h('span',h('small','Same sentence · '+word[1]),h('b',row?.[1]||label)),ico('arrow-r'));
}

export function wordComparison(d){
  const guide=guidesById.get(d.e.id);
  if(!guide)return null;
  let selected=guide.examples.findIndex(([id,ref])=>id===d.e.id&&at(ref)===d.g);
  if(selected<0)selected=0;
  const nav=h('div.sense-nav',{role:'group','aria-label':'Uses of '+d.e.t});
  const result=h('div.sense-sample',{'aria-live':'polite'});
  let version=0;
  async function show(n){
    const current=++version;
    selected=n;
    const [id,ref]=guide.examples[n],data=example(id,ref);
    const r=parseRef(ref),printed=readingRef(r,d.tr);
    const here=d.g===at(ref)&&d.e.id===id;
    for(const [i,button] of Array.from(nav.children).entries())button.setAttribute('aria-pressed',String(n===i));
    const target=entryHref(id,ref,d.tr);
    const head=h('div.sense-head',h('b',data[1]),h('small',ref+' · '+d.tr));
    const line=h('blockquote',{hidden:true});
    result.replaceChildren(head,line,h('p',data[2]),
      here?h('small','Your current verse'):h('a.cx-under',{href:target},'Study this use',ico('arrow-r')));
    const [chapter,words]=await Promise.all([
      d.r.b===r.b&&d.r.c===r.c?d.chapter:getChapter(d.tr,r.b,r.c).catch(()=>[]),
      at(ref)===d.g?d.words:getOrig(r.b,r.c,r.v).catch(()=>[])
    ]);
    if(current!==version)return;
    const verse=chapter[printed.v-1];
    if(!verse)return;
    const {spans}=wordMarks(id,data,d.tr,verse,words.filter(w=>w[3]===id));
    const {runs}=splitVerse(verse,spans,text=>h('mark',text));
    line.dataset.scripture=verseId(printed,d.tr);
    line.replaceChildren(...runs);
    const clue=wordingNote(id,ref,d.tr);
    if(clue)line.after(h('p.cx-help',clue));
    line.hidden=false;
  }
  for(const [i,[,,label]] of guide.examples.entries()){
    nav.append(h('button',{type:'button',onclick:()=>{if(i!==selected)show(i)}},label));
  }
  const source='https://biblehub.com/'+(d.e.id[0]==='G'?'greek/':'hebrew/')+parseInt(d.e.id.slice(1),10)+'.htm';
  const card=h('section.cx-box.sense-lab',h('div.cx-label',ico('columns'),'Compare uses'),
    h('h2',guide.title),h('p',guide.meaning),nav,result,
    h('a.sense-cite',{href:source,target:'_blank',rel:'noopener noreferrer'},'Lexicon references · Bible Hub',ico('external')));
  show(selected);
  return card;
}
