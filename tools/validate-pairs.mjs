#!/usr/bin/env node
// Check every verse without loading the complete original corpus at once.
import {readFileSync} from 'node:fs';
import {BOOKS} from '../assets/js/lib/books.js';
import {alignOriginal} from '../assets/js/lib/numbering.js';
import {wordsToPair,selectPairs,deal} from '../assets/js/lib/word-pairs.js';
import {lexicon} from './verse.mjs';
import {strict as assert} from 'node:assert';
const ids=new Set(lexicon().map(x=>x[0])),covered=new Set(),seen=new Set();
let eligible=0,skipped=0,puzzles=0,total=0,verses=0;
for(const [b,{id}] of BOOKS.entries()){
 const book=alignOriginal(JSON.parse(readFileSync(new URL('../data/orig/'+id+'.json',import.meta.url))),b);
 for(const chapter of book)for(const words of chapter){
   const set=wordsToPair(words);
   let active=false;
   verses++;
   for(const [i,word] of words.entries()){
     total++;seen.add(word[3]);
     if(!set[i]){skipped++;continue}
     assert.equal(set[i].id,word[3]);
     assert(ids.has(set[i].id));
     assert(set[i].label&&set[i].name&&set[i].key&&set[i].spoken&&set[i].sense);
     assert(!/\b(?:obj|null|undefined)\b/i.test(set[i].label),set[i].label);
     for(const round of [0,1]){
       const rows=selectPairs(set,i,round);
       if(rows.length<2){assert.equal(rows.length,0);continue}
       active=true;
       assert(rows.length<=3&&rows.includes(set[i]));
       if(!word[5])assert(rows.every(r=>!r.traditional));
       for(const field of ['id','key','spoken','sense'])assert.equal(new Set(rows.map(r=>r[field])).size,rows.length);
       const mixed=deal(rows,i+round);
       assert(mixed.some((r,n)=>r!==rows[n])&&rows.every(r=>mixed.includes(r)));
       if(!round){eligible++;covered.add(word[3])}
     }
   }
   if(active)puzzles++;
 }
}
console.log('Matching activity',puzzles,'of',verses,'verses,',covered.size,'of',seen.size,'tagged entries,',eligible,'of',total,'forms. Filtered:',skipped);
if(process.argv.includes('--show'))console.log('No quiz',Array.from(seen).filter(id=>!covered.has(id)).join(' '));
assert.equal(covered.size,ids.size);
assert.equal(total,eligible);
assert.equal(puzzles,verses);
