// Only an explicit download makes a recording persistent. Keep paired timing
// and audio responses together, even after cancelling or running out of space.
import {cacheCedarBook,cedarReady} from './cedar.js';
import {AUDIO_BASE} from './audio.js';
import {packedNotes} from './notes-pack.js';
import {DATA_BASE,DATA_CACHE} from './bible.js';

export const AUDIO_CACHE='emmaus-audio-v1';
export const supported=typeof caches!=='undefined'&&'serviceWorker' in navigator&&window.isSecureContext&&!!crypto.subtle;
export const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
const resolve=file=>new URL(file,AUDIO_BASE).href;
export const addresses=path=>[resolve(path+'.json'),resolve(path+(path.startsWith('readers/')?'.mp3':'.m4a'))];
export const sizeLabel=n=>n>=1073741824?(n/1073741824).toFixed(2)+' GB':n>=1048576?(n/1048576).toFixed(n<10*1048576?1:0)+' MB':Math.ceil(n/1024)+' KB';
const digest=async buffer=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),n=>n.toString(16).padStart(2,'0')).join('');
export const inventory=async()=>{
  const reply=await fetch(new URL('../content/sizes.json',import.meta.url));
  if(!reply.ok)throw new Error('The audio list is unavailable.');
  return reply.json();
};
// WebKit can keep the font requests for a stylesheet associated with
// the document that loaded it, even after its first worker has taken control.
// Load our local reading faces once while the download is still connected.
async function readyFonts(){
  if(!document.fonts)return;
  const local=new Set(['Fraunces','Literata','Inter','Noto Serif Hebrew','Atkinson Hyperlegible Next']);
  const faces=Array.from(document.fonts).filter(f=>local.has(f.family.replace(/["']/g,'')));
  await Promise.allSettled(faces.map(face=>face.load()));
}
export async function prepareStorage(){
  if(!supported)throw new Error('Offline downloads require HTTPS or a local installation.');
  if(!navigator.serviceWorker.controller){
    const registration=await navigator.serviceWorker.register(new URL('../../../sw.js',import.meta.url));
    await navigator.serviceWorker.ready;
    if(!navigator.serviceWorker.controller){
      await new Promise(resolve=>{
        const done=()=>{clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',done);resolve()};
        const timer=setTimeout(done,2500);
        navigator.serviceWorker.addEventListener('controllerchange',done);
      });
    }
    if(!registration.active||!navigator.serviceWorker.controller)throw new Error('Reopen Emmaus to activate offline playback.');
  }
  navigator.storage?.persist?.().catch(()=>{});
}

export async function storageInfo(){
  try{
    const {usage,quota}=await navigator.storage.estimate();
    return {usage,quota,available:quota-usage};
  }catch{return {}}
}

// Use only paired keys. A closed tab during a transfer can leave one half,
// which will be replaced on the next save.
export async function collection(){
  const found=new Set();
  if(!supported)return found;
  const saved=await caches.open(AUDIO_CACHE);
  const urls=new Set((await saved.keys()).map(k=>k.url));
  for(const url of urls)if(url.startsWith(AUDIO_BASE.href)&&url.endsWith('.json')){
    const path=url.slice(AUDIO_BASE.href.length,-5);
    if(urls.has(addresses(path)[1]))found.add(path);
  }
  return found;
}

async function getBytes(url,signal){
  const response=await fetch(url,{signal,cache:'no-store',headers:{'X-Emmaus-Download':'1'}});
  if(response.status!==200||response.redirected)throw new Error('Couldn’t download '+url.split('/').pop()+'. Check your connection and try again.');
  return response.arrayBuffer();
}

async function storePair(path,entry,cache,signal){
  const [json,media]=addresses(path);
  const old=await cache.match(json);
  if(old?.headers.get('X-Emmaus-Edition')===entry[1]&&await cache.match(media))return;
  const metadata=await getBytes(json,signal);
  if((await digest(metadata)).slice(0,20)!==entry[1])throw new Error('The edition changed. Update Emmaus before continuing.');
  const info=JSON.parse(new TextDecoder().decode(metadata));
  const bytes=await getBytes(media,signal);
  if(bytes.byteLength!==info.bytes||bytes.byteLength+metadata.byteLength!==entry[0]||await digest(bytes)!==info.sha256){
    throw new Error('A recording failed verification. Save again to retry that track.');
  }
  if(signal.aborted)return;
  const paired=(body,type)=>new Response(body,{status:200,headers:{
    'Content-Type':type,'Content-Length':String(body.byteLength),'X-Emmaus-Edition':entry[1],'Accept-Ranges':'bytes'
  }});
  // Remove stale cues first so they cannot be paired with new audio.
  await cache.delete(json);
  await cache.put(media,paired(bytes,media.endsWith('.mp3')?'audio/mpeg':'audio/mp4'));
  try{await cache.put(json,paired(metadata,'application/json'));}
  catch(e){await cache.delete(media);throw e}
}

export async function removeTracks(paths){
  const cache=await caches.open(AUDIO_CACHE);
  for(const path of paths)for(const url of addresses(path))await cache.delete(url);
}

// A transfer can continue as the reader moves between pages.
let task=null;
const watchers=new Set();
const notify=()=>{for(const cb of watchers)cb(task)};
export function subscribeDownload(cb){watchers.add(cb);cb(task);return ()=>watchers.delete(cb)}
export function cancelDownload(){if(task?.busy)task.controller.abort()}
export function currentDownload(){return task}
export async function download({title,files=[],paths=[],index={},concurrency=2,voicePack=null}){
  if(task?.busy)throw new Error('Finish or pause the active download first.');
  const voiceSize=voicePack?(await cedarReady()?50000:110000000):0;
  const total=voiceSize+files.reduce((a,x)=>a+x[1],0)+paths.reduce((a,p)=>a+(index[p]?.[0]||0),0);
  const controller=new AbortController(),signal=controller.signal;
  task={title,controller,busy:true,total,done:0,message:'Preparing offline storage…',count:0};
  notify();
  try{
    await prepareStorage();
    await readyFonts();
    if(voicePack){
      await cacheCedarBook(voicePack.tr,voicePack.book,signal,text=>{if(!task.busy)return;task.message=text;notify()});
      task.done+=voiceSize;notify();
    }
    const [data,cache]=await Promise.all([caches.open(DATA_CACHE),caches.open(AUDIO_CACHE)]);
    const queue=files.map(([file,n,revision])=>[n,async()=>{
      const url=new URL(file,DATA_BASE).href;
      const stored=await data.match(url);
      if(stored&&(!file.startsWith('lex/guides/')||await stored.json().then(packedNotes).catch(()=>false)))return;
      if(file.startsWith('../assets/art/')){
        const bytes=await getBytes(url,signal);
        if(bytes.byteLength!==n||!revision||!(await digest(bytes)).startsWith(revision))throw new Error('A painting failed verification. Save again to retry.');
        if(!signal.aborted)await data.put(url,new Response(bytes,{headers:{'Content-Type':file.endsWith('.json')?'application/json':'image/webp','Content-Length':String(n)}}));
        return;
      }
      const r=await fetch(url,{signal,cache:'no-cache',headers:{'X-Emmaus-Download':'1'}});
      if(!r.ok||r.redirected||!(r.headers.get('content-type')||'').includes('json'))throw new Error('Couldn’t download '+file+'. Try again when online.');
      await data.put(url,r);
    }]);
    for(const path of paths){
      if(!index[path])throw new Error('This recording is unavailable in this copy.');
      queue.push([index[path][0],()=>storePair(path,index[path],cache,signal)]);
    }
    let next=0,error=null;
    const worker=async()=>{
      while(next<queue.length&&!signal.aborted&&!error){
        const [n,transfer]=queue[next++];
        try{
          await transfer();
          if(signal.aborted)return;
          task.done+=n;task.count++;
          task.message=sizeLabel(task.done)+' of '+sizeLabel(total)+' · '+task.count+' of '+queue.length+' files';
          notify();
        }catch(e){if(!error)error=e}
      }
    };
    await Promise.all(Array.from({length:concurrency},worker));
    if(error)throw error;
    task.message=signal.aborted?'Paused. Save the same selection to continue.':'Saved for offline use.';
    task.complete=!signal.aborted;
  }catch(e){
    task.message=signal.aborted?'Paused. Save the same selection to continue.':e.name==='QuotaExceededError'?'Storage is full. Remove saved audio and try again.':e.message||'Check your connection and try again.';
  }finally{task.busy=false;notify()}
  return task;
}
