import {phraseLabel} from './word-meaning.js';
import {readingRef,numbering} from './numbering.js';
import {studyUrl} from '../lib/study-url.js';
// The same occurrence counts drive the book graph, form list and filters.
// A tag identifies a specific lexical entry. Similar spellings are never
// silently substituted, even when two senses share the same numeric stem.
import {h,fmt,plural} from './dom.js';
import {BOOKS,fromGv,formatRef,refHref,SECTIONS,gv} from './ref.js';
import {getLex,getOrig,getVerseText,availableTranslations,localId} from './bible.js';
import {parseMorph} from './morph.js';
import {ico,glyph,dictionary,entryHref} from './word-tools.js';
import {entryLabel} from './spelling.js';
import {copyText,openModal,toast} from './ui.js';
import {addToNote} from './notebook.js';
import {reduced} from './motion.js';

export function chooseWord(language='',select=null){
  let lookup;
  return openModal((modal,close)=>{
    lookup=dictionary({type:language,compact:true,pick:e=>{close();if(select)select(e);else location.hash=entryHref(e.id)}});
    modal.classList.add('ws-picker');
    modal.append(h('header.lx-line',h('h2',select?'In the same verse':'Open a word'),h('button.icon-btn',{'aria-label':'Close',onclick:close},ico('x'))),
      select?h('p.lx-help','Find passages that include both entries. Only words in this part of the Bible are shown.'):null,
      h('div.modal-body',lookup.node));
    requestAnimationFrame(()=>lookup.input.focus({preventScroll:true}));
  },{label:select?'Add a second word':'Look up a word',wide:true,focus:false,onClose:()=>lookup?.destroy()});
}

