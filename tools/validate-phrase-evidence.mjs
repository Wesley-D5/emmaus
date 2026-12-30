// Validate all guide positions and cross-translation comparisons. Use a
// specific book ID (e.g. jhn) for a quick local check.
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {englishTokens,taggedOrder,parallelWording,compareWording} from '../assets/js/lib/phrase-evidence.js';
import {nameInVerse,readingClue,neighbors,sharedLabel} from '../assets/js/lib/english-help.js';
import {BOOKS} from '../assets/js/lib/ref.js';
import {alignOriginal} from '../assets/js/lib/numbering.js';
import {cleanBook} from '../assets/js/lib/edition-text.js';
const json=file=>JSON.parse(readFileSync(new URL('../'+file+'.json',import.meta.url)));
const guides={BSB:'order',ESV:'esv',KJV:'kjv'};
const tables=Object.fromEntries(Object.entries(guides).map(([tr,file])=>[tr,json('assets/js/content/english-'+file)]));
const other=['NIV','NLT','CSB','NASB','NRSV','ASV','NHEB','YLT'];
const token=(order,id)=>order.map((t,i)=>({...t,index:id??i}));
const repeat=englishTokens('a voice spoke and a voice answered');
const test=token(repeat);
assert.equal(compareWording(test,repeat)[5].index,5);
const ambiguous=parallelWording([{tr:'BSB',order:test},{tr:'ESV',order:token(repeat,0)}],repeat);
assert.equal(ambiguous[5].index,-1);
assert.deepEqual(ambiguous[5].alternatives,[[5,['BSB']],[0,['ESV']]]);
assert.equal(compareWording(test,englishTokens('the voice'))[1].index,-1);
assert.equal(taggedOrder('1234','two tokens',[["","","","H0001"]]),null);
const say=[['וַיֹּאמֶר','vayyomer','and he said','H0559','HVqw3ms']];
const name=[['יְהוָה','Yahweh','Yahweh','H3068G','HNpt']];
const he={a:4,z:6,text:'he'},jh={a:0,z:7,text:'Jehovah'};
const anchored=token(englishTokens('and he said'),0);anchored[1].index=-1;
assert.deepEqual(sharedLabel(say,'and he said',he,anchored),{i:0,exact:false,phrase:'and he said',a:0,z:11});
assert.deepEqual(neighbors('and he said',he,anchored),[[0,['“and”']]]);
assert.equal(sharedLabel(say,'and he said, and he said',he,null),null);
assert.ok(readingClue(he));
assert.equal(nameInVerse(name,'Jehovah spoke',jh).i,0);
assert.equal(nameInVerse([...name,...name],'Jehovah spoke',jh).alternatives.length,2);
assert.equal(nameInVerse(name,'Jehovah-jireh',jh),null);
const counts={passages:0,mapped:0,printed:0,single:0,shared:0,disputed:0,bsb:0,added:0};
const totals=Object.fromEntries(other.map(tr=>[tr,[0,0,0]]));
const samples=[];
for(const [b,{id}] of BOOKS.entries()){
  if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;
  const original=alignOriginal(json('data/orig/'+id),b);
  const books=Object.fromEntries([...Object.keys(tables),...other].map(tr=>[tr,cleanBook(tr,id,json('data/text/'+tr+'/'+id))]));
  for(let c=0;c<original.length;c++)for(let v=0;v<original[c].length;v++){
    const words=original[c][v];
    if(!words?.length)continue;
    counts.passages++;
    const groups=Object.entries(tables).map(([tr,table])=>{
      const text=books[tr][c][v]||'';
      const code=table[b][c][v];
      const order=taggedOrder(code,text,words);
      if(code&&text)assert.equal(order?.length,code.length,tr+' '+id+' '+(c+1)+':'+(v+1));
      for(const t of order||[])if(t.index>=0){
        assert.ok(words[t.index]?.[3]&&t.end<=text.length);
        counts.mapped++;
      }
      return {tr,order};
    }).filter(row=>row.order);
    for(const tr of other){
      if(id==='2co'&&c===12&&v>=11&&['CSB','NRSV'].includes(tr))continue;
      const text=books[tr][c][v]||'';
      const printed=englishTokens(text);
      const line=parallelWording(groups,printed,words);
      assert.equal(printed.length,line.length);
      for(const t of line){
        counts.printed++;
        totals[tr][0]++;
        if(t.index>=0){
          assert.ok(t.sources?.length&&words[t.index]?.[3]&&!words[t.index]?.[5]);
          assert.ok(t.end<=text.length&&t.start>=0);
          counts[t.sources.length===1?'single':'shared']++;
          totals[tr][1]++;
          if(t.sources.includes('BSB'))counts.bsb++;
          else {counts.added++;totals[tr][2]++}
        }else if(t.alternatives){
          const ix=new Set(t.alternatives.map(([n])=>n));
          assert.ok(ix.size>1&&ix.size===t.alternatives.length);
          counts.disputed++;
          if(samples.length<3)samples.push([tr,id,c+1,v+1,text.slice(t.start,t.end),[...ix]]);
        }
      }
    }
  }
}
assert.ok(counts.passages>0&&counts.mapped>0&&counts.printed>0);
if(process.argv.length===2)assert.equal(counts.passages,31102);
console.log(counts,totals,JSON.stringify(samples));
