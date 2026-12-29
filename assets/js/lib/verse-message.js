import {BOOKS,formatRef,refHref} from './ref.js';

// A verse list stays a list. Sharing 16 and 19 never implies verses 17–18.
export function stretches(list){
  const ranges=[];
  for(const n of [...new Set(list)].sort((a,b)=>a-b)){
    const prev=ranges.at(-1);
    if(prev&&prev[1]+1===n)prev[1]=n;
    else ranges.push([n,n]);
  }
  return ranges;
}
export function verseLabel(b,c,list){
  const [[v,ve],...rest]=stretches(list);
  return [formatRef({b,c,v,ve,ce:c}),...rest.map(([a,z])=>a===z?String(a):a+'–'+z)].join(', ');
}
export function verseLink(b,c,list,tr,base=location.href){
  const ranges=stretches(list);
  const [v,ve]=ranges[0];
  const url=new URL(base);
  // A private link would prompt friends to sign in. The public reader
  // receives scripture coordinates only. Never forward account parameters.
  const root=url.hostname.endsWith('.chatgpt.site')?'https://wesley-d5.github.io/emmaus/':url.origin+url.pathname;
  const query=new URLSearchParams({t:tr});
  if(ranges.length>1)query.set('verses',ranges.map(([a,z])=>a===z?a:a+'-'+z).join(','));
  return root+refHref({b,c,v,ve,ce:c})+'?'+query;
}
export function linkedVerses(encoded,first,last,count){
  const range=(a,z)=>Array.from({length:z-a+1},(_,i)=>a+i);
  const fallback=()=>range(first,last);
  if(!encoded||encoded.length>850||!/^\d{1,3}(-\d{1,3})?(,\d{1,3}(-\d{1,3})?)*$/.test(encoded))return fallback();
  const answer=[];
  for(const piece of encoded.split(',')){
    const [a,z=a]=piece.split('-').map(Number);
    if(a<1||a<=(answer.at(-1)||0)||z<a||z>count)return fallback();
    answer.push(...range(a,z));
  }
  return answer[0]===first?answer:fallback();
}
export function verseMessage({b,c,list,tr,verses,format='separate',links=false,numbers=true,edition=true,note='',base}){
  const ref=verseLabel(b,c,list),mark=edition?' ('+tr+')':'';
  const line=v=>String(verses[v-1]||'').trim();
  const link=part=>links?'\n'+verseLink(b,c,part,tr,base):'';
  let body;
  if(format==='separate'){
    body=list.map(v=>verseLabel(b,c,[v])+mark+'\n'+line(v)+link([v])).join('\n\n');
  }else if(format==='plain'){
    body=list.map(line).join('\n\n')+link(list);
  }else{
    const lines=list.map(v=>((numbers&&list.length>1)?v+'  ':'')+line(v));
    body=lines.join(format==='lines'?'\n\n':' ')+'\n— '+ref+mark+link(list);
  }
  return [note.trim(),body].filter(Boolean).join('\n\n');
}
export function fileStem(b,c,v,tr){
  return 'Emmaus-'+BOOKS[b].id+'-'+c+'-'+v+'-'+tr;
}
