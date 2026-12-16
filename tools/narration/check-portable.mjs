// Validate the in-browser reader against every book and edition fingerprint
// produced by chapters.mjs. Optionally compare every word to the private build.
import {readFileSync,createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {voiceScript,phrases,writtenParts} from '../../data/voice/script.mjs';
import {BOOKS,TRANSLATIONS} from '../../assets/js/lib/books.js';
import {cleanBook,editionKey} from '../../assets/js/lib/edition-text.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const dir=resolve(process.argv[2]||root+'/data/voice');
const data=name=>JSON.parse(readFileSync(dir+'/'+name+'.json','utf8'));
const words=data('words'), vocab=JSON.parse(readFileSync(root+'/data/voice/cedar.json')), headings=data('headings');
const checks=process.argv.includes('--compare')?new Map():null;
if(checks) {
  for await(const line of createInterface({input:createReadStream(dir+'/pronunciation-work.jsonl'),crlfDelay:Infinity})){
    const [name,key,verses]=JSON.parse(line);
    checks.set(name,[key,verses.map(row=>row.map(r=>r[1]).filter(Boolean).join(' '))]);
  }
}
const verified=new Set();
let lines=0,parts=0,max=0,forms=0;
for(const tr of TRANSLATIONS){
  for(const {id,v} of BOOKS){
    const meta=data('exceptions/'+tr+'/'+id);
    const source=JSON.parse(readFileSync(root+'/data/text/'+tr+'/'+id+'.json','utf8'));
    cleanBook(tr,id,source).forEach((items,i)=>{
      const k=editionKey(items);
      const short=id+'-'+(i+1);
      const name=tr+'/'+short;
      const script=voiceScript({key:k,lines:items},meta[i+1],headings[short],words);
      if(checks){
        const [key,expected]=checks.get(name);
        assert.equal(k,key);
        assert.deepEqual(script.verses,expected,name);
      }
      assert.equal(script.verses.length,v[i]);
      verified.add(name);
      lines+=items.length;
      for(const line of items)forms+=writtenParts(line).length;
      for(const line of [script.title,...script.verses]){
        for(const p of line)if(!Number.isInteger(vocab[p]))throw Error('Unexpected sound '+p+' in '+name);
        for(const short of [true,false]) {
          const chunks=phrases(line,short);
          if(!short)parts+=chunks.length;
          assert.equal(chunks.map(p=>p.ps).join(' '),line,name);
          for(const {ps} of chunks){
            assert.ok(ps.length>0&&ps.length<=215&&ps.trim()===ps,name);
            max=Math.max(max,ps.length);
          }
        }
      }
    });
  }
  console.log(tr,'ok',verified.size,lines);
}
assert.equal(verified.size,TRANSLATIONS.length*1189);
if(checks)assert.equal(checks.size,verified.size);
console.log('PASS',verified.size,'chapters',lines,'verses',forms,'words',parts,'parts, longest',max);
