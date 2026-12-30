// Optional immutable study material. Pin integrity and cache by content so a
// new illustration release doesn't evict unchanged language or alignment data.
import {archive} from '../content/editions-art.js';
const recent=new Map();
const limit=10;
async function decode(response,tag,size){
  if(!response?.ok)return;
  const data=await response.arrayBuffer();
  if(data.byteLength!==size)return;
  if(globalThis.crypto?.subtle){
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
    if(Array.from(hash.slice(0,tag.length/2),b=>b.toString(16).padStart(2,'0')).join('')!==tag)return;
  }
  return JSON.parse(new TextDecoder().decode(data));
}
export async function referenceData(path,pin){
  if(!archive||!pin||!/^[-a-zA-Z0-9_/]+\.json$/.test(path))return;
  const [tag,size]=pin;
  if(!/^[a-f0-9]{24}$/.test(tag)||!Number.isSafeInteger(size)||size<=0||size>2900000)return;
  if(recent.has(tag))return recent.get(tag);
  const request=(async()=>{
    const key=new URL('./_study-files/'+tag,location.href).href;
    const storage=await globalThis.caches?.open('emmaus-study-files-v1').catch(()=>{});
    const hit=await storage?.match(key).catch(()=>{});
    const copy=await decode(hit,tag,size).catch(()=>{});
    if(copy)return copy;
    const src='https://raw.githubusercontent.com/Wesley-D5/emmaus/'+archive+'/'+path+'?v='+tag;
    const controller=new AbortController();
    const end=setTimeout(()=>controller.abort(),14500);
    try{
      const response=await fetch(src,{credentials:'omit',mode:'cors',referrerPolicy:'no-referrer',signal:controller.signal});
      const backup=storage&&response.clone();
      const result=await decode(response,tag,size);
      if(result&&storage)storage.put(key,backup).catch(()=>{});
      return result;
    }finally{clearTimeout(end)}
  })().catch(()=>{});
  if(recent.size>=limit)recent.delete(recent.keys().next().value);
  recent.set(tag,request);
  const result=await request;
  if(!result&&recent.get(tag)===request)recent.delete(tag);
  return result;
}
