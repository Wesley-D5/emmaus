import {strict as assert} from 'node:assert';
import {BOOKS} from '../assets/js/lib/ref.js';
import {passageEntry,matchingBooks} from '../assets/js/lib/passage-entry.js';
import {verseMessage,verseLink,verseLabel,linkedVerses,stretches} from '../assets/js/lib/verse-message.js';

const john=BOOKS.findIndex(b=>b.id==='jhn');
for(const value of ['3:16','Jn 3:16','Jhn3.16','John 3：16']){
 const a=passageEntry(value,john);
 assert.equal(a.ref?.b,john,value);
 assert.equal(a.ref.v,16);
}
assert.equal(passageEntry('John 3:').verse,true);
assert.equal(passageEntry('John 3:').ref,null);
for(const bad of ['3:37','0:1','22:1','3:0','3:18-15','John 3:16-']){
  assert.equal(passageEntry(bad,john).ref,null,bad);
}
assert.equal(passageEntry('1 Jn 2:2').ref.b,61);
assert.equal(passageEntry('Jude 8').ref.v,8);
assert.equal(matchingBooks('John')[0],john);
assert.equal(passageEntry('Jn 3:16–18').ref.ve,18);
const base='https://example.chatgpt.site/?account=private#/read/somewhere';
const selection=[16,17,19];
assert.deepEqual(stretches([19,16,17,16]),[[16,17],[19,19]]);
assert.equal(verseLabel(john,3,selection),'John 3:16–17, 19');
const href=verseLink(john,3,selection,'BSB',base);
assert.equal(href,'https://wesley-d5.github.io/emmaus/#/read/jhn/3/16-17?t=BSB&verses=16-17%2C19');
assert.deepEqual(linkedVerses(new URLSearchParams(href.split('?')[1]).get('verses'),16,17,36),selection);
for(const invalid of ['1-36','16-19,19','0-17','16-18,36-38','16-17,18-1','16-18,#','16-,19']){
  assert.deepEqual(linkedVerses(invalid,16,17,36),[16,17]);
}
const opts={base,b:john,c:3,tr:'BSB',list:selection,verses:Array.from({length:36},(_,i)=>'line '+(i+1))};
assert.equal(verseMessage({...opts,format:'plain'}),'line 16\n\nline 17\n\nline 19');
assert.equal(verseMessage({...opts,note:'  hello  ',edition:false}),'hello\n\nJohn 3:16\nline 16\n\nJohn 3:17\nline 17\n\nJohn 3:19\nline 19');
let chapters=0;
for(const [b,book] of BOOKS.entries())for(const [i,count] of book.v.entries()){
  const ref=passageEntry(book.name+' '+(i+1)+':'+count).ref;
  assert.deepEqual([ref?.b,ref?.c,ref?.v],[b,i+1,count],book.name+' '+(i+1));
  const all=Array.from({length:count},(_,i)=>i+1).filter(n=>n%2);
  const query=verseLink(b,i+1,all,'KJV',base).split('?')[1];
  assert.deepEqual(linkedVerses(new URLSearchParams(query).get('verses'),1,1,count),all);
  chapters++;
}
console.log('Validated entry and exact verse sharing for',chapters,'chapters.');

import {neighbours} from '../assets/js/lib/ref.js';
import {storyTitle} from '../assets/js/lib/story-art.js';
// Every printed verse can open a panel, including the two book edges.
let tested=0,localTitles=0;
for(const [b,book] of BOOKS.entries()){
 const {default:discoveries}=await import('../assets/js/content/chapters/'+book.id+'.js');
 const printed=book.v.map((n,i)=>Array.from({length:n},(_,j)=>(i+1)+'v'+(j+1)));
 const all=printed.flatMap((chapter,i)=>chapter.map((text,j)=>({b,c:i+1,v:j+1,text})));
 all.forEach((row,j)=>{
   const {c,v}=row;
   const [start,end,,label]=discoveries[c-1];
   const title=storyTitle(b,c,v);
   assert.equal(title,start<=v&&v<=end?label:'',book.id+' '+c+':'+v);
   if(title)localTitles++;
   assert.deepEqual(neighbours(printed,row,-1,4),all.slice(Math.max(0,j-4),j).reverse());
   assert.deepEqual(neighbours(printed,row,1,4),all.slice(j+1,j+5));
   tested++;
 });
}
assert.equal(tested,31102);
assert.deepEqual(neighbours([['a','b',''],['','c']],{b:0,c:1,v:2},1),[{b:0,c:2,v:2,text:'c'}]);
console.log('Checked passage windows at',tested,'verses.',localTitles,'fall inside a chapter question.');
