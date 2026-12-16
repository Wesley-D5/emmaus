#!/usr/bin/env node
// Run from a checkout with the included text and original-language word index.
import {readFileSync,existsSync} from 'node:fs';
import {parseRef,formatRef,expandRef,BOOKS,gv} from '../assets/js/lib/ref.js';
import {alignOriginal} from '../assets/js/lib/numbering.js';
import {STORIES} from '../assets/js/content/word-stories.js';
import {READINGS} from '../assets/js/content/passage-voices.js';
import {REFERENCES} from '../assets/js/content/study-sources.js';
import {passageText} from './verse.mjs';
const file=path=>new URL('../'+path,import.meta.url);
const data=new Map(),combinations=new Set(),inventory=new Set(),refs=new Set();
let count=0,errors=0;
const fail=(...args)=>{console.warn('Check',...args);errors++};
const test=(ref,who)=>{
  const r=parseRef(ref);
  if(!r||!passageText(r))fail(who,'missing passage',ref);
  if(r&&(!r.v||!(r.v<=BOOKS[r.b].v[r.c-1])||!(r.ve<=BOOKS[r.b].v[r.ce-1])))fail(who,'bad verse',ref,formatRef(r));
  return r;
};
const links=(ref,who)=>{if(ref)for(const value of ref.split('|'))test(value,who)};
const citations=(ids,who)=>{
  if(!ids?.length)fail(who,'unsourced');
  for(const id of ids||[]){
    const pair=REFERENCES[id];
    if(!pair?.[0]||!pair[1]?.startsWith('https://'))fail(who,'missing source',id);
    refs.add(id);
  }
};
for (const [ref,title,note,next,readings,linksTo] of READINGS){
  const r=test(ref,title);
  if(!r)continue;
  if(!title||!note||readings.length<2||inventory.has(ref))fail(ref,'incomplete or duplicate comparison');
  for(const q of expandRef(r,2000))combinations.add(gv(q.b,q.c,q.v));
  inventory.add(ref);links(next,ref);citations(linksTo,ref);
  for(const [name,heading,text,sources,other] of readings){
    if(!name||!heading||!text)fail(ref,'missing reading');
    citations(sources,ref);links(other,ref);
  }
}
for(const [id,list] of Object.entries(STORIES)){
  const seen=new Set();
  for(const [ref,sense,note,art,triggers,next,subs] of list){
    const r=test(ref,id);
    if(!r)continue;
    const b=BOOKS[r.b].id;
    if(!data.has(b))data.set(b,JSON.parse(readFileSync(file('data/orig/'+b+'.json'),'utf8')));
    const verse=alignOriginal(data.get(b),r.b)[r.c-1][r.v-1],words=verse.filter(w=>w[3]===id);
    if(!words.length)fail(id,ref,'lemma missing',verse.map(w=>w[3]).join(' '));
    if(!sense||!note||seen.has(ref))fail(id,ref,'incomplete or duplicate');
    seen.add(ref);
    if(!existsSync(file('assets/art/'+art+'.webp')))fail(id,ref,'missing art',art);
    if(!triggers.split('|').some(trigger=>passageText(r).toLowerCase().includes(trigger.toLowerCase())))fail(id,ref,'no default highlight',triggers);
    links(next,id+' '+ref);
    if(subs){
      if(subs.length!==words.length)fail(id,ref,'occurrence count',subs.length,words.length);
      for(const [title,note,next] of subs){
        if(!title||!note)fail(id,ref,'occurrence details');
        links(next,id+' '+ref);
      }
    }
    count++;
  }
}
console.log(inventory.size+' reading guides for '+combinations.size+' verses, '+refs.size+' cited references, '+count+' word studies for '+Object.keys(STORIES).length+' lemmas. '+errors+' issues.');
process.exitCode=errors?1:0;
