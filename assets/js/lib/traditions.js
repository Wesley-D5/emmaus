// A comparison belongs to explicit passages and names the sources it uses.
import {h} from './dom.js';
import {iconEl as ic} from './icons.js';
import {BOOKS,bookIndex,formatRef,parseRef,gv} from './ref.js';
import {getVerseText,localId} from './bible.js';
import {artThumb} from './painting.js';
import {byChapter} from './folio.js';
import {passageArt} from './story-art.js';
import {studyUrl} from './study-url.js';
import {comparisons} from '../content/tradition-notes.js';

const home='#/learn?tab=faiths';
const focus=g=>home+'&study='+g.id;
const passage=g=>{
  const [id,c,v]=g.url.split('/');
  return {b:bookIndex(id),c:Number(c),v:Number(v)};
};
// Some opening scenes sit outside the verses that introduce a question.
const pictures={baptism:'rom-6',sabbath:'deu-5',images:'exo-32',confession:'psa-32',woman:'dragon'};
const picture=g=>{
  const key=pictures[g.id];
  return artThumb(byChapter[key]?.key||key||passageArt(passage(g)));
};
const forVerse=r=>comparisons.filter(g=>g.matches.some(([b,c,a,z])=>
  BOOKS[r?.b]?.id===b&&r?.c===c&&r.v>=a&&r.v<=z));
export const traditionAt=r=>{const g=forVerse(r)[0];return g&&{title:g.title,href:focus(g)}};

function source([name,body,label,href],expanded=false){
  return h('details',{open:expanded},h('summary',name,ic('chev-d')),h('p',body),
    h('a.fa-source',{href,target:'_blank',rel:'noopener noreferrer'},label,ic('external')));
}
function discuss(g){
  return h('div.fa-question',h('small','Read it again'),h('p',g.question));
}
function inline(g){
  const rows=g.rows.map(row=>source(row));
  const all=h('button',{type:'button',onclick:()=>{
    const open=rows.some(d=>!d.open);
    for(const row of rows)row.open=open;
    update();
  }});
  function update(){
    const open=rows.every(d=>d.open);
    all.textContent=open?'Close all':'Read all';
    all.setAttribute('aria-label',(open?'Close all readings on ':'Read all perspectives on ')+g.title);
  }
  update();
  for(const row of rows)row.addEventListener('toggle',update);
  return h('section.cx-box.beliefs',h('div.fa-intro',h('small','Faiths & traditions'),all),
    h('h2',g.title),h('p',g.shared),h('div.fa-sources',rows),discuss(g),
    h('a.fa-visit',{href:focus(g)},'Explore this question',ic('arrow-r')));
}

export function compareFaiths(r){
  const matches=forVerse(r);
  if(!matches.length)return null;
  const el=inline(matches[0]);
  for(const g of matches.slice(1))el.append(h('a.fa-visit',{href:focus(g)},g.title,ic('arrow-r')));
  return el;
}

// Give the reader a passage to return to without closing a source or losing
// the comparison. A failed text download still leaves working reader links.
function feature(g,back){
  const r=passage(g),tr=localId();
  const excerpt=h('div.fa-excerpt',h('small',formatRef(r)+' · '+tr));
  getVerseText(gv(r.b,r.c,r.v),tr).then(line=>{
    if(line)excerpt.append(h('blockquote',line));else excerpt.remove();
  }).catch(()=>excerpt.remove());
  const next=comparisons[(comparisons.indexOf(g)+1)%comparisons.length];
  const read=h('div.fa-scene',picture(g),h('div',h('small',g.ref.startsWith(g.tag)?g.ref:g.tag+'  ·  '+g.ref),
    h('h2',g.title),excerpt,h('p',g.prompt),
    h('a.fa-visit',{href:'#/context/'+g.url+'?version='+encodeURIComponent(tr)},ic('book'),'Open passage in context')));
  const hear=h('div.fa-views',h('h3','What to compare'),h('p',g.shared),
    h('div.fa-sources',g.rows.map(row=>source(row,true))),discuss(g),
    h('p.fa-footnote','Each summary follows the linked source. People within a tradition can disagree.'),
    h('a.fa-visit',{href:focus(next)},'Next question · '+next.title,ic('arrow-r')));
  return h('section.fa-library',h('a.fa-visit',{href:back},ic('arrow-l'),'All questions'),
    h('div.fa-feature',read,hear));
}

