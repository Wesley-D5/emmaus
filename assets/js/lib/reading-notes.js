import {decodeNotes} from './notes-pack.js';
import {sharedWords,partsOfNote,firstWindow} from './compare-notes.js';
// A passage can support a shared observation and several readings. Source
// excerpts keep their author, date, verse range, license and translation.
import {BOOKS,gv,parseRef,formatRef,refHref} from './ref.js';
import {h} from './dom.js';
import {DATA_BASE} from './bible.js';
import {ico} from './word-tools.js';
import {SOURCES,REFERENCES} from '../content/study-sources.js';
import {READINGS} from '../content/passage-voices.js';
import {reduced} from './motion.js';

const cache=new Map();
const index=READINGS.map(d=>{
  const r=parseRef(d[0]);
  if(!r)return null;
  const start=gv(r.b,r.c,r.v||1),end=gv(r.b,r.ce,r.ve||BOOKS[r.b].v[r.ce-1]);
  return {start,end,d};
}).filter(Boolean).sort((a,b)=>(a.end-a.start)-(b.end-b.start));
export const readingAt=r=>{const g=gv(r.b,r.c,r.v);return index.find(a=>a.start<=g&&g<=a.end)?.d};
export const address=r=>formatRef({...r,ce:r.c,ve:r.v});
export const learningHref=(r,t)=>'#/context/'+BOOKS[r.b].id+'/'+r.c+'/'+r.v+(t?'?version='+encodeURIComponent(t):'');
export async function notesAt(r){
  const path=BOOKS[r.b].id+'/'+r.c;
  if(!cache.has(path)){
    if(cache.size>24)cache.delete(cache.keys().next().value);
    cache.set(path,fetch(DATA_BASE+'lex/guides/'+path+'.json').then(res=>{
      if(!res.ok)throw Error('Study notes unavailable');
      return res.json().then(decodeNotes);
    }).catch(e=>{cache.delete(path);throw e}));
  }
  return (await cache.get(path)).filter(a=>a[0]<=r.v&&a[1]>=r.v);
}
export function links(raw,tr){
  if(!raw)return null;
  return h('div.cx-refs',raw.split('|').map(label=>{
    const r=parseRef(label);if(!r)return null;
    return h('a',{href:refHref(r)+(tr?'?t='+tr:''),dataset:{ref:label}},formatRef(r),ico('arrow-r'));
  }));
}
const offsite=(name,url)=>h('a.cx-source-link',{href:url,rel:'noopener noreferrer',target:'_blank'},name,ico('external'));
export const citations=ids=>ids?.length?h('div.cx-citations',ids.map(id=>REFERENCES[id]?offsite(...REFERENCES[id]):null)):null;
export function animateIn(el){
  if(el.isConnected&&!reduced())el.animate?.([{opacity:.5,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'});
}
export function creditFor(key,source=SOURCES[key],r=null,m=null){
  if(source.original)return h('details.cx-license',h('summary','About this note'),h('p',source.credit),r?h('div.cx-refs',h('a',{href:refHref(r)},'Read in context',ico('arrow-r'))):null);
  const suffix=key==='rashi'&&r&&m?'https://www.sefaria.org/Rashi_on_'+BOOKS[r.b].name+'.'+m+'?lang=bi':source.href;
  return h('details.cx-license',h('summary','Source and reuse'),h('p',source.credit),
    h('div.cx-citations',offsite('Original source',suffix),source.license?offsite('CC BY-SA 4.0',source.license):h('small','Public domain')));
}
export function allCredits(){
  return h('section.cx-attributions',h('h2','Study notes and historical sources'),
    h('p','The following independent works are presented with their own licenses. Their authors speak from different times and traditions. Older editions may use unfamiliar language and verse divisions.'),
    Object.entries(SOURCES).map(([key,s])=>h('article',h('h3',s.name),h('p',s.voice+' · '+s.period),h('p',s.credit),
      s.original?h('small','Written for Emmaus'):h('div.cx-citations',offsite('Original source',s.href),s.license?offsite('CC BY-SA 4.0',s.license):h('small','Public domain')))));
}
export function leadNote(rows,token=null){
  const candidates=rows.filter(t=>t[2]==='notes'&&t[4]?.[2]?.includes(token));
  return candidates.sort((a,b)=>{
    const score=r=>r[4][2].length*2+(/^Alternate translation|^Alternative translation/i.test(r[3])?20:0)+(r[3].length>360?9:0);
    return score(a)-score(b);
  })[0];
}
export function shorter(text,max=250){
  const line=text.replace(/\s+/g,' ').trim();
  if(line.length<=max)return line;
  const j=line.slice(0,max).search(/[.?!][”"’]?\s+(?=[A-Z])/);
  if(j>max*.33)return line.slice(0,j+1);
  return line.slice(0,max-2).replace(/\s+\S*$/u,'')+'…';
}
export function sharedReading(r,reading,edition,opens=0){
  if(!reading)return null;
  const [ref,title,main,readOn,options,sources]=reading;
  const interpretations=h('div.cx-positions');
  options.forEach(([label,heading,body,ids,other],i)=>{
    const note=h('details.cx-point',{open:i<opens},
      h('summary',h('span',h('small',label),h('b',heading)),ico('chev-d')),
      h('div.cx-opinion',h('p',body),links(other,edition),citations(ids)));
    note.addEventListener('toggle',()=>{if(note.open)animateIn(note.lastChild)});
    interpretations.append(note);
  });
  return h('section.cx-reading.cx-box',h('div.cx-label',ico('people'),'How readers understand it'),
    h('h2',title),h('div.cx-ground',h('h3','Common ground'),h('p',main),links(readOn,edition)),
    h('div.cx-rule','Compare readings'),interpretations,
    h('details.cx-record',h('summary','Notes on '+ref),citations(sources),
      h('p','The shared observation follows the passage. Each interpretation names its source or community. A historical tradition and a claim about Greek or Hebrew grammar answer different questions.')));
}

function sectionLabel(r,item){
  if(item[4]==='chapter')return 'On the chapter';
  if(item[2]==='tyndale'&&item[4]?.split('-')[1]?.includes('.'))return 'Wider passage · '+item[4].replace(/(\d+)\.(\d+)(?:-(\d+)\.(\d+))?/,'$1:$2–$3:$4').replace('.',' ');
  return formatRef({...r,v:item[0],ce:r.c,ve:item[1]});
}
function textSection(item,r,active,setters){
  const label=sectionLabel(r,item),[,,key,body,m]=item;
  const short=shorter(body,335);
  const heading=key==='notes'&&m[1]?h('span.cx-phrase',{lang:r.b<39?'he':'grc',dir:r.b<39?'rtl':'ltr'},m[1]):null;
  const text=h('div.cx-quotation');
  const full=h('button.lx-go');
  let expanded=false,term='';
  function show(){
    const excerpt=term?firstWindow(body,term):short;
    const split=s=>partsOfNote(s,term,t=>h('mark.cx-lit',t));
    text.replaceChildren(...(expanded?body.split('\n'):[excerpt]).filter(Boolean).map(s=>h('p',{dir:'auto'},split(s))));
    full.replaceChildren(expanded?'Show less':term?'Read full note':'Continue reading',ico(expanded?'chev-u':'chev-d'));
    full.setAttribute('aria-expanded',String(expanded));
    full.hidden=excerpt===body.replace(/\s+/g,' ').trim();
  }
  full.onclick=()=>{
    const pos=text.getBoundingClientRect().top;
    expanded=!expanded;
    show();
    if(!expanded&&pos<0)text.scrollIntoView({block:'start',behavior:'instant'});
  };
  show();
  setters?.push(word=>{term=word;expanded=false;show()});
  return h('div.cx-excerpt',h('div.cx-range',label,
    active?h('span.cx-direct',ico('check'),'On this phrase'):null),heading,text,full);
}

function sourceCard(key,items,r,selection,setters){
  const source=SOURCES[key];
  const range=h('div.cx-notes',textSection(items[0],r,items[0]===selection,setters));
  if(items.length>1){
    const more=h('details.cx-more',h('summary',(items.length-1)+' more '+(items.length===2?'note':'notes')+' from this source'));
    more.addEventListener('toggle',()=>{
      if(more.open&&more.childElementCount===1)more.append(...items.slice(1).map(item=>textSection(item,r,false)));
    });range.append(more);
  }
  return h('article.cx-writer',{dataset:{author:key}},
    h('div.cx-id',h('h3',source.name),h('small',source.voice,' · ',h('span.cx-year',source.period))),
    range,creditFor(key,source,r,items[0][4]));
}
function termChoices(items,change){
  const terms=sharedWords(items[0][3],items[1][3]);
  if(!terms.length)return null;
  const choices=h('div.cx-echo-words',{role:'group','aria-label':'Highlight a word in both notes'});
  const hint=h('p.cx-help.cx-term-help',{'aria-live':'polite'});
  let current='';
  terms.forEach(({key,name})=>{
    const button=h('button',{'aria-pressed':'false'},name);
    button.onclick=()=>{
      current=current===key?'':key;
      for(const sibling of choices.children)sibling.setAttribute('aria-pressed',String(current!==''&&sibling===button));
      for(const apply of change)apply(current);
      hint.textContent=current?'Showing “'+name+'” in each excerpt. Choose it again to clear.':'';
    };
    choices.append(button);
  });
  return h('div.cx-both',h('div.cx-term-row',h('span','Words in both'),choices),hint);
}
export function sourceBrowser(r,rows,token=null){
  const selection=leadNote(rows,token);
  const ordered=[...(selection?['notes']:[]),'tyndale','rashi','calvin','wesley','henry','clarke','jfb','notes','emmaus'];
  const order=[...new Set(ordered)].filter(k=>rows.some(a=>a[2]===k));
  if(!order.length)return h('section.cx-box',h('h2','Passage notes'),h('p','These notes are unavailable offline. Save the study library to read them without a connection.'));
  const grouped=Object.fromEntries(order.map(key=>[key,rows.filter(a=>a[2]===key)
    .sort((a,b)=>Number(b===selection)-Number(a===selection))]));
  const multi=order.length>1;
  if(!selection&&order.includes('emmaus'))order.unshift(order.splice(order.indexOf('emmaus'),1)[0]);
  const content=h('div.cx-select');
  const help=h('p.cx-help');
  const top=h('div.cx-archive-title',h('h2',multi?'Compare sources':'Read the commentary'));
  const mode=h('button.cx-pair-mode',{'aria-pressed':'false'});
  if(multi)top.append(mode);
  let paired=false;
  const pair=[order[0],null];
  const earlier=['rashi','calvin','wesley','henry','clarke','jfb'];
  function other(key){
    const contrast=earlier.includes(key)?['tyndale','notes','emmaus']:earlier;
    return contrast.find(k=>order.includes(k))||order.find(k=>k!==key);
  }
  const singleHelp=multi?'Choose a reader or a translation note. Each speaks from a particular tradition or purpose.':'This passage has a single commentary in this collection.';
  function single(){
    const tabs=h('div.cx-choices',{role:'group','aria-label':'Choose a source'});
    const slot=h('div.cx-current',{'aria-live':'polite'});
    function choose(key){
      pair[0]=key;
      if(pair[1]===key)pair[1]=null;
      [...tabs.children].forEach((btn,k)=>btn.setAttribute('aria-pressed',String(order[k]===key)));
      slot.replaceChildren(sourceCard(key,grouped[key],r,selection));
      animateIn(slot);
    }
    for(const k of order)tabs.append(h('button',{onclick:()=>choose(k)},SOURCES[k].short));
    choose(pair[0]);
    return h('div.cx-alone',multi?tabs:null,slot);
  }
  function together(){
    pair[1]??=other(pair[0]);
    const cards=h('div.cx-two',{role:'group','aria-label':'Source comparison'});
    const words=h('div.cx-highlighter');
    const live=h('span.cx-comparison-status',{role:'status'});
    const selects=pair.map((k,i)=>{
      const menu=h('select',{'aria-label':i?'Second source':'First source'},order.map(key=>
        h('option',{value:key,selected:k===key},SOURCES[key].short)));
      menu.onchange=()=>{
        const chosen=menu.value;
        if(chosen===pair[1-i])pair[1-i]=pair[i];
        pair[i]=chosen;
        render();
      };
      return menu;
    });
    function render(){
      const apply=[];
      selects.forEach((menu,i)=>{menu.value=pair[i]});
      cards.replaceChildren(...pair.map(k=>sourceCard(k,grouped[k],r,selection,apply)));
      const list=termChoices(pair.map(k=>grouped[k][0]),apply);
      words.replaceChildren(...(list?[list]:[]));
      live.textContent=pair.map(k=>SOURCES[k].name).join(' and ');
      animateIn(cards);
    }
    render();
    return h('div.cx-pair',h('div.cx-pair-pickers',selects.map((menu,i)=>
      h('label',h('span',{'aria-hidden':'true'},i?'B':'A'),menu,ico('chev-d')))),live,words,cards);
  }
  function draw(){
    mode.setAttribute('aria-pressed',String(paired));
    mode.replaceChildren(ico(paired?'book':'columns'),paired?'Read one':'Read two');
    help.textContent=paired?'What does each writer notice? Compare the dates and the verses each note covers.':singleHelp;
    content.replaceChildren(paired?together():single());
    animateIn(content);
  }
  const section=h('section.cx-archive.cx-box',h('div.cx-label',ico('library'),'On '+address(r)),top,help,content);
  let windowed=null;
  function restore(){
    if(!windowed)return;
    const host=windowed;
    windowed=null;
    if(host.isConnected)host.replaceWith(section);
    paired=false;
    draw();
    if(mode.isConnected)mode.focus({preventScroll:true});
  }
  mode.onclick=()=>{
    if(windowed){windowed.close();restore();return}
    paired=!paired;
    if(paired&&matchMedia('(min-width:760px)').matches&&typeof HTMLDialogElement!=='undefined'){
      // Keep the same controls and source selection, using the free width
      // beyond a study column. Removing the route also removes its dialog.
      const pane=h('dialog.cx-sheets',{'aria-label':'Compare sources on '+address(r),onclose:()=>{if(windowed===pane)restore()}});
      section.before(pane);
      pane.append(section);
      windowed=pane;
      pane.onclick=ev=>{if(ev.target===pane)pane.close()};
      draw();
      pane.showModal();
      mode.focus({preventScroll:true});
      return;
    }
    draw();
  };
  draw();
  return section;
}
