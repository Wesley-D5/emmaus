// Keep incomplete input useful. Never silently turn an invalid verse into a chapter.
import {BOOKS,bookIndex,parseRef} from './ref.js';
const flat=s=>s.toLowerCase().replace(/[.\s]/g,'');
export function matchingBooks(filter){
  const key=flat(filter),exact=bookIndex(filter);
  const ids=BOOKS.map((_,i)=>i).filter(i=>{
    const bk=BOOKS[i];
    return flat(bk.name).includes(key)||bk.id.startsWith(key)||flat(bk.code).startsWith(key);
  });
  return exact<0?ids:[exact,...ids.filter(i=>i!==exact)];
}
export function passageEntry(value,current=0){
  const s=value.trim().replace(/[‒-―]/g,'-').replace(/[：]/g,':');
  const empty={b:-1,c:null,ref:null,verse:false};
  if(!s)return empty;
  // A number by itself is relative to the current book. A numeral
  // followed by a name, as in "1 Jn", belongs to that name.
  const parts=s.match(/^(.*?)(\d+(?:\s*[:.]\s*\d*)?(?:\s*-\s*\d*)?)$/);
  const name=(parts?parts[1]:s).trim();
  const digits=parts?parts[2].replace(/\s+/g,'').replace('.',':'):'';
  const b=name?bookIndex(name):current;
  if(b<0)return {...empty,filter:name,digits};
  const bk=BOOKS[b],single=bk.v.length===1;
  if(!digits)return {b,c:single?1:null,ref:null,verse:single};
  const verse=digits.includes(':')||single;
  const c=single&&!digits.includes(':')?1:parseInt(digits,10);
  const max=bk.v[c-1];
  if(!max)return {b,c:null,ref:null,verse,error:bk.name+' has '+bk.v.length+(single?' chapter.':' chapters.')};
  if(!verse&&digits.includes('-'))return {b,c,ref:null,verse,error:'For a range, enter two verses in one chapter.'};
  if(digits.endsWith(':'))return {b,c,ref:null,verse};
  const ref=!digits.endsWith('-')?parseRef(bk.name+' '+digits):null;
  if(!ref)return {b,c,ref:null,verse,error:'Choose '+(digits.includes('-')?'a range within ':'')+'verses 1–'+max+'.'};
  return {b,c,ref,verse};
}
