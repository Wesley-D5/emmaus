// Exercise the install listener on either compiled distribution, including
// the path for a browser without native gzip. No servers or logins required.
import {strict as assert} from 'node:assert';
import {readFileSync, existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {webcrypto} from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const folder=process.argv[2]?resolve(process.argv[2]):root;
const read=file=>readFileSync(join(folder,file));
const manifest=JSON.parse(read('precache.json'));
if(!manifest.pack)throw Error('Run this check against the compiled website.');
const pack=JSON.parse(read(manifest.pack));
assert.equal(pack.scripts.length,manifest.parts);
assert.equal(Object.keys(pack.previews).length,manifest.previews);
assert.equal(new Set(pack.scripts).size,pack.scripts.length);
assert.equal(Object.keys(pack.motion).length,manifest.previews);
for(const mode of ['stream','no stream','unsupported codec']){
  const saved=new Map(),requests=[],events={};
  let complete=false;
  const put=async(key,response)=>{
    assert(!saved.has(key),key);
    saved.set(key,Buffer.from(await response.arrayBuffer()));
  };
  const fetch=async key=>{
    requests.push(key);
    // In a private build the Bible data lives on the media host.
    if(key==='data/manifest.json'&&!existsSync(join(folder,key)))return new Response('{}');
    return new Response(read(key));
  };
  const self={addEventListener:(event,listener)=>{events[event]=listener},skipWaiting:()=>{complete=true}};
  const stream=mode==='stream'?DecompressionStream:mode==='no stream'?undefined:class{constructor(){throw Error('Codec unavailable')}};
  vm.runInNewContext(read('sw.js').toString(),{caches:{open:async()=>({put})},fetch,self,Response,atob,TextDecoder,Uint8Array,crypto:webcrypto,DecompressionStream:stream});
  let pending;
  events.install({waitUntil(p){pending=p}});
  await pending;
  assert(complete);
  for(const key of manifest.files)assert(saved.has(key),key);
  for(const layer of ['world','east','levant','hills','judah','lake']){
    const key='assets/art/atlas/'+layer+'.webp';
    assert(saved.get(key)?.equals(read(key)),'Map layer missing offline '+layer);
  }
  for(const key of pack.scripts){
    assert(saved.has(key),key);
    assert.deepEqual(JSON.parse(saved.get(key)),JSON.parse(read(key)),key);
    assert.equal(requests.includes(key),mode!=='stream',key);
  }
  for(const [key,data] of Object.entries(pack.previews)){
    const image=saved.get(key+'?preview');
    assert(image&&image.length>100&&image.toString('ascii',8,12)==='WEBP',key);
    assert(image.equals(Buffer.from(data,'base64')),key);
  }
  for(const [sha,value] of Object.entries(pack.portraits||{})){
    const image=saved.get('assets/art/portrait/'+sha+'.webp');
    assert(image&&image.equals(Buffer.from(value,'base64')),'Invalid portrait fallback '+sha);
  }
  for(const key of Object.keys(pack.motion)){
    assert(saved.get(key)?.equals(read(key)),key);
    assert(!requests.includes(key),'Motion should use the offline archive');
  }
  console.log('Offline install passed with',mode,'·',manifest.parts,'scripts ·',manifest.previews,'previews ·',requests.length,'requests');
}
