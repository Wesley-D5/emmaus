// Validate the in-browser reader against every book and edition fingerprint
// produced by chapters.mjs. Optionally compare every word to the private build.
import {readFileSync,createReadStream} from 'node:fs';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {voiceScript,phrases,writtenParts} from '../../data/voice/script.mjs';
import {timeline} from '../../data/voice/reader.mjs';
import {BOOKS,TRANSLATIONS} from '../../assets/js/lib/books.js';
import {cleanBook,editionKey} from '../../assets/js/lib/edition-text.js';

const root=fileURLToPath(new URL('../../',import.meta.url));
const dir=resolve(process.argv[2]||root+'/data/voice');
// The two voices share a model and an aligned, 255-row style table.
const voices=['cedar','olive'].map(name=>{
  const data=readFileSync(root+'/data/voice/'+name+'.bin');
  assert.equal(data.length,255*512*4,name+' voice table length');
  const rows=new Float32Array(data.buffer,data.byteOffset,data.byteLength/4);
  assert(rows.every(Number.isFinite),name+' voice table contains invalid samples');
  return rows;
});
assert(voices[0].some((n,i)=>Math.abs(n-voices[1][i])>.001),'Narrators must use different styles');
const data=name=>JSON.parse(readFileSync(dir+'/'+name+'.json','utf8'));
const words=data('words'), vocab=JSON.parse(readFileSync(root+'/data/voice/cedar.json')), headings=data('headings');
let syncCount=0,stops=0;
const checks=process.argv.includes('--compare')?new Map():null;
if(checks) {
  for await(const line of createInterface({input:createReadStream(dir+'/pronunciation-work.jsonl'),crlfDelay:Infinity})){
    const [name,key,verses]=JSON.parse(line);
    checks.set(name,[key,verses.map(row=>row.map(r=>r[1]).filter(Boolean).join(' '))]);
  }
}
const verified=new Set();
let lines=0,parts=0,max=0,forms=0,shortened=0;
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
      // Materialize exactly the queue an installed reader plays. The faster
      // opening must preserve every sound and every existing resume offset.
      const rate=['psa','sng','lam','job'].includes(id)?.915:.94;
      const {jobs,marks,d}=timeline(script,rate);
      assert.equal(jobs[0].ps,script.title,name);
      const estimate=(ps,pause)=>(Array.from(ps).filter(c=>!'ˌˈ'.includes(c)).length*.071+pause+.1)*.94/rate;
      let seconds=estimate(script.title,.68),count=1,pointer=1;
      script.verses.forEach((line,verse)=>{
        const original=phrases(line,count<7);
        const printed=items[verse].trim().split(/\s+/u);
        const positions=script.positions[verse];
        if(/[\p{L}\p{N}]/u.test(line))assert.ok(positions.length,name+' empty alignment '+(verse+1));
        let previous=-1;
        const live=[];
        if(line)assert(Math.abs(marks[verse]-seconds)<1e-6,name+' bookmark '+(verse+1));
        else assert.equal(marks[verse],null,name);
        for(const {ps,pause} of original){seconds+=estimate(ps,pause);count++;}
        while(jobs[pointer]?.verse===verse){
          const job=jobs[pointer++];
          assert(job.ps.length>0&&job.ps.length<=215&&job.d>0&&job.pause>=0,name);
          assert.equal(job.n,pointer-1,name);
          for(const [phone,index] of job.words||[]){
            assert.ok(index>=previous&&index<printed.length,name+' printed index '+verse);
            assert.ok(phone>=0&&phone<Array.from(job.ps).length,name+' invalid sound index');
            if(index!==previous)syncCount++;
            previous=index;
          }
          live.push(job.ps);
        }
        if(positions.length)assert.equal(previous,positions.at(-1)[1],name+' incomplete trace '+(verse+1));
        if(live.length>original.length)shortened++;
        stops+=live.length;
        assert.equal(live.join(' '),line,name+' voice '+(verse+1));
      });
      assert.equal(pointer,jobs.length,name);
      assert(Math.abs(seconds-d)<1e-6,name+' duration');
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
console.log('Synchronized',syncCount,'printed words in',stops,'voice phrases');
console.log('PASS',verified.size,'chapters',lines,'verses',forms,'words',parts,'parts, longest',max,'earlier first breath',shortened);
