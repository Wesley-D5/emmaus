import {studyUrl} from '../lib/study-url.js';
// Explore an exact lexical entry, then check each conclusion in the text.
import {wordData,wordEncounter} from '../lib/word-context.js';
import {h,esc,fmt,plural} from '../lib/dom.js';
import {sameHeadword,tagForVerse} from '../lib/word-meaning.js';
import {getLex,getOrig,formsFor,lessonWords,getVerseText} from '../lib/bible.js';
import {gv,parseRef,fromGv,refHref,formatRef} from '../lib/ref.js';
import {errorBox,copyText} from '../lib/ui.js';
import {parseMorph,lexPos} from '../lib/morph.js';
import {reduced} from '../lib/motion.js';
import {entryLabel,plain} from '../lib/spelling.js';
import {concordance,chooseWord,tally,mapOfBooks} from '../lib/concordance.js';
import {ico,entryHref,saveButton,glyph,segments} from '../lib/word-tools.js';
import {trace} from '../lib/trace.js';
import {artThumb} from '../lib/painting.js';

/** Lexicon HTML → safe, linked HTML. */
function definition(e) {
  let d = (e.d || '').replace(/&lt;\/?[a-z]+&gt;/gi, ' ');
  // scripture links inside the Greek lexicon: data-ref="Jhn.13.35"
  d = d.replace(/<a data-ref="([^"]*)">([\s\S]*?)<\/a>/g, (_, r, label) => {
    const p = r.split(/[;,]/)[0].replace(/\.$/, '').split('.');
    const ref = parseRef(`${p[0]} ${p[1] || ''}${p[2] ? ':' + p[2] : ''}`);
    return ref ? `<a class="ref" data-ref="${esc(formatRef(ref))}" href="${refHref(ref)}">${label}</a>` : label;
  });
  if (/^\s*\d+[a-z]?\d*\)/.test(d)) {
    // Hebrew outline: "1) … <br>1a) … <br>1a1) …"
    return d.split(/<br\s*\/?>/).map((line) => {
      const m = /^\s*(\d+)([a-z]?)(\d*)\)\s*(.*)$/.exec(line);
      if (!m) return line.trim() ? `<div>${line}</div>` : '';
      const depth = m[3] ? 2 : m[2] ? 1 : 0;
      return `<div style="padding-left:${depth * 18}px;${depth ? '' : 'margin-top:8px'}"><b>${m[1]}${m[2]}${m[3]}</b>&ensp;${depth ? m[4] : `<b>${m[4]}</b>`}</div>`;
    }).join('');
  }
  return d;
}
const linkStrongs = (s) => esc(s).replace(/\b([HG]\d{4,5}[A-Za-z]?)\b/g, (id) => `<a href="#/word/${id}">${entryLabel(id)}</a>`);

