// node tools/validate-edition-text.mjs [--studio]
// Labels, verse slots and spoken text must agree across all reading paths.
import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {BOOKS,TRANSLATIONS} from '../assets/js/lib/books.js';
import {cleanBook,editionKey} from '../assets/js/lib/edition-text.js';

// Only the before/after differences are fingerprinted. This catches accidental
// substitutions in future imports without storing a second set of Bible texts.
const changes={
  NIV:[259,30,'8f0c3d3cfbe9adc5e25eeb16'],
  NLT:[14,0,'a9c57581f9e26a11f53aa3e2'],
  CSB:[302,0,'86c13acfbed07a78cbc0a07d'],
  NASB:[3,0,'f6a2a5b2eb942a90aba91b83'],
  NRSV:[493,487,'151ee1647cfb5ddac3dd2a22'],
  BSB:[1,0,'aceb4fe9910c2da0235bafab'],
  NHEB:[212,0,'af33696bf751ce328310eab3']
};
const studio=process.argv.includes('--studio');
const read=path=>JSON.parse(readFileSync(new URL('../data/'+path+'.json',import.meta.url),'utf8'));
const twice=x=>!!x && x.length%2===1 && x[x.length>>1]===' ' && x.slice(0,x.length>>1)===x.slice((x.length>>1)+1);
const letters=s=>s.replace(/[\s\u200b]/g,'');
let n=0,slots=0,repeats=0;
for(const tr of TRANSLATIONS){
  const hash=createHash('sha256');
  let changed=0,duplicated=0;
  for(const {id,v} of BOOKS){
    const original=read('text/'+tr+'/'+id),before=JSON.stringify(original);
    const clean=cleanBook(tr,id,original);
    const label=tr+' '+id;
    assert.equal(JSON.stringify(original),before,label+' mutated source');
    assert.deepEqual(clean.map(ch=>ch.length),v,label+' verse numbering');
    assert.deepEqual(cleanBook(tr,id,clean),clean,label+' unstable normalization');
    clean.forEach((ch,i)=>{
      const old=original[i],ref=label+' '+(i+1);
      assert(ch.some(Boolean),ref);
      if(studio){
        const info=read('audio/studio/'+tr+'/'+id+'-'+(i+1));
        assert.equal(info.k,editionKey(ch),ref+' stale recording');
        assert.equal(info.m.length,ch.length,ref+' missing cues');
      }
      n++;slots+=ch.length;
      for(let j=0;j<Math.max(ch.length,old.length);j++){
        const x=old[j],y=ch[j],key=ref+':'+(j+1);
        if(y&&y.length>30)assert(!twice(y),key+' repeated verse');
        if(x===y)continue;
        changed++;
        if(twice(x))duplicated++;
        hash.update(JSON.stringify([id,i+1,j+1,x,y]));
        if(tr==='CSB'||tr==='BSB')assert.equal(letters(y),letters(x),key);
        // A photo placeholder filled this deliberately unused verse number.
        if(key==='NIV rom 16:24'){assert.equal(x,'Photo');assert.equal(y,'');continue;}
        if(tr==='NIV')assert(x.startsWith(y)&&y.length,key);
        if(x&&j<ch.length)assert(y,key+' removed verse');
      }
    });
  }
  if(changes[tr])assert.deepEqual([changed,duplicated,hash.digest('hex').slice(0,24)],changes[tr],tr+' unexpected change');
  else assert.equal(changed,0,tr);
  repeats+=duplicated;
}
for(const [tr,id,ch] of [['NRSV','jer',26],['NIV','1ch',29]]){
  const input=Array.from({length:ch},()=>['Again. Again. Again.','Already corrected.']);
  assert.deepEqual(cleanBook(tr,id,input),input,tr+' unmodified text');
}
assert.equal(slots,31102*TRANSLATIONS.length);
assert.equal(n,1189*TRANSLATIONS.length);
console.log('Verified',TRANSLATIONS.length,'translations,',n,'chapters,',slots,'verse slots,',repeats,'duplicated verses repaired'+(studio?', including all studio keys and verse markers.':'.'));
