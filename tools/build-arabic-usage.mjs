// Derive reverse lookups from the verified TTArabicSVD spelling index.
// The index retains the STEPBible / Arabic Bible Outreach CC BY-SA 4.0
// attribution in study/CREDITS.md. No translation gloss is inferred here.
// node tools/build-arabic-usage.mjs /path/to/study
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {arabicPins} from '../assets/js/content/arabic-index.js';
import {arabicKey,arabicShard} from '../assets/js/lib/arabic-key.js';
const dir=process.argv[2];
assert(dir,'Supply the study folder');
const R=fileURLToPath(new URL('../',import.meta.url));
const sha=b=>createHash('sha256').update(b).digest('hex').slice(0,24);
const byId=new Map(),seen=new Set();
for(const [no,pin] of arabicPins.entries()){
  const raw=readFileSync(dir+'/ar-words/'+no+'.json');
  assert.deepEqual([sha(raw),raw.length],pin);
  for(const [key,entries] of Object.entries(JSON.parse(raw))){
    assert(key===arabicKey(key)&&arabicShard(key)===no);
    for(const [id,locations] of Object.entries(entries)){
      if(!byId.has(id))byId.set(id,[]);
      const list=byId.get(id);
      locations.forEach((n,i)=>{
        assert(Number.isSafeInteger(n)&&n>=0&&!seen.has(n)&&(!i||locations[i-1]<n));
        seen.add(n);
      });
      // Keep two references so the comparison can avoid the open verse.
      const another=locations.find(n=>(n>>8)!==(locations[0]>>8));
      const row=[key,locations.length,locations[0]];
      if(another!==undefined)row.push(another);
      list.push(row);
    }
  }
}
assert.equal(seen.size,430238);
const parts=Array.from({length:41},()=>({})),pins=[];
let count=0,examples=0;
for(const [id,rows] of byId){
  if(rows.length<2)continue;
  rows.sort((a,b)=>b[1]-a[1]||a[2]-b[2]);
  const n=rows.reduce((sum,r)=>sum+r[1],0);
  parts[arabicShard(id)][id]=rows;
  count++;examples+=n;
}
mkdirSync(dir+'/ar-usage',{recursive:true});
for(const [n,part] of parts.entries()){
  const data=Buffer.from(JSON.stringify(part));
  assert(data.length<750000);
  writeFileSync(dir+'/ar-usage/'+n+'.json',data);
  pins.push([sha(data),data.length]);
}
writeFileSync(R+'assets/js/content/arabic-usage.js','// Inverse spelling frequencies, keyed by exact source tag.\nexport const usagePins='+JSON.stringify(pins)+';\n');
console.log('Verified',seen.size,'source tokens',byId.size,'entries',count,'with multiple spellings covering',examples,'tokens. Largest file',Math.max(...pins.map(x=>x[1])));