const topics=['All',...new Set(comparisons.map(g=>g.topic))];
const plain=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'')
  .replace(/[^a-z0-9]+/g,' ').trim();
function searchable(g){
  const passages=g.matches.map(([b,c,a,z])=>{
    const name=BOOKS[bookIndex(b)].name;
    // Also accept a precise linked verse, such as John 3:16.
    return Array.from({length:z-a+1},(_,i)=>name+' '+c+':'+(a+i)).join(' ');
  });
  return plain([g.tag,g.topic,g.ref,g.title,g.shared,g.prompt,g.question,
    ...g.rows.flatMap(row=>row.slice(0,3)),...passages].join(' '));
}
const referenceIndex=new Map();
export function faithShelf(query=new URLSearchParams()){
  const selected=comparisons.find(g=>g.id===query.get('study'));
  let active=topics.includes(query.get('group'))?query.get('group'):'All';
  const filter=h('input',{type:'search',value:(query.get('find')||'').slice(0,96),maxlength:96,
    placeholder:'Passage, question or tradition','aria-label':'Find a question',autocomplete:'off',spellcheck:'false'});
  function address(){
    return home+(active==='All'?'':'&group='+encodeURIComponent(active))+
      (filter.value?'&find='+encodeURIComponent(filter.value):'');
  }
  if(selected)return feature(selected,address());
  const grid=h('div.fa-grid'),count=h('span',{role:'status','aria-live':'polite'});
  const chips=topics.map(topic=>h('button',{type:'button',onclick:()=>{active=topic;refresh()}},topic));
  const clear=()=>{active='All';filter.value='';refresh();filter.focus()};
  function refresh(save=true){
    chips.forEach((b,i)=>b.setAttribute('aria-pressed',String(topics[i]===active)));
    const ref=/[0-9]/.test(filter.value)&&parseRef(filter.value);
    const words=plain(filter.value).split(' ').filter(Boolean);
    const list=comparisons.filter(g=>{
      if(active!=='All'&&active!==g.topic)return false;
      if(ref)return g.matches.some(([id,c,a,z])=>{
        if(BOOKS[ref.b].id!==id||c<ref.c||c>ref.ce)return false;
        return !(c===ref.c&&z<(ref.v||1)||c===ref.ce&&ref.ve&&a>ref.ve);
      });
      if(!words.length)return true;
      if(!referenceIndex.has(g))referenceIndex.set(g,searchable(g));
      return words.every(w=>referenceIndex.get(g).includes(w));
    });
    count.textContent=list.length+(list.length===1?' question':' questions');
    const href=address();
    if(save)studyUrl(href);
    grid.replaceChildren(...list.map(g=>h('a.fa-tile',{href:href+'&study='+g.id},picture(g),
      h('div',h('small',g.ref),h('h3',g.title),h('p',g.rows.map(row=>row[0].split(' · ')[0]).join('  ·  ')),
        h('span','Compare '+g.rows.length+' perspectives',ic('arrow-r'))))));
    if(!list.length)grid.append(h('div.fa-empty',h('h3','No questions match that search.'),
      h('button.btn',{type:'button',onclick:clear},'Show all questions')));
  }
  filter.addEventListener('input',()=>refresh());
  refresh(false);
  return h('section.fa-library',h('div.fa-top',
    h('div',h('h2','Faiths & traditions'),h('p','Start with a passage. Compare named sources, see where they differ and decide which questions to take back to the text.')),
    h('label.fa-search',ic('search'),filter)),
    h('div.fa-picks',h('div',{role:'group','aria-label':'Question topics'},chips),count),grid);
}
