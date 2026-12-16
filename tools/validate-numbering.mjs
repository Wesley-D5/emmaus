#!/usr/bin/env node
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {bookIndex,gv} from '../assets/js/lib/ref.js';
import {surface} from '../assets/js/lib/spelling.js';
import {alignOriginal,readingRef,studyRef,studyToken,studyLocations,compareLines,printedLast} from '../assets/js/lib/numbering.js';
const get=key=>JSON.parse(readFileSync(new URL('../data/'+key+'.json',import.meta.url)));
const b=bookIndex('2co'),c=13,lo=gv(b,c,12),hi=lo+2;
const src=get('orig/2co'),common=alignOriginal(src,b)[12],seen=new Map();
assert.deepEqual(common.slice(11).map(v=>v.length),[5,5,33]);
for(let v=12;v<=14;v++)for(const w of common[v-1]){
  const [word,,gloss,id,m,x]=w;
  assert(!/^\[1[34]\]/.test(gloss));
  if(!seen.has(id))seen.set(id,[]);
  seen.get(id).push([surface(word),m,!!x,gv(b,c,v)]);
}
const expand=values=>{let x=0;return values.map(d=>x+=d)};
const tail=a=>a.filter(g=>g>=lo&&g<=hi);
const cmp=(a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b));
const found=new Map();
for(let i=0;i<6;i++){
  const entries=get('lex/g'+i),forms=get('forms/g'+i);
  for(const [id,e] of Object.entries(entries)){
    if(!e.n)continue;
    const positions=tail(studyLocations(id,expand(e.o)));
    assert.deepEqual(positions,[...new Set((seen.get(id)||[]).map(r=>r[3]))],id);
    for(const [word,,m,x,ds] of forms[id]||[])for(const g of tail(studyLocations(id,expand(ds),m))){
      if(!found.has(id))found.set(id,[]);
      found.get(id).push([word,m,!!x,g]);
    }
  }
}
assert.equal(seen.size,found.size);
for(const [id,forms] of seen)assert.deepEqual(found.get(id).sort(cmp),forms.sort(cmp),id);
const editions='ASV BSB CSB ESV KJV NASB NHEB NIV NLT NRSV YLT'.split(' ');
const books=Object.fromEntries(editions.map(t=>[t,get('text/'+t+'/2co')[12]]));
for(const tr of editions){
 const text=books[tr],rows=alignOriginal(src,b,tr)[12],last=printedLast(b,c,tr,14);
 assert.match(text[last-1],/grace/i);
 assert.equal(rows[last-1][1][3],'G5485');
 for(let v=12;v<=last;v++)for(const [token,w] of rows[v-1].entries()){
   const ref={b,c,v},at=studyRef(ref,tr,token),n=studyToken(ref,tr,token);
   assert.deepEqual(w,common[at.v-1][n]);
   assert.equal(readingRef(at,tr).v,v);
 }
 for(const other of editions){
   const lines=compareLines(b,c,tr,other,books[other]);
   assert.match(lines[last-1],/grace/i);
   assert.equal(lines.filter(Boolean).join(' '),books[other].filter(Boolean).join(' '));
 }
}
console.log('Both greetings and the blessing match the Greek tags, dictionary, forms, audio positions and 121 pairs of editions.');
