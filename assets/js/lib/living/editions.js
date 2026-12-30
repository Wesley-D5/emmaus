// Public image bytes live in an immutable art-only commit. Never include
// credentials, reader state, URL parameters, or referring pages in a request.
import {archive,plates} from '../../content/editions-art.js';
import {paintingId} from '../art-motion.js';
const W=1942,H=809,N=W*H;
const gallery='https://raw.githubusercontent.com/Wesley-D5/emmaus/';
const queue=new Map(),recent=new Map();
const memory=18*1024*1024;
let used=0;
export function edition(key){
  const id=paintingId(key),row=plates[id];
  if(!row||!archive||!/^[-a-z0-9]+$/.test(id))return null;
  return {id,row};
}
const cacheName='emmaus-plates-v1';
async function storage(){
  if(!globalThis.caches)return;
  try{return await caches.open(cacheName)}catch{}
}
async function pin(cache,path,data){
  if(!cache||data.byteLength>9e6)return;
  try{
    await cache.put(path,new Response(data));
    const entries=await cache.keys();
    // Downloads managed by the reader are never evicted by this cache.
    if(entries.length>76)for(let i=0;i<entries.length-64;i++)await cache.delete(entries[i]);
  }catch{}
}
async function verify(bytes,tag,n){
  if(bytes.byteLength!==n||n>16e6||n<8)return false;
  if(!globalThis.crypto?.subtle)return true;
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  return [...hash.subarray(0,9)].map(b=>b.toString(16).padStart(2,'0')).join('')===tag;
}
export async function quietURL(id,hash,length){
  if(!/^[-a-z0-9]+$/.test(id)||!archive||!hash||!length)return;
  const bytes=await get({id,row:[hash,length]},'quiet');
  if(bytes)return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
}
async function get(source,type){
  const {id,row}=source,pos=type==='depth'?4:type==='full'?2:0;
  const tag=row[pos],length=row[pos+1];
  if(!length)return null;
  const url=gallery+archive+'/'+type+'/'+id+(type==='depth'||type==='still'?'.bin':type==='quiet'?'.webp':'.avif');
  if(recent.has(url)){
    const data=recent.get(url);recent.delete(url);recent.set(url,data);
    return data;
  }
  if(queue.has(url))return queue.get(url);
  const request=(async()=>{
    const cache=await storage();
    const saved=await cache?.match(url).catch(()=>null);
    let bytes=saved&&await saved.arrayBuffer();
    if(!bytes||!await verify(bytes,tag,length)){
      if(navigator.onLine===false)return null;
      const ctrl=new AbortController();
      const timeout=setTimeout(()=>ctrl.abort(),24000);
      try{
        const reply=await fetch(url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',
          signal:ctrl.signal,priority:type==='full'?'auto':'low'});
        if(!reply.ok||reply.redirected)throw Error('Illustration unavailable');
        bytes=await reply.arrayBuffer();
        if(!await verify(bytes,tag,length))throw Error('Illustration failed verification');
        pin(cache,url,bytes);
      }finally{clearTimeout(timeout)}
    }
    while(recent.size&&length+used>memory){
      const oldest=recent.keys().next().value;
      used-=recent.get(oldest).byteLength;recent.delete(oldest);
    }
    recent.set(url,bytes);used+=length;
    return bytes;
  })().finally(()=>queue.delete(url));
  queue.set(url,request);
  return request;
}
// The original is displayed immediately. Only after the enhancement is
// decoded can it take the place of the print. Never remove a good image if
// the high-resolution host, the network or an AVIF decoder is unavailable.
export async function resolvePrint(source,full,signal){
  const bytes=await get(source,(full&&source.row[3])||!source.row[1]?'full':'reader');
  if(!bytes||signal.aborted)return;
  const src=URL.createObjectURL(new Blob([bytes],{type:'image/avif'}));
  try{
    const pic=new Image();pic.src=src;
    await pic.decode();
    if(pic.naturalWidth<1400||pic.naturalHeight<644||pic.naturalWidth>6500||pic.naturalHeight>2800||Math.abs(pic.naturalWidth/pic.naturalHeight-2.4)>.075)
      throw Error('Unexpected print size');
    signal.throwIfAborted();
    return {src,pic};
  }catch{URL.revokeObjectURL(src)}
}
function decode(bytes){
  const blob=new Blob([bytes],{type:'image/avif'});
  if(globalThis.createImageBitmap)return createImageBitmap(blob);
  const pic=new Image(),url=URL.createObjectURL(blob);
  pic.src=url;return pic.decode().then(()=>pic).finally(()=>URL.revokeObjectURL(url));
}
// Fetch the optional geometry alongside the rig. No extra image decoder
// or canvas is needed for a chapter the reader has already left.
export function primeGeometry(key){
  if(navigator.connection?.saveData)return false;
  const source=edition(key);
  if(!source?.row[5])return false;
  get(source,'depth').catch(()=>null);
  return true;
}
export async function opening(key,info,signal,quiet){
  const source=edition(key);
  if(!source||navigator.connection?.saveData)return null;
  const bytes=quiet?await get({id:source.id,row:quiet.planes},'still'):await get(source,'depth');
  if(!bytes||signal.aborted)return null;
  const n=new DataView(bytes).getUint32(0,true);
  if(n>bytes.byteLength-4)throw Error('Invalid occlusion map');
  const blob=new Blob([new Uint8Array(bytes,4,n)]);
  const stream=blob.stream().pipeThrough(new DecompressionStream('deflate'));
  const file=await new Response(stream).arrayBuffer();
  signal.throwIfAborted();
  const header=new DataView(file).getUint32(0,true);
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,header)));
  const {id,hash,v,back,flap,bones}=meta;
  if(v!==1||id!==info.id||hash!==(quiet?.hash||info.hash)||4+n+back+flap!==bytes.byteLength||
    file.byteLength!==4+header+N*3||bones.length>60||
    bones.some(p=>p.length!==17||p.some(c=>!Number.isFinite(c))))throw Error('Incorrect plate');
  const [hidden,rest]=await Promise.all([decode(new Uint8Array(bytes,n+4,back)),flap?decode(new Uint8Array(bytes,n+4+back,flap)):null]);
  const release=()=>{hidden.close?.();rest?.close?.()};
  if(signal.aborted){release();return null}
  const data=new Uint8Array(file,4+header);
  const field=new Uint8Array(4*N);
  const flex=flap?new Uint8Array(2*N):null;
  for(let i=0;i<N;i++){
    const a=data[i],b=data[i+N],j=4*i;
    const wet=(a>>4)*17;
    field[j]=(b&16)?Math.round((b>>5)*255/7):wet;
    field[j+2]=(a&15)*17;
    field[j+3]=(b&16)?wet:0;
    if(flex){
      flex[i*2]=(b&15)*17;
      flex[i*2+1]=data[i+2*N];
    }
  }
  return {meta,hidden,rest,field,flex,release};
}
export function transferSky(cut,coarse){
  // Only the optical sky treatment needs the old light classification.
  const bounds=new Uint16Array(W);
  for(let x=0;x<W;x++)bounds[x]=Math.floor((x+.5)*480/W)*4;
  for(let y=0;y<H;y++){
    const row=Math.floor((y+.5)*208/H)*480*4;
    for(let x=0,k=y*W*4;x<W;x++,k+=4)cut.field[k+1]=coarse[row+bounds[x]+1];
  }
}
