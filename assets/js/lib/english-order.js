// Each translation keeps its own sequence. Never use an index from one
// edition to select a word from another. BSB, KJV and ESV positions are
// prepared from their corresponding translation tables (see tools/).
import {getChapter} from './bible.js';
import {englishTokens,taggedOrder,parallelWording} from './phrase-evidence.js';
export {compareWording} from './phrase-evidence.js';

const orders=new Map();
const editions={
  BSB:'english-order.json',KJV:'english-kjv.json',ESV:'english-esv.json'
};
export const hasOrder=tr=>Object.hasOwn(editions,tr);
function request(tr){
  if(!orders.has(tr)){
    const signal=new AbortController();
    const limit=setTimeout(()=>signal.abort(),7800);
    const job=fetch(new URL('../content/'+editions[tr],import.meta.url),{signal:signal.signal})
      .then(res=>res.ok?res.json():null).then(data=>{
        if(!Array.isArray(data)||data.length!==66)throw Error('Missing order');
        return data;
      }).catch(()=>{orders.delete(tr);return null}).finally(()=>clearTimeout(limit));
    orders.set(tr,job);
  }
  return orders.get(tr);
}
export const warmOrder=(tr='BSB')=>request(hasOrder(tr)?tr:'BSB');

// The three tagged editions share a canonical source index. Fetch each
// chapter from its own translation, never align using another edition's
// character offsets. Their phrase labels are also used by the Study panel.
export async function guideLine(a,tr,words,printed){
  if(!a||!words?.length||!hasOrder(tr))return null;
  const text=printed??getChapter(tr,a.b,a.c).then(ch=>ch[a.v-1]).catch(()=>null);
  const [book,line]=await Promise.all([request(tr),text]);
  const order=taggedOrder(book?.[a.b]?.[a.c-1]?.[a.v-1],line,words);
  return order?{tr,text:line,order}:null;
}
export const taggedEditions=['BSB','ESV','KJV'];
export async function englishOrder(a,tr,verse,words){
  if(!verse||!a||!words?.length||a.b===46&&a.c===13&&a.v>=12&&['NRSV','CSB'].includes(tr))return null;
  const own=hasOrder(tr);
  const ready=[];
  const work=(own?[tr]:taggedEditions).map(async edition=>{
    const line=await guideLine(a,edition,words,own?verse:undefined);
    if(line)ready.push(line);
  });
  let timer;
  await Promise.race([Promise.all(work),new Promise(ok=>{timer=setTimeout(ok,1500)})]);
  clearTimeout(timer);
  if(!ready.length)return null;
  if(own)return ready[0].order;
  ready.sort((a,b)=>taggedEditions.indexOf(a.tr)-taggedEditions.indexOf(b.tr));
  return parallelWording(ready,englishTokens(verse),words);
}
export function occurrenceFromOrder(order,selected){
  if(!selected||!order)return;
  const hit=order.filter(w=>w.index>=0&&w.start<selected.z&&w.end>selected.a);
  if(!hit.length||hit.some(w=>w.index!==hit[0].index))return;
  return {i:hit[0].index,exact:!hit[0].comparison,table:true,sources:hit[0].sources};
}
export function marksFromOrder(order,ix,active,text){
  if(!order||order[0]?.comparison)return;
  const spans=[];
  for(const word of order){
    const n=ix.indexOf(word.index);
    if(n<0)continue;
    const last=spans.at(-1);
    if(last?.indexes[0]===n&&/^[\s’'–-]*$/.test(text.slice(last.end,word.start)))last.end=word.end;
    else spans.push({start:word.start,end:word.end,indexes:[n]});
  }
  return spans.some(s=>s.indexes[0]===active)?{spans,targets:ix.length}:null;
}
