// Every source pair can be opened in the reader. Check the exact passages
// and both collapsed and complete excerpts without relying on a browser.
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {BOOKS} from '../assets/js/lib/ref.js';
import {sharedWords,firstWindow,partsOfNote} from '../assets/js/lib/compare-notes.js';
import {decodeNotes,packedNotes} from '../assets/js/lib/notes-pack.js';
import {SOURCES} from '../assets/js/content/study-sources.js';
const exhaustive=process.argv.includes('--full');
const lengths={},known=new Set(),seen=new WeakMap();
let verses=0,comparable=0,pairs=0,matched=0,checked=0;
function review(a,b){
  if(!seen.has(a))seen.set(a,new WeakSet());
  const was=seen.get(a);
  if(was.has(b))return;
  was.add(b);
  const list=sharedWords(a[3],b[3]);
  if(list.length)matched++;
  pairs++;
  assert(list.length<=4);
  for(const {key,name} of list){
    assert.equal(key,name.toLowerCase());
    for(const [,,,body] of [a,b]){
      const sample=firstWindow(body,key);
      let hits=0;
      const pieces=partsOfNote(sample,key,t=>{assert.equal(t.toLowerCase(),key);hits++;return t});
      assert.equal(pieces.join(''),sample);
      assert(hits,key+' not visible in '+sample);
      checked++;
    }
  }
}
for(const {id,v:counts} of BOOKS){
  for(const [n,count] of counts.entries()){
    const packed=JSON.parse(readFileSync(new URL('../data/lex/guides/'+id+'/'+(n+1)+'.json',import.meta.url),'utf8'));
    assert(packedNotes(packed));
    const rows=await decodeNotes(packed);
    const native=globalThis.DecompressionStream;
    try{
      globalThis.DecompressionStream=undefined;
      assert.deepEqual(await decodeNotes(packed),rows);
    }finally{globalThis.DecompressionStream=native}
    for(const [,,key,text] of rows){assert(SOURCES[key]?.period,key);assert(text.trim());known.add(key)}
    for(let v=1;v<=count;v++){
      const items=new Map();
      for(const r of rows)if(r[0]<=v&&r[1]>=v&&!items.has(r[2]))items.set(r[2],r);
      const chosen=[...items.values()];
      assert(chosen.length>=3,id+' '+(n+1)+':'+v);
      assert(chosen.filter(row=>row[2]!=='emmaus').length>=2,id+' '+(n+1)+':'+v);
      lengths[chosen.length]=(lengths[chosen.length]||0)+1;
      if(chosen.length>1)comparable++;
      verses++;
      if(exhaustive||v===1&&n===0)for(let i=0;i<chosen.length;i++)for(let j=0;j<i;j++)review(chosen[i],chosen[j]);
    }
  }
}
assert.equal(verses,31102);
assert.equal(known.size,Object.keys(SOURCES).length);
console.log('Reading notes',verses,'verses,',comparable,'with two or more sources,',pairs,exhaustive?'distinct pairs,':'sampled pairs,',matched,'pairs sharing key words,',checked,'excerpts checked.',lengths);