function overview(e,counts,related,goBook) {
  const desc=definition(e);
  const entry=h('section.ws-def.card',h('h2','Meaning'),
    desc?h('div.lex-def',{html:desc}):h('p',e.g||'This entry has no long definition. See related senses and individual occurrences.'),
    e.r?h('p.ws-root',{html:linkStrongs(e.r)}):null);
  const top=e.x?.slice(0,9)||[],max=Math.max(1,...top.map(([,n])=>n));
  const glossary=h('section.ws-glossary',h('h2','Common glosses'),
    top.length?h('ol',top.map(([gloss,n])=>h('li',h('span',gloss),h('div',h('i',{style:{'--width':(n/max*100)+'%'}})),h('small',fmt(n))))):
      h('p','No gloss counts for this entry.'),
    h('p.lx-help','STEPBible’s short labels for individual words. Your translation may express a phrase differently.'));
  const siblings=e.siblings?.length?h('section.ws-siblings',h('h3','Related senses'),
    h('div',e.siblings.map(s=>h('a',{href:entryHref(s.id)},h('b',entryLabel(s.id)),s.g||'Open entry',h('small',fmt(s.n))))),
    h('p.lx-help','A letter after the number distinguishes related entries in this dictionary.')):null;
  const classroom=related?.length?h('section.ws-classroom',h('h3','Study in a lesson'),h('div.ws-lessons',related.map(l=>
    h('a',{href:'#/learn/'+l.course+'/'+l.id+'?section='+(l.block+1)},artThumb(l.art||'scroll'),
      h('div',h('small',l.name),h('b',l.title),h('span',ico(l.play?'target':'cap'),l.play?'Find the word':'Open lesson')),ico('chev-r'))))):null;
  return h('div.ws-overview',mapOfBooks(e,counts,goBook),
    h('div.ws-pair',entry,h('div.ws-research',glossary,siblings)),classroom);
}
function variants(e,forms,goForm) {
  if(!forms.length)return h('div.ws-nomatch','The forms index is unavailable. Save the study library or reconnect to load the forms.');
  const input=h('input',{type:'search',placeholder:'Spelling, transliteration or grammar',autocapitalize:'off',autocomplete:'off',
    'aria-label':'Filter forms',dir:'auto',oninput:()=>{take=24;draw()}});
  const wrap=h('div.ws-morph-grid'),count=h('div.ws-summary',{role:'status'}),more=h('button.btn.btn-soft.ws-more',{onclick:()=>{take+=24;draw()}});
  const number=new Set(forms.map(f=>f.w));
  const heading=h('div.lx-line',h('div',h('h2','Forms of '+(e.t||entryLabel(e.id))),h('p',plural(number.size,'spelling')+' · '+plural(forms.length,'tagged form'))),
    h('div.lx-search',ico('search'),input));
  let take=24,rank='count';
  const sorting=segments([['count','Most used'],['first','Bible order']],rank,choice=>{rank=choice;draw()},'Form order');
  const rows=forms.map(f=>({...f,grammar:parseMorph(f.m,e.id)||'Unparsed'}));
  function draw(){
    const text=plain(input.value);
    const hits=rows.filter(f=>!text||[f.w,f.t,f.grammar,f.m].some(s=>plain(s).includes(text)));
    if(rank==='first')hits.sort((a,b)=>a.verses[0]-b.verses[0]);
    count.textContent=hits.length===rows.length?'':plural(hits.length,'match','matches');
    const items=hits.slice(0,take).map(f=>h('button.ws-form',{dataset:{index:f.index},onclick:()=>goForm(f.index)},
      h('div',glyph(f.w,e.id),h('em',f.t||'—')),h('p',f.grammar),f.traditional?h('small','TR-only reading'):null,
      h('footer',h('b',plural(f.verses.length,'occurrence')),h('span',formatRef(fromGv(f.verses[0]),{short:true}),ico('arrow-r')))));
    wrap.replaceChildren(...(items.length?items:[h('p','Try a shorter form or a different grammatical term.')]));
    more.hidden=take>=hits.length;more.textContent='Show more · '+fmt(Math.max(0,hits.length-take))+' left';
  }
  draw();
  return h('div.ws-variants',heading,
    h('div.lx-line',sorting.node,count),
    h('p.lx-help','Select a form to see its passages. The same spelling can have more than one grammatical role.'+
      (forms.some(f=>f.traditional)?' TR identifies additional words in the Textus Receptus.':'')),wrap,more);
}
function practice(e,counts,language){
  const available=counts.rows.filter(row=>row.forms.some(f=>!f.traditional));
  if(!available.length)return h('div.ws-nomatch','There are no practice passages for this entry.');
  const slot=h('div.ws-trace'),details=h('div.ws-practice-note');
  let n=0,stamp=0;
  const limit=available.length,indicator=h('small');
  const next=h('button.btn.btn-accent.btn-sm',{onclick:()=>{
    n=(n+1)%limit;draw();slot.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
  }},'Next passage',ico('arrow-r'));
  const shuffle=h('button.btn.btn-soft.btn-sm',{onclick:()=>{
    n=(n+1+Math.floor(Math.random()*(limit-1)))%limit;draw();
  }},ico('refresh'),'Mix it up');
  const first=available.findIndex(v=>v.forms.length>1&&v.forms.length<5);
  if(limit>1&&first>=0)n=first;
  async function draw(){
    const id=++stamp,{r,g,forms}=available[n],ref=formatRef({...r,ce:r.c,ve:r.v});
    const hints=[...new Set(forms.filter(f=>!f.traditional).map(f=>f.t).filter(Boolean))];
    const task='Find every matching form in this verse. Switch to Glosses for a hint.';
    const note=hints.length?'Look for '+hints.join(' and ')+'. How does the translation express the idea here?':'Look at each match in the context of the sentence.';
    const block=trace({title:ref,strong:e.id,task,ref,note,language,practice:true});
    slot.replaceChildren(block);
    indicator.textContent='Verse '+fmt(n+1)+' of '+fmt(limit);
    details.replaceChildren(h('div.lx-eyebrow','In context · BSB'),h('h3',ref));
    const english=await getVerseText(g,'BSB').catch(()=>'');
    if(stamp!==id)return;
    if(english)details.append(h('p.ws-verse',english));
    details.append(h('a.lx-go',{href:refHref(r)},'Read chapter',ico('arrow-r')));
  }
  draw();
  return h('div.ws-practice',slot,h('aside',details,h('div.ws-next',indicator,limit>1?[next,shuffle]:null)));
}
export default async function view({params,query}){
  const id=params[0];
  let e;
  try{e=await getLex(id)}
  catch(err){return {el:h('div.wrap',errorBox(err,()=>location.reload())),title:'Word study'}}
  if(!e)return {el:h('div.lx-page',h('div.lx-empty.card',ico('search'),h('h2','No entry for '+id),h('a.btn.btn-accent',{href:'#/words'},'Look up another word'))),title:'Word study'};
  const firstEntry=e.id;
  const requested=parseRef(query.get('ref'));
  const token=Number(query.get('token')??-1);
  if(requested?.v&&e.siblings?.length&&(token>=0||!e.verses.includes(gv(requested.b,requested.c,requested.v)))){
    const words=await getOrig(requested.b,requested.c,requested.v).catch(()=>[]);
    const tag=tagForVerse(e,words,token);
    if(tag!==e.id){
      const sibling=await getLex(tag).catch(()=>null);
      if(sameHeadword(e,sibling))e=sibling;
    }
  }
  const greek=e.id[0]==='G',language=greek?'Greek':e.m?.startsWith('A:')?'Aramaic':'Hebrew';
  const accent=greek?'sky':'gold';
  const [forms,linked]=await Promise.all([formsFor(e.id).catch(()=>[]),lessonWords().catch(()=>({}))]);
  const counts=tally(e,forms);
  const refs=await concordance(e,forms,counts,query);
  const el=h('div.ws-page',{dataset:{color:accent}});
  let modal;
  const mark=entryLabel(e.id),name=e.t||mark;
  const nav=h('nav.ws-top',h('a.lx-go',{href:'#/words'},ico('arrow-l'),'Word study'),
    h('button.lx-go',{onclick:()=>{modal=chooseWord()}},ico('search'),'Find a word'),h('a.lx-go',{href:'#/words/saved'},ico('bookmark'),'Saved'));
  const data=await wordData(e,counts,query);
  if(data)data.resolved=firstEntry!==e.id;
  const reading=data?wordEncounter(data,language,query,el,()=>open('passages')):null;
  const hero=reading?.hero||h('header.ws-hero',h('div.ws-headword',glyph(e.w,e.id)),h('div.ws-heading',
    h('div.lx-eyebrow',language+' · '+mark),h('h1',name),h('p',e.g||''),h('div.ws-actions',saveButton(e,null,true))));
  const numbers=h('dl.ws-numbers',[[e.n||0,'Occurrences'],[counts.rows.length,'Verses'],[counts.perBook.size,'Books']].map(([n,s])=>
       h('div',h('dt',s),h('dd',fmt(n)))));
  const menu=[['overview',reading?'In context':'Overview'],['forms','Forms'],['passages','Passages']];
  if(counts.rows.some(row=>row.forms.some(f=>!f.traditional)))menu.push(['practice','Practice']);
  const selected=menu.some(m=>m[0]===query.get('tab'))?query.get('tab'):query.has('book')||query.has('form')||query.has('with')?'passages':'overview';
  const panel=h('div.ws-tabs-body');
  const tabs=segments(menu,selected,id=>open(id),'Study section');
  const bar=h('div.ws-bar',h('a.ws-home',{href:'#/words'},glyph(e.w||name,e.id)),tabs.node,h('a.lx-go',{href:'#/words/review'},ico('target'),'Review saved'));
  const pages={passages:refs.el};
  const goBook=b=>{refs.showBook(b);open('passages')};
  const goForm=i=>{refs.showForm(i);open('passages')};
  function open(id,initial=false){
    if(id!=='overview')reading?.stop();
    if(!pages[id]&&id==='overview'){
      const technical=overview(e,counts,linked[e.id],goBook);
      const lessons=technical.querySelector('.ws-classroom');
      if(lessons)lessons.classList.add('cx-learn');
      const summary=h('summary',ico('book'),'Dictionary and data',h('span',fmt(e.n||0)+' occurrences · '+fmt(counts.perBook.size)+' books'),ico('chev-d'));
      const more=h('details.cx-reference',{open:!reading},summary,numbers,technical);
      pages[id]=h('div.cx-summary',reading?.body,lessons,more);
    }
    if(!pages[id])pages[id]=id==='forms'?variants(e,forms,goForm):practice(e,counts,language);
    panel.replaceChildren(pages[id]);tabs.set(id);
    panel.dataset.tab=id;
    if(!initial){
      query.set('tab',id);
      studyUrl(entryHref(e.id)+'?'+query);
      if(!reduced())panel.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
      // A sticky bar is already on screen. Scroll the content, even when the
      // last tab was thousands of pixels long or the chart was below the fold.
      panel.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  el.append(nav,hero,bar,panel);
  open(selected,true);
  return {el,title:name+' · '+mark,mounted:()=>reading?.mount(),destroy:()=>{modal?.close();refs.destroy();reading?.destroy()}};
}
