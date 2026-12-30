// Both narrators use a single verified model. The publisher's private
// reader already has a recorded Cedar library, and can opt into the
// same portable voice resources as the static reader.
import CONFIG from '../../../config.js';
const root=CONFIG.online?'https://wesley-d5.github.io/emmaus/data/voice/':
  new URL('../../../data/voice/',import.meta.url).href;
const file=path=>new URL(path,root);
export const voiceAsset=file;
export const voicePreview=id=>file(id==='olive'?'olive-sample.m4a':'preview.m4a').href;
const PACK='emmaus-cedar-v1';
const MODEL='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/onnx/model_quantized.onnx';
const DIGEST='fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478';
const LENGTH=92361116;
const COMMON=['script.mjs','reader.mjs','narrate.mjs','ort.wasm.min.mjs','ort-wasm-simd-threaded.mjs','ort-wasm-simd-threaded.wasm','cedar.bin','cedar.json','words.json','headings.json','olive.bin'];
const signature=b=>crypto.subtle.digest('SHA-256',b).then(bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join(''));
const cache=async()=>{try{return await caches.open(PACK)}catch{return null}};
const check=signal=>{if(signal?.aborted)throw new DOMException('Stopped','AbortError')};
export async function cedarReady(){
  const c=await cache();
  if(!c)return false;
  const model=await c.match(MODEL);
  return !!model&&model.headers.get('X-Voice-Digest')===DIGEST;
}
export async function forgetCedar(){
  if(!globalThis.caches)return;
  await caches.delete(PACK);
}
async function getModel(c,signal,progress){
  const hit=await c?.match(MODEL);
  if(hit&&hit.headers.get('X-Voice-Digest')===DIGEST) {
    const blob=await hit.blob();
    if(blob.size===LENGTH&&await signature(await blob.arrayBuffer())===DIGEST)return blob;
    await c.delete(MODEL);
  }
  check(signal);
  const res=await fetch(MODEL,{credentials:'omit',referrerPolicy:'no-referrer',signal});
  if(!res.ok)throw Error('Could not load the voice model');
  const chunks=[];
  let count=0;
  if(res.body){
    const stream=res.body.getReader();
    let percent=-1;
    for(;;){
      const {done,value}=await stream.read();
      if(done)break;
      count+=value.length;
      if(count>LENGTH){await stream.cancel();throw Error('Unexpected model size');}
      chunks.push(value);
      const p=Math.floor(count*100/LENGTH);
      if(p!==percent){percent=p;progress('Downloading voices · '+p+'%');}
    }
  }else chunks.push(await res.arrayBuffer());
  const blob=new Blob(chunks,{type:'application/octet-stream'});
  progress('Checking the voice…');
  if(blob.size!==LENGTH||await signature(await blob.arrayBuffer())!==DIGEST)throw Error('Voice model did not match');
  check(signal);
  await c?.put(MODEL,new Response(blob,{headers:{'X-Voice-Digest':DIGEST}})).catch(()=>{});
  return blob;
}

async function getFile(c,path,signal) {
  const url=file(path);
  const hit=await c?.match(url);
  if(hit)return hit;
  const local=url.origin===location.origin;
  const r=await fetch(url,{signal,credentials:'same-origin',referrerPolicy:'no-referrer',
    headers:local?{'X-Emmaus-Download':'voice'}:{}});
  if(!r.ok||r.redirected||/html/i.test(r.headers.get('content-type')||''))throw Error('Could not load voice files');
  await c?.put(url,r.clone()).catch(()=>{});
  return r;
}

export async function installCedar(signal,progress=()=>{},id='cedar') {
  const olive=id==='olive';
  const c=await cache();
  progress(olive?'Opening Olive…':'Opening Cedar…');
  const [model,files]=await Promise.all([
    getModel(c,signal,progress),
    Promise.all(COMMON.map(path=>{
      const optional=path===(olive?'cedar.bin':'olive.bin');
      const fileJob=getFile(c,path,signal);
      return optional?fileJob.catch(()=>null):fileJob;
    })),
  ]);
  check(signal);
  const [voice,vocab,words,headings]=await Promise.all([
    files[olive?10:6].arrayBuffer(),files[7].json(),files[8].json(),files[9].json()
  ]);
  if(voice.byteLength!==510*256*4)throw Error('Incomplete voice');
  return {model,voice,vocab,words,headings,id:olive?'olive':'cedar'};
}

export async function openCedar({track,item,signal,progress,media,clip,from,startAt,rate}) {
  const {tr,book,chapter}=track;
  const path=tr+'/'+book;
  if(!/^[A-Z]{3,5}\/[a-z0-9]{3}$/.test(path)||!Number.isInteger(chapter))throw Error('Unknown reading');
  const c=await cache();
  const [resources,patch]=await Promise.all([
    installCedar(signal,progress,track.id),
    getFile(c,'exceptions/'+path+'.json',signal).then(r=>r.json())
  ]);
  check(signal);
  progress('Preparing the reading…');
  const module=await import(file('reader.mjs').href);
  check(signal);
  const heading=resources.headings[book+'-'+chapter];
  const speed=(track.id==='olive'?.92:.94)-(['psa','sng','lam','job'].includes(book)?.025:0);
  return module.reading({resources,entry:patch[chapter],heading,speed,item,media,signal,progress,clip,from,startAt,rate});
}

export async function cacheCedarBook(tr,book,signal,progress=()=>{}) {
  const name=tr+'/'+book;
  if(!/^[A-Z]{3,5}\/[a-z0-9]{3}$/.test(name))throw Error('Unknown book');
  const c=await cache();
  if(!c)throw Error('This browser does not support offline storage.');
  await installCedar(signal,progress);
  const patch='exceptions/'+name+'.json';
  await getFile(c,patch,signal);
  check(signal);
  if(!await cedarReady()||!(await Promise.all([...COMMON,patch].map(path=>c.match(file(path))))).every(Boolean))
    throw Error('The voice pack needs space on this device. Free some storage and try again.');
}
