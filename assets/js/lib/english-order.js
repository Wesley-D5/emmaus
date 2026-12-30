// Each translation keeps its own sequence. Never use an index from one
// edition to select a word from another. BSB, KJV and ESV positions are
// prepared from their corresponding translation tables (see tools/).
import {getChapter} from './bible.js';
import {plain} from './spelling.js';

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
const tokenize=verse=>Array.from(verse.matchAll(/[\p{L}\p{M}\p{N}]+(?:[’'][\p{L}\p{M}\p{N}]+)*/gu),
 m=>({key:plain(m[0]),start:m.index,end:m.index+m[0].length}));

// An expression that occurs more than once can still be useful if it
// sits inside a unique shared phrase. Only return a comparison, never
// an attested tag, for a translation without its own word table.
export function compareWording(base,printed){
  const equal=printed.length===base.length&&base.every((w,i)=>w.key===printed[i].key);
  const times=(list,w)=>list.filter(t=>w.key===t.key).length;
  return printed.map((part,j)=>{
    const matches=[];
    for(let n=0;n<base.length;n++){
      const candidate=base[n];
      if(candidate.key!==part.key||candidate.index<0)continue;
      let before=0,after=0;
      while(n>before&&j>before&&base[n-before-1].key===printed[j-before-1].key)before++;
      while(n+after+1<base.length&&j+after+1<printed.length&&base[n+after+1].key===printed[j+after+1].key)after++;
      const score=before+after+Number(before>0&&after>0);
      const one=times(base,part)===1&&times(printed,part)===1;
      if(equal&&n===j||one&&(score>0&&part.key.length>2||part.key.length>=6)||score>=3)
        matches.push({n,score,index:candidate.index});
    }
    matches.sort((a,b)=>b.score-a.score);
    const hit=equal?matches.find(m=>m.n===j):matches[0];
    const ok=hit&&(equal||!matches[1]||matches[1].score+1<hit.score);
    return {...part,index:ok?hit.index:-1,comparison:true};
  });
}
export async function englishOrder(a,tr,verse,words){
  if(!verse||!a||!words?.length||a.b===46&&a.c===13&&a.v>=12&&['NRSV','CSB'].includes(tr))return null;
  const own=hasOrder(tr);
  const data=Promise.all([warmOrder(tr),own?verse:getChapter('BSB',a.b,a.c).then(ch=>ch[a.v-1]).catch(()=>null)]);
  let timer;
  const [book,base]=await Promise.race([data,new Promise(ok=>{timer=setTimeout(()=>ok([]),1500)})]);
  clearTimeout(timer);
  const encoded=book?.[a.b]?.[a.c-1]?.[a.v-1];
  if(!base||!encoded)return null;
  const parsed=tokenize(base);
  if(encoded.length!==parsed.length)return null;
  for(let j=0;j<parsed.length;j++){
    const i=encoded.charCodeAt(j)-49;
    parsed[j].index=i>=0&&words[i]?.[3]?i:-1;
  }
  return own?parsed:compareWording(parsed,tokenize(verse));
}
export function occurrenceFromOrder(order,selected){
  if(!selected||!order)return;
  const hit=order.filter(w=>w.index>=0&&w.start<selected.z&&w.end>selected.a);
  if(!hit.length||hit.some(w=>w.index!==hit[0].index))return;
  return {i:hit[0].index,exact:!hit[0].comparison,table:true};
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
