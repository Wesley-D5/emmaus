// Keep every shortcut tied to an actual verse, dictionary entry or source.
import {strict as assert} from 'node:assert';
import {BOOKS,bookIndex,parseRef} from '../assets/js/lib/ref.js';
import {comparisons} from '../assets/js/content/tradition-notes.js';
import {wordSenses,sameSentence} from '../assets/js/content/word-senses.js';
import {STORIES} from '../assets/js/content/word-stories.js';
import {phraseLabel,tagForVerse,sameHeadword} from '../assets/js/lib/word-meaning.js';
const groups=new Set(),span=new Set();
let sources=0,examples=0;
for(const g of comparisons){
  const [id,c,v]=g.url.split('/');
  assert(!groups.has(g.id)&&/^[a-z0-9-]+$/.test(g.id),g.id);
  assert(g.title&&g.ref&&g.topic&&g.shared&&g.question&&g.prompt);
  groups.add(g.id);
  const canonical=parseRef(g.ref);
  assert(canonical&&BOOKS[canonical.b].id===id,g.ref);
  assert(g.matches.some(([b,ch,start,end])=>b===id&&ch===+c&&start<=+v&&end>=+v),g.title);
  for(const [b,ch,start,end] of g.matches){
    const last=BOOKS[bookIndex(b)]?.v[ch-1];
    assert(start>0&&end>=start&&end<=last,b+' '+ch);
    for(let n=start;n<=end;n++)span.add(b+'/'+ch+'/'+n);
  }
  assert(g.rows.length>=2);
  for(const [who,summary,source,href] of g.rows){
    assert(who&&summary&&source);
    assert.equal(new URL(href).protocol,'https:');
    sources++;
  }
}
function has(id,ref){assert(STORIES[id]?.some(row=>row[0]===ref),id+' '+ref)}
for(const [title,note,...items] of wordSenses){
  assert(title&&note&&items.length>1);
  for(const [id,ref,label] of items){has(id,ref);assert(label);examples++}
}
for(const [ref,a,b,summary] of sameSentence){has(a,ref);has(b,ref);assert(a!==b&&summary)}
const p={id:'G4151G',w:'πνεῦμα',siblings:[{id:'G4151H'}]};
const forms=[[0,0,0,'G4151H'],[0,0,0,'G4151G']];
assert.equal(tagForVerse(p,forms,0),'G4151H');
assert.equal(tagForVerse(p,forms,-1),'G4151G');
assert.equal(tagForVerse(p,[forms[0]],-1),'G4151H');
assert.equal(tagForVerse(p,[[0,0,0,'H7307G']],0),'G4151G');
assert(!sameHeadword(p,{id:'H7307G',w:'רוּחַ'}));
assert(sameHeadword(p,{id:'G4151H',w:'πνεῦμα'}));
for(const [input,morph,output] of [
  ['covenant loyalty his','HNcmsc','his covenant loyalty'],['and [obj] him','HTo','and him · object marker'],
  ['he sent her','HVqp3ms','he sent her'],['and in houses their','HNcmpc','and in their houses'],
  ['to ‹the› them','HSp3mp','to them'],['[obj]','HTo','object marker']
])assert.equal(phraseLabel(['','',input,morph==='HTo'?'H0853':'H0001G',morph]),output,input);
console.log(groups.size+' questions, '+span.size+' linked verses, '+sources+' attributed readings, '+examples+' illustrated examples and '+sameSentence.length+' two-way links.');