const order=(a,b)=>a-b;
export function tally(e,forms){
  const list=new Map(),perBook=new Map();
  let traditional=0;
  for(const f of forms){
    if(f.traditional)traditional+=f.verses.length;
    for(const g of f.verses){
      const hit=list.get(g);
      if(hit)hit.forms.push(f);
      else list.set(g,{g,r:fromGv(g),forms:[f]});
    }
  }
  // Offline packs made before the forms index still have verse locations.
  if(!forms.length)for(const g of e.verses)list.set(g,{g,r:fromGv(g),forms:[]});
  const rows=[...list.values()].sort((a,b)=>a.g-b.g);
  for(const {r} of rows)perBook.set(r.b,(perBook.get(r.b)||0)+1);
  return {rows,perBook,traditional};
}
export function mapOfBooks(e,counts,filter){
  const {perBook}=counts,greek=e.id[0]==='G';
  const max=Math.max(1,...perBook.values());
  const text=h('div.ws-tip',{role:'status'},'Choose a bar to see the passages in a book.');
  const chart=h('div.ws-bars',{'aria-label':'Verses by book'});
  const label=(b,n)=>BOOKS[b].name+' · '+plural(n,'verse');
  for(let b=greek?39:0;b<(greek?66:39);b++){
    const n=perBook.get(b)||0;
    const show=()=>{text.textContent=label(b,n)};
    const bar=h('button',{disabled:!n,'aria-label':label(b,n),onpointerenter:show,onfocus:show,onclick:()=>filter(b),
      dataset:{b,color:SECTIONS[BOOKS[b].sec].color}},h('span',{style:{'--height':Math.max(3,n/max*100)+'%'}}),h('small',BOOKS[b].code));
    chart.append(bar);
  }
  return h('section.ws-map',h('div.lx-line',h('h2','Verses by book'),h('span',greek?'New Testament':'Old Testament')),
    h('div.ws-bars-scroll',chart),text);
}
function selection(title,list,current,change){
  const select=h('select',{'aria-label':title,onchange:()=>change(select.value)},
    list.map(([value,label])=>h('option',{value:String(value),selected:String(value)===String(current)},label)));
  return h('label.ws-select',h('small',title),select);
}
const editions=()=>availableTranslations().map(t=>[t.id,t.id]);
function inEdition(g,tr){
  const r=readingRef(fromGv(g),tr);
  return gv(r.b,r.c,r.v);
}
const textNode=(g,tr)=>{
  const node=h('p.ws-verse.skeleton',' ');
  getVerseText(inEdition(g,tr),tr).then(t=>{
    node.textContent=t||'No verse text in '+tr+' at this number.';
  }).catch(()=>{node.textContent='This translation is unavailable offline.'}).finally(()=>node.classList.remove('skeleton'));
  return node;
};
function detail(e,row,second,tr){
  const {g,r}=row,shown=readingRef(r,tr);
  const content=h('div.ws-context',{role:'region','aria-label':'In context · '+formatRef(shown)});
  const title=h('div.lx-line',h('h3',formatRef(shown)),h('a.lx-go',{href:refHref(shown)+'?t='+tr},'Open chapter',ico('arrow-r')));
  const translations=h('div.ws-versions'),original=h('div.ws-run',{dir:r.b<39?'rtl':'ltr'}),info=h('div.ws-inspect',{role:'status'});
  const lang=r.b<39?'H':'G';
  const compare=h('button.btn.btn-soft.btn-sm',{onclick:()=>{
    const visible=!translations.hidden;
    translations.hidden=visible;
    if(!visible&&!translations.childElementCount){
      for(const [id] of editions())if(id!==tr)translations.append(h('div',h('b',id),textNode(g,id)));
    }
    compare.setAttribute('aria-expanded',String(!visible));compare.textContent=visible?'Compare translations':'Hide translations';
  },'aria-expanded':'false'},'Compare translations');
  translations.hidden=true;
  content.append(title);
  if(numbering(r,tr))content.append(h('p.cx-help',numbering(r,tr)));
  content.append(h('div.ws-context-label','Select a form for its gloss and grammar'),original,info,
    h('div.ws-row-tools',h('a.lx-go',{href:refHref(shown)+'?t='+tr+'&listen=1&range=1'},ico('play'),'Hear '+tr),
      h('button.lx-go',{onclick:()=>addToNote([inEdition(g,tr)])},ico('note-add'),'Add to note'),
      h('button.lx-go',{onclick:async ev=>{
        const t=await getVerseText(inEdition(g,tr),tr).catch(()=>null);
        if(t)copyText(formatRef(shown)+' ('+tr+')\n'+t);else toast('No verse text available','alert');
      }},ico('copy'),'Copy'),compare),translations);
  getOrig(r.b,r.c,r.v).then(words=>{
    let active=-1;
    function inspect(index){
      active=index;
      const w=words[index];
      [...original.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(active===i)));
      info.replaceChildren(h('div',glyph(w[0].replace(/¶/g,''),lang),h('em',w[1]),h('span',phraseLabel(w)||'')),
        h('p',parseMorph(w[4],w[3])||'Grammar unavailable',w[5]?' · Traditional text only':''));
      if(w[3])info.append(h('a.lx-go',{href:entryHref(w[3],formatRef({...r,ce:r.c,ve:r.v}),tr,index)},w[3]===e.id?'Meaning here':'Study '+entryLabel(w[3]),ico('arrow-r')));
    }
    words.forEach((w,i)=>{
      const related=w[3]===e.id?'primary':w[3]&&w[3]===second?.id?'secondary':'';
      if(active<0&&related==='primary')active=i;
      original.append(h('button',{dataset:{match:related},title:phraseLabel(w),dir:'ltr',onclick:()=>inspect(i)},glyph(w[0].replace(/¶/g,''),lang),h('small',w[1]),w[5]?h('sup','TR'):null));
    });
    if(active>=0)inspect(active);else info.textContent='No matching tags at this verse number.';
  }).catch(()=>{info.textContent='Save the original texts for offline use.'});
  return content;
}

