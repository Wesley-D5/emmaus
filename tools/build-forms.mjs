#!/usr/bin/env node
// One compact concordance per lexicon chunk. Every hit is checked against
// the lexical entry and the source words. Indexes only, no translated verses.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {BOOKS,gv} from '../assets/js/lib/ref.js';
import {surface,plain,lexChunk} from '../assets/js/lib/spelling.js';
import {loadAllCourses} from '../assets/js/content/courses/index.js';
const base=new URL('../data/',import.meta.url);
const read=path=>JSON.parse(fs.readFileSync(new URL(path+'.json',base),'utf8'));
const write=(path,obj)=>fs.writeFileSync(new URL(path+'.json',base),JSON.stringify(obj)+'\n');
fs.mkdirSync(new URL('forms/',base),{recursive:true});
const rows=new Map(), files=new Map(), byScript={H:{},G:{}};
let total=0,traditional=0;
for(const [b,book] of BOOKS.entries()){
  const part=read('orig/'+book.id);
  part.forEach((chapter,i)=>chapter.forEach((words,j)=>{
    const g=gv(b,i+1,j+1);
    for(const [raw,t,,id,m,extra] of words){
      if(!id)continue;
      const form=surface(raw), k=JSON.stringify([form,m,!!extra]);
      const record=rows.get(id)||new Map();
      const hit=record.get(k)||[form,t||'',m||'',extra?1:0,[]];
      hit[4].push(g);total++;if(extra)traditional++;
      record.set(k,hit);
      if(!rows.has(id))rows.set(id,record);
      const s=plain(form);
      if(s){
        const book=byScript[id[0]];
        const matches=book[s]??=[];
        if(!matches.includes(id))matches.push(id);
      }
    }
  }));
}
let forms=0;
for(const [id,data] of [...rows.entries()].sort(([a],[b])=>a.localeCompare(b))){
  const chunk=lexChunk(id);
  if(!files.has(chunk))files.set(chunk,{lex:read('lex/'+chunk),items:{}});
  const {lex,items}=files.get(chunk);
  assert.ok(lex[id],id);
  const variants=[...data.values()].sort((a,b)=>b[4].length-a[4].length||a[4][0]-b[4][0]);
  const occurrences=variants.flatMap(row=>row[4]);
  assert.equal(occurrences.length,lex[id].n,id+' occurrence count');
  let p=0;
  assert.deepEqual([...new Set(occurrences)].sort((a,b)=>a-b),lex[id].o.map(delta=>p+=delta),id+' verse locations');
  for(const variant of variants){
    p=0;
    variant[4]=variant[4].map(g=>{const d=g-p;p=g;return d});
  }
  items[id]=variants;forms+=variants.length;
}
assert.equal(read('lex/index').length,rows.size);
for(const [name,{items}] of files)write('forms/'+name,items);
for(const type of ['H','G'])write('forms/lookup-'+type.toLowerCase(),byScript[type]);
const lessons={};
for(const c of await loadAllCourses()){
  for(const l of c.lessons){
    const ids=new Set(l.blocks.map(x=>x.strong).filter(Boolean));
    for(const m of JSON.stringify(l.blocks).matchAll(/\{\{([HG]\d+[A-Za-z]?)/g))ids.add(m[1]);
    for(const id of ids){
      const games=l.blocks.findIndex(x=>x.type==='trace'&&x.strong===id);
      const block=games>=0?games:l.blocks.findIndex(x=>x.strong===id);
      const hit={course:c.id,name:c.title,id:l.id,title:l.title,art:l.art||c.art,block:Math.max(0,block),play:games>=0};
      (lessons[id]??=[]).push(hit);
    }
  }
}
fs.writeFileSync(new URL('../assets/js/content/lex-lessons.json',import.meta.url),JSON.stringify(lessons)+'\n');
console.log({total,traditional,forms,entries:rows.size,lessons:Object.keys(lessons).length});
