// A short second reading, even where there is no editorial word essay.
// Always look up the exact source tag and slot again before displaying it.
import {h} from './dom.js';
import {getOrig,getChapter} from './bible.js';
import {BOOKS,gv,fromGv,formatRef,refHref} from './ref.js';
import {entryHref,ico} from './word-tools.js';
import {englishOrder,marksFromOrder} from './english-order.js';
import {phraseLabel} from './word-meaning.js';
import {surface} from './spelling.js';
import {splitVerse} from './verse-alignment.js';
import {referenceData} from './reference-data.js';
import {parallel} from '../content/van-dyck.js';
import {arabicUses,frequencyPanel,phraseNote} from './arabic-frequency.js';
import {arabicKey} from './arabic-key.js';

let cache;
function locations(){
  if(!cache){
    const signal=new AbortController();
    const timer=setTimeout(()=>signal.abort(),9000);
    cache=fetch(new URL('../content/example-index.json',import.meta.url),{signal:signal.signal})
      .then(r=>{if(!r.ok)throw new Error();return r.json()})
      .catch(()=>{cache=null;return null}).finally(()=>clearTimeout(timer));
  }
  return cache;
}
export function arabicPhrase(row,token){
  if(!row)return '';
  const [words,align]=row;
  const item=align?.[token];
  const target=Array.isArray(item)?item:item?[Math.abs(item)]:[];
  return target.map(i=>words[i-1]).join(' ').replace(/^[^\p{L}]+|[^\p{L}\p{M}]+$/gu,'');
}
const langOf=word=>word[3]?.[0]==='G'?'grc':word[4]?.[0]==='A'?'arc':'he';
export function anotherUse({entry,word,a},arabic=false,here=''){
  if(!word?.[3]||word[3]!==entry?.id||entry.verses?.length<2)return;
  const id=word[3];
  const label=arabic?'Compare Arabic wording':'The same word elsewhere';
  const title=h('summary',h('span',label));
  const pane=h('div.we-body',{'aria-live':'polite'});
  const box=h('details.we',{ontoggle:()=>{if(box.open&&!ready)open()}},title,pane);
  let ready=false,version=0,options=[],current=0,chart,rows;
  const fail=retry=>pane.replaceChildren(h('p.wi-detail','This comparison is unavailable right now.'),
    h('button.wi-action',{type:'button',onclick:retry},'Try again'));
  async function open(){
    ready=true;
    pane.textContent='Finding another passage…';
    const g=gv(a.b,a.c,a.v);
    if(arabic){
      rows=await arabicUses(id,g,here).catch(()=>null);
      if(rows?.length){
        options=rows.map(item=>item.code);
        chart=frequencyPanel(rows,index=>show(index));
        box.insertBefore(chart.region,pane);
        show(0);
        return;
      }
    }
    const index=await locations();
    if(!index){fail(open);return}
    options=(index[id]||[]).filter(n=>Math.floor(n/256)!==g);
    if(!options.length){box.remove();return}
    show(0);
  }
  async function show(num){
    const ticket=++version;
    current=(num+options.length)%options.length;
    chart?.mark(current);
    const code=options[current],i=code%256,key=Math.floor(code/256),other=fromGv(key);
    const {b,c,v}=other,book=BOOKS[b].id;
    const again=()=>show(current);
    pane.setAttribute('aria-busy','true');
    try{
      const [words,chapter,pair]=await Promise.all([
        getOrig(b,c,v,'BSB'),getChapter('BSB',b,c),
        arabic?referenceData('study/'+book+'.json',parallel[book]):null]);
      const row=words?.[i],text=chapter?.[v-1];
      if((!text&&!chart)||!row||row[3]!==id||row[5]&&!chart)throw new Error();
      const order=text&&!row[5]?await englishOrder(other,'BSB',text,words):null;
      if(ticket!==version)return;
      const spans=order?marksFromOrder(order,[i],0,text)?.spans||[]:[];
      const phrase=arabic&&arabicPhrase(pair?.ar?.[c-1]?.[v-1],i);
      if(rows&&(!phrase||arabicKey(phrase)!==rows[current].phrase))throw Error('Translation differs');
      const quote=text?splitVerse(text,spans,s=>h('mark',s)).runs:null;
      const lang=langOf(row),rtl=lang!=='grc';
      const name=formatRef({...other,ce:c,ve:v});
      const header=h('div.we-top',h('a',{href:refHref(other)+'?t=BSB'},name+' · BSB',ico('arrow-r')),
        options.length>1&&!chart?h('small',(current+1)+' / '+options.length):null);
      const source=h('a.we-source',{href:entryHref(id,name,'BSB',i)},
        h('b',{lang,dir:rtl?'rtl':'ltr',class:rtl?'heb':'grk'},surface(row[0])),
        h('span',row[1]||entry.t||''),ico('chev-r'));
      const ar=arabic?(phrase?h('div.we-arabic',{lang:'ar',dir:'rtl'},phrase):
        h('p.wi-detail',pair?'No separate Arabic match is marked here.':'The Arabic comparison is unavailable.')):null;
      const next=options.length>1&&!chart?h('button.we-next',{type:'button',onclick:()=>show(current+1)},
        ico('chev-r'),'Next example'):null;
      const joint=chart&&phraseNote(pair?.ar?.[c-1]?.[v-1],words,i);
      pane.replaceChildren(...[header,source,ar,joint,
        row[5]?h('p.wi-detail','This traditional Greek reading may differ from the BSB.'):null,
        quote?h('blockquote',quote):null,
        !spans.length&&phraseLabel(row)?h('p.wi-detail','Interlinear wording • '+phraseLabel(row)):null,
        chart?h('a.wi-action',{href:'#/search?q='+encodeURIComponent(phrase)},'All passages with this wording',ico('arrow-r')):null,
        next].filter(Boolean));
    }catch{if(ticket===version)fail(again)}
    finally{if(ticket===version)pane.removeAttribute('aria-busy')}
  }
  return box;
}
