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
      return res.json();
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
  const suffix=key==='rashi'&&r&&m?'https://www.sefaria.org/Rashi_on_'+BOOKS[r.b].name+'.'+m+'?lang=bi':source.href;
  return h('details.cx-license',h('summary','Source and reuse'),h('p',source.credit),
    h('div.cx-citations',offsite('Original source',suffix),source.license?offsite('CC BY-SA 4.0',source.license):h('small','Public domain')));
}
export function allCredits(){
  return h('section.cx-attributions',h('h2','Study notes and historical sources'),
    h('p','The following independent works are presented with their own licenses. Their authors speak from different times and traditions. Older editions may use unfamiliar language and verse divisions.'),
    Object.entries(SOURCES).map(([key,s])=>h('article',h('h3',s.name),h('p',s.voice+' · '+s.period),h('p',s.credit),
      h('div.cx-citations',offsite('Original source',s.href),s.license?offsite('CC BY-SA 4.0',s.license):h('small','Public domain')))));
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
function selector(options,show){
  const tabs=h('div.cx-choices',{role:'group','aria-label':'Choose a source'});
  const slot=h('div.cx-current',{'aria-live':'polite'});
  function select(i){
    [...tabs.children].forEach((btn,k)=>btn.setAttribute('aria-pressed',String(i===k)));
    slot.replaceChildren(show(i));animateIn(slot);
  }
  options.forEach((title,i)=>tabs.append(h('button',{onclick:()=>select(i)},title)));
  if(options.length)select(0);
  return h('div.cx-select',options.length>1?tabs:null,slot);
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
function textSection(item,r,active){
  const label=sectionLabel(r,item),[a,z,key,body,m]=item;
  const short=shorter(body,335);
  const heading=key==='notes'&&m[1]?h('span.cx-phrase',{lang:r.b<39?'he':'grc',dir:r.b<39?'rtl':'ltr'},m[1]):null;
  const text=h('div.cx-quotation');
  const full=h('button.lx-go');
  function show(expanded){
    text.replaceChildren(...(expanded?body.split('\n'):[short]).filter(Boolean).map(s=>h('p',{dir:'auto'},s)));
    full.replaceChildren(expanded?'Show less':'Continue reading',ico(expanded?'chev-u':'chev-d'));
    full.setAttribute('aria-expanded',String(expanded));
    full.onclick=()=>{
      const pos=text.getBoundingClientRect().top;
      show(!expanded);
      if(expanded&&pos<0)text.scrollIntoView({block:'start',behavior:'instant'});
    };
  }
  show(false);
  return h('div.cx-excerpt',h('div.cx-range',label,
    active?h('span.cx-direct',ico('check'),'On this phrase'):null),heading,text,short!==body.replace(/\s+/g,' ').trim()?full:null);
}
export function sourceBrowser(r,rows,token=null){
  const selection=leadNote(rows,token);
  let order=selection?['notes','tyndale']:['tyndale'];
  order=[...new Set([...order,'rashi','calvin','wesley','henry','notes'])].filter(key=>rows.some(a=>a[2]===key));
  if(!order.length)return h('section.cx-box',h('h2','Passage notes'),h('p','These notes are unavailable offline. Save the study library to read them without a connection.'));
  const content=selector(order.map(k=>SOURCES[k].short),i=>{
    const key=order[i],source=SOURCES[key];
    const items=rows.filter(a=>a[2]===key).sort((a,b)=>a===selection?-1:b===selection?1:0);
    const range=h('div.cx-notes',textSection(items[0],r,items[0]===selection));
    if(items.length>1){
      const more=h('details.cx-more',h('summary',(items.length-1)+' more '+(items.length===2?'note':'notes')+' from this source'));
      more.addEventListener('toggle',()=>{
        if(more.open&&more.childElementCount===1)more.append(...items.slice(1).map(item=>textSection(item,r,false)));
      });range.append(more);
    }
    return h('article.cx-writer',h('div.cx-id',h('h3',source.name),h('small',source.voice+' · '+source.period)),
      range,creditFor(key,source,r,items[0][4]));
  });
  return h('section.cx-archive.cx-box',h('div.cx-label',ico('library'),'On '+address(r)),h('h2',order.length>1?'Compare sources':'Read the commentary'),
    h('p.cx-help',order.length>1?'Choose a reader or a translation note. Each speaks from a particular tradition or purpose.':'This passage has a single commentary in this collection.'),content);
}
