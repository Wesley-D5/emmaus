// The bundled Greek tags, CSB and NRSV combine the two greetings in
// 2 Corinthians 13:12. The common study index and the other nine editions
// give each greeting a number. Leave the printed text and audio cues alone.
import {bookIndex,gv} from './ref.js';
const letter=bookIndex('2co'),first=gv(letter,13,12),split=5;
const joined=tr=>tr==='CSB'||tr==='NRSV';
const ending=r=>r.b===letter&&r.c===13&&r.v>=12;
const point=(r,v)=>({...r,v,ce:r.c,ve:v});
export function readingRef(r,tr){
  return ending(r)&&joined(tr)&&r.v>12?point(r,r.v-1):r;
}
export function studyRef(r,tr,token=0){
  if(!ending(r)||!joined(tr))return r;
  return r.v===13?point(r,14):r.v===12&&token>=split?point(r,13):r;
}
export function studyToken(r,tr,token){
  return ending(r)&&joined(tr)&&r.v===12&&token>=split?token-split:token;
}
export function numbering(r,tr){
  if(!ending(r)||!joined(tr))return '';
  return tr+' joins both greetings in verse 12 and places the blessing in verse 13. The BSB numbers these three sentences 12, 13 and 14.';
}

const books=new WeakMap();
const clean=words=>words.map(w=>/^\[(?:13|14)\] /.test(w[2])?[w[0],w[1],w[2].replace(/^\[\d+\] /,''),...w.slice(3)]:w);
export function alignOriginal(book,b,tr='BSB'){
  if(b!==letter)return book;
  const ch=book[12];
  if(!ch||ch[13]?.length||ch[11]?.[split]?.[2]!=='[13] Greet'||ch[12]?.[0]?.[2]!=='[14] The')return book;
  if(!books.has(book)){
    const start=ch.slice(0,11),greetings=clean(ch[11]),blessing=clean(ch[12]);
    books.set(book,{
      combined:[...book.slice(0,12),[...start,greetings,blessing,[]]],
      separate:[...book.slice(0,12),[...start,greetings.slice(0,split),greetings.slice(split),blessing]]
    });
  }
  return joined(tr)?books.get(book).combined:books.get(book).separate;
}

// Project the two compressed occurrence indexes into the same study grid.
// Only the verb for greeting occurs on both sides of the sentence break.
// In the form index its second occurrence is the indicative (G0782).
const second=new Set(['G4771','G3588','G0040H','G3956']);
export function studyLocations(id,locations,morph){
  if(id[0]!=='G'||!locations.includes(first)&&!locations.includes(first+1))return locations;
  const out=[];
  for(const n of locations){
    if(n===first+1)out.push(first+2);
    else if(n!==first)out.push(n);
    else if(id==='G0782'&&morph===undefined)out.push(n,n+1);
    else out.push(n+Number(second.has(id)||id==='G0782'&&morph==='V-PNI-3P'));
  }
  return out;
}

// Where the reader places two whole editions side by side, keep the
// corresponding sentences in the same row without changing either book.
export function compareLines(b,c,base,other,lines){
  if(b!==letter||c!==13||!Array.isArray(lines)||joined(base)===joined(other))return lines;
  if(joined(base)){
    if(!lines[13])return lines;
    return [...lines.slice(0,11),lines[11]+' '+lines[12],lines[13],''];
  }
  const cut=lines[11]?.indexOf('. ');
  if(!(cut>0)||lines[13])return lines;
  return [...lines.slice(0,11),lines[11].slice(0,cut+1),lines[11].slice(cut+2),lines[12]];
}
export function printedLast(b,c,tr,defaultLength){
  return b===letter&&c===13&&joined(tr)?13:defaultLength;
}