export async function concordance(e,forms,counts,query){
  const rows=counts.rows,pg=18;
  let book=Number(query.get('book')??-1),form=Number(query.get('form')??-1),morph=query.get('m')||'';
  let second=null,matching=null,edition=localId(query.get('tr')||undefined),mask=query.get('source')||'';
  let results=[],shown=0,dead=false,modal;
  const requested=query.get('with');
  if(requested&&requested[0]===e.id[0]&&requested!==e.id)second=await getLex(requested).catch(()=>null);
  if(second)matching=new Set(second.verses);
  if(!counts.perBook.has(book))book=-1;
  if(!forms[form])form=-1;
  if(!forms.some(f=>f.m===morph))morph='';
  if(!counts.traditional||!['base','tr'].includes(mask))mask='';
  const filters=h('div.ws-filters'),head=h('div.lx-line.ws-results-title'),list=h('div.ws-rows');
  const status=h('div.ws-summary',{role:'status'}),reset=h('button.ws-reset',{onclick:clear},ico('refresh'),'Reset');
  const more=h('button.btn.btn-soft.ws-more',{onclick:()=>append(true)});
  const heading=h('h2','Passages');
  const el=h('section.ws-concordance',head,filters,h('div.lx-line.ws-count',status,reset),list,more);
  const bookOptions=[[-1,'All books'],...[...counts.perBook.keys()].sort(order).map(b=>[b,BOOKS[b].name])];
  const codes=[...new Set(forms.map(f=>f.m))].filter(Boolean);
  const grammarOptions=[['','All grammar'],...codes.map(k=>[k,parseMorph(k,e.id)||k])];
  const url=()=>{
    for(const [k,v] of Object.entries({book:book>=0?String(book):'',form:form>=0?String(form):'',m:morph,with:second?.id,tr:edition===localId()?'':edition,source:mask})){
      if(v)query.set(k,v);else query.delete(k);
    }
  };
  function clear(){book=form=-1;morph=mask='';matching=second=null;filter(true)}
  function filter(update=false){
    const combo=second?
      h('button.ws-co.filled',{onclick:()=>{second=null;matching=null;filter(true)}},'With ',glyph(second.w,second.id),entryLabel(second.id),ico('x')):
      h('button.ws-co',{onclick:()=>{
        modal=chooseWord(e.id[0],async hit=>{
          if(hit.id===e.id){toast('Choose a different entry to pair with this one.','alert');return}
          try{
            const item=await getLex(hit.id);
            if(dead||!item)return;
            second=item;matching=new Set(item.verses);filter(true);
          }catch{toast('This word is unavailable offline.','alert')}
        });
      }},ico('plus'),'In the same verse');
    head.replaceChildren(heading,combo);
    const controls=[selection('Book',bookOptions,book,v=>{book=+v;filter(true)}),
      selection('Translation',editions(),edition,v=>{edition=v;filter(true)})];
    if(codes.length>1)controls.push(selection('Grammar',grammarOptions,morph,v=>{morph=v;form=-1;filter(true)}));
    if(counts.traditional)controls.push(selection('Text',[['','All tagged words'],['base','Exclude TR-only'],['tr','TR-only additions']],mask,v=>{mask=v;filter(true)}));
    if(form>=0)controls.push(h('button.ws-co.filled',{onclick:()=>{form=-1;filter(true)}},glyph(forms[form].w,e.id),forms[form].t,ico('x')));
    filters.replaceChildren(...controls);
    results=[];
    let total=0;
    for(const row of rows){
      if(book!==-1&&row.r.b!==book||matching&&!matching.has(row.g))continue;
      const keep=row.forms.filter(f=>(form<0||f.index===form)&&(!morph||f.m===morph)&&(!mask||(mask==='tr')===f.traditional));
      if(forms.length&&!keep.length)continue;
      results.push({...row,forms:keep});total+=keep.length;
    }
    if(update){
      url();if(location.hash.startsWith('#/word/'))studyUrl(location.hash.split('?')[0]+(query.size?'?'+query:''));
    }
    status.textContent=(forms.length?plural(total,'occurrence')+' in ':'')+plural(results.length,'verse');
    reset.hidden=book===-1&&form===-1&&!morph&&!second&&!mask;
    shown=0;list.replaceChildren();append();
    if(!results.length)list.append(h('div.ws-nomatch',h('b','No verses match this combination.'),h('p','Clear one filter or reset the search to see all passages.')));
  }
  function append(focus=false){
    const rowsToShow=results.slice(shown,shown+pg);
    shown+=rowsToShow.length;
    const batch=document.createDocumentFragment();
    let first;
    for(const row of rowsToShow){
      const {g,r}=row;
      const tags=h('span.ws-forms-here');
      if(row.forms.length){
        const variants=[...new Set(row.forms)];
        for(const f of variants){
          const times=row.forms.filter(v=>v===f).length;
          tags.append(h('span',{title:parseMorph(f.m,e.id)},glyph(f.w,e.id),times>1?h('small','×'+times):null,
            f.traditional?h('sup','TR'):null));
        }
      }
      const line=textNode(g,edition);
      const article=h('article.ws-row',{dataset:{g}});
      let pane;
      const action=h('button.ws-open',{'aria-expanded':'false',onclick:()=>{
        if(!pane){pane=detail(e,row,second,edition);article.append(pane)}
        else pane.hidden=!pane.hidden;
        action.setAttribute('aria-expanded',String(!pane.hidden));
        article.classList.toggle('open',!pane.hidden);
        if(!pane.hidden&&article.getBoundingClientRect().bottom>innerHeight-90)article.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
      }},h('span.ws-address',h('b',formatRef(readingRef({...r,ce:r.c,ve:r.v},edition))),h('small',edition)),line,tags,ico('chev-r'));
      first??=action;article.append(action);batch.append(article);
    }
    list.append(batch);
    if(focus)first?.focus({preventScroll:true});
    more.hidden=shown>=results.length;
    more.textContent='Show more · '+fmt(results.length-shown)+' left';
  }
  filter();
  return {el,showBook(b){book=b;form=-1;morph=mask='';filter(true)},showForm(i){form=i;book=-1;morph=mask='';filter(true)},
    destroy(){dead=true;modal?.close()}};
}
