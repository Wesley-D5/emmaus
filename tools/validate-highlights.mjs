#!/usr/bin/env node
// The displayed English verse must round-trip for every occurrence. A
// translation that leaves a term implicit needs an explicit editorial note.
import {readFileSync} from 'node:fs';
import {deepStrictEqual,equal,ok} from 'node:assert/strict';
import {STORIES} from '../assets/js/content/word-stories.js';
import {BOOKS,parseRef} from '../assets/js/lib/ref.js';
import {alignOriginal,readingRef} from '../assets/js/lib/numbering.js';
import {cleanBook} from '../assets/js/lib/edition-text.js';
import {wordMarks,wordingNote,splitVerse} from '../assets/js/lib/verse-alignment.js';
const editions='ASV BSB CSB ESV KJV NASB NHEB NIV NLT NRSV YLT'.split(' ');
const books=new Map();
function data(id,tr=''){
  const path=(tr?'text/'+tr:'orig')+'/'+id;
  if(!books.has(path)){
    const src=JSON.parse(readFileSync(new URL('../data/'+path+'.json',import.meta.url),'utf8'));
    books.set(path,tr?cleanBook(tr,id,src):src);
  }
  return books.get(path);
}
const missing=[];
let studied=0,cases=0,clues=0,combined=0;
for(const [id,stories] of Object.entries(STORIES))for(const story of stories){
  const [ref]=story,r=parseRef(ref),book=BOOKS[r.b].id,c=r.c-1,v=r.v-1;
  const words=alignOriginal(data(book),r.b)[c][v].filter(w=>w[3]===id);
  ok(words.length,id+' '+ref);
  studied++;
  for(const tr of editions){
    const text=data(book,tr)[c][readingRef(r,tr).v-1]||'';
    const {spans}=wordMarks(id,story,tr,text,words);
    const clue=wordingNote(id,ref,tr);
    const label=[id,ref,tr].join(' ');
    cases++;
    if(!spans.length&&!clue){missing.push(label);continue}
    if(!spans.length){clues++;continue}
    if(clue&&process.argv.includes('--show'))console.log('Explained phrase',label);
    if(spans.length<words.length)combined++;
    const matched=[];
    const {runs,count}=splitVerse(text,spans,(s,ii)=>{ok(s.trim(),label);matched.push(...ii);return s});
    equal(runs.join(''),text,label);
    equal(count,spans.length,label);
    deepStrictEqual(matched.sort((a,b)=>a-b),words.map((_,i)=>i),label);
    for(let i=1;i<words.length;i++)deepStrictEqual(wordMarks(id,story,tr,text,words,i).spans,spans,label);
    if(process.argv.includes('--show'))console.log(label,spans.map(s=>text.slice(s.start,s.end)).join(' | '));
  }
}
console.log({studied,editions:editions.length,cases,combined,clues,missing:missing.length});
if(missing.length){console.error(missing.join('\n'));process.exitCode=1}
