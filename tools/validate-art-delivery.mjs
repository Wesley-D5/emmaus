// Run in its own Node process. No requests reach the live origin.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {setImmediate as tick} from 'node:timers/promises';
import {quietURL,quietPreview} from '../assets/js/lib/living/editions.js';
const sha=buf=>createHash('sha256').update(buf).digest('hex').slice(0,18);
let calls=0,stops=0;
const bytes=Buffer.from('reference-image-payload');
const tag=sha(bytes),cache=new Map();
const store={
  async match(path){return cache.has(path)?new Response(cache.get(path)):null},
  async put(path,body){cache.set(path,await body.arrayBuffer())},
  async keys(){return [...cache.keys()]},
  async delete(path){return cache.delete(path)}
};
globalThis.caches={open:async()=>store,match:store.match};
Object.defineProperty(globalThis,'navigator',{value:{onLine:true}});
let deliver;
globalThis.fetch=(url,options)=>new Promise((resolve,reject)=>{
  assert(url.startsWith('https://raw.githubusercontent.com/Wesley-D5/emmaus/'));
  assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');
  calls++;
  deliver=()=>resolve(new Response(bytes));
  options.signal.addEventListener('abort',()=>{stops++;reject(new Error('Stopped'))});
});
function open(signal,key='gen-1'){return quietURL(key,tag,bytes.length,signal)}
const a=new AbortController(),b=new AbortController();
const first=open(a.signal),second=open(b.signal);
await tick();assert.equal(calls,1);
a.abort();assert.equal(await first,undefined);assert.equal(stops,0);
deliver();
const url=await second;
assert(url.startsWith('blob:'));URL.revokeObjectURL(url);
await tick();
assert.equal(cache.size,1);
assert([...cache.keys()][0].includes(tag));
const fresh=await import('../assets/js/lib/living/editions.js?upgrade');
navigator.onLine=false;
const copy=await fresh.quietURL('gen-1',tag,bytes.length);
assert(copy.startsWith('blob:'));URL.revokeObjectURL(copy);
assert.equal(calls,1);
const cold=await import('../assets/js/lib/living/editions.js?corruption');
cache.set([...cache.keys()][0],Buffer.alloc(bytes.length));
assert.equal(await cold.quietURL('gen-1',tag,bytes.length),undefined);
assert.equal(calls,1);
navigator.onLine=true;
const c=new AbortController();
const waiting=cold.quietURL('gen-1',tag,bytes.length,c.signal);
await tick();await tick();assert.equal(calls,2);c.abort();
assert.equal(await waiting,undefined);assert.equal(stops,1);
const next=cold.quietURL('gen-1',tag,bytes.length);
await tick();await tick();assert.equal(calls,3);
deliver();URL.revokeObjectURL(await next);
assert.equal(await open(undefined,'../unknown'),undefined);
assert.equal(await quietPreview('x'),undefined);
const local=JSON.parse(readFileSync(new URL('portrait-previews.json',import.meta.url)));
const pairs=Object.entries(local);
assert(pairs.length);
for(const [digest,b64] of pairs){
 const body=Buffer.from(b64,'base64');
 assert.equal(body.subarray(8,12).toString(),'WEBP');
 cache.set('assets/art/portrait/'+digest+'.webp',body);
 const url=await quietPreview(digest);
 assert(url?.startsWith('blob:'));URL.revokeObjectURL(url);
}
console.log('Image transfers, cancellation, integrity, upgrades and',pairs.length,'offline portrait backgrounds verified.');
